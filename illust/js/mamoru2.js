// 守る幕の、あとの二つ。「嵐の船を守れ」と「雪の峠越え」。遊び方のもとは mamoru.js、絵は hd41_fune.js と hd42_toge.js
Object.assign(MMF, { // two は、この二つの幕だけの妖怪。kata=手裏剣がききにくい stay=歩いてこない
  kani: { two: 1, hp: 17, v: .42, m: 9, k: 2, s: 500, z: .62, h: 30, kata: .4 }, sazae: { two: 1, hp: 13, v: .36, m: 8, k: 2, s: 450, z: .72, h: 38 }, kurage: { two: 1, hp: 7, v: .44, m: 6, k: 1, s: 300, fly: 1, z: .95, h: 34 },
  funa: { two: 1, hp: 11, v: .46, m: 9, k: 1, s: 500, fly: 1, z: .86, h: 40, step: (e, K) => { for (const b of K.builds) if (b.k === 'hibachi' && b.y === e.y && Math.abs(b.x - e.x) < 16) { b.hp = 0; for (let i = 0; i < 5; i++) fx('puff', b.x, b.y - 14, { life: 22 }); mmSay(b.x, b.y - 30, '火が消えた', 15); Snd.play('hifuki', b.x); } } },
  itsumade: { two: 1, hp: 18, v: .56, m: 12, k: 2, s: 700, fly: 1, z: .6, h: 34 }, nure: { two: 1, hp: 36, v: .32, m: 16, k: 3, s: 900, z: .55, h: 48 }, ushi: { two: 1, hp: 62, v: .27, m: 24, k: 4, s: 1400, z: .44, h: 44 },
  yukinko: { two: 1, hp: 5, v: .62, m: 4, k: 1, s: 250, z: .9, h: 30 }, kitsune: { two: 1, hp: 11, v: .56, m: 7, k: 1, s: 400, z: .72, h: 38 }, kamai: { two: 1, hp: 9, v: .64, m: 9, k: 2, s: 550, fly: 1, z: .72, h: 26 },
  ippon: { two: 1, hp: 24, v: .44, m: 13, k: 3, s: 800, z: .92, h: 46, step: (e, K) => { if (e.hop > 0) { e.hop--; e.x += e.d * .5; return; } if (!e.hopd && K.builds.some(b => !b.off && b.k === 'saku' && b.y === e.y && (b.x - e.x) * e.d > 0 && (b.x - e.x) * e.d < 26)) { e.hopd = 1; e.hop = 52; Snd.play('tobi', e.x); } } }, // 柵を一度だけ跳びこえる
  yukionna: { two: 1, hp: 26, v: .3, m: 18, k: 2, s: 1100, z: .95, h: 48, step: (e, K) => { if (e.yo > 0) { if (--e.yo === 24) { const q = K.cats.filter(q => !q.away && !q.fr && q.y === e.y && Math.abs(q.x - e.x) < 150).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; Snd.play('kaze', e.x); if (q) { q.fr = 210; mmSay(q.x, q.y - 42, 'こおった', 18); } } return; } if (e.cf > 0) e.cf--; else if (e.x < VW - 30 && K.cats.some(q => !q.away && !q.fr && q.y === e.y && Math.abs(q.x - e.x) < 140)) { e.yo = 62; e.cf = 500; } } },
  tako: { two: 1, hp: 300, v: 0, m: 60, k: 0, s: 8000, big: e => mmTako(e), stay: 1, z: 1, h: 120, n: '衣だこ', go: 'umiRise' }, tengu: { two: 1, hp: 300, v: .12, m: 60, k: 0, s: 8000, big: e => mmTengu(e), z: 1, h: 110, n: '大天狗', go: 'oniHoe' }
});
/* ---------- 一つ目 嵐の船 ---------- 右と左の舷から来る。大波が、道を一つ洗っていく */
const FUW = [
  [[0, 'kappa', 2, 5, '10', 'RL'], [13, 'sazae', 2, 4, '21', 'LR']],
  [[0, 'kurage', 3, 3, '021', 'RL'], [9, 'kani', 2, 5, '12', 'LR'], [18, 'kappa', 2, 3, '01', 'RL']],
  [[0, 'sazae', 4, 2.6, '0212', 'RL'], [9, 'funa', 2, 4, '12', 'LR'], [18, 'kani', 3, 3.4, '012', 'RRL']],
  [[0, 'kurage', 6, 1.6, '102210', 'LR'], [10, 'kappa', 4, 2.6, '2011', 'RL'], [20, 'nure', 1, 1, '1', 'R']],
  [[0, 'itsumade', 2, 4, '02', 'RL'], [7, 'kani', 4, 2.6, '1201', 'LR'], [18, 'funa', 4, 2, '0212', 'RL']],
  [[0, 'nure', 2, 6, '02', 'RL'], [6, 'sazae', 5, 2, '12012', 'LR'], [17, 'kurage', 6, 1.4, '012012', 'RL']],
  [[0, 'ushi', 1, 1, '1', 'R'], [5, 'kappa', 5, 2, '02020', 'LR'], [16, 'itsumade', 3, 3, '120', 'LR']],
  [[0, 'funa', 6, 1.7, '021021', 'RL'], [10, 'kani', 6, 2, '120120', 'LR'], [22, 'nure', 2, 4, '10', 'LR']],
  [[0, 'ushi', 2, 7, '02', 'RL'], [5, 'itsumade', 4, 2.6, '1201', 'LR'], [15, 'sazae', 6, 1.8, '012210', 'RL'], [26, 'kappa', 6, 1.6, '102102', 'LR']],
  [[3, 'tako', 1, 1, '1', 'R'], [12, 'sazae', 6, 4, '021102', 'L'], [22, 'kurage', 6, 4, '201021', 'LR'], [40, 'kani', 6, 4, '012012', 'L'], [60, 'funa', 6, 4, '102201', 'LR'], [84, 'kappa', 14, 4, '01201202101202', 'LLR']]
];
const STAGE11 = mmStage({ name: '嵐の船を守れ', num: '特別な幕・二', bgm: 'stage11', boss: 'tako', bossName: '衣だこ', mk: 'fune', zones: ['荒れる沖', '真夜中の大波', '嵐の目'] }, {
  W: FUW, X: [50, 92, 134, 250, 292, 334], gx: 192, gr: 34, two: 1, at: [[1, 3], [1, 2], [0, 3], [2, 2]], tsuyo: [.94, 1.04, 1.22], end: 'funeEnd', gate: '船', abu: '船があぶない', saved: '守りぬいた船', lost: '船を沈められた回数',
  init: K => { K.nami = null; K.nt = 300; K.tilt = 0; K.hikari = 0; },
  sp: (e, K) => .62 * (1 + K.tilt * e.d * .4), // 船のかたむき。下り坂の妖怪は速い
  tick: K => {
    const a = .35 + mmCh(K.w) * .3; K.tilt = Math.sin(K.t / 170) * a * (K.end ? .2 : 1); if (K.hikari > 0) K.hikari--; else if (!K.end && K.t % 610 === 400 && K.w > 2) { K.hikari = 34; Snd.play('kaminari'); }
    const N = K.nami; if (!N) { if (K.wt > 200 && K.w > 0 && !K.end && --K.nt <= 0 && K.foes.length) { const d = R0() < .5 ? 1 : -1, v = [0, 1, 2].map(l => K.foes.filter(e => e.y === MMY[l]).length + R0() * 2); K.nami = { l: v.indexOf(Math.max(...v)), d, t: 0, x: d > 0 ? -50 : VW + 50, done: new Set() }; Snd.play('wave'); } return; }
    if (++N.t < 170) { if (N.t === 120) Snd.play('wave'); return; } N.x += N.d * 5.2; if (N.t === 172) { Snd.play('umiRise'); G.shake = 9; } const y = MMY[N.l], on = o => !N.done.has(o) && o.y === y && Math.abs(o.x - N.x) < 20 && N.done.add(o);
    for (const e of K.foes) if (!e.dead && !MMF[e.k].big && !MMF[e.k].fly && on(e)) { mmHurt(e, 9); e.st = 0; e.x = clamp(e.x - e.d * 46, -8, VW + 8); fx('splash', e.x, y - 10, { life: 18 }); }
    for (const q of K.cats) if (!q.away && on(q)) { q.hp -= q.who === 2 ? 1 : 5; q.hit = 12; fx('splash', q.x, y - 14, { life: 18 }); Snd.play('hurt', q.x); if (q.hp <= 0) mmFaint(q); }
    for (const b of K.builds) if (on(b)) { b.hp -= b.k === 'saku' ? 7 : b.k === 'hibachi' ? 9 : 3; b.hit = 10; if (b.hp <= 0) mmBreak(b); } if (N.x < -60 || N.x > VW + 60) { K.nami = null; K.nt = 560 - mmCh(K.w) * 90 + R0() * 120; }
  }
});
// 衣だこ。右の海から顔を出し、足で道を打つ
function mmTako(e) {
  const K = G.mm; e.y = MMY[1]; if (e.x > 346) { e.x -= .8; return true; } if (e.s === 'te') { const u = ++e.c; if (u === 1) Snd.play('moan', e.x); if (u === 74) { G.shake = 14; Snd.play('slam', e.tx); if (e.tf) mmGate(2); else mmTataku(e.tx, e.tl, 7, 14, 42); for (let i = 0; i < 3; i++) fx('splash', e.tx + (i - 1) * 24, MMY[e.tl], { life: 18 }); } if (u > 140) { e.s = ''; e.c = 0; } return true; }
  if (++e.c > (e.hp < e.max / 2 ? 130 : 210)) { const T = [...K.cats.filter(q => !q.away && !q.go), ...K.builds], o = T[Math.floor(R0() * T.length)]; e.n = (e.n || 0) + 1; e.tf = e.n % 4 === 0; e.s = 'te'; e.c = 0; if (e.tf || !o) { e.tf = 1; e.tl = R0() * 3 | 0; e.tx = 192; } else { e.tl = o.l; e.tx = o.x; } } return true;
}
/* ---------- 二つ目 雪の峠 ---------- 荷車が進むたびに、道の様子が変わる */
const TOW = [
  [[0, 'yukinko', 4, 2.6, '1021'], [14, 'kozo', 3, 2.6, '201']],
  [[0, 'yukinko', 5, 1.8, '02120'], [10, 'kitsune', 3, 3, '102'], [20, 'karakasa', 2, 3, '01']],
  [[0, 'ippon', 1, 1, '1'], [6, 'kitsune', 4, 2, '0202'], [16, 'yukinko', 6, 1.2, '112200']],
  [[0, 'kamai', 3, 3, '021'], [8, 'ippon', 3, 3.4, '120'], [20, 'kitsune', 4, 1.8, '2101']],
  [[0, 'yukionna', 1, 1, '1'], [6, 'yukinko', 8, 1, '02021202'], [18, 'kamai', 4, 2, '1020']],
  [[0, 'ippon', 4, 2.6, '0212'], [10, 'tesso', 8, 1.1, '11002212'], [21, 'yukionna', 2, 5, '02']],
  [[0, 'nuri', 2, 5, '12'], [6, 'kamai', 5, 1.9, '01202'], [18, 'kitsune', 7, 1.3, '0120120']],
  [[0, 'yukionna', 2, 4, '10'], [6, 'ippon', 5, 2.2, '20102'], [20, 'karasu', 3, 3, '021']],
  [[0, 'nuri', 3, 3.6, '021'], [6, 'yukionna', 3, 4, '120'], [16, 'kamai', 6, 1.6, '012021'], [27, 'yukinko', 12, .7, '012012012012']],
  [[3, 'tengu', 1, 1, '1'], [12, 'yukinko', 8, 2.4, '02110220'], [24, 'karasu', 4, 5, '0212'], [44, 'kitsune', 8, 2.6, '01220110'], [62, 'ippon', 5, 4, '02120'], [84, 'yukionna', 2, 8, '20'], [100, 'yukinko', 14, 3, '01201202101202']]
], TOGEN = 300, TOGES = [ // 休み場ごとの道の様子。f=吹きだまり(置けない、妖怪はおそい) k=氷(妖怪が速い) [道, 升]
  { f: [[0, 4]], k: [] }, { f: [[1, 3], [2, 5]], k: [[0, 3], [0, 4]] }, { f: [[0, 2], [2, 3]], k: [[1, 3], [1, 4], [1, 5]] }, { f: [[1, 1], [0, 4], [2, 4]], k: [[2, 2], [2, 3], [0, 3]] }, { f: [[0, 3], [2, 1]], k: [[1, 2], [1, 3], [1, 4]] }];
