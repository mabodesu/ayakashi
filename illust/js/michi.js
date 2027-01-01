// 上下に広い地図: 空の道、地上、地下の道(第二幕は水の中)。蔦を登り、井戸に落ちて乗り換える。どの道もボスの手前まで続く。
// 空の床は y=-60、地上は GY、地下の床は y=380。道の中の高さの関係は地上と同じなので、LO だけずらせば地上の決まりがそのまま使える
const LO = { up: -244, down: 196 };
const layOff = () => st.yu ? yuG(G.pl.x) - GY : G.lay ? LO[G.lay] : 0, RY = () => GY + layOff(), pitsNow = () => G.lay ? st[G.lay].pits : st.pits;
const REST = 20; // 蔦や井戸の前で、上か下を押し続けて入るまでの長さ
/* ---------- 地図 ----------
   up / down: x0, x1 床の端、pits 床の切れ目、high [x, 幅, 床からの高さ, 種類]、spawns、waves(地上と同じカメラの位置で止まる)、door ひみつの戸
   climbs: x と、上の端 y0、下の端 y1。k は tsuta(蔦)か ido(井戸の縄) */
const vine = x => ({ x, y0: GY + LO.up, y1: GY, k: 'tsuta' }), well = x => ({ x, y0: GY, y1: GY + LO.down, k: 'ido' });
STAGE1.climbs = [vine(452), vine(856), vine(1070), vine(1440), vine(2446), vine(2764), well(654), well(1636), well(1900), well(2846)]; STAGE1.door = 1504;
STAGE1.barrels = [180, 345, 1130, 1395, 1965, 2100, 2256, 2560];
STAGE1.up = { x0: 420, x1: 2816, door: 1520, pits: [[640, 690], [1290, 1340], [1600, 1645], [2380, 2422]],
  high: [[520, 70, 46], [600, 54, 84, 'tako'], [730, 80, 50], [840, 54, 92, 'tako'], [930, 90, 48], [1060, 60, 92], [1160, 70, 48], [1240, 54, 88, 'tako'], [1370, 60, 46], [1470, 54, 90, 'tako'], [1540, 60, 48], [1690, 54, 70, 'tako'], [1780, 90, 48], [1880, 54, 92, 'tako'], [1980, 80, 48], [2100, 60, 90], [2190, 70, 46], [2320, 54, 72, 'tako'], [2460, 80, 48], [2560, 54, 92, 'tako'], [2640, 80, 46]],
  spawns: [[300, 'chochin', 1], [360, 'zori', 1], [366, 'zori', 1], [430, 'itsumade', 1], [500, 'karakasa', 1], [560, 'itsumade', 1], [620, 'zori', 1], [626, 'zori', -1], [690, 'kozo', 1], [780, 'chochin', 1],
    [1230, 'itsumade', 1], [1290, 'zori', 1], [1296, 'zori', -1], [1360, 'karakasa', 1], [1420, 'itsumade', 1], [1500, 'chochin', 1], [1560, 'kozo', 1], [1610, 'itsumade', 1], [1690, 'zori', 1], [1696, 'zori', 1], [1740, 'karakasa', 1], [2180, 'itsumade', 1], [2240, 'chochin', 1], [2290, 'zori', 1], [2296, 'zori', -1], [2340, 'itsumade', 1], [2400, 'karakasa', 1]],
  waves: [{ cam: 880, list: [[0, 'itsumade', 1], [40, 'zori', -1], [48, 'zori', 1], [110, 'karakasa', 1], [170, 'chochin', -1], [210, 'itsumade', -1], [270, 'zori', 1], [278, 'zori', -1], [320, 'kozo', 1], [370, 'itsumade', 1]] },
    { cam: 1900, list: [[0, 'itsumade', 1], [30, 'chochin', -1], [90, 'zori', 1], [96, 'zori', -1], [150, 'karakasa', 1], [210, 'itsumade', -1], [240, 'itsumade', 1], [320, 'kozo', -1], [9999, 'oboro', 1]] }] };
STAGE1.down = { x0: 600, x1: 2890, door: 1540, pits: [[770, 816], [1400, 1450], [2480, 2530]],
  high: [[690, 60, 44], [850, 70, 48], [960, 60, 92], [1060, 80, 48], [1170, 60, 90], [1300, 80, 46], [1465, 60, 48], [1700, 90, 48], [1800, 60, 92], [1920, 70, 46], [2020, 90, 90], [2140, 70, 48], [2300, 80, 46], [2400, 60, 88], [2560, 70, 48], [2660, 80, 90], [2760, 50, 46]],
  spawns: [[520, 'akaname', 1], [580, 'zori', 1], [586, 'zori', -1], [650, 'karakasa', 1], [700, 'akaname', 1], [760, 'kozo', 1], [800, 'zori', 1],
    [1200, 'zori', 1], [1240, 'akaname', 1], [1300, 'karakasa', 1], [1370, 'chochin', 1], [1430, 'akaname', 1], [1500, 'zori', 1], [1506, 'zori', 1], [1512, 'zori', -1], [1570, 'akaname', 1], [1640, 'kozo', 1], [1700, 'akaname', -1], [1750, 'karakasa', 1], [2170, 'akaname', 1], [2220, 'zori', 1], [2226, 'zori', -1], [2280, 'chochin', 1], [2330, 'akaname', 1], [2390, 'karakasa', 1], [2430, 'akaname', 1]],
  waves: [{ cam: 880, list: [[0, 'akaname', 1], [40, 'zori', -1], [48, 'zori', 1], [110, 'akaname', -1], [170, 'karakasa', 1], [230, 'zori', 1], [238, 'zori', -1], [300, 'akaname', 1], [340, 'kozo', -1]] },
    { cam: 1900, list: [[0, 'akaname', 1], [30, 'akaname', -1], [100, 'chochin', 1], [150, 'zori', 1], [156, 'zori', -1], [220, 'karakasa', 1], [290, 'akaname', 1], [330, 'kozo', -1], [9999, 'oboro', 1]] }] };
