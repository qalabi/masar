/* مسار — قسم المسار المهني.
   النسخة الأولى بدون ذكاء اصطناعي: التقييم بقواعد ثابتة على ملفات المسارات.
   كل استدعاء لموديل لغة بعدين يمر من AI_EXPLAIN وحدها، وهي مقفولة هنا. */
(function () {
  'use strict';

  var D = window.MASAR_CAREER_DATA || { careers: [], questions: [] };
  function localiseData(o){ if(!o||typeof o!=='object') return; if(typeof o.en==='string'){ o.en = tr(o.en); } for(var k in o){ if(!Object.prototype.hasOwnProperty.call(o,k)) continue; if(typeof o[k]==='string' && /_en$/.test(k)) o[k]=tr(o[k]); else if(typeof o[k]==='object') localiseData(o[k]); } }
  var CAREERS = D.careers || [];
  var BY_ID = {};
  CAREERS.forEach(function (c) { BY_ID[c.id] = c; });

  var LS = {
    lang: 'masar.v2.lang',
    answers: 'masar.v2.career.answers',
    progress: 'masar.v2.career.progress',
    last: 'masar.v2.career.last',
    session: 'masar.career.session'
  };

  /* ---------- اللغة ---------- */
  var lang = 'ar';
  function isAr() { return lang === 'ar'; }
  function OV(){ try { var k = pathLang() || lang; return (window.MASAR_CAREER_I18N||{})[k]||{}; } catch(e){ return {}; } }
  function tr(en){ var o=OV(); return (o && o[en]) || en; }
  function T(ar, en) { return isAr() ? ar : tr(en); }
  function TF(key, vars){ var s=tr(key); for(var k in vars){ s=s.split('{'+k+'}').join(vars[k]); } return s; }

  function readJSON(k, fb) { try { var r = localStorage.getItem(k); return r === null ? fb : JSON.parse(r); } catch (e) { return fb; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* مسارات /xx/: اللغة مثبتة من المسار — career.js ما يقلبهاش */
  var PATH_LANGS = ['fr', 'es', 'de', 'pt', 'ru', 'zh', 'hi', 'id', 'tr', 'ur'];
  function pathLang() {
    var m = /\/([a-z]{2})\//.exec(location.pathname);
    return m && PATH_LANGS.indexOf(m[1]) !== -1 ? m[1] : null;
  }

  function applyLang(next, persist) {
    var forced = pathLang();
    lang = forced ? (forced === 'ar' ? 'ar' : 'en') : (next === 'en' ? 'en' : 'ar');
    var h = document.documentElement;
    h.setAttribute('data-lang', lang);
    /* الوسم يعلن اللغة الحقيقية للصفحة (fr/es/…)، والبلوك المعروض يبقى بلوك en المترجم */
    h.setAttribute('lang', forced || lang);
    var pageL = pathLang() || lang;
    h.setAttribute('dir', (pageL === 'ar' || pageL === 'ur') ? 'rtl' : 'ltr');
    if (persist && !forced) { try { localStorage.setItem(LS.lang, lang); } catch (e) {} }
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', (pathLang() ? false : (b.getAttribute('data-set-lang') === lang)) ? 'true' : 'false');
    });
    document.dispatchEvent(new CustomEvent('masar:lang'));
  }

  function detectLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') return q;
    var saved = null;
    try { saved = localStorage.getItem(LS.lang); } catch (e) {}
    if (saved === 'ar' || saved === 'en') return saved;
    var declared = document.documentElement.getAttribute('data-lang');
    if (declared === 'ar' || declared === 'en') return declared;
    return (navigator.language || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  }

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pct(x) { return Math.round(x * 100); }
  function num(n) { return String(n); }
  function bi(ar, en) { return '<span data-i18n-lang="ar">' + esc(ar) + '</span><span data-i18n-lang="en">' + esc(tr(en)) + '</span>'; }

  var TIER_AR = { core: 'أساسي', important: 'مهم', extra: 'إضافي' };
  var TIER_EN = { core: 'Core', important: 'Important', extra: 'Extra' };
  var TIER_W = { core: 3, important: 2, extra: 1 };

  /* ---------- التقييم ---------- */
  function probes(A) {
    /* soft = مهارات التعامل والتوثيق والتواصل، مبنية على إجابة «طريقة الشغل» */
    var soft = A.style === 'people' ? 3 : A.style === 'mix' ? 2 : 1;
    return { prog: +A.prog, db: +A.db, net: +A.net, design: +A.design, math: +A.math, soft: soft };
  }

  function hoursFit(hours, intensity) {
    if (hours >= 18) return 1;
    if (hours >= 12) return intensity <= 2 ? 1 : 0.9;
    if (hours >= 8) return intensity === 1 ? 1 : intensity === 2 ? 0.92 : 0.78;
    return intensity === 1 ? 1 : intensity === 2 ? 0.75 : 0.6;
  }

  function styleFit(career, work) {
    var traits = career.traits || {};
    var w = (D.traitByWork || {})[work] || { code: 0.5, people: 0.5, design: 0.5, data: 0.5 };
    var keys = ['code', 'people', 'design', 'data'], sum = 0;
    keys.forEach(function (k) { sum += Math.abs((traits[k] || 0) - (w[k] || 0)); });
    var shape = Math.max(0, 1 - sum / keys.length);
    /* نوع الشغل اللي اختاره (بناء/تحليل/تصميم/تشغيل/حماية/تأكيد) بيوزن المسار مباشرة */
    var aff = ((D.workAffinity || {})[work] || {})[career.id];
    if (aff == null) aff = 0.5;
    return shape * (0.4 + 0.6 * aff);
  }

  function missingFor(career, A) {
    var p = probes(A), out = [];
    career.skills.forEach(function (s) {
      var have = p[s.probe];
      if (have == null) return;
      if (have >= s.level) return;
      var gap = s.level - have;
      var weeks = s.tier === 'core' ? (gap >= 2 ? 3 : 2) : s.tier === 'important' ? (gap >= 2 ? 2 : 1) : 1;
      out.push({ skill: s, priority: s.tier, weeks: weeks, gap: gap });
    });
    out.sort(function (a, b) {
      var t = TIER_W[b.priority] - TIER_W[a.priority];
      return t !== 0 ? t : b.gap - a.gap;
    });
    return out;
  }

  function scoreCareer(career, A) {
    var p = probes(A), wsum = 0, got = 0;
    career.skills.forEach(function (s) {
      var w = TIER_W[s.tier] || 1;
      var have = p[s.probe] == null ? 0 : p[s.probe];
      wsum += w;
      got += w * Math.min(1, have / s.level);
    });
    var skills = wsum ? got / wsum : 0;
    var like = ((D.likeBonus || {})[A.like] || {})[career.id] || 0;
    var field = ((D.fieldBonus || {})[A.field] || {})[career.id] || 0;
    var interest = 0.6 * like + 0.4 * field;
    var style = styleFit(career, A.work);
    var hours = hoursFit(+A.hours, career.intensity || 2);
    var goal = (career.goal || {})[A.goal] || 0.5;
    var english = +A.english >= (career.english || 1) ? 1 : 0.72;

    var parts = [
      { k: 'skills', w: 0.34, v: skills },
      { k: 'interest', w: 0.25, v: interest },
      { k: 'style', w: 0.16, v: style },
      { k: 'goal', w: 0.10, v: goal },
      { k: 'hours', w: 0.10, v: hours },
      { k: 'english', w: 0.05, v: english }
    ];
    var fit = 0;
    parts.forEach(function (x) { fit += x.w * x.v; });

    return {
      career: career,
      fit: Math.round(fit * 100),
      parts: parts,
      missing: missingFor(career, A),
      answers: A
    };
  }

  function rankAll(A) {
    return CAREERS.map(function (c) { return scoreCareer(c, A); })
      .sort(function (a, b) { return b.fit - a.fit; });
  }

  /* ---------- الأسباب والأدلة ---------- */
  function answerText(qid, key) {
    var q = (D.questions || []).filter(function (x) { return x.id === qid; })[0];
    if (!q) return '';
    var o = q.opts.filter(function (x) { return x.k === String(key); })[0];
    return o ? (isAr() ? o.ar : o.en) : String(key);
  }

  function evidenceRows(R) {
    var A = R.answers, c = R.career, rows = [];
    var skillNames = c.skills.filter(function (s) { return s.tier === 'core'; }).map(function (s) { return isAr() ? s.ar : s.en; });

    rows.push({
      label: T('المهارات مقابل متطلبات المسار', 'Skills against the path'),
      answer: T('البرمجة: ', 'Programming: ') + answerText('prog', A.prog) + ' · ' +
              T('قواعد البيانات: ', 'Databases: ') + answerText('db', A.db) + ' · ' +
              T('الشبكات: ', 'Networks: ') + answerText('net', A.net) + ' · ' +
              T('التصميم: ', 'Design: ') + answerText('design', A.design),
      v: R.parts[0].v,
      note: T('تغطية المهارات الأساسية في المسار: ', 'Coverage of the path core skills: ') + skillNames.slice(0, 3).join('، ')
    });
    rows.push({
      label: T('الاهتمام', 'Interest'),
      answer: answerText('like', A.like) + ' · ' + answerText('work', A.work),
      v: R.parts[1].v,
      note: T('قارنّا ما تستمتع به ونوع العمل الذي وصفته بطبيعة المسار.', 'We compared what you enjoy and the work you described to what this path is.')
    });
    rows.push({
      label: T('طريقة الشغل', 'Work style'),
      answer: answerText('style', A.style),
      v: R.parts[2].v,
      note: T('هذا المسار أقرب إلى طريقتك في العمل.', 'How close this path is to how you like to work.')
    });
    rows.push({
      label: T('الهدف', 'Goal'),
      answer: answerText('goal', A.goal),
      v: R.parts[3].v,
      note: T('إلى أي مدى يخدم المسار الهدف الذي كتبته.', 'How well the path serves the goal you picked.')
    });
    rows.push({
      label: T('الوقت المتاح', 'Time available'),
      answer: T('حوالي ', 'About ') + num(A.hours) + T(' ساعة أسبوعيًا', ' hours a week'),
      v: R.parts[4].v,
      note: T('ضُبطت الخطة على هذا الوقت:  ', 'The plan is sized to this: ') + planWeeks(A) + T(' أسبوع.', ' weeks.')
    });
    rows.push({
      label: T('الإنجليزي', 'English'),
      answer: answerText('english', A.english),
      v: R.parts[5].v,
      note: T('مصادر المسار أغلبها إنجليزي.', 'Most sources on this path are in English.')
    });
    return rows;
  }

  function reasonsFor(R) {
    var A = R.answers, c = R.career, out = [];
    var core = c.skills.filter(function (s) { return s.tier === 'core'; });
    var covered = core.filter(function (s) { var p = probes(A)[s.probe]; return p != null && p >= s.level; }).length;
    if (R.parts[0].v >= 0.7) {
      out.push(isAr() ? ('مستواك الحالي يغطي ' + covered + ' من ' + core.length + ' مهارات أساسية في المسار ده (' + pct(R.parts[0].v) + '٪ من المتطلبات).')
                 : TF('Your current level covers {covered} of {core} core skills on this path ({pct}% of the requirements).', {covered: covered, core: core.length, pct: pct(R.parts[0].v)}));
    } else if (covered > 0) {
      out.push(isAr() ? ('عندك ' + covered + ' من ' + core.length + ' مهارات أساسية، والباقي داخل الخطة كأولوية.')
                 : TF('You already have {covered} of {core} core skills; the rest is first in the plan.', {covered: covered, core: core.length}));
    }
    if (R.parts[1].v >= 0.65) {
      out.push(isAr() ? ('اخترت «' + answerText('like', A.like) + '» كأكثر ما تستمتع به، وهذا أساس عمل المسار.')
                 : TF('You picked "{answer}" as what you enjoy most, which is the core of this path.', {answer: answerText('like', A.like)}));
    }
    if (R.parts[2].v >= 0.8) {
      out.push(isAr() ? ('طريقة شغلك «' + answerText('style', A.style) + '» قريبة من طبيعة المسار.')
                 : TF('Your work style, "{style}", matches the path.', {style: answerText('style', A.style)}));
    }
    if (R.parts[4].v >= 0.9) {
      out.push(isAr() ? ('الوقت الذي حددته (' + A.hours + ' ساعة أسبوعيًا) يكفي خطة من ' + planWeeks(A) + ' أسبوع.')
                 : TF('The time you set ({hours} hours a week) fits a {weeks}-week plan.', {hours: A.hours, weeks: planWeeks(A)}));
    }
    if (!out.length) {
      out.push(T('أقرب مسار من إجاباتك هو هذا، والفرق بينه وبين الذي يليه مكتوب أدناه في الأدلة.',
                 'This is the closest path to your answers; the gap to the next one is in the evidence below.'));
    }
    return out.slice(0, 3);
  }

  /* ---------- الخطة ---------- */
  function planWeeks(A) {
    var h = +A.hours, n = h >= 18 ? 8 : h >= 12 ? 9 : h >= 8 ? 10 : 12;
    if (A.learn === 'high') n -= 1;
    if (A.learn === 'low') n += 1;
    return Math.min(12, Math.max(8, n));
  }

  function buildPlan(R) {
    var A = R.answers, c = R.career, n = planWeeks(A);
    var coreMissing = R.missing.filter(function (m) { return m.priority === 'core'; }).slice(0, 4);
    var skillWeeks = Math.min(3, Math.ceil(coreMissing.length / 2));
    var plan = [], i;

    for (i = 0; i < skillWeeks; i++) {
      var pair = coreMissing.slice(i * 2, i * 2 + 2);
      if (!pair.length) break;
      var names = pair.map(function (m) { return isAr() ? m.skill.ar : m.skill.en; });
      plan.push({
        goal: T('أساسيات: ', 'Foundations: ') + names.join(isAr() ? ' و' : tr(' and ')),
        project: isAr() ? ('تمرين صغير: طبّق ' + names[0] + ' على مثال واحد صغير وسجّل ما تعلمته.')
                   : TF('Small drill: apply {skill} to one small example and write down what you learned.', {skill: names[0]})
      });
    }

    var projects = [];
    (c.stages || []).forEach(function (st) {
      (st.projects || []).forEach(function (p) { projects.push({ stage: st, p: p }); });
    });

    var remaining = n - plan.length;
    for (i = 0; i < remaining; i++) {
      if (i === remaining - 1) {
        plan.push({
          goal: T('مراجعة وتسليم', 'Review and ship'),
          project: T('راجع مشاريعك، واختر أقواها، واكتب README وقائمة المهارات التي تعلمتها.',
                     'Review your projects, pick the strongest, and write a README plus the list of skills you gained.')
        });
        break;
      }
      var item = projects[i % projects.length];
      plan.push({
        goal: T('المرحلة: ', 'Stage: ') + (isAr() ? item.stage.ar : item.stage.en),
        project: isAr() ? item.p.ar : item.p.en
      });
    }

    return plan.map(function (w, idx) { return { week: idx + 1, goal: w.goal, project: w.project }; });
  }

  function buildJSON(R) {
    return {
      career: isAr() ? R.career.ar : R.career.en,
      fit_score: R.fit,
      reasons: reasonsFor(R),
      missing_skills: R.missing.slice(0, 8).map(function (m) {
        return { skill: isAr() ? m.skill.ar : m.skill.en, priority: TIER_AR[m.priority], weeks: m.weeks };
      }),
      plan: buildPlan(R)
    };
  }

  /* ---------- طبقة الموديل (مقفولة) ---------- */
  /* المكان الوحيد اللي هيستدعي موديل لغة بعدين. لا مفتاح ولا استدعاء في النسخة الحالية:
     enabled=false بترجّع null، والشاشة بتكمل بالقواعد المكتوبة. */
  var AI_EXPLAIN = {
    enabled: false,
    endpoint: '',
    explain: function (payload) {
      if (!AI_EXPLAIN.enabled || !AI_EXPLAIN.endpoint) return null;
      return null; /* يُربط هنا فقط عند تفعيل المفتاح */
    }
  };

  /* ---------- الحفظ ---------- */
  var SB = 'https://looepytttvyowhtenmnp.supabase.co';
  var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';

  function session() { return readJSON(LS.session, null); }
  function setSession(s) { writeJSON(LS.session, s); }
  function signedIn() { var s = session(); return !!(s && s.at && s.uid); }

  function authPost(path, body) {
    return fetch(SB + '/auth/v1/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = JSON.parse(t); } catch (e) {}
        if (!r.ok) throw new Error((j && (j.msg || j.error_description || j.message)) || ('HTTP ' + r.status));
        return j;
      });
    });
  }

  function adopt(j, email) {
    if (!j || !j.access_token) throw new Error(T('الحساب اتعمل، بس محتاج تأكيد البريد.', 'Account created, but the email needs confirming.'));
    setSession({
      at: j.access_token, rt: j.refresh_token,
      exp: Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      uid: (j.user && j.user.id) || '', email: (j.user && j.user.email) || email || ''
    });
  }

  function fresh() {
    var s = session();
    if (!s) return Promise.reject(new Error(T('غير مسجل الدخول', 'Not signed in')));
    if (s.exp - Math.floor(Date.now() / 1000) > 90) return Promise.resolve(s);
    return authPost('token?grant_type=refresh_token', { refresh_token: s.rt }).then(function (j) {
      adopt(j, s.email); return session();
    }).catch(function (e) { setSession(null); throw e; });
  }

  function rest(path, opt) {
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
        if (!r.ok) return r.text().then(function (x) { throw new Error('HTTP ' + r.status + ' ' + x.slice(0, 120)); });
        return r.status === 204 ? null : r.json().catch(function () { return null; });
      });
    });
  }

  function saveCloud() {
    var s = session();
    if (!s) return Promise.resolve(false);
    var payload = {
      'masar.v2.career.progress': readJSON(LS.progress, {}),
      'masar.v2.career.last': readJSON(LS.last, null),
      'masar.v2.career.answers': readJSON(LS.answers, null)
    };
    return rest('madar_workspaces?select=data&user_id=eq.' + encodeURIComponent(s.uid)).then(function (rows) {
      var data = (rows && rows[0] && rows[0].data) || {};
      Object.keys(payload).forEach(function (k) { data[k] = payload[k]; });
      return rest('madar_workspaces?on_conflict=user_id', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=minimal',
        body: JSON.stringify([{ user_id: s.uid, data: data, updated_at: new Date().toISOString() }])
      });
    }).then(function () { return true; });
  }

  /* بنقرا نسخة الحساب الأول: التقدم اللي اتحفظ على جهاز تاني لازم يرجع هنا */
  function loadCloud() {
    var s = session();
    if (!s || !s.at || !s.uid) return Promise.resolve(false);
    return rest('madar_workspaces?select=data&user_id=eq.' + encodeURIComponent(s.uid)).then(function (rows) {
      var data = (rows && rows[0] && rows[0].data) || {};
      var changed = false;
      ['masar.v2.career.progress', 'masar.v2.career.last', 'masar.v2.career.answers'].forEach(function (k) {
        if (data[k] === undefined || data[k] === null) return;
        var local = readJSON(k, null);
        if (JSON.stringify(local) === JSON.stringify(data[k])) return;
        var remoteT = (data[k] && data[k].updated) || (data[k] && data[k].at) || '';
        var localT = (local && local.updated) || (local && local.at) || '';
        if (!local || String(remoteT) >= String(localT)) { writeJSON(k, data[k]); changed = true; }
      });
      return changed;
    }).catch(function () { return false; });
  }

  function applyLoaded() {
    var last = readJSON(LS.last, null);
    if (!last || !last.career) return;
    var ans = readJSON(LS.answers, null);
    if (!ans) return;
    state.answers = ans;
    try { state.ranked = rankAll(ans); } catch (e) { state.ranked = null; }
    if (state.ranked) renderResult();
  }

  /* ---------- التقدم ---------- */
  function progressOf(careerId) {
    var all = readJSON(LS.progress, {});
    return all[careerId] || { weeks: [] };
  }
  function setProgress(careerId, weeks) {
    var all = readJSON(LS.progress, {});
    all[careerId] = { weeks: weeks, updated: new Date().toISOString() };
    writeJSON(LS.progress, all);
  }

  /* ---------- العرض ---------- */
  var state = { answers: null, ranked: null, shown: 1 };

  function scoreRing(fit) {
    return '<div class="score" style="--p:' + fit + '"><b>' + fit + '%<small>' + T('توافق', 'fit') + '</small></b></div>';
  }

  function renderResult() {
    var box = document.getElementById('result-body');
    var sec = document.getElementById('result');
    if (!box || !state.ranked) return;
    var R = state.ranked[0];
    var full = signedIn();
    var html = '';

    html += '<div class="res-head"><div class="res-top">' + scoreRing(R.fit) +
      '<div class="res-title"><div class="tagline">' + T('أفضل مسار لك', 'Your best fit') + '</div>' +
      '<h2>' + esc(isAr() ? R.career.ar : R.career.en) + '</h2>' +
      '<p>' + esc(isAr() ? R.career.sum_ar : R.career.sum_en) + '</p></div></div>' +
      '<ul class="reasons">' + reasonsFor(R).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
      '</div>';

    if (!full) {
      html += '<div class="gate"><h3>' + T('الخطة الكاملة بعد التسجيل', 'The full plan comes after signing up') + '</h3>' +
        '<p>' + T('بلا حساب ترى أفضل مسار ونسبته وسببه. سجّل حسابًا ببريدك لتفتح: ترتيب أفضل ٣ مسارات، فجوة المهارات، خطة الأسابيع، حفظ التقدم، وإعادة الاختبار.',
                   'Without an account you see the best path, its score and the reason. Create an account with your email to unlock the top three, the skills gap, the weekly plan, progress saving and retesting.') + '</p>' +
        '<div class="auth" id="auth">' + authFormHTML() + '</div><div class="msg" id="auth-msg"></div></div>';
    } else {
      html += '<div class="panel-x"><h3>' + T('ترتيب المسارات', 'Path ranking') + '</h3><p class="sub">' +
        T('النسبة محسوبة من إجاباتك على ' + D.questions.length + ' سؤال بقواعد ثابتة، لا من موديل.', 'Scored from your answers to ' + D.questions.length + ' questions by fixed rules, not a model.') + '</p>' +
        '<ul class="ranked">' + state.ranked.slice(0, 3).map(function (r, i) {
          return '<li><span class="n">' + (i + 1) + '</span><span>' + esc(isAr() ? r.career.ar : r.career.en) + '</span>' +
            '<span class="bar"><i style="width:' + r.fit + '%"></i></span><span class="pct">' + r.fit + '%</span></li>';
        }).join('') + '</ul></div>';

      html += '<div class="panel-x" id="why"><h3>' + T('لماذا هذه النتيجة؟', 'Why this result?') + '</h3><p class="sub">' +
        T('كل جزء من النسبة، والإجابة التي جاءت به.', 'Every part of the score, and the answer that produced it.') + '</p>' +
        '<table class="ev"><thead><tr><th>' + T('الجزء', 'Part') + '</th><th>' + T('إجابتك', 'Your answer') + '</th><th>' + T('المساهمة', 'Contribution') + '</th></tr></thead><tbody>' +
        evidenceRows(R).map(function (row) {
          return '<tr><td><b>' + esc(row.label) + '</b><div class="small muted">' + esc(row.note) + '</div></td>' +
            '<td class="ans">' + esc(row.answer) + '</td>' +
            '<td><div class="bar"><i style="width:' + pct(row.v) + '%"></i></div><div class="small muted">' + pct(row.v) + '%</div></td></tr>';
        }).join('') + '</tbody></table></div>';

      if (R.missing.length) {
        html += '<div class="panel-x"><h3>' + T('فجوة المهارات', 'Skills gap') + '</h3><p class="sub">' +
          T('بس المهارات الناقصة من قائمة المسار نفسه، بأولوية وعدد أسابيع تقديري.', 'Only skills missing from this path\'s own list, with a priority and an estimated number of weeks.') + '</p>' +
          '<ul class="gap">' + R.missing.map(function (m) {
            return '<li><span>' + esc(isAr() ? m.skill.ar : m.skill.en) + '</span>' +
              '<span><span class="prio ' + m.priority + '">' + esc(isAr() ? TIER_AR[m.priority] : TIER_EN[m.priority]) + '</span> · ' +
              m.weeks + T(' أسبوع', ' wk') + '</span></li>';
          }).join('') + '</ul></div>';
      }

      var plan = buildPlan(R);
      var prog = progressOf(R.career.id);
      var done = plan.map(function (w, i) { return !!prog.weeks[i]; });
      var doneCount = done.filter(Boolean).length;
      var percent = plan.length ? Math.round(doneCount / plan.length * 100) : 0;
      var nextIdx = done.indexOf(false);

      html += '<div class="panel-x" id="plan"><h3>' + T('خطة ' + plan.length + ' أسبوع', plan.length + '-week plan') + '</h3><p class="sub">' +
        T('مظبوطة على ' + R.answers.hours + ' ساعة في الأسبوع. علّم على كل خطوة تخلصها.', 'Sized to ' + R.answers.hours + ' hours a week. Tick each step when you finish it.') + '</p>' +
        '<div class="progress"><span class="who">' + T('الإنجاز', 'Progress') + ': <b id="pct">' + percent + '%</b> (' + doneCount + '/' + plan.length + ')</span>' +
        '<span class="track"><i id="ptrack" style="width:' + percent + '%"></i></span></div>' +
        '<p class="nextstep" id="nextstep">' + (nextIdx === -1
          ? T('أكملت الخطة كلها. أعد الاختبار إن أردت أن ترى مسارًا آخر.', 'You finished the whole plan. Retest any time to compare another path.')
          : T('الخطوة الجاية: أسبوع ' + (nextIdx + 1) + ' — ' + plan[nextIdx].goal, 'Next step: week ' + (nextIdx + 1) + ' — ' + plan[nextIdx].goal)) + '</p>' +
        '<table class="plan"><thead><tr><th></th><th>' + T('الأسبوع', 'Week') + '</th><th>' + T('الهدف', 'Goal') + '</th><th>' + T('المشروع', 'Project') + '</th></tr></thead><tbody>' +
        plan.map(function (w, i) {
          return '<tr class="' + (done[i] ? 'done' : '') + '"><td><input type="checkbox" data-week="' + i + '"' + (done[i] ? ' checked' : '') + ' aria-label="' + esc(T('أسبوع ', 'week ') + (i + 1)) + '"></td>' +
            '<td class="wk">' + w.week + '</td><td>' + esc(w.goal) + '</td><td>' + esc(w.project) + '</td></tr>';
        }).join('') + '</tbody></table>' +
        '<div class="row-actions" style="margin-top:12px"><button class="btn btn-sm btn-ghost" type="button" id="retest">' + T('إعادة الاختبار', 'Retest') + '</button>' +
        '<span class="small muted" id="save-msg"></span></div></div>';

      var json = JSON.stringify(buildJSON(R), null, 2);
      html += '<div class="panel-x"><h3>' + T('النتيجة كـJSON', 'The result as JSON') + '</h3><p class="sub">' +
        T('نفس الشكل الثابت: career وfit_score وreasons وmissing_skills وplan.', 'The fixed shape: career, fit_score, reasons, missing_skills, plan.') + '</p>' +
        '<div class="jsonbox"><button class="copy" type="button" id="copy">' + T('انسخ', 'Copy') + '</button><pre id="json" dir="ltr">' + esc(json) + '</pre></div></div>';
    }

    html += '<p class="note">' + T('الخطة إرشادية وليست ضمانًا وظيفيًا، ولا توصيات دينية أو نفسية أو مالية.', 'The plan is guidance, not a job guarantee. No religious, psychological or financial advice.') + '</p>';

    box.innerHTML = html;
    sec.hidden = false;
    bindResult(R);
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function authFormHTML() {
    return '<div class="field"><label for="a-mail">' + T('البريد الإلكتروني', 'Email') + '</label>' +
      '<input id="a-mail" type="email" autocomplete="email" dir="ltr"></div>' +
      '<div class="field"><label for="a-pass">' + T('كلمة السر', 'Password') + '</label>' +
      '<input id="a-pass" type="password" autocomplete="current-password" minlength="6" dir="ltr"></div>' +
      '<div class="row"><button class="btn btn-primary" type="button" id="a-in">' + T('دخول', 'Sign in') + '</button>' +
      '<button class="btn btn-ghost" type="button" id="a-up">' + T('حساب جديد', 'Create account') + '</button></div>';
  }

  function bindResult(R) {
    var copy = document.getElementById('copy');
    if (copy) {
      copy.addEventListener('click', function () {
        var text = document.getElementById('json').textContent;
        var done = function () {
          copy.textContent = T('اتنسخ', 'Copied'); copy.classList.add('ok');
          setTimeout(function () { copy.textContent = T('انسخ', 'Copy'); copy.classList.remove('ok'); }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        } else fallbackCopy(text, done);
      });
    }

    var retest = document.getElementById('retest');
    if (retest) retest.addEventListener('click', function () {
      var f = document.getElementById('career-form');
      f.reset();
      state.ranked = null;
      document.getElementById('result').hidden = true;
      document.getElementById('test').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    var boxes = document.querySelectorAll('.plan input[type=checkbox]');
    boxes.forEach(function (b) {
      b.addEventListener('change', function () {
        var plan = buildPlan(R);
        var prog = progressOf(R.career.id);
        var weeks = plan.map(function (w, i) { return !!prog.weeks[i]; });
        weeks[+b.dataset.week] = b.checked;
        setProgress(R.career.id, weeks);
        var doneCount = weeks.filter(Boolean).length;
        var percent = Math.round(doneCount / plan.length * 100);
        document.getElementById('pct').textContent = percent + '%';
        document.getElementById('ptrack').style.width = percent + '%';
        var nextIdx = weeks.indexOf(false);
        document.getElementById('nextstep').textContent = nextIdx === -1
          ? T('أكملت الخطة كلها. أعد الاختبار إن أردت أن ترى مسارًا آخر.', 'You finished the whole plan. Retest any time to compare another path.')
          : T('الخطوة الجاية: أسبوع ' + (nextIdx + 1) + ' — ' + plan[nextIdx].goal, 'Next step: week ' + (nextIdx + 1) + ' — ' + plan[nextIdx].goal);
        b.closest('tr').classList.toggle('done', b.checked);
        var m = document.getElementById('save-msg');
        if (!signedIn()) { if (m) m.textContent = T('حُفظ على الجهاز. سجّل دخول ليُحفظ في حسابك.', 'Saved on this device. Sign in to keep it in your account.'); return; }
        saveCloud().then(function () { if (m) m.textContent = T('حُفظ في حسابك.', 'Saved to your account.'); })
          .catch(function () { if (m) m.textContent = T('الحفظ في الحساب فشل. محفوظ على الجهاز.', 'Account save failed. Kept on this device.'); });
      });
    });

    var inBtn = document.getElementById('a-in'), upBtn = document.getElementById('a-up');
    if (inBtn) inBtn.addEventListener('click', function () { doAuth('in'); });
    if (upBtn) upBtn.addEventListener('click', function () { doAuth('up'); });
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  function doAuth(mode) {
    var mail = (document.getElementById('a-mail') || {}).value || '';
    var pass = (document.getElementById('a-pass') || {}).value || '';
    var msg = document.getElementById('auth-msg');
    if (!mail || pass.length < 6) {
      if (msg) { msg.className = 'msg bad'; msg.textContent = T('اكتب بريد صحيح وكلمة سر ٦ حروف على الأقل.', 'Enter a valid email and a password of at least 6 characters.'); }
      return;
    }
    if (msg) { msg.className = 'msg'; msg.textContent = T('لحظة…', 'One moment…'); }
    var p = mode === 'up'
      ? authPost('signup', { email: mail, password: pass })
      : authPost('token?grant_type=password', { email: mail, password: pass });
    p.then(function (j) { adopt(j, mail); return loadCloud(); })
      .then(function (changed) { if (changed) applyLoaded(); return saveCloud(); })
      .then(function () { renderResult(); })
      .catch(function (e) {
        if (msg) { msg.className = 'msg bad'; msg.textContent = e.message || T('حصل خطأ', 'Something went wrong'); }
      });
  }

  /* ---------- قراءة الإجابات ---------- */
  function readAnswers() {
    var f = document.getElementById('career-form');
    var A = {}, missing = [];
    (D.questions || []).forEach(function (q) {
      var el = f.querySelector('input[name="' + q.id + '"]:checked');
      if (!el) missing.push(q);
      else A[q.id] = el.value;
    });
    return { A: A, missing: missing };
  }

  function run() {
    var r = readAnswers();
    var msg = document.getElementById('form-msg');
    if (r.missing.length) {
      if (msg) { msg.className = 'form-msg'; msg.textContent = T('جاوب كل الأسئلة (' + r.missing.length + ' فاضل).', 'Answer every question (' + r.missing.length + ' left).'); }
      var first = document.querySelector('input[name="' + r.missing[0].id + '"]');
      if (first) first.closest('fieldset').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (msg) { msg.className = 'form-msg ok'; msg.textContent = T('تم.', 'Done.'); }
    state.answers = r.A;
    state.ranked = rankAll(r.A);
    writeJSON(LS.answers, r.A);
    var top = state.ranked[0];
    writeJSON(LS.last, {
      at: new Date().toISOString(),
      career: top.career.id,
      fit: top.fit,
      top3: state.ranked.slice(0, 3).map(function (x) { return { id: x.career.id, fit: x.fit }; })
    });
    if (signedIn()) saveCloud().catch(function () {});
    renderResult();
  }

  /* ---------- التشغيل ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    applyLang(detectLang(), false);
    localiseData(D);
    TIER_EN.core = tr('Core'); TIER_EN.important = tr('Important'); TIER_EN.extra = tr('Extra');
    if (signedIn()) loadCloud().then(function (changed) { if (changed) applyLoaded(); }).catch(function () {});
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.addEventListener('click', function () { applyLang(b.getAttribute('data-set-lang'), true); if (state.ranked) renderResult(); });
    });
    document.addEventListener('masar:lang', function () { if (state.ranked) renderResult(); });

    /* زرار إعادة الاختبار بيتعاد رسمه مع كل نتيجة، فالتفويض هنا بيضمن إنه يشتغل دايمًا */
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('#retest') : null;
      if (!b) return;
      var f = document.getElementById('career-form');
      if (f) {
        /* الحاوية مش <form> حقيقي، فـreset مش موجودة دايمًا: نصفّر الحقول بأنفسنا */
        if (typeof f.reset === 'function') f.reset();
        else {
          Array.prototype.forEach.call(f.querySelectorAll('input[type=radio], input[type=checkbox]'), function (i) { i.checked = false; });
          Array.prototype.forEach.call(f.querySelectorAll('input[type=text], input[type=number], textarea'), function (i) { i.value = ''; });
        }
      }
      state.ranked = null;
      var res = document.getElementById('result');
      if (res) res.hidden = true;
      var t = document.getElementById('test');
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    var form = document.getElementById('career-form');
    if (form) {
      form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
      form.addEventListener('reset', function () {
        var msg = document.getElementById('form-msg');
        if (msg) { msg.className = 'form-msg'; msg.textContent = ''; }
      });
    }

    var saved = readJSON(LS.answers, null);
    if (saved && form) {
      Object.keys(saved).forEach(function (k) {
        var el = form.querySelector('input[name="' + k + '"][value="' + saved[k] + '"]');
        if (el) el.checked = true;
      });
    }
    document.documentElement.classList.add('career-ready');
  });

  window.MasarCareer = { rank: rankAll, score: scoreCareer, plan: buildPlan, json: buildJSON, ai: AI_EXPLAIN };
})();
