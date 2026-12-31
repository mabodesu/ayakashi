// 第六幕 妖怪城の城壁を登る。上から転がる鉄球は武器でも奥義でも壊せず、跳んで避ける。打ち出の小槌を取ると、しばらく無敵になり、鉄球も砕ける。
// ここは足場の置き方、登る、跳ぶ、鉄球、妖怪、ボス、音。絵は hd30_shiro.js(城)と hd31_yokai11.js(妖怪)
const STAGE6 = {
  name: '鉄球の妖怪城', num: '第六幕', bgm: 'stage6', bossBgm: 'boss6', boss: 'osakabe', bossName: '長壁姫', si: 1, w: VW, bossX: 1e6, pits: [], platforms: [], tofu: [], coins: [], barrels: [], spawns: [], waves: [], haz: [], climbs: [], houses: [], neko: [], captives: [], fue: [],
  zones: [[0, '石垣'], [1000, '白壁'], [2000, '嵐の大屋根'], [3000, '黒壁の大天守'], [4000, '天守の上']], jizo: [1000, 2000, 3000, 4000]
};
STAGES.push(STAGE6);
const SH = 58, SY = n => GY - SH * n; // 1つの段の高さ、n 段目の高さ
const SITEN = [0, 6, 12, 18, 24]; // 区切りの段(下が全部ふさがった広い段)
// 足場: [段, 左端, 右端, 左端の下がり, 右端の下がり]。鉄球は低い方へ転がる
const SIF = [
  [0, 0, 384, 0, 0], [1, 44, 384, 7, -7], [2, 0, 340, -7, 7], [3, 44, 384, 7, -7], [4, 0, 340, -7, 7], [5, 44, 384, 7, -7],
  [6, 0, 384, 0, 0], [7, 0, 150, -4, 4], [7, 234, 384, 4, -4], [8, 0, 150, -4, 4], [8, 234, 384, 4, -4], [9, 70, 384, 7, -7], [10, 0, 140, -4, 4], [10, 208, 384, 4, -4], [11, 0, 320, -7, 7],
  [12, 0, 384, 0, 0], [13, 46, 192, 10, -6], [13, 192, 338, -6, 10], [14, 0, 156, -5, 6], [14, 228, 384, 6, -5], [15, 46, 192, 10, -6], [15, 192, 338, -6, 10], [16, 0, 156, -5, 6], [16, 228, 384, 6, -5], [17, 46, 192, 10, -6], [17, 192, 338, -6, 10],
  [18, 0, 384, 0, 0], [19, 44, 384, 7, -7, 120, 176, 220, 276], [20, 0, 340, -7, 7, 96, 148, 196, 248], [21, 44, 384, 7, -7, 110, 160, 190, 240], [22, 0, 340, -7, 7, 104, 156, 156, 208, 208, 260], [23, 44, 384, 7, -7, 116, 168, 168, 220, 240, 280],
  [24, 0, 384, 0, 0], [24.8, 0, 132, -4, 4], [24.8, 252, 384, 4, -4], [25.55, 98, 286, 0, 0]
].flatMap(([n, x0, x1, a, b, ...k]) => { const at = x => SY(n) + a + (b - a) * (x - x0) / (x1 - x0), L = [], put = (p, q, kz) => q > p && L.push({ n, x0: p, x1: q, y0: at(p), y1: at(q), kz }); let c = x0; for (let j = 0; j < k.length; j += 2) { put(c, k[j], 0); put(k[j], k[j + 1], 1); c = k[j + 1]; } put(c, x1, 0); return L; }).map((f, i) => ({ ...f, i, z: SITEN.filter(v => v <= f.n).length - 1, off: 0, ct: 0 })); // kz: 乗るとくずれる板
const siY = (f, x) => f.lift ? f.y : f.y0 + (f.y1 - f.y0) * Math.max(0, Math.min(1, (x - f.x0) / (f.x1 - f.x0))), siDown = f => f.lift || Math.abs(f.y1 - f.y0) < .5 ? 0 : Math.sign(f.y1 - f.y0);
// 梯子: [横の位置, 下の段, 上の段]
const SIH = [[84, 0, 1], [304, 1, 2], [172, 1, 2], [80, 2, 3], [300, 3, 4], [88, 4, 5], [208, 4, 5], [306, 5, 6],
  [48, 6, 7], [336, 6, 7], [298, 7, 8], [100, 8, 9], [340, 8, 9], [44, 10, 11], [288, 10, 11], [62, 11, 12],
  [84, 12, 13], [300, 12, 13], [122, 13, 14], [262, 13, 14], [76, 14, 15], [308, 14, 15], [124, 15, 16], [260, 15, 16], [86, 16, 17], [298, 16, 17], [192, 17, 18],
  [346, 18, 19], [68, 19, 20], [306, 20, 21], [76, 21, 22], [306, 22, 23], [84, 23, 24], [44, 24, 24.8], [340, 24, 24.8], [116, 24.8, 25.55], [268, 24.8, 25.55]
].map(([x, a, b]) => { const f = n => SIF.find(f => f.n === n && x >= f.x0 && x <= f.x1); return { x, a: f(a), b: f(b), yb: siY(f(a), x), yt: siY(f(b), x) }; });
const SIL = [{ x: 157, w: 70, a: 6, b: 8, lift: 1 }, { x: 143, w: 62, a: 9, b: 10, lift: 1 }]; // 縄でつった昇り降りの台
const SIKO = [[240, 2], [40, 4], [350, 8], [330, 10], [330, 14], [40, 16], [364, 21], [22, 22]]; // 小槌の置き場所
const SICAT = [[32, 2, 0], [32, 8, 1], [352, 14, 2], [32, 16, 0], [328, 20, 1]]; STAGE6.captives = SICAT; // 町の猫
const SIONI = [[250, 1], [120, 3], [280, 5], [100, 7], [300, 9], [80, 11], [140, 13], [330, 15], [250, 17], [210, 18], [310, 19], [300, 21], [40, 22], [320, 23]], SIMADO = [[262, 8], [66, 10], [262, 10], [102, 14], [262, 16]]; // 鬼火と、朱の盤が顔を出す窓
const SICOIN = [[120, 1, 5], [250, 2, 3], [120, 3, 6], [120, 4, 5], [130, 5, 4], [20, 7, 4], [300, 7, 3], [60, 8, 4], [200, 9, 6], [70, 10, 3], [240, 10, 3], [120, 11, 6], [120, 13, 3], [230, 13, 3], [30, 14, 3], [100, 15, 4], [240, 15, 3], [80, 16, 3], [250, 16, 2], [110, 17, 3], [220, 17, 4], [120, 19, 4], [220, 19, 4], [96, 20, 4], [196, 20, 4], [112, 21, 3], [192, 21, 3], [106, 22, 9], [118, 23, 10]];
const SITO = [[348, 6], [26, 12], [192, 18], [336, 24]]; // 鉄鼠が鉄球を落とす所
const siF = (x, y0, y1) => { let b = null, by = 1e9; for (const f of G.si.F) { if (f.off || x < f.x0 - 4 || x > f.x1 + 4) continue; const y = siY(f, x); if (y0 <= y + (f.lift ? 4 : .6) && y1 >= y && y < by) { b = f; by = y; } } return b; };
const siHere = (x, y, n) => SIF.find(f => f.n === n && x >= f.x0 && x <= f.x1);

