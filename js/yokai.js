// 妖怪の絵。方針: 昔の妖怪画のような、点描と細い線の陰影。土の匂いのする不気味さと、どこかとぼけた顔。
// 血や傷では怖がらせない。姿は各地の伝承をもとに、このゲームのために描く(既存の作品の絵は写さない)。
// 使い方: inked() で形を平らに塗ると、左上からの光に合わせて墨の点が打たれ、輪郭線がつく。しわは arcL と p.path で足す。
const SUMI = '#15110f', RIM = '#8f8a72', KAMI = '#d8c89a', HONE = '#d6cba6', HADA = '#b9ab84', SHIRO = '#efe6c8';
// 点の並びが偏らないようにするための、32×32 の順番表
const BLUE = (() => { const N = 32, E = new Float32Array(N * N), out = new Float32Array(N * N), used = new Uint8Array(N * N), r = rng(7), K = []; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) K.push([x, y, Math.exp(-(x * x + y * y) / 4.5)]);
  for (let i = 0; i < N * N; i++) E[i] = r() * .02; for (let n = 0; n < N * N; n++) { let b = -1; for (let i = 0; i < N * N; i++) if (!used[i] && (b < 0 || E[i] < E[b])) b = i; used[b] = 1; out[b] = n / (N * N); const X = b % N, Y = b / N | 0; for (const [x, y, v] of K) E[(Y + y + N) % N * N + (X + x + N) % N] += v; } return (X, Y) => out[(Y & 31) * N + (X & 31)]; })();
// 塗った形に点描の陰影をつける。d=全体の暗さ, k=影の濃さ, r=丸みの幅(ドット), ex=(x,y)=>追加の暗さ
function stipple(q, { d = .05, k = .95, r = 6, ex = null, ink = SUMI } = {}) {
  const { w, h } = q, W = w + 1, I = new Int32Array(W * (h + 1)); for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += q.d[y * w + x] ? 1 : 0; I[(y + 1) * W + x + 1] = I[y * W + x + 1] + s; } }
  const sum = (x0, y0, x1, y1) => { x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(w, x1); y1 = Math.min(h, y1); return x1 <= x0 || y1 <= y0 ? 0 : I[y1 * W + x1] - I[y0 * W + x1] - I[y1 * W + x0] + I[y0 * W + x0]; }, A = r * (2 * r + 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, c = q.d[i]; if (!c) continue;
    const gx = (sum(x + 1, y - r, x + r + 1, y + r + 1) - sum(x - r, y - r, x, y + r + 1)) / A, gy = (sum(x - r, y + 1, x + r + 1, y + r + 1) - sum(x - r, y - r, x + r + 1, y)) / A, l = gx * .65 + gy * .75, b = BLUE(x, y), t = d + Math.max(0, -l - .04) * k + (ex ? ex((x + .5) / D - .5, (y + .5) / D - .5) : 0);
    q.d[i] = b < t ? ink : t > .42 ? mix(c, '#4a4030', .45) : t > .2 ? mix(c, '#5c5040', .22) : l > .3 && b > .55 ? mix(c, '#fffaea', .5) : c; }
}
function inked(p, fn, o = {}) { const q = new Pix(p.lw, p.lh); fn(q); stipple(q, o); q.outline(o.line || SUMI); for (let i = 0; i < p.d.length; i++) if (q.d[i]) p.d[i] = q.d[i]; }
function arcL(p, cx, cy, rx, ry, a, b, c = SUMI, t = 1) { const P = [], n = 10; for (let i = 0; i <= n; i++) { const v = a + (b - a) * i / n; P.push([cx + Math.cos(v) * rx, cy + Math.sin(v) * ry]); } p.path(P, c, t); }
// 細い平行線の影。p の塗られた所にだけ引く
function hatch(p, x, y, dx, dy, lx, ly, n, c = SUMI) { p.clip = true; for (let i = 0; i < n; i++) { const k = .6 + ((i * 7) % 5) * .12; p.line(x + dx * i, y + dy * i, x + dx * i + lx * k, y + dy * i + ly * k, c); } p.clip = false; }
// まんまるの、どこを見ているのか分からない目。lid=まぶたの下がり具合, bag=しわの数
function eye(p, x, y, r, lx, ly, { pr = r * .3, lid = 0, bag = 3, white = SHIRO, skin = HADA, ry = r } = {}) {
  p.part(q => { q.ell(x, y, r, ry, white); }, SUMI); p.clip = true; for (let Y = Math.floor((y - ry) * D); Y <= (y + ry + 1) * D; Y++) for (let X = Math.floor((x - r) * D); X <= (x + r + 1) * D; X++) { const u = (X / D - x) / r, v = (Y / D - y) / ry, q = u * u + v * v; if (q < .98 && BLUE(X, Y) < (q - .62) * .9 + Math.max(0, -v - .55) * .9) p.dot(X, Y, '#6a5c44'); } p.clip = false;
  p.ell(x + lx, y + ly, pr + .5, pr + .5, '#5c4a2c'); p.ell(x + lx, y + ly, pr, pr, '#0a0706'); p.pt(x + lx - pr * .4, y + ly - pr * .5, '#fffbe8');
  if (lid) { inked(p, q => q.poly([[x - r - .6, y - ry * .3], [x - r * .7, y - ry - .6], [x, y - ry - 1.2], [x + r * .7, y - ry - .6], [x + r + .6, y - ry * .3], [x + r * .5, y - ry + ry * 2 * lid - .6], [x - r * .5, y - ry + ry * 2 * lid]], skin), { d: .12, r: 3 }); }
  p.clip = true; for (let i = 0; i < bag; i++) arcL(p, x, y + .5, r + 1.7 + i * 1.4, ry + 1.7 + i * 1.3, .5 + i * .22, 2.5 - i * .15); arcL(p, x, y, r + 1.8, ry + 2, 3.7, 5.6); p.clip = false;
}
const strands = (p, L) => p.part(q => { for (const [P, t = 1] of L) q.path(P, SUMI, t); }, null);
const rim = (p, c = RIM) => { p.outline(c); return p.canvas(); };

