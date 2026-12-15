'use strict';
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  B = document.body;
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const uid = () => crypto.randomUUID(),
  pack = (s) => JSON.stringify(s);
const paths = {
  lens: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',
  repeat: 'M3.5 11a8.7 8.7 0 1 1 1.7 6M3.5 5v6h6m2.7-3v4l3.5 1.8',
  menu: 'M3 6h18M3 12h18M3 18h18',
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  door: 'M3 10l9-7 9 7v11h-6v-8H9v8H3z',
  books: 'M4 4v16M8 4v16M12 4v16M16 5l4 14',
  graph:
    'M9 6a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM3 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM15 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM11 9l-4 6m6-6 4 6M9 18h6',
  cards: 'M3 7h15v13H3zM7 3h15v13M7 11h7M7 15h5',
  compare: 'M3 4h7v16H3zM14 4h7v16h-7z',
  sidebar: 'M3 4h18v16H3zM10 4v16',
  fit: 'M3 4v16M21 4v16M6 12h12m-9-3-3 3 3 3m6-6 3 3-3 3',
  focus: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  highlight: 'M3 21h6l11-12-6-6L3 15zM7 12l6 6M12 5l6 6',
  export: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  note: 'M14 4H4v16h16V10M10 14l1-4 7-7 3 3-7 7z',
  close: 'M6 6l12 12M6 18 18 6',
  edit: 'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4',
  jump: 'M5 19 19 5M7 5h12v12',
  remove: 'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7',
};
const icon = (n) =>
  n ? '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[n] + '"/></svg>' : '';
const btn = (action, label, i = '', id = '', cl = '') =>
  '<button type="button" data-action="' +
  action +
  '" data-id="' +
  esc(id) +
  '" class="' +
  cl +
  '">' +
  icon(i) +
  label +
  '</button>';
const ib = (a, label, i, id = '') =>
  '<button type="button" data-action="' +
  a +
  '" data-id="' +
  esc(id) +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(i) +
  '</button>';
$$('[data-i]').forEach((e) => {
  e.insertAdjacentHTML('afterbegin', icon(e.dataset.i));
  if (e.ariaLabel) e.title = e.ariaLabel;
});
let state = { imports: [], notes: examples, refs, primary: 'walk', history: [], pages: {}, zoom: {} },
  persist = true;
try {
  state = JSON.parse(localStorage.getItem('papers:v1')) || state;
} catch {
  persist = false;
}
const docs = () => [...studies, ...state.imports],
  doc = (id) => docs().find((d) => d.id === id),
  page = (id) => state.pages[id] || 1;
let primary = state.primary,
  other = null,
  active = primary,
  tab = 0,
  mode = false,
  picked = null,
  nonce = 0,
  action = null,
  timer,
  db,
  loaded = false;
const names = ['批注', '公式', '卡片'],
  newLabel = ['添加笔记', '关联公式', '制作卡片'],
  current = () => doc(active),
  cache = new Map();