/* ---------- 始まりと区切り ---------- */
function startShiro(part = 0) {
  const S = G.si = { part, B: [], t: 0, F: [...SIF, ...SIL.map(l => ({ ...l, x0: l.x, x1: l.x + l.w, y: SY(l.a) }))], ham: 0, stopT: 0, over: 0, kudaki: 0, thr: 0, ko: SIKO.map(([x, n], i) => ({ i, x, y: siY(siHere(x, 0, n), x), on: 1 })), mado: SIMADO.map(([x, n], i) => ({ i, x, y: siY(siHere(x, 0, n), x), t: i * 70, s: 0, n })), kaze: 0, kt: 200, secT: 0, tip: 1, oti: [], sum: [] };
  for (const f of SIF) f.off = f.ct = 0; const X0 = part ? 40 : 150; Object.assign(G.pl, { x: X0, y: SY(SITEN[part]), on: true, fl: siHere(X0, 0, SITEN[part]), climb: null, dir: part ? 1 : -1, safe: 40 }); S.py = G.pl.y; S.px = X0; G.nekoAll = 0; G.nekoN = 0;
  G.caps = SICAT.map(([x, n, v]) => ({ cage: 0, x, y: siY(siHere(x, 0, n), x), item: null, v, s: 0, t: 0 }));
  G.coins = SICOIN.flatMap(([x, n, k]) => Array.from({ length: k }, (_, i) => { const X = x + i * 16; return { x: X, y: siY(siHere(X, 0, n) || SIF[0], X) - 12 }; })); G.coinAll = G.coins.length;
  G.en = SIONI.map(([x, n], i) => { const f = siHere(x, 0, n); return { type: 'onibi', x, y: siY(f, x), f, vx: 0, vy: 0, dir: i % 2 ? 1 : -1, t: i * 17, s: 0, cd: 0, flash: 0, hp: 2, on: true }; });
  for (let i = 0; i < 1; i++) S.T = { x: SITO[0][0], y: SY(SITO[0][1]), t: 0, s: 0 };
  siPart(part, true); G.cy = siCam();
}
function siPart(i, first) {
  const S = G.si; S.part = i; S.secT = 0; for (const b of S.B) fx('puff', b.x, b.y - 8, { life: 20 }); S.B = []; S.thr = 100; S.kaze = 0;
  if (i < 4) { S.T = { x: SITO[i][0], y: SY(SITO[i][1]), t: 0, s: 0 }; const z = SITEN[i]; for (const [n, x] of [[2, .6], [3, .3], [4, .7], [5, .4]]) { const L = SIF.filter(f => f.n === z + n), f = L[n % L.length]; siBall(f.x0 + (f.x1 - f.x0) * x, null, f); } } else { S.T = null; siBoss(); }
  if (!first) { const p = G.pl; p.hp = Math.min(p.C.hp, p.hp + 3); showCard(STAGE6.zones[i][1]); G.jz[i - 1] = 1; Tsuzuki.put(i - 1); Snd.play('save'); }
}
function siFrom(i) { const p = G.pl; startShiro(i); G.falls = 1; G.hurts = 1; for (let j = 0; j < i; j++) G.jz[j] = 1; G.coins = G.coins.filter(c => c.y < p.y - 20); G.caps = G.caps.filter(c => c.y < p.y); G.en = G.en.filter(e => e.y < p.y); }
const siCam = () => { const S = G.si, p = G.pl, base = SY(SITEN[S.part]) - GY; return S.part === 4 ? base - 8 : clamp(p.y - 140, SY(SITEN[S.part + 1]) - 104, base); };

