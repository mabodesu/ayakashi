// 第一幕と第二幕の中ボス、味方の豆腐小僧、小判などの絵。画風の決まりと共通の道具は yokai.js
/* 朧車: 夜の大路をきしませて走る牛車。すだれの代わりに、恨めしげな大きな顔がはまっている。f 車輪の回り open 口をあける */
S.oboro = (f, open) => cached('obo' + f + open, () => {
  const p = new Pix(150, 104), X = 66, F = 98, T = F - 66, W = '#6c523a', W2 = '#8a6c4a', r = rng(33), SK = '#cdbf98';
  const wheel = (cx, cy, R, d) => { inked(p, q => { for (let a = 0; a < 6.283; a += .012) for (let k = R - 4; k <= R; k += H1) q.pt(cx + Math.cos(a) * k, cy + Math.sin(a) * k, W2); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + f * Math.PI / 16; q.line(cx, cy, cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3), W2, 2); } q.ell(cx, cy, 4.6, 4.6, W2); }, { r: 5, d }); p.ell(cx, cy, 1.8, 1.8, SUMI); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + f * Math.PI / 16 + .39; p.line(cx + Math.cos(a) * (R - 3.6), cy + Math.sin(a) * (R - 3.6), cx + Math.cos(a) * R, cy + Math.sin(a) * R, SUMI); } };
  wheel(X + 12, F - 17, 16, .42);
  // 長柄。もう引く牛はいない
  inked(p, q => { q.path([[X - 40, F - 22], [X + 34, F - 20], [X + 74, F - 26]], W, 3); q.line(X + 71, F - 31, X + 73, F - 19, W, 3); }, { r: 3, d: .12 });
  // 屋形と、反った屋根
  inked(p, q => q.poly([[X - 36, T + 12], [X + 26, T + 12], [X + 28, F - 21], [X - 38, F - 21]], (x, y) => Math.abs((x + 200) % 8) < .6 || Math.abs(y - T - 26) < .8 ? '#4c3a2a' : W), { r: 16, d: .14, ex: (x, y) => Math.max(0, Math.sin(x * .5) + Math.sin(y * .3 + x * .1) - 1.2) * .4 });
  for (const [x, w] of [[-31, 15], [-12, 14]]) { p.part(q => q.rect(X + x, T + 17, w, 13, '#2a2018'), SUMI); for (let i = 0; i < 6; i++) p.line(X + x, T + 18.4 + i * 2.2, X + x + w - 1, T + 18.4 + i * 2.2 + (i === 3 ? 1 : 0), i % 2 ? '#a08a5c' : '#7c6a44'); }
  inked(p, q => q.poly([[X - 45, T + 15], [X - 40, T + 6], [X - 24, T - 1], [X - 4, T - 3], [X + 16, T - 1], [X + 32, T + 6], [X + 38, T + 15], [X + 28, T + 11.6], [X - 4, T + 8.4], [X - 36, T + 11.6]], '#4c4638'), { r: 9, d: .1, ex: (x, y) => Math.abs((x + 200) % 5) < .7 ? .3 : 0 });
  for (let i = 0; i < 15; i++) { const x = X - 40 + i * 5 + r() * 3; p.line(x, T + 12, x + r() * 2 - 1, T + 16 + r() * 5, i % 2 ? '#8a7c58' : '#4c4638'); }
  // 前にせり出した顔
  const cx = X + 27, cy = T + 27, m = open ? 8.5 : 2.6;
  strands(p, Array.from({ length: 17 }, (_, i) => { const a = -20 + i * 2.4; return [[[cx + a * .8, cy - 18], [cx + a * 1.1 - 2, cy - 8], [cx + a * 1.05 - 5 - (i % 3), cy + 10 + (i * 7) % 13]], 1.7]; }));
  inked(p, q => { q.ell(cx, cy - 2, 20, 20, SK); q.ell(cx + 2, cy + 9 + m * .4, 16.6, 13 + m * .5, SK); q.ell(cx + 16, cy + 3, 6, 4.6, SK); }, { r: 15, d: .02, k: .95, ex: (x, y) => Math.max(0, 1 - Math.hypot((x - cx - 13) / 6, (y - cy - 12) / 4)) * .3 });
  strands(p, [-15, -12, -9, -5, 0, 5, 9].map((a, i) => [[[cx + a * .3 - 2, cy - 23], [cx + a - 2, cy - 18], [cx + a * 1.25 - 1, cy - 12 + (i * 5) % 4]], 1.6]));
  eye(p, cx - 4, cy - 4, 6.6, open ? 1.6 : 1.2, open ? 0 : 1.4, { pr: open ? 1.4 : 2, lid: open ? 0 : .36, bag: 4, skin: SK, ry: 6 }); eye(p, cx + 11, cy - 5, 5, 1, open ? 0 : 1.2, { pr: open ? 1.2 : 1.7, lid: open ? 0 : .3, bag: 3, skin: SK, ry: 5.2 });
  p.path([[cx - 12, cy - 11], [cx - 6, cy - 14.4], [cx + 1, cy - 12]], SUMI, 1.8); p.path([[cx + 7, cy - 12.6], [cx + 12, cy - 14], [cx + 16, cy - 11]], SUMI, 1.8); arcL(p, cx + 17, cy + 4, 2.6, 2, .4, 3, SUMI, 1.3); for (let i = 0; i < 3; i++) arcL(p, cx + 2, cy - 17 + i * 2, 9 - i, 2.6, 3.6, 5.8);
  p.part(q => q.ell(cx + 6, cy + 14 + m * .3, 12, m, '#2c1614')); for (const [a, s] of open ? [[-3, -1], [3, -1], [10, -1], [1, 1], [8, 1]] : [[-1, -1], [7, -1]]) p.part(q => q.rect(cx + a, cy + 14 + m * .3 + (s < 0 ? -m : m - 4.4), 4, open ? 4.6 : 2.6, '#d2c698'), SUMI); if (open) inked(p, q => q.ell(cx + 7, cy + 19, 6.5, 2.6, '#a8584a'), { r: 3 }); for (const i of [-1, 1]) arcL(p, cx + 6 + i * 13, cy + 13, 3, 7, i > 0 ? -1 : 2.2, i > 0 ? 1 : 4.2);
  wheel(X - 10, F - 19, 19, .02); return { img: rim(p), ox: X, oy: F };
});

