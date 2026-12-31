// 二つの幕を作り込むための追加分。中ボス、豆腐小僧、小判、花火筒、連斬、名乗り、町と川辺の気配
/* ---------- 中ボス ---------- mid: 倒すまで消えず、体力の帯が出る */
const lane = (e, w = 40) => { e.x = clamp(e.x, G.cam + w, G.cam + VW - w); };
FOES.oboro = {
  // 朧車: 車輪を空回りさせて構え、大路を端まで突進する。止まった直後は目を回していて、攻撃が2倍きく
  hp: 48, score: 3000, mid: true, heavy: true, name: '朧車', box: e => ({ x: e.x - (e.dir > 0 ? 40 : 46), y: e.y - 64, w: 86, h: 64 }), touch: e => [{ x: e.x - 30, y: e.y - 38, w: 62, h: 36 }, { x: e.x + (e.dir > 0 ? 14 : -40), y: e.y - 50, w: 26, h: 44 }],
  step(e, dx, on, p) {
    const F = FOES.oboro, rage = e.hp < F.hp / 2, W = 48; if (!e.met) { e.met = 1; e.s = 0; e.k = 0; e.n = 0; showCard(F.name); Snd.play('oboroIn', e.x); } e.k++; e.soft = e.s === 3; e.roll = (e.roll || 0) + (e.v || 0) * e.dir;
    if (e.s === 0) { // 入ってくる、間合いをとる
      e.dir = Math.sign(dx) || 1; const home = p.x < G.cam + VW / 2 ? G.cam + VW - W : G.cam + W; e.v = clamp((home - e.x) * .05, -1.5, 1.5); e.x += e.v; if (e.k % 26 === 0) Snd.play('creak');
      if (Math.abs(home - e.x) < 14 && e.k > (rage ? 26 : 50)) { e.k = 0; e.s = e.n++ % 3 === 1 ? 4 : 1; e.dir = Math.sign(dx) || 1; } }
    else if (e.s === 1) { e.v = 0; e.roll += e.dir * 5; if (e.k % 5 === 0) fx('dust', e.x - e.dir * 24, e.y, { life: 14 }); if (e.k > (rage ? 36 : 50)) { e.s = 2; e.k = 0; Snd.play('oboroGo', e.x); } }
    else if (e.s === 2) { e.v = e.dir * Math.min(1 + e.k * .22, rage ? 4.6 : 3.9); e.x += e.v; if (e.k % 4 === 0) fx('dust', e.x - e.dir * 30, e.y, { life: 14 }); const end = e.dir > 0 ? e.x > G.cam + VW - W : e.x < G.cam + W; if (end) { lane(e, W); e.v = 0; G.shake = 9; Snd.play('slam'); for (let i = 0; i < 8; i++) fx('wood', e.x + e.dir * 40, e.y - 20, { vx: -e.dir * R0() * 4, vy: -1 - R0() * 3, life: 30 }); if (rage && !e.c) { e.c = 1; e.s = 1; e.k = 12; e.dir = -e.dir; } else { e.c = 0; e.s = 3; e.k = 0; } } }
    else if (e.s === 3) { e.v = 0; if (e.k > 78) { e.s = 0; e.k = 0; } }
    else { e.v = 0; if (e.k >= 26 && (e.k - 26) % 16 === 0 && e.k < (rage ? 90 : 60)) { const x = e.x + e.dir * 34, y = e.y - 34, d = Math.hypot(p.x - x, p.y - 16 - y) || 1; G.es.push({ k: 'fire', cut: 1, x, y, vx: (p.x - x) / d * 2.1, vy: (p.y - 16 - y) / d * 2.1, t: 0 }); Snd.play('oboroFire', e.x); } if (e.k > 110) { e.s = 0; e.k = 0; } }
    grav(e);
  },
  draw(g, e, w) { const j = e.s === 1 ? (e.k % 4 < 2 ? .5 : -.5) : e.s === 2 ? (e.t % 6 < 3 ? 1 : 0) : 0; spr(g, S.oboro((Math.floor((e.roll || 0) / 4) % 4 + 4) % 4, e.s === 2 || e.s === 4 || e.s === 1 && e.k > 24 ? 1 : 0), e.x + j, e.y - Math.abs(j), e.dir < 0, w); if (e.s === 3) stars(g, e.x + e.dir * 27, e.y - 68); }
};
FOES.ushi = {
  // 牛鬼: 身を沈めてから頭上へ飛びかかり、地響きを起こす。離れると毒の霧を吐く。着地の後が斬りどき
  hp: 56, score: 3500, mid: true, heavy: true, name: '牛鬼', box: e => ({ x: e.x - (e.dir > 0 ? 44 : 52), y: e.y - 62, w: 96, h: 62 }), touch: e => [{ x: e.x - 32, y: e.y - 48, w: 64, h: 44 }, { x: e.x + (e.dir > 0 ? 20 : -48), y: e.y - 48, w: 28, h: 26 }],
  step(e, dx, on, p) {
    const F = FOES.ushi, rage = e.hp < F.hp / 2, W = 50; if (!e.met) { e.met = 1; e.s = 0; e.k = 0; e.n = 0; showCard(F.name); Snd.play('ushiIn', e.x); } e.k++; e.soft = e.s === 3;
    if (e.s === 0) { e.dir = Math.sign(dx) || 1; const inside = e.x > G.cam + W && e.x < G.cam + VW - W; if (!inside || Math.abs(dx) > 74) { e.x += e.dir * (inside ? rage ? 1.1 : .8 : 1.5); } if (inside && e.k > (rage ? 50 : 80)) { e.k = 0; e.s = e.n++ % 3 === 1 ? 4 : 1; if (e.s === 4) Snd.play('ushiBreath', e.x); } }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; if (e.k === 7) Snd.play('ushiLow', e.x); if (e.k > (rage ? 32 : 44)) { const T = 50; e.tx = clamp(p.x, G.cam + W, G.cam + VW - W); e.vx = (e.tx - e.x) / T; e.vy = -6; e.on = false; e.s = 2; e.k = 0; Snd.play('ushiJump', e.x); } }
    else if (e.s === 2) { e.x += e.vx; if (e.on && e.k > 6) { G.shake = 11; Snd.play('slam'); for (const d of [-1, 1]) { G.es.push({ k: 'wave', x: e.x + d * 34, y: RY(), vx: d * 2, vy: 0, t: 0 }); for (let i = 0; i < 5; i++) fx('spark', e.x + d * 20, RY() - 3, { vx: d * R0() * 5, vy: -R0() * 4, life: 24 }); } if (rage && !e.c) { e.c = 1; e.s = 1; e.k = 6; } else { e.c = 0; e.s = 3; e.k = 0; } } }
    else if (e.s === 3) { if (e.k > 74) { e.s = 0; e.k = 0; } }
    else { if (e.k >= 24 && e.k % 12 === 0 && e.k < (rage ? 100 : 74)) G.es.push({ k: 'doku', keep: 1, x: e.x + e.dir * 52, y: e.y - 26, vx: e.dir * (1.5 + (e.k % 36) / 40), vy: .22, t: 0 }); if (e.k === 24) Snd.play('ushiDoku', e.x); if (e.k > 130) { e.s = 0; e.k = 0; } }
    grav(e);
  },
  draw(g, e, w) { if (e.s === 2 && !w) { g.fillStyle = 'rgba(12,8,20,.5)'; g.fillRect(snap(e.x - 34), RY() + 1, 68, 3); g.fillStyle = '#ff5040'; g.fillRect(snap(e.tx - 26), RY() + .5, 52, 1); } spr(g, S.ushi(e.s === 0 ? (e.k >> 3) % 4 : 0, e.s === 1 ? 1 : e.s === 3 ? 3 : e.s === 4 && e.k > 18 || e.s === 2 ? 2 : 0), e.x, e.y, e.dir < 0, w); if (e.s === 3) stars(g, e.x + e.dir * 29, e.y - 66); }
};
function stars(g, x, y) { const R = pen(g); for (let i = 0; i < 4; i++) { const a = G.t / 10 + i * 1.57, X = x + Math.cos(a) * 15, Y = y + Math.sin(a) * 4; R(X - 1.5, Y, 3.5, H, '#ffe070'); R(X, Y - 1.5, H, 3.5, '#ffe070'); R(X - .5, Y - .5, 1.5, 1.5, '#fffbe0'); } }
const midFoe = () => G.en.find(e => FOES[e.type].mid && e.met);
function midDie(e) {
  G.stop = 12; G.shake = 14; Snd.play(e.type + 'Die', e.x); Snd.play('boom'); G.es = []; fx('corpse', e.x, e.y, { e: { ...e, s: 3, k: 0 }, vx: 0, vy: -1.6, life: 34 }); for (let i = 0; i < 6; i++) boom(e.x + (R0() - .5) * 80, e.y - 10 - R0() * 50, 1.6); for (let i = 0; i < 5; i++) fx('wisp', e.x + (R0() - .5) * 60, e.y - 20, { life: 60, vy: -.7 - R0() });
  const at = v => clamp(e.x + v, G.cam + 30, G.cam + VW - 30); drop(at(-24), RY() - 40, 'hana'); drop(at(24), RY() - 40, 'fish'); for (let i = 0; i < 8; i++) G.coins.push({ x: at((i - 3.5) * 11), y: RY() - 40, vy: -3 - R0() * 2, loose: 1 }); G.coinAll += 8;
}
function stepDoku(s, pb) { if (s.y > RY() - 10) { s.y = RY() - 10; s.vy = 0; } s.vx *= .975; if (s.t > 14 && s.t < 120 && hitBox(pb, { x: s.x - 8, y: s.y - 6, w: 16, h: 14 })) hurt(); return s.t < 140; }
function drawDoku(g, s) { g.globalAlpha = Math.min(1, s.t / 8, (140 - s.t) / 24) * .85; spr(g, S.doku((s.t >> 4) % 4), s.x, s.y + Math.sin(s.t / 12 + s.x) * 1.5); g.globalAlpha = 1; }

