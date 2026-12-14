'use strict';
const studies = [
  [
    'walk',
    '从随机游走到 PageRank',
    '图算法',
    'Random Walks and the Geometry of Ranking',
    ['从连接到排名', '转移矩阵', '幂迭代与收敛', '偏好向量'],
  ],
  [
    'matrix',
    '马尔可夫链的稳态',
    '概率论',
    'Stationary Measures of Markov Chains',
    ['状态与转移', '不变分布', '周期性'],
  ],
  [
    'links',
    '稀疏图的存储',
    '数据结构',
    'Sparse Representations of Graphs',
    ['压缩稀疏行', '邻接表', '计算代价'],
  ],
].map(([id, name, subject, en, toc], i) => ({
  id,
  name,
  subject,
  en,
  toc,
  len: toc.length,
  color: ['#2054a6', '#987055', '#535d52'][i],
}));
const palette = ['#f6d255', '#81b8ee', '#f1a182', '#8ac9a3'];
const examples = [
  ['walk', 1, 0, 0, '随机游走的长期访问概率', '重要性来自链接的来源。试着比较入度相同、邻居不同的两个节点。'],
  ['walk', 1, 0, 1, '相同的入度并不保证相同的得分', '这能解释为什么少数高质量引用有时比大量普通引用更有影响。'],
  ['walk', 2, 0, 2, '每一行的元素之和都是 1', '列向量表示概率时，更新要左乘转置矩阵。'],
  ['walk', 1, 1, 1, '稳态方程', 'r = αPᵀr + (1 − α)v', '式 (1)'],
  ['walk', 3, 1, 2, '误差上界', '两次迭代之差在 1 范数下至多按 α 倍缩小。', '式 (3)'],
  ['walk', 2, 2, 0, '遇到没有出链的节点怎么办？', '用偏好向量填充对应的行，使总概率保持为 1。'],
  ['walk', 3, 2, 1, '阻尼系数的作用', '减小 α 可以加快收敛，但会让排名更接近偏好向量。'],
  ['matrix', 2, 2, 2, '不变分布', '一次转移后分布保持不变。周期链可能有唯一不变分布，但不会从所有初态收敛。'],
].map(([doc, page, kind, c, quote, text, formula], i) => ({
  doc,
  page,
  kind,
  c,
  quote,
  text,
  formula,
  id: 'e' + i,
}));
const refs = [
  ['walk', 'matrix'],
  ['walk', 'links'],
];
const energy = (() => {
  // A deterministic directed graph. Radius encodes its computed stationary mass.
  let s = 637,
    rand = () => (s = Math.imul(s, 16807) >>> 0) / 4294967296;
  const groups = [
    [128, 129, 113, 94],
    [352, 92, 116, 81],
    [557, 144, 96, 91],
  ];
  const nodes = groups.flatMap(([x, y, w, h], j) =>
    Array.from({ length: 125 }, (_, i) => {
      const a = rand() * 6.283,
        r = i ? Math.sqrt(rand()) : 0;
      return [x + w * Math.cos(a) * r, y + h * Math.sin(a) * r, j];
    }),
  );
  const N = nodes.length,
    links = nodes.map((n, i) =>
      Array.from({ length: 3 }, (_, k) => {
        const g = (n[2] + (rand() < 0.078 ? 1 : 0)) % 3;
        let end = 125 * g + Math.floor(rand() ** 2.9 * 125);
        if (end === i) end = 125 * g + ((i + 1) % 125);
        return end;
      }),
    );
  let rank = nodes.map(() => 1 / N);
  for (let k = 0; k < 80; k++) {
    const next = rank.map(() => 0.15 / N);
    links.forEach((a, i) => a.forEach((j) => (next[j] += (0.85 * rank[i]) / a.length)));
    rank = next;
  }
  console.assert(Math.abs(rank.reduce((a, b) => a + b, 0) - 1) < 1e-8);
  const curve = (i, j) => {
    const [x, y] = nodes[i],
      [a, b] = nodes[j];
    return (
      'M' +
      x.toFixed(1) +
      ' ' +
      y.toFixed(1) +
      'Q' +
      ((x + a) / 2).toFixed(1) +
      ' ' +
      ((y + b) / 2 - Math.abs(x - a) * 0.23).toFixed(1) +
      ' ' +
      a.toFixed(1) +
      ' ' +
      b.toFixed(1)
    );
  };
  const ink = ['#174caa', '#212d47', '#3973be'];
  let html = '<svg viewBox="0 0 680 244" aria-label="三个社群中的节点按稳态概率调节半径">';
  for (let g = 0; g < 3; g++) {
    let d = '';
    links.forEach((a, i) => {
      if (nodes[i][2] === g) a.forEach((j) => (d += curve(i, j)));
    });
    html += '<path fill="none" stroke="' + ink[g] + '" opacity=".25" stroke-width=".62" d="' + d + '"/>';
  }
  const max = Math.max(...rank);
  nodes.forEach(([x, y, g], i) => {
    html +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (1.15 + (9.8 * rank[i]) / max) +
      '" fill="' +
      ink[g] +
      '" stroke="white" stroke-width=".55"><title>节点 ' +
      (i + 1) +
      ' · ' +
      (rank[i] * 100).toFixed(3) +
      '%</title></circle>';
  });
  return html + '</svg>';
})();
function cover(doc) {
  if (doc.thumb) return doc.thumb;
  let paths = '';
  for (let i = 0; i < 15; i++)
    paths +=
      '<ellipse cx="50" cy="83" rx="44" ry="23" fill="none" stroke="#fff" stroke-width=".85" transform="rotate(' +
      i * 8 +
      ' 50 83)"/>';
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg viewBox="0 0 100 135" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="135" fill="' +
        (doc.color || '#535556') +
        '"/><path stroke="#fff" stroke-width="3" d="M10 13h65M10 22h40M10 37h80"/>' +
        paths +
        '</svg>',
    )
  );
}
function study(doc, n) {
  const p = (s) => '<p>' + s + '</p>',
    h = (s) => '<h3>' + s + '</h3>';
  const eq = (s, k) => '<div class="eq">' + s + '<span>(' + k + ')</span></div>';
  const figure =
    '<figure>' +
    energy +
    '<figcaption>图 1　由 375 个节点组成的三社群网络。节点越大，长期访问概率越高。</figcaption></figure>';
  const sections = {
    walk: [
      '<div class="abstract"><b>摘要</b>　网页间的超链接形成了一个有向网络。本文以随机游走的长期访问概率刻画节点的重要性，并通过三个相互连接的社群，展示局部链接如何影响全局排名。</div>' +
        figure +
        h('1　排名作为稳态分布') +
        p(
          '考虑一位浏览者。每一步，他以概率 α 沿一条随机选择的出链前进，或者以概率 1 − α 跳转到新页面。记链接转移矩阵为 P，跳转分布为 v。若访问概率趋于稳定，则稳态向量 r 满足',
        ) +
        eq('r = α Pᵀr + (1 − α) v', 1) +
        p(
          '相同的入度并不保证相同的得分。来自一个高频访问页面的链接，可能比来自许多边缘页面的链接贡献更高。后文将从矩阵形式解释这种差异。',
        ),
      h('2　转移矩阵') +
        p(
          '当节点 i 有 dᵢ 条出链时，随机选择一条出链的概率为 1 / dᵢ。记从 i 到 j 的边数为 Aᵢⱼ。若允许平行边，同一目标页面可从多条链接获得概率。',
        ) +
        eq('Pᵢⱼ = Aᵢⱼ / dᵢ　 ( dᵢ > 0 )', 2) +
        p(
          '若某一页没有任何出链，我们将它的下一步分布设为 v。如此一来，每一行的元素之和都是 1，P 就成为行随机矩阵。',
        ) +
        h('2.1　一次更新') +
        p('假设页面 A 指向 B 和 C，B 与 C 均只指向 A。初始访问概率均为 1/3，取 α = 0.85，并设跳转均匀。') +
        eq('r₁ = ( 0.6167, 0.1917, 0.1917 )ᵀ', '例') +
        p('此处保留四位小数。页面 A 收到来自 B 和 C 的全部链接贡献。具体地，0.85 × 2/3 + 0.15 × 1/3 = 37/60。'),
      h('3　幂迭代与收敛') +
        p(
          '从任意概率向量出发，反复把上轮结果代回右侧，就可以近似求得排名。用 T 表示式（1）右端所定义的更新映射。',
        ) +
        eq('‖ T(x) − T(y) ‖₁ ≤ α ‖ x − y ‖₁', 3) +
        p(
          '因为 P 的每行和为 1 且非负，Pᵀ 在线性变换中不会放大向量的 1 范数。只要 0 ≤ α < 1，迭代便收敛到唯一不动点。',
        ) +
        h('3.1　停止条件') +
        p(
          '若连续两次结果的差为 δ，则最新结果距极限的误差至多为 αδ / (1 − α)。比如 α 为 0.85 时，要把误差控制在 0.001 以内，可以在 δ 小于 0.00017 时停止。',
        ) +
        h('3.2　计算量') +
        p(
          '使用稀疏存储，只需逐条遍历边并处理每个顶点。对拥有 n 个节点和 m 条边的网络，一次更新可在 O(n + m) 时间内完成。',
        ),
      h('4　偏好向量') +
        p(
          '均匀跳转假设所有页面都可能成为新的起点。实际检索时，可以把更多概率分配给少数主题相关页面，从而得到偏向特定主题的排序。',
        ) +
        eq('v = ( 0.8, 0.1, 0.1 )ᵀ', '例') +
        p(
          '当 α 接近 0 时，排名由偏好向量主导。增大 α 会提升链接结构对分布的影响，却也会使最坏情况下的收敛速度变慢。',
        ) +
        h('4.1　延伸阅读') +
        p('［1］马尔可夫链的稳态。讨论不变分布与周期性之间的区别。') +
        p('［2］稀疏图的存储。讨论如何用连续数组代替稠密矩阵。') +
        h('练习') +
        p(
          '对第 2 页的三节点例子改用上述偏好向量，计算前两次更新。思考第三个页面会不会因为跳转概率较低而永远无法访问。',
        ),
    ],
    matrix: [
      h('1　状态与转移') +
        p(
          '如果已知当前位置，下一步的去向不再取决于此前走过的完整路线，那么我们就可以用马尔可夫链描述这条路径。把状态记为 A 和 B，并给出两行转移概率。',
        ) +
        eq('P = [ 0.8　0.2 ； 0.4　0.6 ]', '1') +
        p(
          '在 A 时，下一步以 0.8 的概率留在 A；在 B 时，以 0.4 的概率回到 A。若初始分布是（0.5，0.5），一步后处在 A 的概率等于 0.6。',
        ) +
        h('1.1　从个体到群体') +
        p('一次试验只有一个状态。大量独立试验的平均结果才会体现分布的意义。'),
      h('2　不变分布') +
        p('列向量 π 满足下式时称为不变分布。也就是说，以该分布为初态再移动一步，概率分配保持不变。') +
        eq('Pᵀ π = π', '2') +
        p('将上一页给出的两状态转移矩阵代入，得到 0.2π₁ = 0.4π₂。结合归一化条件可得 π₁ = 2/3，π₂ = 1/3。') +
        h('2.1　详细平衡') +
        p(
          '在这个例子中，两个方向的概率流相等。在更高维的系统里，整体平衡并不要求每一对状态的来往概率流都相等。',
        ),
      h('3　周期性') +
        p('考虑没有自环的两状态链，每一步都必须换到另一个状态。从 A 出发，偶数步回到 A，奇数步到达 B。') +
        eq('P = [ 0　1 ； 1　0 ]', '3') +
        p('这个系统有唯一不变分布（1/2，1/2），但从确定状态出发，分布会在两个状态之间来回切换。') +
        h('3.1　消除周期') +
        p('若每一步都允许停在原处，且继续保留跨状态转移的机会，这个两状态链便不会强制交替。'),
    ],
    links: [
      h('1　压缩稀疏行') +
        p(
          '稀疏图中真正存在的边只占所有可能节点对的一小部分。为每一对节点分配空间会浪费内存。可以只记录每一行的邻居和起始位置。',
        ) +
        eq('offset = [ 0, 2, 3, 4 ]', '1') +
        eq('target = [ 1, 2, 0, 0 ]', '2') +
        p('节点编号从 0 开始。第 0 行占据位置 0 到 1，指向节点 1 与 2；另两行都只指向节点 0。') +
        h('1.1　行的边界') +
        p('若相邻的两个偏移量相等，则对应的节点没有出链。末尾偏移量等于边数，方便统一处理最后一行。'),
      h('2　邻接表') +
        p('每个顶点可以保存一份独立的邻居列表。与连续数组相比，这更容易在局部插入一条新边。') +
        eq('dᵢ = offset[i + 1] − offset[i]', '3') +
        p(
          '选择压缩稀疏行还是独立列表取决于操作模式。需要频繁修改时应关注更新代价；反复读取时应关注连续访问的局部性。',
        ),
      h('3　计算代价') +
        p('n 个顶点、m 条有向边的无权图，需要 n + 1 个偏移量和 m 个目标编号。若边带权，再附加 m 个权重。') +
        eq('S(n,m) = Θ(n + m)', '4') +
        p(
          '假设有 1 万个顶点、5 万条边，编号和偏移均使用 4 字节整数，则上述两个数组合计占 240004 字节。作为对照，直接使用每格 1 字节的邻接矩阵需要 1 亿字节。',
        ),
    ],
  };
  return (
    '<article class="study"><div class="folio"><b>PaperSpace</b>　/　' +
    doc.subject +
    '<span>教学示例　 ·　0' +
    n +
    '</span></div><h2>' +
    doc.name +
    '</h2><em>' +
    doc.en +
    '</em>' +
    sections[doc.id][n - 1] +
    '<footer>计算机科学手记　 / 　' +
    n +
    '　</footer></article>'
  );
}
