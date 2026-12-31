// 第二幕の妖怪の絵。画風の決まりと共通の道具は yokai.js
/* 河童: 頭の皿に水をたたえた、ぬめる肌の相撲好き。pose 0-3 歩く 4 しきり 5,6 突進 7 お辞儀 8 跳ぶ */
S.kappa = pose => cached('kappa' + pose, () => {
  const p = new Pix(80, 72), X = 38, F = 64, w = pose < 4 ? [0, 1, 0, -1][pose] : pose === 5 ? 1.3 : pose === 6 ? -1.3 : 0, G = '#8c9862', B = '#c9be8c', SH = '#7a6440', low = pose === 4 ? 7 : pose === 5 || pose === 6 ? 4 : pose === 7 ? 3 : 0, T = F - 25 + low, lean = pose === 5 || pose === 6 ? 7 : pose === 4 ? 4 : pose === 7 ? 9 : pose === 8 ? 2 : 1;
  const foot = (s, d) => { const x = X + s * 4 + s * w * 4 - (pose === 8 ? 3 : 0), y = F - 1.4 - (pose === 8 ? 3 * s + 3 : 0), k = pose === 4 ? s * 5 : 0; inked(p, q => { q.path([[X + s * 3, T + 13], [X + s * 5 + s * w * 2 + k, T + 13 + (y - T - 13) * .5], [x + k * .6, y - 1]], G, 4); q.poly([[x + k * .6 - 2, y - 1.6], [x + k * .6 + 6, y - 1], [x + k * .6 + 7.6, y + 1.6], [x + k * .6 - 2, y + 1.6]], G); }, { r: 4, d }); for (const a of [3, 5.2]) p.line(x + k * .6 + a, y - .4, x + k * .6 + a + 1, y + 1.4, SUMI); };
  const arm = (s, P, d) => { inked(p, q => { q.path(P, G, 3); const [a, b] = P[P.length - 1]; q.ell(a, b, 2.2, 2, G); for (let i = 0; i < 3; i++) q.line(a, b, a + 3.6, b - 2.4 + i * 2, G, 1.3); }, { r: 4, d }); };
  const sx = X + lean * .7, A = pose === 7 ? [[[sx - 2, T + 5], [sx - 3, T + 11], [sx + 1, T + 16]], [[sx + 3, T + 5], [sx + 4, T + 11], [sx + 6, T + 16]]] : pose === 4 ? [[[sx - 2, T + 3], [sx + 3, T + 10], [sx + 7, F - 3]], [[sx + 4, T + 4], [sx + 9, T + 9], [sx + 12, F - 4]]] : pose === 5 || pose === 6 ? [[[sx, T + 3], [sx + 9, T + 1], [sx + 17, T - 1 + w]], [[sx + 2, T + 6], [sx + 11, T + 7], [sx + 18, T + 6 - w]]] : pose === 8 ? [[[sx, T + 3], [sx + 6, T - 5], [sx + 9, T - 13]], [[sx - 3, T + 4], [sx - 10, T - 2], [sx - 13, T - 9]]] : [[[sx - 2, T + 4], [sx - 5 - w, T + 10], [sx - 2 - w * 2, T + 16]], [[sx + 3, T + 5], [sx + 8 + w, T + 9], [sx + 11 + w * 2, T + 5]]];
  foot(-1, .3); arm(0, A[0], .28);
  // 甲羅と腹
  inked(p, q => q.ell(X - 5 + lean * .2, T + 7, 9.6, 11.4, SH), { r: 8, d: .1 }); for (const P of [[[-13, 2], [-9, 5], [-9, 10], [-13, 13]], [[-9, 5], [-4, 3]], [[-9, 10], [-4, 13]]]) p.path(P.map(([a, b]) => [X + a + lean * .2, T + b]), SUMI, 1.1);
  inked(p, q => { q.ell(X + 1 + lean * .4, T + 7, 7.4, 10.4, G); q.ell(X + 3.4 + lean * .4, T + 8, 4.8, 8.4, B); }, { r: 7, d: 0, k: .8 }); for (let i = 0; i < 4; i++) arcL(p, X + 3.4 + lean * .4, T + 1 + i * 3.6, 4.2, 2, .5, 2.6, '#7c7048');
  foot(1, .02);
  // 皿とざんばら髪の頭
  const hx = X + 3 + lean * (pose === 7 ? 1.5 : 1), hy = T - 8 + (pose === 7 ? 9 : 0), n = pose === 7 ? 3 : 0;
  strands(p, Array.from({ length: 13 }, (_, i) => { const a = -10 + i * 1.5; return [[[hx + a * .8, hy - 7], [hx + a * 1.12 - 1, hy - 2], [hx + a * 1.15 - 2 + (i % 3) * .6, hy + 5 + (i * 5) % 4]], 1.5]; }));
  inked(p, q => { q.ell(hx, hy, 9.4, 8.6, G); q.ell(hx + 3, hy + 3 + n * .4, 7.6, 5.4, G); }, { r: 8, d: 0, k: .8, ex: (x, y) => y < hy - 5 ? .25 : 0 });
  inked(p, q => q.poly([[hx + 5, hy + .4 + n], [hx + 12, hy + 2 + n], [hx + 16.4, hy + 4.4 + n], [hx + 11, hy + 6 + n], [hx + 4.6, hy + 6.4 + n]], '#d0a860'), { r: 4, d: 0 }); p.path([[hx + 4.8, hy + 4.4 + n], [hx + 10, hy + 4 + n], [hx + 15.4, hy + 4.6 + n]], SUMI, 1.1); p.pt(hx + 10, hy + 2.4 + n, SUMI);
  eye(p, hx + 3.4, hy - 2 + n * .5, 3.9, pose === 7 ? .4 : .9, pose === 7 ? 1.4 : .2, { pr: 1.2, lid: pose === 7 ? .5 : pose === 5 || pose === 6 ? 0 : .26, bag: 2, skin: G, ry: 3.5 }); eye(p, hx + 9.6, hy - 2.6 + n * .5, 2.6, .5, .2, { pr: 1, lid: pose === 7 ? .5 : .2, bag: 0, skin: G, ry: 3 });
  strands(p, [-8, -6, -4, -1.5, 1.5, 4, 6.5].map((a, i) => [[[hx + a, hy - 7.6], [hx + a * 1.25, hy - 5], [hx + a * 1.35, hy - 3.6 + (i % 2)]], 1.3]));
  inked(p, q => q.ell(hx, hy - 8.4, 7.8, 2.6, '#c8cdb0'), { r: 3, d: 0 }); p.ell(hx, hy - 8.8, 5.6, 1.3, pose === 7 ? '#8a9078' : '#a8d8d8'); if (pose !== 7) p.line(hx - 3, hy - 9.2, hx + 1, hy - 9.2, '#f4ffff');
  if (pose === 7) for (let i = 0; i < 6; i++) p.line(hx + 7 + i, hy - 7 + i * 1.6, hx + 8.4 + i, hy - 5 + i * 1.8, i % 2 ? '#a8d8d8' : '#e8ffff', 1.2);
  arm(1, A[1], .02); return { img: rim(p), ox: X, oy: F + 1 };
});

