/* Masar — approvals inbox: every record that is waiting on a decision, in one place.
   It adds no storage of its own. Each queue names a module and the status codes that mean
   "waiting"; approving or rejecting writes the new status back to that same record, so the
   module, its report and the exports all see the decision immediately. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var E = M.engine, S = window.Schema;
  var h = M.h;

  function ar() { return M.lang === 'ar'; }
  function tx(en, arText) { return ar() ? arText : en; }
  function n2(obj) { return obj[ar() ? 'ar' : 'en']; }

  /* The queues the inbox watches. `waiting` are the status codes that mean a decision is
     owed; `approve` and `reject` are the codes written back. */
  var QUEUES = [
    { sector: 'business', module: 'expenses', waiting: ['submitted'], approve: 'approved', reject: 'rejected' },
    { sector: 'business', module: 'purchaseOrders', waiting: ['draft', 'sent'], approve: 'received', reject: 'cancelled' },
    { sector: 'business', module: 'leave', waiting: ['requested'], approve: 'approved', reject: 'rejected' },
    { sector: 'business', module: 'quotations', waiting: ['draft', 'sent'], approve: 'accepted', reject: 'rejected' },
    { sector: 'business', module: 'timesheets', waiting: ['submitted'], approve: 'approved', reject: 'rejected' },
    { sector: 'business', module: 'salesOrders', waiting: ['new'], approve: 'confirmed', reject: 'cancelled' },
    { sector: 'business', module: 'payroll', waiting: ['pending'], approve: 'paid', reject: null },
    { sector: 'education', module: 'purchases', waiting: ['draft', 'sent'], approve: 'received', reject: 'cancelled' },
    { sector: 'government', module: 'notices', waiting: ['draft'], approve: 'published', reject: 'withdrawn' },
    { sector: 'health', module: 'claims', waiting: ['submitted', 'review'], approve: 'approved', reject: 'rejected' },
    { sector: 'education', module: 'payroll', waiting: ['draft'], approve: 'approved', reject: null },
    { sector: 'education', module: 'staffReview', waiting: ['draft'], approve: 'agreed', reject: null },
    { sector: 'government', module: 'procurement', waiting: ['draft', 'sent'], approve: 'received', reject: 'cancelled' },
    { sector: 'business', module: 'taxReturns', waiting: ['draft'], approve: 'filed', reject: null },
    { sector: 'health', module: 'discharges', waiting: ['draft'], approve: 'final', reject: null }
  ];

  function queueOf(q) {
    var sec = S.findSector(q.sector);
    var mod = S.findModule(q.sector, q.module);
    if (!sec || !mod) return null;
    return { q: q, sec: sec, mod: mod };
  }

  function rowsOf(q) {
    return E.recs(q.sector, q.module).filter(function (r) { return q.waiting.indexOf(r.status) >= 0; });
  }

  /* What a row is called on screen: the record it points at first, then its own name. */
  function titleOf(secId, mod, row) {
    var refs = (mod.fields || []).filter(function (f) { return f.type === 'ref'; });
    for (var i = 0; i < refs.length; i++) {
      if (row[refs[i].id]) return E.rowLabel(secId, refs[i].ref, row[refs[i].id]);
    }
    var keys = ['name', 'number', 'subject', 'title', 'item', 'code', 'period', 'description', 'notes'];
    for (var k = 0; k < keys.length; k++) { if (row[keys[k]]) return String(row[keys[k]]); }
    return n2(mod.name) + ' · ' + dateOf(row);
  }
  function moneyOf(mod, row) {
    var f = (mod.fields || []).filter(function (x) { return x.type === 'money'; })[0];
    if (!f) return '—';
    var v = Number(row[f.id]);
    return isFinite(v) ? M.money(v) : '—';
  }
  function dateOf(row) {
    var d = row.date || row.ordered || row.from || '';
    return d ? M.fmtDate(d) : '—';
  }
  function statusLabel(mod, code) {
    var f = (mod.fields || []).filter(function (x) { return x.id === 'status'; })[0];
    if (!f || !f.options) return code;
    var o = f.options.filter(function (x) { return x.v === code; })[0];
    return o ? n2(o.label) : code;
  }

  function visibleQueues() {
    var user = M.currentUser();
    if (!user) return [];
    var out = [];
    QUEUES.forEach(function (q) {
      var item = queueOf(q);
      if (!item) return;
      if (!E.canView(user, q.sector, q.module)) return;
      var rows = rowsOf(q);
      if (!rows.length) return;
      item.rows = rows;
      item.canEdit = E.canEdit(user, q.sector, q.module);
      out.push(item);
    });
    return out;
  }

  function decide(q, row, code) {
    var list = E.recs(q.sector, q.module);
    var found = false;
    list = list.map(function (r) {
      if (r.id !== row.id) return r;
      found = true;
      return Object.assign({}, r, { status: code, decidedAt: new Date().toISOString() });
    });
    if (!found) return;
    E.setRecs(q.sector, q.module, list);
    M.toast(tx('Decision saved', 'تم حفظ القرار'), 'ok');
    M.render();
  }

  /* ---------- the page ---------- */

  function view(container) {
    var user = M.currentUser();
    var queues = visibleQueues();
    var total = queues.reduce(function (sum, item) { return sum + item.rows.length; }, 0);

    container.appendChild(h('div', { class: 'page-title' },
      h('div', null,
        h('h1', { text: tx('Approvals', 'الاعتمادات') }),
        h('p', { text: tx(total + ' waiting on a decision', total + ' بانتظار قرار') })
      ),
      h('div', { class: 'title-actions' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Back to dashboard', 'رجوع للوحة'), onclick: function () { M.navigate('/'); } })
      )
    ));

    if (!queues.length) {
      container.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
        h('div', { class: 'empty' },
          h('strong', { text: tx('Nothing waiting', 'لا شيء بانتظار قرار') }),
          h('span', { text: tx('Expense claims, purchase orders, leave requests, quotations, timesheets, sales orders, payroll lines, procurement orders, tax returns, discharge summaries and insurance claims appear here as soon as they are submitted.', 'مطالبات المصروفات وأوامر الشراء وطلبات الإجازة وعروض الأسعار وكشوف الساعات وأوامر البيع ومسير الرواتب وأوامر المشتريات والإقرارات الضريبية وملخصات الخروج ومطالبات التأمين تظهر هنا أول ما تتقدّم.') })
        )
      )));
      return;
    }

    queues.forEach(function (item) {
      var mod = item.mod;
      var table = h('table', { class: 'data-table' });
      table.appendChild(h('thead', null, h('tr', null,
        h('th', { text: tx('Item', 'البند') }),
        h('th', { text: tx('Date', 'التاريخ') }),
        h('th', { text: tx('Amount', 'المبلغ') }),
        h('th', { text: tx('Status', 'الحالة') }),
        h('th', { text: tx('Actions', 'إجراءات') })
      )));
      var tb = h('tbody');
      item.rows.forEach(function (row) {
        var acts = h('td', null, h('div', { class: 'row-actions' }));
        if (item.canEdit) {
          acts.firstChild.appendChild(h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Approve', 'اعتماد'), onclick: function () {
            decide(item.q, row, item.q.approve);
          } }));
          if (item.q.reject) acts.firstChild.appendChild(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Reject', 'رفض'), onclick: function () {
            decide(item.q, row, item.q.reject);
          } }));
        }
        acts.firstChild.appendChild(h('a', { class: 'btn btn-ghost btn-sm', href: '#/' + item.q.sector + '/' + item.q.module, text: tx('Open', 'فتح') }));
        tb.appendChild(h('tr', null,
          h('td', { text: titleOf(item.q.sector, mod, row) }),
          h('td', { text: dateOf(row) }),
          h('td', { text: moneyOf(mod, row) }),
          h('td', { text: statusLabel(mod, row.status) }),
          acts
        ));
      });
      table.appendChild(tb);
      container.appendChild(h('div', { class: 'panel' },
        h('div', { class: 'panel-head' },
          h('h2', null, h('a', { href: '#/' + item.q.sector + '/' + item.q.module, text: n2(item.sec.name) + ' · ' + n2(mod.name) })),
          h('span', { class: 'badge', text: String(item.rows.length) })
        ),
        h('div', { class: 'panel-body tight', style: 'overflow-x:auto' }, table)
      ));
    });
  }

  /* ---------- the dashboard panel ---------- */

  function summary() {
    var queues = visibleQueues();
    return {
      total: queues.reduce(function (s, item) { return s + item.rows.length; }, 0),
      queues: queues.map(function (item) {
        return { sector: item.q.sector, module: item.q.module, label: n2(item.mod.name), count: item.rows.length };
      })
    };
  }

  function panel() {
    var s = summary();
    var body;
    if (!s.total) {
      body = h('p', { class: 'muted small', text: tx('Nothing is waiting on a decision.', 'لا شيء بانتظار قرار.') });
    } else {
      body = h('div', { class: 'tool-links' });
      s.queues.forEach(function (q) {
        body.appendChild(h('a', { href: '#/approvals', text: q.label + ' (' + q.count + ')' }));
      });
    }
    return h('div', { class: 'panel' },
      h('div', { class: 'panel-head' },
        h('h2', { text: tx('Approvals', 'الاعتمادات') }),
        h('a', { class: 'card-link', href: '#/approvals', text: s.total ? tx(s.total + ' waiting →', s.total + ' بانتظار →') : tx('Open →', 'فتح →') })
      ),
      h('div', { class: 'panel-body' }, body)
    );
  }

  window.Approvals = { view: view, summary: summary, panel: panel, queues: QUEUES };

  /* The dashboard is painted when app.js boots, before this file exists, so its approvals
     panel would be missing on the first paint. Repaint once, the same way catalog.js does. */
  if (M && M.render) setTimeout(function () { try { M.render(); } catch (e) { /* keep the page alive */ } }, 0);
})();
