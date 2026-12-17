/* مدار — تسمية الحقول اللي من غير label لقارئات الشاشة. بتاخد الاسم من: الـplaceholder، أو عنوان العمود في الجداول، أو النص اللي قبل الحقل مباشرة.
   مبتخمّنش: لو ما لقتش مصدر موثوق للاسم بتسيب الحقل زي ما هو. */
(function () {
  'use strict';
  var SEL = 'input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea';
  function ar() { return (document.documentElement.getAttribute('lang') || '').slice(0, 2) === 'ar'; }
  function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }
  function nameFor(e) {
    if (e.placeholder && e.placeholder.trim()) return e.placeholder.trim();
    var cell = e.closest('td,th');
    if (cell) {
      var tb = cell.closest('table');
      var hr = tb && (tb.tHead ? tb.tHead.rows[0] : tb.rows[0]);
      var h = hr && hr.cells[cell.cellIndex];
      if (h && h !== cell && txt(h) && txt(h).length < 40) return txt(h);
    }
    var p = e.previousElementSibling;
    if (p && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(p.tagName) && txt(p) && txt(p).length < 40) return txt(p);
    if (e.type === 'date') return ar() ? 'التاريخ' : 'Date';
    if (e.type === 'time') return ar() ? 'الوقت' : 'Time';
    return '';
  }
  function fill(root) {
    (root || document).querySelectorAll(SEL).forEach(function (e) {
      if ((e.labels && e.labels.length) || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title) return;
      var n = nameFor(e);
      if (n) e.setAttribute('aria-label', n);
    });
  }
  var t = null;
  function later() { if (t) return; t = setTimeout(function () { t = null; fill(); }, 300); }
  function init() { fill(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