/* 唐傘お化け: 捨てられた古傘が化けたもの。一つ目に長い舌、毛ずねの一本足 */
S.karakasa = (pose, f) => cached('kara' + pose + f, () => {
  const p = new Pix(76, 84), X = 38, F = 78, sq = [0, 5, -2, 0][pose], open = [16.5, 18.5, 21, 11.5][pose], top = F - 52 + sq, bot = F - 18 + sq, w = Math.sin(f * 1.6), kx = X + (pose === 1 ? 4.5 : 1.4), ky = (bot + F) / 2 - .5;
  // 毛ずねの足と、ちびた下駄
  inked(p, q => { q.rect(X - 7, F - 3.6, 15, 1.8, '#8a6a44'); q.rect(X - 4.5, F - 2, 2.2, 2.6, '#6a4e32'); q.rect(X + 3.4, F - 2, 2.2, 2.6, '#6a4e32'); }, { r: 2 });
  inked(p, q => { q.line(X, bot - 4, kx, ky, HADA, 4.6); q.line(kx, ky, X - .6, F - 6, HADA, 3.8); q.ell(X + 1.5, F - 5, 5, 1.6, HADA); q.ell(X + 6.2, F - 5, 1.3, 1.2, HADA); }, { r: 4, k: 1.1 });
  arcL(p, kx + .6, ky, 1.6, 1.4, -1.2, 1.8); for (let i = 0; i < 9; i++) { const u = i / 9, y = ky + 2 + u * (F - ky - 9), x = kx + (X - kx) * u; p.line(x + (i % 2 ? 1.6 : -1.8), y, x + (i % 2 ? 3 : -3.2), y + 1.4, SUMI); } p.path([[X + 1, F - 7], [X + 3.5, F - 5.8], [X + 5, F - 3.6]], '#7a3a2c', 1.2);
  // ぶらりと下げた細い腕
  const arm = pose === 2 ? -9 : pose === 3 ? -11 : 6 + (f % 2) * 1.5; for (const s of [-1, 1]) { const e = [X + s * (open + 2), bot - 10 + arm * .25], h = [X + s * (open + 5.5), bot - 5 + arm]; inked(p, q => { q.path([[X + s * open * .6, bot - 11], e, h], HADA, 2.1); for (let i = 0; i < 4; i++) q.line(...h, h[0] + s * (i - .8) * 1.3, h[1] + (arm < 0 ? -4 + i * .4 : 4.4 - i * .4), HADA, 1.2); }, { r: 3 }); }
  // 油紙の傘。骨ごとに紙がたるむ
  const r = rng(17), H0 = bot - top; inked(p, q => q.poly([[X - 1.4, top], [X + 1.4, top], [X + open * .56, top + H0 * .42], [X + open, bot - 1], [X - open, bot - 1], [X - open * .56, top + H0 * .42]], (x, y) => { const v = (y - top) / H0, u = (x - X) / (open * v + .1), k = Math.abs(((u + 1) * 3.5) % 1 - .5); if (y > bot - 1 - (.5 - k) * 5.5) return null; return v > .34 && v < .8 ? KAMI : '#a35a40'; }), { d: 0, r: 9, k: .8, ex: (x, y) => { const v = (y - top) / H0, u = (x - X) / (open * v + .1), k = Math.abs(((u + 1) * 3.5) % 1 - .5); return (k > .42 ? .2 : 0) + Math.max(0, Math.sin(x * .5 + 2) + Math.sin(y * .33 + x * .15) - 1.15) * .5 + (v < .16 ? .14 : 0); } });
  for (let i = 0; i <= 7; i++) { const u = i / 3.5 - 1; p.path([[X + u * 1.4, top], [X + u * open * .56, top + H0 * .42], [X + u * open, bot - 1 + (i % 7 ? 1 : 0)]], i % 7 ? '#5a4a34' : SUMI); }
  // つぎあてと破れ
  p.part(q => q.poly([[X - open * .62, bot - 9], [X - open * .3, bot - 10], [X - open * .28, bot - 5], [X - open * .66, bot - 4.4]], '#9c8a62')); for (let i = 0; i < 3; i++) p.line(X - open * .6 + i * 1.7, bot - 10.4, X - open * .6 + i * 1.7 + .3, bot - 8.6, SUMI); p.poly([[X + open * .55, bot - 12], [X + open * .72, bot - 8.5], [X + open * .58, bot - 9.4]], SUMI);
  inked(p, q => { q.rect(X - 1, top - 6, 2.6, 6, '#7a5a3a'); q.poly([[X - 3, top + 2], [X - 1.6, top - 1.6], [X + 1.8, top - 1.6], [X + 3.2, top + 2]], '#4c3c2c'); }, { r: 2 });
  // とぼけた一つ目と、だらしない口
  const ey = top + 17.4, my = bot - 6.6, mw = pose === 3 ? 4.6 : 6.4, mh = [1.7, 2.2, 3, 3.4][pose]; eye(p, X + .8, ey, pose === 3 ? 4.6 : 6, 1.1, pose === 1 ? 1.2 : .5, { pr: 1.6, lid: pose === 2 ? .12 : .3, bag: 2, skin: '#c4ae7c', ry: 4.8 });
  p.clip = true; p.path([[X - 6, ey - 6.4], [X - 3, ey - 8.4], [X, ey - 8.8]], SUMI, 1.4); p.path([[X + 2.6, ey - 8.8], [X + 7, ey - 6.6]], SUMI, 1.4); p.clip = false;
  p.part(q => q.ell(X + 1, my, mw, mh, '#3a1a16')); p.part(q => { q.rect(X - 2.6, my - mh, 2.2, 1.7, SHIRO); q.rect(X + 3.2, my - mh + .2, 1.9, 1.5, SHIRO); }, null); arcL(p, X + 1, my - .6, mw + 1.4, mh + 1, 2.7, 3.6); arcL(p, X + 1, my - .6, mw + 1.4, mh + 1, -.5, .45);
  const tl = pose === 2 ? 11 : pose === 3 ? 6 : 17, tx = w * 2.2; inked(p, q => { q.path([[X + 1, my + .8], [X + 1.6, my + 4], [X + tx * .6 + .6, my + tl * .6], [X + 2 + tx, my + tl]], '#b0604c', 4); q.ell(X + 2 + tx, my + tl, 2.4, 2.4, '#b0604c'); }, { r: 4, k: .8 }); p.path([[X + 1.2, my + 2], [X + 1.8, my + 5], [X + tx * .6 + .8, my + tl * .6], [X + 2 + tx, my + tl - 1]], '#5c2a22');
  return { img: rim(p), ox: X, oy: F };
});

