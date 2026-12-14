'use strict';

// Text and highlighting stay in the browser. A page is indexed only while searching.
const lookup = {
  open: false,
  source: null,
  scope: 'paper',
  needle: '',
  hits: [],
  index: -1,
  token: 0,
  busy: false,
  total: 0,
  scanned: 0,
  empty: 0,
  errors: 0,
  limit: 60,
  delay: 0,
};
const mobileRail = () => matchMedia('(max-width:1030px)').matches;
const indexCache = new Map();
const fold = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\u00ad\u200b\ufeff]/gu, '');
function projection(s) {
  // Keep original UTF-16 offsets when ligatures expand or whitespace disappears.
  const offsets = [],
    chars = [];
  let i = 0;
  for (const ch of s) {
    const chunk = fold(ch);
    for (let j = 0; j < chunk.length; j++) offsets.push(i);
    chars.push(chunk);
    i += ch.length;
  }
  offsets.push(s.length);
  return { raw: s, compact: chars.join(''), offsets };
}
function readNodes(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const parts = [];
  let raw = '',
    node;
  while ((node = walk.nextNode())) {
    if (node.parentElement?.closest('svg')) continue;
    if (!node.data) continue;
    parts.push({ node, start: raw.length });
    raw += node.data;
  }
  return { raw, parts };
}
async function indexPage(d, number) {
  const key = d.id + '/' + number;
  if (indexCache.has(key)) return indexCache.get(key);
  let raw;
  if (d.toc) {
    const el = document.createElement('div');
    el.innerHTML = study(d, number);
    raw = readNodes(el).raw;
  } else {
    const pdf = await readPdf(d.id),
      pg = await pdf.getPage(number);
    const tc = await pg.getTextContent();
    raw = tc.items.map((v) => (v.str || '') + (v.hasEOL ? '\n' : '')).join('');
  }
  const value = projection(raw);
  if (indexCache.size >= 150) indexCache.delete(indexCache.keys().next().value);
  if (raw.length < 50000) indexCache.set(key, value);
  return value;
}
function locateMatches(proj, q, limit = 1000) {
  let pos = 0;
  const hits = [];
  if (!q) return hits;
  while ((pos = proj.compact.indexOf(q, pos)) !== -1 && hits.length < limit) {
    const i = proj.offsets[pos],
      last = proj.offsets[pos + q.length - 1];
    const end = last + (proj.raw.codePointAt(last) > 65535 ? 2 : 1);
    hits.push([i, end]);
    pos += q.length;
  }
  return hits;
}
function paintMatches(view) {
  view.querySelector('.matches')?.remove();
  if (!lookup.open || !lookup.needle) return;
  const id = view.dataset.doc,
    num = Number(view.dataset.page);
  if (lookup.scope === 'paper' && id !== lookup.source) return;
  const root = view.querySelector('.study,.textLayer'),
    sheet = view.querySelector('.sheet');
  if (!root) return;
  const { raw, parts } = readNodes(root),
    positions = locateMatches(projection(raw), lookup.needle);
  if (!parts.length || !positions.length) return;
  const layer = document.createElement('div'),
    sel = lookup.hits[lookup.index];
  layer.className = 'matches';
  sheet.append(layer);
  let k = 0;
  for (const [idx, [start, end]] of positions.entries()) {
    while (parts[k + 1]?.start <= start) k++;
    const a = parts[k];
    while (parts[k + 1]?.start < end) k++;
    const b = parts[k],
      r = document.createRange();
    r.setStart(a.node, start - a.start);
    r.setEnd(b.node, end - b.start);
    const chosen = sel?.id === id && sel.page === num && idx === sel.order;
    for (const [x, y, w, h] of normalize([...r.getClientRects()], sheet)) {
      const span = document.createElement('i');
      if (chosen) span.className = 'hit';
      span.style.cssText =
        'left:' + x * 100 + '%;top:' + y * 100 + '%;width:' + w * 100 + '%;height:' + h * 100 + '%';
      layer.append(span);
    }
  }
}
function lookupEnd() {
  lookup.open = false;
  lookup.token++;
  clearTimeout(lookup.delay);
  B.classList.remove('searching');
  $('nav [data-action=lookup]').classList.remove('current');
  $('#locator').hidden = true;
  $$('.matches').forEach((n) => n.remove());
}
function lookupOpen() {
  closed();
  const reopen = lookup.open;
  const hidden = B.classList.contains('noRight');
  if (!lookup.open) {
    lookup.source = active;
    lookup.scope = 'paper';
    lookup.open = true;
  }
  B.classList.remove('noRight');
  B.classList.add('searching');
  if (mobileRail()) B.classList.add('showNotes');
  if (hidden && !mobileRail()) draw();
  $('nav [data-action=lookup]').classList.add('current');
  const last = $('#find')?.value || '';
  $('#lookup').innerHTML =
    '<div class="heading"><h2>全文检索</h2>' +
    ib('endFind', '返回研究笔记', 'close') +
    '</div>' +
    '<div class="findbar">' +
    icon('lens') +
    '<input id="find" aria-label="检索文本" placeholder="输入关键词或短句" maxlength="120" type="search"></div>' +
    '<div class="segments">' +
    btn('scope', '当前文献', '', 'paper') +
    btn('scope', '全部文献', '', 'all') +
    '</div>' +
    '<div id="summary" aria-live="polite"></div><div id="results"></div>';
  const input = $('#find');
  input.value = last;
  input.oninput = (e) => {
    if (!e.isComposing) findQuery();
  };
  input.oncompositionend = () => findQuery();
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      if (lookup.busy && !lookup.hits.length) lookup.enter = true;
      else changeHit(e.shiftKey ? -1 : 1);
    }
  };
  input.focus();
  input.select();
  if (reopen && lookup.source === active && fold(last) === lookup.needle && lookup.hits.length && !lookup.busy)
    drawResults();
  else findQuery();
}
function findQuery() {
  clearTimeout(lookup.delay);
  const token = ++lookup.token;
  const value = $('#find').value.trim();
  Object.assign(lookup, {
    needle: fold(value),
    hits: [],
    index: -1,
    busy: !!fold(value),
    empty: 0,
    errors: 0,
    scanned: 0,
    total: 0,
    limit: 60,
    enter: false,
    source: active,
  });
  $$('.matches').forEach((n) => n.remove());
  drawResults();
  if (!lookup.needle) return;
  lookup.delay = setTimeout(async () => {
    const list =
      lookup.scope === 'paper'
        ? [doc(lookup.source)]
        : [doc(lookup.source), ...docs().filter((d) => d.id !== lookup.source)];
    lookup.total = list.reduce((a, d) => a + d.len, 0);
    outer: for (const d of list)
      for (let number = 1; number <= d.len; number++) {
        if (token !== lookup.token) return;
        let data;
        try {
          data = await indexPage(d, number);
        } catch {}
        if (token !== lookup.token) return;
        lookup.scanned++;
        if (!data) lookup.errors++;
        else if (!data.compact) lookup.empty++;
        else {
          for (const [order, [i, j]] of locateMatches(data, lookup.needle).entries()) {
            const raw = data.raw;
            const snippet =
              (i > 19 ? '…' : '') +
              esc(raw.slice(Math.max(0, i - 19), i)) +
              '<mark>' +
              esc(raw.slice(i, j)) +
              '</mark>' +
              esc(raw.slice(j, j + 35)) +
              (j + 35 < raw.length ? '…' : '');
            lookup.hits.push({ id: d.id, page: number, order, snippet });
            if (lookup.hits.length >= 1000) break outer;
          }
        }
        if (lookup.scanned % 12 === 0 || lookup.scanned === 1) {
          drawResults();
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }
    if (token !== lookup.token) return;
    lookup.busy = false;
    drawResults();
    $$('.viewer').forEach(paintMatches);
    if (lookup.enter && lookup.hits.length) goHit(0);
  }, 180);
}
function drawResults() {
  if (!lookup.open) return;
  const r = $('#results'),
    hit = lookup.hits[lookup.index];
  $$('.segments [data-action=scope]').forEach((b) =>
    b.classList.toggle('current', lookup.scope === b.dataset.id),
  );
  const locator = $('#locator');
  if (!lookup.needle) {
    locator.hidden = true;
    $('#summary').textContent = '在可复制的正文中查找。忽略空白和大小写。';
    r.innerHTML =
      '<div class="find-hint">键盘操作<br><kbd>Enter</kbd> 下一处　<kbd>Shift</kbd> + <kbd>Enter</kbd> 上一处<br><kbd>Esc</kbd> 结束检索</div>' +
      (current().toc
        ? '<p class="label">试试这些关键词</p><div class="row">' +
          (current().id === 'links' ? ['顶点', '邻居', '偏移量'] : ['分布', '转移', '概率'])
            .map((s) => btn('suggest', s, '', s, 'outline'))
            .join('') +
          '</div>'
        : '') +
      '<p class="smallprint">支持带文字层的 PDF。图片和扫描页需要先做文字识别。</p>';
    return;
  }
  const count = lookup.hits.length;
  const info =
    count + (count >= 1000 ? '+' : '') + ' 处 · ' + new Set(lookup.hits.map((h) => h.id)).size + ' 篇';
  const msg = lookup.busy ? '检索中 ' + lookup.scanned + ' / ' + lookup.total + ' 页' : info;
  $('#summary').textContent = msg;
  const old = r.scrollTop;
  let last = '';
  r.innerHTML =
    lookup.hits
      .slice(0, lookup.limit)
      .map((item, i) => {
        const d = doc(item.id);
        const header =
          last === d.id
            ? ''
            : '<div class="found-doc"><img alt="" src="' +
              cover(d) +
              '"><strong>' +
              esc(d.name) +
              '</strong></div>';
        last = d.id;
        return (
          header +
          btn(
            'goHit',
            '<small>第 ' +
              item.page +
              ' 页' +
              (d.toc ? '　' + d.toc[item.page - 1] : '') +
              '</small><span>' +
              item.snippet +
              '</span>',
            '',
            i,
            i === lookup.index ? 'found chosen' : 'found',
          )
        );
      })
      .join('') +
    (count > lookup.limit ? btn('moreHits', '查看更多', '', '', 'wide outline') : '') +
    (!count && !lookup.busy
      ? '<div class="empty">没有找到匹配的正文。<br>试试更短的词组或扩大查找范围。</div>'
      : '') +
    (lookup.empty || lookup.errors
      ? '<p class="smallprint">' +
        lookup.empty +
        ' 页未提取到文字，' +
        lookup.errors +
        ' 页读取失败。扫描件暂不支持文字识别。</p>'
      : '') +
    (count >= 1000 ? '<p class="smallprint">仅显示前 1,000 处结果，请缩小检索范围。</p>' : '');
  r.scrollTop = old;
  locator.hidden = !count && !mobileRail();
  locator.innerHTML =
    btn('lookup', '<span>' + esc($('#find').value) + '</span>', 'lens') +
    '<small>' +
    (hit ? lookup.index + 1 : 0) +
    ' / ' +
    count +
    '</small>' +
    ib('findBack', '上一处', 'left') +
    ib('findNext', '下一处', 'right') +
    ib('endFind', '结束检索', 'close');
}
async function goHit(i) {
  const hit = lookup.hits[i];
  if (!hit) return;
  lookup.index = i;
  lookup.limit = Math.max(lookup.limit, i + 1);
  if (mobileRail()) closed();
  if (![primary, other].includes(hit.id)) {
    primary = state.primary = hit.id;
    state.history = [hit.id, ...state.history.filter((id) => id !== hit.id)];
  }
  active = hit.id;
  state.pages[active] = hit.page;
  save();
  drawResults();
  $('#results .chosen')?.scrollIntoView({ block: 'nearest' });
  await draw();
  if (!lookup.open || lookup.index !== i) return;
  $('.viewer.active .matches .hit')?.scrollIntoView({ block: 'center', inline: 'center' });
}
function changeHit(step) {
  const n = lookup.hits.length;
  if (n) goHit(lookup.index === -1 ? (step > 0 ? 0 : n - 1) : (lookup.index + step + n) % n);
}

// Every grade is committed immediately to the existing card record.
// A practice pass never modifies the schedule.
const dayMs = 86400000;
const flashcards = () => state.notes.filter((n) => n.kind === 2);
const dueNow = (n) => !n.review || n.review.due <= Date.now();
function refreshDue() {
  const pending = flashcards().filter(dueNow).length;
  $('#due').textContent = pending ? '待复习 ' + pending : '';
  $('#due').classList.toggle('ready', !!pending);
}
function when(ms) {
  const d = new Date(ms),
    now = new Date();
  const same = now.toDateString() === d.toDateString();
  return (
    (same
      ? '今天 '
      : (d.getFullYear() !== now.getFullYear() ? d.getFullYear() + ' 年 ' : '') +
        (d.getMonth() + 1) +
        ' 月 ' +
        d.getDate() +
        ' 日 ') +
    fmt(d.getHours()) +
    ':' +
    fmt(d.getMinutes())
  );
}
function cardState(n) {
  return !n.review ? '新卡片' : dueNow(n) ? '已到期' : '下次 ' + when(n.review.due);
}
let deckScope = 'all',
  session;
function deckList() {
  const set = flashcards().filter((n) => deckScope === 'all' || n.doc === deckScope);
  return set.sort((a, b) => (a.review?.due ?? Infinity) - (b.review?.due ?? Infinity));
}
function openDeck(scope = 'all') {
  deckScope = scope;
  const list = deckList(),
    due = list.filter(dueNow);
  show(
    '知识卡片',
    '<div class="deck tools-row">' +
      btn('make', '制作卡片', 'plus', '', 'outline') +
      '<select aria-label="筛选卡片的文献" id="deckSource"><option value="all">全部文献</option>' +
      docs()
        .map(
          (d) =>
            '<option value="' +
            d.id +
            '" ' +
            (scope === d.id ? 'selected' : '') +
            '>' +
            esc(d.name) +
            '</option>',
        )
        .join('') +
      '</select></div>' +
      (list.length
        ? '<div class="schedule"><div><b>' +
          due.length +
          ' 张待复习</b><small>共 ' +
          list.length +
          ' 张，包含 ' +
          list.filter((n) => !n.review).length +
          ' 张新卡</small></div>' +
          (due.length
            ? btn('startDue', '开始复习', 'repeat', '', 'primary')
            : btn('practice', '自由练习', 'repeat', '', 'primary')) +
          '</div>'
        : '') +
      (list.length
        ? '<div class="tiles">' +
          list
            .map(
              (n) =>
                '<div class="tile"><small>' +
                esc(doc(n.doc).name) +
                ' · 第 ' +
                n.page +
                ' 页</small><h3>' +
                esc(n.quote) +
                '</h3><details><summary>查看答案</summary><p>' +
                esc(n.text) +
                '</p></details><div><small>' +
                cardState(n) +
                '</small></div><div class="row">' +
                btn('jump', '回到原文', 'jump', n.id) +
                ib('edit', '编辑卡片', 'edit', n.id) +
                '</div></div>',
            )
            .join('') +
          '</div>'
        : '<div class="empty">尚未制作卡片。可选中原文或从批注生成问题。</div>'),
    null,
    true,
  );
  $('#deckSource').onchange = (e) => openDeck(e.target.value);
}
const outcomes = ['重学', '有点难', '记得', '很熟悉'];
function plan(n, k) {
  const days = (n.review?.interval || 0) / dayMs;
  const interval =
    k === 0 ? 600000 : dayMs * Math.min(180, Math.max([0, 1, 3, 7][k], Math.round(days * [0, 1.2, 2, 3][k])));
  return { interval, label: k === 0 ? '10 分钟后' : interval / dayMs + ' 天后' };
}
function beginReview(practice = false, scope = 'all') {
  deckScope = scope;
  const ordered = deckList();
  const list = practice ? ordered : ordered.filter(dueNow);
  session = { list, completed: [], practice };
  question();
}
function question() {
  const { list, completed, practice } = session;
  const i = completed.length,
    n = list[i];
  const title = practice ? '自由练习' : '间隔复习';
  if (!n) {
    const upcoming = deckList().filter((n) => n.review && !dueNow(n))[0];
    const times = outcomes.map((_, k) => completed.filter((item) => item.grade === k).length);
    const pending = deckList().filter(dueNow);
    show(
      title,
      '<div class="quiz-body done"><div class="review-sheet"><div class="review-kicker">' +
        (practice ? '自由练习不改变复习计划' : '按当前设备时间安排') +
        '</div><h3>' +
        (i ? '本轮完成 ' + i + ' 张' : deckList().length ? '目前没有到期卡片' : '还没有知识卡片') +
        '</h3>' +
        (i
          ? '<div class="tallies">' +
            outcomes
              .map((label, k) => '<div><strong>' + times[k] + '</strong><small>' + label + '</small></div>')
              .join('') +
            '</div>'
          : '') +
        (pending.length
          ? '<p>还有 ' + pending.length + ' 张卡片待复习。</p>'
          : upcoming
            ? '<p>下一张安排在 ' + when(upcoming.review.due) + '。</p>'
            : '<p>先从原文摘录一个问题，再用自己的话写下答案。</p>') +
        '</div><div class="review-actions">' +
        (i ? btn('undoGrade', '撤销上次评分') : '') +
        btn('backDeck', '卡片库', 'cards', '', 'outline') +
        (pending.length
          ? btn('startDue', '继续复习', 'repeat', '', 'primary')
          : deckList().length
            ? btn('practice', '自由练习', 'repeat', '', 'primary')
            : btn('make', '制作卡片', 'plus', '', 'primary')) +
        '</div></div>',
    );
    $('dialog').classList.add('review');
    return;
  }
  const paper = doc(n.doc);
  show(
    title,
    '<div class="quiz-body"><div class="review-head"><div><img alt="" src="' +
      cover(paper) +
      '"><span>' +
      esc(paper.name) +
      ' · 第 ' +
      n.page +
      ' 页</span></div><small>第 ' +
      (i + 1) +
      ' / ' +
      list.length +
      ' 张</small></div>' +
      '<progress value="' +
      i +
      '" max="' +
      list.length +
      '"></progress><div class="review-sheet">' +
      '<div class="review-kicker">' +
      (practice
        ? '自由练习，不改变下次复习时间'
        : n.review
          ? '已复习 ' + n.review.count + ' 次　·　上次选择“' + outcomes[n.review.last] + '”'
          : '首次复习') +
      '</div>' +
      '<h3>' +
      esc(n.quote) +
      '</h3>' +
      '<textarea maxlength="1800" id="recall" aria-label="回忆答案" placeholder="先回忆答案，也可以在这里写下思路（不保存）"></textarea>' +
      '<div id="answer" hidden></div></div><div id="grading">' +
      btn('reveal', '查看答案', '', '', 'primary') +
      '</div>' +
      '<div class="review-actions">' +
      (i ? btn('undoGrade', '撤销上次评分') : '') +
      btn('backDeck', '卡片库', 'cards') +
      btn('jump', '回到原文', 'jump', n.id) +
      '</div></div>',
  );
  $('dialog').classList.add('review');
  $('#grading button').focus({ preventScroll: true });
}
function reveal() {
  if (!$('#answer')?.hidden) return;
  const { list, completed, practice } = session,
    n = list[completed.length];
  const box = $('#recall');
  if (!box.value.trim()) box.hidden = true;
  else box.readOnly = true;
  const answer = $('#answer');
  answer.hidden = false;
  answer.innerHTML = '<small>参考答案</small><p>' + esc(n.text) + '</p>';
  $('#grading').innerHTML =
    '<div class="self-rate">' +
    outcomes
      .map((label, k) =>
        btn(
          'grade',
          '<span><kbd>' +
            (k + 1) +
            '</kbd>' +
            label +
            '</span>' +
            (practice ? '' : '<small>' + plan(n, k).label + '</small>'),
          '',
          k,
        ),
      )
      .join('') +
    '</div>';
  $('#grading').scrollIntoView({ block: 'nearest' });
}
function grade(k) {
  if (!$('#answer') || $('#answer').hidden) return;
  const { list, completed, practice } = session,
    n = list[completed.length];
  completed.push({ grade: k, prior: n.review, n });
  if (!practice) {
    const { interval } = plan(n, k),
      time = Date.now();
    n.review = { due: time + interval, interval, count: (n.review?.count || 0) + 1, last: k, at: time };
    save();
    refreshDue();
  }
  question();
}
function undoGrade() {
  const previous = session.completed.pop();
  if (!previous) return;
  if (!session.practice) {
    if (previous.prior) previous.n.review = previous.prior;
    else delete previous.n.review;
    save();
    refreshDue();
  }
  question();
  reveal();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const { action, id } = b.dataset;
  const ops = {
    scope: () => {
      lookup.scope = id;
      findQuery();
    },
    suggest: () => {
      $('#find').value = id;
      findQuery();
    },
    goHit: () => goHit(Number(id)),
    moreHits: () => {
      lookup.limit += 60;
      drawResults();
    },
    endFind: () => {
      lookupEnd();
      closed();
    },
    findBack: () => changeHit(-1),
    findNext: () => changeHit(1),
    reveal,
    grade: () => grade(+id),
    undoGrade,
    startDue: () => beginReview(false, deckScope),
    practice: () => beginReview(true, deckScope),
    backDeck: () => openDeck(deckScope),
  };
  if (Object.hasOwn(ops, action)) ops[action]();
});
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.repeat) return;
  if ($('dialog').open) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && e.target.matches('#modal textarea')) {
      e.preventDefault();
      $('#modal').requestSubmit();
      return;
    }
    if (!$('.quiz-body') || e.target.matches('textarea,input,select')) return;
    if (/^[1-4]$/.test(e.key) && $('#answer') && !$('#answer').hidden) {
      e.preventDefault();
      grade(+e.key - 1);
    }
    if (e.key === ' ' && $('#answer')?.hidden) {
      e.preventDefault();
      reveal();
    }
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    lookupOpen();
    return;
  }
  if (lookup.open && e.key === 'Escape') lookupEnd();
  if (lookup.open && e.key === 'F3') {
    e.preventDefault();
    changeHit(e.shiftKey ? -1 : 1);
  }
});
if (navigator.platform.includes('Mac')) $('#keys').textContent = '⌘ F';
refreshDue();
setInterval(refreshDue, 60000);

// Accept PDFs only from the actual parent in the room's named tool frame.
if (window.parent !== window && window.name === 'stillroom.tool') {
  let queue = Promise.resolve();
  window.addEventListener('message', (e) => {
    if (e.source === window.parent && e.data?.kind === 'stillroom.rank') {
      openDoc('walk',2); return;
    }
    if (e.source !== window.parent || e.data?.kind !== 'stillroom.pdf' || !(e.data.file instanceof File))
      return;
    queue = queue.then(() => importFiles([e.data.file])).catch(() => toast('文献打开失败，请尝试从本机导入。'));
  });
  window.parent.postMessage('stillroom.papers.ready', '*');
}
