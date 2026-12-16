// The sleigh and reindeer occupy a narrow strip between the bulbs and portraits.
function sleigh(ctx, x, y, t) {
  const gold = "#ffcf62", white = "#fff6dc", red = "#f3394f", fur = "#ce8050";
  const box = (a, b, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(a), Math.round(b), w, h);
  };
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  for (let i = 0; i < 17; i++) {
    const age = (t * 1.4 + i / 17) % 1;
    const a = 3 - age * 34, b = 5 + Math.sin(i * 9 + age * 4) * age * 9;
    ctx.globalAlpha = 1 - age;
    box(a, b, 1, 1, white);
    if (i % 4 === 0) {
      box(a - 1, b, 3, 1, gold);
      box(a, b - 1, 1, 3, white);
    }
  }
  ctx.globalAlpha = 1;
  // Parcels, hat, beard, mittens and curved runners.
  box(1, -5, 6, 7, "#4acfaa"); box(3, -5, 1, 6, gold);
  box(6, -3, 5, 5, gold); box(8, -3, 1, 5, red);
  box(10, -2, 10, 6, red); box(13, -7, 6, 5, "#ffbd8e");
  box(11, -9, 7, 3, red); box(9, -9, 4, 1, red);
  box(8, -9, 2, 2, white); box(11, -7, 9, 1, white);
  box(17, -5, 1, 1, "#341d36"); box(12, -4, 3, 3, white);
  box(14, -3, 6, 3, white); box(15, 0, 3, 1, white);
  box(18, 0, 4, 2, red); box(21, -1, 2, 2, "#39bf99");
  box(0, 0, 5, 4, red); box(2, 2, 22, 4, "#c71e45");
  box(3, 2, 22, 1, gold); box(23, 0, 3, 3, gold);
  box(5, 6, 2, 2, gold); box(19, 6, 2, 2, gold);
  box(1, 8, 23, 1, gold); box(24, 7, 2, 1, gold); box(26, 5, 1, 2, gold);

  for (let i = 0; i < 2; i++) {
    const stride = Math.sin(t * 8 - i * 1.4);
    const a = 32 + i * 19, b = Math.round(stride * 1.5) - i;
    for (let j = 0; j < 13; j++) {
      box(a - 9 + j, b + 2 * Math.sin(j / 4), 1, 1, gold);
    }
    box(a, b - 1, 10, 4, fur); box(a - 2, b - 2, 3, 2, white);
    box(a + 7, b - 5, 4, 6, fur); box(a + 8, b - 6, 5, 4, fur);
    box(a + 11, b - 4, 4, 2, fur); box(a + 11, b - 5, 1, 1, "#221934");
    box(a + 14, b - 4, 2, 2, i ? "#ff5959" : "#512634");
    box(a + 6, b - 2, 5, 1, gold);
    box(a + 8, b - 10, 1, 4, gold); box(a + 5, b - 8, 4, 1, gold);
    box(a + 5, b - 10, 1, 2, gold); box(a + 10, b - 9, 1, 3, gold);
    for (const side of [-1, 1]) {
      const leg = a + 4 + side * 3;
      box(leg, b + 3, 2, 2, fur);
      box(leg + side * (1 + stride), b + 5, 2, 2, "#edac66");
    }
  }
  ctx.restore();
}

