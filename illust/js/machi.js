// 第一幕を広げる: 大橋、芝居町、稲荷の杜、蔵の町。元の町と、墓場への道の間に入れる。
// 町の始まり(稽古で使う所)は動かさない。元の x が HIRO_AT 以上だったものは、HIRO だけ右へずらす
const HIRO_AT = 2690, HIRO = 4600;
const taiko = (x, lay) => ({ x: x - 20, y: (lay ? GY + LO[lay] : GY) - 22, w: 40, taiko: 1, lay }); // 乗ると跳ね上がる大太鼓
{
  const S = STAGE1, s = x => x >= HIRO_AT ? x + HIRO : x, add = (...L) => S.platforms.push(...L); // 足場は stage1.js で作った分があるので、ここでずらす
  for (const p of S.platforms) p.x = s(p.x + 8) - 8; S.w += HIRO; S.bossX += HIRO; S.coins = S.coins.map(([x, ...a]) => [s(x), ...a]); S.crates = S.crates.map(([x, n]) => [s(x), n]); S.stands = S.stands.map(([x, w]) => [s(x), w]); S.captives = S.captives.map(([x, ...a]) => [s(x), ...a]);
  // 場所の名。x, 地上, 空, 地下
  S.zones = [[0, null, null, null], [2700, '大橋', '月の空', '川の底の道'], [3760, '芝居町', '櫓の空', '奈落'], [4900, '稲荷の杜', '杉の上', '狐の穴'], [6080, '蔵の町', '蔵の屋根', '隠し金蔵'], [7270, '墓場への道', null, null]];
  S.jizo = [2738, 3742, 4886, 6106, 7336];
  /* 大橋 */
  S.pits.push([2800, 3174], [3322, 3560], [4214, 4262], [4660, 4716], [5566, 5690], [6442, 6508], [6962, 7016]);
  S.hashi = [[2786, 402, 40]]; for (const [x, w, arc] of S.hashi) add({ x, y: GY, w, arc }); S.boats.push([3336, 48], [3412, 48], [3488, 48]); for (const x of [3336, 3412, 3488]) add({ x, y: GY + 4, w: 48, boat: true });
  S.yagura = [[3628, 66]]; for (const [x, w] of S.yagura) add({ x, y: GY - 46, w }, { x: x + 6, y: GY - 92, w: w - 12 });
  /* 芝居町 */
  S.shibai = [[3868, 236, '猫歌舞伎'], [4462, 180, '軽業']]; for (const [x, w] of S.shibai) add({ x: x - 6, y: GY - 60, w: w + 12 }, { x: x + w / 2 - 44, y: GY - 106, w: 88 });
  /* 稲荷の杜 */
  S.torii = [4952, 4974, 4996, 5018, 5040, 5062, 5084, 5106]; add({ x: 4944, y: GY - 58, w: 170 }); S.yashiro = 5345; add({ x: 5180, y: GY - 26, w: 330 }, { x: 5210, y: GY - 52, w: 270 }, { x: 5264, y: GY - 106, w: 162 });
  S.ishi = [5584, 5617, 5650]; for (const x of S.ishi) add({ x, y: GY, w: 24 });
  /* 蔵の町 */
  S.kura = [[6150, 104, '米'], [6300, 100, '油'], [6640, 112, '酒'], [6830, 104, '塩'], [7060, 116, '宝']]; for (const [x, w] of S.kura) add({ x: x - 6, y: GY - 92, w: w + 12 });
  S.tawara = [[6118 + 140, 1], [6756, 2], [6940 - 100 + 98, 1]].map(([x], i) => [[6262, 34], [6758, 40], [7022, 34]][i]); for (const [x, w] of S.tawara) add({ x, y: GY - 24, w }, { x: x + 6, y: GY - 48, w: w - 12 });
  S.lifts = [[6540, 38, 50, 38, 0], [7182, 40, 50, 38, 'g']]; for (const [x, w, h, A] of S.lifts) add({ x, y: GY - h, w, lift: A });
  S.tsuri = [6590, 6800, 7042]; S.taiko = [4166, 4420, 4760]; add(...S.taiko.map(x => taiko(x)));
  const H = (...a) => { S.houses.push(a); add({ x: a[0] - 6, y: GY - 60, w: a[1] + 12 }); if (a[2]) add({ x: a[2][0] - 5, y: GY - 106, w: a[2][1] + 10 }); };
  H(3206, 100, null, '舟', 1); H(4286, 108, [4296, 86], '花', 2); H(4790, 78, null, '菓子', 1); H(5790, 116, [5800, 90], '餅', 0); H(5960, 100, null, '絵馬', 2); H(7220, 84, null, '長屋', 1);
  for (const [x, n] of [[2712, 1], [3590, 1], [4128, 1], [5752, 1], [6590 + 4, 1], [6976 - 60, 1]].filter(([x]) => ![6594, 6916].includes(x))) { S.crates.push([x, n]); add({ x, y: GY - 26, w: n * 28 }); }
  for (const [x, w] of [[4722 - 8, 40], [5712, 0]].filter(a => a[1])) { S.stands.push([x + 4, w]); add({ x: x + 4, y: GY - 46, w }); }
  S.sugi = [4918, 5150, 5530, 5732, 6072]; // 杉の木
  S.tofu.push(3580, 5926); S.neko.push(3240, 4552, 5345, 6700);
  S.coins.push([2810, 23, GY - 26, 24], [3216, 5, 'roof2'], [3330, 13, GY - 24, 0], [3640, 3, 'roof2'], [3890, 13, 'roof2'], [4134, 4, GY - 128], [4304, 5, 'roof2'], [4478, 9, 'roof2'], [4726, 4, GY - 128], [4800, 4, 'roof2'], [4958, 9, 'roof2'], [5280, 9, 'roof2'], [5576, 7, GY - 26, 16], [5804, 6, 'roof2'], [5974, 5, 'roof2'], [6164, 5, 'roof2'], [6312, 5, 'roof2'], [6428, 6, GY - 30, 20], [6656, 6, 'roof2'], [6844, 5, 'roof2'], [7076, 6, 'roof2'], [7230, 4, 'roof2']);
  S.captives.push([3256, GY, 'fish', 0], [3660, 'roof2', 'gun', 1], [3986, 'roof2', 'hana', 2], [4364, GY, "bomb", 0], [4840, 'roof2', 'maki', 1, 'ori'], [5236, 'roof2', 'fish', 2], [5846, 'roof2', 'gun', 0], [6202, 'roof2', 'bomb', 1], [6886, 'roof2', 'maki', 2, 'ori'], [7118, 'roof2', 'hana', 0]);
  S.haz.push([4300, 'cart'], [5880, 'cart']); S.far = 1200;
  const z = (c, d = 1) => [[c, 'zori', d], [c + 6, 'zori', d], [c + 12, 'zori', d]];
  S.spawns.push([2470, 'kozo', 1], [2540, 'chochin', 1], ...z(2620), [2700, 'karakasa', 1],
    [2830, 'ittan', 1], [2900, 'kozo', 1], [2960, 'chochin', 1], [3060, 'ittan', 1], [3130, 'karakasa', 1], ...z(3190), [3270, 'kozo', 1], [3340, 'chochin', 1], [3420, 'rokuro', 1], ...z(3500, -1), [3560, 'karakasa', 1], [3640, 'ittan', 1], [3700, 'kozo', 1],
    [3850, 'rokuro', 1], [3910, 'chochin', 1], ...z(3970), [4040, 'karakasa', 1], [4100, 'rokuro', 1], [4170, 'kozo', -1], [4240, 'ittan', 1], [4310, 'chochin', 1], [4370, 'karakasa', 1], ...z(4430), [4500, 'rokuro', 1],
    [4560, 'kitsune', 1], [4640, 'kozo', 1], [4760, 'tsurube', 1, 5150], [4800, 'kitsune', 1], ...z(4870), [4940, 'chochin', 1], [5010, 'karakasa', 1], [5080, 'kitsune', 1], [5140, 'tsurube', 1, 5530], [5210, 'ittan', 1], [5280, 'kozo', -1], ...z(5340), [5420, 'kitsune', 1], [5500, 'chochin', 1], [5580, 'karakasa', 1], [5640, 'kozo', 1],
    [5760, 'nuri', 1], [5840, 'chochin', 1], ...z(5900), [5960, 'kozo', 1], [6030, 'karakasa', 1], [6120, 'nuri', 1], [6200, 'ittan', 1], [6280, 'kozo', 1], ...z(6340), [6410, 'chochin', 1], [6480, 'karakasa', 1],
    [6620, 'nuri', 1], [6700, 'kitsune', 1], [6760, 'chochin', 1], ...z(6820), [6890, 'karakasa', 1], [6960, 'rokuro', 1], [7030, 'kozo', -1], [7100, 'ittan', 1], [7170, 'karakasa', 1]);
  S.waves.push(
    { cam: 2792, list: [[0, 'ittan', 1], [40, 'kozo', -1], [90, 'karakasa', 1], ...z(150), [190, 'zori', -1], [240, 'ittan', -1], [300, 'chochin', 1], [340, 'kozo', 1], [390, 'karakasa', -1]] },
    { cam: 3796, list: [[0, 'rokuro', 1], [60, 'chochin', -1], [120, 'zori', -1], ...z(130), [200, 'rokuro', -1], [260, 'karakasa', 1], [330, 'ittan', 1], [380, 'rokuro', 1], [400, 'kozo', -1]] },
    { cam: 5704, list: [[0, 'kitsune', 1], [40, 'kitsune', -1], [140, 'zori', 1], [146, 'zori', -1], [220, 'chochin', 1], [280, 'kitsune', 1], [340, 'karakasa', -1], [400, 'kitsune', -1]] },
    { cam: 6556, list: [[0, 'nuri', 1], [60, 'chochin', -1], [140, 'kozo', -1], [210, 'nuri', -1], ...z(290), [360, 'karakasa', 1], [420, 'nuri', 1], [450, 'ittan', -1]] });
  S.spawns.sort((a, b) => a[0] - b[0]);
}
// 空と地下の道の、広げた分。michi.js で道の床を作る前に呼ぶ
const hiroGen = (L, a, b, pat, seed, av) => { let x = a, i = 0, q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; while (x < b - 50) { const [h, k] = pat[i % pat.length], w = k ? 54 : 54 + 8 * (r() * 5 | 0); if (av.some(v => v > x - 30 && v < x + w + 30)) { x += 14; continue; } L.high.push(k ? [x, w, h, k] : [x, w, h]); x += w + 34 + (r() * 24 | 0); i++; } };
function hiroMichi() {
  const gen = hiroGen;
  const S = STAGE1, s = x => x >= HIRO_AT ? x + HIRO : x, U = S.up, D = S.down, z = (c, d = 1) => [[c, 'zori', d], [c + 6, 'zori', d]];
  S.climbs = S.climbs.map(c => ({ ...c, x: s(c.x) })).concat([2756, 3606, 4118, 4444, 4880, 5122, 5552, 5930, 6278, 6776, 7200 - 26].map(vine), [3188 + 8, 3724, 4276, 4744, 5170 - 4, 5706 + 30, 6090, 6548 - 12, 6950].map(well)); S.barrels.push(3190 + 384, 3780, 4410 - 14, 4776, 5140, 5520, 5722, 6410, 6620, 7030 + 160);
  S.door = [S.door, 4326, 5454, 6376]; U.door = [U.door, 4330, 5470, 6392]; D.door = [D.door, 4320, 5480, 6400]; S.rooms = [null, 'butai', 'inari', null];
  for (const L of [U, D]) { L.high = L.high.map(([x, ...a]) => [s(x), ...a]).filter(h => h[0] < HIRO_AT || h[0] > HIRO_AT + HIRO); } U.x1 += HIRO; D.x1 += HIRO;
  U.pits.push([3196, 3300], [3364, 3452], [3516, 3590], [4226, 4274], [4560, 4620], [5000, 5060], [5250, 5320], [5400, 5452], [5610, 5668], [6310, 6360], [6470, 6520], [6962, 7016]);
  D.pits.push([2700, 2744], [3250, 3310], [3420, 3480], [3640, 3690], [4220, 4262], [4520, 4580], [4790, 4840], [5040, 5090], [5290, 5350], [5600, 5650], [6170, 6220], [6440, 6500], [7010, 7060], [7230, 7280]);
  const vu = S.climbs.filter(c => c.k === 'tsuta').map(c => c.x).concat(U.door, S.jizo), vd = S.climbs.filter(c => c.k === 'ido').map(c => c.x).concat(D.door, S.jizo), T = 'tako';
  gen(U, 2830, 3180, [[46], [88, T], [48]], 5, vu); U.high.push([3222, 54, 34, T], [3380, 54, 40, T], [3526, 54, 30, T], [3300, 54, 74, T], [3456, 54, 80, T]); gen(U, 3640, 4860, [[48], [90, T], [46], [48], [92]], 9, vu); gen(U, 4920, 6060, [[46], [88], [48], [92, T], [46]], 14, vu); gen(U, 6130, 7260, [[48], [46], [90], [50], [88, T]], 21, vu);
  gen(D, 2780, 3740, [[46], [90], [48]], 6, vd); gen(D, 3790, 4860, [[44], [50, 'lift'], [92], [48]], 11, vd); gen(D, 4910, 6050, [[46], [48], [90], [44]], 17, vd); gen(D, 6130, 7260, [[48], [90], [46], [50, 'lift']], 23, vd);
  for (const L of [U, D]) L.high.sort((a, b) => a[0] - b[0]);
  U.spawns.push([2470, 'itsumade', 1], ...z(2560), [2640, 'karakasa', 1], [2710, 'ittan', 1], [2840, 'ittan', 1], [2920, 'itsumade', 1], [3000, 'chochin', 1], [3080, 'ittan', 1], [3170, 'itsumade', 1], ...z(3270), [3350, 'karakasa', 1], [3430, 'ittan', 1], [3520, 'kozo', 1], [3600, 'chochin', 1], [3700, 'itsumade', 1],
    [3860, 'ittan', 1], ...z(3930), [4010, 'rokuro', 1], [4080, 'chochin', 1], [4160, 'itsumade', 1], [4240, 'karakasa', 1], [4320, 'ittan', 1], [4400, 'rokuro', 1], [4480, 'itsumade', 1], [4570, 'kitsune', 1], ...z(4660, -1), [4740, 'itsumade', 1], [4830, 'kitsune', 1], [4920, 'karakasa', 1], [5000, 'itsumade', 1], [5080, 'kitsune', 1], [5160, 'ittan', 1], ...z(5250), [5330, 'itsumade', 1], [5420, 'kitsune', 1], [5520, 'chochin', 1], [5610, 'itsumade', 1],
    [5760, 'karakasa', 1], [5840, 'ittan', 1], ...z(5920), [6000, 'itsumade', 1], [6090, 'nuri', 1], [6170, 'chochin', 1], [6250, 'ittan', 1], [6340, 'karakasa', 1], [6430, 'itsumade', 1], [6620, 'nuri', 1], [6700, 'ittan', 1], ...z(6780), [6860, 'itsumade', 1], [6940, 'kozo', 1], [7030, 'chochin', 1], [7110, 'ittan', 1]);
  D.spawns.push([2470, 'akaname', 1], [2550, 'kozo', 1], ...z(2630), [2710, 'akaname', 1], [2840, 'akaname', 1], [2920, 'karakasa', 1], ...z(3000), [3080, 'akaname', 1], [3170, 'chochin', 1], [3260, 'akaname', 1], [3350, 'kozo', 1], [3420, 'rokuro', 1], ...z(3500), [3590, 'karakasa', 1], [3680, 'rokuro', 1],
    [3860, 'rokuro', 1], [3940, 'karakasa', 1], ...z(4020), [4100, 'akaname', 1], [4180, 'rokuro', 1], [4270, 'chochin', 1], [4350, 'karakasa', 1], [4430, 'rokuro', 1], [4520, 'kitsune', 1], ...z(4610), [4700, 'kitsune', 1], [4790, 'akaname', 1], [4870, 'kitsune', 1], [4960, 'chochin', 1], [5040, 'kitsune', 1], [5130, 'karakasa', 1], ...z(5220), [5300, 'kitsune', 1], [5390, 'akaname', 1], [5480, 'kitsune', 1], [5580, 'kozo', 1],
    [5760, 'nuri', 1], [5850, 'akaname', 1], ...z(5930), [6010, 'karakasa', 1], [6100, 'nuri', 1], [6180, 'akaname', 1], [6260, 'chochin', 1], [6350, 'kozo', 1], [6440, 'akaname', 1], [6620, 'nuri', 1], [6700, 'akaname', 1], ...z(6780), [6860, 'karakasa', 1], [6950, 'kitsune', 1], [7040, 'akaname', 1], [7120, 'chochin', 1]);
  const w = (cam, ...list) => ({ cam, list }), one = (t, type, d = 1) => [t, type, d];
  U.waves.push(w(2792, one(0, 'ittan'), one(30, 'itsumade', -1), one(100, 'karakasa'), one(170, 'zori'), one(176, 'zori', -1), one(230, 'ittan', -1), one(300, 'itsumade'), one(350, 'chochin')), w(3796, one(0, 'rokuro'), one(50, 'ittan', -1), one(120, 'zori'), one(126, 'zori', -1), one(190, 'itsumade'), one(250, 'rokuro', -1), one(320, 'chochin'), one(370, 'ittan')), w(5704, one(0, 'kitsune'), one(50, 'itsumade', -1), one(130, 'kitsune', -1), one(200, 'karakasa'), one(270, 'itsumade'), one(330, 'kitsune')), w(6556, one(0, 'nuri'), one(60, 'ittan', -1), one(140, 'chochin'), one(210, 'zori'), one(216, 'zori', -1), one(280, 'nuri', -1), one(350, 'itsumade')));
  D.waves.push(w(2792, one(0, 'akaname'), one(30, 'akaname', -1), one(100, 'karakasa'), one(170, 'zori'), one(176, 'zori', -1), one(230, 'chochin'), one(300, 'akaname'), one(340, 'kozo', -1)), w(3796, one(0, 'rokuro'), one(50, 'rokuro', -1), one(140, 'zori'), one(146, 'zori', -1), one(210, 'karakasa'), one(280, 'akaname', -1), one(350, 'rokuro')), w(5704, one(0, 'kitsune'), one(50, 'kitsune', -1), one(150, 'akaname'), one(220, 'zori'), one(226, 'zori', -1), one(290, 'kitsune'), one(360, 'chochin', -1)), w(6556, one(0, 'nuri'), one(70, 'akaname', -1), one(150, 'karakasa'), one(220, 'nuri', -1), one(300, 'zori'), one(306, 'zori', -1), one(360, 'akaname')));
}

