// 第二幕の妖怪とボスの動き。game.js の関数を使う(呼ばれるのは起動のあと)。
// 妖怪を足す時は、FOES に hp, score, box, step, draw を書く。soft が立っている間は攻撃が2倍きく
const FOES = {
  kozo: { hp: 3, score: 200, box: e => ({ x: e.x - 9, y: e.y - 38, w: 20, h: 38 }) },
  karakasa: { hp: 4, score: 300, box: e => ({ x: e.x - 12, y: e.y - 48, w: 24, h: 48 }) },
  chochin: { hp: 3, score: 250, air: true, box: e => ({ x: e.x - 12, y: e.y - 17, w: 25, h: 34 }) },
  // 河童: 四股を踏んで構え、相撲の突進。止まるとお辞儀をして皿の水をこぼし、弱る
  kappa: {
    hp: 5, score: 350, box: e => e.s === 3 || e.s === 1 ? { x: e.x - 11, y: e.y - 30, w: 26, h: 30 } : { x: e.x - 11, y: e.y - 40, w: 22, h: 40 },
    step(e, dx, on, p) {
      e.soft = e.s === 3;
      if (e.leap) { e.vy += .2; e.x += e.vx; const y1 = e.y + e.vy, f = e.vy > 0 ? floorAt(e.x, e.y, y1, false, 0) : null; if (f !== null) { e.y = f; e.vy = 0; e.leap = 0; e.on = true; e.cd = 30; Snd.play('land'); } else e.y = y1; return; }
      if (e.s) e.k++; const go = v => { const nx = e.x + v; if (inPit(nx + Math.sign(v) * 7) && on) return false; e.x = nx; return true; };
      if (!e.s) { e.dir = Math.sign(dx) || 1; go(e.dir * .85); if (on && e.on && e.cd <= 0 && Math.abs(dx) < 150) { e.s = 1; e.k = 0; Snd.play('shiko'); } }
      else if (e.s === 1) { e.dir = Math.sign(dx) || 1; if (e.k === 20) { Snd.play('shiko'); fx('dust', e.x, e.y, { life: 12 }); } if (e.k > 38) { e.s = 2; e.k = 0; } }
      else if (e.s === 2) { if (!go(e.dir * 2.7) || e.k > 52) { e.s = 3; e.k = 0; Snd.play('drip'); } else if (e.k % 7 === 0) fx('dust', e.x - e.dir * 8, e.y, { life: 12 }); }
      else if (e.k > 64) { e.s = 0; e.cd = 60 + R0() * 50; }
      grav(e);
    },
    pose: e => e.leap ? 8 : e.s === 1 ? 4 : e.s === 2 ? 5 + (e.t >> 2) % 2 : e.s === 3 ? 7 : (e.t >> 3) % 4, draw(g, e, w) { spr(g, S.kappa(this.pose(e)), e.x, e.y, e.dir < 0, w); }
  },
  // 小豆洗い: 少し離れてしゃがみ、小豆をばらまく。近づかれると飛びのく
  azuki: {
    hp: 4, score: 300, box: e => ({ x: e.x - 11, y: e.y - (e.s ? 36 : 42), w: 26, h: e.s ? 36 : 42 }),
    step(e, dx, on, p) {
      e.dir = Math.sign(dx) || 1; if (e.hop) { e.hop--; const nx = e.x + e.vx; if (!inPit(nx) && nx > G.cam + 14 && nx < G.cam + VW - 14) e.x = nx; grav(e); return; }
      if (e.s && !on) e.s = 0; // 画面の外に出たら、歩いて戻る
      if (!e.s) { const nx = e.x + e.dir * .8; if (!inPit(nx + e.dir * 8) || !on) e.x = nx; else e.s = 1; if (on && Math.abs(dx) < 150 && e.x > G.cam + 26 && e.x < G.cam + VW - 26) { e.s = 1; e.k = 0; } }
      else { e.k = (e.k || 0) + 1; const c = e.k % 130; if (on && c < 90 && c % 18 === 9) Snd.play('wash'); if (c === 104) { for (let i = 0; i < 4; i++) { const T = 40 + i * 6, tx = clamp(dx, -200, 200) + (i - 1.5) * 22; G.es.push({ k: 'bean', cut: 1, x: e.x + e.dir * 12, y: e.y - 18, vx: tx / T, vy: -2.6 - i * .25, g: .135, t: 0 }); } Snd.play('throw'); }
        if (Math.abs(dx) < 34 && c > 20 && c < 90 && !e.jumped) { e.jumped = 1; e.hop = 40; e.vx = -e.dir * 1.8; e.vy = -3.6; e.on = false; } if (Math.abs(dx) > 185) e.s = 0; }
      grav(e);
    },
    draw(g, e, w) { const c = (e.k || 0) % 130; spr(g, S.azuki(e.hop || !e.s ? 3 + (e.t >> 3) % 2 : c > 94 && c < 116 ? 2 : (e.t >> 3) % 2), e.x, e.y, e.dir < 0, w); }
  },
  // 濡れ女: とぐろで道をふさぎ、首を伸ばして噛みつく。のびきった所が斬りどき
  nure: {
    hp: 11, score: 700, heavy: true, head(e) { const b = [e.x + e.dir * 8, e.y - 50 + Math.sin(e.t / 22) * 3], q = e.s ? e.k : 0; if (!e.s) return b; if (q < 34) { const u = q / 34; return [b[0] - e.dir * 13 * u, b[1] - 5 * u]; } const u = q < 46 ? (q - 34) / 12 : q < 62 ? 1 : Math.max(0, 1 - (q - 62) / 30); return [b[0] + (e.tx - b[0]) * u, b[1] + (e.ty - b[1]) * u]; },
    box(e) { const [hx, hy] = this.head(e), x0 = Math.min(e.x - 14, hx - 9), x1 = Math.max(e.x + 14, hx + 9); return { x: x0, y: Math.min(hy - 9, e.y - 40), w: x1 - x0, h: e.y - Math.min(hy - 9, e.y - 40) }; },
    touch(e) { const [hx, hy] = this.head(e); return [{ x: e.x - 11, y: e.y - 26, w: 22, h: 26 }, { x: hx - 7, y: hy - 7, w: 15, h: 17 }]; },
    step(e, dx, on, p) {
      if (e.s) { e.k++; if (e.k === 33) { const bx = e.x + e.dir * 8, d = clamp(p.x - bx, -86, 86); e.tx = bx + d; e.ty = clamp(p.y - 16, e.y - 84, e.y - 22); Snd.play('hiss'); } if (e.k > 92) { e.s = 0; e.cd = 70 + R0() * 50; } }
      else { e.dir = Math.sign(dx) || 1; const nx = e.x + e.dir * (on ? .4 : 1.1); if (Math.abs(dx) > 62 && (!inPit(nx + e.dir * 14) || !on)) e.x = nx; if (on && e.cd <= 0 && Math.abs(dx) < 118) { e.s = 1; e.k = 0; } }
      grav(e);
    },
    draw(g, e, w) {
      const [hx, hy] = this.head(e), d = e.dir, seg = (x, y, r) => spr(g, S.scale(Math.max(2, Math.round(r * 2) / 2)), x, y, false, w);
      for (let i = 20; i >= 0; i--) { const u = i / 20; seg(e.x - d * (14 + u * 58), e.y - 2 - (1 - u) * 4.5 - Math.max(0, Math.sin(u * 9 - e.t / 13)) * 5 * (1 - u * .4), 7 * (1 - u * .85)); }
      for (let i = 0; i < 26; i++) { const a = i / 26 * 12.56 + 1, k = 1 - i / 26 * .25; seg(e.x + Math.cos(a) * 14 * k, e.y - 8 - i / 26 * 13 + Math.sin(a) * 2.6, 7.6); }
      const x0 = e.x, y0 = e.y - 22, cx = e.x - d * 15, cy = Math.min(y0, hy) - 6; for (let i = 0; i <= 18; i++) { const u = i / 18, v = 1 - u; seg(v * v * x0 + 2 * u * v * cx + u * u * (hx - d * 5), v * v * y0 + 2 * u * v * cy + u * u * (hy + 8), 7 - u * 2.4); }
      spr(g, S.nure(e.s && e.k > 30 && e.k < 64 ? 1 : 0), hx, hy, d < 0, w);
    }
  },
  // 船幽霊: 水から現れ、柄杓で水をかける。いる間は、乗っている舟が沈んでいく
  funa: {
    hp: 4, score: 400, air: true, box: e => ({ x: e.x - 11, y: e.y - 26, w: 24, h: 44 }),
    step(e, dx, on, p) {
      const z = st.pits.find(([a, b]) => e.x > a - 30 && e.x < b + 30) || [e.x - 60, e.x + 60]; e.dir = Math.sign(dx) || 1; if (e.t === 2) { fx('splash', e.x, GY + 14, { life: 24 }); }
      e.y += (GY - 30 + Math.sin(e.t / 26) * 6 - e.y) * .03; if (e.s) { e.s++; if (e.s === 34) { const T = 46, tx = clamp(dx, -170, 170); G.es.push({ k: 'water', cut: 1, x: e.x + e.dir * 20, y: e.y - 8, vx: (tx - e.dir * 20) / T, vy: (p.y - 18 - e.y + 8 - .06 * T * T) / T, g: .12, t: 0 }); } if (e.s > 54) { e.s = 0; e.cd = 90 + R0() * 60; } }
      else { const want = clamp(p.x + (e.x > p.x ? 74 : -74), z[0] + 8, z[1] - 8); e.x += clamp((want - e.x) * .02, -.6, .6); if (on && e.cd <= 0 && e.t > 60) e.s = 1; }
    },
    draw(g, e, w) { if (!w) { g.save(); g.globalCompositeOperation = 'lighter'; blit(g, S.glow(30, '#5c9c90'), e.x - 30, e.y - 34); g.restore(); g.globalAlpha = .9; } spr(g, S.funa(e.s > 22 && e.s < 46 ? 1 : 0, (e.t >> 3) % 4), e.x, e.y, e.dir < 0, w); g.globalAlpha = 1; }
  }
};
// 舟: 船幽霊がそばにいて、猫が乗っていると沈む。離れるか、退治すると浮く
function stepBoats() {
  const p = G.pl; for (const b of st.platforms) { if (!b.boat || b.sink === undefined) continue; const ride = p.on && p.x > b.x - 6 && p.x < b.x + b.w + 6 && Math.abs(p.y - (b.y + boatY(b))) < 5, by = G.en.some(e => e.type === 'funa' && Math.abs(e.x - b.x - b.w / 2) < 150);
    b.sink = clamp(b.sink + (ride && by ? .055 : -.12), 0, 15); if (ride && by && G.t % 40 === 0) fx('splash', b.x + R0() * b.w, GY + 14, { life: 16 }); }
}

