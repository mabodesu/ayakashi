// 戦いの場面の絵。猫と朧車は「あやかし討伐」の絵を使い、並びと動き、攻撃の光だけをここで描く
const Scene = (() => {
  const cv = document.getElementById('scene'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const HOME = [[220, 109], [264, 117], [229, 150], [276, 157]], BX = 86, BY = 150, BZ = 1.32, FACE = [BX + 30 * BZ, BY - 38 * BZ]; // 猫の立つ所、朧車の足もとと大きさ、顔の所
  let view = { x: 0, y: 0, w: VW, h: VH }, bg = null, T = 0, last = 0, shake = 0, flash = 0, dark = 0, acc = 0;
  const cats = HOME.map(([x, y], i) => ({ i, x, y, dx: 0, dy: 0, arm: 'none', at: 0, leg: 'idle', hurt: 0, down: false, hit: 0, glow: null, step: 0 })), boss = { s: 0, k: 0, dx: 0, hit: 0, roll: 0, v: 0, gone: 0 };
  let fx = [], on = -1, pick = false, cut = null; const waits = [];

  function makeBg() { return hs(VW, VH, q => {
    di(q, hsky(), 0, 0); const f = hfar(), m = hmid(); q.drawImage(f.c, -150, -66, f.w, f.h); q.drawImage(m.c, -40, -84, m.w, m.h);
    for (const c of [f, m]) c.c.width = c.c.height = 0;
    q.save(); q.translate(0, -84); hhouse(q, [-22, 132, null, '茶屋', 1]); hhouse(q, [276, 132, null, '宿', 0]); hfence(q, 110, 276, 22); q.restore();
    q.fillStyle = grad(q, 0, 98, 0, VH, '#4a3a70', [.25, '#3a2e62'], [1, '#1c1640']); q.fillRect(0, 98, VW, VH - 98); const r = rng(8);
    for (let i = 0; i < 420; i++) { const d = Math.pow(r(), 1.5), y = 99 + d * (VH - 99), x = r() * VW, w = (1.5 + r() * 4) * (.5 + d * 1.6); q.globalAlpha = .1 + r() * .16; ell(q, x, y, w, w * .22); fs(q, r() < .5 ? '#a890d0' : '#0e0a28'); } q.globalAlpha = 1;
    q.fillStyle = rgrad(q, 44, 104, 4, 90, 'rgba(255,170,90,.34)', 'rgba(255,150,80,0)'); q.fillRect(0, 98, VW, 90); q.fillStyle = rgrad(q, 340, 104, 4, 90, 'rgba(255,170,90,.34)', 'rgba(255,150,80,0)'); q.fillRect(0, 98, VW, 90);
    q.fillStyle = grad(q, 0, 92, 0, 106, 'rgba(190,120,170,0)', [.5, 'rgba(190,120,170,.3)'], [1, 'rgba(190,120,170,0)']); q.fillRect(0, 92, VW, 14);
  }, 4); }
  const shadow = (x, y, w) => { g.fillStyle = 'rgba(10,6,30,.42)'; ell(g, x, y, w, w * .2); g.fill(); };

  function drawCat(c) {
    const x = c.x + c.dx - c.step, y = c.y + c.dy; shadow(x, c.y + .5, 15); if (c.glow) { g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, c.glow, x, y - 18, 34, .45 + Math.sin(T / 9) * .12); g.restore(); }
    if (on === c.i || pick && !c.down) { const a = .55 + Math.sin(T / 10) * .3; g.save(); g.globalAlpha = a; ell(g, x, c.y + .5, 17, 4); fs(g, null, '#ffd870', 1.3); g.restore(); }
    g.save(); g.translate(x + (c.hit ? Math.sin(c.hit * 2) * 1.6 : 0), y); if (c.down) { g.translate(6, -3); g.rotate(1.45); g.globalAlpha = .8; } g.scale(-1, 1);
    drawCatHD(g, { leg: c.leg, anim: T * .32 % 8, arm: c.down ? 'hurt' : c.hurt ? 'hurt' : c.arm, at: c.at, t: T + c.i * 47, who: c.i, flip: true, key: 'rpg' + c.i }); g.restore();
  }
  function drawBoss() {
    if (boss.gone >= 1) return; const x = BX + boss.dx + (boss.hit ? Math.sin(boss.hit * 2.2) * 2.4 : 0); g.save(); g.globalAlpha = 1 - boss.gone; shadow(x + 14, BY + 1, 78);
    g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, boss.s === 1 ? '#ff5030' : '#9060ff', x + 20, BY - 50, 92, boss.s === 1 ? .5 + Math.sin(T / 5) * .2 : .22); g.restore();
    g.translate(x, BY); g.scale(BZ, BZ); boss.k = boss.s === 1 ? 30 : 0; drawOboroHD(g, boss, T); g.restore();
  }
  // 攻撃の形。x, y から朧車の顔へ飛ぶ物と、当たった時の光
  const IRO = { 刀: '#e8f4ff', 光: '#fff2a0', 爆: '#ff9a40', 墨: '#5a6a90', 槍: '#c8d8f0', 火: '#ff7030', 弓: '#ffe8b0', 風: '#a8f0c0' };
  const TAMA = {
    槍: (x, y, a) => { g.rotate(a); polyP(g, [[-26, -.9], [10, -.9], [10, .9], [-26, .9]]); fs(g, '#8a4a34', '#1d1420', .6); polyP(g, [[10, -2.4], [22, 0], [10, 2.4]]); fs(g, '#eef4ff', '#1d1420', .6); },
    弓: (x, y, a) => { g.rotate(a); fude(g, [[-13, 0], [0, 0], [11, 0]], 1.3, '#d8b070', 1, 1, 2); polyP(g, [[10, -1.8], [16, 0], [10, 1.8]]); fs(g, '#eef4ff', '#1d1420', .5); for (const s of [-1, 1]) fude(g, [[-13, 0], [-16, s * 2.4]], 1, '#fff', 1, .2, 2); },
    爆: (x, y, a, u) => { g.rotate(u * 9); ell(g, 0, 0, 5, 5); fs(g, rgrad(g, -1.5, -2, .5, 6, '#7a7088', '#241c30'), '#120c18', .8); fude(g, [[0, -5], [2, -8], [5, -8]], 1, '#d8b070', 1, 1, 2); glowAt(g, '#ffb040', 5, -8, 7); },
    墨: () => { for (let i = 0; i < 6; i++) { ell(g, i * 4.4 + Math.sin(T / 3 + i) * 2, Math.sin(i * 2 + T / 4) * 3, 5 - i * .6, 4.2 - i * .5); fs(g, '#161a28'); } },
    火: () => { g.globalCompositeOperation = 'lighter'; glowAt(g, '#ff6020', 0, 0, 20); glowAt(g, '#ffe080', -2, 0, 10); },
    風: () => { for (let i = 0; i < 3; i++) { const q = T / 3 + i * 2; fude(g, [[-10, Math.sin(q) * 6], [0, Math.cos(q) * 8], [12, Math.sin(q + 1) * 6]], 2, 'rgba(200,255,220,.85)', .1, .05, 4); } },
    光: () => { g.globalCompositeOperation = 'lighter'; glowAt(g, '#fff0a0', 0, 0, 22); g.beginPath(); g.arc(0, 0, 9, .6, 5.2); g.arc(4, 0, 7, 5, .8, true); g.closePath(); fs(g, '#fffbe0'); }
  };
  const add = (len, fn) => { fx.push({ t: 0, len, fn }); };
  const text = (s, x, y, o = {}) => add(o.len || 52, u => { const up = ease(Math.min(1, u * 3)) * 12, z = o.pop ? 1 + Math.max(0, 1 - u * 7) * .9 : 1; g.save(); g.globalAlpha = Math.min(1, (1 - u) * 4); g.translate(x, y - up); g.scale(z, z); ht(g, s, 0, -(o.size || 14) * .7, { a: .5, size: o.size || 14, c: o.c || '#fff', o: o.o || '#1a1030' }); g.restore(); });
  function burst(kind, x, y, big) {
    const C = IRO[kind] || '#fff', sd = Math.random() * 9;
    if (kind === '刀') add(16, u => { const q = ease(Math.min(1, u * 2)), L = (big ? 76 : 52); g.save(); g.globalAlpha = Math.min(1, (1 - u) * 2.4); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(-.7 + Math.sin(sd) * .7); fude(g, [[-L * q, -4], [0, 5], [L * q, -4]], big ? 11 : 7, '#9ad0ff', .02, .02); fude(g, [[-L * q, -4], [0, 5], [L * q, -4]], big ? 5 : 3, '#fff', .02, .02); g.restore(); });
    add(big ? 30 : 22, u => { g.save(); g.globalCompositeOperation = kind === '墨' ? 'source-over' : 'lighter'; if (kind !== '墨') glowAt(g, C, x, y, (big ? 62 : 36) * (.5 + u), 1 - u); const n = big ? 16 : 10; for (let i = 0; i < n; i++) { const a = i / n * TAU + sd, d = (big ? 54 : 32) * ease(u), q = (kind === '墨' ? 4 : 2) * (1 - u); g.globalAlpha = 1 - u; ell(g, x + Math.cos(a) * d * (.6 + i % 3 * .25), y + Math.sin(a) * d * .8, q, q); fs(g, kind === '墨' ? '#141826' : C); } g.restore(); });
    if (kind === '爆' || kind === '火') add(34, u => { g.save(); g.globalAlpha = (1 - u) * .8; for (let i = 0; i < 5; i++) { const s = 14 + u * 22; di(g, smokeHD(), x + Math.cos(i * 1.3 + sd) * 16 * (1 + u) - s, y + Math.sin(i * 2.1) * 11 - u * 18 - s, s * 2, s * 2); } g.restore(); });
  }
  // f 枚のコマを待つ。速さの設定で、進むコマの数が変わる
  const wait = f => new Promise(r => waits.push({ n: f, r })), over = (n, fn) => new Promise(r => fx.push({ t: 0, len: n, fn, end: r }));
  const say = (i, s, c, size) => text(s, cats[i].x, cats[i].y - 46, { c, size: size || 13 });

  function draw() {
    const k = cv.width / view.w, sh = calm ? 0 : shake; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#120f33'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, (-view.x + (Math.random() - .5) * sh) * k, (-view.y + (Math.random() - .5) * sh) * k); g.lineJoin = g.lineCap = 'round';
    if (!bg) return; di(g, bg, 0, 0); g.save(); g.globalAlpha = .55; for (const [i, y, v] of [[0, 26, .05], [1, 48, .08]]) di(g, hcloud(i), (T * v + i * 210) % (VW + 200) - 195, y); g.restore();
    drawBoss(); if (dark > .01) { g.fillStyle = `rgba(8,4,26,${dark * .55})`; g.fillRect(-10, -10, VW + 20, VH + 20); }
    for (const c of cats) drawCat(c); for (const f of fx) { g.save(); f.fn(Math.min(1, f.t / f.len), f.t); g.restore(); }
    if (flash > .01) { g.fillStyle = `rgba(255,255,255,${flash * (calm ? .2 : .6)})`; g.fillRect(-10, -10, VW + 20, VH + 20); }
    if (cut) { const q = view.w / VW; g.setTransform(k * q, 0, 0, k * q, 0, (cv.height - VH * k * q) / 2); const u = cut.t / cut.len; obiMe(g, cut.who, cut.t, u); obiJi(g, cut.who, u, CATS[cut.who].name + '、奥義', cut.name); }
  }
  function tick() {
    T++; G.t = T; shake *= .86; flash *= .86; boss.roll += boss.v * 4; if (boss.hit) boss.hit--; for (const c of cats) { if (c.hit) c.hit--; if (c.hurt) c.hurt--; if (c.at > 0) { c.at--; if (!c.at) c.arm = 'none'; } const to = on === c.i && !c.down ? 9 : 0; c.step += (to - c.step) * .18; }
    for (const f of fx) { f.t++; if (f.t >= f.len && f.end) { f.end(); f.end = null; } } fx = fx.filter(f => f.t < f.len); if (cut && ++cut.t >= cut.len) { const e = cut.end; cut = null; e(); }
    for (const w of [...waits]) if (--w.n <= 0) { waits.splice(waits.indexOf(w), 1); w.r(); }
  }
  const api = { cats, boss, text, burst, wait, say, add, FACE, view: () => view, speed: 1, setOn(i) { on = i; }, setPick(v) { pick = v; }, shake(n) { shake = n; }, flash(n) { flash = n; },
    setView(v) { view = v; }, size(w, h) { const d = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.min(1600, Math.round(w * d)); cv.height = Math.round(cv.width * h / w); },
    load() { bg = makeBg(); for (let i = 0; i < 4; i++) for (const e of [0, 1, 2, 3]) { catHead(e, i); catMark(i); } },
    dim: (v, n = 12) => { const a = dark; return over(n, u => { dark = lerp(a, v, u); }); }, dimNow(v) { dark = v; },
    cutin: (who, name) => new Promise(end => { cut = { who, name, t: 0, len: 78, end }; }), move: (o, k, to, n) => { const a = o[k]; return over(n, u => { o[k] = lerp(a, to, ease(u)); }); }, over,
    fly(kind, i, n = 15) { const c = cats[i], x0 = c.x - 16, y0 = c.y - 20, [x1, y1] = FACE, arc = kind === '爆' ? 34 : kind === '弓' ? 10 : 0; return over(n, u => { const x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * arc; g.translate(x, y); TAMA[kind](x, y, Math.atan2(y1 - y0 - Math.cos(u * Math.PI) * arc * 3, x1 - x0), u); }); },
    reset() { fx = []; cut = null; on = -1; pick = false; dark = flash = shake = 0; for (const c of cats) Object.assign(c, { dx: 0, dy: 0, arm: 'none', at: 0, leg: 'idle', hurt: 0, down: false, hit: 0, glow: null, step: 0 }); Object.assign(boss, { s: 0, k: 0, dx: 0, hit: 0, roll: 0, v: 0, gone: 0 }); },
    g, T: () => T, calm };
  // 画面の更新が速い端末でも、1秒に60コマで進める
  function loop(t) { const dt = Math.min(100, t - (last || t)); last = t; acc += dt * api.speed * .06; let n = 0; while (acc >= 1 && n++ < 12) { acc--; tick(); } if (acc > 1) acc = 0; draw(); requestAnimationFrame(loop); } requestAnimationFrame(loop); return api;
})();
