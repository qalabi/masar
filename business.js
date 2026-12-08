/* Masar — business: stock movement ledger, purchase orders, profit and margin.
   Quantities are derived from movements; the stored stock value is treated as the
   opening balance captured the first time a product gets a movement. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function uid() { return 'mv' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function recs(mod) { return store.get('data.business.' + mod, []) || []; }
  function save(mod, list) { store.set('data.business.' + mod, list); }
  function movements() { return store.get('data.business.movements', []) || []; }
  function saveMovements(l) { store.set('data.business.movements', l); }
  function orders() { return store.get('data.business.orders', []) || []; }
  function saveOrders(l) { store.set('data.business.orders', l); }
  function updateOrder(id, patch) {
    var l = orders();
    l.forEach(function (x) { if (x.id === id) { Object.keys(patch).forEach(function (k) { x[k] = patch[k]; }); } });
    saveOrders(l);
  }
  function openings() { return store.get('data.business.opening', {}) || {}; }
  function saveOpenings(o) { store.set('data.business.opening', o); }
  function products() { return recs('products'); }
  function nameOf(list, id) {
    var r = list.filter(function (x) { return x.id === id; })[0];
    return r ? (r.name || r.title || id) : '—';
  }
  function canEdit(mod) {
    var u = M.currentUser();
    if (!u) return false;
    if (u.role === 'owner') return true;
    var rid = (u.roles || {}).business;
    if (!rid) return false;
    var list = ((window.Schema || {}).roles || {}).business || [];
    var r = list.filter(function (x) { return x.id === rid; })[0];
    if (!r) return false;
    if (r.all) return true;
    return (r.edit || []).indexOf(mod) >= 0;
  }

  var REASONS = [
    { id: 'purchase', en: 'Purchase received', ar: 'شراء وارد' },
    { id: 'sale', en: 'Sale', ar: 'بيع' },
    { id: 'return', en: 'Customer return', ar: 'مرتجع من عميل' },
    { id: 'damage', en: 'Damage or loss', ar: 'تلف أو فقد' },
    { id: 'count', en: 'Stock count correction', ar: 'تصحيح جرد' },
    { id: 'transfer', en: 'Transfer', ar: 'نقل' }
  ];
  function reasonLabel(id) {
    var r = REASONS.filter(function (x) { return x.id === id; })[0];
    return r ? (r[L()] || r.en) : (id || '—');
  }
  var ORDER_STATUS = {
    draft: { en: 'Draft', ar: 'مسودة' }, sent: { en: 'Sent', ar: 'مُرسل' },
    received: { en: 'Received', ar: 'مستلم' }, cancelled: { en: 'Cancelled', ar: 'ملغى' }
  };
  function orderStatus(s) { var x = ORDER_STATUS[s]; return x ? (x[L()] || x.en) : (s || '—'); }

  /* ---------- derived quantities ---------- */

  function ledgerFor(productId) {
    return movements().filter(function (m) { return m.productId === productId; })
      .sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')); });
  }
  function totalsFor(productId) {
    var list = ledgerFor(productId);
    var inn = 0, out = 0;
    list.forEach(function (m) { var q = Number(m.qty) || 0; if (m.dir === 'out') out += q; else inn += q; });
    var opening = openings()[productId];
    if (opening === undefined) {
      var p = products().filter(function (x) { return x.id === productId; })[0];
      opening = p ? Number(p.stock) || 0 : 0;
    }
    return { opening: Number(opening) || 0, in: inn, out: out, current: (Number(opening) || 0) + inn - out, count: list.length };
  }
  function pushStockToRecord(productId) {
    var t = totalsFor(productId);
    if (!t.count) return;
    var list = products();
    var p = list.filter(function (x) { return x.id === productId; })[0];
    if (!p) return;
    p.stock = t.current;
    save('products', list);
  }
  function addMovement(productId, dir, qty, reason, date, note) {
    var op = openings();
    if (op[productId] === undefined) {
      var p = products().filter(function (x) { return x.id === productId; })[0];
      op[productId] = p ? Number(p.stock) || 0 : 0;
      saveOpenings(op);
    }
    var list = movements();
    list.push({ id: uid(), productId: productId, dir: dir, qty: Number(qty) || 0, reason: reason, date: date, note: note || '' });
    saveMovements(list);
    pushStockToRecord(productId);
  }

  /* ---------- shared bits ---------- */

  function shell(title, sub) {
    var body = h('div', { class: 'panel-body' });
    var p = h('div', { class: 'panel' }, h('div', { class: 'panel-head' }, h('h2', { text: title }), h('span', { class: 'muted small', text: sub || '' })), body);
    return { panel: p, body: body };
  }
  function field(labelText, input) {
    return h('label', { class: 'field', style: 'display:flex;flex-direction:column;gap:4px;min-width:120px' },
      h('span', { class: 'small muted', text: labelText }), input);
  }
  function select(options, value, onChange) {
    var s = h('select', { style: 'min-width:150px' });
    options.forEach(function (o) { s.appendChild(h('option', { value: o.v, text: o.t, selected: o.v === value })); });
    if (onChange) s.addEventListener('change', function () { onChange(s.value); });
    return s;
  }
  function stats(items) {
    return h('div', { class: 'stat-row', style: 'margin-bottom:12px' },
      items.map(function (i) {
        return h('div', { class: 'stat-card' },
          h('div', { class: 'k', text: i.k }),
          h('div', { class: 'v', style: 'unicode-bidi:plaintext', text: i.v }));
      }));
  }

  /* ---------- stock movements ---------- */

  function movementsPanel(root) {
    var list = products();
    if (!list.length) return;
    var state = { product: list[0].id };
    var w = shell(tx('Stock movements', 'حركة المخزون'), tx('Every in and out, with the quantity derived from them', 'كل وارد وصادر، والكمية محسوبة منه'));
    root.appendChild(w.panel);

    var picker = select(list.map(function (p) { return { v: p.id, t: p.name || p.id }; }), state.product, function (v) { state.product = v; paint(); });
    w.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px' }, field(tx('Product', 'المنتج'), picker)));

    if (canEdit('products')) {
      var d = h('input', { type: 'date', value: M.todayISO(), style: 'max-width:170px' });
      var dir = select([{ v: 'in', t: tx('In', 'وارد') }, { v: 'out', t: tx('Out', 'صادر') }], 'in');
      var qty = h('input', { type: 'number', min: '1', value: '1', style: 'max-width:110px' });
      var reason = select(REASONS.map(function (r) { return { v: r.id, t: r[L()] || r.en }; }), 'purchase');
      var note = h('input', { type: 'text', placeholder: tx('Note (optional)', 'ملاحظة (اختياري)'), style: 'min-width:180px' });
      w.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;padding:12px;border:1px solid #e6e2d8;border-radius:10px;margin-bottom:14px' },
        field(tx('Date', 'التاريخ'), d),
        field(tx('Direction', 'الاتجاه'), dir),
        field(tx('Quantity', 'الكمية'), qty),
        field(tx('Reason', 'السبب'), reason),
        field(tx('Note', 'ملاحظة'), note),
        h('button', {
          class: 'btn btn-primary', type: 'button', text: tx('Record movement', 'تسجيل حركة'),
          onclick: function () {
            var q = Number(qty.value) || 0;
            if (q <= 0) { M.toast(tx('Enter a quantity above zero', 'أدخل كمية أكبر من صفر')); return; }
            addMovement(state.product, dir.value, q, reason.value, d.value || M.todayISO(), note.value);
            M.toast(tx('Movement recorded', 'تم تسجيل الحركة'));
            paint();
          }
        })));
    }

    var out = h('div');
    w.body.appendChild(out);

    function paint() {
      M.clear(out);
      var t = totalsFor(state.product);
      var p = products().filter(function (x) { return x.id === state.product; })[0] || {};
      out.appendChild(stats([
        { k: tx('Opening', 'الرصيد الافتتاحي'), v: String(t.opening) },
        { k: tx('In', 'وارد'), v: '+' + t.in },
        { k: tx('Out', 'صادر'), v: '−' + t.out },
        { k: tx('Current (derived)', 'الحالي (محسوب)'), v: String(t.current) }
      ]));
      if (t.count && Number(p.stock) !== t.current) {
        out.appendChild(h('p', { class: 'small', style: 'color:#a13d2b;unicode-bidi:plaintext', text: tx(
          'The stock record says ' + (Number(p.stock) || 0) + ', the movements say ' + t.current + '. Movements win: the record is updated from them.',
          'سجل المخزون يقول ' + (Number(p.stock) || 0) + '، والحركات تقول ' + t.current + '. الحركات هي المرجع: يُحدَّث السجل منها.') }));
      }

      var rows = ledgerFor(state.product);
      var table = h('table', { class: 'data-table' });
      table.appendChild(h('thead', null, h('tr', null,
        h('th', { text: tx('Date', 'التاريخ') }),
        h('th', { text: tx('Movement', 'الحركة') }),
        h('th', { text: tx('Quantity', 'الكمية') }),
        h('th', { text: tx('Reason', 'السبب') }),
        h('th', { text: tx('Balance', 'الرصيد') }),
        h('th', { text: tx('Note', 'ملاحظة') }))));
      var tb = h('tbody');
      if (!rows.length) {
        tb.appendChild(h('tr', null, h('td', { colspan: '6', class: 'muted', text: tx('No movements yet for this product.', 'لا توجد حركات لهذا المنتج بعد.') })));
      }
      var running = t.opening;
      rows.forEach(function (m) {
        var q = Number(m.qty) || 0;
        running += (m.dir === 'out' ? -q : q);
        tb.appendChild(h('tr', null,
          h('td', { style: 'unicode-bidi:plaintext', text: M.fmtDate(m.date) }),
          h('td', { text: m.dir === 'out' ? tx('Out', 'صادر') : tx('In', 'وارد') }),
          h('td', { style: 'unicode-bidi:plaintext', text: (m.dir === 'out' ? '−' : '+') + q }),
          h('td', { text: reasonLabel(m.reason) }),
          h('td', { style: 'unicode-bidi:plaintext', text: String(running) }),
          h('td', { class: 'muted', text: m.note || '—' })));
      });
      table.appendChild(tb);
      out.appendChild(h('div', { style: 'overflow-x:auto' }, table));

      var headers = [tx('Date', 'التاريخ'), tx('Movement', 'الحركة'), tx('Quantity', 'الكمية'), tx('Reason', 'السبب'), tx('Balance', 'الرصيد'), tx('Note', 'ملاحظة')];
      var data = [];
      var run2 = t.opening;
      rows.forEach(function (m) {
        var q = Number(m.qty) || 0;
        run2 += (m.dir === 'out' ? -q : q);
        data.push([m.date || '', m.dir === 'out' ? 'out' : 'in', q, reasonLabel(m.reason), run2, m.note || '']);
      });
      out.appendChild(h('div', { style: 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export Excel (.xls)', 'تصدير Excel (.xls)'), onclick: function () {
          M.exportXls('stock-movements', tx('Stock movements', 'حركة المخزون') + ' — ' + (p.name || ''), headers, data);
        } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export CSV', 'تصدير CSV'), onclick: function () {
          M.exportCsv('stock-movements', headers, data);
        } }),
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print ledger', 'طباعة السجل'), onclick: function () {
          M.printSection(tx('Stock movements', 'حركة المخزون') + ' — ' + (p.name || ''));
        } })));
    }
    paint();
  }

  /* ---------- purchase orders ---------- */

  function ordersPanel(root) {
    var w = shell(tx('Purchase orders', 'أوامر الشراء'), tx('What was ordered from suppliers, and what arrived', 'ما طُلب من الموردين وما وصل'));
    root.appendChild(w.panel);
    var sup = recs('suppliers'), prod = products();
    var out = h('div');
    w.body.appendChild(out);

    if (canEdit('suppliers') && sup.length && prod.length) {
      var s = select(sup.map(function (x) { return { v: x.id, t: x.name || x.id }; }), sup[0].id);
      var pr = select(prod.map(function (x) { return { v: x.id, t: x.name || x.id }; }), prod[0].id);
      var q = h('input', { type: 'number', min: '1', value: '1', style: 'max-width:100px' });
      var uc = h('input', { type: 'number', min: '0', step: '0.01', value: '0', style: 'max-width:120px' });
      var od = h('input', { type: 'date', value: M.todayISO(), style: 'max-width:165px' });
      var ed = h('input', { type: 'date', style: 'max-width:165px' });
      w.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;padding:12px;border:1px solid #e6e2d8;border-radius:10px;margin-bottom:14px' },
        field(tx('Supplier', 'المورد'), s),
        field(tx('Product', 'المنتج'), pr),
        field(tx('Quantity', 'الكمية'), q),
        field(tx('Unit cost', 'تكلفة الوحدة'), uc),
        field(tx('Order date', 'تاريخ الطلب'), od),
        field(tx('Expected', 'متوقع'), ed),
        h('button', {
          class: 'btn btn-primary', type: 'button', text: tx('Create order', 'إنشاء أمر'),
          onclick: function () {
            var list = orders();
            list.push({
              id: uid(), supplierId: s.value, productId: pr.value, qty: Number(q.value) || 0,
              unitCost: Number(uc.value) || 0, orderDate: od.value || M.todayISO(), expected: ed.value || '',
              status: 'draft', notes: ''
            });
            saveOrders(list);
            M.toast(tx('Purchase order created', 'تم إنشاء أمر الشراء'));
            paint();
          }
        })));
    }

    function paint() {
      M.clear(out);
      var list = orders().sort(function (a, b) { return String(b.orderDate || '').localeCompare(String(a.orderDate || '')); });
      var table = h('table', { class: 'data-table' });
      table.appendChild(h('thead', null, h('tr', null,
        h('th', { text: tx('Order', 'الأمر') }),
        h('th', { text: tx('Supplier', 'المورد') }),
        h('th', { text: tx('Product', 'المنتج') }),
        h('th', { text: tx('Qty', 'الكمية') }),
        h('th', { text: tx('Unit cost', 'تكلفة الوحدة') }),
        h('th', { text: tx('Total', 'الإجمالي') }),
        h('th', { text: tx('Ordered', 'تاريخ الطلب') }),
        h('th', { text: tx('Expected', 'متوقع') }),
        h('th', { text: tx('Status', 'الحالة') }),
        h('th', { text: tx('Actions', 'إجراءات') }))));
      var tb = h('tbody');
      if (!list.length) {
        tb.appendChild(h('tr', null, h('td', { colspan: '10', class: 'muted', text: tx('No purchase orders yet.', 'لا توجد أوامر شراء بعد.') })));
      }
      list.forEach(function (o) {
        var total = (Number(o.qty) || 0) * (Number(o.unitCost) || 0);
        var actions = h('td');
        if (o.status === 'draft') {
          actions.appendChild(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Mark sent', 'تحديد كمُرسل'), onclick: function () {
            updateOrder(o.id, { status: 'sent' }); paint();
          } }));
        }
        if (o.status === 'sent' || o.status === 'draft') {
          actions.appendChild(h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Receive', 'استلام'), onclick: function () {
            updateOrder(o.id, { status: 'received' });
            addMovement(o.productId, 'in', Number(o.qty) || 0, 'purchase', o.orderDate || M.todayISO(),
              tx('Purchase order ', 'أمر شراء ') + String(o.id).slice(-6).toUpperCase());
            M.toast(tx('Received and added to stock', 'تم الاستلام وإضافته للمخزون'));
            paint();
          } }));
        }
        if (o.status !== 'received' && o.status !== 'cancelled') {
          actions.appendChild(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Cancel', 'إلغاء'), onclick: function () {
            updateOrder(o.id, { status: 'cancelled' }); paint();
          } }));
        }
        tb.appendChild(h('tr', null,
          h('td', { style: 'unicode-bidi:plaintext', text: String(o.id).slice(-6).toUpperCase() }),
          h('td', { text: nameOf(sup, o.supplierId) }),
          h('td', { text: nameOf(prod, o.productId) }),
          h('td', { style: 'unicode-bidi:plaintext', text: String(o.qty) }),
          h('td', { style: 'unicode-bidi:plaintext', text: M.money(Number(o.unitCost) || 0) }),
          h('td', { style: 'unicode-bidi:plaintext', text: M.money(total) }),
          h('td', { style: 'unicode-bidi:plaintext', text: o.orderDate ? M.fmtDate(o.orderDate) : '—' }),
          h('td', { style: 'unicode-bidi:plaintext', text: o.expected ? M.fmtDate(o.expected) : '—' }),
          h('td', { text: orderStatus(o.status) }),
          actions));
      });
      table.appendChild(tb);
      out.appendChild(h('div', { style: 'overflow-x:auto' }, table));

      var open = list.filter(function (o) { return o.status === 'sent' || o.status === 'draft'; });
      var openValue = 0;
      open.forEach(function (o) { openValue += (Number(o.qty) || 0) * (Number(o.unitCost) || 0); });
      out.appendChild(h('p', { class: 'muted small', style: 'margin-top:10px;unicode-bidi:plaintext', text: tx(
        open.length + ' open order(s), ' + M.money(openValue) + ' still to arrive.',
        open.length + ' أمر مفتوح، بقيمة ' + M.money(openValue) + ' لم يصل بعد.') }));

      var headers = [tx('Order', 'الأمر'), tx('Supplier', 'المورد'), tx('Product', 'المنتج'), tx('Qty', 'الكمية'), tx('Unit cost', 'تكلفة الوحدة'), tx('Total', 'الإجمالي'), tx('Ordered', 'تاريخ الطلب'), tx('Expected', 'متوقع'), tx('Status', 'الحالة')];
      var data = list.map(function (o) {
        return [String(o.id).slice(-6).toUpperCase(), nameOf(sup, o.supplierId), nameOf(prod, o.productId), o.qty, o.unitCost,
          (Number(o.qty) || 0) * (Number(o.unitCost) || 0), o.orderDate || '', o.expected || '', orderStatus(o.status)];
      });
      out.appendChild(h('div', { style: 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export Excel (.xls)', 'تصدير Excel (.xls)'), onclick: function () {
          M.exportXls('purchase-orders', tx('Purchase orders', 'أوامر الشراء'), headers, data);
        } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export CSV', 'تصدير CSV'), onclick: function () {
          M.exportCsv('purchase-orders', headers, data);
        } }),
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print orders', 'طباعة الأوامر'), onclick: function () {
          M.printSection(tx('Purchase orders', 'أوامر الشراء'));
        } })));
    }
    paint();
  }

  /* ---------- profit and margin ---------- */

  function marginsPanel(root) {
    var w = shell(tx('Profit and margin', 'الربح والهامش'), tx('From recorded sales, priced at each product cost', 'من المبيعات المسجلة بتكلفة كل منتج'));
    root.appendChild(w.panel);
    var sales = recs('sales'), prod = products();
    var byProduct = {};
    sales.forEach(function (s) {
      var key = s.productId || '—';
      var qty = Number(s.qty) || 0;
      var price = Number(s.unitPrice) || 0;
      var p = prod.filter(function (x) { return x.id === key; })[0] || {};
      var cost = (Number(p.cost) || 0) * qty;
      byProduct[key] = byProduct[key] || { qty: 0, revenue: 0, cost: 0 };
      byProduct[key].qty += qty;
      byProduct[key].revenue += qty * price;
      byProduct[key].cost += cost;
    });
    var rows = Object.keys(byProduct).map(function (k) { return { id: k, v: byProduct[k] }; });
    var revenue = 0, cost = 0;
    rows.forEach(function (r) { revenue += r.v.revenue; cost += r.v.cost; });
    var margin = revenue - cost;
    var pct = revenue ? Math.round((margin / revenue) * 1000) / 10 : 0;

    w.body.appendChild(stats([
      { k: tx('Revenue', 'الإيراد'), v: M.money(revenue) },
      { k: tx('Cost of goods', 'تكلفة البضاعة'), v: M.money(cost) },
      { k: tx('Gross margin', 'الهامش الإجمالي'), v: M.money(margin) },
      { k: tx('Margin %', 'نسبة الهامش'), v: pct + '%' }
    ]));

    var table = h('table', { class: 'data-table' });
    table.appendChild(h('thead', null, h('tr', null,
      h('th', { text: tx('Product', 'المنتج') }),
      h('th', { text: tx('Units sold', 'الوحدات المباعة') }),
      h('th', { text: tx('Revenue', 'الإيراد') }),
      h('th', { text: tx('Cost', 'التكلفة') }),
      h('th', { text: tx('Margin', 'الهامش') }),
      h('th', { text: tx('Margin %', 'نسبة الهامش') }))));
    var tb = h('tbody');
    if (!rows.length) {
      tb.appendChild(h('tr', null, h('td', { colspan: '6', class: 'muted', text: tx('No sales recorded yet.', 'لا توجد مبيعات مسجلة بعد.') })));
    }
    rows.forEach(function (r) {
      var m = r.v.revenue - r.v.cost;
      var p2 = r.v.revenue ? Math.round((m / r.v.revenue) * 1000) / 10 : 0;
      tb.appendChild(h('tr', null,
        h('td', { text: nameOf(prod, r.id) }),
        h('td', { style: 'unicode-bidi:plaintext', text: String(r.v.qty) }),
        h('td', { style: 'unicode-bidi:plaintext', text: M.money(r.v.revenue) }),
        h('td', { style: 'unicode-bidi:plaintext', text: M.money(r.v.cost) }),
        h('td', { style: 'unicode-bidi:plaintext', text: M.money(m) }),
        h('td', { style: 'unicode-bidi:plaintext', text: p2 + '%' })));
    });
    table.appendChild(tb);
    w.body.appendChild(h('div', { style: 'overflow-x:auto' }, table));

    var headers = [tx('Product', 'المنتج'), tx('Units sold', 'الوحدات المباعة'), tx('Revenue', 'الإيراد'), tx('Cost', 'التكلفة'), tx('Margin', 'الهامش'), tx('Margin %', 'نسبة الهامش')];
    var data = rows.map(function (r) {
      var m = r.v.revenue - r.v.cost;
      return [nameOf(prod, r.id), r.v.qty, r.v.revenue, r.v.cost, m, r.v.revenue ? Math.round((m / r.v.revenue) * 1000) / 10 : 0];
    });
    w.body.appendChild(h('div', { style: 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap' },
      h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export Excel (.xls)', 'تصدير Excel (.xls)'), onclick: function () {
        M.exportXls('profit-margin', tx('Profit and margin', 'الربح والهامش'), headers, data);
      } }),
      h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export CSV', 'تصدير CSV'), onclick: function () {
        M.exportCsv('profit-margin', headers, data);
      } }),
      h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print report', 'طباعة التقرير'), onclick: function () {
        M.printSection(tx('Profit and margin', 'الربح والهامش'));
      } })));
    w.body.appendChild(h('p', { class: 'muted small', style: 'margin-top:10px;unicode-bidi:plaintext', text: tx(
      'Cost uses the cost field on each product. Sales without a product, or products without a cost, count as zero cost.',
      'التكلفة تأتي من حقل التكلفة لكل منتج. المبيعات بلا منتج، أو المنتجات بلا تكلفة، تُحسب بتكلفة صفر.') }));
  }

  /* ---------- wiring ---------- */

  function route() { return (location.hash || '').replace(/^#/, ''); }
  function decorate() {
    if (!M.currentUser()) return;
    var v = document.getElementById('view');
    if (!v || v.getAttribute('data-biz')) return;
    var r = route();
    if (r === '/business/products') { v.setAttribute('data-biz', '1'); movementsPanel(v); }
    else if (r === '/business/suppliers') { v.setAttribute('data-biz', '1'); ordersPanel(v); }
    else if (r === '/business/sales') { v.setAttribute('data-biz', '1'); marginsPanel(v); }
  }
  var view = document.getElementById('view');
  if (!view) return;
  var busy = false;
  function tick() {
    if (busy) return;
    busy = true;
    try { decorate(); } catch (e) { /* keep the page alive */ }
    busy = false;
  }
  new MutationObserver(tick).observe(view, { childList: true });
  window.addEventListener('hashchange', function () {
    var v = document.getElementById('view');
    if (v) v.removeAttribute('data-biz');
    setTimeout(tick, 0);
  });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (!v) return;
    v.removeAttribute('data-biz');
    setTimeout(tick, 0);
  });
  setTimeout(tick, 0);
})();
