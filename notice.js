/* Masar — sample-prototype notice.
   Shown on every screen so the prototype is never mistaken for a system that can
   hold real records: the data is fictitious, it lives in this browser only, and
   no real patient, student or citizen data belongs here. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }

  function build() {
    var box = document.createElement('div');
    box.className = 'proto-note';
    box.setAttribute('data-masar-notice', '1');
    box.setAttribute('role', 'note');
    box.style.cssText = 'margin:0 0 14px;padding:10px 14px;border:1px solid #e0c48a;' +
      'background:#fdf6e3;border-radius:10px;font-size:13px;line-height:1.55;' +
      'color:#6b4f16;unicode-bidi:plaintext';
    var strong = document.createElement('strong');
    strong.setAttribute('data-notice-lead', '1');
    var span = document.createElement('span');
    span.setAttribute('data-notice-body', '1');
    box.appendChild(strong);
    box.appendChild(span);
    return box;
  }

  function paint(box) {
    var lead = box.querySelector('[data-notice-lead]');
    var body = box.querySelector('[data-notice-body]');
    if (lead) lead.textContent = tx('Two ways in. ', 'طريقتين للدخول. ');
    if (body) body.textContent = tx(
      'Demo sign-in opens sample records that stay in this browser. A real account keeps your institution\u2019s records in your account on the server, one table per section, and opens them on any device. The sample records are still examples, not real patient, student or citizen data.',
      'الدخول التجريبي بيفتح سجلات أمثلة بتفضل على المتصفح ده. الحساب الحقيقي بيحفظ سجلات مؤسستك في حسابك على السيرفر، جدول لكل قسم، وبتفتح على أي جهاز. سجلات الأمثلة تفضل أمثلة، مش بيانات مرضى أو طلاب أو مواطنين حقيقيين.'
    );
  }

  function place() {
    if (document.querySelector('[data-masar-notice]')) return;
    var v = document.getElementById('view');
    if (!v || !v.parentNode) return;
    var box = build();
    paint(box);
    v.parentNode.insertBefore(box, v);
  }

  document.addEventListener('masar:lang', function () {
    var box = document.querySelector('[data-masar-notice]');
    if (box) paint(box); else place();
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', place);
  } else {
    place();
  }
})();
