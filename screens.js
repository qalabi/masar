/* Masar — the second wave of sector screens.
   Same pattern as catalog.js and catalog2.js: append modules to window.Schema after app.js
   boots, no change to the engine, every screen uses the shared list, form, report and export.
   Records live under data.<sector>.<module>. Nothing here is country-specific. */
(function () {
  'use strict';
  var S = window.Schema;
  if (!S) return;

  function F(id, en, ar, type, opt) {
    var f = { id: id, label: { en: en, ar: ar }, type: type || 'text' };
    if (opt) Object.keys(opt).forEach(function (k) { f[k] = opt[k]; });
    return f;
  }
  function opt(list) { return list.map(function (x) { return { v: x[0], label: { en: x[1], ar: x[2] } }; }); }

  /* ---------------- education ---------------- */

  var education = [
    {
      id: 'admissions', name: { en: 'Admissions', ar: 'القبول والتسجيل' }, icon: 'user',
      roles: ['registrar'],
      fields: [
        F('applicant', 'Applicant', 'المتقدّم', 'text', { req: 1 }),
        F('level', 'Level applied for', 'المرحلة المطلوبة', 'text', { req: 1 }),
        F('date', 'Applied on', 'تاريخ التقديم', 'date', { def: 'today' }),
        F('source', 'How they applied', 'طريقة التقديم', 'select', { options: opt([['walkin', 'In person', 'حضوري'], ['online', 'Online', 'إلكتروني'], ['referral', 'Referral', 'بترشيح']]) }),
        F('contact', 'Contact', 'بيانات التواصل', 'text'),
        F('status', 'Status', 'الحالة', 'select', { def: 'received', options: opt([['received', 'Received', 'مستلَم'], ['review', 'Under review', 'قيد المراجعة'], ['offered', 'Offer made', 'تم الترشيح'], ['accepted', 'Accepted', 'مقبول'], ['waitlist', 'Waiting list', 'قائمة انتظار'], ['rejected', 'Rejected', 'مرفوض']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['applicant', 'level', 'date', 'source', 'status']
    },
    {
      id: 'timetable', name: { en: 'Timetable', ar: 'الجدول الدراسي' }, icon: 'calendar',
      roles: ['teacher', 'registrar'],
      fields: [
        F('class', 'Class', 'الصف', 'ref', { ref: 'classes', req: 1 }),
        F('day', 'Day', 'اليوم', 'select', { req: 1, options: opt([['sun', 'Sunday', 'الأحد'], ['mon', 'Monday', 'الاثنين'], ['tue', 'Tuesday', 'الثلاثاء'], ['wed', 'Wednesday', 'الأربعاء'], ['thu', 'Thursday', 'الخميس'], ['fri', 'Friday', 'الجمعة'], ['sat', 'Saturday', 'السبت']]) }),
        F('period', 'Period', 'الحصة', 'number', { req: 1 }),
        F('subject', 'Subject', 'المادة', 'text', { req: 1 }),
        F('teacher', 'Teacher', 'المعلم', 'text'),
        F('room', 'Room', 'القاعة')
      ],
      columns: ['class', 'day', 'period', 'subject', 'teacher', 'room']
    },
    {
      id: 'discipline', name: { en: 'Discipline log', ar: 'سجل السلوك' }, icon: 'alert',
      roles: ['teacher', 'registrar'],
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
        F('student', 'Student', 'الطالب', 'ref', { ref: 'students', req: 1 }),
        F('kind', 'Incident', 'الواقعة', 'select', { options: opt([['late', 'Late arrival', 'تأخر'], ['absence', 'Unexcused absence', 'غياب بدون عذر'], ['behaviour', 'Behaviour', 'سلوك'], ['property', 'Damage to property', 'إتلاف'], ['merit', 'Merit', 'تميّز']]) }),
        F('detail', 'What happened', 'التفاصيل', 'textarea'),
        F('action', 'Action taken', 'الإجراء'),
        F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوح'], ['talked', 'Guardian informed', 'تم إبلاغ ولي الأمر'], ['closed', 'Closed', 'مغلق']]) })
      ],
      columns: ['date', 'student', 'kind', 'action', 'status']
    },
    {
      id: 'transport', name: { en: 'Transport routes', ar: 'خطوط النقل' }, icon: 'truck',
      roles: ['registrar'],
      fields: [
        F('route', 'Route', 'الخط', 'text', { req: 1 }),
        F('vehicle', 'Vehicle', 'المركبة'),
        F('driver', 'Driver', 'السائق'),
        F('capacity', 'Seats', 'المقاعد', 'number'),
        F('riders', 'Students assigned', 'الطلاب المسجّلون', 'number'),
        F('fee', 'Monthly fee', 'الرسم الشهري', 'money', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'Running', 'يعمل'], ['hold', 'Suspended', 'متوقف'], ['closed', 'Closed', 'منتهٍ']]) })
      ],
      columns: ['route', 'vehicle', 'driver', 'capacity', 'riders', 'fee', 'status']
    }
  ];

  /* ---------------- health ---------------- */

  var health = [
    {
      id: 'wards', name: { en: 'Wards and beds', ar: 'الأقسام والأسرّة' }, icon: 'box',
      roles: ['reception', 'doctor'],
      fields: [
        F('ward', 'Ward', 'القسم', 'text', { req: 1 }),
        F('bed', 'Bed', 'السرير', 'text', { req: 1 }),
        F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients' }),
        F('admitted', 'Admitted on', 'تاريخ الدخول', 'date'),
        F('expected', 'Expected discharge', 'الخروج المتوقع', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'free', options: opt([['free', 'Free', 'متاح'], ['occupied', 'Occupied', 'مشغول'], ['cleaning', 'Being cleaned', 'قيد التجهيز'], ['closed', 'Out of service', 'خارج الخدمة']]) })
      ],
      columns: ['ward', 'bed', 'patient', 'admitted', 'expected', 'status']
    },
    {
      id: 'theatre', name: { en: 'Operating theatre', ar: 'غرفة العمليات' }, icon: 'stethoscope',
      roles: ['doctor'],
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
        F('start', 'Start', 'البداية', 'time'),
        F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('surgeon', 'Surgeon', 'الجراح', 'ref', { ref: 'doctors' }),
        F('procedure', 'Procedure', 'الإجراء', 'text', { req: 1 }),
        F('room', 'Theatre', 'الغرفة'),
        F('status', 'Status', 'الحالة', 'select', { def: 'scheduled', options: opt([['scheduled', 'Scheduled', 'مجدولة'], ['progress', 'In progress', 'قيد الإجراء'], ['done', 'Completed', 'انتهت'], ['cancelled', 'Cancelled', 'ملغاة']]) })
      ],
      columns: ['date', 'start', 'patient', 'surgeon', 'procedure', 'status']
    },
    {
      id: 'radiology', name: { en: 'Radiology orders', ar: 'طلبات الأشعة' }, icon: 'file',
      roles: ['doctor', 'reception'],
      fields: [
        F('date', 'Ordered on', 'تاريخ الطلب', 'date', { def: 'today' }),
        F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('modality', 'Modality', 'نوع التصوير', 'select', { options: opt([['xray', 'X-ray', 'أشعة سينية'], ['us', 'Ultrasound', 'موجات صوتية'], ['ct', 'CT', 'مقطعية'], ['mri', 'MRI', 'رنين مغناطيسي']]) }),
        F('part', 'Body part', 'المنطقة'),
        F('requestedBy', 'Requested by', 'الطالب', 'ref', { ref: 'doctors' }),
        F('status', 'Status', 'الحالة', 'select', { def: 'ordered', options: opt([['ordered', 'Ordered', 'مطلوبة'], ['scheduled', 'Scheduled', 'مجدولة'], ['reported', 'Reported', 'التقرير جاهز'], ['cancelled', 'Cancelled', 'ملغاة']]) })
      ],
      columns: ['date', 'patient', 'modality', 'part', 'requestedBy', 'status']
    },
    {
      id: 'immunizations', name: { en: 'Immunisations', ar: 'التطعيمات' }, icon: 'pill',
      roles: ['doctor'],
      fields: [
        F('date', 'Given on', 'تاريخ الإعطاء', 'date', { def: 'today' }),
        F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('vaccine', 'Vaccine', 'اللقاح', 'text', { req: 1 }),
        F('dose', 'Dose', 'الجرعة'),
        F('batch', 'Batch', 'التشغيلة'),
        F('next', 'Next due', 'الجرعة التالية', 'date'),
        F('by', 'Given by', 'المعطي', 'ref', { ref: 'doctors' })
      ],
      columns: ['date', 'patient', 'vaccine', 'dose', 'batch', 'next']
    },
    {
      id: 'incidents', name: { en: 'Safety incidents', ar: 'حوادث السلامة' }, icon: 'alert',
      roles: ['doctor', 'reception'],
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
        F('kind', 'Type', 'النوع', 'select', { options: opt([['fall', 'Patient fall', 'سقوط مريض'], ['medication', 'Medication error', 'خطأ دوائي'], ['equipment', 'Equipment failure', 'عطل جهاز'], ['infection', 'Infection control', 'مكافحة عدوى'], ['other', 'Other', 'أخرى']]) }),
        F('severity', 'Severity', 'الخطورة', 'select', { def: 'minor', options: opt([['minor', 'Minor', 'بسيط'], ['moderate', 'Moderate', 'متوسط'], ['serious', 'Serious', 'جسيم']]) }),
        F('area', 'Where', 'المكان'),
        F('detail', 'What happened', 'التفاصيل', 'textarea'),
        F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوح'], ['review', 'Under review', 'قيد المراجعة'], ['closed', 'Closed', 'مغلق']]) })
      ],
      columns: ['date', 'kind', 'severity', 'area', 'status']
    },
    {
      id: 'credentials', name: { en: 'Staff credentials', ar: 'تراخيص الممارسين' }, icon: 'badge',
      roles: ['doctor'],
      fields: [
        F('holder', 'Practitioner', 'الممارس', 'text', { req: 1 }),
        F('body', 'Issuing body', 'الجهة المُصدِرة', 'text'),
        F('number', 'Licence number', 'رقم الترخيص'),
        F('issued', 'Issued on', 'تاريخ الإصدار', 'date'),
        F('expires', 'Expires on', 'تاريخ الانتهاء', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'valid', options: opt([['valid', 'Valid', 'ساري'], ['expiring', 'Expiring soon', 'قارب الانتهاء'], ['expired', 'Expired', 'منتهٍ'], ['suspended', 'Suspended', 'موقوف']]) })
      ],
      columns: ['holder', 'body', 'number', 'issued', 'expires', 'status']
    },
    {
      id: 'consumables', name: { en: 'Consumables', ar: 'المستهلكات الطبية' }, icon: 'box',
      roles: ['reception', 'doctor'],
      fields: [
        F('item', 'Item', 'الصنف', 'text', { req: 1 }),
        F('unit', 'Unit', 'الوحدة'),
        F('onHand', 'On hand', 'المتوفر', 'number', { def: 0 }),
        F('reorder', 'Reorder level', 'حد الطلب', 'number', { def: 0 }),
        F('supplier', 'Supplier', 'المورد'),
        F('expires', 'Earliest expiry', 'أقرب انتهاء', 'date'),
        F('price', 'Unit cost', 'تكلفة الوحدة', 'money', { def: 0 })
      ],
      columns: ['item', 'unit', 'onHand', 'reorder', 'expires', 'price']
    }
  ];

  /* ---------------- government ---------------- */

  var government = [
    {
      id: 'revenue', name: { en: 'Fees and receipts', ar: 'الرسوم والإيصالات' }, icon: 'cash',
      roles: ['officer', 'registrar'],
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
        F('payer', 'Payer', 'الدافع', 'text', { req: 1 }),
        F('service', 'Service', 'الخدمة', 'text', { req: 1 }),
        F('amount', 'Amount', 'المبلغ', 'money', { req: 1, def: 0 }),
        F('method', 'Paid by', 'طريقة السداد', 'select', { options: opt([['cash', 'Cash', 'نقدًا'], ['transfer', 'Bank transfer', 'تحويل'], ['card', 'Card', 'بطاقة']]) }),
        F('receipt', 'Receipt number', 'رقم الإيصال'),
        F('status', 'Status', 'الحالة', 'select', { def: 'due', options: opt([['due', 'Due', 'مستحق'], ['paid', 'Paid', 'مسدد'], ['waived', 'Waived', 'معفى'], ['refunded', 'Refunded', 'مسترد']]) })
      ],
      columns: ['date', 'payer', 'service', 'amount', 'method', 'status']
    },
    {
      id: 'appeals', name: { en: 'Appeals', ar: 'التظلمات' }, icon: 'file',
      roles: ['officer'],
      fields: [
        F('date', 'Filed on', 'تاريخ التقديم', 'date', { def: 'today' }),
        F('appellant', 'Appellant', 'مقدّم التظلم', 'text', { req: 1 }),
        F('decision', 'Decision appealed', 'القرار المتظلَّم منه', 'text', { req: 1 }),
        F('grounds', 'Grounds', 'الأسباب', 'textarea'),
        F('due', 'Answer due', 'موعد الرد', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'filed', options: opt([['filed', 'Filed', 'مقدَّم'], ['review', 'Under review', 'قيد المراجعة'], ['upheld', 'Decision upheld', 'تأييد القرار'], ['overturned', 'Decision overturned', 'إلغاء القرار'], ['withdrawn', 'Withdrawn', 'متنازَل عنه']]) })
      ],
      columns: ['date', 'appellant', 'decision', 'due', 'status']
    },
    {
      id: 'notices', name: { en: 'Public notices', ar: 'الإعلانات العامة' }, icon: 'file',
      roles: ['officer'],
      fields: [
        F('title', 'Notice', 'العنوان', 'text', { req: 1 }),
        F('body', 'Text', 'النص', 'textarea'),
        F('from', 'Shown from', 'يظهر من', 'date'),
        F('to', 'Shown until', 'يظهر حتى', 'date'),
        F('channel', 'Where published', 'مكان النشر', 'select', { options: opt([['board', 'Notice board', 'لوحة الإعلانات'], ['site', 'Website', 'الموقع'], ['press', 'Press', 'الصحافة']]) }),
        F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['published', 'Published', 'منشور'], ['withdrawn', 'Withdrawn', 'مسحوب']]) })
      ],
      columns: ['title', 'from', 'to', 'channel', 'status']
    },
    {
      id: 'infoRequests', name: { en: 'Information requests', ar: 'طلبات المعلومات' }, icon: 'inbox',
      roles: ['officer'],
      fields: [
        F('date', 'Received on', 'تاريخ الاستلام', 'date', { def: 'today' }),
        F('requester', 'Requester', 'مقدّم الطلب', 'text', { req: 1 }),
        F('subject', 'Subject', 'الموضوع', 'text', { req: 1 }),
        F('due', 'Answer due', 'موعد الرد', 'date'),
        F('handler', 'Handled by', 'المسؤول'),
        F('status', 'Status', 'الحالة', 'select', { def: 'received', options: opt([['received', 'Received', 'مستلَم'], ['processing', 'Processing', 'قيد المعالجة'], ['answered', 'Answered', 'تم الرد'], ['refused', 'Refused with reason', 'مرفوض مع بيان السبب']]) })
      ],
      columns: ['date', 'requester', 'subject', 'due', 'status']
    }
  ];

  /* ---------------- business ---------------- */

  var business = [
    {
      id: 'campaigns', name: { en: 'Campaigns', ar: 'الحملات التسويقية' }, icon: 'chart',
      roles: ['sales'],
      fields: [
        F('name', 'Campaign', 'الحملة', 'text', { req: 1 }),
        F('channel', 'Channel', 'القناة', 'select', { options: opt([['social', 'Social', 'شبكات اجتماعية'], ['search', 'Search', 'بحث'], ['email', 'Email', 'بريد'], ['print', 'Print', 'مطبوعات'], ['field', 'Field', 'ميداني']]) }),
        F('from', 'Starts on', 'البداية', 'date'),
        F('to', 'Ends on', 'النهاية', 'date'),
        F('budget', 'Budget', 'الميزانية', 'money', { def: 0 }),
        F('spend', 'Spent', 'المصروف', 'money', { def: 0 }),
        F('leads', 'Leads', 'العملاء المحتملون', 'number', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'planned', options: opt([['planned', 'Planned', 'مخطط'], ['running', 'Running', 'قيد التشغيل'], ['done', 'Finished', 'منتهية'], ['hold', 'On hold', 'متوقفة']]) })
      ],
      columns: ['name', 'channel', 'from', 'to', 'budget', 'spend', 'leads', 'status']
    },
    {
      id: 'timesheets', name: { en: 'Timesheets', ar: 'كشوف الساعات' }, icon: 'calendar',
      roles: ['sales'],
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
        F('employee', 'Employee', 'الموظف', 'ref', { ref: 'staff', req: 1 }),
        F('project', 'Project', 'المشروع', 'ref', { ref: 'projects' }),
        F('hours', 'Hours', 'الساعات', 'number', { req: 1, def: 0 }),
        F('billable', 'Billable', 'قابل للفوترة', 'select', { def: 'yes', options: opt([['yes', 'Billable', 'قابل للفوترة'], ['no', 'Not billable', 'غير قابل']]) }),
        F('note', 'Note', 'ملاحظة'),
        F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['submitted', 'Submitted', 'مقدَّم'], ['approved', 'Approved', 'معتمد'], ['rejected', 'Rejected', 'مرفوض']]) })
      ],
      columns: ['date', 'employee', 'project', 'hours', 'billable', 'status']
    },
    {
      id: 'salesOrders', name: { en: 'Sales orders', ar: 'أوامر البيع' }, icon: 'cart',
      roles: ['sales'],
      fields: [
        F('number', 'Order number', 'رقم الأمر', 'text', { req: 1 }),
        F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
        F('customer', 'Customer', 'العميل', 'ref', { ref: 'customers', req: 1 }),
        F('total', 'Order value', 'قيمة الأمر', 'money', { def: 0 }),
        F('delivery', 'Delivery date', 'تاريخ التسليم', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'new', options: opt([['new', 'New', 'جديد'], ['confirmed', 'Confirmed', 'مؤكد'], ['shipped', 'Shipped', 'تم الشحن'], ['delivered', 'Delivered', 'تم التسليم'], ['cancelled', 'Cancelled', 'ملغى']]) })
      ],
      columns: ['number', 'date', 'customer', 'total', 'delivery', 'status']
    }
  ];

  var add = { education: education, health: health, government: government, business: business };

  Object.keys(add).forEach(function (sid) {
    var sec = S.findSector(sid);
    if (!sec) return;
    var have = {};
    sec.modules.forEach(function (m) { have[m.id] = 1; });
    add[sid].forEach(function (m) {
      if (have[m.id]) return;
      var roles = m.roles || [];
      delete m.roles;
      sec.modules.push(m);
      roles.forEach(function (rid) {
        var r = (S.roles[sid] || []).filter(function (x) { return x.id === rid; })[0];
        if (!r || r.all) return;
        r.modules = (r.modules || []).concat([m.id]);
        r.edit = (r.edit || []).concat([m.id]);
      });
    });
  });

  /* The shell (sidebar and the module count on each sector card) is painted when app.js
     boots, before these modules exist. Repaint once so the page does not contradict itself. */
  var M = window.Masar;
  if (M && M.render) setTimeout(function () { try { M.render(); } catch (e) { /* keep the page alive */ } }, 0);
})();
