// 進行、動き、当たり判定、描画
const G = { state: 'boot', t: 0, sel: 0, best: 0, auto: false };
const K = { left: 0, right: 0, up: 0, down: 0, jump: 0, fire: 0, bomb: 0, sp: 0, start: 0 }, P = {};
let prev = {}, ART = {}, st = STAGE1;
const hitBox = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const R0 = () => Math.random(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// 幕の切り替え。背景は一度描いたら取っておく
function setStage(i) {
  G.stage = i; st = STAGES[i]; 
}
function newGame(who, stage = G.start || 0, keep = null) {
  const C = CATS[who]; setStage(stage);
  G.pl = { who, C, x: 96, y: GY, vx: 0, vy: 0, dir: 1, on: true, hp: C.hp, lives: 3, bombs: C.bombs, gun: 0, gk: 'gun', cd: 0, arm: 'none', at: 0, inv: 0, hurt: 0, dead: 0, anim: 0, crouch: false, drop: 0, safe: 96, melee: false, ...(keep && { lives: keep.lives, bombs: Math.max(C.bombs, keep.bombs), gun: keep.gun, gk: keep.gk }) };
  Object.assign(G, { state: 'play', cam: 0, en: [], shots: [], es: [], fx: [], items: [], boss: null, wave: null, waveI: 0, spI: 0, t: 0, score: keep ? G.score : 0, base: keep ? G.score : 0, falls: 0, ki: 0, kiT: 0, ks: null, ou: null, ouN: 0, held: 0, got: [], cuts: 0, hurts: 0, luck: 0, mul: 1, mulT: 0, hz: [], hzI: 0, red: 0, saved: 0, kills: 0, go: 0, shake: 0, stop: 0, intro: 200, clearT: 0, time: 0 });
  const roof = x => { let y = GY; for (const p of st.platforms) if (!p.lay && x > p.x && x < p.x + p.w) y = Math.min(y, p.y); return y; };
  G.caps = st.captives.map(([x, y, item, v, ori]) => ({ cage: ori ? CAGE : 0, x, y: y === 'roof2' ? roof(x) : y, item, v, s: 0, t: 0 }));
  G.barrels = st.barrels.map((x, i) => ({ x, hp: 2, i }));
  for (const p of st.platforms) if (p.sink) p.sink = 0;
  startExtras(roof, keep); startMichi(); startSuke(); if (st.sky) startSora(); if (st.ya) startYashiki(); if (st.mt) startFes(); if (st.si) startShiro(); if (st.yu) startYu(); G.yo = G.ry = null; if (st.bk) startBake(); if (st.ex) st.ex.start();
  Snd.play('start');
}
function fx(type, x, y, o = {}) { G.fx.push({ type, x, y, vx: 0, vy: 0, t: 0, life: 20, ...o }); }
function boom(x, y, big = 1) { for (let i = 0; i < 1 + big * 2; i++) fx('puff', x + (R0() - .5) * 22 * big, y + (R0() - .5) * 18 * big, { life: 25, t: -i * 4 }); for (let i = 0; i < 6 * big; i++) fx('spark', x, y, { vx: (R0() - .5) * 5, vy: -R0() * 4, life: 24 }); }
function spawn(type, side, y, at) {
  const e = { type, x: side > 0 ? G.cam + VW + 20 : G.cam - 20, y: RY(), vx: 0, vy: 0, dir: -side, t: R0() * 40 | 0, s: 0, cd: 50 + R0() * 60, flash: 0, on: false, hp: FOES[type].hp };
  if (at && FOES[type].at) { e.x = at; FOES[type].at(e); G.en.push(e); return e; }
  if (at) { e.x = at; if (type === 'funa') e.y = GY + 44; else { e.leap = 1; e.dir = Math.sign(G.pl.x - at) || -1; e.y = GY + 16; const land = st.pits.find(([a, b]) => at > a && at < b), to = land ? (e.dir > 0 ? land[1] + 16 : land[0] - 16) : at; const over = land && !inPit(at); e.vy = -5.4; e.vx = over ? e.dir * .5 : (to - at) / 52; fx('splash', at, GY + 14, { life: 24 }); Snd.play('wave'); } G.en.push(e); return e; }
  const fl = FOES[type].fly; if (fl) e.y = y || fl + R0() * 30 + layOff();
  if (!fl && inPit(e.x)) e.x += side * 90;
  G.en.push(e); return e;
}
const inPit = x => pitsNow().some(([a, b]) => x > a + 2 && x < b - 2) && !st.platforms.some(p => p.arc > 0 && x >= p.x && x <= p.x + p.w); // 橋の上は落ちない
function ebox(e) { return FOES[e.type].box(e); }
function pbox() { const p = G.pl; if (st.sky) return soraBox(p); if (p.ride) return { x: p.x - 13, y: p.y - 42, w: 26, h: 40 }; const h = p.crouch ? 21 : 31; return { x: p.x - 7, y: p.y - h, w: 14, h }; }
// 足場と地面
function floorAt(x, y0, y1, drop, half = 5) {
  if (st.yu) return yuFloor(x, y0, y1);
  let best = null;
  if (y0 <= GY + .01 && y1 >= GY && !inPit(x) && !(drop && half && wellAt(x)) && !G.lay) best = GY;
  for (const p of st.platforms) { if (drop && !(p.arc > 0) && !p.solid || p.sink >= 14) continue; const py = platY(p, x); if (x > p.x - (p.arc ? 0 : half) && x < p.x + p.w + (p.arc ? 0 : half) && y0 <= py + (p.arc ? 4 : p.boat || p.kite || p.lift ? 3 : .01) && y1 >= py && (best === null || py < best)) best = py; }
  return best;
}
const boatY = p => Math.round(Math.sin(G.t / 34 + (p.ph ?? p.x)) * (2.5 + (G.hk || 0) * (st.henka?.k === 'arashi' ? 2.5 : 0))) + (p.sink || 0);
const platY = (p, x) => p.arc ? p.y - Math.sin(clamp((x - p.x) / p.w, 0, 1) * Math.PI) * p.arc : p.boat ? p.y + boatY(p) : p.kite ? p.y + Math.round(Math.sin(G.t / 40 + p.x) * 4) / 2 : p.lift ? p.y + Math.sin(G.time / 62 + p.x) * p.lift : p.y;

// 落ちた後に戻る場所。画面の中で、掘割の上にならない所を探す
function safeX(x) {
  if (st.sky) return G.cam + 70;
  const lo = G.cam + 20, hi = G.cam + VW - 40, ok = v => v >= lo && v <= hi && !inPit(v - 14) && !inPit(v) && !inPit(v + 14); x = clamp(x, lo, hi);
  for (let d = 0; d < VW; d += 4) { if (ok(x - d)) return x - d; if (ok(x + d)) return x + d; }
  // 画面いっぱいが水の時は、最後に立っていた岸まで画面ごと戻る
  const s = G.pl.safe; G.cam = Math.max(0, Math.min(G.cam, s - 70)); return s;
}

function hurt() {
  const p = G.pl; if (G.room || G.fade || p.inv > 0 || st.sky && soraSafe(p) || p.dead || G.boss && G.boss.dying) return; if (p.ride) return rideHurt(p);
  p.hp--; G.hurts++; G.shake = 6; Snd.play('hurt'); fx('puff', p.x, p.y - 18, { life: 15 }); luck(p.hp <= 0 ? -999 : -4);
  if (p.hp <= 0) { p.climb = p.well = null; p.dead = 1; p.vy = -4.5; p.vx = -p.dir * 1.2; return; }
  p.climb = null; p.hurt = 20; p.inv = 100; p.vx = -p.dir * 1.6; p.vy = -2.4; p.on = false;
}
function stepPlayer(k) {
  const p = G.pl, C = p.C, hit = n => k[n] && !prev[n];
  if (p.dead) {
    if (++p.dead === 6) catDown(p); p.vy += .25; p.y += p.vy; if (p.vy > 0 && p.y > RY() && !inPit(p.x)) { p.y = RY(); p.vy = 0; p.vx = 0; } p.x += p.vx;
    if (p.dead > 95) { G.falls++; p.lives--; if (p.lives <= 0) { p.lives = 0; G.state = 'over'; G.t = 0; prev = { ...k }; return; } Object.assign(p, { dead: 0, hp: C.hp, inv: 170, x: safeX(p.safe), y: RY() - 40, vx: 0, vy: 0, bombs: Math.max(p.bombs, C.bombs), arm: 'none', at: 0 }); catBack(p); }
    return;
  }
  if (climbStep(p, k, hit)) return;
  const wet = swims(p), mv = p.hurt > 0 || p.well ? 0 : (k.right ? 1 : 0) - (k.left ? 1 : 0);
  p.crouch = !!(k.down && p.on && !p.hurt && !p.ride);
  if (p.hurt > 0) p.hurt--; else { p.vx = p.crouch ? mv * .5 : mv * C.spd * (p.ride ? 1.12 : 1); if (mv) p.dir = mv; }
  p.coy = p.on || wet ? 5 : Math.max(0, (p.coy || 0) - 1); p.buf = hit('jump') ? 6 : Math.max(0, (p.buf || 0) - 1);
  if (p.buf && p.coy && !p.hurt) { p.buf = p.coy = 0; if (k.down && p.on && p.y < RY() - 1) { p.drop = 10; p.on = false; } else { p.vy = wet && !(p.y < GY + 40 && !G.room) ? -3.1 : -C.jump - (p.ride ? .7 : 0); p.on = false; Snd.play(p.ride ? 'gamaJump' : 'jump'); fx('dust', p.x, p.y, { life: 14 }); } }
  if (!k.jump && p.vy < -2.4 && !p.hurt && !p.hane && !wet) p.vy += .35;
  p.vy = wet ? Math.min(p.vy + (k.down ? .2 : .1), k.down ? 2.6 : 1.5) : Math.min(p.vy + .29, 7); if (p.drop > 0) p.drop--;
  p.x = clamp(p.x + p.vx, G.cam + 12, Math.min(G.cam + VW - 12, st.w - 12));
  const y0 = p.y, y1 = p.y + p.vy, fl = p.vy >= 0 ? floorAt(p.x, y0, p.on && !p.drop ? Math.max(y1, y0 + 2.5) : y1, p.drop > 0) ?? swim(p, y1) : null; // 坂や舟の上では足を離さない
  if (fl !== null) { if (!p.on && p.vy > 3) { Snd.play('land'); fx('dust', p.x, fl, { life: 14 }); } p.y = fl; p.vy = 0; p.on = true; if (fl === RY() && !inPit(p.x - 14) && !inPit(p.x + 14)) p.safe = p.x; } else { p.y = y1; p.on = false; }
  wallStep(p); if (fell(p)) { fx('splash', p.x, RY() + 14, { life: 24 }); p.inv = 0; p.hp--; G.hurts++; Snd.play('hurt'); luck(p.hp <= 0 ? -999 : -4); if (p.hp <= 0) { p.dead = 1; p.vy = 0; p.vx = 0; p.y = G.cy + VH + 60; } else { p.x = safeX(p.safe - 30); p.y = RY(); p.vx = p.vy = 0; p.on = true; p.inv = 120; p.hurt = 24; } }
  if (p.inv > 0) p.inv--;
  p.anim += Math.abs(p.vx) * .18 + (mv ? 0 : .05); if (p.cd > 0) p.cd--; if (p.at > 0) { p.at--; if (!p.at) p.arm = 'none'; }
  if (p.hurt) return; playerAct(p, k, hit);
}
function playerAct(p, k, hit) { // 奥義、焙烙玉、刀と手裏剣
  const C = p.C; if (hit('sp') && ougiGo(p)) return;
  if (hit('bomb') && p.bombs > 0 && p.cd < 6) { p.bombs--; p.arm = 'bomb'; p.at = 18; p.cd = 18; G.shots.push({ k: 'bomb', x: p.x + p.dir * 8, y: p.y - 30 - (p.ride ? SADDLE : 0), vx: p.dir * 2.7 + p.vx * .4, vy: -3.8, t: 0 }); Snd.play('throw'); }
  if (k.fire && p.cd <= 0 && !(p.ride && rideFire(p, k))) {
    const m = slashBox(), up = k.up, dn = k.down && !p.on, near = targets().some(o => hitBox(m, o.box)) || G.es.some(s => s.cut && hitBox(m, { x: s.x - 5, y: s.y - 5, w: 10, h: 10 }));
    if (near && !up && !dn) { p.arm = 'slash'; p.at = 17; p.cd = 18; p.struck = new Set(); chainStart(p); Snd.play('slash'); }
    else {
      const g = p.gun > 0, h3 = g && p.gk === 'hana', sp = h3 ? 6 : g ? 8 : 5.6, a = up ? 'up' : dn ? 'down' : 'throw', hy = p.crouch ? 13 : 22;
      p.arm = a; p.at = g ? 14 : 11; p.cd = h3 ? 19 : g ? 15 : 11;
      const s = { k: g ? 'ball' : 'shu', t: 0, dmg: g ? 3 : 1, set: new Set(), x: p.x + (up || dn ? p.dir * 6 : p.dir * 16), y: up ? p.y - 44 - (p.ride ? SADDLE : 0) : dn ? p.y - 6 : p.y - hy, vx: up || dn ? 0 : p.dir * sp, vy: up ? -sp : dn ? sp : 0 };
      if (h3) for (const w of [-.24, 0, .24]) { const c = Math.cos(w), n = Math.sin(w); G.shots.push({ ...s, k: 'hana', dmg: 2, set: new Set(), vx: s.vx * c - s.vy * n, vy: s.vx * n + s.vy * c }); } else G.shots.push(s);
      if (g) { p.gun--; Snd.play('gun'); G.shake = Math.max(G.shake, 2); fx('puff', s.x + s.vx * 1.6, s.y + s.vy * 1.6, { life: 10, vy: -.3 }); if (p.on && !up) p.x = Math.max(G.cam + 12, p.x - p.dir * 2); } else Snd.play('throw');
    }
  }
  if (p.arm === 'slash' && p.at <= 14 && p.at >= 6) {
    const b = slashBox();
    for (const o of targets()) if (!p.struck.has(o.ref) && hitBox(b, o.box)) { p.struck.add(o.ref); o.hit(C.sword + (p.chain === 2 ? 2 : 0), p.dir); chainHit(p, o); }
    G.es = G.es.filter(s => { if (s.cut && hitBox(b, { x: s.x - 6, y: s.y - 6, w: 12, h: 12 })) { Snd.play('clang'); if (G.cuts++ < CUT_MAX) addScore(50); for (let i = 0; i < 5; i++) fx('spark', s.x, s.y, { vx: (R0() - .3) * 4 * p.dir, vy: (R0() - .6) * 3, life: 16 }); return false; } return true; });
  }
}
function slashBox() { const p = G.pl, w = 38 + p.C.reach + (p.arm === 'slash' && p.chain === 2 ? 8 : 0), h = p.crouch ? 34 : 46; return { x: p.dir > 0 ? p.x - 2 : p.x + 2 - w, y: p.y - h, w, h: h + 2 }; }
// 攻撃が当たる相手の一覧
function targets() {
  if (st.si) return siTargets();
  if (st.ex) return st.ex.targets(); if (st.bk) return G.ry ? [] : G.boss ? bakeTargets(G.boss) : []; const L = []; if (st.yu) { L.push(...yuTargets()); if (G.boss) return L.concat(yuBossT(G.boss)); }
  for (const e of G.en) { const b = ebox(e); if (b.x + b.w > G.cam - 4 && b.x < G.cam + VW + 4) L.push({ ref: e, box: b, hit: (d, dir) => { const low = FOES[e.type].low && G.pl.crouch && d < 8; if (low) { d *= 3; e.lowHit = 1; } if (e.guard && d < 8 && !low) { if (FOES[e.type].low && !e.hint) { e.hint = 1; fx('msg', e.x, e.y - 72, { s: '足もとを払え', vy: -.2, life: 80, size: 24 }); } if (G.time - (e.gq ?? -9) > 5) { e.gq = G.time; Snd.play('clang'); for (let i = 0; i < 5; i++) fx('spark', e.x - dir * 16, e.y - 24, { vx: -dir * R0() * 4, vy: (R0() - .6) * 3, life: 16 }); } return; } e.hp -= d * (e.soft ? 2 : 1); e.flash = 5; if (!FOES[e.type].air && !FOES[e.type].heavy) e.x += dir * 2; if (e.hp <= 0) killE(e); else { Snd.play('hit'); voiceHit(e); } } }); }
  for (const b of G.barrels) L.push({ ref: b, box: { x: b.x - 9, y: GY - 26, w: 18, h: 26 }, hit: d => { b.hp -= d; Snd.play('hit'); if (b.hp <= 0) breakBarrel(b); } });
  if (st.yu) return L.concat(cageTargets());
  L.push(...cartTargets(), ...nekoTargets(), ...cageTargets(), ...boxTargets(), ...machiTargets()); if (st.ya) L.push(...yaTargets());
  const B = G.boss; if (B && B.s !== 'rise' && B.s !== 'change' && !B.dying && !(B.al < .5)) { const f = (d, m) => { if (B.guard) { if (G.time - (B.gq ?? -9) > 7) { B.gq = G.time; Snd.play('clang'); for (let i = 0; i < 4; i++) fx('spark', B.x, B.y - 36, { vx: (R0() - .5) * 5, vy: -R0() * 3, life: 14 }); } return; } kiUp(d * m * .4); B.hp -= d * m; if (!B.rage) B.hp = Math.max(1, B.hp); B.flash = 5; Snd.play('hit'); if (B.hp <= 0) bossDie(); else voiceHit(B, bossName(B), 14); }; L.push({ ref: B, box: B.kind === 'nura' ? { x: B.x - 15, y: B.y - 60, w: 30, h: 60 } : B.kind === 'nue' ? { x: B.x - 40, y: B.y - 30, w: 78, h: 60 } : B.kind === 'umi' ? { x: B.x - 46, y: B.y - 48, w: 92, h: 92 } : { x: B.x - 34, y: B.y - 34, w: 68, h: 84 }, hit: d => f(d, 1) }); for (const h of B.h) if (h.y > 90 && h.y < GY) L.push({ ref: h, box: { x: h.x - 17, y: h.y - 4, w: 34, h: 44 }, hit: d => f(d, .6) }); }
  return L;
}
function killE(e) {
  if (e.gone) return; e.gone = true; Zukan.add(FOES[e.type].book || e.type); G.en = G.en.filter(o => o !== e); const b = ebox(e); G.kills++; scoreKill(e); kiUp(FOES[e.type].mid ? 30 : e.type === 'zori' ? 3 : 6);
  if (e.gift) drop(e.x, e.y + 8, e.gift); if (FOES[e.type].mid) return midDie(e);
  fx('corpse', e.x, e.y, { e, vx: G.pl.dir * 1.8, vy: -3, life: 22 }); boom(e.x, b.y + b.h / 2); fx('wisp', e.x, b.y + 10, { life: 50, vy: -1 }); Snd.play('die'); Snd.play(e.type + 'Die', e.x);
}
function breakBarrel(b) { G.barrels = G.barrels.filter(o => o !== b); for (let i = 0; i < 9; i++) fx('wood', b.x, GY - 14, { vx: (R0() - .5) * 5, vy: -1 - R0() * 4, life: 34 }); Snd.play('boom'); addScore(100); if (b.i % 2) drop(b.x, GY - 16, b.i % 4 === 1 ? 'fish' : 'bomb'); }
function drop(x, y, k) { G.items.push({ k, x, y, vy: -3.4, t: 0 }); }
function explode(x, y) { const m = G.pl.who === 1 ? 1.45 : 1, r = (st.sky ? 50 : 34) * m; boom(x, y, 2 * m); G.shake = 9; Snd.play('boom'); for (const o of targets()) if (hitBox({ x: x - r, y: y - r, w: r * 2, h: r * 2 }, o.box)) o.hit(8, 0); G.es = G.es.filter(s => s.keep || Math.hypot(s.x - x, s.y - y) > r + 8); }

function stepShots() {
  G.shots = G.shots.filter(s => {
    s.t++; s.x += s.vx; s.y += s.vy; if (s.k === 'bomb') { s.vy += s.sky ? .1 : .2; if (s.sky && s.t > 40) { explode(s.x, s.y); return false; } } if (s.home) soraHome(s);
    if (s.k === 'hana' && s.t > 24) { hanabi(s); return false; }
    if (s.x < G.cam - 12 || s.x > G.cam + VW + 12 || s.y < G.cy - 20 || s.y > G.cy + VH + 10) return false;
    const b = s.r ? { x: s.x - s.r[0], y: s.y - s.r[1], w: s.r[0] * 2, h: s.r[1] * 2 } : { x: s.x - 5, y: s.y - 4, w: 10, h: 8 };
    for (const o of targets()) if (hitBox(b, o.box) && !(s.set && s.set.has(o.ref)) && !(s.al && o.ref.kar)) {
      if (s.k === 'bomb') { explode(s.x, s.y); return false; } if (s.k === 'hana') { hanabi(s); return false; }
      s.set.add(o.ref); o.hit(s.dmg, Math.sign(s.vx)); for (let i = 0; i < 3; i++) fx('spark', s.x, s.y, { vx: -s.vx * .3 + (R0() - .5) * 2, vy: (R0() - .5) * 3, life: 12 });
      if (s.k !== 'ball' || o.ref === G.boss) return false;
    }
    if (s.k === 'bomb' && s.vy > 0 && floorAt(s.x, s.y - s.vy, s.y + 4) !== null) { explode(s.x, s.y); return false; }
    if (s.k === 'hana' && s.y > RY() && !inPit(s.x)) { hanabi(s); return false; }
    if (s.k !== 'bomb' && s.y > RY() && !inPit(s.x)) { fx('dust', s.x, RY(), { life: 10 }); return false; }
    return true;
  });
  const pb = pbox();
  G.es = G.es.filter(s => {
    s.t++; s.x += s.vx; s.y += s.vy; s.vy += s.g || 0;
    if (s.k === 'doku') return stepDoku(s, pb);
    if (HENKA[s.k]) return HENKA[s.k](s, pb); if (SPOUT[s.k]) return SPOUT[s.k](s, pb);
    if (s.k === 'wave') { if (inPit(s.x) || s.t > 95) return false; if (hitBox(pb, { x: s.x - 8, y: RY() - 13, w: 16, h: 13 })) hurt(); return s.x > G.cam - 20 && s.x < G.cam + VW + 20; }
    if (s.x < G.cam - 30 || s.x > G.cam + VW + 40 || s.y > G.cy + VH + 10 || s.y < G.cy - 60) return false;
    if (s.g && s.y > RY() - 3 && !inPit(s.x)) { fx('dust', s.x, RY(), { life: 12 }); Snd.play(s.k + 'End', s.x); return false; }
    const r = s.k === 'bone' ? 7 : 4; if (hitBox(pb, { x: s.x - r, y: s.y - r, w: r * 2, h: r * 2 }) && !G.pl.dead) { if (G.pl.inv <= 0) { hurt(); return false; } }
    return true;
  });
}
function stepEnemies() {
  const p = G.pl, pb = pbox();
  for (const e of [...G.en]) {
    e.t++; if (e.flash) e.flash--; if (e.cd > 0) e.cd--;
    const dx = p.x - e.x, on = e.x > G.cam + 6 && e.x < G.cam + VW - 6;
    if (FOES[e.type].step) FOES[e.type].step(e, dx, on, p);
    else if (e.type === 'kozo') {
      if (e.s) { e.s++; e.vx = 0; e.dir = Math.sign(dx) || 1; if (e.s === 30) { const T = 44, tx = clamp(dx, -190, 190); G.es.push({ k: 'stone', cut: 1, x: e.x + e.dir * 14, y: e.y - 24, vx: tx / T, vy: -3.1, g: .13, t: 0 }); Snd.play('throw'); } if (e.s > 48) { e.s = 0; e.cd = 90 + R0() * 60; } }
      else { e.dir = Math.sign(dx) || 1; e.vx = Math.abs(dx) < 46 && on ? e.dir * .35 : e.dir * .75; if (on && e.cd <= 0 && Math.abs(dx) < 210) e.s = 1; }
      const nx = e.x + e.vx; if (!inPit(nx + e.dir * 8)) e.x = nx; else if (!on) e.x = nx; else if (e.cd <= 0) e.s = e.s || 1;
      grav(e);
    } else if (e.type === 'karakasa') {
      if (e.on) { e.s++; e.vx = 0; if (e.s > 30) { e.s = 0; e.on = false; e.dir = Math.sign(dx) || 1; e.vy = -5.6; e.vx = clamp(dx / 40, -2, 2); if (Math.abs(e.vx) < 1.1) e.vx = e.dir * 1.1; if (inPit(e.x + e.vx * 40)) e.vx *= 1.9; e.dive = 0; } }
      else if (!e.dive && e.vy > -1 && Math.abs(dx) < 14 && p.y > e.y + 10) { e.dive = 1; e.vx = 0; e.vy = -1.5; } else if (e.dive) e.vy = Math.min(e.vy + .3, 6);
      e.x += e.vx; grav(e);
    } else {
      const want = clamp(p.x + (e.x > p.x ? 95 : -95), G.cam + 34, G.cam + VW - 34), ty = clamp(p.y - 62, 48 + layOff(), 118 + layOff()) + Math.sin(e.t / 24) * 12;
      e.dir = Math.sign(dx) || 1; if (e.s) { e.s++; if (e.s === 32) { const d = Math.hypot(dx, p.y - 18 - e.y) || 1; G.es.push({ k: 'fire', cut: 1, x: e.x + e.dir * 10, y: e.y + 6, vx: dx / d * 1.9, vy: (p.y - 18 - e.y) / d * 1.9, t: 0 }); } if (e.s > 48) { e.s = 0; e.cd = 110 + R0() * 60; } }
      else { e.vx += clamp((want - e.x) * .002, -.05, .05); e.vx *= .96; e.x += e.vx * 1.3; e.y += (ty - e.y) * .025; if (on && e.cd <= 0) e.s = 1; }
    }
    voiceStep(e, on);
    // 陣が張られた時、画面の外の水に残った妖怪は去る(倒せずに進めなくなるのを防ぐ)
    if (e.y > G.cy + VH + 50 && !FOES[e.type].mid || G.wave && (e.type === 'funa' || e.type === 'isonade') && (e.x < G.cam - 10 || G.wave.i >= G.wave.list.length && G.en.every(q => q.type === 'funa' || q.type === 'isonade')) || !st.yu && !FOES[e.type].mid && (e.x < G.cam - 150 || e.x > G.cam + VW + 260)) { if (e.src && e.y < G.cy + VH + 50) G.sd.delete(e.src); G.en = G.en.filter(o => o !== e); continue; }
    if (!p.dead && p.inv <= 0) { const F = FOES[e.type], b = ebox(e); if (F.touch ? F.touch(e).some(q => hitBox(pb, q)) : hitBox(pb, { x: b.x + 4, y: b.y + 4, w: b.w - 8, h: b.h - 6 })) hurt(); }
  }
}
function grav(e) { e.vy += .24; const y1 = e.y + e.vy, f = e.vy >= 0 ? floorAt(e.x, e.y, e.on ? Math.max(y1, e.y + 2.5) : y1, e.type !== 'karakasa', 0) : null; if (f !== null) { if (!e.on && e.type === 'karakasa') fx('dust', e.x, f, { life: 12 }); e.y = f; e.vy = 0; e.on = true; } else { e.y = y1; e.on = false; } }

/* ---------- がしゃどくろ ---------- */
const BOSS_HP = 150;
function bossStart() { const cx = st.bossX + VW / 2; G.boss = { max: BOSS_HP, x: cx + 40, y: 260, hp: BOSS_HP, s: 'rise', t: 0, n: 0, jaw: 0, flash: 0, rage: 0, h: [{ x: cx - 90, y: 260, p: 0 }, { x: cx + 160, y: 260, p: 0 }] }; Snd.play('gashaRoar'); }
function bossStep() {
  const B = G.boss, p = G.pl, cx = st.bossX + VW / 2; B.t++; if (B.flash) B.flash--; const [L, Rr] = B.h, q = B.rage ? .72 : 1, T = n => Math.round(n * q);
  const ease = (o, x, y, k = .08) => { o.x += (x - o.x) * k; o.y += (y - o.y) * k; };
  if (B.dying) { B.dying++; if (B.dying % 9 === 0 && B.dying < 170) { boom(B.x + (R0() - .5) * 110, B.y + (R0() - .5) * 90, 2); Snd.play('boom'); G.shake = 8; } B.y += B.dying > 60 ? .7 : 0; B.jaw = 8; for (const h of B.h) { h.y += 1.2; } if (B.dying === 200) stageClear(); return; }
  const sway = Math.sin(G.t / 60) * 46, rest = () => { ease(B, cx + sway, (B.rage ? 86 : 70) + Math.sin(G.t / 28) * 5, .05); ease(L, B.x - 92, 74 + Math.sin(G.t / 22) * 6); ease(Rr, B.x + 92, 74 + Math.cos(G.t / 22) * 6); L.p = Rr.p = 0; };
  if (B.s === 'rise') { ease(B, cx + 20, 70, .03); ease(L, cx - 80, 74, .03); ease(Rr, cx + 120, 74, .03); G.shake = Math.max(G.shake, B.t < 90 ? 2 : 0); B.jaw = B.t > 90 && B.t < 130 ? 9 : 0; if (B.t === 92) { Snd.play('gashaRoar'); G.shake = 10; } if (B.t === 100) showCard(st.bossName); if (B.t > 150) { B.s = 'idle'; B.t = 0; } return; }
  if (!B.rage && B.hp < BOSS_HP / 2) kaeru(B); if (B.s === 'change') return kaeStep(B, rest); if (B.s === 'kami') return kamiStep(B, p); if (B.s === 'wano') { rest(); return wanoStep(B); }
  if (B.s === 'roar') { rest(); B.jaw = 9; G.shake = 4; if (B.t > 60) { B.s = 'idle'; B.t = 0; B.jaw = 0; } }
  else if (B.s === 'idle') { rest(); B.jaw *= .8; if (B.t > T(62)) { const o = B.rage ? ['kami', 'wano', 'slam', 'rain', 'kami', 'sweep', 'wano', 'fire'] : ['slam', 'rain', 'sweep', 'slam', 'fire']; B.s = o[B.n++ % o.length]; B.t = 0; B.c = 0; B.a = p.x < B.x ? 0 : 1; if (B.s === 'rain') Snd.play('rattle'); } }
  else if (B.s === 'slam') { // 真上から叩きつける
    const h = B.h[B.a], o = B.h[1 - B.a], up = T(52), hold = up + 9 + T(58); ease(o, B.x + (B.a ? -92 : 92), 74); h.p = 1;
    if (B.t < up) { ease(h, p.x, 30, .13); if (B.t > up - 14) h.x += (R0() - .5) * 3; } else if (B.t < up + 9) { h.y += (GY - 38 - h.y) * .45; if (B.t === up + 8) { h.y = GY - 38; G.shake = 9; Snd.play('slam'); for (const d of [-1, 1]) G.es.push({ k: 'wave', x: h.x + d * 18, y: GY, vx: d * 2, vy: 0, t: 0 }); for (let i = 0; i < 8; i++) fx('spark', h.x, GY - 3, { vx: (R0() - .5) * 6, vy: -R0() * 4, life: 24 }); } if (!p.dead && hitBox(pbox(), { x: h.x - 15, y: h.y, w: 30, h: 34 })) hurt(); }
    else if (B.t > hold) { if (B.rage && !B.c) { B.c = 1; B.t = 0; B.a = 1 - B.a; } else { B.s = 'idle'; B.t = 0; } }
  } else if (B.s === 'sweep') { // 地面をなぎ払う
    const h = B.h[B.a], o = B.h[1 - B.a], d = B.a ? -1 : 1, x0 = B.a ? st.bossX + VW - 24 : st.bossX + 24, up = T(56); ease(o, B.x + (B.a ? -92 : 92), 74); h.p = 1;
    if (B.t < up) ease(h, x0, GY - 34, .12); else { h.x += d * (B.rage ? 4 : 3.2); if (B.t % 4 === 0) fx('dust', h.x, GY, { life: 14 }); if (!p.dead && hitBox(pbox(), { x: h.x - 14, y: h.y + 4, w: 28, h: 30 })) hurt(); if (h.x < st.bossX - 20 || h.x > st.bossX + VW + 20) { B.s = 'idle'; B.t = 0; } }
  } else if (B.s === 'rain') { // 骨の雨
    ease(L, B.x - 110, 36); ease(Rr, B.x + 110, 36); B.jaw = Math.abs(Math.sin(B.t / 4)) * 8; const N = B.rage ? 9 : 6, gap = T(20);
    if (B.t > 40 && (B.t - 40) % gap === 0 && B.c < N) { B.c++; const x = B.c % 2 ? clamp(p.x + (R0() - .5) * 30, st.bossX + 14, st.bossX + VW - 14) : st.bossX + 20 + R0() * (VW - 40); G.es.push({ k: 'bone', cut: 1, x, y: -50, vx: 0, vy: 0, g: .055, t: 0 }); }
    if (B.t > 40 + N * gap + 50) { B.s = 'idle'; B.t = 0; }
  } else if (B.s === 'fire') { // 口から鬼火
    rest(); B.jaw = B.t < 34 ? B.t / 4 : 9; const N = B.rage ? 5 : 3; if (B.t >= 40 && (B.t - 40) % 22 === 0 && B.c < N) { B.c++; const dx = p.x - B.x, dy = p.y - 16 - (B.y + 42), d = Math.hypot(dx, dy) || 1; G.es.push({ k: 'fire', cut: 1, x: B.x, y: B.y + 42, vx: dx / d * 2.4, vy: dy / d * 2.4, t: 0 }); Snd.play('gashaFire', B.x); } if (B.t > 40 + N * 22 + 20) { B.s = 'idle'; B.t = 0; }
  }
}
const CALL = 116; // 幕の名前を見せてから、この残り時間で「討伐開始」と叫ぶ
function stageClear() { if (!G.auto) Tsuzuki.set(G.stage, null); G.state = 'clear'; G.t = 0; if (st.koe) Snd.play('donden'); else Snd.announce('clear'); G.prize = PRIZE[G.falls] || 0; G.pure = G.hurts ? 0 : PURE; G.heldP = heldPrize(); G.score += G.heldP + G.prize + G.pure; const v = G.score - G.base, b = stageBest(); G.record = v > b; G.stageTop = Math.max(v, b); try { localStorage.setItem('ayakashi-il-best2-' + (G.stage + 1), G.stageTop); } catch (e) {} (G.tops = G.tops || [])[G.stage] = G.stageTop; saveBest(); }
// 点数のきまり: 幕ごとに数え、一度も倒れずに討った時だけ最高得点に届く。倒れるたびに褒美が減る。
// 倒した妖怪は出直さず、飛び道具を斬る点にも上限があるので、倒れて粘っても点は増えない
// 倒した点は、武運(foes4.js)の倍率がかかって大きくなる。数え方を変えたので、前の数え方の記録とは置き場所を分けてある
const PRIZE = [100000, 10000, 3000], PURE = 50000, CUT_MAX = 20;
function stageBest(i = G.stage) { if (G.tops && G.tops[i]) return G.tops[i]; try { return +localStorage.getItem('ayakashi-il-best2-' + (i + 1)) || 0; } catch (e) { return 0; } }
function bossDie() { const B = G.boss; if (B.dying) return; Zukan.add(bossName(B)); B.hp = 0; B.dying = 1; B.s = 'dead'; G.es = []; addScore(5000); G.stop = 14; G.shake = 14; Snd.play(bossName(B) + 'Die', B.x); }
function saveBest() { G.best = Math.max(G.best, G.score); try { localStorage.setItem('ayakashi-il-best2', G.best); } catch (e) {} }

function stepWorld() {
  const p = G.pl; if (st.yu) yuWorld(); else if (st.bk) bkWorld(); else if (st.ex) st.ex.world(); else {
  // カメラと敵の出現
  const w = (G.lay ? st[G.lay].waves : st.waves)[G.waveI]; camStep(p, w); spawnStep();
  if (!G.wave && w && G.cam >= w.cam - .5) { G.wave = { cam: w.cam, t: 0, i: 0, list: w.list }; Snd.play('moan'); }
  if (G.wave) { const v = G.wave; v.t++; while (v.i < v.list.length && (v.list[v.i][0] <= v.t || (!G.en.length && v.t > 30))) { spawn(v.list[v.i][1], v.list[v.i][2]); v.i++; } if (v.i >= v.list.length && !G.en.length) { G.wave = null; G.waveI++; G.go = 200; Snd.play('go'); } }
  if (!G.boss && G.cam >= st.bossX - .5) { G.en = []; st.boss === 'umi' ? umiStart() : st.ya ? nuraStart() : bossStart(); }
  if (st.ya) yaStep(); if (G.boss) G.boss.kind === 'umi' ? umiStep() : G.boss.kind === 'nura' ? nuraStep() : bossStep(); if (G.boss) voiceBoss(G.boss); stepBoats(); stepHaz(); henkaStep(); machiStep(); }
  stepExtras();
  // 助けを待つ町の猫
  const pb = pbox();
  G.caps = G.caps.filter(c => { c.t++; if (!c.s) { if (c.hitT) c.hitT--; if (!c.cage && !p.dead && (hitBox(pb, { x: c.x - 10, y: c.y - 28, w: 20, h: 28 }) || p.arm === 'slash' && p.at < 14 && hitBox(slashBox(), { x: c.x - 8, y: c.y - 28, w: 16, h: 28 }))) saveCat(c); } else if (c.t === 26) { const inset = [...st.platforms].find(f => Math.abs(f.y - c.y) < 1 && c.x > f.x && c.x < f.x + f.w); drop(inset ? clamp(c.x + 24, inset.x + 14, inset.x + inset.w - 14) : c.x + 24, c.y - 20, c.item); } else if (c.t > 40) { c.x -= 1.9; c.vy = (c.vy || 0) + .25; const f = floorAt(c.x, c.y, c.y + c.vy); if (f !== null) { c.y = f; c.vy = 0; } else c.y += c.vy; } return !(c.s && c.x < G.cam - 30) && c.y < 480; });
  G.items = G.items.filter(i => { i.t++; i.vy = Math.min(i.vy + .2, 5); const f = i.vy > 0 ? floorAt(i.x, i.y, i.y + i.vy) : null; if (f !== null) { i.y = f; i.vy = 0; } else i.y += i.vy; if (!p.dead && i.t > 14 && hitBox(pb, { x: i.x - 14, y: i.y - 24, w: 28, h: 24 })) { Snd.play('item'); let s; if (i.k === 'gun' || i.k === 'hana') { p.gun = Math.min((p.gk === i.k ? p.gun : 0) + (i.k === 'gun' ? 20 : 15), 60); p.gk = i.k; s = i.k === 'gun' ? '火縄銃' : '花火筒'; } else if (i.k === 'tofu') { p.hp = p.C.hp; s = '紅葉豆腐で体力満タン'; } else if (i.k === 'maki') { s = '奥義の巻物'; kiUp(50); } else if (i.k === 'bomb') { p.bombs += 5; s = '焙烙玉+5'; } else { p.hp = Math.min(p.C.hp, p.hp + 3); s = '体力回復'; } fx('msg', i.x, i.y - 40, { s, vy: -.4, life: 60 }); addScore(100); return false; } return i.y < 440; });
}
function stepFx() { G.fx = G.fx.filter(f => { f.t++; if (f.t < 0) return true; f.x += f.vx; f.y += f.vy; if (f.type === 'spark' || f.type === 'wood' || f.type === 'corpse' || f.type === 'sumi') f.vy += .2; if (f.type === 'wisp') f.x += Math.sin(f.t / 5) * .7; return f.t < f.life; }); if (G.shake > 0) G.shake--; }

// 場面に合わせて曲を選ぶ。ステージごとの曲は st.bgm に書く
function chooseMusic() { const B = G.boss, s = G.state; if (st.mt) { Mz.tick(); if (['play', 'pause', 'over', 'clear'].includes(s)) { Music.play(null); return; } } Music.play(s === 'mono' ? 'mono' : G.ry && s === 'play' ? null : s === 'roll' ? 'roll' : G.yo && (s === 'play' || s === 'clear') ? 'asa8' : s === 'select' || s === 'jizo' ? 'erabu' : s === 'title' || s === 'zukan' || s === 'name' || s === 'rank' ? 'title' : s === 'clear' || B && B.dying ? null : B ? st.bossBgm : midFoe() ? 'mid' : st.ex && st.ex.bgm ? st.ex.bgm() : st.bgm); Music.setDuck(s === 'pause' || s === 'over' ? .35 : Snd.talking() ? .4 : 1); }
// キャラクター選択へ戻るボタン。連打している指が当たらないよう、操作ボタンから一番遠い左上に置き、画面が出てすぐは受け付けない。
// キーは C を押し続けた時だけ(押したまま倒れた時は、一度離してから)
const KAERU = { x: 8, y: 8, w: 128, h: 28, WAIT: 60, HOLD: 45 }, menuReady = () => G.menuT > KAERU.WAIT, onKaeru = (x, y) => x < KAERU.x + KAERU.w + 6 && y < KAERU.y + KAERU.h + 6;
function menuStep(k, hit) { // 一休みと無念の画面。キャラクター選択へ戻ったら true
  if (k.bomb && (hit('bomb') && menuReady() || G.holdC)) G.holdC = (G.holdC || 0) + 1; else G.holdC = 0;
  if (G.holdC > KAERU.HOLD) { G.holdC = 0; toMenu('select'); return true; } return false;
}
function toMenu(s) { G.state = s; G.t = 0; G.boss = null; setStage(0); }
function step(k) {
  const hit = n => k[n] && !prev[n]; G.t++; if (G.state !== G.menuS) { G.menuS = G.state; G.menuT = 0; G.holdC = 0; } G.menuT++;
  if (G.state === 'title') { if (hit('left') || hit('right')) { Lang.set(!Lang.en); Snd.play('pick'); } if (hit('start') || hit('fire') || hit('jump')) { G.state = 'select'; G.t = 0; Snd.play('pick'); } }
  else if (G.state === 'select') {
    if (hit('left')) { G.sel = (G.sel + 3) % 4; Snd.play('pick'); Snd.nanori(G.sel); } if (hit('right')) { G.sel = (G.sel + 1) % 4; Snd.play('pick'); Snd.nanori(G.sel); }
    if (hit('up') || hit('down')) { G.start = ((G.start || 0) + (k.up ? openN() - 1 : 1)) % openN(); Snd.play('pick'); }
    if (G.t > 10 && (hit('start') || hit('fire') || hit('jump'))) Snd.nanori(G.sel, 1), keikoSeen ? (Tsuzuki.get(G.start || 0) !== null ? (G.state = 'jizo', G.t = 0) : (newGame(G.sel), monoOpen())) : keikoStart(G.sel, true);
  } else if (G.state === 'jizo') { if (G.t > 12 && (hit('start') || hit('fire'))) fromJizo(G.sel, G.start || 0, Tsuzuki.get(G.start || 0)); else if (G.t > 12 && hit('jump')) newGame(G.sel), monoOpen(); else if (hit('bomb')) toMenu('select');
  } else if (G.state === 'play') {
    if (G.ks && keikoStep(k, hit)) { prev = { ...k }; return; }
    if (hit('start') && !G.ry && !G.yo) { G.state = 'pause'; prev = { ...k }; return; }
    if (st.mt || st.si || st.ex && st.ex.step) { (st.mt ? fesStep : st.si ? siStep : st.ex.step)(k, hit); prev = { ...k }; return; }
    if (G.ry) { ryuStep(k, hit); prev = { ...k }; return; } if (G.yo) { yoStep(k, hit); prev = { ...k }; return; }
    if (G.stop > 0) { G.stop--; const j = prev.jump, f = prev.bomb; prev = { ...k, jump: j && k.jump, bomb: f && k.bomb }; return; }
    if (G.ou) { stepOugi(); prev = { ...k }; return; }
    G.time++; if (G.intro && --G.intro === CALL) Snd.announce('start'); if (G.go) G.go--;
    if (doorStep(G.pl, k)) { stepFx(); prev = { ...k }; return; } if (st.yu) { if (yuTr(k)) { stepFx(); prev = { ...k }; return; } yuPre(k); } if (st.ya) yaPre(k); (st.sky ? soraPlayer : stepPlayer)(k); layStep(); if (G.state !== 'play') return; stepShots(); stepEnemies(); st.sky ? soraWorld() : stepWorld(); stepFx();
  } else if (G.state === 'pause') { if (menuStep(k, hit)); else if (st.mt && hit('up')) fesPauseAwase(); else if (hit('start') || hit('fire')) G.state = 'play'; }
  else if (G.state === 'over') { saveBest(); if (menuStep(k, hit)); else if (menuReady() && (hit('start') || hit('fire') || hit('jump'))) { const p = G.pl; Object.assign(p, { lives: 3, hp: p.C.hp, dead: 0, inv: 170, x: safeX(p.safe), y: RY() - 40, vx: 0, vy: 0, arm: 'none', at: 0, hurt: 0, bombs: Math.max(p.bombs, p.C.bombs) }); if (st.mt) p.y = GY; if (st.si) siBackCat(); if (st.ex && st.ex.again) st.ex.again(); G.score = G.base; G.luck = 0; G.mul = 1; G.state = 'play'; if (!st.ex || !st.ex.again) catBack(p); } }
  else if (G.state === 'clear') { stepFx(); if (G.t === 112) Snd.play('win'); if (G.t > 90 && (hit('start') || hit('fire') || hit('jump'))) rankStart(); }
  else if (G.state === 'zukan') zukanStep(k, hit); else if (G.state === 'name' || G.state === 'rank') rankStep(k, hit); else if (G.state === 'roll') rollStep(k, hit); else if (G.state === 'mono') monoStep(k, hit);
  prev = { ...k };
}

/* ---------- 描画 ---------- */
function drawPlayer(g) {
  const p = G.pl; if (p.inv > 0 && !p.hurt && (G.t >> 2) % 2 && !p.dead) return;
  let leg = p.hurt || p.dead ? 'fall' : p.climb ? 'jump' : !p.on ? (p.vy < 0 ? 'jump' : 'fall') : p.crouch ? 'crouch' : Math.abs(p.vx) > .1 ? 'run' : 'idle', f = leg === 'run' || leg === 'idle' ? Math.floor(p.anim) % 8 : 0,  arm = p.hurt || p.dead ? 'hurt' : p.arm, af = 0;
  if (arm === 'slash') af = p.at > 14 ? 0 : p.at > 11 ? 1 : p.at > 7 ? 2 : 3; if (arm === 'slash' && p.chain === 1) af = 3 - af; else if (arm === 'bomb') af = p.at > 14 ? 0 : p.at > 9 ? 1 : 2; else if (arm === 'throw') af = p.at > 8 ? 0 : p.at > 3 ? 1 : 2; else if (arm === 'up') af = p.at > 9 ? 0 : 1; else if (arm === 'down') af = 0;
  const s = S.cat(leg, f, arm, af, p.gun > 0, p.who);
  if (p.dead) { g.save(); g.translate(Math.round(p.x), Math.round(p.y) - 8); g.rotate(-p.dir * Math.PI / 2 * Math.min(1, p.dead / 14)); spr(g, s, 0, 16, p.dir < 0); g.restore(); return; }
  if (p.ride) { const s = S.cat('crouch', 0, arm, af, p.gun > 0, p.who); spr(g, s, p.x - p.dir * 8, drawRide(g, p), p.dir < 0); return; }
  spr(g, s, p.x, p.y, p.climb ? Math.floor(p.anim) % 2 === 1 : p.dir < 0);
  if (arm === 'slash' && p.at <= 14 && p.at > 5) { const a = S.arc(p.at > 11 ? 0 : p.at > 8 ? 1 : 2); g.save(); g.translate(Math.round(p.x + p.dir * (6 + p.C.reach / 2)), Math.round(p.y - (p.crouch ? 12 : 20))); const k = (1 + p.C.reach / 40) * (p.chain === 2 ? 1.28 : 1); g.scale(p.dir * k, p.chain === 1 ? -k : k); blit(g, a.img, -a.ox, -a.oy); g.restore(); }
}
function miasma(g, e) { // 足元にまとわりつく、もやもやした気配
  const y0 = e.type === 'chochin' ? e.y + 20 : e.y, R = pen(g); for (let i = 0; i < 9; i++) { const q = (G.t / 70 + i * .29) % 1, x = e.x + Math.sin(i * 2.4 + G.t / 30) * (9 + i), h = q * 26, s = (1 - q) * 5; g.globalAlpha = (1 - q) * .55; for (let j = -s; j <= s; j += H) { const w = Math.sqrt(s * s - j * j); R(x - w, y0 - h + j, w * 2, H, i % 3 ? '#0f0d12' : '#3a382c'); } } g.globalAlpha = 1;
}
function drawEnemy(g, e, w) {
  if (!w && e.type !== 'funa' && !e.leap) miasma(g, e);
  const white = w || e.flash > 2; if (FOES[e.type].draw) return FOES[e.type].draw(g, e, white);
  if (e.type === 'kozo') spr(g, S.kozo(e.s ? (e.s < 30 ? 4 : 5) : (e.t >> 3) % 4), e.x, e.y, e.dir < 0, white);
  else if (e.type === 'karakasa') spr(g, S.karakasa(e.on ? (e.s > 18 || e.s < 6 ? 1 : 0) : e.dive ? 3 : 2, (e.t >> 3) % 4), e.x, e.y, e.dir < 0, white);
  else { g.save(); g.globalCompositeOperation = 'lighter'; blit(g, S.glow(34, e.s > 10 && e.s < 40 ? '#ff8a30' : '#d8a040'), Math.round(e.x) - 34, Math.round(e.y) - 34); g.restore(); spr(g, S.chochin(e.s > 10 && e.s < 40 ? 1 : 0, (e.t >> 3) % 4), e.x, e.y, e.dir < 0, white); }
}
function drawArm(g, sx, sy, h, side) {
  const wx = h.x, wy = h.y + 2, d = Math.hypot(wx - sx, wy - sy), L = Math.max(78, d / 2 + 2), mx = (sx + wx) / 2, my = (sy + wy) / 2, k = Math.sqrt(Math.max(0, L * L - d * d / 4)), nx = -(wy - sy) / (d || 1), ny = (wx - sx) / (d || 1); let s = nx * side > 0 ? 1 : -1; const ex = mx + nx * k * s, ey = Math.min(my + ny * k * s, GY + 30), q = [[sx, sy, ex, ey], [ex, ey, wx, wy]];
  for (const v of [0, 1, 2]) for (const [a, c, e, f] of q) { const n = Math.ceil(Math.hypot(e - a, f - c) / 1.2); for (let i = 0; i <= n; i++) { const t = i / n, w = Math.round((3.2 + Math.pow(Math.abs(t - .5) * 2, 4) * 2) * 4) / 4; spr(g, S.boneDot(v, w), a + (e - a) * t, c + (f - c) * t); } }
  g.fillStyle = SUMI; for (const [a, c, e, f] of q) { const l = Math.hypot(e - a, f - c) || 1, u = (e - a) / l, v = (f - c) / l, m = u >= 0 ? 1 : -1; for (let i = 5; i < l - 5; i += .55) { const b = BLUE(i * 2 | 0, 9), o = 2.7 - b * b * 5; g.fillRect(snap(a + u * i - v * m * o), snap(c + v * i + u * m * o), H, H); } }
  spr(g, S.elbow(), ex, ey);
}
function drawBoat(g, x, y, w) {
  const R = pen(g); for (let j = 0; j < 13; j += H) { const e = j < 2 ? 6 : 6 - j * .7; R(x - e - H, y + j, w + e * 2 + 1, H, INK); R(x - e, y + j, w + e * 2, H, j < 2 ? '#b87c4c' : j % 4 < .5 ? '#4e3024' : '#7e4e34'); } R(x - 6, y, w + 12, H, '#ffd49a'); R(x - 5, y + 2, w + 10, H, '#4e3024'); for (let i = 2; i < w; i += 9) { R(x + i, y + 4, 5, H, '#a06a44'); R(x + i + 3, y + 8, 4, H, '#5c3828'); } R(x - 8, y + 13, w + 16, H, '#b8d8ff');
}
function drawFx(g) {
  for (const f of G.fx) { if (f.t < 0) continue; const q = f.t / f.life, x = Math.round(f.x), y = Math.round(f.y);
    if (f.type === 'puff') spr(g, S.puff(Math.min(4, q * 5 | 0)), x, y); else if (f.type === 'spark') { g.fillStyle = q < .5 ? '#fff4b0' : '#ff9a30'; g.fillRect(snap(f.x), snap(f.y), q < .5 ? 2 : 1, q < .5 ? 1 : H); }
    else if (f.type === 'wood') { g.fillStyle = INK; g.fillRect(x - 1, y - 1, 9, 5); g.fillStyle = '#c48a54'; g.fillRect(x, y, 7, 3); } else if (f.type === 'dust') { g.fillStyle = '#c8b0c8'; for (const d of [-1, 1]) for (let i = 0; i < 5; i++) g.fillRect(snap(x + d * (3 + q * (7 + i * 2)) + i % 2), snap(y - 1 - i * q * 1.6), i % 2 ? H : 1, i % 2 ? H : 1); }
    else if (f.type === 'cut') { g.fillStyle = f.big && f.t % 4 < 2 ? '#ffe890' : '#fff'; const L = (f.big ? 38 : 20) * (1 - q), k = f.big ? -.12 : f.flip ? -.7 : .7, W = f.big ? 3 : 1.5; for (let i = -L; i < L; i++) g.fillRect(snap(x + i), snap(y - i * k), 1.5, W * (1 - Math.abs(i) / (L + 1)) + H); } else if (f.type === 'sumi') { const z = Math.max(H, f.r * (1 - q)); g.fillStyle = '#15110f'; g.fillRect(snap(f.x - z / 2), snap(f.y - z / 2), Math.max(H, snap(z)), Math.max(H, snap(z))); } else if (f.type === 'wisp') spr(g, S.wisp((f.t >> 2) % 6), x, y); else if (f.type === 'corpse') { if (f.t % 4 < 3) drawEnemy(g, { ...f.e, x: f.x, y: f.y }, f.t < 6); }
    else if (f.type === 'splash') { g.fillStyle = '#a8d8ff'; for (let i = -3; i <= 3; i++) g.fillRect(x + i * 5 * (q + .4), GY + 14 - Math.sin(q * 3.1) * (26 - Math.abs(i) * 5), 2, 4); } else if (f.type === 'petal') { g.fillStyle = q < .75 || f.t % 2 ? f.c : '#fff'; const z = q < .4 ? 2 : q < .8 ? 1 : H; g.fillRect(snap(f.x), snap(f.y), z, z); } else if (f.type === 'msg') text(g, f.s, x, y, { a: .5, c: '#ffe890', size: f.size || 26 }); }
}
// ボス戦では、月も空も古びた墨絵のような色に沈む
function redden(im, col) { const c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return c; }
function scenery(g, cam, red = 0, cy = 0) {
  scene1(g, cam, ART.sky, ART.far, ART.mid, cy); if (red > 0) { g.save(); g.globalAlpha = red; scene1(g, cam, ART.sky2, ART.far2, ART.mid2, cy); g.restore(); }
}
function scene1(g, cam, sky, far, mid, cy = 0) {
  blit(g, sky, 0, 0); const tile = (im, f, v) => { const W = im.width / D, o = snap(cam * f) % W, y = snap(-cy * v); blit(g, im, -o, y); if (W - o < VW) blit(g, im, W - o, y); }; tile(far, .12, .2); tile(mid, .38, .42);
}
function render(g) {
  g.imageSmoothingEnabled = false;
  if (G.state === 'boot') return;
  if (G.state === 'roll') { g.fillStyle = '#0c1430'; g.fillRect(0, 0, VW, VH); return; } if (G.state === 'rank' && G.rank.view) { scenery(g, 200); return drawRanking(g); }
  if (G.state === 'title') return drawTitle(g); if (G.state === 'select') return drawSelect(g);
  const sh = G.shake > 0 && G.state === 'play' ? [Math.round((R0() - .5) * G.shake * .7), Math.round((R0() - .5) * G.shake * .7)] : [0, 0], cam = snap(G.cam);
  const B = G.boss; if (B) G.red = Math.min(1, (G.red || 0) + (B.dying ? -.02 : .012)); else G.red = 0; if (G.red < 0) G.red = 0;
  const cy = snap(G.cy); if (!G.room) { if (cy < 190) { scenery(g, cam, Math.round(G.red * 20) / 20, cy); g.save(); g.translate(0, snap(-cy * .42)); backLife(g, cam); if (st.sea) st.sea(g, cam); farLife(g, cam); g.restore(); } } g.save(); g.translate(-cam + sh[0], -cy + sh[1]);
  if (B) for (let i = 0; i < 5; i++) { const q = (G.t / 420 + i * .37) % 1, x = st.bossX + 40 + (i * 97) % 320 + Math.sin(G.t / 50 + i * 2) * 14; g.globalAlpha = Math.sin(q * Math.PI) * .5 * G.red; spr(g, S.wraith(((G.t >> 3) + i) % 6), x, 170 - q * 170, i % 2 === 1); g.globalAlpha = 1; }
  if (B && B.kind === 'umi') drawUmi(g, false); else if (B) { const bx = B.x, by = B.y; spr(g, S.ribs(), bx, by + 48); drawArm(g, bx - 60, by + 60, B.h[0], -1); drawArm(g, bx + 60, by + 60, B.h[1], 1); spr(g, S.jaw(), bx, by + 34 + B.jaw, false, B.flash > 2); spr(g, S.skull(B.rage), bx, by, false, B.flash > 2); if (B.s === 'fire' && B.t > 14) { g.globalCompositeOperation = 'lighter'; blit(g, S.glow(30, '#ff7030'), Math.round(bx) - 30, Math.round(by) + 12); g.globalCompositeOperation = 'source-over'; } }
  if (!G.room) { const a = Math.max(0, cam - 8), w = Math.min(VW + 16, st.w - a); drawLayers(g, cam); if (Math.abs(cy) < 215) g.drawImage(ART.world, a * D, 0, w * D, VH * D, a, 0, w, VH); if (cy < 4 && cy > -20) { g.fillStyle = '#3f3050'; g.fillRect(a, VH, w, 12); } }
  for (const [a, b] of st.pits) { if (b < cam || a > cam + VW || Math.abs(cy) > 200) continue; const R = pen(g); for (let y = 0; y < 12; y++) for (let i = 0; i < (b - a) / 14; i++) { const w = 4 + (i * 7 + y * 3) % 7, x = a + (i * 14 + y * 9 + G.t / (9 - y * .3) * (y % 2 ? 1 : -1) + 1600) % (b - a - w); R(x, GY + 14.5 + y * 1.5 + Math.sin(G.t / 20 + i) * .5, w, H, (st.water || ['#b8d8ff', '#6f94e0', '#4668b8', '#3a589f', '#2e4888'])[Math.min(4, y >> 1)]); } }
  drawToro(g, cam); for (const p of st.platforms) if (p.boat && p.x + p.w > cam && p.x < cam + VW) { drawBoat(g, p.x, p.y + boatY(p), p.w); }
  if (Math.abs(cy) < 200 && !G.room) drawLife(g, cam); drawMichi(g, cam); drawExtras(g, cam);
  for (const b of G.barrels) if (b.x > cam - 20 && b.x < cam + VW + 20) spr(g, S.barrel(), b.x, GY);
  for (const c of G.caps) { spr(g, S.captive(c.s ? c.t < 40 ? 3 : 1 + (c.t >> 2) % 2 : 0, c.v), c.x, c.y - (c.s && c.t < 40 ? Math.abs(Math.sin(c.t / 6)) * 6 : 0), c.s && c.t >= 40); if (c.cage) spr(g, S.ori(), c.x + (c.hitT ? (c.hitT % 2 ? 1 : -1) : 0), c.y, false, c.hitT > 3); if (!c.s && (c.t >> 5) % 3) text(g, '助けて', c.x, c.y - (c.cage ? 62 : 50), { a: .5, size: 24 }); }
  for (const i of G.items) if (i.t < 400 || i.t % 8 < 5) spr(g, i.k === 'tofu' ? S.tofuItem() : i.k === 'maki' ? S.maki() : S.item(i.k), i.x, i.y - (i.vy ? 0 : Math.abs(Math.sin(i.t / 14)) * 2));
  for (const e of G.en) drawEnemy(g, e);
  if (B && B.kind === 'umi') drawUmi(g, true); else if (B) { if (B.s === 'slam' && B.t < 60 && B.h[B.a].y < 90) { const h = B.h[B.a], w = 16 + (B.t % 8 < 4 ? 3 : 0); g.fillStyle = 'rgba(20,10,40,.6)'; g.fillRect(h.x - w | 0, GY + 2, w * 2, 4); g.fillStyle = '#ff5040'; g.fillRect(h.x - w | 0, GY + 1, w * 2, 1); } for (const h of B.h) spr(g, S.hand(h.p), h.x, h.y, h === B.h[1], B.flash > 2); }
  drawTomo(g, cam); drawKeiko(g, cam); drawHaz(g); drawPlayer(g);
  for (const s of G.shots) { if (s.k === 'bomb') spr(g, S.bomb(s.t >> 2), s.x, s.y); else if (s.k === 'hana') spr(g, S.hana(s.t >> 1), s.x, s.y); else if (s.k === 'shu') spr(g, S.shuriken((s.t >> 1) % 4), s.x, s.y); else { g.save(); g.translate(Math.round(s.x), Math.round(s.y)); g.rotate(Math.atan2(s.vy, s.vx)); const b = S.ball(0); blit(g, b.img, -b.ox, -b.oy); g.restore(); } }
  for (const s of G.es) { if (DRAWS[s.k]) DRAWS[s.k](g, s); else if (s.k === 'doku') drawDoku(g, s); else if (SPOUT[s.k]) drawSpout(g, s); else if (s.k === 'water') spr(g, S.water((s.t >> 2) % 2), s.x, s.y); else if (s.k === 'bean') spr(g, S.bean(), s.x, s.y); else if (s.k === 'fire') { g.globalCompositeOperation = 'lighter'; blit(g, S.glow(16, '#ff7030'), s.x - 16 | 0, s.y - 16 | 0); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(Math.round(s.x), Math.round(s.y)); g.rotate(Math.round(Math.atan2(s.vy, s.vx) / (Math.PI / 8)) * Math.PI / 8); const f = S.fire((s.t >> 2) % 6); blit(g, f.img, -f.ox, -f.oy); g.restore(); } else if (s.k === 'stone') { g.save(); g.translate(snap(s.x), snap(s.y)); g.rotate((s.t >> 2) * Math.PI / 4 * Math.sign(s.vx || 1)); spr(g, S.stone(), 0, 0); g.restore(); } else if (s.k === 'bone') { spr(g, S.bone((s.t >> 2) % 4), s.x, s.y); if (s.t % 8 < 5) { g.fillStyle = '#ff5040'; g.fillRect(s.x - 8 | 0, GY + 1, 16, 1); } } else { const R = pen(g); for (let i = -9; i < 9; i += H) { const h = Math.max(0, (14 + (s.t % 6 < 3 ? 2 : 0)) * (1 - Math.abs(i * Math.sign(s.vx) - 4) / 13)) + Math.sin(i * 3 + s.t) * 1.2; R(s.x + i, RY() - h, H, h, '#a888b8'); R(s.x + i, RY() - h, H, h * .55, '#e4d0e4'); R(s.x + i, RY() - h, H, 1.5, '#ffffff'); } } }
  drawFx(g); drawDeep(g, cam); g.restore();
  if (!G.lay && !G.room) drawAir(g, cam); drawOugi(g, cam);
  if (st.rain && G.red > 0) { const R = pen(g); g.globalAlpha = G.red * .55; for (let i = 0; i < 80; i++) { const y = (i * 53 + G.t * (6 + i % 3)) % 240 - 20, x = ((i * 97 - G.t * 2.2 - y * .3) % 420 + 420) % 420 - 20; R(x, y, H, 5 + i % 4, '#a8c4c4'); } g.globalAlpha = 1; }
  if (cy < 60 && !G.room) { g.globalAlpha = .9; const fo = snap(cam * 1.35) % 900; blit(g, ART.fore, -fo, 0); if (900 - fo < VW) blit(g, ART.fore, 900 - fo, 0); g.globalAlpha = 1; }
  g.save(); g.translate(0, Math.round(View.cy * D) / D); hud(g); g.restore();
}
function bar(g, x, y, w, h, v, c1, c2) { g.fillStyle = INK; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = '#e6c878'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#2c1c3c'; g.fillRect(x, y, w, h); g.fillStyle = c1; g.fillRect(x, y, Math.ceil(w * v), h); g.fillStyle = c2; g.fillRect(x, y, Math.ceil(w * v), 2); }
function shade(g, a) { g.fillStyle = `rgba(16,10,36,${a})`; g.fillRect(0, 0, VW, VH); }
function hud(g) {
  const p = G.pl, F = { size: 22 }, fude = { font: 'EdoFude' }; text(g, p.C.name, 4, 1, { size: 26, font: 'EdoFude' });
  for (let i = 0; i < p.C.hp; i++) spr(g, S.heart(i < p.hp), 50 + i * 14, 3); if (!G.ks) text(g, '残り ' + p.lives, 4, 17, { ...F, c: '#ffe890' });
  text(g, p.gun > 0 ? (p.gk === 'hana' ? '花火筒 ' : '火縄銃 ') + p.gun : '手裏剣', 50, 17, { ...F, c: p.gun > 0 ? '#ffb070' : '#cfe0f8' }); spr(g, S.bomb(0), 112, 27); text(g, p.bombs, 120, 17, F); if (!G.ks) text(g, String(G.score).padStart(6, '0'), VW - 5 - hudR(), 2, { a: 1, size: 26 });
  if (G.boss && !G.boss.dying && G.boss.s !== 'rise') { text(g, st.bossName, VW / 2, View.hv - 25, { a: .5, c: '#ffd0c0', size: 26 }); bar(g, 72, View.hv - 8, 240, 4, Math.max(0, G.boss.hp / G.boss.max), '#d8343c', '#ff8a78'); }
  if (!G.ks) hudLuck(g); hudHaz(g); hudOugi(g); hudExtras(g); hudKeiko(g); hudFade(g);
  if (G.go && (G.go >> 4) % 2) { text(g, '進め', VW - 34, 76, { a: 1, c: '#ffe060', size: 40, ...fude }); for (let i = 0; i < 18; i += H) { const h = 26 - i * 1.45; g.fillStyle = INK; g.fillRect(VW - 29 + i, 88 - h / 2 - 1, H, h + 2); g.fillStyle = i < 1 ? '#ffb090' : '#ff5a40'; if (i > H && i < 17) g.fillRect(VW - 29 + i, 88 - h / 2, H, h); } }
  if (G.intro) { g.globalAlpha = Math.min(1, (200 - G.intro) / 20, G.intro / 20); for (let j = 0; j < 58; j += H) { const e = Math.sin(j * .9) * 7 + Math.sin(j * 2.3) * 5; g.fillStyle = 'rgba(14,9,32,.82)'; g.fillRect(40 + e, 66 + j, VW - 80 - e * 1.5, H); } if (G.intro > CALL) { text(g, st.num, VW / 2, 69, { a: .5, c: '#ffd070', size: 28, ...fude }); text(g, st.name, VW / 2, 84, { a: .5, size: 60, ...fude }); } else text(g, '討伐開始', VW / 2, G.intro > CALL - 6 ? 63 : 68, { a: .5, size: G.intro > CALL - 6 ? 108 : 88, c: '#fff0d0', o: '#7a1c24', ...fude }); g.globalAlpha = 1; }
  if (G.state === 'pause') { shade(g, .7); text(g, '一休み', VW / 2, 46, { a: .5, size: 72, ...fude }); text(g, say('Enter 続ける', 'タップで続ける'), VW / 2, 110, { a: .5, c: '#ffe890' }); text(g, say('C キャラクター選択へ戻る', 'ここをタップ: キャラクター選択へ戻る'), VW / 2, 130, { a: .5 }); }
  if (G.state === 'over') { shade(g, .75); text(g, '無念', VW / 2, 34, { a: .5, size: 120, c: '#ff8070', ...fude }); text(g, say('Enter その場から続ける(この幕の得点は0に戻る)', 'タップでその場から続ける(この幕の得点は0に戻る)'), VW / 2, 122, { a: .5, c: '#ffe890' }); text(g, say('C キャラクター選択へ戻る', 'ここをタップ: キャラクター選択へ戻る'), VW / 2, 142, { a: .5 }); }
  if (G.state === 'name' || G.state === 'rank') drawRanking(g);
  if (G.state === 'clear') { shade(g, .6); text(g, '声 NIT ATR503 M001 名古屋工業大学 CC BY 3.0 を加工', VW - 4, 204, { a: 1, size: 17, c: '#b8b0d8' }); text(g, '討伐完了', VW / 2, G.t < 8 ? 4 : 12, { a: .5, size: G.t < 8 ? 126 : 104, c: '#ffd860', ...fude }); const s = Math.floor(G.time / 60), rows = [['倒した妖怪', G.kills + 1 + '体'], ['連れ帰った町の猫', G.held + '/' + st.captives.length + '匹'], ['見つけた招き猫', G.nekoN + '/' + G.nekoAll + '匹'], ['集めた小判', G.coinGot + '枚'], ['かかった時間', Math.floor(s / 60) + '分' + s % 60 + '秒'], ['倒れた回数', G.falls + '回'], ['この幕の得点', G.score - G.base]]; rows.forEach((r, i) => { if (G.t < 20 + i * 14) return; const y = 68 + i * 14.3, top = i === 6; text(g, r[0], 106, y, { size: top ? 32 : 26, c: top ? '#ffd860' : '#ffffff' }); text(g, r[1], 278, y, { a: 1, c: '#ffe890', size: top ? 32 : 26 }); if (i === 1 && G.heldP) text(g, (heldAll() ? '全員 +' : '褒美 +') + G.heldP, 284, y, { size: 22, c: '#ffc0d8' }); if (i === 5 && G.prize) text(g, (G.pure ? '無傷 +' : '褒美 +') + (G.prize + G.pure), 284, y, { size: 22, c: G.falls ? '#c8c0e8' : '#ff9a60' }); }); if (G.t > 100) text(g, G.falls ? '一度も倒れずに討つと、褒美 +' + PRIZE[0] : G.record ? 'この幕の新記録' : 'この幕の最高 ' + G.stageTop, VW / 2, 172, { a: .5, size: 22, c: '#c8c0e8' }); if (G.t > 90 && (G.t >> 5) % 2) { text(g, say('Enter で高得点者の一覧へ', 'タップで高得点者の一覧へ'), VW / 2, 184, { a: .5 }); } }
}
function drawTitle(g) { // 絵は title.js
  const t = G.t, F4 = i => (t + i * 23 >> 4) % 8;
  Title.draw(g, t, D, true, (w, x, y, z, flip, at) => { const sl = w === 0, s = S.cat('idle', F4(w), sl ? 'slash' : 'none', sl ? at > 14 ? 0 : at > 11 ? 1 : at > 7 ? 2 : 3 : 0, false, w), W = s.img.width / D * z, H = s.img.height / D * z; g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.imageSmoothingEnabled = false; g.drawImage(s.img, snap(-s.ox * z), snap(-s.oy * z), W, H); g.restore(); }, () => {
    if ((t >> 5) % 3) text(g, say('Enter で はじめる', 'タップで はじめる'), 138, 192, { a: .5, c: '#fff4d8', o: null, size: 24 }); if (G.best) text(g, '最高 ' + G.best, 325, 191, { a: .5, c: '#3a2a26', o: null, size: 24 });
  });
}
function drawSelect(g) {
  const R = pen(g); scenery(g, 200); shade(g, .45); text(g, '誰で行く?', VW / 2, 0, { a: .5, c: '#ffe890', size: 44, font: 'EdoFude' });
  CATS.forEach((c, i) => { const x = 50 + i * 95, on = i === G.sel; R(x - 43, 27, 86, 116, INK); R(x - 42.5, 27.5, 85, 115, on ? '#e6b83c' : '#5a4c80'); R(x - 41, 29, 82, 112, INK); R(x - 40.5, 29.5, 81, 111, on ? '#2360bd' : '#241c48'); if (on) for (let j = 0; j < 81; j += H) { const h = 3 + (8 - Math.abs(j % 16 - 8)) * 1.3; R(x - 40.5 + j, 140.5 - h, H, h, '#f2f0f4'); }
    const s = S.cat(on ? 'run' : 'idle', on ? (G.t >> 2) % 8 : 0, 'none', 0, false, i); g.drawImage(s.img, 14 * D, 26 * D, 62 * D, 50 * D, x - 40, 54, 93, 75); text(g, c.name, x, 28, { a: .5, c: on ? '#fff' : '#a8a0d0', size: 36, font: 'EdoFude' }); });
  const c = CATS[G.sel], s = STAGES[G.start || 0]; text(g, `${c.name}(${c.yomi}) ${c.trait}`, VW / 2, 142, { a: .5, c: '#ffd070', size: 28 }); text(g, `${c.note}。奥義「${OUGI[G.sel].name}」`, VW / 2, 158, { a: .5, size: 24 });
  R(82, 174, 220, 18, INK); R(82.5, 174.5, 219, 17, '#2c2768'); text(g, `${s.num} ${s.name}`, VW / 2, 174, { a: .5, size: 26, font: 'EdoFude' }); const sb = stageBest(G.start || 0); if (sb) text(g, '最高 ' + sb, VW - 5, 176, { a: 1, size: 20, c: '#ffe890' }); for (const [x, k] of [[92, -1], [292, 1]]) for (let j = 0; j < 5; j += H) R(x - (5 - j), 183 + k * (j - 2.5), (5 - j) * 2, H, '#ffd070'); text(g, say('← → で猫、↑ ↓ で幕を選び、Enter で決定', '猫をタップ、もう一度で決定。下の帯で幕を選ぶ'), VW / 2, 194, { a: .5, c: '#c8c0e8', size: 20 });
}

/* ---------- 入力と起動 ---------- */
const MAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', KeyX: 'jump', Space: 'jump', KeyK: 'jump', KeyZ: 'fire', KeyJ: 'fire', KeyC: 'bomb', KeyL: 'bomb', KeyF: 'sp', KeyI: 'sp', Enter: 'start', Escape: 'start', KeyP: 'start' };
const keys = {}, touch = {};
let clearTouch = () => {};
const isTouch = () => document.body.classList.contains('touch'), say = (k, t) => isTouch() ? t : k; // キーボードとスマホで案内の言葉を変える
function readInput() {
  if (Dlg.el && !Dlg.el.hidden) { for (const n in latch) latch[n] = false; return {}; } // 文字の窓が出ている間は、うしろのゲームを動かさない
  const k = {}; for (const n in K) { k[n] = !!(keys[n] || touch[n] || latch[n]); latch[n] = false; }
  for (const p of (navigator.getGamepads ? navigator.getGamepads() : [])) { if (!p) continue; const b = i => p.buttons[i] && p.buttons[i].pressed; k.left ||= b(14) || p.axes[0] < -.4; k.right ||= b(15) || p.axes[0] > .4; k.up ||= b(12) || p.axes[1] < -.5; k.down ||= b(13) || p.axes[1] > .5; k.jump ||= b(0); k.fire ||= b(2); k.bomb ||= b(1) || b(3); k.sp ||= b(5) || b(4); k.start ||= b(9); }
  return k;
}
async function boot() {
  const cv = document.getElementById('screen'), low = mk(VW * D, VH * D), lg = low.getContext('2d'), g = cv.getContext('2d'); lg.scale(D, D);
  try { G.best = +localStorage.getItem('ayakashi-il-best2') || 0; } catch (e) {}
  try { for (const n in FONT_DATA) { const f = new FontFace(n, `url(data:font/woff2;base64,${FONT_DATA[n]})`); await f.load(); document.fonts.add(f); } } catch (e) {}
  setStage(0); G.state = 'title';
  // 背の低い横画面(iPhone の Safari など)では、遊んでいる間だけ上下を切り取って大きく映し、縦にも猫を追いかける
  const viewH = () => { const b = View.box; return G.state !== 'play' || G.yo || !document.body.classList.contains('land') || !b ? VH : clamp(Math.ceil(VW * b.height / b.width), st.si || st.ex && st.ex.tap ? VH : G.boss || st.mt ? 184 : 150, VH); };
  const fit = () => { const el = document.getElementById('stage'), pad = getComputedStyle(el), bx = localRect(el), box = { width: bx.width - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight), height: bx.height }, d = window.devicePixelRatio || 1, HV = (View.box = box, View.hv = viewH()), s = Math.min(box.width / VW, box.height / HV), k = typeof HD !== 'undefined' ? 1 : Math.max(1, Math.ceil(s * d / D - .02)); cv.width = VW * D * k; cv.height = HV * D * k; cv.style.width = Math.floor(VW * s) + 'px'; cv.style.height = Math.floor(HV * s) + 'px'; }; layout(); fit(); addEventListener('resize', fit); new ResizeObserver(fit).observe(document.getElementById('stage'));
  const set = (e, v) => { const n = MAP[e.code]; if (!n) return; if (e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (v) Snd.unlock(); keys[n] = v; };
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('button') && (e.code === 'Enter' || e.code === 'Space')) return; set(e, true); }); addEventListener('keyup', e => set(e, false));
  const release = () => { for (const n in keys) keys[n] = false; clearTouch(); if (G.state === 'play') G.state = 'pause'; if (document.hidden && Snd.ac) Snd.ac.suspend(); }; addEventListener('blur', release); document.addEventListener('visibilitychange', () => { if (document.hidden) release(); else if (Snd.ac) Snd.ac.resume().catch(() => {}); });
  const mb = document.getElementById('mute'), toggleMute = () => { Snd.mute = !Snd.mute; mb.textContent = tr(Snd.mute ? '音を出す' : '音を消す'); Music.vol(); }, bb = document.getElementById('bgm'); bb.addEventListener('click', () => { Snd.unlock(); Music.on = !Music.on; bb.textContent = tr(Music.on ? '音楽を消す' : '音楽を出す'); Music.vol(); bb.blur(); }); mb.addEventListener('click', () => { Snd.unlock(); toggleMute(); mb.blur(); });
  clearTouch = initTouch(touch, () => Snd.unlock());
  const tap = n => { touch[n] = true; setTimeout(() => touch[n] = false, 80); };
  cv.addEventListener('pointerdown', e => {
    Snd.unlock(); window.focus(); const r = localRect(cv), [lx, ly] = toLocal(e.clientX, e.clientY), x = (lx - r.left) / r.width * VW, y = (ly - r.top) / r.height * VH;
    if (G.state === 'select') { if (G.menuS === 'select' && G.menuT < 20 || G.menuS === 'over' || G.menuS === 'pause') return; const i = clamp(Math.floor(x / VW * 4), 0, 3); if (y > 170) tap(x < 138 ? 'up' : 'down'); /* 帯の左の▲は前の幕、ほかは次の幕 */ else if (y > 142) tap('start'); else if (i === G.sel) tap('start'); else { G.sel = i; Snd.play('pick'); Snd.nanori(i); } }
    else if (G.state === 'name') nameTap(x, y); else if (G.state === 'rank' || G.state === 'zukan') return; else if (G.state === 'jizo') { if (x > 56 && x < 328 && y > 78 && y < 181) tap(y < 112 ? 'start' : y < 146 ? 'jump' : 'bomb'); } else if (G.state === 'pause' && st.mt && x > 236 && y < 44) tap('up'); else if (G.state === 'pause' || G.state === 'over') { if (!onKaeru(x, y)) tap('start'); else if (menuReady()) { Snd.play('pick'); toMenu('select'); } } else if (G.state === 'mono') tap(monoTap(x, y)); else if (G.state === 'title' && langTap(x, y)) return; else if (G.state === 'play' && st.ex && st.ex.tap) st.ex.tap(x, y); else if (G.state !== 'play' || G.ry || G.yo) tap('start');
  });
  cv.addEventListener('click', e => { if (G.state !== 'rank' && G.state !== 'zukan') return; const r = localRect(cv), [lx, ly] = toLocal(e.clientX, e.clientY); (G.state === 'zukan' ? zukanTap : rankClick)((lx - r.left) / r.width * VW, (ly - r.top) / r.height * VH); });
  const rk = document.getElementById('ranks'); rk.addEventListener('click', () => { rk.blur(); if (G.state === 'title' || G.state === 'select') rankView(); }); const zb = document.getElementById('zukan'); zb.addEventListener('click', () => { zb.blur(); Snd.unlock(); if (G.state === 'title' || G.state === 'select') zukanOpen(); }); const eb = document.getElementById('endroll'); eb.addEventListener('click', () => { eb.blur(); Snd.unlock(); if (G.state === 'title' || G.state === 'select') rollOpen(); }); Dlg.init(); Lang.dom(); rankLink(); keikoInit();
  // 読み込み直しのあとは、操作があるまでブラウザが音を止める。止まっている間だけ案内を出す
  const silent = document.getElementById('silent'); for (const n of ['pointerdown', 'click', 'keydown', 'touchend']) addEventListener(n, () => Snd.unlock(), true);
  let last = performance.now(), acc = 0, lastB = null; const DT = 1000 / 60;
  const loop = now => { requestAnimationFrame(loop); if (layout()) { fit(); dispatchEvent(new Event('viewchange')); } /* iPhone では向きの変化が届かないことがあるので、毎回見る */ if (G.auto) return; acc = Math.min(acc + now - last, DT * 4); last = now; let n = 0; chooseMusic(); silent.hidden = !!Snd.ac && Snd.ac.state === 'running'; document.body.classList.toggle('play', G.state === 'play' && !G.ry && !G.yo && !(st.ex && st.ex.tap)); document.body.classList.toggle('title', G.state === 'title'); document.body.classList.toggle('calm', G.state === 'over' || G.state === 'mono' || G.state === 'clear' || G.state === 'play' && !!(G.ry || G.yo || st.ex && st.ex.tap)); /* 連打した指が、操作ボタンの場所に出る音や全画面のボタンに当たらないように */ document.body.classList.toggle('menu', G.state === 'title' || G.state === 'select'); document.getElementById('dojo').hidden = rk.hidden = zb.hidden = G.state !== 'title' && G.state !== 'select'; document.body.classList.toggle('rank', G.state === 'name' || G.state === 'rank' || G.state === 'zukan' || G.state === 'roll'); eb.hidden = G.state !== 'title' && G.state !== 'select' || typeof Roll === 'undefined' || !Roll.seen(); ougiBtn(); keikoUi(); if (G.pl && G.pl.bombs !== lastB) document.getElementById('left').textContent = lastB = G.pl.bombs; while (acc >= DT - .5) { step(readInput()); acc -= DT; n++; } if (viewH() !== View.hv) { fit(); View.cy = Math.min(200 - View.hv, 99); } if (View.hv < VH) { const m = Math.max(0, 200 - View.hv), t = clamp(G.pl.y - G.cy - 104, 0, m); View.cy = G.boss || st.mt ? m : View.cy + (t - View.cy) * .14; } else View.cy = 0;
    if (n) { lg.clearRect(0, 0, VW, VH); render(lg); g.imageSmoothingEnabled = false; g.drawImage(low, 0, Math.round(View.cy * D), VW * D, View.hv * D, 0, 0, cv.width, cv.height); } }; requestAnimationFrame(loop);
}
boot();