const fmt = (n) => String(n).padStart(2, '0');
function toast(t) {
  clearTimeout(timer);
  $('#toast').textContent = t;
  $('#toast').style.display = 'block';
  timer = setTimeout(() => ($('#toast').style.display = 'none'), 3000);
}
function save() {
  try {
    localStorage.setItem('papers:v1', pack(state));
    persist = true;
  } catch {
    persist = false;
    toast('本机存储受限，请在离开前导出笔记。');
  }
  $('#privacy').textContent = persist ? '仅保存在当前浏览器中' : '暂存于本次会话，请导出备份';
}
function closed() {
  B.classList.remove('showNotes', 'showMenu');
  $('dialog').close();
  $('#popup').hidden = true;
}
function show(title, html, submit, big = false) {
  closed();
  const d = $('dialog');
  d.className = big ? 'big' : '';
  $('#modal').oninput = null;
  $('#modal').innerHTML =
    '<div class="heading"><h2>' + esc(title) + '</h2>' + ib('close', '关闭', 'close') + '</div>' + html;
  action = submit;
  d.showModal();
}
$('#modal').onsubmit = (e) => {
  e.preventDefault();
  if (action) action(Object.fromEntries(new FormData(e.target)));
};
async function storeFile(kind, key, data) {
  if (!db)
    db = await new Promise((ok, fail) => {
      const q = indexedDB.open('PaperSpace-files', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('local');
      q.onsuccess = () => ok(q.result);
      q.onerror = () => fail(q.error);
    });
  return new Promise((ok, fail) => {
    const t = db.transaction('local', kind === 'get' ? 'readonly' : 'readwrite'),
      b = t.objectStore('local');
    const q = kind === 'put' ? b.put(data, key) : b[kind](key);
    t.oncomplete = () => ok(q.result);
    t.onabort = () => fail(t.error);
  });
}
async function readPdf(id, data) {
  if (cache.has(id)) return cache.get(id);
  if (!loaded)
    loaded = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.onload = ok;
      s.onerror = fail;
      s.src = 'assets/pdf.js';
      document.head.append(s);
    });
  await loaded;
  const bytes = data || (await storeFile('get', id));
  if (!bytes) throw Error('missing');
  const promise = pdfjsLib.getDocument({
    data: new Uint8Array(bytes.slice(0)),
    isEvalSupported: false,
    useSystemFonts: true,
    useWasm: false,
    verbosity: 0,
  }).promise;
  cache.set(id, promise);
  try {
    return await promise;
  } catch (e) {
    cache.delete(id);
    throw e;
  }
}
async function importFiles(files) {
  closed();
  let last,
    errors = [];
  for (const file of files) {
    try {
      if (file.size > 100 * 1024 * 1024) throw Error('超过 100 MB');
      toast('正在读取 ' + file.name);
      const bytes = await file.arrayBuffer(),
        hash = await crypto.subtle.digest('SHA-256', bytes),
        id = 'pdf' + Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('');
      if (doc(id)) {
        // Re-importing an identical file repairs a missing IndexedDB entry
        // without replacing any annotations or changing the saved page.
        if (!cache.has(id)) await storeFile('put', id, bytes);
        last = id;
        continue;
      }
      const pdf = await readPdf(id, bytes),
        item = { id, name: file.name.replace(/\.pdf$/i, '') || '无标题', len: pdf.numPages };
      const pg = await pdf.getPage(1),
        vp = pg.getViewport({ scale: 110 / pg.getViewport({ scale: 1 }).width }),
        c = document.createElement('canvas');
      if (vp.height < 600) {
        c.width = vp.width;
        c.height = vp.height;
        await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
        item.thumb = c.toDataURL('image/jpeg', 0.74);
      }
      await storeFile('put', id, bytes);
      state.imports.push(item);
      last = id;
      save();
    } catch (e) {
      errors.push(
        file.name +
          ' · ' +
          (e.name === 'PasswordException'
            ? '不支持加密 PDF'
            : e.message === '超过 100 MB'
              ? e.message
              : '请检查 PDF 格式及浏览器存储权限'),
      );
    }
  }
  if (last) {
    openDoc(last);
    toast('已在本机打开 ' + doc(last).name);
  }
  if (errors.length) show('部分文件未能导入', errors.map((e) => '<p>' + esc(e) + '</p>').join(''));
}
$('#file').onchange = (e) => {
  const files = [...e.target.files];
  e.target.value = '';
  importFiles(files);
};
B.ondragover = (e) => e.preventDefault();
B.ondrop = (e) => {
  e.preventDefault();
  if (e.dataTransfer.files.length) importFiles([...e.dataTransfer.files]);
};
function rememberReading(id) {
  if (window.parent!==window&&window.name==='stillroom.tool'&&doc(id)){
    parent.postMessage({kind:'stillroom.event',type:'read',title:doc(id).name,meta:{doc:id,page:page(id),detail:'读到第 '+page(id)+' 页'}},'*');
  }
}
window.addEventListener('message',e=>{
 if(window.parent===window||e.source!==parent||window.name!=='stillroom.tool'||e.data?.kind!=='stillroom.revisit')return;
 const id=e.data.doc;
 if(doc(id))openDoc(id,Math.min(doc(id).len,Math.max(1,parseInt(e.data.page,10)||1)));
 else toast('此文献已从本机书库移除');
});
function openDoc(id, p) {
  closed();
  lookupEnd();
  if (other) B.classList.remove('noLeft', 'noRight');
  primary = active = state.primary = id;
  other = null;
  tab = 0;
  state.history = [id, ...state.history.filter((d) => d !== id)];
  if (p) state.pages[id] = p;
  rememberReading(id);
  save();
  draw();
}
function toPage(id, p) {
  closed();
  active = id;
  state.pages[id] = Math.min(doc(id).len, Math.max(1, parseInt(p, 10) || 1));
  rememberReading(id);
  save();
  draw();
}
function sidebar() {
  const list = [...new Set([active, ...state.history, ...docs().map((d) => d.id)])].map(doc).filter(Boolean);
  $('#count').textContent = docs().length;
  $('#ncard').textContent = state.notes.filter((n) => n.kind === 2).length;
  window.refreshDue?.();
  $('#recent').innerHTML = list
    .slice(0, 3)
    .map((d) =>
      btn(
        'open',
        '<img alt="" src="' +
          cover(d) +
          '"><span title="' +
          esc(d.name) +
          '">' +
          esc(d.name) +
          '<small>' +
          (d.subject || 'PDF') +
          ' · ' +
          d.len +
          ' 页</small></span>',
        '',
        d.id,
        d.id === active ? 'current' : '',
      ),
    )
    .join('');
  const d = current(),
    p = page(active),
    start = d.toc ? 0 : Math.max(0, Math.min(p - 3, d.len - 6));
  $('#toclabel').textContent = d.toc ? '本文目录' : '页码导航';
  $('#toc').innerHTML = Array.from({ length: Math.min(6, d.len) }, (_, i) =>
    btn(
      'page',
      '<span>' + fmt(start + i + 1) + '</span>' + (d.toc?.[i] || '第 ' + (start + i + 1) + ' 页'),
      '',
      start + i + 1,
      p === start + i + 1 ? 'current' : '',
    ),
  ).join('');
  $('#page').value = p;
  $('#total').textContent = '/ ' + d.len;
  $('#scale').textContent = zoom() + '%';
  for (const [a, v] of Object.entries({
    prev: p === 1,
    next: p === d.len,
    minus: zoom() <= 50,
    plus: zoom() >= 300,
  }))
    $('[data-action=' + a + ']').disabled = v;
  $('[data-action=compare]').classList.toggle('current', !!other);
}
function notes() {
  const list = state.notes.filter((n) => n.doc === active).sort((a, b) => a.page - b.page);
  $('#tabs').innerHTML = names
    .map((n, i) =>
      btn(
        'tab',
        n + ' <small>' + list.filter((e) => e.kind === i).length + '</small>',
        '',
        i,
        i === tab ? 'current' : '',
      ),
    )
    .join('');
  $('#entries').innerHTML =
    list
      .filter((n) => n.kind === tab)
      .map(
        (n) =>
          '<div class="entry quote" data-action="jump" data-id="' +
          n.id +
          '"><div class="meta"><i class="dot" style="background:' +
          palette[n.c] +
          '"></i>第 ' +
          n.page +
          ' 页' +
          (n.formula ? '　正文' : '') +
          (n.kind !== 2 ? ib('convert', '从此条制作卡片', 'cards', n.id) : '') +
          ib('edit', '编辑', 'edit', n.id) +
          ib('jump', '定位到原文', 'jump', n.id) +
          '</div>' +
          (n.formula
            ? '<div class="formula">' +
              btn('gotoFormula', esc(n.formula) + ' · 第 ' + (n.formulaPage || n.page) + ' 页', 'jump', n.id) +
              '</div>'
            : '') +
          (n.quote ? '<blockquote style="--sw:' + palette[n.c] + '">' + esc(n.quote) + '</blockquote>' : '') +
          '<p>' +
          esc(n.text) +
          '</p></div>',
      )
      .join('') || '<div class="empty">暂无' + names[tab] + '。<br>选取原文或点击下方按钮添加。</div>';
  $('#write button').innerHTML = icon('plus') + newLabel[tab];
}
function findText(root, s) {
  if (!s) return [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
    parts = [];
  let full = '',
    node;
  while ((node = walker.nextNode())) {
    parts.push([node, full.length]);
    full += node.data;
  }
  const idx = full.indexOf(s);
  if (idx < 0) return [];
  const range = document.createRange(),
    loc = (k) => parts.findLast((a) => a[1] <= k),
    [a, x] = loc(idx),
    [b, y] = loc(idx + s.length - 1);
  range.setStart(a, idx - x);
  range.setEnd(b, idx + s.length - y);
  return [...range.getClientRects()];
}
const normalize = (rects, root) => {
  const b = root.getBoundingClientRect();
  return rects
    .filter((r) => r.width > 0 && r.height > 0)
    .map((r) => [
      (r.left - b.left) / b.width,
      (r.top - b.top) / b.height,
      r.width / b.width,
      r.height / b.height,
    ]);
};
function paint(view) {
  const id = view.dataset.doc,
    sheet = view.querySelector('.sheet'),
    a = view.querySelector('article'),
    ink = view.querySelector('.ink');
  if (!ink) return;
  ink.innerHTML = '';
  for (const n of state.notes.filter((n) => n.doc === id && n.page === page(id))) {
    let boxes = n.boxes || [];
    if (a && n.quote && !n.area) {
      const list = normalize(findText(a, n.quote), sheet);
      if (list.length) boxes = list;
    }
    if (a && n.formula && !boxes.length && /^e\d+$/.test(n.id) && a.querySelector('.eq'))
      boxes = normalize([a.querySelector('.eq').getBoundingClientRect()], sheet);
    for (const [x, y, w, h] of boxes) {
      const i = document.createElement('i');
      i.dataset.mark = n.id;
      i.style.cssText =
        'left:' +
        x * 100 +
        '%;top:' +
        y * 100 +
        '%;width:' +
        w * 100 +
        '%;height:' +
        h * 100 +
        '%;background:' +
        palette[n.c] +
        ';opacity:' +
        (n.kind === 1 ? 0.23 : 0.47);
      ink.append(i);
    }
  }
  window.paintMatches?.(view);
}
const zoom = () => state.zoom[active] || 100;
async function drawView(view, ticket) {
  const id = view.dataset.doc,
    d = doc(id),
    p = page(id),
    scale = (state.zoom[id] || 100) / 100;
  view.dataset.page = p;
  const width = Math.max(200, view.clientWidth - parseFloat(getComputedStyle(view).paddingLeft) * 2);
  view.innerHTML =
    (other
      ? '<div class="bar"><strong>' +
        esc(d.name) +
        '</strong>' +
        ib('vprev', '前一页', 'left', id) +
        '<span>' +
        p +
        ' / ' +
        d.len +
        '</span>' +
        ib('vnext', '后一页', 'right', id) +
        ib('solo', '仅阅读这篇', 'focus', id) +
        '</div>'
      : '') + '<div class="sheet"><div class="layer"></div><div class="ink"></div></div>';
  const sheet = view.querySelector('.sheet'),
    layer = sheet.firstChild;
  const w = Math.round(Math.min(d.toc ? 750 : 960, width) * scale);
  sheet.style.width = w + 'px';
  if (d.toc) {
    const narrow = width < 590,
      base = narrow ? 414 : 800;
    layer.style.width = base + 'px';
    layer.innerHTML = study(d, p);
    if (narrow) layer.firstChild.classList.add('narrow');
    layer.style.transform = 'scale(' + w / base + ')';
    sheet.style.height = (layer.offsetHeight * w) / base + 'px';
  } else {
    layer.innerHTML = '<div class="empty">正在绘制第 ' + p + ' 页…</div>';
    try {
      const pdf = await readPdf(id),
        pg = await pdf.getPage(p);
      if (ticket !== nonce) return;
      const vp = pg.getViewport({ scale: w / pg.getViewport({ scale: 1 }).width });
      const ratio = Math.min(2, Math.sqrt(12e6 / (vp.width * vp.height)), 12000 / vp.height);
      layer.innerHTML = '<canvas></canvas><div class="textLayer"></div>';
      layer.style.height = vp.height + 'px';
      layer.style.setProperty('--total-scale-factor', vp.scale * (vp.userUnit || 1));
      const canvas = layer.firstChild;
      canvas.width = Math.floor(vp.width * ratio);
      canvas.height = Math.floor(vp.height * ratio);
      await pg.render({
        canvasContext: canvas.getContext('2d'),
        viewport: vp,
        transform: [ratio, 0, 0, ratio, 0, 0],
      }).promise;
      await new pdfjsLib.TextLayer({
        textContentSource: pg.streamTextContent(),
        container: layer.lastChild,
        viewport: vp,
      }).render();
    } catch (e) {
      if (!layer.querySelector('canvas'))
        layer.innerHTML = '<div class="empty">无法读取页面，请重新导入原文件。</div>';
      else toast('此页可用框选工具批注。');
    }
  }
  paint(view);
}
async function draw(jumpId) {
  const ticket = ++nonce;
  const positions = new Map(
    $$('.viewer').map((v) => [
      v.dataset.doc + '-' + v.dataset.page,
      [v.scrollTop / (v.scrollHeight || 1), v.scrollLeft / (v.scrollWidth || 1)],
    ]),
  );
  setMode(false);
  $('#reader').classList.toggle('compare', !!other);
  $('#reader').replaceChildren();
  sidebar();
  notes();
  const views = (other ? [primary, other] : [primary]).map((id) => {
    const e = document.createElement('div');
    e.className = 'viewer' + (id === active ? ' active' : '');
    e.dataset.doc = id;
    $('#reader').append(e);
    return e;
  });
  await Promise.all(views.map((e) => drawView(e, ticket)));
  if (ticket !== nonce) return;
  for (const v of views) {
    const was = positions.get(v.dataset.doc + '-' + v.dataset.page);
    if (was) {
      v.scrollTop = was[0] * v.scrollHeight;
      v.scrollLeft = was[1] * v.scrollWidth;
    }
  }
  if (ticket === nonce && jumpId)
    document.querySelector('[data-mark="' + jumpId + '"]')?.scrollIntoView({ block: 'center' });
}

function setMode(v) {
  mode = v;
  B.classList.toggle('drawing', v);
  $('#popup').hidden = true;
}
function activate(view) {
  active = view.dataset.doc;
  $$('.viewer').forEach((v) => v.classList.toggle('active', v === view));
  sidebar();
  notes();
}
function popup(view, quote, boxes, area = false) {
  const r = view.querySelector('.sheet').getBoundingClientRect(),
    [x, y, w, h] = boxes[0],
    p = $('#popup');
  picked = { quote, boxes, area, doc: view.dataset.doc, page: page(view.dataset.doc) };
  p.innerHTML = btn('quick', '高亮', 'highlight') + names.map((n, i) => btn('annotate', n, '', i)).join('');
  p.hidden = false;
  p.style.left = Math.max(5, Math.min(innerWidth - p.offsetWidth - 5, r.left + x * r.width)) + 'px';
  p.style.top = Math.max(4, Math.min(innerHeight - 50, r.top + (y + h) * r.height + 8)) + 'px';
}
let track;
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#popup')) $('#popup').hidden = true;
  const view = e.target.closest('.viewer'),
    s = e.target.closest('.sheet');
  if (!view) return;
  if (view.dataset.doc !== active) activate(view);
  if (mode && s) {
    e.preventDefault();
    s.setPointerCapture(e.pointerId);
    const mark = document.createElement('div');
    mark.className = 'marking';
    s.append(mark);
    track = { s, mark, x: e.clientX, y: e.clientY };
  }
});
function stretch(e) {
  if (!track) return;
  const { s, mark, x, y } = track,
    r = s.getBoundingClientRect();
  const endX = Math.min(r.right, Math.max(r.left, e.clientX)),
    endY = Math.min(r.bottom, Math.max(r.top, e.clientY));
  mark.style.cssText =
    'left:' +
    (Math.min(x, endX) - r.left) +
    'px;top:' +
    (Math.min(y, endY) - r.top) +
    'px;width:' +
    Math.abs(x - endX) +
    'px;height:' +
    Math.abs(y - endY) +
    'px';
}
B.onpointermove = stretch;
B.onpointercancel = () => {
  track?.mark.remove();
  track = null;
};
B.onpointerup = (e) => {
  if (track) {
    stretch(e);
    const { s, mark } = track;
    const boxes = normalize([mark.getBoundingClientRect()], s);
    mark.remove();
    track = null;
    setMode(false);
    if (boxes.length) popup(s.closest('.viewer'), '', boxes, true);
    return;
  }
  attemptSelection();
};
function attemptSelection() {
  setTimeout(() => {
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed) return;
    const range = s.getRangeAt(0),
      root = range.startContainer.parentElement?.closest('.sheet');
    if (!root || !root.contains(range.endContainer)) return;
    const boxes = normalize([...range.getClientRects()], root);
    if (boxes.length && boxes.length <= 300)
      popup(root.closest('.viewer'), s.toString().trim().slice(0, 3000), boxes);
  }, 20);
}
document.addEventListener('selectionchange', () => {
  if (matchMedia('(pointer:coarse)').matches) attemptSelection();
});
const field = (label, k, v = '', lines = 0, required = false) =>
  '<label>' +
  label +
  (lines ? '<textarea rows="' + lines + '"' : '<input value="' + esc(v) + '"') +
  ' name="' +
  k +
  '" maxlength="5000" ' +
  (required ? 'required' : '') +
  '>' +
  (lines ? esc(v) + '</textarea>' : '') +
  '</label>';
