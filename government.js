/* Masar — government: dated tracking timeline on requests and complaints,
   and a printable report to the authority. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function recs(mod) { return store.get('data.government.' + mod, []) || []; }
  function save(mod, list) { store.set('data.government.' + mod, list); }
  function timeline() { return store.get('data.government.timeline', {}) || {}; }
  function saveTimeline(t) { store.set('data.government.timeline', t); }
  function canEdit(mod) {
    var u = M.currentUser();
    if (!u) return false;
    if (u.role === 'owner') return true;
    var rid = (u.roles || {}).government;
    if (!rid) return false;
    var list = ((window.Schema || {}).roles || {}).government || [];
    var r = list.filter(function (x) { return x.id === rid; })[0];
    if (!r) return false;
    if (r.all) return true;
    return (r.edit || []).indexOf(mod) >= 0;
  }
  var STATUSES = {
    requests: [['new', 'Received', 'مستلم'], ['review', 'In review', 'قيد المراجعة'], ['approved', 'Approved', 'مقبول'], ['rejected', 'Rejected', 'مرفوض'], ['done', 'Completed', 'منجز']],
    complaints: [['open', 'Open', 'مفتوحة'], ['answered', 'Answered', 'تم الرد'], ['closed', 'Closed', 'مغلقة']]
  };
  function statusLabel(mod, s) {
    var row = (STATUSES[mod] || []).filter(function (x) { return x[0] === s; })[0];
    return row ? tx(row[1], row[2]) : (s || '—');
  }
  function shell(title, sub) {
    var body = h('div', { class: 'panel-body' });
    return { panel: h('div', { class: 'panel' }, h('div', { class: 'panel-head' }, h('h2', { text: title }), h('span', { class: 'muted small', text: sub || '' })), body), body: body };
  }
  function field(label, input) {
    return h('label', { class: 'field', style: 'display:flex;flex-direction:column;gap:4px;min-width:120px' }, h('span', { class: 'small muted', text: label }), input);
  }
  function pick(options, value, onchange) {
    var s = h('select', { style: 'min-width:190px' });
    options.forEach(function (o) { s.appendChild(h('option', { value: o.v, text: o.t, selected: o.v === value })); });
    if (onchange) s.addEventListener('change', function () { onchange(s.value); });
    return s;
  }
  function recordLabel(mod, r) {
    if (mod === 'requests') return (r.code || '—') + ' · ' + (r.citizen || '');
    return (r.subject || '—') + ' · ' + (r.citizen || '');
  }

  function panelFor(root, mod) {
    var w = shell(tx('Tracking timeline', 'مسار التتبّع'), tx('Every status change, with its date and note', 'كل تغيير في الحالة بتاريخه وملاحظته'));
    root.appendChild(w.panel);
    var list = recs(mod);
    var state = { id: (list[0] || {}).id || '', report: false };
    if (!list.length) {
      w.body.appendChild(h('p', { class: 'muted small', text: tx('No records yet.', 'لا توجد سجلات بعد.') }));
      return;
    }
    var out = h('div');
    w.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px' },
      field(tx('Record', 'السجل'), pick(list.map(function (r) { return { v: r.id, t: recordLabel(mod, r) }; }), state.id, function (v) { state.id = v; state.report = false; paint(); }))));

    if (canEdit(mod)) {
      var d = h('input', { type: 'date', value: M.todayISO(), style: 'max-width:165px' });
      var st = pick(STATUSES[mod].map(function (s) { return { v: s[0], t: tx(s[1], s[2]) }; }), (STATUSES[mod][0] || [])[0]);
      var note = h('input', { type: 'text', placeholder: tx('What happened', 'ما الذي حدث'), style: 'min-width:240px' });
      w.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;padding:12px;border:1px solid #e6e2d8;border-radius:10px;margin-bottom:14px' },
        field(tx('Date', 'التاريخ'), d),
        field(tx('New status', 'الحالة الجديدة'), st),
        field(tx('Note', 'ملاحظة'), note),
        h('button', { class: 'btn btn-primary', type: 'button', text: tx('Add to timeline', 'أضف إلى المسار'), onclick: function () {
          var t = timeline();
          (t[state.id] = t[state.id] || []).push({ date: d.value || M.todayISO(), status: st.value, note: note.value || '', at: new Date().toISOString() });
          saveTimeline(t);
          var l = recs(mod);
          l.forEach(function (r) { if (r.id === state.id) r.status = st.value; });
          save(mod, l);
          note.value = '';
          M.toast(tx('Timeline updated', 'تم تحديث المسار'));
          paint();
        } })));
    }
    w.body.appendChild(out);

    function paint() {
      M.clear(out);
      var t = (timeline()[state.id] || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
      var rec = recs(mod).filter(function (r) { return r.id === state.id; })[0] || {};

      out.appendChild(h('div', { class: 'stat-row', style: 'margin-bottom:12px' },
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Steps recorded', 'الخطوات المسجلة') }), h('div', { class: 'v', text: String(t.length) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Current status', 'الحالة الحالية') }), h('div', { class: 'v', text: statusLabel(mod, rec.status) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Received', 'تاريخ الاستلام') }), h('div', { class: 'v', style: 'unicode-bidi:plaintext', text: rec.date ? M.fmtDate(rec.date) : '—' }))));

      var table = h('table', { class: 'data-table' });
      table.appendChild(h('thead', null, h('tr', null,
        h('th', { text: tx('Date', 'التاريخ') }),
        h('th', { text: tx('Status', 'الحالة') }),
        h('th', { text: tx('Note', 'ملاحظة') }))));
      var tb = h('tbody');
      if (!t.length) {
        tb.appendChild(h('tr', null, h('td', { colspan: '3', class: 'muted', text: tx('Nothing recorded yet for this record.', 'لم يُسجل شيء لهذا السجل بعد.') })));
      }
      t.forEach(function (e) {
        tb.appendChild(h('tr', null,
          h('td', { style: 'unicode-bidi:plaintext', text: M.fmtDate(e.date) }),
          h('td', { text: statusLabel(mod, e.status) }),
          h('td', { class: 'muted', text: e.note || '—' })));
      });
      table.appendChild(tb);
      out.appendChild(h('div', { style: 'overflow-x:auto' }, table));

      var headers = [tx('Date', 'التاريخ'), tx('Status', 'الحالة'), tx('Note', 'ملاحظة')];
      var data = t.map(function (e) { return [e.date || '', statusLabel(mod, e.status), e.note || '']; });
      out.appendChild(h('div', { style: 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export Excel (.xls)', 'تصدير Excel (.xls)'), onclick: function () {
          M.exportXls('timeline-' + mod, tx('Tracking timeline', 'مسار التتبّع'), headers, data);
        } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export CSV', 'تصدير CSV'), onclick: function () {
          M.exportCsv('timeline-' + mod, headers, data);
        } }),
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Report to the authority', 'تقرير إلى الجهة'), onclick: function () {
          state.report = true; paint();
        } })));

      if (state.report) {
        var inst = (M.settings() || {}).institution || '';
        out.appendChild(h('div', { class: 'panel', style: 'margin-top:16px;border:1px dashed #c9c2b4' }, h('div', { class: 'panel-body', style: 'padding:24px' },
          h('div', { style: 'text-align:center;unicode-bidi:plaintext' },
            h('div', { class: 'muted small', text: inst }),
            h('h2', { style: 'margin:6px 0', text: tx('Report to the authority', 'تقرير إلى الجهة') }),
            h('div', { class: 'muted small', text: tx('Issued ', 'صدر في ') + M.fmtDate(M.todayISO()) })),
          h('table', { class: 'data-table', style: 'margin-top:14px' },
            h('tbody', null,
              h('tr', null, h('th', { text: tx('Record', 'السجل') }), h('td', { style: 'unicode-bidi:plaintext', text: recordLabel(mod, rec) })),
              h('tr', null, h('th', { text: tx('Received', 'تاريخ الاستلام') }), h('td', { style: 'unicode-bidi:plaintext', text: rec.date ? M.fmtDate(rec.date) : '—' })),
              h('tr', null, h('th', { text: tx('Assigned to', 'المسؤول') }), h('td', { text: rec.assignee || '—' })),
              h('tr', null, h('th', { text: tx('Outcome', 'النتيجة') }), h('td', { text: statusLabel(mod, rec.status) })),
              h('tr', null, h('th', { text: tx('Steps', 'الخطوات') }), h('td', { text: String(t.length) })))),
          h('div', { style: 'margin-top:14px' }, h('table', { class: 'data-table' },
            h('thead', null, h('tr', null, h('th', { text: tx('Date', 'التاريخ') }), h('th', { text: tx('Status', 'الحالة') }), h('th', { text: tx('Note', 'ملاحظة') }))),
            h('tbody', null, t.map(function (e) {
              return h('tr', null,
                h('td', { style: 'unicode-bidi:plaintext', text: M.fmtDate(e.date) }),
                h('td', { text: statusLabel(mod, e.status) }),
                h('td', { class: 'muted', text: e.note || '—' }));
            })))),
          h('p', { class: 'muted small', style: 'margin:14px 0 0;unicode-bidi:plaintext', text: tx(
            'Compiled from the records in this workspace. Not an official government document.',
            'مُجمّع من سجلات مساحة العمل هذه. ليس مستندًا حكوميًا رسميًا.') }),
          h('div', { style: 'margin-top:12px;display:flex;gap:8px' },
            h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print report', 'طباعة التقرير'), onclick: function () {
              M.printSection(tx('Report to the authority', 'تقرير إلى الجهة'));
            } }),
            h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Close', 'إغلاق'), onclick: function () {
              state.report = false; paint();
            } })))));
      }
    }
    paint();
  }

  /* ---------- wiring ---------- */

  function route() { return (location.hash || '').replace(/^#/, ''); }
  function decorate() {
    if (!M.currentUser()) return;
    var v = document.getElementById('view');
    if (!v || v.getAttribute('data-gov')) return;
    var r = route();
    if (r === '/government/requests') { v.setAttribute('data-gov', '1'); panelFor(v, 'requests'); }
    else if (r === '/government/complaints') { v.setAttribute('data-gov', '1'); panelFor(v, 'complaints'); }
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
    if (v) v.removeAttribute('data-gov');
    setTimeout(tick, 0);
  });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (!v) return;
    v.removeAttribute('data-gov');
    setTimeout(tick, 0);
  });
  setTimeout(tick, 0);
})();
