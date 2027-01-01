// 第七幕 不夜の妖楼。妖怪の城の中を、階ごとに向きを変えて進み、左右から寄ってくる妖怪を斬りながら、階段を上へ上へと登る。
// ここは階の形、妖怪、ボス、音。絵は hd32_rou.js(城の中)と hd33_yokai12.js(妖怪)
const STAGE7 = {
  name: '不夜の妖楼', num: '第七幕', bgm: 'stage7', bossBgm: 'boss7', boss: 'shuten', bossName: '酒呑童子', yu: 1, w: 1300, bossX: 1e6, pits: [], platforms: [], tofu: [], coins: [], barrels: [], spawns: [], waves: [], haz: [], climbs: [], houses: [], neko: [], captives: [[0], [0], [0], [0]].map((_, i) => [-900, GY, i % 2 ? 'bomb' : 'fish', i % 3, 0]), fue: [],
  zones: [[0, '朱格子の大広間'], [1e5, '金襖の回廊'], [2e5, '吹き抜けの大階段'], [3e5, '万灯の間'], [4e5, '天守の大宴席']], jizo: [1e5, 2e5, 3e5, 4e5]
};
STAGES.push(STAGE7);
// 階: d 進む向き、w 長さ、h 地面の高さ(進んだ長さ, 高さ)、g 寄せてくる妖怪(k 小袖の手、a 天邪鬼、n 投げる天邪鬼。小文字は前から、大文字は後ろから)、b 屏風、f 閉まる襖、l 落ちる灯籠、mid 強敵
const YUF = [
  { d: 1, w: 1340, h: [[0, 0], [470, 0], [582, 56], [1170, 56], [1340, 141]], g: ['k', 'k', 'kk', 'kK', 'a', 'kkK', 'kaK', 'kKk', 'aA', 'kkKk', 'kKa', 'kkKK'], b: [], f: [], l: [], mid: 'shami', cap: 700, fish: 640, coin: [[180, 6], [420, 8], [640, 6], [820, 5]] },
  { d: -1, w: 1400, h: [[0, 0], [560, 0], [672, 56], [1230, 56], [1400, 141]], g: ['k', 'n', 'kkK', 'aK', 'nk', 'kKkK', 'nA', 'kkn', 'aKk', 'nK', 'kkKKk', 'naK'], b: [330, 860], f: [500, 960], l: [], mid: 'menrei', cap: 780, fish: 720, coin: [[200, 6], [560, 8], [740, 6], [880, 4]] },
  { d: 1, w: 1560, h: [[0, 0], [260, 0], [388, 64], [640, 64], [768, 128], [960, 128], [1060, 178], [1390, 178], [1560, 263]], g: ['kK', 'a', 'kkK', 'nA', 'kKk', 'aaK', 'nkK', 'kKkK', 'aAk', 'nn', 'kkKKk', 'aKA', 'kkK'], b: [560], f: [], l: [210, 470, 600, 850, 930], mid: 'joro', cap: 580, fish: 900, coin: [[150, 5], [270, 8], [480, 7], [650, 8], [830, 6]], fue: 500 },
  { d: -1, w: 1560, h: [[0, 0], [420, 0], [532, 56], [820, 56], [932, 112], [1390, 112], [1560, 197]], g: ['kKk', 'nA', 'aKk', 'kkKK', 'nnK', 'aAa', 'kKkKk', 'naK', 'kkA', 'nKn', 'aaKK', 'kKnA', 'kkKKkK'], b: [260, 700, 1010], f: [380, 780], l: [320, 620, 1060], mid: 'ibara', cap: 640, fish: 980, coin: [[140, 6], [430, 8], [560, 7], [830, 8]] },
  { d: 1, w: 900, h: [[0, 0], [110, 0], [222, 56], [900, 56]], g: ['kK', 'aK', 'kkKK', 'nA'], b: [400], f: [], l: [], mid: null, cap: 0, fish: 440, coin: [[116, 7], [240, 8]] }
];
// 階を広げる。最後の階段の長さは変えない
for (const [n, more] of [[0, ['kKkk', 'aaK', 'kkKKA']], [1, ['nkK', 'aKkk', 'nnA']], [2, ['kaKk', 'nKn', 'aAkK']], [3, ['nAk', 'kkKKa', 'anKK']]]) { const F = YUF[n], z = 1.28, q = s => Math.round(s * z), e = F.w - 170; F.h = F.h.map(([s, y]) => [s > e ? q(e) + 170 : q(s), y]); F.w = q(e) + 170; for (const k of ['b', 'f', 'l']) F[k] = F[k].map(q); F.cap = q(F.cap); F.fish = q(F.fish); F.coin = F.coin.map(([s, c]) => [q(s), c + 1]); if (F.fue) F.fue = q(F.fue); F.g.push(...more); }
const yuS = x => { const F = G.yu.F; return F.d > 0 ? x : F.w - x; }, yuX = yuS, yuH = s => { const H = G.yu.F.h; for (let i = 1; i < H.length; i++) if (s <= H[i][0]) return lerp(H[i - 1][1], H[i][1], clamp((s - H[i - 1][0]) / (H[i][0] - H[i - 1][0]), 0, 1)); return H[H.length - 1][1]; };
const yuG = x => GY - (G.yu ? yuH(yuS(x)) : 0), yuFloor = (x, y0, y1) => { const y = yuG(x); return y0 <= y + 5 && y1 >= y ? y : null; };
const yuArena = () => { const F = G.yu.F; return F.mid ? F.w - 170 - VW : F.w - VW; }; // 強敵と戦う所(進んだ長さ)

