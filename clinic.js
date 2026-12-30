/* Masar — clinic module for the health section.
   Patient file, clinic stock with a low-stock flag, the three clinic reports and
   doctor earnings against the clinic share. Everything reads the records already
   stored by the health section; nothing here invents a second database. Sample
   data is labelled as sample. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function recs(sector, mod) { return store.get('data.' + sector + '.' + mod, []) || []; }
  function uid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function nameOf(list, id) {
    var r = list.filter(function (x) { return x.id === id; })[0];
    return r ? (r.name || id) : '—';
  }
  function money(n) { return (Math.round(Number(n || 0) * 100) / 100).toLocaleString(L() === 'ar' ? 'ar-u-nu-latn' : 'en-US'); }

  /* ---------- registration ---------- */
  function addModule(id, name, icon, fields, columns) {
    var S = window.Schema;
    var health = S && S.sectors && S.sectors.filter(function (s) { return s.id === 'health'; })[0];
    if (!health || health.modules.some(function (m) { return m.id === id; })) return;
    health.modules.push({ id: id, name: name, icon: icon, custom: id, fields: fields, columns: columns });
  }

  addModule('patientfile',
    { en: 'Patient file', ar: 'ملف المريض' }, 'file',
    [{ id: 'title', label: { en: 'Patient file', ar: 'ملف المريض' }, type: 'text' }], ['title']);
  addModule('clinicstock',
    { en: 'Clinic stock', ar: 'مخزون العيادة' }, 'box',
    [
      { id: 'name', label: { en: 'Item', ar: 'الصنف' }, type: 'text', req: 1 },
      { id: 'kind', label: { en: 'Type', ar: 'النوع' }, type: 'select', options: [{ v: 'consumable', t: { en: 'Consumable', ar: 'مستهلك' } }, { v: 'medicine', t: { en: 'Medicine', ar: 'دواء' } }], def: 'consumable' },
      { id: 'qty', label: { en: 'Quantity', ar: 'الكمية' }, type: 'number', def: 0 },
      { id: 'min', label: { en: 'Minimum', ar: 'الحد الأدنى' }, type: 'number', def: 0 },
      { id: 'unit', label: { en: 'Unit', ar: 'الوحدة' }, type: 'text' }
    ], ['name', 'kind', 'qty', 'min', 'unit']);
  addModule('clinicreports',
    { en: 'Clinic reports', ar: 'تقارير العيادة' }, 'chart',
    [{ id: 'title', label: { en: 'Clinic reports', ar: 'تقارير العيادة' }, type: 'text' }], ['title']);
  addModule('doctorshare',
    { en: 'Doctor earnings', ar: 'مستحقات الأطباء' }, 'cash',
    [{ id: 'title', label: { en: 'Doctor earnings', ar: 'مستحقات الأطباء' }, type: 'text' }], ['title']);

  /* ---------- helpers ---------- */
  function title(text, sub) {
    return h('div', { class: 'page-title', 'data-clinic-page': '1' },
      h('div', null, h('h1', { text: text }), sub ? h('p', { text: sub }) : null));
  }
  function sampleNote() {
    return h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('p', { class: 'muted small', style: 'margin:0;unicode-bidi:plaintext', text: tx(
        'Sample data only. Every record on this screen is an example for the prototype; no real patient, staff or clinic data belongs here.',
        'بيانات نموذجية فقط. كل سجل في الشاشة دي مثال للعرض؛ مفيش بيانات مرضى أو أطباء أو عيادة حقيقية مكانها هنا.') })));
  }
  function table(headers, rows, emptyText) {
    if (!rows.length) return h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: emptyText });
    var t = h('table', { class: 'data-table' });
    var thead = h('thead'), tr = h('tr');
    headers.forEach(function (x) { tr.appendChild(h('th', { text: x })); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = h('tbody');
    rows.forEach(function (r) {
      var row = h('tr');
      r.forEach(function (c, i) {
        row.appendChild(h('td', { style: i === 0 ? 'unicode-bidi:plaintext' : 'unicode-bidi:plaintext;text-align:end', text: String(c) }));
      });
      tb.appendChild(row);
    });
    t.appendChild(tb);
    return h('div', { style: 'overflow-x:auto' }, t);
  }

  /* ---------- patient file ---------- */
  function paintPatientFile(root) {
    var patients = recs('health', 'patients');
    var visits = recs('health', 'visits');
    var scripts = recs('health', 'prescriptions');
    var invoices = recs('health', 'invoices');
    var state = { id: patients.length ? patients[0].id : null };

    M.clear(root);
    root.appendChild(title(tx('Patient file', 'ملف المريض'),
      tx('One patient, their visits, prescriptions and invoices on one page.', 'مريض واحد، وزياراته ووصفاته وفواتيره في صفحة واحدة.')));

    if (!patients.length) {
      root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
        h('p', { class: 'muted', text: tx('No patients yet.', 'مفيش مرضى بعد.') }))));
      return;
    }

    var pick = h('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:14px' });
    var lab = h('label', { class: 'small muted', text: tx('Patient', 'المريض') });
    var sel = h('select', { style: 'min-width:240px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    patients.forEach(function (p) {
      var o = h('option', { value: p.id, text: p.name || p.id });
      if (p.id === state.id) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { state.id = sel.value; paintPatientFile(root); });
    pick.appendChild(h('div', null, lab, h('div', null, sel)));
    root.appendChild(pick);

    var p = patients.filter(function (x) { return x.id === state.id; })[0] || patients[0];
    var pv = visits.filter(function (v) { return v.patientId === p.id; });
    var ps = scripts.filter(function (v) { return v.patientId === p.id; });
    var pi = invoices.filter(function (v) { return v.patientId === p.id; });
    var due = pi.reduce(function (a, v) { return a + (Number(v.amount || 0) - Number(v.paid || 0) - Number(v.insurance || 0)); }, 0);

    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('div', { class: 'stat-row', style: 'margin-bottom:12px' },
        h('div', { class: 'stat' }, h('div', { class: 'stat-label', text: tx('Visits', 'الزيارات') }), h('div', { class: 'stat-value', text: String(pv.length) })),
        h('div', { class: 'stat' }, h('div', { class: 'stat-label', text: tx('Prescriptions', 'الوصفات') }), h('div', { class: 'stat-value', text: String(ps.length) })),
        h('div', { class: 'stat' }, h('div', { class: 'stat-label', text: tx('Invoices', 'الفواتير') }), h('div', { class: 'stat-value', text: String(pi.length) })),
        h('div', { class: 'stat' }, h('div', { class: 'stat-label', text: tx('Still due', 'المتبقي') }), h('div', { class: 'stat-value', text: money(due) }))
      ),
      h('p', { class: 'small muted', style: 'unicode-bidi:plaintext', text:
        [p.name, p.dob, p.blood, p.phone].filter(Boolean).join(' · ') })
    )));

    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('Visits', 'الزيارات') }),
      table([tx('Date', 'التاريخ'), tx('Doctor', 'الطبيب'), tx('Diagnosis', 'التشخيص')],
        pv.map(function (v) { return [v.date || '', nameOf(recs('health', 'doctors'), v.doctorId), (v.diagnosis || '').slice(0, 80)]; }),
        tx('No visits recorded.', 'مفيش زيارات مسجلة.')))));
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('Prescriptions', 'الوصفات') }),
      table([tx('Date', 'التاريخ'), tx('Medicine', 'الدواء'), tx('Dose', 'الجرعة')],
        ps.map(function (v) { return [v.date || '', v.medicine || '', v.dose || '']; }),
        tx('No prescriptions recorded.', 'مفيش وصفات مسجلة.')))));
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('Invoices', 'الفواتير') }),
      table([tx('Date', 'التاريخ'), tx('Description', 'الوصف'), tx('Total', 'الإجمالي'), tx('Paid', 'المدفوع')],
        pi.map(function (v) { return [v.date || '', (v.description || '').slice(0, 60), money(v.amount), money(v.paid)]; }),
        tx('No invoices recorded.', 'مفيش فواتير مسجلة.')))));
    root.appendChild(sampleNote());
  }

  /* ---------- stock ---------- */
  function paintStock(root) {
    var items = recs('health', 'clinicstock');
    var low = items.filter(function (i) { return Number(i.qty || 0) <= Number(i.min || 0); });
    M.clear(root);
    root.appendChild(title(tx('Clinic stock', 'مخزون العيادة'),
      tx(items.length + ' items, ' + low.length + ' at or below the minimum', items.length + ' صنف، ' + low.length + ' عند الحد الأدنى أو أقل')));
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('Needs ordering', 'محتاج طلب') }),
      table([tx('Item', 'الصنف'), tx('Type', 'النوع'), tx('On hand', 'المتوفر'), tx('Minimum', 'الحد الأدنى')],
        low.map(function (i) { return [i.name || '', i.kind === 'medicine' ? tx('Medicine', 'دواء') : tx('Consumable', 'مستهلك'), i.qty || 0, i.min || 0]; }),
        tx('Nothing is below its minimum.', 'مفيش صنف تحت الحد الأدنى.')))));
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('All items', 'كل الأصناف') }),
      table([tx('Item', 'الصنف'), tx('Type', 'النوع'), tx('On hand', 'المتوفر'), tx('Minimum', 'الحد الأدنى'), tx('Unit', 'الوحدة')],
        items.map(function (i) { return [i.name || '', i.kind === 'medicine' ? tx('Medicine', 'دواء') : tx('Consumable', 'مستهلك'), i.qty || 0, i.min || 0, i.unit || '']; }),
        tx('No items yet. Use Add on this screen to enter one.', 'مفيش أصناف بعد. استخدم «إضافة» في الشاشة دي.')))));
    root.appendChild(sampleNote());
  }

  /* ---------- reports ---------- */
  function paintReports(root) {
    var visits = recs('health', 'visits');
    var invoices = recs('health', 'invoices');
    var appts = recs('health', 'appointments');
    var doctors = recs('health', 'doctors');

    var byDoctor = doctors.map(function (d) {
      var n = visits.filter(function (v) { return v.doctorId === d.id; }).length;
      return [d.name || d.id, n];
    }).sort(function (a, b) { return b[1] - a[1]; });

    var byMonth = {};
    invoices.forEach(function (v) {
      var k = String(v.date || '').slice(0, 7) || '—';
      byMonth[k] = (byMonth[k] || 0) + Number(v.amount || 0);
    });
    var months = Object.keys(byMonth).sort().reverse().map(function (k) { return [k, money(byMonth[k])]; });

    var today = new Date().toISOString().slice(0, 10);
    var missed = appts.filter(function (a) {
      var s = String(a.status || '').toLowerCase();
      return a.date && a.date < today && s.indexOf('checked') < 0 && s.indexOf('حضر') < 0;
    }).map(function (a) {
      return [a.date || '', nameOf(recs('health', 'patients'), a.patientId), nameOf(doctors, a.doctorId), a.status || '—'];
    });

    M.clear(root);
    root.appendChild(title(tx('Clinic reports', 'تقارير العيادة'),
      tx('Built from the visits, invoices and appointments already in this workspace.', 'محسوبة من الزيارات والفواتير والمواعيد الموجودة في مساحة العمل دي.')));
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('Visits per doctor', 'الزيارات لكل طبيب') }),
      table([tx('Doctor', 'الطبيب'), tx('Visits', 'الزيارات')], byDoctor,
        tx('No visits recorded yet.', 'مفيش زيارات مسجلة بعد.')))));
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('Revenue per period', 'الإيراد لكل فترة') }),
      table([tx('Month', 'الشهر'), tx('Invoiced', 'المفوتر')], months,
        tx('No invoices recorded yet.', 'مفيش فواتير مسجلة بعد.')))));
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('No-shows', 'المواعيد اللي فاتت من غير حضور') }),
      h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
        'A past appointment whose status is not Checked in.', 'أي موعد تاريخه فات وحالته مش «حضر».') }),
      table([tx('Date', 'التاريخ'), tx('Patient', 'المريض'), tx('Doctor', 'الطبيب'), tx('Status', 'الحالة')], missed,
        tx('No missed appointments.', 'مفيش مواعيد فايتة.')))));
    root.appendChild(sampleNote());
  }

  /* ---------- doctor earnings ---------- */
  function shareSettings() {
    return store.get('data.health.share', { pct: 30, fees: {} }) || { pct: 30, fees: {} };
  }
  function saveShare(s) { store.set('data.health.share', s); }

  function paintShare(root) {
    var visits = recs('health', 'visits');
    var doctors = recs('health', 'doctors');
    var cfg = shareSettings();

    M.clear(root);
    root.appendChild(title(tx('Doctor earnings', 'مستحقات الأطباء'),
      tx('Visits per doctor times the fee you set, split with the clinic share.', 'زيارات كل طبيب × السعر اللي تحدده، مقسومة مع نصيب العيادة.')));

    var body = h('div', { class: 'panel-body' });
    var pctIn = h('input', { type: 'number', min: '0', max: '100', value: String(cfg.pct), style: 'width:90px;padding:8px 10px;border:1px solid #d7d1c5;border-radius:9px' });
    var saveBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Save share', 'حفظ النصيب') });
    saveBtn.addEventListener('click', function () {
      cfg.pct = Math.max(0, Math.min(100, Number(pctIn.value) || 0));
      saveShare(cfg);
      paintShare(root);
      M.toast(tx('Clinic share saved', 'تم حفظ نصيب العيادة'));
    });
    body.appendChild(h('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:14px' },
      h('div', null, h('label', { class: 'small muted', text: tx('Clinic share (%)', 'نصيب العيادة (%)') }), h('div', null, pctIn)),
      saveBtn));

    var rows = [];
    doctors.forEach(function (d) {
      var n = visits.filter(function (v) { return v.doctorId === d.id; }).length;
      var fee = Number((cfg.fees || {})[d.id] || 0);
      var gross = n * fee;
      rows.push({ id: d.id, name: d.name || d.id, visits: n, fee: fee, gross: gross, clinic: gross * (Number(cfg.pct || 0) / 100) });
    });

    var t = h('table', { class: 'data-table' });
    var thead = h('thead'), tr = h('tr');
    [tx('Doctor', 'الطبيب'), tx('Visits', 'الزيارات'), tx('Fee per visit', 'سعر الزيارة'), tx('Earned', 'المستحق'), tx('Clinic share', 'نصيب العيادة')].forEach(function (x) {
      tr.appendChild(h('th', { text: x }));
    });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = h('tbody');
    rows.forEach(function (r) {
      var row = h('tr');
      row.appendChild(h('td', { style: 'unicode-bidi:plaintext', text: r.name }));
      row.appendChild(h('td', { style: 'text-align:end', text: String(r.visits) }));
      var feeCell = h('td', { style: 'text-align:end' });
      var feeIn = h('input', { type: 'number', min: '0', value: String(r.fee), style: 'width:90px;padding:6px 8px;border:1px solid #d7d1c5;border-radius:8px;text-align:end' });
      feeIn.addEventListener('change', function () {
        cfg.fees = cfg.fees || {};
        cfg.fees[r.id] = Number(feeIn.value) || 0;
        saveShare(cfg);
        paintShare(root);
      });
      feeCell.appendChild(feeIn);
      row.appendChild(feeCell);
      row.appendChild(h('td', { style: 'text-align:end', text: money(r.gross) }));
      row.appendChild(h('td', { style: 'text-align:end', text: money(r.clinic) }));
      tb.appendChild(row);
    });
    t.appendChild(tb);
    body.appendChild(rows.length ? h('div', { style: 'overflow-x:auto' }, t)
      : h('p', { class: 'muted', text: tx('No doctors yet.', 'مفيش أطباء بعد.') }));
    body.appendChild(h('p', { class: 'muted small', style: 'margin-top:10px;unicode-bidi:plaintext', text: tx(
      'Fees start at zero; set each one and the totals follow. Sample data only.',
      'الأسعار تبدأ من صفر؛ حدد كل واحد والإجماليات بتتحدث. بيانات نموذجية فقط.') }));

    root.appendChild(h('div', { class: 'panel' }, body));
  }

  /* ---------- routing ---------- */
  var ROUTES = {
    '/health/patientfile': paintPatientFile,
    '/health/clinicstock': paintStock,
    '/health/clinicreports': paintReports,
    '/health/doctorshare': paintShare
  };
  function route() { return (location.hash || '').replace(/^#/, ''); }
  function paintFor(r) {
    var fn = ROUTES[r];
    if (!fn) return false;
    var v = document.getElementById('view');
    if (!v) return false;
    fn(v);
    return true;
  }

  var painting = false;
  function swap() {
    if (painting) return;
    var r = route();
    if (!ROUTES[r]) return;
    var v = document.getElementById('view');
    if (!v || v.querySelector('[data-clinic-page]')) return;
    if (!M.currentUser()) return;
    painting = true;
    try { paintFor(r); } catch (e) { /* keep the page alive */ }
    painting = false;
  }
  new MutationObserver(swap).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () { setTimeout(swap, 0); });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (v && ROUTES[route()]) v.removeAttribute('data-clinic-page');
    setTimeout(swap, 0);
  });

  /* ---------- sample stock, only when the list is empty ---------- */
  try {
    if (!recs('health', 'clinicstock').length && M.currentUser()) {
      store.set('data.health.clinicstock', [
        { id: uid(), name: 'Examination gloves (box)', kind: 'consumable', qty: 3, min: 5, unit: 'box' },
        { id: uid(), name: 'Face masks (box)', kind: 'consumable', qty: 8, min: 4, unit: 'box' },
        { id: uid(), name: 'Local anaesthetic', kind: 'medicine', qty: 12, min: 10, unit: 'vial' },
        { id: uid(), name: 'Composite filling kit', kind: 'medicine', qty: 2, min: 3, unit: 'kit' },
        { id: uid(), name: 'Sterilisation pouches', kind: 'consumable', qty: 40, min: 20, unit: 'pack' }
      ]);
    }
  } catch (e) { /* storage not ready */ }

  /* The sector home and the sidebar were drawn before these modules existed,
     so ask the app to render again once they are registered. */
  function ensureTiles() {
    try {
      var nav = document.getElementById('side-nav');
      if (!nav) return;
      var missing = ['patientfile', 'clinicstock', 'clinicreports', 'doctorshare'].some(function (id) {
        return !nav.querySelector('a[href$="/' + id + '"]');
      });
      if (missing && M.render) M.render();
    } catch (e) { /* keep the page alive */ }
  }
  setTimeout(ensureTiles, 300);
  setTimeout(ensureTiles, 1200);

  setTimeout(swap, 0);
  setTimeout(swap, 500);
  setTimeout(swap, 1400);
})();