/* ---------- 鉄球 ---------- */
function siBall(x, y, f, o = {}) { const S = G.si, big = o.big ?? (S.part === 2 && R0() < .3); const b = { x, y: y ?? siY(f, x), f: f || null, vx: 0, vy: 0, dir: f ? siDown(f) || 1 : o.dir || 1, r: big ? 10.5 : 8, big, a: R0() * 6, t: 0, h: null, skip: null, ...o, seen: new Set() }; S.B.push(b); return b; }
const siSpd = () => [1.2, 1.3, 1.4, 1.35, 1.35][G.si.part] * (G.boss && G.boss.rage ? 1.12 : 1);
function siBalls() {
  const S = G.si, p = G.pl, V = siSpd(); S.B = S.B.filter(b => {
    if (b.go) { const B = G.boss; b.t++; b.a += .5; if (!B || B.dying) return false; const dx = B.x - b.x, dy = B.y - 34 - b.y, d = Math.hypot(dx, dy); b.x += dx / d * 7.5; b.y += dy / d * 7.5; if (b.t % 2 === 0) fx('spark', b.x, b.y - 8, { vx: -dx / d * 2, vy: -dy / d * 2, life: 14 }); if (d < 12) { siHitB(8, 1); boom(b.x, b.y - 8, 1.4); return false; } return true; }
    if (S.stopT > 0) return true; b.t++;
    if (b.h) { b.y += 1.7; b.a += .1; b.x += (b.h.x - b.x) * .3; if (b.t % 12 === 0) Snd.play('tetsuStep', b.x); if (b.y >= b.h.yb) { b.f = b.h.a; b.y = siY(b.f, b.x); b.h = null; b.dir = siDown(b.f) || (R0() < .5 ? -1 : 1); } }
    else if (b.f) {
      const x0 = b.x; b.x += b.dir * V; b.a += b.dir * V / b.r; b.y = siY(b.f, b.x); if (b.t % 34 === 0) Snd.play('tetsuRoll', b.x);
      for (const h of SIH) if (h.b === b.f && (x0 - h.x) * (b.x - h.x) <= 0 && !b.seen.has(h)) { b.seen.add(h); if (h.a.z >= S.part && p.y > b.y + 20 && !b.big && p.climb !== h && R0() < .24) { b.h = h; b.x = h.x; b.t = 0; break; } }
      if (!b.h && (b.f.off || b.x < b.f.x0 || b.x > b.f.x1)) { b.f = null; b.vy = 0; }
    } else { const y0 = b.y; b.vy = Math.min(b.vy + .24, 5.5); b.x += b.dir * V * .62; b.y += b.vy; b.a += .1 * b.dir; const f = b.vy > 0 ? SIF.find(f => !f.off && f !== b.skip && b.x >= f.x0 && b.x <= f.x1 && y0 <= siY(f, b.x) + .5 && b.y >= siY(f, b.x)) : null; if (f) { b.f = f; b.y = siY(f, b.x); b.dir = siDown(f) || b.dir; b.skip = null; const hard = b.vy > .8; if (hard) { Snd.play('tetsu', b.x); fx('dust', b.x, b.y, { life: 12 }); } if (hard && b.big) G.shake = Math.max(G.shake, 3); } }
    if (b.x < -14 || b.x > VW + 14 || b.y > G.cy + VH + 150) return false;
    if (p.dead) return true; const dx = Math.abs(b.x - p.x), up = b.y - p.y;
    if (!p.on && !p.climb && dx < 9 && up > 8 && up < 52 && !b.ov && b.f && p.fromF && p.fromF.n === b.f.n) { b.ov = 1; if (S.over++ < 60) addScore(b.big ? 900 : 500); luck(2); kiUp(6); Snd.play('tobi'); fx('msg', p.x, p.y - 44, { s: '見事', vy: -.4, life: 36, size: 20 }); }
    const hr = b.r * .78; if (dx < hr + 5 && b.y - hr * 2 < p.y - 2 && b.y > p.y - (S.ham ? 40 : 28)) { if (S.ham > 0) { siKudaku(b); return !!b.go; } if (p.inv <= 0) { hurt(); Snd.play('tetsu', b.x); } }
    return true;
  });
}
function siKudaku(b) {
  const S = G.si; S.kudaki++; S.swing = 12; Snd.play('kudaku', b.x); G.shake = Math.max(G.shake, 6); kiUp(4); if (S.kudaki <= 40) addScore(500); luck(1); for (let i = 0; i < 12; i++) fx('spark', b.x, b.y - 8, { vx: (R0() - .5) * 7, vy: -R0() * 5, life: 26 });
  if (G.boss && !G.boss.dying && G.boss.s !== 'rise' && G.boss.s !== 'change' && G.boss.s !== 'fura') { b.go = 1; b.t = 0; b.h = b.f = null; fx('msg', b.x, b.y - 30, { s: '打ち返した', vy: -.4, life: 40, size: 22 }); return; }
  for (let i = 0; i < 2; i++) { G.coinGot++; if (++G.purse % 50 === 0) { G.pl.lives++; G.upT = 150; Snd.play('oneup'); } S.sum.push({ x: b.x + (i - .5) * 10, y: b.y - 10, vx: (i - .5) * 2.4, vy: -4 - R0(), t: 0 }); }
}
/* 鉄鼠: 区切りの段の上から、鉄球を持ち上げては落とす */
function siNezu() {
  const S = G.si, T = S.T; S.sum = S.sum.filter(o => { o.t++; o.x += o.vx; o.y += o.vy; o.vy += .2; return o.t < 40; }); if (!T) return; T.t++;
  if (T.s === 2) { T.y -= 4.6; T.x += Math.sin(T.t / 4) * 2; if (T.t > 70) S.T = null; return; } if (S.stopT > 0) { T.t--; return; }
  if (--S.thr <= 0 && T.s === 0) { T.s = 1; T.t = 0; } if (T.s === 1 && T.t === 26) { const d = S.part === 0 || S.part === 3 ? -1 : S.part === 1 ? 1 : (S.td = -(S.td || 1)), b = siBall(clamp(T.x + (S.part === 2 ? d * 26 : 0), 8, VW - 8), T.y + 6, null, { skip: siHere(T.x, 0, SITO[S.part][1]), dir: d }); b.vy = 1; Snd.play('nezuGo', T.x); if (Math.abs(T.y - G.pl.y) < 260) Zukan.add('tesso'); } if (T.s === 1 && T.t > 40) { T.s = 0; S.thr = [118, 112, 100, 108][S.part] + R0() * 40; }
}