/* ---------- 始まりと階の切り替え ---------- */
function startYu(n = 0) { G.yu = { n, tr: 0, shake: 0, pk: {}, throws: 0, saved: G.held }; yuFloorIn(n, true); }
function yuFloorIn(n, first) {
  const Y = G.yu, F = Y.F = YUF[n], p = G.pl; Y.n = n; st.w = F.w; Object.assign(Y, { q: 0, gt: 60, ft: 0, md: 0, met: 0, lock: null, hold: 0, door: F.f.map(s => ({ x: yuX(s), hp: 7, c: 0, hitT: 0 })), dr: F.l.map(s => ({ x: yuX(s), s: 0, t: 0 })), pop: [] });
  Object.assign(p, { x: yuX(46), y: yuG(yuX(46)), vx: 0, vy: 0, on: true, dir: F.d, hurt: 0, arm: 'none', at: 0, climb: null }); p.safe = p.x; G.en = []; G.es = []; G.shots = []; G.items = []; G.boss = null; G.cam = F.d > 0 ? 0 : F.w - VW; G.cy = 0; G.look = 0;
  G.coins = F.coin.flatMap(([s, k]) => Array.from({ length: k }, (_, i) => { const x = yuX(s + i * 16); return { x, y: yuG(x) - 14 - Math.sin(i / Math.max(1, k - 1) * Math.PI) * 20 }; })); if (first) { G.coinAll = YUF.slice(n).reduce((a, f) => a + f.coin.reduce((b, c) => b + c[1], 0), 0); G.nekoAll = 0; }
  G.caps = F.cap ? [{ cage: n % 2 ? CAGE : 0, x: yuX(F.cap), y: yuG(yuX(F.cap)), item: n % 2 ? 'bomb' : 'maki', v: n % 3, s: 0, t: 0, slot: n }] : []; G.fue = F.fue ? [{ i: 0, lay: 0, x: yuX(F.fue), y: yuG(yuX(F.fue)), who: [0, 1, 2, 3].filter(i => i !== p.who)[R0() * 3 | 0] }] : [];
  for (const s of F.b) { const e = yuPut('byobu', yuX(s)); e.dir = -F.d; } if (F.fish) drop(yuX(F.fish), yuG(yuX(F.fish)) - 10, 'fish');
  wanaIn(); if (!first) { p.hp = Math.min(p.C.hp, p.hp + 3); G.jz[n - 1] = 1; Tsuzuki.put(n - 1); } if (first && n) showCard(STAGE7.zones[n][1]);
}
function yuFrom(i) { startYu(i); G.falls = 1; G.hurts = 1; for (let j = 0; j < i; j++) G.jz[j] = 1; }
const yuPut = (type, x) => { const e = { type, x, y: yuG(x), vx: 0, vy: 0, dir: 1, t: R0() * 40 | 0, s: 0, k: 0, cd: 40, flash: 0, on: true, hp: FOES[type].hp }; G.en.push(e); return e; };
// 階段を上り切ると、襖が閉まって、次の階で開く。その間は時が止まる
function yuTr(k) {
  const Y = G.yu, p = G.pl; if (!Y.tr) return false; Y.tr++; if (Y.tr < 34) { const s = yuS(p.x) + .9; p.x = yuX(Math.min(s, Y.F.w - 14)); p.y = yuG(p.x); p.dir = Y.F.d; p.vx = 1; p.anim += .25; p.on = true; p.arm = 'none'; if (G.t % 12 === 0) Snd.play('kaidan', p.x); }
  if (Y.tr === 24) Snd.play('fusumaZ', p.x); if (Y.tr === 46) { yuFloorIn(Y.n + 1); Y.tr = 47; } if (Y.tr === 62) Snd.play('fusumaZ', p.x); if (Y.tr === 78) showCard(STAGE7.zones[Y.n][1]); if (Y.tr > 86) Y.tr = 0; if (G.card) G.card.t++; return true;
}
const yuShut = () => { const t = G.yu.tr; return !t ? 0 : t < 24 ? 0 : t < 44 ? ease((t - 24) / 20) : t < 62 ? 1 : ease(1 - (t - 62) / 24); };

/* ---------- つかまれる、振りほどく ---------- */
function yuPre(k) {
  wanaPre(k); const Y = G.yu, p = G.pl, raw = { l: k.left, r: k.right, f: k.fire, j: k.jump }, H = G.en.filter(e => e.type === 'kosode' && e.s === 1); if (H.length && !p.dead) {
    for (const n of ['l', 'r', 'f', 'j']) if (raw[n] && !Y.pk[n]) { Y.shake++; for (const e of H) e.j = 8; Snd.play('furi', p.x); }
    if (Y.shake >= 4) { Y.shake = 0; Y.throws++; p.inv = Math.max(p.inv, 46); Snd.play('nuke', p.x); G.shake = 6; for (const e of H) { e.x += e.sd * 12; killE(e); } for (let i = 0; i < 10; i++) fx('petal', p.x, p.y - 18, { vx: (R0() - .5) * 7, vy: -R0() * 4, c: i % 2 ? '#ffb0c8' : '#ffe890', life: 32 }); k.fire = 0; }
    else { k.left = k.right = k.jump = k.fire = k.bomb = k.down = 0; if (raw.f || raw.j) prev.fire = prev.jump = 1; }
  } else Y.shake = 0; Y.pk = raw; Y.hold = H.length;
}
function yuWall(p) { const Y = G.yu, F = Y.F, D = Y.door; let lo = 14, hi = F.w - 14; for (const d of D) if (d.c) { if (F.d > 0 && p.x < d.x) hi = Math.min(hi, d.x - 17); if (F.d < 0 && p.x > d.x) lo = Math.max(lo, d.x + 17); } if (Y.lock) { lo = Math.max(lo, Y.lock[0] + 12); hi = Math.min(hi, Y.lock[1] - 12); } if (Y.wlo !== null) { if (F.d > 0) lo = Math.max(lo, Y.wlo); else hi = Math.min(hi, F.w - Y.wlo); } p.x = clamp(p.x, lo, hi); }