/* 牛鬼: 浜に出る、牛の頭に蜘蛛の体の妖怪。濡れ女と組んで人を待つという。f 0-3 歩く pose 0 ふだん 1 身構える 2 口をあける 3 へばる */
S.ushi = (f, pose) => cached('ushi' + f + pose, () => {
  const p = new Pix(150, 110), X = 66, F = 102, low = pose === 1 ? 8 : pose === 3 ? 12 : 0, Y = F - 34 + low, K = '#6e6248', HD = '#8a7a58', r = rng(51);
  const leg = (sx, fx, up, d, t) => { const s = Math.sign(fx - sx) || 1, w = Math.sin((f / 4 + t) * 6.283), x = X + fx + w * 4, y = F - Math.max(0, Math.cos((f / 4 + t) * 6.283)) * 4 * (pose ? 0 : 1); inked(p, q => { q.path([[X + sx, Y + 2], [X + (sx + fx) / 2 + s * 5, Y - up + low * .6], [x + s * 1, Y + 14 - low * .4]], K, 5.4); q.path([[x + s * 1, Y + 14 - low * .4], [x, y - 2]], K, 3.6); q.poly([[x - 2.4, y - 5], [x + 2.4, y - 5], [x + s * 5, y + .6]], '#cfc296'); }, { r: 5, d, ex: (a, b) => Math.sin(a * 2 + b * 1.3) > .8 ? .3 : 0 }); for (let i = 0; i < 5; i++) { const u = i / 5; p.line(x + s * (2 + u), Y + 14 + u * 14 - low * .4, x + s * (5 + u), Y + 12 + u * 14 - low * .4, SUMI); } };
  leg(-14, -34, 20, .4, .5); leg(2, 14, 14, .4, .2); leg(12, 40, 22, .4, .8);
  // 毛むくじゃらの胴
  inked(p, q => { q.ell(X - 20, Y - 6, 27, 21, K); q.ell(X + 6, Y - 2, 18, 15, K); }, { r: 16, d: .1, ex: (x, y) => Math.abs(Math.sin((x - X + 20) * .16 + Math.sin(y * .1))) < .14 && x < X ? .5 : 0 });
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = .5 + r() * .52, x = X - 20 + Math.cos(a) * 26 * d, y = Y - 6 + Math.sin(a) * 20 * d; p.line(x, y, x - 1.6 + Math.cos(a) * 3, y + 2 + Math.sin(a) * 2, i % 3 ? SUMI : '#a4946c'); }
  for (let i = 0; i < 4; i++) arcL(p, X - 24, Y - 8, 6 + i * 4.6, 4 + i * 4, 3.4, 5.6, '#a4946c', 1.2);
  leg(-18, -50, 24, .06, 0); leg(-4, -14, 12, .06, .7); leg(8, 27, 18, .06, .35);
  // 牛の頭
  const hx = X + 29, hy = Y - 9 + (pose === 3 ? 10 : 0) - (pose === 2 ? 3 : 0), m = pose === 2 ? 8 : 0;
  for (const s of [0, 1]) inked(p, q => q.poly(s ? [[hx + 3, hy - 10], [hx + 12, hy - 14], [hx + 19, hy - 21], [hx + 17, hy - 34], [hx + 14, hy - 23], [hx + 9, hy - 18], [hx + 1, hy - 15]] : [[hx - 6, hy - 9], [hx - 16, hy - 12], [hx - 23, hy - 20], [hx - 19, hy - 33], [hx - 17, hy - 21], [hx - 12, hy - 17], [hx - 4, hy - 14]], '#cfc296'), { r: 4, d: s ? .02 : .15, ex: (x, y) => Math.abs((y + 100) % 3) < .6 ? .4 : 0 });
  if (m) { inked(p, q => q.poly([[hx - 6, hy + 8], [hx + 20, hy + 14], [hx + 17, hy + 14 + m + 5], [hx + 4, hy + 12 + m + 4], [hx - 7, hy + 14]], HD), { r: 6, d: .12 }); p.part(q => q.poly([[hx + 1, hy + 9], [hx + 20, hy + 11], [hx + 17, hy + 12 + m], [hx + 4, hy + 10 + m]], '#2c1614')); for (const a of [6, 11, 15]) p.part(q => q.poly([[hx + a, hy + 13 + m], [hx + a + 3, hy + 13 + m], [hx + a + 1.5, hy + 8 + m]], '#d2c698')); }
  inked(p, q => { q.ell(hx - 2, hy - 2, 14, 13, HD); q.poly([[hx - 8, hy + 6], [hx + 4, hy - 9], [hx + 20, hy + 2], [hx + 24, hy + 9], [hx + 18, hy + 14], [hx + 2, hy + 13]], HD); q.ell(hx + 18, hy + 7.4, 7.4, 6.4, '#a8966c'); }, { r: 11, d: .03 });
  inked(p, q => q.poly([[hx - 12, hy - 7], [hx - 24, hy - 9], [hx - 26, hy - 5], [hx - 14, hy - 1]], HD), { r: 4, d: .14 });
  eye(p, hx + 2, hy - 2, 4.8, pose === 3 ? .3 : 1.1, pose === 3 ? 1.6 : .2, { pr: 1.4, lid: pose === 3 ? .56 : pose ? 0 : .22, bag: 3, skin: HD, ry: 4.4 }); eye(p, hx + 12.4, hy - 3.4, 3.2, .8, .2, { pr: 1.1, lid: pose === 3 ? .5 : .1, bag: 1, skin: HD, ry: 3.6 });
  p.path([[hx - 4, hy - 7], [hx + 2, hy - 9.4], [hx + 7, hy - 6]], SUMI, 2); p.path([[hx + 10, hy - 7.4], [hx + 14, hy - 8.6], [hx + 16.4, hy - 6]], SUMI, 1.8); p.ell(hx + 21, hy + 5, 1.5, 1.2, SUMI); p.ell(hx + 15.4, hy + 5.6, 1.6, 1.2, SUMI); if (!m) { p.path([[hx + 4, hy + 11], [hx + 12, hy + 12.4], [hx + 22, hy + 11]], SUMI, 1.3); for (const a of [8, 17]) p.part(q => q.poly([[hx + a, hy + 12], [hx + a + 3, hy + 12], [hx + a + 1.4, hy + 7.6]], '#d2c698')); }
  strands(p, [-9, -6, -3, 0, 3].map((a, i) => [[[hx + a - 2, hy - 14], [hx + a, hy - 11], [hx + a + 1 + (i % 2), hy - 7.5]], 1.5])); for (const a of [6, 10, 14]) p.line(hx + a, hy + 14 + m * 1.5, hx + a - 1, hy + 19 + m * 1.4 + a % 4, '#4c4030');
  return { img: rim(p), ox: X, oy: F };
});
// 牛鬼の吐く毒の霧
S.doku = f => cached('doku' + f, () => { const p = new Pix(40, 34), r = rng(3 + f); for (let i = 0; i < 9; i++) { const a = i * .7 + f * .5, x = 19 + Math.cos(a) * (i ? 8 : 0), y = 18 + Math.sin(a) * (i ? 6 : 0), R = 6 + (i + f) % 3; for (let Y = -R; Y <= R; Y += H1) for (let Q = -R; Q <= R; Q += H1) { const d = Math.hypot(Q, Y) / R; if (d < 1 && BLUE((x + Q) * D | 0, (y + Y) * D | 0) > d * .8) p.pt(x + Q, y + Y, d < .5 ? '#c8c07c' : i % 2 ? '#8a8a4c' : '#6c6a44'); } } return { img: p.canvas(), ox: 19, oy: 18 }; });

