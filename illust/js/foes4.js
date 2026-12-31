// 作り込み2回目の追加分: 釣瓶落とし、化け草履、栄螺鬼、磯撫で、暴れ大八車、寄せる大波、続け斬り、武運(点の倍率)
/* ---------- 新しい妖怪 ---------- guard が立っている間は、焙烙玉しか効かない。at は決まった場所に出る時の用意 */
FOES.tsurube = {
  // 釣瓶落とし: 柳の上に潜み、真下を通ると落ちてくる。地面に落ちた後は目を回していて、攻撃が2倍きく
  hp: 7, score: 450, air: true, heavy: true, UP: 100, box: e => ({ x: e.x - 19, y: e.y - 40, w: 38, h: 40 }), at(e) { e.y = 118; e.tree = 1; }, touch: e => e.s !== 2 ? [] : [{ x: e.x - 14, y: e.y - 36, w: 28, h: 34 }],
  step(e, dx, on, p) {
    if (!e.met) { e.met = 1; e.k = 0; if (e.y >= GY) { e.y = -6; e.x = clamp(p.x + (e.dir < 0 ? 96 : -96), G.cam + 40, G.cam + VW - 40); } }
    e.k++; e.soft = e.s === 3; const U = e.tree ? 128 : this.UP; if (e.s !== 3) e.dir = Math.sign(dx) || 1;
    if (e.s === 0) { e.y += (U + Math.sin(e.t / 26) * 3 - e.y) * .06; if (G.wave && e.cd <= 0 && Math.abs(dx) > 8) e.x += Math.sign(dx) * .8; if (on && e.cd <= 0 && Math.abs(dx) < 26 && p.y > e.y + 6 && !p.dead) { e.s = 1; e.k = 0; } }
    else if (e.s === 1) { e.y += (U - 9 - e.y) * .1; if (e.k % 3 === 0) fx('petal', e.x + (R0() - .5) * 50, 40 + R0() * 40, { vx: (R0() - .5) * .6, vy: 1.4 + R0(), c: R0() < .5 ? '#5c9c70' : '#9cc88c', life: 70 }); if (e.k > 46) { e.s = 2; e.k = 0; e.vy = 1; } }
    else if (e.s === 2) { e.vy = Math.min(e.vy + .5, 8.5); const y1 = e.y + e.vy, f = floorAt(e.x, e.y, y1, false, 0); if (f !== null || y1 > GY) { e.y = f ?? GY; e.s = 3; e.k = 0; G.shake = Math.max(G.shake, 7); Snd.play('slam'); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) fx('spark', e.x + d * 12, e.y - 2, { vx: d * R0() * 4, vy: -R0() * 3, life: 20 }); fx('dust', e.x, e.y, { life: 16 }); } else e.y = y1; }
    else if (e.s === 3) { if (e.k > 84) { e.s = 4; e.k = 0; } }
    else { e.y -= 1.7; if (e.y <= U) { e.s = 0; e.cd = 60 + R0() * 40; } }
  },
  draw(g, e, w) {
    const R = pen(g), sx = e.s === 1 ? (e.k % 4 < 2 ? 1 : -1) : 0, b = e.s === 3 ? Math.max(0, 1 - e.k / 14) * Math.abs(Math.sin(e.k * .5)) * 7 : 0; if (!w) for (let y = e.tree ? 74 : -10; y < e.y - 38 - b; y += 2) { const x = e.x + sx + Math.sin(y * .7) * .5; R(x - 1, y, 2.5, 2, '#2c2418'); R(x - .5, y, 1, 1, '#a08c58'); }
    if (e.s === 1 && !w) { g.fillStyle = 'rgba(12,8,20,.5)'; g.fillRect(snap(e.x - 22), GY + 1, 44, 3); g.fillStyle = '#ff5040'; g.fillRect(snap(e.x - 19), GY + .5, 38, 1); }
    spr(g, S.tsurube(e.s === 0 || e.s === 4 ? 0 : e.s === 3 ? 2 : 1), e.x + sx, e.y - b, e.dir < 0, w); if (e.s === 3 && !w) stars(g, e.x, e.y - 50);
  }
};
FOES.zori = {
  // 化け草履: 群れで走り抜け、時々跳ねる。一太刀で倒れるので、続けて斬ると連斬になる
  hp: 1, score: 100, box: e => ({ x: e.x - 9, y: e.y - 27, w: 18, h: 27 }),
  step(e, dx, on, p) {
    if (!e.met) { e.met = 1; e.sp = 1.35 + R0() * .5; e.hc = 20 + R0() * 40; e.dir = Math.sign(dx) || 1; } if (dx * e.dir < -70) e.dir = -e.dir;
    const nx = e.x + e.dir * e.sp * (e.big && !e.on ? 1.5 : 1); if (e.on && inPit(nx + e.dir * 8) && on) { const z = pitsNow().find(([a, b]) => nx + e.dir * 8 > a && nx + e.dir * 8 < b); if (z && z[1] - z[0] < 70) { e.vy = -4.6; e.on = false; e.big = 1; e.x = nx; } else e.dir = -e.dir; }
    else { e.x = nx; if (e.on) { e.big = 0; if (--e.hc < 0) { e.hc = 36 + R0() * 50; e.vy = -3.4; e.on = false; } } } grav(e);
  },
  draw(g, e, w) { spr(g, S.zori(e.on ? (e.t >> 2) % 4 : 4), e.x, e.y, e.dir < 0, w); }
};
FOES.sazae = {
  // 栄螺鬼: 近づくか斬られると、ふたを閉じて何も通さない。あけて泡を吐いた後が斬りどき
  hp: 8, score: 500, heavy: true, box: e => ({ x: e.x - 20, y: e.y - (e.s === 1 ? 44 : 52), w: 40, h: e.s === 1 ? 44 : 52 }), touch: e => e.s === 3 ? [] : [{ x: e.x - 15, y: e.y - 40, w: 30, h: 38 }],
  step(e, dx, on, p) {
    e.k = (e.k || 0) + 1; e.guard = e.s === 1; e.soft = e.s === 3; const go = n => { e.s = n; e.k = 0; };
    if (!e.s) { e.dir = Math.sign(dx) || 1; const nx = e.x + e.dir * (on ? .55 : 1.1); if (Math.abs(dx) > 50 && (!inPit(nx + e.dir * 12) || !on)) e.x = nx; if (on && (e.flash === 4 || e.cd <= 0 && Math.abs(dx) < 120)) { go(1); e.guard = true; } }
    else if (e.s === 1) { if (e.k > 74) { go(2); e.dir = Math.sign(dx) || 1; for (const [a, b] of [[1.6, -.75], [1.9, 0]]) G.es.push({ k: 'awa', cut: 1, x: e.x + e.dir * 16, y: e.y - 26, vx: e.dir * a, vy: b, t: 0 }); fx('dust', e.x, e.y, { life: 14 }); } }
    else if (e.s === 2) { if (e.k > 22) go(3); } else if (e.k > 88) { go(0); e.cd = 70 + R0() * 40; }
    grav(e);
  },
  draw(g, e, w) { const sh = e.s === 1 && e.k > 54 ? (e.k % 4 < 2 ? 1 : -1) : 0; spr(g, S.sazae(e.s, e.s ? 0 : (e.t >> 3) % 4), e.x + sh, e.y, e.dir < 0, w); if (e.s === 3 && !w) stars(g, e.x - e.dir * 3, e.y - 62); }
};
FOES.isonade = {
  // 磯撫で: 背びれだけを見せて泳ぎ、泡を立ててから水の上へ躍り出る。斬れるのは跳んでいる間だけ
  hp: 3, score: 350, air: true, box: e => e.s === 2 ? { x: e.x - 24, y: e.y - 11, w: 48, h: 22 } : { x: e.x - 8, y: GY + 60, w: 16, h: 6 }, at(e) { e.y = GY + 22; const z = st.pits.find(([a, b]) => e.x > a && e.x < b); e.z = [z[0] + 20, z[1] - 20]; e.cd = 40; },
  step(e, dx, on, p) {
    e.k = (e.k || 0) + 1; const z = e.z;
    if (!e.s) { if (e.x >= z[1]) e.dir = -1; if (e.x <= z[0]) e.dir = 1; e.x = clamp(e.x + e.dir * .8, ...z); e.y = GY + 22; if (on && e.cd <= 0 && Math.abs(dx) < 130 && !p.dead) { e.s = 1; e.k = 0; e.dir = Math.sign(clamp(p.x, ...z) - e.x) || 1; } }
    else if (e.s === 1) { if (e.k > 50) { e.s = 2; e.k = 0; e.vy = -5.3; e.vx = clamp((clamp(p.x + p.vx * 20, ...z) - e.x) / 34, -2, 2); if (Math.abs(e.vx) < .5) e.vx = e.dir * .5; e.dir = Math.sign(e.vx); e.y = GY + 14; fx('splash', e.x, GY + 14, { life: 24 }); } }
    else { e.x = clamp(e.x + e.vx, ...z); e.vy += .17; e.y += e.vy; if (e.y > GY + 18) { fx('splash', e.x, GY + 14, { life: 24 }); Snd.play('waterEnd', e.x); e.s = 0; e.cd = 80 + R0() * 60; } }
  },
  draw(g, e, w) {
    if (e.s === 2) { g.save(); g.translate(snap(e.x), snap(e.y)); g.scale(e.dir, 1); g.rotate(clamp(Math.atan2(e.vy, Math.abs(e.vx) + 1.6), -1.1, 1.1)); spr(g, S.isonade(e.k > 8 && e.k < 46 ? 1 : 0), 0, 0, false, w); g.restore(); return; }
    const R = pen(g); for (let i = 0; i < 9; i += H) { const h = 9 * (1 - i / 9) ** .7; R(e.x + e.dir * (3 - i), GY + 15 - h, H, h, i < 1 ? '#8cb0ac' : '#3c5458'); } R(e.x - 9, GY + 14.5, 18, 1, '#d8f0e0'); if (e.s === 1) for (let i = 0; i < 6; i++) { const u = (e.k / 14 + i * .3) % 1; R(e.x - 10 + (i * 7) % 20, GY + 15 - u * 10, 2, 2, '#e8fff4'); }
  }
};
SPOUT.awa = (s, pb) => { s.vx *= .994; s.y += Math.sin(s.t / 14) * .35; if (hitBox(pb, { x: s.x - 5, y: s.y - 5, w: 10, h: 10 }) && G.pl.inv <= 0 && !G.pl.dead) { hurt(); return false; } if (s.t > 130 || s.y > GY - 2) { Snd.play('awaEnd', s.x); for (let i = 0; i < 4; i++) fx('petal', s.x, s.y, { vx: (R0() - .5) * 2, vy: (R0() - .5) * 2, c: '#d8f4ec', life: 10 }); return false; } return s.x > G.cam - 20 && s.x < G.cam + VW + 20; };
const DRAWS = { awa: (g, s) => spr(g, S.awa((s.t >> 3) % 2), s.x, s.y) };