/* ---------- 妖怪 ---------- */
const yuOn = e => { e.y = yuG(e.x); e.vy = 0; e.on = true; }, yuBox = (w, h) => e => ({ x: e.x - w / 2, y: e.y - h, w, h }), yuSide = e => { e.dir = Math.sign(G.pl.x - e.x) || 1; };
Object.assign(FOES, {
  // 小袖の手: 着物から手を伸ばして、つかみかかる
  kosode: { hp: 1, score: 200, name: '小袖の手', box: yuBox(20, 36), touch: () => [], step(e, dx, on, p) {
    if (e.s === 1) { e.k++; if (e.j) e.j--; e.x = p.x + e.sd * 14; e.y = p.y; e.dir = -e.sd; if (e.k % 26 === 4) Snd.play('kinu', e.x); if (p.dead) { e.s = 2; e.k = 0; } else if (e.k > 84) { p.inv = 0; for (const o of G.en) if (o.type === 'kosode' && o.s === 1) { o.s = 2; o.k = 0; } hurt(); } return; }
    if (e.s === 2) { e.k++; e.x += -e.dir * 1.6; yuOn(e); if (e.k > 26) { e.s = 0; e.k = 0; } return; }
    yuSide(e); const free = !p.dead && !p.hurt && p.inv <= 0, d = Math.abs(dx); e.sp = e.sp || .95 + R0() * .3 + G.yu.n * .06; e.x += e.dir * (d < 30 && !free ? -.4 : e.sp); yuOn(e); if (free && d < 12 && Math.abs(p.y - e.y) < 16) { e.s = 1; e.k = 0; e.sd = -e.dir; e.j = 0; Snd.play('tsukami', e.x); } } },
  // 天邪鬼: 走ってきて跳びかかる。v:1 は、盃を高く、低く投げ分ける
  amano: { hp: 2, score: 300, name: '天邪鬼', box: yuBox(22, 30), step(e, dx, on, p) {
    const d = Math.abs(dx); if (e.v && !e.gone) { if (e.s === 0) { yuSide(e); if (d > 128 || !on) e.x += e.dir * 1.3; else if (d < 74) e.x -= e.dir * .8; yuOn(e); if (on && d < 150 && e.cd <= 0) { e.s = 1; e.k = 0; e.lo = R0() < .5 ? 1 : 0; Snd.play('amaTame', e.x); } } else { e.k++; yuOn(e); if (e.k === 30) { G.es.push({ k: 'sakazu', cut: 1, x: e.x + e.dir * 12, y: e.y - (e.lo ? 7 : 27), vx: e.dir * 2.2, vy: 0, t: 0 }); Snd.play('nage', e.x); } if (e.k > 48) { e.s = 0; e.cd = 74 + R0() * 40; } } return; }
    if (e.s === 0) { if (dx * e.dir < -60 || !e.met) { yuSide(e); e.met = 1; } e.x += e.dir * (1.55 + G.yu.n * .05); yuOn(e); if (on && d < 66 && d > 34 && dx * e.dir > 0) { e.s = 1; e.k = 0; Snd.play('amaTame', e.x); } } else if (e.s === 1) { if (++e.k > 20) { e.s = 2; e.vy = -3.7; e.y -= 1; } }
    else { e.x += e.dir * 2.3; e.vy += .25; e.y += e.vy; if (e.vy > 0 && e.y >= yuG(e.x)) { yuOn(e); e.s = 0; fx('dust', e.x, e.y, { life: 12 }); } } } },
  // 屏風のぞき: 屏風のかげに潜み、近づくと、首を伸ばしてくる
  byobu: { hp: 4, score: 500, name: '屏風のぞき', heavy: 1, box: e => ({ x: e.x - 17, y: e.y - 52, w: 34, h: 52 }), touch: e => e.s === 2 && e.k > 5 && e.k < 40 ? [{ x: e.dir > 0 ? e.x : e.x - 54, y: e.y - 46, w: 54, h: 32 }] : [], step(e, dx) { yuOn(e); if (e.s === 0) { yuSide(e); if (Math.abs(dx) < 82) { e.s = 1; e.k = 0; Snd.play('madoGata', e.x); } } else if (++e.k && e.s === 1) { if (e.k > 32) { e.s = 2; e.k = 0; Snd.play('nozoki', e.x); } } else if (e.s === 2) { if (e.k > 50) { e.s = 3; e.k = 0; } } else if (e.k > 74) { e.s = 0; e.k = 0; } } },
  // 三味長老: 音の波を、上下に打ち分ける
  shami: { hp: 56, score: 6000, mid: 1, heavy: 1, name: '三味長老', box: yuBox(38, 62), touch: e => [{ x: e.x - 12, y: e.y - 50, w: 24, h: 50 }], step(e, dx, on) {
    const h = e.hp < 28; e.k++; if (e.s === 0) { yuSide(e); if (e.k > (h ? 34 : 52)) { e.s = e.n++ % 3 === 2 ? 2 : 1; e.k = 0; e.pt = R0() * 4 | 0; if (e.s === 2) { e.vy = -5.6; const L = G.yu.lock; e.tx = e.x > (L[0] + L[1]) / 2 ? L[0] + 54 : L[1] - 54; e.vx = (e.tx - e.x) / 44; Snd.play('shamiTobu', e.x); } } }
    else if (e.s === 1) { const gap = h ? 30 : 38, N = h ? 4 : 3, i = (e.k - 22) / gap; if (e.k >= 8 && (e.k + 14) % gap === 8) e.hi = [0b0101, 0b0110, 0b1001, 0b0011][e.pt] >> Math.max(0, Math.round(i)) & 1; if (i >= 0 && i % 1 === 0 && i < N) { const lo = [0b0101, 0b0110, 0b1001, 0b0011][e.pt] >> i & 1; G.es.push({ k: 'oto', lo, x: e.x + e.dir * 20, y: e.y - (lo ? 8 : 28), vx: e.dir * 2.35, vy: 0, t: 0 }); Snd.play(lo ? 'benLo' : 'benHi', e.x); } if (e.k > 22 + gap * N) { e.s = 0; e.k = 0; } }
    else { e.x += e.vx; e.vy += .25; e.y += e.vy; if (e.vy > 0 && e.y >= yuG(e.x)) { yuOn(e); e.s = 0; e.k = 10; G.shake = 6; Snd.play('slam'); fx('dust', e.x, e.y, { life: 18 }); } } if (e.s !== 2) yuOn(e); } },
  // 面霊気: 怒り、悲しみ、笑いの面をつけ替える
  menrei: { hp: 66, score: 7000, mid: 1, heavy: 1, name: '面霊気', box: yuBox(36, 58), touch: e => [{ x: e.x - 12, y: e.y - (e.s === 1 ? 34 : 46), w: 24, h: e.s === 1 ? 34 : 44 }], step(e, dx, on, p) {
    const h = e.hp < 33, L = G.yu.lock; e.k++; e.soft = e.s === 3; if (e.s === 0) { yuSide(e); e.y = yuG(e.x) - 8 + Math.sin(e.t / 12) * 4; if (e.k > (h ? 34 : 50)) { e.s = [1, 2, 1, 2, 3][e.n++ % 5]; e.k = 0; e.c = 0; Snd.play('men' + e.s, e.x); } }
    else if (e.s === 1) { if (e.k < 32) { yuOn(e); e.x -= e.dir * .4; } else { e.x += e.dir * (h ? 5.2 : 4.4); yuOn(e); if (e.k % 4 === 0) fx('dust', e.x, e.y, { life: 12 }); if (e.x < L[0] + 26 || e.x > L[1] - 26) { e.x = clamp(e.x, L[0] + 26, L[1] - 26); e.c++; if (h && e.c < 2) { e.dir = -e.dir; e.k = 16; } else { e.s = 0; e.k = 0; } } } }
    else if (e.s === 2) { e.y += (yuG(e.x) - 74 - e.y) * .08; if (e.k > 30 && e.k % (h ? 16 : 22) === 0 && e.k < 150) { const x = e.c++ % 3 === 0 ? p.x : L[0] + 24 + R0() * (VW - 48); G.es.push({ k: 'namida', cut: 1, x, y: yuG(x) - 170, vx: 0, vy: .8, g: .045, t: 0 }); Snd.play('namida', x); } if (e.k > 176) { e.s = 0; e.k = 0; } } else { e.y += (yuG(e.x) - e.y) * .12; if (e.k > 110) { e.s = 0; e.k = 0; } } } },
  // 絡新婦: 天井へ昇って糸を吐き、上から落ちてくる
  joro: { hp: 80, score: 8000, mid: 1, heavy: 1, name: '絡新婦', box: yuBox(44, 56), touch: e => [{ x: e.x - 18, y: e.y - 36, w: 36, h: 35 }], step(e, dx, on, p) {
    const h = e.hp < 40, L = G.yu.lock, g0 = yuG(e.x); e.k++; e.soft = e.s === 4; if (e.s === 0) { yuSide(e); e.x += e.dir * .55; yuOn(e); if (e.k > (h ? 50 : 74)) { e.s = e.n++ % 2 ? 1 : 5; e.k = 0; Snd.play('joroShi', e.x); } }
    else if (e.s === 1) { e.y -= 3.4; if (e.y < g0 - 92) { e.s = 2; e.k = 0; e.c = 0; } }
    else if (e.s === 2) { e.x += clamp(p.x - e.x, -1.5, 1.5); yuSide(e); e.y = g0 - 94 + Math.sin(e.t / 14) * 4; if (e.k === 40 || h && e.k === 72) { for (const a of [-1, 0, 1]) G.es.push({ k: 'ito', cut: 1, x: e.x, y: e.y - 14, vx: a * 1.15, vy: 2.3, t: 0 }); Snd.play('ito', e.x); } if (e.k > (h ? 112 : 92)) { e.s = 3; e.k = 0; } }
    else if (e.s === 3) { if (e.k > 24) { e.vy = Math.min(9, (e.vy || 0) + .6); e.y += e.vy; if (e.y >= g0) { yuOn(e); e.s = 4; e.k = 0; G.shake = 9; Snd.play('slam'); for (const d of [-1, 1]) G.es.push({ k: 'nami7', x: e.x + d * 22, y: g0, vx: d * 2.1, vy: 0, t: 0 }); } } else e.vy = 0; } else if (e.s === 4) { yuOn(e); if (e.k > 84) { e.s = 0; e.k = 0; } }
    else { yuOn(e); if (e.k === 30 || h && e.k === 52) { const lo = e.k === 30 ? e.n % 4 < 2 : e.n % 4 >= 2; G.es.push({ k: 'ito', cut: 1, x: e.x + e.dir * 22, y: e.y - (lo ? 8 : 28), vx: e.dir * 2.8, vy: 0, t: 0 }); Snd.play('ito', e.x); } if (e.k > 76) { e.s = 0; e.k = 0; } } } },
  // 茨木童子: 突進と、飛んで戻ってくる腕
  ibara: { hp: 92, score: 9000, mid: 1, heavy: 1, name: '茨木童子', box: yuBox(40, 66), touch: e => [{ x: e.x - 15, y: e.y - (e.s === 1 ? 40 : 54), w: 30, h: e.s === 1 ? 40 : 54 }], step(e, dx, on, p) {
    const h = e.hp < 46, L = G.yu.lock; e.k++; e.soft = e.s === 4; if (e.s === 0) { yuSide(e); if (Math.abs(dx) > 90) e.x += e.dir * .7; yuOn(e); if (e.k > (h ? 38 : 58)) { e.s = [2, 1, 3][e.n++ % 3]; e.k = 0; e.c = 0; Snd.play('oniHoe', e.x); } }
    else if (e.s === 1) { yuOn(e); if (e.k > 36) { e.x += e.dir * (h ? 5.4 : 4.6); if (e.k % 4 === 0) fx('dust', e.x, e.y, { life: 12 }); if (e.x < L[0] + 26 || e.x > L[1] - 26) { e.x = clamp(e.x, L[0] + 26, L[1] - 26); e.s = 4; e.k = 0; G.shake = 9; Snd.play('slam'); } } }
    else if (e.s === 2) { yuOn(e); if (e.k === 34) { G.es.push({ k: 'ude', keep: 1, x: e.x + e.dir * 20, y: e.y - 29, vx: e.dir * 3.6, vy: 0, t: 0, d: e.dir, o: e }); Snd.play('udeGo', e.x); } if (e.k > 160 || e.back) { e.back = 0; e.s = 0; e.k = 0; } }
    else if (e.s === 3) { if (e.k < 26) yuOn(e); else if (e.k === 26) { e.vy = -6.4; e.vx = clamp(dx / 50, -3, 3); e.y -= 1; } else { e.x = clamp(e.x + e.vx, L[0] + 24, L[1] - 24); e.vy += .26; e.y += e.vy; if (e.vy > 0 && e.y >= yuG(e.x)) { yuOn(e); G.shake = 10; Snd.play('slam'); for (const d of [-1, 1]) G.es.push({ k: 'nami7', x: e.x + d * 20, y: e.y, vx: d * (h ? 2.7 : 2.2), vy: 0, t: 0 }); e.s = h && !e.c++ ? 3 : 0; e.k = 0; } } } else { yuOn(e); if (e.k > 78) { e.s = 0; e.k = 0; } } } }
});
for (const n of ['kosode', 'amano', 'byobu', 'shami', 'menrei', 'joro', 'ibara']) FOES[n].draw = () => {}; FOES.shuten = { hp: 1, score: 0, box: yuBox(20, 30), step() {}, draw() {} };
// 床を走る衝撃と、飛んで戻る腕
HENKA.nami7 = (s, pb) => { s.y = yuG(s.x); if (s.t > 110) return false; if (hitBox(pb, { x: s.x - 7, y: s.y - 13, w: 14, h: 13 })) hurt(); return s.x > G.cam - 20 && s.x < G.cam + VW + 20; };
HENKA.ude = (s, pb) => { if (!G.en.includes(s.o)) return false; s.vx -= s.d * .052; const back = s.vx * s.d < 0; s.y += (yuG(s.x) - (back ? 9 : 29) - s.y) * .12; if (s.t % 14 === 0) Snd.play('udeMau', s.x); if (hitBox(pb, { x: s.x - 11, y: s.y - 6, w: 22, h: 12 })) hurt(); if (back && (s.o.x - s.x) * -s.d < 10 || s.t > 200) { s.o.back = 1; return false; } return true; };
HENKA.hinoko = (s, pb) => { if (hitBox(pb, { x: s.x - 9, y: s.y - 7, w: 18, h: 14 })) hurt(); return s.t < 34 && s.x > G.cam - 30 && s.x < G.cam + VW + 30; };

