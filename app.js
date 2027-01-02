/* Masar — shared core: data layer, language, accounts, routing, UI, export.
   Everything runs in the browser. The store is the single data layer every
   section reads and writes; swapping it for a remote account service later
   means replacing the four store methods only. */

(function () {
  'use strict';

  var PREFIX = 'masar.v2.';

  var store = {
    get: function (key, fallback) {
      try { var raw = localStorage.getItem(PREFIX + key); return raw === null ? fallback : JSON.parse(raw); }
      catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (e) { toast('Storage is full or blocked', 'bad'); return false; }
    },
    remove: function (key) { try { localStorage.removeItem(PREFIX + key); } catch (e) {} },
    keys: function () {
      var out = [];
      try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0) out.push(k.slice(PREFIX.length)); } } catch (e) {}
      return out;
    },
    wipe: function () { store.keys().forEach(function (k) { store.remove(k); }); }
  };

  /* ---------------- language ---------------- */

  var lang = 'en';

  var DICT = {
    app: { en: 'Masar', ar: 'مسار' },
    tagline: { en: 'One system for every institution', ar: 'نظام واحد لكل مؤسسة' },
    signIn: { en: 'Sign in', ar: 'تسجيل الدخول' },
    signOut: { en: 'Sign out', ar: 'خروج' },
    createAccount: { en: 'Create the workspace', ar: 'أنشئ مساحة العمل' },
    newWorkspace: { en: 'New workspace', ar: 'مساحة عمل جديدة' },
    existingUser: { en: 'Sign in to this workspace', ar: 'الدخول إلى مساحة العمل' },
    institution: { en: 'Institution name', ar: 'اسم المؤسسة' },
    yourName: { en: 'Your name', ar: 'اسمك' },
    accessCode: { en: 'Access code (4–8 digits)', ar: 'رمز الدخول (4–8 أرقام)' },
    code: { en: 'Access code', ar: 'رمز الدخول' },
    wrongCode: { en: 'That code does not match.', ar: 'الرمز غير مطابق.' },
    pickUser: { en: 'Choose your name', ar: 'اختر اسمك' },
    dashboard: { en: 'Dashboard', ar: 'النظرة العامة' },
    records: { en: 'Records', ar: 'السجلات' },
    reports: { en: 'Reports', ar: 'التقارير' },
    settings: { en: 'Settings', ar: 'الإعدادات' },
    users: { en: 'Users and roles', ar: 'المستخدمون والأدوار' },
    workspace: { en: 'Workspace', ar: 'مساحة العمل' },
    search: { en: 'Search everything', ar: 'ابحث في كل شيء' },
    searchEmpty: { en: 'Type at least two letters.', ar: 'اكتب حرفين على الأقل.' },
    noResults: { en: 'Nothing matches that.', ar: 'لا يوجد ما يطابق ذلك.' },
    add: { en: 'Add', ar: 'إضافة' },
    edit: { en: 'Edit', ar: 'تعديل' },
    save: { en: 'Save', ar: 'حفظ' },
    cancel: { en: 'Cancel', ar: 'إلغاء' },
    delete: { en: 'Delete', ar: 'حذف' },
    confirmDelete: { en: 'Delete this record? This cannot be undone.', ar: 'حذف هذا السجل؟ لا يمكن التراجع.' },
    saved: { en: 'Saved', ar: 'تم الحفظ' },
    deleted: { en: 'Deleted', ar: 'تم الحذف' },
    emptyTitle: { en: 'Nothing here yet', ar: 'لا يوجد شيء بعد' },
    emptyBody: { en: 'Add the first record with the button above.', ar: 'أضف أول سجل بالزر أعلاه.' },
    exportCsv: { en: 'Export Excel (CSV)', ar: 'تصدير Excel (CSV)' },
    exportXls: { en: 'Export Excel (.xls)', ar: 'تصدير Excel (.xls)' },
    exportPdf: { en: 'Print / PDF', ar: 'طباعة / PDF' },
    print: { en: 'Print', ar: 'طباعة' },
    recent: { en: 'Recently opened', ar: 'آخر ما فتحته' },
    recentClear: { en: 'Clear', ar: 'مسح' },
    searchShortcut: { en: 'Search (Ctrl+K)', ar: 'بحث (Ctrl+K)' },
    showing: { en: 'Showing', ar: 'المعروض' },
    of: { en: 'of', ar: 'من' },
    all: { en: 'All', ar: 'الكل' },
    filter: { en: 'Filter', ar: 'تصفية' },
    from: { en: 'From', ar: 'من' },
    to: { en: 'To', ar: 'إلى' },
    total: { en: 'Total', ar: 'الإجمالي' },
    count: { en: 'Records', ar: 'عدد السجلات' },
    actions: { en: 'Actions', ar: 'إجراءات' },
    required: { en: 'Fill the required fields', ar: 'أكمل الحقول المطلوبة' },
    noAccess: { en: 'Your role does not open this section.', ar: 'دورك لا يفتح هذا القسم.' },
    role: { en: 'Role', ar: 'الدور' },
    sections: { en: 'Sections', ar: 'الأقسام' },
    addUser: { en: 'Add a user', ar: 'إضافة مستخدم' },
    lastActive: { en: 'Last activity', ar: 'آخر نشاط' },
    deviceOnly: { en: 'This workspace is stored in this browser on this device. Sign in to cloud sync to keep it in your account and open it on your other devices.', ar: 'مساحة العمل محفوظة في هذا المتصفح على هذا الجهاز. سجّل الدخول للمزامنة السحابية لتحتفظ بها في حسابك وتفتحها على أجهزتك الأخرى.' },
    localNote: { en: 'Sign-in protects the interface, not the data: anyone with this browser profile can read the stored records. Keep it on a managed device.', ar: 'تسجيل الدخول يحمي الواجهة لا البيانات: أي شخص يستخدم ملف المتصفح هذا يمكنه قراءة السجلات المحفوظة. احتفظ به على جهاز مُدار.' },
    demo: { en: 'Fill with sample data', ar: 'تعبئة ببيانات تجريبية' },
    sampleDone: { en: 'Sample data added', ar: 'أُضيفت بيانات تجريبية' },
    currency: { en: 'Currency symbol', ar: 'رمز العملة' },
    term: { en: 'Current term', ar: 'الفصل الحالي' },
    savedSettings: { en: 'Settings saved', ar: 'تم حفظ الإعدادات' },
    clearAll: { en: 'Erase all data', ar: 'مسح كل البيانات' },
    clearConfirm: { en: 'Erase every record and user in this browser? This cannot be undone.', ar: 'مسح كل السجلات والمستخدمين في هذا المتصفح؟ لا يمكن التراجع.' },
    cleared: { en: 'Workspace erased', ar: 'تم مسح مساحة العمل' },
    open: { en: 'Open', ar: 'فتح' },
    details: { en: 'Details', ar: 'التفاصيل' },
    today: { en: 'Today', ar: 'اليوم' },
    upcoming: { en: 'Upcoming', ar: 'القادم' },
    overdue: { en: 'Overdue', ar: 'متأخر' },
    status: { en: 'Status', ar: 'الحالة' },
    name: { en: 'Name', ar: 'الاسم' },
    date: { en: 'Date', ar: 'التاريخ' },
    amount: { en: 'Amount', ar: 'المبلغ' },
    notes: { en: 'Notes', ar: 'ملاحظات' },
    roleNote: { en: 'Roles decide which modules a person can open and edit. The owner always sees everything.', ar: 'الأدوار تحدد الوحدات التي يفتحها الشخص ويعدّلها. المالك يرى كل شيء دائمًا.' },
    menu: { en: 'Menu', ar: 'القائمة' },
    backHome: { en: 'Back to dashboard', ar: 'رجوع إلى النظرة العامة' },
    quickAdd: { en: 'Quick add', ar: 'إضافة سريعة' },
    module: { en: 'Module', ar: 'الوحدة' }
  };

  function t(key) {
    var e = DICT[key];
    if (!e) return key;
    return e[lang] || e.en;
  }

  var PAGE_LANGS = ['fr', 'es', 'de', 'pt', 'ru', 'zh', 'hi', 'id', 'tr', 'ur'];
  /* مسارات /xx/: اللغة مثبتة من المسار، ومحدش يقدر يغيّرها */
  function pathLang() {
    var m = /\/([a-z]{2})\//.exec(location.pathname);
    return m && PAGE_LANGS.indexOf(m[1]) !== -1 ? m[1] : null;
  }
  window.MASAR_PATH_LANG = pathLang;

  function applyLang(next, persist) {
    var forced = pathLang();
    lang = forced || (next === 'ar' ? 'ar' : 'en');
    var html = document.documentElement;
    html.setAttribute('data-lang', lang);
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    if (persist && !forced) store.set('lang', lang);
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === lang ? 'true' : 'false');
    });
    document.dispatchEvent(new CustomEvent('masar:lang'));
  }

  function detectLang() {
    var forced0 = pathLang();
    if (forced0) return forced0;
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') return q;
    var saved = store.get('lang', null);
    if (saved === 'ar' || saved === 'en') return saved;
    var declared = document.documentElement.getAttribute('data-lang');
    if (declared === 'ar' || declared === 'en') return declared;
    return (navigator.language || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  }

  /* ---------------- DOM helpers ---------------- */

  function h(tag, attrs) {
    var node = document.createElement(tag);
    var kids = Array.prototype.slice.call(arguments, 2);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'dataset') Object.keys(v).forEach(function (d) { node.dataset[d] = v[d]; });
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else if (v === true) node.setAttribute(k, '');
        else node.setAttribute(k, v);
      });
    }
    kids.flat().forEach(function (k) {
      if (k === null || k === undefined || k === false) return;
      node.appendChild(typeof k === 'string' || typeof k === 'number' ? document.createTextNode(String(k)) : k);
    });
    return node;
  }

  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }

  function toast(msg, kind) {
    var wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = h('div', { class: 'toast-wrap' }); document.body.appendChild(wrap); }
    var item = h('div', { class: 'toast' + (kind ? ' ' + kind : ''), text: msg });
    wrap.appendChild(item);
    setTimeout(function () { item.remove(); }, 2600);
  }

  function modal(opts) {
    var backdrop = h('div', { class: 'modal-backdrop' });
    var body = h('div', { class: 'modal-body' });
    var foot = h('div', { class: 'modal-foot' });
    var head = h('div', { class: 'modal-head' },
      h('h2', { text: opts.title || '' }),
      h('button', { class: 'close-x', type: 'button', 'aria-label': 'Close', text: '×', onclick: close })
    );
    var box = h('div', { class: 'modal' }, head, body, foot);
    backdrop.appendChild(box);

    function close() { backdrop.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    backdrop.addEventListener('mousedown', function (e) { if (e.target === backdrop) close(); });

    document.body.appendChild(backdrop);
    if (opts.body) body.appendChild(opts.body);
    (opts.buttons || []).forEach(function (b) {
      foot.appendChild(h('button', {
        class: 'btn ' + (b.kind === 'primary' ? 'btn-primary' : b.kind === 'danger' ? 'btn-accent' : 'btn-ghost'),
        type: 'button', text: b.label,
        onclick: function () { if (!b.onClick || b.onClick() !== false) close(); }
      }));
    });
    if (!opts.buttons) foot.remove();
    return { close: close, body: body, foot: foot, box: box };
  }

  /* ---------------- formatting ---------------- */

  function num(v, d) {
    var n = Number(v);
    if (!isFinite(n)) return '—';
    return n.toLocaleString('en-US', { minimumFractionDigits: d === undefined ? 0 : d, maximumFractionDigits: d === undefined ? 2 : d });
  }
  function money(v) {
    var s = settings().currency || '$';
    var n = Number(v);
    if (!isFinite(n)) return '—';
    return s + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function fmtDate(iso) {
    if (!iso) return '—';
    var p = String(iso).split('-');
    if (p.length !== 3) return iso;
    var months = lang === 'ar'
      ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return Number(p[2]) + ' ' + months[Number(p[1]) - 1] + ' ' + p[0];
  }
  function settings() { return store.get('settings', { institution: '', currency: '$', term: '' }); }

  function uid(prefix) { return (prefix || 'r') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------------- accounts ---------------- */

  function hash(text) {
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode('masar::' + text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      });
    }
    var hv = 0;
    for (var i = 0; i < text.length; i++) hv = (hv * 31 + text.charCodeAt(i)) | 0;
    return Promise.resolve('w' + hv);
  }

  function users() { return store.get('users', []); }
  function setUsers(list) { store.set('users', list); }
  function currentUser() {
    var s = store.get('session', null);
    if (!s) return null;
    return users().filter(function (u) { return u.id === s.userId && u.active !== false; })[0] || null;
  }
  function signIn(userId, code) {
    var u = users().filter(function (x) { return x.id === userId; })[0];
    if (!u) return Promise.resolve(false);
    return hash(code).then(function (hsh) {
      if (hsh !== u.code) return false;
      store.set('session', { userId: u.id, at: new Date().toISOString() });
      return true;
    });
  }
  function createWorkspace(data) {
    return hash(data.code).then(function (hsh) {
      var owner = {
        id: uid('u'), name: data.name, role: 'owner', code: hsh,
        sectors: ['education', 'health', 'government', 'business'], active: true,
        createdAt: new Date().toISOString()
      };
      setUsers([owner]);
      store.set('settings', { institution: data.institution, currency: data.currency || '$', term: '' });
      store.set('session', { userId: owner.id, at: new Date().toISOString() });
      return owner;
    });
  }
  function addUser(data) {
    return hash(data.code).then(function (hsh) {
      var list = users();
      var u = {
        id: uid('u'), name: data.name, role: data.role || 'member',
        roles: data.roles || {}, sectors: Object.keys(data.roles || {}),
        code: hsh, active: true, createdAt: new Date().toISOString()
      };
      list.push(u);
      setUsers(list);
      return u;
    });
  }
  function signOut() { store.remove('session'); }

  /* ---------------- export ---------------- */

  function download(filename, mime, content) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function csvCell(v) {
    var s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function exportCsv(filename, headers, rows) {
    var lines = [headers.map(csvCell).join(',')];
    rows.forEach(function (r) { lines.push(r.map(csvCell).join(',')); });
    download(filename, 'text/csv;charset=utf-8', '\uFEFF' + lines.join('\r\n'));
  }

  function exportXls(filename, title, headers, rows) {
    var esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var html = '<html><head><meta charset="utf-8"><title>' + esc(title) + '</title></head><body dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">';
    html += '<h2>' + esc(title) + '</h2><table border="1"><thead><tr>';
    headers.forEach(function (x) { html += '<th>' + esc(x) + '</th>'; });
    html += '</tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr>';
      r.forEach(function (c) { html += '<td>' + esc(c) + '</td>'; });
      html += '</tr>';
    });
    html += '</tbody></table></body></html>';
    download(filename, 'application/vnd.ms-excel;charset=utf-8', '\uFEFF' + html);
  }

  function printSection(title) {
    document.body.classList.add('printing');
    var old = document.title;
    document.title = title || old;
    window.print();
    setTimeout(function () { document.body.classList.remove('printing'); document.title = old; }, 400);
  }

  /* ---------------- router ---------------- */

  var routes = [];
  function route(pattern, handler) { routes.push({ pattern: pattern, handler: handler }); }

  function parseHash() {
    var raw = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = raw.split('/').filter(Boolean);
    return parts;
  }

  function navigate(path) {
    if (location.hash === '#' + path) render();
    else location.hash = '#' + path;
  }

  function render() {
    var parts = parseHash();
    document.dispatchEvent(new CustomEvent('masar:route', { detail: { parts: parts } }));
    var app = document.getElementById('view');
    if (!app) return;
    if (!currentUser()) { document.dispatchEvent(new CustomEvent('masar:needsignin')); return; }
    for (var i = 0; i < routes.length; i++) {
      var m = routes[i];
      if (m.pattern.length === parts.length && m.pattern.every(function (p, idx) { return p === '*' || p === parts[idx]; })) {
        clear(app);
        m.handler(parts, app);
        window.scrollTo(0, 0);
        document.querySelectorAll('.side-nav a').forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + location.hash.replace(/^#/, ''));
        });
        return;
      }
    }
    clear(app);
    app.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('p', { text: lang === 'ar' ? 'الصفحة غير موجودة.' : 'Page not found.' }),
      h('a', { class: 'btn btn-ghost', href: '#/', text: t('backHome') })
    )));
  }

  window.addEventListener('hashchange', render);

  window.Masar = {
    store: store, t: t, get lang() { return lang; }, setLang: function (l) { applyLang(l, true); },
    h: h, clear: clear, toast: toast, modal: modal, num: num, money: money, fmtDate: fmtDate,
    todayISO: todayISO, uid: uid, settings: settings,
    users: users, currentUser: currentUser, signIn: signIn, signOut: signOut,
    createWorkspace: createWorkspace, addUser: addUser, setUsers: setUsers,
    exportCsv: exportCsv, exportXls: exportXls, printSection: printSection, download: download,
    route: route, render: render, navigate: navigate
  };

  applyLang(detectLang(), false);
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-set-lang]') : null;
    if (b) { e.preventDefault(); applyLang(b.getAttribute('data-set-lang'), true); }
  });
})();
/* Masar — grading maths: bands, conversions, GPA, class statistics, curves.
   Pure functions, no DOM. Used by the education section and its reports. */

