// 表紙(題名の画面)。一太刀で、絵が二つに分かれる。
//   上 = 昔。仕事の衣装(isho.js)の四匹が、古い紙の上で、色も線も薄れている
//   下 = 今。羽織の四匹が、青空と桜と「誠」の旗の前で、紙を破って前へ出てくる
// 動かない絵は、大きさが決まった時に一度だけ描き、今の四匹と花びらだけを毎回動かす。閉じたら絵を手放す
// 座標は、横長が384×216、縦長が216×430を下まわらない大きさ。余った分は左右か上下に広がる
const Hyoshi = (() => {
  const { $, app, snd } = RPG, box = $('#hyoshi'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const KAMI = '#e9dcc0', SHU = '#c8302c', F = s => `${s}px ${HF('EdoFude')}`;
  // [誰, x, y, 大きさ]。x は真ん中から、y は足もと。今の四匹の並びは、maboの写真にならう(奥から順に)
  const YOKO = { w: 384, h: 216, cut: [116, 66], mukashi: [[0, -138, 122, 2.2], [2, -46, 116, 2.2], [1, 48, 110, 2.2], [3, 141, 112, 2.2]], ima: [[2, -32, 168, 2.1], [3, 142, 162, 2.1], [0, -124, 186, 2.5], [1, 58, 187, 2.5]], hata: [], dai: 'yoko' };
  const TATE = { w: 216, h: 430, cut: [196, 150], mukashi: [[0, -54, 110, 2.1], [2, 50, 96, 2.1], [1, -46, 206, 2.1], [3, 56, 190, 2.1]], ima: [[2, -36, 268, 2.1], [3, 60, 258, 2.1], [0, -56, 332, 2.45], [1, 46, 340, 2.45]], hata: [[-94, 156, .78], [99, 138, .78]], dai: 'tate' };
  let on = false, L = null, W = 0, H = 0, k = 1, size = '', back = null, now = null, front = null, dai = null, t0 = 0, raf = 0, hana = [];

  const sheet = (w, h, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const q = c.getContext('2d'); q.scale(k, k); q.lineJoin = q.lineCap = 'round'; fn(q, c); return c; };
  const cutY = x => lerp(L.cut[0], L.cut[1], (x - (W - L.w) / 2) / L.w) + oy(), oy = () => (H - L.h) / 2; // 太刀すじの高さ

  /* ---------- 昔 ---------- */
  function paper(q) {
    q.fillStyle = grad(q, 0, 0, 0, H * .7, '#d9c7a2', '#efe4cb'); q.fillRect(0, 0, W, H); const r = rng(11);
    for (let i = 0; i < 3; i++) { const P = [[-20, H]], y = cutY(0) - 34 + i * 20; for (let x = -20; x <= W + 30; x += 26) P.push([x, y - r() * 34 * (1 - i * .2)]); P.push([W + 30, H]); curve(q, P); q.fillStyle = `rgba(120,96,70,${.07 + i * .03})`; q.fill(); } // 墨の山なみ
    for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H * .5, s = 14 + r() * 34; q.fillStyle = rgrad(q, x, y, s * .2, s, 'rgba(140,100,56,.10)', 'rgba(140,100,56,0)'); q.fillRect(x - s, y - s, s * 2, s * 2); } // しみ
    for (let i = 0; i < 1500; i++) { q.fillStyle = `rgba(112,78,44,${r() * .16})`; q.fillRect(r() * W, r() * H, .3 + r() * 1.8, .2 + r() * .4); }
  }
  function mukashi(q, [w, x, y, z]) { // 色をぬいて、紙の色に寄せる
    const cat = () => sheet(70 * z, 62 * z, p => { p.translate(35 * z, 57 * z); p.scale(-z, z); Isho.draw(p, { leg: 'idle', anim: 0, arm: 'none', at: 0, t: 40 + w * 30, who: w, flip: true, K: Math.min(14, Math.ceil(z * k)), key: 'hyoM' + w }); }), c = cat(), m = cat(), p = c.getContext('2d');
    p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'color'; p.fillStyle = '#8a6a44'; p.fillRect(0, 0, c.width, c.height); p.globalCompositeOperation = 'destination-in'; p.drawImage(m, 0, 0); m.width = 0;
    q.drawImage(c, W / 2 + x - 35 * z, oy() + y - 57 * z, 70 * z, 62 * z); c.width = 0;
  }

  /* ---------- 今 ---------- */
  const sakura = (q, x, y, R, n, r) => { for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R, s = 2 + r() * 3.4, X = x + Math.cos(a) * d * 1.3, Y = y + Math.sin(a) * d * .8; ell(q, X, Y, s, s * .85, a); q.fillStyle = ['#f6b8cc', '#fbd3df', '#fde8ee', '#ec9db8'][i % 4]; q.fill(); if (i % 3 === 0) { ell(q, X, Y, s * .22, s * .22); q.fillStyle = '#d0587c'; q.fill(); } } };
  function shiro(q, x, y, s) { // 天守
    q.save(); q.translate(x, y); q.scale(s, s); const yane = (w, y, h) => { q.beginPath(); q.moveTo(-w - 5, y + 2); q.quadraticCurveTo(-w * .8, y - 1, -w * .62, y - h); q.lineTo(w * .62, y - h); q.quadraticCurveTo(w * .8, y - 1, w + 5, y + 2); q.quadraticCurveTo(0, y + 4.4, -w - 5, y + 2); q.closePath(); fs(q, grad(q, 0, y - h, 0, y + 3, '#5c7094', '#2c3a5c'), '#1c2440', .8); };
    for (const [w, y, h] of [[34, 0, 22], [27, -28, 18], [19, -52, 16]]) { q.fillStyle = grad(q, -w, 0, w, 0, '#ffffff', '#c8d4ea'); q.fillRect(-w, y - h, w * 2, h + 1); q.strokeStyle = '#1c2440'; q.lineWidth = .7; q.strokeRect(-w, y - h, w * 2, h + 1); q.fillStyle = '#34405e'; for (let i = -1; i < 2; i++) q.fillRect(i * w * .55 - 2, y - h * .62, 4, h * .34); }
    yane(36, -20, 8); yane(29, -44, 8); yane(21, -66, 11); polyP(q, [[-11, -44], [0, -56], [11, -44]]); fs(q, '#e8eef8', '#1c2440', .8); q.restore();
  }
  function sora(q) { // 太刀すじより下だけに描く
    const y0 = Math.min(cutY(0), cutY(W)); q.beginPath(); q.moveTo(-5, cutY(-5)); q.lineTo(W + 5, cutY(W + 5)); q.lineTo(W + 5, H + 5); q.lineTo(-5, H + 5); q.closePath(); q.clip();
    q.fillStyle = grad(q, 0, y0, 0, H, '#0f4fc0', [.35, '#3f97ec'], [.62, '#bfe6ff'], [1, '#fff2e4']); q.fillRect(0, 0, W, H); const r = rng(5), cx = W / 2, cy = oy() + L.ima[3][2] - 50;
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, R = W + H; polyP(q, [[cx, cy], [cx + Math.cos(a) * R, cy + Math.sin(a) * R], [cx + Math.cos(a + .14) * R, cy + Math.sin(a + .14) * R]]); q.fillStyle = 'rgba(255,255,255,.13)'; q.fill(); }
    shiro(q, cx + (L === TATE ? 8 : 42), oy() + L.ima[1][2] + 2, L === TATE ? 1.3 : 1.2);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) sakura(q, cx + s * (W / 2 - 6 - i * 11), cutY(cx + s * W / 2) + 74 + i * 15 + r() * 10, 26 - i * 2, 70, r);
  }
  function hata(q, [x, y, s], f) { // 「誠」の旗
    q.save(); q.translate(W / 2 + x, oy() + y); q.scale(s, s); q.rotate(-.07 * f); fude(q, [[0, -8], [0, 170]], 5, '#2a1a14', 1, 1, 2); fude(q, [[0, -8], [0, 170]], 3.4, '#b07c48', 1, 1, 2); fude(q, [[-5 * f, -1], [56 * f, -1]], 3.6, '#2a1a14', 1, 1, 2); fude(q, [[-5 * f, -1], [56 * f, -1]], 2.2, '#c89058', 1, 1, 2);
    const P = () => { q.beginPath(); q.moveTo(3 * f, 2); q.lineTo(54 * f, 2); q.bezierCurveTo(58 * f, 40, 50 * f, 74, 55 * f, 112); q.quadraticCurveTo(30 * f, 118, 4 * f, 110); q.closePath(); }; P(); q.fillStyle = grad(q, 0, 0, 56 * f, 0, '#1a4cae', '#2f74dc', '#123a8c'); q.fill(); q.save(); q.clip();
    const Z = [[0, 124]]; for (let i = 0; i <= 8; i++) Z.push([i * 7.4 * f, i % 2 ? 86 : 104]); Z.push([60 * f, 124]); polyP(q, Z); q.fillStyle = '#fffaf0'; q.fill(); q.font = F(50); q.textAlign = 'center'; q.fillStyle = '#fffaf0'; q.fillText('誠', 29 * f, 62); q.restore(); P(); fs(q, null, '#10142c', 1.2); q.restore();
  }

  /* ---------- 題字 ---------- */
  function moji(q, s, x, y, z, c) { q.font = F(z); q.textAlign = 'left'; q.lineJoin = 'round'; for (const [w, o] of [[z * .26, '#0a1030'], [z * .13, '#fff8e6'], [0, c]]) if (w) { q.strokeStyle = o; q.lineWidth = w; q.strokeText(s, x, y); } else { q.fillStyle = o; q.fillText(s, x, y); } }
  const haba = (q, s, z) => { q.font = F(z); return q.measureText(s).width; };
  function rpg(q, x, y, h) { const w = h * 1.75; q.save(); q.translate(x + w / 2, y); q.rotate(-.06); q.beginPath(); q.roundRect ? q.roundRect(-w / 2, -h / 2, w, h, h * .14) : q.rect(-w / 2, -h / 2, w, h); fs(q, SHU, '#0a1030', h * .16); fs(q, SHU, '#fff3dc', h * .06); q.font = `${h * .78}px ${HF('EdoMoji')}`; q.textAlign = 'center'; q.fillStyle = '#fff3dc'; q.fillText('RPG', 0, h * .28); q.restore(); }
  function daiji(q) {
    const c = y => grad(q, 0, y - 36, 0, y + 4, '#2c6ce0', '#0e2c7c');
    if (L.dai === 'yoko') { const a = haba(q, '新撰組', 43), b = haba(q, 'にゃんず', 33), x = (W - a - b - 50) / 2, y = oy() + 197; moji(q, 'にゃんず', x + a + 3, y - 1, 33, c(y)); moji(q, '新撰組', x, y, 43, c(y)); rpg(q, x + a + b + 9, y - 12, 23); }
    else { const a = haba(q, '新撰組', 60), b = haba(q, 'にゃんず', 35), y = oy() + 362; moji(q, '新撰組', (W - a) / 2, y, 60, c(y)); moji(q, 'にゃんず', (W - b - 46) / 2, y + 36, 35, c(y + 36)); rpg(q, (W - b - 46) / 2 + b + 5, y + 24, 24); }
  }

  function build() {
    const w = innerWidth, h = innerHeight, r = rng(9); L = h > w * .95 ? TATE : YOKO; drop(); const u = Math.min(w / L.w, h / L.h), d = Math.min(devicePixelRatio || 1, 2); W = w / u; H = h / u; k = u * d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); size = w + '|' + h;
    back = sheet(W, H, q => { paper(q); for (const m of L.mukashi) mukashi(q, m); });
    now = sheet(W, H, sora); front = sheet(W, H, q => { L.hata.forEach((h, i) => hata(q, h, i ? -1 : 1)); }); dai = sheet(W, H, daiji);
    hana = Array.from({ length: calm ? 14 : 26 }, () => ({ x: r() * W, y: r() * H, v: .25 + r() * .5, s: 1.5 + r() * 2.6, a: r() * TAU, w: r() * TAU }));
  }
  const drop = () => { for (const c of [back, now, front, dai]) if (c) c.width = c.height = 0; back = now = front = dai = null; };

  /* ---------- 動き ---------- 昔だけが見える → 一太刀 → 今の四匹が飛び出す → 題字 */
  const KIRU = .9, put = (c, dy = 0) => g.drawImage(c, 0, dy, W, H), seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), out = v => 1 - (1 - v) ** 3;
  function draw(ms) {
    if (!on) return; raf = requestAnimationFrame(draw); if (size !== innerWidth + '|' + innerHeight) build(); if (!t0) t0 = ms; const t = calm ? 99 : (ms - t0) / 1000, T = calm ? 40 : ms * .06, d = cv.width / W;
    g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = g.lineCap = 'round'; put(back); const fade = seg(t, KIRU, KIRU + .9); g.globalAlpha = .1 + .46 * fade; g.fillStyle = KAMI; g.fillRect(0, 0, W, H); g.globalAlpha = 1; // 昔は、紙の中へ薄れていく
    const s = out(seg(t, KIRU, KIRU + .16)), x1 = (W + 20) * s - 10, open = out(seg(t, KIRU + .1, KIRU + .42));
    if (open > 0) { g.save(); g.beginPath(); const D = H * open; g.moveTo(-5, cutY(-5)); g.lineTo(W + 5, cutY(W + 5)); g.lineTo(W + 5, cutY(W + 5) + D); g.lineTo(-5, cutY(-5) + D); g.closePath(); g.clip(); put(now); g.restore(); put(front, (1 - open) * H * .5); }
    if (s > 0) { // 太刀すじ。切れ目の光として残る
      const a = [-10, cutY(-10)], b = [x1, cutY(x1)]; for (const [w, c] of [[9 - 4 * open, 'rgba(255,255,255,.35)'], [4.6 - 1.6 * open, '#0e1c4c'], [2.8 - open, '#ffffff']]) fude(g, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], w, c, .5, .25, 4);
    }
    L.ima.forEach(([w, x, y, z], i) => {
      const a = out(seg(t, KIRU + .2 + i * .09, KIRU + .62 + i * .09)); if (!a) return; const X = W / 2 + x + (1 - a) * W * .5, Y = oy() + y - Math.sin(a * Math.PI) * 14; glowAt(g, '#ffffff', X + 4, Y - 24 * z, 30 * z, .75 * a);
      const key = 'hyoI' + w; g.save(); g.translate(X, Y); g.scale(z, z); drawCatHD(g, { leg: a < 1 ? 'run' : 'idle', anim: T * .3 % 8, arm: w ? 'none' : 'throw', at: 0, t: T + w * 47, who: w, K: Math.min(15, Math.ceil(z * d)), key });
      if (!w) { const q = catNow[key]; katana(g, q.x1, q.y1, -1.12 + Math.sin(T / 40) * .03, 34); pawAt(g, q.x1, q.y1, -.3, false); } g.restore(); // 世阿弥だけは、刀を抜いている
    });
    if (open > 0) { const y = H * .72; g.globalAlpha = open; g.fillStyle = grad(g, 0, y, 0, H, 'rgba(10,18,60,0)', [.55, 'rgba(10,18,60,.55)'], [1, 'rgba(8,12,44,.95)']); g.fillRect(0, y, W, H - y); g.globalAlpha = 1; }
    if (open > 0) for (const p of hana) { if (!calm) { p.x -= p.v * .9; p.y += p.v * .6; if (p.x < -6 || p.y > H + 6) { p.x = W * .3 + Math.random() * W; p.y = cutY(Math.min(W, p.x)) - 4; if (p.x > W) p.x = W + 4; } } if (p.y < cutY(p.x)) continue; g.save(); g.translate(p.x, p.y); g.rotate(p.a + T * .02); g.scale(1, .55 + .4 * Math.sin(T * .05 + p.w)); g.globalAlpha = .9 * open; curve(g, [[-p.s, 0], [0, -p.s * .6], [p.s, 0], [0, p.s * .6]], true); g.fillStyle = '#fcc4d6'; g.fill(); g.restore(); }
    const m = seg(t, KIRU + .8, KIRU + 1.05); if (m > 0) { const z = 1 + (1 - out(m)) * .7, cy = oy() + (L === TATE ? 372 : 186); g.save(); g.globalAlpha = m; g.translate(W / 2, cy); g.scale(z, z); g.translate(-W / 2, -cy); put(dai); g.restore(); }
    const f = t < KIRU ? 0 : 1 - seg(t, KIRU + .02, KIRU + .34); if (f > 0) { g.fillStyle = `rgba(255,255,255,${f * .7})`; g.fillRect(0, 0, W, H); }
    box.classList.toggle('deta', t > KIRU + 1.1);
  }
  function open() { on = true; t0 = 0; size = ''; box.hidden = false; $('#title').hidden = true; app.classList.add('hyo'); $('#hajime').focus({ preventScroll: true }); raf = requestAnimationFrame(draw); }
  function shut() { if (!on) return; on = false; cancelAnimationFrame(raf); box.hidden = true; app.classList.remove('hyo'); drop(); cv.width = cv.height = 0; Snd.unlock(); snd('taiko'); Sho.home(); }
  box.onclick = shut; addEventListener('load', () => RPG.ready.then(open));
  return { open, shut };
})();
