/* Madar — education verticals: schools, universities and training centres.
   Each vertical gets its own tools on the same login, the same students and the
   same records. Everything is computed from records already stored by the
   education section; nothing here invents a curriculum, a grade or a result. */
(function () {
  'use strict';
  var M = window.Masar;
  if (!M) return;
  var h = M.h, store = M.store;
  function L() { return M.lang === 'ar' ? 'ar' : 'en'; }
  function tx(en, ar) { return L() === 'ar' ? ar : en; }
  function recs(mod) { return store.get('data.education.' + mod, []) || []; }
  function put(mod, list) { store.set('data.education.' + mod, list); }
  function uid() { return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function num(x) { return Number(x || 0); }
  function nameOf(list, id) {
    var r = list.filter(function (x) { return x.id === id; })[0];
    return r ? (r.name || r.title || r.code || id) : '—';
  }

  /* ---------- page parts ---------- */
  function title(main, sub) {
    return h('div', { class: 'page-title' }, h('div', null,
      h('h1', { text: main }), sub ? h('p', { text: sub }) : null));
  }
  function table(head, rows, empty) {
    if (!rows.length) return h('p', { class: 'muted', style: 'unicode-bidi:plaintext', text: empty });
    var t = h('table', { class: 'table' });
    t.appendChild(h('thead', null, h('tr', null, head.map(function (x) { return h('th', { text: x }); }))));
    t.appendChild(h('tbody', null, rows.map(function (r) {
      return h('tr', null, r.map(function (c) { return h('td', { style: 'unicode-bidi:plaintext', text: String(c) }); }));
    })));
    return h('div', { style: 'overflow-x:auto' }, t);
  }
  function panel(heading, body) {
    return h('div', { class: 'panel' }, h('div', { class: 'panel-body' },
      h('h2', { style: 'margin:0 0 8px;font-size:1rem', text: heading }), body));
  }
  function sampleNote() {
    return h('p', { class: 'muted small', style: 'margin-top:12px;unicode-bidi:plaintext', text: tx(
      'Sample data only. Every record here is an example for the prototype; no real student or trainee data belongs on this screen.',
      'بيانات نموذجية فقط. كل سجل هنا مثال للعرض التجريبي؛ مفيش بيانات طلاب أو متدربين حقيقية على الشاشة دي.') });
  }
  function input(attrs) {
    var a = { style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px;min-width:150px' };
    Object.keys(attrs || {}).forEach(function (k) { a[k] = attrs[k]; });
    return h('input', a);
  }
  function select(options, value) {
    var s = h('select', { style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px;min-width:150px' });
    options.forEach(function (o) {
      var el = h('option', { value: o.v, text: o.t });
      if (o.v === value) el.selected = true;
      s.appendChild(el);
    });
    return s;
  }
  function labelled(label, el) {
    return h('div', null, h('label', { class: 'small muted', text: label }), h('div', null, el));
  }
  function row() { return h('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:10px' }); }

  /* ---------- verticals ---------- */
  var VERT = {
    schools: { en: 'Schools', ar: 'مدارس' },
    universities: { en: 'Universities', ar: 'جامعات' },
    training: { en: 'Training centres', ar: 'مراكز تدريب' }
  };
  function vertical() {
    var v = store.get('vertical.education', 'schools');
    return VERT[v] ? v : 'schools';
  }
  var MODS = {
    schools: [
      { id: 'timetable', name: { en: 'Timetable', ar: 'الجدول الدراسي' }, icon: 'calendar' },
      { id: 'admissions', name: { en: 'Admissions', ar: 'القبول والتسجيل' }, icon: 'users' }
    ],
    universities: [
      { id: 'registration', name: { en: 'Course registration', ar: 'تسجيل المقررات' }, icon: 'grid' },
      { id: 'results', name: { en: 'Results and average', ar: 'النتائج والمعدل' }, icon: 'chart' }
    ],
    training: [
      { id: 'cohorts', name: { en: 'Course runs', ar: 'دفعات التدريب' }, icon: 'calendar' },
      { id: 'completion', name: { en: 'Completion check', ar: 'فحص الإتمام' }, icon: 'check' }
    ]
  };
  var ALL_IDS = [];
  Object.keys(MODS).forEach(function (k) { MODS[k].forEach(function (m) { ALL_IDS.push(m.id); }); });

  function syncModules() {
    var S = window.Schema;
    var edu = S && S.sectors && S.sectors.filter(function (s) { return s.id === 'education'; })[0];
    if (!edu) return;
    edu.modules = edu.modules.filter(function (m) { return ALL_IDS.indexOf(m.id) < 0; });
    MODS[vertical()].forEach(function (m) {
      edu.modules.push({ id: m.id, name: m.name, icon: m.icon, custom: m.id,
        fields: [{ id: 'title', label: { en: 'Title', ar: 'العنوان' }, type: 'text' }], columns: ['title'] });
    });
  }
  function setVertical(v) {
    store.set('vertical.education', v);
    syncModules();
    if (location.hash !== '#/education') location.hash = '#/education';
    if (M.render) M.render();
  }

  /* ---------- schools: timetable ---------- */
  var DAYS = [
    { en: 'Monday', ar: 'الاثنين' }, { en: 'Tuesday', ar: 'الثلاثاء' }, { en: 'Wednesday', ar: 'الأربعاء' },
    { en: 'Thursday', ar: 'الخميس' }, { en: 'Friday', ar: 'الجمعة' }
  ];
  function dayName(i) { return DAYS[i] ? (L() === 'ar' ? DAYS[i].ar : DAYS[i].en) : '—'; }

  function clashes(rows) {
    var seen = {}, out = [];
    rows.forEach(function (r) {
      if (!r.teacher) return;
      var k = r.teacher + '|' + r.day + '|' + r.period;
      if (seen[k]) out.push({ teacher: r.teacher, day: r.day, period: r.period, a: seen[k], b: r });
      else seen[k] = r;
    });
    return out;
  }

  function paintTimetable(root) {
    var classes = recs('classes');
    var rows = recs('timetable');
    var state = { classId: (classes[0] || {}).id };
    M.clear(root);
    root.appendChild(title(tx('Timetable', 'الجدول الدراسي'),
      tx('Weekly periods per class, with a teacher clash check.', 'الحصص الأسبوعية لكل صف، مع فحص تعارض المعلّم.')));

    var pick = row();
    var sel = select(classes.map(function (c) { return { v: c.id, t: c.name || c.id }; }), state.classId);
    sel.addEventListener('change', function () { state.classId = sel.value; paintTimetable(root); });
    pick.appendChild(labelled(tx('Class', 'الصف'), sel));
    var daySel = select(DAYS.map(function (d, i) { return { v: String(i), t: dayName(i) }; }), '0');
    var perIn = input({ type: 'number', min: '1', max: '9', placeholder: '1', style: 'width:90px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var subIn = input({ placeholder: tx('Subject', 'المادة') });
    var teaIn = input({ placeholder: tx('Teacher', 'المعلّم') });
    var addBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add period', 'إضافة حصة') });
    addBtn.addEventListener('click', function () {
      if (!subIn.value.trim() || !teaIn.value.trim()) {
        M.toast(tx('Subject and teacher are required.', 'المادة والمعلّم مطلوبين.'), 'warn');
        return;
      }
      var list = recs('timetable');
      list.push({ id: uid(), classId: state.classId, day: num(daySel.value), period: num(perIn.value) || 1,
        subject: subIn.value.trim(), teacher: teaIn.value.trim() });
      put('timetable', list);
      M.toast(tx('Period added.', 'تمت إضافة الحصة.'), 'ok');
      paintTimetable(root);
    });
    pick.appendChild(labelled(tx('Day', 'اليوم'), daySel));
    pick.appendChild(labelled(tx('Period', 'الحصة'), perIn));
    pick.appendChild(labelled(tx('Subject', 'المادة'), subIn));
    pick.appendChild(labelled(tx('Teacher', 'المعلّم'), teaIn));
    pick.appendChild(addBtn);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, pick)));

    var mine = rows.filter(function (r) { return r.classId === state.classId; });
    var grid = [tx('Period', 'الحصة')].concat(DAYS.map(function (d, i) { return dayName(i); }));
    var body = [];
    for (var p = 1; p <= 8; p++) {
      var line = [String(p)];
      for (var d = 0; d < DAYS.length; d++) {
        var cell = mine.filter(function (r) { return num(r.period) === p && num(r.day) === d; })[0];
        line.push(cell ? (cell.subject + ' · ' + cell.teacher) : '—');
      }
      body.push(line);
    }
    root.appendChild(panel(tx('Week', 'الأسبوع'), table(grid, body, tx('No periods yet.', 'مفيش حصص بعد.'))));

    var cl = clashes(rows);
    root.appendChild(panel(tx('Teacher clashes', 'تعارض المعلّمين'),
      table([tx('Teacher', 'المعلّم'), tx('Day', 'اليوم'), tx('Period', 'الحصة'), tx('Class A', 'الصف الأول'), tx('Class B', 'الصف الثاني')],
        cl.map(function (c) {
          return [c.teacher, dayName(c.day), c.period, nameOf(classes, c.a.classId), nameOf(classes, c.b.classId)];
        }),
        tx('No teacher is booked in two classes at the same time.', 'مفيش معلّم محجوز في صفين في نفس الوقت.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- schools: admissions ---------- */
  var ADM = [
    { v: 'new', en: 'New', ar: 'جديد' }, { v: 'review', en: 'Review', ar: 'مراجعة' },
    { v: 'interview', en: 'Interview', ar: 'مقابلة' }, { v: 'offer', en: 'Offer', ar: 'عرض قبول' },
    { v: 'enrolled', en: 'Enrolled', ar: 'مسجّل' }, { v: 'declined', en: 'Declined', ar: 'مرفوض' }
  ];
  function admLabel(v) {
    var a = ADM.filter(function (x) { return x.v === v; })[0];
    return a ? (L() === 'ar' ? a.ar : a.en) : '—';
  }
  function paintAdmissions(root) {
    var list = recs('admissions');
    var students = recs('students');
    M.clear(root);
    root.appendChild(title(tx('Admissions', 'القبول والتسجيل'),
      tx('Applications by stage, and one step from offer to a student record.', 'الطلبات حسب المرحلة، وخطوة واحدة من عرض القبول لسجل طالب.')));

    var f = row();
    var nm = input({ placeholder: tx('Applicant name', 'اسم المتقدم') });
    var stg = input({ placeholder: tx('Stage / grade', 'المرحلة / الصف') });
    var st = select(ADM.map(function (a) { return { v: a.v, t: L() === 'ar' ? a.ar : a.en }; }), 'new');
    var addBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add application', 'إضافة طلب') });
    addBtn.addEventListener('click', function () {
      if (!nm.value.trim()) { M.toast(tx('Name is required.', 'الاسم مطلوب.'), 'warn'); return; }
      var l = recs('admissions');
      l.push({ id: uid(), name: nm.value.trim(), stage: stg.value.trim(), status: st.value,
        appliedOn: new Date().toISOString().slice(0, 10) });
      put('admissions', l);
      paintAdmissions(root);
    });
    f.appendChild(labelled(tx('Name', 'الاسم'), nm));
    f.appendChild(labelled(tx('Stage', 'المرحلة'), stg));
    f.appendChild(labelled(tx('Status', 'الحالة'), st));
    f.appendChild(addBtn);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    var counts = ADM.map(function (a) {
      return [L() === 'ar' ? a.ar : a.en, list.filter(function (x) { return x.status === a.v; }).length];
    });
    root.appendChild(panel(tx('Funnel', 'المسار'),
      table([tx('Stage', 'المرحلة'), tx('Applications', 'الطلبات')], counts, tx('No applications yet.', 'مفيش طلبات بعد.'))));

    var rows = list.map(function (x) { return [x.name || '', x.stage || '', admLabel(x.status), x.appliedOn || '']; });
    var holder = h('div');
    holder.appendChild(table([tx('Applicant', 'المتقدم'), tx('Stage', 'المرحلة'), tx('Status', 'الحالة'), tx('Applied', 'تاريخ التقديم')], rows,
      tx('No applications yet.', 'مفيش طلبات بعد.')));
    root.appendChild(panel(tx('Applications', 'الطلبات'), holder));

    var ready = list.filter(function (x) { return x.status === 'offer'; });
    var conv = h('div');
    if (!ready.length) conv.appendChild(h('p', { class: 'muted', style: 'unicode-bidi:plaintext', text: tx('No offers waiting to be enrolled.', 'مفيش عروض قبول مستنية التسجيل.') }));
    ready.forEach(function (x) {
      var b = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: tx('Enrol ' + (x.name || ''), 'تسجيل ' + (x.name || '')) });
      b.addEventListener('click', function () {
        var sts = recs('students');
        sts.push({ id: uid(), name: x.name, classId: '', status: 'active', guardian: '', phone: '' });
        put('students', sts);
        var l = recs('admissions');
        l.forEach(function (y) { if (y.id === x.id) y.status = 'enrolled'; });
        put('admissions', l);
        M.toast(tx('Student record created.', 'تم إنشاء سجل الطالب.'), 'ok');
        paintAdmissions(root);
      });
      conv.appendChild(h('div', { style: 'margin-bottom:6px' }, b));
    });
    root.appendChild(panel(tx('Offers to enrol', 'عروض جاهزة للتسجيل'), conv));
    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text:
      tx(students.length + ' student records in this workspace.', students.length + ' سجل طالب في مساحة العمل دي.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- universities: registration ---------- */
  var CREDIT_CAP = 18;
  function paintRegistration(root) {
    var courses = recs('courses');
    var regs = recs('registrations');
    var students = recs('students');
    M.clear(root);
    root.appendChild(title(tx('Course registration', 'تسجيل المقررات'),
      tx('Credit load per student, checked against a cap of ' + CREDIT_CAP + ' credits.', 'العبء الدراسي لكل طالب، مقارن بحد أقصى ' + CREDIT_CAP + ' ساعة.')));

    var f = row();
    var stSel = select(students.map(function (s) { return { v: s.id, t: s.name || s.id }; }), (students[0] || {}).id);
    var coSel = select(courses.map(function (c) { return { v: c.id, t: (c.code || '') + ' ' + (c.title || '') + ' (' + num(c.credits) + ')' }; }), (courses[0] || {}).id);
    var addBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Register', 'تسجيل') });
    addBtn.addEventListener('click', function () {
      var c = courses.filter(function (x) { return x.id === coSel.value; })[0];
      if (!c || !stSel.value) { M.toast(tx('Pick a student and a course.', 'اختر طالب ومقرر.'), 'warn'); return; }
      var mine = regs.filter(function (r) { return r.studentId === stSel.value; });
      var have = mine.reduce(function (a, r) {
        var cc = courses.filter(function (x) { return x.id === r.courseId; })[0];
        return a + num(cc && cc.credits);
      }, 0);
      if (have + num(c.credits) > CREDIT_CAP) {
        M.toast(tx('That would pass the ' + CREDIT_CAP + ' credit cap (' + have + ' now).', 'ده هيعدّي الحد الأقصى ' + CREDIT_CAP + ' ساعة (' + have + ' حاليًا).'), 'warn');
        return;
      }
      var seats = regs.filter(function (r) { return r.courseId === c.id; }).length;
      if (c.capacity && seats >= num(c.capacity)) {
        M.toast(tx('The course is full.', 'المقرر مكتمل.'), 'warn');
        return;
      }
      regs.push({ id: uid(), studentId: stSel.value, courseId: c.id, term: '' });
      put('registrations', regs);
      paintRegistration(root);
    });
    f.appendChild(labelled(tx('Student', 'الطالب'), stSel));
    f.appendChild(labelled(tx('Course', 'المقرر'), coSel));
    f.appendChild(addBtn);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    var rows = students.map(function (s) {
      var mine = regs.filter(function (r) { return r.studentId === s.id; });
      var credits = mine.reduce(function (a, r) {
        var c = courses.filter(function (x) { return x.id === r.courseId; })[0];
        return a + num(c && c.credits);
      }, 0);
      var names = mine.map(function (r) { return nameOf(courses, r.courseId); }).join(', ');
      return [s.name || s.id, String(mine.length), String(credits), credits > CREDIT_CAP ? tx('Over cap', 'فوق الحد') : tx('Within cap', 'داخل الحد'), names || '—'];
    });
    root.appendChild(panel(tx('Load per student', 'العبء لكل طالب'),
      table([tx('Student', 'الطالب'), tx('Courses', 'المقررات'), tx('Credits', 'الساعات'), tx('Check', 'الفحص'), tx('Registered in', 'المسجّل')],
        rows, tx('No students yet.', 'مفيش طلاب بعد.'))));

    var perCourse = courses.map(function (c) {
      var n = regs.filter(function (r) { return r.courseId === c.id; }).length;
      return [c.code || '', c.title || '', String(num(c.credits)), n + ' / ' + (c.capacity || '—'), num(c.capacity) && n >= num(c.capacity) ? tx('Full', 'مكتمل') : tx('Open', 'متاح')];
    });
    root.appendChild(panel(tx('Seats per course', 'المقاعد لكل مقرر'),
      table([tx('Code', 'الكود'), tx('Course', 'المقرر'), tx('Credits', 'الساعات'), tx('Registered', 'المسجلين'), tx('State', 'الحالة')],
        perCourse, tx('No courses yet.', 'مفيش مقررات بعد.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- universities: results ---------- */
  function paintResults(root) {
    var grades = recs('grades');
    var students = recs('students');
    M.clear(root);
    root.appendChild(title(tx('Results and average', 'النتائج والمعدل'),
      tx('Averages come from the grades already recorded in this workspace.', 'المعدلات محسوبة من الدرجات المسجلة في مساحة العمل دي.')));

    var rows = students.map(function (s) {
      var mine = grades.filter(function (g) { return g.studentId === s.id; });
      var pct = mine.map(function (g) { return num(g.outOf) ? (num(g.score) / num(g.outOf)) * 100 : 0; });
      var avg = pct.length ? pct.reduce(function (a, b) { return a + b; }, 0) / pct.length : null;
      return [s.name || s.id, String(mine.length), avg === null ? '—' : avg.toFixed(1) + '%',
        avg === null ? '—' : (avg >= 50 ? tx('Pass', 'ناجح') : tx('Below 50%', 'أقل من 50%'))];
    });
    root.appendChild(panel(tx('Average per student', 'المعدل لكل طالب'),
      table([tx('Student', 'الطالب'), tx('Grades recorded', 'عدد الدرجات'), tx('Average', 'المعدل'), tx('Standing', 'الحالة')],
        rows, tx('No students yet.', 'مفيش طلاب بعد.'))));

    var subs = {};
    grades.forEach(function (g) {
      var k = g.subject || '—';
      subs[k] = subs[k] || { n: 0, sum: 0 };
      subs[k].n++;
      subs[k].sum += num(g.outOf) ? (num(g.score) / num(g.outOf)) * 100 : 0;
    });
    var subRows = Object.keys(subs).sort().map(function (k) {
      return [k, String(subs[k].n), (subs[k].sum / subs[k].n).toFixed(1) + '%'];
    });
    root.appendChild(panel(tx('Average per subject', 'المعدل لكل مادة'),
      table([tx('Subject', 'المادة'), tx('Grades', 'الدرجات'), tx('Average', 'المعدل')], subRows, tx('No grades recorded yet.', 'مفيش درجات مسجلة بعد.'))));

    root.appendChild(h('p', { class: 'muted small', style: 'unicode-bidi:plaintext', text: tx(
      'Only the percentage average is shown. This screen does not convert it to a GPA, because that scale is set by each institution\'s own policy.',
      'يظهر المعدل بالنسبة المئوية فقط. الشاشة ما بتحوّلوش لمعدل تراكمي، لأن سلم التحويل بيحدده نظام كل مؤسسة.') }));
    root.appendChild(sampleNote());
  }

  /* ---------- training: cohorts ---------- */
  function paintCohorts(root) {
    var cohorts = recs('cohorts');
    var enrol = recs('enrolments');
    M.clear(root);
    root.appendChild(title(tx('Course runs', 'دفعات التدريب'),
      tx('Each run has its own seats and enrolment.', 'كل دفعة ليها مقاعدها وتسجيلها.')));

    var f = row();
    var nm = input({ placeholder: tx('Course', 'الدورة') });
    var dt = input({ type: 'date', style: 'padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var seats = input({ type: 'number', min: '1', placeholder: '20', style: 'width:100px;padding:9px 11px;border:1px solid #d7d1c5;border-radius:9px' });
    var addBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Add run', 'إضافة دفعة') });
    addBtn.addEventListener('click', function () {
      if (!nm.value.trim()) { M.toast(tx('Course name is required.', 'اسم الدورة مطلوب.'), 'warn'); return; }
      var l = recs('cohorts');
      l.push({ id: uid(), course: nm.value.trim(), startOn: dt.value || '', seats: num(seats.value) || 20 });
      put('cohorts', l);
      paintCohorts(root);
    });
    f.appendChild(labelled(tx('Course', 'الدورة'), nm));
    f.appendChild(labelled(tx('Starts', 'تبدأ'), dt));
    f.appendChild(labelled(tx('Seats', 'المقاعد'), seats));
    f.appendChild(addBtn);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f)));

    var rows = cohorts.map(function (c) {
      var n = enrol.filter(function (e) { return e.cohortId === c.id; }).length;
      return [c.course || '', c.startOn || '', n + ' / ' + num(c.seats), num(c.seats) - n <= 0 ? tx('Full', 'مكتمل') : tx(String(num(c.seats) - n) + ' left', 'فاضل ' + (num(c.seats) - n))];
    });
    root.appendChild(panel(tx('Runs', 'الدفعات'),
      table([tx('Course', 'الدورة'), tx('Starts', 'تبدأ'), tx('Enrolled / seats', 'المسجلين / المقاعد'), tx('Seats', 'المقاعد')],
        rows, tx('No runs yet.', 'مفيش دفعات بعد.'))));

    var f2 = row();
    var coSel = select(cohorts.map(function (c) { return { v: c.id, t: c.course || c.id }; }), (cohorts[0] || {}).id);
    var tn = input({ placeholder: tx('Trainee name', 'اسم المتدرب') });
    var addB2 = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: tx('Enrol trainee', 'تسجيل متدرب') });
    addB2.addEventListener('click', function () {
      var c = cohorts.filter(function (x) { return x.id === coSel.value; })[0];
      if (!c || !tn.value.trim()) { M.toast(tx('Pick a run and a name.', 'اختر دفعة واسم.'), 'warn'); return; }
      var n = enrol.filter(function (e) { return e.cohortId === c.id; }).length;
      if (n >= num(c.seats)) { M.toast(tx('This run is full.', 'الدفعة مكتملة.'), 'warn'); return; }
      var l = recs('enrolments');
      l.push({ id: uid(), cohortId: c.id, trainee: tn.value.trim(), sessions: 10, attended: 0 });
      put('enrolments', l);
      paintCohorts(root);
    });
    f2.appendChild(labelled(tx('Run', 'الدفعة'), coSel));
    f2.appendChild(labelled(tx('Trainee', 'المتدرب'), tn));
    f2.appendChild(addB2);
    root.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-body' }, f2)));
    root.appendChild(sampleNote());
  }

  /* ---------- training: completion ---------- */
  function paintCompletion(root) {
    var enrol = recs('enrolments');
    var cohorts = recs('cohorts');
    var ready = enrol.filter(function (e) { return num(e.sessions) && (num(e.attended) / num(e.sessions)) >= 0.8; });
    var short = enrol.filter(function (e) { return !num(e.sessions) || (num(e.attended) / num(e.sessions)) < 0.8; });
    M.clear(root);
    root.appendChild(title(tx('Completion check', 'فحص الإتمام'),
      tx('Attendance at 80% or more of the sessions. This is an attendance record, not a certificate of accreditation.',
        'حضور 80% من الجلسات أو أكثر. ده سجل حضور، مش شهادة اعتماد.')));
    root.appendChild(panel(tx('Met the attendance line', 'عدّوا حد الحضور'),
      table([tx('Trainee', 'المتدرب'), tx('Run', 'الدفعة'), tx('Attended', 'الحضور'), tx('Sessions', 'الجلسات'), tx('Rate', 'النسبة')],
        ready.map(function (e) {
          return [e.trainee || '', (cohorts.filter(function (c) { return c.id === e.cohortId; })[0] || {}).course || '—',
            String(num(e.attended)), String(num(e.sessions)), Math.round((num(e.attended) / num(e.sessions)) * 100) + '%'];
        }),
        tx('Nobody has reached 80% yet.', 'محدش وصل 80% لسه.'))));
    root.appendChild(panel(tx('Below the line', 'تحت الحد'),
      table([tx('Trainee', 'المتدرب'), tx('Run', 'الدفعة'), tx('Attended', 'الحضور'), tx('Sessions', 'الجلسات'), tx('Rate', 'النسبة')],
        short.map(function (e) {
          return [e.trainee || '', (cohorts.filter(function (c) { return c.id === e.cohortId; })[0] || {}).course || '—',
            String(num(e.attended)), String(num(e.sessions)), num(e.sessions) ? Math.round((num(e.attended) / num(e.sessions)) * 100) + '%' : '—'];
        }),
        tx('Nothing is below the line.', 'مفيش حد تحت الحد.'))));
    root.appendChild(sampleNote());
  }

  /* ---------- the vertical picker on the education home ---------- */
  function paintVerticalBar(root) {
    if (root.querySelector('[data-edu-verticals]')) return;
    var bar = h('div', { 'data-edu-verticals': '1', style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 14px' });
    bar.appendChild(h('span', { class: 'small muted', text: tx('Field', 'المجال') }));
    Object.keys(VERT).forEach(function (k) {
      var on = k === vertical();
      var b = h('button', {
        class: 'btn btn-sm ' + (on ? 'btn-primary' : 'btn-ghost'), type: 'button',
        text: L() === 'ar' ? VERT[k].ar : VERT[k].en
      });
      b.addEventListener('click', function () { setVertical(k); });
      bar.appendChild(b);
    });
    root.insertBefore(bar, root.firstChild ? root.firstChild.nextSibling : null);
  }

  var ROUTES = {
    '/education': paintVerticalBar,
    '/education/timetable': paintTimetable,
    '/education/admissions': paintAdmissions,
    '/education/registration': paintRegistration,
    '/education/results': paintResults,
    '/education/cohorts': paintCohorts,
    '/education/completion': paintCompletion
  };
  function route() { return (location.hash || '').replace(/^#/, ''); }
  var painting = false;
  function swap() {
    if (painting) return;
    var r = route();
    var fn = ROUTES[r];
    if (!fn) return;
    var v = document.getElementById('view');
    if (!v) return;
    if (r === '/education') { if (M.currentUser()) { painting = true; try { fn(v); } catch (e) {} painting = false; } return; }
    if (v.querySelector('[data-edu-page]')) return;
    if (!M.currentUser()) return;
    painting = true;
    try { fn(v); v.setAttribute('data-edu-page', '1'); } catch (e) { /* keep the page alive */ }
    painting = false;
  }
  new MutationObserver(swap).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () {
    var v = document.getElementById('view');
    if (v) v.removeAttribute('data-edu-page');
    setTimeout(swap, 0);
  });
  document.addEventListener('masar:lang', function () {
    var v = document.getElementById('view');
    if (v) {
      v.removeAttribute('data-edu-page');
      var bar = v.querySelector('[data-edu-verticals]');
      if (bar) bar.parentNode.removeChild(bar);
    }
    setTimeout(swap, 0);
  });

  /* ---------- sample records, only when a list is empty ---------- */
  try {
    if (M.currentUser() && !recs('timetable').length) {
      var cls = recs('classes');
      var c1 = (cls[0] || {}).id || '', c2 = (cls[1] || {}).id || '';
      put('timetable', [
        { id: uid(), classId: c1, day: 0, period: 1, subject: 'Mathematics', teacher: 'Mona Adel' },
        { id: uid(), classId: c1, day: 0, period: 2, subject: 'Arabic', teacher: 'Huda Samir' },
        { id: uid(), classId: c2, day: 0, period: 1, subject: 'Science', teacher: 'Mona Adel' },
        { id: uid(), classId: c1, day: 1, period: 1, subject: 'English', teacher: 'Karim Fouad' },
        { id: uid(), classId: c2, day: 2, period: 3, subject: 'Mathematics', teacher: 'Mona Adel' }
      ]);
    }
    if (M.currentUser() && !recs('admissions').length) {
      put('admissions', [
        { id: uid(), name: 'Sample applicant A', stage: 'Grade 4', status: 'review', appliedOn: '2026-11-02' },
        { id: uid(), name: 'Sample applicant B', stage: 'Grade 7', status: 'interview', appliedOn: '2026-11-05' },
        { id: uid(), name: 'Sample applicant C', stage: 'Grade 1', status: 'offer', appliedOn: '2026-11-09' },
        { id: uid(), name: 'Sample applicant D', stage: 'Grade 10', status: 'enrolled', appliedOn: '2026-10-28' }
      ]);
    }
    if (M.currentUser() && !recs('courses').length) {
      put('courses', [
        { id: uid(), code: 'CS101', title: 'Introduction to computing', credits: 3, capacity: 40 },
        { id: uid(), code: 'MATH201', title: 'Linear algebra', credits: 4, capacity: 35 },
        { id: uid(), code: 'ENG110', title: 'Academic writing', credits: 3, capacity: 25 }
      ]);
    }
    if (M.currentUser() && !recs('registrations').length) {
      var sts = recs('students'), crs = recs('courses');
      if (sts[0] && crs[0]) put('registrations', [
        { id: uid(), studentId: sts[0].id, courseId: crs[0].id, term: '' },
        { id: uid(), studentId: sts[0].id, courseId: crs[1].id, term: '' }
      ]);
    }
    if (M.currentUser() && !recs('cohorts').length) {
      put('cohorts', [
        { id: uid(), course: 'Sample: bookkeeping basics', startOn: '2026-12-14', seats: 12 },
        { id: uid(), course: 'Sample: first aid at work', startOn: '2027-01-11', seats: 8 }
      ]);
    }
    if (M.currentUser() && !recs('enrolments').length) {
      var co = recs('cohorts');
      if (co[0]) put('enrolments', [
        { id: uid(), cohortId: co[0].id, trainee: 'Sample trainee A', sessions: 10, attended: 9 },
        { id: uid(), cohortId: co[0].id, trainee: 'Sample trainee B', sessions: 10, attended: 6 },
        { id: uid(), cohortId: (co[1] || co[0]).id, trainee: 'Sample trainee C', sessions: 8, attended: 7 }
      ]);
    }
  } catch (e) { /* storage not ready */ }

  syncModules();

  function ensureNav() {
    try {
      var nav = document.getElementById('side-nav');
      if (!nav) return;
      var missing = MODS[vertical()].some(function (m) { return !nav.querySelector('a[href$="/' + m.id + '"]'); });
      if (missing && M.render) M.render();
    } catch (e) { /* keep the page alive */ }
  }
  setTimeout(ensureNav, 300);
  setTimeout(ensureNav, 1200);

  setTimeout(swap, 0);
  setTimeout(swap, 600);
  setTimeout(swap, 1500);
})();