/* 豆腐小僧: 江戸の草双紙の人気者。笠をかぶり、紅葉豆腐をお盆にのせて立っている。悪さはしない */
S.tofu = (f, has) => cached('tofu' + f + has, () => {
  const p = new Pix(56, 60), X = 25, F = 55, b = f % 2, T = F - 24 + b, SK = '#e0d0a8', KI = '#8c5a48';
  for (const s of [-1, 1]) inked(p, q => { q.line(X + s * 3, F - 8, X + s * 3.4, F - 2, SK, 3); q.ell(X + s * 3.4 + 1.4, F - 1.4, 3, 1.2, SK); }, { r: 3, d: s < 0 ? .2 : 0 });
  inked(p, q => q.poly([[X - 5, T], [X + 5, T], [X + 8.5, F - 6], [X - 8.5, F - 6]], (x, y) => (Math.floor((x + 90) / 3) + Math.floor((y + 90) / 3)) % 4 === 0 ? '#c8a878' : KI), { r: 6, d: .03 }); inked(p, q => q.rect(X - 7, T + 8, 14, 2.6, '#b8a468'), { r: 2 });
  inked(p, q => { q.ell(X + 1, T - 6, 9, 8, SK); }, { r: 7, d: 0, k: .8 }); eye(p, X - 1.4, T - 5.4, 2.8, .6, .2, { pr: 1, lid: .1, bag: 1, skin: SK }); eye(p, X + 5.6, T - 5.4, 2.4, .4, .2, { pr: .9, lid: .1, bag: 1, skin: SK }); p.path([[X, T - .6], [X + 3, T + .6], [X + 6, T - .8]], SUMI, 1.2); inked(p, q => q.path([[X + 4, T + .4], [X + 4.4, T + 2.6]], '#b8685a', 2.4), { r: 2 });
  inked(p, q => q.poly([[X - 15, T - 9], [X - 1, T - 20], [X + 3, T - 20], [X + 17, T - 9], [X + 1, T - 6.6]], '#a89058'), { r: 7, d: .04, ex: (x, y) => Math.abs(((x - X - 1) / (y - T + 22) + 9) % .34) < .06 ? .5 : 0 });
  inked(p, q => { q.path([[X - 3, T + 4], [X + 4, T + 9], [X + 9, T + 10]], KI, 4); q.ell(X + 10, T + 10, 2, 1.8, SK); }, { r: 3 }); inked(p, q => q.rect(X + 6, T + 7.6, 16, 2, '#8c3a30'), { r: 2 }); if (has) { p.part(q => q.rect(X + 10, T + 1.4, 10, 6, '#f2ecd8'), SUMI); p.rect(X + 17, T + 1.8, 3, 5.4, '#cfc6ac'); for (let i = 0; i < 5; i++) { const a = 3.6 + i * .55; p.line(X + 13.6, T + 5, X + 13.6 + Math.cos(a) * 2.6, T + 5 + Math.sin(a) * 2.6, '#b8483a', 1.2); } }
  return { img: rim(p), ox: X, oy: F };
});
S.koban = f => cached('kob' + f, () => { const p = new Pix(14, 16), w = [4, 3, 1.2, 3][f % 4]; p.part(q => q.ell(6, 7, w, 5.6, ['#b87820', '#f0c040', '#fff0a0'])); if (w > 2) { for (const y of [4, 6, 8, 10]) p.line(6 - w * .5, y, 6 + w * .5, y, '#c8902c'); } return { img: p.canvas(), ox: 6, oy: 13 }; });
S.hana = f => cached('hana' + f, () => { const p = new Pix(14, 14); p.ell(6, 6, 3.4 + f % 2 * .5, 3.4 + f % 2 * .5, ['#e04848', '#ffb040', '#fff8d0']); p.pt(1 + f % 2, 6, '#ff8060'); p.pt(6, 1 + f % 2, '#80d0ff'); return { img: p.canvas(), ox: 6, oy: 6 }; });