STAGE2.climbs = [vine(284), vine(590), vine(1145), vine(1556), vine(2135), vine(2386), vine(2546), well(2936)]; STAGE2.door = 1256;
STAGE2.barrels = [240, 625, 925, 1360, 1530, 2010, 2340, 2574]; STAGE2.gama = [1480, 2280];
STAGE2.up = { x0: 250, x1: 2950, door: 1330, pits: [[470, 520], [820, 868], [1040, 1100], [1610, 1662], [1800, 1856], [2150, 2196], [2436, 2486]],
  high: [[360, 80, 46], [450, 54, 88, 'tako'], [612, 70, 48], [690, 54, 92, 'tako'], [752, 56, 46], [900, 80, 48], [990, 54, 84, 'tako'], [1176, 80, 46], [1270, 54, 92, 'tako'], [1400, 90, 48], [1500, 54, 88, 'tako'], [1590, 54, 56, 'tako'], [1700, 80, 48], [1780, 54, 92, 'tako'], [1900, 90, 46], [2040, 54, 88, 'tako'], [2056, 58, 46], [2240, 80, 48], [2350, 54, 90, 'tako'], [2574, 66, 46], [2660, 54, 92, 'tako'], [2760, 90, 48], [2860, 54, 88, 'tako']],
  spawns: [[140, 'chochin', 1], [200, 'itsumade', 1], [270, 'azuki', 1], [340, 'itsumade', 1], [400, 'karakasa', 1], [470, 'sazae', 1], [540, 'itsumade', 1], [600, 'chochin', 1], [660, 'azuki', 1], [730, 'itsumade', 1], [800, 'karakasa', 1], [870, 'nure', 1], [940, 'itsumade', 1],
    [1420, 'itsumade', 1], [1470, 'azuki', 1], [1540, 'karakasa', 1], [1600, 'itsumade', 1], [1680, 'sazae', 1], [1740, 'chochin', 1], [1800, 'itsumade', 1], [1880, 'azuki', 1], [1950, 'nure', 1], [2030, 'itsumade', 1], [2110, 'karakasa', 1], [2200, 'itsumade', 1], [2260, 'chochin', 1]],
  waves: [{ cam: 1150, list: [[0, 'itsumade', 1], [40, 'karakasa', -1], [110, 'azuki', 1], [170, 'sazae', 1], [240, 'itsumade', -1], [300, 'chochin', 1], [340, 'itsumade', 1], [390, 'karakasa', 1]] },
    { cam: 2530, list: [[0, 'itsumade', 1], [40, 'sazae', -1], [120, 'itsumade', -1], [180, 'chochin', 1], [240, 'nure', 1], [300, 'itsumade', 1], [340, 'azuki', -1], [9999, 'ushi', 1]] }] };
STAGE2.down = { water: true, x0: 400, x1: 2990, door: 1290, pits: [],
  high: [[560, 60, 30], [640, 54, 78], [760, 70, 34], [880, 60, 84], [980, 56, 40], [1130, 64, 30], [1220, 50, 86], [1390, 70, 40], [1500, 50, 90], [1640, 70, 34], [1750, 56, 86], [1880, 70, 40], [2030, 60, 80], [2130, 70, 32], [2250, 54, 86], [2400, 70, 36], [2520, 60, 84], [2650, 70, 34], [2780, 54, 86], [2860, 60, 32]],
  spawns: [[330, 'kurage', 1], [380, 'oyogi', 1], [440, 'sazae', 1], [500, 'kurage', 1], [506, 'kurage', 1], [570, 'oyogi', 1], [620, 'kappa', 1], [690, 'kurage', 1], [740, 'oyogi', 1], [800, 'nure', 1], [870, 'kurage', 1], [930, 'oyogi', 1],
    [1420, 'kurage', 1], [1480, 'oyogi', 1], [1540, 'kurage', 1], [1546, 'kurage', 1], [1600, 'sazae', 1], [1660, 'oyogi', 1], [1720, 'kurage', 1], [1790, 'kappa', 1], [1850, 'oyogi', 1], [1910, 'nure', 1], [1980, 'kurage', 1], [2050, 'oyogi', 1], [2110, 'kurage', 1], [2180, 'sazae', 1], [2250, 'oyogi', 1]],
  waves: [{ cam: 1150, list: [[0, 'oyogi', 1], [40, 'kurage', -1], [90, 'kurage', 1], [150, 'kappa', 1], [210, 'oyogi', -1], [270, 'sazae', 1], [330, 'kurage', 1], [360, 'oyogi', 1]] },
    { cam: 2530, list: [[0, 'kurage', 1], [30, 'kurage', -1], [100, 'oyogi', 1], [160, 'nure', -1], [230, 'oyogi', -1], [290, 'sazae', 1], [340, 'kurage', 1], [9999, 'ushi', 1]] }] };