/* ---------- 仕掛け ---------- st.haz = [[カメラの位置, 'cart' か 'tide']]。先に知らせてから来る */
const WARN = 84;
function stepHaz() {
  const p = G.pl; while (G.hzI < st.haz.length && st.haz[G.hzI][0] <= G.cam) { if (G.wave || G.boss) break; if (G.lay || G.cy) { G.hzI++; continue; } G.hz.push({ k: st.haz[G.hzI++][1], t: 0 }); }
  if (G.lay) G.hz = []; for (const h of [...G.hz]) { h.t++;
    if (h.t < WARN) { if (h.t % 20 === 4) Snd.play(h.k === 'cart' ? 'cartWarn' : 'tideWarn', G.cam + VW); if (h.t % 6 === 0) G.shake = Math.max(G.shake, 2); continue; }
    if (h.k === 'tide') { G.hz = G.hz.filter(o => o !== h); G.es.push({ k: 'surge', keep: 1, x: G.cam + VW + 20, y: GY, vx: -2.4, vy: 0, t: 0 }); Snd.play('wave'); continue; }
    if (h.t === WARN) Object.assign(h, { x: G.cam + VW + 50, y: GY, vy: 0, hp: 9, flash: 0 }); if (h.flash) h.flash--; h.x -= 3.1; if (h.t % 9 === 0) Snd.play('cartRoll', h.x); if (h.t % 5 === 0 && h.y === GY) fx('dust', h.x + 14, GY, { life: 14 }); if (inPit(h.x) || h.y > GY) { h.vy += .3; h.y += h.vy; if (h.y > GY + 30) { fx('splash', h.x, GY + 14, { life: 24 }); h.hp = -1; } }
    const b = { x: h.x - 26, y: h.y - 34, w: 54, h: 34 }; for (const o of targets()) if (o.ref !== h && o.ref !== G.boss && !(h.set = h.set || new Set()).has(o.ref) && hitBox(b, o.box)) { h.set.add(o.ref); o.hit(8, -1); }
    if (!p.dead && hitBox(pbox(), { x: b.x + 6, y: b.y + 8, w: b.w - 12, h: b.h - 8 })) hurt(); if (h.x < G.cam - 60 || h.hp < 0) G.hz = G.hz.filter(o => o !== h); }
}
const cartTargets = () => G.hz.filter(h => h.k === 'cart' && h.hp > 0).map(h => ({ ref: h, box: { x: h.x - 28, y: h.y - 50, w: 58, h: 50 }, hit: d => { h.hp -= d; h.flash = 5; Snd.play('hit'); if (h.hp <= 0) { G.hz = G.hz.filter(o => o !== h); addScore(500); G.shake = 9; Snd.play('boom'); Snd.play('cartBreak', h.x); fx('msg', h.x, h.y - 56, { s: 500 * G.mul, vy: -.35, life: 40, size: 22 }); boom(h.x, h.y - 20, 1.6); for (let i = 0; i < 16; i++) fx('wood', h.x, h.y - 20, { vx: (R0() - .5) * 7, vy: -1 - R0() * 5, life: 36 }); for (let i = 0; i < 5; i++) G.coins.push({ x: h.x + (i - 2) * 12, y: h.y - 30, vy: -3 - R0() * 2, loose: 1 }); G.coinAll += 5; } } }));
function drawHaz(g) { for (const h of G.hz) if (h.t > WARN) spr(g, S.daihachi((h.t >> 1) % 4), h.x, h.y - (h.t % 8 < 2 ? 1 : 0), true, h.flash > 2); }
function hudHaz(g) { for (const h of G.hz) if (h.t < WARN && (h.t >> 3) % 2 === 0) { text(g, h.k === 'cart' ? '暴れ車だ' : '大波が来る', VW - 22, 128 - View.cy, { a: 1, size: 34, c: '#ffd0a0', o: '#7a1c24', font: 'EdoFude' }); const R = pen(g), y = 137 - View.cy; for (let i = 0; i < 14; i += H) { const w = i * .9; R(VW - 18 + i, y - w / 2 - 1, H, w + 2, INK); R(VW - 18 + i, y - w / 2, H, w, '#ff5a40'); } } }

