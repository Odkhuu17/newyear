// Draw the landscape once per resize. Only snow and bulbs change each frame.
export function winterScene(canvas) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const backdrop = document.createElement("canvas");
  const sky = backdrop.getContext("2d");
  const ctx = canvas.getContext("2d");
  let timer;

  function resize() {
    clearInterval(timer);
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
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
    const wire = x => Math.round(2 + 16 * Math.abs(Math.sin(x / w * spans * Math.PI)));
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
    function paint() {
      const t = performance.now() / 1000;
      ctx.drawImage(backdrop, 0, 0);
      ctx.fillStyle = "#fffbdc";
      bulbs.forEach(({x, y}, i) => {
        ctx.globalAlpha = 0.6 + Math.sin(t * 2.5 + i) * 0.4;
        ctx.fillRect(x - 1, y, 2, 3);
      });
      for (const {x, y, speed} of snow) {
        const size = speed > 12 ? 2 : 1;
        ctx.globalAlpha = speed / 16;
        ctx.fillRect(Math.round(x + Math.sin(t + y) * 4), Math.floor((y + t * speed) % h), size, size);
      }
      ctx.globalAlpha = 1;
    }
    paint();
    if (!reduced.matches) timer = setInterval(paint, 1000 / 20);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  reduced.addEventListener("change", resize);
  return () => {
    clearInterval(timer);
    observer.disconnect();
    reduced.removeEventListener("change", resize);
  };
}
