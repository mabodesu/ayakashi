// 特別な幕「屯所を守れ」。エンドロールまで見ると開く。四匹を三つの道に置き、押しよせる妖怪から門を守る。
// ここは動き。絵は hd40_mamoru.js。ほかの幕と違い、猫は勝手に戦い、遊ぶ人は置き場所を決める
const MMY = [92, 130, 168], MMXS = [0, 1, 2, 3, 4, 5].map(c => 96 + c * 44), MMX = c => st.mm.X[c], MMC = 6, MKI = 100; // 道の高さ、升の横の場所、升の数、奥義にいる気
const MMU = { // 置くもの。c=値段
  saku: { n: '柵', c: 15, hp: 26 }, hibachi: { n: '火鉢', c: 25, hp: 1, life: 1700 }, machi: { n: '町の猫', c: 40, hp: 9 }
}, MMK = Object.keys(MMU), mmU = () => st.mm.U || MMU, mmK = () => Object.keys(mmU()), mmY = l => (st.mm.Y || MMY)[l], mmC = () => st.mm.X.length, mmR = () => (st.mm.Y || MMY).length; // 舞台ごとの、置くもの、道の高さ、升の数
const MMN = [ // 四匹の持ち味
  { hp: 14, cd: 40, memo: '強い刀。空の敵にも届く' }, { hp: 9, cd: 118, memo: '焙烙玉。まとめて吹き飛ばす' }, { hp: 30, cd: 46, memo: '打たれ強い。となりを癒やす' }, { hp: 9, cd: 33, memo: '手裏剣を遠くまで投げる' }];
const MMF = { // 妖怪。v=速さ m=落とす小判 k=当たりの強さ fly=柵をこえる z=大きさ h=高さ
  kozo: { hp: 6, v: .34, m: 5, k: 1, s: 200, z: .92, h: 36 }, karakasa: { hp: 9, v: .4, m: 6, k: 1, s: 300, z: .86, h: 44 }, zori: { hp: 3.5, v: .8, m: 4, k: 1, s: 200, z: .95, h: 26 }, chochin: { hp: 6, v: .4, m: 6, k: 1, s: 300, fly: 1, z: .95, h: 34 },
  kappa: { hp: 14, v: .42, m: 8, k: 2, s: 400, z: .88, h: 40 }, ittan: { hp: 9, v: .62, m: 8, k: 1, s: 450, fly: 1, z: .8, h: 30 }, tesso: { hp: 6, v: .74, m: 5, k: 1, s: 300, z: .85, h: 26 }, nuri: { hp: 44, v: .2, m: 16, k: 3, s: 900, z: .66, h: 46 },
  karasu: { hp: 16, v: .55, m: 12, k: 2, s: 700, fly: 1, z: .8, h: 40 }, nekomata: { hp: 24, v: .5, m: 14, k: 3, s: 900, z: .82, h: 42 }, oni: { hp: 250, v: .13, m: 60, k: 0, s: 8000, big: 1, z: 1, h: 120, n: '大入道', gr: 66, go: 'oniHoe' }
};
// 波。[出る時(秒), 妖怪, 数, 間(秒), 道の順]
const MMW = [
  [[0, 'kozo', 3, 4, '102'], [13, 'karakasa', 2, 4, '21']],
  [[0, 'zori', 3, 2.4, '021'], [7, 'chochin', 2, 4, '10'], [14, 'kozo', 4, 2.2, '1202']],
  [[0, 'karakasa', 4, 3, '0212'], [8, 'chochin', 3, 3, '120'], [18, 'kappa', 2, 5, '01'], [22, 'zori', 4, 1.3, '2121']],
  [[0, 'tesso', 6, 1.3, '111022'], [10, 'kappa', 3, 3.4, '201'], [16, 'ittan', 2, 4, '02']],
  [[0, 'nuri', 1, 1, '1'], [5, 'kozo', 5, 1.8, '02020'], [16, 'ittan', 4, 2.4, '1201'], [20, 'karakasa', 4, 2, '0212']],
  [[0, 'zori', 8, .9, '00112201'], [10, 'karasu', 2, 4, '12'], [16, 'kappa', 4, 2.4, '0120'], [22, 'chochin', 4, 2, '2100']],
  [[0, 'nuri', 2, 6, '02'], [4, 'tesso', 8, 1.2, '11021120'], [16, 'karasu', 2, 4, '01'], [22, 'nekomata', 2, 5, '12']],
  [[0, 'ittan', 6, 1.8, '012021'], [9, 'kappa', 5, 2, '21010'], [18, 'nekomata', 2, 4, '02'], [24, 'zori', 8, .8, '12012012']],
  [[0, 'nuri', 3, 4, '120'], [6, 'karasu', 4, 3, '0212'], [16, 'nekomata', 3, 3.4, '102'], [22, 'tesso', 8, .9, '02110221']],
  [[3, 'oni', 1, 1, '1'], [12, 'kozo', 6, 3, '021102'], [20, 'chochin', 5, 4, '20102'], [34, 'zori', 8, 2, '01220110'], [50, 'kappa', 4, 5, '0212'], [66, 'tesso', 10, 2.4, '0120120120'], [92, 'karakasa', 12, 4, '012012012012']]
], MMCH = [0, 3, 7], MMREST = 480; // 宵、夜中、明け方の始まりの波と、波の間の休み
const mmTomo = () => { try { return !!Ura.win || !!localStorage.getItem('ayakashi-il-ura-win'); } catch (e) { return !!Ura.win; } };
const mmTsuyo = () => st.mm.tsuyo[mmCh(G.mm.w)] * Math.max(.6, 1 - G.mm.ama * .1);
const mmCh = w => w >= 7 ? 2 : w >= 3 ? 1 : 0;
// 舞台を一つ作る。mm に舞台ごとの違いを書く。X=升の横の場所 gx=守るものの場所 gr=そこに手がとどく近さ two=左右から来る
const mmStage = (o, mm) => ({
  num: '特別な幕', bossBgm: 'boss10', w: 384, bossX: 1e6, pits: [], platforms: [], tofu: [], coins: [], barrels: [], spawns: [], waves: [], haz: [], climbs: [], houses: [], neko: [], captives: [], fue: [], jizo: [1e5, 2e5], ...o, zones: o.zones.map((n, i) => [i * 1e5, n]),
  mm: { X: MMXS, gx: 62, gr: 12, at: [[1, 2], [0, 1], [2, 1], [1, 0]], money: [60, 170, 300], tsuyo: [1.1, 1.36, 1.7], rest: MMREST, ...mm },
  ex: { start: () => { G.mm = null; mmStart(0); }, from: i => { G.falls = 1; G.hurts = 1; for (let j = 0; j < i; j++) G.jz[j] = 1; mmStart(i); }, targets: () => [], world() {}, wall() {}, music: [o.bgm, 'boss10', 'mono'], step: (k, hit) => mmStep(k, hit), tap: (x, y) => mmTap(x, y), again: () => mmStart(G.mm.ch0), bgm: () => G.mm && G.mm.foes.some(e => MMF[e.k].big) ? 'boss10' : o.bgm,
    rows: s => [[mm.saved, Math.ceil(G.mm.gate) + '/' + G.mm.gmax], ['倒した妖怪', G.kills + '体'], ['集めた小判', G.mm.got + '枚'], ['かかった時間', s], [mm.lost, G.falls + '回'], ['この幕の得点', G.score - G.base]] }
});
const STAGE10 = mmStage({ name: '屯所を守れ', bgm: 'stage10', boss: 'oni', bossName: '大入道', mk: 'mamoru', zones: ['宵の守り', '夜中の守り', '明け方の守り'] }, { W: MMW, end: 'mamoruEnd', gate: '門', abu: '門があぶない', saved: '守りぬいた門', lost: '門を破られた回数' });
STAGES.push(STAGE10);