hiroMichi(); kawaMichi(); // 第一幕を広げた分(machi.js)
const cutBy = (x0, x1, pits) => { const L = []; let a = x0; for (const [b, c] of pits) { L.push([a, b - a]); a = c; } L.push([a, x1 - a]); return L; };
for (const s of [STAGE1, STAGE2]) for (const n of ['up', 'down']) { const L = s[n], y = GY + LO[n]; L.spawns.sort((a, b) => a[0] - b[0]); L.floors = cutBy(L.x0, L.x1, L.pits);
  for (const [x, w] of L.floors) s.platforms.push({ x, y, w, solid: 1, lay: n }); for (const [x, w, h, k] of L.high) s.platforms.push({ x, y: y - h, w, lay: n, kite: k === 'tako', lift: k === 'lift' ? 34 : 0 });
  // 小判: 切れ目の上に山なり、高い足場の上に並べる
  L.coins = []; for (const [a, b] of L.pits) for (let i = 0; i < 5; i++) L.coins.push([a + (b - a) * (i + .5) / 5, y - 40 - Math.sin((i + .5) / 5 * Math.PI) * 14]); L.high.forEach(([x, w, h], i) => { const m = i % 3 === 2 ? 3 : 5; for (let j = 0; j < m; j++) L.coins.push([x + w / 2 + (j - (m - 1) / 2) * 11, y - h - 10]); });
}
const topAt = (x, lay) => { let y = GY + LO[lay]; for (const p of st.platforms) if (p.lay === lay && !p.kite && x > p.x && x < p.x + p.w) y = Math.min(y, p.y); return y; };

// 幕の始め。町の猫と招き猫は、道ごとに同じ数だけ置く。同じ番(slot)の猫は、どれか1匹を助けると、ほかの道からは消える。だからどの道でも数は同じ
function startMichi() {
  startMachi(); Object.assign(G, { sd: new Set(), pc: -1, look: LOOK_R, lookT: 0, went: {}, hk: 0, flashT: 0, henN: -1, henT: 0, zk: null, lay: 0, cy: 0, si: { up: 0, down: 0 }, bonus: 0, room: null, fade: 0, doorT: 0 }); G.caps.forEach((c, i) => { c.slot = i; }); G.neko.forEach((n, i) => { n.slot = i; }); G.nekoAll = G.neko.length;
  if (!st.up) return; for (const L of ['up', 'down']) { const S = st[L], ok = x => x > S.x0 + 20 && x < S.x1 - 20;
    st.captives.forEach(([x, , item, v, ori], i) => { if (ok(x)) G.caps.push({ cage: ori ? CAGE : 0, x, y: topAt(x, L), item, v, s: 0, t: 0, slot: i }); }); st.neko.forEach((x, i) => { if (ok(x)) G.neko.push({ x, y: topAt(x, L), s: 0, t: 0, slot: i }); });
    for (const [x, y] of S.coins) G.coins.push({ x, y }); }
}
const oneSlot = (list, c) => list.filter(o => o === c || o.slot !== c.slot);

/* ---------- 自由に動ける地図 ---------- 画面は猫について左右へ動く。陣とボスの間だけ止まる */
const LOOK_R = 150, LOOK_L = 232; // 画面の左端から猫までの幅。向かう先が広く見えるように、進む向きで変える
function camStep(p, w) {
  if (G.room || st.ya && yaCam()) return; const v = p.dead || p.hurt ? 0 : p.vx; if (v > .3) G.lookT = Math.max(1, G.lookT + 1); else if (v < -.3) G.lookT = Math.min(-1, G.lookT - 1);
  G.look += clamp((G.lookT < -14 ? LOOK_L : G.lookT > 0 ? LOOK_R : G.look) - G.look, -1.7, 1.7); if (G.wave || G.boss) { const c = G.boss ? st.bossX : G.wave.cam; G.cam += clamp(c - G.cam, -3.2, 3.2); return; }
  const lim = Math.min(w ? w.cam : st.bossX, st.w - VW), to = clamp(p.x - G.look, 0, lim); G.cam += clamp(to - G.cam, -3.4, 3.4);
}
// 妖怪は、それぞれの持ち場が画面の端に来た時に出る。討ったものは戻っても出ない。討たずに離れたものは、また持ち場に戻る
function spawnStep() {
  const c = G.cam, o = G.pc, L = G.lay ? st[G.lay].spawns : st.spawns, p = G.pl; G.pc = c; if (c === o || Math.abs(c - o) > 9 || G.wave || G.boss || p.climb || p.well) return;
  for (const s of L) { if (G.sd.has(s)) continue; let e; if (c > o) { if (s[0] > o && s[0] <= c) e = spawn(s[1], s[2], 0, s[3]); } else { const x = s[3] || (s[2] > 0 ? s[0] + VW + 20 : s[0] - 20); if (x >= c - 20 && x < o - 20) e = spawn(s[1], -1, 0, s[3]); } if (e) { e.src = s; G.sd.add(s); } }
}

