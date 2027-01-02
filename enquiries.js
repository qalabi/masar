/* Masar — enquiries: a public form that writes a row into the database, and the owner's
   inbox for it. No email is sent anywhere, so the row is the message.
   The form is a public write path, so it cleans and caps everything before it leaves. */
(function () {
  'use strict';
  var SB = 'https://looepytttvyowhtenmnp.supabase.co';
  var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';
  var TABLE = 'madar_enquiries';
  var LAST = 'madar.enq.last';
  var WAIT = 45000;
  var LIMITS = { name: 80, contact: 120, message: 1200 };

  function ar() {
    var el = document.documentElement;
    return el.getAttribute('data-lang') === 'ar' || el.getAttribute('lang') === 'ar';
  }
  function tx(en, arText) { return ar() ? arText : en; }
  function M() { return window.Masar; }

  /* Strip anything that looks like markup, drop control characters, collapse runs of
     space and cap the length. Applied to every field before it is sent. */
  function clean(value, max) {
    var s = value == null ? '' : String(value);
    s = s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029]/g, ' ');
    s = s.replace(/[<>]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    if (s.length > max) s = s.slice(0, max).trim();
    return s;
  }

  function headers(extra) {
    var out = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
    if (extra) for (var k in extra) out[k] = extra[k];
    return out;
  }

  function send(payload) {
    return fetch(SB + '/rest/v1/' + TABLE, {
      method: 'POST',
      headers: headers({ Prefer: 'return=minimal' }),
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (r.ok) return true;
      return r.text().then(function (text) {
        var err = new Error('HTTP ' + r.status);
        err.status = r.status;
        err.body = text || '';
        throw err;
      });
    });
  }

  function tooSoon() {
    try {
      var last = Number(localStorage.getItem(LAST) || 0);
      return Date.now() - last < WAIT;
    } catch (e) { return false; }
  }
  function stamp() {
    try { localStorage.setItem(LAST, String(Date.now())); } catch (e) {}
  }

  /* ---------- the public form ---------- */

  function openForm() {
    var m = M();
    if (!m || !m.modal) return;
    var body = document.createElement('div');
    body.className = 'enq-form';

    function field(id, label, placeholder, textarea) {
      var wrap = document.createElement('div');
      wrap.className = 'field';
      var lab = document.createElement('label');
      lab.setAttribute('for', id);
      lab.textContent = label;
      var input = document.createElement(textarea ? 'textarea' : 'input');
      input.id = id;
      if (textarea) { input.rows = 4; } else { input.type = 'text'; }
      input.placeholder = placeholder;
      input.setAttribute('maxlength', textarea ? String(LIMITS.message) : (id === 'enq-contact' ? String(LIMITS.contact) : String(LIMITS.name)));
      wrap.appendChild(lab);
      wrap.appendChild(input);
      body.appendChild(wrap);
      return input;
    }

    var intro = document.createElement('p');
    intro.className = 'small muted';
    intro.textContent = tx(
      'Tell us who you are, how to reach you and what you need. We answer in the order they come in.',
      'قل لنا من أنت، وكيف نصل إليك، وما الذي تحتاجه. ونرد بالترتيب.'
    );
    body.appendChild(intro);

    var name = field('enq-name', tx('Your name', 'اسمك'), tx('Name', 'الاسم'));
    var contact = field('enq-contact', tx('How to reach you', 'كيف نصل إليك'), tx('Phone, email or WhatsApp', 'تليفون أو بريد أو واتساب'));
    var message = field('enq-msg', tx('What do you need', 'ما تحتاج'), tx('A sentence or two is enough', 'سطر أو سطران يكفيانوا'), true);

    /* honeypot: a real person never fills this, a script often does */
    var trap = document.createElement('input');
    trap.type = 'text';
    trap.id = 'enq-site';
    trap.className = 'enq-trap';
    trap.tabIndex = -1;
    trap.setAttribute('autocomplete', 'off');
    trap.setAttribute('aria-hidden', 'true');
    body.appendChild(trap);

    var status = document.createElement('div');
    status.className = 'enq-status';
    status.setAttribute('role', 'status');
    body.appendChild(status);

    function say(text, kind) {
      status.textContent = text;
      status.className = 'enq-status ' + (kind || '');
    }

    var box = m.modal({
      title: tx('Send an enquiry', 'أرسل استفسار'),
      body: body,
      buttons: [
        { label: tx('Cancel', 'إلغاء') },
        {
          label: tx('Send', 'إرسال'),
          kind: 'primary',
          onClick: function () {
            var payload = {
              name: clean(name.value, LIMITS.name),
              contact: clean(contact.value, LIMITS.contact),
              message: clean(message.value, LIMITS.message),
              handled: false,
              created_at: new Date().toISOString()
            };
            if (trap.value) { say(tx('Thanks, that is in.', 'شكرًا، وصلنا.'), 'ok'); return true; }
            if (!payload.name) { say(tx('Please add your name.', 'اكتب اسمك لو سمحت.'), 'err'); name.focus(); return false; }
            if (!payload.contact) { say(tx('Please leave a phone, email or WhatsApp number.', 'سيب تليفون أو بريد أو رقم واتساب.'), 'err'); contact.focus(); return false; }
            if (!payload.message) { say(tx('Please write what you need.', 'اكتب ما تحتاج.'), 'err'); message.focus(); return false; }
            if (tooSoon()) { say(tx('Just a moment before sending another one.', 'انتظر قليلًا قبل أن ترسل مرة أخرى.'), 'err'); return false; }
            say(tx('Sending…', 'يُرسل…'), '');
            send(payload).then(function () {
              stamp();
              say(tx('Thanks, that is in. We will get back to you.', 'شكرًا، وصلنا. وهنرجعلك.'), 'ok');
              setTimeout(function () { box.close(); }, 1400);
            }).catch(function (err) {
              if (err && err.status === 404) say(tx('Enquiries are not open yet.', 'الاستفسارات غير مفعّلة بعد.'), 'err');
              else say(tx('Could not send that. Try again in a moment.', 'لا يمكن الإرسال. جرّب مرة أخرى بعد قليل.'), 'err');
            });
            return false;
          }
        }
      ]
    });
    setTimeout(function () { name.focus(); }, 60);
  }

  /* ---------- the owner's inbox ---------- */

  /* Reading and updating enquiries needs the signed-in user's token, not the publishable
     key: the table lets anonymous visitors insert and nothing else. */
  function api(path, opt) {
    opt = opt || {};
    var at = token();
    if (!at) {
      var noSession = new Error('no session');
      noSession.status = 401;
      return Promise.reject(noSession);
    }
    var h = { apikey: KEY, Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' };
    if (opt.prefer) h.Prefer = opt.prefer;
    return fetch(SB + '/rest/v1/' + path, {
      method: opt.method || 'GET',
      headers: h,
      body: opt.body
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          var e = new Error('HTTP ' + r.status); e.status = r.status; e.body = t || ''; throw e;
        });
      }
      return r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }

  function token() {
    try {
      var s = JSON.parse(localStorage.getItem('madar.cloud.session') || 'null');
      return s && s.at ? s.at : '';
    } catch (e) { return ''; }
  }

  function inbox(container) {
    var m = M();
    var user = m && m.currentUser ? m.currentUser() : null;
    var title = document.createElement('div');
    title.className = 'page-title';
    var head = document.createElement('div');
    var h1 = document.createElement('h1');
    h1.textContent = tx('Enquiries', 'الاستفسارات');
    var sub = document.createElement('p');
    sub.textContent = tx('What people sent from the enquiry form.', 'ما أرسله الناس من نموذج الاستفسارات.');
    head.appendChild(h1);
    head.appendChild(sub);
    title.appendChild(head);
    container.appendChild(title);

    if (!user || user.role !== 'owner') {
      var denied = document.createElement('div');
      denied.className = 'panel';
      var deniedBody = document.createElement('div');
      deniedBody.className = 'panel-body';
      var p0 = document.createElement('p');
      p0.className = 'muted';
      p0.textContent = tx('Only the workspace owner can read enquiries.', 'صاحب مساحة العمل وحده هو من يقرأ الاستفسارات.');
      deniedBody.appendChild(p0);
      denied.appendChild(deniedBody);
      container.appendChild(denied);
      return;
    }

    var at = token();
    if (!at) {
      var need = document.createElement('div');
      need.className = 'panel';
      var needBody = document.createElement('div');
      needBody.className = 'panel-body';
      var p1 = document.createElement('p');
      p1.className = 'muted';
      p1.textContent = tx('Sign in to cloud sync to read enquiries: they live in the database, not in this browser.', 'سجّل الدخول للمزامنة السحابية لتقرأ الاستفسارات: فهي في قاعدة البيانات لا في المتصفح.');
      needBody.appendChild(p1);
      need.appendChild(needBody);
      container.appendChild(need);
      return;
    }

    var bar = document.createElement('div');
    bar.className = 'row-actions enq-bar';
    var count = document.createElement('span');
    count.className = 'small muted';
    var refresh = document.createElement('button');
    refresh.type = 'button';
    refresh.className = 'btn btn-ghost btn-sm';
    refresh.textContent = tx('Refresh', 'تحديث');
    bar.appendChild(count);
    bar.appendChild(refresh);
    container.appendChild(bar);

    var list = document.createElement('div');
    list.className = 'enq-list';
    container.appendChild(list);

    function row(item) {
      var card = document.createElement('div');
      card.className = 'panel enq-item' + (item.handled ? ' is-handled' : '');

      var head2 = document.createElement('div');
      head2.className = 'panel-head';
      var who = document.createElement('h2');
      who.textContent = item.name || tx('No name', 'من غير اسم');
      head2.appendChild(who);
      var when = document.createElement('span');
      when.className = 'small muted';
      var stamp2 = String(item.created_at || '');
      when.textContent = (m && m.fmtDate && stamp2) ? m.fmtDate(stamp2.slice(0, 10)) : stamp2;
      head2.appendChild(when);
      card.appendChild(head2);

      var bodyEl = document.createElement('div');
      bodyEl.className = 'panel-body';
      var reach = document.createElement('p');
      reach.className = 'small enq-reach';
      reach.textContent = item.contact || '';
      bodyEl.appendChild(reach);
      var text = document.createElement('p');
      text.className = 'enq-text';
      text.textContent = item.message || '';
      bodyEl.appendChild(text);

      var actions = document.createElement('div');
      actions.className = 'row-actions';
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'btn ' + (item.handled ? 'btn-ghost' : 'btn-primary') + ' btn-sm';
      toggle.textContent = item.handled ? tx('Reopen', 'إرجاع') : tx('Mark handled', 'تم التعامل');
      toggle.addEventListener('click', function () {
        toggle.disabled = true;
        api(TABLE + '?id=eq.' + encodeURIComponent(item.id), {
          method: 'PATCH',
          prefer: 'return=minimal',
          body: JSON.stringify({ handled: !item.handled })
        }).then(function () {
          item.handled = !item.handled;
          card.className = 'panel enq-item' + (item.handled ? ' is-handled' : '');
          toggle.textContent = item.handled ? tx('Reopen', 'إرجاع') : tx('Mark handled', 'تم التعامل');
          toggle.className = 'btn ' + (item.handled ? 'btn-ghost' : 'btn-primary') + ' btn-sm';
          toggle.disabled = false;
          paintCount();
        }).catch(function () {
          toggle.disabled = false;
          if (m && m.toast) m.toast(tx('Could not save that. Try again.', 'لا يمكن الحفظ. جرّب مرة أخرى.'), 'err');
        });
      });
      actions.appendChild(toggle);
      bodyEl.appendChild(actions);
      card.appendChild(bodyEl);
      return card;
    }

    var rows = [];
    function paintCount() {
      var open = rows.filter(function (r) { return !r.handled; }).length;
      count.textContent = open === 1
        ? tx('1 waiting', 'واحد بانتظار')
        : tx(open + ' waiting', open + ' بانتظار');
    }

    function load() {
      m.clear(list);
      count.textContent = tx('Loading…', 'بيحمّل…');
      api(TABLE + '?select=id,name,contact,message,handled,created_at&order=created_at.desc&limit=200')
        .then(function (data) {
          rows = (data || []).slice();
          if (!rows.length) {
            var empty = document.createElement('div');
            empty.className = 'panel';
            var eb = document.createElement('div');
            eb.className = 'panel-body';
            var ep = document.createElement('p');
            ep.className = 'muted';
            ep.textContent = tx('Nothing yet. Enquiries sent from the form show up here.', 'لا شيء بعد. الاستفسارات التي تُرسل من النموذج تظهر هنا.');
            eb.appendChild(ep);
            empty.appendChild(eb);
            list.appendChild(empty);
            count.textContent = tx('0 waiting', '0 بانتظار');
            return;
          }
          rows.forEach(function (item) { list.appendChild(row(item)); });
          paintCount();
        })
        .catch(function (err) {
          var box = document.createElement('div');
          box.className = 'panel';
          var bb = document.createElement('div');
          bb.className = 'panel-body';
          var p = document.createElement('p');
          p.className = 'muted';
          p.textContent = (err && err.status === 404)
            ? tx('The enquiries table is not set up in the database yet.', 'جدول الاستفسارات غير مُنشأ في قاعدة البيانات بعد.')
            : tx('Could not read enquiries just now. Try refresh.', 'لا يمكن قراءة الاستفسارات الآن. جرّب التحديث.');
          bb.appendChild(p);
          box.appendChild(bb);
          list.appendChild(box);
          count.textContent = '';
        });
    }

    refresh.addEventListener('click', load);
    load();
  }

  function wire() {
    var buttons = document.querySelectorAll('[data-enq-open]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (e) {
        e.preventDefault();
        openForm();
      });
    }
  }

  window.Enquiries = { open: openForm, inbox: inbox };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