/* ---------- 猫 ---------- */
function siPlayer(k, hit) {
  const p = G.pl, C = p.C, S = G.si;
  if (p.dead) {
    if (++p.dead === 6) catDown(p); const f = siF(p.x, p.y, p.y + Math.max(.1, p.vy + .25)); p.vy += .25; if (f && p.vy > 0) { p.y = siY(f, p.x); p.vy = 0; p.vx = 0; } else p.y += p.vy; p.x = clamp(p.x + p.vx, 12, VW - 12);
    if (p.dead > 95) { G.falls++; p.lives--; if (p.lives <= 0) { p.lives = 0; G.state = 'over'; G.t = 0; prev = { ...k }; return; } siBackCat(); Object.assign(p, { hp: C.hp, inv: 170, bombs: Math.max(p.bombs, C.bombs) }); catBack(p); } return;
  }
  const mv = p.hurt > 0 ? 0 : (k.right ? 1 : 0) - (k.left ? 1 : 0); if (p.inv > 0) p.inv--;
  // 梯子。前で上(上の端では下)を押すと、つかまる
  if (!p.climb && !p.hurt && (k.up || k.down) && !k.fire) for (const h of SIH) { if (Math.abs(h.x - p.x) > 9 || h.a.z < S.part) continue; if (k.up && p.y <= h.yb + 3 && p.y > h.yt + 6 || k.down && p.on && Math.abs(p.y - h.yt) < 3) { p.climb = h; p.on = false; p.arm = 'none'; p.at = 0; p.fl = null; if (k.down && !k.up) p.y += 3; break; } }
  if (p.climb) {
    const h = p.climb; p.x += (h.x - p.x) * .45; p.vx = p.vy = 0; p.on = false; if (p.cd > 0) p.cd--; if (hit('jump')) { p.climb = null; p.vy = -2.6; p.vx = mv * 1.4; p.fromF = null; Snd.play('jump'); return; }
    const v = k.up ? -1.55 : k.down ? 1.9 : 0; p.y += v; p.anim += Math.abs(v) * .11; if (v && G.t % 11 === 0) Snd.play('noboru', p.x); if (p.y <= h.yt) { p.y = h.yt; p.climb = null; p.on = true; p.fl = h.b; } else if (p.y >= h.yb) { p.y = h.yb; p.climb = null; p.on = true; p.fl = h.a; } return;
  }
  p.crouch = !!(k.down && p.on && !p.hurt); if (p.hurt > 0) p.hurt--; else { p.vx = p.crouch ? 0 : mv * C.spd * .84; if (mv) p.dir = mv; } if (S.kaze && !p.crouch) p.vx += S.kaze * (p.on ? .42 : .6);
  p.coy = p.on ? 5 : Math.max(0, (p.coy || 0) - 1); p.buf = hit('jump') ? 6 : Math.max(0, (p.buf || 0) - 1); if (p.buf && p.coy && !p.hurt) { p.fromF = p.fl; p.buf = p.coy = 0; p.vy = -4.35 * Math.sqrt(C.jump / 6.1); p.on = false; p.fl = null; Snd.play('jump'); fx('dust', p.x, p.y, { life: 14 }); }
  p.x = clamp(p.x + p.vx, 12, VW - 12);
  if (p.on && p.fl && !p.fl.lift) { const L = S.F.find(q => q.lift && q.up && p.x > q.x0 - 2 && p.x < q.x1 + 2 && q.y <= p.y + 1 && q.y > p.y - 5); if (L) p.fl = L; }
  if (p.on && p.fl) { const f = p.fl; if (f.off || p.x < f.x0 - 4 || p.x > f.x1 + 4) { const g2 = G.si.F.find(q => q !== f && !q.off && p.x >= q.x0 - 4 && p.x <= q.x1 + 4 && Math.abs(siY(q, p.x) - p.y) < 5); if (g2) { p.fl = g2; p.y = siY(g2, p.x); } else { p.on = false; p.fl = null; p.vy = 0; } } else p.y = siY(f, p.x); }
  if (!p.on) { p.vy = Math.min(p.vy + .27, 6.5); const y0 = p.y, f = p.vy >= 0 ? siF(p.x, y0, y0 + p.vy) : null; if (f) { if (p.vy > 3) { Snd.play('land'); fx('dust', p.x, siY(f, p.x), { life: 14 }); } p.y = siY(f, p.x); p.vy = 0; p.on = true; p.fl = f; } else p.y += p.vy; }
  if (p.on && p.fl && !p.fl.lift && !p.fl.kz && !p.hurt) { S.px = p.x; S.py = p.y; S.pf = p.fl; }
  p.anim += Math.abs(p.vx) * .18 + (mv ? 0 : .05); if (p.cd > 0) p.cd--; if (p.at > 0 && !--p.at) p.arm = 'none'; if (p.hurt) return;
  if (S.ham > 0) { p.arm = 'none'; if (hit('sp')) siOugi(p); if (hit('fire')) S.swing = 12; return; } playerAct(p, k, hit);
}
function siBackCat() { const p = G.pl, S = G.si, f = S.pf || SIF.find(f => f.n === SITEN[S.part]); Object.assign(p, { dead: 0, x: clamp(S.px, f.x0 + 10, f.x1 - 10), vx: 0, vy: 0, arm: 'none', at: 0, hurt: 0, on: true, climb: null, fl: f }); p.y = siY(f, p.x); S.B = S.B.filter(b => Math.hypot(b.x - p.x, b.y - p.y) > 130 || (fx('puff', b.x, b.y - 8, { life: 20 }), false)); S.ham = 0; }
// 奥義: 不動の術。しばらく鉄球と妖怪が止まる(鉄球は壊れない)
function siOugi(p) { if (G.ki < KI || G.boss && (G.boss.s === 'rise' || G.boss.s === 'change' || G.boss.dying)) return false; G.ki = 0; G.ouN = (G.ouN || 0) + 1; G.si.stopT = 330; Snd.shout(p.who); Snd.play('fudo'); G.shake = 6; showCard('不動の術'); return true; }

