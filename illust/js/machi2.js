// 第二幕を広げる: 水車の里、滝の谷、蛍の沼、舟宿の町。村の川と、入り江の海の間に入れる。
// 元の x が KAWA_AT 以上だったものは、KAWA_W だけ右へずらす。出る場所をカメラの位置で書いたものは、1200 から後をずらす
const KAWA_AT = 1545, KAWA_W = 4300;
const koi = x => ({ x: x - 22, y: GY + 3, w: 44, taiko: 1, koi: 1 }); // 滝を登る大鯉。乗ると跳ね上がる
const kazeOf = x => STAGE2.zones.reduce((n, z, i) => x >= z[0] ? i : n, 0);
{
  const S = STAGE2, s = x => x >= KAWA_AT ? x + KAWA_W : x, c = v => v >= 1200 ? v + KAWA_W : v, add = (...L) => S.platforms.push(...L), first = L => L.map(([x, ...a]) => [s(x), ...a]);
  for (const p of S.platforms) p.x = s(p.x + 8) - 8; S.w += KAWA_W; S.bossX += KAWA_W; S.sandX += KAWA_W; for (const k of ['huts', 'rocks', 'crates', 'stands', 'boats', 'coins', 'captives']) S[k] = first(S[k]); S.pits = S.pits.map(([a, b]) => [s(a), s(b)]); S.tofu = S.tofu.map(s); S.neko = S.neko.map(s);
  S.haz = S.haz.map(([x, k]) => [c(x), k]); S.spawns = S.spawns.map(([x, t, d, at]) => at ? [c(x), t, d, s(at)] : [c(x), t, d]); S.waves = S.waves.map(w => ({ ...w, cam: c(w.cam) }));
  S.zones = [[0, null, null, null], [1545, '水車の里', '夕焼けの雲', '水車の淵'], [2620, '滝の谷', '雷さまの雲', '滝つぼ'], [3700, '蛍の沼', '天の川', '沼の底'], [4800, '舟宿の町', '虹の橋', '沈み舟の淵'], [5845, '入り江の海', null, null]];
  S.jizo = [1562, 2644, 3716, 4812, 5818]; S.far = 900;
  const hut = (x, w) => { S.huts.push([x, w]); add({ x: x - 4, y: GY - 54, w: w + 8 }); }, sty = [], coin = (...L) => S.coins.push(...L);
  /* 水車の里 */
  S.pits.push([1760, 1900], [2300, 2440]); hut(1590, 120); hut(2064, 116); hut(2486, 112);
  S.suisha = [{ x: 1830, y: GY - 16, r: 54, n: 6, hot: 1 }, { x: 2598, y: GY - 34, r: 30, n: 8 }]; for (let i = 0; i < 6; i++) add({ x: 1816, y: GY - 70, w: 28, rot: i, sink: 0 });
  S.bridges.push([2286, 168, 22]); add({ x: 2286, y: GY, w: 168, arc: 22 }); S.hasa = [[1928, 66], [2200, 60]]; for (const [x, w] of S.hasa) add({ x, y: GY - 46, w });
  /* 滝の谷 */
  S.gake = [[2690, 54, 26], [2740, 110, 52], [2990, 120, 52], [3108, 62, 92], [3300, 52, 26], [3350, 104, 52], [3440, 58, 96], [3592, 56, 28]]; for (const [x, w, h] of S.gake) add({ x: x + 2, y: GY - h, w: w - 4 });
  S.pits.push([2860, 2980], [3180, 3290], [3506, 3570]); S.tsuri2 = [[2846, 148, 52]]; add({ x: 2846, y: GY - 52, w: 148, arc: -9 }); S.taki = [[2872, 96], [3190, 90], [3512, 52]]; add(koi(2920), koi(3235), koi(3538));
  /* 蛍の沼 */
  S.pits.push([3790, 4010], [4120, 4360], [4484, 4644]); S.hasu = [3802, 3858, 3914, 3968, 4134, 4192, 4250, 4308, 4496, 4552, 4604]; for (const x of S.hasu) add({ x, y: GY + 3, w: 38, boat: true, sink: 0, hasu: 1 });
  S.toro2 = [3764, 4038, 4414, 4712]; S.rocks.push([4662, 40, 26]); add({ x: 4665, y: GY - 26, w: 34 });
  /* 舟宿の町 */
  S.yado = [[4866, 116, [4878, 92], '舟宿', 0], [5168, 108, null, '鰻', 1], [5562, 116, [5574, 92], '酒', 2]]; for (const a of S.yado) { add({ x: a[0] - 6, y: GY - 60, w: a[1] + 12 }); if (a[2]) add({ x: a[2][0] - 5, y: GY - 106, w: a[2][1] + 10 }); }
  S.pits.push([5030, 5156], [5330, 5530], [5706, 5794]); add({ x: 5040, y: GY + 4, w: 52, boat: true, sink: 0, go: [5036, 5098], ph: 0 }, { x: 5722, y: GY + 4, w: 52, boat: true, sink: 0 });
  S.obune = [5344, 168]; add({ x: 5352, y: GY - 14, w: 152 }, { x: 5392, y: GY - 80, w: 74 }); S.tsuri = [5006]; S.lifts = [[4756, 38, 50, 38, 0]]; add({ x: 4756, y: GY - 50, w: 38, lift: 38 });
  S.taiko = [2900, 3140, 3420]; // 空の、雷さまの太鼓
  S.awa = [1830, 2920, 3235, 3538, 3900, 4240, 4564, 5094, 5430]; // 水の底からの湧き水。乗ると上へ運ばれる
  coin([1606, 6, 'roof2'], [1778, 7, GY - 84, 20], [1936, 4, 'roof2'], [2080, 6, 'roof2'], [2204, 4, 'roof2'], [2302, 9, GY - 10, 22], [2502, 5, 'roof2'], [2700, 2, 'roof2'], [2760, 5, 'roof2'], [2862, 8, GY - 62, 0], [3006, 5, 'roof2'], [3114, 4, 'roof2'], [3192, 6, GY - 96, 14], [3362, 4, 'roof2'], [3446, 3, 'roof2'], [3514, 3, GY - 100], [3600, 3, 'roof2'], [3808, 13, GY - 20, 14], [4140, 14, GY - 20, 14], [4500, 9, GY - 20, 14], [4884, 5, 'roof2'], [5042, 7, GY - 20, 16], [5180, 6, 'roof2'], [5364, 9, 'roof2'], [5584, 5, 'roof2'], [5716, 5, GY - 20, 12]);
  S.neko.push(2122, 3139, 4682, 5619); S.tofu.push(2470, 5300);
  S.captives.push([1650, 'roof2', 'gun', 0], [2230, 'roof2', 'fish', 1], [2795, 'roof2', 'hana', 2], [3050, 'roof2', 'bomb', 0], [3468, 'roof2', 'maki', 1, 'ori'], [4068, GY, 'fish', 2], [4440, GY, 'gun', 0], [4930, 'roof2', 'hana', 1], [5428, 'roof2', 'maki', 0, 'ori'], [5222, 'roof2', 'fish', 2]);
  const Z = {}, q = (n, ...L) => L.map(([x, t, d = 1, at]) => at ? [x, t, d, at] : [x, t, d]);
  S.spawns.push(...q(0, [1190, 'sunakake'], [1230, 'kawauso'], [1300, 'kappa', 1, 1866], [1360, 'sazae'], [1420, 'azuki'], [1500, 'kani'], [1570, 'chochin'], [1630, 'kawauso'], [1700, 'karakasa'], [1770, 'azuki'], [1900, 'nure'], [1970, 'kani'], [2050, 'kawauso'], [2120, 'sunakake'], [2190, 'kappa'],
    [2290, 'wanyu'], [2360, 'sunakake'], [2430, 'kappa', 1, 2950], [2520, 'chochin'], [2600, 'wanyu'], [2680, 'kani'], [2760, 'karakasa'], [2820, 'isonade', 1, 3260], [2900, 'sunakake'], [2980, 'wanyu'], [3060, 'kappa'], [3130, 'kani'], [3210, 'azuki'], [3290, 'chochin'],
    [3370, 'kawauso'], [3440, 'kappa', 1, 3880], [3520, 'funa', 1, 3960], [3620, 'chochin'], [3690, 'nure'], [3760, 'kawauso'], [3840, 'kappa', 1, 4220], [3910, 'funa', 1, 4300], [4000, 'kani'], [4070, 'chochin'], [4150, 'isonade', 1, 4580], [4230, 'kawauso'], [4300, 'sazae'], [4370, 'kani'],
    [4450, 'karakasa'], [4530, 'wanyu'], [4600, 'sunakake'], [4680, 'kappa', 1, 5110], [4760, 'kani'], [4840, 'wanyu'], [4920, 'chochin'], [4990, 'isonade', 1, 5500], [5060, 'kawauso'], [5140, 'azuki'], [5220, 'wanyu'], [5300, 'kappa', 1, 5760], [5380, 'nure'], [5440, 'kani']));
  S.spawns.sort((a, b) => a[0] - b[0]); const w = (cam, ...L) => ({ cam, list: L.map(([t, k, d = 1]) => [t, k, d]) });
  S.waves.splice(1, 0, w(1920, [0, 'kawauso'], [40, 'kawauso', -1], [120, 'kani'], [200, 'azuki', -1], [260, 'chochin'], [320, 'kawauso'], [380, 'sunakake', -1]), w(2980, [0, 'sunakake'], [50, 'wanyu', -1], [140, 'kappa'], [200, 'chochin', -1], [270, 'wanyu'], [350, 'sunakake', -1], [400, 'karakasa']), w(4366, [0, 'kani'], [60, 'kappa', -1], [130, 'chochin'], [200, 'kawauso'], [250, 'kawauso', -1], [320, 'nure'], [390, 'kani', -1]), w(4880, [0, 'wanyu'], [60, 'kani', -1], [140, 'azuki'], [210, 'wanyu', -1], [290, 'sunakake'], [350, 'kappa'], [400, 'wanyu']));
}
// 雲の道と水の底の、広げた分。michi.js で道の床を作る前に呼ぶ
function kawaMichi() {
  const S = STAGE2, s = x => x >= KAWA_AT ? x + KAWA_W : x, c = v => v >= 1200 ? v + KAWA_W : v, U = S.up, D = S.down;
  S.climbs = S.climbs.map(k => ({ ...k, x: s(k.x) })).concat([1732, 1912, 2272, 2466, 2664, 3172, 3580, 3676, 3746, 4100, 4376, 4742, 4846, 5160, 5296, 5546, 5696].map(vine)); S.barrels = S.barrels.map(s).concat([1722, 2186, 3664, 4390, 4460, 4996, 5690]); S.gama = [1480, 2560]; S.platforms.push(...S.taiko.map(x => taiko(x, 'up')));
  S.door = [S.door, 2024, 4080, 5222]; U.door = [U.door, 2030, 4090, 5210]; D.door = [D.door, 2040, 4080, 5230]; S.rooms = [null, 'suisha', 'hotaru', null];
  for (const L of [U, D]) { L.high = L.high.map(([x, ...a]) => [s(x), ...a]); L.pits = L.pits.map(([a, b]) => [s(a), s(b)]); L.x1 += KAWA_W; L.spawns = L.spawns.map(([x, ...a]) => [c(x), ...a]); L.waves = L.waves.map(w => ({ ...w, cam: c(w.cam) })); }
  U.pits.push([1980, 2010], [2110, 2170], [2380, 2440], [2560, 2620], [2960, 3020], [3230, 3300], [3500, 3560], [3820, 3880], [4170, 4230], [4470, 4540], [4640, 4690], [5000, 5060], [5350, 5420], [5600, 5650]); U.pits.sort((a, b) => a[0] - b[0]);
  const vu = S.climbs.filter(k => k.k === 'tsuta').map(k => k.x).concat(U.door, S.jizo, S.taiko), vd = [].concat(D.door, S.jizo, S.awa), T = 'tako';
  hiroGen(U, 1580, 2600, [[46], [88, T], [48], [92]], 31, vu); hiroGen(U, 2640, 3680, [[48], [46], [90, T], [50]], 37, vu); hiroGen(U, 3740, 4780, [[46], [90], [48], [88, T]], 41, vu); hiroGen(U, 4840, 5830, [[48], [92, T], [46], [50], [90]], 47, vu);
  hiroGen(D, 1580, 2600, [[34], [84], [40]], 53, vd); hiroGen(D, 2640, 3680, [[40], [90], [32], [80]], 59, vd); hiroGen(D, 3740, 4780, [[30], [78], [38]], 61, vd); hiroGen(D, 4840, 5830, [[36], [86], [32], [90]], 67, vd); for (const L of [U, D]) L.high.sort((a, b) => a[0] - b[0]);
  const run = (a, b, pat, st_) => { const R = []; for (let x = a, i = 0; x < b; x += st_ + (i * 23) % 26, i++) R.push([x, pat[i % pat.length], 1]); return R; };
  U.spawns.push(...run(1210, 1560, ['itsumade', 'kawauso', 'chochin', 'wanyu'], 62), ...run(1590, 1880, ['itsumade', 'karakasa', 'azuki'], 62), ...run(2290, 2960, ['wanyu', 'itsumade', 'sunakake', 'chochin'], 64), ...run(3360, 4340, ['itsumade', 'chochin', 'kawauso', 'itsumade', 'nure'], 64), ...run(4440, 4860, ['itsumade', 'wanyu', 'karakasa', 'sazae'], 64), ...run(5270, 5480, ['itsumade', 'sunakake', 'wanyu'], 64), ...run(3000, 3330, ['wanyu', 'itsumade', 'karakasa'], 64));
  D.spawns.push(...run(1210, 1880, ['kurage', 'oyogi', 'kani', 'kurage'], 60), ...run(2290, 2950, ['oyogi', 'kani', 'kurage', 'oyogi'], 60), ...run(3010, 3330, ['kurage', 'oyogi', 'kani'], 60), ...run(3370, 4340, ['kurage', 'nure', 'oyogi', 'kurage', 'kani'], 60), ...run(4440, 4860, ['oyogi', 'kani', 'kurage', 'sazae'], 60), ...run(5270, 5480, ['kurage', 'oyogi', 'kani'], 60));
  const w = (cam, ...L) => ({ cam, list: L.map(([t, k, d = 1]) => [t, k, d]) });
  U.waves.splice(1, 0, w(1920, [0, 'itsumade'], [40, 'wanyu', -1], [120, 'kawauso'], [200, 'itsumade', -1], [270, 'azuki'], [340, 'wanyu']), w(2980, [0, 'wanyu'], [50, 'itsumade', -1], [130, 'sunakake'], [210, 'wanyu', -1], [290, 'chochin'], [360, 'itsumade']), w(4366, [0, 'itsumade'], [40, 'itsumade', -1], [130, 'kawauso'], [210, 'chochin', -1], [280, 'nure'], [350, 'itsumade']), w(4880, [0, 'wanyu'], [60, 'sazae', -1], [140, 'itsumade'], [220, 'wanyu', -1], [300, 'karakasa'], [370, 'itsumade', -1]));
  D.waves.splice(1, 0, w(1920, [0, 'oyogi'], [40, 'kurage', -1], [120, 'kani'], [200, 'kurage'], [270, 'oyogi', -1], [340, 'kurage']), w(2980, [0, 'kani'], [50, 'oyogi', -1], [130, 'kurage'], [140, 'kurage', -1], [230, 'oyogi'], [320, 'kani', -1]), w(4366, [0, 'kurage'], [30, 'kurage', -1], [110, 'nure'], [200, 'oyogi', -1], [270, 'kani'], [350, 'kurage']), w(4880, [0, 'oyogi'], [40, 'kani', -1], [130, 'sazae'], [210, 'oyogi', -1], [280, 'kurage'], [350, 'kani']));
}
/* ---------- 仕掛け ---------- 回る水車、渡し舟、灯籠、湧き水 */
const wheelAt = (W, i) => { const a = (G.time || 0) / 118 + i / W.n * Math.PI * 2; return [W.x + Math.cos(a) * W.r, W.y + Math.sin(a) * W.r, a]; };
function kawaStep() {
  const p = G.pl; if (st !== STAGE2 || G.room) return; const W = st.suisha[0], free = !G.lay && !p.dead && !p.ride;
  for (const q of st.platforms) {
    if (q.rot === undefined && !q.go) continue; const x0 = q.x, y0 = q.y, on = free && p.on && p.x > q.x - 7 && p.x < q.x + q.w + 7 && Math.abs(p.y - platY(q, q.x)) < 5; if (Math.abs(q.x - p.x) > 700) continue;
    if (q.go) { const m = (q.go[0] + q.go[1]) / 2, h = (q.go[1] - q.go[0]) / 2; q.x = m + Math.sin(G.time / 90) * h; } else { const [x, y] = wheelAt(W, q.rot); q.x = x - q.w / 2; q.y = y; q.sink = y > GY + 6 ? 99 : 0; }
    if (on) { p.x += q.x - x0; if (!q.go && !q.sink) p.y += q.y - y0; }
  }
  if (free && p.on && G.time % 46 === 0 && Math.abs(p.x - W.x) < 90) Snd.play('kishimu', W.x);
  if (swims(p)) for (const x of st.awa) if (Math.abs(p.x - x) < 17) { p.vy = Math.max(p.vy - .34, -3.3); p.on = false; }
}
function kawaTargets() {
  const L = []; if (st !== STAGE2 || G.lay || G.room) return L;
  st.toro2.forEach((x, i) => { if (!G.tomo2[i]) L.push({ ref: G.toroR[i], box: { x: x - 10, y: GY - 40, w: 20, h: 40 }, hit: () => { if (G.tomo2[i]) return; G.tomo2[i] = 1; const n = Object.keys(G.tomo2).length; Snd.play('suzu', x); addScore(300); fx('msg', x, GY - 62, { s: n < 4 ? `灯籠に火が入った ${n}/4` : '沼に明かりが戻った', vy: -.2, life: 100, size: 24 }); if (n === 4) { for (let k = 0; k < 24; k++) G.coins.push({ x: x + (k - 11.5) * 8, y: GY - 60, vy: -3 - R0() * 4, loose: 1 }); G.coinAll += 24; drop(x + 26, GY - 40, 'maki'); drop(x - 26, GY - 40, 'fish'); } } }); }); return L;
}
