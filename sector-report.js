/* Masar — the whole-sector report.
   The Reports button in a sector opens the first module's report. This file puts the sector's
   own numbers above it: one panel of figures read from every module in that sector, so the
   button answers "how is this section doing" before it answers "what is in this list".
   It reads records only; it writes nothing and changes no engine behaviour. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h;

  function ar() { return M.lang === 'ar'; }
  function tx(en, a) { return ar() ? a : en; }
  function recs(sec, mod) { return M.engine.recs(sec, mod); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function money(v) { return M.money(num(v)); }
  function today() { return M.todayISO(); }
  function has(list, v) { return list.indexOf(v) >= 0; }
  function sum(list, fn) { return list.reduce(function (s, r) { return s + num(fn(r)); }, 0); }
  function count(list, fn) { return list.filter(fn).length; }
  function daysFromNow(iso) {
    if (!iso) return null;
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    var t = new Date(today() + 'T00:00:00');
    return Math.round((d - t) / 86400000);
  }
  function pct(part, whole) { return whole ? Math.round((part / whole) * 100) + '%' : '—'; }
  /* "14 of 20" reads right in both directions; "14 / 20" flips in Arabic. */
  function frac(a, b) { return a + (ar() ? ' من ' : ' of ') + b; }

  function card(en, a, value, detail) {
    return { label: { en: en, ar: a }, value: String(value), detail: detail || '' };
  }

  /* ---------------- the four sectors ---------------- */

  var BUILD = {
    education: function () {
      var students = recs('education', 'students');
      var classes = recs('education', 'classes');
      var att = recs('education', 'attendance');
      var todayAtt = att.filter(function (r) { return r.date === today(); });
      var presentToday = count(todayAtt, function (r) { return r.status === 'present' || r.status === 'late'; });
      var presentAll = count(att, function (r) { return r.status === 'present' || r.status === 'late'; });
      var fees = recs('education', 'fees');
      var billed = sum(fees, function (r) { return r.amount; });
      var collected = sum(fees, function (r) { return r.paid; });
      var exams = recs('education', 'exams');
      var upcoming = count(exams, function (r) { var d = daysFromNow(r.date); return d !== null && d >= 0; });
      var adm = recs('education', 'admissions');
      var transport = recs('education', 'transport');
      var seats = sum(transport, function (r) { return r.capacity; });
      var riders = sum(transport, function (r) { return r.riders; });
      return [
        card('Students', 'الطلاب', students.length),
        card('Classes', 'الصفوف', classes.length),
        card('Attendance today', 'حضور اليوم', pct(presentToday, todayAtt.length), frac(presentToday, todayAtt.length)),
        card('Attendance overall', 'الحضور الكلي', pct(presentAll, att.length), frac(presentAll, att.length)),
        card('Fees billed', 'الرسوم المستحقة', money(billed)),
        card('Fees collected', 'المحصّل', money(collected)),
        card('Outstanding', 'المتأخر', money(billed - collected)),
        card('Admissions waiting', 'قبول بانتظار قرار', count(adm, function (r) { return has(['received', 'review'], r.status); })),
        card('Offers made', 'ترشيحات', count(adm, function (r) { return r.status === 'offered'; })),
        card('Exams upcoming', 'اختبارات قادمة', upcoming),
        card('Discipline open', 'سلوك مفتوح', count(recs('education', 'discipline'), function (r) { return r.status === 'open'; })),
        card('Transport seats', 'مقاعد النقل', frac(riders, seats), pct(riders, seats) + ' ' + tx('used', 'مستخدم'))
      ];
    },

    health: function () {
      var appts = recs('health', 'appointments');
      var todayAppts = appts.filter(function (r) { return r.date === today(); });
      var beds = recs('health', 'wards');
      var occupied = count(beds, function (r) { return r.status === 'occupied'; });
      var claims = recs('health', 'claims');
      var invoices = recs('health', 'invoices');
      var due = sum(invoices, function (r) { return num(r.amount) - num(r.paid); });
      var creds = recs('health', 'credentials');
      return [
        card('Patients', 'المرضى', recs('health', 'patients').length),
        card('Appointments today', 'مواعيد اليوم', todayAppts.length),
        card('Completed today', 'منتهية اليوم', count(todayAppts, function (r) { return r.status === 'done'; })),
        card('Bed occupancy', 'إشغال الأسرّة', pct(occupied, beds.length), frac(occupied, beds.length)),
        card('Theatre today', 'عمليات اليوم', count(recs('health', 'theatre'), function (r) { return r.date === today() && r.status !== 'cancelled'; })),
        card('Radiology pending', 'أشعة معلّقة', count(recs('health', 'radiology'), function (r) { return has(['ordered', 'scheduled'], r.status); })),
        card('Lab results pending', 'تحاليل معلّقة', count(recs('health', 'labs'), function (r) { return has(['requested', 'sample'], r.status); })),
        card('Claims waiting', 'مطالبات بانتظار قرار', count(claims, function (r) { return has(['submitted', 'review'], r.status); })),
        card('Claims approved', 'مطالبات معتمدة', money(sum(claims, function (r) { return r.approved; }))),
        card('Unpaid invoices', 'فواتير غير مسددة', money(due)),
        card('Open incidents', 'حوادث مفتوحة', count(recs('health', 'incidents'), function (r) { return r.status !== 'closed'; })),
        card('Credentials to renew', 'تراخيص تحتاج تجديد', count(creds, function (r) { return has(['expiring', 'expired'], r.status); })),
        card('Immunisations', 'تطعيمات', recs('health', 'immunizations').length)
      ];
    },

    government: function () {
      var reqs = recs('government', 'requests');
      var lic = recs('government', 'licences');
      var expiring = count(lic, function (r) { var d = daysFromNow(r.expires); return d !== null && d >= 0 && d <= 60; });
      var comp = recs('government', 'complaints');
      var fees = recs('government', 'revenue');
      var appeals = recs('government', 'appeals');
      return [
        card('Open requests', 'طلبات مفتوحة', count(reqs, function (r) { return !has(['done', 'rejected'], r.status); })),
        card('Requests closed', 'طلبات مغلقة', count(reqs, function (r) { return r.status === 'done'; })),
        card('Licences active', 'تراخيص سارية', count(lic, function (r) { return r.status === 'active'; })),
        card('Licences expiring 60d', 'تراخيص تنتهي خلال ٦٠ يوم', expiring),
        card('Open complaints', 'شكاوى مفتوحة', count(comp, function (r) { return r.status === 'open'; })),
        card('Answered complaints', 'شكاوى تم الرد عليها', count(comp, function (r) { return has(['answered', 'closed'], r.status); })),
        card('Inspections open', 'تفتيشات مفتوحة', count(recs('government', 'inspections'), function (r) { return r.status !== 'closed'; })),
        card('Fees collected', 'رسوم محصّلة', money(sum(fees, function (r) { return r.status === 'paid' ? r.amount : 0; }))),
        card('Fees due', 'رسوم مستحقة', money(sum(fees, function (r) { return r.status === 'due' ? r.amount : 0; }))),
        card('Appeals open', 'تظلمات مفتوحة', count(appeals, function (r) { return has(['filed', 'review'], r.status); })),
        card('Info requests open', 'طلبات معلومات مفتوحة', count(recs('government', 'infoRequests'), function (r) { return has(['received', 'processing'], r.status); })),
        card('Notices published', 'إعلانات منشورة', count(recs('government', 'notices'), function (r) { return r.status === 'published'; })),
        card('Correspondence', 'مراسلات', recs('government', 'correspondence').length)
      ];
    },

    business: function () {
      var products = recs('business', 'products');
      var low = count(products, function (r) { return num(r.stock) <= num(r.reorder); });
      var stockValue = sum(products, function (r) { return num(r.stock) * num(r.cost); });
      var orders = recs('business', 'salesOrders');
      var openOrders = sum(orders, function (r) { return has(['new', 'confirmed', 'shipped'], r.status) ? r.total : 0; });
      var invoices = recs('business', 'invoices');
      var unpaid = sum(invoices, function (r) { return r.status === 'paid' ? 0 : num(r.amount) - num(r.paid); });
      var expenses = recs('business', 'expenses');
      var waiting = sum(expenses, function (r) { return r.status === 'submitted' ? r.amount : 0; });
      var pos = recs('business', 'purchaseOrders');
      var poOpen = sum(pos, function (r) { return has(['draft', 'sent'], r.status) ? num(r.qty) * num(r.unitPrice) : 0; });
      var quotes = recs('business', 'quotations');
      var quoteOpen = sum(quotes, function (r) { return has(['draft', 'sent'], r.status) ? r.amount : 0; });
      var camps = recs('business', 'campaigns');
      var spend = sum(camps, function (r) { return r.spend; });
      var budget = sum(camps, function (r) { return r.budget; });
      var leads = sum(camps, function (r) { return r.leads; });
      var payroll = recs('business', 'payroll');
      var duePay = sum(payroll, function (r) { return r.status === 'pending' ? num(r.basic) + num(r.allowances) - num(r.deductions) : 0; });
      var jr = recs('business', 'journals');
      var debit = sum(jr, function (r) { return r.debit; });
      var credit = sum(jr, function (r) { return r.credit; });
      return [
        card('Products', 'الأصناف', products.length),
        card('At reorder level', 'عند حد الطلب', low),
        card('Stock value at cost', 'قيمة المخزون بالتكلفة', money(stockValue)),
        card('Open sales orders', 'أوامر بيع مفتوحة', money(openOrders)),
        card('Unpaid invoices', 'فواتير غير مسددة', money(unpaid)),
        card('Expense claims waiting', 'مطالبات مصروفات معلّقة', money(waiting)),
        card('Purchase orders open', 'أوامر شراء مفتوحة', money(poOpen)),
        card('Quotations pending', 'عروض أسعار معلّقة', money(quoteOpen)),
        card('Campaign spend', 'مصروف الحملات', money(spend), tx('of ', 'من ') + money(budget)),
        card('Cost per lead', 'تكلفة العميل المحتمل', leads ? money(spend / leads) : '—', leads + ' ' + tx('leads', 'عميل محتمل')),
        card('Payroll pending', 'رواتب مستحقة', money(duePay)),
        card('Projects running', 'مشاريع قائمة', count(recs('business', 'projects'), function (r) { return r.status === 'active'; })),
        card('Ledger check', 'مطابقة القيود', money(debit - credit), tx('debit − credit', 'مدين − دائن'))
      ];
    }
  };

  var TITLE = {
    education: { en: 'Education at a glance', ar: 'التعليم في لمحة' },
    health: { en: 'Health at a glance', ar: 'الصحة في لمحة' },
    government: { en: 'Government at a glance', ar: 'الحكومة في لمحة' },
    business: { en: 'Business at a glance', ar: 'الأعمال في لمحة' }
  };

  function build(sectorId) {
    var fn = BUILD[sectorId];
    if (!fn) return null;
    var cards;
    try { cards = fn(); } catch (e) { return null; }
    if (!cards || !cards.length) return null;
    var row = h('div', { class: 'stat-row' });
    cards.forEach(function (c) {
      row.appendChild(h('div', { class: 'stat-card' },
        h('div', { class: 'k', text: c.label[ar() ? 'ar' : 'en'] }),
        h('div', { class: 'v', text: c.value }),
        c.detail ? h('div', { class: 'd', text: c.detail }) : null
      ));
    });
    var t = TITLE[sectorId] || { en: 'Sector', ar: 'القطاع' };
    return h('div', { class: 'panel', 'data-sector-summary': '1' },
      h('div', { class: 'panel-head' },
        h('h2', { text: t[ar() ? 'ar' : 'en'] }),
        h('span', { class: 'muted small', text: tx('Every module in this section, counted once', 'كل وحدات القسم في أرقام') })
      ),
      h('div', { class: 'panel-body' }, row)
    );
  }

  function inject() {
    var parts = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts.length !== 3 || parts[2] !== 'report') return;
    var view = document.getElementById('view');
    if (!view || view.querySelector('[data-sector-summary]')) return;
    if (!window.Schema || !window.Schema.findSector(parts[0])) return;
    if (!M.currentUser()) return;
    var panel = build(parts[0]);
    if (!panel) return;
    /* Keep the page title on top: sit right under it when there is one. */
    var title = view.querySelector('.page-title');
    if (title && title.nextSibling) view.insertBefore(panel, title.nextSibling);
    else if (title) view.appendChild(panel);
    else view.insertBefore(panel, view.firstChild);
  }

  document.addEventListener('masar:route', function () { setTimeout(inject, 0); });
  window.addEventListener('hashchange', function () { setTimeout(inject, 0); });
  setTimeout(inject, 0);
})();