/* 小豆洗い: 川べりにしゃがみ、笊でしょきしょきと小豆をとぐ老人。pose 0,1 とぐ 2 まく 3,4 歩く */
S.azuki = pose => cached('azuki' + pose, () => {
  const p = new Pix(72, 68), X = 32, F = 60, walk = pose > 2, SK = '#cdb68a', KI = '#6c6452', up = walk ? 6 : 0, w = pose === 3 ? 1 : pose === 4 ? -1 : 0, T = F - 20 - up, hx = X + 5, hy = T - 6;
  const leg = (s, d) => inked(p, q => { if (walk) { q.path([[X + s * 3, F - 10], [X + s * 4 + w * s * 4, F - 5], [X + s * 3 + w * s * 5, F - 1.6]], SK, 3); q.ell(X + s * 3 + w * s * 5 + 2, F - 1, 3.4, 1.2, SK); } else { q.path([[X - 2, F - 5], [X + 6 + s * 3, F - 13], [X + 5 + s * 4, F - 2]], SK, 3.4); q.ell(X + 8 + s * 4, F - 1, 4, 1.3, SK); } }, { r: 4, d });
  leg(-1, .3); inked(p, q => { q.poly([[X - 5, T], [X + 5, T], [X + 9, F - 6 - up * .5], [X - 1, F - 4 - up * .5], [X - 11, F - 5 - up * .5], [X - 11, T + 9]], KI); q.ell(X - 5, T + 7, 7, 8, KI); }, { r: 8, d: .05, ex: (x, y) => Math.max(0, Math.sin(x * .9 + y * .35) - .7) * 1.2 }); leg(1, .03);
  p.path([[X, T], [X + 4, T + 5], [X + 7, T + 1]], '#c4bc9c', 1.3);
  // 細長い禿げ頭、下がった眉
  strands(p, [-1, 0, 1, 2, 3].map(i => [[[hx - 8, hy - 1 + i], [hx - 12 - i * .4, hy + 2 + i], [hx - 12, hy + 6 + i * 1.3]], 1])); inked(p, q => { q.ell(hx - 9, hy + 2, 2.4, 3.4, SK); q.ell(hx - 1, hy - 4, 9.4, 9, SK); q.ell(hx + 2, hy + 3, 8, 7, SK); }, { r: 8, d: -.02, k: .75 });
  for (let i = 0; i < 3; i++) arcL(p, hx, hy - 3 + i * 1.6, 6.6, 6, 3.9, 5.5, '#6c5a40'); eye(p, hx - .6, hy + .2, 3.4, .8, .8, { pr: .9, lid: .2, bag: 2, skin: SK, ry: 3 }); eye(p, hx + 7, hy - .2, 2.9, .4, .8, { pr: .9, lid: .2, bag: 1, skin: SK, ry: 2.8 }); p.path([[hx - 5, hy - 3], [hx - 1, hy - 4.6], [hx + 2, hy - 4.4]], '#e4dcc0', 1.6); p.path([[hx + 5, hy - 4.4], [hx + 8, hy - 4], [hx + 10, hy - 2.4]], '#e4dcc0', 1.6);
  inked(p, q => q.ell(hx + 4.6, hy + 3.4, 2, 2.4, SK), { r: 2 }); if (pose === 2) p.part(q => q.ell(hx + 4, hy + 7.4, 2.6, 1.8, '#3a1a16'), SUMI); else p.path([[hx - .4, hy + 7], [hx + 3, hy + 7.8], [hx + 7, hy + 6.6]], SUMI, 1.2); for (let i = 0; i < 5; i++) p.line(hx + i * 1.3, hy + 9.6, hx + .4 + i * 1.2, hy + 12.4 + i % 2, '#e4dcc0');
  // 笊と小豆
  const bx = X + (walk ? 11 : 17) + (pose === 1 ? 1.4 : 0), by = walk ? T + 13 : pose === 2 ? F - 16 : F - 6, dy = pose === 2 ? -4 : 0; inked(p, q => q.poly([[bx - 9, by - 3], [bx + 9, by - 3 + dy], [bx + 5.4, by + 3 + dy * .5], [bx - 5.4, by + 3]], '#b08c4c'), { r: 4, ex: (x, y) => (Math.round(x * 2) + Math.round(y * 2)) % 3 ? 0 : .5 }); p.path([[bx - 9, by - 3], [bx + 9, by - 3 + dy]], '#e0c480', 1.4); const r = rng(pose + 3); for (let i = 0; i < 15; i++) { const a = bx - 6 + r() * 12; p.ell(a, by - 4 - r() * 1.6 + dy * (a - bx + 9) / 18, .8, .7, i % 3 ? '#7c2f2a' : '#a8523f'); }
  if (pose === 2) for (const [a, b] of [[12, -8], [16, -12], [15, -5], [20, -10]]) p.ell(bx + a * .8, by + b, .9, .8, '#8c3a30');
  inked(p, q => { q.path([[X + 2, T + 4], [X + 7, T + 11], [bx - 3, by - 3]], SK, 2.6); q.ell(bx - 2, by - 4, 2, 1.8, SK); q.line(X + 2, T + 4, X + 6, T + 9, KI, 5.4); }, { r: 4 }); return { img: rim(p), ox: X, oy: F + 1 };
});
S.bean = () => cached('bean', () => { const p = new Pix(9, 9); p.part(q => q.ell(4, 4, 2.2, 1.8, ['#5c1c1c', '#9c4236', '#d88a68']), '#f0d8a8'); return { img: p.canvas(), ox: 4, oy: 4 }; });