/* 提灯お化け: 破れ寺の古提灯。紙の裂け目が口になり、舌を垂らす */
S.chochin = (open, f) => cached('cho' + open + f, () => {
  const p = new Pix(76, 88), X = 38, Y = 40, st = open ? 5 : 1, w = Math.sin(f * 1.57), half = y => 13.6 * Math.sqrt(Math.max(0, 1 - ((y + 17) / (33 + st) * 2 - 1) ** 2 * .62)) + Math.sin(y * 1.8) * .35;
  strands(p, [[-9, -17, -8], [-7, -12, -3], [6, 13, -6], [8, 17, 1], [3, 8, -13]].map(([a, b, l]) => [[[X + a * .6, Y - 18], [X + (a + b) / 2, Y - 24], [X + b, Y - 17 + w * .5], [X + b * 1.06 + w, Y - 4 + l]]]));
  const mh = open ? 7 : 2.4, my = Y + 5.5, lip = x => Math.sin(x * 1.7) * .9 + Math.sin(x * .6) * .6; inked(p, q => { for (let y = -17; y <= 16 + st; y += H1) { const W = half(y); for (let x = -W; x <= W; x += H1) q.pt(X + x, Y + y, ((y + 40) % 4.2) < .5 ? '#7c6844' : Math.abs(x) < W * .5 && y > -10 && y < 12 ? '#efdc9c' : '#d6bd7c'); } }, { d: 0, r: 9, k: .8, ex: (x, y) => (((y - Y + 40) % 4.2) > 3.2 ? .14 : 0) + Math.max(0, Math.sin(x * .4) + Math.sin(y * .37 + x * .2 + 1) - 1.1) * .55 });
  // 口。裂けた紙がめくれている
  const M = []; for (let i = 0; i <= 14; i++) { const x = -10.5 + i * 1.5; M.push([X + x, my - mh * Math.sqrt(1 - (x / 10.6) ** 2) * .8 + lip(x)]); } for (let i = 14; i >= 0; i--) { const x = -10.5 + i * 1.5; M.push([X + x, my + mh * Math.sqrt(1 - (x / 10.6) ** 2) + lip(x + 2)]); }
  p.part(q => q.poly(M, open ? (x, y) => { const d = Math.hypot((x - X) / 10, (y - my) / mh); return d < .45 ? '#fff3b8' : d < .72 ? '#f0a844' : d < .92 ? '#a8481c' : '#4a1c12'; } : '#33160f')); for (const [x, s] of [[-9.6, 1], [-4, -1], [5.4, 1], [9.4, -1]]) p.part(q => q.poly([[X + x - 1.4, my - s * mh * .5], [X + x + 1.6, my - s * mh * .55], [X + x + .6, my + s * 1.3]], '#c4ac70'), SUMI);
  const tl = open ? 9 : 15; inked(p, q => { q.path([[X + 1, my + mh * .5], [X + 2, my + mh + 2], [X + 1 + w * 1.6, my + tl * .75], [X + 3 + w * 2.4, my + tl]], '#b0604c', 4.4); }, { r: 4, k: .8 }); p.path([[X + 1.4, my + mh * .6], [X + 2.2, my + mh + 2], [X + 1.2 + w * 1.6, my + tl * .75]], '#5c2a22');
  inked(p, q => { q.rect(X - 8, Y - 21, 17, 4.4, '#54442f'); q.rect(X - 7, Y + 16.6 + st, 15, 3, '#54442f'); }, { r: 3, d: .16 }); arcL(p, X, Y - 21, 6, 6, 3.3, 6.1, '#6c5a40'); for (const a of [-4, 0, 4]) p.line(X + a, Y + 20 + st, X + a + w * .8, Y + 24 + st + a % 3, '#6c5a40');
  // 大きさの違う両目
  eye(p, X - 5.8, Y - 7, 4.4, .9, .9, { pr: 1.2, lid: open ? .16 : .42, bag: 3, skin: '#cdb676', ry: 3.6 }); eye(p, X + 6, Y - 6.6, 5, -.6, .6, { pr: 1.3, lid: open ? .08 : .24, bag: 3, skin: '#cdb676', ry: 4.2 }); p.path([[X - 11.4, Y - 10.4], [X - 7, Y - 13], [X - 2.6, Y - 14]], SUMI, 1.5); p.path([[X + 2.6, Y - 14.4], [X + 8, Y - 13.4], [X + 11.8, Y - 10.4]], SUMI, 1.5); p.pt(X - .4, Y - 1, SUMI); p.pt(X + 1.6, Y - 1, SUMI);
  p.part(q => q.poly([[X + 5, Y + 11 + st], [X + 9.5, Y + 10 + st], [X + 9, Y + 14 + st], [X + 5.6, Y + 14.6 + st]], '#a89058')); return { img: rim(p, '#a89a68'), ox: X, oy: Y };
});

