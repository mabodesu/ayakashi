// なめらかなイラスト風の絵の、共通の道具。座標はドット絵版と同じ「1 = ゲーム内の1単位」。
// 動かない絵は HA 倍の細かさで先に描いておき、動く所は毎回線で描く。Safari で使えない ctx.filter は使わない
// スマホは画面が小さいので 4 倍で足りる(iPhone の Safari は、ためておける絵の量に限りがある)
const SUMA = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
const HA = SUMA ? 4 : 5, TAU = Math.PI * 2, SEN = '#1d1420'; // SEN = 線の墨色
const HD = { on: true, art: null };
// 描いた絵は台帳(Eho)に載せる。端末が絵を捨ててしまった時は、同じ描き方で描き直す
const Eho = {
  L: [], q: null, n: 0, i: 0, mark: null, pr: null,
  add(o) { if (typeof WeakRef === 'undefined') return; this.L.push(new WeakRef(o)); if (this.L.length > this.n * 2 + 400) this.trim(); },
  trim() { this.L = this.L.filter(r => { const o = r.deref(); return o && o.c.width; }); this.n = this.L.length; },
  paint(o) { const k = o.k, g = o.c.getContext('2d'); if (!g) return false; g.setTransform(k, 0, 0, k, 0, 0); g.lineJoin = g.lineCap = 'round'; o.fn(g); return true; },
  spare() { HD.spare && HD.spare(); }, // 絵の置き場が足りない時に、今いらない絵を手放す
  // 元の絵を直接読むと遅くなる端末があるので、1点だけ小さな画布に写して読む
  dead(c) { try { if (!this.pr) { this.pr = mk(1, 1).getContext('2d', { willReadFrequently: true }); if (!this.pr) return false; } this.pr.clearRect(0, 0, 1, 1); this.pr.drawImage(c, c.width >> 1, c.height >> 1, 1, 1, 0, 0, 1, 1); return !this.pr.getImageData(0, 0, 1, 1).data[3]; } catch (e) { return false; } },
  // 目印の小さな絵と空の絵の真ん中が透けていたら、絵が捨てられている
  lost(sky) { if (!this.mark) { this.mark = mk(8, 8); const g = this.mark.getContext('2d'); if (!g) return false; g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); } return this.dead(this.mark) || !!sky && !!sky.c && sky.c.width > 0 && this.dead(sky.c); },
  start() { this.mark = this.pr = null; this.trim(); this.q = this.L.map(r => r.deref()).filter(Boolean); this.i = 0; },
  step(ms) { const t = performance.now(); while (this.i < this.q.length) { const o = this.q[this.i++]; if (o.c.width) { o.c.width = o.c.width; try { this.paint(o); } catch (e) { console.error(e); } } if (performance.now() - t > ms) return false; } this.q = null; return true; }
};
function hs(w, h, fn, k = HA) {
  if (SUMA && k > HA) k = Math.max(HA, k * .8); const o = { c: mk(Math.ceil(w * k), Math.ceil(h * k)), w, h, fn, k };
  if (!Eho.paint(o)) { Eho.spare(); o.c.width = o.c.height = 0; o.c = mk(Math.ceil(w * k), Math.ceil(h * k)); if (!Eho.paint(o)) { o.c.width = o.c.height = 1; return o; } } Eho.add(o); return o;
}
const hmemo = {}, hc = (k, f) => hmemo[k] || (hmemo[k] = f());
const di = (g, s, x, y, w = s.w, h = s.h) => g.drawImage(s.c, x, y, w, h);
const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
function grad(g, x0, y0, x1, y1, ...cs) { const v = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => Array.isArray(c) ? v.addColorStop(c[0], c[1]) : v.addColorStop(i / (cs.length - 1), c)); return v; }
function rgrad(g, x, y, r0, r1, ...cs) { const v = g.createRadialGradient(x, y, r0, x, y, r1); cs.forEach((c, i) => Array.isArray(c) ? v.addColorStop(c[0], c[1]) : v.addColorStop(i / (cs.length - 1), c)); return v; }
// 点をなめらかにつなぐ
function curve(g, P, closed = false, start = true) {
  const n = P.length, at = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]; if (start) { g.beginPath(); g.moveTo(...P[0]); } else g.lineTo(...P[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (closed) g.closePath();
}
function spline(P, closed, m = 8) { const n = P.length, at = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))], out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < m; j++) { const t = j / m, u = t * t, v = u * t; out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); } } if (!closed) out.push(P[n - 1]); return out; }
function polyP(g, P) { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); }
// 筆の線。入りと抜きが細い。w = いちばん太い所, a = 入りの太さ(0..1), b = 抜きの太さ
function fude(g, P, w, c = SEN, a = .15, b = .1, m = 6) {
  const Q = P.length > 2 ? spline(P, false, m) : [P[0], [lerp(P[0][0], P[1][0], .33), lerp(P[0][1], P[1][1], .33)], [lerp(P[0][0], P[1][0], .66), lerp(P[0][1], P[1][1], .66)], P[1]], n = Q.length - 1, L = [], R = [];
  for (let i = 0; i <= n; i++) { const p = Q[Math.max(0, i - 1)], q = Q[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = i / n, k = Math.sin(t * Math.PI), z = w / 2 * (k + (1 - k) * (t < .5 ? a : b)), x = -(q[1] - p[1]) / l * z, y = (q[0] - p[0]) / l * z; L.push([Q[i][0] + x, Q[i][1] + y]); R.push([Q[i][0] - x, Q[i][1] - y]); }
  polyP(g, L.concat(R.reverse())); g.fillStyle = c; g.fill();
}
// 毛の生えた輪郭。len = 毛の長さ, flow(x,y,nx,ny) = 毛の向き
function fur(g, P, len, r, { m = 5, flow = null } = {}) {
  const Q = spline(P, true, m), n = Q.length; let s = 0; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } const o = s > 0 ? 1 : -1;
  g.beginPath(); g.moveTo(...Q[0]); for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l * o, ny = -(b[0] - a[0]) / l * o, L = len * (.45 + r() * .8); let dx = nx, dy = ny; if (flow) { const f = flow(a[0], a[1], nx, ny); dx = nx * .6 + f[0]; dy = ny * .6 + f[1]; }
    const tx = (a[0] + b[0]) / 2 + dx * L, ty = (a[1] + b[1]) / 2 + dy * L; g.quadraticCurveTo(a[0] + nx * L * .5, a[1] + ny * L * .5, tx, ty); g.quadraticCurveTo(b[0] + nx * L * .1, b[1] + ny * L * .1, ...b); } g.closePath();
}
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); };
const fs = (g, f, s, w = .6) => { if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
const hglow = c => hc('glow' + c, () => hs(40, 40, g => { g.fillStyle = rgrad(g, 20, 20, 0, 20, [0, c + 'ff'], [.18, c + 'a8'], [.45, c + '42'], [.75, c + '10'], [1, c + '00']); g.fillRect(0, 0, 40, 40); }, 2));
const glowAt = (g, c, x, y, r, a = 1) => { const o = g.globalAlpha; g.globalAlpha = o * a; di(g, hglow(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = o; };
// 文字。size はゲーム内の単位
const HF = f => `${f}, "Hiragino Mincho ProN", "Yu Mincho", serif`;
let htN = 0, htMemo = {}, htCx = null;
function htImg(s, size, c, o, font) { const k = [s, size, c, o, font].join('|'); if (htMemo[k]) return htMemo[k]; if (++htN > (SUMA ? 130 : 260)) { htN = 0; for (const n in htMemo) htMemo[n].c.width = htMemo[n].c.height = 0; htMemo = {}; }
  const m = htCx || (htCx = mk(1, 1).getContext('2d')); m.font = `100px ${HF(font)}`; const w = m.measureText(s).width * size / 100 + size * .5;
  return htMemo[k] = hs(w, size * 1.5, g => { g.font = `${size}px ${HF(font)}`; g.textBaseline = 'alphabetic'; const y = size * 1.08; if (o) { g.strokeStyle = o; g.lineWidth = Math.max(1.3, size * .13); g.strokeText(s, size * .25, y); } g.fillStyle = Array.isArray(c) ? grad(g, 0, size * .2, 0, size * 1.2, ...c) : c; g.fillText(s, size * .25, y); }); }
function ht(g, s, x, y, { size = 11, c = '#fff', o = '#1a1330', a = 0, font = 'EdoMoji', mw = 0 } = {}) {
  s = String(s); const q = tr(s); if (Lang.en && font === 'EdoFude' && q.charCodeAt(0) < 256 && /[A-Za-z]/.test(q)) font = 'EdoMoji'; /* 筆の字は英字が読みにくい */ let t = htImg(q, size, c, o, font);
  if (Lang.en && q !== s) { // 英語は長くなりやすいので、枠と画面に収まるよう縮め、端からはみ出す時は寄せる
    const m = g.getTransform(), k = m.a * VW / g.canvas.width, w = t.w - size * .5, max = Math.min(mw || 1e9, (VW - 10) / Math.abs(k || 1)); if (w > max) { const z = size * max / w; y += (size - z) * .72; size = z; t = htImg(q, size, c, o, font); }
    if (g.canvas.id === 'hd' && m.b === 0 && k > 0) { const L = k * (x - (t.w - size * .5) * a) + m.e * VW / g.canvas.width, W = (t.w - size * .5) * k; if (L + W / 2 > 0 && L + W / 2 < VW) x += (clamp(L, 3, Math.max(3, VW - 3 - W)) - L) / k; }
  }
  di(g, t, x - size * .25 - (t.w - size * .5) * a, y); }
