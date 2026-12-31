// 題名の画面「浮世絵の絵看板」。動かない絵は起動後に1度だけ描き、雲、波、猫だけを毎回動かす。
// ドット絵版とイラスト風で同じファイルを使う。k = 1単位あたりの細かさ、dot = ドット絵にするか。座標は384×216
// ボスは最後のお楽しみなので、題名の画面には出さない(どのステージのボスも同じ)
const Title = (() => {
  const I = '#1b1a2a', SHU = '#c8372d', AI = '#1f3f74', KAMI = '#f8f0dc', T2 = Math.PI * 2, FUDE = 'EdoFude, "Hiragino Mincho ProN", "Yu Mincho", serif', PX = 270; // PX = 題字の紙の左端
  const li = (g, a, b, ...cs) => { const v = g.createLinearGradient(0, a, 0, b); cs.forEach((c, i) => Array.isArray(c) ? v.addColorStop(...c) : v.addColorStop(i / (cs.length - 1), c)); return v; };
  const inkS = (g, f, s, w = .6) => { if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
  const el = (g, x, y, r, q = r) => { g.beginPath(); g.ellipse(x, y, r, q, 0, 0, T2); }, poly = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
  // ドット絵版は、半端な透け方をなくし、市松の網点で色数をしぼる
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function toDot(c) { const g = c.getContext('2d'), m = g.getImageData(0, 0, c.width, c.height), d = m.data; for (let i = 0, n = 0; i < d.length; i += 4, n++) { const t = (BAY[((n / c.width | 0) % 4) * 4 + n % c.width % 4] / 16 - .47) * 13; for (let j = 0; j < 3; j++) d[i + j] = Math.round((d[i + j] + t) / 17) * 17; d[i + 3] = d[i + 3] > 127 ? 255 : 0; } g.putImageData(m, 0, 0); }
  // 絵を1枚用意する。[x, y] は左上の位置
  function sheetT(L, x, y, w, h, fn) { const c = mk(Math.ceil(w * L.k), Math.ceil(h * L.k)), g = c.getContext('2d', { willReadFrequently: L.dot }); g.scale(L.k, L.k); g.translate(-x, -y); g.lineJoin = g.lineCap = 'round'; fn(g); if (L.dot) toDot(c); return { c, x, y, w: c.width / L.k, h: c.height / L.k }; }
  const washi = (g, r, x, y, w, h, n) => { g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(150,104,56,${r() * .12})`; g.fillRect(x + r() * w, y + r() * h, .3 + r() * 1.4, .2 + r() * .5); } g.restore(); }; // 和紙の繊維と木版の目
  const glyph = (g, s, x, y, z, rot = 0, bold = 0, c = '#15121c') => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(z / 100, z / 100); g.font = '100px ' + FUDE; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = g.strokeStyle = c; g.lineJoin = 'round'; if (bold) { g.lineWidth = bold * 100 / z; g.strokeText(s, 0, 38); } g.fillText(s, 0, 38); g.restore(); };
  function kumo(g, x, y, w) { const h = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.arc(x + w, y + h, h, -1.57, 1.57); g.lineTo(x + w * .72, y + h * 2); g.arc(x + w * .72, y + h * 3, h, -1.57, 1.57); g.lineTo(x + w * .2, y + h * 4); g.arc(x + w * .2, y + h * 3, h, 1.57, 4.71); g.lineTo(x, y + h * 2); g.arc(x, y + h, h, 1.57, 4.71); g.closePath(); inkS(g, '#fbf3de', I, .7); }
  function wave(g, x, y, s, fl, r) { // 大きな波
    g.save(); g.translate(x, y); g.scale(s * fl, s); g.beginPath(); g.moveTo(-70, 60); g.bezierCurveTo(-50, 40, -40, -6, 0, -18); g.bezierCurveTo(26, -25, 46, -10, 46, 8); g.bezierCurveTo(38, -4, 24, -4, 16, 4); g.bezierCurveTo(2, 18, 14, 46, 50, 60); g.closePath(); inkS(g, li(g, -20, 60, '#2f64a4', AI), I, 1);
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-58 + i * 9, 58); g.bezierCurveTo(-46 + i * 7, 32 + i * 2, -26 + i * 5, 0 + i * 3, 14 + i * 2, -12 + i * 3); inkS(g, null, i % 2 ? '#7fb0d2' : '#f4ecd6', 1); }
    const F = []; for (let i = 0; i < 15; i++) { const a = -2.5 + 3 * i / 14; F.push([14 + Math.cos(a) * 33, 4 + Math.sin(a) * 23]); } for (const [X, Y] of F) { el(g, X, Y, 4, 3.6); inkS(g, '#fbf5e4', I, .6); } for (const [X, Y] of F) { el(g, X, Y + .6, 3.1, 2.7); inkS(g, '#fbf5e4'); } for (let i = 0; i < 9; i++) { el(g, 40 + r() * 18, -8 + r() * 24, .7 + r()); inkS(g, '#fbf5e4', I, .35); } g.restore();
  }
  function make(k, dot) {
    const L = { k, dot }, r = rng(6), cx = 150, cy = 96;
    L.back = sheetT(L, 0, 0, 384, 216, g => {
      g.fillStyle = '#f7ead0'; g.fillRect(0, 0, 384, 216); g.save(); g.beginPath(); g.rect(6, 6, PX - 6, 204); g.clip(); g.fillStyle = li(g, 6, 150, '#24426f', [.16, '#7fa3b8'], [.4, '#ece3c8'], [1, '#f3e6c6']); g.fillRect(0, 0, 384, 216);
      for (let i = 0; i < 18; i++) { const a = i / 18 * T2, p = (b, R) => [cx + Math.cos(b) * R, cy + Math.sin(b) * R]; poly(g, [p(a, 60), p(a, 420), p(a + .17, 420), p(a + .17, 60)]); inkS(g, 'rgba(214,96,66,.30)'); }
      el(g, cx, cy, 72); inkS(g, li(g, cy - 72, cy + 72, '#b8261f', '#e26040'), I, .8); wave(g, 20, 128, 1.1, 1, r); wave(g, 262, 142, .9, -1, r); g.restore();
      g.fillStyle = '#f6ebcf'; g.fillRect(PX, 6, 108, 204); washi(g, r, 0, 0, 384, 216, 2600);
      const v = g.createRadialGradient(192, 108, 110, 192, 108, 240); v.addColorStop(0, 'rgba(150,96,40,0)'); v.addColorStop(1, 'rgba(150,96,40,.42)'); g.fillStyle = v; g.fillRect(0, 0, 384, 216);
    });
    L.logo = sheetT(L, PX, 8, 108, 186, g => {
      for (const [s, x, y, z, a] of [['あ', 351, 36, 46], ['や', 351, 79, 44], ['か', 350, 122, 44], ['し', 351, 166, 46], ['討', 303, 94, 56, -.02], ['伐', 303, 158, 59, .01]]) glyph(g, s, x, y, z, a, 3.2);
      const q = rng(8); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 190; i++) { const x = PX + q() * 110, y = 10 + q() * 200, l = 5 + q() * 24; g.strokeStyle = `rgba(0,0,0,${.35 + q() * .65})`; g.lineWidth = .12 + q() * .38; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (q() - .5) * .8); g.stroke(); } g.globalCompositeOperation = 'source-over'; // 筆のかすれ
      g.save(); g.translate(303, 36); g.rotate(-.04); g.fillStyle = SHU; g.beginPath(); rr(g, -16, -16, 32, 32, 4); g.fill(); glyph(g, '誠', 0, 0, 25, 0, .6, '#fff3dc'); g.beginPath(); rr(g, -14, -14, 28, 28, 3); inkS(g, null, '#fff3dc', 1); g.restore();
    });
    L.fuda = sheetT(L, 11, 11, 22, 114, g => { poly(g, [[12, 12], [32, 12], [32, 123.6], [12, 123.6]]); inkS(g, SHU, I, 1); g.strokeStyle = '#f6e7c0'; g.lineWidth = .7; g.strokeRect(14, 14, 16, 107.6); [...'新撰組にゃんず'].forEach((s, i) => glyph(g, s, 22 + (s === 'ゃ' ? 1.4 : 0), 24 + i * 14.6, 14.6, 0, L.dot ? .5 : .15, '#fff4d8')); });
    L.kumo = [[16, 26, 58], [206, 62, 46], [-10, 84, 50]].map(([x, y, w]) => sheetT(L, x - 8, y - 2, w + 16, 28, g => kumo(g, x, y, w)));
    L.nami = [[176, 0], [188, 11], [201, 0]].map(([y, o], n) => sheetT(L, -12, y - 9, PX + 24, 34, g => { for (let x = -37.5 + o; x < PX + 40; x += 22.5) for (const [q, c] of [[1, AI], [.74, KAMI], [.56, AI], [.34, KAMI], [.18, SHU]]) { el(g, x, y + 7.5, 15 * q); inkS(g, c, I, q === 1 ? .7 : .35); } washi(g, r, -12, y - 9, PX + 24, 34, 300); }));
    L.obi = sheetT(L, 72, 190, 132, 22, g => { g.beginPath(); rr(g, 74, 192, 128, 18, 2); inkS(g, SHU, I, 1); }); return L;
  }
  function rr(g, x, y, w, h, r) { g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
  const memoT = {}, get = (k, dot) => memoT[k + '|' + dot] || (memoT[k + '|' + dot] = make(k, dot));
  // 4匹の立ち位置。[誰, x, y, 大きさ, 左向き]
  const CAST = [[2, 193, 168, 1.5, true], [3, 241, 180, 1.5, true], [0, 128, 172, 2.1, false], [1, 63, 181, 1.5, false]];
  // cat(誰, x, y, 大きさ, 左向き, 刀の残り) で猫を、words() で文字を描いてもらう
  function draw(g, t, k, dot, cat, words) {
    const L = get(k, dot), sn = v => dot ? Math.round(v * k) / k : v, put = (s, dx = 0, dy = 0) => g.drawImage(s.c, sn(s.x + dx), sn(s.y + dy), s.w, s.h), clip = () => { g.save(); g.beginPath(); g.rect(6, 6, PX - 6, 204); g.clip(); };
    g.imageSmoothingEnabled = !dot; put(L.back); put(L.logo); clip(); L.kumo.forEach((s, i) => put(s, Math.sin(t / (150 + i * 40) + i * 2) * 5)); g.restore(); clip();
    const c = t % 400; for (const [w, x, y, s, f] of CAST) cat(w, x, y, s, f, c < 34 && t > 60 ? 17 - Math.max(0, c - 16) * .8 : 3); // 世阿弥は、ときどき刀を振り直す
    g.imageSmoothingEnabled = !dot; L.nami.forEach((s, i) => put(s, Math.sin(t / 70 + i * 2.1) * 7, Math.sin(t / 45 + i * 1.7) * 1.2)); g.restore();
    put(L.fuda); put(L.obi); g.strokeStyle = I; g.lineWidth = 2; g.strokeRect(6, 6, 372, 204); g.lineWidth = 1; g.beginPath(); g.moveTo(PX, 6); g.lineTo(PX, 210); g.stroke(); words();
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fff1d2'; g.fillRect(0, 0, 384, 216); g.restore(); // 全体を紙の色になじませる
  }
  return { draw, get, CAST, drop() { for (const k in memoT) delete memoT[k]; } };
})();