/* 一つ目小僧: 山寺のあたりに出る、大きな頭の小坊主。にたりと笑って小石を投げる */
S.kozo = pose => cached('kozo' + pose, () => {
  const p = new Pix(72, 72), X = 34, F = 64, w = pose < 4 ? [0, 1, 0, -1][pose] : 0, bob = pose < 4 && pose % 2 ? -1 : 0, T = F - 23 + bob, SK = '#dccba4', KI = '#7a7662';
  const foot = s => { const x = X + s * 3 + s * w * 4.5; inked(p, q => { q.path([[X + s * 3, F - 10], [X + s * 3.4 + s * w * 2.4, F - 6], [x, F - 2.4]], SK, 3); q.ell(x + 1.8, F - 1.6, 3.4, 1.3, SK); q.rect(x - 2, F - .6, 7.4, 1, '#9a8250'); }, { r: 3, d: s < 0 ? .3 : .05 }); p.line(x + 3.4, F - 2.6, x + 3.8, F - 1.2, SUMI); };
  foot(-1); inked(p, q => { q.path([[X - 5, T + 4], [X - 10 - w, T + 9], [X - 8 - w * 2, T + 14]], SK, 2.6); q.ell(X - 8 - w * 2, T + 15, 1.8, 2, SK); q.line(X - 5, T + 3, X - 9 - w * .7, T + 8, KI, 5.4); }, { r: 4, d: .25 }); foot(1);
  // つんつるてんの縞の着物
  inked(p, q => q.poly([[X - 5, T - 1], [X + 6, T - 1], [X + 9, F - 7], [X + 6, F - 8], [X + 2, F - 6.6], [X - 4, F - 7.6], [X - 9, F - 6.4]], (x, y) => { const u = (x - X - .5) / (5.5 + (y - T) * .2); return Math.abs(((u + 3) * 3.2) % 1 - .5) < .13 ? '#3e3c36' : KI; }), { r: 7, d: .05, ex: (x, y) => Math.max(0, Math.sin(x * .8 + y * .5) - .8) * 1.4 });
  p.part(q => q.poly([[X, T - 1], [X + 6, T - 1], [X + 3.4, T + 5]], SK), SUMI); p.path([[X - 3, T - 1], [X + 3.4, T + 6], [X + 6.6, T - .6]], '#c8c0a0', 1.4); inked(p, q => q.poly([[X - 7, T + 8], [X + 8, T + 8], [X + 8.4, T + 10.6], [X - 7.4, T + 10.6]], '#a08a5c'), { r: 2 }); inked(p, q => q.path([[X - 6, T + 10], [X - 9.4, T + 14]], '#a08a5c', 2), { r: 2 });
  // でこぼこの大頭
  const hy = T - 10.5, cx = X + 1.5; inked(p, q => { q.ell(cx - 12.6, hy + 3, 2.6, 3.4, SK); q.ell(cx, hy - 1.4, 13, 11.4, SK); q.ell(cx - 5, hy - 9, 6, 4, SK); q.ell(cx + 2, hy + 5, 10.4, 7.4, SK); }, { r: 10, d: -.02, k: .72, ex: (x, y) => Math.max(0, 1 - Math.hypot(x - cx + 9, y - hy - 4) / 5) * .35 + Math.max(0, 1 - Math.hypot(x - cx - 9, y - hy + 8) / 4) * .3 });
  arcL(p, cx - 12.4, hy + 3, 1.2, 1.8, 1.6, 4.6); for (const [a, b] of [[-9, -8], [-6.5, -10.4], [-3, -12], [-10.6, -4.6], [6, -11], [1.5, -12]]) p.line(cx + a, hy + b, cx + a - .5, hy + b - 1.8, SUMI); for (const [a, b, c] of [[-3, -10, 4], [-1.4, -8.4, 5]]) arcL(p, cx + a + 5, hy + b + 1, c + 1, 1.2, 3.5, 5.9, '#5c4e38');
  eye(p, cx + 2.6, hy - 2.6, 6.4, pose === 5 ? 1.9 : 1.3, pose === 4 ? -.6 : .6, { pr: 1.7, lid: pose >= 4 ? .1 : .3, bag: 3, skin: SK, ry: 4.7 }); p.path([[cx - 4.4, hy - 8.6], [cx - 1, hy - 10.6], [cx + 2, hy - 10.4]], SUMI, 1.3); p.path([[cx + 5, hy - 10.2], [cx + 9.6, hy - 7.6]], SUMI, 1.3);
  // 低い鼻と、にたり顔
  arcL(p, cx + 4.6, hy + 4.8, 1.8, 1.3, .2, 3); p.pt(cx + 3.8, hy + 5, SUMI); p.pt(cx + 5.6, hy + 5, SUMI); const g = pose >= 4 ? 2.2 : 0;
  if (g) p.part(q => q.poly([[cx - 3, hy + 7.4], [cx + 4, hy + 8.4], [cx + 9, hy + 7], [cx + 6.4, hy + 8.6 + g], [cx + 1, hy + 9 + g]], '#3a1a16'), SUMI); else p.path([[cx - 4, hy + 6.8], [cx, hy + 8.4], [cx + 5, hy + 8.8], [cx + 9.4, hy + 6.6]], SUMI, 1.4);
  p.part(q => q.rect(cx + 2, hy + 8, 2, 2.3, SHIRO), SUMI); p.path([[cx - 5.4, hy + 4.8], [cx - 5, hy + 7.4]], SUMI); p.path([[cx + 10.4, hy + 5], [cx + 10, hy + 7]], SUMI); p.path([[cx - 2, hy + 11], [cx + 2, hy + 12]], '#6c5e44');
  // 小石を持つ手
  const a = pose === 4 ? [[9, -2], [14, -13]] : pose === 5 ? [[10, 1], [17, -1]] : [[8, 7], [12 + w, 9]], s = [X + 4, T + 3], e = [s[0] + a[0][0], s[1] + a[0][1]], h = [s[0] + a[1][0], s[1] + a[1][1]]; if (pose !== 5) spritePart(p, S.stone(), h[0] + 1.4, h[1] - 3.4);
  inked(p, q => { q.path([s, e, h], SK, 2.8); q.ell(...h, 2, 1.7, SK); for (let i = 0; i < 3; i++) q.line(...h, h[0] + 3, h[1] - 1.6 + i * 1.3, SK, 1.2); q.line(...s, s[0] + (e[0] - s[0]) * .75, s[1] + (e[1] - s[1]) * .75, KI, 5.6); }, { r: 4 });
  return { img: rim(p), ox: X, oy: F + 1 };
});
function spritePart(p, s, x, y) { const d = s.pix, X0 = Math.round((x - s.ox) * D), Y0 = Math.round((y - s.oy) * D); d.d.forEach((v, i) => { if (v) p.dot(X0 + i % d.w, Y0 + (i / d.w | 0), v); }); }
S.stone = () => cached('stone', () => { const p = new Pix(15, 15); inked(p, q => q.poly([[3, 6], [5, 3], [9, 2.6], [11.4, 6], [10.6, 9.6], [6.4, 10.8], [3.4, 9]], '#c0b89c'), { r: 4 }); p.path([[6, 5], [7.6, 6.4], [7, 8.4]], '#5c5442'); return { img: rim(p, '#e0d8b8'), ox: 7, oy: 7, pix: p }; });

