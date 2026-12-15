(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    qs = (s) => document.querySelector(s),
    all = (s) => document.querySelectorAll(s),
    clamp = (x, a, b) => Math.min(b, Math.max(x, a)),
    esc = (t) =>
      String(t).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const paths = {
    grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
    lab: "M8 3h8M10 3v6L4 19q-.5 2 1.5 2h13q2 0 1.5-2L14 9V3M8 13h8",
    pin: "M7 3h10l-1 8 4 4H4l4-4ZM12 15v7",
    next: "M4 12h16M14 6l6 6-6 6",
    close: "M6 6l12 12M18 6 6 18",
    plus: "M4 12h16M12 4v16",
    minus: "M4 12h16",
    search: "M20 20l-5-5M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0",
    help: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17h.1",
    back: "M20 12H4m7 7-7-7 7-7",
    folder: "M2 6Q2 4 4 4h5l2 3h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20",
    cursor: "M4 3l5 18 4-7 8-4Z",
    pan: "M7 12V6a1.7 1.7 0 0 1 3.4 0v5-7a1.7 1.7 0 0 1 3.4 0v7-5a1.7 1.7 0 0 1 3.4 0v6-3a1.7 1.7 0 0 1 3.4 0v6q-1 7-8 7c-4 0-8-6-10-9q0-3 2-2l3 3",
    link: "M2 4h5v5H2ZM17 15h5v5h-5ZM7 6.5h4q2 0 2 2v7q0 2 2 2h2",
    undo: "M4 10l5-5M4 10l5 5M5 10h9q6 0 6 7v2",
    redo: "M20 10l-5-5m5 5-5 5m4-5h-9q-6 0-6 7v2",
    fit: "M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M9 10h6v4H9Z",
    chart: "M4 20V9m8 11V4m8 16v-7",
    grip: "M9 6h.2M9 12h.2M9 18h.2M15 6h.2M15 12h.2M15 18h.2",
    pause: "M8 5v14m8-14v14",
    play: "M6 4v16l13-8Z",
    down: "M6 9l6 6 6-6",
    trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    save: "M5 16v4h14v-4M12 3v12m-5-5 5 5 5-5",
    upload: "M5 16v4h14v-4M12 3v12M7 8l5-5 5 5",
    copy: "M9 8h11v13H9ZM5 16H3V3h11v2",
    edit: "M4 14 16 2l5 5L9 19l-6 2Z",
  };
  function icon(k) {
    return `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k === "grip" || k === "pause" ? 3 : 1.75}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
  }
  all("[data-i]").forEach((e) => (e.outerHTML = icon(e.dataset.i)));
  const source = (n) => ["web", "phone"].includes(n.type);
  const types = {
    web: ["网页客户端"],
    phone: ["移动客户端"],
    router: ["负载均衡", 5000, 2, 128],
    gateway: ["API 网关", 2500, 5, 190],
    api: ["应用服务", 900, 13, 216],
    worker: ["后台任务", 680, 21, 165],
    cache: ["内存缓存", 3200, 1, 98],
    db: ["关系数据库", 960, 9, 460],
    queue: ["消息队列", 1500, 4, 158],
    storage: ["对象存储", 1100, 24, 95],
  };
  const groups = [
    ["流量入口", "web", "phone"],
    ["网络", "router", "gateway"],
    ["计算", "api", "worker"],
    ["数据与消息", "cache", "db", "queue", "storage"],
  ];
  const make = (id, type, x, y, name, count = 1) => ({
    id,
    type,
    x,
    y,
    name: name || types[type][0],
    count,
    cap: types[type][1] || 0,
    delay: types[type][2] || 0,
    fee: types[type][3] || 0,
  });
  function example() {
    return {
      title: "电商订单系统",
      traffic: 2400,
      nodes: [
        make(1, "web", 70, 158),
        make(2, "phone", 70, 440),
        make(3, "router", 299, 300),
        make(4, "api", 525, 158, "商品服务", 2),
        make(5, "api", 525, 440, "订单服务"),
        make(6, "cache", 765, 38, "Redis 缓存"),
        make(7, "db", 765, 300, "订单数据库"),
        make(8, "queue", 765, 561, "消息队列"),
      ],
      edges: [
        [1, 3, 1],
        [2, 3, 1],
        [3, 4, 7],
        [3, 5, 3],
        [4, 6, 8],
        [4, 7, 2],
        [5, 7, 5],
        [5, 8, 5],
      ].map(([a, b, w]) => ({ a, b, w })),
    };
  }
  const stage = $("stage"),
    board = $("board"),
    dialog = $("dialog"),
    info = $("info"),
    mobile = () => innerWidth <= 1060;
  let doc = example(),
    mode = "select",
    selected = null,
    pending = null,
    running = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    z = 1,
    tx = 0,
    ty = 0,
    model,
    toastT,
    drag = null,
    mapScale;
  const undo = [],
    redo = [],
    find = (id) => doc.nodes.find((n) => n.id === id),
    key = (e) => e.a + "-" + e.b,
    edge = (k) => doc.edges.find((e) => key(e) === k),
    out = (id) => doc.edges.filter((e) => e.a === id);
  let stored = "bp.graph.1";
  const forked=()=>stored.startsWith("bp.fork.");
  const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 1 }),
    pct = (n) => fmt(n * 100) + "%",
    rate = (n) => (n > 0 && n < 0.1 ? "<0.1" : fmt(n));
  function notice(t) {
    $("toast").hidden = false;
    $("toast").textContent = t;
    clearTimeout(toastT);
    toastT = setTimeout(() => ($("toast").hidden = true), 2400);
  }
  function save() {
    try {
      localStorage.setItem(stored, JSON.stringify(doc));
      $("saveState").textContent = forked()?"副本已保存":"已保存到本机";
    } catch {
      $("saveState").textContent = "仅本次有效，请导出";
    }
  }
  function checkpoint() {
    undo.push(JSON.stringify(doc));
    if (undo.length > 70) undo.shift();
    redo.length = 0;
  }
  function commit() {
    selected = null;
    pending = null;
    setMode("select");
    redraw();
    save();
  }
  function history(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(doc));
    doc = JSON.parse(from.pop());
    commit();
    close();
    fit();
  }
  function order(data) {
    const indeg = new Map(data.nodes.map((n) => [n.id, 0]));
    data.edges.forEach((e) => indeg.set(e.b, indeg.get(e.b) + 1));
    const list = data.nodes.filter((n) => !indeg.get(n.id));
    for (const n of list)
      for (const e of data.edges.filter((e) => e.a === n.id)) {
        indeg.set(e.b, indeg.get(e.b) - 1);
        if (!indeg.get(e.b)) list.push(data.nodes.find((m) => m.id === e.b));
      }
    if (list.length !== data.nodes.length)
      throw Error("无法连接成环，请改接下游节点");
    return list;
  }

  function metrics(items) {
    return (
      '<div class="numbers">' +
      items
        .map(
          ([a, b, c]) =>
            `<span>${a}</span><b>${esc(b)}<small>${c || ""}</small></b>`,
        )
        .join("") +
      "</div>"
    );
  }
  function button(act, title, glyph, cls = "") {
    return `<button class="${cls}" data-act="${act}" title="${title}">${glyph ? icon(glyph) : ""}${title}</button>`;
  }
  function heading(t) {
    return `<div class="row"><h2>${t}</h2><button data-act="close" class="mobile" title="关闭">${icon("close")}</button></div>`;
  }
  function stats() {
    const list = doc.nodes
      .filter((n) => !source(n))
      .map((n) => ({ ...n, ...model.map.get(n.id) }))
      .sort((a, b) => b.load - a.load);
    const loss = doc.traffic - model.success;
    const tip = !model.clients
      ? "添加客户端，向系统注入请求。"
      : !doc.traffic
        ? "调高入口流量开始估算。"
        : loss > 0.00001
          ? "每秒约有 " +
            esc(rate(loss)) +
              " 个请求未完成，请检查离线、过载或未连接的入口。"
          : list[0]
            ? "负载最高的是" +
              esc(list[0].name) +
              "，还可接收 " +
              fmt(list[0].cap * list[0].count - list[0].input) +
              " QPS。"
            : "请连接入口和处理组件。";
    $("stats").innerHTML = `<section>${metrics([
      ["完成吞吐", rate(model.success), "QPS"],
      ["平均延迟", model.success ? fmt(model.latency) : "—", "ms"],
      ["预计月费", "¥" + fmt(model.cost)],
    ])}</section><section><h3>节点负载</h3>${list.map((n) => `<button class="load" data-pick="${n.id}"><span class="row"><span class="ellipsis">${esc(n.name)}</span><em class="${n.offline||n.load > 1 ? "bad" : ""}">${n.offline?"已下线":pct(n.load)}</em></span><div class="track ${n.load > 1 ? "hot" : ""}"><b style="width:${n.offline?0:100 * Math.min(n.load, 1)}%"></b></div></button>`).join("")}<p class="hint">${tip}</p></section>`;
    $("flow").textContent = fmt(doc.traffic);
  }
  function panel() {
    const n = find(selected),
      e = edge(selected);
    if (!n && !e) {
      info.innerHTML =
        heading("流量模拟") +
        `<section><h3>入口请求量</h3><div class="stat"><span id="flow"></span><small>QPS</small></div><input type="range" aria-label="入口请求量" class="slider" min="0" max="10000" step="1" value="${doc.traffic}"><div class="row caps"><span>0</span><span>10,000</span></div></section><div id="stats" style="display:contents"></div>` +
        button("help", "估算方法", "help", "wide secondary");
      stats();
      const range = info.querySelector("input");
      let fresh = true;
      range.oninput = () => {
        if (fresh) checkpoint();
        fresh = false;
        doc.traffic = +range.value;
        graph();
        stats();
        save();
      };
      range.onchange = () => (fresh = true);
      return;
    }
    let text = heading(n ? "组件属性" : "连接属性");
    const field = (title, k, max, min = 0) =>
      `<label class="field">${title}<input data-field="${k}" ${max ? `type="number" min="${min}" max="${max}"` : 'maxlength="16"'} required value="${esc((n || e)[k])}"></label>`;
    if (n) {
      const m = model.map.get(n.id);
      text +=
        `<section>${devices(n.type).replace("<svg ", '<svg class="preview" ')}${metrics(
          [
            ["流入请求", rate(m.input), "QPS"],
            ...(!source(n)
              ? [
                    ["负载", n.offline?"离线":pct(m.load)],
                    ["处理延迟", m.output ? fmt(m.lat) : "—", "ms"],
                ]
              : []),
          ],
        )}</section>` + field("组件名称", "name");
      if (!source(n))
        text +=
          field("实例数量", "count", 50, 1) +
          field("单实例容量（QPS）", "cap", 100000, 1) +
          field("基础延迟（ms）", "delay", 1000) +
            field("单实例月费（元）", "fee", 50000) +
            button("toggleStatus", n.offline?"恢复上线":"模拟下线", "lab", "wide secondary");
      text +=
        "<section><h3>下游连接</h3>" +
        out(n.id)
          .map(
            (a) =>
              `<button class="out" data-pick="${key(a)}"><span class="ellipsis">${esc(find(a.b).name)}</span>${fmt(a.w)} 份</button>`,
          )
          .join("") +
        button("connect", "连接到…", "link", "secondary wide") +
        "</section>" +
        button("copy", "复制组件", "copy", "wide");
    } else {
      text +=
        `<p>${esc(find(e.a).name)} → ${esc(find(e.b).name)}</p>` +
        field("分流权重（1～100）", "w", 100, 1) +
        `<p class="hint">同一上游的请求按权重分配。此连接承担 ${pct(e.w / out(e.a).reduce((s, v) => s + v.w, 0))} 的流量，每秒 ${esc(rate(model.flows[key(e)]))} 个请求。</p>`;
    }
    info.innerHTML =
      text +
      button("delete", n ? "删除组件" : "删除连接", "trash", "wide bad") +
      button("stats", "返回模拟结果", "back", "wide secondary");
    info.querySelectorAll("input").forEach((f) => {
      f.onkeydown = (ev) => {
        if (ev.key === "Enter") f.blur();
      };
      f.onchange = () => {
        const item = n || e,
          k = f.dataset.field,
          val = k === "name" ? f.value.trim() : +f.value;
        if (!f.checkValidity() || (k === "name" && !val)) {
          notice(
            k === "name"
              ? "名称不能为空"
              : "请输入 " + f.min + " 到 " + f.max + " 的整数",
          );
          f.value = item[k];
          return;
        }
        if (item[k] !== val) {
          checkpoint();
          item[k] = val;
          save();
          graph();
          const idx = [...info.querySelectorAll("input")].indexOf(f);
          setTimeout(() => {
            if (info.contains(f)) {
              const focus = [...info.querySelectorAll("input")].indexOf(
                document.activeElement,
              );
              panel();
              if (focus >= 0 && focus !== idx)
                info.querySelectorAll("input")[focus]?.focus();
            }
          }, 120);
        }
      };
    });
  }
  function redraw() {
    graph();
    panel();
  }
  function pick(id) {
    selected = id;
    redraw();
    info.scrollTop = 0;
    if (mobile()) document.body.className = "info";
  }
  function connect(id) {
    if (!pending) {
      pending = id;
      selected = null;
      graph();
      return;
    }
    if (pending === id) {
      setMode("select");
      redraw();
      return;
    }
    if (source(find(id))) return notice("客户端只能作为流量入口");
    if (edge(pending + "-" + id)) return notice("这两个组件已经相连");
    if (doc.edges.length >= 100) return notice("最多支持 100 条连接");
    const e = { a: pending, b: id, w: 1 };
    try {
      order({ ...doc, edges: [...doc.edges, e] });
    } catch (err) {
      notice(err.message);
      return;
    }
    checkpoint();
    doc.edges.push(e);
    commit();
  }
  function add(type, point, clone) {
    if (doc.nodes.length >= 40) return notice("最多支持 40 个组件");
    let id = 1;
    while (find(id)) id++;
    let [x, y] = point || [
      (board.clientWidth / 2 - tx) / z,
      (board.clientHeight / 2 - ty) / z,
    ];
    if (portrait()) [x, y] = [y / 1.33, x];
    if (!point) {
      const cells = [];
      for (let i = -8; i <= 8; i++)
        for (let j = -8; j <= 8; j++)
          cells.push([x + 180 * i, y + 195 * j, i * i + j * j]);
      const free = cells
        .sort((a, b) => a[2] - b[2])
        .find(
          ([X, Y]) =>
            Math.abs(X) <= 3000 &&
            Math.abs(Y) <= 3000 &&
            !doc.nodes.some(
              (n) => Math.abs(n.x - X) < 161 && Math.abs(n.y - Y) < 183,
            ),
        );
      if (free) [x, y] = free;
      else {
        x = 0;
        y = 0;
      }
    }
    x = clamp(Math.round(x), -3000, 3000);
    y = clamp(Math.round(y), -3000, 3000);
    checkpoint();
    doc.nodes.push(
      clone
        ? { ...clone, x, y, id, name: clone.name.slice(0, 12) + " 副本" }
        : make(id, type, x, y),
    );
    close();
    commit();
    if (!point) fit();
    if (!mobile()) pick(id);
  }
  function modal(title, content, variant = "") {
    close();
    dialog.className = variant;
    dialog.setAttribute("aria-label", title);
    dialog.innerHTML =
      `<div class="row"><h2>${title}</h2><button data-act="close" aria-label="关闭">${icon("close")}</button></div>` +
      content;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function replace(next) {
    checkpoint();
    doc = next;
    close();
    commit();
    fit();
  }
  function download(content, name, type) {
    const a = document.createElement("a"),
      url = URL.createObjectURL(new Blob([content], { type }));
    a.href = url;
    a.download = doc.title + name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    close();
  }
  function image() {
    const b = bounds(),
      svg = stage.cloneNode(true);
    svg.setAttribute("viewBox", [b.x, b.y, b.w, b.h].join(" "));
    svg.setAttribute("width", b.w * 2);
    svg.setAttribute("height", b.h * 2);
    svg.querySelector("#world").removeAttribute("transform");
    svg
      .querySelectorAll(".glow,.port,animateMotion,.edge circle,#temp")
      .forEach((el) => el.remove());
    svg.querySelectorAll(".label,.value").forEach((el) => {
      el.setAttribute("fill", "#182333");
      el.setAttribute("font-size", el.matches(".label") ? 16 : 12);
      el.setAttribute("font-family", "sans-serif");
      el.setAttribute("font-weight", el.matches(".label") ? 600 : 400);
    });
    download(
      new XMLSerializer().serializeToString(svg),
      ".svg",
      "image/svg+xml",
    );
  }
  let imported;
  const actions = {
    toggleStatus(){
      const node=find(selected);
      if(!node||source(node))return;
      checkpoint();
      if(node.offline)delete node.offline;
      else node.offline=true;
      redraw();save();
    },
    templates() {
      const templates = blueprintTemplates(make, example);
      modal(
        "架构模板",
        `<p>选择场景后，可调整连接权重、增减实例，或在压力实验中测试高峰流量。</p>
      <div class="gallery">${templates
        .map(
          ([data, tip], i) => `<button class="template" data-template="${i}">
      ${blueprintThumbnail(data)}
      <span class="row"><b>${data.title}</b>${icon("next")}</span>
      <small>${data.nodes.length} 个组件　·　${fmt(data.traffic)} QPS</small>
      <span>${tip}</span></button>`,
        )
        .join("")}</div>`,
        "library",
      );
      dialog.querySelectorAll("[data-template]").forEach(
        (b) =>
          (b.onclick = () => {
            const data = templates[+b.dataset.template][0];
            confirmDoc(validate(data), "使用「" + data.title + "」模板");
          }),
      );
    },
    lab: openLab,
    play() {
      running = !running;
      graph();
    },
    undo: () => history(undo, redo),
    redo: () => history(redo, undo),
    in: () => zoom(z * 1.2),
    out: () => zoom(z / 1.2),
    normal: () => zoom(1),
    fit,
    close,
    add() {
      document.body.className = "palette";
    },
    stats() {
      pick(null);
    },
    connect() {
      setMode("link");
      pending = selected;
      graph();
      close();
    },
    copy() {
      const n = find(selected);
      if (n) add(n.type, null, n);
    },
    delete() {
      if (!selected) return;
      checkpoint();
      doc.nodes = doc.nodes.filter((n) => n.id !== selected);
      doc.edges = doc.edges.filter(
        (e) => e.a !== selected && e.b !== selected && key(e) !== selected,
      );
      close();
      commit();
      notice("已删除，可撤销");
    },
    project() {
      modal(
        "项目名称",
        `<form><label class="field">名称<input id="title" maxlength="22" required value="${esc(doc.title)}"></label><footer><button class="primary">保存</button></footer></form>`,
      );
      $("title").select();
      dialog.querySelector("form").onsubmit = (e) => {
        e.preventDefault();
        if (!$("title").value.trim()) return;
        checkpoint();
        doc.title = $("title").value.trim();
        close();
        save();
        graph();
      };
    },
    files() {
      modal(
        "项目文件",
        [
          ["project", "重命名", "edit"],
          ["json", "导出 JSON 项目", "save"],
          ["image", "导出 SVG 架构图", "save"],
          ["import", "导入 JSON 项目", "upload"],
          ["templates", "浏览架构模板", "grid"],
          ["help", "操作说明与估算方法", "help"],
          ["reset", "还原电商示例", "undo"],
          ["clear", "新建空白画布", "plus"],
        ]
          .map((r) => button(...r, "menu"))
          .join(""),
      );
    },
    help() {
      modal(
        "操作与估算方法",
        "<p>T 打开模板，L 进入压力实验。固定当前画布为基线，再修改组件或切换模板比较。试算流量和停机影响时，原画布保持不变。</p>" +
          "<p>从组件库添加组件，拖动改变位置。点选组件调整容量与月费。按 C 后依次点两个组件建立连接，点线可修改权重。</p><p>拖动空白处平移，滚轮缩放，F 适应画布。Delete 删除选中项，Ctrl + Z 撤销。修改后自动保存到当前浏览器，需长期保留请导出 JSON。</p><p>入口请求在所有客户端间均分，下游按连接权重分流。每个请求只走一条路径，不支持环路。无下游的非客户端计为完成，超容量部分丢弃。</p><p>节点负载为流入量除以总容量，延迟按基础延迟除以（1 − 负载）估算，计算时负载最高取 95%。每跳增加 2 ms，按完成量加权平均。</p><p>月费是实例数乘单价之和，包含闲置实例。所有参数均为教学示例。暂停只停止数据包动画，编辑会实时重新估算。</p>",
      );
    },
    json: () =>
      download(JSON.stringify(doc, null, 2), ".json", "application/json"),
    image,
    import() {
      close();
      $("input").click();
    },
    reset() {
      confirmDoc(example(), "还原电商示例");
    },
    clear() {
      confirmDoc(
        { title: "未命名架构", traffic: 1200, nodes: [], edges: [] },
        "新建空白画布",
      );
    },
    accept() {
      replace(imported);
    },
  };
  function confirmDoc(d, t) {
    imported = d;
    modal(
      t,
        (forked()?"<p>将替换当前实验副本，原始工作区不变。替换后仍可撤销。</p><footer>":"<p>将替换当前画布和本机保存的内容。替换后仍可撤销。</p><footer>") +
        button("close", "取消") +
        button("accept", "替换画布", "", "primary") +
        "</footer>",
    );
  }
  $("input").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    e.target.value = "";
    try {
      if (f.size > 100000) throw Error();
      const data = validate(JSON.parse(await f.text()));
      confirmDoc(data, "导入项目");
    } catch {
      notice("无法导入，请选择有效的 Blueprint JSON 文件");
    }
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act],[data-add],[data-mode],[data-pick]");
    if (!t) return;
    const d = t.dataset;
    if (d.act) actions[d.act]();
    if (d.add) add(d.add);
    if (d.mode) {
      selected = null;
      setMode(d.mode);
      redraw();
    }
    if (d.pick) pick(d.pick.includes("-") ? d.pick : +d.pick);
  });
  $("search").oninput = renderPalette;
  const point = (e) => {
    const r = board.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const world = (e) => {
    const [x, y] = point(e);
    return [(x - tx) / z, (y - ty) / z];
  };
  $("items").ondragstart = (e) => {
    const t = e.target.closest("[data-add]");
    if (t) e.dataTransfer.setData("text/plain", t.dataset.add);
  };
  stage.ondragover = (e) => e.preventDefault();
  stage.ondrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("text/plain");
    if (Object.hasOwn(types, type)) add(type, world(e));
  };
  stage.onwheel = (e) => {
    e.preventDefault();
    zoom(z * Math.exp(-clamp(e.deltaY, -200, 200) * 0.0018), ...point(e));
  };
  $("map").onclick = (e) => {
    const { x, y, s } = mapScale,
      r = $("map").getBoundingClientRect();
    tx =
      board.clientWidth / 2 -
      ((((e.clientX - r.left) * 130) / r.width - x) / s) * z;
    ty =
      board.clientHeight / 2 -
      ((((e.clientY - r.top) * 86) / r.height - y) / s) * z;
    view();
  };
  const fingers = new Map();
  stage.onpointerdown = (e) => {
    if (e.button === 2) return;
    e.preventDefault();
    document.activeElement?.blur();
    stage.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, point(e));
    if (fingers.size > 1) {
      drag = null;
      return;
    }
    const n = find(+e.target.closest("[data-node]")?.dataset.node),
      k = e.target.closest("[data-edge]")?.dataset.edge;
    const link =
      mode !== "pan" && (mode === "link" || !!e.target.closest(".port"));
    drag = {
      x: e.clientX,
      y: e.clientY,
      n,
      k,
      link,
      startX: n ? n.x : tx,
      startY: n ? n.y : ty,
      pan: mode === "pan" || (!n && !k),
    };
  };
  stage.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    if (fingers.size > 1) {
      const len = () => {
        const [[x, y], [a, b]] = [...fingers.values()];
        return [Math.hypot(x - a, y - b), (x + a) / 2, (y + b) / 2];
      };
      const [d, X, Y] = len();
      fingers.set(e.pointerId, point(e));
      const [v, x, y] = len();
      if (d > 0) {
        tx += x - X;
        ty += y - Y;
        zoom((z * v) / d, x, y);
      }
      return;
    }
    if (!drag) return;
    const d = drag,
      dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) < 4 && !d.moved) return;
    if (d.pan) {
      tx = (d.baseX ??= tx) + dx;
      ty = (d.baseY ??= ty) + dy;
      view();
    } else if (d.n && d.link) {
      $("temp").setAttribute(
        "d",
        `M${visual(d.n).x + 65} ${visual(d.n).y + 18}L${world(e).join(" ")}`,
      );
    } else if (d.n) {
      if (!d.moved) checkpoint();
      d.n.x = clamp(
        Math.round(d.startX + (portrait() ? dy / 1.33 : dx) / z),
        -3000,
        3000,
      );
      d.n.y = clamp(
        Math.round(d.startY + (portrait() ? dx : dy) / z),
        -3000,
        3000,
      );
      qs('[data-node="' + d.n.id + '"]').setAttribute(
        "transform",
        `translate(${visual(d.n).x} ${visual(d.n).y})`,
      );
      wires();
      view();
    }
    d.moved = true;
  };
  function up(e) {
    fingers.delete(e.pointerId);
    $("temp").removeAttribute("d");
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.moved && d.n && !d.link && !d.pan) {
      graph();
      save();
      return;
    }
    if (e.type === "pointercancel") return;
    if (d.link && d.n) {
      if (mode !== "link") setMode("link");
      if (!d.moved) connect(d.n.id);
      else {
        pending = d.n.id;
        const dest = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest("[data-node]");
        if (dest) connect(+dest.dataset.node);
        else graph();
      }
    } else if (!d.moved && mode !== "pan") {
      if (d.n || d.k) pick(d.n?.id || d.k);
      else {
        setMode("select");
        selected = null;
        redraw();
      }
    }
  }
  stage.onpointerup = stage.onpointercancel = up;
  document.addEventListener("keydown", (e) => {
    if (dialog.open || e.target.matches("input")) return;
    const k = e.key.toLowerCase();
    if (k === "escape") {
      close();
      selected = null;
      setMode("select");
      redraw();
      return;
    }
    if (k === "enter" && e.target.dataset.node) {
      const id = +e.target.dataset.node;
      mode === "link" ? connect(id) : pick(id);
      return;
    }
    if (k === "enter" && e.target.dataset.edge) {
      pick(e.target.dataset.edge);
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      if (["z", "y"].includes(k)) {
        e.preventDefault();
        actions[k === "y" || e.shiftKey ? "redo" : "undo"]();
      }
      return;
    }
    if (k === "delete" || k === "backspace") {
      e.preventDefault();
      actions.delete();
    }
    if (e.altKey || e.isComposing) return;
    if (k === "t") actions.templates();
    if (k === "l") actions.lab();
    if (k === "f") fit();
    if (["c", "h", "v"].includes(k)) {
      setMode({ c: "link", h: "pan", v: "select" }[k]);
      graph();
    }
  });
  try {
    const v = localStorage.getItem(stored);
    if (v) doc = validate(JSON.parse(v));
    $("saveState").textContent = v ? "已保存到本机" : "示例项目";
  } catch {
    $("saveState").textContent = "未读取存档";
  }
  renderPalette();
  setMode("select");
  redraw();
  new ResizeObserver(() => {
    graph();
    fit();
  }).observe(board);
  fit();

  function validate(data) {
    const ok = (v) => {
      if (!v) throw Error("文件格式不正确，请导入 Blueprint 的 JSON 文件");
    };
    const num = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
    ok(
      data &&
        Array.isArray(data.nodes) &&
        Array.isArray(data.edges) &&
        data.nodes.length <= 40 &&
        data.edges.length <= 100 &&
        typeof data.title === "string" &&
        data.title.trim() &&
        data.title.length <= 22 &&
        num(data.traffic, 0, 10000),
    );
    const ids = new Set(),
      links = new Set();
    const nodes = data.nodes.map((n) => {
      ok(
        n &&
          num(n.id, 1, 99999) &&
          !ids.has(n.id) &&
          Object.hasOwn(types, n.type) &&
          typeof n.type === "string" &&
          typeof n.name === "string" &&
          n.name.trim() &&
          n.name.length <= 16 &&
          num(n.x, -3000, 3000) &&
          num(n.y, -3000, 3000) &&
          num(n.count, 1, 50) &&
          num(n.cap, source(n) ? 0 : 1, 100000) &&
          num(n.delay, 0, 1000) &&
          num(n.fee, 0, 50000),
      );
      ids.add(n.id);
      return {
        ...make(n.id, n.type, n.x, n.y, n.name),
        count: n.count,
        cap: n.cap,
        delay: n.delay,
        fee: n.fee,
          ...(n.offline===true&&!source(n)?{offline:true}:{}),
      };
    });
    const edges = data.edges.map((e) => {
      ok(
        e &&
          ids.has(e.a) &&
          ids.has(e.b) &&
          !source(nodes.find((n) => n.id === e.b)) &&
          !links.has(key(e)) &&
          num(e.w, 1, 100),
      );
      links.add(key(e));
      return { a: e.a, b: e.b, w: e.w };
    });
    order({ nodes, edges });
    return { nodes, edges, title: data.title, traffic: data.traffic };
  }
  // In a planning pass only, scale the cloned project in topological order.
  // Downstream demand therefore includes any capacity freed upstream.
  function simulate(data = doc, failed = null, target = null) {
    let cost = 0,
      success = 0,
      total = 0,
      clients = data.nodes.filter(source).length;
    const map = new Map(data.nodes.map((n) => [n.id, { input: 0, ms: 0 }])),
      flows = {};
    for (const n of order(data)) {
      const m = map.get(n.id),
        start = source(n),
        edges = data.edges.filter((e) => e.a === n.id),
        weight = edges.reduce((s, e) => s + e.w, 0);
      if (start) m.input = data.traffic / clients;
      else if (target)
        n.count = clamp(
          Math.ceil(m.input / (n.cap * target) - 1e-10),
          n.count,
          50,
        );
      const cap = start ? Infinity : n.cap * n.count;
      m.load = m.input / cap;
      m.output = n.offline||n.id === failed ? 0 : Math.min(cap, m.input);
      m.lat = start ? 0 : n.delay / (1 - Math.min(0.95, m.load));
      const elapsed = m.input ? m.ms / m.input + m.lat : 0;
      if (!start) cost += n.count * n.fee;
      if (!edges.length && !start) {
        total += elapsed * m.output;
        success += m.output;
      }
      edges.forEach((e) => {
        const f = (flows[key(e)] = (m.output * e.w) / weight),
          d = map.get(e.b);
        d.input += f;
        d.ms += f * (elapsed + 2);
      });
    }
    return {
      map,
      flows,
      cost,
      success,
      latency: success ? total / success : 0,
      clients,
    };
  }
  let baselineKey = "bp.baseline.1";
  let baseline = null,
    savedBaseline = false;
  try {
    const raw = localStorage.getItem(baselineKey);
    if (raw) {
      baseline = validate(JSON.parse(raw));
      savedBaseline = true;
    }
  } catch {
    /* Keep the editor usable even if storage is blocked. */
  }

  // Every service can handle one QPS. With this unit input, each service's
  // incoming rate is its share of the offered traffic, before any clipping.
  // The first saturated service determines the no-loss ingress threshold.
  function ingressLimit(data, failed) {
    const unit = simulate({ ...data, traffic: 1 });
    if (
      !unit.clients ||
      data.nodes.some((n) => source(n) && !data.edges.some((e) => e.a === n.id))
    )
      return 0;
    let limit = Infinity;
    for (const n of data.nodes) {
      if (source(n)) continue;
      const share = unit.map.get(n.id).input;
      if (!share) continue;
      if (n.offline||n.id === failed) return 0;
      limit = Math.min(limit, (n.cap * n.count) / share);
    }
    return Math.floor(limit + 1e-9);
  }
  if (window.parent !== window && window.name === "stillroom.tool") {
    window.addEventListener("message", e=>{
      const localFile=location.protocol==="file:"&&(e.origin==="null"||e.origin==="file://");
      if(e.source!==window.parent||(!localFile&&e.origin!==location.origin))return;
      if(e.data?.kind==="stillroom.lab")openLab();
      if(e.data?.kind!=="stillroom.labcopy"||forked())return;
      const {id,plan,original}=e.data;
      if(typeof id!=="string"||!/^[a-z0-9-]{8,48}$/.test(id))return;
      // Each lab owns an editable project and baseline. Neither is allowed to write
      // into the regular Blueprint project or the immutable server-room snapshot.
      try{
        const copy=validate(plan),base=validate(original);
        stored="bp.fork."+id;baselineKey="bp.forkbase."+id;
        let previous,reference;
        try{
          previous=localStorage.getItem(stored);reference=localStorage.getItem(baselineKey);
        }catch{}
        doc=previous?validate(JSON.parse(previous)):copy;
        baseline=reference?validate(JSON.parse(reference)):base;
        savedBaseline=!!reference;
        undo.length=redo.length=0;
        commit();fit();
        notice(previous?"继续编辑实验副本，原图保持不变":"已打开独立实验副本，原图保持不变");
      }catch{notice("无法读取实验副本，请返回机房检查图纸。")}
    });
    window.parent.postMessage("stillroom.blueprint.ready","*");
  }
  function openLab() {
    const servers = doc.nodes.filter((n) => !source(n));
    modal(
      "压力实验",
      `
      <div class="reference">
        ${icon("pin")}<span id="labRef"></span>
        <button id="labPin" class="secondary"></button>
        <button id="labRestore">${icon("undo")}恢复基线</button>
      </div>
      <div class="experiment">
        <div class="controls">
          <h3>调整入口流量 <small class="ellipsis">${esc(doc.title)}</small></h3>
          <div class="row demand">
            <label><input id="labQps" type="number" min="0" max="10000" aria-label="实验入口请求量" value="${doc.traffic}"> QPS</label>
            <div class="row multiples">${[1, 1.5, 2, 3].map((v) => `<button data-factor="${v}" title="${fmt(doc.traffic * v)} QPS" ${doc.traffic * v > 10000 || (!doc.traffic && v > 1) ? "disabled" : ""}>${v === 1 ? "当前" : v + "×"}</button>`).join("")}</div>
          </div>
          <input type="range" id="labSlider" class="slider" min="0" max="10000" value="${doc.traffic}" aria-label="实验入口流量">
          <div class="row caps"><span>0</span><span>10,000</span></div>
          <label class="choice">模拟停机
            <select id="fault" ${servers.length ? "" : "disabled"}><option value="0">全部在线</option>
            ${servers.map((n) => `<option value="${n.id}">${esc(n.name)} · #${n.id}</option>`).join("")}</select>
          </label>
          <label class="choice">扩容目标负载
            <select id="target">${[70, 80, 90, 100].map((v) => `<option value="${v}" ${v === 80 ? "selected" : ""}>≤ ${v}%</option>`).join("")}</select>
          </label>
          <div class="legend"><span>完成吞吐 / QPS</span><b>实验</b><b>方案</b></div>
          <div id="curve"></div>
          <div class="row" id="limits">
            <small>无损入口上限 <b id="threshold"></b></small>
            <button id="atLimit" title="将实验流量设为无损上限">试试临界值</button>
          </div>
        </div>
        <div class="readout">
          <h3>结果对比 <small>变化量均相对基线</small></h3>
          <div id="comparison" aria-live="polite"></div>
          <div id="analysis"></div>
        </div>
      </div>
      <footer>
        <span class="notes">试算不会改变画布。月费含停机实例，平均延迟仅计完成的请求。</span>
        <button id="trial" class="secondary">仅应用流量</button>
        <button id="deploy" class="primary">${icon("next")}应用方案</button>
      </footer>
      <details><summary>查看实验规则</summary>
        <p>流量倍数以当前画布的入口请求量为准，上限 10,000 QPS。未固定基线时，以当前画布作参照。固定的基线独立于项目，切换模板后仍保留。图中虚线为全部请求完成的理想吞吐，实线按约 40 个流量点采样，表格用选定流量单独计算。</p>
        <p>无损入口上限指实验条件下能完成全部请求的最大整数 QPS，与目标负载无关。将每个组件的容量除以它分到的入口流量比例，取最小值并向下取整。若任意流量会到达停机组件或从客户端无处可去，上限为零。</p>
        <p>停机时整个组件拒绝所有流入请求，无重试或故障转移。该故障仅在实验列生效。方案先恢复所有组件，再按拓扑顺序扩容，每个组件至少需要「流入量 ÷ 单实例容量 ÷ 目标负载」向上取整的实例数。保留已有实例，单组件最多 50 个。</p>
        <p>一个请求只走一条路径，下游按权重分流。无后继的服务视作终点。所有组件均按固定容量估算，不模拟异步积压、缓存预热或数据复制。负载计算延迟时最高取 95%，每跳增加 2 ms。</p>
      </details>`,
      "pressure",
    );
    const qps = $("labQps"),
      slider = $("labSlider"),
      fault = $("fault"),
      target = $("target"),
      pin = $("labPin");
    let deploying,
      confirming = false;
    function reference() {
      $("labRef").textContent =
        (baseline
          ? savedBaseline
            ? "已固定基线"
            : "临时基线（未写入本机）"
          : "基线为当前画布") +
        "　" +
        (baseline || doc).title +
        " · " +
        fmt((baseline || doc).traffic) +
        " QPS";
      pin.textContent = baseline ? "更新基线" : "固定当前画布";
      pin.title = "以当前画布为基线，实验中的改动不会写入基线";
      $("labRestore").hidden = !baseline;
    }
    pin.onclick = () => {
      if (baseline && !confirming) {
        confirming = true;
        pin.textContent = "确认覆盖基线";
        pin.classList.add("bad");
        return;
      }
      baseline = validate(doc);
      try {
        localStorage.setItem(baselineKey, JSON.stringify(baseline));
        savedBaseline = true;
      } catch {
        savedBaseline = false;
      }
      pin.blur();
      reference();
      refresh();
    };
    pin.onblur = () => {
      confirming = false;
      pin.classList.remove("bad");
      reference();
    };
    $("labRestore").onclick = () =>
      confirmDoc(validate(baseline), "从基线恢复整个画布");
    $("trial").onclick = () => replace({ ...doc, traffic: +slider.value });
    $("deploy").onclick = () => replace(deploying);
    qps.oninput = () => {
      if (qps.checkValidity() && qps.value !== "") {
        slider.value = qps.value;
        refresh();
      }
    };
    qps.onchange = () =>
      setTraffic(qps.value === "" ? slider.value : qps.value);
    slider.oninput = () => setTraffic(slider.value);
    fault.onchange = target.onchange = refresh;
    all("[data-factor]").forEach(
      (b) => (b.onclick = () => setTraffic(doc.traffic * +b.dataset.factor)),
    );
    function setTraffic(value) {
      slider.value = Math.round(+value);
      qps.value = slider.value;
      refresh();
    }
    function refresh() {
      const traffic = +slider.value,
        failed = +fault.value,
        test = { ...doc, traffic },
        trial = simulate(test, failed),
        base = baseline || doc,
        original = simulate(base),
        goal = +target.value / 100;
      deploying = validate(test);
      deploying.nodes.forEach(n=>delete n.offline);
      const plan = simulate(deploying, null, goal);
      all("[data-factor]").forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          !b.disabled &&
            traffic === Math.round(doc.traffic * +b.dataset.factor),
        ),
      );
      const threshold = ingressLimit(test, failed);
      $("threshold").textContent = fmt(threshold) + " QPS";
      $("atLimit").hidden = threshold === 0 || threshold > 10000;
      $("atLimit").disabled = threshold === traffic;
      $("atLimit").onclick = () => setTraffic(threshold);
      $("curve").innerHTML = curve(test, failed, deploying, threshold);
      const loss = (d, m) => Math.max(0, d.traffic - m.success),
        ms = (m) => (m.success ? m.latency : null);
      const rows = [
        ["入口", "QPS", 0, base.traffic, traffic, traffic],
        ["完成", "QPS", 1, original.success, trial.success, plan.success],
        [
          "未完成",
          "QPS",
          -1,
          loss(base, original),
          loss(test, trial),
          loss(test, plan),
        ],
        ["平均延迟", "ms", -1, ms(original), ms(trial), ms(plan)],
        ["月费", "元", -1, original.cost, trial.cost, plan.cost],
      ];
      function cell(n, ref, sign) {
        const delta = n === null || ref == null ? null : n - ref,
          change = delta !== null && Math.abs(delta) >= 0.05,
          cls = !sign || !change ? "" : sign * delta > 0 ? "better" : "worse";
        return `<td>${n === null ? "—" : fmt(n)}${ref === undefined ? "" : `<small class="${cls}">${change ? (delta > 0 ? "+" : "−") + fmt(Math.abs(delta)) : delta === null ? "—" : "±0"}</small>`}</td>`;
      }
      $("comparison").innerHTML =
        `<table><thead><tr><th>指标</th><th>基线</th><th>实验</th><th>方案</th></tr></thead><tbody>${rows.map(([label, unit, sign, a, b, c]) => `<tr><th>${label} <small>${unit}</small></th>${cell(a)}${cell(b, a, sign)}${cell(c, a, sign)}</tr>`).join("")}</tbody></table>`;
      const revised = deploying.nodes.filter(
          (n) => n.count !== find(n.id).count,
        ),
        top = servers
          .filter((n) => n.id !== failed)
          .sort(
            (a, b) => trial.map.get(b.id).load - trial.map.get(a.id).load,
          )[0],
        capped = deploying.nodes.some(
          (n) => plan.map.get(n.id).load > goal + 1e-9,
        ),
        isolated = doc.nodes.some((n) => source(n) && !out(n.id).length);
      let issue;
      if (!trial.clients) issue = "请先在画布添加网页或移动客户端。";
      else if (!traffic) issue = "入口流量为零。提高流量后再查看瓶颈。";
      else if (doc.nodes.some(n=>n.offline))
        issue="有组件已下线，当前结果包含离线影响。方案按所有组件恢复在线计算。";
      else if (failed)
        issue =
          esc(find(failed).name) +
          " 停机，每秒拒绝 " +
          esc(rate(trial.map.get(failed).input)) +
          " 个请求。方案按该组件恢复在线计算。";
      else if (isolated) issue = "有客户端未连接下游。请先为每个入口连接服务。";
      else if (top) {
        const peak = trial.map.get(top.id);
        issue =
          esc(top.name) +
          " 负载最高（" +
          pct(peak.load) +
          "），" +
          (peak.load > 1
            ? "每秒超出容量 " +
              esc(rate(peak.input - top.cap * top.count)) +
              " 个请求。"
            : "剩余容量 " + fmt(top.cap * top.count - peak.input) + " QPS。");
      } else issue = "请添加服务组件。";
      $("analysis").innerHTML = `<p>${issue}</p>
        ${
          revised.length
            ? `<div class="row"><b>建议扩容 ${revised.length} 处</b><small>每月增加 ¥${fmt(plan.cost - trial.cost)}</small></div>
        <div class="upgrades">${revised.map((n) => `<div class="row"><span>${esc(n.name)}</span><small>${find(n.id).count} → ${n.count} 实例</small></div>`).join("")}</div>`
            : traffic && !isolated && trial.clients
              ? `<small>${capped ? "已无可增加的实例。" : "在线时无需增加实例。"}</small>`
              : ""
        }
        ${capped ? '<p class="bad">有组件已达 50 实例上限，无法满足目标。请提高单实例容量。</p>' : ""}`;
      $("trial").disabled = traffic === doc.traffic;
      $("deploy").disabled = !revised.length&&!doc.nodes.some(n=>n.offline);
      $("deploy").innerHTML =
        icon("next") +
        (doc.nodes.some(n=>n.offline)?"恢复在线并应用方案":traffic === doc.traffic ? "应用扩容" : "应用流量与扩容");
    }
    reference();
    refresh();
  }
  function curve(test, failed, deploying, threshold) {
    const limit = Math.min(
        10000,
        Math.max(
          1000,
          Math.ceil((Math.max(test.traffic, doc.traffic) * 1.22) / 1000) * 1000,
        ),
      ),
      x = (q) => 40 + (q / limit) * 282,
      y = (q) => 149 - (q / limit) * 137;
    const ticks = [0, limit / 2, limit],
      points = Array.from(
        new Set([
          test.traffic,
          Math.min(threshold, limit),
          Math.min(ingressLimit(deploying, null), limit),
          ...Array.from({ length: 41 }, (_, i) => (i * limit) / 40),
        ]),
      ).sort((a, b) => a - b);
    function line(data, id, color) {
      const values = points.map(
        (traffic) => simulate({ ...data, traffic }, id).success,
      );
      const path = values.map((v, i) => x(points[i]) + "," + y(v)).join(" ");
      return `<polyline fill="none" stroke="${color}" stroke-width="2.5" points="${path}"/><circle cx="${x(test.traffic)}" cy="${y(values[points.indexOf(test.traffic)])}" r="4.3" fill="${color}" stroke="white" stroke-width="1.5"/>`;
    }
    return `<svg viewBox="0 0 345 186" role="img" aria-label="实验和方案的入口请求量与完成吞吐曲线">
      ${ticks.map((q) => `<path d="M40 ${y(q)}H322" stroke="#dae3ec"/><text x="34" y="${y(q) + 4}" text-anchor="end">${fmt(q)}</text><text x="${x(q)}" y="165" text-anchor="middle">${fmt(q)}</text>`).join("")}
      <text x="181" y="184" text-anchor="middle">入口请求量 / QPS</text>
      <path d="M40 149L322 12" stroke="#91a8bd" stroke-dasharray="4 4"/>
      <path d="M${x(test.traffic)} 12V149" stroke="#9eafbf" stroke-dasharray="2 3"/>
      ${line(deploying, null, "#13816e")}${line(test, failed, "#1d62cd")}
    </svg>`;
  }
  function renderPalette() {
    let txt = "",
      filter = $("search").value.toLowerCase().trim();
    for (const [group, ...items] of groups) {
      const content = items
        .filter((id) =>
          (types[id][0] + id + group).toLowerCase().includes(filter),
        )
        .map(
          (id) =>
            `<button class="item" data-add="${id}" draggable="true">${devices(id)}${types[id][0]}${icon("grip")}</button>`,
        )
        .join("");
      if (content) txt += "<h3>" + group + "</h3>" + content;
    }
    $("items").innerHTML = txt || '<p class="hint">没有匹配的组件。</p>';
  }
  function close() {
    document.body.className = "";
    if (dialog.open) dialog.close();
  }
  function setMode(next) {
    mode = next;
    pending = null;
    stage.setAttribute("class", mode + (portrait() ? " tall" : ""));
    all("[data-mode]").forEach((b) =>
      b.classList.toggle("active", b.dataset.mode === mode),
    );
    guide();
  }
  function guide() {
    const t = pending
      ? "选择目标组件，Esc 取消"
      : mode === "link"
        ? "先选起点，再选终点"
        : !doc.nodes.length
          ? "从组件库添加一个客户端开始设计"
          : "";
    $("guide").hidden = !t;
    $("guide").textContent = t;
  }
  function portrait() {
    return (
      board.clientWidth < 620 && board.clientHeight > board.clientWidth * 1.36
    );
  }
  function visual(n) {
    return portrait() ? { x: n.y, y: n.x * 1.33 } : n;
  }
  function bounds() {
    const xs = doc.nodes.map((n) => visual(n).x),
      ys = doc.nodes.map((n) => visual(n).y);
    if (!xs.length) return { x: 0, y: 0, w: 840, h: 600 };
    const x = Math.min(...xs) - 82,
      y = Math.min(...ys) - 86;
    return { x, y, w: Math.max(...xs) - x + 82, h: Math.max(...ys) - y + 103 };
  }
  function view() {
    $("world").setAttribute("transform", `translate(${tx} ${ty}) scale(${z})`);
    $("percent").textContent = Math.round(z * 100) + "%";
    const b = bounds(),
      s = Math.min(118 / b.w, 74 / b.h),
      x = 65 - (b.x + b.w / 2) * s,
      y = 43 - (b.y + b.h / 2) * s;
    mapScale = { x, y, s };
    $("map").innerHTML =
      doc.edges
        .map(
          (e) =>
            `<path stroke="#9cabc0" stroke-width="1" d="M${find(e.a).x * s + x} ${find(e.a).y * s + y}L${find(e.b).x * s + x} ${find(e.b).y * s + y}"/>`,
        )
        .join("") +
      doc.nodes
        .map(
          (n) =>
            `<rect x="${n.x * s + x - 4}" y="${n.y * s + y - 3}" width="8" height="6" rx="1" fill="${selected === n.id ? "#145ce5" : "#5c86b8"}"/>`,
        )
        .join("") +
      `<rect x="${x - (s * tx) / z}" y="${y - (s * ty) / z}" width="${(board.clientWidth * s) / z}" height="${(board.clientHeight * s) / z}" fill="#3176e51a" stroke="#3878d9" rx="2"/>`;
  }
  function fit() {
    const b = bounds(),
      w = board.clientWidth,
      h = board.clientHeight,
      top = innerWidth <= 750 ? 106 : 39,
      bot = innerWidth <= 750 ? 74 : 113;
    z = Math.min(1.6, (w - 22) / b.w, Math.max(90, h - top - bot) / b.h);
    tx = (w - z * b.w) / 2 - z * b.x;
    ty = top + (h - top - bot - z * b.h) / 2 - z * b.y;
    view();
  }
  function zoom(scale, x = board.clientWidth / 2, y = board.clientHeight / 2) {
    const next = clamp(scale, 0.035, 2.8);
    tx = x - ((x - tx) * next) / z;
    ty = y - ((y - ty) * next) / z;
    z = next;
    view();
  }
  function route(e) {
    if (portrait()) {
      const a = visual(find(e.a)),
        b = visual(find(e.b));
      const dir = b.y >= a.y ? 1 : -1,
        y = a.y + (dir > 0 ? 108 : -66),
        Y = b.y + (dir > 0 ? -76 : 111);
      const mid = (y + Y) / 2,
        r = Math.min(18, Math.abs(Y - y) * 0.4, Math.abs(a.x - b.x) / 2),
        d = Math.sign(b.x - a.x);
      if (Math.abs(a.y - b.y) < 205)
        return (
          "M" +
          a.x +
          " " +
          (a.y - 66) +
          "q" +
          (b.x - a.x) / 2 +
          " -90 " +
          (b.x - a.x) +
          " " +
          (b.y - a.y)
        );
      return [
        "M",
        a.x,
        y,
        "V",
        mid - dir * r,
        "Q",
        a.x,
        mid,
        a.x + d * r,
        mid,
        "H",
        b.x - d * r,
        "Q",
        b.x,
        mid,
        b.x,
        mid + dir * r,
        "V",
        Y,
      ].join(" ");
    }
    const a = find(e.a),
      b = find(e.b),
      dir = Math.sign(b.x - a.x) || 1;
    let x = a.x + dir * 65,
      y = a.y + 18,
      X = b.x - dir * 68,
      Y = b.y + 18;
    if (Math.abs(a.x - b.x) < 165) {
      const side = Math.max(a.x, b.x) + 109;
      x = a.x + 65;
      X = b.x + 68;
      return `M${x} ${y}C${side + 50} ${y} ${side + 50} ${Y} ${X} ${Y}`;
    }
    const d = Math.min(21, Math.abs(X - x) * 0.43, Math.abs(Y - y) / 2),
      mid = (x + X) / 2,
      v = Math.sign(Y - y);
    return `M${x} ${y}H${mid - d * dir}Q${mid} ${y} ${mid} ${y + v * d}V${Y - v * d}Q${mid} ${Y} ${mid + d * dir} ${Y}H${X}`;
  }
  function wires() {
    $("edges").innerHTML = doc.edges
      .map((e, i) => {
        const d = route(e),
          flow = model.flows[key(e)],
          speed = clamp(2.15 - Math.log10(flow + 1) * 0.35, 0.7, 2.15);
        return `<g class="edge ${selected === key(e) ? "selected" : ""}" data-edge="${key(e)}" role="button" tabindex="0"><title>${esc(find(e.a).name)} → ${esc(find(e.b).name)} · ${esc(rate(flow))} QPS</title><path d="${d}" stroke="transparent" stroke-width="17" fill="none"/><path class="wire" d="${d}" stroke="${flow ? "#90a9c4" : "#c8d4df"}" stroke-width="1.7" fill="none" marker-end="url(#arrow)"/>${flow && running ? `<circle r="4" fill="#1670ec" stroke="white" stroke-width="1.1"><animateMotion path="${d}" dur="${speed}s" begin="-${i * 0.34}s" repeatCount="indefinite"/></circle>` : ""}</g>`;
      })
      .join("");
  }
  function graph() {
    stage.classList.toggle("tall", portrait());
    model = simulate();
    wires();
    $("nodes").innerHTML = doc.nodes
      .map((n) => {
        const m = model.map.get(n.id),
          status = n.offline||m.load > 1 ? "#c04718" : "#175cc7",
          name = Array.from(n.name);
        return `<g class="node ${selected === n.id || pending === n.id ? "selected" : ""}" transform="translate(${visual(n).x} ${visual(n).y})" data-node="${n.id}" role="button" tabindex="0"><title>${esc(n.name)} · ${source(n) ? "流量入口" : n.offline?"已下线":"负载 " + pct(m.load)}</title><rect class="glow" x="-78" y="-80" width="156" height="178" rx="12"/>${devices(n.type).replace("<svg ", '<svg x="-72" y="-78" width="144" height="132" ')}
 <text class="label" text-anchor="middle" y="66">${esc(name.length > 8 ? name.slice(0, 7).join("") + "…" : n.name)}</text>
 <text class="value" text-anchor="middle" y="86">${n.offline?"已下线":esc(rate(m.input))+" QPS"}</text>
 ${!source(n) && n.count > 1 ? `<rect x="25" y="-53" width="37" height="22" rx="6" fill="#e6edf7" stroke="#aac3de"/><text x="43.5" y="-37" text-anchor="middle" fill="#204979" font-weight="600" font-size="13">×${n.count}</text>` : ""}
 ${m.load > 1 ? '<circle cx="-43" cy="-42" r="11" fill="#c04718"/><text fill="white" text-anchor="middle" x="-43" y="-37">!</text>' : ""}
 <g class="port" data-port="${n.id}"><circle cx="68" cy="18" r="15" fill="transparent"/><circle cx="68" cy="18" r="8" fill="white" stroke="${status}" stroke-width="2"/><path d="M64 18h8M68 14v8" stroke="${status}" stroke-width="1.5"/></g></g>`;
      })
      .join("");
    $("counts").textContent =
      doc.nodes.length + " 个组件 · " + doc.edges.length + " 条连接";
    $("project").innerHTML =
        '<span class="ellipsis">' + (forked()?"副本 · ":"") + esc(doc.title) + "</span>" + icon("down");
    $("play").innerHTML =
      icon(running ? "pause" : "play") +
      "<span>" +
      (running ? "暂停模拟" : "运行模拟") +
      "</span>";
    $("play").title = running ? "暂停模拟动画" : "播放模拟动画";
    qs('[data-act="undo"]').disabled = !undo.length;
    qs('[data-act="redo"]').disabled = !redo.length;
    guide();
    view();
  }
})();
