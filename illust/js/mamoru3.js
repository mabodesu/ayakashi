// 守る幕の、四つ目と五つ目。「花火の夜を守れ」と「棚田の里を守れ」。遊び方のもとは mamoru.js、絵は hd44_hanabi.js と hd45_minori.js
Object.assign(MMF, { // hi=升に火をつける割合 two は、この幕だけの妖怪
  onibi: { two: 1, hp: 6, v: .5, m: 5, k: 1, s: 300, fly: 1, hi: .2, z: .95, h: 28 }, furari: { two: 1, hp: 13, v: .5, m: 9, k: 1, s: 500, fly: 1, hi: .22, z: .72, h: 34 }, hinezu: { two: 1, hp: 7, v: .76, m: 6, k: 1, s: 350, hi: .3, z: .95, h: 24 },
  koro: { two: 1, hp: 30, v: .28, m: 15, k: 3, s: 900, z: .95, h: 46, kata: .5, step: (e, K) => { if (e.yo > 0) { if (--e.yo === 20) { const c = MMXS.findIndex(x => x > e.x - 82 && x < e.x - 30); if (c >= 0) hiTsuke(e.l, c); } return; } if ((e.cf = (e.cf || 120) - 1) <= 0 && e.x < VW - 26) { e.yo = 60; e.cf = 400; Snd.play('hifuki', e.x); } } }, // 古籠火。口から火の粉をとばす
  mame: { two: 1, hp: 9, v: .52, m: 6, k: 1, s: 350, z: .9, h: 34 }, suzume: { two: 1, hp: 8, v: .66, m: 7, k: 1, s: 450, fly: 1, z: .95, h: 30, step: (e, K) => { if (!e.yb) { e.yb = 1; if (K.kt < TSUKI) K.kt = TSUKI; } } }, // 夜雀。闇をつれてくる
  doro: { two: 1, hp: 27, v: .3, m: 14, k: 2, s: 800, z: .95, h: 44, step: e => { if (!e.de) { e.de = 1; e.x = MMXS[3] + 22 + Math.floor(R0() * 3) * 44; e.yo = 80; Snd.play('umiBub', e.x); } else if (e.yo > 0) e.yo--; } }, // 泥田坊。田の中から出てくる
  nozuchi: { two: 1, hp: 58, v: .25, m: 20, k: 4, s: 1200, z: .95, h: 40 },
  uwa: { two: 1, hp: 300, v: 0, stay: 1, m: 60, k: 0, s: 8000, big: e => mmUwa(e), z: 1, h: 110, n: 'うわばみ', go: 'umiRise' }, dara: { two: 1, hp: 320, v: 0, stay: 1, m: 60, k: 0, s: 8000, big: e => mmDara(e), z: 1, h: 120, n: 'だいだらぼっち', go: 'umiRise' }
});
/* ---------- 四つ目 花火の夜 ---------- 妖怪が升に火をつける。猫が乗ると消える。三本の筒から、花火を打てる */
const HAW = [
  [[0, 'onibi', 3, 3.6, '102'], [13, 'kozo', 3, 3, '021']],
  [[0, 'hinezu', 4, 2.6, '1201'], [11, 'karakasa', 3, 3, '021'], [20, 'onibi', 3, 2, '210']],
  [[0, 'koro', 1, 1, '1'], [6, 'hinezu', 4, 2.2, '0202'], [15, 'onibi', 6, 1.6, '120210']],
  [[0, 'furari', 3, 3, '021'], [9, 'kappa', 4, 2.4, '1201'], [18, 'hinezu', 5, 1.5, '02121']],
  [[0, 'koro', 2, 6, '02'], [7, 'onibi', 7, 1.3, '1120210'], [16, 'karakasa', 5, 1.8, '20102']],
  [[0, 'hinezu', 9, 1, '001122010'], [10, 'furari', 4, 2.4, '1202'], [20, 'koro', 2, 4, '10']],
  [[0, 'nuri', 2, 5, '12'], [6, 'furari', 5, 2, '01202'], [17, 'hinezu', 8, 1.1, '02110220']],
  [[0, 'koro', 3, 4, '021'], [8, 'kappa', 6, 1.8, '120120'], [20, 'furari', 4, 2, '0212']],
  [[0, 'nuri', 3, 3.6, '201'], [6, 'koro', 3, 4, '120'], [18, 'hinezu', 10, .9, '0120120120'], [28, 'onibi', 10, .9, '2102102102']],
  [[3, 'uwa', 1, 1, '1'], [12, 'onibi', 7, 2.8, '0211022'], [26, 'hinezu', 8, 2.4, '01220110'], [46, 'karakasa', 6, 3, '021201'], [66, 'furari', 5, 4, '12021'], [88, 'koro', 2, 8, '02'], [104, 'kozo', 14, 3, '01201202101202']]
], HATAMA = 3, HAKILL = 8; // 花火の玉の数、ひとつもらえるまでに倒す数
const hiAt = (l, c) => G.mm.hi.find(f => f.l === l && f.c === c);
function hiTsuke(l, c) { const K = G.mm; if (K.end || hiAt(l, c) || K.hi.length >= 3 + mmCh(K.w)) return; K.hi.push({ l, c, t: 0, v: 130 }); Snd.play('hifuki', MMXS[c]); for (let i = 0; i < 4; i++) fx('spark', MMXS[c], MMY[l] - 6, { vx: (R0() - .5) * 3, vy: -R0() * 2, life: 18 }); }
function hiStep(f, K) {
  f.t++; const x = MMXS[f.c], q = K.cats.find(q => !q.away && !q.go && q.l === f.l && q.c === f.c); if (q) { f.v -= q.who === 1 ? 4 : 1.8; if (q.who !== 2 && f.t % 64 === 0) { q.hp--; q.hit = 6; if (q.hp <= 0) mmFaint(q); } } if (K.ou && K.ou.who === 1 && K.ou.t > OUMAE + 20) f.v = 0; // 雪舟の龍は水。火をみな消す
  if (f.v <= 0 || f.t > 1500) { for (let i = 0; i < 5; i++) fx('puff', x + (R0() - .5) * 20, MMY[f.l] - 8, { life: 26 }); if (f.v <= 0) { Snd.play('hiKesu', x); mmSay(x, MMY[f.l] - 40, '火が消えた', 15); addScore(200); K.ki = Math.min(MKI, K.ki + 4); } return false; }
  if (f.t % 34 === 0) { const b = mmB(f.l, f.c); if (b && b.k !== 'hibachi') { b.hp--; b.hit = 6; if (b.hp <= 0) mmBreak(b); } } if (f.c === 0 && f.t % 420 === 419) { mmGate(1); mmSay(96, MMY[f.l] - 30, '蔵があつい', 15); }
  if (f.t % 560 === 0) { const L = (f.l && !hiAt(f.l - 1, f.c) ? [[f.l - 1, f.c]] : [[f.l, f.c - 1], [f.l, f.c + 1]]).filter(([l, c]) => l >= 0 && l < 3 && c >= 0 && c < MMC && !hiAt(l, c)); if (L.length) hiTsuke(...L[Math.floor(R0() * L.length)]); } return true;
}
const haSora = (K, n = 1) => { for (let i = 0; i < n; i++) K.sora.push({ x: 90 + R0() * 270, y: 12 + R0() * 26, t: -i * 16 - R0() * 8 | 0, c: Math.floor(R0() * 5), z: .7 + R0() * .6 }); };
function haUte(l) { // 花火を打つ
  const K = G.mm; if (K.ou || K.end) return; K.sel = -1; K.pal = ''; if (K.tama < 1 || !K.foes.some(e => !e.dead && mmIn(e, l) && e.x < VW + 6)) { mmSay(84, MMY[l] - 30, K.tama < 1 ? '玉がない' : '今は、いない', 15); Snd.play('hazure'); return; }
  K.tama--; K.uta = 1; K.hana.push({ l, x: 70, t: 0, c: Math.floor(R0() * 5) }); K.ke[l] = 24; Snd.play('hanaUchi', 70); for (let i = 0; i < 4; i++) fx('puff', 64, MMY[l] - 16, { vx: -R0(), life: 24 });
}
function haStep(h, K) {
  h.t++; h.x += 2 + Math.min(4, h.t * .12); const y = MMY[h.l] - 18, e = K.foes.find(e => !e.dead && mmIn(e, h.l) && Math.abs(e.x - h.x) < (MMF[e.k].big ? 34 : 15)); if (!e && h.x < VW - 24) return true;
  K.saku.push({ x: h.x, y, t: 0, c: h.c }); haSora(K, 2); G.shake = 9; Snd.play('hanaPan', h.x); for (const e of K.foes) if (!e.dead) { const F = MMF[e.k], d = Math.hypot(e.x - h.x, (e.y - MMY[h.l]) * .8) - (F.big ? 30 : 0); if (F.big && d < 60) { if (e.s === 'kuchi') { mmHurt(e, 46); e.s = 'hirumu'; e.c = 0; mmSay(e.x - 20, 60, '口の中で、はじけた', 18); Snd.play('oniHoe', e.x); } else mmHurt(e, 12); } else if (e.l < h.l ? d < 40 : Math.abs(e.x - h.x) < 70) { mmHurt(e, e.l === h.l ? d < 34 ? 15 : 9 : e.l > h.l ? 9 : 4); e.st = 0; e.x = Math.min(VW + 8, e.x + 14); } } return false;
}
const STAGE13 = mmStage({ name: '花火の夜を守れ', num: '特別な幕・四', bgm: 'stage13', boss: 'uwa', bossName: 'うわばみ', mk: 'hanabi', zones: ['宵の石垣', '火の粉の風', '大玉の刻'] }, {
  W: HAW, tsuyo: [1.3,1.8,2.4], end: 'hanabiEnd', gate: '蔵', abu: '花火の蔵があぶない', saved: '守りぬいた蔵', lost: '蔵をこわされた回数', ute: haUte, oro: 1, taka: l => [1.35, 1.15, 1][l],
  init: K => { Object.assign(K, { hi: [], hana: [], saku: [], sora: [], ke: [0, 0, 0], tama: 2, tk: 0, k0: G.kills }); },
  no: (l, c, b) => !!b && !!hiAt(l, c), next: K => { haSora(K, 4); K.tama = Math.min(HATAMA, K.tama + 1); },
  tick: K => { for (const e of K.foes) { const F = MMF[e.k]; if (!F.big && !F.fly && e.l < 2 && !e.oc && !e.dead && e.k !== 'nuri' && e.k !== 'koro' && e.st > 46 && K.builds.some(b => b.k === 'saku' && b.y === e.y && e.x - b.x > -4 && e.x - b.x < 24)) { e.oc = 1; e.l++; e.ot = 34; e.st = 0; Snd.play('tobi', e.x); } /* 柵で止められると、下の段へ跳びおりる */ if (!F.hi || e.dead) continue; const c = MMXS.findIndex(x => Math.abs(x - e.x) < 8); if (c >= 0 && c !== e.cc) { e.cc = c; if (R0() < F.hi) hiTsuke(e.l, c); } } K.hi = K.hi.filter(f => hiStep(f, K)); K.hana = K.hana.filter(h => haStep(h, K));
    while (G.kills - K.k0 >= HAKILL) { K.k0 += HAKILL; if (K.tama < HATAMA) { K.tama++; mmSay(84, 72, '花火の玉ができた', 15); Snd.play('item'); } } }
});
// うわばみ。川から鎌首をもたげる。口をあけてから火を吐き、尾で道を打ち、ときどき蔵にかみつく。あいた口に花火が入ると、大きくひるむ
function mmUwa(e) {
  const K = G.mm; e.y = MMY[1]; if (e.x > 340) { e.x -= .8; return true; } const mato = () => { const T = [...K.cats.filter(q => !q.away && !q.go), ...K.builds], o = T[Math.floor(R0() * T.length)]; e.tl = o ? o.l : Math.floor(R0() * 3); e.tc = o ? o.c : 2; e.tx = MMXS[e.tc]; };
  if (e.s === 'hirumu') { if (++e.c > 150) { e.s = ''; e.c = 0; } return true; } if (e.s === 'kuchi') { const u = ++e.c; if (u === 1) Snd.play('moan', e.x); if (u === 120) { Snd.play('hifuki', e.x); G.shake = 7; const c0 = clamp(e.tc - 1, 0, 3); for (const c of [c0, c0 + 1, c0 + 2]) { hiTsuke(e.tl, c); mmTataku(MMXS[c], e.tl, 2, 4, 20); } } if (u > 165) { e.s = ''; e.c = 0; } return true; }
  if (e.s === 'o') { const u = ++e.c; if (u === 74) { G.shake = 14; Snd.play('slam', e.tx); mmTataku(e.tx, e.tl, 7, 14, 42); for (let i = 0; i < 7; i++) fx('dust', e.tx + (i - 3) * 11, MMY[e.tl], { life: 18 }); } if (u > 130) { e.s = ''; e.c = 0; } return true; }
  if (e.s === 'kami') { const u = ++e.c; if (u === 1) Snd.play('oniHoe', e.x); if (u === 90) mmGate(2); if (u > 130) { e.s = ''; e.c = 0; } return true; }
  if (++e.c > (e.hp < e.max / 2 ? 120 : 185)) { e.n = (e.n || 0) + 1; mato(); e.s = e.n % 4 === 0 ? 'kami' : e.n % 2 ? 'kuchi' : 'o'; e.c = 0; } return true;
}
/* ---------- 五つ目 棚田の里 ---------- 坂の上の蔵を守る。高い所の猫ほど強く、水門をあけると水が下の段へ流れ落ちる。妖怪は米だわらをかついで逃げる。倒せば取り返せる。月が雲にかくれると、明かりのそばしか見えない */
const MIW = [
  [[0, 'mame', 3, 4, '102'], [13, 'kozo', 3, 3, '021']],
  [[0, 'kitsune', 3, 3.4, '021'], [10, 'mame', 4, 2.4, '1201'], [21, 'kozo', 3, 2, '210']],
  [[0, 'doro', 2, 5, '12'], [6, 'mame', 5, 2, '02012'], [18, 'kitsune', 3, 2.6, '102']],
  [[0, 'suzume', 4, 2, '0212'], [8, 'doro', 2, 5, '01'], [18, 'mame', 6, 1.5, '120210']],
  [[0, 'nozuchi', 1, 1, '1'], [5, 'kitsune', 6, 1.8, '020212'], [18, 'suzume', 4, 2, '1201']],
  [[0, 'kamai', 4, 2.6, '0212'], [9, 'doro', 3, 4, '120'], [20, 'mame', 8, 1.1, '01220110']],
  [[0, 'nozuchi', 2, 6, '02'], [6, 'suzume', 6, 1.6, '120120'], [18, 'kitsune', 7, 1.3, '0210212']],
  [[0, 'doro', 4, 3, '0121'], [8, 'kamai', 5, 2, '20102'], [20, 'nozuchi', 2, 5, '10']],
  [[0, 'nozuchi', 3, 4, '120'], [7, 'suzume', 7, 1.4, '0212012'], [18, 'doro', 4, 2.4, '1202'], [28, 'mame', 12, .8, '012012012012']],
  [[3, 'dara', 1, 1, '1'], [12, 'mame', 7, 2.8, '0211022'], [28, 'kitsune', 7, 2.6, '0122011'], [48, 'doro', 5, 4, '12021'], [68, 'suzume', 7, 2.6, '0120121'], [88, 'nozuchi', 2, 8, '20'], [104, 'kozo', 14, 3, '01201202101202']]
], TSUKI = 1150, KUMO = [420, 560, 660]; // 月の出ている間、かくれる間(章ごと)
const miNusu = K => K.foes.filter(e => e.tw && !e.dead).length, miAkari = () => { const K = G.mm; return [[62, 92, 62], [62, 130, 62], [62, 168, 62], ...K.builds.filter(b => !b.off && b.k !== 'saku').map(b => [b.x, b.y, b.k === 'hibachi' ? 92 : 40]), ...K.cats.filter(q => !q.away).map(q => [q.x, q.y, 54])]; };
const MIMIZU = 3, miSaka = x => { let h = 20; for (let c = 1; c < 6; c++) h -= 6 * clamp((x - (MMXS[c] - 25)) / 6, 0, 1); return h; }; // 段々の坂。左が高い
function miSuimon(l) { // 水門をあける
  const K = G.mm; if (K.ou || K.end) return; K.sel = -1; K.pal = ''; if (K.mizu < 1 || !K.foes.some(e => !e.dead && !MMF[e.k].fly && mmIn(e, l))) { mmSay(84, MMY[l] - 30, K.mizu < 1 ? '水が足りない' : '今は、いない', 15); Snd.play('hazure'); return; } K.mizu--; K.uta = 1; K.ke[l] = 70; K.naga.push({ l, x: 70, t: 0, done: new Set() }); Snd.play('wave', 70);
}
function miNaga(n, K) { // 水は下の段へ。妖怪を押しながし、火鉢の火も消してしまう
  n.t++; n.x += 2.6 + n.t * .012; for (const e of K.foes) if (!e.dead && !n.done.has(e) && !MMF[e.k].fly && mmIn(e, n.l) && Math.abs(e.x - n.x) < 16) { n.done.add(e); if (MMF[e.k].big) { mmHurt(e, 10); continue; } if (e.tw) { st.mm.shi(e, K); e.d = -1; } e.os = MMF[e.k].hp > 40 ? 30 : 48; fx('splash', e.x, e.y - 10, { life: 18 }); mmHurt(e, 5); } for (const b of K.builds) if (b.k === 'hibachi' && b.l === n.l && Math.abs(b.x - n.x) < 8) { b.hp = 0; mmSay(b.x, b.y - 30, '火が消えた', 15); Snd.play('hiKesu', b.x); } return n.x < VW + 60;
}
const STAGE14 = mmStage({ name: '棚田の里を守れ', num: '特別な幕・五', bgm: 'stage14', boss: 'dara', bossName: 'だいだらぼっち', mk: 'minori', zones: ['稲刈りの宵', '雲がくれの月', '収穫祭の朝'] }, {
  W: MIW, tsuyo: [1.25,1.6,2.05], end: 'minoriEnd', gate: '俵', abu: '米だわらが少ない', saved: '守りぬいた米だわら', lost: '米だわらを取られた回数', ute: miSuimon, h: miSaka, taka: (l, c) => 1.4 - c * .1,
  init: K => { K.kt = 0; K.yami = 0; K.modo = 0; K.mizu = 2; K.naga = []; K.ke = [0, 0, 0]; }, sp: e => e.tw ? 1.5 : .9, // のぼり坂はおそく、くだり坂は速い
  mi: e => { const K = G.mm; if (K.yami < .5 || MMF[e.k].big || e.fl || e.yk) return true; return miAkari().some(([x, y, r]) => Math.hypot(e.x - x, (e.y - y) * 1.3) < r); },
  nusumu: (e, K) => { if (K.gate - miNusu(K) >= 1) { e.tw = 1; e.d = 1; e.st = 0; Snd.play('tsukami', e.x); mmSay(Math.max(96, e.x), e.y - 44, '俵をとられた', 16); } else mmGate(1); },
  shi: (e, K) => { if (!e.tw) return; e.tw = 0; K.modo++; for (let i = 0; i < 5; i++) fx('petal', e.x, e.y - 20, { vx: (R0() - .5) * 2, vy: -1 - R0(), life: 34, c: '#ffe080' }); mmSay(e.x, e.y - 48, '取り返した', 16); Snd.play('item', e.x); addScore(400); },
  nige: () => mmGate(1),
  tick: K => { K.mizu = Math.min(MIMIZU, K.mizu + (K.wt > 0 ? 1 / 840 : 0)); K.naga = K.naga.filter(n => miNaga(n, K)); for (const e of K.foes) if (e.os > 0) { e.x = Math.min(VW + 4, e.x + e.os * .085); e.os--; e.st = 0; } if (K.w > 0 || K.ch0) { if (K.wt > 0 || K.kt >= TSUKI) K.kt++; if (K.kt === TSUKI + 1) { mmSay(192, 62, '月が、雲にかくれる', 16); Snd.play('kaze'); } if (K.kt > TSUKI + KUMO[mmCh(K.w)]) { K.kt = 0; Snd.play('suzu'); } } const y = K.end || K.kt < TSUKI ? 0 : 1; K.yami += clamp(y - K.yami, -.014, .014); }
});
// だいだらぼっち。山ごしに手をのばして、米だわらをつまむ。手をたくさん斬られると、あきらめる
function mmDara(e) {
  const K = G.mm; e.y = MMY[1]; if (e.x > 338) { e.x -= .9; return true; } if (e.s === 'te') { const u = ++e.c; if (u === 1) { Snd.play('moan', e.x); e.h0 = e.hp; } if (u > 40 && u < 190 && !e.ak && u % 38 === 0) for (const q of K.cats) if (!q.away && !q.go && q.l === e.tl && q.x > 190 - u) { q.dir = 1; q.arm = 'slash'; q.at = 15; mmHurt(e, [5, 2.5, 4, 2.5][q.who], q.x + 14); fx('cut', q.x + 14, q.y - 22, { life: 12 }); Snd.play('zan', q.x); if (e.dead) return false; } if (u > 40 && u < 190 && !e.ak && e.h0 - e.hp > 20 * mmTsuyo()) { e.ak = 1; e.c = 190; mmSay(150, MMY[e.tl] - 40, '手をはなした', 18); K.ki = Math.min(MKI, K.ki + 12); Snd.play('oniHoe', e.x); return true; } if (u === 190 && !e.ak) { mmGate(2); e.tw2 = 1; } if (u > 250) { e.s = ''; e.c = 0; e.ak = 0; e.tw2 = 0; } return true; }
  if (e.s === 'ashi') { const u = ++e.c; if (u === 74) { G.shake = 16; Snd.play('slam', e.tx); mmTataku(e.tx, e.tl, 7, 14, 40); for (let i = 0; i < 9; i++) fx('dust', e.tx + (i - 4) * 9, MMY[e.tl], { life: 20 }); } if (u > 140) { e.s = ''; e.c = 0; } return true; }
  if (++e.c > (e.hp < e.max / 2 ? 120 : 190)) { e.n = (e.n || 0) + 1; e.c = 0; if (e.n % 2) { e.s = 'te'; e.ak = 0; e.tl = (e.tl === undefined ? 1 : e.tl + 1 + Math.floor(R0() * 2)) % 3; } else { const T = [...K.cats.filter(q => !q.away && !q.go), ...K.builds], o = T[Math.floor(R0() * T.length)]; if (o) { e.s = 'ashi'; e.tl = o.l; e.tx = o.x; } } } return true;
}
STAGES.push(STAGE13, STAGE14);
Object.assign(MONO, {
  hanabi: ['夏のおわり、川ぞいの石垣で花火の夜がひらく。', '夜空に咲く花は、町の猫みんなの楽しみだ。', 'ところが火の妖怪が、花火の蔵をねらっていた。', '蔵に火がついたら、大変だ。朝まで守りぬけ。'],
  hanabiEnd: ['さいごの妖怪も、夜空を見あげていた。', '「ただ、花火が見たかったのか」', '大きな花が、川の上にいくつも咲いた。', '猫も妖怪も、声をそろえた。「たまやにゃあ」'],
  minori: ['秋。山の棚田は、金色の稲穂でいっぱいだ。', '取れたお米は、坂の上の蔵につんである。', 'その夜、腹をすかせた妖怪が山をおりてきた。', '十二の俵を守れ。取られたら、取り返せ。'],
  minoriEnd: ['朝になると、妖怪たちはしょんぼりすわっていた。', '「山では、木の実がならなかったのだ」', '四匹は、にぎりめしを山ほどこしらえた。', 'となりにすわって食べれば、もう敵ではない。']
});
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a);
  Object.assign(CRY, { hiKesu: () => N(.5, 5200, 1400, .6, 0, .9), hanaUchi: () => { N(.16, 300, 1200, .8, 0, .7); T(700, 2100, .5, 'sine', .28, .06); }, hanaPan: () => { T(120, 40, .5, 'sine', 1); N(.5, 1600, 200, .9, 0, .6); for (let i = 0; i < 9; i++) N(.03, 5200, 3000, .4, .2 + i * .05, 2); } }); Object.assign(LV, { hiKesu: 1.2, hanaUchi: 1.3, hanaPan: 1.6 });
}
