/* Masar — the second wave of sector screens, plus the third wave of desks below.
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


  /* ---------------- third wave: the desks these sectors still lacked ---------------- */

  var more = {
    education: [
      {
        id: 'scholarships', name: { en: 'Scholarships', ar: 'المنح الدراسية' }, icon: 'chart',
        roles: ['registrar'],
        fields: [
          F('student', 'Student', 'الطالب', 'ref', { ref: 'students', req: 1 }),
          F('kind', 'Type', 'النوع', 'select', { options: opt([['merit', 'Merit', 'تميّز'], ['need', 'Financial need', 'احتياج مالي'], ['sibling', 'Sibling', 'أخ أو أخت'], ['staff', 'Staff child', 'ابن موظف'], ['sport', 'Sport', 'رياضة']]) }),
          F('percent', 'Coverage %', 'نسبة التغطية', 'number', { def: 0 }),
          F('amount', 'Amount', 'المبلغ', 'money', { def: 0 }),
          F('term', 'Term', 'الفصل', 'text'),
          F('status', 'Status', 'الحالة', 'select', { def: 'applied', options: opt([['applied', 'Applied', 'مقدَّم'], ['review', 'Under review', 'قيد المراجعة'], ['approved', 'Approved', 'معتمد'], ['paid', 'Disbursed', 'تم الصرف'], ['rejected', 'Rejected', 'مرفوض']]) })
        ],
        columns: ['student', 'kind', 'percent', 'amount', 'term', 'status']
      },
      {
        id: 'canteen', name: { en: 'Canteen plans', ar: 'خطط المقصف' }, icon: 'cart',
        roles: ['registrar'],
        fields: [
          F('student', 'Student', 'الطالب', 'ref', { ref: 'students', req: 1 }),
          F('plan', 'Plan', 'الخطة', 'select', { options: opt([['meal', 'Daily meal', 'وجبة يومية'], ['snack', 'Snack', 'وجبة خفيفة'], ['monthly', 'Monthly package', 'باقة شهرية']]) }),
          F('from', 'From', 'من', 'date'),
          F('to', 'To', 'إلى', 'date'),
          F('amount', 'Amount', 'المبلغ', 'money', { def: 0 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'Active', 'سارٍ'], ['paused', 'Paused', 'موقوف'], ['ended', 'Ended', 'منتهٍ']]) })
        ],
        columns: ['student', 'plan', 'from', 'to', 'amount', 'status']
      },
      {
        id: 'hostel', name: { en: 'Boarding', ar: 'السكن الداخلي' }, icon: 'box',
        roles: ['registrar'],
        fields: [
          F('student', 'Student', 'الطالب', 'ref', { ref: 'students', req: 1 }),
          F('building', 'Building', 'المبنى'),
          F('room', 'Room', 'الغرفة', 'text', { req: 1 }),
          F('bed', 'Bed', 'السرير'),
          F('checkin', 'Checked in', 'تاريخ الدخول', 'date'),
          F('fee', 'Term fee', 'رسم الفصل', 'money', { def: 0 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'resident', options: opt([['resident', 'Resident', 'مقيم'], ['left', 'Left', 'غادر'], ['hold', 'On hold', 'موقوف']]) })
        ],
        columns: ['student', 'building', 'room', 'bed', 'checkin', 'status']
      },
      {
        id: 'alumni', name: { en: 'Alumni', ar: 'الخريجون' }, icon: 'user',
        roles: ['registrar'],
        fields: [
          F('name', 'Name', 'الاسم', 'text', { req: 1 }),
          F('year', 'Graduation year', 'سنة التخرج', 'number'),
          F('contact', 'Contact', 'بيانات التواصل'),
          F('now', 'Now doing', 'يعمل الآن'),
          F('member', 'Alumni association', 'عضو رابطة الخريجين', 'select', { def: 'no', options: opt([['yes', 'Member', 'عضو'], ['no', 'Not a member', 'غير عضو']]) }),
          F('note', 'Note', 'ملاحظة', 'textarea')
        ],
        columns: ['name', 'year', 'contact', 'now', 'member']
      },
      {
        id: 'certificates', name: { en: 'Certificates', ar: 'الشهادات' }, icon: 'file',
        roles: ['registrar'],
        fields: [
          F('student', 'Student', 'الطالب', 'ref', { ref: 'students', req: 1 }),
          F('kind', 'Certificate', 'الشهادة', 'select', { options: opt([['enrol', 'Enrolment letter', 'إفادة قيد'], ['grades', 'Grade report', 'بيان درجات'], ['graduate', 'Graduation', 'تخرج'], ['attend', 'Attendance', 'حضور'], ['good', 'Good conduct', 'حسن سيرة']]) }),
          F('ref', 'Reference', 'الرقم المرجعي'),
          F('issued', 'Issued on', 'تاريخ الإصدار', 'date', { def: 'today' }),
          F('copies', 'Copies', 'عدد النسخ', 'number', { def: 1 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'issued', options: opt([['draft', 'Draft', 'مسودة'], ['issued', 'Issued', 'صادرة'], ['collected', 'Collected', 'تم التسليم'], ['cancelled', 'Cancelled', 'ملغاة']]) })
        ],
        columns: ['student', 'kind', 'ref', 'issued', 'copies', 'status']
      }
    ],
    health: [
      {
        id: 'equipment', name: { en: 'Equipment', ar: 'الأجهزة' }, icon: 'box',
        roles: ['doctor', 'reception'],
        fields: [
          F('name', 'Device', 'الجهاز', 'text', { req: 1 }),
          F('serial', 'Serial', 'الرقم التسلسلي'),
          F('place', 'Location', 'الموقع'),
          F('installed', 'Installed', 'تاريخ التركيب', 'date'),
          F('service', 'Last service', 'آخر صيانة', 'date'),
          F('next', 'Next service', 'الصيانة القادمة', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'working', options: opt([['working', 'Working', 'يعمل'], ['service', 'In service', 'قيد الصيانة'], ['fault', 'Faulty', 'معطل'], ['retired', 'Retired', 'خارج الخدمة']]) })
        ],
        columns: ['name', 'serial', 'place', 'service', 'next', 'status']
      },
      {
        id: 'bloodbank', name: { en: 'Blood bank', ar: 'بنك الدم' }, icon: 'pill',
        roles: ['doctor'],
        fields: [
          F('type', 'Blood type', 'فصيلة الدم', 'select', { req: 1, options: opt([['apos', 'A+', 'A+'], ['aneg', 'A-', 'A-'], ['bpos', 'B+', 'B+'], ['bneg', 'B-', 'B-'], ['opos', 'O+', 'O+'], ['oneg', 'O-', 'O-'], ['abpos', 'AB+', 'AB+'], ['abneg', 'AB-', 'AB-']]) }),
          F('units', 'Units', 'عدد الوحدات', 'number', { def: 0 }),
          F('donor', 'Donor', 'المتبرع'),
          F('taken', 'Collected', 'تاريخ السحب', 'date'),
          F('expires', 'Expires', 'تاريخ الانتهاء', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'available', options: opt([['available', 'Available', 'متاح'], ['reserved', 'Reserved', 'محجوز'], ['used', 'Used', 'مستخدم'], ['discarded', 'Discarded', 'مستبعد']]) })
        ],
        columns: ['type', 'units', 'donor', 'taken', 'expires', 'status']
      },
      {
        id: 'triage', name: { en: 'Triage queue', ar: 'قائمة الفرز' }, icon: 'alert',
        roles: ['reception', 'doctor'],
        fields: [
          F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
          F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
          F('arrived', 'Arrived at', 'وقت الوصول', 'time'),
          F('acuity', 'Priority', 'الأولوية', 'select', { def: 'green', options: opt([['red', 'Immediate', 'فوري'], ['orange', 'Urgent', 'عاجل'], ['yellow', 'Soon', 'قريبًا'], ['green', 'Standard', 'عادي']]) }),
          F('complaint', 'Complaint', 'الشكوى', 'text'),
          F('status', 'Status', 'الحالة', 'select', { def: 'waiting', options: opt([['waiting', 'Waiting', 'في الانتظار'], ['seen', 'Being seen', 'تحت الفحص'], ['done', 'Finished', 'انتهى'], ['left', 'Left', 'انصرف']]) })
        ],
        columns: ['date', 'patient', 'arrived', 'acuity', 'complaint', 'status']
      }
    ],
    government: [
      {
        id: 'assets', name: { en: 'Public assets', ar: 'الأصول العامة' }, icon: 'box',
        roles: ['officer'],
        fields: [
          F('tag', 'Asset tag', 'رقم الأصل', 'text', { req: 1 }),
          F('name', 'Description', 'الوصف', 'text', { req: 1 }),
          F('kind', 'Type', 'النوع', 'select', { options: opt([['building', 'Building', 'مبنى'], ['vehicle', 'Vehicle', 'مركبة'], ['it', 'IT equipment', 'أجهزة'], ['furniture', 'Furniture', 'أثاث'], ['land', 'Land', 'أرض']]) }),
          F('place', 'Location', 'الموقع'),
          F('value', 'Value', 'القيمة', 'money', { def: 0 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'inuse', options: opt([['inuse', 'In use', 'قيد الاستخدام'], ['store', 'In store', 'في المخزن'], ['repair', 'Under repair', 'قيد الإصلاح'], ['disposed', 'Disposed', 'مستبعد']]) })
        ],
        columns: ['tag', 'name', 'kind', 'place', 'value', 'status']
      },
      {
        id: 'staff', name: { en: 'Staff', ar: 'الموظفون' }, icon: 'user',
        roles: ['officer'],
        fields: [
          F('name', 'Name', 'الاسم', 'text', { req: 1 }),
          F('role', 'Role', 'الوظيفة', 'text'),
          F('unit', 'Unit', 'الوحدة'),
          F('grade', 'Grade', 'الدرجة'),
          F('hired', 'Hired on', 'تاريخ التعيين', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'In service', 'على رأس العمل'], ['leave', 'On leave', 'في إجازة'], ['seconded', 'Seconded', 'منتدب'], ['ended', 'Left service', 'انتهت الخدمة']]) })
        ],
        columns: ['name', 'role', 'unit', 'grade', 'hired', 'status']
      },
      {
        id: 'budget', name: { en: 'Budget lines', ar: 'بنود الموازنة' }, icon: 'chart',
        roles: ['officer'],
        fields: [
          F('year', 'Year', 'السنة', 'number', { def: 2026 }),
          F('unit', 'Unit', 'الوحدة', 'text', { req: 1 }),
          F('line', 'Line', 'البند', 'text', { req: 1 }),
          F('allocated', 'Allocated', 'المخصص', 'money', { def: 0 }),
          F('spent', 'Spent', 'المنصرف', 'money', { def: 0 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوح'], ['closed', 'Closed', 'مغلق'], ['frozen', 'Frozen', 'مجمّد']]) })
        ],
        columns: ['year', 'unit', 'line', 'allocated', 'spent', 'status']
      },
      {
        id: 'meetings', name: { en: 'Meetings', ar: 'الاجتماعات' }, icon: 'calendar',
        roles: ['officer'],
        fields: [
          F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
          F('time', 'Time', 'الوقت', 'time'),
          F('title', 'Title', 'العنوان', 'text', { req: 1 }),
          F('place', 'Place', 'المكان'),
          F('attendees', 'Attendees', 'الحضور', 'number', { def: 0 }),
          F('decisions', 'Decisions', 'القرارات', 'textarea'),
          F('status', 'Status', 'الحالة', 'select', { def: 'scheduled', options: opt([['scheduled', 'Scheduled', 'مجدول'], ['held', 'Held', 'انعقد'], ['cancelled', 'Cancelled', 'ملغى']]) })
        ],
        columns: ['date', 'time', 'title', 'place', 'attendees', 'status']
      },
      {
        id: 'archives', name: { en: 'Archive', ar: 'الأرشيف' }, icon: 'file',
        roles: ['officer'],
        fields: [
          F('ref', 'Reference', 'الرقم', 'text', { req: 1 }),
          F('title', 'Title', 'العنوان', 'text', { req: 1 }),
          F('year', 'Year', 'السنة', 'number'),
          F('place', 'Where kept', 'مكان الحفظ'),
          F('retention', 'Retain until', 'تاريخ الاستبعاد', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'Active', 'نشط'], ['semi', 'Semi-current', 'شبه نشط'], ['destroyed', 'Destroyed', 'مستبعد']]) })
        ],
        columns: ['ref', 'title', 'year', 'place', 'retention', 'status']
      }
    ],
    business: [
      {
        id: 'fleet', name: { en: 'Vehicles', ar: 'المركبات' }, icon: 'truck',
        roles: ['sales'],
        fields: [
          F('plate', 'Plate', 'اللوحة', 'text', { req: 1 }),
          F('model', 'Model', 'الطراز'),
          F('driver', 'Driver', 'السائق'),
          F('odometer', 'Odometer', 'العداد', 'number', { def: 0 }),
          F('service', 'Next service', 'الصيانة القادمة', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'In service', 'قيد التشغيل'], ['shop', 'In workshop', 'في الورشة'], ['idle', 'Idle', 'متوقفة'], ['sold', 'Sold', 'مباعة']]) })
        ],
        columns: ['plate', 'model', 'driver', 'odometer', 'service', 'status']
      },
      {
        id: 'quality', name: { en: 'Quality findings', ar: 'ملاحظات الجودة' }, icon: 'alert',
        roles: ['sales'],
        fields: [
          F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
          F('area', 'Area', 'المجال', 'text', { req: 1 }),
          F('finding', 'Finding', 'الملاحظة', 'textarea', { req: 1 }),
          F('owner', 'Owner', 'المسؤول', 'ref', { ref: 'staff' }),
          F('due', 'Due', 'تاريخ الاستحقاق', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوحة'], ['fix', 'Being fixed', 'قيد المعالجة'], ['closed', 'Closed', 'مغلقة']]) })
        ],
        columns: ['date', 'area', 'owner', 'due', 'status']
      }
    ]
  };


  /* ---------------- fourth wave: staff, money and the public counter ---------------- */

  var more4 = {
    education: [
      {
        id: 'staff', name: { en: 'Staff', ar: 'الموظفون' }, icon: 'user',
        roles: ['registrar'],
        fields: [
          F('name', 'Name', 'الاسم', 'text', { req: 1 }),
          F('role', 'Role', 'الوظيفة', 'select', { options: opt([['teacher', 'Teacher', 'معلم'], ['admin', 'Administration', 'إداري'], ['technician', 'Technician', 'فني'], ['driver', 'Driver', 'سائق'], ['other', 'Other', 'أخرى']]) }),
          F('subject', 'Subject or unit', 'المادة أو الوحدة'),
          F('phone', 'Phone', 'الهاتف', 'tel'),
          F('hired', 'Hired on', 'تاريخ التعيين', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'In service', 'على رأس العمل'], ['leave', 'On leave', 'في إجازة'], ['ended', 'Left', 'انتهت الخدمة']]) })
        ],
        columns: ['name', 'role', 'subject', 'phone', 'hired', 'status']
      },
      {
        id: 'payroll', name: { en: 'Payroll', ar: 'مسير الرواتب' }, icon: 'users',
        roles: ['registrar'],
        fields: [
          F('month', 'Month', 'الشهر', 'date', { req: 1 }),
          F('employee', 'Employee', 'الموظف', 'ref', { ref: 'staff', req: 1 }),
          F('basic', 'Basic', 'الأساسي', 'money', { req: 1, def: 0 }),
          F('allowances', 'Allowances', 'البدلات', 'money', { def: 0 }),
          F('deductions', 'Deductions', 'الاستقطاعات', 'money', { def: 0 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['approved', 'Approved', 'معتمد'], ['paid', 'Paid', 'مدفوع']]) })
        ],
        columns: ['month', 'employee', 'basic', 'allowances', 'deductions', 'status']
      },
      {
        id: 'staffReview', name: { en: 'Staff review', ar: 'تقييم الأداء' }, icon: 'chart',
        roles: ['registrar'],
        fields: [
          F('employee', 'Employee', 'الموظف', 'ref', { ref: 'staff', req: 1 }),
          F('period', 'Period', 'الفترة', 'text', { req: 1 }),
          F('score', 'Score out of 100', 'الدرجة من 100', 'number', { def: 0 }),
          F('note', 'Notes', 'ملاحظات', 'textarea'),
          F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['agreed', 'Agreed with the employee', 'تم الاتفاق'], ['closed', 'Closed', 'مغلق']]) })
        ],
        columns: ['employee', 'period', 'score', 'status']
      },
      {
        id: 'events', name: { en: 'Events', ar: 'الفعاليات' }, icon: 'calendar',
        roles: ['registrar', 'teacher'],
        fields: [
          F('title', 'Event', 'الفعالية', 'text', { req: 1 }),
          F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
          F('time', 'Time', 'الوقت', 'time'),
          F('place', 'Place', 'المكان'),
          F('audience', 'For', 'لمن', 'select', { options: opt([['students', 'Students', 'الطلاب'], ['parents', 'Parents', 'أولياء الأمور'], ['staff', 'Staff', 'الموظفون'], ['public', 'Open to the public', 'مفتوح للجمهور']]) }),
          F('status', 'Status', 'الحالة', 'select', { def: 'planned', options: opt([['planned', 'Planned', 'مخطط'], ['open', 'Registration open', 'التسجيل مفتوح'], ['done', 'Held', 'انعقدت'], ['cancelled', 'Cancelled', 'ملغاة']]) })
        ],
        columns: ['title', 'date', 'time', 'place', 'audience', 'status']
      }
    ],
    health: [
      {
        id: 'prices', name: { en: 'Service prices', ar: 'أسعار الخدمات' }, icon: 'chart',
        roles: ['reception', 'doctor'],
        fields: [
          F('code', 'Code', 'الرمز'),
          F('service', 'Service', 'الخدمة', 'text', { req: 1 }),
          F('category', 'Category', 'الفئة', 'select', { options: opt([['consult', 'Consultation', 'استشارة'], ['lab', 'Laboratory', 'تحاليل'], ['imaging', 'Imaging', 'أشعة'], ['procedure', 'Procedure', 'إجراء'], ['other', 'Other', 'أخرى']]) }),
          F('price', 'Price', 'السعر', 'money', { def: 0 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'Active', 'سارٍ'], ['retired', 'Retired', 'موقوف']]) })
        ],
        columns: ['code', 'service', 'category', 'price', 'status']
      },
      {
        id: 'discharges', name: { en: 'Discharge summaries', ar: 'ملخصات الخروج' }, icon: 'file',
        roles: ['doctor'],
        fields: [
          F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
          F('admitted', 'Admitted', 'تاريخ الدخول', 'date'),
          F('discharged', 'Discharged', 'تاريخ الخروج', 'date', { def: 'today' }),
          F('diagnosis', 'Diagnosis', 'التشخيص', 'text'),
          F('plan', 'Follow-up plan', 'خطة المتابعة', 'textarea'),
          F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['final', 'Final', 'نهائي'], ['given', 'Given to the patient', 'تم التسليم']]) })
        ],
        columns: ['patient', 'admitted', 'discharged', 'diagnosis', 'status']
      },
      {
        id: 'feedback', name: { en: 'Patient feedback', ar: 'تقييم المرضى' }, icon: 'alert',
        roles: ['reception', 'doctor'],
        fields: [
          F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
          F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients' }),
          F('score', 'Score out of 5', 'الدرجة من 5', 'number', { def: 0 }),
          F('comment', 'Comment', 'التعليق', 'textarea'),
          F('status', 'Status', 'الحالة', 'select', { def: 'new', options: opt([['new', 'New', 'جديد'], ['read', 'Read', 'تم الاطلاع'], ['closed', 'Handled', 'تمت المعالجة']]) })
        ],
        columns: ['date', 'patient', 'score', 'status']
      },
      {
        id: 'ambulance', name: { en: 'Ambulance runs', ar: 'رحلات الإسعاف' }, icon: 'truck',
        roles: ['reception', 'doctor'],
        fields: [
          F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
          F('time', 'Time', 'الوقت', 'time'),
          F('vehicle', 'Vehicle', 'المركبة'),
          F('crew', 'Crew', 'الطاقم'),
          F('from', 'From', 'من'),
          F('to', 'To', 'إلى'),
          F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients' }),
          F('status', 'Status', 'الحالة', 'select', { def: 'dispatched', options: opt([['dispatched', 'Dispatched', 'في الطريق'], ['returned', 'Returned', 'عادت'], ['cancelled', 'Cancelled', 'ملغاة']]) })
        ],
        columns: ['date', 'time', 'vehicle', 'from', 'to', 'status']
      }
    ],
    government: [
      {
        id: 'procurement', name: { en: 'Procurement', ar: 'المشتريات' }, icon: 'cart',
        roles: ['officer'],
        fields: [
          F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
          F('ref', 'Reference', 'الرقم'),
          F('item', 'Item', 'الصنف', 'text', { req: 1 }),
          F('unit', 'Requesting unit', 'الوحدة الطالبة'),
          F('supplier', 'Supplier', 'المورد'),
          F('amount', 'Amount', 'المبلغ', 'money', { def: 0 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['sent', 'Sent to supplier', 'أُرسل للمورد'], ['received', 'Received', 'مستلم'], ['cancelled', 'Cancelled', 'ملغى']]) })
        ],
        columns: ['date', 'ref', 'item', 'unit', 'amount', 'status']
      },
      {
        id: 'fines', name: { en: 'Fines', ar: 'المخالفات' }, icon: 'alert',
        roles: ['officer'],
        fields: [
          F('number', 'Number', 'الرقم', 'text', { req: 1 }),
          F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
          F('subject', 'Issued to', 'المخالف', 'text', { req: 1 }),
          F('reason', 'Reason', 'السبب'),
          F('amount', 'Amount', 'المبلغ', 'money', { def: 0 }),
          F('due', 'Pay by', 'أخر موعد للسداد', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'issued', options: opt([['issued', 'Issued', 'صادرة'], ['paid', 'Paid', 'مسددة'], ['waived', 'Waived', 'معفاة'], ['appealed', 'Under appeal', 'تحت الطعن']]) })
        ],
        columns: ['number', 'date', 'subject', 'amount', 'due', 'status']
      },
      {
        id: 'fleet', name: { en: 'Vehicles', ar: 'المركبات' }, icon: 'truck',
        roles: ['officer'],
        fields: [
          F('plate', 'Plate', 'اللوحة', 'text', { req: 1 }),
          F('model', 'Model', 'الطراز'),
          F('driver', 'Driver', 'السائق'),
          F('odometer', 'Odometer', 'العداد', 'number', { def: 0 }),
          F('service', 'Next service', 'الصيانة القادمة', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'In service', 'قيد التشغيل'], ['shop', 'In workshop', 'في الورشة'], ['idle', 'Idle', 'متوقفة'], ['sold', 'Disposed', 'مستبعدة']]) })
        ],
        columns: ['plate', 'model', 'driver', 'odometer', 'service', 'status']
      }
    ],
    business: [
      {
        id: 'priceLists', name: { en: 'Price lists', ar: 'قوائم الأسعار' }, icon: 'cart',
        roles: ['sales'],
        fields: [
          F('name', 'List name', 'اسم القائمة', 'text', { req: 1 }),
          F('product', 'Item', 'الصنف', 'ref', { ref: 'products' }),
          F('price', 'Price', 'السعر', 'money', { def: 0 }),
          F('validFrom', 'Valid from', 'سارية من', 'date', { def: 'today' }),
          F('validTo', 'Valid to', 'سارية حتى', 'date'),
          F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'Active', 'سارية'], ['expired', 'Expired', 'منتهية']]) })
        ],
        columns: ['name', 'product', 'price', 'validFrom', 'validTo', 'status']
      },
      {
        id: 'taxReturns', name: { en: 'Tax returns', ar: 'الإقرارات الضريبية' }, icon: 'file',
        roles: ['sales'],
        fields: [
          F('period', 'Period', 'الفترة', 'text', { req: 1 }),
          F('kind', 'Type', 'النوع', 'select', { options: opt([['vat', 'VAT', 'ضريبة القيمة المضافة'], ['income', 'Income', 'دخل'], ['payroll', 'Payroll tax', 'ضريبة الرواتب'], ['other', 'Other', 'أخرى']]) }),
          F('due', 'Due', 'تاريخ الاستحقاق', 'date'),
          F('filed', 'Filed on', 'تاريخ التقديم', 'date'),
          F('amount', 'Amount', 'المبلغ', 'money', { def: 0 }),
          F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['filed', 'Filed', 'مقدَّم'], ['paid', 'Paid', 'مسدد'], ['late', 'Late', 'متأخر']]) })
        ],
        columns: ['period', 'kind', 'due', 'filed', 'amount', 'status']
      },
      {
        id: 'bankRec', name: { en: 'Bank reconciliation', ar: 'التسويات البنكية' }, icon: 'chart',
        roles: ['sales'],
        fields: [
          F('account', 'Account', 'الحساب', 'text', { req: 1 }),
          F('statement', 'Statement date', 'تاريخ الكشف', 'date', { def: 'today' }),
          F('book', 'Balance in the books', 'الرصيد بالدفاتر', 'money', { def: 0 }),
          F('bank', 'Balance on the statement', 'الرصيد بالكشف', 'money', { def: 0 }),
          F('note', 'Difference explained by', 'تفسير الفرق', 'textarea'),
          F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوح'], ['balanced', 'Balanced', 'مطابق']]) })
        ],
        columns: ['account', 'statement', 'book', 'bank', 'status']
      }
    ]
  };

  var add = {
    education: education.concat(more.education).concat(more4.education),
    health: health.concat(more.health).concat(more4.health),
    government: government.concat(more.government).concat(more4.government),
    business: business.concat(more.business).concat(more4.business)
  };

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