/* ---------- 登る、落ちる ---------- */
const climbAt = (p, top) => (st.climbs || []).find(c => Math.abs(c.x - p.x) < 11 && (top ? Math.abs(p.y - c.y0) < 2 : p.y > c.y0 + 3 && p.y <= c.y1 + 2));
const wellAt = x => (st.climbs || []).some(c => c.k === 'ido' && Math.abs(c.x - x) < 14);
const swims = p => !!(G.lay === 'down' && st.down.water && p.y > GY + 16 || G.room && G.room.water);
// 真を返した時は、いつもの動きをしない
function climbStep(p, k, hit) {
  if (p.ride) { p.climb = null; return false; }
  if (!p.climb) {
    if (k.up && !k.fire && !p.hurt && !p.well) { const c = climbAt(p); if (c && (p.upT = (p.upT || 0) + 1) > 7) { p.climb = c; p.upT = 0; p.arm = 'none'; p.at = 0; } } else p.upT = 0;
    if (k.down && p.on && !k.left && !k.right && !k.fire && !p.hurt) { const c = climbAt(p, true); if (c && (p.dnT = (p.dnT || 0) + 1) > REST) { p.dnT = 0; if (c.k === 'ido') { p.well = c; p.x = c.x; p.on = false; p.vy = .6; p.y += 1; p.drop = 14; Snd.play('ido', c.x); } else { p.climb = c; p.y += 4; } } } else p.dnT = 0;
    if (!p.climb) return false;
  }
  const c = p.climb; if (p.inv > 0) p.inv--; if (p.cd > 0) p.cd--; p.x += (c.x - p.x) * .4; p.vx = 0; p.vy = 0; p.on = false; p.crouch = false; p.arm = 'none'; p.at = 0;
  if (hit('jump')) { p.climb = null; p.vy = -3.8; p.vx = ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * 1.4; Snd.play('jump'); return true; }
  const v = k.up ? -2.1 : k.down ? 2.6 : 0; p.y += v; p.anim += Math.abs(v) * .09; if (v && G.t % 11 === 0) Snd.play('noboru', p.x);
  if (p.y <= c.y0) { p.y = c.y0; p.climb = null; p.on = true; p.safe = p.x; p.upT = -30; } else if (p.y >= c.y1) { p.y = c.y1; p.climb = null; p.on = true; }
  return true;
}
// 今いる道と、画面の縦の位置
function layStep() {
  const p = G.pl; if (G.room) return; if (st.up && !p.dead) { const y = p.y, o = G.lay; if (o === 'up') { if (y > 40) G.lay = 0; } else if (o === 'down') { if (y < GY + 8) G.lay = 0; } else if (y < 0) G.lay = 'up'; else if (y > GY + 26 && (p.well || p.climb || st.down.water)) G.lay = 'down';
    if (G.lay !== o) { for (const e of G.en) if (e.src) G.sd.delete(e.src); G.en = G.en.filter(e => FOES[e.type].mid); for (const e of G.en) { e.y = RY(); e.vy = 0; e.x = p.x < G.cam + VW / 2 ? G.cam + VW + 40 : G.cam - 40; } G.es = []; if (G.lay) { p.safe = clamp(p.x, st[G.lay].x0 + 30, st[G.lay].x1 - 30); if (!(G.seenLay = G.seenLay || {})[G.stage + G.lay]) { G.seenLay[G.stage + G.lay] = 1; showCard(layName(G.lay)); } } }
    if (p.on && p.well) { p.well = null; fx('dust', p.x, p.y, { life: 16 }); } }
  const T = p.climb && st.up ? clamp(p.y - 118, LO.up, LO.down) : layOff(), d = T - G.cy; G.cy = Math.abs(d) < 1 ? T : G.cy + clamp(d * .17, -10, 10);
}
const layName = l => l === 'up' ? (st.sea ? '雲の道' : '屋根の空') : st.down.water ? '水の底' : '地下の水路';
// 猫の動ける横の範囲。地下は岩の壁、水の中は岩の天井がある
function wallStep(p) {
  if (st.ya) return yaWall(p); if (st.yu) return yuWall(p); if (st.bk) return bkWall(p); if (st.ex) return st.ex.wall(p);
  if (G.room) { p.x = clamp(p.x, 16, VW - 16); if (G.room.water && p.y < 70) { p.y = 70; p.vy = Math.max(p.vy, 0); } return; }
  if (G.lay !== 'down') return; const L = st.down; p.x = clamp(p.x, Math.max(G.cam + 12, L.x0 + 12), L.x1 - 12);
  if (!L.water) return; const open = x => st.pits.some(([a, b]) => x > a + 8 && x < b - 8) || st.climbs.some(c => c.k === 'ido' && Math.abs(c.x - x) < 12);
  if (p.y - 30 < GY + 44 && !p.climb) { if (open(p.x)) p.lastOpen = p.x; else if (p.lastOpen && Math.abs(p.lastOpen - p.x) < 9 && p.y < GY + 60) p.x = p.lastOpen; else { const e = st.pits.find(([a, b]) => p.x > a - 14 && p.x < b + 14); if (e) { p.x += clamp(clamp(p.x, e[0] + 10, e[1] - 10) - p.x, -2, 2); } else p.vy = Math.max(p.vy, .2); p.y = Math.max(p.y, GY + 74); } }
}
const fell = p => !G.room && (G.lay === 'up' ? false : G.lay === 'down' ? p.y > RY() + 56 : !(p.well || st.down?.water) && p.y > VH + 24);

