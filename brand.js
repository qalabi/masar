/* Madar — product brand.
   The product is Madar (مدار); Masar (مسار) is the company behind it. This file
   applies the name and the chosen mark (four blocks with a teal core) to the
   shell, the sign-in screen, the browser tab and the tab icon, and keeps them
   applied as the app re-renders. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;

  var NAME = { en: 'Madar', ar: 'مدار' };
  var OLD = { en: 'Masar', ar: 'مسار' };
  var TEAL = '#20C6B2';
  var NAVY = '#123358';
  var TITLE = {
    en: 'Madar — one system for every institution',
    ar: 'مدار — نظام واحد لكل مؤسسة'
  };

  /* The header mark, drawn from the same geometry as the logo file. */
  function markSvg(size, blockFill) {
    var f = blockFill || '#ffffff';
    return '<svg viewBox="0 0 40 40" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' +
      '<rect x="5.7" y="5.7" width="13.1" height="13.1" rx="2.6" fill="' + f + '"/>' +
      '<rect x="21.2" y="5.7" width="13.1" height="13.1" rx="2.6" fill="' + f + '"/>' +
      '<rect x="5.7" y="21.2" width="13.1" height="13.1" rx="2.6" fill="' + f + '"/>' +
      '<rect x="21.2" y="21.2" width="13.1" height="13.1" rx="2.6" fill="' + f + '"/>' +
      '<circle cx="20" cy="20" r="6.6" fill="' + TEAL + '"/>' +
      '</svg>';
  }

  /* Every string the app asks for under the "app" key is the product name. */
  try {
    var origT = M.t;
    if (typeof origT === 'function' && !M.__brandPatched) {
      M.t = function (k) {
        if (k === 'app') return M.lang === 'ar' ? NAME.ar : NAME.en;
        return origT.apply(M, arguments);
      };
      M.__brandPatched = true;
    }
  } catch (e) { /* keep going */ }

  function fixTitle() {
    var _pm = /\/([a-z]{2})\//.exec(location.pathname);
    if (_pm && ['fr','es','de','pt','ru','zh','hi','id','tr','ur'].indexOf(_pm[1]) !== -1) return;  /* /xx/: العنوان متثبت في الصفحة */
    var want = TITLE[M.lang === 'ar' ? 'ar' : 'en'];
    if (document.title !== want) document.title = want;
  }

  function fixText() {
    var els = document.querySelectorAll('[data-i18n-lang]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var txt = (el.textContent || '').trim();
      if (txt === OLD.en) el.textContent = NAME.en;
      else if (txt === OLD.ar) el.textContent = NAME.ar;
    }
    var names = document.querySelectorAll('.brand-name');
    for (var j = 0; j < names.length; j++) {
      var lang = names[j].getAttribute('lang') || names[j].getAttribute('data-i18n-lang');
      if (lang === 'ar') names[j].textContent = NAME.ar;
      else if (lang === 'en') names[j].textContent = NAME.en;
    }
  }

  function fixMarks() {
    var marks = document.querySelectorAll('.brand-mark');
    for (var i = 0; i < marks.length; i++) {
      if (marks[i].getAttribute('data-brand-mark') === '1') continue;
      marks[i].innerHTML = markSvg(40, '#ffffff');
      marks[i].setAttribute('data-brand-mark', '1');
      marks[i].style.color = TEAL;
    }
    /* The sign-in screen draws its own mark inside the dark card. */
    var loginSvg = document.querySelector('.login-wrap svg, .auth svg');
    if (loginSvg && loginSvg.getAttribute('data-brand-mark') !== '1') {
      loginSvg.innerHTML = '<rect width="40" height="40" rx="11" fill="#ffffff" opacity=".10"/>' +
        '<rect x="5.7" y="5.7" width="13.1" height="13.1" rx="2.6" fill="#ffffff"/>' +
        '<rect x="21.2" y="5.7" width="13.1" height="13.1" rx="2.6" fill="#ffffff"/>' +
        '<rect x="5.7" y="21.2" width="13.1" height="13.1" rx="2.6" fill="#ffffff"/>' +
        '<rect x="21.2" y="21.2" width="13.1" height="13.1" rx="2.6" fill="#ffffff"/>' +
        '<circle cx="20" cy="20" r="6.6" fill="' + TEAL + '"/>';
      loginSvg.setAttribute('data-brand-mark', '1');
    }
  }

  function fixFavicon() {
    var link = document.querySelector('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (link.getAttribute('href') === 'favicon.svg') return;
    link.setAttribute('type', 'image/svg+xml');
    link.setAttribute('href', 'favicon.svg');
  }

  function apply() {
    try { fixTitle(); } catch (e) {}
    try { fixText(); } catch (e) {}
    try { fixMarks(); } catch (e) {}
    try { fixFavicon(); } catch (e) {}
  }

  var queued = false;
  function kick() {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; apply(); }, 60);
  }

  apply();
  new MutationObserver(kick).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', kick);
  document.addEventListener('masar:lang', function () { setTimeout(apply, 30); });
  setInterval(apply, 2000);
})();
