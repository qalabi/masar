/* Masar — health: appointment conflict and capacity checks, insurance provider register. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function recs(mod) { return store.get('data.health.' + mod, []) || []; }
  function save(mod, list) { store.set('data.health.' + mod, list); }
  function insurers() { return store.get('data.health.insurers', []) || []; }
  function saveInsurers(l) { store.set('data.health.insurers', l); }
  function settings() { return store.get('data.health.slotcfg', { slot: 30, cap: 12 }) || { slot: 30, cap: 12 }; }
  function saveSettings(s) { store.set('data.health.slotcfg', s); }
  function nameOf(list, id) {
    var r = list.filter(function (x) { return x.id === id; })[0];
    return r ? (r.name || r.holder || id) : '—';
  }
  function canEdit(mod) {
    var u = M.currentUser();
    if (!u) return false;
    if (u.role === 'owner') return true;
    var rid = (u.roles || {}).health;
    if (!rid) return false;
    var list = ((window.Schema || {}).roles || {}).health || [];
    var r = list.filter(function (x) { return x.id === rid; })[0];
    if (!r) return false;
    if (r.all) return true;
    return (r.edit || []).indexOf(mod) >= 0;
  }
  function minutes(t) {
    var m = String(t || '').match(/^(\d{1,2}):(\d{2})/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }
  function shell(title, sub) {
    var body = h('div', { class: 'panel-body' });
    return { panel: h('div', { class: 'panel' }, h('div', { class: 'panel-head' }, h('h2', { text: title }), h('span', { class: 'muted small', text: sub || '' })), body), body: body };
  }
  function field(label, input) {
    return h('label', { class: 'field', style: 'display:flex;flex-direction:column;gap:4px;min-width:110px' }, h('span', { class: 'small muted', text: label }), input);
  }
  function pick(options, value) {
    var s = h('select', { style: 'min-width:150px' });
    options.forEach(function (o) { s.appendChild(h('option', { value: o.v, text: o.t, selected: o.v === value })); });
    return s;
  }

  /* ---------- booking checks ---------- */

  function bookingPanel(root) {
    var appts = recs('appointments').filter(function (a) { return a.status !== 'cancelled'; });
    var docs = recs('doctors'), pats = recs('patients');
    var cfg = settings();
    var w = shell(tx('Booking check', 'فحص الحجز'), tx('Doctor conflicts and daily capacity', 'تعارض الأطباء والطاقة اليومية'));
    w.panel.setAttribute('data-extra-panel', 'health');
    root.appendChild(w.panel);

    var slotIn = h('input', { type: 'number', min: '5', step: '5', value: String(cfg.slot), style: 'max-width:90px' });
    var capIn = h('input', { type: 'number', min: '1', value: String(cfg.cap), style: 'max-width:90px' });
    w.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px' },
      field(tx('Slot length (min)', 'مدة الموعد (دقيقة)'), slotIn),
      field(tx('Max per doctor per day', 'الحد اليومي لكل طبيب'), capIn),
      h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Save limits', 'حفظ الحدود'), onclick: function () {
        saveSettings({ slot: Number(slotIn.value) || 30, cap: Number(capIn.value) || 12 });
        M.toast(tx('Limits saved', 'تم حفظ الحدود'));
        paint();
      } })));

    var out = h('div');
    w.body.appendChild(out);

    if (canEdit('appointments')) {
      var pSel = pick(pats.map(function (p) { return { v: p.id, t: p.name || p.id }; }), (pats[0] || {}).id || '');
      var dSel = pick(docs.map(function (d) { return { v: d.id, t: d.name || d.id }; }), (docs[0] || {}).id || '');
      var dIn = h('input', { type: 'date', value: M.todayISO(), style: 'max-width:165px' });
      var tIn = h('input', { type: 'time', value: '09:00', style: 'max-width:130px' });
      var rIn = h('input', { type: 'text', placeholder: tx('Reason', 'السبب'), style: 'min-width:160px' });
      w.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;padding:12px;border:1px solid #e6e2d8;border-radius:10px;margin-bottom:14px' },
        field(tx('Patient', 'المريض'), pSel),
        field(tx('Doctor', 'الطبيب'), dSel),
        field(tx('Date', 'التاريخ'), dIn),
        field(tx('Time', 'الوقت'), tIn),
        field(tx('Reason', 'السبب'), rIn),
        h('button', { class: 'btn btn-primary', type: 'button', text: tx('Book appointment', 'حجز موعد'), onclick: function () {
          var cfg2 = settings();
          var start = minutes(tIn.value);
          if (start === null) { M.toast(tx('Enter a start time', 'أدخل وقت البدء')); return; }
          var list = recs('appointments');
          var clash = list.filter(function (a) {
            if (a.status === 'cancelled') return false;
            if (a.doctorId !== dSel.value || a.date !== dIn.value) return false;
            var s = minutes(a.time);
            if (s === null) return false;
            return start < s + cfg2.slot && s < start + cfg2.slot;
          })[0];
          if (clash) {
            M.toast(tx('Refused: that doctor is already booked at ' + (clash.time || '') + ' with ' + nameOf(pats, clash.patientId),
                      'مرفوض: الطبيب محجوز في ' + (clash.time || '') + ' للمريض ' + nameOf(pats, clash.patientId)));
            return;
          }
          var sameDay = list.filter(function (a) { return a.status !== 'cancelled' && a.doctorId === dSel.value && a.date === dIn.value; }).length;
          if (sameDay >= cfg2.cap) {
            M.toast(tx('Refused: ' + nameOf(docs, dSel.value) + ' already has ' + sameDay + ' appointments that day (limit ' + cfg2.cap + ')',
                      'مرفوض: لدى ' + nameOf(docs, dSel.value) + ' ' + sameDay + ' مواعيد في هذا اليوم (الحد ' + cfg2.cap + ')'));
            return;
          }
          list.push({ id: uid(), patientId: pSel.value, doctorId: dSel.value, date: dIn.value, time: tIn.value, reason: rIn.value, status: 'booked', notes: '' });
          save('appointments', list);
          M.toast(tx('Appointment booked', 'تم حجز الموعد'));
          paint();
        } })));
    }

    function paint() {
      M.clear(out);
      var cfg2 = settings();
      var list = recs('appointments').filter(function (a) { return a.status !== 'cancelled'; });
      var clashes = [];
      var byDoc = {};
      list.forEach(function (a) {
        var key = (a.doctorId || '—') + '|' + (a.date || '');
        (byDoc[key] = byDoc[key] || []).push(a);
      });
      Object.keys(byDoc).forEach(function (k) {
        var arr = byDoc[k].slice().sort(function (x, y) { return (minutes(x.time) || 0) - (minutes(y.time) || 0); });
        for (var i = 0; i < arr.length; i++) {
          for (var j = i + 1; j < arr.length; j++) {
            var s1 = minutes(arr[i].time), s2 = minutes(arr[j].time);
            if (s1 === null || s2 === null) continue;
            if (s1 < s2 + cfg2.slot && s2 < s1 + cfg2.slot) clashes.push([arr[i], arr[j]]);
          }
        }
      });

      out.appendChild(h('div', { class: 'stat-row', style: 'margin-bottom:12px' },
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Appointments', 'المواعيد') }), h('div', { class: 'v', text: String(list.length) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Conflicts', 'التعارضات') }), h('div', { class: 'v', text: String(clashes.length) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Slot length', 'مدة الموعد') }), h('div', { class: 'v', text: cfg2.slot + ' ' + tx('min', 'د') })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Daily limit', 'الحد اليومي') }), h('div', { class: 'v', text: String(cfg2.cap) }))));

      if (!clashes.length) {
        out.appendChild(h('p', { class: 'small', style: 'color:#2f6f5e', text: tx('No overlapping appointments for any doctor.', 'لا توجد مواعيد متعارضة لأي طبيب.') }));
      } else {
        var ct = h('table', { class: 'data-table' });
        ct.appendChild(h('thead', null, h('tr', null,
          h('th', { text: tx('Doctor', 'الطبيب') }), h('th', { text: tx('Date', 'التاريخ') }),
          h('th', { text: tx('First', 'الأول') }), h('th', { text: tx('Overlaps with', 'يتعارض مع') }))));
        var cb = h('tbody');
        clashes.forEach(function (c) {
          cb.appendChild(h('tr', null,
            h('td', { text: nameOf(docs, c[0].doctorId) }),
            h('td', { style: 'unicode-bidi:plaintext', text: M.fmtDate(c[0].date) }),
            h('td', { style: 'unicode-bidi:plaintext', text: (c[0].time || '') + ' — ' + nameOf(pats, c[0].patientId) }),
            h('td', { style: 'unicode-bidi:plaintext;color:#a13d2b', text: (c[1].time || '') + ' — ' + nameOf(pats, c[1].patientId) })));
        });
        ct.appendChild(cb);
        out.appendChild(h('div', { style: 'overflow-x:auto' }, ct));
      }

      var over = [];
      Object.keys(byDoc).forEach(function (k) {
        if (byDoc[k].length > cfg2.cap) over.push({ k: k, n: byDoc[k].length, a: byDoc[k][0] });
      });
      if (over.length) {
        out.appendChild(h('p', { class: 'small', style: 'margin-top:10px;color:#a13d2b;unicode-bidi:plaintext', text: tx(
          over.length + ' doctor-day(s) are over the daily limit of ' + cfg2.cap + '.',
          over.length + ' يوم/طبيب تجاوز الحد اليومي ' + cfg2.cap + '.') }));
      }

      var headers = [tx('Doctor', 'الطبيب'), tx('Date', 'التاريخ'), tx('First', 'الأول'), tx('Overlaps with', 'يتعارض مع')];
      var data = clashes.map(function (c) { return [nameOf(docs, c[0].doctorId), c[0].date || '', c[0].time || '', c[1].time || '']; });
      out.appendChild(h('div', { style: 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export Excel (.xls)', 'تصدير Excel (.xls)'), onclick: function () {
          M.exportXls('appointment-conflicts', tx('Appointment conflicts', 'تعارض المواعيد'), headers, data);
        } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export CSV', 'تصدير CSV'), onclick: function () {
          M.exportCsv('appointment-conflicts', headers, data);
        } }),
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print check', 'طباعة الفحص'), onclick: function () {
          M.printSection(tx('Appointment check', 'فحص المواعيد'));
        } })));
    }
    paint();
  }

  /* ---------- insurance register ---------- */

  function insurancePanel(root) {
    var w = shell(tx('Insurance providers', 'شركات التأمين'), tx('Register, and assign each invoice to one', 'السجل، وربط كل فاتورة بشركة'));
    w.panel.setAttribute('data-extra-panel', 'health');
    root.appendChild(w.panel);
    var out = h('div');
    w.body.appendChild(out);

    if (canEdit('invoices')) {
      var nm = h('input', { type: 'text', placeholder: tx('Provider name', 'اسم الشركة'), style: 'min-width:180px' });
      var cd = h('input', { type: 'text', placeholder: tx('Code', 'الرمز'), style: 'max-width:110px' });
      var cv = h('input', { type: 'number', min: '0', max: '100', value: '80', style: 'max-width:90px' });
      var ct = h('input', { type: 'text', placeholder: tx('Contact', 'التواصل'), style: 'min-width:150px' });
      w.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;padding:12px;border:1px solid #e6e2d8;border-radius:10px;margin-bottom:14px' },
        field(tx('Provider', 'الشركة'), nm),
        field(tx('Code', 'الرمز'), cd),
        field(tx('Coverage %', 'نسبة التغطية'), cv),
        field(tx('Contact', 'التواصل'), ct),
        h('button', { class: 'btn btn-primary', type: 'button', text: tx('Add provider', 'إضافة شركة'), onclick: function () {
          if (!nm.value.trim()) { M.toast(tx('Enter a provider name', 'أدخل اسم الشركة')); return; }
          var l = insurers();
          l.push({ id: uid(), name: nm.value.trim(), code: cd.value.trim(), coverage: Number(cv.value) || 0, contact: ct.value.trim() });
          saveInsurers(l);
          nm.value = ''; cd.value = ''; ct.value = '';
          M.toast(tx('Provider added', 'تمت إضافة الشركة'));
          paint();
        } })));
    }

    function paint() {
      M.clear(out);
      var reg = insurers(), inv = recs('invoices'), pats = recs('patients');

      var rt = h('table', { class: 'data-table' });
      rt.appendChild(h('thead', null, h('tr', null,
        h('th', { text: tx('Provider', 'الشركة') }), h('th', { text: tx('Code', 'الرمز') }),
        h('th', { text: tx('Coverage', 'التغطية') }), h('th', { text: tx('Contact', 'التواصل') }),
        h('th', { text: tx('Invoices', 'الفواتير') }), h('th', { text: tx('Covered', 'المغطى') }))));
      var rb = h('tbody');
      if (!reg.length) rb.appendChild(h('tr', null, h('td', { colspan: '6', class: 'muted', text: tx('No providers yet.', 'لا توجد شركات بعد.') })));
      reg.forEach(function (p) {
        var mine = inv.filter(function (i) { return i.insurerId === p.id; });
        var covered = 0;
        mine.forEach(function (i) { covered += Number(i.insurance) || 0; });
        rb.appendChild(h('tr', null,
          h('td', { text: p.name }),
          h('td', { text: p.code || '—' }),
          h('td', { style: 'unicode-bidi:plaintext', text: (Number(p.coverage) || 0) + '%' }),
          h('td', { class: 'muted', text: p.contact || '—' }),
          h('td', { style: 'unicode-bidi:plaintext', text: String(mine.length) }),
          h('td', { style: 'unicode-bidi:plaintext', text: M.money(covered) })));
      });
      rt.appendChild(rb);
      out.appendChild(h('div', { style: 'overflow-x:auto' }, rt));

      var at = h('table', { class: 'data-table', style: 'margin-top:16px' });
      at.appendChild(h('thead', null, h('tr', null,
        h('th', { text: tx('Date', 'التاريخ') }), h('th', { text: tx('Patient', 'المريض') }),
        h('th', { text: tx('Total', 'الإجمالي') }), h('th', { text: tx('Insurance covers', 'تغطية التأمين') }),
        h('th', { text: tx('Provider', 'الشركة') }))));
      var ab = h('tbody');
      inv.forEach(function (i) {
        var sel = pick([{ v: '', t: tx('— none —', '— بلا —') }].concat(reg.map(function (p) { return { v: p.id, t: p.name }; })), i.insurerId || '');
        sel.style.minWidth = '150px';
        sel.addEventListener('change', function () {
          var l = recs('invoices');
          l.forEach(function (x) { if (x.id === i.id) x.insurerId = sel.value || ''; });
          save('invoices', l);
          M.toast(tx('Invoice linked', 'تم ربط الفاتورة'));
          paint();
        });
        ab.appendChild(h('tr', null,
          h('td', { style: 'unicode-bidi:plaintext', text: i.date ? M.fmtDate(i.date) : '—' }),
          h('td', { text: nameOf(pats, i.patientId) }),
          h('td', { style: 'unicode-bidi:plaintext', text: M.money(Number(i.amount) || 0) }),
          h('td', { style: 'unicode-bidi:plaintext', text: M.money(Number(i.insurance) || 0) }),
          h('td', null, canEdit('invoices') ? sel : h('span', { class: 'muted', text: nameOf(reg, i.insurerId) }))));
      });
      at.appendChild(ab);
      out.appendChild(h('div', { style: 'overflow-x:auto' }, at));

      var headers = [tx('Provider', 'الشركة'), tx('Code', 'الرمز'), tx('Coverage', 'التغطية'), tx('Invoices', 'الفواتير'), tx('Covered', 'المغطى')];
      var data = reg.map(function (p) {
        var mine = inv.filter(function (i) { return i.insurerId === p.id; });
        var covered = 0;
        mine.forEach(function (i) { covered += Number(i.insurance) || 0; });
        return [p.name, p.code || '', Number(p.coverage) || 0, mine.length, covered];
      });
      out.appendChild(h('div', { style: 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export Excel (.xls)', 'تصدير Excel (.xls)'), onclick: function () {
          M.exportXls('insurance-providers', tx('Insurance providers', 'شركات التأمين'), headers, data);
        } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export CSV', 'تصدير CSV'), onclick: function () {
          M.exportCsv('insurance-providers', headers, data);
        } }),
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print register', 'طباعة السجل'), onclick: function () {
          M.printSection(tx('Insurance providers', 'شركات التأمين'));
        } })));
    }
    paint();
  }

  /* ---------- wiring ---------- */

  function route() { return (location.hash || '').replace(/^#/, ''); }
  function decorate() {
    if (!M.currentUser()) return;
    var v = document.getElementById('view');
    if (!v || v.querySelector('[data-extra-panel="health"]')) return;
    var r = route();
    if (r === '/health/appointments') bookingPanel(v);
    else if (r === '/health/invoices') insurancePanel(v);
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
    if (v) v.removeAttribute('data-health');
    setTimeout(tick, 0);
  });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (!v) return;
    v.removeAttribute('data-health');
    setTimeout(tick, 0);
  });
  setTimeout(tick, 0);
})();