/* ---------- ひみつの戸とボーナス部屋 ---------- 敵のいない、小判と品物だけの部屋 */
const doorNo = () => { const L = [].concat((G.lay ? st[G.lay].door : st.door) || []); let b = -1; L.forEach((x, i) => { if (!G.bonusD[i] && (b < 0 || Math.abs(x - G.pl.x) < Math.abs(L[b] - G.pl.x))) b = i; }); return b; }, doorX = () => { const i = doorNo(); return i < 0 ? 0 : [].concat(G.lay ? st[G.lay].door : st.door)[i]; }; // 戸は場所ごとに1回ずつ。同じ番の戸は、どの道から入っても1回
const ROOMS = {
  suisha: { name: 'からくり水車小屋', floors: [[24, 336, 0]], high: [[52, 72, 44], [260, 72, 44], [150, 84, 86]] }, hotaru: { name: '蛍の庵', floors: [[24, 336, 0]], high: [[56, 70, 46], [258, 70, 46], [150, 84, 88]] },
  kura: { name: 'ひみつの蔵', floors: [[24, 336, 0]], high: [[60, 70, 44], [254, 70, 44], [152, 80, 84]] }, kumo: { name: '月見の茶屋', floors: [[24, 336, 0]], high: [[50, 80, 46], [254, 80, 46], [150, 84, 88]] }, butai: { name: '楽屋裏の舞台', floors: [[24, 336, 0]], high: [[46, 74, 46], [264, 74, 46], [146, 92, 86]] }, inari: { name: '狐の嫁入りの間', floors: [[24, 336, 0]], high: [[56, 66, 42], [262, 66, 42], [152, 80, 84]] }, ryugu: { name: '竜宮の間', water: true, floors: [[0, 384, 0]], high: [[70, 60, 40], [254, 60, 40], [152, 80, 76]] }
};
const roomOf = () => st.rooms?.[doorNo()] || (G.lay === 'up' ? 'kumo' : G.lay && st.down.water ? 'ryugu' : 'kura');
const STASH = ['en', 'caps', 'items', 'coins', 'gama', 'neko', 'tofu', 'barrels', 'hz', 'es', 'shots', 'cam', 'cy', 'lay', 'pc'];
function doorStep(p, k) { // 戸の前で上を押し続ける
  if (G.fade) { G.fade++; if (G.fade === 16) G.room ? roomOut(p) : roomIn(p); if (G.fade > 32) G.fade = 0; return true; }
  const x = G.room ? 192 : !G.wave && !G.boss && st.up && doorX(), near = x && p.on && !p.hurt && Math.abs(p.x - x) < 13 && Math.abs(p.y - (G.room ? GY : RY())) < 2;
  if (near && k.up && !k.fire && !k.left && !k.right) { if (++G.doorT > 14) { G.doorT = 0; G.fade = 1; Snd.play('fusuma', p.x); return true; } } else G.doorT = 0; return false;
}
function roomIn(p) {
  const id = roomOf(), T = ROOMS[id], s = {}; G.bonusD[doorNo()] = 1; for (const n of STASH) s[n] = G[n]; G.bonus = 1; G.room = { ...T, id, s, st, ride: p.ride, x: p.x, y: p.y, safe: p.safe, t: 0, box: [{ x: 104, big: 0 }, { x: 288, big: 1 }] };
  const pl = T.high.map(([x, w, h]) => ({ x, y: GY - h, w })); st = Object.create(st, Object.getOwnPropertyDescriptors({ platforms: pl, pits: [], waves: [], spawns: [], haz: [], climbs: [], houses: undefined, sea: null, up: null, down: null, jizo: null, zones: null, rooms: null, far: 0, w: VW, bossX: 1e6, rain: false, henka: null }));
  Object.assign(G, { en: [], caps: [], items: [], gama: null, neko: [], tofu: [], barrels: [], hz: [], es: [], shots: [], cam: 0, pc: 0, cy: 0, lay: 0, coins: [] }); for (const [x, w, h] of T.high) for (let i = 0; i < 5; i++) for (const j of [0, 1]) G.coins.push({ x: x + w / 2 + (i - 2) * 13, y: GY - h - 10 - j * 13 });
  Object.assign(p, { x: 192, y: GY, vx: 0, vy: 0, on: true, safe: 192, climb: null, ride: null }); showCard(T.name); Snd.play('save');
}
function roomOut(p) { const R = G.room; st = R.st; Object.assign(G, R.s); G.room = null; Object.assign(p, { x: R.x, y: R.y, vx: 0, vy: 0, on: true, safe: R.safe, ride: R.ride, inv: Math.max(p.inv, 60) }); }
// つづら。小さい方には奥義の巻物、大きい方には小判と魚。どちらか1つだけ開けられる
const boxTargets = () => !G.room || G.room.open ? [] : G.room.box.map(b => ({ ref: b, box: { x: b.x - (b.big ? 17 : 11), y: GY - (b.big ? 26 : 17), w: b.big ? 34 : 22, h: b.big ? 26 : 17 }, hit: () => { if (G.room.open) return; G.room.open = b; b.t = G.t; Snd.play('save'); Snd.play('cartBreak', b.x); for (let i = 0; i < 14; i++) fx('petal', b.x, GY - 16, { vx: (R0() - .5) * 5, vy: -R0() * 4, c: ['#ffe890', '#ffffff', '#ffb8d0'][i % 3], life: 44 });
  if (b.big) { for (let i = 0; i < 12; i++) G.coins.push({ x: clamp(b.x + (i - 5.5) * 9, 30, VW - 30), y: GY - 34, vy: -3 - R0() * 3, loose: 1 }); drop(b.x, GY - 22, 'fish'); } else { drop(b.x - 14, GY - 18, 'maki'); drop(b.x + 14, GY - 18, 'hana'); } } }));