/* ---------- 武運 ---------- 倒れずに討ち続けるほど上がる、点の倍率。傷を負うと少し下がり、倒れると1に戻る */
const LUCK = 9, MULMAX = 5;
function addScore(v) { G.score += v * G.mul; }
function luck(n) { const m = G.mul; G.luck = clamp(G.luck + n, 0, LUCK * (MULMAX - 1)); G.mul = 1 + Math.floor(G.luck / LUCK); if (G.mul > m) { G.mulT = 60; Snd.play('luck'); fx('msg', G.pl.x, G.pl.y - 50, { s: '武運 ×' + G.mul, vy: -.4, life: 60 }); } else if (G.mul < m) G.mulT = 0; }
// 背の低いスマホ画面では、右上の一休みのボタンの分だけ、点を左へ寄せる
const hudR = () => G.state === 'play' && document.body.classList.contains('low') && isTouch() ? 25 : 0;
function hudLuck(g) {
  if (G.mulT > 0) G.mulT--; const x = VW - 58 - hudR(), C = ['#cfe0f8', '#a8f0c0', '#ffe070', '#ffb060', '#ff8a70'][G.mul - 1]; text(g, '武運 ×' + G.mul, x, G.mulT > 50 ? 0 : 2, { a: 1, size: G.mulT > 50 ? 30 : 24, c: C }); const q = G.mul >= MULMAX ? 1 : G.luck % LUCK / LUCK, R = pen(g); R(x - 37, 17, 36, 3, INK); R(x - 36.5, 17.5, 35, 2, '#3c2c50'); R(x - 36.5, 17.5, 35 * q, 2, C);
}