/* ---------- 仕掛け ---------- 大太鼓、鈴のおみくじ、吊り荷、お地蔵さま */
function startMachi() { G.suzu = st.yashiro ? { x: st.yashiro, y: GY - 52, s: 0, t: 0 } : null; G.tsuri = (st.tsuri || []).map(x => ({ x, y: GY - 96, s: 0, t: 0, vy: 0 })); G.jz = {}; G.tomo2 = {}; G.toroR = [{}, {}, {}, {}]; G.zn = {}; G.bonusD = {}; for (const p of st.platforms) if (p.taiko) p.tt = 0; }
function machiStep() {
  const p = G.pl; if (G.room || G.ks) return; kawaStep(); for (const q of st.platforms) if (q.tt > 0) q.tt--;
  if (p.on && !p.dead && !p.ride) for (const q of st.platforms) if (q.taiko && (q.lay || 0) === G.lay && Math.abs(p.y - q.y) < 1 && p.x > q.x - 5 && p.x < q.x + q.w + 5) { const hi = prev.up && !G.lay && !G.wave && !G.boss; p.vy = hi ? q.koi ? -12.9 : -12.2 : -7.9; p.on = false; p.hane = 1; p.coy = 0; q.tt = 16; Snd.play(q.koi ? 'wave' : 'taiko', p.x); if (q.koi) fx('splash', p.x, GY + 14, { life: 24 }); G.shake = Math.max(G.shake, 3); fx('dust', p.x, q.y, { life: 16 }); break; }
  if (p.on) p.hane = 0; if (G.zname && ++G.zname.t > 150) G.zname = null;
  // 吊り荷: 下を通ると縄がきしみ、少し後に落ちる。打てばすぐ落ちて、妖怪にも当たる
  for (const o of G.tsuri) { if (o.s === 0) { if (!G.lay && !p.dead && Math.abs(p.x - o.x) < 20 && p.y > o.y) { o.s = 1; o.t = 0; Snd.play('kishimu', o.x); } } else if (o.s === 1) { if (++o.t > 46) { o.s = 2; o.vy = 1; } } else if (o.s === 2) { o.vy = Math.min(o.vy + .4, 8); o.y += o.vy; const b = { x: o.x - 16, y: o.y - 26, w: 32, h: 26 }; if (o.vy > 2) { for (const e of targets()) if (!e.ref.tsuri && !(o.set = o.set || new Set()).has(e.ref) && hitBox(b, e.box)) { o.set.add(e.ref); e.hit(8, 0); } if (!G.lay && !p.dead && hitBox(pbox(), b)) hurt(); }
    if (o.y >= GY) { o.s = 3; Snd.play('slam'); Snd.play('cartBreak', o.x); G.shake = 8; for (let i = 0; i < 12; i++) fx('wood', o.x, GY - 12, { vx: (R0() - .5) * 6, vy: -1 - R0() * 4, life: 34 }); if (o.hit) { for (let i = 0; i < 6; i++) G.coins.push({ x: o.x + (i - 2.5) * 12, y: GY - 24, vy: -3 - R0() * 2, loose: 1 }); G.coinAll += 6; } } } }
  if (G.suzu && G.suzu.t > 0) G.suzu.t--;
  // お地蔵さま: 初めて前を通ると、体力が戻り、そこまでの道を覚える。閉じた後も、幕の始めに続きから選べる
  if (st.jizo && p.on && !p.dead && Math.abs(p.y - RY()) < 2) st.jizo.forEach((x, i) => { if (G.jz[i] || Math.abs(p.x - x) > 12) return; for (let j = 0; j <= i; j++) G.jz[j] = 1; p.hp = p.C.hp; Snd.play('suzu', x); fx('msg', x, p.y - 58, { s: 'お地蔵さまが見守る', vy: -.25, life: 90 }); for (let n = 0; n < 12; n++) fx('petal', x, p.y - 20, { vx: (R0() - .5) * 3, vy: -R0() * 2.4, c: ['#ffe890', '#ffffff', '#ffb8d0'][n % 3], life: 40 }); Tsuzuki.put(i); });
  // 場所の名を、初めて入った時に出す
  if (st.zones && !G.boss && !G.card && G.intro < 1) { let n = 0; st.zones.forEach((z, i) => { if (p.x > z[0] + 20) n = i; }); const k = n + ':' + (G.lay || 0), s = st.zones[n][G.lay === 'up' ? 2 : G.lay ? 3 : 1]; if (!G.zn[k]) { G.zn[k] = 1; if (s) G.zname = { s, t: 0 }; } }
}
const OMIKUJI = [['大吉', '小判がざくざく', () => { for (let i = 0; i < 20; i++) G.coins.push({ x: G.suzu.x + (i - 9.5) * 9, y: G.suzu.y - 34, vy: -3 - R0() * 4, loose: 1 }); G.coinAll += 20; }], ['中吉', '奥義の巻物', () => drop(G.suzu.x + 34, G.suzu.y - 20, 'maki')], ['小吉', '焼き魚', () => drop(G.suzu.x + 34, G.suzu.y - 20, 'fish')], ['凶', '狐が出た', () => { for (const d of [-1, 1]) { const e = spawn('kitsune', d); e.x = clamp(G.suzu.x + d * 110, G.cam + 20, G.cam + VW - 20); boom(e.x, GY - 20, 1); } }]];
function machiTargets() {
  const L = []; if (G.room || !G.tsuri) return L; L.push(...kawaTargets()); const u = G.suzu;
  if (u && !u.s && !G.lay) L.push({ ref: u, box: { x: u.x - 9, y: u.y - 44, w: 18, h: 36 }, hit: () => { if (u.s) return; u.s = 1; u.t = 70; Snd.play('suzu', u.x); const k = R0() < .3 ? 0 : R0() < .45 ? 1 : R0() < .6 ? 2 : 3, o = OMIKUJI[k]; u.k = k; fx('msg', u.x, u.y - 62, { s: 'おみくじ ' + o[0], vy: -.18, life: 110, size: 32 }); fx('msg', u.x, u.y - 40, { s: o[1], vy: -.18, life: 110, size: 22 }); o[2](); addScore(300); } });
  for (const o of G.tsuri) if (o.s < 2 && !G.lay) L.push({ ref: Object.assign(o, { tsuri: 1 }), box: { x: o.x - 16, y: o.y - 26, w: 32, h: 26 }, hit: () => { if (o.s > 1) return; o.s = 2; o.vy = 1; o.hit = 1; addScore(200); Snd.play('hit'); } });
  return L;
}
// お地蔵さまの記録。1つだけ覚える
const Tsuzuki = {
  get(s) { try { const v = JSON.parse(localStorage.getItem('ayakashi-il-jizo') || '{}'); return v[s] === undefined ? null : v[s]; } catch (e) { return null; } },
  set(s, i) { try { const v = JSON.parse(localStorage.getItem('ayakashi-il-jizo') || '{}'); if (i === null) delete v[s]; else v[s] = i; localStorage.setItem('ayakashi-il-jizo', JSON.stringify(v)); const n = this.cats(); if (i === null) delete n[s]; else n[s] = G.got; localStorage.setItem('ayakashi-il-jizo-neko', JSON.stringify(n)); } catch (e) {} },
  cats() { try { return JSON.parse(localStorage.getItem('ayakashi-il-jizo-neko') || '{}') || {}; } catch (e) { return {}; } }, // それまでに助けた町の猫の番号
  put(i) { if (typeof G.stage === 'number' && !G.auto) this.set(G.stage, i); }, name(s, i) { const S = STAGES[s], x = S.jizo[i]; let n = S.name; for (const z of S.zones) if (x > z[0] - 60 && z[1]) n = z[1]; return n; }
};
// お地蔵さまから始める。途中からなので、「倒れずに」「傷なし」の褒美は付かない
function fromJizo(who, stage, i) { const got = Tsuzuki.cats()[stage]; jizoGo(who, stage, i); if (Array.isArray(got)) { G.got = got.filter((n, k) => n >= 0 && n < st.captives.length && got.indexOf(n) === k); G.held = G.got.length; G.caps = G.caps.filter(c => !G.got.includes(c.slot)); } }
function jizoGo(who, stage, i) {
  newGame(who, stage); if (st.mt) return fesFrom(i + 1); if (st.si) return siFrom(i + 1); if (st.yu) return yuFrom(i + 1); if (st.bk) return bkFrom(i + 1); if (st.ex) return st.ex.from(i + 1); const x = st.jizo[i], p = G.pl; Object.assign(p, { x, safe: x }); G.cam = clamp(x - 150, 0, st.bossX - VW); G.pc = G.cam; G.falls = 1; G.hurts = 1; for (let j = 0; j <= i; j++) G.jz[j] = 1; G.waveI = st.waves.filter(w => w.cam < G.cam).length; G.hzI = st.haz.filter(h => h[0] < G.cam).length; for (const s of st.spawns) if ((s[3] || s[0] + VW) < G.cam) G.sd.add(s);
  if (st.ya) for (const R of G.yr) if (R.x < x) { R.st = 2; R.op = 1; R.open = true; G.solved++; }
}
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a);
  Object.assign(CRY, { taiko: () => { T(170, 74, .5, 'sine', 1); T(420, 180, .16, 'triangle', .8); N(.05, 1600, 500, .8, 0, 1); }, suzu: () => { for (let i = 0; i < 5; i++) { const t = i * .09; T(2100 + i % 2 * 240, 2060, .3, 'triangle', .3, t); T(3300, 3260, .16, 'sine', .2, t); } }, kishimu: () => { T(300, 520, .22, 'sawtooth', .22); T(360, 240, .2, 'sawtooth', .2, .22); N(.3, 900, 1500, .3, 0, 4); } }); Object.assign(LV, { taiko: 1.6, suzu: 1.1, kishimu: 1 });
}