/* ---------- 描く ---------- */
const HI = 262; // 空の絵の高さ。上の端は y = -262
function drawLayers(g, cam) { // 地上の絵の上下に、空と地下の絵を重ねる
  if (!st.up || !ART.up) return; const a = Math.max(0, cam - 8), w = Math.min(VW + 16, st.w - a), cy = G.cy; if (cy < -20) g.drawImage(ART.up, a * D, 0, w * D, HI * D, a, -HI, w, HI);
  if (cy > 4) g.drawImage(ART.down, a * D, 0, w * D, 210 * D, a, 212, w, 210);
}
function drawMichi(g, cam) { // 蔦、井戸、戸、凧、案内
  const R = pen(g), p = G.pl, vis = x => x > cam - 40 && x < cam + VW + 40; if (G.room) return drawRoom(g);
  for (const q of st.platforms) if (q.kite && vis(q.x + q.w / 2) && G.cy < -20) { const y = platY(q, q.x); spr(g, st.sea ? S.tsuru((G.t >> 4) + (q.x | 0) & 1) : S.odako((q.x | 0) % 2), q.x + q.w / 2, y); }
  for (const c of st.climbs || []) { if (!vis(c.x)) continue; const near = Math.abs(p.x - c.x) < 60 && !p.dead, t0 = near && Math.abs(p.y - c.y1) < 40, t1 = near && Math.abs(p.y - c.y0) < 40;
    if (c.k === 'tsuta') { const T = S.tsuta(); for (let y = Math.max(c.y0 - 6, G.cy - 40 - (G.cy - 40 - c.y0 + 6) % 40); y < Math.min(c.y1, G.cy + VH + 40); y += 40) { const h = Math.min(40, c.y1 - y); g.drawImage(T.img, 0, 0, T.img.width, h * D, snap(c.x - T.ox + Math.sin(y / 30 + G.t / 50) * 0), snap(y), T.img.width / D, h); } }
    else { spr(g, S.ido(), c.x, c.y0); for (let y = Math.max(GY + 2, G.cy); y < Math.min(c.y1 - 6, G.cy + VH); y += 3) { R(c.x - 1.5, y, 3, 2.5, '#5c4428'); R(c.x - 1, y, 1.5, 1.5, '#d8b070'); } }
    const y = t0 ? c.y1 : t1 ? c.y0 : null; if (y === null || p.climb || p.well) continue; const up = t0, s = up ? (c.k === 'tsuta' ? '空の道' : '地上へ') : c.k === 'tsuta' ? '地上へ' : st.down?.water ? '水の底' : '地下の道', b = Math.abs(Math.sin(G.t / 14)) * 3, Y = y - 84; signTag(g, c.x, Y, s, up, b); }
  const x = !G.bonus && st.up && doorX(); if (x && vis(x)) { const y = RY(); spr(g, S.himitsu(G.lay === 'up' ? 1 : G.lay && st.down.water ? 2 : 0), x, y); const q = (G.t % 90) / 24; if (q < 1) { const L = Math.sin(q * Math.PI) * 5; R(x - L, y - 40, L * 2, H, '#fff4b0'); R(x, y - 40 - L, H, L * 2, '#fff4b0'); } if (Math.abs(p.x - x) < 26) signTag(g, x, y - 88, 'ひみつの戸', true, Math.abs(Math.sin(G.t / 14)) * 3); }
}
function signTag(g, x, y, s, up, b) { // 行き先の名と、押す向きの矢印
  const R = pen(g), w = [...s].length * 12.5 + 28; R(x - w / 2 - 1, y - 1, w + 2, 18, INK); R(x - w / 2, y, w, 16, '#f0d890'); R(x - w / 2 + 1, y + 1, w - 2, 14, '#2c2048'); text(g, s, x - w / 2 + 5, y, { size: 24, c: '#fff4d0', o: null });
  const X = x + w / 2 - 11; for (let i = 0; i < 6; i += H) R(X - (up ? i : 5.5 - i), y + 2.5 + i + (up ? -b * .3 : b * .3), (up ? i : 5.5 - i) * 2 + H, H, '#ffd040'); R(X - 1.5, y + (up ? 8 - b * .3 : 2 + b * .3 - 1), 3.5, 5, '#ffd040');
}
S.tsuta = () => cached('tsuta', () => { const p = new Pix(26, 40), X = 13, r = rng(7); for (const o of [0, 2.1]) p.path(Array.from({ length: 21 }, (_, i) => [X + Math.sin(i / 20 * 6.283 + o * 1.5) * 3, i * 2 - .5]), o ? '#2c5c3c' : '#48803c', 2.2); for (let i = 0; i < 13; i++) { const y = 2 + i * 2.9, s = i % 2 ? 1 : -1, x = X + s * (5 + r() * 3), k = ['#3c7c44', '#5ca050', '#84c460'][i % 3]; p.part(q => q.poly([[x - s * 4, y], [x - s, y - 3], [x + s * 3, y - 1.4], [x + s * 4.4, y + 1.6], [x, y + 3]], k), '#1c3c2c'); p.line(x - s * 3, y + .3, x + s * 2, y + .5, '#c4e88c'); } return { img: p.canvas(), ox: X, oy: 0 }; });
S.ido = () => cached('ido', () => { const p = new Pix(52, 66), X = 25, F = 62; // 屋根と滑車のある、石積みの井戸
  for (const x of [-15, 13]) p.part(q => q.rect(X + x, F - 46, 3, 40, '#8a5c3c')); p.part(q => q.poly([[X - 23, F - 44], [X - 12, F - 57], [X + 12, F - 57], [X + 23, F - 44]], (x, y) => Math.round(x + (y - F) * .4 + 99) % 4 < 1 ? '#5c4a30' : '#a08850')); p.part(q => q.ell(X, F - 38, 4.4, 4.4, '#b88850')); p.ell(X, F - 38, 1.6, 1.6, '#4a3020'); p.line(X, F - 34, X, F - 14, '#d8b070', 1.4);
  p.part(q => q.ell(X, F - 14, 17, 4.6, '#7c8098')); p.ell(X, F - 14, 13.6, 3, '#0c0a1c'); p.part(q => { q.poly([[X - 17, F - 13], [X - 9, F - 10], [X, F - 9], [X + 9, F - 10], [X + 17, F - 13], [X + 16, F], [X - 16, F]], (x, y) => { const b = Math.floor((y - F + 20) / 4.4), u = (x + b * 3.5 + 80) % 8; return u < .7 || (y - F + 20) % 4.4 < .6 ? '#3c3c58' : x < X - 5 ? '#a4a8c4' : x > X + 8 ? '#5c5e7c' : '#80849e'; }); }); return { img: p.canvas(), ox: X, oy: F }; });