/* ---------- 妖怪と小槌 ---------- */
Object.assign(FOES, { onibi: { hp: 2, score: 500, air: 1, name: '鬼火', box: e => ({ x: e.x - 8, y: e.y - 24, w: 16, h: 24 }), step() {}, draw() {} } }); for (const n of ['tesso', 'shunoban', 'osakabe']) FOES[n] = { hp: 1, score: 0, box: e => ({ x: e.x - 10, y: e.y - 30, w: 20, h: 30 }), step() {}, draw() {} };
function siKill(e) { Snd.play('onibiDie', e.x); G.kills++; addScore(500); luck(2); kiUp(6); Zukan.add('onibi'); for (let i = 0; i < 9; i++) fx('wisp', e.x + (R0() - .5) * 14, e.y - 10, { vy: -.6 - R0(), life: 34 }); e.gone = 1; }
const siMadoBox = m => ({ x: m.x - 17, y: m.y - 40, w: 34, h: 40 }), siMadoOut = m => m.t > 230 && m.t < 290 && !m.off;
function siMadoHit(m) { m.t = 291; m.off = 700; G.kills++; addScore(800); luck(2); kiUp(8); Snd.play('shuDie', m.x); fx('puff', m.x, m.y - 20, { life: 24 }); }
function siTargets() {
  const L = [], S = G.si, B = G.boss; for (const e of G.en) if (Math.abs(e.y - G.cy - 108) < 130) L.push({ ref: e, box: ebox(e), hit: d => { e.hp -= d; e.flash = 5; if (e.hp <= 0) siKill(e); else Snd.play('hit'); } }); for (const m of S.mado) if (siMadoOut(m)) L.push({ ref: m, box: siMadoBox(m), hit: () => siMadoHit(m) });
  if (B && !B.dying && B.s !== 'rise' && B.s !== 'change') L.push({ ref: B, box: { x: B.x - 15, y: B.y - 52, w: 30, h: 52 }, hit: d => { if (B.s === 'fura') siHitB(Math.min(d, 6) * .9); else { B.flash = 3; if (G.time - (B.gq ?? -9) > 20) { B.gq = G.time; Snd.play('clang'); fx('msg', B.x, B.y - 64, { s: '鉄球を打ち返そう', vy: -.2, life: 60, size: 20 }); } } } });
  return L;
}
function siThings() {
  const p = G.pl, S = G.si, pb = pbox(), stop = S.stopT > 0; if (S.swing) S.swing--;
  // 小槌
  if (S.ham > 0) { S.ham--; p.inv = Math.max(p.inv, 2); if (S.ham % 15 === 0 && !S.swing) S.swing = 12; if (S.ham % 20 === 0) Snd.play('kozuchi'); if (S.ham === 90) Snd.play('koEnd'); if (!S.ham) { p.inv = 50; fx('puff', p.x, p.y - 20, { life: 18 }); } }
  for (const o of S.ko) if (o.on && !p.dead && Math.abs(o.x - p.x) < 15 && p.y > o.y - 30 && p.y < o.y + 22) { o.on = 0; S.ham = G.boss ? 480 : 600; p.arm = 'none'; p.at = 0; addScore(1000); Snd.play('koGet'); fx('msg', p.x, p.y - 60, { s: '打ち出の小槌、無敵', vy: -.3, life: 90, size: 26 }); for (let i = 0; i < 16; i++) fx('petal', p.x, p.y - 20, { vx: Math.cos(i * .39) * 3, vy: Math.sin(i * .39) * 3, c: i % 2 ? '#ffe070' : '#ffffff', life: 34 }); }
  // 鬼火
  for (const e of G.en) { e.t++; if (e.flash) e.flash--; if (stop || Math.abs(e.y - p.y) > 240) continue; if (e.h) { const u = e.up ? -1 : 1; e.y += u * .8; e.x += (e.h.x - e.x) * .2; if (e.up ? e.y <= e.h.yt : e.y >= e.h.yb) { e.f = e.up ? e.h.b : e.h.a; e.h = null; e.cd = 140; } } else { e.x += e.dir * .55; if (e.x < e.f.x0 + 8 || e.x > e.f.x1 - 8) e.dir = e.x < e.f.x0 + 8 ? 1 : -1; e.y = siY(e.f, e.x); if (e.cd > 0) e.cd--; else for (const h of SIH) if (Math.abs(h.x - e.x) < .5 && R0() < .4) { if (h.a === e.f && h.b.z === e.f.z && !SITEN.includes(h.b.n)) { e.h = h; e.up = 1; } else if (h.b === e.f && h.a.z === e.f.z && !SITEN.includes(h.a.n)) { e.h = h; e.up = 0; } if (e.h) break; } } if (!p.dead && hitBox(pb, { x: e.x - 6, y: e.y - 20, w: 12, h: 19 })) S.ham > 0 ? siKill(e) : hurt(); }
  G.en = G.en.filter(e => !e.gone);
  // 朱の盤: 窓がゆれてから、顔を出す
  for (const m of S.mado) { if (stop || Math.abs(m.y - p.y) > 200) continue; if (m.off) { if (!--m.off) m.t = 0; continue; } m.t = (m.t + 1) % 320; if (m.t === 185) Snd.play('madoGata', m.x); if (m.t === 230) { Snd.play('shuBa', m.x); Zukan.add('shunoban'); } if (siMadoOut(m) && m.t > 235 && !p.dead && hitBox(pb, { x: m.x - 14, y: m.y - 38, w: 28, h: 38 })) S.ham > 0 ? siMadoHit(m) : hurt(); }
  // 小判と町の猫
  G.coins = G.coins.filter(c => { if (p.dead || !hitBox(pb, { x: c.x - 9, y: c.y - 9, w: 18, h: 18 })) return true; G.coinGot++; addScore(100); Snd.play('coin'); if (++G.purse % 50 === 0) { p.lives++; G.upT = 150; Snd.play('oneup'); } return false; });
  for (const c of G.caps) { c.t++; if (!c.s && !p.dead && hitBox(pb, { x: c.x - 10, y: c.y - 28, w: 20, h: 28 })) { c.slot = c.x + c.y; saveCat(c); } } G.caps = G.caps.filter(c => !c.s || c.t < 60);
  // 大屋根では、ときどき強い風
  if (S.part === 2 && !stop) { S.kt--; if (S.kt === 40) { S.kd = R0() < .5 ? -1 : 1; Snd.play('kazeMae'); } if (S.kt <= 0) { S.kaze = S.kd; if (S.kt === 0) Snd.play('siKaze'); if (S.kt < -110) { S.kaze = 0; S.kt = 260 + R0() * 160; } } } else S.kaze = 0;
  // 武器は鉄球に効かない
  const clang = (x, y) => { Snd.play('clang'); for (let i = 0; i < 5; i++) fx('spark', x, y, { vx: (R0() - .5) * 5, vy: -R0() * 3, life: 16 }); if (!S.cl || S.t - S.cl > 240) { S.cl = S.t; fx('msg', p.x, p.y - 52, { s: '鉄球は壊せない。跳べ', vy: -.25, life: 70, size: 22 }); } };
  G.shots = G.shots.filter(s => { if (s.k === 'bomb') { if (s.vy > 0 && siF(s.x, s.y - s.vy, s.y + 4)) { explode(s.x, s.y); return false; } return true; } for (const b of S.B) if (!b.go && Math.hypot(s.x - b.x, s.y - b.y + b.r) < b.r + 4) { clang(s.x, s.y); return false; } return true; });
  if (p.arm === 'slash' && p.at === 12) { const b = slashBox(); for (const q of S.B) if (!q.go && hitBox(b, { x: q.x - 7, y: q.y - 14, w: 14, h: 14 })) { clang(q.x, q.y - 8); break; } }
}

