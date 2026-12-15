// All workspaces and commands run in the browser. A terminal command never
// evaluates arbitrary code or passes arguments to a system shell.
(() => {
  "use strict";
  const viewport = $("viewport"),
    world = $("world"),
    cards = $("cards"),
    desk = $("desktop");
  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const dimensions = {
    note: [388, 260],
    todo: [368, 270],
    term: [454, 252],
    code: [488, 314],
    link: [355, 164],
    image: [478, 326],
    pdf: [510, 563],
  };
  const labels = {
    note: "笔记",
    todo: "清单",
    term: "终端",
    code: "代码",
    link: "书签",
    image: "图片",
    pdf: "PDF",
    file: "导入文件",
    undo: "撤销删除",
  };
  const glyph = (t) => ({ image: "land", pdf: "paper", link: "up" })[t] || t;
  const wirePath = "M7 4H3v4H7ZM21 16H17V20H21ZM7 6h3q2 0 2 2v8q0 2 2 2h3";
  paths.wire = wirePath;
  function sheet(title) {
    return {
      id: uid(),
      title,
      items: [],
      edges: [],
      trash: [],
      x: 0,
      y: 0,
      z: 1,
    };
  }
  function item(type, x, y, title, props = {}) {
    const [w, h] = dimensions[type];
    return {
      id: uid(),
      type,
      x,
      y,
      title,
      w,
      h,
      text: "",
      tasks: [],
      log: [],
      ...props,
    };
  }
  function starter() {
    const b = sheet("PageRank 研习室");
    const small = innerWidth < 660;
    const a = item("note", 0, 0, "PageRank · 转移概率", {
      text: "A、B 的入度都是 1，排序会一样吗？\n\n从任意节点出发，以 0.85 的概率沿边移动，其余时间随机跳转。先推算第一轮，再点上方按钮验证。",
      lesson:"rank", w: 492, h: 398,
    });
    const code = item("code", 550, 0, "pagerank.py", {
      w: 481, h: 398,
      text: `# 与左侧图使用相同的转移规则
a = b = c = 1 / 3
d = 0.85
p = (1 - d) / 3

for step in range(20):
    a, b, c = (
        p + d * c,
        p + d * a / 2,
        p + d * (a / 2 + b)
    )
    print(step + 1, a, b, c)`,
    });
    a.pair=code.id;
    const log = item("note", 0, 456, "研究笔记.md", {
      studyJournal:true, w:492, h:270,
      text:"## 图与依赖关系\n\n- 第 1 轮 A、B 的分数分别是……\n- 如果把网页换成程序模块，边应该怎样定义？\n- 如何区分一个模块的排名和它的请求量？",
    });
    const todo = item("todo", 550, 456, "今日研习计划", {
      w: 481, h: 270,
      tasks: [
        "读 Brin 与 Page 论文第 2.1 节",
        "用 Python 验证第 20 轮排名",
        "查看 repo-lens 的模块依赖关系",
        "在机房将流量翻倍，写一份对照报告",
      ].map(text => ({ text, done:false })),
    });
    b.items = [a, code, log, todo];
    b.edges = [[a.id,code.id],[a.id,log.id],[code.id,todo.id],[log.id,todo.id]];
    if (small) {
      let y = 0;
      for (const c of b.items) {
        c.x = 0;
        c.y = y;
        c.w = 365;
        c.h += 50;
        y += c.h + 52;
      }
    }
    return b;
  }
  let state = read("canvas-v1", null);
  if (!state?.boards?.length) {
    const b = starter();
    state = { active: b.id, boards: [b] };
  }
  let b = state.boards.find((s) => s.id === state.active) || state.boards[0];
  let linked = null,
    gesture = null,
    ready = false,
    timer = 0,
    failure = false;
  const box = (id) => document.getElementById("card-" + id),
    get = (id) => b.items.find((w) => w.id === id);
  function persist() {
    clearTimeout(timer);
    const ok = write("canvas-v1", state);
    if (!ok && !failure)
      toast("本机空间不足或已禁用存储，改动暂存于本页，请及时下载");
    failure = !ok;
    $("deskState").textContent = failure
      ? "未能保存"
      : b.items.some((c) => c.temp)
        ? "附件仅本次有效"
        : "已保存到本机";
    return ok;
  }
  function save() {
    clearTimeout(timer);
    timer = setTimeout(persist, 180);
  }
  // Track only edits. Mounting a window, opening a demo or panning the canvas is silent.
  const pendingEdits=new Map();
  function flushEdit(c){
    const entry=pendingEdits.get(c);if(!entry)return;
    clearTimeout(entry.timer);pendingEdits.delete(c);
    if(c.text===entry.before||!c.text.trim()||!window.MemoryHouse?.log)return;
    const board=state.boards.find(d=>d.items.includes(c));
    if(!board||failure)return;
    try{window.MemoryHouse.log(c.type,c.title,{
      boardId:String(board.id),itemId:String(c.id),detail:board.title,text:c.text
    })}catch{}
  }
  function edit(c,text){
    if(c.text===text)return;
    const entry=pendingEdits.get(c)||{before:c.text};
    c.text=text;save();clearTimeout(entry.timer);
    entry.timer=setTimeout(()=>flushEdit(c),4000);
    pendingEdits.set(c,entry);
  }
  function flushEdits(){
    if(ready)persist();
    for(const c of pendingEdits.keys())flushEdit(c);
  }
  window.addEventListener("pagehide",flushEdits);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushEdits();
  });
  const memory = new Map(),
    urls = new Map();
  let connection;
  function transact(op, key, value) {
    const db = (connection ??= new Promise((res, rej) => {
      const req = indexedDB.open("stillroom.files", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("assets");
      req.onsuccess = () => res(req.result);
      req.onerror = req.onblocked = () => rej(Error("storage"));
    }));
    return db.then(
      (db) =>
        new Promise((res, rej) => {
          const tx = db.transaction(
              "assets",
              op === "get" ? "readonly" : "readwrite",
            ),
            table = tx.objectStore("assets");
          const request = op === "put" ? table.put(value, key) : table[op](key);
          tx.oncomplete = () => res(request.result);
          tx.onerror = tx.onabort = () => rej(Error("storage"));
        }),
    );
  }
  function forget(c) {
    if (!c.blob) return;
    if (urls.has(c.id)) URL.revokeObjectURL(urls.get(c.id));
    urls.delete(c.id);
    memory.delete(c.id);
    transact("delete", c.id).catch(() => {});
  }
  async function asset(c) {
    if (c.sample) return "room/sky/lake.png";
    if (urls.has(c.id)) return urls.get(c.id);
    const data =
      memory.get(c.id) || (await transact("get", c.id).catch(() => null));
    if (!data) return "";
    if (!urls.has(c.id)) urls.set(c.id, URL.createObjectURL(data));
    return urls.get(c.id);
  }
  function href(input) {
    try {
      const u = new URL(input);
      if (["https:", "http:"].includes(u.protocol)) return u.href;
    } catch {}
    return "";
  }
  async function download(c) {
    const file = c.type === "image" || c.type === "pdf";
    const text =
      c.type === "todo"
        ? c.tasks
            .map((t) => "[" + (t.done ? "x" : " ") + "] " + t.text)
            .join("\n")
        : c.type === "term"
          ? c.log.join("\n")
          : c.text;
    const url = file
      ? await asset(c)
      : URL.createObjectURL(
          new Blob([text], { type: "text/plain;charset=utf-8" }),
        );
    if (!url) return toast("找不到附件，请重新导入");
    const a = document.createElement("a");
    a.href = url;
    a.download =
      c.title +
      (c.title.includes(".")
        ? ""
        : file
          ? c.type === "pdf"
            ? ".pdf"
            : c.ext || ".png"
          : c.type === "note" ? ".md" : ".txt");
    document.body.append(a);
    a.click();
    a.remove();
    if (!file) setTimeout(() => URL.revokeObjectURL(url), 2500);
  }
  function view() {
    const { x, y, z } = b;
    world.style.transform =
      "translate(" + x + "px," + y + "px) scale(" + z + ")";
    viewport.style.backgroundSize = 24 * z + "px " + 24 * z + "px";
    viewport.style.backgroundPosition = x + "px " + y + "px";
    $("scale").textContent = Math.round(z * 100) + "%";
  }
  function fit(first = false) {
    if (!b.items.length) {
      Object.assign(b, { z: 1, x: 0, y: 0 });
      view();
      return;
    }
    const L = Math.min(...b.items.map((c) => c.x)),
      R = Math.max(...b.items.map((c) => c.x + c.w));
    const T = Math.min(...b.items.map((c) => c.y)),
      B = Math.max(...b.items.map((c) => c.y + c.h));
    const w = viewport.clientWidth,
      h = viewport.clientHeight - 100;
    b.z = clamp(Math.min((w - 50) / (R - L), (h - 58) / (B - T)), 0.035, 1.2);
    b.x = (w - (R + L) * b.z) / 2;
    b.y = (h - (T + B) * b.z) / 2;
    if (first && w < 660) {
      b.z = (w - 35) / 365;
      b.x = 17;
      b.y = 25;
    }
    view();
    save();
  }
  function zoom(
    v,
    x = viewport.clientWidth / 2,
    y = (viewport.clientHeight - 90) / 2,
  ) {
    const factor = clamp(v, 0.035, 2.65) / b.z;
    b.x = x - (x - b.x) * factor;
    b.y = y - (y - b.y) * factor;
    b.z *= factor;
    view();
    save();
  }
  function wires() {
    $("wires").innerHTML = b.edges
      .map(([a, d]) => {
        const A = get(a),
          D = get(d);
        if (!A || !D) return "";
        const dx = D.x + D.w / 2 - A.x - A.w / 2,
          dy = D.y + D.h / 2 - A.y - A.h / 2;
        const horizontal =
          Math.abs(dx) / (A.w + D.w) > Math.abs(dy) / (A.h + D.h);
        const x = A.x + A.w / 2 + (horizontal ? (Math.sign(dx) * A.w) / 2 : 0),
          y = A.y + A.h / 2 + (!horizontal ? (Math.sign(dy) * A.h) / 2 : 0);
        const X = D.x + D.w / 2 - (horizontal ? (Math.sign(dx) * D.w) / 2 : 0),
          Y = D.y + D.h / 2 - (!horizontal ? (Math.sign(dy) * D.h) / 2 : 0);
        const u = horizontal ? (X - x) * 0.57 : 0,
          v = !horizontal ? (Y - y) * 0.57 : 0;
        return `<path d="M${x} ${y}C${x + u} ${y + v} ${X - u} ${Y - v} ${X} ${Y}" stroke="#d3a878" stroke-width="1.7" fill="none"/><circle cx="${x}" cy="${y}" r="4.5"/><circle cx="${X}" cy="${Y}" r="4.5"/>`;
      })
      .join("");
  }
  function coord(e) {
    const r = viewport.getBoundingClientRect();
    return [(e.clientX - r.left - b.x) / b.z, (e.clientY - r.top - b.y) / b.z];
  }
  function button(k, title, g = k) {
    return `<button data-op="${k}" aria-label="${title}" title="${title}">${icon(g)}</button>`;
  }
  function geometry(c, el = box(c.id)) {
    Object.assign(el.style, {
      width: c.w + "px",
      height: c.h + "px",
      left: c.x + "px",
      top: c.y + "px",
    });
  }
  function stage() {
    $("boardTitle").textContent = b.title;
    $("emptyDesk").hidden = !!b.items.length;
    $("palette").querySelector("[data-act=undelete]").disabled =
      !b.trash.length;
    all("#cards .window").forEach((el) =>
      el.classList.toggle("hook", el.dataset.id === linked),
    );
    wires();
    save();
  }
  function mount(c) {
    const el = document.createElement("article");
    el.id = "card-" + c.id;
    el.className = "window " + c.type;
    el.dataset.id = c.id;
    el.innerHTML = `<div class="grip">${icon(glyph(c.type))}<span title="双击重命名">${esc(c.title)}</span>${c.type==="code"?button("practice","用 Typora Wars 练习","keyboard"):c.type==="pdf"?button("reader","在 PaperSpace 阅读","paper"):""}${button("rename", "重命名", "pen")}${button("download", "下载副本", "save")}${button("wire", "连接或断开窗口")}${button("remove", "删除窗口", "close")}</div><div class="body"></div><div class="resize" title="拖动调整尺寸"></div>`;
    const tools = el.querySelector(".grip span");
    if (c.type === "note" || c.type === "code") {
      tools.insertAdjacentHTML("afterend",
        (c.type === "note" ? button("markdown","Markdown 编辑与预览","eye") : "") +
        (c.labId ? button("lab","重开机房实验","bars") : "") +
        button("capsule","寄给未来的自己","mailDesk"));
    }
    if (c.sample) el.classList.add("sample");
    el.style.zIndex = ++level;
    geometry(c, el);
    cards.append(el);
    const body = el.querySelector(".body");
    if (c.type === "code" || c.type === "note") {
      const isCode = c.type === "code";
      body.innerHTML =
        (isCode ? '<pre aria-hidden="true"></pre>' : "") +
        `<textarea aria-label="${isCode ? "代码编辑器" : "编辑笔记"}" spellcheck="false" placeholder="${isCode ? "在这里编写代码" : "写下此刻的想法…"}" wrap="${isCode ? "off" : "soft"}"></textarea>`;
      const ta = body.querySelector("textarea"),
        pre = body.querySelector("pre");
      const syntax = () => {
        if (!isCode) return;
        let html = "",
          at = 0;
        const re =
          /\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\n])*"|'(?:\\.|[^'\\n])*'|\b(?:const|let|var|import|from|return|function|if|def|for|in|while|class|async|await|new|true|false|null|else|export|void|int)\b|\b\d+(?:\.\d+)?\b/g;
        for (const token of c.text.matchAll(re)) {
          const s = token[0],
            style = /^(\/\/|#)/.test(s)
              ? "comment"
              : /["']/.test(s[0])
                ? "string"
                : /^\d/.test(s)
                  ? "number"
                  : "keyword";
          html +=
            esc(c.text.slice(at, token.index)) +
            '<span class="' +
            style +
            '">' +
            esc(s) +
            "</span>";
          at = token.index + s.length;
        }
        pre.innerHTML = html + esc(c.text.slice(at)) + "\n";
      };
      if(c.lesson&&!isCode)Workshops.decorate(c,el,body,()=>b.items.find(t=>t.type==="code"&&t.id===c.pair));
      if(c.lesson==="rank"&&body.querySelector("[data-open-study]"))
        body.querySelector("[data-open-study]").innerHTML="研读讲义 "+icon("up");
      if(c.studyJournal&&!isCode){
        el.classList.add("studyJournal");
        body.insertAdjacentHTML("afterbegin",`<div class="study-links">
          <a href="https://infolab.stanford.edu/~backrub/google.html" target="_blank" rel="noopener noreferrer" title="Brin & Page · The Anatomy of a Large-Scale Hypertextual Web Search Engine">原论文 ${icon("up")}</a>
          <a href="https://github.com/ALT-s25/repo-lens" target="_blank" rel="noopener noreferrer" title="GitHub · ALT-s25 / repo-lens">repo-lens ${icon("up")}</a>
          <button data-act="server">机房实验</button>
          <button data-act="memories">记忆</button>
        </div>`);
      }
      ta.value = c.text;
      syntax();
      ta.oninput = () => {
        edit(c,ta.value);
        syntax();
      };
      if (isCode) {
        ta.onscroll = () => {
          pre.style.transform =
            "translate(" + -ta.scrollLeft + "px," + -ta.scrollTop + "px)";
        };
        ta.onkeydown = (e) => {
          if (e.key === "Tab" && !e.shiftKey) {
            e.preventDefault();
            ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end");
            ta.oninput();
          }
        };
      }
    } else if (c.type === "todo") {
      function render() {
        const count = c.tasks.filter((x) => x.done).length;
        body.innerHTML = `<div class="progress"><div><b style="width:${(count / Math.max(1, c.tasks.length)) * 100}%"></b></div>${count} / ${c.tasks.length}</div><div class="rows">${c.tasks.map((t) => `<div class="task"><input aria-label="完成任务" type="checkbox" ${t.done ? "checked" : ""}><input aria-label="任务名称" value="${esc(t.text)}"><button type="button" title="为此任务开始专注" aria-label="为此任务开始专注" data-plan>${icon("timer")}</button><button title="移除此项" aria-label="移除此项">${icon("close")}</button></div>`).join("")}</div><form>${icon("plus")}<input aria-label="新任务" placeholder="添加一项任务" maxlength="500"><button aria-label="添加任务">${icon("run")}</button></form>`;
        body.querySelectorAll(".task").forEach((row, i) => {
          const [check, name] = row.querySelectorAll("input");
          check.onchange = () => {
            c.tasks[i].done = check.checked;
            const top = row.parentNode.scrollTop;
            render();
            body.querySelector(".rows").scrollTop = top;
            save();
          };
          name.oninput = () => {
            c.tasks[i].text = name.value;
            save();
          };
          row.querySelector("[data-plan]").onclick = () => {
            const t=c.tasks[i];if(t.done)return toast("这项任务已完成");
            if(!t.text.trim())return toast("先为任务填写名称");
            t.id ||= uid();persist();
            Sessions.startTask({id:t.id,board:b.id,card:c.id,text:t.text});
          };
          row.querySelector("button:last-child").onclick = () => {
            c.tasks.splice(i, 1);
            render();
            save();
          };
        });
        body.querySelector("form").onsubmit = (e) => {
          e.preventDefault();
          const text = e.target.querySelector("input").value.trim();
          if (!text) return;
          c.tasks.push({ text, done: false });
          render();
          body.querySelector("form input").focus();
          body.querySelector(".rows").scrollTop = 1e6;
          save();
        };
      }
      render();
    } else if (c.type === "link") {
      body.innerHTML = `<a target="_blank" rel="noopener noreferrer" href="${esc(href(c.text))}"><b>${esc(new URL(c.text).hostname)}</b>${icon("up")}</a><button data-op="url">编辑网址</button>`;
    } else if (c.type === "term") terminal(c, body);
    else {
      body.textContent = "正在读取附件…";
      asset(c).then((url) => {
        if (!url) {
          body.textContent = "未找到附件，请重新导入本机文件。";
          return;
        }
        body.innerHTML =
          c.type === "pdf"
            ? `<iframe title="${esc(c.title)}" src="${url}"></iframe>`
            : `<img draggable="false" alt="${esc(c.title)}" src="${url}">`;
        const img = body.querySelector("img");
        if (img) {
          img.onerror = () => (body.textContent = "无法显示此图片");
          img.ondblclick = () =>
            modal(c.title, `<img style="width:100%" src="${url}">`);
        }
      });
    }
  }
  function reveal(c) {
    b.z = Math.min(
      1,
      (viewport.clientWidth - 28) / c.w,
      (viewport.clientHeight - 110) / c.h,
    );
    b.x = viewport.clientWidth / 2 - (c.x + c.w / 2) * b.z;
    b.y = (viewport.clientHeight - 80) / 2 - (c.y + c.h / 2) * b.z;
    box(c.id).style.zIndex = ++level;
    view();
    save();
  }
  // Keep the remembered pan/zoom until the desktop changes between phone and desktop layouts.
  function resizeDesktop(){
    const w=viewport.clientWidth;
    if(!ready||!w||desk.hidden)return;
    const before=b.viewportWidth;
    b.viewportWidth=w;
    if(before&&(before<660)!==(w<660)&&b.items.length){
      if(w<660){
        const origin=(before/2-b.x)/b.z;
        const nearest=b.items.reduce((a,c)=>Math.abs(a.x+a.w/2-origin)<=Math.abs(c.x+c.w/2-origin)?a:c);
        reveal(nearest);
      }else fit();
    }
    if(before!==w)save();
  }
  new ResizeObserver(resizeDesktop).observe(viewport);
  function add(type, props = {}, pos = null, target = b) {
    const c = item(type, 0, 0, props.title || labels[type], props);
    if (viewport.clientWidth < 620)
      c.w = Math.max(290, Math.min(c.w, viewport.clientWidth - 38));
    if (pos) {
      c.x = pos[0] - c.w / 2;
      c.y = pos[1] - 24;
    } else {
      if (target.z < 0.72) zoom(0.95);
      c.x = (viewport.clientWidth / 2 - target.x) / target.z - c.w / 2;
      c.y = ((viewport.clientHeight - 90) / 2 - target.y) / target.z - c.h / 2;
      for (
        let i = 0;
        i < 8 &&
        target.items.some(
          (d) => Math.abs(c.x - d.x) < 21 && Math.abs(c.y - d.y) < 21,
        );
        i++
      ) {
        c.x += 30;
        c.y += 23;
      }
    }
    target.items.push(c);
    if (target === b) {
      mount(c);
      stage();
      if (!pos && target.z * c.w > viewport.clientWidth - 20) reveal(c);
      if (!pos && type !== "image" && type !== "pdf")
        box(c.id)
          .querySelector("textarea,form input")
          ?.focus({ preventScroll: true });
    }
    persist();
    return c;
  }
  function terminal(c, body) {
    body.innerHTML =
      '<pre></pre><form><span>❯</span><input placeholder="输入 help 查看命令" aria-label="模拟终端" spellcheck="false" autocomplete="off"></form>';
    const history = [],
      t = body.querySelector("input"),
      out = body.querySelector("pre");
    let index = 0;
    const paint = () => {
      out.textContent = ["Stillroom · 本地模拟终端", ...c.log].join("\n");
      out.scrollTop = out.scrollHeight;
    };
    paint();
    t.onkeydown = (e) => {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        index = clamp(
          index + (e.key === "ArrowUp" ? -1 : 1),
          0,
          history.length,
        );
        t.value = history[index] || "";
      }
    };
    t.form.onsubmit = (e) => {
      e.preventDefault();
      const line = t.value.trim();
      if (!line) return;
      t.value = "";
      history.push(line);
      index = history.length;
      const [cmd, ...parts] = line.split(/\s+/),
        arg = parts.join(" ");
      const list = b.items.slice(),
        obj = list[Number(arg) - 1] || list.find((d) => d.title === arg);
      c.log.push("❯ " + line);
      let result = "";
      switch (cmd) {
        case "help":
          result =
            "ls 列出窗口   cat 编号  查看内容\nopen 编号  定位窗口\nnote 内容  新建笔记\ndate 当前时间   echo 文本   clear 清屏";
          break;
        case "ls":
          result = list.map((d, i) => i + 1 + "  " + d.title).join("\n");
          break;
        case "date":
          result = new Date().toLocaleString("zh-CN");
          break;
        case "echo":
          result = arg;
          break;
        case "clear":
          c.log = [];
          break;
        case "note":
          add("note", { text: arg });
          result = "已创建笔记";
          break;
        case "open":
          if (obj) reveal(obj);
          else result = "请先用 ls 查看窗口编号";
          break;
        case "cat":
          result = !obj
            ? "请先用 ls 查看窗口编号"
            : obj.type === "todo"
              ? obj.tasks.map((v) => (v.done ? "✓ " : "· ") + v.text).join("\n")
              : obj.text || "没有文字内容";
          break;
        default:
          result = "没有此命令。输入 help 查看模拟终端的命令。";
      }
      if (result) c.log.push(result.slice(0, 5000));
      c.log = c.log.slice(-60);
      save();
      paint();
    };
  }
  function field(title, value, fn, url = false) {
    modal(
      title,
      `<form id="deskForm"><label>${url ? "网址（http 或 https）" : "名称"}<input maxlength="${url ? 2048 : 80}" required value="${esc(value)}"></label><button class="wide">确定</button></form>`,
    );
    const el = $("deskForm").querySelector("input");
    el.select();
    el.oninput = () => el.setCustomValidity("");
    el.form.onsubmit = (e) => {
      e.preventDefault();
      const v = url ? href(el.value) : el.value.trim();
      if (!v) {
        el.setCustomValidity(url ? "请输入完整的网页地址" : "请填写名称");
        el.reportValidity();
        return;
      }
      dismiss();
      fn(v);
      save();
    };
  }
  function boards() {
    modal(
      "工作区",
      state.boards
        .map(
          (d) =>
            `<div class="deskRow"><button class="listItem" data-board="${d.id}">${icon(d === b ? "check" : "desk")}<span>${esc(d.title)}</span><small>${d.items.length} 个窗口</small></button>${button("renameBoard", "重命名", "pen")}${state.boards.length > 1 ? button("dropBoard", "删除工作区", "close") : ""}</div>`,
        )
        .join("") +
        '<button class="wide" id="newBoard">' +
        icon("plus") +
        "新建工作区</button><button id='studyStarter' class='studyInvite'>"+icon("note")+" 新建 PageRank 研习室</button><button data-act='workshops' class='studyInvite'>"+icon("code")+" 从计算机练习开始</button>" +
        '<div class="bundleRow"><button id="backupBoard">'+icon("save")+'备份当前桌面</button><button id="loadBoard">'+icon("file")+'导入备份</button></div>',
    );
    $("studyStarter").onclick=()=>{
      const next=starter(),base=next.title;let suffix=2;
      while(state.boards.some(s=>s.title===next.title))next.title=base+" "+suffix++;
      state.boards.push(next);switchTo(next);fit(true);persist();
    };
    $("newBoard").onclick = () =>
      field("新建工作区", "新桌面", (title) => {
        const d = sheet(title);
        state.boards.push(d);
        switchTo(d);
      });
    all(".deskRow").forEach((el, i) => {
      const d = state.boards[i];
      el.firstElementChild.onclick = () => switchTo(d);
      el.querySelector("[data-op=renameBoard]").onclick = () =>
        field("重命名桌面", d.title, (title) => {
          d.title = title;
          stage();
        });
      const del = el.querySelector("[data-op=dropBoard]");
      if (del)
        del.onclick = () => {
          modal(
            "删除工作区",
            `<p>删除「${esc(d.title)}」以及其中的所有窗口和附件？此操作无法撤销。</p><button class="wide" id="confirmDelete">确认删除</button>`,
          );
          $("confirmDelete").onclick = () => {
            state.boards.splice(i, 1);
            switchTo(d === b ? state.boards[0] : b);
            d.items.concat(d.trash.map((t) => t.c)).forEach(forget);
          };
        };
    });
    Archivist.bind({state,b,item,sheet,uid,transact,memory,href,switchTo,fit,forget,persist});
  }
  function switchTo(d) {
    dismiss();
    b = d;
    state.active = d.id;
    linked = null;
    cards.replaceChildren();
    b.items.forEach(mount);
    workbench.paint();
    resizeDesktop();
    stage();
    view();
    persist();
  }
  function hook(c) {
    if (!linked) {
      linked = c.id;
      toast("再点另一个窗口的链条即可连接或断开");
    } else {
      if (linked !== c.id) {
        const i = b.edges.findIndex(
          (e) => e.includes(linked) && e.includes(c.id),
        );
        if (i >= 0) b.edges.splice(i, 1);
        else b.edges.push([linked, c.id]);
      }
      linked = null;
    }
    stage();
  }
  function rename(c) {
    field("重命名窗口", c.title, (v) => {
      c.title = v;
      box(c.id).querySelector(".grip span").textContent = v;
    });
  }
  function erase(c, board = b, quiet = false) {
    board.trash.push({ c, edges: board.edges.filter((e) => e.includes(c.id)) });
    if (board.trash.length > 12) forget(board.trash.shift().c);
    board.items = board.items.filter((i) => i !== c);
    board.edges = board.edges.filter((e) => !e.includes(c.id));
    if (board === b) {
      box(c.id)?.remove();
      linked = null;
      stage();
      if(board.wallpaper===c.id)workbench.paint();
    }
    persist();
    if(!quiet)toast("已移入最近删除，可在底部工具栏撤销");
  }
  function restore(board, index, open = false) {
    const [t] = board.trash.splice(index, 1);
    if (!t) return;
    board.items.push(t.c);
    for (const edge of t.edges) {
      const missing=edge.find(id=>!board.items.some(c=>c.id===id));
      if(!missing)board.edges.push(edge);
      else board.trash.find(row=>row.c.id===missing)?.edges.push(edge);
    }
    if (board === b) {
      mount(t.c);
      stage();
      if(board.wallpaper===t.c.id)workbench.paint();
      if(open)reveal(t.c);
    }
    persist();
  }
  function undo() {
    restore(b, -1, true);
  }
  cards.onclick = async(e) => {
    const op = e.target.closest("[data-op]")?.dataset.op;
    if (!op) return;
    const c = get(e.target.closest(".window").dataset.id);
    if (op === "markdown") return workbench.markdown(c);
    if (op === "lab") return window.LabBook.open(c.labId);
    if (op === "capsule") return workbench.send(c);
    if(op==="practice"){
      const input=box(c.id).querySelector("textarea");
      const snippet=c.text.slice(input.selectionStart,input.selectionEnd)||c.text;
      if(!snippet.trim())return toast("请先输入一段代码");
      persist();launchTool("typora",{kind:"stillroom.code",title:c.title,text:snippet});
    }
    if(op==="reader"){
      const blob=memory.get(c.id)||await transact("get",c.id).catch(()=>null);
      if(!blob)return toast("找不到附件，请重新导入");
      const file=new File([blob],c.title.replace(/(?:\.pdf)?$/i,".pdf"),{type:"application/pdf"});
      persist();launchTool("papers",{kind:"stillroom.pdf",file});
    }
    if (op === "rename") rename(c);
    if (op === "download") download(c);
    if (op === "wire") hook(c);
    if (op === "remove") erase(c);
    if (op === "url")
      field(
        "修改书签",
        c.text,
        (v) => {
          c.text = v;
          box(c.id).remove();
          mount(c);
        },
        true,
      );
  };
  viewport.ondblclick = (e) => {
    if (e.target.closest("button,a")) return;
    const w = e.target.closest(".window");
    if (!w) add("note", {}, coord(e));
    else if (e.target.closest(".grip")) rename(get(w.dataset.id));
  };
  const points = new Map();
  viewport.onpointerdown = (e) => {
    if (e.button !== 0) return;
    const w = e.target.closest(".window");
    if (w) {
      w.style.zIndex = ++level;
    }
    if (
      e.target.closest("button,a,textarea,input,iframe") ||
      (w && !e.target.closest(".grip,.resize"))
    )
      return;
    e.preventDefault();
    document.activeElement?.blur();
    (e.target.closest(".grip,.resize") || viewport).setPointerCapture(
      e.pointerId,
    );
    points.set(e.pointerId, [e.clientX, e.clientY]);
    if (points.size > 1) {
      gesture = null;
      return;
    }
    const c = w ? get(w.dataset.id) : null;
    gesture = {
      c,
      x: e.clientX,
      y: e.clientY,
      start: { ...(c || b) },
      size: !!e.target.closest(".resize"),
    };
  };
  let level = 1;
  viewport.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    if (points.size >= 2) {
      const measure = () => {
        const [[x, y], [a, d]] = [...points.values()];
        return [
          Math.hypot(a - x, d - y),
          (a + x) / 2,
          (d + y) / 2 - viewport.getBoundingClientRect().top,
        ];
      };
      const [dist, x, y] = measure();
      points.set(e.pointerId, [e.clientX, e.clientY]);
      const [next, u, v] = measure();
      if (dist) {
        b.x += u - x;
        b.y += v - y;
        zoom((b.z * next) / dist, u, v);
      }
      return;
    }
    if (!gesture) return;
    const { x, y, c, start, size } = gesture,
      dx = e.clientX - x,
      dy = e.clientY - y;
    if (!c) {
      b.x = start.x + dx;
      b.y = start.y + dy;
      view();
    } else {
      if (size) {
        c.w = clamp(start.w + dx / b.z, 295, 2400);
        c.h = clamp(start.h + dy / b.z, c.lesson?345:140, 1800);
      } else {
        c.x = start.x + dx / b.z;
        c.y = start.y + dy / b.z;
      }
      geometry(c);
      wires();
    }
    save();
  };
  viewport.onpointerup = viewport.onpointercancel = (e) => {
    points.delete(e.pointerId);
    gesture = null;
  };
  viewport.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey && e.target.closest(".window")) return;
      e.preventDefault();
      zoom(
        b.z * Math.exp(-clamp(e.deltaY, -160, 160) * 0.0018),
        e.clientX,
        e.clientY - viewport.getBoundingClientRect().top,
      );
    },
    { passive: false },
  );
  async function importFiles(files, pos) {
    const target = b;
    for (const [i, f] of [...files].entries()) {
      const loc = pos ? [pos[0] + i * 28, pos[1] + i * 32] : null;
      try {
        const ext = f.name.split(".").at(-1).toLowerCase();
        const pdf = ext === "pdf" || f.type === "application/pdf",
          image = f.type.startsWith("image/");
        if (pdf || image) {
          if (f.size > 40 * 1024 * 1024) throw Error("单个附件上限为 40 MB");
          const data = new Blob([f], {
            type: pdf ? "application/pdf" : f.type,
          });
          const id = uid(),
            props = { id, blob: true, title: f.name, ext: "." + ext };
          try {
            await transact("put", id, data);
          } catch {
            memory.set(id, data);
            props.temp = true;
            toast("此附件仅当前页面可用，请保留原件");
          }
          add(pdf ? "pdf" : "image", props, loc, target);
        } else {
          if (f.size > 400000) throw Error("文本文件上限为 400 KB");
          const code =
            /^(?:[mc]?[jt]sx?|py|rb|go|css|rs|html?|json|xml|sql|java|php|c|cs|cpp|h|sh|yml|yaml|swift|vue|kt)$/.test(
              ext,
            );
          if (
            !code &&
            !/^(?:md|markdown|txt|csv|log)$/.test(ext) &&
            !f.type.startsWith("text/")
          )
            throw Error("支持图片、PDF、文本与代码文件");
          add(
            code ? "code" : "note",
            { title: f.name, text: await f.text() },
            loc,
            target,
          );
        }
      } catch (err) {
        toast(err.message);
      }
    }
  }
  viewport.ondragover = (e) => e.preventDefault();
  viewport.ondrop = (e) => {
    e.preventDefault();
    importFiles(e.dataTransfer.files, coord(e));
  };
  $("files").onchange = (e) => {
    importFiles(e.target.files);
    e.target.value = "";
  };
  Object.assign(actions, {
    boards,
    undelete: undo,
    fit: () => fit(),
    bigger: () => zoom(b.z * 1.2),
    smaller: () => zoom(b.z / 1.2),
  });
  for (const type of ["note", "code", "term", "todo"])
    actions["make" + type] = () => add(type);
  actions.makelink = () =>
    field(
      "添加书签",
      "https://",
      (url) => add("link", { title: new URL(url).hostname, text: url }),
      true,
    );
  actions.makefile = () => $("files").click();
  $("palette").innerHTML = [
    "note",
    "todo",
    "code",
    "term",
    "link",
    "file",
    "undo",
  ]
    .map(
      (t) =>
        `<button data-act="${t === "undo" ? "undelete" : "make" + t}" title="${labels[t]}" aria-label="${labels[t]}">${icon(glyph(t))}<span>${labels[t]}</span></button>`,
    )
    .join("");
  $("palette").querySelector("[data-act=makelink]").innerHTML =
    icon("link") + "<span>书签</span>";
  viewport.insertAdjacentHTML(
    "beforeend",
    '<div id="emptyDesk" hidden>双击空白处新建笔记，或拖入文件</div>',
  );
  desk.insertAdjacentHTML("beforeend", '<span id="deskState"></span>');
  document.addEventListener(
    "keydown",
    (e) => {
      if (isRoom || $("panel").open) return;
      if (e.key === "Escape" && linked) {
        linked = null;
        stage();
        e.stopImmediatePropagation();
        return;
      }
      if (e.target.matches("textarea,input")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    },
    true,
  );

  function locate(board,card){
    dismiss();
    if($("desktop").hidden)actions.desktop();
    if(board!==b)switchTo(board);
    if(!card){fit();return}
    reveal(card);
    const el=box(card.id);el.classList.add("found");setTimeout(()=>el.classList.remove("found"),1450);
  }
  function search(){
    const pool=state.boards.flatMap(board=>[
      {board,kind:'desk',title:board.title,info:`工作区 · ${board.items.length} 个窗口`,text:''},
      ...board.items.map(c=>({
        board,card:c,kind:glyph(c.type),title:c.title,info:`${board.title} / ${labels[c.type]}`,
        text:c.type==='todo'?c.tasks.map(t=>t.text).join(' '):c.type==='term'?c.log.join(' '):c.text
      }))
    ]);
    modal('查找桌面内容',`<div class="searchField">${icon('search')}<input autofocus id="locateInput" autocomplete="off" placeholder="搜索工作区、窗口、正文或任务" aria-label="搜索所有桌面"></div><div id="locateResults" role="listbox"></div><div class="keytips"><span id="foundCount"></span><span>↑ ↓ 选择　Enter 打开</span></div>`,'search');
    const input=$("locateInput"),results=$("locateResults");
    let found=[],idx=0;
    function open(i){if(found[i])locate(found[i].board,found[i].card)}
    function move(i){
     idx=i;[...results.children].forEach((btn,n)=>btn.setAttribute("aria-selected",n===i?'true':'false'));
     results.children[i]?.scrollIntoView({block:"nearest"});
    }
    function draw(){
      const q=input.value.trim().toLowerCase();
      const rank=x=>!q?Number(x.board!==b):x.title.toLowerCase().includes(q)?0:x.text.toLowerCase().includes(q)?1:x.info.toLowerCase().includes(q)?2:3;
      found=pool.map(row=>[row,rank(row)]).filter(x=>x[1]<3).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
      $("foundCount").textContent=found.length+" 项";
      results.innerHTML=found.map(({title,text,kind,info},i)=>{
        const n=q?text.toLowerCase().indexOf(q):-1;
        if(n>=0)info+=" · "+(n>12?'…':'')+text.slice(Math.max(0,n-12),n+40);
        return `<button role="option" data-hit="${i}" class="listItem">${icon(kind)}<span><strong>${esc(title)}</strong><small>${esc(info)}</small></span>${icon('run')}</button>`;
      }).join("")||'<p class="muted">没有匹配的内容，换个词试试。</p>';
      results.scrollTop=0;move(0);
    }
    results.onclick=e=>{const el=e.target.closest('[data-hit]');if(el)open(+el.dataset.hit)};
    input.oninput=draw;
    input.onkeydown=e=>{
      if(e.isComposing||!found.length)return;
      if(e.key==='Enter'){e.preventDefault();open(idx)}
      if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();move((idx+(e.key==='ArrowDown'?1:-1)+found.length)%found.length)}
    };
    draw();input.focus()
  }
  actions.search=search;
  const workbench=StillroomWorkbench({
    state, active:()=>b, labels, glyph, asset, erase, restore, locate, download, persist, edit,
    update(c){
      const el=box(c.id);
      if(el){
        el.querySelector(".grip span").textContent=c.title;
        if(c.type==="note")el.querySelector("textarea").value=c.text;
      }
      save();
    },
    create(){
      const c=add("note",{title:"未命名.md",w:450,h:322});
      return c;
    },
    importFiles,
  });
  actions.finder=workbench.finder;
  actions.wallpaper=workbench.wallpaper;
  window.StudyDesk={
    note(title,text,options={}){
      const entering=desk.hidden;
      if(entering)actions.desktop();else dismiss();
      const name=String(title||"未命名.md").slice(0,80);
      const labId=typeof options.labId==="string"&&/^[a-z0-9-]{8,48}$/.test(options.labId)?options.labId:undefined;
      const c=add("note",{title:name,w:545,h:462,labId});
      edit(c,String(text??""));persist();reveal(c);
      const board=b;
      const open=()=>{if(!desk.hidden&&board===b&&get(c.id))workbench.markdown(c)};
      if(entering)window.addEventListener("hashchange",open,{once:true});
      else open();
      return {boardId:String(b.id),itemId:String(c.id)};
    },
    open(boardId,itemId){
      const board=state.boards.find(s=>s.id===String(boardId));
      const card=board?.items.find(s=>s.id===String(itemId));
      if(!board||(itemId&&!card))return false;
      locate(board,card);return true;
    },
    flush:flushEdits
  };
  actions.workshops=()=>Workshops.gallery(plan=>{
    if($('desktop').hidden)actions.desktop();
    const next=sheet(plan.title);let n=2;
    while(state.boards.some(board=>board.title===next.title))next.title=plan.title+" "+n++;
    Workshops.build(next,plan,item);
    state.boards.push(next);switchTo(next);fit(true);persist()
  });
  document.addEventListener('keydown',e=>{
    if(!e.altKey&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!clean&&!$('panel').open&&$('toolView').hidden){
      e.preventDefault();search()
    }
  });
  window.deskTools={
    complete(task){
      const board=state.boards.find(s=>s.id===task.board);
      const c=board?.items.find(s=>s.id===task.card);
      const t=c?.tasks.find(s=>s.id===task.id&&s.text===task.text);
      if(!t)return false;
      t.done=true;
      if(board===b&&ready){box(c.id)?.remove();mount(c)}
      persist();return true;
    },
    async photo(file){
      actions.desktop();
      const board=b;
      await importFiles([file]);
      if(board===b)reveal(b.items.at(-1));
    }
  };
  window.openDesktop = function () {
    if (ready) {
      view();
      return;
    }
    const first = !read("canvas-v1", null);
    ready = true;
    switchTo(b);
    if (first) fit(true);
  };
})();
routeRoom();