S.odako = v => cached('odako' + v, () => { const p = new Pix(74, 74), X = 36, Y = 8; for (const d of [-1, 1]) p.path([[X + d * 24, Y + 40], [X + d * 27, Y + 50], [X + d * 23, Y + 62]], '#f0ece0', 2.4); p.part(q => q.rect(X - 27, Y, 54, 42, '#f4ecd8')); p.rect(X - 27, Y, 54, 3, '#8a5c3c'); p.rect(X - 27, Y, 54, .5, '#f0c890'); p.rect(X - 27, Y + 3, 7, 39, v ? '#c03038' : '#2360bd'); p.rect(X + 20, Y + 3, 7, 39, v ? '#c03038' : '#2360bd'); p.glyph(v ? '龍' : '風', X + .5, Y + 22.5, 62, '#1c1420', 'EdoFude'); return { img: p.canvas(), ox: X, oy: Y }; });
S.tsuru = f => cached('tsuru' + f, () => { const p = new Pix(96, 60), X = 46, Y = 16, W = '#f8f6f0', w = f ? 13 : -9; // 背に乗れる鶴
  p.part(q => { q.path([[X + 22, Y + 8], [X + 32, Y + 2], [X + 38, Y - 6]], W, 4.4); q.ell(X + 39, Y - 8, 4, 3.4, W); q.poly([[X + 42, Y - 9], [X + 49, Y - 7], [X + 42, Y - 6]], '#c8a848'); }); p.ell(X + 39, Y - 10.4, 2.4, 1.2, '#d03838'); p.pt(X + 41, Y - 8.4, INK);
  p.part(q => { q.line(X - 24, Y + 9, X - 40, Y + 13, '#4a4a58', 1.4); q.line(X - 24, Y + 11, X - 40, Y + 16, '#4a4a58', 1.4); q.poly([[X - 28, Y], [X + 26, Y], [X + 27, Y + 9], [X + 12, Y + 14], [X - 16, Y + 13], [X - 30, Y + 7]], (x, y) => y > Y + 9 ? '#d4d4dc' : W); }); p.rect(X - 27, Y, 53, 1, '#ffffff');
  p.part(q => { q.poly([[X - 14, Y + 5], [X + 12, Y + 5], [X - 2, Y + 8 + w + (f ? 16 : 8)], [X - 26, Y + 10 + w + (f ? 14 : 6)]], (x, y) => Math.round(x * 2 + y) % 7 < 1 ? '#c0c0cc' : y > Y + 20 + w * .5 ? '#34343f' : W); }); return { img: p.canvas(), ox: X, oy: Y }; });
