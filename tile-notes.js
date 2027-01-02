/* Masar — tile notes and the general page link.
   Some modules are computed screens: they read the records of other modules
   instead of holding a list of their own, so the app's "N Records" line under
   the tile is wrong for them. This file replaces that line with what the screen
   actually shows, and moves "Why Masar" out of the sector tile grids. */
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
  function money(n) { return (Math.round(num(n) * 100) / 100).toLocaleString(L() === 'ar' ? 'ar-u-nu-latn' : 'en-US'); }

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

  /* ---------- a bookmarked desk opens even when another field is selected ---------- */
  var OWNER = {
    timetable: ['vertical.education', 'schools'],
    admissions: ['vertical.education', 'schools'],
    registration: ['vertical.education', 'universities'],
    results: ['vertical.education', 'universities'],
    cohorts: ['vertical.education', 'training'],
    completion: ['vertical.education', 'training'],
    servicedesk: ['vertical.government', 'municipalities'],
    complaintsdesk: ['vertical.government', 'municipalities'],
    filings: ['vertical.government', 'tax'],
    taxdues: ['vertical.government', 'tax'],
    renewals: ['vertical.government', 'licensing'],
    licenceaudit: ['vertical.government', 'licensing'],
    projects: ['vertical.business', 'contracting'],
    contractdue: ['vertical.business', 'contracting'],
    reorder: ['vertical.business', 'retail'],
    sellthrough: ['vertical.business', 'retail'],
    menucost: ['vertical.business', 'restaurants'],
    daytakings: ['vertical.business', 'restaurants'],
    runs: ['vertical.business', 'factories'],
    materials: ['vertical.business', 'factories'],
    dentistry: ['vertical.health', 'dentistry'],
    dermlog: ['vertical.health', 'dermatology'],
    growth: ['vertical.health', 'pediatrics'],
    chronic: ['vertical.health', 'internal']
  };
  var aligning = false;
  function alignField() {
    if (aligning) return;
    var src = window.__bootHash || location.hash || '';
    var parts = src.replace(/^#/, '').split('/').filter(Boolean);
    if (parts.length !== 2) return;
    var id = parts[1];
    var owner = OWNER[id];
    if (!owner) return;
    var nav = document.getElementById('side-nav');
    if (nav && nav.querySelector('a[href$="/' + id + '"]')) return;
    var cur = null;
    try { cur = store.get(owner[0], null); } catch (e) { cur = null; }
    if (cur === owner[1]) return;
    var key = 'madar-align-' + id;
    var tried = false;
    try { tried = sessionStorage.getItem(key) === '1'; } catch (e) { tried = false; }
    if (!tried) {
      try { sessionStorage.setItem(key, '1'); } catch (e) { /* ignore */ }
      aligning = true;
      try { store.set(owner[0], owner[1]); location.reload(); return; } catch (e) { aligning = false; }
    }
    var v = document.getElementById('view');
    if (v && !v.querySelector('[data-align-note]')) {
      var note = h('p', { 'data-align-note': '1', class: 'muted small', style: 'unicode-bidi:plaintext' });
      note.textContent = tx('This link opens a desk that belongs to the "' + owner[1] + '" field. Choose "' + owner[1] + '" at the top of this sector, then open the link again.',
        'هذا الرابط يفتح مكتبًا تابعًا لمجال "' + owner[1] + '". اختار "' + owner[1] + '"  من فوق في القطاع، ثم افتح الرابط مرة أخرى.');
      v.insertBefore(note, v.firstChild);
    }
  }

  /* ---------- the sector report, including the new desks ---------- */
  function rTitle(main, sub) {
    return h('div', { class: 'page-title' }, h('div', null,
      h('h1', { text: main }), sub ? h('p', { text: sub }) : null));
  }
  function rTable(rows) {
    var t = h('table', { class: 'table' });
    t.appendChild(h('thead', null, h('tr', null,
      h('th', { text: tx('Measure', 'البند') }), h('th', { text: tx('Value', 'القيمة') }))));
    t.appendChild(h('tbody', null, rows.map(function (r) {
      return h('tr', null,
        h('td', { style: 'unicode-bidi:plaintext', text: r[0] }),
        h('td', { style: 'unicode-bidi:plaintext', text: String(r[1]) }));
    })));
    return h('div', { style: 'overflow-x:auto' }, t);
  }
  function pct(a, b) { return b ? Math.round((a / b) * 100) + '%' : '—'; }

  function reportRows(sector) {
    var rows = [];
    var t = today();
    if (sector === 'business') {
      var pr = recs('business', 'projects');
      rows.push([tx('Projects', 'المشاريع'), pr.length]);
      rows.push([tx('Contracted value', 'قيمة التعاقدات'), money(pr.reduce(function (a, p) { return a + num(p.value); }, 0))]);
      rows.push([tx('Billed', 'المفوتر'), money(pr.reduce(function (a, p) { return a + num(p.billed); }, 0))]);
      rows.push([tx('Collected', 'المحصّل'), money(pr.reduce(function (a, p) { return a + num(p.collected); }, 0))]);
      var inv = recs('business', 'invoices').filter(function (v) { return num(v.amount) - num(v.paid) > 0; });
      rows.push([tx('Open invoices', 'فواتير مفتوحة'), inv.length]);
      rows.push([tx('Outstanding', 'المستحق'), money(inv.reduce(function (a, v) { return a + num(v.amount) - num(v.paid); }, 0))]);
      var over60 = inv.filter(function (v) {
        var d = v.dueDate || v.date;
        if (!d) return false;
        return Math.round((new Date(t + 'T00:00:00') - new Date(d + 'T00:00:00')) / 86400000) > 60;
      });
      rows.push([tx('Past 60 days', 'عدّت 60 يوم'), over60.length]);
      var prod = recs('business', 'products');
      rows.push([tx('Products at reorder level', 'أصناف عند حد الطلب'), prod.filter(function (p) { return num(p.stock) <= num(p.reorder); }).length + ' / ' + prod.length]);
      rows.push([tx('Stock at cost', 'المخزون بالتكلفة'), money(prod.reduce(function (a, p) { return a + num(p.stock) * num(p.cost); }, 0))]);
      var st = store.get('settings', {}) || {};
      var target = num(st.menuTargetMargin) || 60;
      var menu = recs('business', 'menu');
      var below = menu.filter(function (m) { return num(m.price) && ((num(m.price) - num(m.cost)) / num(m.price)) * 100 < target; });
      rows.push([tx('Menu items under ' + target + '%', 'أصناف منيو تحت ' + target + '%'), below.length + ' / ' + menu.length]);
      var runs = recs('business', 'runs');
      var planned = runs.reduce(function (a, r) { return a + num(r.planned); }, 0);
      var made = runs.reduce(function (a, r) { return a + num(r.produced); }, 0);
      rows.push([tx('Production yield (all ' + runs.length + ' runs)', 'مردود الإنتاج (كل الدورات: ' + runs.length + ')'),
        pct(made, planned) + ' (' + made + ' / ' + planned + ')']);
      var sales = recs('business', 'sales');
      var days = {};
      sales.forEach(function (s) { days[s.date || '—'] = 1; });
      rows.push([tx('Sales lines', 'سطور البيع'), sales.length]);
      rows.push([tx('Days with sales', 'أيام فيها مبيعات'), Object.keys(days).length]);
    }
    if (sector === 'government') {
      var reqs = recs('government', 'requests');
      var open = reqs.filter(function (r) { var s2 = String(r.status || ''); return s2 !== 'done' && s2 !== 'closed'; });
      var st2 = store.get('settings', {}) || {};
      var sla = num(st2.govSlaDays) || 14;
      var late = open.filter(function (r) {
        if (!r.date) return false;
        return Math.round((new Date(t + 'T00:00:00') - new Date(r.date + 'T00:00:00')) / 86400000) > sla;
      });
      rows.push([tx('Open requests', 'طلبات مفتوحة'), open.length]);
      rows.push([tx('Past the ' + sla + ' day line', 'عدّوا خط ' + sla + ' يوم'), late.length]);
      var comp = recs('government', 'complaints');
      rows.push([tx('Complaints', 'شكاوى'), comp.length]);
      rows.push([tx('Complaints open', 'شكاوى مفتوحة'), comp.filter(function (c) { return String(c.status || 'open') === 'open'; }).length]);
      var fil = recs('government', 'filings');
      var overdue = fil.filter(function (f) { return !f.paidOn && f.dueOn && f.dueOn < t; });
      rows.push([tx('Filings', 'إقرارات'), fil.length]);
      rows.push([tx('Filings overdue', 'إقرارات متأخرة'), overdue.length]);
      rows.push([tx('Filed amount', 'المبالغ المقدّمة'), money(fil.reduce(function (a, f) { return a + num(f.amount); }, 0))]);
      rows.push([tx('Recorded as paid', 'مسجل سدادها'), money(fil.reduce(function (a, f) { return a + (f.paidOn ? num(f.amount) : 0); }, 0))]);
      var lic = recs('government', 'licences');
      var expired = 0, soon = 0, broken = 0;
      lic.forEach(function (x) {
        if (!x.expires) { broken++; return; }
        var d = Math.round((new Date(x.expires + 'T00:00:00') - new Date(t + 'T00:00:00')) / 86400000);
        if (d < 0) { expired++; if (String(x.status || '') === 'active') broken++; }
        else if (d <= 60) soon++;
      });
      rows.push([tx('Licences', 'تراخيص'), lic.length]);
      rows.push([tx('Expired', 'منتهية'), expired]);
      rows.push([tx('Due within 60 days', 'تنتهي خلال 60 يوم'), soon]);
      rows.push([tx('Records to check', 'سجلات محتاجة مراجعة'), broken]);
    }
    if (sector === 'education') {
      var tt = recs('education', 'timetable');
      var seen = {}, clash = 0;
      tt.forEach(function (r) {
        if (!r.teacher) return;
        var k = r.teacher + '|' + r.day + '|' + r.period;
        if (seen[k]) clash++; else seen[k] = 1;
      });
      rows.push([tx('Timetable periods', 'حصص الجدول'), tt.length]);
      rows.push([tx('Teacher clashes', 'تعارضات المعلّمين'), clash]);
      var adm = recs('education', 'admissions');
      rows.push([tx('Applications', 'طلبات القبول'), adm.length]);
      rows.push([tx('Offers to enrol', 'عروض للتسجيل'), adm.filter(function (x) { return x.status === 'offer'; }).length]);
      var regs = recs('education', 'registrations');
      var courses = recs('education', 'courses');
      var per = {};
      regs.forEach(function (r) {
        var c = courses.filter(function (x) { return x.id === r.courseId; })[0];
        per[r.studentId] = (per[r.studentId] || 0) + num(c && c.credits);
      });
      rows.push([tx('Course registrations', 'تسجيلات المقررات'), regs.length]);
      rows.push([tx('Students over the credit cap', 'طلاب فوق حد الساعات'), Object.keys(per).filter(function (k) { return per[k] > 18; }).length]);
      var gr = recs('education', 'grades');
      var avg = gr.map(function (g) { return num(g.outOf) ? (num(g.score) / num(g.outOf)) * 100 : 0; });
      rows.push([tx('Grades recorded', 'درجات مسجلة'), gr.length]);
      rows.push([tx('Average across all grades', 'المتوسط العام للدرجات'), avg.length ? (avg.reduce(function (a, b) { return a + b; }, 0) / avg.length).toFixed(1) + '%' : '—']);
      var coh = recs('education', 'cohorts');
      var enr = recs('education', 'enrolments');
      rows.push([tx('Course runs', 'دفعات تدريب'), coh.length]);
      rows.push([tx('Trainees enrolled', 'متدربين مسجلين'), enr.length]);
      rows.push([tx('Met the 80% attendance line', 'عدّوا حد حضور 80%'),
        enr.filter(function (x) { return num(x.sessions) && num(x.attended) / num(x.sessions) >= 0.8; }).length + ' / ' + enr.length]);
    }
    if (sector === 'health') {
      rows.push([tx('Patients', 'المرضى'), recs('health', 'patients').length]);
      var stock = recs('health', 'clinicstock');
      rows.push([tx('Clinic stock items', 'أصناف مخزون العيادة'), stock.length]);
      rows.push([tx('Items to order', 'أصناف محتاجة طلب'), stock.filter(function (i) { return num(i.qty) <= num(i.min); }).length]);
      var visits = recs('health', 'visits');
      rows.push([tx('Visits recorded', 'زيارات مسجلة'), visits.length]);
      var dent = recs('health', 'dental');
      rows.push([tx('Dental records', 'سجلات الأسنان'), dent.length]);
      rows.push([tx('Dental plans total', 'إجمالي خطط الأسنان'), money(dent.reduce(function (a, x) { return a + num(x.cost); }, 0))]);
      var derm = recs('health', 'derm');
      rows.push([tx('Skin entries', 'سجلات الجلد'), derm.length]);
      rows.push([tx('Follow-ups due', 'متابعات مستحقة'), derm.filter(function (x) { return x.followUp && x.followUp <= t; }).length]);
      var gr2 = recs('health', 'growth');
      rows.push([tx('Growth measurements', 'قياسات النمو'), gr2.length]);
      var st3 = store.get('settings', {}) || {};
      var limit = num(st3.reviewDays) || 90;
      var chr = recs('health', 'chronic');
      rows.push([tx('Chronic conditions', 'أمراض مزمنة'), chr.length]);
      rows.push([tx('Reviews due (' + limit + ' days)', 'مراجعات مستحقة (' + limit + ' يوم)'), chr.filter(function (c) {
        if (!c.reviewedOn) return true;
        return Math.round((new Date(t + 'T00:00:00') - new Date(c.reviewedOn + 'T00:00:00')) / 86400000) >= limit;
      }).length]);
    }
    return rows;
  }

  var NAMES = {
    education: { en: 'Education', ar: 'التعليم' },
    health: { en: 'Health', ar: 'الصحة' },
    government: { en: 'Government', ar: 'الحكومة' },
    business: { en: 'Business', ar: 'الأعمال' }
  };

  function paintReport() {
    var m = /^#\/(education|health|government|business)\/sectorreport$/.exec(location.hash || '');
    var v = document.getElementById('view');
    if (!v) return;
    if (!m) {
      if (v.getAttribute('data-sector-report')) v.removeAttribute('data-sector-report');
      return;
    }
    var sector = m[1];
    var painted = v.querySelector('[data-sector-report]');
    if (painted && painted.getAttribute('data-sector-report') === sector) return;
    if (!M.currentUser()) return;
    M.clear(v);
    var box = h('div', { 'data-sector-report': sector });
    box.appendChild(rTitle(tx(NAMES[sector].en + ' report', 'تقرير ' + NAMES[sector].ar),
      tx('Every number below is computed from the records in this sector, including the desks added for its fields.',
        'كل رقم تحت محسوب من سجلات القطاع، بما فيها مكاتب المجالات التي أُضيفت.')));
    box.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: tx('Numbers in this sector', 'أرقام القطاع') }),
      rTable(reportRows(sector)))));
    box.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'Sample data only. Every record here is an example for the prototype.',
      'بيانات نموذجية فقط. كل سجل هنا مثال للعرض التجريبي.') }));
    v.appendChild(box);
  }

  function interceptReports() {
    var m = /^#\/(education|health|government|business)$/.exec(location.hash || '');
    if (!m) return;
    var v = document.getElementById('view');
    if (!v) return;
    var btn = v.querySelector('.title-actions button');
    if (!btn || btn.getAttribute('data-report-hook') === m[1]) return;
    var sector = m[1];
    btn.setAttribute('data-report-hook', sector);
    btn.onclick = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      location.hash = '#/' + sector + '/sectorreport';
    };
  }

  var busy = false;
  /* The router only keeps routes that belong to a registered module, so the
     sector report is registered as one. */
  function registerReports() {
    var S = window.Schema;
    if (!S || !S.sectors) return;
    S.sectors.forEach(function (sec) {
      if (!sec.modules) return;
      var has = sec.modules.some(function (m) { return m.id === 'sectorreport'; });
      if (has) return;
      sec.modules.push({
        id: 'sectorreport',
        name: { en: 'Sector report', ar: 'تقرير القطاع' },
        icon: 'chart',
        custom: 'sectorreport',
        fields: [{ id: 'title', label: { en: 'Title', ar: 'العنوان' }, type: 'text' }],
        columns: ['title']
      });
    });
  }
  try { registerReports(); } catch (e) { /* keep the page alive */ }

  /* If the bookmarked desk's route was dropped before its field module
     registered, put the person back on the desk once the module exists. */
  function restoreDesk() {
    var b = window.__bootHash;
    if (!b) return;
    var p = b.replace(/^#/, '').split('/').filter(Boolean);
    if (p.length !== 2) { window.__bootHash = null; return; }
    var nav = document.getElementById('side-nav');
    if (!nav) return;
    if (!nav.querySelector('a[href$="/' + p[1] + '"]')) return;
    if (location.hash !== '#/' && location.hash !== '') return;
    window.__bootHash = null;
    location.hash = b;
  }

  function pass() {
    if (busy) return;
    busy = true;
    try { restoreDesk(); alignField(); fixTiles(); tidyNav(); interceptReports(); paintReport(); } catch (e) { /* keep the page alive */ }
    busy = false;
  }
  new MutationObserver(pass).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () { setTimeout(pass, 40); setTimeout(pass, 260); });
  document.addEventListener('masar:lang', function () { setTimeout(pass, 0); });
  setTimeout(pass, 200);
  setTimeout(pass, 900);
  setTimeout(pass, 1800);
})();
