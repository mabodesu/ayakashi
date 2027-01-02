// 世阿弥(イラスト風)。頭は表情ごとに先に描いておき、体、手足、しっぽ、鉢巻きの端は関節の位置から毎回描く
const CATC = { ink: '#1f1418', ao: ['#4b93ee', '#2465c8', '#153f8c'], aoD: ['#2a5fae', '#173f86', '#0f2a60'], haka: ['#4a4358', '#26212f', '#14101a'], dan: 1, shiro: '#f7f4f0', shiroD: '#c3c0d6', gold: '#e2b44a' };
// 4匹の毛色と顔つき。base=地の毛, st=縞, pup=瞳の大きさ[横,縦], bridge=白い額と、鼻すじの灰色の斑(雪舟。maboの写真の猫がもと)
const NYAN = [
  { base: ['#c08e64', '#91624a', '#50332a'], crown: '#2e1e1b', st: '#2a1a18', sa: .95, ear: ['#5a3a2b', '#96694a'], white: ['#fffaf2', '#fffdf8', '#eadcd2'], eye: ['#f4cf72', '#c98f2a', '#7a4c14'], pup: [.76, .8], nose: ['#f2b0a2', '#c4766c'], black: true, tail: ['#b5845c', '#6e4836', '#2f1d1a'] },
  { base: ['#c3c4ca', '#95969e', '#5f6068'], crown: '#3f4048', st: '#33343c', sa: .8, ear: ['#8b8b93', '#c4c4ca'], white: ['#f6f6fa', '#ffffff', '#e9eaf1'], eye: ['#e0a040', '#a2641c', '#54300c'], pup: [.66, .7], nose: ['#5c4038', '#1f1413'], black: false, bridge: true, tail: ['#d2d2d8', '#8e8f98', '#4b4c55'] },
  { base: ['#fdebd2', '#f3cda8', '#deac88'], crown: '#e0a878', st: '#c98d5c', sa: .6, ear: ['#e8b489', '#fbe0c0'], white: ['#fffdf8', '#ffffff', '#f3e4da'], eye: ['#f2bc48', '#c98416', '#85500c'], pup: [.34, .66], nose: ['#f4b29c', '#cf7f6e'], black: true, bigWhite: true, tail: ['#fbe3c4', '#e2ac80', '#cf9564'] },
  { base: ['#f8bb76', '#e39448', '#ad6430'], crown: '#c87434', st: '#b05e28', sa: .8, ear: ['#d88c4c', '#f6c08a'], white: ['#fffdf8', '#ffffff', '#f3e2d6'], eye: ['#dfe6cc', '#a5b394', '#5f6e58'], pup: [.5, .62], nose: ['#f6adb0', '#cf7880'], black: false, bigWhite: true, tongue: true, tail: ['#f4b06a', '#c97836', '#a4561f'] }
];
// 表情: 0 ふつう 1 まばたき 2 戦う 3 やられた
const catHead = (ex, who = 0, K = HA * 1.7) => hc(['head', ex, who, K].join(), () => hs(50, 44, g => {
  g.translate(24, 23); const N = NYAN[who], r = rng(11 + who), I = CATC.ink;
  const out = [[-9, -8.2], [-3, -10], [3.4, -10.4], [10, -8.8], [14.6, -4.6], [17, 1], [16, 6], [11, 9.6], [3.6, 11.4], [-4, 11.2], [-11.6, 9], [-16.4, 5], [-17.4, 0], [-14.6, -5]];
  const rgba = (h, a) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  // 小ぶりで、間のあいた耳
  const ear = (P, inn, dark) => { curve(g, P, true); fs(g, grad(g, 0, -18, 0, -6, dark ? mix(N.ear[0], '#2a1a2a', .15) : N.ear[0], N.ear[1]), I, .6); curve(g, inn, true); fs(g, grad(g, 0, -16, 0, -7, ...(N.bridge ? ['#e4cdce', '#a99aa2'] : ['#f6c4b2', '#d0948a']))); for (let i = 0; i < 12; i++) { const t = i / 11, b = [lerp(inn[2][0], inn[1][0], t), lerp(inn[2][1], inn[1][1], t) + .6]; fude(g, [b, [b[0] + (r() - .5) * 1.6, b[1] - 2.2], [b[0] + (r() - .5) * 3, b[1] - 3.2 - r() * 2.6]], .45, N.white[0], 1, .05); } };
  ear([[-15, -4], [-15.2, -10], [-13.6, -16.6], [-8.6, -13], [-4, -8.6]], [[-13, -14], [-6.6, -8.6], [-13.4, -7]], false);
  ear([[5.6, -9], [10, -13], [14.8, -16], [16.2, -9.6], [15, -4]], [[14, -13.6], [14.4, -7], [8.2, -8.8]], true);
  const flow = (x, y) => { const a = Math.atan2(y + 5, x - 3); return [Math.cos(a) * .42, Math.sin(a) * .3 + .62]; }, face = () => fur(g, out, N.bridge ? 3 : 2.3, rng(12), { flow, m: 6 });
  face(); fs(g, rgrad(g, 1, -3, 2, 25, N.base[0], [.45, N.base[1]], [1, N.base[2]]), mix(N.base[2], '#1f1418', .62), .5); g.save(); g.clip();
  g.fillStyle = grad(g, 0, -12, 0, -1, rgba(N.crown, .75), rgba(N.crown, 0)); g.fillRect(-26, -14, 52, 14);
  const ln = (P, w, c = rgba(N.st, N.sa)) => fude(g, P, w, c, .2, .05);
  for (const [x, k] of [[-7.4, -1.6], [-4.2, -.8], [8.6, .7], [11.2, 1.4]]) ln([[x + k, -12], [x, -6.4], [x + (x < 3 ? .8 : -.5), -2.6]], 1.5);
  ln([[-4.4, .2], [-9, -.9], [-14, .6], [-17.6, 3.4]], 1.3); ln([[-5.6, 3], [-10.6, 3], [-16.6, 6.6]], 1.5); ln([[-6.4, -2.6], [-11, -3.4], [-17, -1.8]], 1.2); ln([[12, .2], [14.4, .2], [18, 2.6]], 1.1); ln([[12, 3], [14.6, 3.4], [17.4, 6]], 1.3); ln([[12, -2.6], [14.6, -2.8], [17.6, -1.4]], 1);
  // 白い毛: 鼻すじ、口元、頬の下からあご
  const wide = N.bigWhite ? 1 : 0, mz = N.bridge ? [[4.6, 2.4], [7.4, 1.4], [9.4, 3], [11.6, 5], [17.6, 5], [14, 12], [4, 15], [-4, 14.6], [-14, 12], [-18.6, 5], [-9, 5.2], [-3.4, 4], [-.4, 2.8], [1.8, 1.2]] : [[2, -9], [6.4, -9], [6.8, -3], [8, 1.6], [11.6 + wide, 4], [16.4, 5.6 - wide], [12.4, 11], [5, 14], [-4, 13.8], [-13, 11], [-16 - wide, 6 - wide], [-8 - wide, 5 - wide], [-2.6, 3.4], [.6, 1.4], [1.6, -3]];
  fur(g, mz, 1.7, r, { flow, m: 6 }); fs(g, grad(g, 0, -8, 0, 12, ...N.white));
  if (N.bridge) { // 雪舟: 額の中央は白く、その下の鼻すじに灰色の斑が鼻まで続く
    for (const [x, k] of [[-2.6, .9], [-.6, .7], [9.4, -.7], [11.4, -.9]]) ln([[x - k * .6, -11], [x, -5.6], [x + k, -1.9]], 1.5); // 額の濃い縞
    fur(g, [[1.6, -10], [7.6, -10], [7.6, -4.4], [6.6, -1.6], [6.9, .4], [2.4, .4], [2.6, -1.6], [1.5, -4.4]], .9, r, { flow, m: 5 }); fs(g, N.white[1]);
    fur(g, [[3.4, -.9], [5.8, -1.1], [6.7, .7], [6.5, 3.5], [2.8, 3.5], [2.6, .8]], .6, r, { flow, m: 5 }); fs(g, grad(g, 0, -1, 0, 3.6, '#a4a5ad', '#75767f', '#55555e')); for (const [x, y] of [[3.6, 0], [4.7, -.4], [5.7, .2]]) ln([[x, y], [x - .1, 1.6], [x + (4.6 - x) * .3, 3.2]], .55);
  } else if (!wide) { ln([[1.2, -10], [1.6, -6.6], [2.2, -4]], 1); ln([[7.2, -10], [6.8, -6], [7.2, -2.8]], 1.2); }
  // 毛並み
  for (let i = 0; i < 1300; i++) { const a = r() * TAU, d = Math.sqrt(r()), x = .4 + Math.cos(a) * 17.6 * d, y = .8 + Math.sin(a) * 11.6 * d; if (Math.hypot(x - 4.6, y - 3.4) < 2.4) continue; const f = flow(x, y), L = 1.1 + r() * 2, low = y > 4.6 - wide || Math.abs(x - 4.2) < 1.8 && !N.bridge && y > -7; if (N.bridge && Math.abs(x - 4.6) < 2.8 && y > -9 && y < 4) continue; fude(g, [[x, y], [x + f[0] * L * .7, y + f[1] * L * .4], [x + f[0] * L * 1.7, y + f[1] * L]], .22, low ? (i % 3 ? rgba(mix(N.white[2], N.base[1], N.bridge ? .2 : .42), .5) : '#ffffff') : [rgba(N.st, .4), rgba(mix(N.base[0], '#ffffff', .4), .6), rgba(N.base[2], .45)][i % 3], .6, .05, 3); }
  g.fillStyle = rgrad(g, 1, -4, 10, 22, 'rgba(60,30,70,0)', 'rgba(90,40,70,.2)'); g.fillRect(-26, -22, 52, 44); g.restore();
  g.save(); face(); g.clip(); face(); g.globalAlpha = .28; g.strokeStyle = grad(g, -17, -10, 4, 6, '#e2edff', 'rgba(214,230,255,0)'); g.lineWidth = 1.8; g.stroke(); g.restore();
  // 目。元の写真の比率に合わせた小さめの丸い目
  [[-1.2, .1, 2.02, 2.08], [9.6, .1, 1.84, 2.04]].forEach(([x, y, a, b], i) => {
    if (ex === 1) { fude(g, [[x - a - .3, y], [x, y + 1.2], [x + a + .3, y]], .75, I, .4, .4); return; }
    if (ex === 3) { const s = i ? -1 : 1; fude(g, [[x - s * a, y - 1.7], [x + s * a * .8, y], [x - s * a, y + 1.7]], .85, I, .5, .5, 1); return; }
    const rot = i ? .16 : -.16; g.fillStyle = rgrad(g, x, y, a, a + 1.8, rgba(N.st, .5), rgba(N.st, 0)); g.fillRect(x - 5, y - 5, 10, 10); g.save(); g.translate(x, y); g.rotate(-rot); ell(g, 0, 0, a + .5, b + .42); fs(g, '#20130f'); ell(g, 0, 0, a, b); fs(g, rgrad(g, 0, .7, .2, b + .2, ...N.eye)); g.save(); ell(g, 0, 0, a, b); g.clip(); ell(g, .12, 0, a * N.pup[0] * (ex === 2 ? .85 : 1), b * N.pup[1]); fs(g, '#0c0709'); g.fillStyle = 'rgba(24,8,14,.4)'; ell(g, 0, -b * (N.bridge ? 1.02 : 1.15), a * 1.4, b * .62); g.fill(); g.restore(); ell(g, -.55, -.8, .5, .56); fs(g, '#fff'); ell(g, .72, .8, .24, .26); fs(g, 'rgba(255,255,255,.8)');
    fude(g, [[-a - .55, i ? -.5 : .1], [-a * .4, -b - .22], [a * .5, -b - .2], [a + .55, i ? .1 : -.5]], .62, I, .4, .4); g.restore(); const s = i ? -1 : 1; fude(g, [[x + s * (a + .1), y + 1], [x + s * (a + .75), y + 1.7]], .42, I, 1, .2, 2);
    if (ex === 2) { g.save(); ell(g, x, y, a + .5, b + .5); g.clip(); polyP(g, [[x - s * 4, y - 5], [x + s * 4, y - 5], [x + s * 4, y - .4], [x - s * 4, y - b - .1]]); fs(g, N.base[1]); g.restore(); fude(g, [[x - s * (a + .9), y - b - .5], [x, y - 1.35], [x + s * (a + .6), y - .3]], .85, I, .3, .4); }
  });
  // 鼻と、きゅっと結んだ口
  curve(g, [[3.1, 3.2], [4.6, 2.95], [6.1, 3.2], [5.4, 4.3], [4.6, 4.85], [3.8, 4.3]], true); fs(g, grad(g, 0, 3, 0, 4.9, ...N.nose), N.bridge ? '#1f1210' : '#8a4a46', .3); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, 4.1, 3.5, .5, .2); g.fill(); const mo = '#5a3230';
  fude(g, [[4.6, 4.8], [4.6, 6.1]], .4, mo, 1, 1); if (ex >= 2) { curve(g, [[2.9, 6.6], [4.6, 6], [6.3, 6.6], [5.8, 8.2], [4.6, 8.8], [3.4, 8.2]], true); fs(g, '#5a1c26', mo, .45); ell(g, 4.6, 8.1, .9, .5); fs(g, '#e4747a'); for (const x of [3.4, 5.1]) { polyP(g, [[x, 6.4], [x + .7, 6.3], [x + .36, 7.2]]); fs(g, '#fff'); } }
  else { fude(g, [[4.6, 6.05], [3.3, 6.75], [1.5, 6.9]], .5, mo, .8, .15); fude(g, [[4.6, 6.05], [5.9, 6.75], [7.7, 6.9]], .5, mo, .8, .15); }
  for (const s of [-1, 1]) fude(g, [[4.6 + s * 1.6, 7.9], [4.6 + s * 4, 8.3], [4.6 + s * 6, 6.6]], .9, rgba(mix(N.white[2], N.base[2], .35), .5), .1, .05); // ふくらんだ口元の影
  fude(g, [[3.2, 8.6], [4.6, 9], [6, 8.6]], .5, rgba(mix(N.white[2], N.base[2], .5), .5));
  if (N.tongue) { const y = ex >= 2 ? 7.7 : 6.3, h = ex >= 2 ? 2.7 : 2.3; g.beginPath(); g.moveTo(3.45, y); g.bezierCurveTo(3.2, y + h * .8, 3.7, y + h, 4.6, y + h); g.bezierCurveTo(5.5, y + h, 6, y + h * .8, 5.75, y); g.quadraticCurveTo(4.6, y - .5, 3.45, y); g.closePath(); fs(g, grad(g, 0, y, 0, y + h, '#d9606e', '#ff9ca4'), '#8a3a46', .36); fude(g, [[4.6, y + .2], [4.65, y + h * .7]], .28, '#b8485a', 1, .2, 2); } // 芭蕉は、いつも舌を少し出している
  for (const [x, y] of [[1.6, 5.3], [.8, 6.2], [2.4, 6.1], [7.6, 5.3], [8.4, 6.2], [6.9, 6.1]]) { ell(g, x, y, .16, .16); fs(g, 'rgba(90,60,60,.55)'); }
  for (const [a, b, c, d, e, f] of [[.6, 5.4, -8, 3.6, -19.4, 4.6], [.4, 6, -8, 6, -20, 8.4], [.8, 6.6, -7, 8.4, -17.6, 12.4], [8.6, 5.4, 14, 3.6, 21.4, 4.6], [8.8, 6, 14, 6, 21.8, 8.4], [8.4, 6.6, 13, 8.4, 20, 12.2]]) { fude(g, [[a, b + .14], [c, d + .14], [e, f + .14]], .3, 'rgba(60,34,40,.4)', 1, .1); fude(g, [[a, b], [c, d], [e, f]], .26, '#fffdf8', 1, .1); }
  if (N.hachi === false) return; // 鉢巻きをしていない姿(RPGの、新撰組ができる前)
  // 「誠」の鉢巻き
  const by = x => -9.4 + (x - 1) * (x - 1) / 100, B = [], T = []; for (let x = -15; x <= 16.4; x += .7) { T.push([x, by(x)]); B.push([x, by(x) + 5.5 - Math.abs(x - 1) * .06]); } polyP(g, T.concat(B.slice().reverse())); fs(g, N.band ? grad(g, -15, 0, 17, 0, ...N.band) : grad(g, -15, 0, 17, 0, '#c9c8dc', '#ffffff', [.6, '#f6f2ec'], [1, '#bab3c8']), I, .7);
  if (N.black) { const mid = x => x > -1.7 && x < 10.4; polyP(g, T.filter(p => mid(p[0])).concat(B.filter(p => mid(p[0])).reverse())); fs(g, grad(g, 0, -10, 0, -3, '#3a3246', '#15101c')); } for (const x of N.black ? [-10.6, -6, 13] : [-11.4, -7, -2.4, 11.4, 14]) fude(g, [[x, by(x) + .4], [x - .7, by(x) + 2.8], [x, by(x) + 4.8]], .36, 'rgba(90,84,120,.45)');
}, K));

