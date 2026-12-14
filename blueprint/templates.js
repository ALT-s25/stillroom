// Each template is a normal, editable project. The small previews use the
// same coordinates and device drawings as the full canvas.
function blueprintTemplates(make, example) {
  const presets = [
    [example(), "观察商品与订单两路请求，找出流量翻倍时先过载的服务。"],
  ];
  function scenario(title, traffic, tip, layout, links) {
    const nodes = layout.map(([type, x, y, name, count, settings], i) => ({
      ...make(i + 1, type, x, y, name, count),
      ...settings,
    }));
    const edges = links.map(([a, b, w = 1]) => ({ a, b, w }));
    presets.push([{ title, traffic, nodes, edges }, tip]);
  }
  scenario(
    "短链接跳转",
    1800,
    "九成请求命中缓存。降低命中率，测量回源对数据库的压力。",
    [
      ["web", 70, 300, "浏览器"],
      ["gateway", 310, 300, "跳转网关"],
      ["api", 550, 300, "短链解析", 3],
      ["cache", 790, 160, "热门短链"],
      ["db", 790, 440, "链接索引", 1, { cap: 500 }],
    ],
    [
      [1, 2],
      [2, 3],
      [3, 4, 9],
      [3, 5],
    ],
  );
  scenario(
    "视频转码流水线",
    720,
    "普通与高清素材分开处理。尝试让较慢的高清队列恢复稳定。",
    [
      ["phone", 70, 300, "上传端"],
      ["queue", 310, 160, "普通队列"],
      ["queue", 310, 440, "高清队列"],
      ["worker", 550, 160, "普通转码", 2, { cap: 300, delay: 110 }],
      ["worker", 550, 440, "高清转码", 2, { cap: 100, delay: 350, fee: 370 }],
      ["storage", 790, 300, "视频仓库"],
    ],
    [
      [1, 2, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 6],
      [5, 6],
    ],
  );
  scenario(
    "灰度发布",
    2800,
    "新版本接收 10% 流量。逐步提高权重，检验新集群能否承载。",
    [
      ["phone", 70, 300, "移动客户端"],
      ["router", 310, 300, "流量分配"],
      ["api", 550, 160, "稳定版 v1", 4],
      ["api", 550, 440, "试用版 v2", 1, { cap: 540, delay: 18 }],
      ["db", 790, 160, "主数据集群", 4],
      ["db", 790, 440, "灰度数据库"],
    ],
    [
      [1, 2],
      [2, 3, 9],
      [2, 4],
      [3, 5],
      [4, 6],
    ],
  );
  scenario(
    "校园选课高峰",
    2100,
    "课程查询与选课写入并行。模拟写入服务停机，评估受影响的比例。",
    [
      ["web", 70, 300, "选课网站"],
      ["gateway", 300, 300, "身份校验"],
      ["api", 530, 155, "查询服务", 2],
      ["queue", 530, 435, "选课队列"],
      ["cache", 760, 155, "课程缓存"],
      ["worker", 760, 435, "选课写入", 2],
      ["db", 990, 435, "选课记录"],
    ],
    [
      [1, 2],
      [2, 3, 3],
      [2, 4, 2],
      [3, 5],
      [4, 6],
      [6, 7],
    ],
  );
  scenario(
    "多端日志采集",
    2500,
    "两路日志汇入同一队列。扩容采集端后，检查下游是否出现新瓶颈。",
    [
      ["web", 70, 160, "网页埋点"],
      ["phone", 70, 440, "移动埋点"],
      ["api", 300, 160, "网页采集"],
      ["api", 300, 440, "移动采集", 2],
      ["queue", 530, 300, "事件队列", 2],
      ["worker", 760, 300, "清洗脱敏", 3],
      ["storage", 990, 300, "日志归档", 2],
    ],
    [
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
  );
  return presets;
}

function blueprintThumbnail({ nodes, edges }) {
  const xs = nodes.map((n) => n.x),
    ys = nodes.map((n) => n.y);
  const scale = Math.min(
    222 / (Math.max(...xs) - Math.min(...xs)),
    100 / (Math.max(...ys) - Math.min(...ys)),
  );
  const points = new Map(
    nodes.map((n) => [
      n.id,
      {
        x: 140 + scale * (n.x - (Math.max(...xs) + Math.min(...xs)) / 2),
        y: 72 + scale * (n.y - (Math.max(...ys) + Math.min(...ys)) / 2),
      },
    ]),
  );
  const wires = edges
    .map((e) => {
      const a = points.get(e.a),
        b = points.get(e.b),
        mid = (a.x + b.x) / 2;
      return `<path d="M${a.x} ${a.y} C${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}" fill="none" stroke="#81a2ca" stroke-width="1.4"/>`;
    })
    .join("");
  const art = nodes
    .map((n) => {
      const { x, y } = points.get(n.id);
      return devices(n.type).replace(
        "<svg ",
        `<svg x="${x - 24}" y="${y - 23}" width="48" height="44" `,
      );
    })
    .join("");
  return `<svg class="thumbnail" viewBox="0 0 280 144" aria-hidden="true">${wires}${art}</svg>`;
}
