// 作り込み2回目で足した妖怪と仕掛けの絵。画風の決まりと共通の道具は yokai.js
/* 釣瓶落とし: 大木の上から、井戸の釣瓶のようにどさりと落ちてくる大首。pose 0 潜む 1 落ちる 2 目を回す */
S.tsurube = pose => cached('tsu' + pose, () => {
  const p = new Pix(76, 72), X = 38, Y = 36, SK = '#b89468', HR = '#3a332a', m = [2.4, 8, 4][pose], r = rng(19);
  // うしろの乱れ髪とひげ
  inked(p, q => { q.ell(X, Y - 2, 25, 22, HR); q.poly([[X - 24, Y], [X + 24, Y], [X + 17, Y + 21], [X + 9, Y + 17], [X + 3, Y + 26], [X - 5, Y + 18], [X - 12, Y + 24], [X - 18, Y + 14]], HR); }, { r: 9, d: .1, ex: (x, y) => Math.abs(Math.sin(Math.atan2(y - Y, x - X) * 22 + Math.hypot(x - X, y - Y) * .16)) < .2 ? .7 : 0 });
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = 21 + r() * 3; p.line(X + Math.cos(a) * d, Y - 1 + Math.sin(a) * d * .88, X + Math.cos(a + .12) * (d + 4 + r() * 4), Y - 1 + Math.sin(a + .12) * (d + 3 + r() * 3), i % 3 ? SUMI : '#6c5f4a'); }
  // 大きな赤ら顔
  inked(p, q => { q.ell(X + 1, Y - 2, 18.4, 16, SK); q.ell(X + 1, Y + 8, 14.6, 8 + m * .35, SK); q.ell(X - 17, Y + 1, 3, 4.6, SK); }, { r: 12, d: .02, k: .8, ex: (x, y) => Math.max(0, 1 - Math.hypot((x - X - 11) / 6, (y - Y - 5) / 4)) * .3 + Math.max(0, 1 - Math.hypot((x - X + 9) / 6, (y - Y - 5) / 4)) * .3 });
  for (let i = 0; i < 3; i++) arcL(p, X + 1, Y - 11 - i * 2.2, 10 - i * 1.6, 2.6, 3.5, 5.9, '#5c4028');
  eye(p, X - 6, Y - 3, 5.8, pose === 2 ? -1.8 : .8, pose === 1 ? 1.8 : .4, { pr: pose === 1 ? 1.3 : 1.9, lid: pose === 0 ? .3 : 0, bag: 3, skin: SK, ry: 5.4 }); eye(p, X + 9, Y - 3.4, 5, pose === 2 ? 1.8 : .8, pose === 1 ? 1.6 : -.6 * (pose === 2), { pr: pose === 1 ? 1.2 : 1.7, lid: pose === 0 ? .24 : 0, bag: 2, skin: SK, ry: 4.8 });
  p.path([[X - 13, Y - 9], [X - 7, Y - 11.6], [X - 1, Y - 8.4]], SUMI, 2.6); p.path([[X + 5, Y - 8.8], [X + 10, Y - 11.4], [X + 15, Y - 8.6]], SUMI, 2.4);
  inked(p, q => { q.ell(X + 3.4, Y + 4, 5, 3.8, '#b47a58'); q.ell(X - .6, Y + 5.4, 2, 1.8, '#b47a58'); q.ell(X + 7.4, Y + 5.4, 2, 1.8, '#b47a58'); }, { r: 4, d: .04 });
  p.part(q => q.ell(X + 2, Y + 12 + m * .3, 10, m, '#34170f'), SUMI); for (const [a, s] of pose === 0 ? [[-3, 1]] : [[-5, 1], [4, 1], [0, -1]]) p.part(q => q.rect(X + a, Y + 12 + m * .3 + (s > 0 ? -m * .86 : m * .3), 3.4, pose === 0 ? 2.2 : 3.8, '#d2c698'), SUMI); if (pose) inked(p, q => q.ell(X + 3, Y + 12 + m * .95, 5.4, 2.2, '#a8584a'), { r: 3 });
  strands(p, [-12, -8, -3, 2, 7, 12].map((a, i) => [[[X + a * .7, Y - 21], [X + a, Y - 17], [X + a * 1.12, Y - 12.4 + (i * 3) % 4]], 1.7]));
  return { img: rim(p), ox: X, oy: Y + 24 };
});
/* 化け草履: 粗末にされた草履が化け、夜ごと「カラリン、コロリン」と歌って走る。f 0-3 走る 4 跳ぶ */
S.zori = f => cached('zori' + f, () => {
  const p = new Pix(48, 46), X = 23, F = 40, w = f < 4 ? [1, .2, -1, -.2][f] : 1.2, b = f === 4 ? -2 : f % 2, T = F - 28 + b, WR = '#b89c64', SK = '#b9a680';
  for (const s of [-1, 1]) { const x = X + s * w * 6 + 1; inked(p, q => { q.path([[X + s * 1.6, F - 11 + b], [X + s * 2 + s * w * 4, F - 6], [x, F - 2 - (f === 4 ? 3 : 0)]], SK, 2.2); q.ell(x + 1.8, F - 1.2 - (f === 4 ? 3 : 0), 3, 1.1, SK); }, { r: 3, d: s < 0 ? .25 : .04 }); }
  inked(p, q => q.path([[X - 7, T + 13], [X - 12, T + 9 - w * 3], [X - 13, T + 4 - w * 3]], SK, 2), { r: 3, d: .2 });
  inked(p, q => { q.ell(X, T + 7, 8.6, 9, WR); q.ell(X, T + 14, 7.4, 7.6, WR); }, { r: 7, d: .02, ex: (x, y) => (Math.abs(((y - T + 60 + Math.abs(x - X) * .35) % 2.6) - 1.3) < .42 ? .34 : 0) });
  for (let i = 0; i < 9; i++) { const a = 2.2 + i * .24; p.line(X + Math.cos(a) * 8, T + 13 + Math.sin(a) * 8, X + Math.cos(a) * 11, T + 13 + Math.sin(a) * 11 + 1, i % 2 ? '#7c6438' : WR); }
  inked(p, q => { q.path([[X, T + 1], [X - 5, T + 7], [X - 6.6, T + 14]], '#9a4038', 2.4); q.path([[X, T + 1], [X + 5, T + 7], [X + 6.6, T + 14]], '#9a4038', 2.4); }, { r: 2, d: .06 });
  eye(p, X + .8, T + 9, 4, 1, .2, { pr: 1.2, lid: .2, bag: 1, skin: WR, ry: 3.6 }); p.part(q => q.ell(X + 1, T + 16.4, 3.2, f === 4 ? 2.4 : 1.4, '#3a1a16'), SUMI); p.rect(X + 1.4, T + 15.4, 1.4, 1.4, SHIRO); inked(p, q => q.path([[X + .4, T + 17], [X + 1.4, T + 20 + b]], '#b0604c', 2.2), { r: 2 });
  inked(p, q => q.path([[X + 7, T + 13], [X + 12, T + 10 + w * 3], [X + 14, T + 5 + w * 3]], SK, 2), { r: 3 });
  return { img: rim(p), ox: X, oy: F };
});
/* 栄螺鬼: 年を経たさざえが化けたもの。pose 0 歩く 1 ふたを閉じる 2 あける 3 目を回す */
S.sazae = (pose, f) => cached('saz' + pose + f, () => {
  const p = new Pix(80, 74), X = 40, F = 68, lo = pose === 1 ? 8 : 0, w = pose ? 0 : [1, 0, -1, 0][f % 4], Y = F - 30 + lo + (pose === 0 && f % 2 ? -1 : 0), SH = '#6f7a62', SK = '#c8b48c';
  if (pose !== 1) for (const s of [-1, 1]) { const x = X + s * 6 + s * w * 4; inked(p, q => { q.path([[X + s * 5, Y + 14], [X + s * 7 + w * s * 2, F - 8], [x, F - 2]], SK, 3.6); q.ell(x + 2.4, F - 1.4, 4.4, 1.6, SK); }, { r: 4, d: s < 0 ? .22 : .04 }); }
  // 巻いた殻と、とげ
  for (const [a, b, c, d] of [[-19, 2, -27, -3], [-16, -10, -23, -17], [15, -7, 24, -13], [18, 4, 27, 2]]) inked(p, q => q.poly([[X + a - 2, Y + b - 4], [X + a + 2, Y + b + 5], [X + c, Y + d]], '#8c9474'), { r: 4, d: .08 });
  const band = (x, y) => Math.abs(((y - Y + 40 + (x - X) * .32) % 7) - 3.5) < .7 ? .6 : Math.abs(((y - Y + 40 + (x - X) * .32) % 7) - 1.6) < .5 ? .2 : 0;
  inked(p, q => { q.ell(X, Y + 4, 21, 15.6, SH); q.ell(X - 2, Y - 8, 15, 10, SH); q.ell(X - 4, Y - 17, 9.6, 7.6, SH); q.poly([[X - 11, Y - 20], [X - 1, Y - 22], [X - 7, Y - 32]], SH); }, { r: 13, d: .04, ex: band });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 4 + i * .6; p.clip = true; p.pt(X - 3 + Math.cos(a) * d, Y - 4 + Math.sin(a) * d, i % 2 ? '#c4c89c' : '#a8583c'); p.clip = false; }
  // 口。閉じている時は、うずのあるふた
  const cx = X + 6, cy = Y + 6;
  if (pose === 1) { inked(p, q => q.ell(cx, cy, 12, 9.6, '#d8cfa8'), { r: 8, d: .03 }); const P = []; for (let i = 0; i < 44; i++) { const a = i * .36, d = i / 44; P.push([cx + Math.cos(a) * 10 * d, cy + Math.sin(a) * 8 * d]); } p.path(P, '#7c5c3c', 1.2); for (let i = 0; i < 14; i++) p.pt(cx + Math.cos(i) * 8.6, cy + Math.sin(i) * 6.8, SUMI); }
  else {
    p.part(q => q.ell(cx, cy, 13, 10.6, '#2c1c18'), SUMI); arcL(p, cx, cy, 13.4, 11, 0, 6.283, '#e0d4b0', 1.4);
    inked(p, q => { q.ell(cx + 1, cy + .6, 10.4, 8.8, SK); }, { r: 7, d: .02, k: .8 }); eye(p, cx - 3, cy - 2, 3.8, pose === 3 ? -1.2 : .8, .2, { pr: 1.2, lid: pose ? 0 : .3, bag: 2, skin: SK }); eye(p, cx + 5.4, cy - 2.2, 3.4, pose === 3 ? 1.2 : .8, pose === 3 ? -.8 : .2, { pr: 1.1, lid: pose ? 0 : .26, bag: 1, skin: SK });
    arcL(p, cx + 2, cy + 2, 1.4, 1, .2, 3); if (pose >= 2) { p.part(q => q.ell(cx + 1.6, cy + 6, 4, pose === 2 ? 3 : 2, '#3a1a16'), SUMI); p.rect(cx, cy + 4, 1.8, 1.8, SHIRO); if (pose === 3) inked(p, q => q.path([[cx + 2, cy + 6.4], [cx + 4, cy + 10.4]], '#b0604c', 2.6), { r: 2 }); } else p.path([[cx - 2.4, cy + 5], [cx + 1.6, cy + 6.4], [cx + 5.6, cy + 4.6]], SUMI, 1.4);
    for (const s of [-1, 1]) { const u = pose === 2 ? -9 : pose === 3 ? 5 : s * w * 2; inked(p, q => { const h = [X + s * 26 + (s > 0 ? 2 : 0), Y + 13 + u]; q.path([[X + s * 15, Y + 11], [X + s * 21, Y + 15 + u * .3], h], SK, 2.6); for (let i = 0; i < 3; i++) q.line(...h, h[0] + s * 2.4, h[1] - 1.6 + i * 1.6, SK, 1.2); }, { r: 3, d: .05 }); }
  }
  return { img: rim(p), ox: X, oy: F };
});
/* 磯撫で: 西の海に出る怪魚。針だらけの尾びれで、海面をなでるように人をさらうという。右向き、真横の姿 */
S.isonade = open => cached('iso' + open, () => {
  const p = new Pix(100, 60), X = 52, Y = 30, B = '#5c7478', W = '#c4c4a4';
  inked(p, q => q.poly([[X - 24, Y - 3], [X - 38, Y - 18], [X - 33, Y - 3], [X - 40, Y + 13], [X - 23, Y + 4]], B), { r: 5, d: .1 }); for (const [a, b, s] of [[-37, -15, 1], [-35, -9, 1], [-34, -2, 1], [-36, 5, -1], [-38, 11, -1]]) p.part(q => q.path([[X + a, Y + b], [X + a - 4, Y + b], [X + a - 5, Y + b - s * 3]], '#e0d8b4', 1.4), SUMI);
  inked(p, q => q.poly([[X - 6, Y - 9], [X - 12, Y - 22], [X + 8, Y - 10]], B), { r: 5, d: .1, ex: (x, y) => Math.abs((x + y * .5 + 99) % 3) < .6 ? .4 : 0 });
  inked(p, q => q.poly([[X - 28, Y - 2], [X - 14, Y - 9], [X + 6, Y - 12], [X + 22, Y - 10], [X + 34, Y - 3], [X + 30, Y + 5], [X + 14, Y + 11], [X - 8, Y + 9], [X - 26, Y + 4]], (x, y) => y > Y + 3 + Math.sin(x * .4) * 1 ? W : B), { r: 9, d: .05, ex: (x, y) => y < Y + 2 && Math.abs(((x + 100) % 5) - 2.5) < .5 && Math.sin(y * 1.4) > .2 ? .5 : 0 });
  for (let i = 0; i < 3; i++) arcL(p, X + 10 - i * 3.4, Y, 3, 6, -1.2, 1.2, SUMI, 1.2);
  if (open) { p.part(q => q.poly([[X + 33, Y - 2], [X + 17, Y + 1], [X + 20, Y + 10], [X + 31, Y + 13], [X + 28, Y + 5]], '#34170f'), SUMI); for (const [a, b, s] of [[21, 1, 1], [25, 0, 1], [29, -1, 1], [23, 10, -1], [28, 11.4, -1]]) p.part(q => q.poly([[X + a, Y + b], [X + a + 3, Y + b], [X + a + 1.4, Y + b + s * 3.4]], SHIRO), SUMI); } else p.path([[X + 33, Y + 1], [X + 24, Y + 4], [X + 17, Y + 3]], SUMI, 1.6);
  eye(p, X + 20, Y - 4.6, 4, 1, 0, { pr: 1.2, lid: .12, bag: 1, skin: B }); inked(p, q => q.poly([[X + 2, Y + 7], [X - 8, Y + 19], [X + 9, Y + 9]], B), { r: 4, d: .06 }); for (const a of [0, 1]) p.path([[X + 32, Y + 2 + a * 2], [X + 38, Y + 5 + a * 3], [X + 41, Y + 3 + a * 5]], '#8c9c94');
  return { img: rim(p), ox: X, oy: Y };
});
S.awa = f => cached('awa' + f, () => { const p = new Pix(18, 18), r = 5.4 + (f ? .5 : 0); for (let a = 0; a < 6.283; a += .05) { p.pt(8.5 + Math.cos(a) * (r + .6), 8.5 + Math.sin(a) * (r + .6), SUMI); p.pt(8.5 + Math.cos(a) * r, 8.5 + Math.sin(a) * r, '#d8f4ec'); } for (let y = -5; y <= 5; y += H1) for (let x = -5; x <= 5; x += H1) if (Math.hypot(x, y) < r - .4 && (Math.round((x + y) * 2) % 3 === 0)) p.pt(8.5 + x, 8.5 + y, '#8cc4bc'); arcL(p, 8.5, 8.5, 3.4, 3.4, 3.4, 4.6, '#ffffff', 1.6); p.pt(11, 11, '#ffffff'); return { img: p.canvas(), ox: 8.5, oy: 8.5 }; });
/* 暴れ大八車: 樽を山と積んで、大通りをひとりでに走ってくる */
S.daihachi = f => cached('dai' + f, () => {
  const p = new Pix(96, 64), X = 48, F = 58, W = '#8a6440', a0 = -f * Math.PI / 16;
  const barrel = (x, y) => { inked(p, q => q.poly([[x - 8, y - 16], [x + 8, y - 16], [x + 9.4, y - 8], [x + 8, y], [x - 8, y], [x - 9.4, y - 8]], '#b08050'), { r: 6, d: .04, ex: (u) => Math.abs((u + 200) % 3.4) < .5 ? .4 : 0 }); for (const d of [-13, -4]) { p.part(q => q.rect(x - 9, y + d, 18, 1.8, '#58783c'), SUMI); } };
  barrel(X - 13, F - 19); barrel(X + 6, F - 19); barrel(X - 3, F - 35); p.path([[X - 24, F - 20], [X - 14, F - 37], [X - 3, F - 52], [X + 8, F - 37], [X + 18, F - 20]], '#d8c088', 1.6);
  inked(p, q => { q.rect(X - 30, F - 19, 62, 3.6, W); q.line(X + 30, F - 18, X + 44, F - 23, W, 2.6); q.line(X + 43, F - 27, X + 44, F - 19, W, 2.6); }, { r: 3, d: .06 });
  const cx = X - 4, cy = F - 13, R = 12.6; inked(p, q => { for (let a = 0; a < 6.283; a += .014) for (let k = R - 3; k <= R; k += H1) q.pt(cx + Math.cos(a) * k, cy + Math.sin(a) * k, '#a07848'); for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4; q.line(cx, cy, cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2), '#a07848', 1.8); } q.ell(cx, cy, 3.4, 3.4, '#a07848'); }, { r: 4, d: .04 }); p.ell(cx, cy, 1.2, 1.2, SUMI);
  return { img: rim(p), ox: X, oy: F };
});