/* ---------- 花火筒、連斬、名乗り ---------- */
function hanabi(s) {
  const C = [['#ff8060', '#ffe090'], ['#80d0ff', '#ffffff'], ['#a0f090', '#ffffd0'], ['#ffa0e0', '#fff0ff']][(R0() * 4) | 0]; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, v = i % 2 ? 2.4 : 1.4; fx('petal', s.x, s.y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: C[i % 2], life: 20 }); } Snd.play('pop');
  for (const o of targets()) if (hitBox({ x: s.x - 15, y: s.y - 15, w: 30, h: 30 }, o.box)) o.hit(s.dmg, Math.sign(s.vx));
}
function scoreKill(e) {
  G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 130; const v = (FOES[e.type].score + Math.min(G.combo - 1, 10) * 50) * G.mul; G.score += v; luck(FOES[e.type].mid ? 5 : 1); const b = ebox(e); fx('msg', e.x, b.y - 8, { s: v, vy: -.35, life: 40, size: 22 });
  if (G.combo > 2) Snd.play('combo');
}
function showCard(s) { G.card = { s, t: 0, y: G.boss ? 108 : 66 }; } // ボスの顔を隠さない高さに出す

/* ---------- 小判と豆腐小僧 ---------- */
S.tofuItem = () => cached('tofuItem', () => { const p = new Pix(30, 26); inked(p, q => q.rect(4, 19, 22, 3, '#8c3a30'), { r: 2 }); p.part(q => q.rect(8, 9, 14, 10, '#f2ecd8'), SUMI); p.rect(19, 10, 3, 9, '#cfc6ac'); for (let i = 0; i < 5; i++) { const a = 3.6 + i * .55; p.line(13, 16, 13 + Math.cos(a) * 4.5, 16 + Math.sin(a) * 4.5, '#c84a3a', 1.4); } return { img: p.canvas(), ox: 15, oy: 22 }; });
function startExtras(roof, keep) {
  G.combo = G.comboT = 0; G.card = null; G.coinGot = 0; G.purse = keep ? G.purse || 0 : 0; G.coins = [];
  for (const [x, n, y, arc = 0] of st.coins) for (let i = 0; i < n; i++) { const X = x + i * 16, u = n > 1 ? i / (n - 1) : 0; G.coins.push({ x: X, y: (y === 'roof2' ? roof(X) : y) - 10 - Math.sin(u * Math.PI) * arc }); }
  startTomo(roof); G.coinAll = G.coins.length; G.tofu = st.tofu.map(x => ({ x, t: 0, has: 1 }));
}
function stepExtras() {
  stepTomo(); sukeStep(); const p = G.pl, pb = pbox(); if (G.comboT > 0) G.comboT--; if (G.card && ++G.card.t > 130) G.card = null;
  G.coins = G.coins.filter(c => {
    if (c.loose) { c.vy = Math.min(c.vy + .2, 5); c.y += c.vy; if (c.y > RY() - 6) { c.y = RY() - 6; c.vy = 0; } }
    if (!p.dead && hitBox(pb, { x: c.x - 9, y: c.y - 9, w: 18, h: 18 })) { G.coinGot++; addScore(100); Snd.play('coin'); for (let i = 0; i < 4; i++) fx('spark', c.x, c.y, { vx: (R0() - .5) * 3, vy: -R0() * 2.4, life: 12 }); if (++G.purse % 50 === 0) { p.lives++; G.upT = 150; Snd.play('oneup'); fx('msg', p.x, p.y - 54, { s: '小判50枚、残り+1', vy: -.3, life: 110, size: 34 }); } return false; }
    return !c.loose || c.x > G.cam - 400;
  });
  for (const o of G.tofu) { o.t++; if (o.has && !p.dead && hitBox(pb, { x: o.x - 14, y: GY - 34, w: 34, h: 34 })) { o.has = 0; o.t = 0; Zukan.add('tofu'); Snd.play('save'); drop(o.x + 14, GY - 24, 'tofu'); } }
}
function drawExtras(g, cam) {
  for (const o of G.tofu) if (o.x > cam - 30 && o.x < cam + VW + 30) { spr(g, S.tofu((o.t >> 5) % 2, o.has), o.x, GY); if (o.has ? (o.t >> 5) % 3 : o.t < 120) text(g, o.has ? '豆腐、いかが' : 'まいど', o.x + 3, GY - 60, { a: .5, size: 24, c: '#ffe8c0' }); }
  for (const c of G.coins) if (c.x > cam - 12 && c.x < cam + VW + 12) spr(g, S.koban(((G.t >> 3) + (c.x >> 4)) % 4), c.x, c.y + 6 + (c.loose ? 0 : Math.sin(G.t / 18 + c.x * .05) * 1));
}
function hudExtras(g) {
  hudTomo(g);
  spr(g, S.koban(0), 148, 28); text(g, G.coinGot, 156, 17, { size: 22, c: '#ffe890' });
  const m = midFoe(); if (m && !G.boss) { const F = FOES[m.type]; text(g, F.name, VW / 2, View.hv - 25, { a: .5, c: '#ffd0c0', size: 26 }); bar(g, 112, View.hv - 8, 160, 4, Math.max(0, m.hp / F.hp), '#c87828', '#ffd070'); }
  if (G.combo > 2 && G.comboT > 0) { const k = Math.min(1, G.comboT / 20); g.globalAlpha = k; text(g, G.combo + '連斬', VW - 6, 24, { a: 1, size: G.comboT > 122 ? 48 : 40, c: G.combo > 7 ? '#ff9a60' : '#ffe070', font: 'EdoFude' }); g.globalAlpha = 1; }
  if (G.card) { const y = Math.min(G.card.y, View.hv - 72), t = G.card.t, k = Math.min(1, t / 8), o = Math.min(1, (130 - t) / 18), w = 250 * k; g.globalAlpha = o; for (let j = 0; j < 44; j += H) { const e = Math.sin(j * .9) * 8 + Math.sin(j * 2.3) * 6; g.fillStyle = 'rgba(12,7,20,.88)'; g.fillRect(VW / 2 - w / 2 + e, y + j, w - e * 1.6, H); } if (t > 6) { const z = t < 12 ? 84 : 68; text(g, G.card.s, VW / 2, y - (t < 12 ? 5 : 1), { a: .5, size: z, c: '#fff0d0', o: '#7a1c24', font: 'EdoFude' }); } g.globalAlpha = 1; }
}

