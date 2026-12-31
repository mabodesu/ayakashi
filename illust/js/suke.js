// 助太刀: 決まった区間にある「呼び笛」を取ると、選ばなかった3匹が、幕の中で1匹ずつ順に助けに来る。25秒ほど一緒に戦って去る。傷は負わない。
// 笛は空、地上、地下の同じあたりに1つずつあり、どれか1つを取ると、その区間のほかの笛は消える
const SUKE_T = 1500, SUKE_AT = { 1: [2010, 3890, 5800], 2: [2010, 4476, 5230] };
const SUKE = [
  { s: '世阿弥、見参', w: '見事な舞であった', cd: 25, reach: 36, far: 26 },
  { s: '雪舟、見参', w: 'よい絵が描けた', cd: 74, reach: 150, far: 96 },
  { s: '利休、見参', w: 'お粗末さまでした', cd: 31, reach: 34, far: 26 },
  { s: '芭蕉、見参', w: '旅に戻るとしよう', cd: 17, reach: 190, far: 84 }];
const sukeKey = () => st === STAGE1 ? 1 : 2, sukeDown = p => p.dead || p.climb || p.well;
function startSuke() {
  G.al = null; G.upT = 0; G.fue = []; const who = [0, 1, 2, 3].filter(i => i !== G.pl.who);
  if (st.up) SUKE_AT[sukeKey()].forEach((x0, i) => { for (const lay of [0, 'up', 'down']) { const L = lay ? st[lay] : st, off = lay ? LO[lay] : 0; let x = x0;
    // 穴、段、戸、蔦と重ならない所まで右へずらす
    const bad = v => L.pits.some(([a, b]) => v > a - 20 && v < b + 20) || st.platforms.some(q => (q.lay || 0) === lay && !(q.arc > 0) && v > q.x - 14 && v < q.x + q.w + 14 && q.y < GY + off - 2 && q.y > GY + off - 60) || st.climbs.some(c => Math.abs(c.x - v) < 22) || [].concat(L.door || []).some(d => Math.abs(d - v) < 26);
    for (let k = 6; bad(x) && k < 700; k += 6) x = x0 + (k % 12 ? 1 : -1) * (k >> 1); G.fue.push({ i, lay, x, y: GY + off, who: who[i] }); } });
}
function sukeCall(w) {
  const p = G.pl, C = CATS[w]; Snd.play('fue'); G.al = { who: w, C, x: clamp(p.x - p.dir * 90, G.cam + 8, G.cam + VW - 8), y: p.y - 120, vx: 0, vy: 0, dir: p.dir, on: false, anim: 0, arm: 'none', at: 0, cd: 40, t: 0, life: SUKE_T, lay: G.lay, heal: 240, chain: 0, set: null, warp: 0 };
  showCard(SUKE[w].s); fx('puff', G.al.x, G.al.y, { life: 20 });
}
function sukeWarp(a) { const p = G.pl; a.x = clamp(p.x - p.dir * 24, G.cam + 10, G.cam + VW - 10); a.y = p.y - 34; a.vy = 0; a.vx = 0; a.on = false; a.lay = G.lay; a.warp = 40; a.arm = 'none'; a.at = 0; for (let i = 0; i < 2; i++) fx('puff', a.x, a.y - 12, { life: 18, t: -i * 4 }); }
function sukeStep() {
  const p = G.pl; if (st.sky) return soraSuke(); if (G.upT > 0) G.upT--; if (G.room || G.ks) return;
  if (!p.dead && !G.boss) for (const f of G.fue) if (f.lay === G.lay && hitBox(pbox(), { x: f.x - 14, y: f.y - 34, w: 28, h: 34 })) { G.fue = G.fue.filter(o => o.i !== f.i); sukeCall(f.who); break; }
  const a = G.al; if (!a) return; a.t++; if (a.warp) a.warp--; if (a.cd > 0) a.cd--; if (a.at > 0 && !--a.at) a.arm = 'none';
  if (a.bye) { a.bye++; a.x += a.vx; a.y += a.vy; a.vy += .2; a.vx = -a.dir * 1.6; if (a.bye > 46) { fx('puff', a.x, a.y - 14, { life: 18 }); G.al = null; } return; }
  if (sukeDown(p)) { a.hide = 1; return; } if (a.lay !== G.lay || a.hide) { a.hide = 0; if (a.lay !== G.lay || Math.abs(a.y - p.y) > 90) sukeWarp(a); }
  if (--a.life <= 0 || G.boss && G.boss.dying) { a.bye = 1; a.vy = -4.6; a.arm = 'none'; a.at = 0; fx('msg', a.x, a.y - 56, { s: SUKE[a.who].w, vy: -.3, life: 80 }); Snd.play('jump'); return; }
  const Q = SUKE[a.who], wet = swims(a) || swims(p);
  // 一番近い妖怪を狙い、いなければ猫のそばへ
  let o = null, od = 1e9; for (const q of foesIn()) { const x = q.box.x + q.box.w / 2, y = q.box.y + q.box.h / 2, d = Math.abs(x - a.x) + Math.abs(y - a.y + 16) * .8; if (x > G.cam + 6 && x < G.cam + VW - 6 && d < od) { od = d; o = { q, x, y, w: q.box.w / 2 }; } }
  const dx = o ? o.x - a.x : p.x - p.dir * 34 - a.x, dy = o ? o.y - (a.y - 16) : p.y - a.y, gap = o ? Math.abs(dx) - o.w : Math.abs(dx), want = o ? Q.far : 12, spd = a.C.spd * 1.15;
  let mv = gap > want ? Math.sign(dx) : o && Q.reach > 60 && gap < want - 40 ? -Math.sign(dx) : 0; if (a.arm === 'slash' && a.on) mv *= .4; if (o) a.dir = Math.sign(dx) || a.dir; else if (mv) a.dir = mv; else a.dir = p.dir; a.vx = mv * spd;
  if (wet) { a.x += a.vx * .8; a.y += clamp((o && Q.reach < 60 ? o.y + 16 : p.y - 8) - a.y, -1.7, 1.7); a.on = false; a.vy = 0; }
  else {
    const edge = mv && a.on && inPit(a.x + mv * 16); if (a.on && (edge || (dy < -34 && Math.abs(dx) < 120 && a.t % 26 === 0))) { a.vy = edge ? -5.6 : -6.6; a.on = false; Snd.play('jump', a.x); }
    if (a.on && !o && dy > 24) a.drop = 10; if (a.drop > 0) { a.drop--; a.on = false; }
    a.vy = Math.min(a.vy + .29, 7); a.x += a.vx; const y1 = a.y + a.vy, f = a.vy >= 0 ? floorAt(a.x, a.y, a.on ? Math.max(y1, a.y + 2.5) : y1, a.drop > 0) : null; if (f !== null) { a.y = f; a.vy = 0; a.on = true; } else { a.y = y1; a.on = false; }
  }
  a.x = clamp(a.x, G.cam + 10, G.cam + VW - 10); a.anim += Math.abs(a.vx) * .18 + (mv ? 0 : .05);
  if (!a.warp && (a.y > RY() + (wet ? 40 : 34) || Math.abs(a.y - p.y) > 170)) return sukeWarp(a);
  if (a.who === 2 && --a.heal <= 0) { if (p.hp < p.C.hp) { p.hp++; a.heal = 420; Snd.play('item'); fx('msg', p.x, p.y - 52, { s: '一服どうぞ、体力+1', vy: -.3, life: 70 }); for (let i = 0; i < 8; i++) fx('petal', p.x, p.y - 20, { vx: (R0() - .5) * 3, vy: -R0() * 2, c: i % 2 ? '#a8d878' : '#ffffff', life: 34 }); } else a.heal = 30; }
  if (o && !a.cd && gap < Q.reach && Math.abs(dy) < (Q.reach > 60 ? 130 : 46)) {
    a.dir = Math.sign(dx) || a.dir; a.cd = Q.cd;
    if (Q.reach < 60) { a.arm = 'slash'; a.at = 17; a.chain = (a.chain + 1) % 3; a.set = new Set(); Snd.play('slash', a.x); }
    else if (a.who === 1) { a.arm = 'bomb'; a.at = 18; G.shots.push({ k: 'bomb', x: a.x + a.dir * 8, y: a.y - 30, vx: dx / 40, vy: clamp(-4 + dy / 40, -6.5, -1), t: 0, al: 1 }); Snd.play('throw', a.x); }
    else { const l = Math.hypot(dx, dy + 6) || 1; a.arm = 'throw'; a.at = 11; G.shots.push({ k: 'shu', t: 0, dmg: 1, set: new Set(), x: a.x + a.dir * 12, y: a.y - 22, vx: dx / l * 6, vy: (dy + 6) / l * 6, al: 1 }); Snd.play('throw', a.x); }
  }
  if (a.arm === 'slash' && a.at <= 14 && a.at >= 6) { const w = 38 + a.C.reach, b = { x: a.dir > 0 ? a.x - 4 : a.x + 4 - w, y: a.y - 48, w, h: 52 }; for (const q of foesIn()) if (!a.set.has(q.ref) && hitBox(b, q.box)) { a.set.add(q.ref); q.hit(a.C.sword, a.dir); } G.es = G.es.filter(s => { if (!s.cut || !hitBox(b, { x: s.x - 6, y: s.y - 6, w: 12, h: 12 })) return true; Snd.play('clang'); return false; }); }
}
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a);
  Object.assign(CRY, { fue: () => { for (const [t, d] of [[0, .12], [.17, .12], [.34, .5]]) { T(2300, 2520, d, 'sine', .5, t); T(2330, 2480, d, 'triangle', .3, t); N(d, 5200, 4600, .25, t, 3); } }, oneup: () => [659, 784, 1319, 1047, 1175, 1568].forEach((f, i) => T(f, f, .16, 'triangle', .55, i * .085)) }); Object.assign(LV, { fue: 1.2, oneup: 1.5 });
}