function mmStart(ch) {
  const w = MMCH[ch], L = [G.pl.who, ...[0, 1, 2, 3].filter(i => i !== G.pl.who)], o = G.mm, at = st.mm.at; G.en = []; G.es = []; G.shots = []; G.fx = [];
  G.mm = { t: 0, ch0: ch, w, wt: -st.mm.rest - (ch ? 0 : 240), q: [], foes: [], zn: '', shots: [], builds: [], ama: ch === (o && o.ch0) && o.gate <= 0 ? o.ama + 1 : 0, /* 同じ所で破られるたびに、少しやさしくなる */ money: st.mm.money[ch], got: o ? o.got : 0, gate: 12, gmax: 12, gh: 0, ki: 0, sel: -1, last: G.pl.who, pal: '', cur: [1, 2], kb: 0, tip: { mv: 0, bu: 0, ou: 0 }, ou: null, no: 0, help: [], dawn: w / 10, end: 0, rep: 0,
    cats: [0, 1, 2, 3].map(who => { const [l, c] = at[L.indexOf(who)]; return { who, l, c, x: MMX(c), y: mmY(l), hp: MMN[who].hp, max: MMN[who].hp, cd: 20 + who * 9, arm: 'none', at: 0, leg: 'idle', anim: 0, dir: mmOut(MMX(c)), away: 0, hit: 0, go: 0, fr: 0 }; }) }; if (st.mm.init) st.mm.init(G.mm); G.mm.money += G.mm.ama * 40;
  Object.assign(G.pl, { x: -600, y: GY, dead: 0, hp: G.pl.C.hp, inv: 0 }); G.cam = 0; G.boss = null; mmCard();
}
const mmH = x => st.mm.h ? st.mm.h(x) : 0, mmTaka = q => st.mm.taka ? st.mm.taka(q.l, q.c) : 1; // 坂の高さ(絵のずれ)と、高い所にいる猫の強さ
const mmOut = x => st.mm.two && x < st.mm.gx ? -1 : 1; // 守るものから見て、外の向き
const mmCard = () => { const K = G.mm; K.zn = st.zones[mmCh(K.w)][1]; };
const mmCat = (l, c) => G.mm.cats.find(q => !q.away && q.l === l && q.c === c), mmB = (l, c) => G.mm.builds.find(b => !b.off && b.l === l && b.c === c), mmFY = e => e.y - (MMF[e.k].fly ? 14 : 0), mmSay = (x, y, s, size = 20) => fx('msg', clamp(x, 60, VW - 60), y, { s, vy: -.25, life: 60, size });
const mmIn = (e, l) => MMF[e.k].big || st.mm.Y && Math.abs(e.y - mmY(l)) < 14 || Math.abs(e.y - MMY[l]) < 8; // その道にいるか。大きな相手は、どの道からも届く
function mmHurt(e, d, x = e.x, by = '') { // 妖怪に傷
  const F = MMF[e.k], K = G.mm; if (e.dead) return; if (F.kata && by === 'shu') d *= F.kata; e.hp -= d; e.fl = 5; if (!F.big || R0() < .3) fx('spark', x, mmFY(e) - 16, { vx: (R0() - .5) * 4, vy: -R0() * 3, life: 16 }); if (e.hp > 0) return; e.dead = 1; if (st.mm.shi) st.mm.shi(e, K); G.kills++; K.ki = Math.min(MKI, K.ki + (F.big ? 0 : 3 + F.m * .5)); addScore(F.s); K.money += F.m; K.got += F.m; if (!F.big && !F.at) Zukan.add(e.k);
  fx('msg', e.x, mmFY(e) - F.h * .8, { s: '+' + F.m, vy: -.5, life: 44, size: 15 }); for (let i = 0; i < (F.big ? 30 : 6); i++) fx(i % 2 ? 'wisp' : 'puff', e.x + (R0() - .5) * (F.big ? 70 : 16), mmFY(e) - R0() * F.h, { vy: -.6 - R0(), life: 26 + R0() * 20 }); Snd.play(F.big ? 'boom' : 'die', e.x); if (!F.big && !F.at) Snd.play(e.k + 'Die', e.x);
  if (F.big) { G.shake = 18; K.q = []; for (const o of K.foes) if (!o.dead) mmHurt(o, 999); }
}
function mmFaint(q) { q.away = q.who === 2 ? 620 : 760; q.arm = 'none'; q.at = 0; q.go = 0; mmSay(q.x, q.y - 42, 'にゃー…', 22); Snd.meow('down', q.who); if (G.mm.sel === q.who) G.mm.sel = -1; G.hurts++; }
// 猫を動かす。つかみ直した時は、すぐ向かう
function mmMove(q, l, c) { if (q.away || mmB(l, c) && mmB(l, c).k !== 'hibachi' || st.mm.no && st.mm.no(l, c, 0, q)) { if (st.mm.dame) st.mm.dame(l, c); Snd.play('hazure'); return false; } const o = mmCat(l, c); if (o && o !== q) { [o.l, o.c] = [q.l, q.c]; o.go = 1; } q.l = l; q.c = c; q.go = 1; if (st.mm.kawari) st.mm.kawari(G.mm); G.mm.tip.mv++; Snd.play('jump', MMX(c)); return true; }
function mmBuild(k, l, c) {
  const K = G.mm, U = mmU()[k]; if (K.money < U.c) { mmSay(MMX(c), mmY(l) - 30, '小判が足りない', 16); Snd.play('hazure'); return false; } if (mmB(l, c) || mmCat(l, c) || st.mm.no && st.mm.no(l, c, k)) { if (st.mm.dame) st.mm.dame(l, c); Snd.play('hazure'); return false; }
  K.money -= U.c; K.tip.bu++; K.builds.push({ k, l, c, x: MMX(c), y: mmY(l), hp: U.hp, max: U.hp, t: 0, cd: 40, at: 0, v: (l * 2 + c) % 3 }); for (let i = 0; i < 4; i++) fx('dust', MMX(c) + (i - 1.5) * 8, mmY(l), { life: 14 }); if (st.mm.kawari) st.mm.kawari(K); Snd.play(k === 'machi' ? 'men' : 'land', MMX(c)); return true;
}
function mmNext() { const K = G.mm; if (K.wt < -40 && !K.mv && !G.intro) { const n = Math.floor(-K.wt / 60); K.wt = -40; addScore(n * 100); K.money += n; if (n > 0) mmSay(VW / 2, 90, '早掛かり +' + n + '枚', 18); Snd.play('pick'); } }
function mmOugi(who) {
  const K = G.mm, q = K.cats[who]; if (K.ki < MKI || K.ou || q.away) { Snd.play('hazure'); return; } K.ki = 0; K.tip.ou++; K.ou = { who, t: 0, l: q.l, y: mmY(q.l), x: q.x }; G.ouN++; Snd.play('ougi'); Snd.meow('ougi', who);
}
const OUMAE = 62; // 名乗りの帯が出ている間。まわりは止まる
function mmOuStep() {
  const K = G.mm, o = K.ou, t = ++o.t - OUMAE; if (t < 0) return true; const L = K.foes.filter(e => !e.dead && e.x < VW + 10);
  if (o.who === 0) { if (t % 5 === 0 && t < 70) { const e = L.length ? L[(t / 5) % L.length] : null, x = e ? e.x : 120 + R0() * 220, y = e ? mmFY(e) - 16 : 70 + R0() * 90; fx('cut', x, y, { life: 16, big: t % 10 === 0, flip: t % 15 === 0 }); if (t % 10 === 0) Snd.play('zan', x); for (const e of L) mmHurt(e, MMF[e.k].big ? 1.6 : 1); } }
  else if (o.who === 1) { const x = -40 + t * 7.4; if (t === 1) Snd.play('ryu'); for (const e of L) if (!(e.ou === o) && Math.abs(e.x - x) < 26) { e.ou = o; mmHurt(e, mmIn(e, o.l) ? 26 : 9); fx('splash', e.x, mmFY(e) - 12, { life: 18 }); } }
  else if (o.who === 2) { if (t === 1) { const e = L.filter(e => !MMF[e.k].big || L.length === 1).sort((a, b) => a.x - b.x)[Math.floor(L.length / 2)] || L[0]; o.tx = clamp(e ? e.x : 240, st.mm.two ? 50 : 130, 330); o.ty = e ? e.y : MMY[1]; } if (t === 28) { G.shake = 14; Snd.play('chagama'); for (const e of L) mmHurt(e, Math.hypot(e.x - o.tx, e.y - o.ty) < 120 || MMF[e.k].big ? 18 : 7); for (let i = 0; i < 16; i++) fx('puff', o.tx + (R0() - .5) * 110, o.ty - R0() * 60, { life: 34 }); for (const q of K.cats) if (!q.away) { q.hp = q.max; fx('petal', q.x, q.y - 20, { vy: -1, life: 30, c: '#b0ffb0' }); } else q.away = Math.min(q.away, 30); for (const b of K.builds) if (b.k !== 'hibachi') b.hp = b.max; } }
  else { if (t === 1) Snd.play('kaze'); for (const e of L) { const F = MMF[e.k]; if (t < 56) { if (st.mm.oshi) st.mm.oshi(e); else e.x = F.stay ? e.x : clamp(e.x - e.d * (F.big ? .5 : F.fly ? 4 : 2.8), -6, VW + 6); e.st = 0; if (t % 14 === 0) mmHurt(e, F.fly ? 3 : 1.5); } } }
  if (t > 74) K.ou = null; return false;
}
function mmCatStep(q) {
  const K = G.mm, N = MMN[q.who]; if (q.fr) { q.fr--; q.arm = 'none'; q.at = 0; if (K.builds.some(b => b.k === 'hibachi' && Math.abs(b.l - q.l) < 2 && Math.abs(b.x - q.x) < 50)) q.fr = Math.max(0, q.fr - 6); if (q.hit) q.hit--; return; } if (q.hit) q.hit--; if (q.at > 0 && --q.at === 0) q.arm = 'none'; if (q.cd > 0) q.cd--; q.anim += q.go ? .34 : 0;
  if (q.away) { if (--q.away === 0) { q.hp = q.max; q.x = st.mm.two ? st.mm.gx : 30; q.y = MMY[q.l]; q.go = 1; if (mmB(q.l, q.c) && mmB(q.l, q.c).k !== 'hibachi' || K.cats.some(o => o !== q && !o.away && o.l === q.l && o.c === q.c)) { find: for (let c = 0; c < MMC; c++) for (let l = 0; l < 3; l++) if (!mmB(l, c) && !(st.mm.no && st.mm.no(l, c)) && !K.cats.some(o => o !== q && !o.away && o.l === l && o.c === c)) { q.l = l; q.c = c; break find; } } Snd.meow('revive', q.who); mmSay(Math.max(70, q.x), q.y - 40, '復活にゃあー', 22); } return; }
  const tx = MMX(q.c), ty = MMY[q.l]; if (q.go) { const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy); q.leg = 'run'; if (Math.abs(dx) > 1) q.dir = Math.sign(dx); if (d < 3.4) { q.x = tx; q.y = ty; q.go = 0; q.dir = mmOut(tx); } else { q.x += dx / d * 3.3; q.y += dy / d * 3.3; } return; } q.leg = 'idle';
  const L = K.foes.filter(e => !e.dead && mmIn(e, q.l) && e.x < VW - 4 && e.x > 4 && (!st.mm.mi || st.mm.mi(e))), ds = e => Math.abs(e.x - q.x) - (MMF[e.k].big ? 30 : 0), oro = !L.length && st.mm.oro && q.l < 2 && (q.who === 1 || q.who === 3) ? 1 : 0, near = (oro ? K.foes.filter(e => !e.dead && !MMF[e.k].big && mmIn(e, q.l + 1) && e.x < VW - 4) : L).sort((a, b) => ds(a) - ds(b)), hitB = (r, d, f) => { const H = near.filter(e => ds(e) < r && (f || !MMF[e.k].fly)); if (!H.length) return; q.dir = Math.sign(H[0].x - q.x) || 1; q.arm = 'slash'; q.at = 17; q.cd = N.cd; q.pow = [r, d, f]; Snd.play('slash', q.x); };
  if (q.at === 11 && q.pow && q.arm === 'slash') { const [r, d, f] = q.pow; for (const e of near) if (ds(e) < r + 6 && (f || !MMF[e.k].fly) && (e.x - q.x) * q.dir > -12) { mmHurt(e, d * mmTaka(q)); fx('cut', e.x, mmFY(e) - 16, { life: 12 }); } Snd.play('hit', q.x); q.pow = null; }
  if (q.who === 2 && K.t % 80 === 0) { let n = 0; for (const o of [...K.cats, ...K.builds]) if (o !== q && !o.away && o.k !== 'hibachi' && Math.abs(o.l - q.l) < 2 && Math.abs(o.c - q.c) < 2 && o.hp < o.max) { o.hp = Math.min(o.max, o.hp + 1); n++; fx('petal', o.x, o.y - 24, { vy: -.7, life: 26, c: '#b8ffb0' }); } }
  if (q.cd > 0) return;
  if (q.who === 0) hitB(46, 3.2, 1); else if (q.who === 2) hitB(34, 2, 0);
  else if (near.length && q.who === 3) { const e = near[0]; q.dir = Math.sign(e.x - q.x) || 1; q.arm = 'throw'; q.at = 12; q.cd = N.cd; K.shots.push({ k: 'shu', l: q.l + oro, x: q.x + q.dir * 12, y: q.y - 18, ty: MMY[q.l + oro] - 18, vx: q.dir * 5.4, t: 0, d: 1.15 * mmTaka(q) }); Snd.play('throw', q.x); }
  else if (near.length && q.who === 1) { const e = near.find(e => ds(e) > 20) || near[0], T = 38, x = clamp(e.x + (e.st || MMF[e.k].stay ? 0 : e.d * MMF[e.k].v * T), st.mm.two ? 8 : 70, VW - 8); q.dir = Math.sign(x - q.x) || 1; q.arm = 'bomb'; q.at = 18; q.cd = N.cd; K.shots.push({ k: 'bomb', l: q.l + oro, m: mmTaka(q), y0: q.y - 24, x: q.x + q.dir * 8, y: q.y - 24, x0: q.x + q.dir * 8, x1: x, y1: MMY[q.l + oro] - (MMF[e.k].fly ? 22 : 4), T, t: 0 }); Snd.play('throw', q.x); }
}
function mmShot(s) {
  const K = G.mm; s.t++; if (s.k === 'bomb') { const u = s.t / s.T; s.x = lerp(s.x0, s.x1, u); s.y = lerp(s.y0, s.y1, u) - Math.sin(u * Math.PI) * 42; if (u < 1) return true; for (const e of K.foes) { const d = Math.hypot(e.x - s.x, (e.y - MMY[s.l]) * .8) - (MMF[e.k].big ? 34 : 0); if (!e.dead && d < 46) mmHurt(e, (d < 30 ? 5 : 3) * s.m); } for (let i = 0; i < 5; i++) fx('puff', s.x + (R0() - .5) * 46, s.y - R0() * 20, { life: 24 }); G.shake = Math.max(G.shake, 3); Snd.play('boom', s.x); return false; }
  s.x += s.vx; if (s.ty) s.y += clamp(s.ty - s.y, -4, 4); if (s.g) { s.vy += s.g; s.y += s.vy; } const e = K.foes.find(e => !e.dead && mmIn(e, s.l) && Math.abs(e.x - s.x) < (MMF[e.k].big ? 30 : 11)); if (e) { mmHurt(e, s.d, s.x, s.k); Snd.play('hit', s.x); return false; } return s.x < VW + 10 && s.x > 0 && s.y < MMY[s.l] + 4;
}
function mmFoe(e) {
  const K = G.mm, F = MMF[e.k]; e.t++; if (e.fl) e.fl--; if (e.dead) return false; if (e.ot > 0) { e.ot--; e.y = lerp(MMY[e.l], MMY[e.l - 1], e.ot / 34) - Math.sin(e.ot / 34 * Math.PI) * 14; if (!e.ot) { e.y = MMY[e.l]; fx('dust', e.x, e.y, { life: 14 }); } return true; } if (F.big) return (F.big === 1 ? mmOni : F.big)(e);
  if (F.step) F.step(e, K); for (const b of K.builds) if (b.k === 'hibachi' && !b.off && !F.fly && b.y === e.y && Math.abs(b.x - e.x) < 20) { e.hp -= .052; e.yk = 6; if (e.hp <= 0) { mmHurt(e, 1); return false; } } if (e.yk) e.yk--;
  const ah = x => (x - e.x) * e.d, o = F.fly ? null : K.builds.find(b => b.k !== 'hibachi' && !b.off && b.y === e.y && !(e.hop > 0) && ah(b.x) > -4 && ah(b.x) < 22) || K.cats.find(q => !q.away && !q.go && q.y === e.y && ah(q.x) > -4 && ah(q.x) < 24), gate = !e.tw && ah(st.mm.gx) < st.mm.gr; if (e.tw && e.x > VW + 12) { st.mm.nige(e, K); return false; }
  if (o || gate) { e.st = (e.st || 0) + 1; const P = 62; if (e.st % P === P - 14) e.lunge = 14; if (e.st % P === 0) { if (gate) st.mm.nusumu ? st.mm.nusumu(e, K) : mmGate(F.k); else { o.hp -= F.k; o.hit = 8; Snd.play(o.who === undefined ? 'creak' : 'hurt', o.x); if (o.hp <= 0) { if (o.who !== undefined) mmFaint(o); else mmBreak(o); } } } }
  else { e.st = 0; if (!e.yo) e.x += e.d * F.v * (e.yk ? .8 : 1) * (st.mm.sp ? st.mm.sp(e, K) : 1); } if (e.lunge) e.lunge--; return true;
}
function mmBreak(b) { b.hp = 0; for (let i = 0; i < 8; i++) fx(b.k === 'machi' ? 'puff' : 'wood', b.x + (R0() - .5) * 16, b.y - R0() * 18, { vx: (R0() - .5) * 3, vy: -R0() * 3, life: 26 }); if (b.k === 'machi') mmSay(b.x, b.y - 30, 'にげるにゃ', 16); Snd.play(b.k === 'machi' ? 'hit' : 'kudaku', b.x); }
function mmGate(d) { const K = G.mm; if (K.end) return; K.gate -= d; K.gh = 16; G.hurts++; G.shake = Math.max(G.shake, 6); Snd.play('slam', st.mm.gx); if (K.gate > 0 && K.gate <= 4 && !K.gw) { K.gw = 1; mmSay(st.mm.two ? 192 : 110, 74, st.mm.abu, 22); } if (K.gate <= 0) { K.gate = 0; G.falls++; G.state = 'over'; G.t = 0; } }
function mmTataku(x, l, d, db, r = 50) { const K = G.mm, y = MMY[l]; for (const q of K.cats) if (!q.away && Math.abs(q.y - y) < 9 && Math.abs(q.x - x) < r) { q.hp -= d; q.hit = 12; if (q.hp <= 0) mmFaint(q); } for (const b of K.builds) if (!b.off && b.y === y && Math.abs(b.x - x) < r) { b.hp -= db; if (b.hp <= 0) mmBreak(b); } }
function mmOni(e) { // 大入道。ゆっくり歩き、ときどき道をひとつ選んで、上から手のひらを落とす
  const K = G.mm; if (e.s === 'te') { const u = ++e.c; if (u === 1) Snd.play('oniHoe', e.x); if (u === 74) { G.shake = 14; Snd.play('slam', e.tx); mmTataku(e.tx, e.tl, 8, 14); for (let i = 0; i < 9; i++) fx('dust', e.tx + (i - 4) * 11, MMY[e.tl], { life: 20 }); } if (u > 150) { e.s = ''; e.c = 0; } return true; }
  if (e.x < st.mm.gx + 66) { e.st = (e.st || 0) + 1; if (e.st % 90 === 0) mmGate(3); } else e.x -= MMF.oni.v * (e.x > 340 ? 3 : 1); if (++e.c > 250 && e.x < 350) { const T = [...K.cats.filter(q => !q.away && q.x < e.x - 30), ...K.builds.filter(b => b.x < e.x - 30)], o = T[Math.floor(R0() * T.length)]; if (o) { e.s = 'te'; e.c = 0; e.tl = o.l; e.tx = MMX(o.c); } } return true;
}
function mmHelp(h) { // 裏の幕の二匹の助太刀。桜島は刀、萩は鉄砲
  const K = G.mm; h.t++; if (h.x < h.tx) { h.x += 3; h.leg = 'run'; h.anim += .3; return; } h.leg = 'idle'; if (h.at > 0 && --h.at === 0) h.arm = 'none'; if (h.kick) h.kick--; const L = K.foes.filter(e => !e.dead && mmIn(e, h.l) && e.x < VW).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)), e = L[0], d = e && Math.abs(e.x - h.x) - (MMF[e.k].big ? 30 : 0); if (--h.cd > 0 || !e) return;
  if (h.w === 0 && d < 54) { h.cd = 62; h.arm = 'slash'; h.at = 17; h.dir = Math.sign(e.x - h.x) || 1; for (const e of L) if (Math.abs(e.x - h.x) < 84) { mmHurt(e, 6); fx('cut', e.x, mmFY(e) - 16, { life: 14, big: 1 }); } Snd.play('uraTachi', h.x); } else if (h.w === 1) { h.cd = 84; h.kick = 8; h.dir = Math.sign(e.x - h.x) || 1; mmHurt(e, 5); fx('cut', e.x, mmFY(e) - 16, { life: 12 }); h.aim = [e.x, mmFY(e) - 16]; Snd.play('uraJu', h.x); }
}
function mmWave() {
  const K = G.mm; if (K.wt < 0) { if (++K.wt < 0) return; K.q = []; for (const [t, k, n, gap, l, sd = 'R'] of st.mm.W[K.w]) for (let i = 0; i < n; i++) K.q.push({ at: Math.round((t + i * gap) * 60), k, l: +l[i % l.length], d: sd[i % sd.length] === 'L' ? 1 : -1 }); K.wmax = K.q.length; if (K.w === st.mm.W.length - 1 && !st.mm.two && !st.mm.Y && mmTomo() && !K.help.length) { K.help = [{ w: 0, l: 0, tx: MMX(2) + 22 }, { w: 1, l: 2, tx: MMX(1) + 22 }].map(h => ({ ...h, x: -20, y: MMY[h.l], t: 0, arm: 'none', at: 0, leg: 'run', anim: 0, dir: 1, cd: 30 })); G.card = { s: '助太刀、参上', y: 70, t: 0 }; } Snd.play('hyu'); return; }
  K.wt++; K.q = K.q.filter(q => { if (q.at > K.wt) return true; const F = MMF[q.k]; K.foes.push({ k: q.k, l: q.l, d: q.d, x: q.d > 0 ? -14 : VW + (F.big ? 60 : 14), y: MMY[q.l], hp: MMF[q.k].hp * mmTsuyo(), max: MMF[q.k].hp * mmTsuyo(), t: R0() * 60 | 0, c: 0, s: '' }); if (st.mm.umare) st.mm.umare(K.foes[K.foes.length - 1], K); if (F.big) { Snd.play(F.go); G.shake = 12; } return false; });
  if (!K.q.length && !K.foes.length) { if (K.w === st.mm.W.length - 1) { K.end = 1; return; } const a = mmCh(K.w); K.w++; K.wt = -st.mm.rest; K.money += 12 + K.w * 2; for (const q of K.cats) if (!q.away) q.hp = Math.min(q.max, q.hp + q.max * .35); addScore(500); if (st.mm.next) st.mm.next(K); if (mmCh(K.w) !== a) { K.ch0 = a + 1; G.jz[a] = 1; Tsuzuki.put(a); K.gate = Math.min(K.gmax, K.gate + 4); K.wt -= 120; mmCard(); Snd.play('suzu'); } else Snd.play('item'); }
}
function mmStep(k, hit) {
  const K = G.mm; if (K.zn && G.intro < 1) { G.zname = { s: K.zn, t: 0 }; K.zn = ''; } if (G.zname && ++G.zname.t > 150) G.zname = null; if (G.card && ++G.card.t > 130) G.card = null; if (G.intro && --G.intro === CALL) Snd.announce('start'); G.time++; K.t++; if (G.stop) G.stop = 0;
  if (!K.ou) mmKeys(k, hit); if (K.gh) K.gh--; K.dawn += ((K.w + clamp(K.wt / 1500, 0, 1)) / st.mm.W.length - K.dawn) * .01; if (K.ou && mmOuStep()) return; if (G.intro > 60) { stepFx(); return; }
  if (K.end) { if (++K.end === 2) { Snd.play('donden'); } if (K.end === 110) { addScore(Math.ceil(K.gate) * 4000 + Math.min(K.money, 600) * 50); const v = () => stageClear(); st.mm.end ? (monoOpen(st.mm.end, v), G.state === 'mono' || v()) : v(); } } else { mmWave(); if (st.mm.tick) st.mm.tick(K); }
  for (const q of K.cats) (st.mm.neko || mmCatStep)(q); if (st.mm.oki) st.mm.oki(K); else for (const b of K.builds) { b.t++; if (b.hit) b.hit--; if (b.at) b.at--; if (b.k === 'hibachi' && b.t > MMU.hibachi.life) b.hp = 0; if (b.k === 'machi' && !b.off && --b.cd <= 0) { const e = K.foes.filter(e => !e.dead && mmIn(e, b.l) && (e.x - b.x) * mmOut(b.x) > 0 && e.x < VW && e.x > 0 && (!st.mm.mi || st.mm.mi(e))).sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0]; if (e) { b.cd = 76; b.at = 16; K.shots.push({ k: 'ishi', l: b.l, x: b.x + 6 * mmOut(b.x), y: b.y - 22, vx: 4 * mmOut(b.x), vy: -1, g: .03, t: 0, d: 1.3 }); Snd.play('nage', b.x); } } }
  K.builds = K.builds.filter(b => b.hp > 0); K.shots = K.shots.filter(st.mm.tama || mmShot); K.foes = K.foes.filter(st.mm.aruku || mmFoe); for (const h of K.help) mmHelp(h); stepFx(); if (st.mm.h) for (const f of G.fx) if (!f.hk) { f.hk = 1; f.y -= mmH(f.x); } if (K.ki >= MKI && !K.full) { K.full = 1; Snd.play('kiFull'); } if (K.ki < MKI) K.full = 0;
}
/* ---------- 操作 ---------- 画面は1本の指で、猫や札にふれてから升にふれる */
const MMP = { y: 188, h: 27, card: i => 4 + i * 54, cw: 51, cat: i => 168 + i * 36, kw: 34, ou: [314, 66] }, MMSK = { x: 306, y: 36, w: 72, h: 22 };
function mmCell(l, c) { const K = G.mm, q = mmCat(l, c); K.cur = [l, c]; if (c < 0) return st.mm.ute(l); if (st.mm.hazusu && !K.pal && K.sel < 0 && mmB(l, c)) return st.mm.hazusu(mmB(l, c), K); if (K.pal) { if (mmBuild(K.pal, l, c)) { if (K.money < mmU()[K.pal].c) K.pal = ''; } else if (q) { K.pal = ''; K.sel = q.who; K.last = q.who; } return; } if (q && (K.sel < 0 || K.sel === q.who || !K.kb)) { K.sel = K.sel === q.who ? -1 : q.who; if (K.sel >= 0) K.last = q.who; Snd.play('pick'); return; } if (K.sel >= 0 && mmMove(K.cats[K.sel], l, c)) K.sel = -1; }
const mmPal = k => { const K = G.mm; K.pal = K.pal === k ? '' : k; K.sel = -1; Snd.play('pick'); }, mmPick = i => { const K = G.mm, q = K.cats[i]; if (q.away) return Snd.play('hazure'); K.pal = ''; K.sel = K.sel === i ? -1 : i; K.last = i; Snd.play('pick'); };
function mmTap(x, y) {
  const K = G.mm; K.kb = 0; if (x > 350 && y < 30) { G.state = 'pause'; return; } if (K.ou) return; if (K.wt < -40 && !K.mv && !G.intro && x > MMSK.x - 4 && x < MMSK.x + MMSK.w + 4 && y > MMSK.y - 3 && y < MMSK.y + MMSK.h + 3) return mmNext();
  if (y >= MMP.y - 2) { for (let i = 0; i < 3; i++) if (x >= MMP.card(i) && x < MMP.card(i) + 54) return mmPal(mmK()[i]); for (let i = 0; i < 4; i++) if (x >= MMP.cat(i) && x < MMP.cat(i) + 36) return mmPick(i); if (x >= MMP.ou[0]) mmOugi(K.last); return; }
  if (st.mm.Y) { const c = st.mm.X.findIndex(X => Math.abs(X - x) <= st.mm.cw / 2), l = st.mm.Y.findIndex(Y => Y + 5 > y && Y + 5 - y <= st.mm.ch); if (c >= 0 && l >= 0) mmCell(l, c); else { K.sel = -1; K.pal = ''; } return; } y += y < MMP.y - 2 ? mmH(x) : 0; if (st.mm.ute && x < 74 && y > 54) return st.mm.ute(clamp(Math.round((y + 9 - MMY[0]) / 38), 0, 2)); const c = st.mm.X.findIndex(X => Math.abs(X - x) <= 22), l = clamp(Math.round((y + 15 - MMY[0]) / 38), 0, 2); if (y > 48 && c >= 0 && c < MMC) mmCell(l, c); else { K.sel = -1; K.pal = ''; }
}
function mmKeys(k, hit) {
  const K = G.mm, dir = ['left', 'right', 'up', 'down'], any = dir.some(d => k[d]); K.rep = any ? K.rep + 1 : 0; const on = d => hit(d) || k[d] && K.rep > 16 && K.rep % 5 === 0; for (const [d, i, v, m] of [['left', 1, -1, mmC()], ['right', 1, 1, mmC()], ['up', 0, -1, mmR()], ['down', 0, 1, mmR()]]) if (on(d)) { K.cur[i] = clamp(K.cur[i] + v, i && st.mm.ute ? -1 : 0, m - 1); K.kb = 1; }
  if (hit('fire')) { K.kb = 1; mmCell(...K.cur); } if (hit('jump')) { K.kb = 1; const i = mmK().indexOf(K.pal); K.pal = i === 2 ? '' : mmK()[i + 1]; K.sel = -1; Snd.play('pick'); } if (hit('bomb')) { K.kb = 1; if (K.sel >= 0 || K.pal) { K.sel = -1; K.pal = ''; } else mmNext(); } if (hit('sp')) mmOugi(K.last);
}
MONO.mamoru = ['おだやかな日がつづいた、ある晩のこと。', '行き場をなくした妖怪が、屯所をめざしていた。', '町の猫は、みな屯所に逃げこんでいる。', '四匹で力を合わせ、朝まで門を守りぬけ。'];
MONO.mamoruEnd = ['朝日がのぼり、妖怪たちは山へ帰っていった。', '門には傷がついたが、だれも欠けていない。', '「腹がへったにゃあ」', '屯所の庭に、みそ汁のいい匂いがした。'];