/* がしゃどくろ: 野に捨てられた骨が集まった大髑髏。頭には枯れすすきが生えている */
S.skull = rage => cached('skull' + rage, () => {
  const p = new Pix(140, 124), X = 70, Y = 58, r = rng(66);
  // すすきと、わずかに残った髪
  strands(p, Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? 1 : -1, a = s * (26 + (i % 5) * 2.4), L = 16 + (i * 13) % 34; return [[[X + a, Y - 22 + (i % 4) * 3], [X + a * 1.36, Y - 8], [X + a * 1.44 + Math.sin(i) * 3, Y + 4 + L * .4], [X + a * 1.36 + Math.sin(i * 2) * 4, Y + L]]]; }));
  for (const [a, b, h] of [[-16, -30, 20], [-11, -17, 25], [-6, -3, 21], [-20, -39, 14], [14, 24, 17]]) { const y0 = Y - 39 + Math.abs(a) * .24; { const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10; P.push([X + a + (b - a) * u * u, y0 - h * .9 * Math.sin(u * 1.75)]); } p.path(P, '#8c7a4c', 1.1); } const q = Math.sign(b - a) || 1; for (let i = 0; i < 9; i++) p.line(X + b - q * (4 - i * .8), y0 - h * .8 + Math.abs(i - 4) * .4, X + b + q * (i * .9 - 1), y0 - h * .8 + i * .75 + 1.4, i % 3 ? '#cbb986' : '#8c7a4c'); }
  inked(p, q => { q.ell(X, Y - 8, 40, 32, HONE); q.poly([[X - 32, Y + 2], [X + 32, Y + 2], [X + 28, Y + 14], [X + 21, Y + 21], [X + 19, Y + 34], [X - 19, Y + 34], [X - 21, Y + 21], [X - 28, Y + 14]], HONE); q.ell(X - 29, Y + 13, 8, 4.6, HONE); q.ell(X + 29, Y + 13, 8, 4.6, HONE); }, { r: 22, d: .035, k: .95, ex: (x, y) => { let t = Math.max(0, Math.sin(x * .11 + 1) + Math.sin(y * .15 + x * .04) - 1.15) * .3; for (const i of [-1, 1]) t += Math.max(0, 1 - Math.hypot((x - X - i * 37) / 8, (y - Y + 6) / 14)) * .8 + Math.max(0, 1 - Math.hypot((x - X - i * 24) / 9, (y - Y - 27) / 12)) * .9 + Math.max(0, 1 - Math.hypot((x - X - i * 18) / 23, (y - Y - 1) / 20)) * .75; return t; } });
  hatch(p, X + 38, Y - 22, -.6, 1.9, -8, 3, 14); hatch(p, X + 26, Y - 34, 1.3, 1.6, -7, 5, 7); hatch(p, X - 38, Y - 8, .5, 2, 5, 2.4, 8); for (const i of [-1, 1]) hatch(p, X + i * 22, Y + 18, i * -.4, 1.9, i * -7, 2.4, 8);
  // 眼窩。奥に小さな目玉がころんと浮かび、こちらを見る
  for (const i of [-1, 1]) {
    p.part(q => q.poly([[X + i * 5, Y + 2], [X + i * 7, Y - 7], [X + i * 13, Y - 13], [X + i * 22, Y - 13.6], [X + i * 29, Y - 9], [X + i * 32, Y - 2], [X + i * 29, Y + 8], [X + i * 20, Y + 13], [X + i * 9, Y + 11]], '#0c0908'), '#4a4030'); for (let a = 0; a < 6.28; a += .16) { const n = 1.06 + r() * .05, m = 1.2 + r() * .16; p.clip = true; p.line(X + i * 18.5 + Math.cos(a) * 14 * n, Y + Math.sin(a) * 13 * n, X + i * 18.5 + Math.cos(a) * 14 * m, Y + Math.sin(a) * 13 * m, SUMI); p.clip = false; }
    const ex = X + i * 17, ey = Y + 2, R = rage ? 7.4 : 5.4; for (let k = 3; k > 0; k--) p.ell(ex, ey, R + k * 1.3, R + k * 1.3, rage ? ['', '#6a3016', '#3a1c10', '#1e100c'][k] : ['', '#4a4638', '#2a2620', '#181411'][k]); eye(p, ex, ey, R, -i * .5 - .6, 1.2, { pr: rage ? 1.3 : 1.7, bag: 0, white: rage ? '#ffd890' : '#e8e4c4' });
    p.path([[X + i * 5, Y - 11], [X + i * 12, Y - 17.4], [X + i * 22, Y - 18], [X + i * 30, Y - 13], [X + i * 34, Y - 5]], '#f4ecd0', 1.6); p.path([[X + i * 5, Y - 9.4], [X + i * 12, Y - 15.6], [X + i * 22, Y - 16.2], [X + i * 29.4, Y - 11.4], [X + i * 33, Y - 4]], SUMI, 1.2);
  }
  p.part(q => { q.poly([[X - .8, Y + 10], [X - 6.4, Y + 20], [X - 4, Y + 22], [X - .8, Y + 19]], '#0c0908'); q.poly([[X + .8, Y + 10], [X + 6.4, Y + 21], [X + 3.6, Y + 22], [X + .8, Y + 19]], '#0c0908'); }, '#5c5038'); hatch(p, X + 8, Y + 14, .5, 1.6, 6, 1.6, 6);
  // 頭のつなぎ目とひび
  for (const P of [[[-30, -31], [-27, -28], [-28, -25], [-24, -23], [-25, -20], [-21, -18]], [[2, -40], [0, -36], [3, -33], [0, -29], [2, -25], [-1, -21]], [[3, -33], [8, -31], [10, -27]], [[30, -30], [26, -27], [28, -23], [24, -20]], [[-12, 24], [-10, 28]], [[14, 23], [12, 29]]]) p.path(P.map(([a, b]) => [X + a, Y + b]), SUMI, 1.2);
  // 苔
  for (let i = 0; i < 90; i++) { const a = -2.5 + r() * .9, d = 34 + r() * 7; p.clip = true; p.pt(X + Math.cos(a) * d, Y - 8 + Math.sin(a) * d * .82, i % 3 ? '#66704a' : '#8c9460'); p.clip = false; }
  // 揃いの悪い、長い歯
  for (let i = 0; i < 9; i++) { if (i === 6) continue; const x = X - 18.4 + i * 4.1, l = [7, 8, 9.6, 9, 10.4, 9, 0, 9, 6.6][i]; inked(p, q => q.poly([[x + .7, Y + 32], [x + 3.4, Y + 32], [x + 3.8, Y + 33 + l * .8], [x + 2.4, Y + 33 + l], [x + .4, Y + 33 + l * .9]], '#d8c690'), { r: 3, d: .06, ex: (_, y) => y < Y + 35 ? .35 : 0 }); p.line(x + 2, Y + 25, x + 2, Y + 31, '#6c5e44'); }
  return { img: rim(p), ox: X, oy: Y };
});
S.jaw = () => cached('jaw', () => {
  const p = new Pix(80, 52), X = 40; for (let i = 0; i < 8; i++) { if (i === 2) continue; const x = X - 16.6 + i * 4.2, l = [6, 8, 0, 9, 7.6, 8.6, 8, 6][i]; inked(p, q => q.poly([[x + .3, 14 - l * .9], [x + 2, 13 - l], [x + 3.6, 14 - l * .9], [x + 3.4, 14], [x + .5, 14]], '#d8c690'), { r: 3, d: .06, ex: (_, y) => y > 10 ? .3 : 0 }); }
  inked(p, q => { q.poly([[X - 27, 2], [X - 22, 3], [X - 17, 11], [X + 17, 11], [X + 22, 3], [X + 27, 2], [X + 23, 21], [X + 13, 31], [X - 13, 31], [X - 23, 21]], HONE); q.ell(X, 28, 12, 5, HONE); }, { r: 11, d: .05, k: 1.05, ex: (x, y) => y < 15 && Math.abs(x - X) < 18 ? .22 : 0 }); hatch(p, X + 22, 8, -.8, 1.9, -7, 3, 11); hatch(p, X - 5, 32, 1.6, 0, 2, -4, 7); p.path([[X - 13, 15], [X - 10, 20], [X - 11, 25]], SUMI, 1.2); return { img: rim(p), ox: X, oy: 6 };
});
S.ribs = () => cached('ribs', () => {
  const p = new Pix(150, 100), X = 75; for (let y = 0; y < 100; y += 9) inked(p, q => { q.ell(X, y + 3, 6, 3.8, HONE); q.poly([[X - 5, y + 2], [X - 12, y + 6.4], [X - 5, y + 6]], HONE); q.poly([[X + 5, y + 2], [X + 12, y + 6.4], [X + 5, y + 6]], HONE); }, { r: 5, d: .22 });
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = 24 + i * 15, w = 46 - i * 3; inked(p, q => { const P = [[X + s * 6, y - 4], [X + s * w * .6, y - 8], [X + s * (w - 3), y - 4], [X + s * w, y + 1], [X + s * w * .95, y + 9], [X + s * w * .5, y + 14]]; if (i === 1 && s === 1) P.splice(4); q.path(P, i % 2 ? '#b8ad88' : HONE, 4.6); }, { r: 5, d: .12, ex: x => Math.abs(x - X) < 20 ? .22 : 0 }); }
  for (const s of [-1, 1]) inked(p, q => { q.path([[X + s * 4, 8], [X + s * 36, 4], [X + s * 66, 12]], HONE, 6); q.ell(X + s * 66, 13, 6.6, 6.6, HONE); }, { r: 7, d: .08 }); return { img: rim(p), ox: X, oy: 4 };
});
S.hand = pose => cached('hand' + pose, () => {
  const p = new Pix(84, 72), X = 42, finger = (P, t) => { for (let i = P.length - 2; i >= 0; i--) { const [a, b] = [P[i], P[i + 1]], e = i === P.length - 2; inked(p, q => { q.line(...a, ...b, HONE, e ? t * .6 : t * .72); q.ell(...a, t * .66, t * .6, HONE); if (!e) q.ell(b[0], b[1], t * .5, t * .5, HONE); }, { r: 5, d: .07 }); } };
  if (!pose) { finger([[X - 8, 17], [X - 18, 26], [X - 22, 36], [X - 21, 46]], 5); finger([[X - 4, 18], [X - 9, 31], [X - 11, 42], [X - 9, 53]], 5.2); finger([[X + 1, 18], [X + 1, 33], [X, 45], [X + 1, 57]], 5.2); finger([[X + 6, 18], [X + 11, 30], [X + 11, 42], [X + 12, 52]], 5); finger([[X + 9, 15], [X + 20, 20], [X + 25, 28], [X + 24, 37]], 5); }
  else { inked(p, q => q.ell(X, 24, 18, 13, HONE), { r: 9, d: .15 }); for (let i = 0; i < 4; i++) finger([[X - 14 + i * 9, 22], [X - 17 + i * 10.5, 31], [X - 13 + i * 9, 37], [X - 11 + i * 8, 41]], 6); finger([[X + 15, 17], [X + 23, 25], [X + 17, 33], [X + 9, 34]], 5.4); }
  inked(p, q => { q.ell(X, 7, 6.5, 6, HONE); q.ell(X, 15, 12.4, 7.6, HONE); }, { r: 8, d: .08 }); for (let i = 0; i < 4; i++) p.path([[X - 7 + i * 4.6, 10.6], [X - 8 + i * 5.4, 15], [X - 9 + i * 6, 20]], SUMI, 1.1); hatch(p, X + 11, 11, -.4, 1.8, -5, 1.6, 5); return { img: rim(p), ox: X, oy: 8 };
});
S.boneDot = (v, w) => cached('bd' + v + w, () => { const p = new Pix(16, 16); p.ell(8, 8 - (v === 2 ? .8 : 0), ...[[w + .3, w + .3], [w - .2, w - .2], [w * .6, w * .6]][v], [SUMI, '#8c8060', HONE][v]); return { img: p.canvas(), ox: 8, oy: 8 }; });
S.elbow = () => cached('elb', () => { const p = new Pix(24, 24); inked(p, q => q.ell(12, 12, 6.8, 6.4, HONE), { r: 7, d: .08 }); p.path([[8, 9], [12, 12], [10, 17]], SUMI, 1.2); return { img: rim(p), ox: 12, oy: 12 }; });
// 人魂。眠たげな顔が浮かぶ
S.wraith = f => cached('wr' + f, () => { const p = new Pix(48, 80), X = 24, ph = f / 6 * 6.28; inked(p, q => { for (let y = 0; y < 60; y += H1) { const o = Math.sin(y / 9 + ph) * Math.max(0, (y - 18) / 9), e = y < 11 ? 9.4 * Math.sqrt(Math.max(0, 1 - ((y - 11) / 11) ** 2)) : 9.4 * (1 - ((y - 11) / 49) ** .8); for (let x = -e; x <= e; x += H1) q.pt(X + x + o, y + 2, '#c8d4bc'); } }, { r: 8, d: .04, ex: (_, y) => Math.max(0, y - 22) / 60, ink: '#3c5250', line: '#3c5250' });
  for (const s of [-1, 1]) { arcL(p, X + s * 3.8, 12, 2.2, 1.6, .2, 2.9, SUMI, 1.2); arcL(p, X + s * 3.8, 13.4, 2.6, 2, .5, 2.6, '#5c7068'); arcL(p, X + s * 4, 9.6, 2.6, 1.4, 3.6, 5.8, '#5c7068'); } p.part(q => q.ell(X + .4, 19.4, 1.6, 2.2, '#26302e'), null); return { img: p.canvas(), ox: X, oy: 30 }; });
