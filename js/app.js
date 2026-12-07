/*
 * Faculty Academic Resource Portal - application logic.
 * Vanilla JS only. No academic data is hardcoded here: everything comes from
 * materials/academic-index.json and each subject's subject.json + materials.json.
 */
(function () {
  'use strict';

  var C = window.SITE_CONFIG || {};
  var F = C.faculty || {};
  var K = C.college || {};
  var DATA_ROOT = 'materials/';
  var ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  var CATEGORIES = [
    { id: 'lecture-notes', label: 'Lecture Notes' },
    { id: 'presentations', label: 'Presentations' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'lab-manuals', label: 'Lab Manuals' },
    { id: 'sample-programs', label: 'Sample Programs' },
    { id: 'internal-exams', label: 'Internal Examination Papers' },
    { id: 'university-papers', label: 'Previous University Papers' },
    { id: 'references', label: 'References' },
    { id: 'additional-resources', label: 'Additional Resources' }
  ];
  var CAT_LABEL = { syllabus: 'Syllabus' };
  CATEGORIES.forEach(function (c) { CAT_LABEL[c.id] = c.label; });

  var KINDS = {
    pdf: 'pdf', jpg: 'image', jpeg: 'image', png: 'image', webp: 'image',
    md: 'markdown', markdown: 'markdown', txt: 'text', csv: 'csv',
    py: 'code', c: 'code', cpp: 'code', java: 'code', js: 'code', sql: 'code'
  };

  /* ---------- tiny helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }

  // Safe element builder: text always goes through textContent / text nodes.
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) addKids(el, arguments[i]);
    return el;
  }
  function addKids(el, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) kid.forEach(function (k) { addKids(el, k); });
    else el.append(kid);
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function unique(arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function nonEmpty(v) { return Array.isArray(v) ? v.length > 0 : !!(v && String(v).trim()); }

  function safeHref(u) {
    try {
      var x = new URL(u, location.href);
      return ['http:', 'https:', 'mailto:', 'tel:'].indexOf(x.protocol) > -1 ? x.href : null;
    } catch (e) { return null; }
  }
  function extLink(href, text, cls) {
    var safe = safeHref(href);
    return safe ? h('a', { href: safe, class: cls, target: '_blank', rel: 'noopener noreferrer', text: text }) : null;
  }

  /* ---------- path safety ---------- */
  // A safe path is relative, uses "/" only and never contains "." or ".." segments.
  function isSafeRel(p) {
    if (typeof p !== 'string' || !p || p.length > 260) return false;
    if (/^[a-z][a-z0-9+.-]*:/i.test(p) || p.charAt(0) === '/' || /[\\\0]/.test(p)) return false;
    if (/%2e|%2f|%5c/i.test(p)) return false;
    return p.split('/').every(function (s) { return s !== '' && s !== '.' && s !== '..'; });
  }
  function encPath(p) { return p.split('/').map(encodeURIComponent).join('/'); }
  function extOf(p) { var m = /\.([A-Za-z0-9]+)$/.exec(p || ''); return m ? m[1].toLowerCase() : ''; }
  function baseName(p) { return String(p).split('/').pop(); }

  /* ---------- academic years ---------- */
  function yStart(y) { return parseInt(String(y).slice(0, 4), 10); }
  function yearStatus(y) {
    var c = yStart(C.currentAcademicYear), v = yStart(y);
    return v === c ? 'current' : (v < c ? 'archived' : 'upcoming');
  }
  var STATUS_LABEL = { current: 'Current', archived: 'Archived', upcoming: 'Upcoming' };

  /* ---------- data layer ---------- */
  var cache = {};
  function fetchJSON(url) {
    if (!cache[url]) {
      cache[url] = fetch(url, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + url);
        return r.json();
      });
      cache[url].catch(function () { delete cache[url]; });
    }
    return cache[url];
  }

  function getIndex() {
    return fetchJSON(DATA_ROOT + 'academic-index.json').then(function (d) {
      var seen = {};
      return (d.subjects || []).filter(function (e) {
        var ok = e && ID_RE.test(String(e.id)) && !seen[e.id] && isSafeRel(e.folder) &&
          ['academicYear', 'branch', 'semester', 'subjectName', 'subjectCode'].every(function (k) {
            return typeof e[k] === 'string' && e[k];
          });
        if (ok) seen[e.id] = true; else console.warn('Skipped invalid index entry', e);
        return ok;
      });
    });
  }

  function getBundle(entry) {
    var base = DATA_ROOT + encPath(entry.folder) + '/';
    return Promise.all([
      fetchJSON(base + 'subject.json'),
      fetchJSON(base + 'materials.json').catch(function () { return { materials: [] }; })
    ]).then(function (r) {
      var meta = r[0] || {};
      meta.modules = Array.isArray(meta.modules) ? meta.modules : [];
      var mats = (r[1].materials || []).filter(function (m) {
        var ok = m && typeof m.title === 'string' && isSafeRel(m.path);
        if (!ok) console.warn('Skipped invalid material entry in ' + entry.id, m);
        return ok;
      });
      return { entry: entry, meta: meta, materials: mats, base: base };
    });
  }

  function loadAll() {
    return getIndex().then(function (idx) {
      return Promise.all(idx.map(function (e) {
        return getBundle(e).catch(function (err) { return { entry: e, error: err, materials: [], meta: { modules: [] } }; });
      }));
    });
  }

  /* ---------- state blocks ---------- */
  function loadingBlock(text) {
    return h('div', { class: 'state', role: 'status' }, h('span', { class: 'spinner', 'aria-hidden': 'true' }), h('span', { text: text || 'Loading...' }));
  }
  function errorBlock(title, detail, actions) {
    return h('div', { class: 'state state-error', role: 'alert' },
      h('strong', { text: title }), detail ? h('p', { text: detail }) : null, actions ? h('div', { class: 'row' }, actions) : null);
  }
  function emptyBlock(title, detail, actions) {
    return h('div', { class: 'state state-empty' },
      h('strong', { text: title }), detail ? h('p', { text: detail }) : null, actions ? h('div', { class: 'row' }, actions) : null);
  }
  function dataErrorBlock(err) {
    var hint = location.protocol === 'file:'
      ? 'This page was opened directly from disk (file://). Browsers block local JSON loading that way. Serve the folder over HTTP, for example with VS Code Live Server. See README.md.'
      : 'Check that materials/academic-index.json exists and contains valid JSON. ' + (err && err.message ? '(' + err.message + ')' : '');
    return errorBlock('Academic data could not be loaded', hint, h('a', { class: 'btn btn-ghost', href: 'index.html', text: 'Back to home' }));
  }

  /* ---------- theme + chrome ---------- */
  function applyThemeColours() {
    var t = C.theme || {}, s = document.documentElement.style;
    if (t.primary) s.setProperty('--brand-navy', t.primary);
    if (t.secondary) s.setProperty('--brand-white', t.secondary);
    if (t.accent) s.setProperty('--brand-teal', t.accent);
    if (t.background) s.setProperty('--brand-bg', t.background);
  }
  function currentTheme() { return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('fcms-theme', t); } catch (e) { /* storage unavailable */ }
  }

  var NAV = [
    { href: 'index.html', label: 'Home', page: 'home' },
    { href: 'subjects.html', label: 'Subjects', page: 'subjects', also: ['subject'] },
    { href: 'archive.html', label: 'Academic Archive', page: 'archive' },
    { href: 'profile.html', label: 'Faculty Profile', page: 'profile' }
  ];

  function imageWithFallback(src, alt, cls, fallbackText) {
    var img = h('img', { src: src, alt: alt, class: cls, loading: 'lazy' });
    img.addEventListener('error', function () {
      var ph = h('div', { class: cls + ' img-fallback', role: 'img', 'aria-label': alt, text: fallbackText || '?' });
      if (img.parentNode) img.parentNode.replaceChild(ph, img);
    });
    return img;
  }

  function buildChrome() {
    var page = document.body.dataset.page;
    var strip = $('#demo-strip');
    if (strip && C.demoNotice) strip.append(h('p', { class: 'container', text: C.demoNotice }));

    var header = $('#site-header');
    if (header) {
      var menu = h('nav', { id: 'nav-menu', class: 'nav', 'aria-label': 'Main' },
        NAV.map(function (n) {
          var active = n.page === page || (n.also || []).indexOf(page) > -1;
          return h('a', { href: n.href, text: n.label, 'aria-current': active ? 'page' : null });
        }));
      var themeBtn = h('button', { type: 'button', class: 'icon-btn theme-btn' });
      function syncThemeBtn() {
        var dark = currentTheme() === 'dark';
        themeBtn.textContent = dark ? 'Light mode' : 'Dark mode';
        themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      }
      themeBtn.addEventListener('click', function () { setTheme(currentTheme() === 'dark' ? 'light' : 'dark'); syncThemeBtn(); });
      syncThemeBtn();
      var burger = h('button', { type: 'button', class: 'icon-btn burger', 'aria-expanded': 'false', 'aria-controls': 'nav-menu', 'aria-label': 'Toggle menu' },
        h('span', { class: 'burger-bar' }), h('span', { class: 'burger-bar' }), h('span', { class: 'burger-bar' }));
      burger.addEventListener('click', function () {
        var open = burger.getAttribute('aria-expanded') === 'true';
        burger.setAttribute('aria-expanded', String(!open));
        header.classList.toggle('menu-open', !open);
      });
      menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') { burger.setAttribute('aria-expanded', 'false'); header.classList.remove('menu-open'); } });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && header.classList.contains('menu-open')) { header.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); burger.focus(); }
      });
      header.append(h('div', { class: 'container header-row' },
        h('a', { class: 'brand', href: 'index.html' },
          imageWithFallback(K.logo, (K.shortName || 'College') + ' logo placeholder', 'brand-logo', (K.shortName || 'C').charAt(0)),
          h('span', { class: 'brand-text' }, h('strong', { text: C.websiteTitle || 'Academic Resource Portal' }), h('small', { text: (F.name || '') + (K.shortName ? ' | ' + K.shortName : '') }))),
        menu, themeBtn, burger));
    }

    var footer = $('#site-footer');
    if (footer) {
      footer.className = 'site-footer';
      footer.append(h('div', { class: 'container footer-grid' },
        h('div', {}, h('strong', { text: C.websiteTitle }), h('p', { text: (F.name || '') + ', ' + (F.designation || '') + ', ' + (F.department || '') })),
        h('div', {}, h('strong', { text: K.name }), h('p', {}, extLink(K.website, 'Visit the official college website')))),
        h('div', { class: 'container footer-note' },
          h('p', { text: 'This is an individual faculty resource portal. It is not the official website of ' + (K.shortName || 'the institution') + ' and does not use official institutional branding.' }),
          h('p', { text: 'All faculty, subject and learning-material content is demonstration data. Materials are original samples and are not official college or university syllabi.' })));
    }
  }

  /* ---------- file type helpers ---------- */
  function kindOf(ext) { return KINDS[ext] || 'none'; }
  function fileIcon(ext) {
    var kind = kindOf(ext);
    return h('span', { class: 'file-icon kind-' + kind, 'aria-hidden': 'true', text: (ext || 'file').slice(0, 4).toUpperCase() });
  }
  function demoBadge() { return h('span', { class: 'badge badge-demo', text: 'Demonstration' }); }

  /* ---------- Markdown (safe, DOM-based) ---------- */
  function mdInline(parent, text) {
    var re = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.append(text.slice(last, m.index));
      if (m[1] !== undefined) parent.append(h('code', { text: m[1] }));
      else if (m[2] !== undefined) parent.append(h('strong', { text: m[2] }));
      else if (m[3] !== undefined) parent.append(h('em', { text: m[3] }));
      else parent.append(extLink(m[5], m[4]) || m[4]);
      last = re.lastIndex;
    }
    if (last < text.length) parent.append(text.slice(last));
  }
  function splitRow(r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (s) { return s.trim(); }); }
  function isTableStart(lines, i) {
    return i + 1 < lines.length && /^\s*\|.*\|\s*$/.test(lines[i]) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1]);
  }
  var BLOCK_START = /^(#{1,6}\s|```|>|\s*([-*]|\d+\.)\s|(-{3,}|\*{3,})\s*$)/;

  function mdToDom(src) {
    var root = h('div', { class: 'md' });
    var lines = src.replace(/\r\n?/g, '\n').split('\n'), i = 0, m;
    while (i < lines.length) {
      var ln = lines[i];
      if (!ln.trim()) { i++; continue; }
      if (/^```/.test(ln)) {
        var buf = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        root.append(h('pre', { class: 'code' }, h('code', { text: buf.join('\n') })));
      } else if ((m = /^(#{1,6})\s+(.*)$/.exec(ln))) {
        var hd = h('h' + Math.min(m[1].length + 1, 6)); mdInline(hd, m[2]); root.append(hd); i++;
      } else if (/^(-{3,}|\*{3,})\s*$/.test(ln)) {
        root.append(h('hr')); i++;
      } else if (/^>/.test(ln)) {
        var q = []; while (i < lines.length && /^>/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
        var bq = h('blockquote'); mdInline(bq, q.join(' ')); root.append(bq);
      } else if (isTableStart(lines, i)) {
        var head = splitRow(lines[i]); i += 2;
        var thead = h('tr'), tbody = h('tbody');
        head.forEach(function (c) { var th = h('th', { scope: 'col' }); mdInline(th, c); thead.append(th); });
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
          var tr = h('tr'); splitRow(lines[i++]).forEach(function (c) { var td = h('td'); mdInline(td, c); tr.append(td); }); tbody.append(tr);
        }
        root.append(h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, thead), tbody)));
      } else if (/^\s*([-*]|\d+\.)\s+/.test(ln)) {
        var list = h(/^\s*\d+\./.test(ln) ? 'ol' : 'ul');
        while (i < lines.length && (m = /^\s*(?:[-*]|\d+\.)\s+(.*)$/.exec(lines[i]))) {
          var li = h('li'); mdInline(li, m[1]); list.append(li); i++;
        }
        root.append(list);
      } else {
        var para = [ln]; i++;
        while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i]) && !isTableStart(lines, i)) para.push(lines[i++]);
        var p = h('p'); mdInline(p, para.join(' ')); root.append(p);
      }
    }
    return root;
  }

  function parseCSV(text) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') q = false; else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); cell = ''; if (row.some(Boolean)) rows.push(row); row = [];
      } else cell += ch;
    }
    row.push(cell); if (row.some(Boolean)) rows.push(row);
    return rows;
  }

  /* ---------- preview modal ---------- */
  var modal = null, lastFocus = null, previewToken = 0;
  var MAX_CHARS = 300000;

  function ensureModal() {
    if (modal) return modal;
    var title = h('h2', { id: 'modal-title', class: 'modal-title' });
    var meta = h('p', { class: 'muted modal-meta' });
    var close = h('button', { type: 'button', class: 'btn btn-ghost', 'aria-label': 'Close preview', text: 'Close' });
    var body = h('div', { class: 'modal-body', tabindex: '0' });
    var foot = h('div', { class: 'modal-foot' });
    var box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modal-title' },
      h('div', { class: 'modal-head' }, h('div', {}, title, meta), close), body, foot);
    var backdrop = h('div', { class: 'modal-backdrop', hidden: true }, box);
    document.body.append(backdrop);
    close.addEventListener('click', closeModal);
    backdrop.addEventListener('mousedown', function (e) { if (e.target === backdrop) closeModal(); });
    backdrop.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
      if (e.key === 'Tab') {
        var f = box.querySelectorAll('button, a[href], [tabindex="0"], iframe');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    modal = { backdrop: backdrop, title: title, meta: meta, body: body, foot: foot, close: close };
    return modal;
  }
  function closeModal() {
    if (!modal || modal.backdrop.hidden) return;
    previewToken++;
    modal.backdrop.hidden = true;
    clear(modal.body);
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openPreview(mat, url) {
    var M = ensureModal(), ext = extOf(mat.path), kind = kindOf(ext), token = ++previewToken;
    lastFocus = document.activeElement;
    M.title.textContent = mat.title;
    M.meta.textContent = ext.toUpperCase() + ' file | ' + (CAT_LABEL[mat.category] || 'Resource');
    clear(M.body); clear(M.foot);
    M.foot.append(
      h('a', { class: 'btn btn-primary', href: url, download: baseName(mat.path), text: 'Download' }),
      h('a', { class: 'btn btn-ghost', href: url, target: '_blank', rel: 'noopener noreferrer', text: 'Open file in new tab' }));
    M.backdrop.hidden = false;
    document.body.classList.add('modal-open');
    M.close.focus();

    if (kind === 'none') {
      M.body.append(emptyBlock('No preview for this file type', 'Files of type .' + ext + ' cannot be previewed in the browser. Use Download or open the file directly.'));
      return;
    }
    if (kind === 'pdf') {
      M.body.append(loadingBlock('Loading PDF...'));
      var frame = h('iframe', { class: 'pdf-frame', title: 'PDF preview: ' + mat.title, src: url });
      frame.addEventListener('load', function () { var s = $('.state', M.body); if (s) s.remove(); });
      M.body.append(frame);
      return;
    }
    if (kind === 'image') {
      M.body.append(loadingBlock('Loading image...'));
      var img = h('img', { class: 'preview-img', alt: mat.title + ' (preview)' });
      img.addEventListener('load', function () { if (token === previewToken) { clear(M.body); M.body.append(img); } });
      img.addEventListener('error', function () { if (token === previewToken) { clear(M.body); M.body.append(errorBlock('Image could not be loaded', 'The file is missing or is not a valid image. Check its path in materials.json.')); } });
      img.src = url;
      return;
    }
    M.body.append(loadingBlock('Loading file...'));
    fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status === 404 ? 'missing' : 'http');
      return r.text();
    }).then(function (text) {
      if (token !== previewToken) return;
      clear(M.body);
      if (!text.trim()) { M.body.append(emptyBlock('This file is empty')); return; }
      var truncated = text.length > MAX_CHARS;
      if (truncated) text = text.slice(0, MAX_CHARS);
      if (kind === 'markdown') M.body.append(mdToDom(text));
      else if (kind === 'csv') {
        var rows = parseCSV(text).slice(0, 500);
        var thead = h('tr', {}, rows[0].map(function (c) { return h('th', { scope: 'col', text: c }); }));
        var tbody = h('tbody', {}, rows.slice(1).map(function (r) { return h('tr', {}, r.map(function (c) { return h('td', { text: c }); })); }));
        M.body.append(h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, thead), tbody)));
      } else M.body.append(h('pre', { class: 'code' }, h('code', { text: text }))); // text + source code: never executed
      if (truncated) M.body.append(h('p', { class: 'muted', text: 'Preview truncated. Download the file to read all of it.' }));
    }).catch(function (err) {
      if (token !== previewToken) return;
      clear(M.body);
      M.body.append(errorBlock(err.message === 'missing' ? 'File not found' : 'File could not be loaded',
        err.message === 'missing' ? 'The path "' + mat.path + '" is listed in materials.json but the file does not exist.' : 'Check your connection and that the site is served over HTTP.'));
    });
  }

  /* ---------- reusable UI pieces ---------- */
  function badge(text, cls) { return h('span', { class: 'badge ' + (cls || ''), text: text }); }

  function subjectCard(b) {
    var e = b.entry, m = b.meta || {}, st = yearStatus(e.academicYear);
    var link = 'subject.html?id=' + encodeURIComponent(e.id);
    var card = h('article', { class: 'card subject-card' },
      h('div', { class: 'card-tags' },
        badge(e.academicYear, 'badge-' + st), badge(STATUS_LABEL[st], 'badge-status-' + st), m.demo !== false ? demoBadge() : null),
      h('h3', {}, h('a', { href: link, text: e.subjectName })),
      h('p', { class: 'code-line', text: e.subjectCode }));
    if (b.error) {
      card.append(h('p', { class: 'muted', text: 'Details unavailable: subject.json could not be loaded.' }));
    } else {
      card.append(h('dl', { class: 'facts' },
        h('div', {}, h('dt', { text: 'Branch' }), h('dd', { text: e.branch })),
        h('div', {}, h('dt', { text: 'Semester' }), h('dd', { text: e.semester })),
        h('div', {}, h('dt', { text: 'Modules' }), h('dd', { text: String(m.modules.length) })),
        h('div', {}, h('dt', { text: 'Resources' }), h('dd', { text: String(b.materials.length) }))));
    }
    card.append(h('a', { class: 'btn btn-primary', href: link, 'aria-label': 'View subject: ' + e.subjectName, text: 'View Subject' }));
    return card;
  }

  function tagList(items, cls) {
    return h('ul', { class: 'tags ' + (cls || '') }, items.map(function (t) { return h('li', { text: t }); }));
  }

  /* ---------- catalog (subjects + archive) ---------- */
  function catalogPage(scope) {
    var grid = $('#grid'), count = $('#result-count');
    var sel = { year: $('#f-year'), branch: $('#f-branch'), sem: $('#f-sem') };
    var q = $('#f-q');
    grid.append(loadingBlock('Loading subjects...'));

    loadAll().then(function (all) {
      var pool = all.filter(function (b) { return scope === 'all' || yearStatus(b.entry.academicYear) === 'archived'; });
      var params = new URLSearchParams(location.search);
      var f = {
        year: params.has('year') ? params.get('year') : (scope === 'all' ? C.currentAcademicYear : ''),
        branch: params.get('branch') || '', sem: params.get('sem') || '', q: params.get('q') || ''
      };
      q.value = f.q;

      function fill(select, values, label, current) {
        clear(select);
        select.append(h('option', { value: '', text: label }));
        values.forEach(function (v) { select.append(h('option', { value: v, text: v, selected: v === current ? true : null })); });
        select.value = values.indexOf(current) > -1 ? current : '';
        return select.value;
      }

      function render() {
        var years = unique(pool.map(function (b) { return b.entry.academicYear; })).sort().reverse();
        f.year = fill(sel.year, years, scope === 'all' ? 'All academic years' : 'All previous years', f.year);
        var inYear = pool.filter(function (b) { return !f.year || b.entry.academicYear === f.year; });
        f.branch = fill(sel.branch, unique(inYear.map(function (b) { return b.entry.branch; })).sort(), 'All branches', f.branch);
        var inBranch = inYear.filter(function (b) { return !f.branch || b.entry.branch === f.branch; });
        f.sem = fill(sel.sem, unique(inBranch.map(function (b) { return b.entry.semester; })).sort(), 'All semesters', f.sem);

        var term = f.q.trim().toLowerCase();
        var shown = inBranch.filter(function (b) {
          return (!f.sem || b.entry.semester === f.sem) &&
            (!term || b.entry.subjectName.toLowerCase().indexOf(term) > -1 || b.entry.subjectCode.toLowerCase().indexOf(term) > -1);
        }).sort(function (a, b) {
          return b.entry.academicYear.localeCompare(a.entry.academicYear) || a.entry.branch.localeCompare(b.entry.branch) ||
            a.entry.semester.localeCompare(b.entry.semester) || a.entry.subjectName.localeCompare(b.entry.subjectName);
        });

        clear(grid);
        count.textContent = 'Showing ' + shown.length + ' of ' + plural(pool.length, 'subject');
        if (!shown.length) {
          grid.append(emptyBlock('No subjects match these filters',
            pool.length ? 'Try a different search term or reset the filters.' : 'No records are available yet. Add entries to materials/academic-index.json.',
            h('button', { type: 'button', class: 'btn btn-ghost', text: 'Reset filters', onclick: reset })));
        } else shown.forEach(function (b) { grid.append(subjectCard(b)); });

        var p = new URLSearchParams();
        p.set('year', f.year); if (f.branch) p.set('branch', f.branch); if (f.sem) p.set('sem', f.sem); if (f.q) p.set('q', f.q);
        try { history.replaceState(null, '', '?' + p.toString()); } catch (e) { /* ignore */ }
      }
      function reset() { f.year = scope === 'all' ? C.currentAcademicYear : ''; f.branch = ''; f.sem = ''; f.q = ''; q.value = ''; render(); }

      sel.year.addEventListener('change', function () { f.year = sel.year.value; f.branch = ''; f.sem = ''; render(); });
      sel.branch.addEventListener('change', function () { f.branch = sel.branch.value; f.sem = ''; render(); });
      sel.sem.addEventListener('change', function () { f.sem = sel.sem.value; render(); });
      q.addEventListener('input', function () { f.q = q.value; render(); });
      $('#f-reset').addEventListener('click', reset);
      $('#filters').addEventListener('submit', function (e) { e.preventDefault(); });
      render();
    }).catch(function (err) { clear(grid); grid.append(dataErrorBlock(err)); count.textContent = ''; });
  }

  /* ---------- home ---------- */
  function homePage() {
    var root = $('#home-root');
    var intro = F.biography || '';
    root.append(h('section', { class: 'hero' }, h('div', { class: 'container hero-grid' },
      h('div', { class: 'hero-copy' },
        h('p', { class: 'hero-college' },
          imageWithFallback(K.logo, (K.shortName || 'College') + ' logo placeholder', 'hero-logo', (K.shortName || 'C').charAt(0)),
          h('span', { text: K.name })),
        h('h1', { text: F.name }),
        h('p', { class: 'hero-role', text: [F.designation, F.department].filter(Boolean).join(', ') }),
        h('p', { class: 'hero-welcome', text: C.welcomeMessage }),
        h('p', { class: 'hero-intro', text: intro }),
        h('p', { class: 'year-chip' }, h('span', { text: 'Current academic year' }), h('strong', { text: C.currentAcademicYear })),
        h('div', { class: 'row' },
          h('a', { class: 'btn btn-accent', href: 'subjects.html?year=' + encodeURIComponent(C.currentAcademicYear), text: 'Browse subjects' }),
          h('a', { class: 'btn btn-light', href: 'archive.html', text: 'Academic archive' }),
          h('a', { class: 'btn btn-light', href: 'profile.html', text: 'Faculty profile' }),
          extLink(K.website, 'College website', 'btn btn-light'))),
      h('figure', { class: 'portrait' },
        imageWithFallback(F.photo, 'Portrait of ' + F.name + ' (replaceable placeholder)', 'portrait-img', (F.name || '?').replace(/^Dr\.?\s*/, '').charAt(0)),
        h('figcaption', {}, h('strong', { text: F.name }), h('span', { text: F.designation }))))));

    var statsGrid = h('div', { class: 'stats' });
    var statDefs = ['Total subjects', 'Academic years', 'Branches', 'Learning resources'];
    var statEls = statDefs.map(function (l) { var v = h('strong', { text: '-' }); statsGrid.append(h('div', { class: 'stat' }, v, h('span', { text: l }))); return v; });
    var currentGrid = h('div', { class: 'grid' }, loadingBlock('Loading subjects...'));
    var quick = h('div', { class: 'quick' });
    addKids(root, [
      h('section', { class: 'container section', 'aria-label': 'Portal statistics' }, statsGrid),
      h('section', { class: 'container section', 'aria-labelledby': 'cur-h' },
        h('div', { class: 'section-head' }, h('h2', { id: 'cur-h', text: 'Currently handled subjects (' + C.currentAcademicYear + ')' }),
          h('a', { href: 'subjects.html?year=' + encodeURIComponent(C.currentAcademicYear), text: 'All subjects' })), currentGrid),
      nonEmpty(F.expertise) ? h('section', { class: 'container section', 'aria-labelledby': 'exp-h' }, h('h2', { id: 'exp-h', text: 'Areas of expertise' }), tagList(F.expertise)) : null,
      h('section', { class: 'container section', 'aria-labelledby': 'quick-h' }, h('h2', { id: 'quick-h', text: 'Quick links' }), quick)]);

    loadAll().then(function (all) {
      var years = unique(all.map(function (b) { return b.entry.academicYear; })).sort().reverse();
      var vals = [all.length, years.length, unique(all.map(function (b) { return b.entry.branch; })).length,
        all.reduce(function (n, b) { return n + b.materials.length; }, 0)];
      vals.forEach(function (v, i) { statEls[i].textContent = String(v); });

      clear(currentGrid);
      var cur = all.filter(function (b) { return yearStatus(b.entry.academicYear) === 'current'; });
      if (!cur.length) currentGrid.append(emptyBlock('No subjects for ' + C.currentAcademicYear, 'Add subjects for this year in materials/academic-index.json.'));
      cur.forEach(function (b) { currentGrid.append(subjectCard(b)); });

      var subjectLinks = cur.map(function (b) { return h('li', {}, h('a', { href: 'subject.html?id=' + encodeURIComponent(b.entry.id), text: b.entry.subjectName + ' (' + b.entry.branch + ' ' + b.entry.semester + ')' })); });
      var archYears = years.filter(function (y) { return yearStatus(y) === 'archived'; });
      quick.append(
        h('div', { class: 'card' }, h('h3', { text: 'Current subjects' }), subjectLinks.length ? h('ul', { class: 'link-list' }, subjectLinks) : h('p', { class: 'muted', text: 'None yet.' })),
        h('div', { class: 'card' }, h('h3', { text: 'Academic archive' }),
          archYears.length ? h('ul', { class: 'link-list' }, archYears.map(function (y) { return h('li', {}, h('a', { href: 'archive.html?year=' + encodeURIComponent(y), text: 'Academic year ' + y })); })) : h('p', { class: 'muted', text: 'No archived years yet.' })),
        h('div', { class: 'card' }, h('h3', { text: 'More' }), h('ul', { class: 'link-list' },
          h('li', {}, h('a', { href: 'profile.html', text: 'Faculty profile' })),
          h('li', {}, h('a', { href: 'archive.html', text: 'Browse all archived records' })),
          h('li', {}, extLink(K.website, 'Official college website')))));
    }).catch(function (err) {
      clear(currentGrid); currentGrid.append(dataErrorBlock(err));
      clear(quick);
    });
  }

  /* ---------- subject details ---------- */
  function subjectPage() {
    var root = $('#subject-root');
    root.append(loadingBlock('Loading subject...'));
    var backLinks = [h('a', { class: 'btn btn-ghost', href: 'subjects.html', text: 'Browse all subjects' })];
    var id = new URLSearchParams(location.search).get('id');

    if (!id || id.length > 120 || !ID_RE.test(id)) {
      clear(root);
      root.append(errorBlock('Invalid subject link', id ? 'The subject ID in the address is not valid. IDs use lowercase letters, numbers and hyphens only.' : 'No subject ID was given. Open a subject from the catalog.', backLinks));
      return;
    }
    getIndex().then(function (idx) {
      var entry = idx.filter(function (e) { return e.id === id; })[0];
      if (!entry) throw { friendly: errorBlock('Subject not found', 'No subject with ID "' + id + '" is listed in academic-index.json.', backLinks) };
      return getBundle(entry).catch(function () {
        throw { friendly: errorBlock('Subject data is missing', 'subject.json could not be loaded for "' + entry.subjectName + '". Check the folder path in academic-index.json.', backLinks) };
      });
    }).then(function (b) { clear(root); renderSubject(root, b); })
      .catch(function (err) { clear(root); root.append(err && err.friendly ? err.friendly : dataErrorBlock(err)); });
  }

  function renderSubject(root, b) {
    var e = b.entry, m = b.meta, st = yearStatus(e.academicYear);
    document.title = e.subjectName + ' | ' + (C.websiteTitle || '');
    var section = st === 'archived' ? 'archive.html' : 'subjects.html';
    var yq = '?year=' + encodeURIComponent(e.academicYear);
    var crumbs = [
      ['Home', 'index.html'], ['Academic Year ' + e.academicYear, section + yq],
      [e.branch, section + yq + '&branch=' + encodeURIComponent(e.branch)],
      [e.semester, section + yq + '&branch=' + encodeURIComponent(e.branch) + '&sem=' + encodeURIComponent(e.semester)],
      [e.subjectName, null]];
    var bc = h('nav', { class: 'breadcrumb', 'aria-label': 'Breadcrumb' }, h('ol', {}, crumbs.map(function (c) {
      return h('li', { 'aria-current': c[1] ? null : 'page' }, c[1] ? h('a', { href: c[1], text: c[0] }) : h('span', { text: c[0] }));
    })));

    var isSyl = function (x) { return x.category === 'syllabus'; };
    var syllabus = b.materials.filter(isSyl);
    var pool = b.materials.filter(function (x) { return !isSyl(x); });
    var modIds = m.modules.map(function (x) { return x.id; });
    var state = { q: '', cat: '' };
    var open = {};

    var head = h('header', { class: 'subject-head' },
      h('div', { class: 'card-tags' }, badge(e.academicYear, 'badge-' + st), badge(STATUS_LABEL[st], 'badge-status-' + st), m.demo !== false ? demoBadge() : null),
      h('h1', { text: m.subjectName || e.subjectName }),
      h('p', { class: 'code-line', text: m.subjectCode || e.subjectCode }),
      m.description ? h('p', { class: 'lead', text: m.description }) : null,
      h('dl', { class: 'facts facts-wide' },
        [['Academic year', e.academicYear], ['Branch', e.branch], ['Semester', e.semester], ['Curriculum scheme', m.scheme || 'Not specified'], ['Modules', String(m.modules.length)], ['Resources', String(b.materials.length)]]
          .map(function (kv) { return h('div', {}, h('dt', { text: kv[0] }), h('dd', { text: kv[1] })); })));

    var sylBox = h('section', { class: 'section', 'aria-labelledby': 'syl-h' }, h('h2', { id: 'syl-h', text: 'Syllabus' }),
      h('p', { class: 'muted', text: 'Demonstration syllabus for practice. It is not a university-approved syllabus.' }),
      h('ol', { class: 'outline' }, m.modules.map(function (mod, i) { return h('li', { text: mod.title || ('Module ' + (i + 1)) }); })),
      syllabus.length ? h('ul', { class: 'materials' }, syllabus.map(function (x) { return materialRow(x, b.base); })) : h('p', { class: 'muted', text: 'No syllabus document has been added yet.' }));

    var search = h('input', { id: 'm-search', type: 'search', placeholder: 'Search materials by title, type or description', autocomplete: 'off' });
    var chipBox = h('div', { class: 'chips', role: 'group', 'aria-label': 'Filter by material category' });
    var summary = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    var modBox = h('div', { class: 'modules' });
    var genBox = h('div', {});

    function matches(x) {
      var t = state.q.trim().toLowerCase();
      return (!state.cat || x.category === state.cat) &&
        (!t || [x.title, x.description, x.fileType, extOf(x.path), CAT_LABEL[x.category]].join(' ').toLowerCase().indexOf(t) > -1);
    }
    function drawChips() {
      clear(chipBox);
      var all = [{ id: '', label: 'All' }].concat(CATEGORIES);
      all.forEach(function (c) {
        var n = c.id ? pool.filter(function (x) { return x.category === c.id; }).length : pool.length;
        chipBox.append(h('button', { type: 'button', class: 'chip', 'aria-pressed': String(state.cat === c.id), onclick: function () { state.cat = c.id; refresh(); } },
          c.label, h('span', { class: 'chip-n', text: String(n) })));
      });
    }
    function refresh() {
      drawChips();
      var filtering = !!(state.q.trim() || state.cat), shown = 0;
      clear(modBox); clear(genBox);
      m.modules.forEach(function (mod, i) {
        var items = pool.filter(function (x) { return x.moduleId === mod.id; });
        var vis = items.filter(matches);
        if (filtering && !vis.length) return;
        shown += vis.length;
        var isOpen = filtering ? true : !!open[mod.id];
        var pid = 'panel-' + i, bid = 'btn-' + i;
        var btn = h('button', { type: 'button', id: bid, class: 'acc-btn', 'aria-expanded': String(isOpen), 'aria-controls': pid },
          h('span', { class: 'acc-title' }, h('span', { class: 'acc-num', text: 'Module ' + (i + 1) }), h('span', { text: mod.title })),
          h('span', { class: 'acc-meta', text: plural(vis.length, 'resource') }), h('span', { class: 'acc-caret', 'aria-hidden': 'true' }));
        var panel = h('div', { id: pid, class: 'acc-panel', role: 'region', 'aria-labelledby': bid, hidden: isOpen ? null : true },
          mod.description ? h('p', { text: mod.description }) : null,
          nonEmpty(mod.topics) ? tagList(mod.topics, 'tags-sm') : null,
          vis.length ? h('ul', { class: 'materials' }, vis.map(function (x) { return materialRow(x, b.base); })) : h('p', { class: 'muted', text: 'No materials in this module yet.' }));
        btn.addEventListener('click', function () {
          var o = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', String(!o)); panel.hidden = o; open[mod.id] = !o;
          btn.closest('.acc').classList.toggle('is-open', !o);
        });
        modBox.append(h('div', { class: 'acc' + (isOpen ? ' is-open' : '') }, h('h3', {}, btn), panel));
      });
      var general = pool.filter(function (x) { return modIds.indexOf(x.moduleId) < 0; }).filter(matches);
      shown += general.length;
      if (general.length) genBox.append(h('h3', { class: 'general-h', text: 'General materials' }), h('ul', { class: 'materials' }, general.map(function (x) { return materialRow(x, b.base); })));
      summary.textContent = 'Showing ' + shown + ' of ' + plural(pool.length, 'material');
      if (!shown) modBox.append(pool.length
        ? emptyBlock('No materials match', 'Try another search term or choose a different category.', h('button', { type: 'button', class: 'btn btn-ghost', text: 'Clear search and filters', onclick: function () { search.value = ''; state.q = ''; state.cat = ''; refresh(); } }))
        : emptyBlock('No materials yet', 'Add entries to this subject\'s materials.json to list them here.'));
    }
    search.addEventListener('input', function () { state.q = search.value; refresh(); });

    var matSection = h('section', { class: 'section', 'aria-labelledby': 'mat-h' }, h('h2', { id: 'mat-h', text: 'Modules and learning materials' }),
      h('div', { class: 'field' }, h('label', { for: 'm-search', text: 'Search materials' }), search),
      chipBox, summary, modBox, genBox);

    root.append(bc, head, sylBox, matSection);
    refresh();
  }

  function materialRow(x, base) {
    var ext = extOf(x.path), kind = kindOf(ext), url = base + encPath(x.path);
    var actions = h('div', { class: 'row actions' });
    if (kind !== 'none') actions.append(h('button', { type: 'button', class: 'btn btn-sm btn-primary', 'aria-label': 'Preview ' + x.title, text: 'Preview', onclick: function () { openPreview(x, url); } }));
    else actions.append(h('a', { class: 'btn btn-sm btn-ghost', href: url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Open ' + x.title + ' in new tab', text: 'Open file' }));
    actions.append(h('a', { class: 'btn btn-sm btn-ghost', href: url, download: baseName(x.path), 'aria-label': 'Download ' + x.title, text: 'Download' }));
    return h('li', { class: 'material' }, fileIcon(ext),
      h('div', { class: 'material-body' },
        h('p', { class: 'material-title', text: x.title }),
        h('p', { class: 'material-tags' }, badge('.' + (ext || '?'), 'badge-ext'), badge(CAT_LABEL[x.category] || 'Resource', 'badge-cat')),
        x.description ? h('p', { class: 'muted', text: x.description }) : null),
      actions);
  }

  /* ---------- profile ---------- */
  function profilePage() {
    var root = $('#profile-root'), L = F.links || {};
    document.title = F.name + ' | ' + (C.websiteTitle || '');
    function block(title, content) {
      return content ? h('section', { class: 'card profile-block' }, h('h2', { text: title }), content) : null;
    }
    function plainList(items) { return nonEmpty(items) ? h('ul', { class: 'plain-list' }, items.map(function (t) { return h('li', { text: t }); })) : null; }

    var pubs = nonEmpty(F.publications) ? h('ul', { class: 'plain-list' }, F.publications.map(function (p) {
      return h('li', {}, h('span', { text: p.title || String(p) }), p.note ? h('small', { class: 'muted block', text: p.note }) : null);
    })) : null;

    var contact = [];
    if (nonEmpty(F.email)) contact.push(h('li', {}, h('span', { class: 'muted', text: 'Email ' }), extLink('mailto:' + F.email, F.email)));
    if (nonEmpty(F.phone)) contact.push(h('li', {}, h('span', { class: 'muted', text: 'Phone ' }), extLink('tel:' + F.phone.replace(/[^+\d]/g, ''), F.phone)));
    var profileLinks = [];
    if (nonEmpty(L.linkedin)) profileLinks.push(extLink(L.linkedin, 'LinkedIn profile', 'btn btn-ghost'));
    if (nonEmpty(L.scholar)) profileLinks.push(extLink(L.scholar, 'Google Scholar profile', 'btn btn-ghost'));
    profileLinks = profileLinks.filter(Boolean);

    root.append(h('section', { class: 'hero hero-compact' }, h('div', { class: 'container hero-grid' },
      h('div', { class: 'hero-copy' },
        h('h1', { text: F.name }),
        h('p', { class: 'hero-role', text: [F.designation, F.department].filter(Boolean).join(', ') }),
        nonEmpty(F.experience) ? h('p', { class: 'year-chip' }, h('span', { text: 'Teaching experience' }), h('strong', { text: F.experience })) : null,
        h('p', { class: 'hero-college' }, h('span', { text: K.name })),
        profileLinks.length ? h('div', { class: 'row' }, profileLinks.map(function (a) { a.className = 'btn btn-light'; return a; })) : null),
      h('figure', { class: 'portrait' }, imageWithFallback(F.photo, 'Portrait of ' + F.name + ' (replaceable placeholder)', 'portrait-img', (F.name || '?').replace(/^Dr\.?\s*/, '').charAt(0))))));

    root.append(h('div', { class: 'container section profile-grid' },
      block('About', nonEmpty(F.biography) ? h('p', { text: F.biography }) : null),
      block('Qualifications', plainList(F.qualifications)),
      block('Areas of expertise', nonEmpty(F.expertise) ? tagList(F.expertise) : null),
      block('Research interests', nonEmpty(F.researchInterests) ? tagList(F.researchInterests) : null),
      block('Publications', pubs),
      block('Professional achievements', plainList(F.achievements)),
      block('Contact', contact.length ? h('ul', { class: 'plain-list' }, contact) : null)));
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    applyThemeColours();
    buildChrome();
    var pages = { home: homePage, subjects: function () { catalogPage('all'); }, archive: function () { catalogPage('archived'); }, subject: subjectPage, profile: profilePage };
    var fn = pages[document.body.dataset.page];
    if (fn) fn();
  });
})();
