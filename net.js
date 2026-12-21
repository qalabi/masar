/* مدار — شريط حالة الاتصال.
   التطبيق بيقرا البيانات من الشبكة الأول، فلو النت قطع الشغل مش بيتحفظ.
   الشريط بيقول ده صريح بدل ما المستخدم يفتكر إن الحفظ تم. */
(function () {
  'use strict';
  var T = {
    ar: {
      off: 'مفيش اتصال بالنت — اللي بتكتبه مش هيتحفظ لحد ما الاتصال يرجع.',
      on: 'رجع الاتصال.'
    },
    en: {
      off: 'You are offline — what you type will not be saved until the connection is back.',
      on: 'Back online.'
    }
  };
  function lang() {
    var l = (document.documentElement.getAttribute('data-lang') || document.documentElement.lang || 'ar').slice(0, 2).toLowerCase();
    return l === 'en' ? 'en' : 'ar';
  }
  var bar = null, hideTimer = null;
  function paint(kind) {
    var t = T[lang()][kind];
    if (!bar) {
      bar = document.createElement('div');
      bar.setAttribute('role', 'status');
      bar.setAttribute('aria-live', 'polite');
      bar.style.cssText = 'position:fixed;inset-block-start:12px;inset-inline-start:50%;transform:translateX(-50%);z-index:90;' +
        'max-width:min(92vw,640px);padding:10px 16px;border-radius:12px;font:inherit;font-size:.88rem;line-height:1.5;' +
        'box-shadow:0 10px 30px rgba(10,20,40,.28);text-align:center;transition:opacity .2s ease';
      document.body.appendChild(bar);
    }
    bar.textContent = t;
    bar.style.background = kind === 'off' ? '#8a4b00' : '#256a45';
    bar.style.color = '#fff';
    bar.style.opacity = '1';
    bar.style.display = 'block';
  }
  function hideLater(ms) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { if (bar) bar.style.display = 'none'; }, ms);
  }
  function offline() { clearTimeout(hideTimer); paint('off'); }
  function online() {
    if (!bar || bar.style.display === 'none') return;
    paint('on');
    hideLater(4000);
  }
  window.addEventListener('offline', offline);
  window.addEventListener('online', online);
  if (navigator.onLine === false) {
    if (document.body) offline();
    else document.addEventListener('DOMContentLoaded', offline);
  }
})();
