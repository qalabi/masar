/* مسار — تسجيل دخول موحّد على سوبابيز (مشروع الهوية الأساسي looepytttvyowhtenmnp).
   نفس الحساب بيشتغل على كل مواقع المجموعة. الإيميل/الباسورد بس، والتأكيد تلقائي.
   بيستخدم REST مباشرة من غير أي مكتبة، عشان يشتغل على أي صفحة ثابتة. */
(function () {
  'use strict';
  var SB = 'https://looepytttvyowhtenmnp.supabase.co';
  var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';
  var SK = 'madar.session'; /* حساب مسار منفصل عن باقي المواقع */
  var S = { session: null, cbs: [] };
  var L = function (ar, en) { return (document.documentElement.lang === 'en') ? en : ar; };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function read() {
    try { var o = JSON.parse(localStorage.getItem(SK) || 'null'); return (o && o.at) ? o : null; } catch (e) { return null; }
  }
  function save(o) { try { if (o) localStorage.setItem(SK, JSON.stringify(o)); else localStorage.removeItem(SK); } catch (e) {} }
  function fire() { S.cbs.forEach(function (f) { try { f(S.session); } catch (e) {} }); }

  function api(path, opts) {
    opts = opts || {};
    var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
    if (opts.auth !== false && S.session && S.session.at) h.Authorization = 'Bearer ' + S.session.at;
    else h.Authorization = 'Bearer ' + KEY;
    return fetch(SB + path, { method: opts.method || 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} return { ok: r.ok, status: r.status, data: j, raw: t }; }); });
  }

  function adopt(tok) {
    if (!tok || !tok.access_token) return null;
    S.session = { at: tok.access_token, rt: tok.refresh_token, exp: (tok.expires_at || 0), user: tok.user || null };
    save(S.session);
    fire();
    return S.session;
  }

  function restore() {
    var s = read();
    if (!s) { fire(); return Promise.resolve(null); }
    S.session = s;
    if (!s.exp || s.exp * 1000 < Date.now() + 60000) {
      if (!s.rt) { S.session = null; save(null); fire(); return Promise.resolve(null); }
      return api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', auth: false, body: { refresh_token: s.rt } })
        .then(function (r) { if (r.ok && r.data && r.data.access_token) return adopt(r.data); S.session = null; save(null); fire(); return null; });
    }
    fire();
    return Promise.resolve(s);
  }


  /* ---------- فصل الحساب: كل حساب بيتسجّل على التطبيق اللي اتعمل فيه ---------- */
  var APP = 'madar';
  function gate(app) {
    if (!S.session || !S.session.user) return Promise.resolve({ error: L('تعذّر التحقق من الحساب.', 'Could not check the account.') });
    var uid = S.session.user.id;
    return api('/rest/v1/app_accounts?select=app&user_id=eq.' + uid).then(function (r) {
      if (!r.ok) return { error: L('تعذّر التحقق من الحساب.', 'Could not check the account.') };
      var rows = r.data || [];
      if (rows.length && rows[0].app !== app) {
        signOut();
        return { error: L('هذا الحساب ليس حساب مسار. ومسار له حساباته وحدها — استخدم حساب مسار أو اعمل واحد جديد.',
                          'This is not a Masar account. Masar has its own accounts — sign in with a Masar account or create one.') };
      }
      if (!rows.length) {
        return api('/rest/v1/app_accounts', { method: 'POST', body: [{ user_id: uid, app: app }], headers: { Prefer: 'resolution=merge-duplicates' } })
          .then(function (r2) { return r2.ok ? { ok: true } : { error: L('تعذّر تسجيل الحساب في مسار.', 'Could not register the account for Masar.') }; });
      }
      return { ok: true };
    });
  }

  function signIn(email, password) {
    return api('/auth/v1/token?grant_type=password', { method: 'POST', auth: false, body: { email: email, password: password } })
      .then(function (r) {
        if (!r.ok) return { error: r.data && (r.data.error_description || r.data.msg || r.data.error) || ('HTTP ' + r.status) };
        adopt(r.data);
        return gate(APP);
      });
  }

  function signUp(email, password) {
    return api('/auth/v1/signup', { method: 'POST', auth: false, body: { email: email, password: password } })
      .then(function (r) {
        if (!r.ok) return { error: r.data && (r.data.msg || r.data.error_description || r.data.error) || ('HTTP ' + r.status) };
        if (r.data && r.data.access_token) { adopt(r.data); return gate(APP); }
        return { ok: true, needsConfirm: true };
      });
  }

  function signOut() { S.session = null; save(null); fire(); }

  function memberships() {
    if (!S.session) return Promise.resolve([]);
    return api('/rest/v1/masar_members?select=site,email,opt_in,confirmed,created_at&order=created_at').then(function (r) { return (r.ok && r.data) ? r.data : []; });
  }

  /* ملاحظة مؤقتة: المشروع دلوقتي mailer_autoconfirm=true، يعني أي إيميل بيتقبل من غير تأكيد.
     أول ما نضيف خدمة إيميل، التأكيد يرجع إجباري، وأي إيميل غير مؤكد يتحسب «مش جاهز للإرسال» مش «مشترك».
     عشان كده بنسجّل confirmed من email_confirmed_at مع كل انضمام، والقايمة بتتقري منه مش من وجود الصف. */
  function join(site) {
    if (!S.session) return Promise.resolve({ error: 'no session' });
    var row = [{ user_id: S.session.user.id, site: site, email: S.session.user.email, opt_in: true, confirmed: !!S.session.user.email_confirmed_at }];
    return api('/rest/v1/masar_members?on_conflict=user_id,site', { method: 'POST', body: row, headers: { Prefer: 'resolution=merge-duplicates' } })
      .then(function (r) { return r.ok ? { ok: true } : { error: (r.data && (r.data.message || r.data.hint)) || ('HTTP ' + r.status) }; });
  }

  function exportData() {
    if (!S.session) return Promise.resolve(null);
    return memberships().then(function (rows) {
      return {
        exported_at: new Date().toISOString(),
        account: { id: S.session.user.id, email: S.session.user.email, created_at: S.session.user.created_at },
        sites: rows
      };
    });
  }

  function deleteMe() {
    if (!S.session) return Promise.resolve({ error: 'no session' });
    return api('/rest/v1/rpc/masar_delete_me', { method: 'POST', body: {} }).then(function (r) {
      if (!r.ok) return { error: (r.data && (r.data.message || r.data.hint)) || ('HTTP ' + r.status) };
      signOut();
      return { ok: true };
    });
  }

  /* ---------- الواجهة ---------- */
  function css() {
    if (document.getElementById('ma-css')) return;
    var st = document.createElement('style'); st.id = 'ma-css';
    st.textContent = ''
      + '.ma-back{position:fixed;inset:0;background:rgba(14,21,38,.55);z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px}'
      + '.ma-back[hidden]{display:none}'
      + '.ma-card{background:#fff;color:#1A2130;border-radius:16px;box-shadow:0 20px 60px rgba(10,15,30,.35);width:min(420px,100%);max-height:92dvh;overflow:auto;font:15px/1.6 system-ui,"Segoe UI",Tahoma,sans-serif}'
      + '.ma-hd{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #E6E1D8}'
      + '.ma-x{border:0;background:transparent;font-size:18px;cursor:pointer;color:#6B7280}'
      + '.ma-bd{padding:14px 16px 18px}'
      + '.ma-tabs{display:flex;gap:6px;margin-bottom:12px}'
      + '.ma-tab{flex:1;border:1px solid #E6E1D8;background:#FBF9F5;border-radius:10px;padding:8px;font:700 13px inherit;cursor:pointer;color:#4d525c}'
      + '.ma-tab.on{background:#0E1526;color:#fff;border-color:#0E1526}'
      + '.ma-f{display:block;margin-bottom:10px;font-size:12.5px;color:#6B7280}'
      + '.ma-f input{display:block;width:100%;margin-top:4px;border:1px solid #D3D3CD;border-radius:10px;padding:9px 11px;font:inherit;font-size:14px}'
      + '.ma-go{width:100%;border:0;border-radius:10px;background:#0E1526;color:#fff;padding:11px;font:700 14px inherit;cursor:pointer}'
      + '.ma-go:disabled{opacity:.6}'
      + '.ma-msg{font-size:12.5px;margin-top:10px;min-height:18px;color:#C0483C}'
      + '.ma-msg.ok{color:#0F8A5F}'
      + '.ma-note{font-size:11.5px;color:#9AA1AE;margin-top:10px;text-align:center}';
    document.head.appendChild(st);
  }

  function back() {
    var b = document.getElementById('ma-back');
    if (b) return b;
    css();
    b = document.createElement('div'); b.className = 'ma-back'; b.id = 'ma-back'; b.hidden = true;
    b.innerHTML = '<div class="ma-card" role="dialog" aria-modal="true" id="ma-card"></div>';
    b.addEventListener('click', function (e) { if (e.target === b) close(); });
    document.body.appendChild(b);
    return b;
  }
  function close() { var b = document.getElementById('ma-back'); if (b) b.hidden = true; }

  function open(mode) {
    var up = mode === 'up';
    var b = back(); b.hidden = false;
    var card = document.getElementById('ma-card');
    card.innerHTML = '<div class="ma-hd"><b>' + esc(L('حسابك في مجموعة مسار', 'Your Masar account')) + '</b><button class="ma-x" type="button" aria-label="×">✕</button></div>'
      + '<div class="ma-bd">'
      + '<div class="ma-tabs"><button class="ma-tab' + (up ? '' : ' on') + '" data-m="in" type="button">' + esc(L('دخول', 'Sign in')) + '</button>'
      + '<button class="ma-tab' + (up ? ' on' : '') + '" data-m="up" type="button">' + esc(L('حساب جديد', 'Create account')) + '</button></div>'
      + '<label class="ma-f">' + esc(L('البريد', 'Email')) + '<input id="ma-email" type="email" dir="ltr" autocomplete="email"></label>'
      + '<label class="ma-f">' + esc(L('كلمة السر', 'Password')) + '<input id="ma-pass" type="password" dir="ltr" autocomplete="current-password"></label>'
      + '<button class="ma-go" id="ma-submit" type="button">' + esc(up ? L('أنشئ الحساب', 'Create account') : L('دخول', 'Sign in')) + '</button>'
      + '<div class="ma-msg" id="ma-msg"></div>'
      + '<div class="ma-note">' + esc(L('حساب مسار منفصل عن باقي مواقع المجموعة. ويمكنك تصدير بياناتك أو مسح حسابك في أي وقت من صفحة حسابك.',
        'A Masar account is separate from the other group sites. You can export your data or delete your account any time from your account page.')) + '</div></div>';
    card.querySelector('.ma-x').onclick = close;
    card.querySelectorAll('.ma-tab').forEach(function (t) { t.onclick = function () { open(t.getAttribute('data-m') === 'up' ? 'up' : 'in'); }; });
    card.querySelector('#ma-submit').onclick = function () {
      var email = (document.getElementById('ma-email').value || '').trim();
      var pass = document.getElementById('ma-pass').value || '';
      var msg = document.getElementById('ma-msg');
      if (!email || pass.length < 6) { msg.textContent = L('اكتب بريد صحيح وكلمة سر ٦ حروف على الأقل.', 'Enter a valid email and a password of at least 6 characters.'); return; }
      var btn = this; btn.disabled = true; msg.textContent = L('لحظة…', 'Working…'); msg.className = 'ma-msg';
      (up ? signUp(email, pass) : signIn(email, pass)).then(function (r) {
        btn.disabled = false;
        if (r && r.ok) { msg.className = 'ma-msg ok'; msg.textContent = L('تم.', 'Done.'); setTimeout(close, 500); }
        else { msg.textContent = (r && r.error) ? r.error : L('لا أعرف.', 'Something went wrong.'); }
      });
    };
    setTimeout(function () { var e = document.getElementById('ma-email'); if (e) e.focus(); }, 30);
  }

  function init() {
    return restore().then(function (s) {
      if (!s) return null;
      return gate(APP).then(function (g) { return g.error ? null : s; });
    });
  }

  window.MasarAuth = {
    init: init, open: open, close: close,
    signIn: signIn, signUp: signUp, signOut: signOut,
    memberships: memberships, join: join, exportData: exportData, deleteMe: deleteMe,
    onChange: function (f) { S.cbs.push(f); if (S.session !== undefined) { try { f(S.session); } catch (e) {} } },
    get session() { return S.session; },
    get user() { return S.session ? S.session.user : null; }
  };
})();
