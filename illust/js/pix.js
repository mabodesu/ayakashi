// ドット絵を描くための小さな道具箱。色は '#rrggbb'、null は透明。
// 座標は「1 = ゲーム内の1単位」。実際の絵は縦横 D 倍の細かさで描く。
const D = 2;
class Pix {
  constructor(w, h) { this.lw = w; this.lh = h; this.w = w * D; this.h = h * D; this.d = new Array(this.w * this.h).fill(null); this.clip = false; }
  // 実際の1ドット(X, Y は細かい座標)
  dot(X, Y, c) { if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) return; const i = Y * this.w + X; if (this.clip && !this.d[i]) return; this.d[i] = c; }
  // 細かい1ドットを、ゲーム内の座標で置く
  pt(x, y, c) { this.dot(Math.round(x * D), Math.round(y * D), c); }
  px(x, y, c) { this.rect(x, y, 1, 1, c); }
  rect(x, y, w, h, c) { const X = Math.round(x * D), Y = Math.round(y * D), W = Math.round(w * D), H = Math.round(h * D); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) this.dot(X + i, Y + j, c); }
  // 楕円。c に [暗, 中, 明] を渡すと左上から月明かりが当たり、間の色と網目で滑らかにつなぐ
  ell(cx, cy, rx, ry, c) {
    const ar = Array.isArray(c), rp = ar ? ramp(c) : null;
    for (let Y = Math.floor((cy - ry - 1) * D); Y <= (cy + ry + 2) * D; Y++) for (let X = Math.floor((cx - rx - 1) * D); X <= (cx + rx + 2) * D; X++) {
      const u = ((X + .5) / D - .5 - cx) / (rx + .3), v = ((Y + .5) / D - .5 - cy) / (ry + .3);
      if (u * u + v * v > 1) continue;
      this.dot(X, Y, ar ? Pix.tone(u * .55 + v * .85, rp, X, Y) : c);
    }
  }
  static tone(l, r, X, Y) { const t = (l + .85) / 1.6 * 4 + ((X + Y) % 2 ? .16 : -.16); return r[Math.max(0, Math.min(4, Math.round(t)))]; }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * D * 1.5)), r = Math.max(.5, (t + .2) / 2 * D), k = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const X = (x0 + (x1 - x0) * i / n + .5) * D - .5, Y = (y0 + (y1 - y0) * i / n + .5) * D - .5;
      if (t <= 1) this.dot(Math.round(X), Math.round(Y), c);
      else for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) { const PX = Math.round(X) + a, PY = Math.round(Y) + b; if ((PX - X) ** 2 + (PY - Y) ** 2 <= r * r) this.dot(PX, PY, c); }
    }
  }
  path(pts, c, t = 1) { for (let i = 1; i < pts.length; i++) this.line(...pts[i - 1], ...pts[i], c, t); }
  // 色 c は関数 (x, y, X, Y) でもよい
  poly(pts, c) {
    const P = pts.map(p => [(p[0] + .5) * D - .5, (p[1] + .5) * D - .5]);
    let y0 = 1e9, y1 = -1e9; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let Y = Math.round(y0); Y <= Math.round(y1); Y++) {
      const xs = [], yy = Math.min(y1 - .01, Math.max(y0 + .01, Y));
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let X = Math.round(xs[i]); X <= Math.round(xs[i + 1]); X++) this.dot(X, Y, typeof c === 'function' ? c((X + .5) / D - .5, (Y + .5) / D - .5, X, Y) : c);
    }
  }
  // 文字を絵の一部として置く(size は細かいドット数)
  glyph(ch, x, y, size, c, font = 'EdoFude') { const t = textImg(ch, '#ffffff', null, size, font), d = t.getContext('2d').getImageData(0, 0, t.width, t.height).data, X0 = Math.round(x * D - t.width / 2), Y0 = Math.round(y * D - t.height / 2); for (let j = 0; j < t.height; j++) for (let i = 0; i < t.width; i++) if (d[(j * t.width + i) * 4 + 3]) this.dot(X0 + i, Y0 + j, c); }
  outline(c) {
    const s = this.d.slice(), { w, h } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (s[y * w + x]) continue;
      if ((x && s[y * w + x - 1]) || (x < w - 1 && s[y * w + x + 1]) || (y && s[(y - 1) * w + x]) || (y < h - 1 && s[(y + 1) * w + x])) this.d[y * w + x] = c;
    }
  }
  // 部品ごとに輪郭線をつけて重ねる
  part(fn, ol = INK) {
    const p = new Pix(this.lw, this.lh); fn(p); p.clip = false; if (ol) p.outline(ol);
    for (let i = 0; i < p.d.length; i++) if (p.d[i]) this.d[i] = p.d[i];
    return this;
  }
  canvas() {
    const c = mk(this.w, this.h), g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    this.d.forEach((v, i) => { if (!v) return; const [r, gg, b] = rgb(v); im.data.set([r, gg, b, 255], i * 4); });
    g.putImageData(im, 0, 0); return c;
  }
}
const rgbCache = {}, rampCache = {};
function rgb(v) { return rgbCache[v] || (rgbCache[v] = (n => [n >> 16, n >> 8 & 255, n & 255])(parseInt(v.length === 4 ? v[1] + v[1] + v[2] + v[2] + v[3] + v[3] : v.slice(1), 16))); }
function mix(a, b, t) { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
// [暗, 中, 明] から、明るい順の5色を作る
function ramp(c) { const k = c.join(); return rampCache[k] || (rampCache[k] = [c[2], mix(c[2], c[1], .5), c[1], mix(c[1], c[0], .5), c[0]]); }
const INK = '#17122b';
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 文字もドットにする(半透明の縁を切り落とす)
const textCache = new Map();
function textImg(s, c = '#fff', o = null, size = 24, font = 'EdoMoji') {
  const k = [s, c, o, size, font].join('|'); if (textCache.has(k)) return textCache.get(k);
  if (textCache.size > 400) textCache.clear();
  const f = `${size}px ${font}, "Hiragino Mincho ProN", "Yu Mincho", serif`;
  const m = mk(1, 1).getContext('2d'); m.font = f;
  const w = Math.ceil(m.measureText(s).width) + 8, h = Math.ceil(size * 1.25) + 4, cv = mk(w, h), g = cv.getContext('2d');
  g.font = f; g.textBaseline = 'alphabetic'; g.fillText(s, 4, Math.round(size * .98) + 1);
  const im = g.getImageData(0, 0, w, h), col = mk(w, h), q = col.getContext('2d'), out = q.createImageData(w, h), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && im.data[(y * w + x) * 4 + 3] > 105, C = rgb(c), O = o && rgb(o), R = size > 40 ? 3 : 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = on(x, y) ? C : null; if (!v && O) { sc: for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R && on(x + i, y + j)) { v = O; break sc; } } if (v) out.data.set([...v, 255], (y * w + x) * 4); }
  q.putImageData(out, 0, 0); textCache.set(k, col); return col;
}
// size は細かいドット数。y は文字の上端(ゲーム内の座標)
function text(g, s, x, y, { c = '#fff', o = INK, a = 0, size = 24, font = 'EdoMoji' } = {}) {
  const t = textImg(String(s), c, o, size, font); blit(g, t, x - t.width / D * a, y);
}
const snap = v => Math.round(v * D) / D;
function blit(g, im, x, y) { g.drawImage(im, snap(x), snap(y), im.width / D, im.height / D); }
// ゲーム内の座標のまま描ける、細かい下絵用の画布
function sheet(w, h) { const c = mk(w * D, h * D), g = c.getContext('2d'); g.scale(D, D); g.imageSmoothingEnabled = false; return [c, g]; }
const whiteCache = new WeakMap();
function whiten(cv) {
  if (whiteCache.has(cv)) return whiteCache.get(cv);
  const c = mk(cv.width, cv.height), g = c.getContext('2d'); g.drawImage(cv, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  whiteCache.set(cv, c); return c;
}
// s = {img, ox, oy}。(x,y) に原点(足元)を合わせて描く
function spr(g, s, x, y, flip = false, white = false) {
  const im = white ? whiten(s.img) : s.img; x = snap(x); y = snap(y);
  if (!flip) { blit(g, im, x - s.ox, y - s.oy); return; }
  g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(im, -s.ox - 1, y - s.oy, im.width / D, im.height / D); g.restore();
}