(function () {
  'use strict';

  var LETTERS = [
    { g: 'A+', min: 97, pts: 4.0 }, { g: 'A', min: 93, pts: 4.0 }, { g: 'A-', min: 90, pts: 3.7 },
    { g: 'B+', min: 87, pts: 3.3 }, { g: 'B', min: 83, pts: 3.0 }, { g: 'B-', min: 80, pts: 2.7 },
    { g: 'C+', min: 77, pts: 2.3 }, { g: 'C', min: 73, pts: 2.0 }, { g: 'C-', min: 70, pts: 1.7 },
    { g: 'D+', min: 67, pts: 1.3 }, { g: 'D', min: 63, pts: 1.0 }, { g: 'D-', min: 60, pts: 0.7 },
    { g: 'F', min: 0, pts: 0.0 }
  ];
  var GERMAN = [
    { g: '1.0', min: 95 }, { g: '1.3', min: 90 }, { g: '1.7', min: 85 }, { g: '2.0', min: 80 },
    { g: '2.3', min: 75 }, { g: '2.7', min: 70 }, { g: '3.0', min: 65 }, { g: '3.3', min: 60 },
    { g: '3.7', min: 55 }, { g: '4.0', min: 50 }, { g: '5.0', min: 30 }, { g: '6.0', min: 0 }
  ];
  var UK = [{ g: 'First', min: 70 }, { g: '2:1', min: 60 }, { g: '2:2', min: 50 }, { g: 'Third', min: 40 }, { g: 'Fail', min: 0 }];

  function bandOf(list, p) {
    for (var i = 0; i < list.length; i++) if (p >= list[i].min) return { band: list[i], idx: i };
    return { band: list[list.length - 1], idx: list.length - 1 };
  }
  function bandRange(list, idx) { return [list[idx].min, idx === 0 ? 100 : list[idx - 1].min]; }

  function letterFor(pct) { return bandOf(LETTERS, pct).band; }
  function gpa4For(pct) { return letterFor(pct).pts; }

  function parseGrade(raw) {
    if (raw === null || raw === undefined) return null;
    var s = String(raw).trim().replace(/[−–]/g, '-').toUpperCase();
    if (!s) return null;
    for (var i = 0; i < LETTERS.length; i++) {
      if (LETTERS[i].g.toUpperCase() === s) {
        var r = bandRange(LETTERS, i);
        return { pts: LETTERS[i].pts, pct: (r[0] + r[1]) / 2, letter: LETTERS[i].g };
      }
    }
    var n = Number(s.replace('%', ''));
    if (!isFinite(n)) return null;
    if (n > 5) {
      var pct = Math.max(0, Math.min(100, n));
      var b = letterFor(pct);
      return { pts: b.pts, pct: pct, letter: b.g };
    }
    var gpa = Math.max(0, Math.min(4, n));
    var best = LETTERS[0], diff = Infinity;
    for (var j = 0; j < LETTERS.length; j++) {
      var d = Math.abs(LETTERS[j].pts - gpa);
      if (d < diff) { diff = d; best = LETTERS[j]; }
    }
    var rr = bandRange(LETTERS, LETTERS.indexOf(best));
    return { pts: gpa, pct: (rr[0] + rr[1]) / 2, letter: best.g };
  }

  /* conversion: a percentage range read into every system */
  var SYSTEMS = {
    percent: { label: { en: 'Percentage', ar: 'النسبة المئوية' }, write: function (r) { return { value: r[0].toFixed(1) + '%', range: r[1] - r[0] > 0.05 ? r[0].toFixed(1) + '–' + r[1].toFixed(1) + '%' : '—' }; } },
    letter: { label: { en: 'Letter', ar: 'التقدير' }, write: function (r) {
      var a = bandOf(LETTERS, r[0]).band, b = bandOf(LETTERS, r[1]).band;
      return { value: a.g, range: a === b ? '—' : b.g + ' – ' + a.g };
    } },
    gpa4: { label: { en: 'GPA (4.0)', ar: 'المعدل (4.0)' }, write: function (r) {
      var lo = gpa4For(r[0]), hi = gpa4For(r[1]);
      return { value: lo.toFixed(2), range: lo === hi ? '—' : Math.min(lo, hi).toFixed(2) + '–' + Math.max(lo, hi).toFixed(2) };
    } },
    gpa5: { label: { en: 'GPA (5.0)', ar: 'المعدل (5.0)' }, write: function (r) { return { value: (r[0] / 20).toFixed(2), range: r[1] - r[0] > 0.05 ? (r[0] / 20).toFixed(2) + '–' + (r[1] / 20).toFixed(2) : '—' }; } },
    ten: { label: { en: '10-point', ar: 'عشر نقاط' }, write: function (r) { return { value: (r[0] / 10).toFixed(2), range: r[1] - r[0] > 0.05 ? (r[0] / 10).toFixed(2) + '–' + (r[1] / 10).toFixed(2) : '—' }; } },
    twenty: { label: { en: '20-point', ar: 'عشرون نقطة' }, write: function (r) { return { value: (r[0] / 5).toFixed(2), range: r[1] - r[0] > 0.05 ? (r[0] / 5).toFixed(2) + '–' + (r[1] / 5).toFixed(2) : '—' }; } },
    german: { label: { en: 'German 1–6', ar: 'الألماني 1–6' }, write: function (r) {
      var a = bandOf(GERMAN, r[0]).band, b = bandOf(GERMAN, r[1]).band;
      return { value: a.g, range: a === b ? '—' : b.g + ' – ' + a.g };
    } },
    uk: { label: { en: 'UK class', ar: 'التقدير البريطاني' }, write: function (r) {
      var a = bandOf(UK, r[0]).band, b = bandOf(UK, r[1]).band;
      return { value: a.g, range: a === b ? '—' : b.g + ' – ' + a.g };
    } }
  };

  function convertRange(range) {
    var out = {};
    Object.keys(SYSTEMS).forEach(function (k) { out[k] = SYSTEMS[k].write(range); });
    return out;
  }

  /* class statistics */
  function mean(a) { return a.length ? a.reduce(function (s, v) { return s + v; }, 0) / a.length : NaN; }
  function median(a) {
    if (!a.length) return NaN;
    var s = a.slice().sort(function (x, y) { return x - y; });
    var m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function quantile(a, q) {
    if (!a.length) return NaN;
    var s = a.slice().sort(function (x, y) { return x - y; });
    var pos = (s.length - 1) * q, base = Math.floor(pos), rest = pos - base;
    return s[base + 1] !== undefined ? s[base] + rest * (s[base + 1] - s[base]) : s[base];
  }
  function stdev(a) {
    if (a.length < 2) return 0;
    var m = mean(a);
    return Math.sqrt(a.reduce(function (s, v) { return s + Math.pow(v - m, 2); }, 0) / (a.length - 1));
  }
  function mode(a) {
    var map = {}, best = [], bestN = 0;
    a.forEach(function (v) { map[v] = (map[v] || 0) + 1; if (map[v] > bestN) bestN = map[v]; });
    Object.keys(map).forEach(function (k) { if (map[k] === bestN) best.push(Number(k)); });
    return bestN > 1 ? best : [];
  }

  function stats(scores, passMark) {
    var n = scores.length;
    if (!n) return null;
    var m = mean(scores), sd = stdev(scores);
    return {
      n: n, mean: m, median: median(scores), mode: mode(scores), sd: sd,
      min: Math.min.apply(null, scores), max: Math.max.apply(null, scores),
      q1: quantile(scores, 0.25), q3: quantile(scores, 0.75),
      pass: scores.filter(function (v) { return v >= passMark; }).length,
      passRate: scores.filter(function (v) { return v >= passMark; }).length / n * 100
    };
  }

  function histogram(scores, max, bucket) {
    var b = bucket || 10, out = [];
    for (var start = 0; start < max; start += b) out.push({ lo: start, hi: Math.min(start + b, max), n: 0 });
    scores.forEach(function (v) {
      var idx = Math.min(out.length - 1, Math.floor(v / b));
      if (idx >= 0) out[idx].n++;
    });
    return out;
  }

  function curve(scores, method, param, max) {
    var m = max || 100;
    var out = scores.slice();
    if (method === 'add') {
      var add = Number(param) || 0;
      out = scores.map(function (v) { return Math.min(m, v + add); });
    } else if (method === 'top') {
      var top = Math.max.apply(null, scores);
      var f = top > 0 ? m / top : 1;
      out = scores.map(function (v) { return Math.min(m, v * f); });
    } else if (method === 'sqrt') {
      out = scores.map(function (v) { return Math.min(m, Math.sqrt(Math.max(0, v) / m) * m); });
    } else if (method === 'mean') {
      var target = Number(param) || mean(scores);
      var shift = target - mean(scores);
      out = scores.map(function (v) { return Math.max(0, Math.min(m, v + shift)); });
    }
    return out.map(function (v) { return Math.round(v * 10) / 10; });
  }

  window.Grading = {
    LETTERS: LETTERS, GERMAN: GERMAN, UK: UK, SYSTEMS: SYSTEMS,
    letterFor: letterFor, gpa4For: gpa4For, parseGrade: parseGrade, convertRange: convertRange,
    bandRange: bandRange, bandOf: bandOf,
    mean: mean, median: median, quantile: quantile, stdev: stdev, stats: stats,
    histogram: histogram, curve: curve
  };
})();
/* Masar — sections, modules, fields and roles.
   One definition drives the list view, the form, search, exports and reports. */

(function () {
  'use strict';

  function F(id, en, ar, type, opt) {
    var f = { id: id, label: { en: en, ar: ar }, type: type || 'text' };
    if (opt) Object.keys(opt).forEach(function (k) { f[k] = opt[k]; });
    return f;
  }
  function opt(list) { return list.map(function (x) { return { v: x[0], label: { en: x[1], ar: x[2] } }; }); }

  var STATUS = function (pairs) { return opt(pairs); };

  /* ---------------- education ---------------- */

  var education = [
    {
      id: 'students', name: { en: 'Students', ar: 'الطلاب' }, icon: 'user',
      fields: [
        F('name', 'Full name', 'الاسم الكامل', 'text', { req: 1 }),
        F('classId', 'Class', 'الصف', 'ref', { ref: 'classes' }),
        F('guardian', 'Guardian', 'ولي الأمر'),
        F('phone', 'Phone', 'الهاتف', 'tel'),
        F('dob', 'Date of birth', 'تاريخ الميلاد', 'date'),
        F('gender', 'Gender', 'النوع', 'select', { options: opt([['f', 'Female', 'أنثى'], ['m', 'Male', 'ذكر']]) }),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['active', 'Active', 'منتظم'], ['graduated', 'Graduated', 'متخرج'], ['left', 'Left', 'منقطع']]), def: 'active' }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['name', 'classId', 'guardian', 'phone', 'status']
    },
    {
      id: 'classes', name: { en: 'Classes', ar: 'الصفوف' }, icon: 'grid',
      fields: [
        F('name', 'Class name', 'اسم الصف', 'text', { req: 1 }),
        F('level', 'Level / grade', 'المرحلة / السنة'),
        F('teacher', 'Homeroom teacher', 'معلّم الصف'),
        F('room', 'Room', 'القاعة'),
        F('year', 'Academic year', 'العام الدراسي'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['name', 'level', 'teacher', 'room', 'year']
    },
    {
      id: 'grades', name: { en: 'Grades', ar: 'الدرجات' }, icon: 'chart', custom: 'grades',
      fields: [
        F('studentId', 'Student', 'الطالب', 'ref', { ref: 'students', req: 1 }),
        F('classId', 'Class', 'الصف', 'ref', { ref: 'classes' }),
        F('subject', 'Subject', 'المادة', 'text', { req: 1 }),
        F('assessment', 'Assessment', 'التقييم'),
        F('score', 'Score', 'الدرجة', 'number', { req: 1 }),
        F('outOf', 'Out of', 'من أصل', 'number', { def: 100, req: 1 }),
        F('date', 'Date', 'التاريخ', 'date'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['studentId', 'subject', 'assessment', 'score', 'pct', 'letter', 'date']
    },
    {
      id: 'attendance', name: { en: 'Attendance', ar: 'الحضور' }, icon: 'check', custom: 'attendance',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('classId', 'Class', 'الصف', 'ref', { ref: 'classes' }),
        F('studentId', 'Student', 'الطالب', 'ref', { ref: 'students', req: 1 }),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['present', 'Present', 'حاضر'], ['absent', 'Absent', 'غائب'], ['late', 'Late', 'متأخر'], ['excused', 'Excused', 'بعذر']]), def: 'present' }),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['date', 'studentId', 'classId', 'status', 'notes']
    },
    {
      id: 'exams', name: { en: 'Exam schedule', ar: 'جدول الاختبارات' }, icon: 'calendar',
      fields: [
        F('subject', 'Subject', 'المادة', 'text', { req: 1 }),
        F('classId', 'Class', 'الصف', 'ref', { ref: 'classes' }),
        F('date', 'Date', 'التاريخ', 'date', { req: 1 }),
        F('time', 'Start time', 'وقت البدء', 'time'),
        F('duration', 'Duration (min)', 'المدة (دقيقة)', 'number'),
        F('room', 'Room', 'القاعة'),
        F('invigilator', 'Invigilator', 'المراقب'),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['date', 'time', 'subject', 'classId', 'room', 'duration']
    },
    {
      id: 'fees', name: { en: 'Fees', ar: 'الرسوم' }, icon: 'cash',
      fields: [
        F('studentId', 'Student', 'الطالب', 'ref', { ref: 'students', req: 1 }),
        F('term', 'Term', 'الفصل'),
        F('amount', 'Amount due', 'المبلغ المستحق', 'money', { req: 1 }),
        F('paid', 'Paid', 'المدفوع', 'money', { def: 0 }),
        F('dueDate', 'Due date', 'تاريخ الاستحقاق', 'date'),
        F('method', 'Method', 'طريقة الدفع', 'select', { options: STATUS([['cash', 'Cash', 'نقدًا'], ['bank', 'Bank transfer', 'تحويل بنكي'], ['card', 'Card', 'بطاقة'], ['other', 'Other', 'أخرى']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['studentId', 'term', 'amount', 'paid', 'balance', 'dueDate', 'feeStatus']
    },
    {
      id: 'parents', name: { en: 'Parent accounts', ar: 'حسابات أولياء الأمور' }, icon: 'users',
      fields: [
        F('name', 'Parent name', 'اسم ولي الأمر', 'text', { req: 1 }),
        F('phone', 'Phone', 'الهاتف', 'tel'),
        F('email', 'Email', 'البريد', 'email'),
        F('children', 'Children', 'الأبناء'),
        F('access', 'Portal access', 'الدخول للبوابة', 'select', { options: STATUS([['active', 'Active', 'مُفعّل'], ['none', 'Not invited', 'لم يُدعَ']]), def: 'none' }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['name', 'phone', 'children', 'access']
    }
  ];

  /* ---------------- health ---------------- */

  var health = [
    {
      id: 'patients', name: { en: 'Patients', ar: 'المرضى' }, icon: 'user',
      fields: [
        F('name', 'Full name', 'الاسم الكامل', 'text', { req: 1 }),
        F('dob', 'Date of birth', 'تاريخ الميلاد', 'date'),
        F('gender', 'Gender', 'النوع', 'select', { options: opt([['f', 'Female', 'أنثى'], ['m', 'Male', 'ذكر']]) }),
        F('phone', 'Phone', 'الهاتف', 'tel'),
        F('blood', 'Blood type', 'فصيلة الدم'),
        F('address', 'Address', 'العنوان'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['name', 'dob', 'phone', 'blood', 'address']
    },
    {
      id: 'doctors', name: { en: 'Doctors', ar: 'الأطباء' }, icon: 'stethoscope',
      fields: [
        F('name', 'Name', 'الاسم', 'text', { req: 1 }),
        F('specialty', 'Specialty', 'التخصص'),
        F('phone', 'Phone', 'الهاتف', 'tel'),
        F('schedule', 'Clinic days', 'أيام العيادة'),
        F('room', 'Room', 'العيادة'),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['name', 'specialty', 'schedule', 'room', 'phone']
    },
    {
      id: 'appointments', name: { en: 'Appointments', ar: 'المواعيد' }, icon: 'calendar',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('time', 'Time', 'الوقت', 'time'),
        F('patientId', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('doctorId', 'Doctor', 'الطبيب', 'ref', { ref: 'doctors' }),
        F('reason', 'Reason', 'سبب الزيارة'),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['booked', 'Booked', 'محجوز'], ['checked', 'Checked in', 'وصل'], ['done', 'Completed', 'انتهى'], ['cancelled', 'Cancelled', 'ملغى']]), def: 'booked' }),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['date', 'time', 'patientId', 'doctorId', 'reason', 'status']
    },
    {
      id: 'visits', name: { en: 'Medical file', ar: 'الملف الطبي' }, icon: 'file',
      fields: [
        F('patientId', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('doctorId', 'Doctor', 'الطبيب', 'ref', { ref: 'doctors' }),
        F('complaint', 'Complaint', 'الشكوى', 'textarea'),
        F('diagnosis', 'Diagnosis', 'التشخيص', 'textarea'),
        F('treatment', 'Treatment', 'العلاج', 'textarea'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['date', 'patientId', 'doctorId', 'diagnosis']
    },
    {
      id: 'prescriptions', name: { en: 'Prescriptions', ar: 'الوصفات' }, icon: 'pill',
      fields: [
        F('patientId', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('medicine', 'Medicine', 'الدواء', 'text', { req: 1 }),
        F('dose', 'Dose', 'الجرعة'),
        F('duration', 'Duration', 'المدة'),
        F('doctorId', 'Prescriber', 'الواصف', 'ref', { ref: 'doctors' }),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['date', 'patientId', 'medicine', 'dose', 'duration']
    },
    {
      id: 'invoices', name: { en: 'Invoices', ar: 'الفواتير' }, icon: 'cash',
      fields: [
        F('patientId', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('description', 'Description', 'الوصف'),
        F('amount', 'Total', 'الإجمالي', 'money', { req: 1 }),
        F('insurance', 'Insurance covers', 'تغطية التأمين', 'money', { def: 0 }),
        F('paid', 'Paid by patient', 'المدفوع', 'money', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['unpaid', 'Unpaid', 'غير مدفوعة'], ['partial', 'Partial', 'جزئية'], ['paid', 'Paid', 'مدفوعة']]), def: 'unpaid' })
      ],
      columns: ['date', 'patientId', 'amount', 'insurance', 'patientShare', 'paid', 'status']
    }
  ];

  /* ---------------- government ---------------- */

  var government = [
    {
      id: 'requests', name: { en: 'Citizen requests', ar: 'طلبات المواطنين' }, icon: 'inbox',
      fields: [
        F('code', 'Tracking code', 'رمز التتبّع'),
        F('citizen', 'Citizen', 'مقدّم الطلب', 'text', { req: 1 }),
        F('type', 'Request type', 'نوع الطلب'),
        F('date', 'Received', 'تاريخ الاستلام', 'date', { req: 1, def: 'today' }),
        F('assignee', 'Assigned to', 'المسؤول'),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['new', 'Received', 'مستلم'], ['review', 'In review', 'قيد المراجعة'], ['approved', 'Approved', 'مقبول'], ['rejected', 'Rejected', 'مرفوض'], ['done', 'Completed', 'منجز']]), def: 'new' }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['code', 'citizen', 'type', 'date', 'assignee', 'status']
    },
    {
      id: 'licences', name: { en: 'Licences', ar: 'التراخيص' }, icon: 'badge',
      fields: [
        F('holder', 'Holder', 'المرخّص له', 'text', { req: 1 }),
        F('type', 'Licence type', 'نوع الترخيص'),
        F('number', 'Licence number', 'رقم الترخيص'),
        F('issued', 'Issued', 'تاريخ الإصدار', 'date'),
        F('expires', 'Expires', 'تاريخ الانتهاء', 'date'),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['active', 'Active', 'ساري'], ['expired', 'Expired', 'منتهٍ'], ['suspended', 'Suspended', 'موقوف']]), def: 'active' })
      ],
      columns: ['number', 'holder', 'type', 'issued', 'expires', 'licStatus']
    },
    {
      id: 'registers', name: { en: 'Registers', ar: 'السجلات' }, icon: 'book',
      fields: [
        F('entity', 'Entity', 'الجهة', 'text', { req: 1 }),
        F('type', 'Register type', 'نوع السجل'),
        F('number', 'Registration number', 'رقم القيد'),
        F('registered', 'Registered on', 'تاريخ القيد', 'date'),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['active', 'Active', 'نشط'], ['closed', 'Closed', 'مغلق']]), def: 'active' }),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['number', 'entity', 'type', 'registered', 'status']
    },
    {
      id: 'complaints', name: { en: 'Complaints', ar: 'الشكاوى' }, icon: 'alert',
      fields: [
        F('citizen', 'Citizen', 'مقدّم الشكوى', 'text', { req: 1 }),
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('subject', 'Subject', 'الموضوع', 'text', { req: 1 }),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['open', 'Open', 'مفتوحة'], ['answered', 'Answered', 'تم الرد'], ['closed', 'Closed', 'مغلقة']]), def: 'open' }),
        F('reply', 'Reply', 'الرد', 'textarea'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['date', 'citizen', 'subject', 'status']
    }
  ];

  /* ---------------- business ---------------- */

  var business = [
    {
      id: 'products', name: { en: 'Stock', ar: 'المخزون' }, icon: 'box',
      fields: [
        F('sku', 'SKU', 'الرمز'),
        F('name', 'Product', 'المنتج', 'text', { req: 1 }),
        F('category', 'Category', 'الفئة'),
        F('cost', 'Cost', 'التكلفة', 'money'),
        F('price', 'Sale price', 'سعر البيع', 'money'),
        F('stock', 'In stock', 'المتوفر', 'number', { def: 0 }),
        F('reorder', 'Reorder at', 'حد الطلب', 'number', { def: 0 }),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['sku', 'name', 'category', 'stock', 'price', 'stockState']
    },
    {
      id: 'sales', name: { en: 'Sales', ar: 'المبيعات' }, icon: 'cart',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('customerId', 'Customer', 'العميل', 'ref', { ref: 'customers' }),
        F('productId', 'Product', 'المنتج', 'ref', { ref: 'products' }),
        F('qty', 'Quantity', 'الكمية', 'number', { def: 1, req: 1 }),
        F('unitPrice', 'Unit price', 'سعر الوحدة', 'money', { req: 1 }),
        F('paid', 'Paid', 'المدفوع', 'money'),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['date', 'customerId', 'productId', 'qty', 'unitPrice', 'total', 'paid']
    },
    {
      id: 'invoices', name: { en: 'Invoices', ar: 'الفواتير' }, icon: 'cash',
      fields: [
        F('number', 'Invoice no.', 'رقم الفاتورة'),
        F('customerId', 'Customer', 'العميل', 'ref', { ref: 'customers' }),
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('dueDate', 'Due date', 'تاريخ الاستحقاق', 'date'),
        F('description', 'Description', 'الوصف'),
        F('amount', 'Amount', 'المبلغ', 'money', { req: 1 }),
        F('paid', 'Paid', 'المدفوع', 'money', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['unpaid', 'Unpaid', 'غير مدفوعة'], ['partial', 'Partial', 'جزئية'], ['paid', 'Paid', 'مدفوعة']]), def: 'unpaid' })
      ],
      columns: ['number', 'customerId', 'date', 'dueDate', 'amount', 'balance', 'status']
    },
    {
      id: 'customers', name: { en: 'Customers', ar: 'العملاء' }, icon: 'user',
      fields: [
        F('name', 'Name', 'الاسم', 'text', { req: 1 }),
        F('phone', 'Phone', 'الهاتف', 'tel'),
        F('email', 'Email', 'البريد', 'email'),
        F('address', 'Address', 'العنوان'),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['name', 'phone', 'email', 'address']
    },
    {
      id: 'suppliers', name: { en: 'Suppliers', ar: 'الموردون' }, icon: 'truck',
      fields: [
        F('name', 'Name', 'الاسم', 'text', { req: 1 }),
        F('contact', 'Contact person', 'مسؤول التواصل'),
        F('phone', 'Phone', 'الهاتف', 'tel'),
        F('email', 'Email', 'البريد', 'email'),
        F('category', 'Supplies', 'التوريد'),
        F('notes', 'Notes', 'ملاحظات')
      ],
      columns: ['name', 'contact', 'phone', 'category']
    },
    {
      id: 'staff', name: { en: 'Staff', ar: 'الموظفون' }, icon: 'users',
      fields: [
        F('name', 'Name', 'الاسم', 'text', { req: 1 }),
        F('role', 'Job title', 'الوظيفة'),
        F('phone', 'Phone', 'الهاتف', 'tel'),
        F('hired', 'Hired on', 'تاريخ التعيين', 'date'),
        F('salary', 'Salary', 'الراتب', 'money'),
        F('status', 'Status', 'الحالة', 'select', { options: STATUS([['active', 'Active', 'على رأس العمل'], ['leave', 'On leave', 'في إجازة'], ['left', 'Left', 'منتهي']]), def: 'active' })
      ],
      columns: ['name', 'role', 'phone', 'hired', 'status']
    }
  ];

  /* ---------------- roles ---------------- */

  var roles = {
    education: [
      { id: 'principal', name: { en: 'Principal', ar: 'مدير' }, all: true },
      { id: 'teacher', name: { en: 'Teacher', ar: 'معلم' }, modules: ['students', 'classes', 'grades', 'attendance', 'exams'], edit: ['grades', 'attendance'] },
      { id: 'registrar', name: { en: 'Registrar', ar: 'شؤون الطلاب' }, modules: ['students', 'classes', 'parents', 'attendance'], edit: ['students', 'classes', 'parents', 'attendance'] },
      { id: 'accountant', name: { en: 'Accountant', ar: 'محاسب' }, modules: ['students', 'fees'], edit: ['fees'] }
    ],
    health: [
      { id: 'director', name: { en: 'Medical director', ar: 'مدير طبي' }, all: true },
      { id: 'doctor', name: { en: 'Doctor', ar: 'طبيب' }, modules: ['patients', 'appointments', 'visits', 'prescriptions', 'doctors'], edit: ['visits', 'prescriptions', 'appointments'] },
      { id: 'reception', name: { en: 'Reception', ar: 'الاستقبال' }, modules: ['patients', 'appointments', 'doctors'], edit: ['patients', 'appointments'] },
      { id: 'billing', name: { en: 'Billing', ar: 'الفواتير' }, modules: ['patients', 'invoices'], edit: ['invoices'] }
    ],
    government: [
      { id: 'supervisor', name: { en: 'Supervisor', ar: 'مشرف' }, all: true },
      { id: 'officer', name: { en: 'Officer', ar: 'موظف' }, modules: ['requests', 'licences', 'registers', 'complaints'], edit: ['requests', 'complaints'] },
      { id: 'registrar', name: { en: 'Registrar', ar: 'أمين السجلات' }, modules: ['licences', 'registers'], edit: ['licences', 'registers'] }
    ],
    business: [
      { id: 'manager', name: { en: 'Manager', ar: 'مدير' }, all: true },
      { id: 'sales', name: { en: 'Sales', ar: 'مبيعات' }, modules: ['customers', 'products', 'sales', 'invoices'], edit: ['customers', 'sales', 'invoices'] },
      { id: 'stock', name: { en: 'Stock keeper', ar: 'أمين المخزن' }, modules: ['products', 'suppliers'], edit: ['products', 'suppliers'] }
    ]
  };

  window.Schema = {
    sectors: [
      { id: 'education', name: { en: 'Education', ar: 'التعليم' }, desc: { en: 'Students, classes, grades, attendance, exams and fees.', ar: 'الطلاب والصفوف والدرجات والحضور والاختبارات والرسوم.' }, modules: education, live: true },
      { id: 'health', name: { en: 'Health', ar: 'الصحة' }, desc: { en: 'Patients, appointments, medical files, prescriptions and insurance billing.', ar: 'المرضى والمواعيد والملفات الطبية والوصفات وفواتير التأمين.' }, modules: health, live: true },
      { id: 'government', name: { en: 'Government', ar: 'الحكومة' }, desc: { en: 'Citizen requests, licences, registers and complaints.', ar: 'طلبات المواطنين والتراخيص والسجلات والشكاوى.' }, modules: government, live: true },
      { id: 'business', name: { en: 'Business', ar: 'الأعمال' }, desc: { en: 'Stock, sales, invoices, customers, suppliers and staff.', ar: 'المخزون والمبيعات والفواتير والعملاء والموردون والموظفون.' }, modules: business, live: true }
    ],
    roles: roles,
    findSector: function (id) {
      var s = window.Schema.sectors.filter(function (x) { return x.id === id; })[0];
      return s || null;
    },
    findModule: function (sectorId, moduleId) {
      var s = window.Schema.findSector(sectorId);
      if (!s) return null;
      return s.modules.filter(function (m) { return m.id === moduleId; })[0] || null;
    }
  };
})();
/* Masar — engine: navigation, permissions, list view, record form, exports. */