/* 濡れ女: 磯にとぐろを巻く、女の顔の大蛇。胴はうろこの玉を連ねて描く */
S.scale = r => cached('scale' + r, () => { const p = new Pix(24, 24); inked(p, q => q.ell(11.5, 11.5, r, r, '#7f8c70'), { r: Math.max(3, Math.round(r * 1.2)), d: .1, k: 1 }); if (r > 3) { arcL(p, 11.5, 10.5, r * .5, r * .4, .3, 2.8, '#3c4636'); arcL(p, 11.5, 13.4, r * .6, r * .4, .3, 2.8, '#c4c49c'); } return { img: p.canvas(), ox: 11.5, oy: 11.5 }; });
S.nure = open => cached('nure' + open, () => {
  const p = new Pix(60, 64), X = 28, Y = 22, SK = '#d5d3b8'; strands(p, Array.from({ length: 13 }, (_, i) => { const s = i / 12 * 2 - 1; return [[[X + s * 7 - 1, Y - 8], [X + s * 9 - 3, Y - 1], [X + s * 9 - 5 + (i % 3), Y + 9], [X + s * 10 - 9 + Math.sin(i * 2) * 3, Y + 15 + (i * 7) % 17]], 1.2]; }));
  inked(p, q => { q.ell(X, Y - 1, 9, 9.4, SK); q.ell(X + 1.4, Y + 5, 6.4, 6, SK); if (open) q.ell(X + 2, Y + 9, 5, 4, SK); }, { r: 8, d: 0, k: .75 });
  eye(p, X - 2, Y, 2.9, .7, .3, { pr: .9, lid: open ? 0 : .42, bag: 2, skin: SK, ry: 2.4 }); eye(p, X + 5, Y - .2, 2.5, .5, .3, { pr: .9, lid: open ? 0 : .42, bag: 1, skin: SK, ry: 2.3 }); for (const a of [-2, 5]) p.ell(X + a, Y - 5.4, 1.5, .7, '#4c4a3c'); arcL(p, X + 2.4, Y + 3.4, 1.4, .9, .2, 2.9);
  if (open) { p.part(q => q.ell(X + 2, Y + 8.4, 3.6, 3.6, '#3a1a16'), SUMI); p.path([[X + 3, Y + 9], [X + 9, Y + 10], [X + 13, Y + 8.6]], '#b0604c', 1.6); p.line(X + 13, Y + 8.6, X + 16, Y + 7, '#b0604c'); p.line(X + 13, Y + 8.6, X + 16, Y + 10, '#b0604c'); } else { p.path([[X - .6, Y + 7], [X + 2, Y + 7.8], [X + 5, Y + 6.8]], '#7a3a34', 1.4); p.path([[X + 5, Y + 7], [X + 9, Y + 8.4]], '#b0604c'); }
  strands(p, [[-7, -9.6, 20], [-4, -8, 5], [-1, -5, -4], [4, 8, -2], [7, 10, 14], [7.6, 10.6, 21]].map(([a, b, l]) => [[[X + a * .5, Y - 9.6], [X + a, Y - 5], [X + b, Y + 1], [X + b * .95, Y + l]], 1.4])); for (const [a, l] of [[-9, 20], [10, 16]]) p.ell(X + a, Y + l, .7, 1.2, '#a8d8d8');
  p.outline('#7c8c84'); return { img: p.canvas(), ox: X, oy: Y };
});

