// 第二幕の背景。たそがれの川から、霧の海辺へ
function paintSky2() {
  const [c, g] = sheet(VW, VH), R = pen(g), r = rng(21); dither(g, VW * D, 0, VH * D, ['#0c1a2c', '#12283a', '#1a3a48', '#285052', '#42685a', '#6e8462', '#a49a68', '#c8a868', '#c8a868', '#a49a68', '#8a8a68']);
  for (let i = 0; i < 90; i++) R(r() * VW, r() * 60, H, H, i % 3 ? '#6c98a0' : '#e0f0e0'); for (const k of [70, 54, 42]) blit(g, S.glow(k, '#e8d8a0'), 96 - k, 66 - k);
  const p = new Pix(70, 70); p.ell(35, 35, 25, 25, '#f0dca0'); p.clip = true; p.ell(32, 32, 24, 24, '#f8ecc0'); for (const [x, y, a, b] of [[28, 28, 6, 4], [42, 40, 7, 5], [32, 46, 4, 3], [44, 24, 4, 3]]) p.ell(x, y, a, b, '#e4c98c'); for (let i = 0; i < 120; i++) p.pt(8 + r() * 54, 8 + r() * 54, '#e0c68a'); blit(g, p.canvas(), 61, 31);
  const band = (y, h, col, n) => { for (let j = 0; j < h; j += H) for (let i = 0; i < n; i++) { const x = (i * 97 + y * 13) % VW - 40, w = 70 + (i * 53) % 90, e = 3 - Math.sqrt(Math.max(0, 9 - (j / h * 6 - 3) ** 2)); if (Math.round(j * 2) % 2 === 0 || j < h * .5) R(x + e * 3, y + j, w - e * 6, H, col); } };
  band(58, 3, '#4c7478', 3); band(74, 4, '#6c8c80', 4); band(92, 3, '#94a07c', 3); band(108, 4, '#c0b080', 4); band(120, 3, '#d8c08c', 3); return c;
}
function pine(g, x, y, h, col, hi, tr, seed, lean = 0) { // 枝を横に張った松
  const R = pen(g), r = rng(seed); for (let j = 0; j < h; j += H) { const u = j / h, w = 1.4 + (1 - u) * h * .055; R(x + Math.sin(u * 5 + seed) * h * .05 + lean * u * h - w, y - j, w * 2, H, tr[0]); R(x + Math.sin(u * 5 + seed) * h * .05 + lean * u * h - w, y - j, w * .7, H, tr[1]); if (r() > .6) R(x + Math.sin(u * 5 + seed) * h * .05 + lean * u * h - w + r() * w * 1.6, y - j, 1, H, tr[0]); }
  for (let i = 0; i < 7; i++) { const u = .42 + i * .1, cx = x + Math.sin(u * 5 + seed) * h * .05 + lean * u * h + (i % 2 ? 1 : -1) * h * .16 * (1.25 - u) * (i < 6 ? 1.3 : 0), cy = y - u * h, w = h * (.36 - i * .032); for (let j = 0; j < h * .11; j += H) { const e = w * Math.sqrt(Math.max(0, 1 - (1 - j / (h * .11)) ** 2)); R(cx - e, cy - h * .08 + j, e * 2, H, j < h * .035 ? hi : col); } for (let n = 0; n < w * 2.4; n++) { const a = (r() * 2 - 1) * w; R(cx + a, cy - h * .08 + r() * h * .1 - 1, H, 1.5, r() > .5 ? hi : col); } }
}
function paintFar2() {
  const W = 640, [c, g] = sheet(W, VH), R = pen(g); const ridge = (y0, a, f, s, col, hi) => { for (let x = 0; x < W; x += H) { const k = x / W * 6.2832, h = Math.sin(k * f + s) * a + Math.sin(k * (f * 2 + 1) + s * 2) * a * .45 + Math.sin(k * (f * 5 + 2)) * a * .14 + Math.abs(Math.sin(x * .8)) * .8; R(x, y0 - h, H, 150 - y0 + h, col); R(x, y0 - h, H, 1, hi); } };
  ridge(112, 15, 2, .6, '#4e7470', '#7a9a88'); ridge(126, 9, 3, 2.1, '#38605f', '#5f8a7c'); ridge(138, 5, 4, 4, '#274a4e', '#4a7068');
  for (let i = 0; i < 40; i++) { const x = (i * 71) % W, y = 116 + (i * 13) % 26; for (let j = 0; j < 2; j += H) R(x, y + j * 2, 40 + (i * 17) % 50, H, i % 2 ? '#86a090' : '#a8b094'); } return c;
}
function paintMid2() { // 川と海の中の小島、舟の影、遠い鳥居
  const W = 768, [c, g] = sheet(W, VH), R = pen(g), r = rng(9); const isle = (x, w, h) => { for (let i = -w; i < w; i += H) { const e = h * Math.pow(Math.max(0, 1 - (i / w) ** 2), .6) + Math.sin(i * .7) * .8; R(x + i, 150 - e, H, e + 1, '#1c3a3e'); R(x + i, 150 - e, H, 1, '#4c746a'); if (Math.sin(i * 3.3) > .3) R(x + i, 150 - e * .6, H, e * .4, '#142c32'); } };
  isle(120, 46, 13); isle(420, 60, 17); isle(660, 34, 10); [[104, 138, 34, 3, .2], [128, 138, 42, 5, -.1], [398, 134, 46, 2, -.2], [432, 132, 38, 8, .25], [660, 141, 30, 4, .1]].forEach(([x, y, h, s, l]) => pine(g, x, y, h, '#183638', '#3f6a5a', ['#142c32', '#2c4c4c'], s, l));
  for (const [x, w] of [[250, 34], [560, 28]]) { for (let j = 0; j < 5; j += H) R(x + j * .8, 148 + j, w - j * 1.6, H, '#12262c'); R(x + w * .5, 126, 1, 23, '#12262c'); R(x + w * .3, 128, w * .42, 14, '#8c9474'); R(x + w * .3, 128, 1, 14, '#c0bc90'); for (let i = 0; i < 4; i++) R(x + w * .3, 130 + i * 3.4, w * .42, H, '#5c6c5c'); }
  const t = 330; R(t - 13, 124, 2.5, 30, '#6c3a30'); R(t + 11, 124, 2.5, 30, '#6c3a30'); R(t - 18, 121, 37, 2.5, '#84483a'); R(t - 19, 120, 39, 1, '#c07c58'); R(t - 14, 128, 29, 2, '#6c3a30'); return c;
}
// 動く水面。横幅いっぱいに、奥ほど細かい波
function drawSea(g, cam) {
  const R = pen(g), T = G.t; ['#5c8478', '#47726e', '#386262', '#2c5257', '#22444c', '#1c3a44'].forEach((c, i) => R(0, 142 + i * 7.5, VW, i === 5 ? 24 : 8, c));
  for (let y = 0; y < 20; y++) { const Y = 143 + y * y * .06 + y * 1.05, sp = .12 + y * .012, n = 13; for (let i = 0; i < n; i++) { const x = ((i * 53 + y * 37 - cam * (.4 + y * .022) + T * sp * (y % 2 ? .5 : -.3)) % 430 + 430) % 430 - 30, w = 2 + ((i * 7 + y * 3) % 5) * (.5 + y * .16); R(x, Y, w, H, i % 4 ? (y < 8 ? '#9ab098' : '#5c9088') : (y < 10 ? '#e4d4a0' : '#a8c8b4')); } }
  for (let y = 0; y < 26; y++) { const w = 13 - y * .22 + Math.sin(T / 9 + y * 1.7) * 3; R(96 - w + Math.sin(T / 15 + y) * 2, 143 + y * 1.5, w * 2, H, y % 2 ? '#e8d49a' : '#f8ecc0'); }
}
function reeds(g, x, w, r, h0 = 30) { const R = pen(g); for (let i = 0; i < w * 1.3; i++) { const a = x + r() * w, h = h0 * (.5 + r() * .7), l = (r() - .5) * 9, k = ['#2c4a3c', '#48683f', '#6c8450', '#94a064'][i & 3]; for (let j = 0; j < h; j += H) R(a + l * (j / h) ** 2, GY + 1 - j, H, H, k); if (i % 6 === 0) for (let j = 0; j < 6; j += H) R(a + l - .5, GY + 1 - h - j + 2, 1.5, H, j < 1 ? '#5c4028' : '#8c6038'); } }
function rockArt(g, x, w, h, seed) {
  const p = new Pix(w + 8, h + 10), r = rng(seed), P = [[3, h + 6]]; const n = 7; P.push([2, h * .6 + 4]); for (let i = 0; i <= n; i++) P.push([4 + i * w / n, 4 + (i === 0 || i === n ? 3 : r() * 1.4)]); P.push([w + 5, h * .6 + 4], [w + 5, h + 6]); inked(p, q => q.poly(P, '#8c9080'), { r: 12, d: .1, k: 1, ex: (a, b) => Math.max(0, Math.sin(a * .35 + seed) + Math.sin(b * .5 + a * .2) - .9) * .5 });
  for (let i = 0; i < 4; i++) { const a = 8 + r() * (w - 12); p.path([[a, 8 + r() * 4], [a + 3 - r() * 6, 14 + r() * 6], [a + r() * 6, h]], SUMI); } p.clip = true; for (let i = 0; i < w * 3; i++) p.pt(3 + r() * w, 4 + r() * r() * 9, i % 2 ? '#6c7c4c' : '#94a064'); p.clip = false; blit(g, p.canvas(), x - 4, GY - h - 4);
}
function hutArt(g, x, w, seed) { // 茅葺きの番屋
  const R = pen(g), r = rng(seed), wy = GY - 40; R(x + 5, wy, w - 10, 40, INK); wood(g, x + 6, wy, w - 12, 40, '#665444', '#46382e', '#86705a', r); R(x + 6, wy, w - 12, 5, '#2c2422');
  const dx = x + w * .5 - 15; R(dx - 2, wy + 6, 34, 34, '#2c2422'); for (let i = 0; i < 30; i += 2.5) { R(dx + i, wy + 8, 2, 32, '#9a8858'); R(dx + i, wy + 8, H, 32, '#c4b078'); } for (const y of [15, 27]) R(dx, wy + y, 30, 1, '#5c4a30');
  for (const a of [x + 13, x + w - 32]) { lattice(g, a, wy + 13, 19, 12); } for (const a of [x + 6, x + w - 9]) { R(a, wy, 3, 40, '#3a2e28'); R(a, wy, H, 40, '#7c6450'); }
  // 干した網と浮き
  for (let i = 0; i < 26; i += 2.5) for (let j = 0; j < 14; j += H) { R(x + w - 36 + i + (j % 5) * .5, wy + 8 + j + Math.sin(i / 8) * 3, H, H, '#b8ac84'); R(x + w - 36 + i + 2.5 - (j % 5) * .5, wy + 8 + j + Math.sin(i / 8) * 3, H, H, '#7c7458'); }
  R(x - 5, GY - 54.5, w + 10, 1, INK); for (let j = 0; j < 19; j += H) { const e = j < 3 ? 1.5 : 0, k = j / 19; R(x - 4 + e - k * 2, GY - 54 + j, w + 8 - e * 2 + k * 4, H, ['#b4a068', '#9c8854', '#7c6a42', '#5c4e34'][Math.min(3, k * 4 | 0)]); } for (let i = 0; i < w * 5; i++) { const a = x - 4 + r() * (w + 7), y = GY - 53 + r() * 16; R(a, y, H, 1.5 + r() * 2.5, r() > .5 ? '#d4c084' : '#54462e'); } for (let i = 0; i < w + 10; i += 1) R(x - 5 + i, GY - 35.5, H, 1 + r() * 2.5, r() > .4 ? '#7c6a42' : '#40361f'); R(x - 4, GY - 54, w + 8, H, '#f0dca0'); for (let i = 8; i < w; i += 14) { R(x + i, GY - 56, 2, 4, '#5c4a30'); R(x + i, GY - 56, H, 4, '#a89058'); }
}
function bridgeArt(g, x, w, arc) { // 朱塗りの太鼓橋
  const R = pen(g), Y = u => GY - Math.sin(u * Math.PI) * arc; for (const k of [.25, .5, .75]) { const a = x + w * k; R(a - 2.5, Y(k) + 5, 5, 60, INK); R(a - 2, Y(k) + 5, 4, 60, '#6c2c28'); R(a - 2, Y(k) + 5, 1, 60, '#a84c3c'); }
  for (let i = 0; i <= w; i += H) { const y = Y(i / w); R(x + i, y - 17, H, 3, '#7c2c28'); R(x + i, y - 17, H, 1, '#e07858'); R(x + i, y - 9, H, 1.5, '#8c3630'); R(x + i, y - H, H, 8, INK); R(x + i, y, H, 3, Math.round(i * 2) % 9 < 1 ? '#54382a' : '#a87c54'); R(x + i, y, H, H, '#f0cc94'); R(x + i, y + 3, H, 4, '#8c3630'); R(x + i, y + 3, H, 1, '#c85c48'); }
  for (let i = 6; i < w; i += 18) { const y = Y(i / w); R(x + i - 1.5, y - 19, 4, 19, INK); R(x + i - 1, y - 18, 3, 18, '#a8403a'); R(x + i - 1, y - 18, H, 18, '#e88868'); if ((i - 6) % 54 === 0) { R(x + i - 2, y - 23, 5, 4, INK); R(x + i - 1.5, y - 22.5, 4, 3.5, '#d0a858'); R(x + i - 1, y - 24, 3, 2, '#f0d088'); } }
}
// 浜に打ち上げられた古い船。折れた帆柱と、肋骨のような船べり
function wreck(g, x0) {
  const R = pen(g), r = rng(64), rib = (x, h, l, w) => { for (let j = 0; j < h; j += H) { const u = j / h, X = x + l * u * u, W = w * (1 - u * .45); R(X - W / 2 - H, GY + 1 - j, W + 1, H, INK); R(X - W / 2, GY + 1 - j, W, H, '#5c4a3c'); R(X - W / 2, GY + 1 - j, W * .35, H, '#94785c'); if (r() > .7) R(X, GY + 1 - j, 1, H, '#2c2420'); } };
  for (const [x, h, l] of [[118, 21, -7], [134, 26, -6], [150, 23, -4], [168, 27, 3], [184, 22, 5], [200, 17, 7]]) rib(x0 + x, h, l, 4); for (let i = 104; i < 212; i += H) { const y = GY - 4 - Math.sin((i - 104) / 108 * 3.14) * 3; R(x0 + i, y - H, H, 5.5, INK); R(x0 + i, y, H, 4, Math.round(i * 2) % 23 < 1 ? '#2c2420' : '#6c5644'); R(x0 + i, y, H, 1, '#b89870'); }
  rib(x0 + 366, 104, -20, 6); for (const [y, w] of [[88, 34], [58, 26]]) for (let i = -w; i < w * .5; i += H) { const Y = GY - y + i * .16; R(x0 + 350 + i, Y - H, H, 3.5, INK); R(x0 + 350 + i, Y, H, 2.5, '#6c5644'); R(x0 + 350 + i, Y, H, H, '#b89870'); }
  for (let i = -31; i < 12; i += H) { const L = 17 + Math.sin(i * .5) * 5 + Math.sin(i * 1.7) * 4 - Math.max(0, i) * .5; for (let j = 0; j < L; j += H) { if (Math.hypot((i + 14) / 5, (j - 10) / 4) < 1) continue; R(x0 + 350 + i + Math.sin(j * .3) * .8, GY - 85 + i * .16 + j, H, H, Math.round(i * 2) % 9 < 1 ? '#6c705c' : (i + j) % 7 < 2 ? '#8c8c70' : '#a8a484'); } }
  for (let i = 0; i < 60; i += H) R(x0 + 330 - i * .5, GY - 82 + i * 1.3, H, 1, i % 3 < 1 ? '#c0b088' : '#6c6048');
}
function paintWorld2(st) {
  const [c, g] = sheet(st.w, VH), r = rng(15), R = pen(g), sand = st.sandX, lerp = x => clamp((x - sand + 160) / 320, 0, 1);
  for (const [x, h, s, l] of [[90, 78, 3, .12], [604, 90, 5, -.1], [990, 70, 8, -.15], [1170, 84, 2, .1], [1552, 92, 6, -.14], [2030, 100, 4, .16], [2150, 80, 9, -.12], [2400, 96, 7, -.1], [2560, 88, 11, .12], [2900, 104, 13, -.16]]) pine(g, x, GY + 2, h, '#24463c', '#5c8458', ['#2c2424', '#6c5848'], s, l);
  for (const [x, w] of [[270, 60], [392, 40], [558, 54], [800, 50], [930, 80], [1118, 40], [1480, 100], [1330, 40]]) reeds(g, x, w, r); for (const [x, w] of st.huts) hutArt(g, x, w, x);
  for (const [x, n] of st.crates) for (let i = 0; i < n; i++) crate(g, x + i * 28 + 1, GY - 26);
  for (const [x, w] of st.stands) { // 干物の棚
    for (const k of [4, w - 8]) { R(x + k - H, GY - 44, 5, 44, INK); R(x + k, GY - 44, 4, 44, '#6c5440'); R(x + k, GY - 44, 1, 44, '#a88c68'); } R(x - H, GY - 46.5, w + 1, 6, INK); R(x, GY - 46, w, 5, '#94744c'); R(x, GY - 46, w, 1, '#f0d49c'); for (let i = 0; i < w; i += 5) R(x + i, GY - 46, H, 5, '#5c442c'); R(x + 6, GY - 32, w - 12, 1, '#c0b088'); for (let i = 10; i < w - 10; i += 9) { const p = new Pix(8, 18); inked(p, q => { q.ell(3.5, 7, 2, 5, '#a8a48c'); q.poly([[3.5, 11], [1, 15], [6, 15]], '#a8a48c'); }, { r: 3 }); p.pt(3, 4, SUMI); blit(g, p.canvas(), x + i - 4, GY - 32); } }
  // 川べりのお地蔵さま
  for (const x of [584, 1140, 2130]) { const p = new Pix(24, 36); inked(p, q => { q.rect(4, 30, 15, 4, '#8c9080'); q.poly([[6, 30], [5, 20], [8, 15], [15, 15], [18, 20], [17, 30]], '#a8a894'); q.ell(11.5, 10.5, 5, 5.4, '#b4b49c'); }, { r: 6, d: .1 }); p.poly([[6, 16], [17, 16], [15, 23], [8, 23]], '#a8403a'); arcL(p, 9.5, 10, 1.4, .8, .3, 2.8); arcL(p, 13.5, 10, 1.4, .8, .3, 2.8); blit(g, p.canvas(), x - 12, GY - 34); }
  // 誠の旗(出発点)
  R(30, GY - 96, 3.5, 96, INK); R(30.5, GY - 96, 2.5, 96, '#a06c44'); for (let j = 0; j < 62; j += H) { const e = Math.sin(j / 9) * .8; R(32.5 + e, GY - 90 + j, 31, H, INK); for (let i = 0; i < 30; i += H) { const zig = 62 - j < 4 + (5 - Math.abs(i % 10 - 5)) * 2.2; R(33 + e + i, GY - 90 + j, H, H, zig ? '#f6f4f8' : '#2360bd'); } } const t = textImg('誠', '#ffffff', null, 46, 'EdoFude'); blit(g, t, 48 - t.width / D / 2, GY - 88);
  // 地面: 草の道から砂浜へ
  const A = ['#5c5a44', '#4a4a3c', '#3a3c34', '#b0a878', '#7c8058'], B = ['#a8946c', '#8c7a5c', '#6c604c', '#f0dcA0'.toLowerCase(), '#c8b080']; for (let x = 0; x < st.w; x += 2) { const k = lerp(x), C = A.map((a, i) => mix(a, B[i], k)); R(x, GY, 2, 40, C[0]); R(x, GY + 13, 2, 27, C[1]); R(x, GY + 24, 2, 20, C[2]); R(x, GY, 2, H, C[3]); R(x, GY + H, 2, 2, C[4]); }
  for (let i = 0; i < st.w * 4; i++) { const x = r() * st.w, k = lerp(x), u = r(), y = GY + 2 + u * 30; R(x, y, H + r() * (1 + u * 4), H, i % 2 ? mix('#7c7a5c', '#d0b888', k) : mix('#34362e', '#74644c', k)); }
  for (let i = 0; i < st.w / 9; i++) { const x = r() * st.w, k = lerp(x), y = GY + 6 + r() * 22; if (k > .5 && i % 3) { const w = 2 + r() * 2; R(x, y, w, 1.5, '#f4e8c8'); R(x + H, y - H, w - 1, H, '#fffaf0'); R(x + 1, y + H, H, 1, '#c09080'); } else { const w = 2 + r() * 5; R(x - H, y + 1.5, w + 1, 1.5, '#2c2c28'); R(x, y, w, 2, '#848878'); R(x + H, y - H, w - 1, 1, '#b0b4a0'); } }
  for (let x = 0; x < sand; x += 1.5) if (r() > .3) for (let j = 0; j < 2; j++) R(x + r() * 2, GY - 1 - r() * 4, H, 5, r() > .5 ? '#48683f' : '#8ca060');
  for (const [a, b] of st.pits) { g.clearRect(a, GY - 6, b - a, 46); R(a, GY + 14, b - a, 30, '#16323c'); for (const [x, s] of [[a, 1], [b, -1]]) for (let i = 0; i < 5; i++) { const q = x + (s > 0 ? -i * 4 - 3 : i * 4), h = 30 - i * 2; R(q - H, GY - 2 + i * .6, 4.5, h, INK); R(q, GY - 1.5 + i * .6, 3.5, h, '#6c5440'); R(q, GY - 1.5 + i * .6, 1, h, '#a88c68'); R(q, GY - 1.5 + i * .6, 3.5, 1, '#d8c094'); } }
  for (const x of [1688, 1780, 1868]) { R(x, GY - 14, 4, 50, INK); R(x + H, GY - 13.5, 3, 50, '#54443a'); R(x + H, GY - 13.5, 1, 50, '#8c745c'); R(x + H, GY - 13.5, 3, 1, '#d0b890'); }
  wreck(g, st.bossX);
  for (const b of st.bridges) bridgeArt(g, ...b); for (const [x, w, h] of st.rocks) rockArt(g, x, w, h, x);
  for (const x of [2340, 2660, 2860]) { for (let i = 0; i < 4; i++) { const a = x + i * 6; for (let j = 0; j < 8; j += H) R(a + Math.sin(j) * .8, GY - j, 1, H, i % 2 ? '#5c6c3c' : '#84904c'); } } return c;
}
function paintFore2() { const [c, g] = sheet(900, VH), R = pen(g), r = rng(3); for (const x of [120, 610]) for (let i = 0; i < 26; i++) { const a = x + (r() + r() - 1) * 90, y = r() * 16 - 4; for (let k = 0; k < 16; k++) { const q = -2.6 + k * .33, L = 7 + r() * 5; for (let j = 0; j < L; j += H) R(a + Math.cos(q) * j, y - Math.sin(q) * j * .55 + 3, H, H, '#0a1a20'); } } return c; }
STAGE1.paint = () => ({ sky: paintSky(), far: paintFar(), mid: paintMid(), world: paintWorld(STAGE1), fore: paintFore() }); STAGE1.tint = ['#b8a070', '#a89468', '#b0a07c'];
STAGE2.paint = () => ({ sky: paintSky2(), far: paintFar2(), mid: paintMid2(), world: paintWorld2(STAGE2), fore: paintFore2() }); STAGE2.tint = ['#647888', '#5c7080', '#64747c']; STAGE2.sea = drawSea; STAGE2.rain = true; STAGE2.water = ['#d8f0e0', '#8cb8ac', '#5c9088', '#3c6c6c', '#28505a'];