const toIn = (L, l, c) => L.some(q => q[0] === l && q[1] === c), toT = () => TOGES[G.mm.stop];
const STAGE12 = mmStage({ name: '雪の峠越え', num: '特別な幕・三', bgm: 'stage12', boss: 'tengu', bossName: '大天狗', mk: 'toge', zones: ['ふもとの雪道', '吹雪の峠', '山のいただき'] }, {
  W: TOW, gx: 66, tsuyo: [.95, .98, 1.2], end: 'togeEnd', gate: '荷', abu: '荷車があぶない', saved: '守りぬいた荷車', lost: '荷車を止められた回数',
  init: K => { K.stop = Math.floor(K.w / 2); K.sx = K.stop * TOGEN; K.mv = 0; },
  no: (l, c) => toIn(toT().f, l, c),
  sp: (e, K) => { if (MMF[e.k].fly || MMF[e.k].big) return 1; const c = MMXS.findIndex(x => Math.abs(x - e.x) <= 22), T = toT(); return c < 0 ? 1 : toIn(T.f, e.l, c) ? .5 : toIn(T.k, e.l, c) ? 1.6 : 1; },
  next: K => { const n = Math.floor(K.w / 2); if (n !== K.stop) { K.stop = n; K.mv = 1; K.wt -= 220; K.sel = -1; K.pal = ''; for (const b of K.builds) b.off = 1; Snd.play('cartRoll', 60); } },
  tick: K => { if (!K.mv) return; const v = Math.min(1.6, .25 + (K.sx - (K.stop - 1) * TOGEN) * .05, .2 + (K.stop * TOGEN - K.sx) * .05); K.sx += v; if (K.t % 70 === 0) Snd.play('cartRoll', 60);
    K.builds = K.builds.filter(b => { b.x -= v; if (b.x > 70) return true; const m = Math.ceil(MMU[b.k].c * .75); K.money += m; fx('msg', 80, b.y - 26, { s: '+' + m, vy: -.5, life: 40, size: 15 }); Snd.play('coin', 80); return false; });
    if (K.sx >= K.stop * TOGEN - .3) { K.sx = K.stop * TOGEN; K.mv = 0; for (const b of K.builds) K.money += Math.ceil(MMU[b.k].c * .75); K.builds = []; for (const q of K.cats) if (st.mm.no(q.l, q.c)) { const c = [1, 2, 0, 3, 4, 5].find(c => !st.mm.no(q.l, c) && !K.cats.some(o => o !== q && o.l === q.l && o.c === c)); if (c !== undefined) { q.c = c; q.go = 1; } } } }
});
// 大天狗。歩きながら、羽うちわで道を一つ吹きぬける
function mmTengu(e) {
  const K = G.mm; if (e.s === 'kaze') { const u = ++e.c; if (u === 1) Snd.play('kazeMae', e.x); if (u === 80) { Snd.play('kaze', e.x); G.shake = 8; const y = MMY[e.tl]; for (const q of K.cats) if (!q.away && q.y === y && !q.go) { const R = q.who === 2, c = [q.c - 2, q.c - 1].find(c => c >= 0 && !st.mm.no(q.l, c) && !mmCat(q.l, c) && !mmB(q.l, c)); q.hp -= R ? 1 : 4; q.hit = 12; if (q.hp <= 0) mmFaint(q); else if (!R && c !== undefined) { q.c = c; q.go = 1; } } for (const b of K.builds) if (b.y === y) { b.hp -= b.k === 'saku' ? 12 : 99; if (b.hp <= 0) mmBreak(b); } mmGate(1); } if (u > 150) { e.s = ''; e.c = 0; } return true; }
  if (e.x < st.mm.gx + 74) { e.st = (e.st || 0) + 1; if (e.st % 90 === 0) mmGate(3); } else e.x -= MMF.tengu.v * (e.x > 336 ? 3 : 1); if (++e.c > 270 && e.x < 345) { const v = [0, 1, 2].map(l => K.cats.filter(q => !q.away && q.l === l).length + K.builds.filter(b => b.l === l).length * .6 + R0() * 2); e.tl = v.indexOf(Math.max(...v)); e.s = 'kaze'; e.c = 0; } return true;
}
STAGES.push(STAGE11, STAGE12);
Object.assign(MONO, {
  fune: ['嵐で、となりの島の村が水につかった。', '四匹は船を出し、町の猫を乗せてもどる。', 'ところが沖で、海の妖怪が船をかこんだ。', '右からも左からも来る。嵐をこえ、港へ帰れ。'],
  funeEnd: ['嵐がすぎ、海はうそのように静かになった。', '大きなたこが、そっと船を押してくれた。', '港の明かりが見えてきた。', '「おかえりにゃあ」'],
  toge: ['山の村から、助けをもとめる文がとどいた。', '雪にとじこめられ、食べものがつきそうだ。', '四匹は荷車に、米と干し魚を山とつんだ。', '峠には、雪の妖怪が待っている。'],
  togeEnd: ['吹雪がやみ、山のいただきに朝が来た。', '荷車は、ふもとの村へすべりおりていく。', '村の猫が、手をふって出むかえた。', 'その夜、みんなであたたかい鍋をかこんだ。']
});
