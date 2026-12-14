// Small orthographic models. A common projection keeps the ports and footings
// aligned on the canvas and on the smaller component shelf.
const devices = (() => {
  const P = (x, y, z) => [x - y, (x + y) * 0.49 - z],
    C = "#1b4671",
    navy = "#172d48",
    white = "#ffffff",
    steel = ["#edf5ff", "#acc3df", "#d3e4f7"],
    dark = ["#3e5777", "#1c354f", "#2c4566"],
    blue = ["#669dff", "#1853bd", "#3678eb"],
    aqua = ["#64e8cc", "#118475", "#22b79b"],
    gold = ["#ffe194", "#dc871f", "#ffac35"];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const path = (d, fill, stroke = "none", w = 1) =>
    '<path d="' +
    d +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    w +
    '"/>';
  const poly = (a, c, s) =>
    path("M" + a.map((v) => P(...v)).join("L") + "Z", c, s, 0.6);
  const ell = (x, y, a, b, c, s = "none") =>
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    a +
    '" ry="' +
    b +
    '" fill="' +
    c +
    '" stroke="' +
    s +
    '" stroke-width=".7"/>';
  const box = (x, y, z, w, d, h, [a, l, r]) => {
    const X = x + w,
      Y = y + d,
      Z = z + h;
    return (
      poly(
        [
          [X, y, z],
          [X, Y, z],
          [X, Y, Z],
          [X, y, Z],
        ],
        l,
      ) +
      poly(
        [
          [X, Y, z],
          [x, Y, z],
          [x, Y, Z],
          [X, Y, Z],
        ],
        r,
      ) +
      poly(
        [
          [x, y, Z],
          [X, y, Z],
          [X, Y, Z],
          [x, Y, Z],
        ],
        a,
      )
    );
  };
  const layer = (w, z, h, c) => box(-w, -w, z, w * 2, w * 2, h, c);
  const panel = (x, y, z, w, h, c) =>
    poly(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y, z + h],
        [x, y, z + h],
      ],
      c,
    );
  const strip = (x, y, z, d, h, c) =>
    poly(
      [
        [x, y, z],
        [x, y + d, z],
        [x, y + d, z + h],
        [x, y, z + h],
      ],
      c,
    );
  const pedestal =
    layer(33, -14, 2, ["#cedbea", "#b9cde0", "#bed1e7"]) +
    layer(32, -12, 6, steel) +
    layer(31, -6, 2, dark) +
    layer(32, -4, 4, [white, "#bdd1ea", "#e4effa"]) +
    layer(29, 0, 0.8, ["#ecf3fb", "#d8e4f1", "#d8e4f1"]);
  function rack(z, c) {
    return (
      layer(23, z, 2, dark) +
      layer(25, z + 2, 13, c) +
      panel(-22, 25.2, z + 4, 44, 9, navy) +
      panel(-20, 25.4, z + 6, 14, 4, "#385372") +
      panel(-19, 25.5, z + 7, 8, 1.7, "#91c5fd") +
      each(5, (i) =>
        panel(6 + i * 3, 25.3, z + 6, 1.6, 5, i === 4 ? "#70ffca" : "#6f8bb0"),
      ) +
      each(8, (i) => strip(25.2, -18 + i * 3, z + 5, 1.25, 6, navy))
    );
  }
  function server(h) {
    return (
      each(h, (i) => rack(1 + i * 16, i === h - 1 ? blue : steel)) +
      layer(10, h * 16 + 0.1, 0.7, dark) +
      layer(7, h * 16 + 1, 1, steel) +
      layer(5, h * 16 + 2, 0.8, blue) +
      each(5, (i) => box(-16, -16 + i * 3, h * 16 + 1, 2, 1, 1, C))
    );
  }
  function disk(z, c, r = 31) {
    return (
      ell(0, 2 - z, r - 3, 14, navy) +
      path(
        "M-" +
          r +
          " " +
          -z +
          "v-15h" +
          r * 2 +
          "v15a" +
          r +
          " 15 0 1 1 -" +
          r * 2 +
          " 0Z",
        c[1],
      ) +
      path(
        "M-" +
          r +
          " " +
          -z +
          "v-15h39v29Q-27 " +
          (18 - z) +
          " -" +
          r +
          " " +
          -z,
        c[2],
      ) +
      ell(0, -z - 15, r, 15, c[0]) +
      ell(-18, -z + 3, 1.8, 1.8, "#a8ffda") +
      ell(-12, -z + 5, 1.8, 1.8, white)
    );
  }
  function screen(mobile) {
    const x = mobile ? -15 : -26,
      y = mobile ? 0 : -15,
      w = mobile ? 30 : 53,
      h = mobile ? 57 : 37;
    return (
      (mobile
        ? layer(14, 1, 3, steel)
        : box(-27, -19, 2, 54, 40, 3, steel) +
          each(4, (j) =>
            each(9, (i) =>
              box(-20 + i * 4.8, -10 + j * 4, 5, 3.6, 2.6, 0.5, [C, C, C]),
            ),
          ) +
          box(-8, 8, 5, 17, 9, 0.3, ["#c7d7e8", C, C])) +
      box(x, y - 3, 5, w, 3, h, dark) +
      panel(x + 2, y + 0.1, 8, w - 4, h - 6, "#3478e7") +
      panel(x + 4, y + 0.2, h - 3, w - 8, 7, white) +
      each(3, (i) =>
        panel(
          x + 5 + i * 3,
          y + 0.3,
          h,
          1.5,
          1.5,
          i === 0 ? "#ed6d54" : "#6397ec",
        ),
      ) +
      each(
        mobile ? 3 : 1,
        (i) =>
          panel(x + 4, y + 0.3, h - 17 - i * 12, w - 8, 11, "#aacfff") +
          panel(x + 7, y + 0.4, h - 15 - i * 12, w * 0.4, 3, white),
      ) +
      each(mobile ? 1 : 3, (i) =>
        panel(x + 4 + i * 16, y + 0.3, 10, mobile ? 22 : 13, 7, white),
      )
    );
  }
  const cache =
    each(
      3,
      (i) =>
        layer(23, 3 + i * 14, 3, dark) +
        layer(25, 6 + i * 14, 7, aqua) +
        each(5, (j) => panel(-21 + j * 9, 25.2, 7 + i * 14, 5, 4, "#c8fff0")),
    ) +
    poly(
      [
        [-4, -17, 42],
        [10, -3, 42],
        [2, -4, 42],
        [4, 14, 42],
        [-10, 2, 42],
        [-2, 4, 42],
      ],
      white,
    );
  const routing =
    rack(1, steel) +
    layer(22, 17, 2, blue) +
    layer(5, 21, 7, dark) +
    each(
      4,
      (i) =>
        '<g transform="scale(' +
        (i & 1 ? -1 : 1) +
        " " +
        (i & 2 ? -1 : 1) +
        ") translate(0 " +
        (i & 2 ? 21 : -21) +
        ')">' +
        path("M3 0L12 4.5L9 6L22 9L17 2L14 3.5L5 -1Z", white) +
        "</g>",
    );
  const queue =
    layer(25, 2, 6, dark) +
    each(
      3,
      (i) =>
        box(-20, -20 + i * 17, 8, 40, 4, 29, i === 2 ? gold : steel) +
        panel(-18, -16 + i * 17, 10, 36, 24, "#fff5db") +
        poly(
          [
            [-19, -16 + i * 17, 35],
            [19, -16 + i * 17, 35],
            [0, -16 + i * 17, 17],
          ],
          i === 2 ? "#f4a328" : "#abbfdd",
        ) +
        poly(
          [
            [-19, -16 + i * 17, 35],
            [19, -16 + i * 17, 35],
            [0, -16 + i * 17, 21],
          ],
          i === 2 ? "#ffde91" : white,
        ),
    );
  const storage =
    layer(23, 1, 30, steel) +
    layer(25, 31, 7, blue) +
    panel(-12, 23, 13, 24, 9, white) +
    each(7, (i) => panel(-10 + i * 3, 23.2, 15, 1 + (i % 2), 5, C)) +
    poly(
      [
        [-23, -4, 38],
        [23, -4, 38],
        [23, 4, 38],
        [-23, 4, 38],
      ],
      "#b3d8ff",
    );
  const gateway =
    rack(1, blue) +
    each(4, (k) =>
      each(3, (i) =>
        box(-22 + i * 14, -9, 16 + k * 9, 13, 14, 8, k % 2 ? dark : steel),
      ),
    );
  const database =
    each(3, (i) => disk(4 + i * 19, i === 2 ? blue : steel)) +
    ell(0, -57, 23, 10, "#3976e5") +
    ell(0, -57, 18, 8, "#80baff") +
    ell(0, -57, 8, 3, white);
  const art = {
    web: screen(false),
    phone: screen(true),
    router: routing,
    gateway,
    api: server(3),
    worker: server(2),
    db: database,
    cache,
    queue,
    storage,
  };
  return (kind) =>
    '<svg aria-hidden="true" viewBox="-72 -78 144 132" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round">' +
    pedestal +
    art[kind] +
    "</svg>";
})();