// 鉢巻きの字。左を向いても裏返らないように、頭とは別に置く
const catMark = (who, K = HA * 1.7) => hc(['mark', who, K].join(), () => hs(8, 8, g => { g.font = `5.4px ${HF('EdoMoji')}`; g.textAlign = 'center'; g.fillStyle = NYAN[who].black ? '#fff' : '#17121d'; g.fillText(NYAN[who].ji || '誠', 4, 6); }, K));
function catTail(g, x, y, wag, C = NYAN[0].tail) { const P = [[x, y], [x - 6, y + 2], [x - 12, y - 1 + wag], [x - 14.5, y - 7 + wag * 1.6], [x - 12.6 + wag * .7, y - 13 + wag * 2]], Q = spline(P, false, 8), n = Q.length - 1, L = [], R = [], r = rng(3);
  Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / n, w = (1.9 + 2.5 * Math.sin(Math.min(1, t * 1.15) * 2.3)) * (t > .93 ? .72 : 1) + (i % 2 ? .55 : 0), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([p[0] + nx, p[1] + ny]); R.push([p[0] - nx, p[1] - ny]); });
  const tip = [Q[n][0] + .6, Q[n][1] - 3]; polyP(g, L.concat([tip], R.slice().reverse())); fs(g, grad(g, x - 18, 0, x, 0, C[0], C[1]), CATC.ink, .75);
  for (let i = 5; i < n; i += 5) { const a = L[i], b = R[i]; fude(g, [[lerp(a[0], b[0], .04), lerp(a[1], b[1], .04)], [Q[i][0] + .6, Q[i][1] + .8], [lerp(a[0], b[0], .96), lerp(a[1], b[1], .96)]], 1.5, C[2], .7, .5, 4); } }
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
  path(); fs(g, grad(g, ...at(0, -3), ...at(0, 5), ...K)); g.save(); g.clip(); const Z = [at(E + 3, -5)]; for (let i = 0; i <= 6; i++) Z.push(at(E - (i % 2 ? 5 : 1.5), -3.6 + i * 1.6)); Z.push(at(E + 3, 7)); if (CATC.dan) { polyP(g, Z); fs(g, dark ? CATC.shiroD : CATC.shiro); } fude(g, [at(1, 2.4), at(E * .45, 1.6), at(E * .8, 3)], .55, 'rgba(8,24,70,.55)'); fude(g, [at(0, -1), at(E * .5, -1.9), at(E * .9, -1.4)], .6, 'rgba(190,220,255,.5)'); g.restore(); path(); fs(g, null, CATC.ink, .75);
}
function katana(g, x, y, a, L) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(3.4, -1.2); g.quadraticCurveTo(L * .55, -2.3, L, .9); g.quadraticCurveTo(L * .55, 1.3, 3.4, 1.3); g.closePath(); fs(g, grad(g, 0, -1.4, 0, 1.2, '#93a4c8', '#e8f1ff', '#ffffff'), CATC.ink, .55); g.beginPath(); g.moveTo(4, .2); for (let i = 1; i <= 10; i++) g.quadraticCurveTo(4 + (i - .5) * (L - 6) / 10, (i % 2 ? -.5 : .4) + i * .02, 4 + i * (L - 6) / 10, .1 + i * .05); fs(g, null, 'rgba(130,155,205,.9)', .28);
  polyP(g, [[-6, -.95], [3, -.95], [3, .95], [-6, .95]]); fs(g, '#241d33', CATC.ink, .5); for (let i = 0; i < 4; i++) { polyP(g, [[-5 + i * 2, 0], [-4.1 + i * 2, -.7], [-3.2 + i * 2, 0], [-4.1 + i * 2, .7]]); fs(g, '#d9cda2'); } ell(g, 3.2, 0, .85, 2.5); fs(g, grad(g, 0, -2, 0, 2, '#ffe39a', '#a8721c'), CATC.ink, .45); g.restore(); }