/* ---------- 長壁姫 ---------- 天守のいちばん上にいて、鉄球を呼ぶ。小槌で打ち返した鉄球だけが届き、三つ当たると、ふらついて下りてくる */
const SBY = () => SY(25.55);
function siBoss() { G.boss = { kind: 'osakabe', hp: 100, max: 100, x: 192, y: SBY() - 120, s: 'rise', t: 0, h: [], rage: 0, flash: 0, al: 1, dir: -1, n: 0, c: 0, kt: 60, kn: 0 }; Snd.play('osaCome'); }
function siHitB(d, ball) {
  const B = G.boss; if (!B || B.dying || B.s === 'change' || B.s === 'rise') return; B.hp -= d; B.flash = 6; Snd.play('hit'); if (ball) { G.shake = 8; Snd.play('osaHit', B.x); if (++B.n >= 3 && B.s !== 'fura') { B.n = 0; B.s = 'fura'; B.t = 0; } }
  if (B.hp <= 0) { bossDie(); G.stop = 0; G.si.B.forEach(b => fx('puff', b.x, b.y - 8, { life: 24 })); G.si.B = []; G.en = []; return; } if (!B.rage && B.hp <= 50) { B.s = 'change'; B.t = 0; B.n = 0; G.si.B.forEach(b => fx('puff', b.x, b.y - 8, { life: 24 })); G.si.B = []; Snd.play('osaCome'); }
}
function siBossStep() {
  const B = G.boss, S = G.si, p = G.pl; if (!B) return; B.t++; if (B.flash) B.flash--; const top = SBY(), stop = S.stopT > 0;
  if (B.dying) { B.dying++; if (B.dying < 150 && B.dying % 10 === 0) { boom(B.x + (R0() - .5) * 60, B.y - 34 + (R0() - .5) * 60, 1.6); G.shake = 6; Snd.play('osaFall', B.x); } if (B.dying > 130) B.al = Math.max(0, 1 - (B.dying - 130) / 50); if (B.dying === 200) stageClear(); return; }
  if (B.s === 'rise') { B.y += (top - B.y) * .05; if (B.t > 100) { B.y = top; B.s = 'idle'; B.t = 0; } return; }
  if (B.s === 'change') { B.y += (top - B.y) * .1; B.x += (192 - B.x) * .1; if (B.t < 70) G.shake = Math.max(G.shake, B.t / 20); if (B.t === 72) { B.rage = 1; G.shake = 15; Snd.play('boom'); Snd.play('osaRoar'); for (let i = 0; i < 6; i++) boom(B.x + (R0() - .5) * 110, B.y - 40 + (R0() - .5) * 80, 2); } if (B.t === 82) showCard('真の姿'); if (B.t > 120) { B.s = 'idle'; B.t = 0; S.koT = 60; } return; }
  // 小槌は、左右の段に代わる代わる現れる
  if (!S.ko.some(o => o.on && o.b) && S.ham <= 0) { S.koT = (S.koT ?? 80) - 1; if (S.koT <= 0) { S.koT = 200; S.kon = (S.kon || 0) + 1; const x = S.kon % 2 ? 24 : 360; S.ko.push({ x, y: siY(siHere(x, 0, 24.8), x), on: 1, b: 1 }); fx('puff', x, SY(24.8) - 14, { life: 20 }); Snd.play('koDeru', x); } }
  if (B.s === 'fura') { if (B.t < 40) B.y += (SY(24) - B.y) * .12; else B.y = SY(24); B.x += (clamp(B.x, 60, 324) - B.x) * .1; if (B.t > 250) { B.s = 'back'; B.t = 0; } return; }
  if (B.s === 'back') { B.y += (top - B.y) * .1; B.x += (192 - B.x) * .1; if (B.t > 40) { B.y = top; B.s = 'idle'; B.t = 0; } return; }
  if (stop) return; const X = B.rage ? 192 + Math.sin(B.t / 70) * 66 : 192 + Math.sin(B.t / 110) * 46; B.x += (X - B.x) * .06; B.dir = p.x < B.x ? -1 : 1; if (B.call) B.call--;
  if (--B.kt <= 0) { B.kt = (B.rage ? 74 : 96) + R0() * 20; B.call = 26; B.kn++; const L = B.kn % 2 ? -1 : 1; for (const d of B.rage && B.kn % 4 === 0 ? [-1, 1] : [L]) siBall(192 + d * 100, top, null, { dir: d, big: false }).vy = -1.5; Snd.play('osaYobi', B.x); }
  if (B.rage && B.t % 420 === 200 && G.en.length < 2) { const x = p.x < 192 ? 330 : 54, f = SIF.find(f => f.n === 24); G.en.push({ type: 'onibi', x, y: SY(24), f, vx: 0, vy: 0, dir: x > 192 ? -1 : 1, t: 0, s: 0, cd: 1e9, flash: 0, hp: 2, on: true }); fx('puff', x, SY(24) - 10, { life: 20 }); }
  if (!p.dead && S.ham <= 0 && hitBox(pbox(), { x: B.x - 12, y: B.y - 44, w: 24, h: 43 })) hurt();
}

