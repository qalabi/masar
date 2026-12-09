/* Masar — back-office sections (finance, procurement, stock, sales, service, assets, people).
   Adds modules to window.Schema after app.js loads: no change to the engine, every screen
   uses the same list, record form, report and export. Records live under data.<sector>.<module>. */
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

  var business = [
    {
      id: 'ledger', name: { en: 'Chart of accounts', ar: 'دليل الحسابات' }, icon: 'book',
      fields: [
        F('code', 'Account code', 'رقم الحساب', 'text', { req: 1 }),
        F('name', 'Account name', 'اسم الحساب', 'text', { req: 1 }),
        F('type', 'Type', 'النوع', 'select', { req: 1, options: opt([['asset', 'Asset', 'أصول'], ['liability', 'Liability', 'التزامات'], ['equity', 'Equity', 'حقوق ملكية'], ['income', 'Income', 'إيرادات'], ['expense', 'Expense', 'مصروفات']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['code', 'name', 'type']
    },
    {
      id: 'journals', name: { en: 'Journal entries', ar: 'القيود اليومية' }, icon: 'file',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('account', 'Account', 'الحساب', 'ref', { ref: 'ledger', req: 1 }),
        F('description', 'Description', 'البيان'),
        F('debit', 'Debit', 'مدين', 'money', { def: 0 }),
        F('credit', 'Credit', 'دائن', 'money', { def: 0 }),
        F('doc', 'Document ref', 'مرجع المستند')
      ],
      columns: ['date', 'account', 'description', 'debit', 'credit']
    },
    {
      id: 'budgets', name: { en: 'Budgets', ar: 'الموازنات' }, icon: 'chart',
      fields: [
        F('year', 'Year', 'السنة', 'number', { req: 1 }),
        F('account', 'Account', 'الحساب', 'ref', { ref: 'ledger', req: 1 }),
        F('planned', 'Planned amount', 'المبلغ المخطط', 'money', { req: 1 }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['year', 'account', 'planned']
    },
    {
      id: 'expenses', name: { en: 'Expense claims', ar: 'مطالبات المصروفات' }, icon: 'cash',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('employee', 'Employee', 'الموظف', 'ref', { ref: 'staff', req: 1 }),
        F('category', 'Category', 'البند', 'select', { options: opt([['travel', 'Travel', 'انتقالات'], ['supplies', 'Supplies', 'مستلزمات'], ['services', 'Services', 'خدمات'], ['other', 'Other', 'أخرى']]) }),
        F('amount', 'Amount', 'المبلغ', 'money', { req: 1 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'submitted', options: opt([['submitted', 'Submitted', 'مقدَّمة'], ['approved', 'Approved', 'معتمدة'], ['paid', 'Paid', 'مدفوعة'], ['rejected', 'Rejected', 'مرفوضة']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['date', 'employee', 'category', 'amount', 'status']
    },
    {
      id: 'purchaseOrders', name: { en: 'Purchase orders', ar: 'أوامر الشراء' }, icon: 'cart',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('supplier', 'Supplier', 'المورد', 'ref', { ref: 'suppliers', req: 1 }),
        F('item', 'Item', 'الصنف', 'text', { req: 1 }),
        F('qty', 'Quantity', 'الكمية', 'number', { req: 1 }),
        F('unitPrice', 'Unit price', 'سعر الوحدة', 'money', { req: 1 }),
        F('expected', 'Expected on', 'التوريد المتوقع', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['sent', 'Sent', 'مُرسل'], ['received', 'Received', 'مستلم'], ['cancelled', 'Cancelled', 'ملغى']]) })
      ],
      columns: ['date', 'supplier', 'item', 'qty', 'unitPrice', 'status']
    },
    {
      id: 'stockMoves', name: { en: 'Stock movements', ar: 'حركات المخزون' }, icon: 'box',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('product', 'Product', 'الصنف', 'ref', { ref: 'products', req: 1 }),
        F('kind', 'Movement', 'نوع الحركة', 'select', { req: 1, options: opt([['in', 'In', 'إدخال'], ['out', 'Out', 'إخراج'], ['adjust', 'Adjustment', 'تسوية']]) }),
        F('qty', 'Quantity', 'الكمية', 'number', { req: 1 }),
        F('ref', 'Reference', 'المرجع'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['date', 'product', 'kind', 'qty', 'ref']
    },
    {
      id: 'leads', name: { en: 'Leads', ar: 'العملاء المحتملون' }, icon: 'user',
      fields: [
        F('name', 'Name', 'الاسم', 'text', { req: 1 }),
        F('company', 'Company', 'الجهة'),
        F('phone', 'Phone', 'الهاتف', 'tel'),
        F('source', 'Source', 'المصدر', 'select', { options: opt([['referral', 'Referral', 'توصية'], ['call', 'Call', 'اتصال'], ['visit', 'Visit', 'زيارة'], ['online', 'Online', 'عبر الإنترنت']]) }),
        F('value', 'Expected value', 'القيمة المتوقعة', 'money', { def: 0 }),
        F('stage', 'Stage', 'المرحلة', 'select', { def: 'new', options: opt([['new', 'New', 'جديد'], ['contacted', 'Contacted', 'تم التواصل'], ['quoted', 'Quoted', 'عرض سعر'], ['won', 'Won', 'تم البيع'], ['lost', 'Lost', 'خسارة']]) }),
        F('next', 'Next follow-up', 'المتابعة القادمة', 'date')
      ],
      columns: ['name', 'company', 'source', 'value', 'stage', 'next']
    },
    {
      id: 'quotations', name: { en: 'Quotations', ar: 'عروض الأسعار' }, icon: 'file',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('customer', 'Customer', 'العميل', 'ref', { ref: 'customers', req: 1 }),
        F('subject', 'Subject', 'الموضوع'),
        F('amount', 'Amount', 'المبلغ', 'money', { req: 1 }),
        F('validUntil', 'Valid until', 'صالح حتى', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'sent', options: opt([['sent', 'Sent', 'مُرسل'], ['accepted', 'Accepted', 'مقبول'], ['expired', 'Expired', 'منتهٍ'], ['rejected', 'Rejected', 'مرفوض']]) })
      ],
      columns: ['date', 'customer', 'subject', 'amount', 'validUntil', 'status']
    },
    {
      id: 'tickets', name: { en: 'Support tickets', ar: 'تذاكر الدعم' }, icon: 'inbox',
      fields: [
        F('date', 'Opened on', 'تاريخ الفتح', 'date', { req: 1, def: 'today' }),
        F('subject', 'Subject', 'الموضوع', 'text', { req: 1 }),
        F('requester', 'Requester', 'مقدّم الطلب'),
        F('assignee', 'Assigned to', 'المسؤول', 'ref', { ref: 'staff' }),
        F('priority', 'Priority', 'الأولوية', 'select', { def: 'normal', options: opt([['low', 'Low', 'منخفضة'], ['normal', 'Normal', 'عادية'], ['high', 'High', 'عالية'], ['urgent', 'Urgent', 'عاجلة']]) }),
        F('due', 'Due on', 'الاستحقاق', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوحة'], ['progress', 'In progress', 'قيد العمل'], ['waiting', 'Waiting', 'بانتظار العميل'], ['closed', 'Closed', 'مغلقة']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['date', 'subject', 'requester', 'priority', 'due', 'status']
    },
    {
      id: 'assets', name: { en: 'Fixed assets', ar: 'الأصول الثابتة' }, icon: 'grid',
      fields: [
        F('name', 'Asset', 'الأصل', 'text', { req: 1 }),
        F('tag', 'Tag', 'رقم الأصل'),
        F('category', 'Category', 'الفئة', 'select', { options: opt([['machine', 'Machine', 'ماكينة'], ['vehicle', 'Vehicle', 'مركبة'], ['it', 'IT equipment', 'أجهزة تقنية'], ['furniture', 'Furniture', 'أثاث'], ['building', 'Building', 'مبنى']]) }),
        F('location', 'Location', 'الموقع'),
        F('purchased', 'Purchased on', 'تاريخ الشراء', 'date'),
        F('cost', 'Cost', 'التكلفة', 'money', { def: 0 }),
        F('warranty', 'Warranty until', 'الضمان حتى', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'use', options: opt([['use', 'In use', 'قيد الاستخدام'], ['repair', 'In repair', 'قيد الإصلاح'], ['retired', 'Retired', 'خارج الخدمة']]) })
      ],
      columns: ['name', 'tag', 'category', 'location', 'cost', 'warranty', 'status']
    },
    {
      id: 'leave', name: { en: 'Leave requests', ar: 'طلبات الإجازة' }, icon: 'calendar',
      fields: [
        F('employee', 'Employee', 'الموظف', 'ref', { ref: 'staff', req: 1 }),
        F('kind', 'Type', 'النوع', 'select', { req: 1, options: opt([['annual', 'Annual', 'سنوية'], ['sick', 'Sick', 'مرضية'], ['unpaid', 'Unpaid', 'بدون راتب'], ['other', 'Other', 'أخرى']]) }),
        F('from', 'From', 'من', 'date', { req: 1 }),
        F('to', 'To', 'إلى', 'date', { req: 1 }),
        F('days', 'Days', 'الأيام', 'number'),
        F('status', 'Status', 'الحالة', 'select', { def: 'requested', options: opt([['requested', 'Requested', 'مطلوبة'], ['approved', 'Approved', 'معتمدة'], ['rejected', 'Rejected', 'مرفوضة']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['employee', 'kind', 'from', 'to', 'days', 'status']
    },
    {
      id: 'payroll', name: { en: 'Payroll', ar: 'مسير الرواتب' }, icon: 'users',
      fields: [
        F('month', 'Month', 'الشهر', 'date', { req: 1 }),
        F('employee', 'Employee', 'الموظف', 'ref', { ref: 'staff', req: 1 }),
        F('basic', 'Basic', 'الأساسي', 'money', { req: 1 }),
        F('allowances', 'Allowances', 'البدلات', 'money', { def: 0 }),
        F('deductions', 'Deductions', 'الاستقطاعات', 'money', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'pending', options: opt([['pending', 'Pending', 'مستحق'], ['paid', 'Paid', 'مدفوع']]) })
      ],
      columns: ['month', 'employee', 'basic', 'allowances', 'deductions', 'status']
    }
  ];

  var education = [
    {
      id: 'library', name: { en: 'Library', ar: 'المكتبة' }, icon: 'book',
      fields: [
        F('title', 'Title', 'العنوان', 'text', { req: 1 }),
        F('author', 'Author', 'المؤلف'),
        F('isbn', 'ISBN', 'ISBN'),
        F('copies', 'Copies', 'النسخ', 'number', { def: 1 }),
        F('shelf', 'Shelf', 'الرف'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['title', 'author', 'copies', 'shelf']
    },
    {
      id: 'assets', name: { en: 'Fixed assets', ar: 'الأصول الثابتة' }, icon: 'grid',
      fields: [
        F('name', 'Asset', 'الأصل', 'text', { req: 1 }),
        F('tag', 'Tag', 'رقم الأصل'),
        F('location', 'Location', 'الموقع'),
        F('purchased', 'Purchased on', 'تاريخ الشراء', 'date'),
        F('cost', 'Cost', 'التكلفة', 'money', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'use', options: opt([['use', 'In use', 'قيد الاستخدام'], ['repair', 'In repair', 'قيد الإصلاح'], ['retired', 'Retired', 'خارج الخدمة']]) })
      ],
      columns: ['name', 'tag', 'location', 'cost', 'status']
    },
    {
      id: 'leave', name: { en: 'Leave requests', ar: 'طلبات الإجازة' }, icon: 'calendar',
      fields: [
        F('name', 'Employee', 'الموظف', 'text', { req: 1 }),
        F('kind', 'Type', 'النوع', 'select', { options: opt([['annual', 'Annual', 'سنوية'], ['sick', 'Sick', 'مرضية'], ['unpaid', 'Unpaid', 'بدون راتب']]) }),
        F('from', 'From', 'من', 'date', { req: 1 }),
        F('to', 'To', 'إلى', 'date', { req: 1 }),
        F('days', 'Days', 'الأيام', 'number'),
        F('status', 'Status', 'الحالة', 'select', { def: 'requested', options: opt([['requested', 'Requested', 'مطلوبة'], ['approved', 'Approved', 'معتمدة'], ['rejected', 'Rejected', 'مرفوضة']]) })
      ],
      columns: ['name', 'kind', 'from', 'to', 'days', 'status']
    },
    {
      id: 'purchases', name: { en: 'Purchase orders', ar: 'أوامر الشراء' }, icon: 'cart',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('supplier', 'Supplier', 'المورد'),
        F('item', 'Item', 'الصنف', 'text', { req: 1 }),
        F('qty', 'Quantity', 'الكمية', 'number'),
        F('unitPrice', 'Unit price', 'سعر الوحدة', 'money'),
        F('status', 'Status', 'الحالة', 'select', { def: 'draft', options: opt([['draft', 'Draft', 'مسودة'], ['sent', 'Sent', 'مُرسل'], ['received', 'Received', 'مستلم']]) })
      ],
      columns: ['date', 'supplier', 'item', 'qty', 'unitPrice', 'status']
    }
  ];

  var health = [
    {
      id: 'pharmacy', name: { en: 'Pharmacy stock', ar: 'مخزون الصيدلية' }, icon: 'pill',
      fields: [
        F('name', 'Medicine', 'الدواء', 'text', { req: 1 }),
        F('form', 'Form', 'الشكل', 'select', { options: opt([['tablet', 'Tablet', 'أقراص'], ['syrup', 'Syrup', 'شراب'], ['ampoule', 'Ampoule', 'أمبول'], ['cream', 'Cream', 'مرهم']]) }),
        F('qty', 'Quantity', 'الكمية', 'number', { req: 1 }),
        F('expires', 'Expires on', 'ينتهي في', 'date'),
        F('batch', 'Batch', 'التشغيلة'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['name', 'form', 'qty', 'expires', 'batch']
    },
    {
      id: 'claims', name: { en: 'Insurance claims', ar: 'مطالبات التأمين' }, icon: 'file',
      fields: [
        F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('insurer', 'Insurer', 'شركة التأمين', 'text', { req: 1 }),
        F('date', 'Submitted on', 'تاريخ التقديم', 'date', { req: 1, def: 'today' }),
        F('amount', 'Claimed', 'المطالَب به', 'money', { req: 1 }),
        F('approved', 'Approved', 'المعتمد', 'money', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'submitted', options: opt([['submitted', 'Submitted', 'مقدَّمة'], ['approved', 'Approved', 'معتمدة'], ['partial', 'Partially approved', 'معتمدة جزئيًا'], ['rejected', 'Rejected', 'مرفوضة'], ['paid', 'Paid', 'مدفوعة']]) })
      ],
      columns: ['date', 'patient', 'insurer', 'amount', 'approved', 'status']
    },
    {
      id: 'labs', name: { en: 'Lab requests', ar: 'طلبات التحاليل' }, icon: 'check',
      fields: [
        F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('test', 'Test', 'التحليل', 'text', { req: 1 }),
        F('requested', 'Requested on', 'تاريخ الطلب', 'date', { req: 1, def: 'today' }),
        F('doctor', 'Requested by', 'الطبيب الطالب', 'ref', { ref: 'doctors' }),
        F('status', 'Status', 'الحالة', 'select', { def: 'requested', options: opt([['requested', 'Requested', 'مطلوب'], ['sample', 'Sample taken', 'تم سحب العينة'], ['ready', 'Result ready', 'النتيجة جاهزة'], ['seen', 'Reviewed', 'تمت المراجعة']]) }),
        F('result', 'Result note', 'ملاحظة النتيجة', 'textarea')
      ],
      columns: ['requested', 'patient', 'test', 'doctor', 'status']
    },
    {
      id: 'rota', name: { en: 'Staff rota', ar: 'جدول المناوبات' }, icon: 'calendar',
      fields: [
        F('date', 'Date', 'التاريخ', 'date', { req: 1 }),
        F('staff', 'Staff', 'الموظف', 'text', { req: 1 }),
        F('shift', 'Shift', 'المناوبة', 'select', { req: 1, options: opt([['morning', 'Morning', 'صباحية'], ['evening', 'Evening', 'مسائية'], ['night', 'Night', 'ليلية']]) }),
        F('place', 'Place', 'المكان', 'text'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['date', 'staff', 'shift', 'place']
    }
  ];

  var government = [
    {
      id: 'inspections', name: { en: 'Inspections', ar: 'الزيارات التفتيشية' }, icon: 'check',
      fields: [
        F('entity', 'Entity', 'الجهة', 'text', { req: 1 }),
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('officer', 'Inspector', 'المفتش'),
        F('result', 'Result', 'النتيجة', 'select', { req: 1, options: opt([['pass', 'Compliant', 'مطابق'], ['notes', 'Notes raised', 'ملاحظات'], ['fail', 'Non-compliant', 'غير مطابق']]) }),
        F('followUp', 'Follow-up on', 'المتابعة في', 'date'),
        F('notes', 'Findings', 'الملاحظات', 'textarea')
      ],
      columns: ['date', 'entity', 'officer', 'result', 'followUp']
    },
    {
      id: 'permits', name: { en: 'Permits', ar: 'التصاريح' }, icon: 'badge',
      fields: [
        F('applicant', 'Applicant', 'مقدّم الطلب', 'text', { req: 1 }),
        F('kind', 'Type', 'النوع', 'text', { req: 1 }),
        F('issued', 'Issued on', 'تاريخ الإصدار', 'date'),
        F('expires', 'Expires on', 'ينتهي في', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'issued', options: opt([['issued', 'Issued', 'صادر'], ['suspended', 'Suspended', 'موقوف'], ['revoked', 'Revoked', 'ملغى']]) })
      ],
      columns: ['applicant', 'kind', 'issued', 'expires', 'status']
    },
    {
      id: 'correspondence', name: { en: 'Correspondence', ar: 'سجل المراسلات' }, icon: 'inbox',
      fields: [
        F('ref', 'Reference', 'الرقم', 'text', { req: 1 }),
        F('date', 'Date', 'التاريخ', 'date', { req: 1, def: 'today' }),
        F('from', 'From', 'من', 'text', { req: 1 }),
        F('subject', 'Subject', 'الموضوع', 'text', { req: 1 }),
        F('assigned', 'Assigned to', 'محال إلى', 'text'),
        F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوح'], ['progress', 'In progress', 'قيد التنفيذ'], ['closed', 'Closed', 'مغلق']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['ref', 'date', 'from', 'subject', 'assigned', 'status']
    },
    {
      id: 'slatickets', name: { en: 'Service requests', ar: 'طلبات الخدمة' }, icon: 'inbox',
      fields: [
        F('date', 'Received on', 'تاريخ الاستلام', 'date', { req: 1, def: 'today' }),
        F('subject', 'Subject', 'الموضوع', 'text', { req: 1 }),
        F('requester', 'Requester', 'مقدّم الطلب'),
        F('priority', 'Priority', 'الأولوية', 'select', { def: 'normal', options: opt([['low', 'Low', 'منخفضة'], ['normal', 'Normal', 'عادية'], ['high', 'High', 'عالية']]) }),
        F('due', 'Due on', 'الاستحقاق', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوح'], ['progress', 'In progress', 'قيد التنفيذ'], ['closed', 'Closed', 'مغلق']]) })
      ],
      columns: ['date', 'subject', 'requester', 'priority', 'due', 'status']
    }
  ];

  var add = { business: business, education: education, health: health, government: government };

  Object.keys(add).forEach(function (sid) {
    var sec = S.findSector(sid);
    if (!sec) return;
    var have = {};
    sec.modules.forEach(function (m) { have[m.id] = 1; });
    add[sid].forEach(function (m) { if (!have[m.id]) sec.modules.push(m); });
  });

  /* Let the sector roles that already exist see the new screens they own. */
  function grant(sector, role, ids) {
    var r = (S.roles[sector] || []).filter(function (x) { return x.id === role; })[0];
    if (!r || r.all) return;
    r.modules = (r.modules || []).concat(ids.filter(function (i) { return (r.modules || []).indexOf(i) < 0; }));
    r.edit = (r.edit || []).concat(ids.filter(function (i) { return (r.edit || []).indexOf(i) < 0; }));
  }
  grant('business', 'sales', ['leads', 'quotations', 'tickets']);
  grant('business', 'stock', ['purchaseOrders', 'stockMoves', 'assets']);
})();
