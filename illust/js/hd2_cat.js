// 世阿弥(イラスト風)。頭は表情ごとに先に描いておき、体、手足、しっぽ、鉢巻きの端は関節の位置から毎回描く
const CATC = { ink: '#1f1418', ao: ['#4b93ee', '#2465c8', '#153f8c'], aoD: ['#2a5fae', '#173f86', '#0f2a60'], haka: ['#4a4358', '#26212f', '#14101a'], shiro: '#f7f4f0', shiroD: '#c3c0d6', gold: '#e2b44a' };
// 表情: 0 ふつう 1 まばたき 2 戦う 3 やられた
const catHead = ex => hc('head' + ex, () => hs(46, 44, g => {
  g.translate(22, 23); const r = rng(11), I = CATC.ink;
  const out = [[-8, -8.6], [-2, -10.6], [4, -10.9], [10, -9], [13.6, -4.4], [15.4, 1], [14.6, 6], [10, 9.8], [3.5, 11.4], [-3.5, 11.2], [-10, 9], [-14.6, 5], [-15.4, 0], [-13, -5.2]];
  // 耳
  const ear = (P, inn, dark) => { fur(g, P, .55, r, { m: 3, flow: () => [-.2, -.5] }); fs(g, grad(g, 0, -20, 0, -6, dark ? '#4a2f26' : '#5e3c2c', dark ? '#6e4836' : '#946548'), I, .7); curve(g, inn, true); fs(g, grad(g, 0, -17, 0, -7, '#f3b4a4', '#c97f76')); for (let i = 0; i < 9; i++) { const t = i / 8, b = [lerp(inn[2][0], inn[1][0], t), lerp(inn[2][1], inn[1][1], t) + .6]; fude(g, [b, [b[0] + (r() - .5) * 1.4, b[1] - 2.4], [b[0] + (r() - .5) * 2.4, b[1] - 3.6 - r() * 2.4]], .55, '#fff3e6', 1, .05); } };
  ear([[-13.4, -4], [-13.8, -11], [-12, -18.4], [-7, -14], [-2.4, -9]], [[-11.6, -15.4], [-5.4, -9], [-12, -7.4]], false);
  ear([[4.6, -9.4], [8.6, -14], [13, -17.6], [14.4, -10.6], [13.6, -4]], [[12.4, -15], [12.8, -7.4], [7, -9.4]], true);
  const flow = (x, y) => { const a = Math.atan2(y + 6, x - 3); return [Math.cos(a) * .3, Math.sin(a) * .3 + .75]; };
  // 顔の地。茶の縞に、鼻すじから頬、あごにかけて白
  fur(g, out, 1.9, r, { flow }); const face = () => { fur(g, out, 1.9, rng(12), { flow }); };
  fs(g, rgrad(g, 1, -3, 2, 18, '#c0906a', [.45, '#9a6a4a'], [1, '#5d3c2e']), I, .8); g.save(); g.clip();
  const ln = (P, w, c = '#33201c', a = .2) => fude(g, P, w, c, a, .05);
  for (const [x, k] of [[-6.4, -1.6], [-3.4, -.8], [-.4, -.2], [7, .5], [9.6, 1.2]]) ln([[x + k, -12], [x, -7.4], [x + (x < 3 ? .9 : -.6), -2.8]], 1.5);
  ln([[-3.8, 2.2], [-9, 1.4], [-16, 2.6]], 1.5); ln([[-4.6, 4.8], [-9.6, 5], [-15.6, 7.6]], 1.6); ln([[-5, -1.6], [-10, -3], [-15.6, -2.4]], 1.4); ln([[12.4, 1.6], [14, 1.2], [16.6, 2]], 1.1); ln([[12, 4.4], [14, 4.8], [16.4, 6.4]], 1.2); ln([[-6.6, 7], [-10, 8], [-13.4, 10.6]], 1.4);
  const mz = [[3.2, -9], [5.2, -9], [6, -3], [7.4, 2], [11, 4.2], [14, 7], [11, 11], [5, 13.6], [-3, 13.4], [-9.6, 11], [-8.4, 7], [-3.8, 4.8], [.8, 2.6], [2.4, -3]];
  fur(g, mz, 1.5, r, { flow }); fs(g, grad(g, 0, -8, 0, 12, '#fffaf2', '#fffdf8', '#e9dcd6'));
  // 毛並み
  for (let i = 0; i < 620; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 1, x = 1 + Math.cos(a) * 15.4 * d, y = .6 + Math.sin(a) * 11 * d, f = flow(x, y), L = 1.2 + r() * 1.8, wh = x > -5 + (6 - y) * .7 && y > 3; fude(g, [[x, y], [x + f[0] * L * .7, y + f[1] * L * .4 + .1], [x + f[0] * L * 1.6 + (x - 3) * .03, y + f[1] * L]], .28, wh ? (i % 3 ? 'rgba(190,168,170,.5)' : '#ffffff') : ['rgba(50,28,24,.5)', 'rgba(222,178,136,.55)', 'rgba(120,78,54,.5)'][i % 3], .6, .05, 3); }
  g.fillStyle = rgrad(g, 1, -4, 9, 19, 'rgba(60,30,70,0)', 'rgba(60,30,80,.42)'); g.fillRect(-24, -22, 48, 44); g.restore();
  // 月明かりのふち
  g.save(); face(); g.clip(); face(); g.globalAlpha = .55; g.strokeStyle = grad(g, -15, -10, 4, 6, '#d6e6ff', 'rgba(214,230,255,0)'); g.lineWidth = 2.2; g.stroke(); g.restore();
  // 目
  const eyes = [[-1.4, .7, 3.3, 3.5], [8.9, .7, 2.9, 3.4]];
  eyes.forEach(([x, y, a, b], i) => {
    if (ex === 1) { fude(g, [[x - a, y + .2], [x, y + 1.9], [x + a, y + .2]], .95, I, .4, .4); return; }
    if (ex === 3) { const s = i ? -1 : 1; fude(g, [[x - s * a * .8, y - 2.2], [x + s * a * .7, y], [x - s * a * .8, y + 2.2]], 1, I, .5, .5, 1); return; }
    ell(g, x, y, a + .75, b + .75); fs(g, '#2a1712'); ell(g, x, y, a, b); fs(g, rgrad(g, x, y + 1.4, .4, b + .4, '#ffe08a', [.5, '#e5a52c'], [1, '#8f5414'])); g.save(); ell(g, x, y, a, b); g.clip(); ell(g, x + .35, y + .1, a * (ex === 2 ? .56 : .7), b * (ex === 2 ? .66 : .76)); fs(g, '#0e080c'); g.fillStyle = 'rgba(30,10,20,.45)'; ell(g, x, y - b * 1.05, a * 1.3, b * .62); g.fill(); g.restore();
    ell(g, x - .75, y - 1.25, 1.02, 1.12); fs(g, '#fff'); ell(g, x + 1.2, y + 1.4, .5, .55); fs(g, 'rgba(255,255,255,.9)'); fude(g, [[x - a - .8, y - .6], [x - a * .4, y - b - .5], [x + a * .6, y - b - .3], [x + a + .7, y - .8]], 1.05, I, .5, .3);
    if (ex === 2) { const s = i ? -1 : 1; g.save(); ell(g, x, y, a + .8, b + .8); g.clip(); polyP(g, [[x - s * (a + 2), y - b - 3], [x + s * (a + 2), y - b - 3], [x + s * (a + 2), y - 1.1], [x - s * (a + 2), y - b + .4]]); fs(g, i ? '#7c5540' : '#8a5f46'); g.restore(); fude(g, [[x - s * (a + .8), y - b - .3], [x, y - 2.4], [x + s * (a + .6), y - .9]], 1.2, I, .3, .4); }
  });
  // 鼻と口
  polyP(g, [[3.1, 3.7], [6, 3.7], [5.2, 5], [4.55, 5.5], [3.9, 5]]); fs(g, grad(g, 0, 3.6, 0, 5.6, '#f7a9a4', '#cf6c72'), '#8a4a4c', .35); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, 4, 4.1, .5, .22); g.fill();
  const mo = '#5e3034'; fude(g, [[4.55, 5.4], [4.55, 6.5]], .5, mo, 1, 1); if (ex === 2 || ex === 3) { curve(g, [[2.7, 6.7], [4.55, 6.3], [6.4, 6.7], [5.8, 8.8], [4.55, 9.5], [3.3, 8.8]], true); fs(g, '#5a1c26', mo, .5); ell(g, 4.55, 8.7, 1, .6); fs(g, '#e4747a'); polyP(g, [[3.3, 6.7], [4.1, 6.6], [3.75, 7.7]]); fs(g, '#fff'); polyP(g, [[5, 6.6], [5.8, 6.7], [5.4, 7.7]]); fs(g, '#fff'); } else { fude(g, [[4.55, 6.4], [3.4, 7.5], [1.4, 7]], .55, mo, .7, .2); fude(g, [[4.55, 6.4], [5.7, 7.5], [7.5, 7]], .55, mo, .7, .2); }
  for (const s of [-1, 1]) { g.fillStyle = rgrad(g, s < 0 ? -4 : 11.6, 5.4, 0, 3, 'rgba(240,120,120,.36)', 'rgba(240,120,120,0)'); g.fillRect(-10, 0, 26, 12); }
  for (const [a, b, c, d, e] of [[-1, 6, -9, 4.4, -17.6], [-1, 6.8, -9, 6.6, -18], [-1, 7.6, -8, 8.6, -16.4], [8.4, 6, 13, 4.6, 19], [8.4, 6.8, 13, 6.6, 19.6], [8.4, 7.6, 13, 8.6, 18.4]]) fude(g, [[a, b], [c, d], [e, d + (d - 6) * .7]], .36, '#fffaf4', 1, .1);
  // 「誠」の鉢巻き
  const by = x => -9.7 + (x - 1) * (x - 1) / 96, B = [], T = []; for (let x = -13.6; x <= 14.8; x += .8) { T.push([x, by(x)]); B.push([x, by(x) + 5.7 - Math.abs(x - 1) * .05]); } polyP(g, T.concat(B.slice().reverse())); fs(g, grad(g, -14, 0, 15, 0, '#c6c6de', '#ffffff', [.6, '#f4f0ec'], [1, '#b4aec6']), I, .75);
  const mid = x => x > -1.5 && x < 10.2; polyP(g, T.filter(p => mid(p[0])).concat(B.filter(p => mid(p[0])).reverse())); fs(g, grad(g, 0, -10, 0, -3, '#3a3246', '#15101c')); for (const x of [-9.4, -5.4, 12]) fude(g, [[x, by(x) + .4], [x - .7, by(x) + 3], [x, by(x) + 5]], .4, 'rgba(90,84,120,.5)');
  g.font = `5.6px ${HF('EdoMoji')}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('誠', 4.4, -4.7);
}, HA * 1.7));

function catTail(g, x, y, wag) { const P = [[x, y], [x - 6, y + 2], [x - 12, y - 1 + wag], [x - 14.5, y - 7 + wag * 1.6], [x - 12.6 + wag * .7, y - 13 + wag * 2]], Q = spline(P, false, 8), n = Q.length - 1, L = [], R = [], r = rng(3);
  Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / n, w = (1.9 + 2.5 * Math.sin(Math.min(1, t * 1.15) * 2.3)) * (t > .93 ? .72 : 1) + (i % 2 ? .55 : 0), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([p[0] + nx, p[1] + ny]); R.push([p[0] - nx, p[1] - ny]); });
  const tip = [Q[n][0] + .6, Q[n][1] - 3]; polyP(g, L.concat([tip], R.slice().reverse())); fs(g, grad(g, x - 18, 0, x, 0, '#b08560', '#7c5440'), CATC.ink, .75);
  for (let i = 5; i < n; i += 5) { const a = L[i], b = R[i]; fude(g, [[lerp(a[0], b[0], .04), lerp(a[1], b[1], .04)], [Q[i][0] + .6, Q[i][1] + .8], [lerp(a[0], b[0], .96), lerp(a[1], b[1], .96)]], 1.5, '#3b2520', .7, .5, 4); } }
function catLeg(g, hx, hy, fx_, fy, dark) { // 袴と足。[fx_, fy] は足の裏
  const dx = fx_ - hx, dy = fy - hy, kx = hx + dx * .5 + 1.8 + Math.max(0, -fy) * .35, ky = hy + dy * .48; const lift = fy < -1 ? .28 : 0, ax = fx_, ay = fy - 2.6;
  g.save(); g.translate(fx_, fy); g.rotate(lift * (dx < 0 ? 1.6 : -.3)); ell(g, 1.8, -1.5, 3.9, 2); fs(g, dark ? '#c9bfcb' : grad(g, 0, -3.4, 0, .4, '#fffdf8', '#d8c8c8'), CATC.ink, .65); for (const t of [2.8, 4.2]) fude(g, [[t, -1.9], [t + .4, -.4]], .42, '#a98a8e', 1, .4, 2); g.restore();
  const w0 = 4.8, w1 = 5.2, w2 = 5.6, P = [[hx - w0, hy - 1], [kx - w1, ky], [ax - w2 + .6, ay + .5]], Q = [[ax + w2 - .6, ay + .3], [kx + w1 - .6, ky], [hx + w0, hy - 1]]; g.beginPath(); g.moveTo(...P[0]); g.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); g.quadraticCurveTo(ax, ay + 1.7, Q[0][0], Q[0][1]); g.quadraticCurveTo(Q[1][0], Q[1][1], Q[2][0], Q[2][1]); g.closePath();
  fs(g, dark ? '#17131e' : grad(g, hx - 6, 0, hx + 7, 0, ...CATC.haka), CATC.ink, .7); if (!dark) for (const t of [-.55, -.1, .4]) fude(g, [[hx + t * w0, hy], [kx + t * w1, ky], [ax + t * w2, ay]], .5, t < -.3 ? 'rgba(150,140,180,.75)' : 'rgba(8,4,12,.8)', .6, .4, 4);
}
const pawAt = (g, x, y, a, dark) => { g.save(); g.translate(x, y); g.rotate(a); ell(g, .3, 0, 2.9, 2.5); fs(g, dark ? '#cfc4ce' : rgrad(g, -.6, -1, .4, 3.4, '#ffffff', '#dccccb'), CATC.ink, .65); for (const t of [-.8, .5]) fude(g, [[1.6, t], [3, t + .15]], .4, '#a5868a', .6, .6, 2); g.restore(); };
// 羽織の袖。a=肩, b=手。袖口は下へふくらみ、白いだんだら模様が入る
function catSleeve(g, a, b, dark) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let n = [-u[1], u[0]]; if (n[1] < 0 || Math.abs(n[1]) < .12 && n[0] > 0) n = [-n[0], -n[1]]; // n は垂れる側
  const at = (d, v) => [a[0] + u[0] * d + n[0] * v, a[1] + u[1] * d + n[1] * v], E = Math.max(4, L - .6), A = at(-1.6, -2.4), B = at(E, -2.7), C = at(E + .3, 5.4), Dd = at(E * .5, 5), F = at(-1, 3.2), path = () => { g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...at(E * .5, -3.4), ...B); g.quadraticCurveTo(...at(E + .9, 1.4), ...C); g.quadraticCurveTo(...Dd, ...F); g.quadraticCurveTo(...at(-3, .4), ...A); g.closePath(); }, K = dark ? CATC.aoD : CATC.ao;
  path(); fs(g, grad(g, ...at(0, -3), ...at(0, 5), ...K)); g.save(); g.clip(); const Z = [at(E + 3, -5)]; for (let i = 0; i <= 6; i++) Z.push(at(E - (i % 2 ? 5 : 1.5), -3.6 + i * 1.6)); Z.push(at(E + 3, 7)); polyP(g, Z); fs(g, dark ? CATC.shiroD : CATC.shiro); fude(g, [at(1, 2.4), at(E * .45, 1.6), at(E * .8, 3)], .55, 'rgba(8,24,70,.55)'); fude(g, [at(0, -1), at(E * .5, -1.9), at(E * .9, -1.4)], .6, 'rgba(190,220,255,.5)'); g.restore(); path(); fs(g, null, CATC.ink, .75);
}
function katana(g, x, y, a, L) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(3.4, -1.2); g.quadraticCurveTo(L * .55, -2.3, L, .9); g.quadraticCurveTo(L * .55, 1.3, 3.4, 1.3); g.closePath(); fs(g, grad(g, 0, -1.4, 0, 1.2, '#93a4c8', '#e8f1ff', '#ffffff'), CATC.ink, .55); g.beginPath(); g.moveTo(4, .2); for (let i = 1; i <= 10; i++) g.quadraticCurveTo(4 + (i - .5) * (L - 6) / 10, (i % 2 ? -.5 : .4) + i * .02, 4 + i * (L - 6) / 10, .1 + i * .05); fs(g, null, 'rgba(130,155,205,.9)', .28);
  polyP(g, [[-6, -.95], [3, -.95], [3, .95], [-6, .95]]); fs(g, '#241d33', CATC.ink, .5); for (let i = 0; i < 4; i++) { polyP(g, [[-5 + i * 2, 0], [-4.1 + i * 2, -.7], [-3.2 + i * 2, 0], [-4.1 + i * 2, .7]]); fs(g, '#d9cda2'); } ell(g, 3.2, 0, .85, 2.5); fs(g, grad(g, 0, -2, 0, 2, '#ffe39a', '#a8721c'), CATC.ink, .45); g.restore(); }
function catBody(g, S0, H0, wag, sway) { // 肩 S0 から腰 H0 まで
  const [sx, sy] = S0, [hx, hy] = H0, B = hy + 2.6, hem = [hx - 11.4 - sway, B + 1 + wag * .4], hemR = [hx + 9.4 - sway * .3, B + .4]; const path = () => { g.beginPath(); g.moveTo(sx - 6.6, sy + 1.4); g.quadraticCurveTo(sx - 4, sy - 1.4, sx + 1, sy - 1.2); g.quadraticCurveTo(sx + 6.4, sy - 1.2, sx + 7.6, sy + 1.6); g.quadraticCurveTo(hx + 9.4, sy + 8, ...hemR); g.quadraticCurveTo(hx, B + 2.6, ...hem); g.quadraticCurveTo(hx - 9.6, sy + 8, sx - 6.6, sy + 1.4); g.closePath(); };
  path(); fs(g, grad(g, hx - 11, 0, hx + 10, 0, ...CATC.ao)); g.save(); g.clip();
  const Z = [[hem[0] - 3, B + 6]]; for (let i = 0; i <= 10; i++) Z.push([lerp(hem[0] - 1, hemR[0] + 1, i / 10), B + (i % 2 ? -4.6 : -.4) + (i < 3 ? .5 : 0)]); Z.push([hemR[0] + 3, B + 6]); polyP(g, Z); fs(g, grad(g, hem[0], 0, hemR[0], 0, '#ffffff', '#f2eef0', '#c9c4d8'));
  // 黒い着物と袴の帯
  curve(g, [[sx + 1.6, sy - 2], [sx + 7.6, sy - 1], [sx + 8.2, hy - 4], [hx + 7.4, B + 3], [hx + 2.6, B + 3], [sx + 1.2, hy - 4]], true); fs(g, grad(g, sx, sy, sx + 8, hy + 5, '#3d364a', '#15111b')); polyP(g, [[hx + 2.6, hy - 1.8], [hx + 9, hy - 2.6], [hx + 9, hy + .1], [hx + 2.6, hy + .8]]); fs(g, '#0d0a12'); for (const x of [3.6, 5.2]) fude(g, [[hx + x, hy + 1], [hx + x + .4, B + 2]], .4, 'rgba(140,130,170,.6)');
  fude(g, [[sx + 1.4, sy - 1], [sx + 4, sy + 2.4], [sx + 6, sy + 6]], 1.3, '#fbf8f4', .8, .5); fude(g, [[sx + 8.2, sy - 1], [sx + 6.6, sy + 1.6], [sx + 4.4, sy + 3.8]], 1.2, '#e6e0ea', .8, .5);
  fude(g, [[sx + 1.6, sy], [sx + .6, sy + 7], [hx + 2.4, B]], 1.5, '#1b4b9c', .8, .8); for (const [x0, x1] of [[-5, -8.4], [-2.4, -4.2]]) fude(g, [[sx + x0, sy + 3], [(sx + hx) / 2 + (x0 + x1) / 2, (sy + hy) / 2], [hx + x1, B - 3]], .75, 'rgba(8,24,72,.45)'); fude(g, [[sx - 5.6, sy + 2], [hx - 8.4, (sy + hy) / 2], [hx - 10, B - 3]], .8, 'rgba(200,226,255,.65)'); g.restore(); path(); fs(g, null, CATC.ink, .8);
  // 羽織の白い組みひも
  const kx = sx + 4.3, ky = sy + 6.4; for (const P of [[[sx + .9, sy + 3.4], [sx + 2, ky - .2], [kx, ky]], [[sx + 8, sy + 3], [sx + 6.8, ky - .4], [kx, ky]], [[kx, ky], [kx - 1.6, ky + 2.2], [kx - 1.4 - wag * .3, ky + 4.6]], [[kx, ky], [kx + 1.4, ky + 2.2], [kx + 1.7 - wag * .3, ky + 4.4]]]) { curve(g, P); g.strokeStyle = '#4a4258'; g.lineWidth = 1.3; g.stroke(); g.strokeStyle = '#fffdf6'; g.lineWidth = .8; g.stroke(); }
  for (const d of [-1.1, 1.1]) { ell(g, kx + d, ky, 1.15, .85, d * .5); fs(g, '#fffdf6', '#4a4258', .35); } ell(g, kx, ky, .7, .8); fs(g, '#fff', '#4a4258', .35);
}
// 関節の位置を、ドット絵版と同じ考え方で決める。コマではなく連続した時間で動かし、姿勢の変わり目はなめらかにつなぐ
const catNow = {};
function catPose(o) {
  const { leg, anim, arm, at, t, vy = 0 } = o, P = { hy: -9, lean: 0, bob: 0, f: [[-4, 0], [5, 0]], tilt: 0, sway: 0 }, ph = anim / 8 * TAU;
  if (leg === 'run') { const f = a => [Math.cos(a) * 9.4, Math.min(0, Math.sin(a)) * 6.4]; P.f = [f(ph + Math.PI), f(ph)]; P.bob = -Math.abs(Math.sin(ph)) * 1.5; P.lean = 2.6; P.sway = 2; P.tilt = .04 + Math.sin(ph * 2) * .03; }
  else if (leg === 'jump') { P.f = [[-7, -2], [6.4, -7]]; P.lean = 1.4; P.tilt = -.08; P.sway = -1; } else if (leg === 'fall') { P.f = [[-6.4, -5], [5, -1]]; P.tilt = .08; P.sway = 2.4; }
  else if (leg === 'crouch') { P.f = [[-7, 0], [8, 0]]; P.hy = -5.4; P.bob = 1.6; } else P.bob = Math.sin(t / 22) * .6;
  P.sy = P.hy - 10 + P.bob; const s = [P.lean + 2, P.sy + 3], b = [P.lean - 3, P.sy + 3]; P.h2 = [b[0] - 3, b[1] + 8]; P.a = 0; P.back = 0;
  if (arm === 'slash') { const u = (17 - at) / 17, q = u < .16 ? 0 : ease(clamp((u - .16) / .42, 0, 1)); P.a = lerp(-2.45, .95, q); const c = lerp(-2.2, .62, q); P.h1 = [s[0] + Math.cos(c) * 11.5, s[1] + Math.sin(c) * 10.5]; P.h2 = [P.h1[0] - 3, P.h1[1] + 1.6]; P.back = 1; P.lean += lerp(-1, 1.6, q); P.tilt += lerp(-.1, .08, q); }
  else if (arm === 'up') P.h1 = at > 8 ? [s[0] + 5, s[1] - 1] : [s[0] + 6, s[1] - 13]; else if (arm === 'down') P.h1 = [s[0] + 5, s[1] + 9];
  else if (arm === 'hurt') { P.h1 = [s[0] + 9, s[1] - 6]; P.h2 = [b[0] - 9, b[1] - 5]; P.back = 1; P.tilt = -.2; }
  else if (arm === 'bomb') P.h1 = at > 14 ? [s[0] - 6, s[1] - 9] : at > 9 ? [s[0] + 7, s[1] - 10] : [s[0] + 12, s[1]]; else if (arm === 'throw') P.h1 = at > 8 ? [s[0] - 5, s[1]] : at > 3 ? [s[0] + 13, s[1] - 1] : [s[0] + 11, s[1] + 2];
  else if (leg === 'run') { const w = -Math.cos(ph); P.h1 = [s[0] + w * 6.4 + 1, s[1] + 8 - Math.abs(w)]; P.h2 = [b[0] - w * 6.4, b[1] + 8]; P.back = 1; } else if (leg === 'jump' || leg === 'fall') { P.h1 = [s[0] + 9, s[1] - 1]; P.h2 = [b[0] - 8, b[1] + 1]; P.back = 1; } else P.h1 = [s[0] + 5, s[1] + 8];
  return P;
}
function drawCatHD(g, o) {
  const P = catPose(o), key = o.key || 'pl', now = catNow[key], T = o.t, flat = { hy: P.hy, sy: P.sy, lean: P.lean, tilt: P.tilt, sway: P.sway, a: P.a, x1: P.h1[0], y1: P.h1[1], x2: P.h2[0], y2: P.h2[1], fx0: P.f[0][0], fy0: P.f[0][1], fx1: P.f[1][0], fy1: P.f[1][1] };
  const q = now && T - now.T < 12 && T >= now.T ? now : (catNow[key] = { ...flat }); const fast = o.arm === 'slash' ? .8 : .5; if (T !== q.T) for (const k in flat) q[k] = lerp(q[k], flat[k], k[0] === 'f' && k !== 'fy' ? .55 : fast); q.T = T; if (o.arm === 'slash' && o.at > 14) q.a = flat.a;
  const run = o.leg !== 'idle' && o.leg !== 'crouch', wag = Math.sin(run ? o.anim / 8 * TAU : T / 20), S0 = [q.lean, q.sy], HP = [0, q.hy], hd = [q.lean + 2, q.sy - 9.6], w = run ? 1 : .25;
  catTail(g, HP[0] - 4, HP[1] - .5, wag * (run ? 1 : 1.3));
  // 鉢巻きの端
  g.save(); g.translate(...hd); g.rotate(q.tilt); for (const [L, y0, k, c] of [[15, -3.4, .0, '#d5d2e2'], [18, -5.4, 1.1, '#ffffff']]) { const U = [], V = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = -12.4 - L * u * (.72 + w * .28), y = y0 + Math.sin(T / (run ? 5 : 16) - u * 4 + k) * u * (1.2 + w * 1.6) + (1 - w) * u * u * 11 + u * (run ? -1 : 1), z = 1.1 + u * .9; U.push([x, y - z]); V.push([x + (i === 8 ? 1.4 : 0), y + z]); } polyP(g, U.concat(V.reverse())); fs(g, c, CATC.ink, .65); } ell(g, -12.6, -4.6, 1.7, 2.2); fs(g, '#fff', CATC.ink, .6); g.restore();
  if (P.back) { const h = [q.x2, q.y2], sb = [q.lean - 3, q.sy + 2.4]; catSleeve(g, sb, h, true); const a = Math.atan2(h[1] - sb[1], h[0] - sb[0]); pawAt(g, ...h, a, true); }
  catLeg(g, -2, q.hy, q.fx0, q.fy0, true); catLeg(g, 1.6, q.hy, q.fx1, q.fy1, false);
  g.save(); g.translate(5, q.hy - 3.4); g.rotate(-.33 + wag * .03); g.beginPath(); g.moveTo(1, -1.2); g.quadraticCurveTo(-12, -1.8, -23, 1.2); g.lineTo(-22.8, 3); g.quadraticCurveTo(-12, .6, 1, 1.3); g.closePath(); fs(g, grad(g, 0, -1.4, 0, 2, '#6b5f8c', '#1d1729'), CATC.ink, .6); g.restore();
  catBody(g, S0, HP, wag, q.sway * .8 + Math.sin(T / 6) * .3 * w);
  if (o.arm !== 'slash') { g.save(); g.translate(7, q.hy - 4.2); g.rotate(-.5 + wag * .03); polyP(g, [[0, -1], [9.6, -1], [9.6, 1], [0, 1]]); fs(g, '#241d33', CATC.ink, .5); for (let i = 0; i < 4; i++) { polyP(g, [[1.2 + i * 2.1, 0], [2.1 + i * 2.1, -.7], [3 + i * 2.1, 0], [2.1 + i * 2.1, .7]]); fs(g, '#d9cda2'); } ell(g, 0, 0, .9, 2.6); fs(g, grad(g, 0, -2, 0, 2, '#ffe39a', '#a8721c'), CATC.ink, .45); g.restore(); }
  const ex = o.arm === 'hurt' ? 3 : o.arm && o.arm !== 'none' ? 2 : T % 190 < 7 ? 1 : 0, H = catHead(ex); g.save(); g.translate(...hd); g.rotate(q.tilt); di(g, H, -22, -23); g.restore();
  const h = [q.x1, q.y1], s = [q.lean + 1.6, q.sy + 3.2]; if (o.arm === 'slash') katana(g, ...h, q.a, 31);
  catSleeve(g, s, h, false); pawAt(g, ...h, Math.atan2(h[1] - s[1], h[0] - s[0]), false);
}
// 刀の軌跡
function slashHD(g, at, k) { const u = clamp((15 - at) / 10, 0, 1), an = v => lerp(-2.3, 1.15, ease(clamp(((17 - v) / 17 - .16) / .42, 0, 1))), hi = an(at), lo = an(at + 4.5), R = 33 * k, n = 18; if (hi - lo < .05) return; g.save(); g.globalCompositeOperation = 'lighter'; for (const [th, c] of [[13, 'rgba(70,140,255,.32)'], [8, 'rgba(140,200,255,.5)'], [3.4, 'rgba(255,255,255,.95)']]) { const O = [], N = []; for (let i = 0; i <= n; i++) { const v = i / n, a = lerp(lo, hi, v), w = th * Math.pow(v, 1.4) * (1 - u * .6) * (v > .94 ? (1 - v) / .06 : 1); O.push([Math.cos(a) * R, Math.sin(a) * R * .94]); N.push([Math.cos(a) * (R - w), Math.sin(a) * (R - w) * .94]); } polyP(g, O.concat(N.reverse())); g.fillStyle = c; g.fill(); } g.restore(); }