/* ---------- 続け斬り ---------- 当て続けると、斬り下ろし、斬り上げ、大きく踏み込む止めの一太刀の順に変わる */
function chainStart(p) { p.chain = p.struckAny && G.time - p.lastSl < 40 ? (p.chain + 1) % 3 : 0; p.lastSl = G.time; p.struckAny = false; }
function chainHit(p, o) {
  p.struckAny = true; const big = p.chain === 2, x = o.box.x + o.box.w / 2, y = clamp(p.y - 20, o.box.y, o.box.y + o.box.h); G.stop = big ? 7 : 4; if (big) { G.shake = Math.max(G.shake, 5); Snd.play('zan', x); const e = o.ref; if (e.type && !FOES[e.type].heavy && !FOES[e.type].air && !e.gone) e.x += p.dir * 6; }
  fx('cut', x, y, { life: big ? 15 : 9, big, flip: p.chain === 1 }); for (let i = 0; i < (big ? 9 : 4); i++) fx('sumi', x, y, { vx: p.dir * (1 + R0() * 3), vy: (R0() - .65) * 4, life: 22, r: 1 + R0() * (big ? 2 : 1.2) });
}

/* ---------- 遠くの気配 ---------- 江戸の夜空の花火と、川を流れる灯籠 */
function backLife(g, cam) {
  if (!st.houses || G.red > .05) return; const R = pen(g), C = [['#ff9070', '#ffe0a0'], ['#90c8ff', '#f0f8ff'], ['#ffa0d0', '#fff0c0']];
  for (let i = 0; i < 2; i++) { const T = G.t + i * 170 + 60, n = T / 340 | 0, t = T % 340, x = (((n * 137 + i * 190) % 330) + 30 - cam * .1 % 60 + 60) % 360, y = 44 + (n * 53 + i * 31) % 34, c = C[(n + i) % 3]; if (t < 40) { const u = t / 40; R(x, 150 - (150 - y) * u, H, 5, c[1]); continue; } const k = (t - 40) / 80; if (k > 1) continue; g.globalAlpha = (1 - k) * .85; for (let j = 0; j < 40; j++) { const a = j / (j < 24 ? 24 : 16) * 6.283, q = (j < 24 ? 25 : 13) * (1 - (1 - k) ** 3); if (k > .6 && (j + (G.t >> 2)) % 3 === 0) continue; R(x + Math.cos(a) * q, y + Math.sin(a) * q + k * k * 9, k < .5 ? 1 : H, k < .5 ? 1 : 1.5, c[j < 24 ? 0 : 1]); } g.globalAlpha = 1; }
}
function drawToro(g, cam) {
  if (!st.sea) return; const R = pen(g); for (const [a, b] of st.pits) for (let i = 0; i < (b - a) / 60; i++) { const L = b - a - 16, x = a + 8 + ((i * 71 + G.t * .12) % L), y = GY + 13 + Math.sin(G.t / 26 + i * 2) * .8; if (x < cam - 20 || x > cam + VW + 20) continue; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6 + Math.sin(G.t / 9 + i) * .1; blit(g, S.glow(12, '#c8641c'), x - 12, y - 16); g.restore(); R(x - 4, y - 8, 8, 8, INK); R(x - 3.5, y - 7.5, 7, 7, '#ffcf78'); R(x - 2, y - 6, 3, 4, '#fff2c0'); R(x - H, y - 7.5, H, 7, '#8a5030'); R(x - 5, y, 10, 1.5, '#5c3c28'); R(x - 3, y + 2.5, 6, 1, '#d8904c'); }
}

/* ---------- 猫の声 ---------- 倒れた時の悲しい「にゃー」と、復活した時の「復活にゃあー」 */
function catDown(p) { loseCats(p); Snd.meow('down', p.who); fx('msg', p.x, Math.min(p.y, GY) - 46, { s: 'にゃー…', vy: -.25, life: 80, size: 30 }); }
function catBack(p) {
  Snd.meow('revive', p.who); fx('msg', p.x, RY() - 74, { s: '復活にゃあー', vy: -.16, life: 105, size: 34 });
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, v = i % 2 ? 2.2 : 1.3; fx('petal', p.x, p.y - 18, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - .5, c: ['#ffb8d0', '#fff0c0', '#ffffff'][i % 3], life: 34 }); }
}