/* ---------- 寄せてくる流れ、襖、灯籠 ---------- */
function yuSpawn() {
  const Y = G.yu, F = Y.F, p = G.pl, s = yuS(p.x), end = F.mid ? yuArena() - 30 : 480, N = F.g.length, near = G.en.filter(e => !FOES[e.type].mid && e.type !== 'byobu').length; if (Y.md || G.boss || Y.wz || Y.wbz) return; Y.gt--; // 進むか、しばらくたつと、次の組が来る
  if (Y.q < N && !p.dead && (s > (F.gs ? F.gs[Y.q] : 90 + (end - 120) * Y.q / N) || Y.gt < -200 && near === 0) && near < 5 && s < (F.gs ? yuArena() : end + 20)) { [...F.g[Y.q++]].forEach((c, i) => Y.pop.push({ c, t: i * 26 })); Y.gt = 0; }
  Y.pop = Y.pop.filter(o => { if (o.t-- > 0) return true; const c = o.c.toLowerCase(), back = c !== o.c, sd = back ? -F.d : F.d, x = sd > 0 ? G.cam + VW + 18 : G.cam - 18; if (x < -20 || x > F.w + 20) o.x = 1; const e = yuPut(c === 'k' ? 'kosode' : 'amano', clamp(o.x ? (sd > 0 ? G.cam - 18 : G.cam + VW + 18) : x, -20, F.w + 20)); if (c === 'n') { e.v = 1; e.cd = 30; } else if (c === 'a') e.hp = 1; e.dir = Math.sign(p.x - e.x) || 1; return false; });
}
function yuTargets() { return karaT().concat(kagamiT(), G.yu.door.filter(d => d.c && d.x > G.cam - 10 && d.x < G.cam + VW + 10).map(d => ({ ref: d, box: { x: d.x - 10, y: yuG(d.x) - 80, w: 20, h: 80 }, hit: v => { d.hp -= Math.min(v, 3); d.hitT = 8; Snd.play('tobiraHit', d.x); if (d.hp <= 0) { d.c = 0; d.br = 1; d.t = 0; addScore(300); Snd.play('cartBreak', d.x); G.shake = 6; for (let i = 0; i < 12; i++) fx('wood', d.x, yuG(d.x) - 40 + i * 3, { vx: G.yu.F.d * (1 + R0() * 4), vy: -R0() * 4, life: 34 }); } } }))); }
function yuGate() {
  const Y = G.yu, F = Y.F, p = G.pl, s = yuS(p.x); for (const d of Y.door) { if (d.hitT) d.hitT--; if (d.br) d.t++; else if (!d.c && s > yuS(d.x) - 74 && s < yuS(d.x) - 20) { d.c = 1; d.t = 0; Snd.play('fusumaZ', d.x); } else if (d.c) d.t++; }
  for (const o of Y.dr) { const g0 = yuG(o.x); if (o.s === 0) { if (Math.abs(p.x - o.x) < 26 && !p.dead) { o.s = 1; o.t = 0; Snd.play('kishimu', o.x); } } else if (o.s === 1) { if (++o.t > 38) { o.s = 2; o.v = 1; o.y = 0; } } else if (o.s === 2) { o.v = Math.min(o.v + .42, 8.5); o.y += o.v; const y = g0 - 122 + o.y, b = { x: o.x - 13, y: y - 26, w: 26, h: 26 }; if (!p.dead && hitBox(pbox(), b)) hurt(); for (const e of [...G.en]) if (hitBox(b, ebox(e))) { e.hp -= 8; e.flash = 5; if (e.hp <= 0) killE(e); } if (y >= g0) { o.s = 3; o.t = 0; G.shake = 6; Snd.play('cartBreak', o.x); boom(o.x, g0 - 8, 1); for (let i = 0; i < 3; i++) G.coins.push({ x: o.x + (i - 1) * 12, y: g0 - 20, vy: -3 - R0(), loose: 1 }); G.coinAll += 3; } } else o.t++; }
}
function yuWorld() {
  const Y = G.yu, F = Y.F, p = G.pl, s = yuS(p.x), A = yuArena(); Y.ft++; if (G.zname && ++G.zname.t > 150) G.zname = null;
  // 強敵の間。入ると、画面が止まる
  if (F.mid && !Y.met && s > A + 90) { Y.met = 1; const c = F.d > 0 ? A : F.w - A - VW; Y.lock = [c, c + VW]; Y.pop = []; const e = yuPut(F.mid, yuX(A + VW + 30)); e.met = 1; e.n = 0; e.dir = -F.d; e.come = 1; showCard(FOES[F.mid].name); Snd.play(F.mid + 'In', e.x); for (const d of Y.door) d.c = 0; }
  const m = G.en.find(e => FOES[e.type].mid); if (m && m.come) { m.x -= F.d * 1.6; if (yuS(m.x) < A + VW - 60) m.come = 0; } if (F.mid && Y.met && !m && !Y.md) { Y.md = 1; Y.lock = null; G.en = G.en.filter(e => e.type === 'byobu'); const v = Math.round((3000 + Math.max(0, 115 - Y.ft / 60) * 260) / 100) * 100; addScore(v / G.mul); fx('msg', p.x, p.y - 66, { s: '階を制した +' + v, vy: -.25, life: 110, size: 24 }); G.go = 200; }
  if (!F.mid && !G.boss && s > A + 100) { const c = A; Y.lock = [c, c + VW]; Y.met = 1; G.en = []; Y.pop = []; shuStart(c + VW / 2); }
  yuSpawn(); yuGate(); wanaStep(); if (G.boss) shuStep(G.boss);
  let to = Y.lock ? Y.lock[0] : clamp(p.x - VW / 2 + F.d * Y.cmo, 0, F.w - VW); G.cam += clamp((to - G.cam) * .12, -4, 4); G.cam = clamp(G.cam, 0, F.w - VW);
  if (F.mid && Y.md && p.on && !p.dead && s > F.w - 62 && !Y.tr) { Y.tr = 1; G.shots = []; G.es = []; }
}