(function () {
  'use strict';
  var M = window.Masar, S = window.Schema, G = window.Grading;
  var h = M.h, t = M.t, lang = function () { return M.lang; };

  /* ---------- permissions ---------- */

  function roleOf(user, sectorId) {
    if (!user) return null;
    if (user.role === 'owner') return { id: 'owner', all: true };
    var rid = (user.roles || {})[sectorId];
    if (!rid) return null;
    var list = (S.roles[sectorId] || []);
    return list.filter(function (r) { return r.id === rid; })[0] || null;
  }
  function canView(user, sectorId, moduleId) {
    var r = roleOf(user, sectorId);
    if (!r) return false;
    if (r.all) return true;
    return (r.modules || []).indexOf(moduleId) >= 0;
  }
  function canEdit(user, sectorId, moduleId) {
    var r = roleOf(user, sectorId);
    if (!r) return false;
    if (r.all) return true;
    return (r.edit || []).indexOf(moduleId) >= 0;
  }
  function visibleSectors(user) {
    return S.sectors.filter(function (sec) {
      if (user.role === 'owner') return true;
      return !!(user.roles || {})[sec.id];
    });
  }

  /* ---------- data ---------- */

  function recs(sectorId, moduleId) { return M.store.get('data.' + sectorId + '.' + moduleId, []); }
  function setRecs(sectorId, moduleId, list) { M.store.set('data.' + sectorId + '.' + moduleId, list); }
  function rowLabel(sectorId, moduleId, id) {
    if (!id) return '—';
    var row = recs(sectorId, moduleId).filter(function (r) { return r.id === id; })[0];
    if (!row) return '—';
    return row.name || row.number || row.code || row.holder || row.entity || row.subject || row.sku || id;
  }
  function optLabel(field, value) {
    if (!field.options) return value;
    var o = field.options.filter(function (x) { return x.v === value; })[0];
    return o ? ((o.label || o.t || {})[lang()] || (o.label || o.t || {}).en || value) : value;
  }

  /* ---------- computed values ---------- */

  function computed(module, row) {
    var out = {};
    if (module.id === 'grades') {
      var pct = row.outOf ? (Number(row.score) / Number(row.outOf)) * 100 : NaN;
      out.pct = isFinite(pct) ? pct.toFixed(1) + '%' : '—';
      out.letter = isFinite(pct) ? G.letterFor(pct).g : '—';
      out.gpa = isFinite(pct) ? G.gpa4For(pct).toFixed(2) : '—';
    }
    if (module.id === 'fees') {
      var bal = (Number(row.amount) || 0) - (Number(row.paid) || 0);
      out.balance = M.money(bal);
      out.feeStatus = bal <= 0 ? (lang() === 'ar' ? 'مسدد' : 'Paid') : (Number(row.paid) > 0 ? (lang() === 'ar' ? 'جزئي' : 'Partial') : (lang() === 'ar' ? 'غير مسدد' : 'Unpaid'));
    }
    if (module.id === 'sales') {
      out.total = M.money((Number(row.qty) || 0) * (Number(row.unitPrice) || 0));
    }
    if (module.id === 'invoices' && row.insurance !== undefined) {
      out.patientShare = M.money((Number(row.amount) || 0) - (Number(row.insurance) || 0));
    }
    if (module.id === 'invoices' && row.amount !== undefined) {
      out.balance = M.money((Number(row.amount) || 0) - (Number(row.paid) || 0));
    }
    if (module.id === 'licences') {
      var exp = row.expires ? String(row.expires) : '';
      var expired = exp && exp < M.todayISO();
      out.licStatus = expired ? (lang() === 'ar' ? 'منتهٍ' : 'Expired') : optLabel({ options: module.fields.filter(function (f) { return f.id === 'status'; })[0].options }, row.status);
    }
    if (module.id === 'products') {
      var st = Number(row.stock) || 0, ro = Number(row.reorder) || 0;
      out.stockState = st <= 0 ? (lang() === 'ar' ? 'نفد' : 'Out') : st <= ro ? (lang() === 'ar' ? 'منخفض' : 'Low') : (lang() === 'ar' ? 'متوفر' : 'In stock');
    }
    return out;
  }

  var COMPUTED_LABELS = {
    pct: { en: 'Percent', ar: 'النسبة' }, letter: { en: 'Letter', ar: 'التقدير' }, gpa: { en: 'GPA', ar: 'المعدل' },
    balance: { en: 'Balance', ar: 'المتبقي' }, feeStatus: { en: 'Payment', ar: 'الدفع' },
    total: { en: 'Total', ar: 'الإجمالي' }, patientShare: { en: 'Patient share', ar: 'حصة المريض' },
    licStatus: { en: 'State', ar: 'الحالة' }, stockState: { en: 'Stock', ar: 'المخزون' }
  };

  function cellText(sectorId, module, row, col) {
    if (COMPUTED_LABELS[col]) {
      var c = computed(module, row);
      return c[col] !== undefined ? c[col] : '—';
    }
    var f = module.fields.filter(function (x) { return x.id === col; })[0];
    if (!f) return row[col] === undefined ? '—' : String(row[col]);
    var v = row[col];
    if (v === undefined || v === null || v === '') return '—';
    if (f.type === 'ref') return rowLabel(sectorId, f.ref, v);
    if (f.type === 'money') return M.money(v);
    if (f.type === 'date') return M.fmtDate(v);
    if (f.type === 'select') return optLabel(f, v);
    return String(v);
  }

  /* ---------- shell ---------- */

  function icon(name) {
    var paths = {
      user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-3.3 3.6-6 8-6s8 2.7 8 6',
      users: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-3 3.1-5.5 7-5.5S16 17 16 20M17 4.5a3 3 0 010 6M18 14.5c2.3.6 4 2.4 4 5',
      grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
      chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
      check: 'M4 12l5 5L20 6',
      calendar: 'M4 7h16v13H4zM8 3v4M16 3v4M4 11h16',
      cash: 'M3 7h18v10H3zM7 12h.01M17 12h.01',
      file: 'M6 3h8l4 4v14H6zM14 3v5h5',
      pill: 'M10 4a4 4 0 015.7 5.7l-6 6A4 4 0 014 10z',
      stethoscope: 'M6 4v5a4 4 0 008 0V4M10 13v3a4 4 0 008 0v-2',
      inbox: 'M4 13h4l2 3h4l2-3h4M4 13l2-8h12l2 8v6H4z',
      mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
      badge: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',
      book: 'M4 5a2 2 0 012-2h12v18H6a2 2 0 01-2-2z',
      alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
      box: 'M3 8l9-4 9 4v9l-9 4-9-4zM3 8l9 4 9-4M12 12v9',
      cart: 'M3 4h2l2.5 11h10L20 7H6M9 20a1 1 0 100-2 1 1 0 000 2zM17 20a1 1 0 100-2 1 1 0 000 2z',
      truck: 'M3 7h11v9H3zM14 11h4l3 3v2h-7M6 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
      cog: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1l2-1.5-2-3.4-2.3 1a7 7 0 00-1.7-1L14.5 3h-4l-.4 2.6a7 7 0 00-1.7 1l-2.3-1-2 3.4L6 11a7 7 0 000 2l-2 1.5 2 3.4 2.3-1a7 7 0 001.7 1l.4 2.6h4l.4-2.6a7 7 0 001.7-1l2.3 1 2-3.4-2-1.5c.1-.3.1-.7.1-1z',
      search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4'
    };
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('class', 'ic');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', paths[name] || paths.grid);
    svg.appendChild(p);
    return svg;
  }

  function buildSidebar(user, activeSector, activeModule) {
    var nav = document.getElementById('side-nav');
    if (!nav) return;
    M.clear(nav);
    var dash = h('a', { href: '#/', class: (location.hash === '#/' || location.hash === '') ? 'is-active' : '' },
      icon('grid'), h('span', { text: t('dashboard') }));
    nav.appendChild(dash);
    nav.appendChild(h('a', { href: '#/approvals', class: location.hash === '#/approvals' ? 'is-active' : '' },
      icon('inbox'), h('span', { text: lang() === 'ar' ? 'الاعتمادات' : 'Approvals' })));
    if (user.role === 'owner') {
      nav.appendChild(h('a', { href: '#/enquiries', class: location.hash === '#/enquiries' ? 'is-active' : '' },
        icon('mail'), h('span', { text: lang() === 'ar' ? 'الاستفسارات' : 'Enquiries' })));
    }
    visibleSectors(user).forEach(function (sec) {
      nav.appendChild(h('div', { class: 'side-label', text: sec.name[lang()] || sec.name.en }));
      sec.modules.forEach(function (mod) {
        if (!canView(user, sec.id, mod.id)) return;
        var active = sec.id === activeSector && mod.id === activeModule;
        nav.appendChild(h('a', { href: '#/' + sec.id + '/' + mod.id, class: active ? 'is-active' : '' },
          icon(mod.icon), h('span', { text: mod.name[lang()] || mod.name.en })));
      });
    });
    nav.appendChild(h('div', { class: 'side-label', text: t('settings') }));
    nav.appendChild(h('a', { href: '#/settings/workspace', class: '' }, icon('cog'), h('span', { text: t('workspace') })));
    nav.appendChild(h('a', { href: '#/settings/users', class: '' }, icon('users'), h('span', { text: t('users') })));
    nav.appendChild(h('a', { href: '#', class: '', onclick: function (e) {
      e.preventDefault();
      if (window.Enquiries) window.Enquiries.open();
    } }, icon('file'), h('span', { text: lang() === 'ar' ? 'أرسل استفسار' : 'Send an enquiry' })));
    nav.appendChild(h('a', { href: 'career.html', class: '' }, icon('book'), h('span', { text: lang() === 'ar' ? 'المسار المهني' : 'Career path' })));
  }

  function buildTopbar(user) {
    var bar = document.getElementById('topbar');
    if (!bar) return;
    M.clear(bar);
    var input = h('input', { type: 'search', placeholder: t('search'), 'aria-label': t('search') });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') M.navigate('/search/' + encodeURIComponent(input.value.trim()));
    });
    bar.appendChild(h('button', { class: 'menu-btn', type: 'button', 'aria-label': t('menu'), text: '☰', onclick: function () {
      document.getElementById('side').classList.toggle('open');
    } }));
    bar.appendChild(h('div', { class: 'searchbox' }, icon('search'), input));
    /* اختصار البحث العالمي Ctrl/⌘+K — زي NetSuite وOdoo */
    if (!window.__masarSearchKey) {
      window.__masarSearchKey = true;
      document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
          var box = document.querySelector('.topbar .searchbox input');
          if (box) { e.preventDefault(); box.focus(); box.select(); }
        }
      });
    }
    bar.appendChild(h('div', { class: 'spacer' }));

    var sw = h('div', { class: 'sector-switch' });
    visibleSectors(user).forEach(function (sec) {
      sw.appendChild(h('a', {
        class: 'sector', href: '#/' + sec.id,
        'data-sector': sec.id,
        text: sec.name[lang()] || sec.name.en
      }));
    });
    bar.appendChild(sw);

    bar.appendChild(h('div', { class: 'lang-switch', role: 'group', 'aria-label': 'Language' },
      h('button', { type: 'button', 'data-set-lang': 'en', 'aria-pressed': String(lang() === 'en'), text: 'EN' }),
      h('button', { type: 'button', 'data-set-lang': 'ar', 'aria-pressed': String(lang() === 'ar'), text: 'ع' })
    ));

    var initials = (user.name || '?').trim().charAt(0).toUpperCase();
    bar.appendChild(h('a', { class: 'account-chip', href: '#/settings/workspace', title: user.name },
      h('span', { class: 'avatar has-profile', text: initials }),
      h('span', { class: 'name', text: user.name })
    ));
  }

  function paintShell(activeSector, activeModule) {
    var user = M.currentUser();
    buildSidebar(user, activeSector, activeModule);
    buildTopbar(user);
    var inst = M.settings().institution;
    var nameEl = document.getElementById('inst-name');
    if (nameEl) nameEl.textContent = inst || t('app');
    document.querySelectorAll('.topbar .sector').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-sector') === activeSector);
    });
  }

  /* ---------- generic list view ---------- */

  function listView(container, sector, module) {
    if (module.custom === 'grades') { window.Custom.grades(container, sector, module); return; }
    if (module.custom === 'attendance') { window.Custom.attendance(container, sector, module); return; }
    var user = M.currentUser();
    var rows = recs(sector.id, module.id);
    var state = { q: '', limit: 100 };

    var head = h('div', { class: 'page-title' },
      h('div', null,
        h('h1', { text: module.name[lang()] || module.name.en }),
        h('p', { text: (sector.name[lang()] || sector.name.en) + ' · ' + rows.length + ' ' + t('count') })
      ),
      h('div', { class: 'title-actions' })
    );
    var actions = head.querySelector('.title-actions');

    if (canEdit(user, sector.id, module.id)) {
      actions.appendChild(h('button', { class: 'btn btn-primary', type: 'button', text: '+ ' + t('add'), onclick: function () {
        openForm(sector, module, null, function () { M.render(); });
      } }));
    }
    actions.appendChild(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('exportXls'), onclick: function () { exportModule(sector, module, 'xls'); } }));
    actions.appendChild(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('exportCsv'), onclick: function () { exportModule(sector, module, 'csv'); } }));
    actions.appendChild(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('exportPdf'), onclick: function () { M.printSection(module.name[lang()] || module.name.en); } }));
    container.appendChild(head);

    if (module.custom === 'grades') { M.clear(container); window.Custom.grades(container, sector, module); return; }
    if (module.custom === 'attendance') { M.clear(container); window.Custom.attendance(container, sector, module); return; }

    var cols = module.columns || module.fields.slice(0, 5).map(function (f) { return f.id; });

    var table = h('table', { class: 'data-table' });
    var thead = h('thead');
    var trh = h('tr');
    cols.forEach(function (c) {
      var label = COMPUTED_LABELS[c] ? (COMPUTED_LABELS[c][lang()] || COMPUTED_LABELS[c].en)
        : (module.fields.filter(function (f) { return f.id === c; })[0] || { label: { en: c, ar: c } }).label[lang()];
      trh.appendChild(h('th', { text: label }));
    });
    trh.appendChild(h('th', { text: t('actions') }));
    thead.appendChild(trh);
    table.appendChild(thead);
    var tbody = h('tbody');
    table.appendChild(tbody);

    function paint() {
      M.clear(tbody);
      var q = state.q.toLowerCase();
      var filtered = rows.filter(function (r) {
        if (!q) return true;
        return cols.some(function (c) { return String(cellText(sector.id, module, r, c)).toLowerCase().indexOf(q) >= 0; });
      });
      var shown = filtered.slice(0, state.limit);
      if (!filtered.length) {
        tbody.appendChild(h('tr', null, h('td', { colspan: String(cols.length + 1) },
          h('div', { class: 'empty' }, h('strong', { text: t('emptyTitle') }), h('span', { text: t('emptyBody') })))));
      }
      shown.forEach(function (r) {
        var tr = h('tr');
        cols.forEach(function (c) { tr.appendChild(h('td', { text: cellText(sector.id, module, r, c) })); });
        var acts = h('td', null, h('div', { class: 'row-actions' }));
        if (canEdit(user, sector.id, module.id)) {
          acts.firstChild.appendChild(h('button', { class: 'icon-btn', type: 'button', text: t('edit'), onclick: function () {
            openForm(sector, module, r, function () { M.render(); });
          } }));
          acts.firstChild.appendChild(h('button', { class: 'icon-btn danger', type: 'button', text: t('delete'), onclick: function () {
            if (!confirm(t('confirmDelete'))) return;
            setRecs(sector.id, module.id, rows.filter(function (x) { return x.id !== r.id; }));
            M.toast(t('deleted'), 'ok');
            M.render();
          } }));
        }
        tr.appendChild(acts);
        tbody.appendChild(tr);
      });
      foot.textContent = t('showing') + ' ' + shown.length + ' ' + t('of') + ' ' + filtered.length;
    }

    var searchInput = h('input', { type: 'search', placeholder: t('filter'), 'aria-label': t('filter') });
    searchInput.addEventListener('input', function () { state.q = searchInput.value; paint(); });
    searchInput.style.maxWidth = '240px';

    var foot = h('span', { class: 'muted' });
    container.appendChild(h('div', { class: 'panel' },
      h('div', { class: 'panel-head' }, h('h2', { text: t('records') }), searchInput),
      h('div', { class: 'panel-body tight', style: 'overflow-x:auto' }, table),
      h('div', { class: 'panel-foot' }, foot)
    ));
    paint();
  }

  function exportModule(sector, module, kind) {
    var cols = (module.columns || []).slice();
    var headers = cols.map(function (c) {
      return COMPUTED_LABELS[c] ? (COMPUTED_LABELS[c][lang()] || COMPUTED_LABELS[c].en)
        : (module.fields.filter(function (f) { return f.id === c; })[0] || { label: { en: c, ar: c } }).label[lang()];
    });
    var rows = recs(sector.id, module.id).map(function (r) {
      return cols.map(function (c) {
        var v = cellText(sector.id, module, r, c);
        return v === '—' ? '' : v;
      });
    });
    var name = (module.name.en + '-' + M.todayISO()).replace(/\s+/g, '-').toLowerCase();
    if (kind === 'csv') M.exportCsv(name + '.csv', headers, rows);
    else M.exportXls(name + '.xls', (module.name[lang()] || module.name.en) + ' — ' + (M.settings().institution || ''), headers, rows);
  }

  /* ---------- form ---------- */

  function openForm(sector, module, row, done) {
    var editing = !!row;
    var data = editing ? JSON.parse(JSON.stringify(row)) : {};
    module.fields.forEach(function (f) {
      if (data[f.id] === undefined) {
        if (f.def === 'today') data[f.id] = M.todayISO();
        else if (f.def !== undefined) data[f.id] = f.def;
        else data[f.id] = '';
      }
    });

    var grid = h('div', { class: 'form-grid' });
    module.fields.forEach(function (f) {
      var id = 'f-' + f.id;
      var label = h('label', { for: id, text: (f.label[lang()] || f.label.en) + (f.req ? ' *' : '') });
      var input;
      if (f.type === 'select') {
        input = h('select', { id: id });
        input.appendChild(h('option', { value: '', text: '—' }));
        (f.options || []).forEach(function (o) {
          input.appendChild(h('option', { value: o.v, text: (o.label || o.t || {})[lang()] || (o.label || o.t || {}).en || o.v, selected: data[f.id] === o.v }));
        });
        input.value = data[f.id] || '';
      } else if (f.type === 'ref') {
        input = h('select', { id: id });
        input.appendChild(h('option', { value: '', text: '—' }));
        recs(sector.id, f.ref).forEach(function (r) {
          input.appendChild(h('option', { value: r.id, text: r.name || r.number || r.code || r.id, selected: data[f.id] === r.id }));
        });
        input.value = data[f.id] || '';
      } else if (f.type === 'textarea') {
        input = h('textarea', { id: id, rows: '3', style: 'min-height:70px' });
        input.value = data[f.id] || '';
      } else {
        var type = f.type === 'number' || f.type === 'money' ? 'number' : f.type === 'date' ? 'date' : f.type === 'time' ? 'time' : f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'text';
        input = h('input', { id: id, type: type });
        if (f.type === 'number' || f.type === 'money') input.step = 'any';
        input.value = data[f.id] === undefined ? '' : data[f.id];
      }
      input.addEventListener('input', function () { data[f.id] = input.value; });
      input.addEventListener('change', function () { data[f.id] = input.value; });
      var field = h('div', { class: 'field' + (f.type === 'textarea' ? ' full' : '') }, label, input);
      grid.appendChild(field);
    });

    var m = M.modal({
      title: (editing ? t('edit') : t('add')) + ' — ' + (module.name[lang()] || module.name.en),
      body: grid,
      buttons: [
        { label: t('cancel'), kind: 'ghost' },
        { label: t('save'), kind: 'primary', onClick: function () {
          var missing = module.fields.filter(function (f) { return f.req && (data[f.id] === '' || data[f.id] === null || data[f.id] === undefined); });
          if (missing.length) { M.toast(t('required'), 'bad'); return false; }
          var list = recs(sector.id, module.id);
          if (editing) {
            list = list.map(function (r) { return r.id === row.id ? Object.assign({}, data, { id: row.id, updatedAt: new Date().toISOString() }) : r; });
          } else {
            data.id = M.uid(module.id.slice(0, 2));
            data.createdAt = new Date().toISOString();
            list.push(data);
          }
          setRecs(sector.id, module.id, list);
          M.toast(t('saved'), 'ok');
          if (done) done();
        } }
      ]
    });
    return m;
  }

  M.engine = {
    canView: canView, canEdit: canEdit, visibleSectors: visibleSectors, roleOf: roleOf,
    recs: recs, setRecs: setRecs, rowLabel: rowLabel, computed: computed, cellText: cellText,
    optLabel: optLabel, COMPUTED_LABELS: COMPUTED_LABELS,
    paintShell: paintShell, icon: icon, listView: listView, openForm: openForm, exportModule: exportModule
  };
})();
/* Masar — custom education views: grades summary with report cards, attendance sheet. */

