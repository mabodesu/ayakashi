// 第四幕 からくり屋敷。戦いより、仕掛けを解いて進む。1つの間(ま)が1画面で、解けると右の戸が開く。
// 決まり: 間の中では体力が減らない。落ちても、間違えても、その場でやり直せる。長く止まっていると座敷童が手がかりをくれる。
// ここは配置と仕掛けの動き、妖怪とボスの動き、音。絵は hd26_yashiki.js(屋敷と仕掛け)と hd27_yokai9.js(妖怪)
const YAX = 460, YAR = 250, yaX = i => YAX + i * (VW + YAR), yaC = i => yaX(i) + VW; // 間の左端と、その先の廊下の左端
const YANAME = ['綱の間', '荷の間', '目の間', '月の間', '返しの間', '茶の間', '枕の間', '歯車の間'];
const STAGE4 = {
  name: 'からくり屋敷', num: '第四幕', bgm: 'stage4', bossBgm: 'boss4', boss: 'nura', bossName: 'ぬらりひょん', ya: 1, w: yaC(7) + 290 + VW, bossX: yaC(7) + 290,
  pits: [[yaX(7) + 72, yaX(7) + 318]], platforms: [], tofu: [yaC(6) + 60], barrels: [], waves: [], haz: [], climbs: [], houses: [],
  coins: [[120, 6, GY, 26], [330, 5, GY], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [yaC(i) + 40, 10, GY, i % 2 ? 0 : 34])],
  zones: [[0, 'からくり屋敷'], ...YANAME.map((n, i) => [yaX(i), n]), [yaC(7) + 100, '奥座敷']], jizo: [yaC(1) + 40, yaC(3) + 40, yaC(5) + 40],
  neko: [250, yaC(1) + 190, yaC(4) + 120, yaC(7) + 200],
  captives: [[400, GY, 'fish', 0], [yaC(0) + 210, GY, 'bomb', 1], [yaC(2) + 120, GY, 'fish', 2, 'ori'], [yaC(4) + 215, GY, 'maki', 0], [yaC(6) + 200, GY, 'fish', 1], [yaC(7) + 120, GY, 'bomb', 2, 'ori']],
  spawns: [[yaC(0) - 230, 'yanari', 1, yaC(0) + 170], [yaC(1) - 220, 'yanari', 1, yaC(1) + 170], [yaC(1) - 200, 'tenjo', 1, yaC(1) + 200], [yaC(2) - 210, 'tenjo', 1, yaC(2) + 180], [yaC(3) - 220, 'yanari', 1, yaC(3) + 150], [yaC(3) - 200, 'yanari', 1, yaC(3) + 205], [yaC(4) - 215, 'tenjo', 1, yaC(4) + 160],
    [yaC(5) - 220, 'yanari', 1, yaC(5) + 160], [yaC(5) - 200, 'tenjo', 1, yaC(5) + 200], [yaC(6) - 230, 'yanari', 1, yaC(6) + 120], [yaC(6) - 210, 'yanari', 1, yaC(6) + 180], [yaC(7) - 230, 'tenjo', 1, yaC(7) + 150], [yaC(7) - 200, 'yanari', 1, yaC(7) + 200]],
  fue: [[yaC(0) + 130, 0], [yaC(3) + 110, 1], [yaC(7) + 40, 2]]
};
STAGES.push(STAGE4);
const mazeru = L => { for (let i = L.length - 1; i > 0; i--) { const j = R0() * (i + 1) | 0;[L[i], L[j]] = [L[j], L[i]]; } return L; };
// 仕掛けは、攻撃ボタンを1回押すごとに1回だけ動く(押しっぱなしの連射で動き続けないように)。奥義と焙烙玉では動かない
const yaHit = f => (d, dir) => { if (G.ou || d === 8 && !dir || !G.yP) return; G.yP = 0; f(); }, kT = (o, x, y, w, h, f) => ({ ref: Object.assign(o, { kar: 1 }), box: { x: x - w / 2, y: y - h / 2, w, h }, hit: yaHit(f) });
function yaMiss(R, s) { R.miss++; R.bad = 26; Snd.play('hazure'); G.shake = Math.max(G.shake, 4); if (s) fx('msg', G.pl.x, G.pl.y - 56, { s, vy: -.25, life: 70, size: 24 }); }
const yaBack = (R, x = 34) => { const p = G.pl; fx('puff', p.x, Math.min(p.y, GY) - 14, { life: 18 }); Object.assign(p, { x: R.x + x, y: GY, vx: 0, vy: 0, on: true, inv: 40, ox: R.x + x }); fx('puff', p.x, GY - 14, { life: 18 }); };
/* ---------- 八つの間 ---------- 座標は間の左端から。make: 初めと やり直し、step: 毎回、tg: 打てる物、next: 次に触る所(手がかりの印) */
const YAMA = [
  { h: '掛け軸の絵の順に、綱を引こう', make(R) { R.k = 0; R.ord = mazeru([0, 1, 2]); R.rp = mazeru([0, 1, 2]).map((c, i) => ({ x: 144 + i * 68, c, on: 0, p: 0 })); }, step(R) { for (const r of R.rp) if (r.p) r.p--; },
    tg: R => R.rp.filter(r => !r.on).map(r => kT(r, R.x + r.x, 138, 16, 56, () => { r.p = 18; Snd.play('tsuna', R.x + r.x); if (R.ord[R.k] === r.c) { r.on = 1; if (++R.k === 3) yaClear(R); } else { yaMiss(R, '順番が違う'); R.k = 0; for (const q of R.rp) q.on = 0; } })), next: R => { const r = R.rp.find(r => r.c === R.ord[R.k]); return r && [r.x, 104]; } },
  { h: '箱を押して、2つの石の床に1つずつのせよう', make(R) { R.box = [{ x: 82, y: GY, vy: 0 }, { x: 232, y: 116, vy: 0 }]; R.pl = [{ x: 128, d: 0 }, { x: 318, d: 0 }]; }, plats: R => [{ x: R.x + 188, y: 116, w: 86, tana: 1 }, ...R.box.map(b => (b.q = { x: 0, y: 0, w: 24, solid: true, box: 1 }))],
    step(R, p) { for (const b of R.box) { b.vy = Math.min(b.vy + .3, 6); let f = GY; if (b.x > 180 && b.x < 282 && b.y <= 116.1) f = 116; for (const o of R.box) if (o !== b && Math.abs(o.x - b.x) < 23 && o.y > b.y + 2) f = Math.min(f, o.y - 24); if (b.y + b.vy >= f) { if (b.vy > 2.4) { Snd.play('doshin', R.x + b.x); G.shake = Math.max(G.shake, 4); fx('dust', R.x + b.x, f, { life: 14 }); } b.y = f; b.vy = 0; } else b.y += b.vy; b.q.x = R.x + b.x - 12; b.q.y = b.y - 24; }
      let n = 0; for (const q of R.pl) { const on = R.box.some(b => b.y > GY - 1 && Math.abs(b.x - q.x) < 15), cat = p.on && p.y > GY - 1 && Math.abs(p.x - R.x - q.x) < 15; if (on && !q.on) Snd.play('kachi', R.x + q.x); if (cat && !q.cat && !on) fx('msg', p.x, p.y - 54, { s: '猫では軽すぎる', vy: -.2, life: 60, size: 22 }); q.cat = cat; q.on = on; q.d += ((on ? 1 : cat ? .35 : 0) - q.d) * .3; if (on) n++; } if (n === 2) yaClear(R); },
    push(R, p) { for (const b of R.box) { const dx = R.x + b.x - p.x, a = Math.abs(dx); if (a >= 19 || p.y <= b.y - 21 || p.y - 30 >= b.y) continue; const s = Math.sign(dx) || 1, mv = (G.yKey.right ? 1 : 0) - (G.yKey.left ? 1 : 0); if (mv === s && p.on) { const nx = clamp(b.x + s * .95, 46, 324), hitO = R.box.some(o => o !== b && Math.abs(o.x - nx) < 24 && Math.abs(o.y - b.y) < 22 && Math.abs(o.x - nx) < Math.abs(o.x - b.x)); if (!hitO && nx !== b.x) { b.x = nx; p.osu = 6; if (G.t % 14 === 0) Snd.play('zuru', p.x); } } p.x = R.x + b.x - s * 19; } }, suzu: 1,
    next: R => { const [a, b] = R.box, t = R.pl; if (b.y < GY - 1) return Math.abs(a.x - 172) < 26 || G.pl.y < 130 ? [b.x, b.y - 34] : [a.x, a.y - 34]; if (!t[1].on) return [b.x, b.y - 34]; return [a.x, a.y - 34]; } },
  { h: '障子の目が開いている間は、動かないで', make(R) { R.s = 0; R.k = 110; R.e = 0; }, walk: 1, plats: R => [150, 246].map(x => ({ x: R.x + x - 13, y: GY - 24, w: 26, solid: true })), wall: [[137, 26, GY - 24, GY], [233, 26, GY - 24, GY]],
    step(R, p) { R.k--; if (R.s === 0 && R.k <= 0) { R.s = 1; R.k = 34; Snd.play('mokuWarn', R.x + 190); } else if (R.s === 1 && R.k <= 0) { R.s = 2; R.k = 84; Snd.play('mokuOpen', R.x + 190); } else if (R.s === 2) { if (R.k < 78 && p.x > R.x + 48 && (Math.abs(p.x - p.ox) > .2 || !p.on || p.arm !== 'none')) { yaMiss(R, '見つかった'); yaBack(R); R.s = 0; R.k = 60; return; } if (R.k <= 0) { R.s = 0; R.k = 84 + R0() * 70; Snd.play('mokuClose', R.x + 190); } } R.e += ((R.s === 2 ? 1 : R.s === 1 ? .3 : 0) - R.e) * .3; }, tg: () => [], next: R => R.s === 2 ? null : [326, 120] },
  { h: '鏡を打って回し、月の光を奥の玉へ届けよう', make(R) { const L = this.ln, h = [1, 1, 1, 1]; if (R0() < .6) h[1 + (R0() * 3 | 0)] = 0; R.km = [[120, 152, 1], [120, 88, 1], [230, 88, 0], [230, 152, 0]].map(([x, y, a]) => ({ x, y, a, o: a, r: 0 })); h.forEach((v, i) => { if (v) for (const j of L[i]) R.km[j].o ^= 1; }); R.lit = 0; }, ln: [[0, 2], [1], [2, 3], [3]],
    step(R) { for (const m of R.km) m.r += (m.o - m.r) * .22; R.ray = kagamiRay(R); if (R.ray.ok) { if (++R.lit === 30) yaClear(R); } else R.lit = 0; }, tg: R => R.km.map((m, i) => kT(m, R.x + m.x, m.y > 100 ? 159 : m.y, 26, m.y > 100 ? 18 : 28, () => { for (const j of this_(3).ln[i]) R.km[j].o ^= 1; m.hit = 10; Snd.play('kagami', R.x + m.x); })),
    next: R => { const L = [[0, 2], [1], [2, 3], [3]], w = R.km.map(m => m.o ^ m.a), h = []; for (let i = 0; i < 4; i++) if (w[i]) { h.push(i); for (const j of L[i]) w[j] ^= 1; } return h.length ? [R.km[h[0]].x, R.km[h[0]].y - 22] : null; } },
  { h: '同じ絵の壁どうしが、つながっている。壁の前で上を押そう', walk: 1, make(R) { R.d = [[60, GY, 0], [150, GY, 1], [84, 104, 0], [126, 104, 2], [195, 104, 1], [264, 104, 2], [306, 104, 3], [290, GY, 3]].map(([x, y, c]) => ({ x, y, c, r: 0 })); R.up = 0; }, plats: R => [{ x: R.x + 60, y: 104, w: 270, solid: true, yuka: 1 }], wall: [[196, 8, 104, GY], [56, 8, 0, 104], [146, 8, 0, 104], [236, 8, 0, 104], [326, 8, 0, 104]],
    step(R, p) { for (const d of R.d) if (d.r) d.r--; const d = p.on && !p.hurt && R.d.find(d => Math.abs(R.x + d.x - p.x) < 13 && Math.abs(d.y - p.y) < 2); R.near = d || null; if (d && G.yKey.up && !G.yKey.left && !G.yKey.right && !G.yKey.fire) { if (++R.up > 7) { R.up = -26; const o = R.d.find(q => q !== d && q.c === d.c); d.r = o.r = 22; Snd.play('donden', p.x); fx('dust', p.x, p.y, { life: 14 }); p.x = p.ox = R.x + o.x; p.y = o.y; p.vx = p.vy = 0; fx('dust', p.x, p.y, { life: 14 }); if (d.c === 1 && d.y === GY) R.miss++; } } else R.up = Math.min(0, R.up + 1); }, tg: () => [],
    next: R => { const p = G.pl, x = p.x - R.x, L = p.y < 130 ? x < 146 ? [126, 104] : x < 236 ? [195, 104] : [306, 104] : x < 196 ? [60, GY] : null; return L && [L[0], L[1] - 52]; } },
  { h: '人形を打つと、止まったり動いたり。2体とも光る床で止めよう', make(R) { R.n = [{ x: 80, dir: 1, v: .62, a: 66, b: 178, g: 138, c: 0 }, { x: 320, dir: -1, v: .92, a: 212, b: 330, g: 258, c: 1 }].map(o => ({ ...o, st: 0, t: 0 })); }, step(R) { let n = 0; for (const o of R.n) { o.t++; if (!o.st) { o.x += o.dir * o.v; if (o.x > o.b) o.dir = -1; if (o.x < o.a) o.dir = 1; if (o.t % 26 === 0) Snd.play('kata', R.x + o.x); } o.ok = o.st && Math.abs(o.x - o.g) < 12; if (o.ok) n++; } if (n === 2) { if (++R.lit > 20) yaClear(R); } else R.lit = 0; },
    tg: R => R.n.map(o => kT(o, R.x + o.x, GY - 20, 24, 40, () => { o.st ^= 1; o.nod = 14; Snd.play(o.st ? 'chaStop' : 'chaGo', R.x + o.x); if (o.st && Math.abs(o.x - o.g) < 12) Snd.play('kachi', R.x + o.x); else if (o.st) R.miss += .5; })), next: R => { const o = R.n.find(o => !o.ok); return o && (o.st || Math.abs(o.x - o.g) < 12) ? [o.x, GY - 54] : null; } },
  { h: '枕返しが隠れた布団を、目で追って打とう', make(R) { R.f = [0, 1, 2].map(i => ({ i, x: 100 + i * 92, y: 0 })); R.n = 0; yaMakura(R); },
    step(R) { R.k++; const n = R.n; if (R.s === 0) { if (R.k > 70) { R.s = 1; R.k = 0; R.c = 0; yaSwap(R); Snd.play('makuraHide', R.x + 192); } } else if (R.s === 1) { const T = 34 - n * 4, u = Math.min(1, R.k / T), [a, b, xa, xb] = R.sw, e = ease(u); a.x = lerp(xa, xb, e); b.x = lerp(xb, xa, e); a.y = Math.sin(u * Math.PI) * 24; b.y = -Math.sin(u * Math.PI) * 14; if (R.k > T + 6) { a.y = b.y = 0; R.k = 0; if (++R.c >= 3 + n) { R.s = 2; Snd.play('kachi'); } else yaSwap(R); } } else if (R.s === 3 && R.k > 56) { if (R.win) { if (++R.n === 3) { R.s = 4; Zukan.add('makura'); addScore(1000); return yaClear(R); } } yaMakura(R); } },
    tg: R => R.s !== 2 ? [] : R.f.map(f => kT(f, R.x + f.x, GY - 14, 44, 30, () => { R.s = 3; R.k = 0; R.pick = f; R.win = f === R.who; if (R.win) { Snd.play('makuraHit', R.x + f.x); fx('msg', R.x + f.x, GY - 66, { s: '見やぶった', vy: -.2, life: 60, size: 24 }); } else yaMiss(R, 'はずれ'); })), next: R => R.s === 2 ? [R.who.x, GY - 44] : null },
  { h: '回る板に乗って上へ。鐘を打つと、しばらく戸が開く', walk: 1, clock: 1, make(R) { R.w = 0; R.ck = 0; R.q = [0, 1, 2, 3].map(i => ({ x: 0, y: 0, w: 40, lift: 1e-9, ita: 1, i })); yaIta(R); }, plats: R => [{ x: R.x + 94, y: 164, w: 42, ishi: 1 }, { x: R.x + 284, y: 84, w: 48, tana: 1 }, ...R.q],
    step(R, p) { R.w += .0125; yaIta(R, p); if (R.ck > 0) { R.ck--; if (R.ck % 60 === 0) Snd.play('kachi'); if (!R.ck) yaMiss(R, '戸が閉まった'); } R.open = R.ck > 0; }, tg: R => R.ck > 400 ? [] : [kT(R.gong = R.gong || {}, R.x + 318, 62, 26, 30, () => { R.ck = R.CK; R.gt = 40; Snd.play('dora', R.x + 318); })], CK: 440, next: R => R.ck ? [334, 118] : G.pl.y < 100 && G.pl.x > R.x + 270 ? [318, 34] : null }
];
const this_ = i => YAMA[i];
const yaMakura = R => { R.s = 0; R.k = 0; R.f.forEach((f, i) => { f.x = 100 + f.i * 92; f.y = 0; }); R.who = R.f[R0() * 3 | 0]; Snd.play('makuraOut', R.x + R.who.x); };
const yaSwap = R => { const L = mazeru([...R.f]); if (L[0] !== R.who && L[1] !== R.who && R0() < .6) L[0] = R.who; R.sw = [L[0], L[1], L[0].x, L[1].x]; Snd.play('zuru'); };
const YAO = [206, 126, 42]; // 歯車の中心と、板までの長さ
function yaIta(R, p) { for (const q of R.q) { const a = R.w + q.i * Math.PI / 2, x = R.x + YAO[0] + Math.cos(a) * YAO[2] - 20, y = YAO[1] + Math.sin(a) * YAO[2], on = p && p.on && !p.dead && Math.abs(p.y - q.y) < 1 && p.x > q.x - 5 && p.x < q.x + 45; if (on) { p.x += x - q.x; p.y = y; } q.x = x; q.y = y; } }
// 月の光の道すじ。鏡は「/」と「\」の2つの向き
function kagamiRay(R) { let x = 24, y = 152, dx = 1, dy = 0, last = null; const L = [[x, y]]; for (let n = 0; n < 8; n++) { let b = null, bd = 1e9; for (const m of R.km) { if (m === last) continue; const t = dx ? (m.x - x) * dx : (m.y - y) * dy; if (t > 0 && t < bd && (dx ? m.y === y : m.x === x)) { b = m; bd = t; } } if (dx > 0 && y === 152 && x < 330 && 330 - x < bd) { L.push([330, 152]); return { L, ok: 1 }; } if (!b) { L.push([dx ? dx > 0 ? 352 : 8 : x, dy ? dy > 0 ? GY : 44 : y]); return { L, ok: 0 }; } L.push([b.x, b.y]); x = b.x; y = b.y; last = b;[dx, dy] = b.o ? [-dy, -dx] : [dy, dx]; } return { L, ok: 0 }; }
/* ---------- 屋敷の進み方 ---------- */
function startYashiki() {
  G.yk = null; G.ysay = null; G.yP = 0; G.yKey = {}; G.yw = { t: 0 }; G.solved = 0;
  G.yr = YAMA.map((m, i) => { const R = { i, m, x: yaX(i), st: 0, t: 0, miss: 0, bad: 0, op: 0, open: false, h: 0, CK: m.CK || 0 }; m.make(R); return R; }); yaPlats();
  G.fue = st.fue.map(([x, i]) => ({ i, lay: 0, x, y: GY, who: [0, 1, 2, 3].filter(w => w !== G.pl.who)[i] }));
}
const yaPlats = () => { st.platforms = G.yr.flatMap(R => R.m.plats ? R.m.plats(R) : []); };
function yaPre(k) { const p = G.pl; p.ox = p.x; p.oy = p.y; G.yKey = k; if (k.fire && !prev.fire) G.yP = 1; }
function yaWall(p) {
  if (p.dead) return; for (const R of G.yr) {
    if (p.x < R.x - 40 || p.x > R.x + VW + 60) continue; if (R.m.push && R.st < 2) R.m.push(R, p);
    for (const [x, w, y0, y1] of R.m.wall || []) if (p.y > y0 + 1 && p.y - 28 < y1) { const a = R.x + x - 7, b = R.x + x + w + 7; if (p.x > a && p.x < b) p.x = p.ox <= (a + b) / 2 ? a : b; }
    if (R.st < 2 && !R.open && p.x > R.x + 344) p.x = R.x + 344;
  }
}
const yaCam = () => { const R = G.yk; if (!R || G.boss) return false; G.cam += clamp(R.x - G.cam, -3.4, 3.4); return true; };
function yaClear(R) {
  if (R.st === 2) return; R.st = 2; R.open = true; G.yk = null; G.solved++; const pure = !R.miss && R.h < 2, p = G.pl; Snd.play('seikai'); Snd.play('fusuma', R.x + 360); luck(pure ? 12 : 6); addScore(pure ? 9000 : 4000); kiUp(20); fx('msg', p.x, p.y - 62, { s: pure ? '見事、一度で解いた' : 'からくりが解けた', vy: -.22, life: 100, size: 28 });
  for (let i = 0; i < (pure ? 8 : 4); i++) G.coins.push({ x: R.x + 300 + i * 7 - (pure ? 28 : 14), y: 110, vy: -2 - R0() * 2, loose: 1 }); G.coinAll += pure ? 8 : 4; for (let i = 0; i < 16; i++) fx('petal', p.x, p.y - 24, { vx: (R0() - .5) * 5, vy: -R0() * 4, c: ['#ffe890', '#ffffff', '#ffb8d0'][i % 3], life: 46 }); if (R.i === 2) Zukan.add('moku');
}
function yaStep() {
  const p = G.pl, k = G.yKey; G.yw.t++; if (G.boss || p.dead) return;
  if (!G.yk) for (const R of G.yr) if (!R.st && p.x > R.x + 26 && p.x < R.x + 340) { R.st = 1; G.yk = R; R.t = 0; G.en = G.en.filter(e => e.x > R.x && 0); break; }
  for (const R of G.yr) if (R.st === 2 && R.op < 1) R.op = Math.min(1, R.op + .045); else if (R.st < 2) R.op += ((R.open ? 1 : 0) - R.op) * .14;
  const R = G.yk; if (!R) return; R.t++; if (R.bad) R.bad--; if (R.gt) R.gt--; if (Math.abs(G.cam - R.x) > 40) return; R.m.step(R, p, k);
  if (p.y > GY + 26) { yaMiss(R, '落ちた。もう一度'); yaBack(R); } if (R.st < 2 && R.m.walk && p.x > R.x + 334 && p.on && (!R.m.clock || R.open)) yaClear(R);
  // 座敷童の手がかり: 少し迷うと言葉で、もっと迷うと次に触る所に印を出す
  if (R.st < 2) { if (R.h < 1 && (R.t > 540 || R.miss >= 1 && R.t > 200)) { R.h = 1; yaSay(R); } if (R.h < 2 && (R.t > 2100 || R.miss >= 4)) { R.h = 2; yaSay(R, 1); } if (R.t % 900 === 0 && R.h) yaSay(R, R.h > 1); }
}
function yaSay(R, m) { G.ysay = { s: m ? 'つぎは、ここだよ' : R.m.h, t: 0, m }; Snd.play('warashi'); Zukan.add('warashi'); }
function yaTargets() {
  const R = G.yk, L = []; if (G.boss) return nuraTargets(); if (!R || R.st !== 1) return L; if (R.m.tg) L.push(...R.m.tg(R));
  if (R.m.suzu) L.push(kT(R.sz = R.sz || {}, R.x + 34, 147, 20, 40, () => { Snd.play('suzu', R.x + 34); fx('puff', G.pl.x, G.pl.y - 14, { life: 16 }); R.m.make(R); yaPlats(); yaBack(R, 24); fx('msg', R.x + 60, 90, { s: 'はじめから', vy: -.2, life: 60, size: 24 }); })); return L;
}
/* ---------- 屋敷の妖怪 ---------- */
const yaHall = x => { const i = Math.round((x - yaC(0) - YAR / 2) / (VW + YAR)); return [yaC(i) + 14, yaC(i) + (i === 7 ? 280 : YAR - 14)]; };
FOES.yanari = { hp: 3, score: 260, at(e) { e.y = GY; }, box: e => ({ x: e.x - 10, y: e.y - 27, w: 20, h: 27 }), step(e, dx, on, p) { // 家鳴: 柱をゆすってから、ちょこちょこ走ってくる
  e.k = (e.k || 0) + 1; if (!e.hall) e.hall = G.boss ? [st.bossX + 14, st.bossX + VW - 14] : yaHall(e.x); if (!e.s) { e.vx = 0; e.dir = Math.sign(dx) || 1; if (e.on && e.k > 50 && Math.abs(dx) < 230) { e.s = 1; e.k = 0; Snd.play('yanariGo', e.x); } } else if (e.s === 1) { e.vx = e.dir * 1.35; if (e.k % 18 === 0 && e.on) { e.vy = -2; e.on = false; } if (e.k > 74) { e.s = 0; e.k = 0; } } e.x = clamp(e.x + e.vx, ...e.hall); grav(e); if (!e.s && e.k % 12 === 0 && on) G.shake = Math.max(G.shake, 1.5); }, draw() {} };