function editor(kind, entry, selected) {
  const original = entry || { id: uid(), doc: active, page: page(active), kind, c: kind, ...selected };
  const paper = doc(original.doc);
  show(
    (entry ? '编辑' : '添加') + names[kind],
    '<p class="meta">' +
      esc(paper.name) +
      '　·　第 ' +
      original.page +
      ' 页' +
      (original.area ? '　·　已框选区域' : '') +
      '</p><br>' +
      (kind === 1
        ? '<div class="row">' +
          field('公式或编号', 'formula', original.formula || '', 0, true) +
          '<label>公式所在页<input type="number" min="1" max="' +
          paper.len +
          '" name="formulaPage" required value="' +
          (original.formulaPage || original.page) +
          '"></label></div>'
        : '') +
      field(
        ['原文摘录（可选）', '对应正文或命题', '卡片问题'][kind],
        'quote',
        original.quote || '',
        2,
        kind === 2,
      ) +
      field(['笔记', '公式说明', '答案'][kind], 'text', original.text || '', 4, kind === 2) +
      '<div class="palette row">' +
      palette
        .map(
          (c, i) =>
            '<label><input type="radio" aria-label="标注颜色 ' +
            (i + 1) +
            '" name="c" style="background:' +
            c +
            '" value="' +
            i +
            '" ' +
            (i === original.c ? 'checked' : '') +
            '></label>',
        )
        .join('') +
      '</div>' +
      '<div class="actions">' +
      (entry ? btn('delete', '删除', '', entry.id, 'danger') : '') +
      btn('close', '取消') +
      '<button class="primary">保存</button></div>',
    (v) => {
      if (!v.text.trim() && !v.quote.trim() && !v.formula?.trim() && !original.area) {
        $('#modal textarea').setCustomValidity('请填写摘录或笔记。');
        $('#modal textarea').reportValidity();
        $('#modal').oninput = () => $('#modal textarea').setCustomValidity('');
        return;
      }
      const note = { ...original, ...v, c: Number(v.c) };
      state.notes = state.notes.filter((n) => n.id !== note.id);
      state.notes.unshift(note);
      rememberReading(active);
      tab = kind;
      closed();
      lookupEnd();
      save();
      if (![primary, other].includes(note.doc)) {
        openDoc(note.doc, note.page);
        tab = kind;
      }
      active = note.doc;
      sidebar();
      notes();
      $$('.viewer').forEach(paint);
      if (persist) toast('已保存' + names[kind]);
    },
  );
}
function library() {
  show(
    '文献库',
    '<div class="row">' +
      btn('upload', '导入 PDF', 'plus', '', 'primary') +
      '<small>单份不超过 100 MB，仅保存在本机</small></div><br>' +
      docs()
        .map(
          (d) =>
            '<div class="book">' +
            btn(
              'open',
              '<img alt="" src="' +
                cover(d) +
                '"><span>' +
                esc(d.name) +
                '<small>' +
                (d.toc ? '教学示例' : 'PDF') +
                ' · ' +
                d.len +
                ' 页</small></span>',
              '',
              d.id,
            ) +
            (d.id !== primary ? ib('pair', '对照阅读', 'compare', d.id) : '') +
            (!d.toc ? ib('forget', '移出文献库', 'remove', d.id) : '') +
            '</div>',
        )
        .join(''),
  );
}
function select(k, label, defaultId) {
  return (
    '<label>' +
    label +
    '<select name="' +
    k +
    '">' +
    docs()
      .map(
        (d) =>
          '<option value="' +
          d.id +
          '" ' +
          (d.id === defaultId ? 'selected' : '') +
          '>' +
          esc(d.name) +
          '</option>',
      )
      .join('') +
    '</select></label>'
  );
}
function graph() {
  const all = docs(),
    H = Math.max(300, all.length * 42),
    positions = new Map(
      all.map((d, i) => [
        d.id,
        [
          i % 2 ? 548 : 190,
          45 + (Math.floor(i / 2) * (H - 90)) / Math.max(1, Math.ceil(all.length / 2) - 1) + (i % 2 ? 30 : 0),
        ],
      ]),
    );
  const mesh =
    '<svg id="mesh" viewBox="0 0 740 ' +
    (H + 20) +
    '"><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4 0 8Z" fill="#2054a6"/></marker></defs>' +
    state.refs
      .map(([a, b]) => {
        let [x, y] = positions.get(a),
          [u, v] = positions.get(b),
          side = Math.sign(u - x);
        if (side)
          return (
            '<path d="M' +
            (x + side * 130) +
            ' ' +
            y +
            'Q370 ' +
            ((y + v) / 2 + side * 30) +
            ' ' +
            (u - side * 132) +
            ' ' +
            v +
            '" fill="none" stroke="#2054a6" stroke-width="1.5" marker-end="url(#arrow)"/>'
          );
        side = x < 370 ? -1 : 1;
        return (
          '<path d="M' +
          (x + side * 130) +
          ' ' +
          y +
          ' Q' +
          (x + 214 * side) +
          ' ' +
          (y + v) / 2 +
          ' ' +
          (x + side * 132) +
          ' ' +
          v +
          '" fill="none" stroke="#2054a6" stroke-width="1.5" marker-end="url(#arrow)"/>'
        );
      })
      .join('') +
    all
      .map((d) => {
        const [x, y] = positions.get(d.id);
        return (
          '<g data-action="open" data-id="' +
          d.id +
          '" transform="translate(' +
          x +
          ' ' +
          y +
          ')"><rect x="-130" y="-23" width="260" height="46" rx="7" fill="' +
          (d.id === active ? '#e2edff' : 'white') +
          '" stroke="#c3c8cb"/><text text-anchor="middle" y="6" font-size="16">' +
          esc(d.name.replace(/[^\x00-\x7F]/g, 'ww').length > 24 ? d.name.slice(0, 12) + '…' : d.name) +
          '</text></g>'
        );
      })
      .join('') +
    '</svg>';
  show(
    '引用图谱',
    '<p class="meta">箭头由引用方指向被引文献。点击节点阅读，导入的论文需手动建立关系。</p><br>' +
      mesh +
      '<br><br><div class="row">' +
      select('a', '引用方', active) +
      select(
        'b',
        '被引文献',
        docs().find((d) => d.id !== active && !state.refs.some(([a, b]) => a === active && b === d.id))?.id,
      ) +
      '<button class="primary">建立引用</button></div><p id="warn"></p>' +
      state.refs
        .map(
          ([a, b], i) =>
            '<div class="row meshlist">' +
            btn('open', esc(doc(a).name), '', a) +
            ' → ' +
            btn('open', esc(doc(b).name), '', b) +
            ib('unlink', '移除此引用', 'close', i) +
            '</div>',
        )
        .join(''),
    ({ a, b }) => {
      if (a === b || state.refs.some((e) => e[0] === a && e[1] === b)) {
        $('#warn').textContent = '请选择不同的文献，或检查此引用是否已存在。';
        return;
      }
      state.refs.push([a, b]);
      save();
      graph();
    },
    true,
  );
}
function cards() {
  openDeck();
}
function exportAll() {
  let data = '# PaperSpace 研究笔记\n\n';
  for (const d of docs()) {
    data += '## ' + d.name + '\n\n';
    for (const n of state.notes.filter((n) => n.doc === d.id).sort((a, b) => a.page - b.page)) {
      data +=
        '### ' +
        names[n.kind] +
        ' · 第 ' +
        n.page +
        ' 页\n\n' +
        (n.formula ? n.formula + '（公式见第 ' + (n.formulaPage || n.page) + ' 页）' : '') +
        '\n\n> ' +
        (n.quote || '页面笔记').replaceAll('\n', '\n> ') +
        '\n\n' +
        (n.text || '') +
        '\n\n';
    }
    for (const [a, b] of state.refs) if (a === d.id) data += '- 引用《' + doc(b).name + '》\n';
    data += '\n';
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'text/markdown;charset=utf-8' }));
  a.download = 'PaperSpace-研究笔记.md';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function pair(id) {
  closed();
  lookupEnd();
  other = id;
  active = primary;
  B.classList.add('noLeft', 'noRight');
  draw();
}
B.onclick = (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const { action: a, id } = b.dataset,
    n = state.notes.find((n) => n.id === id);
  const cmd = {
    close: closed,
    menu: () => B.classList.toggle('showMenu'),
    notes: () => {
      if (B.classList.contains('searching')) {
        lookupEnd();
        if (matchMedia('(max-width:1030px)').matches) B.classList.add('showNotes');
        return;
      }
      B.classList.toggle(matchMedia('(max-width:1030px)').matches ? 'showNotes' : 'noRight');
      resize();
    },
    panels: () => {
      B.classList.toggle('noLeft');
      resize();
    },
    focus: () => {
      const hide = !B.classList.contains('noLeft') || !B.classList.contains('noRight');
      B.classList.toggle('noLeft', hide);
      B.classList.toggle('noRight', hide);
      resize();
    },
    library,
    graph,
    cards,
    lookup: lookupOpen,
    review: () => beginReview(),
    convert: () =>
      editor(2, null, {
        doc: n.doc,
        page: n.page,
        quote: n.quote || n.formula || '',
        text: n.text,
        boxes: n.boxes,
        area: n.area,
      }),
    export: exportAll,
    open: () => openDoc(id),
    upload: () => $('#file').click(),
    compare: () =>
      other
        ? openDoc(active)
        : show(
            '对照阅读',
            select('a', '左侧文献', primary) +
              select('b', '右侧文献', docs().find((d) => d.id !== primary).id) +
              '<small>点击任一文献可切换工具栏的操作对象。</small><div class="actions"><button class="primary">开始对照</button></div><p id="warn"></p>',
            (v) => {
              if (v.a === v.b) {
                $('#warn').textContent = '请选择两篇不同的文献。';
                return;
              }
              primary = v.a;
              pair(v.b);
            },
          ),
    pair: () => pair(id),
    solo: () => {
      B.classList.remove('noLeft', 'noRight');
      openDoc(id);
    },
    prev: () => toPage(active, page(active) - 1),
    next: () => toPage(active, page(active) + 1),
    page: () => toPage(active, id),
    vprev: () => toPage(id, page(id) - 1),
    vnext: () => toPage(id, page(id) + 1),
    minus: () => setZoom(zoom() - 10),
    plus: () => setZoom(zoom() + 10),
    reset: () => setZoom(100),
    fit: () => {
      const v = $('.viewer.active'),
        w = v.clientWidth - parseFloat(getComputedStyle(v).paddingLeft) * 2;
      setZoom(Math.round((100 * w) / Math.min(w, current().toc ? 750 : 960)));
    },
    tab: () => {
      tab = Number(id);
      notes();
    },
    new: () => editor(0),
    make: () => editor(2),
    add: () => editor(tab),
    annotate: () => editor(Number(id), null, picked),
    quick: () => {
      state.notes.unshift({ id: uid(), ...picked, kind: 0, c: 0, text: picked.area ? '区域高亮' : '' });
      tab = 0;
      closed();
      getSelection().removeAllRanges();
      save();
      notes();
      $$('.viewer').forEach(paint);
      toast('已添加高亮');
    },
    highlight: () => {
      setMode(!mode);
      if (mode) toast('拖动框选高亮区域，或按 Esc 取消');
    },
    jump: () => {
      closed();
      lookupEnd();
      if (![primary, other].includes(n.doc)) {
        primary = state.primary = n.doc;
        other = null;
      }
      active = n.doc;
      state.pages[n.doc] = n.page;
      tab = n.kind;
      save();
      draw(n.id);
    },
    gotoFormula: () => {
      closed();
      toPage(n.doc, n.formulaPage || n.page);
    },
    edit: () => editor(n.kind, n),
    delete: () => {
      if (!b.dataset.confirm) {
        b.dataset.confirm = 'yes';
        b.textContent = '确认删除';
        return;
      }
      state.notes = state.notes.filter((v) => v !== n);
      save();
      closed();
      draw();
    },
    unlink: () => {
      state.refs.splice(Number(id), 1);
      save();
      graph();
    },
    forget: () =>
      show(
        '移出文献库',
        '<p>这会删除《' +
          esc(doc(id).name) +
          '》的本地副本及其批注、公式、卡片与引用。</p><div class="actions">' +
          btn('close', '取消') +
          '<button class="primary">确认移除</button></div>',
        async () => {
          state.imports = state.imports.filter((d) => d.id !== id);
          state.notes = state.notes.filter((n) => n.doc !== id);
          state.refs = state.refs.filter((pair) => !pair.includes(id));
          state.history = state.history.filter((d) => d !== id);
          delete state.pages[id];
          delete state.zoom[id];
          cache.delete(id);
          for (const key of indexCache.keys()) if (key.startsWith(id + '/')) indexCache.delete(key);
          openDoc(id === primary ? 'walk' : primary);
          await storeFile('delete', id);
        },
      ),
  };
  cmd[a]?.();
};
function setZoom(v) {
  state.zoom[active] = Math.min(300, Math.max(50, v));
  save();
  draw();
}
$('#page').onchange = (e) => toPage(active, e.target.value);
$('#page').onkeydown = (e) => {
  if (e.key === 'Enter') e.target.blur();
};
window.onkeydown = (e) => {
  if (e.key === 'Escape') {
    closed();
    setMode(false);
  }
  if ($('dialog').open || e.target.matches('input,textarea,select')) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
    toPage(active, page(active) + (e.key === 'ArrowRight' ? 1 : -1));
};
let resizeTimer;
function resize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => draw(), 100);
}
window.onresize = resize;
save();
draw();
document.fonts.ready.then(() => draw());
setTimeout(()=>rememberReading(active),1400);
