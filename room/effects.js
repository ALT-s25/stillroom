(() => {
  'use strict';
  const surface = document.getElementById('air');
  const ctx = surface?.getContext('2d');
  if (!ctx) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  const frac = n => n - Math.floor(n);

  // Trace the actual panes in artwork coordinates. Leave the sill, mullions,
  // hanging vines, lampshade, monitor and Japanese maple in front of the air.
  const panes = new Path2D(
    'M467 122 L496 110 520 78 522 55 525 55 525 370 500 371 499 466 467 465Z ' +
    'M560 369 L560 277 578 292 600 268 602 232 617 211 603 166 604 126 592 102 ' +
    '620 54 650 47 682 58 715 52 736 80 768 57 805 39 895 32 ' +
    '892 65 872 103 902 108 908 155 931 143 942 107 962 66 964 38 1013 59 ' +
    '1023 24 1160 13 1160 373 1147 374 1148 394 1126 398 1090 423 1097 446 ' +
    '1075 454 1075 468 1062 468 1062 371 1055 370Z ' +
    'M1189 12 L1394 0 1587 0 1587 224 1563 237 1530 273 1498 267 1465 280 ' +
    '1412 313 1465 321 1434 367 1485 366 1526 380 1545 392 1558 405 1552 441 ' +
    '1477 441 1477 470 1429 470 Q1475 423 1437 378 Q1415 357 1387 357 ' +
    'L1376 347 1372 357 Q1309 353 1309 415 L1282 380 1243 364 1224 368 ' +
    '1216 352 1189 352Z M1619 0H1672V191L1619 208Z'
  );

  // Small pre-rendered kernels avoid repeated gradients and full-frame blurs.
  function kernel(rgb, profile) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const c = sprite.getContext('2d');
    const gradient = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    profile.forEach((value, i) => {
      gradient.addColorStop(i / (profile.length - 1), 'rgba(' + rgb + ',' + value + ')');
    });
    c.fillStyle = gradient;
    c.fillRect(0, 0, 64, 64);
    return sprite;
  }
  const snow = kernel('240,249,255', [1, .98, .85, .26, .07, 0]);
  const haze = kernel('255,240,221', [1, .78, .42, .19, .05, 0]);
  const amber = kernel('255,222,154', [1, .86, .27, .12, .05, 0]);
  const red = kernel('255,75,46', [1, .59, .26, .106, .031, 0]);
  function spot(image, x, y, radius, opacity) {
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, x - radius, y - radius, 2 * radius, 2 * radius);
  }

  const particles = Array.from({ length: 465 }, () => ({
    u: Math.random(), v: Math.random(), phase: Math.random() * tau,
    depth: Math.random() ** 1.8, rate: .7 + .6 * Math.random()
  }));
  const petal = new Path2D('M-6 -1Q-2 -5 5 -3L4 -1 6 -.9C4 4 0 5 -6 -1Z');
  const edge = new Path2D('M-6 -1 Q0 2 6 -.9C4 4 0 5 -6 -1Z');
  function precipitation(t) {
    const rain = weather === 1, flakes = weather === 2;
    const count = rain ? 465 : flakes ? 249 : weather === 3 ? 77 : 33;
    for (let i = 0; i < count; i++) {
      const {u, v, depth: z, rate, phase} = particles[i];
      const a = rate * t + phase;
      if (rain) {
        const y = frac(v + t * (.93 + 1.04 * z) * rate) * 522 - 22;
        const x = frac(u - t * .054 * rate) * 1260 + 438;
        const length = 7 + z * 23;
        const dx = (place === 1 ? .057 : .122) * length;
        ctx.globalAlpha = .116 + z * .186;
        ctx.strokeStyle = place === 1 && i % 7 === 0 ? '#e2beff' : '#d7eeff';
        ctx.lineWidth = .49 + .63 * z;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - dx, y + length);
        ctx.stroke();
      } else if (flakes) {
        const x = frac(u - t * .019 * rate) * 1390 + 365 +
          (9 + 26 * z) * sin(.72 * a) + 8 * cos(1.7 * a);
        const y = frac(v + t * (.066 + .11 * z) * rate) * 525 - 25 + 5 * sin(a);
        spot(snow, x, y, .97 + z * 3.43, .46 + z * .24 + .18 * sin(1.8 * a));
      } else if (weather === 3) {
        const x = frac(u - .043 * t * rate) * 1400 + 358 + 42 * cos(.83 * a);
        const y = frac(v + (.068 + .065 * z) * rate * t) * 560 - 37 + 21 * sin(a);
        const size = .48 + z * .91;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a * .86 + 1.27 * sin(a * 1.83));
        ctx.scale(size, size * (.19 + .81 * Math.abs(cos(a * 1.64))));
        ctx.globalAlpha = .59 + .38 * z;
        ctx.fillStyle = i % 3 ? '#fff1f4' : '#ffc1cf';
        ctx.fill(petal);
        ctx.fillStyle = '#f598af';
        ctx.globalAlpha = .49 + .25 * z;
        ctx.fill(edge);
        ctx.restore();
      } else {
        const y = 290 * v + 50 + 27 * sin(a * .36);
        const x = 458 + 1220 * u + 20 * sin(a * .34);
        spot(amber, x, y, 1.15 + z * 1.6, .11 + .35 * (.5 + .5 * sin(a)) ** 3);
      }
    }
  }

  function beacons(t) {
    const pulse = (.5 + .5 * cos(2.88 * t)) ** 7;
    spot(red, 1359.7, 86.7, 13.7, .12 + .67 * pulse);
    spot(amber, 1359.7, 86.7, 2.65, pulse);
    spot(red, 1359.8, 112, 5, .41 * pulse);
    for (const [x,y] of [[1114,204],[1570,119],[1534,133],[1489,189],[947,249]]) {
      const glint = (.5 + .5 * sin(t * 2.08 + x)) ** 7;
      spot(red, x, y, 6.5, glint * .57);
      spot(amber, x, y, 1.65, glint * .66);
    }
  }

  function steam(t) {
    // Each wisp fans out as it rises. Vary the phases across the thickness
    // of the plume so it curls and separates at the top.
    for (let k = 0; k < 3; k++) {
      const phase = k * 2.23;
      for (let i = 0; i < 49; i++) {
        const f = (i + frac(t * 13)) / 49;
        const a = 7.5 * f - t * 1.79 + phase;
        const x = 463 + (k - 1) * 8 + (3 + f * 11) * sin(a)
          + f * 5 * cos(14 * f - 2.2 * t) + f * 18 * sin(.59 * t);
        const y = 683 - f * (107 + k * 12);
        const alpha = .081 * sin(PI * f) * (1 - f) * (.79 + .21 * cos(a));
        spot(haze, x, y, 3.91 + f * 11.5, alpha);
      }
    }
  }
  function dust(t) {
    for (let i = 0; i < 38; i++) {
      const {u, v, depth, phase, rate} = particles[404 + i];
      const x = 121 + 1430 * u + 37 * cos(rate * t * .22 + phase);
      const y = 372 + 409 * v + 26 * sin(rate * t * .37 + phase);
      if (x > 492 && x < 1068 && y < 625) continue;
      spot(amber, x, y, 1.25 + 1.46 * depth, .044 + .23 * (.5 + .5 * sin(t * rate + phase)) ** 2);
    }
  }

  // The grooves are drawn in the plane of the platter. The tonearm is fixed
  // to the deck and occludes the rotating reflections.
  const deck = new Path2D('M1149 574H1395V635H1149Z M1320 601L1336 598 1370 577 1394 578 1390 599 1338 617 1320 619Z');
  function turntable(angle) {
    ctx.save();
    ctx.clip(deck, 'evenodd');
    ctx.translate(1270, 603);
    ctx.scale(1, .235);
    ctx.rotate(angle);
    for (let i = 0; i < 21; i++) {
      const a = i * 2.38;
      ctx.lineWidth = 1.68;
      ctx.strokeStyle = i % 2 ? '#f0d4ae' : '#c2c9f5';
      ctx.globalAlpha = .18;
      ctx.beginPath();
      ctx.arc(0, 0, 46 + i * 3.3, a, a + .08 + (i % 4) * .09);
      ctx.stroke();
    }
    ctx.globalAlpha = .63;
    ctx.fillStyle = '#ffd577';
    for (const x of [19, 22, 25]) ctx.fillRect(x, -8, 1.6, 16);
    ctx.restore();
    spot(amber, 1327, 609, 5.3, .31 + .17 * cos(angle));
  }

  let clock = 0, angle = 0, previous = 0, target = 0, frame = 0;
  const interval = 1000 / 30;
  function draw(dt) {
    clock += dt;
    ctx.clearRect(0, 0, surface.width, surface.height);
    ctx.save();
    ctx.clip(panes);
    precipitation(clock);
    if (place === 0) beacons(clock);
    ctx.restore();
    steam(clock);
    dust(clock);
    if (Radio.on) {
      angle = (angle + dt * tau / 1.8) % tau;
      turntable(angle);
    }
    ctx.globalAlpha = 1;
  }
  function loop(now) {
    if (!isRoom || !document.getElementById('three').hidden || document.hidden) return;
    if (now >= target - .4) {
      draw(Math.min(.1, (now - previous) * .001));
      previous = now;
      target = Math.max(target + interval, now + interval * .5);
    }
    frame = requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!isRoom || !document.getElementById('three').hidden || document.hidden) return;
    draw(0);
    previous = performance.now();
    target = previous + interval;
    if (!still.matches) frame = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('hashchange', sync);
  still.addEventListener('change', sync);
  const observer = new MutationObserver(sync);
  for (const node of [document.getElementById('three'),document.getElementById('room'), document.getElementById('wall'), document.body]) {
    if (node) observer.observe(node, {attributes:true, attributeFilter:['hidden', 'src', 'class']});
  }
  sync();
})();