FOES.tenjo = { hp: 5, score: 380, air: true, at(e) { e.y = 84; }, box: e => ({ x: e.x - 13, y: e.y - 26, w: 26, h: 44 }), touch: e => e.s === 2 ? [{ x: e.x - 5, y: e.y, w: 10, h: tenjoL(e) }] : [], step(e, dx) { // 天井嘗: 天井にはりつき、下を通ると長い舌をのばす
  e.k = (e.k || 0) + 1; if (!e.hall) e.hall = yaHall(e.x); e.y = 84; e.dir = Math.sign(dx) || 1; if (!e.s) { e.x = clamp(e.x + clamp(dx * .012, -.55, .55), ...e.hall); if (e.k > 60 && Math.abs(dx) < 16) { e.s = 1; e.k = 0; Snd.play('tenjoWarn', e.x); } } else if (e.s === 1) { if (e.k > 28) { e.s = 2; e.k = 0; Snd.play('tenjoGo', e.x); } } else if (e.k > 52) { e.s = 0; e.k = 0; } }, draw() {} };
const tenjoL = e => e.s === 2 ? 92 * Math.sin(clamp(e.k / 52, 0, 1) * Math.PI) ** .6 : e.s === 1 ? 12 : 5;
/* ---------- ぬらりひょん ---------- 刀も手裏剣もするりとかわす。天井のおもりを、同じ絵の綱で落とすと目を回す */
const NURA_HP = 260, NUX = [80, 192, 304], NUT = [28, 136, 248, 356];
function nuraStart() { const L = st.bossX; G.boss = { kind: 'nura', max: NURA_HP, hp: NURA_HP, x: L + 192, y: GY, s: 'rise', t: 0, n: 0, c: 0, h: [], rage: 0, flash: 0, jaw: 0, al: 1, guard: 1, sp: 1, dir: -1 }; G.nw = NUX.map((x, i) => ({ x, i, c: i, y: 0, s: 0, t: 0 })); G.nr = [1, 2, 0].map((c, i) => ({ x: [136, 248, 352][i], c, p: 0 })); nuraMix(); G.st0 = 0; Snd.play('nuraCha'); }
const nuraMix = () => { const C = mazeru([0, 1, 2]), D = mazeru([0, 1, 2]); G.nw.forEach((w, i) => { w.c = C[i]; }); G.nr.forEach((r, i) => { r.c = D[i]; }); };
function nuraTargets() { const B = G.boss; if (!B || B.kind !== 'nura' || B.dying || B.s === 'rise' || B.s === 'change') return []; return G.nr.map(r => kT(r, st.bossX + r.x, 134, 14, 52, () => { const w = G.nw.find(w => w.c === r.c); r.p = 18; Snd.play('tsuna', st.bossX + r.x); if (w && !w.s) { w.s = 1; w.t = 0; } })); }
function nuraStep() {
  const B = G.boss, p = G.pl, L = st.bossX, q = B.rage ? .78 : 1, T = n => Math.round(n * q); B.t++; if (B.flash) B.flash--; for (const r of G.nr) if (r.p) r.p--; const cen = [B.x, B.y - 30];
  if (B.dying) { B.fake = null; B.dying++; if (B.dying % 9 === 0 && B.dying < 170) { boom(B.x + (R0() - .5) * 60, B.y - 34 + (R0() - .5) * 60, 1.6); Snd.play('boom'); G.shake = 7; } if (B.dying > 90) B.al = Math.max(0, 1 - (B.dying - 90) / 90); if (B.dying === 200) stageClear(); return; }
  // おもり: 落ちる、しばらく床にある、巻き上がる
  for (const w of G.nw) { if (w.s === 1) { w.t++; if (w.t > 8) { w.y += (w.t - 8) * .9; const X = L + w.x; if (w.y >= 86) { w.y = 86; w.s = 2; w.t = 0; G.shake = 10; Snd.play('slam'); for (let i = 0; i < 8; i++) fx('spark', X, GY - 3, { vx: (R0() - .5) * 6, vy: -R0() * 4, life: 24 }); const at = w.i; if (B.guard && !['walk', 'rise', 'change'].includes(B.s) && B.sp === at) nuraStun(B); else if (B.guard && B.rage && B.fake && B.fake.includes(at)) { boom(X, GY - 30, 1.6); B.fake = B.fake.filter(i => i !== at); for (let i = 0; i < 6; i++) G.es.push({ k: 'wa', cut: 1, x: X, y: GY - 34, vx: Math.cos(i * 1.05) * 1.5, vy: Math.sin(i * 1.05) * 1.5, t: 0 }); fx('msg', X, GY - 80, { s: 'にせもの', vy: -.2, life: 60, size: 24 }); } } if (!p.dead && w.y > 40 && w.s === 1 && hitBox(pbox(), { x: X - 13, y: 58 + w.y, w: 26, h: 30 })) hurt(); } } else if (w.s === 2) { if (++w.t > 60) { w.y -= 1.6; if (w.y <= 0) { w.y = 0; w.s = 0; if (G.nw.every(o => !o.s)) nuraMix(); } } } }
  if (B.s === 'rise') { if (B.t === 60) showCard(st.bossName); if (B.t === 50) Snd.play('nuraRoar'); if (B.t > 150) { G.ysay = { s: '同じ絵の綱を引いて、おもりを落とそう', t: 0 }; Snd.play('warashi'); nuraGo(B); } return; }
  if (!B.rage && B.hp < NURA_HP / 2) { B.guard = 1; kaeru(B); } if (B.s === 'change') { kaeStep(B, () => { B.x += (L + NUX[B.sp] - B.x) * .1; }); B.y = GY; if (B.s === 'idle') { G.ysay = { s: '湯気の立つ茶わんが、本物のしるし', t: 0 }; Snd.play('warashi'); nuraGo(B); } return; }
  B.dir = Math.sign(p.x - B.x) || 1;
  if (B.s === 'walk') { const u = Math.min(1, B.t / T(44)); B.x = lerp(B.x0, L + NUX[B.sp], ease(u)); B.al = B.rage ? Math.abs(u - .5) * 2 : 1; if (u >= 1) { B.al = 1; B.s = 'cha'; B.t = 0; B.c = 0; B.at = ['yunomi', 'tatami', 'wa', 'yobu'][B.n++ % 4]; if (B.at === 'yobu' && G.en.length) B.at = 'yunomi'; if (B.rage) { B.fake = [0, 1, 2].filter(i => i !== B.sp); } } }
  else if (B.s === 'cha') { const N = B.rage ? 3 : 2; if (B.at === 'yunomi') { if (B.t > 40 && (B.t - 40) % T(46) === 0 && B.c < N) { B.c++; const D = 50, tx = clamp(p.x - B.x, -330, 330); for (const o of B.rage ? [-40, 40] : [0]) G.es.push({ k: 'yunomi', cut: 1, x: B.x, y: B.y - 46, vx: (tx + o) / D, vy: -3.1, g: .132, t: 0 }); Snd.play('throw', B.x); } }
    else if (B.at === 'tatami') { if (B.t > 34 && (B.t - 34) % T(70) === 0 && B.c < 2) { B.c++; const s = Math.sign(p.x - B.x) || 1; G.es.push({ k: 'tatami', keep: 1, x: B.x + s * 26, y: GY, vx: 0, vy: 0, d: s, t: 0 }); if (B.rage) G.es.push({ k: 'tatami', keep: 1, x: B.x - s * 26, y: GY, vx: 0, vy: 0, d: -s, t: 0 }); Snd.play('tatami', B.x); } }
    else if (B.at === 'wa') { if (B.t > 34 && (B.t - 34) % T(28) === 0 && B.c < N + 2) { B.c++; const a = Math.atan2(p.y - 18 - (B.y - 44), p.x - B.x); G.es.push({ k: 'wa', cut: 1, x: B.x, y: B.y - 44, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, t: 0 }); Snd.play('fuu', B.x); } }
    else if (B.t === 40) for (const d of [-1, 1]) { const e = spawn('yanari', d); e.x = L + (d < 0 ? 24 : VW - 24); e.y = GY - 60; }
    if (B.t > T(250)) nuraGo(B); }
  else if (B.s === 'mawaru') { if (B.t % 16 === 0) fx('spark', B.x + (R0() - .5) * 30, B.y - 62, { vx: 0, vy: -1, life: 20 }); if (B.t > (B.rage ? 190 : 230)) { B.guard = 1; Snd.play('nuraCha', B.x); nuraGo(B); } }
}
function nuraStun(B) { B.s = 'mawaru'; B.t = 0; B.guard = 0; B.fake = null; B.al = 1; B.hp = Math.max(1, B.hp - 14); B.flash = 6; G.stop = 6; Snd.play('nuraHit', B.x); fx('msg', B.x, B.y - 92, { s: '今だ', vy: -.2, life: 70, size: 34 }); addScore(1000); }
function nuraGo(B) { B.s = 'walk'; B.t = 0; B.x0 = B.x; B.fake = null; const o = B.sp; do B.sp = R0() * 3 | 0; while (B.sp === o); Snd.play('nuraMove', B.x); }
SPOUT.wa = (s, pb) => { s.x += Math.sin(s.t / 12) * .3; if (!G.pl.dead && hitBox(pb, { x: s.x - 6, y: s.y - 6, w: 12, h: 12 }) && G.pl.inv <= 0) { hurt(); return false; } return s.t < 260 && s.x > G.cam - 20 && s.x < G.cam + VW + 20 && s.y < GY + 4 && s.y > 30; };
SPOUT.tatami = (s, pb) => { if (s.t < 26) return true; if (s.t === 26) s.vx = s.d * 2.3; if (s.t % 12 === 0) Snd.play('zuru', s.x); if (!G.pl.dead && hitBox(pb, { x: s.x - 7, y: GY - 25, w: 14, h: 25 })) hurt(); return s.x > G.cam - 30 && s.x < G.cam + VW + 30; };
/* ---------- 音 ---------- */
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a);
  Object.assign(CRY, {
    tsuna: () => { N(.14, 900, 500, .5, 0, 3); T(190, 120, .16, 'triangle', .6, .08); N(.05, 2400, 900, .5, .16, 1); }, hazure: () => { T(210, 150, .2, 'square', .3); T(150, 96, .34, 'square', .3, .17); N(.3, 500, 160, .5, .1, 1); }, seikai: () => { [784, 988, 1175, 1568].forEach((f, i) => { T(f, f, .3, 'triangle', .5, i * .09); T(f * 2, f * 2, .18, 'sine', .22, i * .09); }); N(.3, 700, 300, .4, .3, 1); }, kachi: () => { N(.03, 3200, 1400, .7, 0, 2); T(880, 760, .06, 'triangle', .5); }, zuru: () => N(.18, 420, 260, .55, 0, 1.4), doshin: () => { T(120, 52, .26, 'sine', 1); N(.12, 700, 180, .8, 0, 1); },
    donden: () => { N(.22, 500, 1100, .5, 0, 1.4); T(160, 82, .2, 'triangle', .9, .16); N(.06, 1500, 500, .8, .18, 1); }, kagami: () => { T(1560, 1540, .5, 'sine', .4); T(2340, 2320, .34, 'sine', .26, .02); N(.04, 3800, 2400, .4, 0, 2); }, kata: () => { N(.025, 2200, 1200, .3, 0, 2); N(.025, 1800, 900, .25, .07, 2); }, chaStop: () => { T(980, 720, .1, 'triangle', .5); N(.05, 2600, 1200, .5, .04, 2); }, chaGo: () => { for (let i = 0; i < 4; i++) N(.03, 1900 + i * 200, 1000, .4, i * .05, 2); }, dora: () => { for (const [f, v] of [[196, .8], [311, .5], [466, .4], [622, .3], [881, .2]]) T(f, f * .985, 1.6, 'sine', v); N(.5, 3200, 900, .5, 0, .8); },
    mokuWarn: () => { for (let i = 0; i < 3; i++) N(.05, 1300 + i * 300, 700, .45, i * .1, 3); }, mokuOpen: () => { T(420, 900, .16, 'triangle', .4); T(424, 910, .3, 'sine', .4, .06); N(.1, 2600, 3600, .3, 0, 2); }, mokuClose: () => T(700, 300, .14, 'sine', .3), makuraOut: () => { for (let i = 0; i < 4; i++) T(520 + i * 70, 460 + i * 70, .07, 'square', .22, i * .08); }, makuraHide: () => N(.2, 1200, 400, .4, 0, 1), makuraHit: () => { T(900, 260, .3, 'square', .3); N(.12, 1600, 400, .7, 0, 1); }, warashi: () => { [1175, 1319, 1568].forEach((f, i) => T(f, f, .16, 'sine', .4, i * .11)); },
    yanariGo: () => { for (let i = 0; i < 5; i++) { T(150, 110, .05, 'square', .35, i * .06); N(.03, 1200, 600, .4, i * .06, 2); } }, yanariDie: () => T(620, 180, .26, 'square', .3), tenjoWarn: () => { T(180, 260, .24, 'sawtooth', .24); T(186, 272, .24, 'sawtooth', .2); }, tenjoGo: () => { N(.3, 500, 1900, .5, 0, 2); T(260, 520, .2, 'triangle', .5); }, tenjoDie: () => { T(300, 80, .4, 'sawtooth', .3); N(.2, 900, 300, .4, 0, 1); },
    nuraCha: () => { N(.5, 1500, 2300, .28, 0, 3); T(320, 300, .2, 'sine', .2, .42); }, nuraMove: () => { N(.4, 300, 900, .4, 0, 1); T(130, 180, .36, 'sine', .4); }, nuraRoar: () => { for (const f of [92, 97, 138]) T(f, f * .7, .9, 'sawtooth', .3); N(.7, 400, 200, .5, 0, 1); T(520, 300, .5, 'triangle', .3, .1); }, nuraHit: () => { T(760, 190, .4, 'triangle', .6); T(240, 90, .5, 'square', .3); }, nuraDie: () => { for (const f of [120, 126, 180]) T(f, f * .4, 1.4, 'sawtooth', .3); N(1.1, 700, 160, .6, 0, 1); }, tatami: () => { N(.12, 700, 260, .9, 0, 1); T(130, 70, .16, 'triangle', .8); }, fuu: () => N(.3, 700, 1100, .4, 0, 1.4), yunomiEnd: () => { N(.08, 4200, 2200, .6, 0, 2); T(1900, 1400, .06, 'triangle', .3); }, waEnd: () => {}
  });
  Object.assign(LV, { tsuna: 1.3, hazure: 1.1, seikai: 1.5, kachi: 1.3, zuru: .8, doshin: 1.5, donden: 1.5, kagami: 1.2, kata: .7, chaStop: 1.2, chaGo: 1.1, dora: 1.5, mokuWarn: 1.2, mokuOpen: 1.3, mokuClose: 1, makuraOut: 1.2, makuraHide: 1, makuraHit: 1.4, warashi: 1.1, yanariGo: 1.2, yanariDie: 1.2, tenjoWarn: 1.2, tenjoGo: 1.3, tenjoDie: 1.2, nuraCha: 1.1, nuraMove: 1.1, nuraRoar: 1.7, nuraHit: 1.6, nuraDie: 1.7, tatami: 1.3, fuu: 1, yunomiEnd: 1, waEnd: .1 });
}
// 図鑑。言い伝えは調べて書いた
ZUKAN.push(
  { id: 'moku', n: '目目連', y: 'もくもくれん', w: '第四幕の目の間', t: '荒れた家の障子いっぱいに、目が浮かび出る。絵師の鳥山石燕の作だという。けちな商人は、この目玉をはがして、目医者に売ったという話もある。障子の穴をはると消えるそうだ。' },
  { id: 'yanari', n: '家鳴', y: 'やなり', w: '第四幕の廊下', t: 'だれもさわらないのに、家がみしみし鳴ってゆれること。鳥山石燕は、小さな鬼たちが家をゆすっている絵にした。但馬の化け物屋敷の話では、畳に短刀を突き立てると、ゆれがぴたりと止まった。' },
  { id: 'tenjo', n: '天井嘗', y: 'てんじょうなめ', w: '第四幕の天井', t: '長い舌で、高い天井のほこりや汚れをなめる。天井にしみがあれば、これが来たしるし。館林の城では、つかまえて天井のそうじをさせたという話もある。' },
  { id: 'warashi', n: '座敷童', y: 'ざしきわらし', w: '第四幕で迷った時', pal: 1, t: '東北の古い家の座敷や蔵にいる、赤い顔の子ども。いたずら好きで、灰に小さな足あとを残す。いる家は栄え、去ると傾くという。この屋敷では、迷った猫にそっと手がかりをくれる。' },
  { id: 'makura', n: '枕返し', y: 'まくらがえし', w: '第四幕の枕の間', t: '眠っている間に、枕をひっくり返したり動かしたりする。和歌山には、檜の大木を切った木こりたちが、その夜、檜の精に枕を返された話がある。' },
  { id: 'nura', n: 'ぬらりひょん', y: 'ぬらりひょん', w: '第四幕の終わり', big: 1, t: '頭の長い老人の姿で、江戸時代の絵巻や石燕の本に描かれた。くわしい説明はなく、正体はわからない。人の家に勝手に上がりこむ、妖怪の親玉だという話は、昭和のころから広まったもの。' });