/* ---------- 酒呑童子 ---------- 金棒、酒の火、甕投げ。酒をあおる間が隙。怒ると首が飛ぶ */
function shuStart(x) { G.boss = { kind: 'shuten', hp: 190, max: 190, x: x + 90, y: yuG(x) - 50, cx: x, s: 'rise', t: 0, h: [], n: 0, c: 0, rage: 0, flash: 0, al: 1, dir: -1 }; Snd.play('shutenIn'); }
function shuStep(B) {
  const p = G.pl, L = G.yu.lock, g0 = yuG(B.cx), D = B.rage ? .76 : 1; B.t++; if (B.flash) B.flash--; B.guard = 0; const go = s => { B.s = s; B.t = 0; B.c = 0; };
  if (B.dying) { B.dying++; if (B.dying < 170 && B.dying % 9 === 0) { boom(B.x + (R0() - .5) * 80, B.y + (R0() - .5) * 70, 1.8); Snd.play('boom'); G.shake = 7; } if (B.dying > 150) B.al = Math.max(0, 1 - (B.dying - 150) / 46); if (B.dying === 200) stageClear(); return; }
  if (B.s === 'rise') { if (B.t === 60) showCard(st.bossName); if (B.t > 130) go('idle'); return; }
  if (!B.rage && B.hp <= B.max / 2) { go('change'); B.rage = .5; G.es = []; Snd.play('shutenHoe'); } if (B.s === 'change') { if (B.t < 70) G.shake = Math.max(G.shake, B.t / 16); if (B.t === 74) { B.rage = 1; G.shake = 16; Snd.play('boom'); Snd.play('shutenHoe'); for (let i = 0; i < 6; i++) boom(B.x + (R0() - .5) * 90, B.y + (R0() - .5) * 70, 2); } if (B.t === 84) showCard('真の姿'); if (B.t > 124) go('kubi'); return; }
  if (B.rage === .5) B.rage = 1; if (B.s !== 'kubi' && B.s !== 'kana') B.dir = Math.sign(p.x - B.x) || 1; const swing = () => { G.shake = 12; Snd.play('slam'); for (const d of [-1, 1]) G.es.push({ k: 'nami7', x: B.x + B.dir * 40 + d * 10, y: g0, vx: d * (B.rage ? 2.7 : 2.2), vy: 0, t: 0 }); for (let i = 0; i < 10; i++) fx('spark', B.x + B.dir * 44, g0 - 4, { vx: (R0() - .5) * 7, vy: -R0() * 4, life: 24 }); };
  if (B.s === 'idle') { const dx = p.x - B.x; if (Math.abs(dx) > 70) B.x += Math.sign(dx) * .75; if (B.t > 58 * D) { const O = B.rage ? ['kubi', 'kana', 'hi', 'nomi', 'kubi', 'kame', 'kana', 'nomi'] : ['kana', 'kame', 'hi', 'nomi', 'kana', 'hi', 'kame', 'nomi']; go(O[B.n++ % O.length]); if (B.s === 'kana' || B.s === 'hi') Snd.play('shutenTame', B.x); } }
  else if (B.s === 'kana') { const up = Math.round(44 * D); if (B.t === up) { swing(); if (!p.dead && hitBox(pbox(), { x: B.dir > 0 ? B.x + 8 : B.x - 66, y: g0 - 40, w: 58, h: 40 })) hurt(); } if (B.t > up + 40) { if (B.rage && B.c++ < 1) { B.t = 0; B.dir = Math.sign(p.x - B.x) || 1; } else go('idle'); } }
  else if (B.s === 'hi') { const up = Math.round(50 * D); if (B.t > up && B.t < up + 74 && B.t % 4 === 0) { const a = Math.sin((B.t - up) / 74 * Math.PI) * .1; G.es.push({ k: 'hinoko', x: B.x + B.dir * 32, y: g0 - 31, vx: B.dir * 5.4, vy: a, t: 0, keep: 1 }); if (B.t % 12 === 0) Snd.play('hifuki', B.x); } if (B.t > up + 100) go('idle'); } // 高い火。しゃがめば当たらない
  else if (B.s === 'kame') { const N = B.rage ? 4 : 3, gap = Math.round(26 * D); if (B.t > 24 && (B.t - 24) % gap === 0 && B.c < N) { B.c++; const T = 52, tx = clamp(p.x + (B.c - 2) * 26, L[0] + 14, L[1] - 14); G.es.push({ k: 'kame', cut: 1, x: B.x + B.dir * 16, y: g0 - 74, vx: (tx - B.x) / T, vy: -2.7, g: .155, t: 0 }); Snd.play('nage', B.x); } if (B.t > 24 + gap * N + 34) go('idle'); }
  else if (B.s === 'nomi') { if (B.t === 20 || B.t === 60) Snd.play('gokuri', B.x); if (B.t > 150 * (B.rage ? .8 : 1)) go('idle'); } // 隙
  else if (B.s === 'kubi') { // 首が飛んで、高く、低くと噛みつきに来る。胴は動かない
    const H = B.h[0] || (B.h[0] = { x: B.x, y: B.y - 34, w: 1, d: Math.sign(p.x - B.x) || 1 }), u = B.t; if (u === 1) Snd.play('kubiGo', B.x); if (u < 40) { H.x += (B.x - B.dir * 20 - H.x) * .06; H.y += (g0 - 128 - H.y) * .08; H.d = Math.sign(p.x - H.x) || 1; }
    else { const i = (u - 40) / 84 | 0, w = (u - 40) % 84, lo = i % 2; if (i > 2) { H.x += (B.x - H.x) * .12; H.y += (B.y - 30 - H.y) * .12; H.w = 2; if (u > 40 + 252 + 34) { B.h = []; go('idle'); } } else if (w < 28) { H.d = Math.sign(p.x - H.x) || 1; const tx = i ? (H.x < B.cx ? L[0] + 30 : L[1] - 30) : p.x < B.cx ? L[1] - 34 : L[0] + 34; H.x += (tx - H.x) * .14; H.y += (g0 - (lo ? 24 : 54) - H.y) * .16; H.d = tx < B.cx ? 1 : -1; H.w = lo; } else { if (w === 28) Snd.play('kubiHa', H.x); H.x = clamp(H.x + H.d * 5.6, L[0] - 20, L[1] + 20); H.w = 0; } }
    if (H && !p.dead && H.w === 0 && u < 292 && hitBox(pbox(), { x: H.x - 14, y: H.y - 13, w: 28, h: 28 })) hurt(); }
  if (B.s !== 'kubi') B.h = []; B.x = clamp(B.x, L[0] + 44, L[1] - 44); B.y = g0 - 50; if (B.s !== 'nomi' && B.s !== 'kubi' && !p.dead && hitBox(pbox(), { x: B.x - 15, y: g0 - 66, w: 30, h: 66 })) hurt();
}
const yuBossT = B => { const L = [], f = m => d => { d *= m; kiUp(d * .4); B.hp -= d; if (!B.rage) B.hp = Math.max(1, B.hp); B.flash = 5; Snd.play('hit'); if (B.hp <= 0) bossDie(); else voiceHit(B, 'shuten', 14); }; if (B.dying || B.s === 'rise' || B.s === 'change') return L; const H = B.h[0]; if (H) L.push({ ref: H, box: { x: H.x - 17, y: H.y - 18, w: 34, h: 36 }, hit: f(1) }); L.push({ ref: B, box: { x: B.x - 24, y: B.y - (H ? 6 : 30), w: 48, h: H ? 56 : 80 }, hit: f(B.s === 'nomi' ? 1.7 : H ? .5 : 1) }); return L; };

