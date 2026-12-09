/* Masar — second batch: contracts, projects, documents, knowledge, people, production.
   Same pattern as catalog.js: appends to window.Schema, no engine change. */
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
      id: 'contracts', name: { en: 'Contracts', ar: 'العقود' }, icon: 'file',
      fields: [
        F('title', 'Contract', 'العقد', 'text', { req: 1 }),
        F('party', 'Counterparty', 'الطرف الآخر', 'text', { req: 1 }),
        F('kind', 'Type', 'النوع', 'select', { options: opt([['supply', 'Supply', 'توريد'], ['service', 'Service', 'خدمات'], ['lease', 'Lease', 'إيجار'], ['work', 'Works', 'أعمال']]) }),
        F('from', 'Starts on', 'البداية', 'date', { req: 1 }),
        F('to', 'Ends on', 'النهاية', 'date', { req: 1 }),
        F('value', 'Value', 'القيمة', 'money', { def: 0 }),
        F('renew', 'Renewal', 'التجديد', 'select', { def: 'manual', options: opt([['auto', 'Automatic', 'تلقائي'], ['manual', 'Manual', 'يدوي'], ['none', 'None', 'بلا تجديد']]) }),
        F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'Active', 'سارٍ'], ['expired', 'Expired', 'منتهٍ'], ['closed', 'Closed', 'مغلق']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['title', 'party', 'kind', 'to', 'value', 'status']
    },
    {
      id: 'projects', name: { en: 'Projects', ar: 'المشاريع' }, icon: 'grid',
      fields: [
        F('name', 'Project', 'المشروع', 'text', { req: 1 }),
        F('customer', 'Customer', 'العميل', 'ref', { ref: 'customers' }),
        F('owner', 'Responsible', 'المسؤول', 'ref', { ref: 'staff' }),
        F('from', 'Starts on', 'البداية', 'date'),
        F('to', 'Due on', 'التسليم', 'date'),
        F('value', 'Value', 'القيمة', 'money', { def: 0 }),
        F('progress', 'Progress %', 'نسبة الإنجاز %', 'number', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['planned', 'Planned', 'مخطط'], ['active', 'In progress', 'قيد التنفيذ'], ['hold', 'On hold', 'متوقف'], ['done', 'Delivered', 'مُسلَّم']]) })
      ],
      columns: ['name', 'customer', 'owner', 'to', 'value', 'progress', 'status']
    },
    {
      id: 'documents', name: { en: 'Document register', ar: 'سجل المستندات' }, icon: 'file',
      fields: [
        F('title', 'Document', 'المستند', 'text', { req: 1 }),
        F('kind', 'Type', 'النوع', 'select', { options: opt([['licence', 'Licence', 'ترخيص'], ['contract', 'Contract', 'عقد'], ['policy', 'Policy', 'سياسة'], ['certificate', 'Certificate', 'شهادة'], ['other', 'Other', 'أخرى']]) }),
        F('ref', 'Reference', 'الرقم'),
        F('issued', 'Issued on', 'تاريخ الإصدار', 'date'),
        F('expires', 'Expires on', 'ينتهي في', 'date'),
        F('place', 'Kept at', 'مكان الحفظ'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['title', 'kind', 'ref', 'issued', 'expires', 'place']
    },
    {
      id: 'knowledge', name: { en: 'Knowledge base', ar: 'قاعدة المعرفة' }, icon: 'book',
      fields: [
        F('title', 'Article', 'العنوان', 'text', { req: 1 }),
        F('area', 'Area', 'المجال', 'select', { options: opt([['sales', 'Sales', 'البيع'], ['stock', 'Stock', 'المخزون'], ['finance', 'Finance', 'المالية'], ['it', 'IT', 'تقنية'], ['other', 'Other', 'أخرى']]) }),
        F('body', 'Answer', 'المحتوى', 'textarea', { req: 1 }),
        F('tags', 'Tags', 'الكلمات المفتاحية')
      ],
      columns: ['title', 'area', 'tags']
    },
    {
      id: 'recruitment', name: { en: 'Recruitment', ar: 'التوظيف' }, icon: 'users',
      fields: [
        F('role', 'Position', 'الوظيفة', 'text', { req: 1 }),
        F('department', 'Department', 'القسم'),
        F('opened', 'Opened on', 'تاريخ الفتح', 'date', { def: 'today' }),
        F('applicants', 'Applicants', 'المتقدمون', 'number', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'open', options: opt([['open', 'Open', 'مفتوح'], ['shortlist', 'Shortlisting', 'فرز'], ['interview', 'Interviewing', 'مقابلات'], ['filled', 'Filled', 'تم التعيين'], ['closed', 'Closed', 'مغلق']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['role', 'department', 'opened', 'applicants', 'status']
    },
    {
      id: 'appraisals', name: { en: 'Appraisals', ar: 'تقييم الأداء' }, icon: 'check',
      fields: [
        F('employee', 'Employee', 'الموظف', 'ref', { ref: 'staff', req: 1 }),
        F('period', 'Period', 'الفترة', 'text', { req: 1 }),
        F('date', 'Reviewed on', 'تاريخ التقييم', 'date', { def: 'today' }),
        F('score', 'Score (out of 100)', 'الدرجة من 100', 'number'),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['employee', 'period', 'date', 'score']
    },
    {
      id: 'production', name: { en: 'Production orders', ar: 'أوامر الإنتاج' }, icon: 'box',
      fields: [
        F('ref', 'Order', 'رقم الأمر', 'text', { req: 1 }),
        F('product', 'Product', 'الصنف', 'ref', { ref: 'products', req: 1 }),
        F('qty', 'Quantity', 'الكمية', 'number', { req: 1 }),
        F('start', 'Starts on', 'البداية', 'date'),
        F('due', 'Due on', 'التسليم', 'date'),
        F('status', 'Status', 'الحالة', 'select', { def: 'planned', options: opt([['planned', 'Planned', 'مخطط'], ['running', 'Running', 'قيد التنفيذ'], ['done', 'Done', 'منتهٍ'], ['hold', 'On hold', 'متوقف']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['ref', 'product', 'qty', 'start', 'due', 'status']
    }
  ];

  var health = [
    {
      id: 'referrals', name: { en: 'Referrals', ar: 'الإحالات' }, icon: 'stethoscope',
      fields: [
        F('patient', 'Patient', 'المريض', 'ref', { ref: 'patients', req: 1 }),
        F('to', 'Referred to', 'محال إلى', 'text', { req: 1 }),
        F('date', 'Date', 'التاريخ', 'date', { def: 'today' }),
        F('reason', 'Reason', 'السبب', 'text'),
        F('status', 'Status', 'الحالة', 'select', { def: 'sent', options: opt([['sent', 'Sent', 'مُرسل'], ['seen', 'Seen', 'تمت الزيارة'], ['back', 'Report back', 'وصل التقرير']]) }),
        F('notes', 'Notes', 'ملاحظات', 'textarea')
      ],
      columns: ['date', 'patient', 'to', 'reason', 'status']
    }
  ];

  var government = [
    {
      id: 'contracts', name: { en: 'Contracts', ar: 'العقود' }, icon: 'file',
      fields: [
        F('title', 'Contract', 'العقد', 'text', { req: 1 }),
        F('party', 'Counterparty', 'الطرف الآخر', 'text', { req: 1 }),
        F('from', 'Starts on', 'البداية', 'date'),
        F('to', 'Ends on', 'النهاية', 'date'),
        F('value', 'Value', 'القيمة', 'money', { def: 0 }),
        F('status', 'Status', 'الحالة', 'select', { def: 'active', options: opt([['active', 'Active', 'سارٍ'], ['expired', 'Expired', 'منتهٍ'], ['closed', 'Closed', 'مغلق']]) })
      ],
      columns: ['title', 'party', 'to', 'value', 'status']
    },
    {
      id: 'documents', name: { en: 'Document register', ar: 'سجل المستندات' }, icon: 'file',
      fields: [
        F('title', 'Document', 'المستند', 'text', { req: 1 }),
        F('kind', 'Type', 'النوع', 'select', { options: opt([['licence', 'Licence', 'ترخيص'], ['contract', 'Contract', 'عقد'], ['policy', 'Policy', 'سياسة'], ['other', 'Other', 'أخرى']]) }),
        F('ref', 'Reference', 'الرقم'),
        F('issued', 'Issued on', 'تاريخ الإصدار', 'date'),
        F('expires', 'Expires on', 'ينتهي في', 'date'),
        F('place', 'Kept at', 'مكان الحفظ')
      ],
      columns: ['title', 'kind', 'ref', 'issued', 'expires', 'place']
    }
  ];

  var add = { business: business, health: health, government: government };

  Object.keys(add).forEach(function (sid) {
    var sec = S.findSector(sid);
    if (!sec) return;
    var have = {};
    sec.modules.forEach(function (m) { have[m.id] = 1; });
    add[sid].forEach(function (m) { if (!have[m.id]) sec.modules.push(m); });
  });
  /* The shell (sidebar and the module count on each sector card) is painted when app.js
     boots, before these modules exist. Repaint once so the page does not contradict itself. */
  var M = window.Masar;
  if (M && M.render) setTimeout(function () { try { M.render(); } catch (e) { /* keep the page alive */ } }, 0);
})();