/* 船幽霊: 「柄杓をくれ」と舟に寄り、水を汲み入れて沈める亡者たち */
S.funa = (pose, f) => cached('funa' + pose + f, () => {
  const p = new Pix(76, 80), X = 32, F = 68, w = Math.sin(f * 1.57), SK = '#c9d0b8', KI = '#dad9c2'; strands(p, Array.from({ length: 16 }, (_, i) => { const s = i / 15 * 2 - 1; return [[[X + 1 + s * 7, F - 50], [X + s * 10 - 1, F - 42], [X + s * 11 - 2 + w, F - 30 + (i * 5) % 8]], 1.3]; }));
  inked(p, q => q.poly([[X - 5, F - 34], [X + 6, F - 34], [X + 10, F - 20], [X + 11 + w, F - 2], [X + 5 + w, F - 5], [X + 1 + w, F], [X - 5 + w, F - 4], [X - 10 + w, F - 1], [X - 10, F - 18]], KI), { r: 8, d: 0, k: .9, ink: '#2c3c3a', ex: (x, y) => Math.max(0, (y - F + 20) / 34) + Math.max(0, Math.sin(x * .8 + y * .12) - .75) }); p.path([[X - 3, F - 34], [X + 3, F - 26], [X + 7, F - 33]], '#6c7468', 1.2);
  const hx = X + 1.5, hy = F - 42; inked(p, q => { q.ell(hx, hy, 8, 8.4, SK); q.ell(hx + 1.4, hy + 5, 5.6, 5, SK); }, { r: 7, d: 0, k: .8, ink: '#2c3c3a' }); eye(p, hx - 2, hy + .4, 3, .4, .9, { pr: .8, lid: .1, bag: 3, skin: SK, ry: 3 }); eye(p, hx + 5, hy, 2.6, .3, .9, { pr: .8, lid: .1, bag: 2, skin: SK, ry: 2.8 }); p.part(q => q.ell(hx + 2.4, hy + 7, pose ? 2.4 : 1.6, pose ? 2.6 : 1.3, '#26302e'), SUMI);
  p.part(q => q.poly([[hx - 7, hy - 6], [hx + 1, hy - 14], [hx + 8, hy - 6.4]], KI), SUMI); p.path([[hx - 8, hy - 5.4], [hx, hy - 6.4], [hx + 8.6, hy - 5.6]], KI, 1.6); strands(p, [[-7.6, -10, 8], [7.6, 9.4, 9]].map(([a, b, l]) => [[[hx + a, hy - 5], [hx + b, hy + 1], [hx + b, hy + l]], 1.2]));
  // 柄杓
  const s = [X + 5, F - 27], h = pose ? [X + 18, F - 28] : [X + 16, F - 30 + w], e = pose ? [X + 32, F - 30] : [X + 22, F - 52 + w]; p.part(q => q.line(...h, ...e, '#a8824c', 1.4), SUMI); p.line(h[0] - (e[0] - h[0]) * .3, h[1] - (e[1] - h[1]) * .3, ...h, '#a8824c', 1.4); inked(p, q => q.rect(e[0] - 3.4, e[1] - 3, 7, 6, '#b8925a'), { r: 3 }); if (!pose) p.rect(e[0] - 2.6, e[1] - 3, 5.6, 1.2, '#a8d8d8'); else for (let i = 0; i < 5; i++) p.ell(e[0] + 4 + i * .9, e[1] - 1 + i * 1.4, 1, .8, '#a8d8d8');
  inked(p, q => { q.path([s, [(s[0] + h[0]) / 2, s[1] + 2], h], SK, 2.4); q.ell(...h, 1.8, 1.7, SK); q.poly([[s[0] - 3, s[1] - 3], [h[0] - 4, h[1] - 1], [h[0] - 5, h[1] + 8], [s[0] - 3, s[1] + 5]], KI); }, { r: 4, ink: '#2c3c3a' });
  for (let Y = (F - 14) * D; Y < p.h; Y++) for (let Q = 0; Q < p.w; Q++) if (p.d[Y * p.w + Q] && BLUE(Q, Y) < (Y / D - F + 14) / 15) p.d[Y * p.w + Q] = null;
  for (let Y = 0; Y < (F - 14) * D; Y++) for (let Q = 1; Q < p.w - 1; Q++) { const i = Y * p.w + Q; if (!p.d[i] && [i - 1, i + 1, i - p.w, i + p.w].some(j => p.d[j] && p.d[j] !== '#9fb4a4')) p.d[i] = '#9fb4a4'; } return { img: p.canvas(), ox: X, oy: F - 26 };
});
S.water = f => cached('water' + f, () => { const p = new Pix(18, 18); p.part(q => { q.ell(8, 8, 4.4 + f % 2 * .4, 4.2 - f % 2 * .4, ['#3c7484', '#7cb8c0', '#d8f4f0']); }, '#1c3a44'); p.ell(6.6, 6.4, 1.2, .9, '#ffffff'); p.pt(3 - f % 2, 3, '#d8f4f0'); p.pt(13, 12 + f % 2, '#d8f4f0'); return { img: p.canvas(), ox: 8, oy: 8 }; });