/* ---------- 音 ---------- */
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a), ben = (f, v = .5) => { T(f, f * .985, .34, 'triangle', v); T(f * 2.01, f * 1.98, .16, 'square', v * .22); N(.03, 4200, 1500, v * .5, 0, 1.5); }, oni = (f, d = .5) => { T(f, f * .6, d, 'sawtooth', .5); T(f * 1.5, f * .8, d * .8, 'square', .18); N(d * .8, 700, 200, .5, 0, .8); };
  const kane = (f, d = .3) => { T(f, f, d, 'triangle', .3); T(f * 2.4, f * 2.4, d * .6, 'sine', .15); };
  Object.assign(CRY, {
    kaidan: () => T(190, 120, .07, 'triangle', .5), fusumaZ: () => { N(.32, 900, 2200, .5, 0, 1); T(150, 90, .12, 'sine', .8, .3); }, furi: () => N(.07, 1800, 900, .5, 0, 1), nuke: () => { N(.2, 900, 3200, .7, 0, .8); T(440, 880, .14, 'triangle', .4); }, tsukami: () => { N(.12, 1400, 500, .6, 0, 1); T(520, 390, .16, 'triangle', .3); }, kinu: () => N(.1, 2400, 1400, .28, 0, 1.4),
    amaTame: () => { T(620, 900, .1, 'square', .16); T(820, 1100, .09, 'square', .14, .09); }, nage: () => N(.13, 700, 2600, .5, 0, 1), nozoki: () => { T(300, 720, .3, 'triangle', .4); N(.2, 900, 2000, .3, 0, 1); }, shamiTobu: () => { ben(392); ben(587, .4); }, benLo: () => ben(196, .7), benHi: () => ben(587, .6), men1: () => oni(170, .4), men2: () => { T(620, 380, .5, 'sine', .4); T(610, 370, .5, 'triangle', .2, .06); }, men3: () => [0, .12, .24, .36].forEach((t, i) => T(560 - i * 40, 480 - i * 40, .1, 'triangle', .35, t)), namida: () => T(1500, 700, .2, 'sine', .3),
    joroShi: () => { N(.3, 4200, 2600, .4, 0, 1.6); T(240, 200, .3, 'triangle', .3); }, ito: () => { N(.2, 3000, 6000, .5, 0, 1.2); }, oniHoe: () => oni(120, .6), udeGo: () => { oni(180, .25); N(.2, 600, 2200, .5, 0, 1); }, udeMau: () => N(.1, 900, 1600, .35, 0, 1.4), tobiraHit: () => { T(210, 120, .1, 'square', .3); N(.07, 1100, 400, .7, 0, 1); }, hifuki: () => N(.3, 500, 1500, .7, 0, .7), gokuri: () => { T(260, 180, .13, 'sine', .7); T(240, 160, .13, 'sine', .7, .2); T(230, 150, .13, 'sine', .7, .4); }, kubiGo: () => { T(180, 640, .5, 'sawtooth', .25); N(.4, 600, 2200, .4, 0, .8); }, kubiHa: () => { oni(230, .25); N(.05, 3000, 1500, .6, .1, 2); },
    kosodeIn: () => N(.18, 1800, 900, .3, 0, 1.2), kosodeHit: () => N(.1, 1500, 600, .4, 0, 1), kosodeDie: () => { N(.3, 2600, 500, .5, 0, .9); T(700, 350, .22, 'triangle', .3); }, amanoIn: () => { T(760, 980, .08, 'square', .14); }, amanoHit: () => T(720, 420, .12, 'square', .2), amanoDie: () => { T(900, 260, .28, 'square', .2); }, byobuIn: () => {}, byobuHit: () => { T(330, 220, .1, 'triangle', .4); }, byobuDie: () => { N(.3, 900, 300, .6, 0, .8); T(400, 120, .4, 'triangle', .4); },
    shamiIn: () => { ben(294); setTimeout(() => ben(440), 160); setTimeout(() => ben(587, .6), 320); }, shamiHit: () => ben(330, .3), shamiDie: () => [587, 440, 294, 196].forEach((f, i) => setTimeout(() => ben(f, .6), i * 110)), menreiIn: () => { kane(700, .8); kane(466, 1); }, menreiHit: () => T(500, 340, .12, 'triangle', .3), menreiDie: () => { kane(466, .8); N(.4, 1600, 300, .6, 0, .8); T(420, 110, .7, 'triangle', .4); }, joroIn: () => { N(.5, 5000, 2400, .4, 0, 1.4); T(360, 300, .5, 'triangle', .4); }, joroHit: () => T(880, 520, .14, 'triangle', .3), joroDie: () => { T(1100, 200, .8, 'triangle', .5); N(.6, 4000, 600, .5, 0, 1); }, ibaraIn: () => oni(110, .9), ibaraHit: () => oni(200, .15), ibaraDie: () => { oni(140, 1); T(90, 40, .8, 'sine', .9); },
    shutenIn: () => { oni(90, 1.1); T(60, 44, 1, 'sine', 1); }, shutenHoe: () => { oni(100, 1.2); oni(76, 1.3); }, shutenTame: () => oni(130, .4), shutenHit: () => oni(170, .14), shutenOw: () => oni(150, .35), shutenDie: () => { oni(110, 1.4); T(70, 30, 1.4, 'sine', 1); }, shutenFall: () => { T(90, 50, .3, 'sine', .8); N(.2, 500, 200, .5, 0, .8); }
  });
  Object.assign(LV, { kaidan: .8, fusumaZ: 1.4, furi: 1, nuke: 1.6, tsukami: 1.3, kinu: .8, amaTame: 1.2, nozoki: 1.4, benLo: 1.5, benHi: 1.5, shamiTobu: 1.2, men1: 1.4, men2: 1.3, men3: 1.4, namida: .8, joroShi: 1.3, ito: 1.2, oniHoe: 1.5, udeGo: 1.4, udeMau: .9, tobiraHit: 1.4, hifuki: 1.1, gokuri: 1.5, kubiGo: 1.5, kubiHa: 1.5, kosodeIn: .8, kosodeHit: 1.1, kosodeDie: 1.2, amanoIn: .8, amanoHit: 1.1, amanoDie: 1.2, byobuHit: 1.1, byobuDie: 1.4, shamiIn: 1.3, shamiHit: 1.1, shamiDie: 1.5, menreiIn: 1.4, menreiHit: 1.2, menreiDie: 1.6, joroIn: 1.4, joroHit: 1.2, joroDie: 1.6, ibaraIn: 1.6, ibaraHit: 1.2, ibaraDie: 1.7, shutenIn: 1.7, shutenHoe: 1.8, shutenTame: 1.4, shutenHit: 1.4, shutenOw: 1.6, shutenDie: 1.8, shutenFall: 1.2 });
}
ZUKAN.push(
  { id: 'kosode', n: '小袖の手', y: 'こそでのて', w: '第七幕の広間', t: '持ち主が亡くなった小袖から、青白い手がすっと伸びる。鳥山石燕の『今昔百鬼拾遺』に描かれた。慶長のころ、京の男が娘に買った古着から白い手が出たので、寺に納めて弔うと、娘の病が治ったという話がある。' },
  { id: 'amano', n: '天邪鬼', y: 'あまのじゃく', w: '第七幕の各階', t: '人の心を読んでいたずらをし、何でも逆のことをする小鬼。昔話の「瓜子姫」では、留守の家に入りこんで姫に化ける。お寺では、四天王の足に踏まれている小鬼も、この名で呼ばれる。' },
  { id: 'byobu', n: '屏風のぞき', y: 'びょうぶのぞき', w: '第七幕の屏風のかげ', t: '屏風の向こう側から、中の人をのぞきこむ妖怪。鳥山石燕の『今昔百鬼拾遺』に描かれた。どんなに高い屏風でも、のぞかれてしまうという。' },
  { id: 'shami', n: '三味長老', y: 'しゃみちょうろう', w: '第七幕の一の階', big: 1, t: '名人に使われた三味線が、年を経て化けたもの。鳥山石燕の『百器徒然袋』に描かれた。修行を積まずに偉くはなれないという、「沙弥から長老にはなれず」のことわざに掛けた名といわれる。' },
  { id: 'menrei', n: '面霊気', y: 'めんれいき', w: '第七幕の二の階', big: 1, t: '古い面に魂が宿ったもの。聖徳太子の時代に、秦河勝が使った面にちなむという。鳥山石燕の『百器徒然袋』に描かれた。怒った面、悲しい面、笑った面と、顔をつけ替える。' },
  { id: 'joro', n: '絡新婦', y: 'じょろうぐも', w: '第七幕の三の階', big: 1, t: '美しい女に化ける大きな蜘蛛。伊豆の浄蓮の滝では、休んでいた男の足に糸をかけた。男が糸を近くの切り株に移すと、切り株は根こそぎ滝へ引きこまれたという。' },
  { id: 'ibara', n: '茨木童子', y: 'いばらきどうじ', w: '第七幕の四の階', big: 1, t: '酒呑童子の一の家来といわれる鬼。京で渡辺綱に片腕を斬られたが、綱の伯母に化けて屋敷を訪ね、腕を取り返して飛び去ったという。' },
  { id: 'shuten', n: '酒呑童子', y: 'しゅてんどうじ', w: '第七幕の終わり', big: 1, t: '大江山に立てこもったという、鬼の頭領。源頼光たち六人が山伏の姿で訪ね、神から授かった酒で酔わせて討った。斬られた首が、なおも頼光の兜に噛みついたとも語られる。' }
);
