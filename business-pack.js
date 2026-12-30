/* Masar — business fields: contracting, retail, restaurants and factories.
   Each field gets the tools that trade actually needs, on the same login and
   the same records. Every number is computed from records stored here; the
   screen never invents a cost, a price or a margin. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function recs(mod) { return store.get('data.business.' + mod, []) || []; }
  function put(mod, list) { store.set('data.business.' + mod, list); }
  function uid() { return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function num(x) { return Number(x || 0); }
  function money(n) { return (Math.round(num(n) * 100) / 100).toLocaleString(L() === 'ar' ? 'ar-u-nu-latn' : 'en-US'); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function days(a, b) {
    if (!a) return null;
    var d1 = new Date(a + 'T00:00:00'), d2 = new Date((b || today()) + 'T00:00:00');
    if (isNaN(d1) || isNaN(d2)) return null;
    return Math.round((d2 - d1) / 86400000);
  }
  function nameOf(list, id) {
    var r = list.filter(function (x) { return x.id === id; })[0];
    return r ? (r.name || r.title || id) : '—';
  }

  /* ---------- page parts ---------- */
  function title(main, sub) {
    return h('div', { class: 'page-title' }, h('div', null,
      h('h1', { text: main }), sub ? h('p', { text: sub }) : null));
  }
  function table(head, rows, empty) {
    if (!rows.length) return h('p', { class: 'muted', style: 'unicode-bidi:plaintext', text: empty });
    var t = h('table', { class: 'table' });
    t.appendChild(h('thead', null, h('tr', null, head.map(function (x) { return h('th', { text: x }); }))));
    t.appendChild(h('tbody', null, rows.map(function (r) {
      return h('tr', null, r.map(function (c) { return h('td', { style: 'unicode-bidi:plaintext', text: String(c) }); }));
    })));
    return h('div', { style: 'overflow-x:auto' }, t);
  }
  function panel(heading, body) {
    return h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: heading }), body));
  }
  function sampleNote() {
    return h('p', { class: 'muted small', style: 'margin-top:12px;unicode-bidi:plaintext', text: tx(
      'Sample data only. Every record here is an example for the prototype; no real customer, contract or production data belongs on this screen.',
      'بيانات نموذجية فقط. كل سجل هنا مثال للعرض التجريبي؛ مفيش بيانات عملاء أو عقود أو إنتاج حقيقية على الشاشة دي.') });
  }
  function input(attrs) {
    var a = { style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px;min-width:140px' };
    Object.keys(attrs || {}).forEach(function (k) { a[k] = attrs[k]; });
    return h('input', a);
  }
  function labelled(label, el) {
    return h('div', null, h('label', { class: 'small muted', text: label }), h('div', null, el));
  }
  function row() { return h('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:10px' }); }

  /* ---------- fields ---------- */
  var VERT = {
    contracting: { en: 'Contracting', ar: 'المقاولات' },
    retail: { en: 'Retail', ar: 'التجزئة' },
    restaurants: { en: 'Restaurants', ar: 'المطاعم' },
    factories: { en: 'Factories', ar: 'المصانع' }
  };
  function field() {
    var v = store.get('vertical.business', 'contracting');
    return VERT[v] ? v : 'contracting';
  }
  var MODS = {
    contracting: [
      { id: 'projects', name: { en: 'Projects', ar: 'المشاريع' }, icon: 'grid' },
      { id: 'contractdue', name: { en: 'Receivables', ar: 'المستحقات' }, icon: 'cash' }
    ],
    retail: [
      { id: 'reorder', name: { en: 'Reorder list', ar: 'قائمة الطلب' }, icon: 'box' },
      { id: 'sellthrough', name: { en: 'What sells', ar: 'الأكثر بيعًا' }, icon: 'cart' }
    ],
    restaurants: [
      { id: 'menucost', name: { en: 'Menu margin', ar: 'هامش المنيو' }, icon: 'cash' },
      { id: 'daytakings', name: { en: 'Daily takings', ar: 'إيراد اليوم' }, icon: 'chart' }
    ],
    factories: [
      { id: 'runs', name: { en: 'Production runs', ar: 'دورات الإنتاج' }, icon: 'grid' },
      { id: 'materials', name: { en: 'Materials to order', ar: 'خامات مطلوبة' }, icon: 'box' }
    ]
  };
  var ALL_IDS = [];
  Object.keys(MODS).forEach(function (k) { MODS[k].forEach(function (m) { ALL_IDS.push(m.id); }); });

  function syncModules() {
    var S = window.Schema;
    var biz = S && S.sectors && S.sectors.filter(function (s) { return s.id === 'business'; })[0];
    if (!biz) return;
    biz.modules = biz.modules.filter(function (m) { return ALL_IDS.indexOf(m.id) < 0; });
    MODS[field()].forEach(function (m) {
      biz.modules.push({ id: m.id, name: m.name, icon: m.icon, custom: m.id,
        fields: [{ id: 'title', label: { en: 'Title', ar: 'العنوان' }, type: 'text' }], columns: ['title'] });
    });
  }
  function setField(v) {
    store.set('vertical.business', v);
    syncModules();
    if (location.hash !== '#/business') location.hash = '#/business';
    if (M.render) M.render();
  }

  /* ---------- contracting: projects ---------- */
  function paintProjects(root) {
    var list = recs('projects');
    var totalValue = list.reduce(function (a, p) { return a + num(p.value); }, 0);
    var totalBilled = list.reduce(function (a, p) { return a + num(p.billed); }, 0);
    var totalCollected = list.reduce(function (a, p) { return a + num(p.collected); }, 0);
    M.clear(root);
    root.appendChild(title(tx('Projects', 'المشاريع'),
      tx(list.length + ' projects, ' + money(totalValue) + ' contracted, ' + money(totalBilled) + ' billed, ' + money(totalCollected) + ' collected.',
        list.length + ' مشروع، ' + money(totalValue) + ' قيمة تعاقد، ' + money(totalBilled) + ' مفوتر، ' + money(totalCollected) + ' محصّل.')));

    var f = row();
    var nm = input({ placeholder: tx('Project name', 'اسم المشروع') });
    var cl = input({ placeholder: tx('Client', 'العميل') });
    var val = input({ type: 'number', placeholder: '0', style: 'width:130px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var addBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add project', 'إضافة مشروع') });
    addBtn.addEventListener('click', function () {
      if (!nm.value.trim()) { M.toast(tx('Project name is required.', 'اسم المشروع مطلوب.'), 'warn'); return; }
      var l = recs('projects');
      l.push({ id: uid(), name: nm.value.trim(), client: cl.value.trim(), value: num(val.value), billed: 0, collected: 0, startOn: today(), status: 'running' });
      put('projects', l);
      paintProjects(root);
    });
    f.appendChild(labelled(tx('Project', 'المشروع'), nm));
    f.appendChild(labelled(tx('Client', 'العميل'), cl));
    f.appendChild(labelled(tx('Contract value', 'قيمة العقد'), val));
    f.appendChild(addBtn);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    var rows = list.map(function (p) {
      var pct = num(p.value) ? Math.round((num(p.billed) / num(p.value)) * 100) : 0;
      var gap = num(p.billed) - num(p.collected);
      return [p.name || '', p.client || '', money(p.value), money(p.billed), pct + '%', money(p.collected), money(gap), p.status || 'running'];
    });
    root.appendChild(panel(tx('Contracts', 'العقود'),
      table([tx('Project', 'المشروع'), tx('Client', 'العميل'), tx('Value', 'القيمة'), tx('Billed', 'المفوتر'), tx('Billed %', 'نسبة الفوترة'), tx('Collected', 'المحصّل'), tx('Uncollected', 'غير المحصّل'), tx('Status', 'الحالة')],
        rows, tx('No projects yet.', 'مفيش مشاريع بعد.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- contracting: receivables ---------- */
  function paintContractDue(root) {
    var invoices = recs('invoices');
    var customers = recs('customers');
    var t = today();
    var open = invoices.map(function (v) {
      var left = num(v.amount) - num(v.paid);
      return { v: v, left: left, age: days(v.dueDate || v.date) };
    }).filter(function (x) { return x.left > 0; }).sort(function (a, b) { return num(b.age) - num(a.age); });
    var total = open.reduce(function (a, x) { return a + x.left; }, 0);
    var over60 = open.filter(function (x) { return x.age !== null && x.age > 60; });
    M.clear(root);
    root.appendChild(title(tx('Receivables', 'المستحقات'),
      tx(open.length + ' open invoices, ' + money(total) + ' outstanding, ' + over60.length + ' past 60 days.',
        open.length + ' فاتورة مفتوحة، ' + money(total) + ' مستحق، ' + over60.length + ' عدّت 60 يوم.')));
    root.appendChild(panel(tx('Outstanding, oldest first', 'المستحق، الأقدم أولًا'),
      table([tx('Invoice', 'الفاتورة'), tx('Customer', 'العميل'), tx('Date', 'التاريخ'), tx('Due', 'الاستحقاق'), tx('Amount', 'المبلغ'), tx('Paid', 'المدفوع'), tx('Left', 'المتبقي'), tx('Days past due', 'أيام بعد الاستحقاق')],
        open.map(function (x) {
          return [x.v.number || '', nameOf(customers, x.v.customerId), x.v.date || '', x.v.dueDate || '', money(x.v.amount), money(x.v.paid), money(x.left), x.age === null ? '—' : String(x.age)];
        }),
        tx('Nothing is outstanding.', 'مفيش مستحقات.'))));
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'Built from the invoices in the business section. Ageing counts from the due date, or from the invoice date when no due date is set.',
      'محسوبة من الفواتير في قسم الأعمال. العمر بيتحسب من تاريخ الاستحقاق، أو من تاريخ الفاتورة لو مفيش استحقاق.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- retail: reorder ---------- */
  function paintReorder(root) {
    var products = recs('products');
    var low = products.filter(function (p) { return num(p.stock) <= num(p.reorder); });
    var stockValue = products.reduce(function (a, p) { return a + num(p.stock) * num(p.cost); }, 0);
    M.clear(root);
    root.appendChild(title(tx('Reorder list', 'قائمة الطلب'),
      tx(low.length + ' of ' + products.length + ' products at or below their reorder level. Stock at cost: ' + money(stockValue) + '.',
        low.length + ' من ' + products.length + ' منتج عند حد الطلب أو أقل. المخزون بالتكلفة: ' + money(stockValue) + '.')));
    root.appendChild(panel(tx('Order these', 'اطلب دول'),
      table([tx('SKU', 'الرمز'), tx('Product', 'المنتج'), tx('In stock', 'المتوفر'), tx('Reorder at', 'حد الطلب'), tx('Cost', 'التكلفة'), tx('Price', 'سعر البيع'), tx('Margin', 'الهامش')],
        low.map(function (p) {
          var margin = num(p.price) ? Math.round(((num(p.price) - num(p.cost)) / num(p.price)) * 100) : 0;
          return [p.sku || '', p.name || '', String(num(p.stock)), String(num(p.reorder)), money(p.cost), money(p.price), margin + '%'];
        }),
        tx('Nothing is at its reorder level.', 'مفيش منتج عند حد الطلب.'))));
    var thin = products.filter(function (p) {
      return num(p.price) > 0 && ((num(p.price) - num(p.cost)) / num(p.price)) < 0.2;
    });
    root.appendChild(panel(tx('Thin margins (under 20%)', 'هوامش ضعيفة (أقل من 20%)'),
      table([tx('Product', 'المنتج'), tx('Cost', 'التكلفة'), tx('Price', 'سعر البيع'), tx('Margin', 'الهامش')],
        thin.map(function (p) { return [p.name || '', money(p.cost), money(p.price), Math.round(((num(p.price) - num(p.cost)) / num(p.price)) * 100) + '%']; }),
        tx('Every product is above 20%.', 'كل المنتجات فوق 20%.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- retail: what sells ---------- */
  function paintSellThrough(root) {
    var sales = recs('sales');
    var products = recs('products');
    var by = {};
    sales.forEach(function (s) {
      var k = s.productId || '—';
      by[k] = by[k] || { qty: 0, revenue: 0, paid: 0 };
      by[k].qty += num(s.qty);
      by[k].revenue += num(s.qty) * num(s.unitPrice);
      by[k].paid += num(s.paid);
    });
    var rows = Object.keys(by).map(function (k) {
      return [nameOf(products, k), String(by[k].qty), money(by[k].revenue), money(by[k].paid), money(by[k].revenue - by[k].paid)];
    }).sort(function (a, b) { return num(String(b[2]).replace(/,/g, '')) - num(String(a[2]).replace(/,/g, '')); });
    var total = Object.keys(by).reduce(function (a, k) { return a + by[k].revenue; }, 0);
    M.clear(root);
    root.appendChild(title(tx('What sells', 'الأكثر بيعًا'),
      tx(sales.length + ' sales lines, ' + money(total) + ' of sales recorded.', sales.length + ' سطر بيع، ' + money(total) + ' مبيعات مسجلة.')));
    root.appendChild(panel(tx('By product', 'حسب المنتج'),
      table([tx('Product', 'المنتج'), tx('Units', 'الكميات'), tx('Sales', 'المبيعات'), tx('Paid', 'المدفوع'), tx('Unpaid', 'غير المدفوع')], rows,
        tx('No sales recorded yet.', 'مفيش مبيعات مسجلة بعد.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- restaurants: menu margin ---------- */
  function targetMargin() {
    var s = store.get('settings', {}) || {};
    return num(s.menuTargetMargin) || 60;
  }
  function paintMenuCost(root) {
    var menu = recs('menu');
    var target = targetMargin();
    var rows = menu.map(function (m) {
      var margin = num(m.price) ? Math.round(((num(m.price) - num(m.cost)) / num(m.price)) * 100) : 0;
      return { m: m, margin: margin };
    }).sort(function (a, b) { return a.margin - b.margin; });
    var below = rows.filter(function (x) { return x.margin < target; });
    M.clear(root);
    root.appendChild(title(tx('Menu margin', 'هامش المنيو'),
      tx(below.length + ' of ' + menu.length + ' items are under the ' + target + '% target you set.',
        below.length + ' من ' + menu.length + ' صنف تحت الهدف ' + target + '% اللي حددته.')));

    var f = row();
    var inT = input({ type: 'number', min: '1', max: '95', value: String(target), style: 'width:100px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var save = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Save target', 'حفظ الهدف') });
    save.addEventListener('click', function () {
      var s = store.get('settings', {}) || {};
      s.menuTargetMargin = num(inT.value) || 60;
      store.set('settings', s);
      paintMenuCost(root);
    });
    var item = input({ placeholder: tx('Item', 'الصنف') });
    var price = input({ type: 'number', placeholder: tx('Price', 'السعر'), style: 'width:110px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var cost = input({ type: 'number', placeholder: tx('Cost', 'التكلفة'), style: 'width:110px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var add = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add item', 'إضافة صنف') });
    add.addEventListener('click', function () {
      if (!item.value.trim()) { M.toast(tx('Item name is required.', 'اسم الصنف مطلوب.'), 'warn'); return; }
      var l = recs('menu');
      l.push({ id: uid(), item: item.value.trim(), price: num(price.value), cost: num(cost.value) });
      put('menu', l);
      paintMenuCost(root);
    });
    f.appendChild(labelled(tx('Target margin %', 'الهدف %'), inT));
    f.appendChild(save);
    f.appendChild(labelled(tx('Item', 'الصنف'), item));
    f.appendChild(labelled(tx('Price', 'السعر'), price));
    f.appendChild(labelled(tx('Cost', 'التكلفة'), cost));
    f.appendChild(add);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    root.appendChild(panel(tx('Every item, thinnest margin first', 'كل الأصناف، الأقل هامشًا أولًا'),
      table([tx('Item', 'الصنف'), tx('Price', 'السعر'), tx('Cost', 'التكلفة'), tx('Margin', 'الهامش'), tx('State', 'الحالة')],
        rows.map(function (x) {
          return [x.m.item || '', money(x.m.price), money(x.m.cost), x.margin + '%', x.margin < target ? tx('Below target', 'تحت الهدف') : tx('On target', 'في الهدف')];
        }),
        tx('No menu items yet.', 'مفيش أصناف بعد.'))));
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'Costs are the ones you enter here; the screen does not estimate a recipe cost.',
      'التكاليف هي اللي بتدخلها هنا؛ الشاشة ما بتقدّرش تكلفة وصفة.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- restaurants: daily takings ---------- */
  function paintDayTakings(root) {
    var sales = recs('sales');
    var by = {};
    sales.forEach(function (s) {
      var k = s.date || '—';
      by[k] = by[k] || { n: 0, total: 0, paid: 0 };
      by[k].n++;
      by[k].total += num(s.qty) * num(s.unitPrice);
      by[k].paid += num(s.paid);
    });
    var keys = Object.keys(by).sort().reverse();
    M.clear(root);
    root.appendChild(title(tx('Daily takings', 'إيراد اليوم'),
      tx(keys.length + ' days with sales recorded.', keys.length + ' يوم فيه مبيعات مسجلة.')));
    root.appendChild(panel(tx('Per day', 'لكل يوم'),
      table([tx('Day', 'اليوم'), tx('Lines', 'السطور'), tx('Takings', 'الإيراد'), tx('Paid', 'المدفوع'), tx('Unpaid', 'غير المدفوع')],
        keys.map(function (k) {
          return [k, String(by[k].n), money(by[k].total), money(by[k].paid), money(by[k].total - by[k].paid)];
        }), tx('No sales recorded yet.', 'مفيش مبيعات مسجلة بعد.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- factories: runs ---------- */
  function paintRuns(root) {
    var runs = recs('runs');
    M.clear(root);
    root.appendChild(title(tx('Production runs', 'دورات الإنتاج'),
      tx('Planned against produced, with scrap as the difference.', 'المخطط مقابل المنتج، والفاقد هو الفرق.')));

    var f = row();
    var pr = input({ placeholder: tx('Product', 'المنتج') });
    var planned = input({ type: 'number', placeholder: '0', style: 'width:110px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var produced = input({ type: 'number', placeholder: '0', style: 'width:110px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var add = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add run', 'إضافة دورة') });
    add.addEventListener('click', function () {
      if (!pr.value.trim()) { M.toast(tx('Product is required.', 'اسم المنتج مطلوب.'), 'warn'); return; }
      var l = recs('runs');
      l.push({ id: uid(), product: pr.value.trim(), planned: num(planned.value), produced: num(produced.value), date: today() });
      put('runs', l);
      paintRuns(root);
    });
    f.appendChild(labelled(tx('Product', 'المنتج'), pr));
    f.appendChild(labelled(tx('Planned', 'المخطط'), planned));
    f.appendChild(labelled(tx('Produced', 'المنتج فعليًا'), produced));
    f.appendChild(add);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    var rows = runs.map(function (r) {
      var yieldPct = num(r.planned) ? Math.round((num(r.produced) / num(r.planned)) * 100) : 0;
      var scrap = num(r.planned) - num(r.produced);
      return [r.date || '', r.product || '', String(num(r.planned)), String(num(r.produced)), String(scrap), yieldPct + '%'];
    });
    root.appendChild(panel(tx('Runs', 'الدورات'),
      table([tx('Date', 'التاريخ'), tx('Product', 'المنتج'), tx('Planned', 'المخطط'), tx('Produced', 'المنتج'), tx('Gap', 'الفرق'), tx('Yield', 'المردود')],
        rows, tx('No runs recorded yet.', 'مفيش دورات مسجلة بعد.'))));

    var totP = runs.reduce(function (a, r) { return a + num(r.planned); }, 0);
    var totO = runs.reduce(function (a, r) { return a + num(r.produced); }, 0);
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'All ' + runs.length + ' runs together: ' + totP + ' planned, ' + totO + ' produced, ' +
        (totP ? Math.round((totO / totP) * 100) : 0) + '% yield. The percentage on each row above is that run only.',
      'كل الدورات (' + runs.length + ') مع بعض: مخطط ' + totP + '، منتج ' + totO + '، المردود ' +
        (totP ? Math.round((totO / totP) * 100) : 0) + '%. النسبة في كل سطر فوق بتاعة الدورة دي لوحدها.') }));

    var byProduct = {};
    runs.forEach(function (r) {
      var k = r.product || '—';
      byProduct[k] = byProduct[k] || { p: 0, o: 0 };
      byProduct[k].p += num(r.planned);
      byProduct[k].o += num(r.produced);
    });
    root.appendChild(panel(tx('Yield per product', 'المردود لكل منتج'),
      table([tx('Product', 'المنتج'), tx('Planned', 'المخطط'), tx('Produced', 'المنتج'), tx('Yield', 'المردود')],
        Object.keys(byProduct).map(function (k) {
          var b = byProduct[k];
          return [k, String(b.p), String(b.o), (b.p ? Math.round((b.o / b.p) * 100) : 0) + '%'];
        }), tx('No runs recorded yet.', 'مفيش دورات مسجلة بعد.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- factories: materials ---------- */
  function paintMaterials(root) {
    var products = recs('products');
    var low = products.filter(function (p) { return num(p.stock) <= num(p.reorder); });
    M.clear(root);
    root.appendChild(title(tx('Materials to order', 'خامات مطلوبة'),
      tx(low.length + ' of ' + products.length + ' items at or below their reorder level.',
        low.length + ' من ' + products.length + ' صنف عند حد الطلب أو أقل.')));
    root.appendChild(panel(tx('Order these', 'اطلب دول'),
      table([tx('SKU', 'الرمز'), tx('Item', 'الصنف'), tx('On hand', 'المتوفر'), tx('Reorder at', 'حد الطلب'), tx('Short by', 'النقص')],
        low.map(function (p) {
          var shortBy = num(p.reorder) - num(p.stock);
          return [p.sku || '', p.name || '', String(num(p.stock)), String(num(p.reorder)), shortBy > 0 ? String(shortBy) : '0'];
        }), tx('Nothing is at its reorder level.', 'مفيش صنف عند حد الطلب.'))));
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'The reorder levels come from the stock records. Short by is the gap to the reorder level, not a production plan.',
      'حدود الطلب جاية من سجلات المخزون. النقص هو الفرق لحد الطلب، مش خطة إنتاج.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- the field picker on the business home ---------- */
  function paintFieldBar(root) {
    if (root.querySelector('[data-biz-fields]')) return;
    var bar = h('div', { 'data-biz-fields': '1', style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 14px' });
    bar.appendChild(h('span', { class: 'small muted', text: tx('Field', 'المجال') }));
    Object.keys(VERT).forEach(function (k) {
      var on = k === field();
      var b = h('button', {
        class: 'btn btn-sm ' + (on ? 'btn-primary' : 'btn-ghost'), type: 'button',
        text: L() === 'ar' ? VERT[k].ar : VERT[k].en
      });
      b.addEventListener('click', function () { setField(k); });
      bar.appendChild(b);
    });
    root.insertBefore(bar, root.firstChild ? root.firstChild.nextSibling : null);
  }

  var ROUTES = {
    '/business': paintFieldBar,
    '/business/projects': paintProjects,
    '/business/contractdue': paintContractDue,
    '/business/reorder': paintReorder,
    '/business/sellthrough': paintSellThrough,
    '/business/menucost': paintMenuCost,
    '/business/daytakings': paintDayTakings,
    '/business/runs': paintRuns,
    '/business/materials': paintMaterials
  };
  function route() { return (location.hash || '').replace(/^#/, ''); }
  var painting = false;
  function swap() {
    if (painting) return;
    var r = route();
    var fn = ROUTES[r];
    if (!fn) return;
    var v = document.getElementById('view');
    if (!v) return;
    if (r === '/business') {
      if (!M.currentUser()) return;
      painting = true;
      try { fn(v); } catch (e) { /* keep the page alive */ }
      painting = false;
      return;
    }
    if (v.getAttribute('data-biz-page')) return;
    if (!M.currentUser()) return;
    painting = true;
    try { fn(v); v.setAttribute('data-biz-page', '1'); } catch (e) { /* keep the page alive */ }
    painting = false;
  }
  new MutationObserver(swap).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () {
    var v = document.getElementById('view');
    if (v) v.removeAttribute('data-biz-page');
    setTimeout(swap, 0);
  });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (v) {
      v.removeAttribute('data-biz-page');
      var bar = v.querySelector('[data-biz-fields]');
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    }
    setTimeout(swap, 0);
  });

  /* ---------- sample records, only when a list is empty ---------- */
  try {
    if (M.currentUser() && !recs('projects').length) {
      put('projects', [
        { id: uid(), name: 'Sample: warehouse fit-out', client: 'Sample client A', value: 480000, billed: 300000, collected: 180000, startOn: '2026-09-01', status: 'running' },
        { id: uid(), name: 'Sample: road resurfacing', client: 'Sample client B', value: 260000, billed: 260000, collected: 260000, startOn: '2026-06-10', status: 'closed' }
      ]);
    }
    if (M.currentUser() && !recs('menu').length) {
      put('menu', [
        { id: uid(), item: 'Sample: grilled chicken plate', price: 180, cost: 96 },
        { id: uid(), item: 'Sample: lentil soup', price: 60, cost: 18 },
        { id: uid(), item: 'Sample: mixed grill', price: 320, cost: 232 },
        { id: uid(), item: 'Sample: soft drink', price: 25, cost: 6 }
      ]);
    }
    if (M.currentUser() && !recs('runs').length) {
      put('runs', [
        { id: uid(), product: 'Sample: carton 500ml', planned: 12000, produced: 11400, date: '2026-12-03' },
        { id: uid(), product: 'Sample: carton 500ml', planned: 12000, produced: 11880, date: '2026-12-05' },
        { id: uid(), product: 'Sample: carton 1L', planned: 8000, produced: 7320, date: '2026-12-06' }
      ]);
    }
  } catch (e) { /* storage not ready */ }

  syncModules();

  function ensureNav() {
    try {
      var nav = document.getElementById('side-nav');
      if (!nav) return;
      var missing = MODS[field()].some(function (m) { return !nav.querySelector('a[href$="/' + m.id + '"]'); });
      if (missing && M.render) M.render();
    } catch (e) { /* keep the page alive */ }
  }
  setTimeout(ensureNav, 300);
  setTimeout(ensureNav, 1200);

  setTimeout(swap, 0);
  setTimeout(swap, 600);
  setTimeout(swap, 1500);
})();