/* ---------- 進み方 ---------- */
function siStep(k, hit) {
  const S = G.si, p = G.pl; S.t++; S.secT++; G.time++; if (G.intro && --G.intro === CALL) Snd.announce('start'); if (G.card && ++G.card.t > 130) G.card = null; if (G.zname && ++G.zname.t > 150) G.zname = null; if (G.upT > 0) G.upT--; if (S.stopT > 0) S.stopT--; G.stop = 0;
  for (const f of S.F) if (f.lift) { const h = (f.a - f.b) * SH, u = (S.t % 400) / 400, q = u < .12 ? 0 : u < .45 ? (u - .12) / .33 : u < .6 ? 1 : u < .93 ? 1 - (u - .6) / .33 : 0; const y0 = f.y; f.y = SY(f.a) - 2 + h * ease_(q) + (f.a === 6 ? 0 : 6 - 6 * q); f.up = f.y < y0; }
  for (const f of SIF) if (f.kz && S.part === 3) { if (f.off) { if (!--f.off) { f.ct = 0; fx('puff', (f.x0 + f.x1) / 2, f.y0 - 4, { life: 16 }); } } else if (f.ct) { if (++f.ct === 48) { f.off = 230; Snd.play('kuzure', f.x0); for (let i = 0; i < 6; i++) fx('dust', f.x0 + i * 10, f.y0 + 4, { life: 26, vy: 1 }); S.oti.push({ f, t: 0 }); } } else if (p.fl === f && p.on && !p.dead) { f.ct = 1; Snd.play('misi', p.x); } } S.oti = S.oti.filter(o => ++o.t < 50);
  siPlayer(k, hit); if (G.state !== 'play') return; siBalls(); siNezu(); siThings(); if (G.boss) siBossStep(); if (G.state !== 'play') return; stepShots(); stepFx();
  if (S.part < 4 && p.on && !p.dead && p.fl && p.fl.n >= SITEN[S.part + 1]) { const s = S.secT / 60, v = Math.round((4000 + Math.max(0, 75 - s) * 500) / 100) * 100; addScore(v / G.mul); fx('msg', p.x, p.y - 66, { s: '登りきった +' + v, vy: -.25, life: 110, size: 24 }); const T = S.T; siPart(S.part + 1); S.old = T && { ...T, s: 2, t: 0 }; }
  if (S.old) { S.old.t++; S.old.y -= 4.6; S.old.x += Math.sin(S.old.t / 4) * 2; if (S.old.t > 60) S.old = null; }
  if (p.y > SY(SITEN[S.part]) + 60) siBackCat(); G.cam = 0; G.cy += (siCam() - G.cy) * .1;
}