function catBody(g, S0, H0, wag, sway) { // 肩 S0 から腰 H0 まで
  const [sx, sy] = S0, [hx, hy] = H0, B = hy + 2.6, hem = [hx - 11.4 - sway, B + 1 + wag * .4], hemR = [hx + 9.4 - sway * .3, B + .4]; const path = () => { g.beginPath(); g.moveTo(sx - 6.6, sy + 1.4); g.quadraticCurveTo(sx - 4, sy - 1.4, sx + 1, sy - 1.2); g.quadraticCurveTo(sx + 6.4, sy - 1.2, sx + 7.6, sy + 1.6); g.quadraticCurveTo(hx + 9.4, sy + 8, ...hemR); g.quadraticCurveTo(hx, B + 2.6, ...hem); g.quadraticCurveTo(hx - 9.6, sy + 8, sx - 6.6, sy + 1.4); g.closePath(); };
  path(); fs(g, grad(g, hx - 11, 0, hx + 10, 0, ...CATC.ao)); g.save(); g.clip();
  const Z = [[hem[0] - 3, B + 6]]; for (let i = 0; i <= 10; i++) Z.push([lerp(hem[0] - 1, hemR[0] + 1, i / 10), B + (i % 2 ? -4.6 : -.4) + (i < 3 ? .5 : 0)]); Z.push([hemR[0] + 3, B + 6]); if (CATC.dan) { polyP(g, Z); fs(g, grad(g, hem[0], 0, hemR[0], 0, '#ffffff', '#f2eef0', '#c9c4d8')); }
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
  if (arm === 'slash') { const u = (17 - at) / 17, q = u < .16 ? 0 : ease(clamp((u - .16) / .42, 0, 1)); P.a = o.chain === 1 ? lerp(2, -1.15, q) : lerp(-2.45, .95, q); const c = o.chain === 1 ? lerp(1.5, -1, q) : lerp(-2.2, .62, q); P.h1 = [s[0] + Math.cos(c) * 11.5, s[1] + Math.sin(c) * 10.5]; P.h2 = [P.h1[0] - 3, P.h1[1] + 1.6]; P.back = 1; P.lean += lerp(-1, 1.6, q); P.tilt += lerp(-.1, .08, q); }
  else if (o.gun && arm !== 'bomb' && arm !== 'hurt') { P.back = 1; const S = [P.lean, P.sy + 1]; if (arm === 'up') { P.h1 = [S[0] + 8, S[1] - 5]; P.h2 = [S[0] + 5, S[1] + 3]; P.a = -Math.PI / 2; } else if (arm === 'down') { P.h1 = [S[0] + 7, S[1] + 10]; P.h2 = [S[0] + 4, S[1] + 4]; P.a = Math.PI / 2; } else { const r = arm === 'throw' && at > 5 ? -2.4 : 0; P.h1 = [S[0] + 14 + r, S[1] + 6]; P.h2 = [S[0] + 5 + r, S[1] + 8]; } }
  else if (arm === 'up') P.h1 = at > 8 ? [s[0] + 5, s[1] - 1] : [s[0] + 6, s[1] - 13]; else if (arm === 'down') P.h1 = [s[0] + 5, s[1] + 9];
  else if (arm === 'hurt') { P.h1 = [s[0] + 11, s[1] + 1]; P.h2 = [b[0] - 9, b[1] - 5]; P.back = 1; P.tilt = -.2; }
  else if (arm === 'bomb') P.h1 = at > 14 ? [s[0] - 6, s[1] - 9] : at > 9 ? [s[0] + 7, s[1] - 10] : [s[0] + 12, s[1]]; else if (arm === 'throw') P.h1 = at > 8 ? [s[0] - 5, s[1]] : at > 3 ? [s[0] + 13, s[1] - 1] : [s[0] + 11, s[1] + 2];
  else if (leg === 'run') { const w = -Math.cos(ph); P.h1 = [s[0] + w * 6.4 + 1, s[1] + 8 - Math.abs(w)]; P.h2 = [b[0] - w * 6.4, b[1] + 8]; P.back = 1; } else if (leg === 'jump' || leg === 'fall') { P.h1 = [s[0] + 9, s[1] - 1]; P.h2 = [b[0] - 8, b[1] + 1]; P.back = 1; } else P.h1 = [s[0] + 5, s[1] + 8];
  return P;
}
function drawCatHD(g, o) {
  const P = catPose(o), key = o.key || 'pl', now = catNow[key], T = o.t, flat = { hy: P.hy, sy: P.sy, lean: P.lean, tilt: P.tilt, sway: P.sway, a: P.a, x1: P.h1[0], y1: P.h1[1], x2: P.h2[0], y2: P.h2[1], fx0: P.f[0][0], fy0: P.f[0][1], fx1: P.f[1][0], fy1: P.f[1][1] };
  const q = now && T - now.T < 12 && T >= now.T ? now : (catNow[key] = { ...flat }); const fast = o.arm === 'slash' ? .8 : .5; if (T !== q.T) for (const k in flat) q[k] = lerp(q[k], flat[k], k[0] === 'f' && k !== 'fy' ? .55 : fast); q.T = T; if (o.arm === 'slash' && o.at > 14) q.a = flat.a;
  const run = o.leg !== 'idle' && o.leg !== 'crouch', wag = Math.sin(run ? o.anim / 8 * TAU : T / 20), S0 = [q.lean, q.sy], HP = [0, q.hy], hd = [q.lean + 2, q.sy - 9.6], w = run ? 1 : .25;
  catTail(g, HP[0] - 4, HP[1] - .5, wag * (run ? 1 : 1.3), NYAN[o.who || 0].tail);
  // 鉢巻きの端
  g.save(); g.translate(...hd); g.rotate(q.tilt); for (const [L, y0, k, c] of [[15, -3.4, .0, '#d5d2e2'], [18, -5.4, 1.1, '#ffffff']]) { const U = [], V = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = -14 - L * u * (.72 + w * .28), y = y0 + Math.sin(T / (run ? 5 : 16) - u * 4 + k) * u * (1.2 + w * 1.6) + (1 - w) * u * u * 11 + u * (run ? -1 : 1), z = 1.1 + u * .9; U.push([x, y - z]); V.push([x + (i === 8 ? 1.4 : 0), y + z]); } polyP(g, U.concat(V.reverse())); fs(g, NYAN[o.who || 0].band ? NYAN[o.who].band[1] : c, CATC.ink, .65); } ell(g, -14.4, -4.4, 1.7, 2.2); fs(g, '#fff', CATC.ink, .6); g.restore();
  if (P.back) { const h = [q.x2, q.y2], sb = [q.lean - 3, q.sy + 2.4]; catSleeve(g, sb, h, true); const a = Math.atan2(h[1] - sb[1], h[0] - sb[0]); pawAt(g, ...h, a, true); }
  catLeg(g, -2, q.hy, q.fx0, q.fy0, true); catLeg(g, 1.6, q.hy, q.fx1, q.fy1, false);
  g.save(); g.translate(5, q.hy - 3.4); g.rotate(-.33 + wag * .03); g.beginPath(); g.moveTo(1, -1.2); g.quadraticCurveTo(-12, -1.8, -23, 1.2); g.lineTo(-22.8, 3); g.quadraticCurveTo(-12, .6, 1, 1.3); g.closePath(); fs(g, grad(g, 0, -1.4, 0, 2, '#6b5f8c', '#1d1729'), CATC.ink, .6); g.restore();
  catBody(g, S0, HP, wag, q.sway * .8 + Math.sin(T / 6) * .3 * w); if (o.deco) o.deco(g, S0, HP);
  if (o.arm !== 'slash') { g.save(); g.translate(7, q.hy - 4.2); g.rotate(-.5 + wag * .03); polyP(g, [[0, -1], [9.6, -1], [9.6, 1], [0, 1]]); fs(g, '#241d33', CATC.ink, .5); for (let i = 0; i < 4; i++) { polyP(g, [[1.2 + i * 2.1, 0], [2.1 + i * 2.1, -.7], [3 + i * 2.1, 0], [2.1 + i * 2.1, .7]]); fs(g, '#d9cda2'); } ell(g, 0, 0, .9, 2.6); fs(g, grad(g, 0, -2, 0, 2, '#ffe39a', '#a8721c'), CATC.ink, .45); g.restore(); }
  const ex = o.arm === 'hurt' ? 3 : o.arm && o.arm !== 'none' ? 2 : T % 190 < 7 ? 1 : 0, H = catHead(ex, o.who || 0, o.K); g.save(); g.translate(...hd); g.rotate(q.tilt); di(g, H, -24, -23); const M = catMark(o.who || 0, o.K); g.translate(4.4, -6.6); g.scale(o.flip ? -1 : 1, 1); di(g, M, -4, -4); g.restore(); if (o.hat) { g.save(); g.translate(...hd); g.rotate(q.tilt); o.hat(g); g.restore(); }
  const h = [q.x1, q.y1], s = [q.lean + 1.6, q.sy + 3.2]; if (o.arm === 'slash') katana(g, ...h, q.a, o.L || 27 + CATS[o.who || 0].reach * .4);
  if (o.gun && !/slash|bomb|hurt/.test(o.arm)) catGun(g, (h[0] + q.x2) / 2, (h[1] + q.y2) / 2 - 1, q.a, o.gk);
  catSleeve(g, s, h, false); pawAt(g, ...h, Math.atan2(h[1] - s[1], h[0] - s[0]), false);
}
// 火縄銃と花火筒
function catGun(g, x, y, a, k) { g.save(); g.translate(x, y); g.rotate(a); if (k === 'hana') { polyP(g, [[-9, -2.8], [19, -3.2], [19, 2.6], [-9, 2.4]]); fs(g, grad(g, 0, -3, 0, 3, '#e2d48a', '#a89a48', '#5e5a2a'), CATC.ink, .75); for (const v of [-4, 4, 12]) { polyP(g, [[v, -3.4], [v + 1.8, -3.4], [v + 1.8, 2.8], [v, 2.8]]); fs(g, '#c8323c', CATC.ink, .5); } ell(g, 19, -.3, 1.3, 2.9); fs(g, '#1a1016', CATC.ink, .6); }
  else { curve(g, [[-11, -1], [-4, -1.6], [10, -1.2], [15, -.6], [14, 1.4], [2, 1.6], [-4, 3], [-10, 5.4], [-12.4, 3]], true); fs(g, grad(g, 0, -2, 0, 5, '#c8844c', '#6a3a22'), CATC.ink, .7); polyP(g, [[-3, -2.8], [21, -2.6], [21, -.4], [-3, -.4]]); fs(g, grad(g, 0, -3, 0, 0, '#e6ecfa', '#7a84a4', '#3e4460'), CATC.ink, .6); for (const v of [4, 11]) { g.fillStyle = '#e2b44a'; g.fillRect(v, -3, 1.3, 4.4); } curve(g, [[-3, -2.6], [-4.6, -5.4], [-2.6, -6]]); fs(g, null, '#e2b44a', 1); } g.restore(); }
// 刀の軌跡
function slashHD(g, at, k) { const u = clamp((15 - at) / 10, 0, 1), an = v => lerp(-2.3, 1.15, ease(clamp(((17 - v) / 17 - .16) / .42, 0, 1))), hi = an(at), lo = an(at + 4.5), R = 33 * k, n = 18; if (hi - lo < .05) return; g.save(); g.globalCompositeOperation = 'lighter'; for (const [th, c] of [[13, 'rgba(70,140,255,.32)'], [8, 'rgba(140,200,255,.5)'], [3.4, 'rgba(255,255,255,.95)']]) { const O = [], N = []; for (let i = 0; i <= n; i++) { const v = i / n, a = lerp(lo, hi, v), w = th * Math.pow(v, 1.4) * (1 - u * .6) * (v > .94 ? (1 - v) / .06 : 1); O.push([Math.cos(a) * R, Math.sin(a) * R * .94]); N.push([Math.cos(a) * (R - w), Math.sin(a) * (R - w) * .94]); } polyP(g, O.concat(N.reverse())); g.fillStyle = c; g.fill(); } g.restore(); }
