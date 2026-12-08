/* Masar — education reports: attendance history per student, and fee statements
   with printable receipts. Adds panels to the existing attendance and fees pages
   without changing the stored records or the engine. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function recs(mod) { return store.get('data.education.' + mod, []) || []; }
  function students() { return recs('students'); }
  function classes() { return recs('classes'); }
  function nameOf(list, id) {
    var r = list.filter(function (x) { return x.id === id; })[0];
    return r ? (r.name || r.title || id) : '—';
  }
  var STATUS = {
    present: { en: 'Present', ar: 'حاضر' }, absent: { en: 'Absent', ar: 'غائب' },
    late: { en: 'Late', ar: 'متأخر' }, excused: { en: 'Excused', ar: 'بعذر' }
  };
  function statusLabel(s) { var x = STATUS[s]; return x ? (x[L()] || x.en) : (s || '—'); }

  function panel(titleText, sub) {
    var body = h('div', { class: 'panel-body' });
    var head = h('div', { class: 'panel-head' },
      h('h2', { text: titleText }),
      h('div', { class: 'title-actions' }, sub || null));
    return { panel: h('div', { class: 'panel' }, head, body), body: body, head: head };
  }

  function studentPicker(onChange) {
    var sel = h('select', { 'aria-label': tx('Student', 'الطالب'), style: 'max-width:280px' });
    students().forEach(function (s) {
      sel.appendChild(h('option', { value: s.id, text: s.name || s.id }));
    });
    sel.addEventListener('change', function () { onChange(sel.value); });
    return sel;
  }

  /* ---------------- attendance ---------------- */

  function attendancePanel(root) {
    var rows = recs('attendance');
    var state = { student: (students()[0] || {}).id || '', from: '', to: '' };
    var wrap = panel(tx('Attendance history', 'سجل الحضور'),
      h('span', { class: 'muted small', text: tx('Per-student record and report', 'سجل وتقرير لكل طالب') }));
    root.appendChild(wrap.panel);

    var picker = studentPicker(function (v) { state.student = v; paint(); });
    var from = h('input', { type: 'date', 'aria-label': tx('From', 'من'), style: 'max-width:170px' });
    var to = h('input', { type: 'date', 'aria-label': tx('To', 'إلى'), style: 'max-width:170px' });
    from.addEventListener('change', function () { state.from = from.value; paint(); });
    to.addEventListener('change', function () { state.to = to.value; paint(); });

    wrap.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px' },
      picker, from, to));
    var out = h('div');
    wrap.body.appendChild(out);

    function filtered() {
      return rows.filter(function (r) {
        if (state.student && r.studentId !== state.student) return false;
        if (state.from && String(r.date || '') < state.from) return false;
        if (state.to && String(r.date || '') > state.to) return false;
        return true;
      }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')); });
    }

    function paint() {
      M.clear(out);
      var list = filtered();
      var counts = { present: 0, absent: 0, late: 0, excused: 0 };
      list.forEach(function (r) { if (counts[r.status] !== undefined) counts[r.status]++; });
      var total = list.length;
      var rate = total ? Math.round(((counts.present + counts.late) / total) * 100) : 0;

      out.appendChild(h('div', { class: 'stat-row', style: 'margin-bottom:12px' },
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Sessions', 'الحصص') }), h('div', { class: 'v', text: String(total) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Present', 'حاضر') }), h('div', { class: 'v', text: String(counts.present) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Absent', 'غائب') }), h('div', { class: 'v', text: String(counts.absent) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Attendance rate', 'نسبة الحضور') }), h('div', { class: 'v', text: rate + '%' }))));

      var table = h('table', { class: 'data-table' });
      table.appendChild(h('thead', null, h('tr', null,
        h('th', { text: tx('Date', 'التاريخ') }),
        h('th', { text: tx('Class', 'الصف') }),
        h('th', { text: tx('Status', 'الحالة') }),
        h('th', { text: tx('Notes', 'ملاحظات') }))));
      var tb = h('tbody');
      if (!list.length) {
        tb.appendChild(h('tr', null, h('td', { colspan: '4', class: 'muted', text: tx('No attendance recorded for this student in this range.', 'لا يوجد حضور مسجل لهذا الطالب في هذا النطاق.') })));
      }
      list.forEach(function (r) {
        tb.appendChild(h('tr', null,
          h('td', { style: 'unicode-bidi:plaintext', text: M.fmtDate(r.date) }),
          h('td', { text: nameOf(classes(), r.classId) }),
          h('td', { text: statusLabel(r.status) }),
          h('td', { class: 'muted', text: r.notes || '—' })));
      });
      table.appendChild(tb);
      out.appendChild(h('div', { style: 'overflow-x:auto' }, table));

      var headers = [tx('Date', 'التاريخ'), tx('Class', 'الصف'), tx('Status', 'الحالة'), tx('Notes', 'ملاحظات')];
      var data = list.map(function (r) { return [r.date || '', nameOf(classes(), r.classId), statusLabel(r.status), r.notes || '']; });
      var label = nameOf(students(), state.student);
      out.appendChild(h('div', { style: 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap' },
        h('button', {
          class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export Excel (.xls)', 'تصدير Excel (.xls)'),
          onclick: function () { M.exportXls('attendance-' + (state.student || 'all'), tx('Attendance', 'الحضور'), headers, data); }
        }),
        h('button', {
          class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export CSV', 'تصدير CSV'),
          onclick: function () { M.exportCsv('attendance-' + (state.student || 'all'), headers, data); }
        }),
        h('button', {
          class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print report', 'طباعة التقرير'),
          onclick: function () { M.printSection(tx('Attendance report', 'تقرير الحضور') + ' — ' + label); }
        })));
    }
    paint();
  }

  /* ---------------- fees ---------------- */

  function feesPanel(root) {
    var rows = recs('fees');
    var state = { student: (students()[0] || {}).id || '', receipt: null };
    var wrap = panel(tx('Student statement', 'كشف حساب الطالب'),
      h('span', { class: 'muted small', text: tx('Charged, paid and still owed', 'المستحق والمدفوع والمتبقي') }));
    root.appendChild(wrap.panel);

    var picker = studentPicker(function (v) { state.student = v; state.receipt = null; paint(); });
    wrap.body.appendChild(h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px' }, picker));
    var out = h('div');
    wrap.body.appendChild(out);

    function paint() {
      M.clear(out);
      var list = rows.filter(function (r) { return !state.student || r.studentId === state.student; });
      var charged = 0, paid = 0;
      list.forEach(function (r) { charged += Number(r.amount) || 0; paid += Number(r.paid) || 0; });
      var owed = charged - paid;
      var label = nameOf(students(), state.student);

      out.appendChild(h('div', { class: 'stat-row', style: 'margin-bottom:12px' },
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Charged', 'المستحق') }), h('div', { class: 'v', style: 'unicode-bidi:plaintext', text: M.money(charged) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Paid', 'المدفوع') }), h('div', { class: 'v', style: 'unicode-bidi:plaintext', text: M.money(paid) })),
        h('div', { class: 'stat-card' }, h('div', { class: 'k', text: tx('Still owed', 'المتبقي') }), h('div', { class: 'v', style: 'unicode-bidi:plaintext', text: M.money(owed) }))));

      var table = h('table', { class: 'data-table' });
      table.appendChild(h('thead', null, h('tr', null,
        h('th', { text: tx('Term', 'الفصل') }),
        h('th', { text: tx('Charged', 'المستحق') }),
        h('th', { text: tx('Paid', 'المدفوع') }),
        h('th', { text: tx('Balance', 'المتبقي') }),
        h('th', { text: tx('Due date', 'تاريخ الاستحقاق') }),
        h('th', { text: tx('Receipt', 'الإيصال') }))));
      var tb = h('tbody');
      if (!list.length) {
        tb.appendChild(h('tr', null, h('td', { colspan: '6', class: 'muted', text: tx('No fees recorded for this student.', 'لا توجد رسوم مسجلة لهذا الطالب.') })));
      }
      list.forEach(function (r) {
        var bal = (Number(r.amount) || 0) - (Number(r.paid) || 0);
        tb.appendChild(h('tr', null,
          h('td', { text: r.term || '—' }),
          h('td', { style: 'unicode-bidi:plaintext', text: M.money(Number(r.amount) || 0) }),
          h('td', { style: 'unicode-bidi:plaintext', text: M.money(Number(r.paid) || 0) }),
          h('td', { style: 'unicode-bidi:plaintext', text: M.money(bal) }),
          h('td', { style: 'unicode-bidi:plaintext', text: r.dueDate ? M.fmtDate(r.dueDate) : '—' }),
          h('td', null, h('button', {
            class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Receipt', 'إيصال'),
            onclick: function () { state.receipt = r; paint(); }
          }))));
      });
      table.appendChild(tb);
      out.appendChild(h('div', { style: 'overflow-x:auto' }, table));

      var headers = [tx('Term', 'الفصل'), tx('Charged', 'المستحق'), tx('Paid', 'المدفوع'), tx('Balance', 'المتبقي'), tx('Due date', 'تاريخ الاستحقاق'), tx('Method', 'طريقة الدفع')];
      var data = list.map(function (r) {
        return [r.term || '', Number(r.amount) || 0, Number(r.paid) || 0, (Number(r.amount) || 0) - (Number(r.paid) || 0), r.dueDate || '', r.method || ''];
      });
      out.appendChild(h('div', { style: 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap' },
        h('button', {
          class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export Excel (.xls)', 'تصدير Excel (.xls)'),
          onclick: function () { M.exportXls('statement-' + (state.student || 'all'), tx('Student statement', 'كشف حساب الطالب') + ' — ' + label, headers, data); }
        }),
        h('button', {
          class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Export CSV', 'تصدير CSV'),
          onclick: function () { M.exportCsv('statement-' + (state.student || 'all'), headers, data); }
        }),
        h('button', {
          class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print statement', 'طباعة الكشف'),
          onclick: function () { M.printSection(tx('Student statement', 'كشف حساب الطالب') + ' — ' + label); }
        })));

      if (state.receipt) {
        var r = state.receipt;
        var bal = (Number(r.amount) || 0) - (Number(r.paid) || 0);
        var inst = (M.settings() || {}).institution || '';
        out.appendChild(h('div', { class: 'panel', style: 'margin-top:16px;border:1px dashed #c9c2b4' }, h('div', { class: 'panel-body', style: 'padding:24px' },
          h('div', { style: 'text-align:center;unicode-bidi:plaintext' },
            h('div', { class: 'muted small', text: inst }),
            h('h2', { style: 'margin:6px 0', text: tx('Fee receipt', 'إيصال رسوم') }),
            h('div', { class: 'muted small', text: tx('Receipt no. ', 'رقم الإيصال ') + String(r.id || '').slice(-8).toUpperCase() })),
          h('table', { class: 'data-table', style: 'margin-top:14px' },
            h('tbody', null,
              h('tr', null, h('th', { text: tx('Student', 'الطالب') }), h('td', { text: nameOf(students(), r.studentId) })),
              h('tr', null, h('th', { text: tx('Term', 'الفصل') }), h('td', { text: r.term || '—' })),
              h('tr', null, h('th', { text: tx('Amount due', 'المبلغ المستحق') }), h('td', { style: 'unicode-bidi:plaintext', text: M.money(Number(r.amount) || 0) })),
              h('tr', null, h('th', { text: tx('Amount paid', 'المدفوع') }), h('td', { style: 'unicode-bidi:plaintext', text: M.money(Number(r.paid) || 0) })),
              h('tr', null, h('th', { text: tx('Balance after payment', 'المتبقي بعد الدفع') }), h('td', { style: 'unicode-bidi:plaintext', text: M.money(bal) })),
              h('tr', null, h('th', { text: tx('Method', 'طريقة الدفع') }), h('td', { text: r.method || '—' })),
              h('tr', null, h('th', { text: tx('Date', 'التاريخ') }), h('td', { style: 'unicode-bidi:plaintext', text: r.dueDate ? M.fmtDate(r.dueDate) : M.fmtDate(M.todayISO()) })))),
          h('p', { class: 'muted small', style: 'margin:14px 0 0;unicode-bidi:plaintext', text: tx(
            'This receipt records a payment entered in this workspace. It is not a tax invoice and carries no official stamp.',
            'هذا الإيصال يسجل دفعة مُدخلة في مساحة العمل هذه. وهو ليس فاتورة ضريبية ولا يحمل ختمًا رسميًا.') }),
          h('div', { style: 'margin-top:12px;display:flex;gap:8px' },
            h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Print receipt', 'طباعة الإيصال'), onclick: function () {
              M.printSection(tx('Fee receipt', 'إيصال رسوم'));
            } }),
            h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Close', 'إغلاق'), onclick: function () {
              state.receipt = null; paint();
            } })))));
      }
    }
    paint();
  }

  /* ---------------- wiring ---------------- */

  function route() { return (location.hash || '').replace(/^#/, ''); }
  function decorate() {
    if (!M.currentUser()) return;
    var v = document.getElementById('view');
    if (!v || v.getAttribute('data-extra')) return;
    var r = route();
    if (r === '/education/attendance') {
      v.setAttribute('data-extra', 'attendance');
      attendancePanel(v);
    } else if (r === '/education/fees') {
      v.setAttribute('data-extra', 'fees');
      feesPanel(v);
    }
  }
  var view = document.getElementById('view');
  if (!view) return;
  var busy = false;
  function tick() {
    if (busy) return;
    busy = true;
    try { decorate(); } catch (e) { /* never break the page */ }
    busy = false;
  }
  new MutationObserver(tick).observe(view, { childList: true });
  window.addEventListener('hashchange', function () {
    var v = document.getElementById('view');
    if (v) v.removeAttribute('data-extra');
    setTimeout(tick, 0);
  });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (!v) return;
    v.removeAttribute('data-extra');
    setTimeout(tick, 0);
  });
  setTimeout(tick, 0);
})();
