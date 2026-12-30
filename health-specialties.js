/* Masar — health specialties: dentistry, dermatology, paediatrics and internal
   medicine. Each specialty gets its own clinical desk on the same patients and
   the same medical file. Nothing here diagnoses anything: every screen records
   what the clinician entered and does the arithmetic around it. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function recs(mod) { return store.get('data.health.' + mod, []) || []; }
  function put(mod, list) { store.set('data.health.' + mod, list); }
  function uid() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function num(x) { return Number(x || 0); }
  function money(n) { return (Math.round(num(n) * 100) / 100).toLocaleString(L() === 'ar' ? 'ar-u-nu-latn' : 'en-US'); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function days(a, b) {
    if (!a) return null;
    var d1 = new Date(a + 'T00:00:00'), d2 = new Date((b || today()) + 'T00:00:00');
    if (isNaN(d1) || isNaN(d2)) return null;
    return Math.round((d2 - d1) / 86400000);
  }
  function patientName(id) {
    var p = recs('patients').filter(function (x) { return x.id === id; })[0];
    return p ? (p.name || id) : '—';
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
      'Sample data only. Every record here is an example for the prototype; no real patient data belongs on this screen.',
      'بيانات نموذجية فقط. كل سجل هنا مثال للعرض التجريبي؛ مفيش بيانات مرضى حقيقية على الشاشة دي.') });
  }
  function input(attrs) {
    var a = { style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px;min-width:130px' };
    Object.keys(attrs || {}).forEach(function (k) { a[k] = attrs[k]; });
    return h('input', a);
  }
  function selectEl(options, value) {
    var s = h('select', { style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px;min-width:170px' });
    options.forEach(function (o) {
      var el = h('option', { value: o.v, text: o.t });
      if (o.v === value) el.selected = true;
      s.appendChild(el);
    });
    return s;
  }
  function labelled(label, el) {
    return h('div', null, h('label', { class: 'small muted', text: label }), h('div', null, el));
  }
  function row() { return h('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:10px' }); }
  function patientOptions() {
    return recs('patients').map(function (p) { return { v: p.id, t: p.name || p.id }; });
  }

  /* ---------- specialties ---------- */
  var VERT = {
    general: { en: 'General', ar: 'عام' },
    dentistry: { en: 'Dentistry', ar: 'الأسنان' },
    dermatology: { en: 'Dermatology', ar: 'الجلدية' },
    pediatrics: { en: 'Paediatrics', ar: 'الأطفال' },
    internal: { en: 'Internal medicine', ar: 'الباطنة' }
  };
  function spec() {
    var v = store.get('vertical.health', 'general');
    return VERT[v] ? v : 'general';
  }
  var MODS = {
    general: [],
    dentistry: [{ id: 'dentistry', name: { en: 'Dental chart', ar: 'خريطة الأسنان' }, icon: 'grid' }],
    dermatology: [{ id: 'dermlog', name: { en: 'Lesion log', ar: 'سجل الجلد' }, icon: 'file' }],
    pediatrics: [{ id: 'growth', name: { en: 'Growth', ar: 'النمو' }, icon: 'chart' }],
    internal: [{ id: 'chronic', name: { en: 'Chronic conditions', ar: 'الأمراض المزمنة' }, icon: 'check' }]
  };
  var ALL_IDS = [];
  Object.keys(MODS).forEach(function (k) { MODS[k].forEach(function (m) { ALL_IDS.push(m.id); }); });

  function syncModules() {
    var S = window.Schema;
    var hp = S && S.sectors && S.sectors.filter(function (s) { return s.id === 'health'; })[0];
    if (!hp) return;
    hp.modules = hp.modules.filter(function (m) { return ALL_IDS.indexOf(m.id) < 0; });
    MODS[spec()].forEach(function (m) {
      hp.modules.push({ id: m.id, name: m.name, icon: m.icon, custom: m.id,
        fields: [{ id: 'title', label: { en: 'Title', ar: 'العنوان' }, type: 'text' }], columns: ['title'] });
    });
  }
  function setSpec(v) {
    store.set('vertical.health', v);
    syncModules();
    if (location.hash !== '#/health') location.hash = '#/health';
    if (M.render) M.render();
  }

  /* ---------- dentistry: dental chart ---------- */
  function paintDentistry(root) {
    var rowsAll = recs('dental');
    var pats = recs('patients');
    M.clear(root);
    root.appendChild(title(tx('Dental chart', 'خريطة الأسنان'),
      tx('What was found and what was done, tooth by tooth.', 'اللي اتلاقى واللي اتعمل، سن سن.')));

    var f = row();
    var pat = selectEl(patientOptions(), (pats[0] || {}).id);
    var tooth = input({ type: 'number', min: '11', max: '48', placeholder: '11', style: 'width:90px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var cond = input({ placeholder: tx('Finding', 'الملاحظة') });
    var treat = input({ placeholder: tx('Treatment', 'العلاج') });
    var cost = input({ type: 'number', placeholder: '0', style: 'width:110px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var add = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Record', 'تسجيل') });
    add.addEventListener('click', function () {
      if (!cond.value.trim()) { M.toast(tx('A finding is required.', 'الملاحظة مطلوبة.'), 'warn'); return; }
      var l = recs('dental');
      l.push({ id: uid(), patientId: pat.value, tooth: num(tooth.value), condition: cond.value.trim(), treatment: treat.value.trim(), cost: num(cost.value), date: today() });
      put('dental', l);
      paintDentistry(root);
    });
    f.appendChild(labelled(tx('Patient', 'المريض'), pat));
    f.appendChild(labelled(tx('Tooth', 'السن'), tooth));
    f.appendChild(labelled(tx('Finding', 'الملاحظة'), cond));
    f.appendChild(labelled(tx('Treatment', 'العلاج'), treat));
    f.appendChild(labelled(tx('Cost', 'التكلفة'), cost));
    f.appendChild(add);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    pats.forEach(function (p) {
      var mine = rowsAll.filter(function (x) { return x.patientId === p.id; });
      if (!mine.length) return;
      var plan = mine.reduce(function (a, x) { return a + num(x.cost); }, 0);
      root.appendChild(panel(patientName(p.id) + ' · ' + tx('treatment plan', 'خطة العلاج') + ' ' + money(plan),
        table([tx('Date', 'التاريخ'), tx('Tooth', 'السن'), tx('Finding', 'الملاحظة'), tx('Treatment', 'العلاج'), tx('Cost', 'التكلفة')],
          mine.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })
            .map(function (x) { return [x.date || '', String(x.tooth || ''), x.condition || '', x.treatment || '', money(x.cost)]; }),
          tx('Nothing recorded.', 'مفيش مسجل.'))));
    });
    if (!rowsAll.length) root.appendChild(panel(tx('No records yet', 'مفيش سجلات بعد'),
      h('p', { class: 'muted', style: 'unicode-bidi:plaintext', text: tx('Record the first finding above.', 'سجل أول ملاحظة من فوق.') })));
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'Numbering follows the usual two-digit FDI system (11 to 48) because that is what the clinician types; the screen does not judge the tooth.',
      'الترقيم بيدخل بالطريقة المعتادة (من 11 لـ 48) زي ما الطبيب بيكتب؛ الشاشة ما بتحكمش على السن.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- dermatology: lesion log ---------- */
  function paintDermLog(root) {
    var list = recs('derm');
    var t = today();
    var due = list.filter(function (x) { return x.followUp && x.followUp <= t; });
    M.clear(root);
    root.appendChild(title(tx('Lesion log', 'سجل الجلد'),
      tx(list.length + (list.length === 1 ? ' entry, ' : ' entries, ') + due.length + (due.length === 1 ? ' follow-up due.' : ' follow-ups due.'),
        list.length + ' سجل، ' + due.length + ' متابعة مستحقة.')));

    var f = row();
    var pat = selectEl(patientOptions(), (recs('patients')[0] || {}).id);
    var site = input({ placeholder: tx('Site', 'الموضع') });
    var desc = input({ placeholder: tx('Description', 'الوصف') });
    var size = input({ placeholder: tx('Size (mm)', 'الحجم (مم)'), style: 'width:120px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var fu = input({ type: 'date', style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var add = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add entry', 'إضافة سجل') });
    add.addEventListener('click', function () {
      if (!desc.value.trim()) { M.toast(tx('A description is required.', 'الوصف مطلوب.'), 'warn'); return; }
      var l = recs('derm');
      l.push({ id: uid(), patientId: pat.value, site: site.value.trim(), description: desc.value.trim(), size: size.value.trim(), date: today(), followUp: fu.value || '' });
      put('derm', l);
      paintDermLog(root);
    });
    f.appendChild(labelled(tx('Patient', 'المريض'), pat));
    f.appendChild(labelled(tx('Site', 'الموضع'), site));
    f.appendChild(labelled(tx('Description', 'الوصف'), desc));
    f.appendChild(labelled(tx('Size', 'الحجم'), size));
    f.appendChild(labelled(tx('Follow-up', 'المتابعة'), fu));
    f.appendChild(add);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    root.appendChild(panel(tx('Follow-ups due', 'متابعات مستحقة'),
      table([tx('Patient', 'المريض'), tx('Site', 'الموضع'), tx('Description', 'الوصف'), tx('Follow-up', 'المتابعة'), tx('Days late', 'أيام تأخير')],
        due.map(function (x) {
          var d = days(x.followUp);
          return [patientName(x.patientId), x.site || '', x.description || '', x.followUp || '', d === null ? '—' : String(d)];
        }), tx('Nothing is due.', 'مفيش متابعات مستحقة.'))));

    root.appendChild(panel(tx('All entries', 'كل السجلات'),
      table([tx('Date', 'التاريخ'), tx('Patient', 'المريض'), tx('Site', 'الموضع'), tx('Description', 'الوصف'), tx('Size', 'الحجم')],
        list.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })
          .map(function (x) { return [x.date || '', patientName(x.patientId), x.site || '', x.description || '', x.size || '—']; }),
        tx('No entries yet.', 'مفيش سجلات بعد.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- paediatrics: growth ---------- */
  function paintGrowth(root) {
    var list = recs('growth');
    var pats = recs('patients');
    M.clear(root);
    root.appendChild(title(tx('Growth', 'النمو'),
      tx('Measurements over time, with the change since the previous entry.', 'القياسات مع الوقت، والتغيّر من القياس اللي قبله.')));

    var f = row();
    var pat = selectEl(patientOptions(), (pats[0] || {}).id);
    var wt = input({ type: 'number', step: '0.1', placeholder: tx('Weight (kg)', 'الوزن (كجم)'), style: 'width:130px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var ht = input({ type: 'number', step: '0.1', placeholder: tx('Height (cm)', 'الطول (سم)'), style: 'width:130px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var dt = input({ type: 'date', style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var add = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add measurement', 'إضافة قياس') });
    add.addEventListener('click', function () {
      if (!num(wt.value) && !num(ht.value)) { M.toast(tx('Enter a weight or a height.', 'أدخل الوزن أو الطول.'), 'warn'); return; }
      var l = recs('growth');
      l.push({ id: uid(), patientId: pat.value, weight: num(wt.value), height: num(ht.value), date: dt.value || today() });
      put('growth', l);
      paintGrowth(root);
    });
    f.appendChild(labelled(tx('Patient', 'المريض'), pat));
    f.appendChild(labelled(tx('Weight', 'الوزن'), wt));
    f.appendChild(labelled(tx('Height', 'الطول'), ht));
    f.appendChild(labelled(tx('Date', 'التاريخ'), dt));
    f.appendChild(add);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    pats.forEach(function (p) {
      var mine = list.filter(function (x) { return x.patientId === p.id; })
        .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
      if (!mine.length) return;
      var rows = mine.map(function (x, i) {
        var prev = i > 0 ? mine[i - 1] : null;
        var dw = prev && num(prev.weight) && num(x.weight) ? (num(x.weight) - num(prev.weight)).toFixed(1) : '—';
        var dh = prev && num(prev.height) && num(x.height) ? (num(x.height) - num(prev.height)).toFixed(1) : '—';
        return [x.date || '', num(x.weight) ? String(num(x.weight)) : '—', num(x.height) ? String(num(x.height)) : '—', dw, dh];
      });
      var last = mine[mine.length - 1];
      var sinceDays = days(last.date);
      root.appendChild(panel(patientName(p.id) + (sinceDays !== null ? ' · ' + tx('last measured ' + sinceDays + ' days ago', 'آخر قياس قبل ' + sinceDays + ' يوم') : ''),
        table([tx('Date', 'التاريخ'), tx('Weight', 'الوزن'), tx('Height', 'الطول'), tx('Δ weight', 'فرق الوزن'), tx('Δ height', 'فرق الطول')], rows,
          tx('No measurements.', 'مفيش قياسات.'))));
    });
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'This screen shows the numbers and the change between them. It does not plot percentile curves and does not judge whether a measurement is in range.',
      'الشاشة بتعرض الأرقام والفرق بينها. ما بترسمش منحنيات مئوية وما بتحكمش إذا كان القياس في المدى الطبيعي.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- internal medicine: chronic conditions ---------- */
  function reviewDays() {
    var s = store.get('settings', {}) || {};
    return num(s.reviewDays) || 90;
  }
  function paintChronic(root) {
    var list = recs('chronic');
    var t = today();
    var limit = reviewDays();
    var due = list.filter(function (c) {
      var d = days(c.reviewedOn);
      return d === null || d >= limit;
    });
    M.clear(root);
    root.appendChild(title(tx('Chronic conditions', 'الأمراض المزمنة'),
      tx(list.length + ' conditions, ' + due.length + ' past the ' + limit + ' day review line.', list.length + ' حالة، ' + due.length + ' عدّوا خط المراجعة ' + limit + ' يوم.')));

    var f = row();
    var pat = selectEl(patientOptions(), (recs('patients')[0] || {}).id);
    var cond = input({ placeholder: tx('Condition', 'الحالة') });
    var since = input({ type: 'date', style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var meds = input({ placeholder: tx('Current medication', 'العلاج الحالي') });
    var add = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add condition', 'إضافة حالة') });
    add.addEventListener('click', function () {
      if (!cond.value.trim()) { M.toast(tx('A condition is required.', 'اسم الحالة مطلوب.'), 'warn'); return; }
      var l = recs('chronic');
      l.push({ id: uid(), patientId: pat.value, condition: cond.value.trim(), since: since.value || '', meds: meds.value.trim(), reviewedOn: today() });
      put('chronic', l);
      paintChronic(root);
    });
    var inDays = input({ type: 'number', min: '7', value: String(limit), style: 'width:100px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var save = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Save line', 'حفظ الحد') });
    save.addEventListener('click', function () {
      var s = store.get('settings', {}) || {};
      s.reviewDays = num(inDays.value) || 90;
      store.set('settings', s);
      paintChronic(root);
    });
    f.appendChild(labelled(tx('Patient', 'المريض'), pat));
    f.appendChild(labelled(tx('Condition', 'الحالة'), cond));
    f.appendChild(labelled(tx('Since', 'منذ'), since));
    f.appendChild(labelled(tx('Medication', 'العلاج'), meds));
    f.appendChild(add);
    f.appendChild(labelled(tx('Review line (days)', 'خط المراجعة (أيام)'), inDays));
    f.appendChild(save);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    root.appendChild(panel(tx('Review due', 'مراجعة مستحقة'),
      table([tx('Patient', 'المريض'), tx('Condition', 'الحالة'), tx('Since', 'منذ'), tx('Medication', 'العلاج'), tx('Last review', 'آخر مراجعة'), tx('Days', 'أيام')],
        due.map(function (c) {
          var d = days(c.reviewedOn);
          return [patientName(c.patientId), c.condition || '', c.since || '', c.meds || '', c.reviewedOn || '', d === null ? '—' : String(d)];
        }), tx('Nothing is due for review.', 'مفيش مراجعات مستحقة.'))));

    root.appendChild(panel(tx('All conditions', 'كل الحالات'),
      table([tx('Patient', 'المريض'), tx('Condition', 'الحالة'), tx('Since', 'منذ'), tx('Medication', 'العلاج'), tx('Last review', 'آخر مراجعة')],
        list.map(function (c) { return [patientName(c.patientId), c.condition || '', c.since || '', c.meds || '', c.reviewedOn || '']; }),
        tx('No conditions recorded.', 'مفيش حالات مسجلة.'))));
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'The review line is a working interval you set here, not a clinical guideline.',
      'خط المراجعة مدة عملية تحددها من هنا، مش دليل إكلينيكي.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- specialty picker on the health home ---------- */
  function paintSpecBar(root) {
    if (root.querySelector('[data-health-specs]')) return;
    var bar = h('div', { 'data-health-specs': '1', style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 14px' });
    bar.appendChild(h('span', { class: 'small muted', text: tx('Specialty', 'التخصص') }));
    Object.keys(VERT).forEach(function (k) {
      var on = k === spec();
      var b = h('button', {
        class: 'btn btn-sm ' + (on ? 'btn-primary' : 'btn-ghost'), type: 'button',
        text: L() === 'ar' ? VERT[k].ar : VERT[k].en
      });
      b.addEventListener('click', function () { setSpec(k); });
      bar.appendChild(b);
    });
    root.insertBefore(bar, root.firstChild ? root.firstChild.nextSibling : null);
  }

  var ROUTES = {
    '/health': paintSpecBar,
    '/health/dentistry': paintDentistry,
    '/health/dermlog': paintDermLog,
    '/health/growth': paintGrowth,
    '/health/chronic': paintChronic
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
    if (r === '/health') {
      if (!M.currentUser()) return;
      painting = true;
      try { fn(v); } catch (e) { /* keep the page alive */ }
      painting = false;
      return;
    }
    if (v.getAttribute('data-health-page')) return;
    if (!M.currentUser()) return;
    painting = true;
    try { fn(v); v.setAttribute('data-health-page', '1'); } catch (e) { /* keep the page alive */ }
    painting = false;
  }
  new MutationObserver(swap).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () {
    var v = document.getElementById('view');
    if (v) v.removeAttribute('data-health-page');
    setTimeout(swap, 0);
  });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (v) {
      v.removeAttribute('data-health-page');
      var bar = v.querySelector('[data-health-specs]');
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    }
    setTimeout(swap, 0);
  });

  /* ---------- sample records, only when a list is empty ---------- */
  try {
    if (M.currentUser() && !recs('dental').length) {
      var p0 = (recs('patients')[0] || {}).id || '';
      if (p0) put('dental', [
        { id: uid(), patientId: p0, tooth: 16, condition: 'Sample: existing filling, worn edge', treatment: 'Sample: composite replacement', cost: 900, date: '2026-11-20' },
        { id: uid(), patientId: p0, tooth: 36, condition: 'Sample: sensitivity on cold', treatment: 'Sample: desensitising varnish', cost: 350, date: '2026-11-20' }
      ]);
    }
    if (M.currentUser() && !recs('derm').length) {
      var p1 = (recs('patients')[1] || recs('patients')[0] || {}).id || '';
      if (p1) put('derm', [
        { id: uid(), patientId: p1, site: 'Sample: left forearm', description: 'Sample: flat brown patch, even border', size: '12', date: '2026-11-02', followUp: '2026-12-02' },
        { id: uid(), patientId: p1, site: 'Sample: upper back', description: 'Sample: dry scaly area', size: '25', date: '2026-11-25', followUp: '2027-01-10' }
      ]);
    }
    if (M.currentUser() && !recs('growth').length) {
      var p2 = (recs('patients')[0] || {}).id || '';
      if (p2) put('growth', [
        { id: uid(), patientId: p2, weight: 14.2, height: 96, date: '2026-06-10' },
        { id: uid(), patientId: p2, weight: 15.1, height: 99, date: '2026-09-10' },
        { id: uid(), patientId: p2, weight: 15.9, height: 101, date: '2026-12-01' }
      ]);
    }
    if (M.currentUser() && !recs('chronic').length) {
      var p3 = (recs('patients')[2] || recs('patients')[0] || {}).id || '';
      if (p3) put('chronic', [
        { id: uid(), patientId: p3, condition: 'Sample: high blood pressure', since: '2023-04-01', meds: 'Sample: one tablet daily', reviewedOn: '2026-09-01' },
        { id: uid(), patientId: p3, condition: 'Sample: type 2 diabetes', since: '2024-02-15', meds: 'Sample: metformin, dose as recorded', reviewedOn: '2026-11-20' }
      ]);
    }
  } catch (e) { /* storage not ready */ }

  syncModules();

  function ensureNav() {
    try {
      var nav = document.getElementById('side-nav');
      if (!nav) return;
      var missing = MODS[spec()].some(function (m) { return !nav.querySelector('a[href$="/' + m.id + '"]'); });
      if (missing && M.render) M.render();
    } catch (e) { /* keep the page alive */ }
  }
  setTimeout(ensureNav, 300);
  setTimeout(ensureNav, 1200);

  setTimeout(swap, 0);
  setTimeout(swap, 600);
  setTimeout(swap, 1500);
})();