(function () {
  'use strict';
  var M = window.Masar, S = window.Schema, E = M.engine, G = window.Grading;
  var h = M.h, t = M.t, lang = function () { return M.lang; };
  var n = function (x) { return x[lang()] || x.en; };

  function studentsIn(classId) {
    return E.recs('education', 'students').filter(function (s) {
      return !classId || s.classId === classId;
    });
  }

  /* ---------------- grades ---------------- */

  function grades(container, sector, module) {
    var user = M.currentUser();
    var rows = E.recs('education', 'grades');
    var classes = E.recs('education', 'classes');

    container.appendChild(h('div', { class: 'page-title' },
      h('div', null, h('h1', { text: n(module.name) }), h('p', { text: rows.length + ' ' + t('count') })),
      h('div', { class: 'title-actions' },
        E.canEdit(user, 'education', 'grades') ? h('button', { class: 'btn btn-primary', type: 'button', text: '+ ' + t('add'), onclick: function () {
          E.openForm(sector, module, null, function () { M.render(); });
        } }) : null,
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('exportXls'), onclick: function () { E.exportModule(sector, module, 'xls'); } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('exportPdf'), onclick: function () { M.printSection(n(module.name)); } })
      )
    ));

    var filter = h('select');
    filter.appendChild(h('option', { value: '', text: lang() === 'ar' ? 'كل الصفوف' : 'All classes' }));
    classes.forEach(function (c) { filter.appendChild(h('option', { value: c.id, text: c.name })); });

    var wrap = h('div');
    container.appendChild(h('div', { class: 'panel' },
      h('div', { class: 'panel-head' }, h('h2', { text: lang() === 'ar' ? 'متوسط الطلاب' : 'Student averages' }), filter),
      h('div', { class: 'panel-body', style: 'padding-bottom:6px' }, wrap)
    ));

    function draw() {
      M.clear(wrap);
      var classId = filter.value;
      var students = studentsIn(classId);
      var table = h('table', { class: 'data-table' }, h('thead', null, h('tr', null,
        h('th', { text: lang() === 'ar' ? 'الطالب' : 'Student' }),
        h('th', { text: lang() === 'ar' ? 'التقييمات' : 'Assessments' }),
        h('th', { text: lang() === 'ar' ? 'المتوسط' : 'Average' }),
        h('th', { text: lang() === 'ar' ? 'التقدير' : 'Letter' }),
        h('th', { text: 'GPA' }),
        h('th', { text: t('actions') })
      )));
      var tb = h('tbody');
      var classPcts = [];

      students.forEach(function (st) {
        var mine = rows.filter(function (r) { return r.studentId === st.id; });
        var pcts = mine.map(function (r) { return (Number(r.score) / (Number(r.outOf) || 100)) * 100; }).filter(isFinite);
        pcts.forEach(function (p) { classPcts.push(p); });
        var avg = pcts.length ? pcts.reduce(function (a, b) { return a + b; }, 0) / pcts.length : NaN;
        var tr = h('tr', null,
          h('td', { text: st.name }),
          h('td', { text: String(mine.length) }),
          h('td', { text: isFinite(avg) ? avg.toFixed(1) + '%' : '—' }),
          h('td', { text: isFinite(avg) ? G.letterFor(avg).g : '—' }),
          h('td', { text: isFinite(avg) ? G.gpa4For(avg).toFixed(2) : '—' })
        );
        var acts = h('td', null, h('div', { class: 'row-actions' }));
        acts.firstChild.appendChild(h('button', { class: 'icon-btn', type: 'button', text: lang() === 'ar' ? 'بطاقة' : 'Report card', onclick: function () {
          reportCard(st, mine);
        } }));
        tr.appendChild(acts);
        tb.appendChild(tr);
      });

      if (!students.length) {
        tb.appendChild(h('tr', null, h('td', { colspan: '6' }, h('div', { class: 'empty' },
          h('strong', { text: t('emptyTitle') }),
          h('span', { text: lang() === 'ar' ? 'أضف طلابًا أولًا من صفحة الطلاب.' : 'Add students first, on the Students page.' })
        ))));
      }
      table.appendChild(tb);
      wrap.appendChild(table);

      if (classPcts.length) {
        var st = G.stats(classPcts, 60);
        var stats = h('div', { class: 'stat-row', style: 'margin-top:14px' });
        [['Students', students.length], [lang() === 'ar' ? 'متوسط الفصل' : 'Class average', st.mean.toFixed(1) + '%'],
         [lang() === 'ar' ? 'أعلى' : 'Highest', st.max.toFixed(1) + '%'], [lang() === 'ar' ? 'أدنى' : 'Lowest', st.min.toFixed(1) + '%'],
         [lang() === 'ar' ? 'نسبة النجاح' : 'Pass rate', st.passRate.toFixed(0) + '%']].forEach(function (p) {
          stats.appendChild(h('div', { class: 'stat-card' }, h('div', { class: 'k', text: p[0] }), h('div', { class: 'v', text: String(p[1]) })));
        });
        wrap.appendChild(stats);
      }
    }

    function reportCard(student, mine) {
      var s = M.settings();
      var body = h('div', { class: 'report-card' });
      var bySubject = {};
      mine.forEach(function (r) {
        var pct = (Number(r.score) / (Number(r.outOf) || 100)) * 100;
        if (!bySubject[r.subject]) bySubject[r.subject] = [];
        bySubject[r.subject].push(pct);
      });
      var all = [];
      body.appendChild(h('div', { class: 'report-head' },
        h('div', null,
          h('div', { class: 'org', text: s.institution || t('app') }),
          h('div', { class: 'meta', text: (lang() === 'ar' ? 'بطاقة تقرير' : 'Report card') + ' · ' + M.fmtDate(M.todayISO()) + (s.term ? ' · ' + s.term : '') })
        ),
        h('div', { class: 'stamp', text: student.name })
      ));
      var table = h('table', { class: 'data-table' }, h('thead', null, h('tr', null,
        h('th', { text: lang() === 'ar' ? 'المادة' : 'Subject' }),
        h('th', { text: lang() === 'ar' ? 'التقييمات' : 'Assessments' }),
        h('th', { text: lang() === 'ar' ? 'المتوسط' : 'Average' }),
        h('th', { text: lang() === 'ar' ? 'التقدير' : 'Letter' }),
        h('th', { text: 'GPA' })
      )));
      var tb = h('tbody');
      Object.keys(bySubject).forEach(function (sub) {
        var arr = bySubject[sub];
        var avg = arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
        all = all.concat(arr);
        tb.appendChild(h('tr', null,
          h('td', { text: sub }), h('td', { text: String(arr.length) }),
          h('td', { text: avg.toFixed(1) + '%' }), h('td', { text: G.letterFor(avg).g }),
          h('td', { text: G.gpa4For(avg).toFixed(2) })
        ));
      });
      table.appendChild(tb);
      body.appendChild(table);
      if (all.length) {
        var overall = all.reduce(function (a, b) { return a + b; }, 0) / all.length;
        body.appendChild(h('div', { class: 'stat-row', style: 'margin-top:16px' },
          h('div', { class: 'stat-card' }, h('div', { class: 'k', text: lang() === 'ar' ? 'المعدل العام' : 'Overall' }), h('div', { class: 'v', text: overall.toFixed(1) + '%' })),
          h('div', { class: 'stat-card' }, h('div', { class: 'k', text: 'GPA' }), h('div', { class: 'v', text: G.gpa4For(overall).toFixed(2) })),
          h('div', { class: 'stat-card' }, h('div', { class: 'k', text: lang() === 'ar' ? 'التقدير' : 'Letter' }), h('div', { class: 'v', text: G.letterFor(overall).g }))
        ));
      }
      body.appendChild(h('div', { class: 'sign-row' },
        h('div', { class: 'sign-line', text: lang() === 'ar' ? 'توقيع المعلم' : 'Teacher signature' }),
        h('div', { class: 'sign-line', text: lang() === 'ar' ? 'توقيع المدير' : 'Head signature' })
      ));
      M.modal({ title: lang() === 'ar' ? 'بطاقة التقرير' : 'Report card', body: body,
        buttons: [{ label: t('print'), kind: 'primary', onClick: function () { M.printSection(student.name); } }] });
    }

    filter.addEventListener('change', draw);
    document.addEventListener('masar:lang', draw);
    draw();
  }

  /* ---------------- attendance ---------------- */

  function attendance(container, sector, module) {
    var user = M.currentUser();
    var classes = E.recs('education', 'classes');
    var rows = E.recs('education', 'attendance');

    container.appendChild(h('div', { class: 'page-title' },
      h('div', null, h('h1', { text: n(module.name) }), h('p', { text: lang() === 'ar' ? 'سجّل الحضور لكل صف في يوم واحد.' : 'Mark a whole class for one day.' })),
      h('div', { class: 'title-actions' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('exportXls'), onclick: function () { E.exportModule(sector, module, 'xls'); } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('exportPdf'), onclick: function () { M.printSection(n(module.name)); } })
      )
    ));

    var classSel = h('select');
    classes.forEach(function (c) { classSel.appendChild(h('option', { value: c.id, text: c.name })); });
    var dateInput = h('input', { type: 'date', value: M.todayISO() });

    var sheet = h('div');
    container.appendChild(h('div', { class: 'panel' },
      h('div', { class: 'panel-head' },
        h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, classSel, dateInput),
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: t('save'), onclick: save })
      ),
      h('div', { class: 'panel-body grid-scroll' }, sheet)
    ));

    var pending = {};

    function draw() {
      M.clear(sheet);
      pending = {};
      var classId = classSel.value;
      var date = dateInput.value;
      var students = studentsIn(classId);
      if (!students.length) {
        sheet.appendChild(h('div', { class: 'empty' }, h('strong', { text: t('emptyTitle') }),
          h('span', { text: lang() === 'ar' ? 'لا يوجد طلاب في هذا الصف.' : 'No students in this class yet.' })));
        return;
      }
      var existing = {};
      rows.filter(function (r) { return r.date === date; }).forEach(function (r) { existing[r.studentId] = r; });

      var table = h('table', { class: 'data-table att-table' }, h('thead', null, h('tr', null,
        h('th', { text: lang() === 'ar' ? 'الطالب' : 'Student' }),
        h('th', { text: t('status') }),
        h('th', { text: lang() === 'ar' ? 'غياب سابق' : 'Earlier absences' })
      )));
      var tb = h('tbody');
      students.forEach(function (st) {
        var cur = existing[st.id] ? existing[st.id].status : 'present';
        var sel = h('select');
        [['present', lang() === 'ar' ? 'حاضر' : 'Present'], ['absent', lang() === 'ar' ? 'غائب' : 'Absent'],
         ['late', lang() === 'ar' ? 'متأخر' : 'Late'], ['excused', lang() === 'ar' ? 'بعذر' : 'Excused']].forEach(function (o) {
          sel.appendChild(h('option', { value: o[0], text: o[1], selected: cur === o[0] }));
        });
        sel.addEventListener('change', function () { pending[st.id] = sel.value; });
        var absences = rows.filter(function (r) { return r.studentId === st.id && r.status === 'absent'; }).length;
        tb.appendChild(h('tr', null, h('td', { text: st.name }), h('td', null, sel), h('td', { text: String(absences) })));
      });
      table.appendChild(tb);
      sheet.appendChild(table);
    }

    function save() {
      var date = dateInput.value;
      var classId = classSel.value;
      var list = E.recs('education', 'attendance').filter(function (r) { return !(r.date === date && (!classId || r.classId === classId)); });
      Object.keys(pending).forEach(function (studentId) {
        list.push({
          id: M.uid('at'), date: date, classId: classId, studentId: studentId,
          status: pending[studentId], createdAt: new Date().toISOString()
        });
      });
      E.setRecs('education', 'attendance', list);
      rows = list;
      M.toast(t('saved'), 'ok');
      draw();
    }

    classSel.addEventListener('change', draw);
    dateInput.addEventListener('change', draw);
    document.addEventListener('masar:lang', draw);
    draw();
  }

  window.Custom = { grades: grades, attendance: attendance };
})();
/* Masar — sample data, so an empty workspace can be tried in one click.
   Generic names and amounts only: no country, no currency assumption beyond the
   workspace setting. */

