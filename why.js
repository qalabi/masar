/* Masar — "Why Masar" page.
   A plain comparison against general global systems, with no vendor names, built
   only from what this prototype can already show on screen. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }

  var POINTS = [
    {
      t: { en: 'Arabic first', ar: 'عربي أول' },
      them: { en: 'English-first screens, with Arabic added later as a translation.', ar: 'شاشات إنجليزي أول، والعربي يُضاف لاحقًا كترجمة.' },
      us: { en: 'Every screen is built in Arabic and English from the start, right to left, with numbers and letter grades kept in place.', ar: 'كل شاشة مبنية بالعربي والإنجليزي من الأول، واتجاه من اليمين، والأرقام والدرجات في مكانها الصح.' }
    },
    {
      t: { en: 'Try it without signing up', ar: 'تجرّبه من غير تسجيل' },
      them: { en: 'A demo means booking a call with a sales team first.', ar: 'العرض التجريبي يعني حجز مكالمة مع فريق بيع الأول.' },
      us: { en: 'The workspace opens in the browser and works immediately, with sample records already inside.', ar: 'مساحة العمل تفتح في المتصفح وتشتغل فورًا، وفيها بيانات نموذجية جاهزة.' }
    },
    {
      t: { en: 'A published price', ar: 'سعر مكتوب' },
      them: { en: 'Pricing is not on the site; you have to ask.', ar: 'السعر ليس على الموقع؛ لا بد أن تسأل.' },
      us: { en: 'The price is written on the site, with no call required to see it.', ar: 'السعر مكتوب على الموقع، دون أي مكالمة لتعرفه.' }
    },
    {
      t: { en: 'Export and print everywhere', ar: 'تصدير وطباعة في كل شاشة' },
      them: { en: 'Reports are a separate module that has to be configured.', ar: 'التقارير وحدة منفصلة محتاجة إعداد.' },
      us: { en: 'Excel, CSV and print sit on every list, report and record, in the same place every time.', ar: 'Excel وCSV والطباعة موجودين في كل قائمة وتقرير وسجل، وفي نفس المكان كل مرة.' }
    },
    {
      t: { en: 'A ready sector record', ar: 'سجل قطاع جاهز' },
      them: { en: 'General apps that are shaped to your sector through a long setup.', ar: 'تطبيقات عامة تتظبط على قطاعك بإعداد طويل.' },
      us: { en: 'Student, patient, citizen request and stock item records are already there, with their own fields and reports.', ar: 'سجل الطالب والمريض وطلب المواطن وصنف المخزون موجودين جاهزين، بحقولهم وتقاريرهم.' }
    },
    {
      t: { en: 'One account across the sectors', ar: 'حساب واحد عبر القطاعات' },
      them: { en: 'A separate product, a separate login and a separate user list for each app.', ar: 'منتج ودخول وقائمة مستخدمين منفصلة لكل تطبيق.' },
      us: { en: 'One account and one user list cover the clinic, the school, the government section and the business section, with roles set per sector.', ar: 'حساب واحد وقائمة مستخدمين واحدة بتغطي العيادة والمدرسة وقسم الحكومة وقسم الأعمال، والصلاحيات بتتحدد لكل قطاع.' },
      planned: { en: 'Planned, not built yet: a record in one sector pointing at a record in another, such as a clinic visit attached to a school student.', ar: 'مخطط له ولم يُبنَ بعد: سجل في قطاع يشير لسجل في قطاع تاني، زي زيارة عيادة مربوطة بطالب في المدرسة.' }
    },
    {
      t: { en: 'One system, four sectors', ar: 'نظام واحد، أربعة قطاعات' },
      them: { en: 'Separate systems per sector, each with its own login.', ar: 'أنظمة منفصلة لكل قطاع، ولكل واحد دخول لوحده.' },
      us: { en: 'One switch, one login, one set of users and permissions across education, health, government and business.', ar: 'مفتاح واحد ودخول واحد ونفس المستخدمين والصلاحيات في التعليم والصحة والحكومة والأعمال.' }
    }
  ];

  function paint(root) {
    M.clear(root);
    root.appendChild(h('div', { class: 'page-title', 'data-why-page': '1' },
      h('div', null,
        h('h1', { text: tx('Why Masar', 'لماذا مسار') }),
        h('p', { text: tx('A comparison with general global systems, without names.', 'مقارنة مع أنظمة عالمية عامة، من غير أسماء.') })
      )
    ));
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
        'Each line below is something you can check on the screens of this workspace right now. Nothing here is a claim about a named vendor.',
        'كل سطر أدناه يمكنك أن تراه بنفسك في شاشات مساحة العمل هذه الآن. لا كلام هنا عن شركة بالاسم.') })
    )));

    POINTS.forEach(function (p) {
      var card = h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
        h('h2', { style: 'margin:0 0 10px;font-size:1.05rem;unicode-bidi:plaintext', text: p.t[L()] }),
        h('p', { class: 'small', style: 'margin:0 0 6px;color:#8a5a2b;unicode-bidi:plaintext', text: tx('Global systems: ', 'الأنظمة العالمية: ') + p.them[L()] }),
        h('p', { class: 'small', style: 'margin:0;color:#2f6f5e;unicode-bidi:plaintext', text: tx('Masar: ', 'مسار: ') + p.us[L()] }),
        p.planned ? h('p', { class: 'small', style: 'margin:8px 0 0;padding:7px 10px;border-radius:9px;background:#fdf6e3;color:#8a5a2b;unicode-bidi:plaintext', text: p.planned[L()] }) : null
      ));
      root.appendChild(card);
    });
  }

  /* ---------------- registration ---------------- */
  try {
    var S = window.Schema;
    (S.sectors || []).forEach(function (s) {
      if (s.modules.some(function (m) { return m.id === 'why'; })) return;
      s.modules.push({
        id: 'why',
        name: { en: 'Why Masar', ar: 'لماذا مسار' },
        icon: 'info',
        custom: 'why',
        fields: [{ id: 'title', label: { en: 'Title', ar: 'العنوان' }, type: 'text' }],
        columns: ['title']
      });
    });
  } catch (e) { /* schema not ready */ }

  /* The sidebar is drawn once at startup; if this file registers after that,
     the new entry is missing until something re-renders. Nudge it. */
  function ensureNav() {
    try {
      var nav = document.getElementById('side-nav');
      if (nav && !nav.querySelector('a[href$="/why"]') && M.render) M.render();
    } catch (e) { /* keep going */ }
  }
  setTimeout(ensureNav, 500);
  setTimeout(ensureNav, 1400);

  function onWhyRoute() {
    return /^#\/(education|health|government|business)\/why\/?$/.test(location.hash || '');
  }
  var view = document.getElementById('view');
  if (!view) return;
  var painting = false;

  /* A pasted link to this page is normalized away by the app's router before this
     file loads, so recover the intended route from the navigation entry. */
  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var m = nav && nav.name && nav.name.match(/#\/(education|health|government|business)\/why\/?$/);
    if (m && !onWhyRoute()) { location.hash = '#/' + m[1] + '/why'; }
  } catch (e) { /* no navigation timing */ }
  function swap() {
    if (painting || !onWhyRoute()) return;
    var v = document.getElementById('view');
    if (!v || v.querySelector('[data-why-page]')) return;
    if (!M.currentUser()) return;
    painting = true;
    try { paint(v); } catch (e) { /* keep the page alive */ }
    painting = false;
  }
  /* The app may replace the #view node itself on a full render, which would
     leave an observer on a detached node. Watch the body and re-query #view
     inside swap() instead. */
  new MutationObserver(swap).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () {
    setTimeout(swap, 0);
  });
  document.addEventListener('masar:lang', function () {
    if (!onWhyRoute()) return;
    var v = document.getElementById('view');
    if (v) v.removeAttribute('data-why-page');
    setTimeout(swap, 0);
  });
  /* A visitor can land straight on the page, before the app has rendered the
     route, so kick it a few times as well. */
  setTimeout(swap, 0);
  setTimeout(swap, 400);
  setTimeout(swap, 1200);
})();
