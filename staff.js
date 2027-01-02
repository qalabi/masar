/* Masar — staff accounts.
   A person gets their own account and one role; the database decides what they may read
   and write, and refuses the rest. The owner's single-code workspace is untouched: this
   layer sits on top of it and only turns on for accounts that have a membership row. */
(function () {
  'use strict';
  var SB = 'https://looepytttvyowhtenmnp.supabase.co';
  var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';
  var SS = 'madar.staff.session';
  var CS = 'madar.cloud.session';
  var s = read(), me = null, pushing = {}, banner = null, pulling = false;

  function M() { return window.Masar; }
  function store() { return M().store; }
  function ar() {
    var el = document.documentElement;
    return el.getAttribute('data-lang') === 'ar' || el.getAttribute('lang') === 'ar';
  }
  function t(a, b) { return ar() ? a : b; }

  /* ---------- session ---------- */
  function read() { try { return JSON.parse(localStorage.getItem(SS) || 'null'); } catch (e) { return null; } }
  function save(v) { try { if (v) localStorage.setItem(SS, JSON.stringify(v)); else localStorage.removeItem(SS); } catch (e) {} }
  function cloud() { try { return JSON.parse(localStorage.getItem(CS) || 'null'); } catch (e) { return null; } }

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
    if (!j || !j.access_token) throw new Error(t('الحساب محتاج تأكيد البريد الأول.', 'This account needs its email confirmed first.'));
    s = {
      at: j.access_token, rt: j.refresh_token,
      exp: Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      uid: (j.user && j.user.id) || '', email: (j.user && j.user.email) || email || ''
    };
    save(s);
  }
  function fresh() {
    if (!s) return Promise.reject(new Error(t('غير مسجل الدخول', 'Not signed in')));
    if (s.exp && s.exp - Math.floor(Date.now() / 1000) > 90) return Promise.resolve();
    return authReq('token?grant_type=refresh_token', { refresh_token: s.rt }).then(function (j) { adopt(j, s.email); })
      .catch(function (e) { s = null; save(null); throw e; });
  }
  function api(path, opt) {
    opt = opt || {};
    return fresh().then(function () {
      return fetch(SB + '/rest/v1/' + path, {
        method: opt.method || 'GET',
        headers: {
          'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + s.at,
          Prefer: opt.prefer || ''
        },
        body: opt.body
      }).then(function (r) {
        if (!r.ok) {
          return r.text().then(function (x) {
            var e = new Error('HTTP ' + r.status); e.status = r.status; e.body = x || ''; throw e;
          });
        }
        return r.status === 204 ? null : r.text().then(function (x) { return x ? JSON.parse(x) : null; });
      });
    });
  }

  /* ---------- invite codes ---------- */
  function genCode() {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '', i;
    var rnd = window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint8Array(8)) : null;
    for (i = 0; i < 8; i++) out += A[(rnd ? rnd[i] : Math.floor(Math.random() * 256)) % A.length];
    return out;
  }
  function sha256hex(text) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }

  /* ---------- membership ---------- */
  function loadMe() {
    return api('rpc/madar_my_membership', { method: 'POST', body: '{}' })
      .then(function (m) { me = (m && m.owner_id) ? m : null; return me; });
  }
  function claim(code) {
    return sha256hex(String(code || '').trim().toUpperCase()).then(function (h) {
      return api('rpc/madar_claim_invite', { method: 'POST', body: JSON.stringify({ p_hash: h }) });
    }).then(function (m) { me = (m && m.owner_id) ? m : null; return me; });
  }

  /* ---------- data ---------- */
  function sectorMap(sector) {
    var out = {}, ks = store().keys(), i, p;
    for (i = 0; i < ks.length; i++) {
      p = String(ks[i]).split('.');
      if (p[0] === 'data' && p[1] === sector && p.length >= 3) out[p.slice(2).join('.')] = store().get(ks[i], null);
    }
    return out;
  }
  function pushSector(sector, asOwner) {
    var owner = asOwner ? (cloud() || {}).uid : (me && me.owner_id);
    var tok = asOwner ? (cloud() || {}).at : (s && s.at);
    if (!owner || !tok) return Promise.resolve();
    var data = sector === '_meta' ? { settings: store().get('settings', null) } : sectorMap(sector);
    return fetch(SB + '/rest/v1/rpc/madar_save_sector', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + tok },
      body: JSON.stringify({ p_owner: owner, p_sector: sector, p_data: data })
    }).then(function (r) {
      if (r.ok) { clearWarn(); return true; }
      return r.text().then(function (x) {
        var e = new Error('HTTP ' + r.status); e.status = r.status; e.body = x; throw e;
      });
    }).catch(function (e) {
      if (e.status === 403 || e.status === 401) {
        warn(t('السيرفر رفض التعديل: هذا القسم ليس من صلاحية حسابك.',
          'The server refused that change: this section is not in your role.'));
      }
      return false;
    });
  }
  function queuePush(sector, asOwner) {
    if (!sector) return;
    var k = sector + (asOwner ? ':o' : '');
    clearTimeout(pushing[k]);
    pushing[k] = setTimeout(function () { pushSector(sector, asOwner); }, 900);
  }
  function pullAll() {
    if (!me) return Promise.resolve(0);
    return api('madar_sector_data?select=sector,data&owner_id=eq.' + encodeURIComponent(me.owner_id)).then(function (rows) {
      var changed = 0;
      pulling = true;
      (rows || []).forEach(function (r) {
        if (r.sector === '_meta') {
          if (r.data && r.data.settings) { store().set('settings', r.data.settings); changed++; }
          return;
        }
        var d = r.data || {};
        Object.keys(d).forEach(function (mod) { store().set('data.' + r.sector + '.' + mod, d[mod]); changed++; });
      });
      pulling = false;
      return changed;
    });
  }

  /* ---------- the staff user inside the app ---------- */
  function viewerRole(sid) {
    var S = window.Schema, list = S.roles[sid] || [];
    var hit = list.filter(function (r) { return r.id === 'viewer'; })[0];
    if (!hit) {
      var mods = (S.findSector(sid) || { modules: [] }).modules.map(function (m) { return m.id; });
      hit = { id: 'viewer', name: { en: 'Viewer', ar: 'مطالع' }, modules: mods, edit: [] };
      list.push(hit);
    }
    return hit.id;
  }
  function rolesFor() {
    var S = window.Schema, out = {};
    (me.sectors || []).forEach(function (sid) {
      var list = S.roles[sid] || [];
      if (!me.can_edit) { out[sid] = viewerRole(sid); return; }
      var hit = list.filter(function (r) { return r.id === me.role; })[0];
      if (!hit) hit = list.filter(function (r) { return r.all; })[0] || list[0];
      if (hit) out[sid] = hit.id;
    });
    return out;
  }
  function applyUser() {
    var uid = 'staff-' + s.uid;
    var name = (s.email || '').split('@')[0];
    var roles = rolesFor();
    var user = { id: uid, name: name, role: 'member', roles: roles, sectors: Object.keys(roles), code: '', active: true, staff: true };
    var list = store().get('users', []).filter(function (u) { return u.id !== uid; });
    list.push(user);
    store().set('users', list);
    store().set('session', { userId: uid, at: new Date().toISOString() });
  }

  /* ---------- boot ---------- */
  function boot() {
    if (!M()) return;
    var set = store().set, remove = store().remove, wipe = store().wipe;
    function watch(k) {
      if (pulling) return;
      if (window.__madarSync && window.__madarSync !== 'ready') return;
      var p = String(k || '').split('.');
      if (p[0] === 'data' && p[1]) { if (me) queuePush(p[1]); else if (cloud()) queuePush(p[1], true); }
      else if (k === 'settings' && !me && cloud()) queuePush('_meta', true);
    }
    store().set = function (k, v) { var r = set.apply(null, arguments); watch(k); return r; };
    store().remove = function (k) { var r = remove.apply(null, arguments); watch(k); return r; };
    store().wipe = function () { var r = wipe.apply(null, arguments); return r; };

    if (s) {
      loadMe().then(function (m) {
        if (!m) { signOut(true); return; }
        applyUser();
        return pullAll().then(function () {
          try { M().render(); } catch (e) {}
          staffBadge();
        });
      }).catch(function () { staffBadge(t('لا أستطيع الوصول إلى السيرفر', 'Cannot reach the server')); });
    }
    addLoginButton();
    addTeamButton();
    hideAdminNav();
    document.addEventListener('hashchange', hideAdminNav);
    setInterval(hideAdminNav, 1200);
  }

  function hideAdminNav() {
    if (!me) return;
    try { document.body.classList.add('staff-mode'); } catch (e) {}
  }

  /* ---------- small UI ---------- */
  var CSS = '#staff-badge{position:fixed;top:12px;' + (ar() ? 'left' : 'right') + ':12px;z-index:8999;background:#12233a;color:#fff;border-radius:999px;padding:7px 12px;font:600 12px/1 system-ui,Tahoma,sans-serif;opacity:.92}'
    + '#staff-badge .r{color:#9fd3b6;font-weight:700}'
    + '#staff-warn{position:fixed;bottom:64px;' + (ar() ? 'left' : 'right') + ':16px;z-index:9400;max-width:340px;background:#fdecea;color:#8c1d13;border:1px solid #f3b7ae;border-radius:12px;padding:10px 14px;font:600 12.5px/1.5 system-ui,Tahoma,sans-serif;box-shadow:0 10px 30px #0002}'
    + '#staff-team{position:fixed;bottom:62px;' + (ar() ? 'left' : 'right') + ':16px;z-index:9000;padding:9px 14px;border-radius:999px;border:1px solid #12233a22;background:#fff;color:#12233a;font:600 13px/1 system-ui,Tahoma,sans-serif;box-shadow:0 6px 24px #12233a2b;cursor:pointer}'
    + '#staff-modal{position:fixed;inset:0;z-index:9401;background:#0d1a2bcc;display:flex;align-items:center;justify-content:center;padding:16px}'
    + '#staff-modal .box{background:#fff;color:#12233a;border-radius:16px;max-width:460px;width:100%;padding:22px;font:14px/1.6 system-ui,Tahoma,sans-serif;position:relative;max-height:86vh;overflow:auto}'
    + '#staff-modal h3{margin:0 0 6px;font-size:18px}#staff-modal p{margin:0 0 12px;color:#5a6b7c;font-size:13px}'
    + '#staff-modal label{display:block;font-size:12px;font-weight:600;margin:10px 0 4px;color:#40525f}'
    + '#staff-modal input[type=email],#staff-modal input[type=password],#staff-modal input[type=text],#staff-modal select{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #cfd8e0;border-radius:10px;font:inherit;background:#fbfcfd}'
    + '#staff-modal .row{display:flex;gap:8px;margin-top:14px}'
    + '#staff-modal button{flex:1;padding:10px 12px;border-radius:10px;border:1px solid #12233a;background:#12233a;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}'
    + '#staff-modal button.ghost{background:#fff;color:#12233a}'
    + '#staff-modal .msg{margin-top:10px;font-size:12.5px;min-height:18px}#staff-modal .msg.bad{color:#c0392b}#staff-modal .msg.ok{color:#1f9d63}'
    + '#staff-modal .member{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #eef2f5;padding:8px 0;font-size:13px}'
    + '#staff-modal .member b{font-weight:600}#staff-modal .member small{color:#6b7b8a}'
    + '#staff-modal .chk{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;margin-top:4px}'
    + '#staff-modal .chk label{display:flex;align-items:center;gap:6px;font-weight:500;margin:0}'
    + 'body.staff-mode a[href="#/settings/users"],body.staff-mode a[href="#/settings/workspace"],body.staff-mode a[href="#/settings"]{display:none!important}'
    + '#staff-modal .code-box{margin-top:12px;padding:10px 12px;border:1px dashed #9fb3c4;border-radius:10px;background:#f7fafc}'
    + '#staff-modal .code-box .code{font:700 22px/1.4 ui-monospace,Menlo,Consolas,monospace;letter-spacing:3px;color:#12233a;margin-top:6px}'
    + '#staff-modal .x{position:absolute;top:8px;' + (ar() ? 'left' : 'right') + ':12px;background:none;border:0;font-size:22px;color:#8b98a4;cursor:pointer;padding:4px;flex:none}';

  function ensureCss() {
    if (document.getElementById('staff-css')) return;
    var st = document.createElement('style');
    st.id = 'staff-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function warn(text) {
    ensureCss();
    if (!banner) { banner = document.createElement('div'); banner.id = 'staff-warn'; document.body.appendChild(banner); }
    banner.textContent = text;
  }
  function clearWarn() { if (banner) { banner.remove(); banner = null; } }

  function staffBadge(err) {
    ensureCss();
    var b = document.getElementById('staff-badge');
    if (!b) { b = document.createElement('div'); b.id = 'staff-badge'; document.body.appendChild(b); }
    b.innerHTML = '';
    b.appendChild(document.createTextNode(err || (t('حساب موظف', 'Staff account') + ' · ')));
    var r = document.createElement('span'); r.className = 'r';
    r.textContent = ((me && me.role) || '') + ' · ' + (((me && me.sectors) || []).join(', '));
    b.appendChild(r);
    b.style.cursor = 'pointer';
    b.title = err || t('اضغط للخروج', 'Click to sign out');
    b.onclick = function () { if (window.confirm(t('تخرج من حساب الموظف؟', 'Sign out of the staff account?'))) signOut(); };
  }

  function modal(html) {
    ensureCss();
    var old = document.getElementById('staff-modal'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'staff-modal';
    d.innerHTML = '<div class="box">' + html + '</div>';
    d.addEventListener('click', function (e) { if (e.target === d) d.remove(); });
    document.body.appendChild(d);
    var x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.textContent = '×';
    x.addEventListener('click', function () { d.remove(); });
    d.querySelector('.box').appendChild(x);
    return d;
  }
  function msg(d, text, kind) {
    var m = d.querySelector('.msg'); if (m) { m.textContent = text; m.className = 'msg ' + (kind || ''); }
  }
  /* the code is shown once, here, and never stored in the clear */
  function showCode(d, email, code) {
    var old = d.querySelector('.code-box'); if (old) old.remove();
    var box = document.createElement('div');
    box.className = 'code-box';
    box.innerHTML = '<div style="font-size:12.5px;color:#40525f">' + t('كود الدعوة لـ ', 'Invite code for ') + '<b dir="ltr">' + email + '</b>'
      + '<br>' + t('هيتعرض مرة واحدة بس. ابعته للموظف، وهو محتاجه مع بريده.', 'Shown once only. Send it to them; they need it with their email.') + '</div>'
      + '<div class="code" dir="ltr">' + code + '</div>';
    var box2 = d.querySelector('.msg');
    if (box2 && box2.parentNode) box2.parentNode.insertBefore(box, box2);
  }

  function addLoginButton() {
    var login = document.getElementById('login');
    if (!login || document.getElementById('staff-open')) return;
    var anchor = login.querySelector('[data-enq-open]');
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'staff-open'; b.className = 'enq-open';
    b.textContent = t('دخول الموظفين', 'Staff sign-in');
    b.style.marginTop = '8px';
    b.addEventListener('click', staffSignIn);
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling);
    else login.appendChild(b);
  }

  function staffSignIn() {
    var d = modal('<h3>' + t('دخول الموظفين', 'Staff sign-in') + '</h3>'
      + '<p>' + t('بريدك وكلمة السر التي أُرسلت إليك. الصلاحيات تأتي من السيرفر، لا من المتصفح.',
        'Your email and the password you were given. Your permissions come from the server, not the browser.') + '</p>'
      + '<label>' + t('البريد', 'Email') + '</label><input id="st-email" type="email" dir="ltr" autocomplete="username">'
      + '<label>' + t('كلمة السر', 'Password') + '</label><input id="st-pass" type="password" dir="ltr" autocomplete="current-password">'
      + '<label>' + t('كود الدعوة', 'Invite code') + '</label><input id="st-code" type="text" dir="ltr" autocomplete="off" placeholder="ABCD2345">'
      + '<div class="row"><button type="button" id="st-go">' + t('دخول', 'Sign in') + '</button>'
      + '<button type="button" class="ghost" id="st-cancel">' + t('إلغاء', 'Cancel') + '</button></div>'
      + '<div class="msg"></div>');
    d.querySelector('#st-cancel').addEventListener('click', function () { d.remove(); });
    d.querySelector('#st-go').addEventListener('click', function () {
      var email = (d.querySelector('#st-email').value || '').trim();
      var pass = d.querySelector('#st-pass').value || '';
      var code = (d.querySelector('#st-code').value || '').trim();
      if (!email || !pass) { msg(d, t('اكتب البريد وكلمة السر', 'Enter your email and password'), 'bad'); return; }
      if (!code) { msg(d, t('اكتب كود الدعوة الذي أرسله إليك صاحب المساحة', 'Enter the invite code the workspace owner sent you'), 'bad'); return; }
      msg(d, t('جارٍ الدخول…', 'Signing in…'), '');
      authReq('token?grant_type=password', { email: email, password: pass }).catch(function (e) {
        /* no account yet for an invited address: make one, then claim the invitation */
        if (!/invalid login credentials/i.test(e.message || '')) throw e;
        return authReq('signup', { email: email, password: pass });
      }).then(function (j) {
        adopt(j, email);
        return loadMe().then(function (m) { return m || claim(code); });
      }).then(function (m) {
        if (!m) {
          /* wrong code: no workspace access, so drop the session instead of leaving them half signed in */
          signOut(true);
          throw new Error(t('البريد أو الكود غير صحيحين. اتأكد من الاتنين مع صاحب المساحة.', 'That email and code do not match an invitation. Check both with the workspace owner.'));
        }
        applyUser();
        return pullAll().then(function () { location.reload(); });
      }).catch(function (e) {
        msg(d, e.message === 'Invalid login credentials' ? t('البريد أو كلمة السر غلط', 'Wrong email or password') : e.message, 'bad');
      });
    });
  }

  function signOut(silent) {
    s = null; save(null); me = null;
    try { store().remove('session'); } catch (e) {}
    if (!silent) location.reload();
  }

  /* ---------- owner: team panel ---------- */
  function addTeamButton() {
    var c = cloud();
    if (!c || !c.uid) return;
    ensureCss();
    if (document.getElementById('staff-team')) return;
    var b = document.createElement('button');
    b.id = 'staff-team'; b.type = 'button';
    b.textContent = t('الفريق', 'Team');
    b.addEventListener('click', teamPanel);
    document.body.appendChild(b);
  }

  function teamPanel() {
    var c = cloud();
    var d = modal('<h3>' + t('حسابات الفريق', 'Staff accounts') + '</h3>'
      + '<p>' + t('كل واحد بحسابه ودوره. السيرفر هو الذي يرفض التعديل غير المسموح.',
        'Each person gets an account and a role. The server is what refuses a change outside that role.') + '</p>'
      + '<div id="st-list">…</div>'
      + '<label>' + t('بريد الموظف', 'Staff email') + '</label><input id="stm-email" type="email" dir="ltr">'
      + '<label>' + t('الدور', 'Role') + '</label><select id="stm-role"><option value="staff">' + t('موظف', 'Staff') + '</option><option value="teacher">' + t('معلّم', 'Teacher') + '</option><option value="doctor">' + t('طبيب', 'Doctor') + '</option><option value="officer">' + t('موظف حكومي', 'Officer') + '</option><option value="sales">' + t('مبيعات', 'Sales') + '</option><option value="stock">' + t('أمين مخزن', 'Stock keeper') + '</option></select>'
      + '<label>' + t('الأقسام', 'Sections') + '</label><div class="chk">'
      + ['education', 'health', 'government', 'business'].map(function (x) {
        return '<label><input type="checkbox" value="' + x + '">' + x + '</label>';
      }).join('') + '</div>'
      + '<label><input type="checkbox" id="stm-edit" checked> ' + t('يقدر يعدّل', 'Can edit') + '</label>'
      + '<div class="row"><button type="button" id="stm-add">' + t('أضف', 'Add') + '</button>'
      + '<button type="button" class="ghost" id="stm-publish">' + t('انشر المساحة للفريق', 'Publish workspace to team') + '</button></div>'
      + '<div class="row" style="margin-top:8px"><button type="button" class="ghost" id="stm-history">' + t('السجل والاسترجاع', 'History & restore') + '</button></div>'
      + '<div class="msg"></div>');
    function refresh() {
      fetch(SB + '/rest/v1/madar_members?select=id,email,role,sectors,can_edit,member_id&owner_id=eq.' + encodeURIComponent(c.uid), {
        headers: { apikey: KEY, Authorization: 'Bearer ' + c.at }
      }).then(function (r) { return r.json(); }).then(function (rows) {
        var box = d.querySelector('#st-list');
        if (!Array.isArray(rows) || !rows.length) { box.innerHTML = '<div class="member"><small>' + t('لا أحد بعد.', 'Nobody yet.') + '</small></div>'; return; }
        box.innerHTML = '';
        rows.forEach(function (m) {
          var row = document.createElement('div'); row.className = 'member';
          row.innerHTML = '<span><b dir="ltr">' + m.email + '</b><br><small>' + m.role + ' · ' + (m.sectors || []).join(', ')
            + (m.can_edit ? '' : ' · ' + t('قراءة فقط', 'read only')) + (m.member_id ? '' : ' · ' + t('لم يدخل بعد', 'not signed in yet')) + '</small></span>';
          var re = document.createElement('button'); re.type = 'button'; re.className = 'ghost'; re.textContent = t('كود جديد', 'New code');
          re.style.flex = 'none'; re.style.padding = '6px 10px';
          re.addEventListener('click', function () {
            var code = genCode();
            sha256hex(code).then(function (hash) {
              return fetch(SB + '/rest/v1/madar_members?id=eq.' + encodeURIComponent(m.id), {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + c.at, Prefer: 'return=minimal' },
                body: JSON.stringify({ code_hash: hash, member_id: null })
              });
            }).then(function () { showCode(d, m.email, code); refresh(); })
              .catch(function () { msg(d, t('لا أستطيع إنشاء كود جديد', 'Could not make a new code'), 'bad'); });
          });
          var del = document.createElement('button'); del.type = 'button'; del.className = 'ghost'; del.textContent = t('احذف', 'Remove');
          del.style.flex = 'none'; del.style.padding = '6px 10px';
          del.addEventListener('click', function () {
            fetch(SB + '/rest/v1/madar_members?id=eq.' + encodeURIComponent(m.id), {
              method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + c.at }
            }).then(function () { refresh(); });
          });
          var acts = document.createElement('span'); acts.style.display = 'flex'; acts.style.gap = '6px'; acts.style.flex = 'none';
          acts.appendChild(re); acts.appendChild(del);
          row.appendChild(acts); box.appendChild(row);
        });
      }).catch(function () { d.querySelector('#st-list').textContent = t('لا أستطيع قراءة القائمة', 'Could not read the list'); });
    }
    refresh();
    d.querySelector('#stm-add').addEventListener('click', function () {
      var email = (d.querySelector('#stm-email').value || '').trim().toLowerCase();
      var role = d.querySelector('#stm-role').value;
      var sectors = Array.prototype.slice.call(d.querySelectorAll('.chk input:checked')).map(function (i) { return i.value; });
      var canEdit = d.querySelector('#stm-edit').checked;
      if (!email || !sectors.length) { msg(d, t('اكتب البريد واختار قسم واحد على الأقل', 'Enter an email and pick at least one section'), 'bad'); return; }
      var code = genCode();
      sha256hex(code).then(function (hash) {
        return fetch(SB + '/rest/v1/madar_members?on_conflict=owner_id,email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + c.at, Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify([{ owner_id: c.uid, email: email, role: role, sectors: sectors, can_edit: canEdit, code_hash: hash }])
        }).then(function (r) {
          if (!r.ok) return r.text().then(function (x) { throw new Error('HTTP ' + r.status + ' ' + x.slice(0, 120)); });
          msg(d, t('اتضاف. ابعتله الكود والبريد، وهو يدخل من «دخول الموظفين».', 'Added. Send them the code and their email; they sign in under Staff sign-in.'), 'ok');
          showCode(d, email, code);
          publishAll();
          refresh();
        });
      }).catch(function (e) { msg(d, e.message, 'bad'); });
    });
    d.querySelector('#stm-history').addEventListener('click', historyPanel);
    d.querySelector('#stm-publish').addEventListener('click', function () {
      publishAll().then(function () { msg(d, t('اتنشرت المساحة للفريق.', 'Workspace published to the team.'), 'ok'); });
    });
  }

  /* ---------- owner: who changed what, and restore ---------- */
  function describe(sum) {
    var parts = [];
    Object.keys(sum || {}).forEach(function (k) {
      var v = sum[k] || {}, bits = [];
      if (v.added) bits.push('+' + v.added);
      if (v.changed) bits.push('~' + v.changed);
      if (v.removed) bits.push('-' + v.removed);
      parts.push(k + (bits.length ? ' ' + bits.join(' ') : ''));
    });
    return parts.join(' · ') || '—';
  }
  function applyRestored(sector, data) {
    var S = store(), ks = S.keys(), pre = 'data.' + sector + '.';
    pulling = true;
    if (sector === '_meta') { if (data && data.settings) S.set('settings', data.settings); }
    else {
      ks.forEach(function (k) {
        if (k.indexOf(pre) === 0 && !(data && Object.prototype.hasOwnProperty.call(data, k.slice(pre.length)))) {
          /* emptied with set(), not remove(), so the owner's cloud copy is overwritten too and cannot bring it back */
          S.set(k, Array.isArray(S.get(k, null)) ? [] : null);
        }
      });
      Object.keys(data || {}).forEach(function (mod) { S.set(pre + mod, data[mod]); });
    }
    pulling = false;
  }
  function historyPanel() {
    var c = cloud(); if (!c || !c.uid) return;
    var d = modal('<h3>' + t('سجل التعديلات', 'Change history') + '</h3>'
      + '<p>' + t('من عدّل وماذا ومتى، مسجّل على السيرفر ولا يمكن لأحد حذفه. والاسترجاع يعيد القسم إلى حالته بعد هذا التعديل.',
        'Who changed what and when, recorded by the server and not removable by anyone. Restore puts the section back as it was after that change.') + '</p>'
      + '<div id="st-hist">…</div><div class="msg"></div>');
    var box = d.querySelector('#st-hist');
    fetch(SB + '/rest/v1/madar_audit?select=id,sector,actor_email,actor_role,action,summary,created_at&owner_id=eq.' + encodeURIComponent(c.uid) + '&order=id.desc&limit=60', {
      headers: { apikey: KEY, Authorization: 'Bearer ' + c.at }
    }).then(function (r) { return r.json(); }).then(function (rows) {
      box.textContent = '';
      if (!Array.isArray(rows) || !rows.length) { box.textContent = t('لا تعديلات مسجلة بعد.', 'No changes recorded yet.'); return; }
      rows.forEach(function (a) {
        var row = document.createElement('div'); row.className = 'member';
        var left = document.createElement('span');
        var b = document.createElement('b'); b.setAttribute('dir', 'ltr'); b.textContent = a.actor_email || '—';
        var sm = document.createElement('small');
        sm.textContent = (a.actor_role || '') + ' · ' + a.sector + ' · ' + a.action + ' · ' + describe(a.summary) + ' · ' + new Date(a.created_at).toLocaleString(ar() ? 'ar' : 'en');
        left.appendChild(b); left.appendChild(document.createElement('br')); left.appendChild(sm);
        var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ghost'; btn.textContent = t('استرجع', 'Restore');
        btn.style.flex = 'none'; btn.style.padding = '6px 10px';
        btn.addEventListener('click', function () {
          if (!window.confirm(t('ترجّع قسم ' + a.sector + ' لنسخة ' + new Date(a.created_at).toLocaleString('ar') + '؟ هيتسجل كتعديل جديد.', 'Restore ' + a.sector + ' to the version from ' + new Date(a.created_at).toLocaleString('en') + '? This is recorded as a new change.'))) return;
          fetch(SB + '/rest/v1/rpc/madar_restore_version', {
            method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + c.at },
            body: JSON.stringify({ p_id: a.id })
          }).then(function (r) { return r.ok ? r.json() : r.text().then(function (x) { throw new Error('HTTP ' + r.status + ' ' + x.slice(0, 100)); }); })
            .then(function (res) { applyRestored(res.sector, res.data); msg(d, t('اترجّع. استنى ثواني لحد ما يتزامن…', 'Restored. Syncing, one moment…'), 'ok'); setTimeout(function () { location.reload(); }, 3200); })
            .catch(function (e) { msg(d, e.message, 'bad'); });
        });
        row.appendChild(left); row.appendChild(btn); box.appendChild(row);
      });
    }).catch(function () { box.textContent = t('لا أستطيع قراءة السجل', 'Could not read the history'); });
  }

  function publishAll() {
    var c = cloud();
    if (!c || !c.uid) return Promise.resolve();
    var jobs = ['_meta', 'education', 'health', 'government', 'business'].map(function (sec) {
      var data = sec === '_meta' ? { settings: store().get('settings', null) } : sectorMap(sec);
      return fetch(SB + '/rest/v1/rpc/madar_save_sector', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + c.at },
        body: JSON.stringify({ p_owner: c.uid, p_sector: sec, p_data: data })
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
    });
    return Promise.all(jobs);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