(function () {
  'use strict';
  var M = window.Masar, E = window.Masar.engine;

  function id(p) { return M.uid(p); }
  function today(offset) {
    var d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function seed() {
    var S = window.Schema;
    /* بيانات النموذج بتطلع بلغة الواجهة: القيم البنيوية (صف/مادة/تخصص/حالة/نوع)
       بتتبع اللغة، والأسماء الشخصية بتتكتب زي ما هي أو بتتنقل صوتيًا للعربي. */
    var AR = (window.Masar && window.Masar.lang === 'ar');
    function L(en, ar) { return AR ? ar : en; }
    if (E.recs('education', 'students').length || E.recs('business', 'products').length) return;

    var c1 = id('cl'), c2 = id('cl'), c3 = id('cl');
    E.setRecs('education', 'classes', [
      { id: c1, name: L('Grade 7 — A','الصف السابع — أ'), level: L('Grade 7','الصف السابع'), teacher: L('M. Haddad','م. حداد'), room: 'B12', year: '2026' },
      { id: c2, name: L('Grade 8 — B','الصف الثامن — ب'), level: L('Grade 8','الصف الثامن'), teacher: L('S. Nakamura','س. ناكامورا'), room: 'C04', year: '2026' },
      { id: c3, name: L('Grade 9 — A','الصف التاسع — أ'), level: L('Grade 9','الصف التاسع'), teacher: L('A. Costa','أ. كوستا'), room: 'A21', year: '2026' }
    ]);

    var names = [L('Layla Haddad','ليلى حداد'), L('Omar Farouk','عمر فاروق'), L('Sara Nakamura','سارة ناكامورا'), L('Yusuf Demir','يوسف دمير'), L('Mariam Costa','مريم كوستا'),
      L('Idris Khan','إدريس خان'), L('Noor Rahimi','نور رحيمي'), L('Tariq Osei','طارق أوسي'), L('Amina Sow','أمينة سو'), L('Hasan Yilmaz','حسن يلماز'), L('Elena Petrova','إيلينا بتروفا'), L('Bilal Nasser','بلال ناصر')];
    var students = names.map(function (nm, i) {
      return {
        id: id('st'), name: nm, classId: [c1, c1, c1, c2, c2, c2, c3, c3, c3, c1, c2, c3][i],
        guardian: i % 3 === 0 ? L('Parent of ','ولي أمر ') + nm.split(' ')[0] : '', phone: '',
        status: 'active', createdAt: new Date().toISOString()
      };
    });
    E.setRecs('education', 'students', students);

    var subjects = [L('Mathematics','الرياضيات'), L('Science','العلوم'), L('English','الإنجليزية'), L('History','التاريخ')];
    var grades = [];
    students.forEach(function (st, i) {
      subjects.forEach(function (sub, j) {
        grades.push({
          id: id('gr'), studentId: st.id, classId: st.classId, subject: sub,
          assessment: L('Term test','اختبار الفصل'), score: 55 + ((i * 7 + j * 13) % 45), outOf: 100,
          date: today(-14 + j), createdAt: new Date().toISOString()
        });
      });
    });
    E.setRecs('education', 'grades', grades);

    var att = [];
    students.forEach(function (st, i) {
      att.push({
        id: id('at'), date: today(0), classId: st.classId, studentId: st.id,
        status: i === 3 ? 'absent' : i === 6 ? 'late' : 'present', createdAt: new Date().toISOString()
      });
    });
    E.setRecs('education', 'attendance', att);

    E.setRecs('education', 'exams', [
      { id: id('ex'), subject: L('Mathematics','الرياضيات'), classId: c1, date: today(3), time: '09:00', duration: 90, room: L('Hall 1','قاعة 1'), invigilator: L('M. Haddad','م. حداد') },
      { id: id('ex'), subject: L('Science','العلوم'), classId: c2, date: today(4), time: '11:00', duration: 75, room: L('Lab 2','معمل 2'), invigilator: L('S. Nakamura','س. ناكامورا') },
      { id: id('ex'), subject: L('English','الإنجليزية'), classId: c3, date: today(5), time: '09:30', duration: 120, room: L('Hall 2','قاعة 2'), invigilator: L('A. Costa','أ. كوستا') }
    ]);

    E.setRecs('education', 'fees', students.slice(0, 8).map(function (st, i) {
      return {
        id: id('fe'), studentId: st.id, term: L('Term 1','الفصل الأول'), amount: 1200, paid: i % 3 === 0 ? 1200 : i % 3 === 1 ? 600 : 0,
        dueDate: today(10), method: i % 3 === 0 ? 'bank' : 'cash', createdAt: new Date().toISOString()
      };
    }));

    E.setRecs('education', 'parents', [
      { id: id('pa'), name: L('Rania Haddad','رانيا حداد'), phone: '', email: '', children: L('Layla Haddad','ليلى حداد'), access: 'active' },
      { id: id('pa'), name: L('Karim Farouk','كريم فاروق'), phone: '', email: '', children: L('Omar Farouk','عمر فاروق'), access: 'none' }
    ]);

    /* health */
    var d1 = id('dr'), d2 = id('dr');
    E.setRecs('health', 'doctors', [
      { id: d1, name: L('Dr. Ines Barros','د. إيناس باروس'), specialty: L('General medicine','طب عام'), schedule: L('Mon, Wed, Fri','الاثنين، الأربعاء، الجمعة'), room: '1A' },
      { id: d2, name: L('Dr. Adel Mansour','د. عادل منصور'), specialty: L('Paediatrics','طب أطفال'), schedule: L('Tue, Thu','الثلاثاء، الخميس'), room: '2B' }
    ]);
    var p1 = id('pt'), p2 = id('pt'), p3 = id('pt');
    E.setRecs('health', 'patients', [
      { id: p1, name: L('Huda Salem','هدى سالم'), dob: '1991-04-12', gender: 'f', phone: '', blood: 'O+', address: '' },
      { id: p2, name: L('Kenji Mori','كينجي موري'), dob: '1985-11-02', gender: 'm', phone: '', blood: 'A−', address: '' },
      { id: p3, name: L('Fatima Zahra','فاطمة الزهراء'), dob: '2016-06-20', gender: 'f', phone: '', blood: 'B+', address: '' }
    ]);
    E.setRecs('health', 'appointments', [
      { id: id('ap'), date: today(0), time: '09:30', patientId: p1, doctorId: d1, reason: L('Follow-up','متابعة'), status: 'checked' },
      { id: id('ap'), date: today(0), time: '11:00', patientId: p3, doctorId: d2, reason: L('Vaccination review','مراجعة تطعيم'), status: 'booked' },
      { id: id('ap'), date: today(1), time: '10:15', patientId: p2, doctorId: d1, reason: L('Blood pressure','قياس ضغط'), status: 'booked' }
    ]);
    E.setRecs('health', 'visits', [
      { id: id('vi'), patientId: p1, date: today(-7), doctorId: d1, complaint: L('Headache for three days','صداع من تلات أيام'), diagnosis: L('Tension headache','صداع توتري'), treatment: L('Rest, hydration, review in a week','راحة وشرب سوائل ومراجعة بعد أسبوع') }
    ]);
    E.setRecs('health', 'prescriptions', [
      { id: id('pr'), patientId: p1, date: today(-7), medicine: L('Paracetamol 500 mg','باراسيتامول 500 مجم'), dose: L('1 tablet, up to 3 a day','قرص واحد، حتى 3 مرات يوميًا'), duration: L('5 days','5 أيام'), doctorId: d1 }
    ]);
    E.setRecs('health', 'invoices', [
      { id: id('hi'), patientId: p1, date: today(-7), description: L('Consultation','كشف'), amount: 80, insurance: 50, paid: 30, status: 'paid' },
      { id: id('hi'), patientId: p3, date: today(0), description: L('Vaccination review','مراجعة تطعيم'), amount: 60, insurance: 0, paid: 0, status: 'unpaid' }
    ]);

    /* government */
    E.setRecs('government', 'requests', [
      { id: id('rq'), code: 'REQ-1042', citizen: L('Samir Ayoub','سمير أيوب'), type: L('Residence certificate','شهادة إقامة'), date: today(-2), assignee: L('Office 3','مكتب 3'), status: 'review' },
      { id: id('rq'), code: 'REQ-1043', citizen: L('Nadia Kamal','نادية كمال'), type: L('Business permit','ترخيص نشاط'), date: today(-1), assignee: L('Office 1','مكتب 1'), status: 'new' },
      { id: id('rq'), code: 'REQ-1039', citizen: L('Peter Novak','بيتر نوفاك'), type: L('Building permit','ترخيص بناء'), date: today(-9), assignee: L('Office 2','مكتب 2'), status: 'done' }
    ]);
    E.setRecs('government', 'licences', [
      { id: id('lc'), holder: L('Cedar Trading','سيدار للتجارة'), type: L('Commercial','تجاري'), number: 'LIC-2201', issued: today(-400), expires: today(320), status: 'active' },
      { id: id('lc'), holder: L('Blue Harbour Cafe','مقهى المرفأ الأزرق'), type: L('Food service','خدمات غذائية'), number: 'LIC-2202', issued: today(-740), expires: today(-20), status: 'active' }
    ]);
    E.setRecs('government', 'registers', [
      { id: id('rg'), entity: L('Cedar Trading','سيدار للتجارة'), type: L('Companies register','سجل الشركات'), number: 'REG-88121', registered: today(-400), status: 'active' }
    ]);
    E.setRecs('government', 'complaints', [
      { id: id('cm'), citizen: L('Hassan Ali','حسن علي'), date: today(-3), subject: L('Street lighting on 4th avenue','إنارة الشارع في شارع 4'), status: 'answered', reply: L('Passed to the maintenance team, work scheduled this week.','أُحيلت إلى فريق الصيانة، والعمل مجدول هذا الأسبوع.') }
    ]);

    /* business */
    var pr1 = id('pd'), pr2 = id('pd'), pr3 = id('pd');
    E.setRecs('business', 'products', [
      { id: pr1, sku: 'SKU-001', name: L('Desk lamp','مصباح مكتب'), category: L('Lighting','إضاءة'), cost: 12, price: 29, stock: 40, reorder: 10 },
      { id: pr2, sku: 'SKU-002', name: L('Notebook A5','دفتر A5'), category: L('Stationery','قرطاسية'), cost: 1.2, price: 3.5, stock: 6, reorder: 20 },
      { id: pr3, sku: 'SKU-003', name: L('Office chair','كرسي مكتب'), category: L('Furniture','أثاث'), cost: 48, price: 95, stock: 0, reorder: 5 }
    ]);
    var cu1 = id('cu');
    E.setRecs('business', 'customers', [
      { id: cu1, name: L('Northline Studio','استوديو نورثلاين'), phone: '', email: '', address: '' },
      { id: id('cu'), name: L('Harbour School','مدرسة المرفأ'), phone: '', email: '', address: '' }
    ]);
    E.setRecs('business', 'sales', [
      { id: id('sa'), date: today(-3), customerId: cu1, productId: pr1, qty: 4, unitPrice: 29, paid: 116 },
      { id: id('sa'), date: today(-1), customerId: cu1, productId: pr2, qty: 10, unitPrice: 3.5, paid: 35 }
    ]);
    E.setRecs('business', 'invoices', [
      { id: id('bi'), number: 'INV-1001', customerId: cu1, date: today(-6), dueDate: today(8), description: L('Lighting order','طلب إضاءة'), amount: 116, paid: 116, status: 'paid' },
      { id: id('bi'), number: 'INV-1002', customerId: cu1, date: today(-2), dueDate: today(12), description: L('Stationery','قرطاسية'), amount: 210, paid: 0, status: 'unpaid' }
    ]);
    var bsu = id('su');
    E.setRecs('business', 'suppliers', [
      { id: bsu, name: L('Delta Supplies','دلتا للتوريدات'), contact: L('R. Menon','ر. مينون'), phone: '', email: '', category: L('Stationery','قرطاسية') }
    ]);
    var bsf = id('sf');
    E.setRecs('business', 'staff', [
      { id: bsf, name: L('Ivan Petrov','إيفان بتروف'), role: L('Warehouse','المخزن'), phone: '', hired: today(-500), salary: 900, status: 'active' }
    ]);

    /* records waiting on a decision, so the approvals inbox shows what it is for */
    var eduStaff = id('sf');
    E.setRecs('education', 'staff', [
      { id: eduStaff, name: L('Nadia Fahmy','نادية فهمي'), role: 'teacher', subject: L('Mathematics','الرياضيات'), phone: '', hired: today(-820), status: 'active' },
      { id: id('sf'), name: L('Karim Saleh','كريم صالح'), role: 'admin', subject: L('Registrar office','مكتب التسجيل'), phone: '', hired: today(-430), status: 'active' }
    ]);
    E.setRecs('education', 'payroll', [
      { id: id('py'), month: today(-1), date: today(-1), employee: eduStaff, basic: 3200, allowances: 450, deductions: 120, status: 'draft' }
    ]);
    E.setRecs('business', 'expenses', [
      { id: id('xp'), date: today(-2), employee: bsf, category: 'travel', amount: 184.5, status: 'submitted',
        notes: L('Airport transfer and parking for the Delta Supplies pickup.','مشاوير المطار والباركنج عند استلام توريد دلتا.') }
    ]);
    E.setRecs('business', 'purchaseOrders', [
      { id: id('po'), date: today(-1), supplier: bsu, item: L('Office chair','كرسي مكتب'), qty: 6, unitPrice: 95, expected: today(6), status: 'sent' }
    ]);
    E.setRecs('business', 'leave', [
      { id: id('lv'), employee: bsf, kind: 'annual', from: today(14), to: today(18), days: 5, status: 'requested',
        notes: L('Family visit, the warehouse team covers the week.','زيارة عائلية، وفريق المخزن بيغطي الأسبوع.') }
    ]);
    E.setRecs('business', 'taxReturns', [
      { id: id('tr'), period: L('Q4 2026','الربع الرابع 2026'), kind: 'vat', date: today(-1), due: today(20), amount: 3820, status: 'draft' }
    ]);
    E.setRecs('government', 'procurement', [
      { id: id('pc'), date: today(-1), ref: 'PR-2207', item: L('Archive shelving, 6 units','أرفف أرشيف، 6 وحدات'), unit: L('Records office','مكتب السجلات'), supplier: L('Cedar Trading','سيدار للتجارة'), amount: 1450, status: 'sent' }
    ]);
    E.setRecs('health', 'discharges', [
      { id: id('dc'), patient: p2, admitted: today(-3), discharged: today(0), date: today(0), diagnosis: L('Community-acquired pneumonia','التهاب رئوي مكتسب من المجتمع'), plan: L('Antibiotics for five more days, clinic review next week.','مضاد حيوي خمسة أيام أيضًا، ومراجعة العيادة الأسبوع القادم.'), status: 'draft' }
    ]);
  }

  window.Custom = window.Custom || {};
  window.Custom.seed = seed;
})();
/* Masar — views: dashboard, sector home, module pages, reports, settings, search. */

(function () {
  'use strict';
  var M = window.Masar, S = window.Schema, E = window.Masar.engine;
  var h = M.h, t = M.t, lang = function () { return M.lang; };
  var n = function (x) { return x[lang()] || x.en; };

  function need(user, sectorId, moduleId) {
    if (!E.canView(user, sectorId, moduleId)) {
      return h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, h('p', { text: t('noAccess') })));
    }
    return null;
  }

  function tile(label, value, detail) {
    return h('div', { class: 'stat-card' },
      h('div', { class: 'k', text: label }),
      h('div', { class: 'v', text: value }),
      detail ? h('div', { class: 'd', text: detail }) : null
    );
  }

  /* ---------- dashboard ---------- */

  /* آخر ما فتحته: زي «Recent» في NetSuite/Odoo — يبقى في المتصفح، من غير سيرفر */
  var RECENT_KEY = 'masar:recent:v1';
  function recentList() {
    try { var a = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function pushRecent(hash, label) {
    if (!hash || !label) return;
    var a = recentList().filter(function (x) { return x.hash !== hash; });
    a.unshift({ hash: hash, label: label, at: new Date().toISOString() });
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(a.slice(0, 6))); } catch (e) {}
  }

  function dashboard(container) {
    var user = M.currentUser();
    var s = M.settings();
    container.appendChild(h('div', { class: 'page-title' },
      h('div', null,
        h('h1', { text: s.institution || t('app') }),
        h('p', { text: t('tagline') })
      )
    ));

    var sectors = E.visibleSectors(user);
    var stats = h('div', { class: 'stat-row' });

    var students = E.recs('education', 'students').length;
    var todayAppts = E.recs('health', 'appointments').filter(function (a) { return a.date === M.todayISO(); }).length;
    var openReq = E.recs('government', 'requests').filter(function (r) { return r.status !== 'done' && r.status !== 'rejected'; }).length;
    var lowStock = E.recs('business', 'products').filter(function (p) { return (Number(p.stock) || 0) <= (Number(p.reorder) || 0); }).length;

    if (E.canView(user, 'education', 'students')) stats.appendChild(tile(n({ en: 'Students', ar: 'الطلاب' }), String(students)));
    if (E.canView(user, 'health', 'appointments')) stats.appendChild(tile(n({ en: 'Appointments today', ar: 'مواعيد اليوم' }), String(todayAppts)));
    if (E.canView(user, 'government', 'requests')) stats.appendChild(tile(n({ en: 'Open requests', ar: 'طلبات مفتوحة' }), String(openReq)));
    if (E.canView(user, 'business', 'products')) stats.appendChild(tile(n({ en: 'Items at reorder level', ar: 'أصناف عند حد الطلب' }), String(lowStock)));
    container.appendChild(stats);

    /* آخر ما فتحته — زيه زي Recent في NetSuite/Odoo */
    var recents = recentList().filter(function (r) { return r && r.hash && r.label; });
    if (recents.length) {
      var panel = h('div', { class: 'panel' },
        h('div', { class: 'panel-head' },
          h('h2', { text: t('recent') }),
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('recentClear'), onclick: function () {
            try { localStorage.removeItem(RECENT_KEY); } catch (e) {}
            M.render();
          } })
        ),
        h('div', { class: 'panel-body' },
          h('div', { class: 'recent-list' }, recents.map(function (r) {
            return h('a', { class: 'recent-item', href: r.hash, text: r.label });
          }))
        )
      );
      container.appendChild(panel);
    }
    if (window.Approvals && window.Approvals.panel) {
      var inbox = window.Approvals.panel();
      if (inbox) container.appendChild(inbox);
    }

    var grid = h('div', { class: 'sector-grid' });
    sectors.forEach(function (sec) {
      var visible = sec.modules.filter(function (m) { return E.canView(user, sec.id, m.id); });
      var card = h('article', { class: 'sector-card is-live' },
        h('div', { class: 'top' },
          h('div', { class: 'glyph' }, E.icon(sec.id === 'education' ? 'book' : sec.id === 'health' ? 'stethoscope' : sec.id === 'government' ? 'badge' : 'cart')),
          h('span', { class: 'badge ok', text: visible.length + ' ' + n({ en: 'modules', ar: 'وحدات' }) })
        ),
        h('h3', { text: n(sec.name) }),
        h('p', { text: n(sec.desc) })
      );
      var links = h('div', { class: 'tool-links' });
      visible.slice(0, 6).forEach(function (m) {
        links.appendChild(h('a', { href: '#/' + sec.id + '/' + m.id, text: n(m.name) }));
      });
      card.appendChild(links);
      grid.appendChild(card);
    });
    container.appendChild(grid);
  }

  /* ---------- sector home ---------- */

  function sectorHome(container, sectorId) {
    var user = M.currentUser();
    var sec = S.findSector(sectorId);
    if (!sec) { M.navigate('/'); return; }
    if (!E.visibleSectors(user).some(function (x) { return x.id === sectorId; })) {
      container.appendChild(need(user, sectorId, sec.modules[0].id));
      return;
    }
    container.appendChild(h('div', { class: 'page-title' },
      h('div', null, h('h1', { text: n(sec.name) }), h('p', { text: n(sec.desc) })),
      h('div', { class: 'title-actions' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('reports'), onclick: function () { M.navigate('/' + sectorId + '/' + sec.modules[0].id + '/report'); } })
      )
    ));
    var grid = h('div', { class: 'grid-3' });
    sec.modules.forEach(function (mod) {
      if (!E.canView(user, sectorId, mod.id)) return;
      var count = E.recs(sectorId, mod.id).length;
      grid.appendChild(h('article', { class: 'card' },
        h('div', { class: 'card-icon' }, E.icon(mod.icon)),
        h('h3', null, h('a', { href: '#/' + sectorId + '/' + mod.id, style: 'text-decoration:none;color:inherit', text: n(mod.name) })),
        h('p', { class: 'small muted', text: count + ' ' + t('count') }),
        h('a', { class: 'card-link', href: '#/' + sectorId + '/' + mod.id, text: t('open') + ' →' })
      ));
    });
    container.appendChild(grid);
  }

  /* ---------- module ---------- */

  function modulePage(container, sectorId, moduleId) {
    var user = M.currentUser();
    var sec = S.findSector(sectorId), mod = S.findModule(sectorId, moduleId);
    if (!sec || !mod) { M.navigate('/'); return; }
    if (!E.canView(user, sectorId, moduleId)) { container.appendChild(need(user, sectorId, moduleId)); return; }
    pushRecent('#/' + sectorId + '/' + moduleId, (mod.name[lang()] || mod.name.en) + ' — ' + (sec.name[lang()] || sec.name.en));
    E.listView(container, sec, mod);
  }

  /* ---------- module report ---------- */

  function reportPage(container, sectorId, moduleId) {
    var user = M.currentUser();
    var sec = S.findSector(sectorId), mod = S.findModule(sectorId, moduleId);
    if (!sec || !mod) { M.navigate('/'); return; }
    if (!E.canView(user, sectorId, moduleId)) { container.appendChild(need(user, sectorId, moduleId)); return; }

    var rows = E.recs(sectorId, moduleId);
    container.appendChild(h('div', { class: 'page-title' },
      h('div', null, h('h1', { text: t('reports') + ' — ' + n(mod.name) }), h('p', { text: M.fmtDate(M.todayISO()) })),
      h('div', { class: 'title-actions' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: t('exportCsv'), onclick: function () { E.exportModule(sec, mod, 'csv'); } }),
        h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: t('print'), onclick: function () { M.printSection(t('reports') + ' — ' + n(mod.name)); } })
      )
    ));

    var money = mod.fields.filter(function (f) { return f.type === 'money'; });
    var stats = h('div', { class: 'stat-row' });
    stats.appendChild(tile(t('count'), String(rows.length)));
    money.forEach(function (f) {
      var total = rows.reduce(function (s, r) { return s + (Number(r[f.id]) || 0); }, 0);
      stats.appendChild(tile(n(f.label), M.money(total)));
    });
    container.appendChild(stats);

    mod.fields.filter(function (f) { return f.type === 'select'; }).forEach(function (f) {
      var counts = {};
      rows.forEach(function (r) { var v = r[f.id] || '—'; counts[v] = (counts[v] || 0) + 1; });
      var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      if (!keys.length) return;
      var table = h('table', { class: 'data-table' }, h('thead', null, h('tr', null,
        h('th', { text: n(f.label) }), h('th', { text: t('count') }), h('th', { text: '%' })
      )));
      var tb = h('tbody');
      keys.forEach(function (k) {
        var pct = rows.length ? (counts[k] / rows.length * 100) : 0;
        tb.appendChild(h('tr', null,
          h('td', { text: E.optLabel(f, k) || k }),
          h('td', { text: String(counts[k]) }),
          h('td', { text: pct.toFixed(0) + '%' })
        ));
      });
      table.appendChild(tb);
      container.appendChild(h('div', { class: 'panel' },
        h('div', { class: 'panel-head' }, h('h2', { text: n(f.label) })),
        h('div', { class: 'panel-body tight', style: 'overflow-x:auto' }, table)
      ));
    });
  }

  /* ---------- settings ---------- */

  /* نسخة احتياطية — زي Database backup في Odoo وERPNext: كل بيانات مساحة العمل في ملف JSON واحد.
     الاستعادة بتسأل الأول، ولا تمسح أي شيء إلا بعد موافقة الزائر. */
  function backupDump() {
    var out = { app: 'masar', v: 2, at: new Date().toISOString(), data: {} };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) out.data[k.slice(PREFIX.length)] = localStorage.getItem(k);
      }
    } catch (e) {}
    return out;
  }
  function backupDownload() {
    var dump = backupDump();
    var n = Object.keys(dump.data).length;
    if (!n) { M.toast(lang() === 'ar' ? 'لا بيانات تُحفظ بعد.' : 'There is no data to back up yet.', 'warn'); return; }
    var blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'masar-backup-' + todayISO() + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode && a.parentNode.removeChild(a); }, 1500);
    M.toast(lang() === 'ar' ? 'اتنزّل الملف — فيه ' + n + ' مجموعة بيانات.' : 'File downloaded with ' + n + ' data sets.', 'ok');
  }
  function backupRestore(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      var dump = null;
      try { dump = JSON.parse(String(fr.result)); } catch (e) {}
      if (!dump || dump.app !== 'masar' || !dump.data) {
        M.toast(lang() === 'ar' ? 'هذا الملف ليس نسخة احتياطية من مسار.' : 'That file is not a Masar backup.', 'warn');
        return;
      }
      var keys = Object.keys(dump.data);
      var msg = lang() === 'ar'
        ? 'الاستعادة هتكتب ' + keys.length + ' مجموعة بيانات من النسخة الاحتياطية فوق ما هو موجود الآن. تحب نكمل؟'
        : 'Restoring will write ' + keys.length + ' data sets from the backup over the current ones. Continue?';
      if (!confirm(msg)) return;
      try {
        for (var i = 0; i < keys.length; i++) localStorage.setItem(PREFIX + keys[i], dump.data[keys[i]]);
      } catch (e) {}
      M.toast(lang() === 'ar' ? 'تمت الاستعادة.' : 'Restored.', 'ok');
      location.reload();
    };
    fr.readAsText(file);
  }

  function workspaceSettings(container) {
    var user = M.currentUser();
    var s = M.settings();
    container.appendChild(h('div', { class: 'page-title' }, h('div', null, h('h1', { text: t('workspace') }))));

    var inst = h('input', { type: 'text', value: s.institution || '' });
    var cur = h('input', { type: 'text', value: s.currency || '$', maxlength: '4' });
    var term = h('input', { type: 'text', value: s.term || '', placeholder: lang() === 'ar' ? 'مثال: الفصل الأول 2026' : 'e.g. Term 1, 2026' });

    container.appendChild(h('div', { class: 'panel' },
      h('div', { class: 'panel-head' }, h('h2', { text: t('institution') })),
      h('div', { class: 'panel-body' },
        h('div', { class: 'form-grid' },
          h('div', { class: 'field' }, h('label', { text: t('institution') }), inst),
          h('div', { class: 'field' }, h('label', { text: t('currency') }), cur),
          h('div', { class: 'field' }, h('label', { text: t('term') }), term)
        ),
        h('div', { class: 'row-actions' },
          h('button', { class: 'btn btn-primary', type: 'button', text: t('save'), onclick: function () {
            M.store.set('settings', { institution: inst.value.trim(), currency: cur.value.trim() || '$', term: term.value.trim() });
            M.toast(t('savedSettings'), 'ok');
            M.render();
          } }),
          h('button', { class: 'btn btn-ghost', type: 'button', text: t('signOut'), onclick: function () { M.signOut(); location.reload(); } })
        ),
        h('div', { class: 'hint-box', 'data-cloud-hide': '1' }, t('deviceOnly')),
        h('div', { class: 'hint-box', 'data-cloud-hide': '1' }, t('localNote'))
      )
    ));

    container.appendChild(h('div', { class: 'panel' },
      h('div', { class: 'panel-head' }, h('h2', { text: lang() === 'ar' ? 'البيانات' : 'Data' })),
      h('div', { class: 'panel-body' },
        h('div', { class: 'row-actions' },
          h('button', { class: 'btn btn-ghost', type: 'button', text: lang() === 'ar' ? 'نسخة احتياطية (JSON)' : 'Backup (JSON)', onclick: function () { backupDownload(); } }),
          (function () {
            var inp = h('input', { type: 'file', accept: 'application/json,.json', style: 'display:none', onchange: function (e) { backupRestore(e.target.files && e.target.files[0]); } });
            var b = h('button', { class: 'btn btn-ghost', type: 'button', text: lang() === 'ar' ? 'استعادة من ملف' : 'Restore from file', onclick: function () { inp.click(); } });
            return h('span', { style: 'display:inline-flex' }, b, inp);
          })(),
          h('button', { class: 'btn btn-ghost', type: 'button', text: t('demo'), onclick: function () {
            window.Custom.seed(); M.toast(t('sampleDone'), 'ok'); M.render();
          } }),
          h('button', { class: 'btn btn-accent', type: 'button', text: t('clearAll'), onclick: function () {
            if (!confirm(t('clearConfirm'))) return;
            M.store.wipe(); M.toast(t('cleared'), 'ok'); location.reload();
          } })
        )
      )
    ));

    container.appendChild(h('div', { class: 'panel' },
      h('div', { class: 'panel-head' }, h('h2', { text: lang() === 'ar' ? 'حذف الحساب' : 'Delete account' })),
      h('div', { class: 'panel-body' },
        h('p', { class: 'small muted', text: lang() === 'ar'
          ? 'يمسح مساحة العمل من هذا المتصفح، ويمسح النسخة المتزامنة من قاعدة البيانات أيضًا. لا يمكن التراجع.'
          : 'Removes the workspace from this browser and deletes the synced copy from the database. It cannot be undone.' }),
        h('div', { class: 'row-actions' },
          h('button', { class: 'btn btn-accent', type: 'button', text: lang() === 'ar' ? 'احذف حسابي وبياناتي' : 'Delete my account and data', onclick: deleteAccountFlow })
        )
      )
    ));
  }

  function deleteAccountFlow() {
    var word = lang() === 'ar' ? 'حذف' : 'DELETE';
    var input = h('input', { type: 'text', placeholder: word, 'aria-label': word, autocomplete: 'off' });
    var body = h('div', null,
      h('p', { text: lang() === 'ar'
        ? 'هذا يمسح مساحة العمل من هذا المتصفح، ويمسح النسخة المتزامنة من قاعدة البيانات. لا رجوع.'
        : 'This removes the workspace from this browser and deletes the synced copy from the database. There is no undo.' }),
      h('p', { class: 'small muted', text: lang() === 'ar'
        ? 'تسجيل الدخول نفسه (البريد وكلمة السر) يبقى حتى يُطلب حذفه.'
        : 'The sign-in itself (email and password) stays until it is removed on request.' }),
      h('div', { class: 'field' },
        h('label', { text: lang() === 'ar' ? 'اكتب ' + word + ' للتأكيد' : 'Type ' + word + ' to confirm' }), input)
    );
    M.modal({
      title: lang() === 'ar' ? 'حذف الحساب والبيانات' : 'Delete account and data',
      body: body,
      buttons: [
        { label: lang() === 'ar' ? 'إلغاء' : 'Cancel' },
        { label: lang() === 'ar' ? 'احذف' : 'Delete', kind: 'danger', onClick: function () {
          if (String(input.value || '').trim().toUpperCase() !== word.toUpperCase()) {
            M.toast(lang() === 'ar' ? 'اكتب الكلمة زي ما هي للتأكيد.' : 'Type the word exactly to confirm.', 'err');
            input.focus();
            return false;
          }
          runDeleteAccount();
          return true;
        } }
      ]
    });
    setTimeout(function () { input.focus(); }, 60);
  }

  function runDeleteAccount() {
    var SB = 'https://looepytttvyowhtenmnp.supabase.co';
    var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem('madar.cloud.session') || 'null'); } catch (e) {}
    function localOnly() {
      M.store.wipe();
      try { localStorage.removeItem('madar.cloud.session'); } catch (e) {}
      location.reload();
    }
    if (!raw || !raw.uid || !raw.at) { localOnly(); return; }
    fetch(SB + '/rest/v1/madar_workspaces?user_id=eq.' + encodeURIComponent(raw.uid), {
      method: 'DELETE',
      headers: { apikey: KEY, Authorization: 'Bearer ' + raw.at }
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      localOnly();
    }).catch(function () {
      M.toast(lang() === 'ar'
        ? 'لا يمكن مسح النسخة المتزامنة، فلم يحدث حذف. جرّب مرة أخرى.'
        : 'Could not delete the synced copy, so nothing was removed. Try again.', 'err');
    });
  }

  function usersSettings(container) {
    var user = M.currentUser();
    container.appendChild(h('div', { class: 'page-title' },
      h('div', null, h('h1', { text: t('users') }), h('p', { text: t('roleNote') })),
      h('div', { class: 'title-actions' },
        h('button', { class: 'btn btn-primary', type: 'button', text: '+ ' + t('addUser'), onclick: function () { addUserModal(); } })
      )
    ));

    var table = h('table', { class: 'data-table' }, h('thead', null, h('tr', null,
      h('th', { text: t('name') }), h('th', { text: t('role') }), h('th', { text: t('sections') }), h('th', { text: t('actions') })
    )));
    var tb = h('tbody');
    M.users().forEach(function (u) {
      var roleText = u.role === 'owner' ? (lang() === 'ar' ? 'مالك' : 'Owner') : Object.keys(u.roles || {}).map(function (sid) {
        var r = (S.roles[sid] || []).filter(function (x) { return x.id === u.roles[sid]; })[0];
        return (S.findSector(sid) ? n(S.findSector(sid).name) : sid) + ': ' + (r ? n(r.name) : u.roles[sid]);
      }).join(' · ');
      var tr = h('tr', null,
        h('td', { text: u.name }),
        h('td', { text: roleText }),
        h('td', { text: Object.keys(u.roles || {}).map(function (sid) { return S.findSector(sid) ? n(S.findSector(sid).name) : sid; }).join(', ') || '—' })
      );
      var acts = h('td', null, h('div', { class: 'row-actions' }));
      if (u.role !== 'owner' && user.role === 'owner') {
        acts.firstChild.appendChild(h('button', { class: 'icon-btn danger', type: 'button', text: t('delete'), onclick: function () {
          if (!confirm(t('confirmDelete'))) return;
          M.setUsers(M.users().filter(function (x) { return x.id !== u.id; }));
          M.render();
        } }));
      }
      tr.appendChild(acts);
      tb.appendChild(tr);
    });
    table.appendChild(tb);
    container.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body tight', style: 'overflow-x:auto' }, table)));
  }

  function addUserModal() {
    var name = h('input', { type: 'text' });
    var code = h('input', { type: 'text', inputmode: 'numeric', maxlength: '8' });
    var grid = h('div', { class: 'form-grid' },
      h('div', { class: 'field full' }, h('label', { text: t('yourName') }), name),
      h('div', { class: 'field full' }, h('label', { text: t('accessCode') }), code)
    );
    var picks = h('div', { class: 'form-grid' });
    var chosen = {};
    S.sectors.forEach(function (sec) {
      var sel = h('select');
      sel.appendChild(h('option', { value: '', text: '—' }));
      (S.roles[sec.id] || []).forEach(function (r) { sel.appendChild(h('option', { value: r.id, text: n(r.name) })); });
      sel.addEventListener('change', function () { if (sel.value) chosen[sec.id] = sel.value; else delete chosen[sec.id]; });
      picks.appendChild(h('div', { class: 'field' }, h('label', { text: n(sec.name) }), sel));
    });
    grid.appendChild(h('div', { class: 'full' }, h('label', { class: 'label', text: t('sections') }), picks));

    M.modal({
      title: t('addUser'), body: grid,
      buttons: [
        { label: t('cancel'), kind: 'ghost' },
        { label: t('save'), kind: 'primary', onClick: function () {
          if (!name.value.trim() || !/^\d{4,8}$/.test(code.value)) { M.toast(t('required'), 'bad'); return false; }
          M.addUser({ name: name.value.trim(), code: code.value, roles: chosen, role: 'member' }).then(function () {
            M.toast(t('saved'), 'ok'); M.render();
          });
          return true;
        } }
      ]
    });
  }

  /* ---------- search ---------- */

  function searchView(container, term) {
    var user = M.currentUser();
    container.appendChild(h('div', { class: 'page-title' }, h('div', null, h('h1', { text: t('search') }), h('p', { text: '“' + term + '”' }))));
    if (!term || term.length < 2) {
      container.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, h('p', { class: 'muted', text: t('searchEmpty') }))));
      return;
    }
    var q = term.toLowerCase();
    var hits = 0;
    E.visibleSectors(user).forEach(function (sec) {
      sec.modules.forEach(function (mod) {
        if (!E.canView(user, sec.id, mod.id)) return;
        var rows = E.recs(sec.id, mod.id).filter(function (r) {
          return JSON.stringify(r).toLowerCase().indexOf(q) >= 0;
        }).slice(0, 8);
        if (!rows.length) return;
        hits += rows.length;
        var table = h('table', { class: 'data-table' });
        var cols = (mod.columns || []).slice(0, 4);
        var head = h('tr');
        cols.forEach(function (c) {
          head.appendChild(h('th', { text: E.COMPUTED_LABELS[c] ? n(E.COMPUTED_LABELS[c]) : (mod.fields.filter(function (f) { return f.id === c; })[0] || { label: { en: c, ar: c } }).label[lang()] }));
        });
        table.appendChild(h('thead', null, head));
        var tb = h('tbody');
        rows.forEach(function (r) {
          var tr = h('tr');
          cols.forEach(function (c) { tr.appendChild(h('td', { text: E.cellText(sec.id, mod, r, c) })); });
          tb.appendChild(tr);
        });
        table.appendChild(tb);
        container.appendChild(h('div', { class: 'panel' },
          h('div', { class: 'panel-head' },
            h('h2', null, h('a', { href: '#/' + sec.id + '/' + mod.id, text: n(sec.name) + ' · ' + n(mod.name) })),
            h('span', { class: 'muted small', text: rows.length + ' ' + t('of') + ' ' + E.recs(sec.id, mod.id).length })
          ),
          h('div', { class: 'panel-body tight', style: 'overflow-x:auto' }, table)
        ));
      });
    });
    if (!hits) container.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, h('p', { class: 'muted', text: t('noResults') }))));
  }

  /* ---------- routes ---------- */

  function guard(fn) {
    return function (parts, container) {
      var user = M.currentUser();
      if (!user) { document.dispatchEvent(new CustomEvent('masar:needsignin')); return; }
      E.paintShell(parts[0], parts[1]);
      fn(parts, container);
    };
  }

  M.route([], guard(function (p, c) { dashboard(c); }));
  M.route(['approvals'], guard(function (p, c) { if (window.Approvals) window.Approvals.view(c); }));
  M.route(['enquiries'], guard(function (p, c) { if (window.Enquiries) window.Enquiries.inbox(c); }));
  M.route(['*'], guard(function (p, c) {
    if (p[0] === 'settings') { M.navigate('/settings/workspace'); return; }
    sectorHome(c, p[0]);
  }));
  M.route(['settings', 'workspace'], guard(function (p, c) { workspaceSettings(c); }));
  M.route(['settings', 'users'], guard(function (p, c) { usersSettings(c); }));
  M.route(['*', '*'], guard(function (p, c) {
    if (p[0] === 'search') return searchView(c, decodeURIComponent(p[1] || ''));
    modulePage(c, p[0], p[1]);
  }));
  M.route(['*', '*', 'report'], guard(function (p, c) { reportPage(c, p[0], p[1]); }));

  M.views = { dashboard: dashboard, sectorHome: sectorHome, modulePage: modulePage, reportPage: reportPage, searchView: searchView };
})();
/* Masar — boot: sign-in screen, workspace creation, first render. */