// Draw the landscape once per resize.
export function winterScene(canvas, stillTime = null) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const backdrop = document.createElement("canvas");
  const sky = backdrop.getContext("2d");
  const ctx = canvas.getContext("2d");
  let timer;
  const start = performance.now();
  let lastX = 0, lastMove = -Infinity;
  let gust = 0;
  function stirSnow(event) {
    if (reduced.matches || event.pointerType === "touch") return;
    if (event.timeStamp - lastMove < 180 && canvas.clientWidth) {
      const dx = (event.clientX - lastX) * canvas.width / canvas.clientWidth;
      gust = Math.max(-54, Math.min(54, gust + dx * .65));
    }
    lastX = event.clientX;
    lastMove = event.timeStamp;
  }

  function resize() {
    clearInterval(timer);
    const clientWidth = stillTime === null ? canvas.clientWidth : canvas.width;
    const clientHeight = stillTime === null ? canvas.clientHeight : canvas.height;
    // ResizeObserver fires again when a hidden canvas becomes visible.
    if (!clientWidth || !clientHeight) return;
    const aspect = clientWidth / clientHeight;
    const h = Math.max(300, Math.round(205 / aspect));
    const w = Math.round(h * aspect);
    canvas.width = backdrop.width = w;
    canvas.height = backdrop.height = h;
    let seed = 2027;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const rect = (x, y, width, height, color) => {
      sky.fillStyle = color;
      sky.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
    };
    const glow = (x, y, radius, color) => {
      const halo = sky.createRadialGradient(x, y, 0, x, y, radius);
      halo.addColorStop(0, color);
      halo.addColorStop(1, "transparent");
      rect(x - radius, y - radius, radius * 2, radius * 2, halo);
    };
    const gradient = sky.createLinearGradient(0, 0, 0, h * 0.84);
    ["#090e2e", "#17255a", "#354991", "#8d72b6", "#ffb38e"].forEach((color, i) =>
      gradient.addColorStop([0, 0.4, 0.7, 0.88, 1][i], color)
    );
    rect(0, 0, w, h, gradient);
    for (let i = 0; i < w * h / 550; i++) {
      const x = random() * w, y = random() * h * 0.73;
      rect(x, y, 1, 1, "#b9ceff88");
      if (i % 12 === 0) {
        glow(x, y, 6, "#ffd48355");
        rect(x - 1, y, 3, 1, "#ffe7b3");
        rect(x, y - 2, 1, 5, "#fff4cf");
      }
    }

    // Crescent moon.
    const moon = Math.min(w * 0.16, 105);
    const moonY = aspect < 1.35 && aspect > 0.6 ? 41 : 69;
    glow(moon, moonY, 37, "#ffe6b744");
    for (let y = -12; y <= 12; y++) {
      for (let x = -12; x <= 12; x++) {
        if (x*x + y*y <= 145 && (x-5)**2 + (y+4)**2 > 114) {
          rect(moon + x, moonY + y, 1, 1, "#fff2bd");
        }
      }
    }

    const ground = h - 38;
    for (let x = 0; x < w; x++) {
      const ridge = ground - 34 + Math.sin(x / 28) * 8 + Math.cos(x / 15) * 3 + random() * 2;
      rect(x, ridge, 1, 50, "#695f9d");
      rect(x, ridge, 1, 2, "#b391bf");
      rect(x, ground - 15 + Math.sin(x / 39) * 7 - random() * 7, 1, 35, "#37477e");
    }
    rect(0, ground, w, 38, "#9faee3");
    function pine(x, bottom, size, decorated) {
      const top = bottom - size;
      rect(x - 1, top, 3, size, "#182449");
      for (let tier = 0; tier < 5; tier++) {
        const start = top + tier * size * 0.15;
        const length = size * (0.21 + tier * 0.035);
        for (let i = 0; i < length; i++) {
          const half = Math.floor(i * 0.65 + random() * 1.8);
          rect(x - half, start + i, 2 * half + 1, 1, i < length * 0.8 ? "#153c58" : "#112848");
          const snow = Math.floor(half * 0.7);
          if (i < length * 0.72) {
            rect(x - half, start + i, half + snow + 1, 1, i < length * 0.55 ? "#aac9ff" : "#6688ca");
            rect(x - half, start + i, Math.ceil(half * 0.6), 1, "#e1efff");
          }
        }
        if (decorated) {
          for (let j = -1; j <= 1; j++) {
            const px = x + j * length * 0.36, py = start + length * (j ? 0.77 : 0.91);
            glow(px, py, 5, "#ffae4688");
            rect(px, py, 2, 2, j === 1 ? "#ff7972" : "#ffdc79");
          }
        }
      }
    }
    for (let x = 0; x < w; x += 7 + random() * 7) pine(x, ground + random() * 4, 10 + random() * 23);

    function cabin(x, y) {
      rect(x - 15, y - 16, 31, 16, "#55304b");
      rect(x + 7, y - 28, 5, 14, "#392947");
      rect(x + 6, y - 29, 7, 2, "#eef5ff");
      for (let i = -19; i <= 19; i++) {
        const roof = y - 30 + Math.abs(i) * 0.8;
        if (Math.abs(i) < 16) rect(x + i, roof, 1, y - roof, "#773e4a");
        rect(x + i, roof, 1, 7, "#342442");
        rect(x + i, roof, 1, 4, "#abbdeb");
        rect(x + i, roof, 1, 2, "#fff0f0");
      }
      for (const dx of [-10, 7, -2]) {
        const wy = dx === -2 ? y - 20 : y - 10;
        glow(x + dx + 2, wy + 2, 11, "#ff992acc");
        rect(x + dx, wy, 5, 6, "#ffdf75");
        rect(x + dx + 2, wy, 1, 6, "#ab5041");
        rect(x + dx, wy + 2, 5, 1, "#ab5041");
      }
      rect(x - 2, y - 9, 5, 9, "#372742");
    }
    for (const side of [1, -1]) {
      const edge = side === 1 ? 0 : w;
      const space = Math.min(1, w / 440);
      cabin(edge + side * 76 * space, ground + 6);
      if (w > 390) cabin(edge + side * 119 * space, ground + 12);
      pine(edge + side * 39 * space, ground + 14, 74 * space);
      pine(edge + side * 8, ground + 24, 128 * space, true);
    }
    for (let x = 0; x < w; x++) {
      const drift = h - 20 + Math.sin(x / 40) * 5;
      rect(x, drift, 1, 26, "#728ece");
      rect(x, drift, 1, 2, "#ccdeff");
      rect(x, drift + 10 + 4 * Math.cos(x / 23), 1, 20, "#485e9b");
    }

    const bulbs = [];
    const spans = w < 300 ? 2 : 3;
    const sag = Math.min(16, h * .04);
    const wire = x => Math.round(2 + sag * Math.abs(Math.sin(x / w * spans * Math.PI)));
    for (let x = 0; x < w; x++) rect(x, wire(x), 1, 2, "#060e24");
    for (let x = 5; x < w; x += 13) {
      const y = wire(x) + 5;
      const color = ["#ffcb53", "#ff6c66", "#ffdb82", "#50e5ce"][bulbs.length % 4];
      rect(x - 1, y - 4, 3, 4, "#181930");
      glow(x, y + 1, 12, color + "77");
      rect(x - 2, y, 5, 4, color);
      rect(x - 1, y - 1, 3, 6, color);
      bulbs.push({ x, y });
    }
    const snow = Array.from({length: Math.round(w * h / 880)}, () => ({
      x: random() * w, y: random() * h, speed: 4 + random() * 10,
    }));
    let previous = performance.now(), wind = 0;
    function paint() {
      const now = performance.now();
      const t = stillTime ?? (now - start) / 1000;
      const dt = Math.min(.1, (now - previous) / 1000);
      previous = now;
      wind += (gust - wind) * (1 - Math.exp(-dt * 7));
      gust *= Math.exp(-dt * 2.2);
      ctx.drawImage(backdrop, 0, 0);
      ctx.fillStyle = "#fffbdc";
      bulbs.forEach(({x, y}, i) => {
        ctx.globalAlpha = 0.6 + Math.sin(t * 2.5 + i) * 0.4;
        ctx.fillRect(x - 1, y, 2, 3);
      });
      ctx.globalAlpha = 1;
      const flight = (t - .6) % 26;
      if ((stillTime !== null || !reduced.matches) && flight >= 0 && flight < 7) {
        const x = -68 + (w + 105) * flight / 7;
        sleigh(ctx, x, h * .118 + Math.sin(flight * 2.6), flight);
      }
      for (const flake of snow) {
        const {y, speed} = flake;
        flake.x = (flake.x + wind * dt * speed / 10 + w) % w;
        const x = (flake.x + Math.sin(t + y) * 4 + w) % w;
        const size = speed > 12 ? 2 : 1;
        ctx.globalAlpha = speed / 16;
        ctx.fillRect(Math.round(x), Math.floor((y + t * speed) % h), size, size);
      }
      ctx.globalAlpha = 1;
    }
    paint();
    if (stillTime === null && !reduced.matches) timer = setInterval(paint, 1000 / 20);
  }

  if (stillTime !== null) return resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener("pointermove", stirSnow, { passive: true });
  reduced.addEventListener("change", resize);
  return () => {
    clearInterval(timer);
    observer.disconnect();
    window.removeEventListener("pointermove", stirSnow);
    reduced.removeEventListener("change", resize);
  };
}
