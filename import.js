/* Madar — import records from Excel (.xlsx) or CSV into any list module.
   Runs in the browser. Rows are checked against the module's own fields first; only rows that pass are added,
   and the rest are listed with the reason. Existing records are never changed or removed. The save goes through the
   normal store, so the server still decides whether this account may write that section, and the change history
   records it. */
(function () {
  'use strict';
  var MAX_BYTES = 5 * 1024 * 1024, MAX_ROWS = 2000;

  function M() { return window.Masar; }
  function ar() {
    var el = document.documentElement;
    return el.getAttribute('data-lang') === 'ar' || el.getAttribute('lang') === 'ar';
  }
  function t(a, b) { return ar() ? a : b; }

  /* ---------- parsing ---------- */
  function parseCsv(text) {
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    var first = text.split(/\r?\n/, 1)[0] || '';
    var delim = [',', ';', '\t'].map(function (d) { return [d, first.split(d).length]; }).sort(function (a, b) { return b[1] - a[1]; })[0][0];
    var rows = [], row = [], cur = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cur); rows.push(row); row = []; cur = '';
      } else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
  function inflate(bytes) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error(t('المتصفح ده مش بيفتح Excel. احفظ الملف CSV وارفعه.', 'This browser cannot open Excel files. Save the sheet as CSV and upload that.')));
    var ds = new DecompressionStream('deflate-raw');
    var w = ds.writable.getWriter(); w.write(bytes); w.close();
    return new Response(ds.readable).arrayBuffer().then(function (b) {
      if (b.byteLength > 30 * 1024 * 1024) throw new Error('too large');
      return new Uint8Array(b);
    });
  }
  function unzip(buf) {
    var b = new Uint8Array(buf), i, eocd = -1;
    for (i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) { if (u32(b, i) === 0x06054b50) { eocd = i; break; } }
    if (eocd < 0) throw new Error(t('الملف مش Excel صالح.', 'This is not a valid Excel file.'));
    var n = u16(b, eocd + 10), off = u32(b, eocd + 16), files = {}, k, p = off;
    for (k = 0; k < n; k++) {
      if (u32(b, p) !== 0x02014b50) break;
      var method = u16(b, p + 10), csize = u32(b, p + 20), nl = u16(b, p + 28), el = u16(b, p + 30), cl = u16(b, p + 32), lo = u32(b, p + 42);
      var name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
      files[name] = { method: method, csize: csize, lo: lo };
      p += 46 + nl + el + cl;
    }
    function get(name) {
      var f = files[name]; if (!f) return Promise.resolve(null);
      var lnl = u16(b, f.lo + 26), lel = u16(b, f.lo + 28), st = f.lo + 30 + lnl + lel;
      var data = b.subarray(st, st + f.csize);
      if (f.method === 0) return Promise.resolve(data);
      if (f.method === 8) return inflate(data);
      return Promise.reject(new Error('unsupported zip method'));
    }
    return { get: get, has: function (n) { return !!files[n]; } };
  }
  function xml(bytes) { return bytes ? new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'application/xml') : null; }
  function colIndex(ref) {
    var m = /^([A-Z]+)/.exec(ref || ''), n = 0, i;
    if (!m) return 0;
    for (i = 0; i < m[1].length; i++) n = n * 26 + (m[1].charCodeAt(i) - 64);
    return n - 1;
  }
  function textOf(node) {
    var ts = node.getElementsByTagName('t'), out = '', i;
    for (i = 0; i < ts.length; i++) {
      if (ts[i].parentNode && ts[i].parentNode.nodeName === 'rPh') continue;
      out += ts[i].textContent;
    }
    return out;
  }
  function parseXlsx(buf) {
    var z = unzip(buf), sst = [];
    return z.get('xl/sharedStrings.xml').then(function (b) {
      var d = xml(b);
      if (d) { var si = d.getElementsByTagName('si'), i; for (i = 0; i < si.length; i++) sst.push(textOf(si[i])); }
      return Promise.all([z.get('xl/workbook.xml'), z.get('xl/_rels/workbook.xml.rels')]);
    }).then(function (r) {
      var wb = xml(r[0]), rels = xml(r[1]), target = 'worksheets/sheet1.xml';
      if (wb && rels) {
        var sh = wb.getElementsByTagName('sheet')[0];
        var rid = sh && (sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'));
        var rl = rels.getElementsByTagName('Relationship'), i;
        for (i = 0; i < rl.length; i++) if (rl[i].getAttribute('Id') === rid) target = rl[i].getAttribute('Target');
      }
      target = target.charAt(0) === '/' ? target.slice(1) : 'xl/' + target;
      return z.get(target);
    }).then(function (b) {
      var d = xml(b); if (!d) throw new Error(t('مقدرتش أقرا الورقة الأولى.', 'Could not read the first sheet.'));
      var rowsEl = d.getElementsByTagName('row'), rows = [], i, j;
      for (i = 0; i < rowsEl.length && rows.length <= MAX_ROWS + 1; i++) {
        var cells = rowsEl[i].getElementsByTagName('c'), out = [];
        for (j = 0; j < cells.length; j++) {
          var c = cells[j], ty = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], val = '';
          if (ty === 'inlineStr') val = textOf(c);
          else if (v) { val = v.textContent; if (ty === 's') val = sst[parseInt(val, 10)] || ''; else if (ty === 'b') val = val === '1' ? 'TRUE' : 'FALSE'; }
          out[colIndex(c.getAttribute('r'))] = val;
        }
        for (j = 0; j < out.length; j++) if (out[j] === undefined) out[j] = '';
        rows.push(out);
      }
      return rows;
    });
  }
  function readFile(file) {
    if (file.size > MAX_BYTES) return Promise.reject(new Error(t('الملف أكبر من 5 ميجا.', 'The file is larger than 5 MB.')));
    var name = (file.name || '').toLowerCase();
    if (/\.xlsx$/.test(name)) return file.arrayBuffer().then(parseXlsx);
    if (/\.(csv|txt)$/.test(name)) return file.text().then(parseCsv);
    return Promise.reject(new Error(t('الملف لازم يكون .xlsx أو .csv', 'The file must be .xlsx or .csv')));
  }

  /* ---------- matching and checking ---------- */
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ''); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDate(v) {
    v = String(v).trim();
    var m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(v), d;
    if (m) return m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]);
    if (/^\d{4,6}(\.\d+)?$/.test(v) && +v > 20000 && +v < 80000) {
      d = new Date(Math.round((+v - 25569) * 86400000));
      return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
    }
    return null;
  }
  function isoTime(v) {
    v = String(v).trim();
    var m = /^(\d{1,2}):(\d{2})/.exec(v);
    if (m && +m[1] < 24 && +m[2] < 60) return pad(+m[1]) + ':' + m[2];
    if (/^0?\.\d+$|^0$|^1$/.test(v) && +v < 1) {
      var mins = Math.round(+v * 1440);
      return pad(Math.floor(mins / 60) % 24) + ':' + pad(mins % 60);
    }
    return null;
  }
  function label(f) { return (f.label && (f.label[ar() ? 'ar' : 'en'] || f.label.en)) || f.id; }

  function convert(f, raw, sectorId) {
    var v = String(raw == null ? '' : raw).trim(), i, o, n;
    if (v === '') return { v: '' };
    switch (f.type) {
      case 'number': case 'money':
        n = v.replace(/[,\s]/g, '');
        if (!/^-?\d+(\.\d+)?$/.test(n)) return { err: t('رقم مش مظبوط', 'not a number') + ' "' + v + '"' };
        return { v: n };
      case 'date': n = isoDate(v); return n ? { v: n } : { err: t('تاريخ مش مفهوم (استخدم YYYY-MM-DD)', 'unreadable date (use YYYY-MM-DD)') + ' "' + v + '"' };
      case 'time': n = isoTime(v); return n ? { v: n } : { err: t('وقت مش مفهوم (HH:MM)', 'unreadable time (HH:MM)') + ' "' + v + '"' };
      case 'email': return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? { v: v } : { err: t('بريد مش صحيح', 'invalid email') + ' "' + v + '"' };
      case 'select':
        for (i = 0; i < (f.options || []).length; i++) {
          o = f.options[i];
          if (norm(o.v) === norm(v) || norm(o.label.en) === norm(v) || norm(o.label.ar) === norm(v)) return { v: o.v };
        }
        return { err: t('قيمة مش من الاختيارات', 'not one of the choices') + ' "' + v + '"' };
      case 'ref':
        var list = window.Masar.engine.recs(sectorId, f.ref);
        for (i = 0; i < list.length; i++) {
          o = list[i];
          if (o.id === v || norm(o.name) === norm(v) || (o.number && norm(o.number) === norm(v)) || (o.code && norm(o.code) === norm(v))) return { v: o.id };
        }
        return { err: t('مفيش سجل بالاسم ده في', 'no record found in') + ' ' + f.ref + ' "' + v + '"' };
      default: return { v: v };
    }
  }

  function check(rows, map, sectorId, module) {
    var good = [], bad = [], r, j, f, rec, errs, res, any;
    for (r = 1; r < rows.length; r++) {
      rec = {}; errs = []; any = false;
      for (j = 0; j < module.fields.length; j++) {
        f = module.fields[j];
        var col = map[f.id];
        var raw = (col === undefined || col === null || col === '') ? '' : rows[r][+col];
        if (raw !== undefined && String(raw).trim() !== '') any = true;
        res = convert(f, raw, sectorId);
        if (res.err) errs.push(label(f) + ': ' + res.err);
        else {
          if (res.v === '' && f.req) errs.push(label(f) + ': ' + t('مطلوب', 'required'));
          if (res.v !== '') rec[f.id] = res.v;
        }
      }
      if (!any) continue;
      if (errs.length) bad.push({ row: r + 1, errs: errs }); else good.push(rec);
    }
    return { good: good, bad: bad };
  }

  /* ---------- UI ---------- */
  var CSS = '#imp-modal{position:fixed;inset:0;z-index:9500;background:#0d1a2bcc;display:flex;align-items:center;justify-content:center;padding:16px}'
    + '#imp-modal .box{background:#fff;color:#12233a;border-radius:16px;max-width:560px;width:100%;padding:22px;font:14px/1.6 system-ui,Tahoma,sans-serif;max-height:88vh;overflow:auto;position:relative}'
    + '#imp-modal h3{margin:0 0 6px;font-size:18px}#imp-modal p{margin:0 0 10px;color:#5a6b7c;font-size:13px}'
    + '#imp-modal select,#imp-modal input[type=file]{width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid #cfd8e0;border-radius:8px;font:inherit;background:#fbfcfd}'
    + '#imp-modal .map{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;align-items:center;margin:10px 0;font-size:13px}'
    + '#imp-modal .row{display:flex;gap:8px;margin-top:14px}'
    + '#imp-modal button{flex:1;padding:10px 12px;border-radius:10px;border:1px solid #12233a;background:#12233a;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}'
    + '#imp-modal button.ghost{background:#fff;color:#12233a}#imp-modal button:disabled{opacity:.45;cursor:default}'
    + '#imp-modal .sum{font-weight:600;margin:8px 0}#imp-modal .ok{color:#1f7a4d}#imp-modal .bad{color:#b3261e}'
    + '#imp-modal .errs{font-size:12px;color:#7a3a35;background:#fdf3f2;border-radius:8px;padding:8px 10px;max-height:150px;overflow:auto}';
  function css() {
    if (document.getElementById('imp-css')) return;
    var s = document.createElement('style'); s.id = 'imp-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(tag, props, kids) {
    var e = document.createElement(tag), k;
    for (k in (props || {})) { if (k === 'text') e.textContent = props[k]; else e.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  function openImport(sector, module) {
    css();
    var old = document.getElementById('imp-modal'); if (old) old.remove();
    var wrap = el('div', { id: 'imp-modal' }), box = el('div', { 'class': 'box' });
    wrap.appendChild(box); document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    var fileIn = el('input', { type: 'file', accept: '.xlsx,.csv,.txt', id: 'imp-file' });
    var status = el('div', { 'class': 'sum' });
    var body = el('div');
    var modName = module.name[ar() ? 'ar' : 'en'] || module.name.en;
    box.appendChild(el('h3', { text: t('استيراد من Excel — ', 'Import from Excel — ') + modName }));
    box.appendChild(el('p', { text: t('ملف .xlsx أو .csv، الصف الأول عناوين الأعمدة. بيتضاف سجلات جديدة بس، ومفيش حاجة موجودة بتتغير أو بتتمسح.',
      'An .xlsx or .csv file with column titles in the first row. New records are added; nothing existing is changed or removed.') }));
    box.appendChild(fileIn); box.appendChild(status); box.appendChild(body);
    var cancel = el('button', { type: 'button', 'class': 'ghost', text: t('إغلاق', 'Close') });
    cancel.addEventListener('click', function () { wrap.remove(); });
    box.appendChild(el('div', { 'class': 'row' }, [cancel]));

    fileIn.addEventListener('change', function () {
      var f = fileIn.files && fileIn.files[0]; if (!f) return;
      status.className = 'sum'; status.textContent = t('بيقرا الملف…', 'Reading the file…'); body.textContent = '';
      readFile(f).then(function (rows) {
        rows = rows.filter(function (r) { return r && r.some(function (c) { return String(c || '').trim() !== ''; }); });
        if (rows.length < 2) throw new Error(t('الملف مفيهوش صفوف بيانات.', 'The file has no data rows.'));
        if (rows.length - 1 > MAX_ROWS) throw new Error(t('الحد الأقصى ', 'At most ') + MAX_ROWS + t(' صف في المرة.', ' rows at a time.'));
        status.textContent = '';
        mapStep(rows);
      }).catch(function (e) { status.className = 'sum bad'; status.textContent = e.message; });
    });

    function mapStep(rows) {
      var headers = rows[0].map(function (h) { return String(h == null ? '' : h).trim(); });
      var map = {}, selects = {}, grid = el('div', { 'class': 'map' });
      module.fields.forEach(function (f) {
        var sel = el('select'), best = '';
        sel.appendChild(el('option', { value: '', text: t('— تجاهل —', '— skip —') }));
        headers.forEach(function (h, i) {
          sel.appendChild(el('option', { value: String(i), text: h || ('#' + (i + 1)) }));
          if (best === '' && h && [f.id, f.label && f.label.en, f.label && f.label.ar].some(function (x) { return x && norm(x) === norm(h); })) best = String(i);
        });
        sel.value = best; map[f.id] = best; selects[f.id] = sel;
        sel.addEventListener('change', function () { map[f.id] = sel.value; verdict(); });
        grid.appendChild(el('label', { text: label(f) + (f.req ? ' *' : '') }));
        grid.appendChild(sel);
      });
      body.textContent = '';
      body.appendChild(el('p', { text: t('اربط كل حقل بعمود في الملف:', 'Match each field to a column in your file:') }));
      body.appendChild(grid);
      var sum = el('div', { 'class': 'sum' }), errs = el('div', { 'class': 'errs' });
      var go = el('button', { type: 'button', text: t('استورد', 'Import') });
      var result;
      body.appendChild(sum); body.appendChild(errs); body.appendChild(el('div', { 'class': 'row' }, [go]));
      function verdict() {
        result = check(rows, map, sector.id, module);
        sum.className = 'sum'; sum.textContent = '';
        sum.appendChild(el('span', { 'class': 'ok', text: result.good.length + t(' صف سليم', ' valid rows') }));
        if (result.bad.length) sum.appendChild(el('span', { 'class': 'bad', text: '  ·  ' + result.bad.length + t(' صف هيتخطى', ' rows will be skipped') }));
        errs.textContent = '';
        errs.style.display = result.bad.length ? '' : 'none';
        result.bad.slice(0, 12).forEach(function (b) { errs.appendChild(el('div', { text: t('صف ', 'Row ') + b.row + ': ' + b.errs.join(' | ') })); });
        if (result.bad.length > 12) errs.appendChild(el('div', { text: '… +' + (result.bad.length - 12) }));
        go.disabled = !result.good.length;
        go.textContent = t('استورد ', 'Import ') + result.good.length + t(' سجل', ' records');
      }
      go.addEventListener('click', function () {
        var E = M().engine, list = E.recs(sector.id, module.id).slice(), now = new Date().toISOString(), stamp = now;
        result.good.forEach(function (rec) {
          rec.id = M().uid(module.id.slice(0, 2)); rec.createdAt = stamp; rec.imported = true;
          list.push(rec);
        });
        E.setRecs(sector.id, module.id, list);
        wrap.remove();
        M().toast(t('اتضاف ', 'Added ') + result.good.length + t(' سجل', ' records') + (result.bad.length ? t(' · اتخطى ', ' · skipped ') + result.bad.length : ''), 'ok');
        M().render();
      });
      verdict();
    }
  }

  /* ---------- button on module pages ---------- */
  function currentModule() {
    var p = (location.hash || '').replace(/^#\/?/, '').split('?')[0].split('/');
    if (p.length < 2) return null;
    var S = window.Schema; if (!S || !S.findSector) return null;
    var sec = S.findSector(p[0]); if (!sec) return null;
    var mod = sec.modules.filter(function (m) { return m.id === p[1]; })[0];
    return mod ? { sector: sec, module: mod } : null;
  }
  function tick() {
    try {
      var bar = document.querySelector('.title-actions');
      var old = document.getElementById('imp-btn');
      var cm = currentModule();
      if (!bar || !cm || cm.module.custom || !cm.module.fields || !cm.module.fields.length || !M() || !M().engine) { if (old && !bar) old.remove(); return; }
      var u = M().currentUser && M().currentUser();
      if (!u || !M().engine.canEdit(u, cm.sector.id, cm.module.id)) { if (old) old.remove(); return; }
      if (old && old.parentNode === bar && old.getAttribute('data-m') === cm.sector.id + '/' + cm.module.id) return;
      if (old) old.remove();
      var b = el('button', { id: 'imp-btn', type: 'button', 'class': 'btn btn-ghost btn-sm', 'data-m': cm.sector.id + '/' + cm.module.id, text: t('استيراد من Excel', 'Import Excel') });
      b.addEventListener('click', function () { openImport(cm.sector, cm.module); });
      bar.appendChild(b);
    } catch (e) { /* the import button is optional; never break the page */ }
  }
  setInterval(tick, 700);
  window.MadarImport = { parseCsv: parseCsv, parseXlsx: parseXlsx, check: check };
})();