(function () {
  'use strict';
  var M = window.Masar;
  var h = M.h, t = M.t;

  var login = document.getElementById('login');
  var app = document.getElementById('app');

  function showLogin() {
    app.hidden = true;
    login.hidden = false;
    fillUsers();
    var createForm = document.getElementById('form-create');
    var signinForm = document.getElementById('form-signin');
    if (!M.users().length) {
      switchTab('create');
      createForm.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = false; });
    } else {
      switchTab('signin');
    }
    document.querySelectorAll('#form-create button[type=submit]').forEach(function (b) {
      b.style.display = M.users().length ? 'none' : '';
    });
  }

  function showApp() {
    login.hidden = true;
    app.hidden = false;
    if (!location.hash) location.hash = '#/';
    M.render();
  }

  function fillUsers() {
    var sel = document.getElementById('si-user');
    sel.innerHTML = '';
    M.users().forEach(function (u) {
      var o = document.createElement('option');
      o.value = u.id;
      o.textContent = u.name + (u.role === 'owner' ? ' — owner' : '');
      sel.appendChild(o);
    });
  }

  function switchTab(which) {
    var signinForm = document.getElementById('form-signin');
    var createForm = document.getElementById('form-create');
    var isCreate = which === 'create';
    signinForm.hidden = isCreate;
    createForm.hidden = !isCreate;
    document.querySelectorAll('#tab-signin, #tab-signin-ar').forEach(function (b) { b.setAttribute('aria-selected', String(!isCreate)); });
    document.querySelectorAll('#tab-create, #tab-create-ar').forEach(function (b) { b.setAttribute('aria-selected', String(isCreate)); });
  }

  document.querySelectorAll('#tab-signin, #tab-signin-ar').forEach(function (b) {
    b.addEventListener('click', function () { switchTab('signin'); });
  });
  document.querySelectorAll('#tab-create, #tab-create-ar').forEach(function (b) {
    b.addEventListener('click', function () { switchTab('create'); });
  });

  document.getElementById('form-signin').addEventListener('submit', function (e) {
    e.preventDefault();
    var uid = document.getElementById('si-user').value;
    var code = document.getElementById('si-code').value;
    M.signIn(uid, code).then(function (ok) {
      if (!ok) { M.toast(t('wrongCode'), 'bad'); return; }
      document.getElementById('si-code').value = '';
      showApp();
    });
  });

  document.getElementById('form-create').addEventListener('submit', function (e) {
    e.preventDefault();
    var inst = document.getElementById('cr-inst').value.trim();
    var name = document.getElementById('cr-name').value.trim();
    var code = document.getElementById('cr-code').value.trim();
    var cur = document.getElementById('cr-cur').value.trim() || '$';
    if (!inst || !name) { M.toast(t('required'), 'bad'); return; }
    if (!/^\d{4,8}$/.test(code)) { M.toast(t('accessCode'), 'bad'); return; }
    M.createWorkspace({ institution: inst, name: name, code: code, currency: cur }).then(function () {
      M.toast(t('saved'), 'ok');
      showApp();
    });
  });

  document.addEventListener('masar:needsignin', showLogin);

  document.addEventListener('masar:lang', function () {
    if (!app.hidden) {
      M.render();
    }
    fillUsers();
  });

  window.addEventListener('hashchange', function () {
    if (!M.currentUser()) return;
    // close the mobile drawer after navigation
    var side = document.getElementById('side');
    if (side) side.classList.remove('open');
  });

  var qs = new URLSearchParams(location.search);
  if (!M.currentUser() && qs.get('demo') === '1') {
    M.createWorkspace({ institution: 'Cedar International School', name: 'Demo owner', code: '1234', currency: '$' })
      .then(function () { if (window.Custom && window.Custom.seed) window.Custom.seed(); showApp(); });
  } else if (M.currentUser()) showApp();
  else showLogin();
})();
