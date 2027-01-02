/* مسار — الحساب الحقيقي.
   تسجيل ودخول بالبريد وكلمة السر على السيرفر. صاحب المؤسسة بيدخل بحسابه،
   وكل قسم (تعليم/صحة/حكومة/أعمال) بيقرا سجلاته من جدوله هو في قاعدة البيانات.
   وضع الديمو زي ما هو: مساحة عمل على المتصفح ده من غير بريد. */
(function () {
  'use strict';
  var SB = 'https://looepytttvyowhtenmnp.supabase.co';
  var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';
  var CS = 'madar.cloud.session';
  var SS = 'madar.staff.session';
  var SECTORS = ['education', 'health', 'government', 'business'];
  var busy = false;

  function M() { return window.Masar; }
  function store() { return M().store; }
  function ar() {
    var el = document.documentElement;
    return el.getAttribute('data-lang') === 'ar' || el.getAttribute('lang') === 'ar';
  }
  function t(a, b) { return ar() ? a : b; }

  function readCloud() { try { return JSON.parse(localStorage.getItem(CS) || 'null'); } catch (e) { return null; } }
  function saveCloud(v) {
    try { if (v) localStorage.setItem(CS, JSON.stringify(v)); else localStorage.removeItem(CS); } catch (e) {}
  }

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
    var v = {
      at: j.access_token, rt: j.refresh_token,
      exp: Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      uid: (j.user && j.user.id) || '', email: (j.user && j.user.email) || email || ''
    };
    saveCloud(v);
    return v;
  }
  function fresh() {
    var s = readCloud();
    if (!s) return Promise.reject(new Error(t('غير مسجل الدخول', 'Not signed in')));
    if (s.exp && s.exp - Math.floor(Date.now() / 1000) > 90) return Promise.resolve(s);
    return authReq('token?grant_type=refresh_token', { refresh_token: s.rt })
      .then(function (j) { return adopt(j, s.email); })
      .catch(function (e) { saveCloud(null); throw e; });
  }
  function api(path, opt) {
    opt = opt || {};
    return fresh().then(function (s) {
      return fetch(SB + '/rest/v1/' + path, {
        method: opt.method || 'GET',
        headers: {
          'Content-Type': 'application/json', apikey: KEY,
          Authorization: 'Bearer ' + s.at, Prefer: opt.prefer || ''
        },
        body: opt.body
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (x) { var e = new Error(x || ('HTTP ' + r.status)); e.status = r.status; throw e; });
        if (r.status === 204) return null;
        return r.text().then(function (x) { return x ? JSON.parse(x) : null; });
      });
    });
  }

  /* ---------- مساحة العمل المحلية للحساب ---------- */
  function ensureOwner(s, institution) {
    var id = 'acct-' + s.uid;
    var users = M().users().slice();
    var hit = users.filter(function (u) { return u.id === id; })[0];
    if (!hit) {
      hit = {
        id: id, name: (institution || (s.email || '').split('@')[0]),
        role: 'owner', sectors: SECTORS.slice(), active: true, code: '', account: true
      };
      users.push(hit);
      M().setUsers(users);
    } else if (institution) {
      hit.name = institution;
      M().setUsers(users);
    }
    store().set('session', { userId: id, at: new Date().toISOString() });
    return hit;
  }

  function pullSectors(s) {
    return api('madar_sector_data?select=sector,data&owner_id=eq.' + encodeURIComponent(s.uid)).then(function (rows) {
      var n = 0;
      (rows || []).forEach(function (r) {
        if (r.sector === '_meta') {
          if (r.data && r.data.settings) { store().set('settings', r.data.settings); n++; }
          return;
        }
        var d = r.data || {};
        Object.keys(d).forEach(function (mod) { store().set('data.' + r.sector + '.' + mod, d[mod]); n++; });
      });
      return n;
    }).catch(function () { return 0; });
  }
  function pullWorkspace(s) {
    return api('madar_workspaces?select=data&user_id=eq.' + encodeURIComponent(s.uid)).then(function (rows) {
      var d = (rows && rows[0] && rows[0].data) || {};
      Object.keys(d).forEach(function (k) {
        if (k.indexOf('masar.v2.') !== 0) return;
        var key = k.slice('masar.v2.'.length);
        if (key === 'session' || key === 'users') return;
        store().set(key, d[k]);
      });
      return 1;
    }).catch(function () { return 0; });
  }

  function enter(s, institution) {
    ensureOwner(s, institution);
    return Promise.all([pullWorkspace(s), pullSectors(s)]).then(function () {
      location.reload();
    });
  }

  /* ---------- الواجهة ---------- */
  function msg(text, bad) {
    var el = document.getElementById('ra-msg');
    if (!el) return;
    el.textContent = text || '';
    el.style.color = bad ? '#c0392b' : '#1f9d63';
  }
  function creds() {
    return {
      email: ((document.getElementById('ra-email') || {}).value || '').trim(),
      pass: ((document.getElementById('ra-pass') || {}).value || ''),
      inst: ((document.getElementById('ra-inst') || {}).value || '').trim()
    };
  }

  function doSignIn() {
    var c = creds();
    if (!c.email || !c.pass) { msg(t('اكتب البريد وكلمة السر', 'Enter the email and password'), true); return; }
    if (busy) return;
    busy = true;
    msg(t('جارٍ الدخول…', 'Signing in…'));
    authReq('token?grant_type=password', { email: c.email, password: c.pass })
      .then(function (j) {
        var s = adopt(j, c.email);
        return enter(s, c.inst);
      })
      .catch(function (e) {
        busy = false;
        msg(/invalid|credentials/i.test(e.message) ? t('البريد أو كلمة السر غلط', 'Wrong email or password') : e.message, true);
      });
  }

  function doSignUp() {
    var c = creds();
    if (!c.email || c.pass.length < 6) { msg(t('اكتب بريد وكلمة سر ٦ حروف على الأقل', 'Enter an email and a password of 6 characters or more'), true); return; }
    if (busy) return;
    busy = true;
    msg(t('يُنشئ الحساب…', 'Creating the account…'));
    authReq('signup', { email: c.email, password: c.pass })
      .then(function (j) {
        var s = adopt(j, c.email);
        if (c.inst) store().set('settings', { institution: c.inst, currency: '$', term: '' });
        return enter(s, c.inst);
      })
      .catch(function (e) {
        busy = false;
        msg(/already|registered|exists/i.test(e.message) ? t('هذا البريد مستخدم في حساب سابق. جرّب تسجيل الدخول.', 'That email already has an account. Try signing in.') : e.message, true);
      });
  }

  function signOutAccount() {
    var s = readCloud();
    if (s) { try { authReq('logout', {}).catch(function () {}); } catch (e) {} }
    saveCloud(null);
    try { localStorage.removeItem(SS); } catch (e) {}
    var u = M().currentUser();
    if (u && u.account) {
      store().remove('session');
    }
    location.reload();
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    if (!M()) return;
    var form = document.getElementById('form-real');
    if (form) {
      form.addEventListener('submit', function (e) { e.preventDefault(); doSignIn(); });
    }
    var up = document.getElementById('ra-up');
    if (up) up.addEventListener('click', doSignUp);
    var upAr = document.getElementById('ra-up-ar');
    if (upAr) upAr.addEventListener('click', doSignUp);

    /* الخروج من لوحة المزامنة بيخرج من الحساب كله */
    document.addEventListener('click', function (ev) {
      var el = ev.target.closest ? ev.target.closest('#mc-out') : null;
      if (!el) return;
      signOutAccount();
    }, true);

    /* حساب حقيقي موجود وجلسة محلية ضايعة: نرجع ندخل صاحبه تلقائيًا */
    var s = readCloud();
    var local = M().currentUser();
    if (s && !local) {
      var tried = false;
      try { tried = sessionStorage.getItem('masar.acct.retry') === '1'; } catch (e) {}
      if (!tried) {
        try { sessionStorage.setItem('masar.acct.retry', '1'); } catch (e) {}
        fresh().then(function (ok) { return enter(ok, ''); })
          .catch(function () {
            saveCloud(null);
            try { sessionStorage.removeItem('masar.acct.retry'); } catch (e) {}
          });
      }
    } else if (local) {
      try { sessionStorage.removeItem('masar.acct.retry'); } catch (e) {}
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MadarAccount = { signOut: signOutAccount, signIn: doSignIn, signUp: doSignUp };
})();
