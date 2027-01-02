/* مسار — مزامنة مساحة العمل على حساب المستخدم.
   البيانات بتتخزن في قاعدة البيانات، والمتصفح بيبقى نسخة شغالة منها.
   من غير تسجيل دخول، مسار بيشتغل زي الأول على الجهاز. */
(function () {
  'use strict';
  var SB = 'https://looepytttvyowhtenmnp.supabase.co';
  var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';
  var SS = 'madar.cloud.session';
  var PREFIX = 'masar.v2.';

  var s = readSession();
  /* حالة المزامنة: pending = بنسحب، ready = نقدر نكتب، failed = السحب ما تمّش فمفيش كتابة.
     قاعدة: مفيش كتابة على السيرفر قبل ما نعرف إن السحب تم. الكتابة على العميان بتمسح نسخة السيرفر. */
  window.__madarSync = s ? 'pending' : 'ready';
  if (s) {
    setTimeout(function () {
      if (window.__madarSync === 'pending') {
        window.__madarSync = 'failed';
        paint('err');
        warnStuck();
      }
    }, 20000);
  }
  var timer = null, busy = false, lastSync = null, lastErr = '', panel = null;
  var dead = false;
  /* هل الجلسة المخزّنة لسه شغالة؟ التوكن بيفضل شكله سليم بعد ما الحساب يتقفل أو يتشال،
     فلازم نسأل السيرفر نفسه قبل ما نكتب «متزامن». */
  function verifySession() {
    if (!s) { dead = false; return Promise.resolve(); }
    if (s.exp && s.exp * 1000 < Date.now() + 60000) { dead = true; return Promise.resolve(); }
    return fetch(SB + '/auth/v1/user', { headers: { apikey: KEY, Authorization: 'Bearer ' + s.at } })
      .then(function (r) { dead = (r.status === 401 || r.status === 403 || r.status === 400); })
      .catch(function () { dead = true; });
  }


  function readSession() {
    try { return JSON.parse(localStorage.getItem(SS) || 'null'); } catch (e) { return null; }
  }
  function writeSession(v) {
    try { if (v) localStorage.setItem(SS, JSON.stringify(v)); else localStorage.removeItem(SS); } catch (e) {}
  }
  function isAr() {
    var el = document.documentElement;
    return el.getAttribute('data-lang') === 'ar' || el.getAttribute('lang') === 'ar';
  }
  function t(ar, en) { return isAr() ? ar : en; }
  function M() { return window.Masar; }

  function authReq(path, body) {
    return fetch(SB + '/auth/v1/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw new Error(j.msg || j.error_description || j.message || ('HTTP ' + r.status));
        return j;
      });
    });
  }

  function adopt(j, email) {
    if (!j || !j.access_token) throw new Error(t('الحساب اتعمل، بس محتاج تأكيد البريد الأول.', 'Account created, but the email needs confirming first.'));
    s = {
      at: j.access_token,
      rt: j.refresh_token,
      exp: Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      uid: (j.user && j.user.id) || '',
      email: (j.user && j.user.email) || email || ''
    };
    writeSession(s);
  }

  function fresh() {
    if (!s) return Promise.reject(new Error(t('غير مسجل الدخول', 'Not signed in')));
    if (s.exp && s.exp - Math.floor(Date.now() / 1000) > 90) return Promise.resolve();
    return authReq('token?grant_type=refresh_token', { refresh_token: s.rt }).then(function (j) {
      adopt(j, s.email);
    }).catch(function (e) {
      s = null; writeSession(null); paint(); throw e;
    });
  }

  function api(path, opt) {
    opt = opt || {};
    return fresh().then(function () {
      return fetch(SB + '/rest/v1/' + path, {
        method: opt.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          apikey: KEY,
          Authorization: 'Bearer ' + s.at,
          Prefer: opt.prefer || ''
        },
        body: opt.body
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (x) { throw new Error('HTTP ' + r.status + ' ' + x.slice(0, 140)); });
        return r.status === 204 ? null : r.json().catch(function () { return null; });
      });
    });
  }

  function snapshot() {
    var out = {}, ks = M().store.keys(), i, k;
    for (i = 0; i < ks.length; i++) { k = ks[i]; out[PREFIX + k] = M().store.get(k, null); }
    return out;
  }

  function push(immediate) {
    if (!s || dead || !M()) return Promise.resolve();
    /* مفيش كتابة قبل ما نعرف إن السحب تم */
    if (window.__madarSync !== 'ready') return Promise.resolve();
    if (!immediate) {
      clearTimeout(timer);
      timer = setTimeout(function () { push(true); }, 1600);
      return Promise.resolve();
    }
    if (busy) return Promise.resolve();
    busy = true;
    paint('sync');
    var data = snapshot();
    return api('madar_workspaces?on_conflict=user_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: JSON.stringify([{ user_id: s.uid, data: data, updated_at: new Date().toISOString() }])
    }).then(function () {
      lastSync = new Date(); lastErr = ''; paint('ok');
    }).catch(function (e) {
      lastErr = e.message || 'error'; paint('err');
    }).then(function () { busy = false; });
  }

  function pull() {
    if (!s || !M()) return Promise.resolve(0);
    if (window.__madarSync !== 'ready') window.__madarSync = 'pending';
    return api('madar_workspaces?select=data&user_id=eq.' + encodeURIComponent(s.uid)).then(function (rows) {
      var remote = (rows && rows[0] && rows[0].data) || {};
      var local = snapshot(), merged = {}, k;
      for (k in local) { if (local[k] !== null && local[k] !== undefined) merged[k] = local[k]; }
      for (k in remote) { if (remote[k] !== null && remote[k] !== undefined) merged[k] = remote[k]; }
      try { localStorage.setItem('madar.cloud.backup.' + Date.now(), JSON.stringify(local)); } catch (e) {}
      var changed = 0;
      for (k in merged) {
        var cur = local[k];
        if (JSON.stringify(cur) !== JSON.stringify(merged[k])) {
          M().store.set(k.slice(PREFIX.length), merged[k]);
          changed++;
        }
      }
      /* كل قسم بيقرا سجلاته من جدول القطاع بتاعه */
      return api('madar_sector_data?select=sector,data&owner_id=eq.' + encodeURIComponent(s.uid)).then(function (rows2) {
        (rows2 || []).forEach(function (r) {
          if (r.sector === '_meta') {
            if (r.data && r.data.settings) { M().store.set('settings', r.data.settings); changed++; }
            return;
          }
          var d = r.data || {};
          Object.keys(d).forEach(function (mod) { M().store.set('data.' + r.sector + '.' + mod, d[mod]); changed++; });
        });
        return changed;
      }).catch(function () { return changed; }).then(function (c) {
        window.__madarSync = 'ready';
        hideStuck();
        return push(true).then(function () { return c; });
      }).catch(function (e) {
        window.__madarSync = 'failed';
        paint('err');
        warnStuck();
        throw e;
      });
    });
  }

  /* ---------- الواجهة ---------- */
  var CSS = '#mcloud-btn{position:fixed;bottom:16px;' + (isAr() ? 'left' : 'right') + ':16px;z-index:9000;display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;border:1px solid #12233a22;background:#fff;color:#12233a;font:600 13px/1 system-ui,Segoe UI,Tahoma,sans-serif;box-shadow:0 6px 24px #12233a2b;cursor:pointer}'
    + '#mcloud-btn .dot{width:9px;height:9px;border-radius:50%;background:#b9c2cc}'
    + '#mcloud-btn.on .dot{background:#1f9d63}#mcloud-btn.sync .dot{background:#e0a33e}#mcloud-btn.err .dot{background:#d84a3a}'
    + '@media (max-width:900px){#mcloud-btn{bottom:10px;padding:0;width:36px;height:36px;justify-content:center;border-radius:50%;box-shadow:0 4px 14px #12233a2e;opacity:.95}#mcloud-btn .lbl{display:none}}'
    + '#mcloud{position:fixed;inset:0;z-index:9001;background:#0d1a2bcc;display:flex;align-items:center;justify-content:center;padding:16px}'
    + '#mcloud[hidden]{display:none}'
    + '#mcloud .box{background:#fff;color:#12233a;border-radius:16px;max-width:400px;width:100%;padding:22px;font:14px/1.6 system-ui,Segoe UI,Tahoma,sans-serif;box-shadow:0 20px 60px #0006}'
    + '#mcloud h3{margin:0 0 4px;font-size:18px}#mcloud p{margin:0 0 14px;color:#5a6b7c;font-size:13px}'
    + '#mcloud label{display:block;font-size:12px;font-weight:600;margin:10px 0 4px;color:#40525f}'
    + '#mcloud input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cfd8e0;border-radius:10px;font:inherit;background:#fbfcfd}'
    + '#mcloud .row{display:flex;gap:8px;margin-top:16px}'
    + '#mcloud button{flex:1;padding:11px 12px;border-radius:10px;border:1px solid #12233a;background:#12233a;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}'
    + '#mcloud button.ghost{background:#fff;color:#12233a}'
    + '#mcloud .msg{margin-top:12px;font-size:12.5px;min-height:18px}'
    + '#mcloud .msg.bad{color:#c0392b}#mcloud .msg.ok{color:#1f9d63}'
    + '#mcloud .close{position:absolute;top:10px;right:14px;background:none;border:0;font-size:22px;color:#8b98a4;cursor:pointer;padding:4px}'
    + 'html.masar-cloud-in [data-cloud-hide]{display:none!important}';

  function ensureUI() {
    if (!document.getElementById('mcloud-style')) {
      var st = document.createElement('style');
      st.id = 'mcloud-style'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    if (!document.getElementById('mcloud-btn')) {
      var b = document.createElement('button');
      b.id = 'mcloud-btn'; b.type = 'button';
      b.innerHTML = '<span class="dot"></span><span class="lbl"></span>';
      b.addEventListener('click', function () { openPanel(); });
      document.body.appendChild(b);
    }
  }

  function setBtn(state) {
    var b = document.getElementById('mcloud-btn');
    if (!b) return;
    b.className = (s && !dead) ? (state === 'sync' ? 'on sync' : state === 'err' ? 'on err' : 'on') : '';
    var lbl = b.querySelector('.lbl');
    if (lbl) {
      lbl.textContent = !s ? t('مزامنة السحابة', 'Cloud sync')
        : dead ? t('سجّل دخولك مرة أخرى', 'Sign in again')
        : state === 'sync' ? t('جارٍ المزامنة…', 'Syncing…')
        : state === 'err' ? t('مشكلة في المزامنة', 'Sync problem')
        : t('متزامن', 'Synced');
    }
  }

  function paint(state) { try { document.documentElement.classList.toggle('masar-cloud-in', !!s && !dead); } catch (e) {} setBtn(dead ? 'err' : (state || (lastErr ? 'err' : 'ok'))); }

  function openPanel() {
    var old = document.getElementById('mcloud');
    if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'mcloud';
    d.innerHTML = (s && !dead) ? signedInHTML() : signInHTML();
    d.addEventListener('click', function (e) { if (e.target === d) d.remove(); });
    document.body.appendChild(d);
    var box = d.querySelector('.box');
    box.style.position = 'relative';
    var x = document.createElement('button');
    x.className = 'close'; x.type = 'button'; x.textContent = '×';
    x.addEventListener('click', function () { d.remove(); });
    box.appendChild(x);
    wire(d);
  }

  function signInHTML() {
    return '<div class="box"><h3>' + t('احفظ مساحة العمل على حسابك', 'Save this workspace to your account') + '</h3>'
      + '<p>' + t('سجّل دخولك بالبريد وكلمة السر، وستُحفظ مساحة العمل في حسابك وتُفتح على أي جهاز. ومن دون تسجيل دخول، يعمل مسار على هذا الجهاز فقط كما في الأول.',
        'Sign in with an email and password and the workspace is saved to your account and opens on any device. Without signing in, Masar keeps working on this device only, as before.') + '</p>'
      + '<label>' + t('البريد', 'Email') + '</label><input id="mc-email" type="email" autocomplete="email" dir="ltr">'
      + '<label>' + t('كلمة السر (٦ حروف على الأقل)', 'Password (6 characters or more)') + '</label><input id="mc-pass" type="password" autocomplete="current-password" dir="ltr">'
      + '<div class="row"><button type="button" id="mc-in">' + t('دخول', 'Sign in') + '</button>'
      + '<button type="button" class="ghost" id="mc-up">' + t('حساب جديد', 'Create account') + '</button></div>'
      + '<div class="msg" id="mc-msg"></div></div>';
  }

  function signedInHTML() {
    return '<div class="box"><h3>' + t('مساحة العمل متزامنة', 'Workspace synced') + '</h3>'
      + '<p dir="ltr" style="text-align:start">' + (s.email || '') + '</p>'
      + '<div style="font-size:12.5px;color:#5a6b7c">' + t('آخر مزامنة: ', 'Last sync: ')
      + (lastSync ? lastSync.toLocaleString() : t('الآن', 'just now')) + '</div>'
      + '<div class="row"><button type="button" id="mc-now">' + t('زامن الآن', 'Sync now') + '</button>'
      + '<button type="button" class="ghost" id="mc-out">' + t('خروج', 'Sign out') + '</button></div>'
      + '<div class="msg" id="mc-msg"></div></div>';
  }

  function msg(text, kind) {
    var m = document.getElementById('mc-msg');
    if (m) { m.textContent = text; m.className = 'msg ' + (kind || ''); }
  }

  function wire(d) {
    var inBtn = d.querySelector('#mc-in'), upBtn = d.querySelector('#mc-up');
    var nowBtn = d.querySelector('#mc-now'), outBtn = d.querySelector('#mc-out');
    function creds() {
      var e = (d.querySelector('#mc-email') || {}).value || '';
      var p = (d.querySelector('#mc-pass') || {}).value || '';
      return { email: e.trim(), password: p };
    }
    if (inBtn) inBtn.addEventListener('click', function () {
      var c = creds();
      if (!c.email || !c.password) { msg(t('اكتب البريد وكلمة السر', 'Enter the email and password'), 'bad'); return; }
      msg(t('جارٍ الدخول…', 'Signing in…'), '');
      authReq('token?grant_type=password', c).then(function (j) {
        adopt(j, c.email);
        return pull();
      }).then(function () {
        sessionStorage.setItem('madar.cloud.reload', '1');
        location.reload();
      }).catch(function (e) {
        msg(e.message === 'Invalid login credentials' ? t('البريد أو كلمة السر غلط', 'Wrong email or password') : e.message, 'bad');
      });
    });
    if (upBtn) upBtn.addEventListener('click', function () {
      var c = creds();
      if (!c.email || c.password.length < 6) { msg(t('اكتب بريد وكلمة سر ٦ حروف على الأقل', 'Enter an email and a password of 6 characters or more'), 'bad'); return; }
      msg(t('يُنشئ الحساب…', 'Creating the account…'), '');
      authReq('signup', c).then(function (j) {
        adopt(j, c.email);
        return pull();
      }).then(function () {
        sessionStorage.setItem('madar.cloud.reload', '1');
        location.reload();
      }).catch(function (e) { msg(e.message, 'bad'); });
    });
    if (nowBtn) nowBtn.addEventListener('click', function () {
      msg(t('جارٍ المزامنة…', 'Syncing…'), '');
      push(true).then(function () { msg(lastErr ? lastErr : t('تم', 'Done'), lastErr ? 'bad' : 'ok'); paint(); });
    });
    if (outBtn) outBtn.addEventListener('click', function () {
      s = null; writeSession(null); d.remove(); paint();
    });
  }

  /* ---------- تنبيه وقف الحفظ ---------- */
  function warnStuck() {
    var id = 'madar-sync-stuck';
    if (document.getElementById(id)) return;
    var d = document.createElement('div');
    d.id = id;
    d.setAttribute('role', 'alert');
    d.style.cssText = 'position:fixed;inset-block-end:64px;inset-inline-start:50%;transform:translateX(-50%);z-index:9500;max-width:min(94vw,560px);'
      + 'background:#8c1d13;color:#fff;border-radius:12px;padding:12px 16px;font:600 13px/1.6 system-ui,Tahoma,sans-serif;text-align:center;box-shadow:0 10px 30px #0003';
    d.textContent = t('بياناتك لم تُسحب من السيرفر، فالحفظ متوقف الآن. ما تكتبه محفوظ على الجهاز. اضغط «زامن الآن» أو حدّث الصفحة.',
      'Your data could not be loaded from the server, so saving is paused. What you type stays on this device. Press "Sync now" or reload the page.');
    document.body.appendChild(d);
  }
  function hideStuck() {
    var d = document.getElementById('madar-sync-stuck');
    if (d) d.remove();
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    if (!M()) return;
    ensureUI();
    paint();
    var origSet = M().store.set, origRemove = M().store.remove, origWipe = M().store.wipe;
    M().store.set = function (k, v) { var r = origSet.apply(null, arguments); if (s) push(false); return r; };
    M().store.remove = function (k) { var r = origRemove.apply(null, arguments); if (s) push(false); return r; };
    M().store.wipe = function () { var r = origWipe.apply(null, arguments); if (s) push(false); return r; };
    if (s) verifySession().then(function () {
      paint();
      if (dead) return;
      if (sessionStorage.getItem('madar.cloud.reload')) sessionStorage.removeItem('madar.cloud.reload');
      pull().then(function (changed) {
        paint();
        if (changed > 0 && M().currentUser()) { try { M().render(); } catch (e) {} }
      }).catch(function (e) { lastErr = e.message; paint('err'); });
    });
    document.addEventListener('masar:lang', function () { paint(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