/* ---------- 町と川辺の気配 ---------- */
const flick = s => .62 + Math.sin(G.t / 7 + s) * .12 + Math.sin(G.t / 2.7 + s * 3) * .08;
// 障子や格子に映る町の猫の影。neck があると、首がするすると伸びる
function shadeCat(g, x, y, w, h, s, neck) {
  const R = pen(g), T = G.t / 60 + s, c = '#5a2c22'; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = .62;
  if (neck) { const u = (Math.sin(T * .5) + 1) / 2, L = w - 16, hx = x + 8 + u * L, b = x + 7; R(b - 5, y + h - 5, 10, 5, c); for (let i = 0; i <= 40; i++) { const v = i / 40; R(b + (hx - b) * v - 1, y + h - 5 - Math.sin(v * Math.PI) * 5 * u - v * 5, 2.5, 2.5, c); } R(hx - 3, y + h - 14, 7, 6, c); R(hx - 2, y + h - 15.5, 5, 9, c); }
  else { const q = (T * .055 + s * .37) % 1, X = x - 14 + q * (w + 28), b = Math.abs(Math.sin(T * 5)) * .8; for (let j = 0; j < 8; j += H) { const e = 5.2 * Math.sqrt(Math.max(0, 1 - ((j - 4) / 4.4) ** 2)); R(X - e, y + h - 15 + j + b, e * 2, H, c); } for (const d of [-1, 1]) for (let j = 0; j < 4; j += H) R(X + d * 3.4 - j * .5, y + h - 18.5 + j + b, j + H, H, c); R(X - 5, y + h - 7.5 + b, 10, 9, c); }
  g.restore();
}
function drawLife(g, cam) {
  const vis = x => x > cam - 50 && x < cam + VW + 50;
  if (st.houses) for (const [x, w, up] of st.houses) { if (x + w < cam - 40 || x > cam + VW + 40) continue; const dx = x + (w * .5 | 0) - 22, wy = GY - 44;
    if (up) shadeCat(g, up[0] + 12, GY - 84, up[1] - 24, 16, x, x === 900 || x === 2500); shadeCat(g, x + 10, wy + 10, (w / 2 | 0) - 42, 18, x * 1.7, false);
    g.save(); g.globalCompositeOperation = 'lighter'; for (const l of [dx - 12, dx + 57]) { g.globalAlpha = flick(l); blit(g, S.glow(24, '#c8641c'), l - 24, wy - 10); g.globalAlpha = flick(l) * .8; blit(g, S.glow(12, '#ffb040'), l - 12, wy + 2); } g.restore(); }
  if (st.sea) { const R = pen(g); g.save(); // 蛍と、跳ねる魚
    for (let i = 0; i < 90; i++) { const x = 60 + i * 21 + Math.sin(G.t / 90 + i * 2.1) * 16, y = GY - 16 - (i * 29) % 46 + Math.sin(G.t / 55 + i) * 8, a = Math.sin(G.t / 38 + i * 1.9); if (x > st.sandX || !vis(x) || a < 0) continue; g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; blit(g, S.glow(7, '#a8d050'), x - 7, y - 7); g.globalCompositeOperation = 'source-over'; R(x - H, y - H, 1.5, 1.5, '#f0ffb0'); }
    g.restore(); for (const [a, b] of st.pits) { const q = (G.t + a * 3) % 260; if (q > 44 || !vis((a + b) / 2)) continue; const x = a + 20 + ((G.t + a * 3) / 260 | 0) * 37 % (b - a - 50) + q * .5, y = GY + 14 - Math.sin(q / 44 * Math.PI) * 26, s = q < 22 ? -1 : 1; R(x - 4, y, 7, 2.5, '#5c7c80'); R(x - 3, y - H, 5, 1, '#c8dcd0'); R(x - 6, y - 1 - s, 2.5, 4, '#5c7c80'); } }
}
// 画面の手前を流れるもの: 柳の葉と、川霧
function drawAir(g, cam) {
  const R = pen(g); if (st.houses) for (let i = 0; i < 15; i++) { const q = (G.t * (.5 + i % 4 * .12) + i * 83) % 260, x = ((i * 71 - cam * 1.1 - q * .9) % 420 + 420) % 420 - 18, y = q - 20 + Math.sin(G.t / 20 + i) * 5, f = Math.sin(G.t / 9 + i * 2); R(x, y, 1 + Math.abs(f) * 2.5, H + (1 - Math.abs(f)) * 1.5, i % 3 ? '#5c9c70' : '#9cc88c'); }
  if (st.sea) { g.save(); for (let i = 0; i < 9; i++) { const W = 120 + (i * 47) % 90, x = ((i * 83 - cam * (.7 + i % 3 * .2) - G.t * (.16 + i % 3 * .05)) % (VW + 260) + VW + 260) % (VW + 260) - 230, y = 138 + (i * 19) % 48; g.globalAlpha = .1; for (let j = 0; j < 9; j += 1.5) { const e = W / 2 * Math.sqrt(Math.max(0, 1 - ((j - 4.5) / 4.8) ** 2)); R(x + W / 2 - e, y + j, e * 2, 1.5, '#d8ecdc'); } } g.restore(); }
}