/* ---------- 音 ---------- */
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a);
  Object.assign(CRY, {
    tetsu: () => { T(150, 60, .22, 'sine', 1); T(620, 560, .16, 'triangle', .3); N(.05, 900, 300, .7, 0, 1); }, tetsuRoll: () => { T(82, 58, .2, 'sine', .5); N(.12, 240, 160, .3, 0, 2); }, tetsuStep: () => T(700, 640, .06, 'triangle', .25), tobi: () => { T(880, 1320, .09, 'triangle', .4); T(1320, 1760, .1, 'triangle', .35, .07); }, kudaku: () => { N(.2, 2400, 500, .9, 0, .8); T(180, 60, .25, 'sine', 1.1); [1568, 2093, 2637].forEach((f, i) => T(f, f, .12, 'triangle', .3, .04 + i * .04)); },
    misi: () => { N(.05, 1400, 700, .5, 0, 2); T(240, 180, .08, 'square', .16); N(.05, 1100, 500, .5, .1, 2); }, kuzure: () => { N(.3, 1600, 300, .8, 0, .8); T(200, 70, .25, 'triangle', .5); },
    koGet: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => T(f, f, .18, 'triangle', .45, i * .07)), kozuchi: () => { const i = (G.si.ham / 20 | 0) % 8; T([1175, 988, 1175, 1318, 1568, 1318, 1175, 880][i], [1175, 988, 1175, 1318, 1568, 1318, 1175, 880][i], .13, 'triangle', .34); T(130, 60, .1, 'sine', .6); }, koEnd: () => { for (let i = 0; i < 4; i++) T(880 - i * 90, 800 - i * 90, .1, 'square', .2, i * .22); }, koDeru: () => { T(1318, 1318, .12, 'triangle', .35); T(1760, 1760, .2, 'triangle', .35, .1); },
    fudo: () => { T(110, 108, 1.2, 'sine', 1); T(660, 655, 1, 'triangle', .4); N(.4, 3000, 400, .5, 0, 1); }, nezuGo: () => { T(1500, 900, .1, 'square', .16); T(1300, 700, .12, 'square', .16, .1); T(110, 60, .2, 'sine', .7); }, onibiDie: () => { T(700, 180, .3, 'sine', .5); N(.25, 1800, 500, .4, 0, 1); }, madoGata: () => { for (let i = 0; i < 6; i++) N(.04, 900, 500, .6, i * .09, 3); }, shuBa: () => { T(260, 120, .35, 'sawtooth', .35); N(.3, 700, 250, .6, 0, .8); }, shuDie: () => { T(420, 90, .4, 'sawtooth', .3); N(.2, 900, 200, .5, 0, 1); },
    kazeMae: () => N(.6, 400, 900, .3, 0, 2), siKaze: () => N(1.6, 700, 1300, .6, 0, 1.4), osaCome: () => { [392, 415, 523, 554].forEach((f, i) => T(f, f * .99, .7, 'sine', .4, i * .16)); N(1, 2000, 600, .25, 0, 1); }, osaYobi: () => { T(740, 988, .25, 'sine', .4); T(150, 70, .25, 'sine', .7, .1); }, osaHit: () => { T(900, 420, .4, 'triangle', .5); T(1240, 520, .35, 'sine', .35); }, osaRoar: () => { for (const f of [98, 104, 147]) T(f * 2, f, 1.1, 'sawtooth', .3); N(.9, 500, 160, .7, 0, .8); T(1400, 500, .8, 'sine', .3); }, osaDie: () => { T(1300, 160, 1.4, 'sine', .5); T(392, 60, 1.4, 'sawtooth', .28); N(1, 900, 150, .5, 0, .8); }, osakabeDie: () => CRY.osaDie(), osaFall: () => T(170, 60, .24, 'sine', .8)
  });
  Object.assign(LV, { tetsu: 1.1, tetsuRoll: .8, tetsuStep: .8, misi: 1.2, kuzure: 1.3, tobi: 1.2, kudaku: 1.5, koGet: 1.5, kozuchi: 1, koEnd: 1.2, koDeru: 1.2, fudo: 1.6, nezuGo: 1.2, onibiDie: 1.3, madoGata: 1.3, shuBa: 1.5, shuDie: 1.4, kazeMae: 1.1, siKaze: 1.3, osaCome: 1.4, osaYobi: 1.2, osaHit: 1.6, osaRoar: 1.7, osakabeDie: 1.7, osaDie: 1.7, osaFall: 1.2 });
}
// 図鑑。言い伝えは調べて書いた
ZUKAN.push(
  { id: 'tesso', n: '鉄鼠', y: 'てっそ', w: '第六幕の城壁', big: 1, t: '三井寺の僧、頼豪の恨みが鼠になったもの。『太平記』では、石の体と金の牙を持つ八万四千匹の鼠になって比叡山に登り、お経や仏像を食い破ったという。鉄鼠の名は、絵師の鳥山石燕が付けた。' },
  { id: 'onibi', n: '鬼火', y: 'おにび', w: '第六幕の足場', t: '空中をさまよう怪しい火。『和漢三才図会』では、松明のような青い光で、いくつにも散ったり集まったりし、近づく人の精気を吸うとされる。' },
  { id: 'shunoban', n: '朱の盤', y: 'しゅのばん', w: '第六幕の窓', big: 1, t: '会津の諏訪の宮に出た、真っ赤な顔の妖怪。針のような髪、星のように光る目、耳まで裂けた口。若侍が夜道で会った侍に「朱の盤とはどんなものか」と話すと、「こんなものか」と顔を変えて見せたという。' },
  { id: 'osakabe', n: '長壁姫', y: 'おさかべひめ', w: '第六幕の終わり', big: 1, t: '姫路城の天守のいちばん上にすむという姫。城が建つ前から、この山にいた神ともいわれる。十二単の貴い姫の姿で現れ、怒ると一丈の鬼神になったという話も残る。年を経た狐とする説もある。' }
);