S.himitsu = v => cached('himitsu' + v, () => { const p = new Pix(46, 56), X = 22, F = 52, C = [['#5c4030', '#8a6444', '#2c1c18'], ['#a83a34', '#d86c54', '#4c1c24'], ['#2c6c78', '#5cb0a8', '#143c48']][v]; p.part(q => q.rect(X - 17, F - 42, 34, 42, C[0])); p.part(q => q.rect(X - 19, F - 46, 38, 5, C[1])); for (const x of [-13.5, .5]) { p.part(q => q.rect(X + x, F - 38, 13, 37, '#e8d8b0')); p.rect(X + x, F - 12, 13, 11, C[1]); for (let i = 3; i < 13; i += 3) p.rect(X + x + i, F - 38, .5, 26, C[0]); for (let j = 5; j < 26; j += 5) p.rect(X + x, F - 38 + j, 13, .5, C[0]); } p.ell(X - 2.4, F - 18, 1.1, 1.1, C[2]); p.ell(X + 3, F - 18, 1.1, 1.1, C[2]); return { img: p.canvas(), ox: X, oy: F }; });
S.tsuzura = (big, open) => cached('tsuzura' + big + open, () => { const w = big ? 34 : 22, h = big ? 22 : 14, p = new Pix(w + 12, h + 24), X = (w + 12) / 2, F = h + 20, y = open ? -9 : 0; p.part(q => q.rect(X - w / 2, F - h, w, h, (a, b) => (Math.floor(a / 2) + Math.floor(b / 2)) % 2 ? '#8a5c34' : '#a87444')); if (open) p.part(q => q.rect(X - w / 2 + 2, F - h - 2, w - 4, 3, '#ffe890')); p.part(q => q.rect(X - w / 2 - 1.5, F - h - 4 + y, w + 3, 7, '#c8904c')); p.rect(X - w / 2 - 1.5, F - h - 4 + y, w + 3, 1, '#f0c890'); if (!open) for (const d of [-w / 4, w / 4]) p.rect(X + d - 1, F - h - 4, 2, h + 4, '#b02a38'); return { img: p.canvas(), ox: X, oy: F }; });
function drawRoom(g) {
  const o = G.room, R = pen(g); blit(g, roomArt(o.id), 0, 0); for (const b of o.box) if (!o.open || o.open === b) spr(g, S.tsuzura(b.big, o.open === b ? 1 : 0), b.x, GY); if (!o.open && (G.t >> 5) % 3) text(g, 'どちらか1つ', 192, GY - 122, { a: .5, size: 24, c: '#ffe890' });
  if (o.water) for (let i = 0; i < 26; i++) { const q = (G.t / 160 + i * .37) % 1; R(20 + (i * 53) % 344 + Math.sin(G.t / 20 + i) * 3, GY - q * 170, 1 + i % 2, 1 + i % 2, '#c8f4f0'); } if (Math.abs(G.pl.x - 192) < 30) signTag(g, 192, GY - 74, 'もどる', true, Math.abs(Math.sin(G.t / 14)) * 3);
}
function hudFade(g) { if (!G.fade) return; const k = G.fade < 16 ? G.fade / 16 : (32 - G.fade) / 16; g.fillStyle = `rgba(8,5,18,${clamp(k * 1.1, 0, 1)})`; g.fillRect(0, 0, VW, VH + 20); }
// 水の中と、空の動く気配
function drawDeep(g, cam) {
  const R = pen(g), cy = G.cy; if (G.lay === 'down' || cy > 30) { if (st.down?.water) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [a, b] of st.pits) for (let i = 0; i < (b - a) / 26; i++) { const x = a + 8 + i * 26 + Math.sin(G.t / 60 + i) * 5; if (x < cam - 60 || x > cam + VW + 20) continue; g.globalAlpha = .09 + Math.sin(G.t / 33 + i * 2) * .035; for (let j = 0; j < 150; j += 3) R(x + j * .3, GY + 32 + j, 11 + j * .06, 3, '#8cd8c8'); } g.restore();
      for (let i = 0; i < 34; i++) { const q = (G.t / (150 + i % 5 * 30) + i * .37) % 1, x = cam + ((i * 71 - cam * .9) % 400 + 400) % 400 - 8 + Math.sin(G.t / 18 + i) * 3; R(x, 384 - q * 150, 1 + i % 3 * .5, 1 + i % 3 * .5, i % 2 ? '#a8e0dc' : '#e8fffa'); } }
    else if (st.down) for (let i = Math.floor(cam / 120); i < (cam + VW) / 120 + 1; i++) { const x = i * 120 + 34; if (x < st.down.x0 || x > st.down.x1) continue; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = flick(i * 3); blit(g, S.glow(34, '#c8641c'), x - 34, 300 - 34); g.restore(); const f = (G.t >> 3) + i; for (let j = 0; j < 9; j += H) { const w = (1 - j / 9) * 3 + Math.sin(j + f) * .6; R(x - w / 2, 303 - j, w, H, j < 3 ? '#fff0b0' : j < 6 ? '#ffb040' : '#e85c2c'); } } }
  if (cy < -30) for (let i = 0; i < 16; i++) { const W = 70 + (i * 47) % 80, x = cam + ((i * 83 - cam * 1.1 - G.t * (.3 + i % 3 * .12)) % (VW + 200) + VW + 200) % (VW + 200) - 150, y = -46 + (i * 19) % 30; g.globalAlpha = .13; for (let j = 0; j < 8; j += 1.5) { const e = W / 2 * Math.sqrt(Math.max(0, 1 - ((j - 4) / 4.4) ** 2)); R(x + W / 2 - e, y + j, e * 2, 1.5, st.sea ? '#f0ece0' : '#a898d8'); } g.globalAlpha = 1; }
}
