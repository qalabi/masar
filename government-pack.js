/* Masar — government fields: municipalities, tax and licensing.
   Each field gets its own desk on the same login and the same records.
   Everything is computed from records already stored by the government
   section; nothing here invents a rule, an amount or a deadline. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function recs(mod) { return store.get('data.government.' + mod, []) || []; }
  function put(mod, list) { store.set('data.government.' + mod, list); }
  function uid() { return 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function num(x) { return Number(x || 0); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function days(a, b) {
    if (!a) return null;
    var d1 = new Date(a + 'T00:00:00'), d2 = new Date((b || today()) + 'T00:00:00');
    if (isNaN(d1) || isNaN(d2)) return null;
    return Math.round((d2 - d1) / 86400000);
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
      'Sample data only. Every record here is an example for the prototype; no real citizen, taxpayer or licence holder data belongs on this screen.',
      'بيانات نموذجية فقط. كل سجل هنا مثال للعرض التجريبي؛ مفيش بيانات مواطنين أو ممولين أو مرخّص لهم حقيقية على الشاشة دي.') });
  }
  function input(attrs) {
    var a = { style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px;min-width:150px' };
    Object.keys(attrs || {}).forEach(function (k) { a[k] = attrs[k]; });
    return h('input', a);
  }
  function labelled(label, el) {
    return h('div', null, h('label', { class: 'small muted', text: label }), h('div', null, el));
  }
  function row() { return h('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:10px' }); }

  /* ---------- fields ---------- */
  var VERT = {
    municipalities: { en: 'Municipalities', ar: 'البلديات' },
    tax: { en: 'Tax office', ar: 'الضرائب' },
    licensing: { en: 'Licensing', ar: 'التراخيص' }
  };
  function field() {
    var v = store.get('vertical.government', 'municipalities');
    return VERT[v] ? v : 'municipalities';
  }
  var MODS = {
    municipalities: [
      { id: 'servicedesk', name: { en: 'Service desk', ar: 'مكتب الخدمة' }, icon: 'inbox' },
      { id: 'complaintsdesk', name: { en: 'Complaints desk', ar: 'مكتب الشكاوى' }, icon: 'alert' }
    ],
    tax: [
      { id: 'filings', name: { en: 'Filings register', ar: 'سجل الإقرارات' }, icon: 'book' },
      { id: 'taxdues', name: { en: 'Dues by period', ar: 'المستحقات حسب الفترة' }, icon: 'cash' }
    ],
    licensing: [
      { id: 'renewals', name: { en: 'Renewals due', ar: 'تجديدات مستحقة' }, icon: 'badge' },
      { id: 'licenceaudit', name: { en: 'Licence audit', ar: 'تدقيق التراخيص' }, icon: 'check' }
    ]
  };
  var ALL_IDS = [];
  Object.keys(MODS).forEach(function (k) { MODS[k].forEach(function (m) { ALL_IDS.push(m.id); }); });

  function syncModules() {
    var S = window.Schema;
    var gov = S && S.sectors && S.sectors.filter(function (s) { return s.id === 'government'; })[0];
    if (!gov) return;
    gov.modules = gov.modules.filter(function (m) { return ALL_IDS.indexOf(m.id) < 0; });
    MODS[field()].forEach(function (m) {
      gov.modules.push({ id: m.id, name: m.name, icon: m.icon, custom: m.id,
        fields: [{ id: 'title', label: { en: 'Title', ar: 'العنوان' }, type: 'text' }], columns: ['title'] });
    });
  }
  function setField(v) {
    store.set('vertical.government', v);
    syncModules();
    if (location.hash !== '#/government') location.hash = '#/government';
    if (M.render) M.render();
  }

  /* ---------- municipalities: service desk ---------- */
  function slaDays() {
    var s = store.get('settings', {}) || {};
    return num(s.govSlaDays) || 14;
  }
  function paintServiceDesk(root) {
    var reqs = recs('requests');
    var open = reqs.filter(function (r) { return String(r.status || '') !== 'done' && String(r.status || '') !== 'closed'; });
    var sla = slaDays();
    var late = open.filter(function (r) { var d = days(r.date); return d !== null && d > sla; });

    M.clear(root);
    root.appendChild(title(tx('Service desk', 'مكتب الخدمة'),
      tx(open.length + ' open requests, ' + late.length + ' past the ' + sla + ' day line.', open.length + ' طلب مفتوح، ' + late.length + ' عدّوا خط ' + sla + ' يوم.')));

    var f = row();
    var inDays = input({ type: 'number', min: '1', value: String(sla), style: 'width:110px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var saveBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Save line', 'حفظ الحد') });
    saveBtn.addEventListener('click', function () {
      var s = store.get('settings', {}) || {};
      s.govSlaDays = num(inDays.value) || 14;
      store.set('settings', s);
      M.toast(tx('Saved.', 'تم الحفظ.'), 'ok');
      paintServiceDesk(root);
    });
    f.appendChild(labelled(tx('Days before a request counts as late', 'عدد الأيام قبل ما الطلب يُعدّ متأخر'), inDays));
    f.appendChild(saveBtn);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    var byType = {};
    open.forEach(function (r) {
      var k = r.type || tx('Unspecified', 'غير محدد');
      byType[k] = byType[k] || { n: 0, late: 0 };
      byType[k].n++;
      var d = days(r.date);
      if (d !== null && d > sla) byType[k].late++;
    });
    var rows = Object.keys(byType).sort().map(function (k) {
      return [k, String(byType[k].n), String(byType[k].late)];
    });
    root.appendChild(panel(tx('Open requests by type', 'الطلبات المفتوحة حسب النوع'),
      table([tx('Type', 'النوع'), tx('Open', 'مفتوح'), tx('Late', 'متأخر')], rows, tx('No open requests.', 'مفيش طلبات مفتوحة.'))));

    var detail = open.map(function (r) {
      var d = days(r.date);
      return [r.code || '', r.citizen || '', r.type || '', r.date || '', d === null ? '—' : String(d), d !== null && d > sla ? tx('Late', 'متأخر') : tx('On time', 'في الوقت')];
    }).sort(function (a, b) { return num(b[4]) - num(a[4]); });
    root.appendChild(panel(tx('Oldest open first', 'الأقدم أولًا'),
      table([tx('Code', 'الرمز'), tx('Citizen', 'مقدّم الطلب'), tx('Type', 'النوع'), tx('Received', 'تاريخ الاستلام'), tx('Days open', 'أيام مفتوح'), tx('State', 'الحالة')],
        detail, tx('No open requests.', 'مفيش طلبات مفتوحة.'))));
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'The day line is a working threshold you set here; it is not a statutory deadline.',
      'الحد بالأيام هو حد عملي تحدده من هنا؛ مش مدة قانونية.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- municipalities: complaints desk ---------- */
  function paintComplaintsDesk(root) {
    var list = recs('complaints');
    var open = list.filter(function (c) { return String(c.status || 'open') === 'open'; });
    var answered = list.filter(function (c) { return String(c.status || '') === 'answered'; });
    var closed = list.filter(function (c) { return String(c.status || '') === 'closed'; });
    M.clear(root);
    root.appendChild(title(tx('Complaints desk', 'مكتب الشكاوى'),
      tx(list.length + ' complaints: ' + open.length + ' open, ' + answered.length + ' answered, ' + closed.length + ' closed.',
        list.length + ' شكوى: ' + open.length + ' مفتوحة، ' + answered.length + ' تم الرد، ' + closed.length + ' مغلقة.')));
    var rows = list.map(function (c) {
      var d = days(c.date);
      return [c.date || '', c.citizen || '', (c.subject || '').slice(0, 60), c.status || 'open', d === null ? '—' : String(d), c.reply ? tx('Replied', 'تم الرد') : tx('No reply yet', 'بدون رد')];
    }).sort(function (a, b) { return num(b[4]) - num(a[4]); });
    root.appendChild(panel(tx('All complaints, oldest first', 'كل الشكاوى، الأقدم أولًا'),
      table([tx('Date', 'التاريخ'), tx('Citizen', 'مقدّم الشكوى'), tx('Subject', 'الموضوع'), tx('Status', 'الحالة'), tx('Days', 'أيام'), tx('Reply', 'الرد')],
        rows, tx('No complaints recorded.', 'مفيش شكاوى مسجلة.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- tax: filings ---------- */
  function paintFilings(root) {
    var list = recs('filings');
    var t = today();
    var late = list.filter(function (f) { return !f.paidOn && f.dueOn && f.dueOn < t; });
    var paid = list.filter(function (f) { return !!f.paidOn; });
    M.clear(root);
    root.appendChild(title(tx('Filings register', 'سجل الإقرارات'),
      tx(list.length + ' filings, ' + late.length + ' past their due date without payment.', list.length + ' إقرار، ' + late.length + ' عدّوا تاريخ الاستحقاق بدون سداد.')));

    var f2 = row();
    var who = input({ placeholder: tx('Taxpayer', 'الممول') });
    var period = input({ placeholder: tx('Period (e.g. 2026-11)', 'الفترة (مثال 2026-11)') });
    var due = input({ type: 'date', style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var amount = input({ type: 'number', placeholder: '0', style: 'width:120px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var addBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add filing', 'إضافة إقرار') });
    addBtn.addEventListener('click', function () {
      if (!who.value.trim()) { M.toast(tx('Taxpayer is required.', 'اسم الممول مطلوب.'), 'warn'); return; }
      var l = recs('filings');
      l.push({ id: uid(), taxpayer: who.value.trim(), period: period.value.trim(), dueOn: due.value || '', amount: num(amount.value), paidOn: '' });
      put('filings', l);
      paintFilings(root);
    });
    f2.appendChild(labelled(tx('Taxpayer', 'الممول'), who));
    f2.appendChild(labelled(tx('Period', 'الفترة'), period));
    f2.appendChild(labelled(tx('Due', 'الاستحقاق'), due));
    f2.appendChild(labelled(tx('Amount', 'المبلغ'), amount));
    f2.appendChild(addBtn);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f2)));

    var holder = h('div');
    holder.appendChild(table([tx('Taxpayer', 'الممول'), tx('Period', 'الفترة'), tx('Due', 'الاستحقاق'), tx('Amount', 'المبلغ'), tx('Paid on', 'تاريخ السداد'), tx('State', 'الحالة')],
      list.map(function (x) {
        var state = x.paidOn ? (x.dueOn && x.paidOn > x.dueOn ? tx('Paid late', 'سُدد متأخر') : tx('Paid', 'مسدد'))
          : (x.dueOn && x.dueOn < t ? tx('Overdue', 'متأخر') : tx('Waiting', 'منتظر'));
        return [x.taxpayer || '', x.period || '', x.dueOn || '', num(x.amount).toLocaleString(L() === 'ar' ? 'ar-u-nu-latn' : 'en-US'), x.paidOn || '—', state];
      }), tx('No filings yet.', 'مفيش إقرارات بعد.')));
    root.appendChild(panel(tx('All filings', 'كل الإقرارات'), holder));

    if (late.length) {
      var btns = h('div');
      late.forEach(function (x) {
        var b = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Mark paid today: ' + (x.taxpayer || ''), 'تسجيل سداد اليوم: ' + (x.taxpayer || '')) });
        b.addEventListener('click', function () {
          var l = recs('filings');
          l.forEach(function (y) { if (y.id === x.id) y.paidOn = today(); });
          put('filings', l);
          paintFilings(root);
        });
        btns.appendChild(h('div', { style: 'margin-bottom:6px' }, b));
      });
      root.appendChild(panel(tx('Overdue', 'متأخر'), btns));
    }
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      paid.length + ' filings are recorded as paid. Amounts and dates come from the records here; this screen does not compute tax.',
      paid.length + ' إقرار مسجل كمسدد. المبالغ والتواريخ من السجلات هنا؛ الشاشة ما بتحسبش ضريبة.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- tax: dues by period ---------- */
  function paintTaxDues(root) {
    var list = recs('filings');
    var by = {};
    list.forEach(function (f) {
      var k = f.period || '—';
      by[k] = by[k] || { due: 0, paid: 0, n: 0 };
      by[k].n++;
      by[k].due += num(f.amount);
      if (f.paidOn) by[k].paid += num(f.amount);
    });
    M.clear(root);
    root.appendChild(title(tx('Dues by period', 'المستحقات حسب الفترة'),
      tx('Filed amounts and what is recorded as paid, period by period.', 'المبالغ المقدّمة والمسجل سدادها، فترة بفترة.')));
    var keys = Object.keys(by).sort().reverse();
    var rows = keys.map(function (k) {
      var b = by[k];
      return [k, String(b.n), b.due.toLocaleString(L() === 'ar' ? 'ar-u-nu-latn' : 'en-US'), b.paid.toLocaleString(L() === 'ar' ? 'ar-u-nu-latn' : 'en-US'), (b.due - b.paid).toLocaleString(L() === 'ar' ? 'ar-u-nu-latn' : 'en-US')];
    });
    root.appendChild(panel(tx('Per period', 'لكل فترة'),
      table([tx('Period', 'الفترة'), tx('Filings', 'الإقرارات'), tx('Filed', 'المقدّم'), tx('Paid', 'المسدد'), tx('Gap', 'الفرق')], rows,
        tx('No filings yet.', 'مفيش إقرارات بعد.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- licensing: renewals ---------- */
  function paintRenewals(root) {
    var list = recs('licences');
    var t = today();
    var rows = list.map(function (l) {
      var d = days(t, l.expires);
      return { l: l, left: d };
    }).filter(function (x) { return x.left !== null; })
      .sort(function (a, b) { return a.left - b.left; });
    var expired = rows.filter(function (x) { return x.left < 0; });
    var soon = rows.filter(function (x) { return x.left >= 0 && x.left <= 60; });
    M.clear(root);
    root.appendChild(title(tx('Renewals due', 'تجديدات مستحقة'),
      tx(expired.length + ' expired, ' + soon.length + ' due within 60 days.', expired.length + ' منتهي، ' + soon.length + ' ينتهي خلال 60 يوم.')));
    root.appendChild(panel(tx('Expired', 'منتهية'),
      table([tx('Holder', 'المرخّص له'), tx('Type', 'النوع'), tx('Number', 'الرقم'), tx('Expired', 'انتهى'), tx('Days ago', 'أيام مضت'), tx('Status', 'الحالة')],
        expired.map(function (x) { return [x.l.holder || '', x.l.type || '', x.l.number || '', x.l.expires || '', String(-x.left), x.l.status || '']; }),
        tx('Nothing has expired.', 'مفيش تراخيص منتهية.'))));
    root.appendChild(panel(tx('Due within 60 days', 'ينتهي خلال 60 يوم'),
      table([tx('Holder', 'المرخّص له'), tx('Type', 'النوع'), tx('Number', 'الرقم'), tx('Expires', 'ينتهي'), tx('Days left', 'الأيام المتبقية'), tx('Status', 'الحالة')],
        soon.map(function (x) { return [x.l.holder || '', x.l.type || '', x.l.number || '', x.l.expires || '', String(x.left), x.l.status || '']; }),
        tx('Nothing is due in the next 60 days.', 'مفيش تراخيص تنتهي في الستين يوم الجاية.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- licensing: audit ---------- */
  function paintLicenceAudit(root) {
    var list = recs('licences');
    var t = today();
    var mismatch = list.filter(function (l) {
      var d = days(t, l.expires);
      return String(l.status || '') === 'active' && d !== null && d < 0;
    });
    var missing = list.filter(function (l) { return !l.number || !l.issued || !l.expires; });
    M.clear(root);
    root.appendChild(title(tx('Licence audit', 'تدقيق التراخيص'),
      tx('Records whose status and dates do not agree, and records missing a number or a date.', 'سجلات حالتها وتواريخها مش متوافقة، وسجلات ناقصة رقم أو تاريخ.')));
    root.appendChild(panel(tx('Active but past the expiry date', 'ساري لكن عدّى تاريخ الانتهاء'),
      table([tx('Holder', 'المرخّص له'), tx('Number', 'الرقم'), tx('Expires', 'ينتهي'), tx('Status', 'الحالة')],
        mismatch.map(function (l) { return [l.holder || '', l.number || '—', l.expires || '—', l.status || '']; }),
        tx('No contradictions found.', 'مفيش تعارض.'))));
    root.appendChild(panel(tx('Missing number or date', 'ناقص رقم أو تاريخ'),
      table([tx('Holder', 'المرخّص له'), tx('Number', 'الرقم'), tx('Issued', 'الإصدار'), tx('Expires', 'ينتهي')],
        missing.map(function (l) { return [l.holder || '', l.number || '—', l.issued || '—', l.expires || '—']; }),
        tx('Every record is complete.', 'كل السجلات مكتملة.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- the field picker on the government home ---------- */
  function paintFieldBar(root) {
    if (root.querySelector('[data-gov-fields]')) return;
    var bar = h('div', { 'data-gov-fields': '1', style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 14px' });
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
    '/government': paintFieldBar,
    '/government/servicedesk': paintServiceDesk,
    '/government/complaintsdesk': paintComplaintsDesk,
    '/government/filings': paintFilings,
    '/government/taxdues': paintTaxDues,
    '/government/renewals': paintRenewals,
    '/government/licenceaudit': paintLicenceAudit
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
    if (r === '/government') {
      if (!M.currentUser()) return;
      painting = true;
      try { fn(v); } catch (e) { /* keep the page alive */ }
      painting = false;
      return;
    }
    if (v.getAttribute('data-gov-page')) return;
    if (!M.currentUser()) return;
    painting = true;
    try { fn(v); v.setAttribute('data-gov-page', '1'); } catch (e) { /* keep the page alive */ }
    painting = false;
  }
  new MutationObserver(swap).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () {
    var v = document.getElementById('view');
    if (v) v.removeAttribute('data-gov-page');
    setTimeout(swap, 0);
  });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (v) {
      v.removeAttribute('data-gov-page');
      var bar = v.querySelector('[data-gov-fields]');
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    }
    setTimeout(swap, 0);
  });

  /* ---------- sample records, only when a list is empty ---------- */
  try {
    if (M.currentUser() && !recs('filings').length) {
      put('filings', [
        { id: uid(), taxpayer: 'Sample taxpayer A', period: '2026-10', dueOn: '2026-11-15', amount: 12000, paidOn: '2026-11-12' },
        { id: uid(), taxpayer: 'Sample taxpayer B', period: '2026-10', dueOn: '2026-11-15', amount: 8400, paidOn: '' },
        { id: uid(), taxpayer: 'Sample taxpayer C', period: '2026-11', dueOn: '2026-12-15', amount: 15600, paidOn: '' }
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
