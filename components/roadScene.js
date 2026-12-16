// Ulaanbaatar in the same 240 × 145 coordinate space as the interiors.
export function drawRoad(ctx, progress, light, reduced) {
  const p = reduced ? .5 : progress;
  const ink = "#192943", snow = "#ecf8ff", gold = "#ffce58";
  const { night, hour } = light;
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  ctx.save();
  ctx.scale(4, 4);
  box(0, 0, 240, 91, light.gradient(0, 74));
  const sunY = 13 + (hour - 12) ** 2 * 1.8;
  const sunX = 188 - p * 12;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 29);
  halo.addColorStop(0, "#fffbc5ac");
  halo.addColorStop(1, "#ffdc8800");
  box(sunX - 29, sunY - 29, 58, 58, halo);
  for (let y = -8; y <= 8; y++) {
    const w = Math.round(Math.sqrt(68 - y * y));
    box(sunX - w, sunY + y, 2 * w, 1, "#fff5c7");
  }
  for (let i = 0; i < 6; i++) {
    const x = i * 54 - p * 11 - 14, y = 9 + i * 16 % 30;
    box(x, y, 36, 1, "#fff4dc70");
    box(x + 8, y - 2, 19, 2, "#fff4dc66");
    box(x + 11, y - 3, 8, 1, "#fff4dc66");
  }
  for (let x = 0; x < 240; x++) {
    const u = x + Math.floor(p * 17);
    const y = Math.round(52 + Math.sin(u * .065) * 7 + Math.cos(u * .19) * 2);
    box(x, y, 1, 90 - y, "#6578a6");
    box(x, y, 1, 2 + u % 4, "#d4e4f8");
    box(x, y + 7, 1, 4, "#8292b9");
  }
  for (let i = 0; i < 26; i++) {
    const x = i * 12 - Math.floor(p * 44), y = 55 + (i * 23) % 18;
    box(x, y, 11, 90 - y, i % 2 ? "#43678d" : "#567da0");
    box(x, y, 11, 1, snow);
    for (let j = y + 3; j < 86; j += 5) {
      box(x + 2, j, 3, 2, (i + j) % 5 < night * 4 ? gold : "#85b3cd");
      box(x + 7, j, 2, 2, "#294769");
    }
  }

  // Gandan's white temple, red pillars and tiered green eaves.
  function gandan(x) {
    box(x - 24, 57, 48, 32, "#e9c598");
    box(x - 21, 59, 35, 29, "#fff0cc");
    box(x - 8, 71, 16, 17, "#783242");
    box(x - 5, 73, 10, 15, ink);
    for (const dx of [-18, -13, 11, 16]) box(x + dx, 73, 3, 7, "#543744");
    box(x - 1, 22, 2, 13, gold);
    box(x - 2, 26, 4, 3, "#fff2a8");
    for (let i = 0; i < 3; i++) {
      const y = 31 + i * 13, w = 16 + i * 7;
      box(x - w + 5, y + 7, w * 2 - 10, 8, "#912e37");
      for (let dx = 7 - w; dx < w - 5; dx += 6) box(x + dx, y + 9, 2, 5, gold);
      for (let dx = -w; dx <= w; dx++) {
        const edge = Math.abs(dx) / w;
        const top = y + Math.round(6 * edge ** .7) - (edge > .88 ? 3 : 0);
        box(x + dx, top, 1, y + 8 - top, "#126863");
        box(x + dx, top, 1, 1, snow);
        box(x + dx, y + 7 - (edge > .88 ? 2 : 0), 1, 1, gold);
      }
    }
  }

  function palace(x) {
    box(x - 48, 53, 96, 35, "#c6cada");
    box(x - 49, 52, 98, 2, snow);
    for (let i = -46; i < 45; i += 5) {
      for (let y = 56; y < 81; y += 6) box(x + i, y, 3, 4, night > .5 ? "#ffd28a" : "#48668e");
    }
    box(x, 28, 1, 19, ink);
    box(x + 1, 29, 13, 7, "#ef3546");
    box(x + 5, 29, 5, 7, "#2272cc");
    box(x + 2, 31, 1, 3, gold);
    box(x - 27, 49, 55, 36, "#39435f");
    for (let y = 0; y < 8; y++) box(x - 15 - y * 2, 42 + y, 31 + y * 4, 1, "#365479");
    box(x - 15, 42, 31, 1, snow);
    box(x - 31, 50, 63, 3, "#fff0cd");
    box(x - 28, 54, 57, 2, "#c99359");
    for (const dx of [-26, -20, -14, -9, 9, 14, 20, 26]) {
      box(x + dx - 1, 56, 3, 23, "#c3ab92");
      box(x + dx - 1, 56, 2, 23, "#ffefd2");
      box(x + dx - 2, 56, 5, 2, "#ffefd2");
    }
    // Bronze figure and broad snow-covered steps.
    box(x - 2, 61, 5, 5, "#ad7947");
    box(x - 4, 66, 9, 8, "#845435");
    box(x - 6, 69, 13, 3, "#c99051");
    box(x - 6, 74, 13, 5, "#553846");
    for (let i = 0; i < 4; i++) {
      box(x - 29 - i * 3, 79 + i * 2, 59 + i * 6, 2, "#8a93ac");
      box(x - 29 - i * 3, 79 + i * 2, 59 + i * 6, 1, snow);
    }
  }

  // The Blue Sky's sail narrows to a point above curved bands of glass.
  function blueSky(x) {
    for (let y = 0; y < 75; y++) {
      const f = y / 74;
      const left = x - 15 + Math.round(7 * f);
      const w = Math.round(3 + 38 * Math.sin(f * 2.12));
      box(left, 12 + y, w, 1, "#194884");
      box(left + 1, 12 + y, w - 2, 1, y % 4 ? "#328dc5" : "#235c9c");
      box(left + Math.floor(w * .55), 12 + y, Math.ceil(w * .22), 1, y % 4 ? "#75d1ee" : "#51a4c8");
      box(left, 12 + y, 2, 1, "#bcefff");
      box(left + w - 2, 12 + y, 2, 1, "#dff9ff");
      if (y % 4 === 2 && night > .4) {
        for (let i = 4; i < w - 4; i += 6) if ((i + y) % 5) box(left + i, 12 + y, 3, 1, gold);
      }
    }
    box(x - 14, 83, 47, 6, ink);
    box(x - 14, 83, 47, 2, snow);
  }

  const offset = Math.round(52 - 104 * p);
  gandan(34 + offset);
  palace(120 + offset);
  blueSky(194 + offset);
  ctx.globalAlpha = night * .32;
  box(0, 0, 240, 90, "#321b58");
  ctx.globalAlpha = 1;
  box(0, 88, 240, 57, "#283955");
  box(0, 88, 240, 5, snow);
  box(0, 91, 240, 2, "#9bb7da");
  for (let i = 0; i < 12; i++) {
    box(i * 24 - Math.floor(p * 360) % 24, 104, 13, 1, "#c3d9e6");
  }
  for (let i = 0; i < 5; i++) {
    const x = i * 94 - Math.floor(p * 188);
    box(x, 65, 2, 25, ink);
    box(x, 63, 10, 2, ink);
    box(x + 5, 65, 6, 2, "#fff5a4");
    box(x - 1, 86, 4, 4, ink);
  }
  box(0, 115, 240, 30, "#152441");
  box(0, 115, 240, 3, "#afcce9");
  box(0, 115, 240, 1, snow);
  for (const [x, color] of [[51, snow], [132, gold]]) {
    const a = x + Math.round(44 * (p - .5));
    box(a - 1, 108, 58, 3, "#152039");
    window.drawXLVan(a, 79 + Math.round(Math.sin(p * 38 + x * .1)), color);
  }
  for (let i = 0; i < 95; i++) {
    box((i * 83 + 240 - Math.floor(p * 90)) % 240,
      (i * 43 + Math.floor(p * (20 + i % 40))) % 115, 1, 1, "#ffffffa8");
  }
  box(50, 130, 140, 2, "#384a68");
  box(50, 130, Math.round(140 * progress), 2, gold);
  ctx.restore();
}