/* ---------- 海坊主 ---------- */
const UMI_HP = 170;
function umiStart() { const cx = st.bossX + VW / 2; G.boss = { kind: 'umi', x: cx, y: 300, hp: UMI_HP, max: UMI_HP, s: 'rise', t: 0, n: 0, c: 0, flash: 0, rage: 0, h: [{ x: cx, y: -80, t: 0 }, { x: cx, y: -80, t: 0 }] }; Snd.play('umiRoar'); }
const umiFront = B => B.s === 'press' && B.t > 0 && !B.dying;
function umiStep() {
  const B = G.boss, p = G.pl, a0 = st.bossX, cx = a0 + VW / 2, q = B.rage ? .75 : 1, T = n => Math.round(n * q); B.t++; if (B.flash) B.flash--;
  const ease = (x, y, k = .06) => { B.x += (x - B.x) * k; B.y += (y - B.y) * k; }, sea = (n, w = 120) => { for (let i = 0; i < n; i++) fx('splash', B.x + (R0() - .5) * w, GY - 18 + R0() * 10, { life: 22 }); };
  if (B.dying) { B.dying++; if (B.dying % 10 === 0 && B.dying < 170) { boom(B.x + (R0() - .5) * 90, B.y + (R0() - .5) * 80, 2); sea(2); Snd.play('boom'); G.shake = 8; } if (B.dying > 50) B.y += 1.1; if (B.dying === 200) stageClear(); return; }
  const idle = () => ease(cx + Math.sin(G.t / 70) * 62, 78 + Math.sin(G.t / 30) * 5), done = () => { B.s = 'idle'; B.t = 0; B.c = 0; };
  if (B.s === 'rise') { ease(cx, B.t < 60 ? 190 : 78, .028); G.shake = Math.max(G.shake, B.t < 130 ? 2 : 0); if (B.t % 12 === 0 && B.t < 130) sea(2, 170); if (B.t === 118) { Snd.play('umiRoar'); G.shake = 10; } if (B.t === 126) showCard(st.bossName); if (B.t > 170) done(); return; }
  if (!B.rage && B.hp < UMI_HP / 2) kaeru(B); if (B.s === 'change') return kaeStep(B, idle); teMove(B, p); if (B.s === 'te') return teStep(B, p, idle, done); if (B.s === 'sui') return suiStep(B, p, cx, done);
  if (B.s === 'roar') { idle(); G.shake = 4; if (B.t % 10 === 0) sea(2, 200); if (B.t > 60) done(); }
  else if (B.s === 'idle') { idle(); if (B.t > T(66)) { const o = B.rage ? ['te', 'press', 'sui', 'geyser', 'te', 'surge'] : ['spit', 'surge', 'press', 'geyser']; B.s = o[B.n++ % o.length]; B.t = 0; B.c = 0; B.a = p.x < cx ? 1 : -1; } }
  else if (B.s === 'spit') { // 水の玉を弓なりに吐く
    idle(); const N = B.rage ? 6 : 4; if (B.t >= 34 && (B.t - 34) % T(20) === 0 && B.c < N) { B.c++; const F = 58, x = B.x, y = B.y + 34, tx = p.x + (R0() - .5) * 40; G.es.push({ k: 'water', cut: 1, x, y, vx: (tx - x) / F, vy: (p.y - 14 - y - .04 * F * F) / F, g: .08, t: 0 }); Snd.play('umiSpit', B.x); } if (B.t > 34 + N * T(20) + 40) done(); }
  else if (B.s === 'surge') { // 片側へ寄って沈み、大波を起こす
    const sd = B.a; ease(cx + sd * 130, B.t < 64 ? 128 : 84, .06); if (B.t < 64) { G.shake = Math.max(G.shake, 1); if (B.t % 8 === 0) sea(1, 90); }
    if (B.t === 64 || B.rage && B.t === 150) { const s = B.t === 64 ? sd : -sd; G.es.push({ k: 'surge', keep: 1, x: s > 0 ? a0 + VW + 16 : a0 - 16, y: GY, vx: -s * (B.rage ? 2.7 : 2.3), vy: 0, t: 0 }); Snd.play('wave'); } if (B.t > (B.rage ? 300 : 210)) done(); }
  else if (B.s === 'press') { // 真上へのびあがり、のしかかる。伏せている間が攻めどき
    const up = T(64), lock = up - 20, down = up + 9, hold = down + T(74); if (B.t < up) { if (B.t < lock) B.px = p.x; B.x += (B.px - B.x) * .12; B.y += (34 - B.y) * .1; }
    else if (B.t < down) { B.y += (GY - 46 - B.y) * .42; if (B.t === down - 1) { B.y = GY - 46; G.shake = 12; Snd.play('slam'); Snd.play('wave'); for (let i = -3; i <= 3; i++) fx('splash', B.x + i * 14, GY - 6, { life: 26 }); } if (!p.dead && hitBox(pbox(), { x: B.x - 30, y: B.y - 30, w: 60, h: 80 })) hurt(); }
    else if (B.t > hold) { ease(B.x, 78, .07); if (B.t > hold + 40) { if (B.rage && !B.c) { B.c = 1; B.t = 0; } else done(); } } }
  else if (B.s === 'geyser') { // 足元から潮の柱
    idle(); const N = B.rage ? 6 : 4, gap = T(30); if (B.t >= 20 && (B.t - 20) % gap === 0 && B.c < N) { const x = clamp(p.x + (B.c % 2 ? p.vx * 26 : 0), a0 + 14, a0 + VW - 14); B.c++; G.es.push({ k: 'geyser', keep: 1, x, y: GY, vx: 0, vy: 0, t: 0 }); } if (B.t > 20 + N * gap + 90) done(); }
}
// 海坊主の技のうち、地面を進む大波と潮の柱。戻り値が false なら消える
const SPOUT = {
  surge(s, pb) { if (hitBox(pb, { x: s.x - 11, y: GY - 25, w: 22, h: 25 })) hurt(); return s.x > G.cam - 40 && s.x < G.cam + VW + 40; },
  geyser(s, pb) { if (s.t === 44) Snd.play('wave'); if (s.t > 46 && s.t < 74 && hitBox(pb, { x: s.x - 9, y: GY - 96, w: 18, h: 96 })) hurt(); return s.t < 84; }
};
function drawSpout(g, s) {
  const R = pen(g); if (s.k === 'surge') { const d = Math.sign(s.vx); for (let i = -26; i < 20; i += H) { const u = i / 20, h = Math.max(0, u > .2 ? 32 * (1 - ((u - .2) / .8) ** 2) : 32 * Math.max(0, 1 + (u - .2) / 1.5) ** 1.6) + Math.sin(i * .9 + s.t * .4) * 1.4, x = s.x + i * d; if (h <= 0) continue; R(x, GY - h, H, h + 2, '#1f4c58'); R(x, GY - h, H, h * .66, '#3c7c84'); R(x, GY - h, H, h * .3, '#84bcb8'); R(x, GY - h, H, 2 + (Math.round(i * 2) % 5) * .6, '#eefaf0'); if (Math.round(i * 2) % 7 === 0) R(x, GY - h * .6, H, h * .3, '#a8d4cc'); } for (let i = 0; i < 9; i++) { const a = i * 1.7 + s.t * .2; R(s.x + d * (10 + Math.cos(a) * 8), GY - 30 + Math.sin(a) * 7, 1.5, 1.5, '#ffffff'); } }
  else if (s.t < 46) { for (let i = 0; i < 7; i++) { const u = (s.t / 20 + i * .37) % 1; R(s.x - 8 + (i * 5) % 16, GY - u * 8, 1.5, 1.5, u < .6 ? '#d8f4f0' : '#84bcb8'); } R(s.x - 9, GY, 18, 1.5, (s.t >> 2) % 2 ? '#ffffff' : '#ff5040'); }
  else { const k = s.t < 52 ? (s.t - 46) / 6 : s.t > 72 ? Math.max(0, 1 - (s.t - 72) / 12) : 1, h = 96 * k; for (let y = 0; y < h; y += H) { const w = 7 + Math.sin(y * .3 + s.t * .7) * 1.6 + (y > h - 12 ? (y - h + 12) * .5 : 0); R(s.x - w, GY - y, w * 2, H, '#3c7c84'); R(s.x - w * .6, GY - y, w * 1.1, H, '#84bcb8'); if (Math.round(y * 2 + s.t * 3) % 9 < 4) R(s.x - w * .3, GY - y, w * .5, H, '#eefaf0'); } for (let i = 0; i < 12; i++) R(s.x - 13 + (i * 7 + s.t * 2) % 26, GY - h - 4 + (i * 5) % 9, 1.5, 1.5, '#ffffff'); }
}
function drawUmi(g, front) {
  const B = G.boss, up = umiFront(B); if (up !== front) return; const m = B.s === 'spit' && B.t > 24 ? 2 : B.rage || B.s === 'roar' || B.s === 'rise' && B.t > 112 ? 1 : B.s === 'press' && B.t > 40 ? 2 : 0;
  g.save(); if (front) { g.beginPath(); g.rect(G.cam - 20, -40, VW + 40, GY + 44); g.clip(); if (B.t < 64) { const w = 32 + (B.t % 8 < 4 ? 4 : 0); g.fillStyle = 'rgba(8,14,20,.6)'; g.fillRect(B.x - w, GY + 1, w * 2, 3); g.fillStyle = '#ff5040'; g.fillRect(B.x - w, GY + .5, w * 2, 1); } }
  spr(g, S.umi(m), B.x, B.y, false, B.flash > 2); g.restore();
  if (front) return; const R = pen(g); // 腰から下は水の中
  g.save(); g.beginPath(); for (let x = -20; x < VW + 20; x += 4) g.rect(G.cam + x, GY - 26 + Math.sin(x * .13 + G.t / 16) * 1.5, 4, 40); g.clip(); g.translate(snap(G.cam), 0); g.globalAlpha = .84; st.sea(g, G.cam); g.restore();
  for (let y = 0; y < 14; y++) { const Y = GY - 32 + y * 2.4, w = 74 + y * 4; for (let i = 0; i < 9; i++) { const x = B.x - w + ((i * 41 + y * 23 + G.t * (y % 2 ? .5 : -.4)) % (w * 2) + w * 2) % (w * 2); R(x, Y + Math.sin(G.t / 14 + i) * .6, 6 + (i * 5) % 11, y < 3 ? 1 : H, y < 4 ? '#c4dcd0' : '#5c9490'); } }
}
