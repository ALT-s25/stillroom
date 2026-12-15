// A .stillroom file has a 16-byte prefix (8-byte magic, UTF-8 JSON length,
// JSON CRC32, little endian), its manifest, then the original attachment
// bytes in window order. CRCs detect corruption, not authorship.
const Archivist = (() => {
  "use strict";
  const magic = "SRDESK01",
    prefix = 16,
    MiB = 1024 * 1024;
  const headerLimit = 16 * MiB,
    fileLimit = 40 * MiB;
  const maxBytes = 1024 * MiB;
  const kinds = new Set([
    "note",
    "code",
    "todo",
    "term",
    "image",
    "pdf",
    "link",
  ]);
  const encoder = new TextEncoder();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const invalid = "备份内容不完整或格式不正确。请检查原文件。";
  const quota =
    "本机空间不足或浏览器禁止存储。请保留备份，释放空间或允许本地存储后重试。";

  class ArchiveError extends Error {}
  function ensure(ok, message = invalid) {
    if (!ok) throw new ArchiveError(message);
  }
  function text(s, max = headerLimit) {
    ensure(typeof s === "string" && s.length <= max);
    return s;
  }
  function name(s, max = 512) {
    const value = text(s, max)
      .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, " ")
      .trim();
    ensure(value.length > 0);
    return value;
  }
  function array(list, limit) {
    ensure(Array.isArray(list));
    ensure(list.length <= limit, "项目数量超出工作区备份上限。");
    return list;
  }
  function number(v, min, max) {
    ensure(Number.isFinite(v) && v >= min && v <= max);
    return v;
  }
  const size = (n) =>
    n >= MiB ? (n / MiB).toFixed(1) + " MB" : Math.ceil(n / 1024) + " KB";
  const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let i = 0; i < 8; i++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1;
    return n;
  });
  function crc(bytes, last = 0) {
    let value = last ^ -1;
    for (let i = 0; i < bytes.length; i++)
      value = crcTable[(value ^ bytes[i]) & 255] ^ (value >>> 8);
    return (value ^ -1) >>> 0;
  }
  async function checksum(blob, progress) {
    // Slice as we go. Large binary attachments never become JSON/base64.
    let value = 0;
    for (let start = 0; start < blob.size; start += MiB) {
      progress(start / blob.size);
      const chunk = await blob.slice(start, start + MiB).arrayBuffer();
      if (!start && blob.type === "application/pdf") {
        const signature = String.fromCharCode(
          ...new Uint8Array(chunk, 0, Math.min(1024, chunk.byteLength)),
        );
        ensure(
          signature.includes("%PDF-"),
          "有附件缺少 PDF 文件头，请检查原文件。",
        );
      }
      value = crc(new Uint8Array(chunk), value);
    }
    progress(1);
    return value;
  }

  // Only live windows from this workspace are exported. In particular,
  // the undo stack, other boards and temporary blob URLs stay local.
  function snapshot(b) {
    const items = b.items.map((c) => {
      const { id, type, x, y, w, h, title } = c;
      const row = { id, type, x, y, w, h, title };
      if (type === "term") row.log = c.log.slice();
      else if (type === "todo")
        row.tasks = c.tasks.map(({ text, done }) => ({ text, done }));
      else if (type === "image" || type === "pdf") {
        if (c.sample) row.sample = true;
        else row.ext = c.ext;
      } else row.text = c.text;
      if(c.type==='note'&&['rank','load','bound'].includes(c.lesson)) {row.lesson=c.lesson;if(c.pair)row.pair=c.pair;}
      if(c.type==='note'&&c.studyJournal===true) row.studyJournal=true;
      if(c.type==='note'&&c.labId)row.labId=c.labId;
      return row;
    });
    return {
      title: b.title,
      created: new Date().toISOString(),
      view: {
        x: b.x,
        y: b.y,
        z: b.z,
        width: $("viewport").clientWidth,
        height: $("viewport").clientHeight,
      },
      items,
      edges: b.edges.map((edge) => edge.slice()),
    };
  }

  // Import is an allowlist reconstruction. No untrusted object is spread
  // onto a card and no URL from the file is used as an attachment source.
  function rebuild(data, ctx) {
    ensure(data && typeof data === "object");
    const board = ctx.sheet(name(data.title, 80)),
      ids = new Map(),
      files = [];
    const used = new Set(ctx.memory.keys());
    for (const b of ctx.state.boards) {
      used.add(b.id);
      for (const c of b.items) used.add(c.id);
      for (const t of b.trash) used.add(t.c.id);
    }
    function assignFreshId(obj) {
      while (used.has(obj.id)) obj.id = ctx.uid();
      used.add(obj.id);
    }
    assignFreshId(board);
    let tasks = 0,
      bytes = 0;
    for (const row of array(data.items, 600)) {
      ensure(row && kinds.has(row.type));
      ensure(text(row.id, 128) && !ids.has(row.id));
      const c = ctx.item(
        row.type,
        number(row.x, -1e7, 1e7),
        number(row.y, -1e7, 1e7),
        name(row.title),
      );
      assignFreshId(c);
      ids.set(row.id, c.id);
      c.w = number(row.w, 280, 2400);
      c.h = number(row.h, 140, 1800);
      switch (c.type) {
        case "note":
        case "code":
          c.text = text(row.text);
          if(c.type==='note'&&['rank','load','bound'].includes(row.lesson)) {c.lesson=row.lesson;if(typeof row.pair==='string') c.pair=row.pair;}
          if(c.type==='note'&&row.studyJournal===true)c.studyJournal=true;
          if(c.type==='note'&&typeof row.labId==='string'&&/^[a-z0-9-]{8,48}$/.test(row.labId))c.labId=row.labId;
          break;
        case "term":
          c.log = array(row.log, 60).map((s) => text(s));
          break;
        case "todo":
          tasks += array(row.tasks, 10000).length;
          ensure(tasks <= 10000, "清单项目总数超过 10,000 条。");
          c.tasks = row.tasks.map((t) => {
            ensure(t && typeof t.done === "boolean");
            return { text: text(t.text), done: t.done };
          });
          break;
        case "link":
          c.text = ctx.href(text(row.text, 32768));
          ensure(c.text, "备份中含有无效书签。仅支持 HTTP 和 HTTPS。");
          break;
        case "pdf":
        case "image": {
          const file = row.file;
          ensure(
            file &&
              Number.isInteger(file.size) &&
              file.size > 0 &&
              file.size <= fileLimit,
            "每个附件须为非空文件且不超过 40 MB。",
          );
          ensure(
            Number.isInteger(file.crc) &&
              file.crc >= 0 &&
              file.crc <= 0xffffffff,
          );
          const type = text(file.type, 80);
          ensure(
            c.type === "pdf"
              ? type === "application/pdf"
              : /^image\/[a-z0-9][a-z0-9.+-]*$/.test(type),
            "备份中含有不支持的附件类型。",
          );
          bytes += file.size;
          ensure(
            bytes <= maxBytes,
            "附件总量超过 1 GB，请将大文件分到不同工作区。",
          );
          c.blob = true;
          const validExt =
            /^\.(png|jpe?g|jfif|gif|webp|bmp|avif|ico|svg|heic|heif|tiff?|apng|jxl)$/i;
          const ext =
            typeof row.ext === "string" && validExt.test(row.ext)
              ? row.ext
              : ".png";
          c.ext = c.type === "pdf" ? ".pdf" : ext;
          if (
            c.title.includes(".") &&
            !(c.type === "pdf" ? /\.pdf$/i : validExt).test(
              c.title.slice(c.title.lastIndexOf(".")),
            )
          )
            c.title += c.ext;
          files.push({ c, type, size: file.size, crc: file.crc });
          break;
        }
      }
      board.items.push(c);
    }
    const pairs = new Set();
    for(const c of board.items)if(c.pair)c.pair=ids.get(c.pair);
    for (const edge of array(data.edges, 15000)) {
      ensure(Array.isArray(edge) && edge.length === 2);
      const [a, b] = edge.map((id) => ids.get(id));
      ensure(a && b && a !== b);
      const key = [a, b].sort().join(":");
      ensure(!pairs.has(key));
      pairs.add(key);
      board.edges.push([a, b]);
    }
    const view = data.view;
    const keepView =
      view &&
      view.width === $("viewport").clientWidth &&
      view.height === $("viewport").clientHeight;
    if (keepView) {
      board.x = number(view.x, -1e8, 1e8);
      board.y = number(view.y, -1e8, 1e8);
      board.z = number(view.z, 0.01, 3);
    }
    return { board, files, bytes, keepView };
  }
  function starterImage() {
    // The 3D room bundles byte-identical sky PNGs, so even the original
    // sample image can travel offline without a file:// fetch.
    const url = window.SKIES?.[2];
    ensure(
      url?.startsWith("data:image/png;base64,"),
      "请等待湖景图片加载完成后重试。",
    );
    const raw = atob(url.slice(url.indexOf(",") + 1));
    const data = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
    return new Blob([data], { type: "image/png" });
  }
  async function pack(ctx, progress) {
    const doc = snapshot(ctx.b);
    const records = doc.items.filter(
      (c) => c.type === "pdf" || c.type === "image",
    );
    const parts = [];
    for (const [i, row] of records.entries()) {
      progress("读取附件", i, records.length);
      const blob = row.sample
        ? starterImage()
        : ctx.memory.get(row.id) ||
          (await ctx.transact("get", row.id).catch(() => null));
      delete row.sample;
      ensure(
        blob instanceof Blob,
        "未能读取「" +
          row.title +
          "」。请确认原附件仍在本机，重新导入后再备份。",
      );
      ensure(blob.size <= fileLimit, "单个附件不能超过 40 MB。");
      row.file = {
        type: blob.type,
        size: blob.size,
        crc: await checksum(blob, (f) =>
          progress("打包附件", i + f, records.length),
        ),
      };
      parts.push(blob);
    }
    // Refuse to create a backup we would not be able to restore later.
    rebuild(doc, ctx);
    const json = encoder.encode(JSON.stringify(doc));
    ensure(
      json.length <= headerLimit,
      "工作区文字与布局超过 16 MB。请分到不同工作区后再备份。",
    );
    const head = new Uint8Array(prefix),
      view = new DataView(head.buffer);
    head.set(encoder.encode(magic));
    view.setUint32(8, json.length, true);
    view.setUint32(12, crc(json), true);
    const file = new Blob([head, json, ...parts], {
      type: "application/octet-stream",
    });
    const title = doc.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_");
    const local = new Date(doc.created);
    const date = new Date(local.getTime() - local.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 19)
      .replaceAll(":", "")
      .replace("T", "-");
    progress("生成备份", 1, 1);
    saveBlob(file, title + "-" + date + ".stillroom");
    dismiss();
    toast(
      "已发起备份下载 · " +
        doc.items.length +
        " 个窗口 · " +
        parts.length +
        " 个附件 · " +
        size(file.size),
    );
  }
  async function unpack(ctx, file, progress) {
    ensure(file.size >= prefix && file.size <= prefix + headerLimit + maxBytes);
    const head = await file.slice(0, prefix).arrayBuffer();
    const view = new DataView(head);
    ensure(
      String.fromCharCode(...new Uint8Array(head, 0, 8)) === magic,
      "请选择支持的 .stillroom 工作区备份。",
    );
    const length = view.getUint32(8, true);
    ensure(length > 0 && length <= headerLimit && prefix + length <= file.size);
    const bytes = new Uint8Array(
      await file.slice(prefix, prefix + length).arrayBuffer(),
    );
    ensure(
      view.getUint32(12, true) === crc(bytes),
      "备份目录校验失败，文件可能已损坏。",
    );
    let data;
    try {
      data = JSON.parse(decoder.decode(bytes));
    } catch {
      throw new ArchiveError(invalid);
    }
    const plan = rebuild(data, ctx);
    let offset = prefix + length;
    ensure(offset + plan.bytes === file.size);
    for (const [i, record] of plan.files.entries()) {
      const blob = file.slice(offset, offset + record.size, record.type);
      const sum = await checksum(blob, (f) =>
        progress("校验附件", i + f, plan.files.length),
      );
      ensure(
        sum === record.crc,
        "附件「" + record.c.title + "」校验失败，请使用完整备份。",
      );
      record.blob = blob;
      offset += record.size;
    }
    progress("已完成校验", 1, 1);
    return plan;
  }

  async function install(ctx, plan, progress) {
    const { board, files, keepView } = plan,
      { state, transact } = ctx;
    const added = [];
    const previous = state.boards.find((x) => x.id === state.active) || ctx.b;
    let inserted = false,
      switched = false;
    try {
      for (const [i, { c, blob }] of files.entries()) {
        progress("保存附件", i, files.length);
        ensure(
          (await transact("get", c.id)) === undefined,
          "附件标识冲突，请重新导入。",
        );
        await transact("put", c.id, blob);
        added.push(c);
      }
      progress("保存工作区", 1, 1);
      // No await from here until commit. Closing the progress dialog during
      // attachment writes cancels the operation without exposing partial data.
      state.boards.push(board);
      inserted = true;
      state.active = board.id;
      ensure(ctx.persist(), quota);
      switched = true;
      ctx.switchTo(board);
      if (!keepView) ctx.fit();
      ensure(ctx.persist(), quota);
      toast(
        "已导入新工作区 · " +
          board.items.length +
          " 个窗口 · " +
          files.length +
          " 个附件",
      );
    } catch (error) {
      if (inserted) {
        state.boards.splice(state.boards.indexOf(board), 1);
        state.active = previous.id;
        if (switched) ctx.switchTo(previous);
        else ctx.persist();
      }
      // Only fresh IDs from this attempt can ever appear in added.
      await Promise.allSettled(added.map((c) => transact("delete", c.id)));
      if (error instanceof ArchiveError) throw error;
      throw new ArchiveError(quota);
    }
  }

  function preview(ctx, plan) {
    const { board, files, bytes } = plan;
    const titles = new Set(ctx.state.boards.map((b) => b.title));
    let title = board.title,
      i = 1;
    while (titles.has(title)) {
      const suffix = "（副本" + (i === 1 ? "" : " " + i) + "）";
      title =
        board.title
          .slice(0, 80 - suffix.length)
          .replace(/[\uD800-\uDBFF]$/, "") + suffix;
      i++;
    }
    modal(
      "导入备份",
      `<form id="restoreForm">
      <label>新工作区名称<input id="backupName" required maxlength="80" value="${esc(title)}"></label>
      <p>${board.items.length} 个窗口 · ${board.edges.length} 条连线 · ${files.length} 个附件${bytes ? "（" + size(bytes) + "）" : ""}</p>
      <p>备份已通过完整性校验。导入会新建独立工作区，现有内容保持不变。</p>
      <button class="wide" id="restoreBoard">${icon("plus")}导入为新工作区</button>
      </form>`,
    );
    const input = $("backupName");
    input.oninput = () => input.setCustomValidity("");
    $("restoreForm").onsubmit = (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!name || titles.has(name)) {
        input.setCustomValidity(
          name ? "该名称已被使用，请换一个名称" : "请填写工作区名称",
        );
        input.reportValidity();
        return;
      }
      board.title = name;
      run("正在导入", (progress) => install(ctx, plan, progress));
    };
  }
  let busy = false;
  async function run(title, task) {
    if (busy) {
      modal(
        "正在取消上次操作",
        '<p>正在清理临时文件，请稍后重试。</p><button class="wide" data-act="boards">返回工作区</button>',
      );
      return;
    }
    busy = true;
    modal(
      title,
      '<p id="archiveStatus" role="status">正在读取工作区…</p><progress id="archiveProgress" style="width:100%;accent-color:var(--accent)"></progress><p>关闭此窗口可取消。</p>',
    );
    const node = $("archiveStatus"),
      bar = $("archiveProgress");
    const cancelled = () => !node.isConnected || !$("panel").open;
    try {
      await task((label, step, count) => {
        if (cancelled()) throw new ArchiveError("已取消");
        bar.value = step / Math.max(count, 1);
        node.textContent = label + "　" + Math.floor(step) + " / " + count;
      });
    } catch (error) {
      if (!cancelled() || error.message === quota) {
        const message =
          error instanceof ArchiveError
            ? error.message
            : "本机无法读取或写入文件，请检查文件及浏览器权限后重试。";
        modal(
          "操作未完成",
          `<p role="alert" style="overflow-wrap:anywhere">${esc(message)}</p><p>原工作区保持不变。</p><button class="wide" data-act="boards">返回工作区</button>`,
        );
      }
    } finally {
      busy = false;
    }
  }
  function bind(ctx) {
    const input = document.createElement("input");
    input.type = "file";
    input.hidden = true;
    input.id = "archiveFile";
    input.accept = ".stillroom";
    $("loadBoard").after(input);
    $("backupBoard").title = "下载当前桌面的窗口、连线和附件，不含已删除窗口";
    $("backupBoard").onclick = () =>
      run("正在备份", (progress) => pack(ctx, progress));
    $("loadBoard").onclick = () => input.click();
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      input.value = "";
      run("检查备份", async (progress) =>
        preview(ctx, await unpack(ctx, file, progress)),
      );
    };
  }
  return { bind };
})();
