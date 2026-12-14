// Low-profile deck. Local +Z points toward the typist, y=0 is the felt.
// The cap relief and legends share one atlas; the edge lights use vertex
// colours so they remain visible under both the amber and night lighting.
export function laptop(THREE, keys) {
  const T = THREE,
    unit = new T.Group();
  unit.name = "Y9000P · ANSI";
  keys.add(unit);

  const width = 1.89,
    depth = 0.695;
  const atlas = document.createElement("canvas");
  atlas.width = 2880;
  atlas.height = 1060;
  const pen = atlas.getContext("2d");
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, atlas.width, atlas.height);
  pen.scale(atlas.width / width, atlas.height / depth);
  pen.translate(width / 2, depth / 2);
  pen.lineJoin = pen.lineCap = "round";
  pen.textBaseline = "middle";
  pen.textAlign = "center";

  const palette = [
    0xff7387, 0xeb78db, 0x997dff, 0x668dff, 0x58cafa, 0x57ebcc, 0xb8e773,
    0xffbc62, 0xff796b,
  ].map((x) => new T.Color(x));
  function hue(x, z) {
    const f =
      T.MathUtils.clamp(0.5 + x / 2.19 + z * 0.226, 0, 0.999) *
      (palette.length - 1);
    const i = Math.floor(f);
    return palette[i].clone().lerp(palette[i + 1], f - i);
  }

  // Build the deck, individual keycaps and diffusers directly in shared
  // buffers. A slight bow on the lower rim produces the sculpted key shape.
  function batch() {
    const pos = [],
      rgb = [],
      uv = [],
      indices = [];
    function vertex(x, y, z, c) {
      pos.push(x, y, z);
      rgb.push(c.r, c.g, c.b);
      uv.push(0.5 + x / width, 0.5 - z / depth);
      return pos.length / 3 - 1;
    }
    function part(
      x,
      z,
      profiles,
      { steps = 3, bow = 0, top = true, bottom = false } = {},
    ) {
      const loops = [];
      for (const [y, w, d, r, color] of profiles) {
        const ids = [],
          paint = color.isColor ? color : new T.Color(color);
        const put = (a, b) => ids.push(vertex(x + a, y, z + b, paint));
        for (let k = 0; k < 4; k++) {
          const dx = (k === 0 || k === 3 ? 1 : -1) * (w / 2 - r);
          const dz = (k < 2 ? 1 : -1) * (d / 2 - r) - (k < 2 ? bow : 0);
          for (let i = 0; i <= steps; i++) {
            const angle = ((k + i / steps) * Math.PI) / 2;
            put(dx + r * Math.cos(angle), dz + r * Math.sin(angle));
          }
          if (k === 0 && bow)
            for (let i = 1; i < 6; i++) {
              const t = 1 - i / 3;
              put(t * dx, d / 2 - bow * t * t);
            }
        }
        const last = loops.at(-1);
        if (last)
          for (let i = 0; i < ids.length; i++) {
            const j = (i + 1) % ids.length;
            indices.push(last[i], ids[i], last[j], last[j], ids[i], ids[j]);
          }
        loops.push(ids);
      }
      if (bottom) {
        const ring = loops[0];
        for (let i = 1; i < ring.length - 1; i++)
          indices.push(ring[0], ring[i], ring[i + 1]);
      }
      if (top) {
        const [y, , , , paint] = profiles.at(-1),
          ring = loops.at(-1);
        const center = vertex(
          x,
          y,
          z,
          paint.isColor ? paint : new T.Color(paint),
        );
        for (let i = 0; i < ring.length; i++)
          indices.push(center, ring[(i + 1) % ring.length], ring[i]);
      }
    }
    function band(x, z, y0, y1, v0, v1) {
      const a = vertex(x, y0, z, v0),
        b = vertex(x, y1, z, v1);
      if (pos.length > 6) indices.push(a - 2, a, b - 2, b - 2, a, b);
    }
    function build(material, name, solid = true) {
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
      geo.setIndex(indices);
      if (solid) geo.computeVertexNormals();
      const mesh = new T.Mesh(geo, material);
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = solid;
      unit.add(mesh);
    }
    return { part, band, build };
  }
  const chassis = batch(),
    caps = batch(),
    halos = batch(),
    edge = batch();
  chassis.part(
    0,
    0,
    [
      [0.0, 1.836, 0.648, 0.032, 0x0e1116],
      [0.003, 1.854, 0.667, 0.034, 0x14151c],
      [0.01, 1.881, 0.688, 0.034, 0x272b34],
      [0.011, 1.887, 0.692, 0.035, 0x676b78],
      [0.012, 1.884, 0.691, 0.034, 0x11141a],
      [0.017, 1.884, 0.691, 0.034, 0x0b0d12],
      [0.018, 1.89, 0.695, 0.034, 0x424650],
      [0.031, 1.89, 0.695, 0.034, 0x262b36],
      [0.034, 1.884, 0.689, 0.031, 0x5d626c],
      [0.035, 1.878, 0.683, 0.028, 0x303442],
      [0.035, 1.865, 0.67, 0.023, 0x282c38],
    ],
    { steps: 8, bottom: true },
  );
  for (let i = 0; i <= 96; i++) {
    const x = 1.79 * (i / 96 - 0.5),
      shade = hue(x, 0.345);
    const fade = Math.min(1, i / 5, (96 - i) / 5);
    edge.band(
      x,
      0.3458,
      0.0127,
      0.0162,
      shade.clone().multiplyScalar(0.21 * fade),
      shade.multiplyScalar(0.72 * fade),
    );
  }
  const led = new T.MeshBasicMaterial({
    vertexColors: true,
    toneMapped: false,
  });
  edge.build(led, "Diffused front edge", false);

  const capTop = 0.0565;
  function key(label, x, z, w, d, style = "main") {
    const rgb = hue(x, z),
      bow = d > 0.07 ? 0.0031 : 0.0018;
    const bright = /^[WASD]$/.test(label);
    const edge = rgb.clone().multiplyScalar(bright ? 0.94 : 0.56);
    const soft = rgb.clone().multiplyScalar(bright ? 0.25 : 0.145);
    const plate = rgb.clone().multiplyScalar(0.037);
    const radius = Math.min(0.01, d * 0.14);
    chassis.part(
      x,
      z,
      [
        [0.0352, w + 0.006, d + 0.006, radius + 0.003, 0x0c0f16],
        [0.0357, w + 0.003, d + 0.003, radius + 0.0015, 0x090c10],
      ],
      { bow, top: false },
    );
    halos.part(
      x,
      z,
      [
        [0.0358, w + 0.002, d + 0.002, radius + 0.001, plate],
        [0.0367, w, d, radius, soft],
        [0.0386, w - 0.003, d - 0.003, radius, edge],
        [0.041, w - 0.005, d - 0.005, radius, soft],
      ],
      { bow, top: false },
    );
    const base = bright ? 0x303443 : 0x202431;
    const tint = new T.Color(base).lerp(rgb, bright ? 0.055 : 0.012);
    caps.part(
      x,
      z,
      [
        [0.0409, w - 0.0055, d - 0.0055, radius, 0x0c0e15],
        [0.043, w - 0.004, d - 0.004, radius, 0x10141e],
        [0.051, w - 0.005, d - 0.005, radius, 0x1c202d],
        [0.0546, w - 0.007, d - 0.007, radius - 0.0008, 0x505664],
        [capTop, w - 0.011, d - 0.011, radius - 0.0016, tint],
        [capTop, w - 0.016, d - 0.016, radius - 0.0025, tint],
      ],
      { bow },
    );
    if (label === "F" || label === "J" || (style === "pad" && label === "5")) {
      caps.part(
        x,
        z + d * 0.302,
        [
          [capTop, 0.023, 0.004, 0.0017, 0x161922],
          [capTop + 0.0014, 0.02, 0.0026, 0.0012, 0x626778],
        ],
        { steps: 2 },
      );
    }
    legend(label, x, z, w, d, style, rgb);
  }
  // Small strokes are specified in thousandths of a desk unit. Icons are
  // drawn directly rather than relying on platform-specific symbol fonts.
  const icons = {
    arrow: "M-13 0H13M4 -9L13 0 4 9",
    Return: "M12 -8V3H-11M-4 -4L-11 3 -4 10",
    Tab: "M-12 0H9M3 -6L9 0 3 6M12 -8V8",
    Shift: "M0 -10L11 1H5V9H-5V1H-11Z",
    Back: "M-9 -8H13V8H-9L-16 0ZM-3 -4L5 4M5 -4L-3 4",
    Copilot:
      "M-4 -11H2Q5 -11 6 -8L10 4Q11 7 13 8M4 11H-2Q-5 11 -6 8L-10 -4Q-11 -7 -13 -8M-6 8Q-7 2 -4 -4Q-3 -7 0 -7H10Q15 -7 14 -2L12 5Q11 8 8 8H4M6 -8Q7 -2 4 4Q3 7 0 7H-10Q-15 7 -14 2L-12 -5Q-11 -8 -8 -8H-4",
    Space:
      "M-13 -8H13V8H-13ZM-9 -4H-8M-3 -4H-2M2 -4H3M8 -4H9M-9 0H-8M-3 0H-2M2 0H3M8 0H9M-6 4H6",
    F1: "M-10 -3H-7L-2 -8V8L-7 3H-10ZM3 -3L9 3M9 -3L3 3",
    F2: "M-10 -3H-7L-2 -8V8L-7 3H-10ZM2 0H10",
    F3: "M-10 -3H-7L-2 -8V8L-7 3H-10ZM2 0H10M6 -4V4",
    F4: "M-3 0V-6A3 3 0 0 1 3 -6V0A3 3 0 0 1 -3 0M-6 0Q-6 6 0 6Q6 6 6 0M0 6V9M-4 10H4M-9 9L9 -9",
    F5: "M-3 -4A4 4 0 1 1 -3 4A4 4 0 1 1 -3 -4M-3 -7V-9M-3 7V9M-10 0H-12M4 0H12",
    F6: "M-3 -4A4 4 0 1 1 -3 4A4 4 0 1 1 -3 -4M-3 -7V-9M-3 7V9M-10 0H-12M4 0H12M8 -4V4",
    F7: "M-10 -7H7V4H-10ZM-5 8H2M-2 4V8M3 -4H11V7H3Z",
    F8: "M-9 -6H9V6H-9ZM-4 3H4M-10 9L10 -9",
    F9: "M-7 -6H7V6H-7ZM-3 -3H3M-3 0H3M-3 3H0M9 9L3 3",
    F10: "M-9 -7H3V4H-9ZM1 8V-3H9V8ZM-4 4V7",
    F11: "M-10 -8H-2V0H-10ZM2 -8H10V0H2ZM-10 3H-2V9H-10ZM2 3H10V9H2Z",
    F12: "M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z",
  };
  const second = {
    "\x60": "~",
    1: "!",
    2: "@",
    3: "#",
    4: "$",
    5: "%",
    6: "^",
    7: "&",
    8: "*",
    9: "(",
    0: ")",
    "-": "_",
    "=": "+",
    "[": "{",
    "]": "}",
    "\\": "|",
    ";": ":",
    "'": '"',
    ",": "<",
    ".": ">",
    "/": "?",
  };
  const numberHints = {
    7: "Home",
    9: "PgUp",
    1: "End",
    3: "PgDn",
    0: "Ins",
    ".": "Del",
  };
  const turns = { Right: 0, Down: 1, Left: 2, Up: 3 };
  function legend(label, x, z, w, d, style, rgb) {
    const fn = style === "fn",
      pad = style === "pad";
    const white = new T.Color(0xffffff);
    const lit = rgb.clone().lerp(white, 0.39).getStyle();
    const pale = rgb.clone().lerp(white, 0.18).multiplyScalar(0.72).getStyle();
    pen.save();
    pen.translate(x, z);
    pen.scale(0.001, 0.001);
    const text = (v, dx, dy, size, color = lit, max = w * 1000 - 21) => {
      pen.fillStyle = color;
      pen.font = "600 " + size + "px 'Segoe UI',Arial,sans-serif";
      pen.fillText(v, dx, dy, max);
    };
    const stroke = (id, dx = 0, dy = 0, s = 1, color = lit, turn = 0) => {
      pen.save();
      pen.translate(dx, dy);
      pen.rotate((turn * Math.PI) / 2);
      pen.scale(s, s);
      pen.strokeStyle = color;
      pen.lineWidth = 2.4;
      pen.stroke(new Path2D(icons[id]));
      pen.restore();
    };
    if (fn && icons[label]) {
      text(label, -14, 0.5, 13, lit, 26);
      stroke(label, 16, 0, 0.84, pale);
    } else if (fn) text(label, 0, 0.5, 14);
    else if (Object.hasOwn(turns, label)) {
      stroke("arrow", 0, 0, 1.1, lit, turns[label]);
    } else if (label === "Win") {
      pen.fillStyle = lit;
      for (const a of [-12, 1])
        for (const b of [-12, 1]) pen.fillRect(a, b, 10.8, 10.8);
    } else if (label === "Copilot") stroke(label, 0, 0, 1.08);
    else if (label === "Space") stroke(label, 0, 0, 1.15, pale);
    else if (label === "Enter") {
      if (pad) {
        text(label, 0, 8, 14);
        stroke("Return", 0, -14, 0.7, pale);
      } else {
        text(label, 0, 1, 17);
        stroke("Return", w * 500 - 29, 0, 0.89);
      }
    } else if (label === "Back") {
      text("Backspace", -14, 0, 15);
      stroke(label, w * 500 - 28, 0, 0.78);
    } else if (label === "Tab" || label === "Shift") {
      const left = x < 0;
      text(label, left ? 12 : -12, 1, 17);
      stroke(label, (left ? -1 : 1) * (w * 500 - 29), 0, 0.91);
    } else if (label === "Caps") text("CapsLk", 4, 0, 16);
    else if (label === "Num") {
      text("Num", 0, -8, 14);
      text("Lock", 0, 8, 14);
    } else if (pad && numberHints[label]) {
      text(label, 0, -7, 23);
      text(numberHints[label], 0, 14, 12, pale);
    } else if (pad && "8246".includes(label)) {
      text(label, 0, -7, 23);
      stroke("arrow", 0, 14, 0.48, pale, ["6", "2", "4", "8"].indexOf(label));
    } else if (!pad && second[label]) {
      text(label, -10, 8, 23);
      text(second[label], 11, -11, 18, pale);
    } else if (label.length > 1) text(label, 0, 0.5, 17);
    else text(label, 0, -1, 26);
    if (["Num", "Esc", "Caps"].includes(label)) {
      pen.beginPath();
      pen.arc(-w * 500 + 16, -d * 500 + 14, 2.4, 0, Math.PI * 2);
      pen.fillStyle = label === "Caps" ? "#424451" : "#f7fdff";
      pen.fill();
    }
    pen.restore();
  }

  // Fifteen full-width units, then a separate compact four-column number
  // pad. The full-depth cursor cluster drops below the modifier row.
  const pitch = 0.099,
    padPitch = 0.85 * pitch,
    step = 0.096;
  const left = -(pitch * 15 + 0.02 + padPitch * 4) / 2;
  const padLeft = left + pitch * 15 + 0.02;
  const zAt = (i) => -0.194 + step * i;
  function row(entries, i) {
    let offset = 0;
    for (const el of entries) {
      const [label, u] = Array.isArray(el) ? el : [el, 1];
      key(
        label,
        left + pitch * (offset + u / 2),
        zAt(i),
        pitch * u - 0.009,
        step - 0.009,
      );
      offset += u;
    }
  }
  const functions = [
    "Esc",
    ...Array.from({ length: 12 }, (_, i) => "F" + (i + 1)),
    "Ins",
    "PrtSc",
    "Del",
  ];
  let fx = left;
  const fnWidth = (15 * pitch - 4 * 0.012) / 16;
  functions.forEach((label, i) => {
    if ([1, 5, 9, 13].includes(i)) fx += 0.012;
    key(label, fx + fnWidth / 2, -0.287, fnWidth - 0.009, 0.057, "fn");
    fx += fnWidth;
  });
  ["Home", "End", "PgUp", "PgDn"].forEach((label, i) =>
    key(
      label,
      padLeft + (i + 0.5) * padPitch,
      -0.287,
      padPitch - 0.009,
      0.057,
      "fn",
    ),
  );
  row([..."\x601234567890-=", ["Back", 2]], 0);
  row([["Tab", 1.5], ..."QWERTYUIOP[]", ["\\", 1.5]], 1);
  row([["Caps", 1.75], ..."ASDFGHJKL;'", ["Enter", 2.25]], 2);
  row([["Shift", 2.25], ..."ZXCVBNM,./", ["Shift", 2.75]], 3);
  row(
    [
      ["Ctrl", 1.15],
      "Fn",
      "Win",
      "Alt",
      ["Space", 4.76],
      "Alt",
      "Copilot",
      "Ctrl",
    ],
    4,
  );
  key("Up", left + pitch * 13.5, zAt(4), pitch - 0.009, step - 0.009);
  ["Left", "Down", "Right"].forEach((label, i) =>
    key(label, left + pitch * (12.5 + i), zAt(5), pitch - 0.009, step - 0.009),
  );
  const pad = (label, col, row, w = 1, h = 1) =>
    key(
      label,
      padLeft + padPitch * (col + w / 2),
      zAt(row + (h - 1) * 0.5),
      padPitch * w - 0.009,
      step * h - 0.009,
      "pad",
    );
  ["Num", "/", "*", "-"].forEach((label, i) => pad(label, i, 0));
  ["789", "456", "123"].forEach((digits, i) =>
    [...digits].forEach((digit, j) => pad(digit, j, i + 1)),
  );
  pad("+", 3, 1, 1, 2);
  pad("Enter", 3, 3, 1, 2);
  pad("0", 0, 4, 2);
  pad(".", 2, 4);

  // Recessed speaker perforations in the narrow lip beside the cursor keys.
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 104; i++) {
      const x = left + 0.024 + i * 0.0106 + (j % 2) * 0.0053;
      const z = 0.276 + j * 0.0106;
      chassis.part(
        x,
        z,
        [
          [0.0351, 0.0061, 0.0061, 0.0028, 0x434754],
          [0.0356, 0.0045, 0.0045, 0.0021, 0x090b12],
        ],
        { steps: 1 },
      );
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = padLeft + 0.235 + i * 0.034;
    chassis.part(x, 0.288, [[0.0352, 0.022, 0.005, 0.0022, 0x101217]], {
      steps: 2,
    });
    if (i === 0)
      halos.part(x, 0.288, [[0.0359, 0.018, 0.0027, 0.0012, 0xf7f0dd]], {
        steps: 2,
      });
  }
  const texture = new T.CanvasTexture(atlas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  chassis.build(
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.4,
      metalness: 0.36,
    }),
    "Anodised keyboard chassis",
  );
  caps.build(
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.51,
      metalness: 0.055,
      emissive: 0xffffff,
      emissiveMap: texture,
      emissiveIntensity: 1.15,
    }),
    "Sculpted caps and illuminated markings",
  );
  halos.build(led, "Per-key lighting", false);
  return unit;
}
