/* Madar — tile notes and the general page link.
   Some modules are computed screens: they read the records of other modules
   instead of holding a list of their own, so the app's "N Records" line under
   the tile is wrong for them. This file replaces that line with what the screen
   actually shows, and moves "Why Madar" out of the sector tile grids. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function recs(sector, mod) { return store.get('data.' + sector + '.' + mod, []) || []; }
  function num(x) { return Number(x || 0); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function money(n) { return (Math.round(num(n) * 100) / 100).toLocaleString(L() === 'ar' ? 'ar-EG' : 'en-US'); }

  var NOTES = {
    /* business */
    projects: function () {
      var l = recs('business', 'projects');
      var v = l.reduce(function (a, p) { return a + num(p.value); }, 0);
      return l.length + ' ' + tx('projects', 'مشروع') + ' · ' + money(v) + ' ' + tx('contracted', 'قيمة تعاقد');
    },
    contractdue: function () {
      var open = recs('business', 'invoices').filter(function (v) { return num(v.amount) - num(v.paid) > 0; });
      var left = open.reduce(function (a, v) { return a + num(v.amount) - num(v.paid); }, 0);
      return open.length + ' ' + tx('open', 'مفتوحة') + ' · ' + money(left) + ' ' + tx('outstanding', 'مستحق');
    },
    reorder: function () {
      var p = recs('business', 'products');
      var low = p.filter(function (x) { return num(x.stock) <= num(x.reorder); });
      return low.length + ' / ' + p.length + ' ' + tx('at reorder level', 'عند حد الطلب');
    },
    sellthrough: function () {
      return recs('business', 'sales').length + ' ' + tx('sales lines', 'سطر بيع');
    },
    menucost: function () {
      var s = store.get('settings', {}) || {};
      var target = num(s.menuTargetMargin) || 60;
      var menu = recs('business', 'menu');
      var below = menu.filter(function (m) {
        return num(m.price) && ((num(m.price) - num(m.cost)) / num(m.price)) * 100 < target;
      });
      return below.length + ' / ' + menu.length + ' ' + tx('under ' + target + '%', 'تحت ' + target + '%');
    },
    daytakings: function () {
      var days = {};
      recs('business', 'sales').forEach(function (s) { days[s.date || '—'] = 1; });
      return Object.keys(days).length + ' ' + tx('days with sales', 'يوم فيه مبيعات');
    },
    runs: function () {
      var r = recs('business', 'runs');
      var p = r.reduce(function (a, x) { return a + num(x.planned); }, 0);
      var o = r.reduce(function (a, x) { return a + num(x.produced); }, 0);
      return r.length + ' ' + tx('runs', 'دورة') + (p ? ' · ' + Math.round((o / p) * 100) + '% ' + tx('yield', 'مردود') : '');
    },
    materials: function () {
      var p = recs('business', 'products');
      var low = p.filter(function (x) { return num(x.stock) <= num(x.reorder); });
      return low.length + ' / ' + p.length + ' ' + tx('to order', 'مطلوب طلبها');
    },

    /* government */
    servicedesk: function () {
      var s = store.get('settings', {}) || {};
      var sla = num(s.govSlaDays) || 14;
      var open = recs('government', 'requests').filter(function (r) {
        var st = String(r.status || '');
        return st !== 'done' && st !== 'closed';
      });
      var late = open.filter(function (r) {
        if (!r.date) return false;
        var d = Math.round((new Date(today() + 'T00:00:00') - new Date(r.date + 'T00:00:00')) / 86400000);
        return d > sla;
      });
      return open.length + ' ' + tx('open', 'مفتوح') + ' · ' + late.length + ' ' + tx('late', 'متأخر');
    },
    complaintsdesk: function () {
      var l = recs('government', 'complaints');
      var open = l.filter(function (c) { return String(c.status || 'open') === 'open'; });
      return l.length + ' ' + tx('complaints', 'شكوى') + ' · ' + open.length + ' ' + tx('open', 'مفتوحة');
    },
    filings: function () {
      var l = recs('government', 'filings');
      var t = today();
      var late = l.filter(function (f) { return !f.paidOn && f.dueOn && f.dueOn < t; });
      return l.length + ' ' + tx('filings', 'إقرار') + ' · ' + late.length + ' ' + tx('overdue', 'متأخر');
    },
    taxdues: function () {
      var per = {};
      recs('government', 'filings').forEach(function (f) { per[f.period || '—'] = 1; });
      return Object.keys(per).length + ' ' + tx('periods', 'فترة');
    },
    renewals: function () {
      var t = today();
      var l = recs('government', 'licences');
      var expired = 0, soon = 0;
      l.forEach(function (x) {
        if (!x.expires) return;
        var d = Math.round((new Date(x.expires + 'T00:00:00') - new Date(t + 'T00:00:00')) / 86400000);
        if (d < 0) expired++;
        else if (d <= 60) soon++;
      });
      return expired + ' ' + tx('expired', 'منتهي') + ' · ' + soon + ' ' + tx('due in 60 days', 'خلال 60 يوم');
    },
    licenceaudit: function () {
      var t = today();
      var bad = recs('government', 'licences').filter(function (l) {
        var d = l.expires ? Math.round((new Date(l.expires + 'T00:00:00') - new Date(t + 'T00:00:00')) / 86400000) : null;
        return (String(l.status || '') === 'active' && d !== null && d < 0) || !l.number || !l.issued || !l.expires;
      });
      return bad.length + ' ' + tx('to check', 'محتاج مراجعة');
    },

    /* education */
    timetable: function () {
      var rows = recs('education', 'timetable');
      var seen = {}, clash = 0;
      rows.forEach(function (r) {
        if (!r.teacher) return;
        var k = r.teacher + '|' + r.day + '|' + r.period;
        if (seen[k]) clash++;
        else seen[k] = 1;
      });
      return rows.length + ' ' + tx('periods', 'حصة') + ' · ' + clash + ' ' + tx('clashes', 'تعارض');
    },
    admissions: function () {
      var l = recs('education', 'admissions');
      var offers = l.filter(function (x) { return x.status === 'offer'; });
      return l.length + ' ' + tx('applications', 'طلب') + ' · ' + offers.length + ' ' + tx('offers to enrol', 'عرض للتسجيل');
    },
    registration: function () {
      var regs = recs('education', 'registrations');
      var courses = recs('education', 'courses');
      var per = {};
      regs.forEach(function (r) {
        var c = courses.filter(function (x) { return x.id === r.courseId; })[0];
        per[r.studentId] = (per[r.studentId] || 0) + num(c && c.credits);
      });
      var over = Object.keys(per).filter(function (k) { return per[k] > 18; });
      return regs.length + ' ' + tx('registrations', 'تسجيل') + ' · ' + over.length + ' ' + tx('over the cap', 'فوق الحد');
    },
    results: function () {
      var g = recs('education', 'grades');
      var students = {};
      g.forEach(function (x) { students[x.studentId] = 1; });
      return Object.keys(students).length + ' ' + tx('students with grades', 'طالب عنده درجات');
    },
    cohorts: function () {
      var c = recs('education', 'cohorts');
      var e = recs('education', 'enrolments');
      return c.length + ' ' + tx('runs', 'دفعة') + ' · ' + e.length + ' ' + tx('enrolled', 'مسجل');
    },
    completion: function () {
      var e = recs('education', 'enrolments');
      var met = e.filter(function (x) { return num(x.sessions) && num(x.attended) / num(x.sessions) >= 0.8; });
      return met.length + ' / ' + e.length + ' ' + tx('met the 80% line', 'عدّوا حد 80%');
    },

    /* health */
    patientfile: function () {
      return recs('health', 'patients').length + ' ' + tx('patients', 'مريض');
    },
    clinicstock: function () {
      var l = recs('health', 'clinicstock');
      var low = l.filter(function (i) { return num(i.qty) <= num(i.min); });
      return l.length + ' ' + tx('items', 'صنف') + ' · ' + low.length + ' ' + tx('to order', 'محتاج طلب');
    },
    clinicreports: function () {
      return tx('visits, revenue and no-shows', 'زيارات وإيراد ومواعيد فائتة');
    },
    doctorshare: function () {
      return recs('health', 'doctors').length + ' ' + tx('doctors', 'طبيب');
    },
    dentistry: function () {
      var l = recs('health', 'dental');
      var plan = l.reduce(function (a, x) { return a + num(x.cost); }, 0);
      return l.length + ' ' + tx('records', 'سجل') + ' · ' + money(plan);
    },
    dermlog: function () {
      var t = today();
      var l = recs('health', 'derm');
      var due = l.filter(function (x) { return x.followUp && x.followUp <= t; });
      return l.length + ' ' + tx('entries', 'سجل') + ' · ' + due.length + ' ' + tx('follow-ups due', 'متابعة مستحقة');
    },
    growth: function () {
      var l = recs('health', 'growth');
      var kids = {};
      l.forEach(function (x) { kids[x.patientId] = 1; });
      return l.length + ' ' + tx('measurements', 'قياس') + ' · ' + Object.keys(kids).length + ' ' + tx('children', 'طفل');
    },
    chronic: function () {
      var s = store.get('settings', {}) || {};
      var limit = num(s.reviewDays) || 90;
      var t = today();
      var l = recs('health', 'chronic');
      var due = l.filter(function (c) {
        if (!c.reviewedOn) return true;
        var d = Math.round((new Date(t + 'T00:00:00') - new Date(c.reviewedOn + 'T00:00:00')) / 86400000);
        return d >= limit;
      });
      return l.length + ' ' + tx('conditions', 'حالة') + ' · ' + due.length + ' ' + tx('review due', 'مراجعة مستحقة');
    }
  };

  function fixTiles() {
    var v = document.getElementById('view');
    if (!v) return;
    var cards = v.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var a = card.querySelector('h3 a');
      if (!a) continue;
      var m = /#\/[a-z]+\/([a-z]+)$/.exec(a.getAttribute('href') || '');
      if (!m) continue;
      var id = m[1];
      if (id === 'why') { card.parentNode.removeChild(card); i--; continue; }
      var note = NOTES[id];
      if (!note) continue;
      var p = card.querySelector('p.small.muted');
      if (!p) continue;
      var text;
      try { text = note(); } catch (e) { continue; }
      if (text && p.textContent !== text) p.textContent = text;
    }
  }

  function tidyNav() {
    var nav = document.getElementById('side-nav');
    if (!nav) return;
    var links = [].slice.call(nav.querySelectorAll('a')).filter(function (a) {
      return /\/why$/.test(a.getAttribute('href') || '');
    });
    if (!links.length) return;
    links.slice(1).forEach(function (a) { a.parentNode.removeChild(a); });
    var keep = links[0];
    if (nav.lastElementChild !== keep) nav.appendChild(keep);
  }

  var busy = false;
  function pass() {
    if (busy) return;
    busy = true;
    try { fixTiles(); tidyNav(); } catch (e) { /* keep the page alive */ }
    busy = false;
  }
  new MutationObserver(pass).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () { setTimeout(pass, 0); });
  document.addEventListener('masar:lang', function () { setTimeout(pass, 0); });
  setTimeout(pass, 200);
  setTimeout(pass, 900);
  setTimeout(pass, 1800);
})();
