/* Masar — journal balance guard.
   A journal entry (رقم القيد) is a set of lines: the debit total must equal the credit
   total before the entry is accepted. The form refuses to save an unbalanced entry and
   says the difference; the list and report pages show the balance of every entry. */
(function () {
  'use strict';
  var M = window.Masar, S = window.Schema;
  if (!M || !S) return;
  var KEY = 'data.business.journals';
  var MOD = S.findModule ? S.findModule('business', 'journals') : null;
  if (!MOD) return;

  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function money(v) { return M.money(v); }

  /* The entry number is part of the record: without it a line cannot be tied to its
     other side, and the balance check would have nothing to group by. */
  if (!MOD.fields.filter(function (f) { return f.id === 'entry'; }).length) {
    MOD.fields.splice(1, 0, { id: 'entry', label: { en: 'Entry no.', ar: 'رقم القيد' }, type: 'text', req: 1 });
    if (MOD.columns.indexOf('entry') < 0) MOD.columns.splice(1, 0, 'entry');
  }
  /* A journal line is one side of an entry. The two sides cannot be typed into a single
     row, so a line stays a draft until its entry balances, and posting is what the guard
     refuses. Posting an unbalanced entry is the thing that must never get through. */
  if (!MOD.fields.filter(function (f) { return f.id === 'status'; }).length) {
    MOD.fields.push({ id: 'status', label: { en: 'State', ar: 'الحالة' }, type: 'select', def: 'draft', options: [
      { v: 'draft', label: { en: 'Draft', ar: 'مسودة' } },
      { v: 'posted', label: { en: 'Posted', ar: 'مُرحَّل' } }
    ] });
    if (MOD.columns.indexOf('status') < 0) MOD.columns.push('status');
  }

  function rows() { return M.store.get(KEY, []) || []; }
  function save(list) { M.store.set(KEY, list); }

  function totals(list, entry) {
    var d = 0, c = 0;
    list.forEach(function (r) { if (String(r.entry) === String(entry)) { d += num(r.debit); c += num(r.credit); } });
    return { debit: d, credit: c, diff: Math.round((d - c) * 100) / 100 };
  }

  function refused(entry, t) {
    return tx(
      'Entry ' + entry + ' cannot be posted: debit ' + money(t.debit) + ', credit ' + money(t.credit) + ', difference ' + money(t.diff) + '. Complete the missing side or leave it as a draft.',
      'مش هينفع ترحّل القيد رقم ' + entry + ': المدين ' + money(t.debit) + ' والدائن ' + money(t.credit) + '، الفرق ' + money(t.diff) + '. كمّل الطرف الناقص أو سيبها مسودة.'
    );
  }

  /* Wrap the modal so the save button of the journal form checks the entry first.
     The engine closes the modal unless the handler returns false. */
  var modal0 = M.modal;
  M.modal = function (opts) {
    var body = opts && opts.body;
    var isJournal = !!(body && body.querySelector && body.querySelector('#f-entry') && body.querySelector('#f-debit') && body.querySelector('#f-credit'));
    if (isJournal && opts.buttons) {
      opts.buttons = opts.buttons.map(function (b) {
        if (b.kind !== 'primary' || !b.onClick) return b;
        var orig = b.onClick;
        b.onClick = function () {
          var before = JSON.parse(JSON.stringify(rows()));
          var realToast = M.toast, held = [];
          M.toast = function (msg, kind) { held.push([msg, kind]); };
          var res;
          try { res = orig(); } finally { M.toast = realToast; }
          if (res === false) { held.forEach(function (h) { realToast(h[0], h[1]); }); return false; }

          var after = rows();
          var touched = null;
          var beforeById = {};
          before.forEach(function (r) { beforeById[r.id] = JSON.stringify(r); });
          after.forEach(function (r) {
            if (!beforeById[r.id] || beforeById[r.id] !== JSON.stringify(r)) touched = r;
          });
          if (!touched) { held.forEach(function (h) { realToast(h[0], h[1]); }); return true; }

          var t = totals(after, touched.entry);
          if (String(touched.status) === 'posted' && t.diff !== 0) {
            save(before);
            realToast(refused(touched.entry, t), 'bad');
            return false;
          }
          held.forEach(function (h) { realToast(h[0], h[1]); });
          return true;
        };
        return b;
      });
    }
    return modal0(opts);
  };

  /* Balance panel on the journal list and its report. */
  var h = M.h;
  function panel() {
    var list = rows();
    var entries = [];
    list.forEach(function (r) {
      var e = String(r.entry || '');
      if (entries.indexOf(e) < 0) entries.push(e);
    });
    if (!entries.length) {
      /* An empty ledger must still show that the balance check exists, otherwise a client
         opening the screen for the first time sees no trace of it. */
      return h('div', { class: 'panel', 'data-bal-panel': '1' },
        h('div', { class: 'panel-head' }, h('h2', { text: tx('Entry balance', 'توازن القيود') }),
          h('span', { class: 'badge', text: tx('No entries yet', 'لا توجد قيود بعد') })),
        h('div', { class: 'panel-body tight' },
          h('p', { class: 'small muted', text: tx('Every entry shows its debit and credit totals here, and an entry cannot be posted until the two sides match.',
            'كل قيد هيظهر هنا بإجمالي المدين والدائن، والقيد ما ينفعش يترحّل غير لما الطرفين يتساووا.') }))
      );
    }
    var table = h('table', { class: 'data-table' },
      h('thead', null, h('tr', null,
        h('th', { text: tx('Entry', 'رقم القيد') }),
        h('th', { text: tx('Debit', 'مدين') }),
        h('th', { text: tx('Credit', 'دائن') }),
        h('th', { text: tx('Difference', 'الفرق') }),
        h('th', { text: tx('State', 'الحالة') })
      ))
    );
    var tb = h('tbody'), bad = 0;
    entries.forEach(function (e) {
      var t = totals(list, e);
      if (t.diff !== 0) bad++;
      tb.appendChild(h('tr', null,
        h('td', { text: e || '—' }),
        h('td', { text: money(t.debit) }),
        h('td', { text: money(t.credit) }),
        h('td', { text: money(t.diff) }),
        h('td', { text: t.diff === 0 ? tx('Balanced', 'متوازن') : tx('Unbalanced, cannot be posted', 'غير متوازن، ما ينفعش يترحّل') })
      ));
    });
    table.appendChild(tb);
    return h('div', { class: 'panel', 'data-bal-panel': '1' },
      h('div', { class: 'panel-head' }, h('h2', { text: tx('Entry balance', 'توازن القيود') }),
        h('span', { class: 'badge ' + (bad ? 'bad' : 'ok'), text: bad ? tx(bad + ' unbalanced', bad + ' غير متوازن') : tx('All balanced', 'الكل متوازن') })),
      h('div', { class: 'panel-body tight', style: 'overflow-x:auto' }, table)
    );
  }

  function decorate() {
    var v = document.getElementById('view');
    if (!v || v.getAttribute('data-bal') || v.querySelector('[data-bal-panel]')) return;
    var hash = (location.hash || '').replace(/^#/, '');
    if (hash !== '/business/journals' && hash !== '/business/journals/report') return;
    v.setAttribute('data-bal', '1');
    var p = panel();
    if (p) v.appendChild(p);
  }
  var view = document.getElementById('view');
  if (view) {
    var busy = false;
    new MutationObserver(function () {
      if (busy) return; busy = true;
      try { decorate(); } catch (e) { /* keep the page alive */ }
      busy = false;
    }).observe(view, { childList: true });
    window.addEventListener('hashchange', function () {
      var v = document.getElementById('view');
      if (v) v.removeAttribute('data-bal');
      setTimeout(decorate, 0);
    });
    setTimeout(decorate, 0);
  }
})();
