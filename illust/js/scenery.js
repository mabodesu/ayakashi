// 背景の絵。座標はゲーム内の単位で、0.5 が実際の1ドット。
const H = 1 / D;
const pen = g => (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(snap(a), snap(b), Math.max(H, snap(w)), Math.max(H, snap(h))); };
function dither(g, W, Y0, Y1, cols) { // 細かい座標で塗る
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], im = g.getImageData(0, Y0, W, Y1 - Y0), C = cols.map(rgb), n = cols.length - 1;
  for (let y = 0; y < Y1 - Y0; y++) for (let x = 0; x < W; x++) { const t = y / (Y1 - Y0) * n, i = Math.floor(t), c = C[Math.min(n, i + ((t - i) * 16 > B[(y % 4) * 4 + x % 4] ? 1 : 0))]; im.data.set([...c, 255], (y * W + x) * 4); }
  g.putImageData(im, 0, Y0);
}
function paintSky() {
  const [c, g] = sheet(VW, VH), R = pen(g), r = rng(4);
  dither(g, VW * D, 0, VH * D, ['#0d0b2a', '#15143e', '#1d1c50', '#2a2566', '#3b2e76', '#523884', '#6e4289', '#8a4c88', '#a65a84', '#c06c80']);
  for (let i = 0; i < 230; i++) { const y = r() * 120; R(r() * VW, y, H, H, ['#6f6fb8', '#a8a8e0', '#ffffff'][i % 3]); }
  for (const [x, y, L] of [[40, 30, 2], [180, 18, 2.5], [340, 86, 1.5], [110, 58, 2], [222, 30, 1.5], [70, 90, 1.5]]) { R(x - L, y, L * 2 + H, H, '#cfd4ff'); R(x, y - L, H, L * 2 + H, '#cfd4ff'); R(x - H, y, 1.5, H, '#fff'); }
  for (const k of [76, 58, 46]) blit(g, S.glow(k, '#c8b0f0'), 290 - k, 52 - k);
  const p = new Pix(84, 84); p.ell(42, 42, 33, 33, '#fff0c4'); p.clip = true; p.ell(37, 37, 33, 33, '#fff8dc'); p.ell(33, 33, 29, 29, '#fffdf0');
  for (const [x, y, a, b] of [[32, 32, 8, 6], [50, 46, 9, 7], [38, 56, 6, 4], [54, 28, 5, 4], [24, 46, 4, 5], [44, 38, 5, 3]]) { p.ell(x, y, a, b, '#f3dfac'); p.ell(x - 1, y - 1, a * .6, b * .6, '#ecd49a'); }
  for (let i = 0; i < 140; i++) p.pt(10 + r() * 64, 10 + r() * 64, i % 2 ? '#efdba6' : '#ffffff'); blit(g, p.canvas(), 248, 10);
  // 浮世絵ふうの横雲
  const cloud = (x, y, w, col, hi) => { for (const [dx, dy, k] of [[0, 0, 1], [w * .16, -3, .55], [w * .3, 3, .6]]) { for (let j = 0; j < 4; j += H) { const e = 2 - Math.sqrt(Math.max(0, 4 - (j - 2) * (j - 2))); R(x + dx + e, y + dy + j, w * k - e * 2, H, j < 1 ? hi : col); } } };
  cloud(-10, 76, 130, '#4a3c88', '#6a5cac'); cloud(230, 63, 100, '#7a68ac', '#a898d4'); cloud(262, 74, 150, '#5a4892', '#7c6ab4'); cloud(150, 103, 170, '#663f8c', '#8a5ca8'); cloud(300, 110, 120, '#6f4590', '#9664ac'); cloud(-20, 116, 130, '#784a90', '#a06cac');
  return c;
}
function roofShape(g, x, y, w, h, col, hi, lo = col) { // 反りのある屋根
  const R = pen(g); for (let j = 0; j < h; j += H) { const t = j / h, e = (w / 2) * (.42 + .22 * t + .36 * t * t * t); R(x - e, y + j, e * 2, H, col); if (hi && Math.round(j / H) % 3 === 0) R(x - e, y + j, e * .96, H, hi); R(x - e, y + j, 1, H, hi || col); }
  for (let i = -w / 2 + 2; i < w / 2; i += 2.5) R(x + i, y + h - 1.5, H, 1.5, lo); R(x - w * .22, y - 1, w * .44, 1.5, hi || col);
}
function paintFar() {
  const W = 640, [c, g] = sheet(W, VH), R = pen(g), r = rng(12);
  // 富士
  for (let y = 0; y < 90; y += H) { const e = 8 + Math.pow(y / 90, 1.4) * 150; R(470 - e, 92 + y, e * 2, H, '#4a3a80'); R(470 - e, 92 + y, e * .8, H, '#56458e');
    const j1 = Math.sin(y * 1.7) * 2.5 + Math.sin(y * .6) * 3, sn = 15 + j1; if (y < 26) for (let x = -e; x < e; x += H) { const lim = 13 + Math.abs(Math.sin(x * .55)) * 9 + Math.sin(x * 1.7) * 2; if (y < lim) R(470 + x, 92 + y, H, H, x < e * .15 ? (y < 1 ? '#ffffff' : '#cfc6f0') : '#8d7fc4'); } }
  for (let x = 0; x < W; x += H) { const h = 24 + Math.sin(x / W * 6.283 * 2) * 9 + Math.sin(x / W * 6.283 * 5 + 1) * 5 + Math.abs(Math.sin(x * .9)) * 1.6 + Math.sin(x * 2.3); R(x, 176 - h, H, 60, '#372a64'); R(x, 176 - h, H, 1, '#54458a'); }
  // 江戸城
  const cx = 170; for (let y = 0; y < 40; y += H) { const e = 46 + y * y * .012 + y * .3; R(cx - e, 140 + y, e * 2, H, '#2d2258'); }
  for (let y = 142, n = 0; y < 180; y += 3, n++) for (let x = cx - 47 - n * .5 + (n % 2) * 3; x < cx + 44 + n * .5; x += 6) { const w = 4 + r() * 1.5; R(x, y, w, 2.5, x < cx ? '#43367a' : '#372b68'); R(x, y, w, H, '#5e4f9a'); }
  [[142, 84], [122, 64], [103, 46], [86, 30]].forEach(([y, w]) => { R(cx - w / 2 + 6, y - 12, w - 12, 14, '#a398d4'); R(cx + 4, y - 12, w / 2 - 10, 14, '#6a5aa4'); R(cx - w / 2 + 6, y - 4, w - 12, 5, '#3c3070'); R(cx - w / 2 + 6, y - 4, w - 12, H, '#54458a'); for (let x = cx - w / 2 + 10; x < cx + w / 2 - 9; x += 6) { R(x, y - 9.5, 3, 4, '#231a4a'); if (r() > .3) { R(x + H, y - 9, 2, 3, '#ffcf70'); R(x + 1, y - 9, H, 3, '#231a4a'); } } });
  [[126, 92], [107, 72], [89, 54], [70, 40]].forEach(([y, w], i) => { roofShape(g, cx, y, w, 10, '#231a4a', '#453a80', '#151030'); if (i < 3) { for (let j = 0; j < 7; j += H) R(cx - j * 1.3, y - 1 + j, j * 2.6, H, j < 1 ? '#6a5cac' : '#2d2258'); R(cx - 1, y + 3, 2, 1.5, '#c8a040'); } });
  for (const d of [-9, 8]) { R(cx + d, 66, 1.5, 4, '#f0cc60'); R(cx + d + (d < 0 ? -1 : 1), 65, 1.5, 1.5, '#f0cc60'); }
  return c;
}
function paintMid() {
  const W = 768, [c, g] = sheet(W, VH), R = pen(g), r = rng(31);
  for (let x = -10; x < W - 30;) {
    const w = 44 + (r() * 40 | 0), h = 34 + (r() * 30 | 0), y = 184 - h, cx = Math.min(x + w / 2, W - w / 2 - 8), L = cx - w / 2 + 4, B = w - 8;
    R(L, y, B, 80, '#221a45'); R(L, y, 4, 80, '#30265c'); for (let i = 3; i < B; i += 3) R(L + i, y + 4, H, 76, '#1b1438'); R(L, y + 27, B, 1, '#3b3068');
    if (r() > .25) { const k = r() > .4 ? ['#f2a848', '#ffd488'] : ['#c47838', '#e8a058'], wx = cx - 8; R(wx - 1, y + 13, 18, 11, '#150f2e'); R(wx, y + 14, 16, 9, k[0]); R(wx + 2, y + 15, 11, 4, k[1]); for (let i = 2.5; i < 16; i += 2.5) R(wx + i, y + 14, H, 9, '#4a2c3c'); R(wx, y + 18, 16, H, '#4a2c3c'); }
    roofShape(g, cx, y - 8, w + 10, 12, '#181236', '#3a2f70', '#0e0a24'); if (r() > .6) { R(cx + w * .2, y - 14, 5, 8, '#181236'); R(cx + w * .2 - 1, y - 14, 7, 1.5, '#3a2f70'); } x += w + (r() * 8 | 0);
  }
  for (const x of [300, 660]) { // 火の見櫓
    for (let y = 96; y < 190; y += H) { const e = 8 + (y - 96) * .07; R(x - e, y, 1.5, H, '#231a46'); R(x + e, y, 1.5, H, '#130e2c'); } for (let y = 108; y < 186; y += 14) { const e = 8 + (y - 96) * .07; R(x - e, y, e * 2 + 1, 1.5, '#1b143a'); for (let j = 0; j < 14; j += H) { R(x - e + j / 14 * e * 2, y + j, 1, H, '#181236'); R(x + e - j / 14 * e * 2, y + j, 1, H, '#181236'); } }
    R(x - 13, 94, 28, 2.5, '#1b143a'); R(x - 13, 94, 28, H, '#5a4c94'); for (let i = -12; i < 14; i += 3) R(x + i, 88, H, 6, '#2d2456'); R(x - 13, 88, 28, 1, '#3a2f70'); roofShape(g, x + 1, 68, 34, 9, '#181236', '#4a3d84', '#0e0a24'); R(x - 9, 77, 1.5, 18, '#1b143a'); R(x + 9, 77, 1.5, 18, '#1b143a'); const p = new Pix(10, 10); p.ell(5, 5, 2.5, 3, ['#7a5020', '#c89040', '#ffe090']); blit(g, p.canvas(), x - 4, 78);
  }
  return c;
}
const NOREN = [['#1f3a84', '#3a63c0', '#16285e'], ['#a02c38', '#dc5a54', '#741c30'], ['#356a50', '#5fa57c', '#224a3c']];
function tileRoof(g, x, y, w, h) {
  const R = pen(g); R(x - H, y - H, w + 1, h + 3, INK); R(x, y, w, h, '#3a4780');
  for (let j = 3; j < h; j += 2.5) { R(x, y + j, w, 2.5, j / h > .6 ? '#35427a' : '#3f4d88'); R(x, y + j + 2, w, H, '#212a56'); }
  for (let i = 0; i < w; i += 3) { R(x + i, y + 3, 1, h - 3, '#5a6db2'); R(x + i, y + 3, H, h - 3, '#7e94d8'); R(x + i + 2, y + 3, H, h - 3, '#28325f'); }
  R(x, y, w, 3, '#4c5b9a'); R(x, y, w, H, '#c4d6ff'); R(x, y + 1, w, H, '#7a8ed0'); R(x, y + 2.5, w, H, '#212a56'); for (let i = 4; i < w; i += 5) R(x + i, y + .5, H, 2, '#2c3566');
  for (let i = .5; i < w - 2; i += 3) { R(x + i, y + h - 1, 2.5, 2.5, '#7e94d8'); R(x + i + H, y + h - H, 1.5, 1.5, '#4a5a9c'); R(x + i + 1, y + h, H, H, '#c4d6ff'); }
  for (const [a, k] of [[x - 3, '#8ea4e4'], [x + w - 4, '#5868a8']]) { R(a - H, y - 3.5, 8, 7, INK); R(a, y - 3, 7, 6, k); R(a + 1.5, y - 1.5, 4, 3.5, '#35427a'); R(a + 2.5, y - H, 2, 1.5, k); R(a, y - 3, 7, H, '#dce8ff'); }
}
function shoji(g, x, y, w, h) {
  const R = pen(g); R(x - 1, y - 1, w + 2, h + 2, INK); for (let j = 0; j < h; j += H) R(x, y + j, w, H, mix('#ffedb8', '#f6b45c', Math.min(1, Math.abs(j / h - .45) * 1.7)));
  for (let i = 4; i < w; i += 4) R(x + i, y, H, h, '#8a5636'); for (let j = 5; j < h; j += 5) R(x, y + j, w, H, '#8a5636'); for (let i = 0; i <= w; i += 22) R(x + Math.min(i, w - 1), y, 1.5, h, '#5c3628');
}
function lattice(g, x, y, w, h) { const R = pen(g); shoji(g, x, y, w, h); for (let i = 1; i < w; i += 2.5) { R(x + i, y, 1, h, '#4a2e28'); R(x + i, y, H, h, '#7c5038'); } R(x, y + h / 2, w, 1, '#4a2e28'); }
function wood(g, x, y, w, h, base, dark, lite, r) { const R = pen(g); R(x, y, w, h, base); for (let i = 0; i < w; i += 4) { R(x + i, y, H, h, dark); R(x + i + H, y, H, h, lite); } for (let n = 0; n < w * h / 46; n++) { const a = x + r() * w, b = y + r() * (h - 5); R(a, b, H, 2 + r() * 5, n % 3 ? dark : lite); } for (let n = 0; n < w / 24; n++) { const a = x + 2 + r() * (w - 4), b = y + 3 + r() * (h - 6); R(a, b, 1.5, 2, dark); R(a + H, b + H, H, 1, lite); } }
function lantern(g, x, y) {
  blit(g, S.glow(28, '#ffb040'), x - 28, y - 20); const p = new Pix(18, 26); p.part(q => { for (let j = -7; j <= 7; j += H) { const w = 5.2 * Math.sqrt(1 - j * j / 78), rb = (j + 9) % 2; for (let i = -w; i <= w; i += H) { const u = i / 5.2; q.pt(9 + i, 12 + j, rb < .5 ? '#d8702c' : u < -.4 ? '#fff2b8' : u < .2 ? '#ffd468' : u < .6 ? '#ffac40' : '#e27c2c'); } } });
  p.part(q => { q.rect(6, 3, 7, 2, '#2c2340'); q.rect(6, 3, 7, H, '#7c68a8'); q.rect(6, 19, 7, 2, '#2c2340'); q.line(9.5, 0, 9.5, 3, '#7a5a40'); }); p.line(9.5, 21, 9.5, 24, '#c8283a', 1.2); blit(g, p.canvas(), x - 9, y - 4);
}
function signBoard(g, s, x, y) { const R = pen(g), w = [...s].length * 14 + 8; R(x - 2, y - 1, w + 4, 23, INK); R(x - 1, y, w + 2, 21, '#9a623a'); R(x - 1, y, w + 2, 1, '#eebc80'); R(x - 1, y + 20, w + 2, 1, '#5c3628'); R(x + 1, y + 2.5, w - 2, 16, '#f4dfb0'); R(x + 1, y + 2.5, w - 2, 1, '#c8ac7c'); for (let i = 0; i < w / 5; i++) R(x + 2 + i * 5, y + 5 + (i * 7) % 11, 3, H, '#e4cb94'); [...s].forEach((ch, i) => { const t = textImg(ch, '#2c1a28', null, 28, 'EdoFude'); blit(g, t, x + 4 + i * 14 + 7 - t.width / D / 2, y - .5); }); }
function paintHouse(g, [x, w, up, sign, nk]) {
  const R = pen(g), wy = GY - 44, r = rng(x);
  if (up) { const [ux, uw] = up; R(ux, GY - 92, uw, 34, INK); wood(g, ux + 1, GY - 92, uw - 2, 34, '#564650', '#3d303e', '#6e5a64', r); lattice(g, ux + 12, GY - 84, uw - 24, 16); R(ux + 9, GY - 86, uw - 18, 1.5, '#8c6048'); R(ux + 4, GY - 67, uw - 8, 2, '#a8784c'); R(ux + 4, GY - 67, uw - 8, H, '#e0ac74'); for (let i = 5; i < uw - 5; i += 4) R(ux + i, GY - 65, 1, 5, '#7e5438'); R(ux + 1, GY - 92, uw - 2, 3, '#2c2230'); tileRoof(g, ux - 5, GY - 106, uw + 10, 13); }
  R(x, wy, w, 44, INK); wood(g, x + 1, wy, w - 2, 44, '#6e4c3a', '#4e342c', '#8a644a', r); R(x + 1, wy, w - 2, 4, '#34222a');
  const dx = x + (w * .5 | 0) - 22; R(dx - 3, wy, 50, 44, '#34222a'); shoji(g, dx, wy + 6, 44, 37); R(dx, wy + 34, 44, 9, '#7a5038'); for (let i = 1; i < 44; i += 3) R(dx + i, wy + 34, H, 9, '#54362a'); R(dx, wy + 34, 44, H, '#b87c50');
  lattice(g, x + 10, wy + 10, (w / 2 | 0) - 42, 18); R(x + 7, wy + 29, (w / 2 | 0) - 35, 2.5, '#9a6c46'); R(x + 7, wy + 29, (w / 2 | 0) - 35, H, '#e0ac74');
  const rx = dx + 54, rw = x + w - rx - 8; if (rw > 16) { R(rx, wy + 6, rw, 28, '#e4d8c6'); R(rx, wy + 6, rw, 2.5, '#a898a0'); for (let n = 0; n < rw * 1.4; n++) R(rx + r() * (rw - 2), wy + 9 + r() * 24, 1 + r() * 2, H, n % 2 ? '#d2c4b6' : '#f4ecdc'); R(rx, wy + 34, rw, 10, '#40303a'); for (let i = 0; i < rw; i += 4) R(rx + i, wy + 34, H, 10, '#5c4852'); R(rx, wy + 34, rw, H, '#7c6470'); }
  for (const q of [x + 1, dx - 5, dx + 47, x + w - 5]) { R(q, wy, 4, 44, '#46302a'); R(q, wy, H, 44, '#9a6c4e'); R(q + 1.5, wy + 5, H, 30, '#35231f'); R(q + 3.5, wy, H, 44, '#2a1a1c'); }
  const N = NOREN[nk]; R(dx - 4, wy + 4, 52, 1.5, '#e0b070'); R(dx - 4, wy + 5.5, 52, H, '#7a5038');
  for (let i = 0; i < 4; i++) { const a = dx + i * 11; for (let j = 0; j < 15.5; j += H) { const e = Math.sin(j / 4 + i) * .4; R(a + e, wy + 6 + j, 10.5, H, N[0]); R(a + e, wy + 6 + j, 1.5, H, N[1]); R(a + e + 5 + Math.sin(j / 5) * .5, wy + 6 + j, H, H, N[2]); R(a + e + 9.5, wy + 6 + j, 1, H, N[2]); } const p = new Pix(10, 10); p.ell(4.5, 4.5, 3, 3, '#f8f0e0'); p.ell(4.5, 4.5, 2, 2, N[0]); p.ell(4.5, 4.5, .8, .8, '#f8f0e0'); blit(g, p.canvas(), a + .5, wy + 8.5); }
  R(x + 1, wy, w - 2, 3, 'rgba(18,10,34,.55)'); tileRoof(g, x - 6, GY - 60, w + 12, 16); const sw = [...sign].length * 14 + 8; signBoard(g, sign, x + w - sw - 10, GY - 67); lantern(g, dx - 12, wy + 6); lantern(g, dx + 57, wy + 6);
}
function willow(g, x, r) {
  const R = pen(g); for (let y = 0; y < 96; y += H) { const o = Math.sin(y / 17) * 4, w = 4.5 + y / 17 + (y > 88 ? (y - 88) * .7 : 0); R(x + o - w / 2 - H, GY - 96 + y, w + 1, H, INK); R(x + o - w / 2, GY - 96 + y, w, H, '#46333f'); R(x + o - w / 2, GY - 96 + y, w * .3, H, '#7c5c60'); if (r() > .5) R(x + o - w / 2 + r() * w * .8, GY - 96 + y, 1 + r(), H, r() > .5 ? '#2c1f2c' : '#64484e'); }
  for (let i = 0; i < 150; i++) { const a = (r() + r() - 1) * 40, L = 24 + r() * 46, y0 = GY - 108 + Math.abs(a) * .42 + r() * 12, k = ['#1e4848', '#2b5c56', '#3d7c68', '#59a078', '#86c890'][Math.min(4, i / 32 | 0)]; for (let j = 0; j < L; j += H) { const X = x + a + Math.sin(j / 12 + i) * 2 + a * j / 140; R(X, y0 + j, H, H, k); if (Math.round(j * 2) % 5 < 2) R(X + (Math.round(j * 2) % 10 < 5 ? H : -H), y0 + j, H, H, k); } }
}
function crate(g, x, y) { const R = pen(g), r = rng(x); R(x - H, y - H, 27, 27, INK); for (let j = 0; j < 26; j += 6.5) { R(x, y + j, 26, 6.5, '#a0683e'); R(x, y + j, 26, H, '#c88e5a'); R(x, y + j + 6, 26, H, '#5c3828'); } for (let n = 0; n < 34; n++) R(x + r() * 22, y + r() * 25, 2 + r() * 5, H, n % 2 ? '#7e4e32' : '#ba8050'); for (let i = 0; i < 24; i += H) { R(x + 1 + i, y + i, H, 2.5, '#c48a54'); R(x + 1 + i, y + i, H, H, '#eebc80'); R(x + 1 + i, y + i + 2.5, H, H, '#5c3828'); } for (const [a, k] of [[0, '#c48a54'], [23, '#8c5838']]) { R(x + a, y, 3, 26, k); R(x + a + 2.5, y, H, 26, '#5c3828'); for (const b of [2, 12, 22]) R(x + a + 1, y + b, 1, 1, '#3a2630'); } R(x, y, 26, 2, '#d89c64'); R(x, y, 26, H, '#ffd49a'); }
function paintGround(g, st) {
  const R = pen(g), r = rng(77); R(0, GY, st.w, 40, '#574460'); R(0, GY + 13, st.w, 27, '#4c3b58'); R(0, GY + 23, st.w, 20, '#3f3050');
  R(0, GY, st.w, H, '#dcbcb8'); R(0, GY + H, st.w, 1, '#a88490'); R(0, GY + 1.5, st.w, 2, '#8c6c7c'); R(0, GY + 3.5, st.w, 3, '#6f5670');
  for (let i = 0; i < st.w * 4.5; i++) { const t = r(), y = GY + 2 + t * 30; R(r() * st.w, y, H + r() * (1 + t * 4), H, t < .2 ? (i % 2 ? '#c09ca4' : '#7a5e72') : ['#6f5670', '#35284a', '#80647c', '#5e4a66'][i % 4]); }
  for (let i = 0; i < st.w / 12; i++) { const x = r() * st.w, y = GY + 6 + r() * 22, w = 2 + r() * 5; R(x - H, y + 1.5, w + 1, 1.5, '#32263f'); R(x, y, w, 2, '#7f6a86'); R(x + H, y - H, w - 1, 1, '#a48eaa'); R(x + H, y - H, w * .5, H, '#d0b8cc'); }
  for (let i = 0; i < st.w / 22; i++) { const x = r() * st.w; for (let j = 0; j < 5; j++) R(x + j * 1.2, GY - 1 - r() * 3, H, 3.5, j % 2 ? '#3d7c68' : '#64a47c'); }
  for (const [a, b] of st.pits) { // 掘割
    g.clearRect(a, GY - 5, b - a, 45); R(a, GY + 14, b - a, 30, '#182658');
    for (const x of [a - 9, b]) { let n = 0; for (let y = 0; y < 32; y += 5) for (let k = 0; k < 2; k++, n++) { const w = 4.5; R(x + k * w, GY + y, w, 5, INK); R(x + k * w, GY + y, w - H, 4.5, ['#74729a', '#64628a', '#807ea6'][n % 3]); R(x + k * w, GY + y, w - H, H, '#a8a6cc'); R(x + k * w + 1, GY + y + 2, 1.5, H, '#4c4a72'); } R(x - 2, GY - 1, 13, 3, '#a4a2c6'); R(x - 2, GY - 1, 13, H, '#e0e0f8'); R(x - 2, GY + 1.5, 13, H, '#4c4a72'); }
  }
}
// 町はずれの墓場。板塀のむこうに、古い墓石と卒塔婆、枯れ木が並ぶ
function graveyard(g, st) {
  const R = pen(g), r = rng(91), x0 = st.bossX;
  const tree = (x, y, a, L, w) => { if (L < 5) return; const n = Math.ceil(L * 2), b = (r() - .5) * .5; let X = x, Y = y; for (let i = 0; i < n; i++) { const q = a + b * i / n + Math.sin(i * .3) * .06; X += Math.cos(q) * .5; Y += Math.sin(q) * .5; const W = w * (1 - i / n * .35); R(X - W / 2, Y, W, 1, '#231a34'); if (W > 1.4) R(X - W / 2, Y, W * .3, H, '#5c4a6c'); } tree(X, Y, a - .35 - r() * .4, L * .72, w * .62); tree(X, Y, a + .3 + r() * .45, L * .66, w * .58); };
  tree(x0 + 26, GY - 10, -1.5, 34, 7); tree(x0 + 362, GY - 10, -1.7, 38, 7.5);
  for (const [x, h] of [[48, 66], [56, 58], [64, 63], [146, 60], [153, 68], [232, 64], [240, 57], [318, 66], [326, 60]]) { const X = x0 + x, l = (r() - .5) * 5; for (let j = 0; j < h; j += H) { const o = l * j / h, k = j > h - 9 ? (Math.round(j * 2) % 5 < 2 ? 1 : 0) : 0; R(X + o - H, GY - j, 5 - k * 1.5, H, INK); R(X + o, GY - j, 3.5 - k * 1.5, H, '#6c5c70'); R(X + o, GY - j, 1, H, '#a492ac'); if (j > 22 && j < h - 12 && Math.round(j * 2) % 7 < 4) R(X + o + 1, GY - j, 1.5, H, '#2c2038'); } }
  for (const [x, h, w, t] of [[84, 46, 17, 0], [108, 38, 15, 0], [128, 54, 18, 1], [176, 42, 16, 0], [198, 50, 18, 1], [216, 38, 14, 0], [262, 44, 17, 0], [284, 56, 19, 1], [304, 40, 15, 0]]) {
    const X = x0 + x, p = new Pix(w + 14, h + 8), c = (w + 14) / 2, B = h + 5, K = ['#7c7890', '#6c6a86', '#8a849a'][x % 3]; inked(p, q => { q.rect(c - w / 2 - 3, B - 12, w + 6, 12, K); if (t) { q.rect(c - w / 2, B - 24, w, 12, K); q.ell(c, B - 30, w * .42, 6, K); q.poly([[c - w / 2 - 3, B - 36], [c - w * .25, B - 43], [c + w * .25, B - 43], [c + w / 2 + 3, B - 36]], K); q.ell(c, B - h + 5, 3.4, 5, K); } else { q.rect(c - w / 2 + 1, B - h + 3, w - 2, h - 14, K); q.ell(c, B - h + 4, w / 2 - 1.4, 3, K); } }, { r: 7, d: .08, ink: '#2a2440', line: INK, ex: (a, b) => Math.max(0, Math.sin(a * .7 + x) + Math.sin(b * .4 + a * .2) - 1.1) * .5 });
    if (!t) for (let j = 0; j < h - 24; j += 4) { p.line(c - 1.6, B - h + 9 + j, c + 1.6, B - h + 9 + j + (j % 3) * .4, '#2a2440', 1.2); p.line(c, B - h + 8 + j, c - .6, B - h + 11 + j, '#2a2440', 1.2); } p.clip = true; for (let i = 0; i < 40; i++) p.pt(c - w / 2 + r() * w, B - h + 1 + r() * r() * 16, i % 2 ? '#4c6c58' : '#6c8c6c'); blit(g, p.canvas(), X - c, GY - B); }
}
// 町角のお稲荷さん。朱の鳥居と、狐の石像
function inari(g, x) {
  const R = pen(g); for (const d of [-21, 17]) { R(x + d - H, GY - 56, 6, 56, INK); R(x + d, GY - 56, 5, 56, '#a83a34'); R(x + d, GY - 56, 1.5, 56, '#e0705c'); R(x + d + 4, GY - 56, 1, 56, '#6c2230'); R(x + d - 1, GY - 5, 7, 5, '#2c2438'); }
  R(x - 25, GY - 45, 51, 4.5, INK); R(x - 24.5, GY - 44.5, 50, 3.5, '#a83a34'); R(x - 24.5, GY - 44.5, 50, H, '#e88868'); for (let i = -33; i < 34; i += H) { const y = GY - 62 - Math.pow(Math.abs(i) / 33, 2.4) * 3.4; R(x + i, y - 1, H, 8.5, INK); R(x + i, y, H, 3, '#2c2438'); R(x + i, y - H, H, H, '#6c5a86'); R(x + i, y + 3, H, 3.5, '#b8443a'); R(x + i, y + 3, H, H, '#f09070'); } R(x - 4, GY - 57, 9, 13, INK); R(x - 3, GY - 56, 7, 11, '#e8d4a4'); ['稲', '荷'].forEach((c, i) => { const t = textImg(c, '#2c1a28', null, 11, 'EdoMoji'); blit(g, t, x + .5 - t.width / D / 2, GY - 57 + i * 5.2); });
  for (let i = -18; i < 18; i += H) { const y = GY - 40 + Math.cos(i / 18 * 1.57) * 5; R(x + i, y, H, 2.5, Math.round(i * 2) % 5 < 2 ? '#a89060' : '#dcc898'); } for (const i of [-10, 0, 10]) for (let j = 0; j < 8; j += H) R(x + i + (Math.floor(j / 2) % 2) * 1.5, GY - 34 + j, 2, H, '#f4f0f8');
  for (const s of [-1, 1]) { const p = new Pix(28, 40), K = '#a8a4b0'; inked(p, q => { q.rect(6, 28, 17, 10, '#7c7890'); q.poly([[9, 28], [9, 18], [13, 13], [18, 15], [19, 28]], K); q.path([[9, 26], [4.5, 20], [6, 12]], K, 4); q.ell(16, 10, 4.6, 4, K); q.poly([[18, 9], [24, 11.4], [18, 13.4]], K); q.poly([[12.4, 8], [12.4, 2], [16, 6.4]], K); q.poly([[16, 7], [18, 2], [19.6, 8]], K); }, { r: 5, d: .04, ink: '#2a2440', line: INK }); p.line(17, 9.6, 19, 10, SUMI, 1.2); p.poly([[11, 14], [18, 15], [17.4, 19], [10.6, 18]], '#c8443c'); g.save(); const X = x + s * 36; g.translate(X, 0); g.scale(-s, 1); blit(g, p.canvas(), -14, GY - 38); g.restore(); }
}
function paintWorld(st) {
  const [c, g] = sheet(st.w, VH), r = rng(5), R = pen(g);
  const fence = (a, b, h) => { R(a, GY - h, b - a, h, INK); for (let x = a; x < b; x += 5) { const k = r(); R(x, GY - h + 3, 4.5, h - 3, k > .7 ? '#584466' : k > .3 ? '#4b3a57' : '#43334f'); R(x, GY - h + 3, H, h - 3, '#745f88'); for (let n = 0; n < 3; n++) R(x + 1 + r() * 3, GY - h + 5 + r() * (h - 14), H, 3 + r() * 7, '#352843'); if (k > .8) R(x + 2, GY - h + 8 + r() * 14, 1, 1.5, '#2c2038'); } for (const y of [9, h - 8]) { R(a, GY - y, b - a, 2, '#5c4a6c'); R(a, GY - y, b - a, H, '#8a749c'); R(a, GY - y + 2, b - a, H, '#241a34'); } R(a, GY - h, b - a, 3, '#6e5a82'); R(a, GY - h, b - a, H, '#d0bce4'); R(a, GY - h + 2.5, b - a, H, '#241a34'); };
  let from = 0; for (const [a, b] of st.pits) { fence(from, a, 34); from = b; } fence(from, st.bossX - 16, 34); graveyard(g, st); fence(st.bossX - 16, st.w, 26);
  for (const x of [225, 436, 860, 1650, 1905, 2470, 2690, 2830]) willow(g, x, r);
  st.houses.forEach(h => paintHouse(g, h));
  for (const [x, n] of st.crates) for (let i = 0; i < n; i++) crate(g, x + i * 28 + 1, GY - 26);
  for (const [x, w] of st.stands) { for (const k of [4, w - 9]) { R(x + k - H, GY - 42, 6, 42, INK); R(x + k, GY - 42, 5, 42, '#74462f'); R(x + k, GY - 42, 1, 42, '#c08658'); R(x + k + 2, GY - 40, H, 34, '#50301f'); } R(x + 6, GY - 24, w - 12, 2.5, '#5c3628'); R(x + 6, GY - 24, w - 12, H, '#a06a44'); R(x - H, GY - 46.5, w + 1, 8, INK); R(x, GY - 46, w, 7, '#9a623a'); R(x, GY - 46, w, 1, '#ffd49a'); for (let i = 0; i < w; i += 6) { R(x + i, GY - 46, H, 7, '#5c3828'); R(x + i + 2, GY - 43, 3, H, '#c08658'); } }
  inari(g, 2770);
  // 誠の旗(出発点)
  R(30, GY - 96, 3.5, 96, INK); R(30.5, GY - 96, 2.5, 96, '#a06c44'); R(30.5, GY - 96, H, 96, '#e0ac74'); for (let j = 0; j < 62; j += H) { const e = Math.sin(j / 9) * .8, a = 33 + e; R(a - H, GY - 90 + j, 31, H, INK); for (let i = 0; i < 30; i += H) { const zig = 62 - j < 4 + (5 - Math.abs(i % 10 - 5)) * 2.2, f = (i + j * .1) % 7 < .7; R(a + i, GY - 90 + j, H, H, zig ? (f ? '#c8c4d8' : '#f6f4f8') : f ? '#184a98' : i < 2 ? '#5a98ec' : '#2360bd'); } } R(30, GY - 91, 34, 1.5, '#a06c44'); const t = textImg('誠', '#ffffff', null, 46, 'EdoFude'); blit(g, t, 48 - t.width / D / 2, GY - 88);
  paintGround(g, st); return c;
}
function paintFore() { const [c, g] = sheet(900, VH), R = pen(g), r = rng(8); for (const x of [90, 640]) for (let i = 0; i < 70; i++) { const a = r() * 100 - 50, L = 10 + r() * 46; for (let j = 0; j < L; j += H) { const X = x + a + Math.sin(j / 9 + i) * 2; R(X, j, H, H, '#0f0b24'); if (Math.round(j * 2) % 6 < 3) R(X + (j % 6 < 3 ? H : -1), j, 1, H, '#0f0b24'); } } return c; }