/* 海坊主: 凪の夜、海がそのまま盛り上がったような黒い大入道。mood 0 ふだん 1 怒り 2 口をあける */
S.umi = mood => cached('umi' + mood, () => {
  const p = new Pix(210, 190), X = 105, Y = 74, K = '#435056', r = rng(12);
  inked(p, q => { q.ell(X, Y - 6, 52, 52, K); q.poly([[X - 52, Y - 6], [X + 52, Y - 6], [X + 58, Y + 32], [X + 96, Y + 58], [X + 100, 189], [X - 100, 189], [X - 96, Y + 58], [X - 58, Y + 32]], K); }, { r: 34, d: .16, k: 1.15, ex: (x, y) => { let t = Math.max(0, Math.sin(x * .09 + 2) + Math.sin(y * .12 + x * .03) - 1.1) * .35 + Math.max(0, (y - Y - 20) / 200); for (const i of [-1, 1]) t += Math.max(0, 1 - Math.hypot((x - X - i * 21) / 22, (y - Y) / 18)) * .8; return t; } });
  // ぬれた照り返し
  p.clip = true; for (let i = 0; i < 520; i++) { const a = 3.4 + r() * 1.5, d = 40 + r() * 11; if (r() < .6) p.pt(X + Math.cos(a) * d, Y - 6 + Math.sin(a) * d, i % 3 ? '#9db4b0' : '#dcece4'); } for (let i = 0; i < 26; i++) { const x = X - 90 + r() * 180, y = Y + 40 + r() * 60; p.line(x, y, x, y + 6 + r() * 16, i % 3 ? '#1a2224' : '#7c9490'); }
  for (let i = 0; i < 4; i++) arcL(p, X, Y - 26 + i * 4.6, 26 - i * 2, 9, 3.7, 5.7, '#1a2224', 1.2); p.clip = false;
  // 海藻とふじつぼ
  for (const [a, b, l] of [[-34, -44, 34], [-26, -49, 22], [-40, -36, 44], [36, -42, 30], [43, -33, 20]]) for (let k = 0; k < 2; k++) p.path([[X + a + k, Y + b], [X + a * 1.12 + k * 2, Y + b + l * .4], [X + a * 1.2 + k * 3 - 1, Y + b + l]], k ? '#7c8a54' : '#3c4a30', 1.8); for (const [a, b] of [[20, -50], [26, -47], [15, -53], [-12, -55], [58, 40], [63, 46]]) inked(p, q => q.poly([[X + a - 3, Y + b + 2], [X + a - 1.4, Y + b - 2], [X + a + 1.4, Y + b - 2], [X + a + 3, Y + b + 2]], '#b4b094'), { r: 2 });
  // 大きな目
  for (const i of [-1, 1]) { const ex = X + i * 21, ey = Y; for (let k = 3; k > 0; k--) p.ell(ex, ey, 13 + k * 1.6, 12 + k * 1.4, ['', '#0c1012', '#1a2224', '#2a3436'][k]); eye(p, ex, ey, 13, -i * 1.4, mood === 1 ? 0 : 1.6, { pr: mood === 1 ? 2.2 : 4, lid: mood === 1 ? 0 : .26, bag: 4, skin: '#566466', white: mood === 1 ? '#ffd890' : '#ece8c8', ry: 12 }); }
  for (const i of [-1, 1]) p.ell(X + i * 3, Y + 17, 1.2, 1.8, '#0c1012');
  if (mood) { p.part(q => q.ell(X, Y + 34, mood === 2 ? 11 : 17, mood === 2 ? 10 : 7, '#1a0e10'), '#0a0c0e'); for (const [a, w] of mood === 2 ? [[-6, 4], [2, 4.4]] : [[-12, 4.4], [-4, 4], [4, 4.6], [10, 3.4]]) p.part(q => q.rect(X + a, Y + 34 - (mood === 2 ? 8.4 : 5.6), w, 5, '#cfc79c'), '#0a0c0e'); } else p.path([[X - 17, Y + 30], [X - 8, Y + 33], [X, Y + 32], [X + 9, Y + 33], [X + 17, Y + 29]], '#0c1012', 1.8);
  for (const i of [-1, 1]) arcL(p, X + i * 19, Y + 30, 4, 7, i > 0 ? -1 : 2.2, i > 0 ? 1 : 4.2, '#0c1012', 1.2); return { img: rim(p, '#8fa8a0'), ox: X, oy: Y };
});
