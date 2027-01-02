// 第七幕の罠。下の階は小さな仕掛け、上の階ほど大仕掛けになる。絵は hd43_wana.js
// 針の畳 hari、槍天井 yari、矢の面 ya、大鎌の振り子 kama、階段の大まり mari、火を吹く獅子 shishi、火の車 hiwa、吊り天井 tenjo、追ってくる大火車 oni、鏡の部屋 kagami、大からくり kara
{
  // 平らな所に、長さを足す
  const ins = (n, at, len) => { const F = YUF[n], q = s => s > at ? s + len : s; F.h = F.h.map(([s, y]) => [q(s), y]); F.w += len; for (const k of ['b', 'f', 'l']) F[k] = F[k].map(q); F.cap = q(F.cap); F.fish = q(F.fish); F.coin = F.coin.map(([s, c]) => [q(s), c]); if (F.fue) F.fue = q(F.fue); };
  ins(1, 870, 160); ins(1, 1090, 200); YUF[1].b.pop(); ins(2, 1120, 330); ins(3, 60, 190); ins(3, 890, 190); ins(3, 1595, 1010); YUF[3].b.pop();
  Object.assign(YUF[4], { w: 2600, h: [[0, 0], [110, 0], [222, 56], [2600, 56]], b: [], g: ['kK', 'aK', 'kkKK', 'nA', 'kaK'], gs: [90, 220, 1900, 1990, 2080], fish: 1400, coin: [[116, 7], [500, 5], [660, 5], [820, 5], [960, 5], [1110, 5], [1930, 8]] });
  YUF[0].wana = [['hari', 330], ['hari', 452], ['yari', 930], ['sasoi', 566], ['hari', 1110]];
  YUF[1].wana = [['ya', 210], ['kama', 560], ['sasoi', 940, 1], ['kama', 1100], ['kama', 1290, 150], ['ya', 1405]];
  YUF[2].wana = [['mari', 333, 497], ['kama', 560], ['mari', 819, 983], ['sasoi', 1034, 2], ['shishi', 1215], ['kama', 1310], ['kama', 1458, 175], ['mari', 1559, 1687]];
  YUF[3].wana = [['hiwa', 160], ['sasoi', 350, 1], ['shishi', 620], ['hiwa', 985], ['kagami', 1600], ['hiwa', 2665], ['tenjo', 2062]];
  YUF[4].wana = [['oni', 330, 1330], ['kara', 1470]];
}
const WTIP = { hari: '針の畳は、引っこんだ間に渡る', yari: '天井の槍は、上がった順に追いかける', ya: '低い矢は跳び、高い矢はしゃがむ', kama: '大鎌が通りすぎたら、くぐる', mari: '転がる大まりは、跳びこえる', shishi: '獅子の火は、しゃがんでよける', hiwa: '火の車は、腕の後ろについて抜ける', tenjo: '天井が落ちる前に、青い灯のくぼみへ', oni: '大火車だ、前へ走れ', kagami: 'にせの姿が映る鏡を、見破って斬れ', sasoi: '誘いに乗るか、通りすぎるか。影をよく見て', kara: '落ちた手を斬って、からくりをこわせ' };
const TEN = [0, 130, 260, 390, 520], TENH = 118, ONR = 60, HOFF = [532, 692, 852, 992, 1142], KARN = 5; // 吊り天井のくぼみ、大火車の半径、床の火、からくりの手をこわす回数の上限
function wanaIn() {
  const Y = G.yu, F = Y.F; Y.wt = 0; Y.wz = 0; Y.wlo = null; Y.wtip = null; Y.wseen = Y.wseen || {};
  Y.wana = (F.wana || []).map(([k, s, a]) => ({ k, s, a: a || 0, x: yuX(s), g: yuG(yuX(s)), t: 0, s_: 0, on: 0 })); const f = [null, 1560, 1540, 2010, 1890][Y.n]; if (f) drop(yuX(f), yuG(yuX(f)) - 10, 'fish');
}
// 罠に当たる。妖怪も同じ罠にかかる
function wanaHit(b) {
  const Y = G.yu, p = G.pl; if (!p.dead && p.inv <= 0 && hitBox(pbox(), b)) { for (const e of G.en) if (e.type === 'kosode' && e.s === 1) { e.s = 2; e.k = 0; } hurt(); Y.wh = 1; }
  for (const e of [...G.en]) if (!FOES[e.type].mid && e.type !== 'byobu' && !(e.type === 'kosode' && e.s === 1) && hitBox(b, ebox(e))) killE(e);
}
const wanaPass = (s, v) => { const Y = G.yu, p = G.pl, q = Y.wh ? v / 4 : v; addScore(q); fx('msg', p.x, p.y - 62, { s: (Y.wh ? s : '無傷で' + s) + ' +' + q * G.mul, vy: -.25, life: 100, size: 19 }); Snd.play('wanaNuke', p.x); };
const kamaA = o => Math.sin((G.yu.wt + o.a) / 260 * TAU) * 1.4, kamaXY = o => { const a = kamaA(o); return [o.x + Math.sin(a) * 104, o.g - 120 + Math.cos(a) * 104]; };
const hiwaA = (o, i) => o.x0 + G.yu.F.d * -G.yu.wt / 320 * TAU + i * TAU / 3;
const tenY = o => { if (!o.on) return 0; const t = o.t % 160; return t < 54 ? t / 54 * 12 : t < 62 ? 12 + (TENH - 12) * ((t - 54) / 8) ** 2 : t < 96 ? TENH : TENH * (1 - (t - 96) / 64); }; // 天井がどれだけ下りたか
const WANA = {
  // 乗ると音をたて、少しして針が出る。だれも乗らなくても、ときどき出る
  hari(o, s) { const c = (G.yu.wt + o.s) % 150; o.q = c < 78 ? 0 : c < 104 ? 1 : 2; o.c = c; if (c === 78) Snd.play('tatami', o.x); if (c === 104) Snd.play('hariDe', o.x); if (o.q === 2 && c < 146) wanaHit({ x: o.x - 30, y: o.g - 15, w: 60, h: 17 }); },
  yari(o) { for (let i = 0; i < 5; i++) { const t = ((G.yu.wt - i * 16) % 150 + 150) % 150; if (t === 24) Snd.play('yariTsuki', o.x); if (t > 26 && t < 58) wanaHit({ x: yuX(o.s + i * 24) - 4, y: o.g - 130, w: 8, h: 128 }); } },
  // 踏み板を踏むと、先の壁の面が、矢を三本放つ。高さは目の光る位置で分かる
  ya(o, s) { const p = G.pl; o.mx = yuX(o.s + 168); if (!o.on) { if (p.on && Math.abs(s - o.s) < 15 && !p.dead) { o.on = 1; o.t = 0; o.pt = [[1, 0, 1], [0, 1, 1], [1, 1, 0], [0, 1, 0]][R0() * 4 | 0]; Snd.play('ita', o.x); } return; }
    o.t++; for (let i = 0; i < 3; i++) { const u = 46 + i * 44; if (o.t === u - 24) { o.lo = o.pt[i]; Snd.play(o.lo ? 'menLo' : 'menHi', o.mx); } if (o.t === u) { G.es.push({ k: 'yaban', cut: 1, x: o.mx - G.yu.F.d * 8, y: o.g - (o.lo ? 8 : 28), vx: -G.yu.F.d * 2.6, vy: 0, t: 0 }); Snd.play('yaTobu', o.mx); } } if (o.t > 420) o.on = 0; },
  kama(o) { const a = kamaA(o), b = Math.sign(a); if (b !== o.b) { o.b = b; Snd.play('kamaFuri', o.x); } const [x, y] = kamaXY(o); wanaHit({ x: x - 11, y: y - 9, w: 22, h: 17 }); },
  mari(o, s) { const Y = G.yu, F = Y.F; if (s < o.s - 70 || s > o.a - 6 || G.pl.dead) return; if (o.t-- <= 0) { o.t = 168; const q = Math.max(o.a + 24, F.d > 0 ? G.cam + VW + 20 : F.w - G.cam + 20); G.es.push({ k: 'omari', x: yuX(Math.min(q, o.a + 210)), y: 0, vx: 0, vy: 0, t: 0, keep: 1, v: -F.d * 2, e: o.s - 120 }); Snd.play('mariKuru', yuX(o.a)); } },
  shishi(o) { const c = (G.yu.wt + o.s) % 176, d = G.yu.F.d; o.c = c; if (c === 60) Snd.play('shishiHoe', o.x); if (c >= 96 && c < 158) { if (c % 14 === 0) Snd.play('hifuki', o.x); const w = Math.min(118, (c - 96) * 9); wanaHit({ x: d > 0 ? o.x - 14 - w : o.x + 14, y: o.g - 47, w, h: 22 }); } },
  hiwa(o) { if (o.x0 === undefined) o.x0 = o.s; for (let i = 0; i < 3; i++) for (const r of [30, 43, 56]) { const a = hiwaA(o, i); wanaHit({ x: o.x + Math.cos(a) * r - 5, y: o.g - 60 + Math.sin(a) * r - 5, w: 10, h: 10 }); } if (G.yu.wt % 54 === 0) Snd.play('hiMawaru', o.x); },
  tenjo(o, s) {
    const Y = G.yu, p = G.pl, L = TEN[TEN.length - 1]; o.in = s > o.s - 30 && s < o.s + L + 30; if (!o.on) { if (s > o.s - 24 && s < o.s + 60 && !p.dead) { o.on = 1; o.t = 20; Y.wh = 0; Snd.play('ita', p.x); } return; }
    o.t++; const t = o.t % 160, y = tenY(o), q = s - o.s; if (t === 4 && o.in) Snd.play('tenGoto', p.x); if (t < 54 && o.in) G.shake = Math.max(G.shake, 1); if (t === 62) { if (s > o.s - 260 && s < o.s + L + 260) { G.shake = 15; Snd.play('tenOchi', p.x); Snd.play('slam'); } for (let i = 0; i < 16; i++) fx('dust', yuX(o.s + 20 + R0() * (L - 40)), o.g, { life: 20, vx: (R0() - .5) * 2 }); }
    if (y > TENH - 46) { const nn = TEN.reduce((a, b) => Math.abs(b - q) < Math.abs(a - q) ? b : a), safe = e => TEN.some(n => Math.abs(e - n) < 25) || e < 0 || e > L; if (q > -30 && q < L + 30 && !p.dead) { if (!safe(q) && y > TENH - 30) { p.inv = 0; for (const e of G.en) if (e.s === 1 && e.type === 'kosode') { e.s = 2; e.k = 0; } hurt(); Y.wh = 1; p.vx = 0; p.vy = 0; p.hurt = p.dead ? 0 : 24; } if (!p.dead && (q > 0 && q < L || Math.abs(q - nn) < 22)) { const c = o.s + nn, lo = nn === 0 ? -1e4 : c - 17, hi = nn === L ? 1e5 : c + 17; p.x = yuX(clamp(s, lo, hi)); p.y = Math.min(p.y, yuG(p.x)); } } for (const e of [...G.en]) if (!FOES[e.type].mid && !safe(yuS(e.x) - o.s) && y > TENH - 26 && e.s !== undefined && !(e.type === 'kosode' && e.s === 1)) killE(e); }
    if (!o.done && q > L + 8 && p.on) { o.done = 1; wanaPass('吊り天井を抜けた', 2000); } if (q > L + 420) o.on = 0;
  },
  // 追ってくる大火車。最後の大扉に当たって砕ける
  oni(o, s) {
    const Y = G.yu, p = G.pl, F = Y.F; if (!o.on) { if (s > o.s && !p.dead) { o.on = 1; o.t = 0; o.w = s - 330; Y.wh = 0; Y.pop = []; showCard('大火車'); Snd.play('kurumaKita', p.x); } return; }
    if (o.on === 1) { Y.wz = 1; o.t++; const gap = s - o.w; if (p.dead) o.w = Math.min(o.w, s - 150); else { const v = o.back > 0 ? (o.back--, .1) : o.t < 50 ? 2.4 : gap > 190 ? 2.25 : gap > 125 ? 1.62 : 1.28; o.w += p.inv > 130 ? 0 : v; } if (o.t % 9 === 0) { G.shake = Math.max(G.shake, 2); Snd.play('goro', yuX(o.w)); }
      const wx = yuX(o.w), g0 = yuG(wx); for (const e of [...G.en]) if (!FOES[e.type].mid && Math.abs(e.x - wx) < ONR) { if (e.type === 'kosode' && e.s === 1) { e.s = 2; } killE(e); }
      if (!p.dead && s - o.w < 50) { if (p.inv <= 0) { wanaHit({ x: wx - 52, y: g0 - 120, w: 104, h: 122 }); } o.back = 46; o.w = Math.min(o.w, s - 84); }
      for (const h of HOFF) if (Math.abs(h - s) < 30) wanaHit({ x: yuX(h) - 11, y: yuG(yuX(h)) - 13, w: 22, h: 14 });
      if (s > o.a + 30 && p.on && !p.dead) { o.on = 2; o.t = 0; Y.wlo = o.a + 16; Snd.play('tobiraOchi', yuX(o.a)); wanaPass('大火車から逃げきった', 3000); } }
    else if (o.on === 2) { o.t++; if (o.w < o.a - ONR) { o.w += Math.min(9, 3 + o.t * .2); if (o.w >= o.a - ONR) { o.w = o.a - ONR; G.shake = 20; Snd.play('boom'); Snd.play('cartBreak'); const x = yuX(o.a - 30); for (let i = 0; i < 6; i++) boom(x + (R0() - .5) * 70, yuG(x) - 20 - R0() * 80, 2); for (let i = 0; i < 9; i++) G.coins.push({ x: yuX(o.a + 24 + i * 9), y: yuG(x) - 70, vy: -2 - R0() * 3, loose: 1 }); G.coinAll += 9; o.on = 3; Y.wz = 0; } } } },
  // 大からくり。大きな手を落とし、床を払う。落ちた手を斬ると、歯車がはずれて止まる
  kara(o, s) {
    const Y = G.yu, p = G.pl, F = Y.F, c = F.d > 0 ? o.s : F.w - o.s - VW; if (!o.on) { if (s > o.s + 130 && !p.dead) { o.on = 1; o.t = 0; o.hp = 54; o.n = 0; o.up = 0; Y.lock = [c, c + VW]; Y.wz = 1; Y.wh = 0; for (const e of G.en) e.hp = 0; G.en = []; Y.pop = []; showCard('大からくり'); Snd.play('karaDeru', p.x); } return; }
    if (o.hitT) o.hitT--; if (o.on === 1) { o.up = Math.min(1, o.up + 1 / 70); if (++o.t > 90) { o.on = 2; o.t = 0; o.m = 0; o.hx = p.x; o.hs = 1; } if (o.t % 16 === 0) Snd.play('haguruma', p.x); return; }
    const g0 = yuG(c + VW / 2); if (o.on === 2) {
      o.t++; if (o.m === 0) { // 落とす
        if (o.t < 44) { o.hx += clamp(p.x - o.hx, -2.6, 2.6); o.hy = 96; } else if (o.t < 66) o.hy = 96 + (o.t - 44) * .5; else if (o.t < 73) { o.hy = Math.max(0, 107 - (o.t - 66) * 18); wanaHit({ x: o.hx - 27, y: g0 - o.hy - 44, w: 54, h: 44 }); } else if (o.t === 73) { o.hy = 0; G.shake = 13; Snd.play('tenOchi', o.hx); Snd.play('slam'); for (let i = 0; i < 9; i++) fx('dust', o.hx + (R0() - .5) * 70, g0, { life: 20 }); } else if (o.t > 150) { o.hy += 3; if (o.hy > 96) { o.n++; o.t = 0; o.hs = -o.hs; if (o.n % 3 === 2) { o.m = 1; o.sd = p.x < c + VW / 2 ? 1 : -1; o.hx = c + VW / 2 + o.sd * (VW / 2 + 40); } } } if (o.t === 20) Snd.play('haguruma', o.hx);
      } else { o.hy = 0; if (o.t === 2) Snd.play('karaHarau', o.hx); if (o.t > 42) { o.hx -= o.sd * 2.9; wanaHit({ x: o.hx - 20, y: g0 - 25, w: 40, h: 25 }); if (o.t % 8 === 0) fx('dust', o.hx, g0, { life: 14 }); } if (Math.abs(o.hx - (c + VW / 2)) > VW / 2 + 46 && o.t > 60) { o.n++; o.m = 0; o.t = 0; o.hx = p.x; o.hy = 96; } }
      if (o.n >= 12 && o.hp > 0) o.hp = 0; if (o.hp <= 0) { o.on = 3; o.t = 0; Snd.play('karaKowa', p.x); wanaPass('大からくりを止めた', 3000); }
    } else if (o.on === 3) { o.t++; if (o.t < 110 && o.t % 11 === 0) { const x = c + 70 + R0() * (VW - 140); boom(x, g0 - 50 - R0() * 90, 2); Snd.play('boom'); G.shake = 9; } if (o.t === 60) { Y.lock = null; Y.wz = 0; Y.wlo = null; } if (o.t > 150) o.on = 4; } }
};
const karaT = () => { const Y = G.yu, o = Y.wana && Y.wana.find(o => o.k === 'kara'); return !o || o.on !== 2 || o.m || o.t < 70 || o.t > 152 ? [] : [{ ref: o, box: { x: o.hx - 30, y: o.g - 46, w: 60, h: 46 }, hit: d => { o.hp -= Math.min(d, 8); o.hitT = 6; kiUp(d * .3); addScore(20); Snd.play('tobiraHit', o.hx); for (let i = 0; i < 4; i++) fx('wood', o.hx, o.g - 30, { vx: (R0() - .5) * 5, vy: -R0() * 4, life: 24 }); } }]; };
// 美しい猫の誘い。上を押すと誘いに乗る。たいていは罠で、障子の影を見ると、猫でないことが分かる。四度のうち一度は本物のもてなし
const SASOI = ['お茶でも、いかが？', 'ごちそうが、ありますよ', '舞を、見ていきませんか？', 'ひと休み、なさいませ'];
WANA.sasoi = (o, s) => {
  const Y = G.yu, p = G.pl, d = p.x - o.x; if (Y.iki === undefined) Y.iki = 1 + (R0() * 3 | 0); o.true = Y.n === Y.iki; o.near = Math.abs(d) < 30 && !p.dead; if (o.near && !o.on && !o.met) { o.met = 1; Snd.play('sasou', o.x); }
  if (!o.on) return; o.t++; if (p.dead) { if (o.on < 3) o.on = 4; return; }
  if (o.on === 1) { // 誘われている間は、だれにも襲われない
    p.inv = Math.max(p.inv, 20); p.vx = 0; p.x += (o.x - p.x + 20 * F7()) * .1; p.dir = -F7(); Y.gt = Math.max(Y.gt, 60); for (const e of G.en) if (!FOES[e.type].mid && Math.abs(e.x - p.x) < 60 && !(e.type === 'kosode' && e.s === 1)) e.x += Math.sign(e.x - p.x) * 2; if (o.t < 84) return;
    if (o.true) { o.on = 4; Snd.play('wanaNuke', p.x); p.hp = p.C.hp; p.bombs = Math.max(p.bombs, p.C.bombs); p.inv = 90; kiUp(40); addScore(1500); for (let i = 0; i < 12; i++) G.coins.push({ x: p.x + (R0() - .5) * 70, y: p.y - 50, vy: -2 - R0() * 3, loose: 1 }); G.coinAll += 12; return; }
    o.on = 2; o.t = 0; Snd.play('baketa', o.x); for (let i = 0; i < 9; i++) fx('puff', o.x + (R0() - .5) * 40, o.g - R0() * 46, { life: 26 }); G.shake = 5;
    if (o.a === 0) p.inv = 0; else if (o.a === 1) { o.kx = p.x; o.ky = -150; o.c = 0; } else { o.fx = p.x; }
  } else if (o.on === 2) {
    if (o.a === 0) { if (o.t % 12 === 1) Snd.play('haguruma', o.x); if (o.t === 74) { boom(o.x, o.g - 10, 2); Snd.play('boom'); G.shake = 12; wanaHit({ x: o.x - 52, y: o.g - 46, w: 104, h: 48 }); o.on = 3; } } // 茶釜が焙烙玉
    else if (o.a === 1) { // 鳥かごが落ちてくる。連打で破る
      if (o.ky < 0) { o.ky = Math.min(0, o.ky + 7); p.x = o.kx; if (o.ky === 0) { Snd.play('tobiraOchi', o.x); G.shake = 9; p.inv = 0; for (let i = 0; i < 2 + Y.n; i++) Y.pop.push({ c: i % 2 ? 'K' : 'k', t: 40 + i * 34 }); } }
      p.x = clamp(p.x, o.kx - 9, o.kx + 9); if (o.ky === 0) { const H = p.at > 0 && !o.pa; o.pa = p.at > 0; if (H) { o.c++; o.j = 8; Snd.play('tobiraHit', o.kx); } if (o.j) o.j--; if (o.c >= 5 || o.t > 420) { o.on = 3; p.inv = Math.max(p.inv, 50); Snd.play('cartBreak', o.kx); for (let i = 0; i < 12; i++) fx('wood', o.kx, o.g - 8 - i * 4, { vx: (R0() - .5) * 7, vy: -R0() * 4, life: 34 }); addScore(300); } } }
    else { // どんでん返し。壁が回って、もと来た方へ放り出される
      if (o.t === 1) Snd.play('fusumaZ', o.x); p.inv = Math.max(p.inv, 20); p.vx = 0; if (o.t < 30) p.x = o.fx; if (o.t === 30) { const b = Math.max(40, o.s - 420); p.x = yuX(b); p.y = yuG(p.x) - 46; p.vy = -2; p.on = false; p.hurt = 26; p.safe = p.x; p.inv = 90; Snd.play('nuke', p.x); G.shake = 8; o.on = 3; } }
  }
};
// 鏡の部屋。五枚のうち一枚だけ、映る姿がおかしい。それを斬ると次へ。三度見破ると扉が開く
// にせの姿: 0 別の猫、1 向きが逆、2 跳んでもしゃがんでも動かない、3 動きが遅れる。しばらくすると手がかりが出て、もっとたつと、にせの鏡がふるえる
const KAGH = ['べつの猫が映る鏡が、ひとつある', '向きが逆の鏡が、ひとつある', '跳んだり、しゃがんだりして、くらべよう', '動きが少し遅れる鏡を、さがそう'], KAGX = [42, 117, 192, 267, 342];
const kagamiR = o => { o.u = 0; o.kd = o.r === 0 ? (R0() < .5 ? 0 : 1) : o.r === 1 ? 2 : 3; let n; do n = R0() * 5 | 0; while (n === o.f); o.f = n; o.ng = []; o.ow = [0, 1, 2, 3].filter(i => i !== G.pl.who)[R0() * 3 | 0]; };
WANA.kagami = (o, s) => {
  const Y = G.yu, p = G.pl, F = Y.F, c = F.d > 0 ? o.s : F.w - o.s - VW; if (!o.on) { if (s > o.s + 70 && !p.dead) { o.on = 1; o.t = 0; o.r = 0; o.f = -1; o.H = []; Y.lock = [c, c + VW]; Y.wz = 1; Y.wh = 0; Y.pop = []; for (const e of G.en) if (!(e.type === 'kosode' && e.s === 1)) e.hp = 0; G.en = G.en.filter(e => e.hp > 0); showCard('鏡の部屋'); Snd.play('kagami', p.x); kagamiR(o); } return; }
  o.t++; if (o.on > 2) return; o.H.push({ leg: p.hurt ? 'fall' : !p.on ? (p.vy < 0 ? 'jump' : 'fall') : p.crouch ? 'crouch' : Math.abs(p.vx) > .1 ? 'run' : 'idle', dir: p.dir, anim: p.anim, arm: p.hurt ? 'hurt' : p.arm, at: p.at, ch: p.chain, dy: p.y - o.g }); if (o.H.length > 46) o.H.shift();
  if (o.on === 1) { if (o.t > 50) { o.on = 2; o.t = 0; } return; } o.u++; if (o.br) { if (++o.br > 46) { o.br = 0; if (++o.r > 2) { o.on = 3; o.t = 0; Y.lock = null; Y.wz = 0; Snd.play('kagamiWare', p.x); G.shake = 9; wanaPass('鏡の仕掛けを見破った', 3000); } else { kagamiR(o); Snd.play('kagami', p.x); } } return; }
  if (p.arm === 'slash' && p.at === 12 && !p.dead) { let b = -1, m = 34; for (let i = 0; i < 5; i++) { const d = Math.abs(c + KAGX[i] - p.x - p.dir * 16); if (d < m && !o.ng.includes(i)) { m = d; b = i; } } if (b < 0) return; const x = c + KAGX[b];
    if (b === o.f) { o.br = 1; addScore(500); kiUp(8); Snd.play('kagamiWare', x); G.shake = 6; for (let i = 0; i < 16; i++) fx('spark', x + (R0() - .5) * 40, o.g - 14 - R0() * 64, { vx: (R0() - .5) * 5, vy: -R0() * 3, life: 30 }); }
    else { o.ng.push(b); Y.wh = 1; Snd.play('kagamiNo', x); fx('msg', x, o.g - 98, { s: 'これは、まことの姿', vy: -.15, life: 70, size: 13 }); const e = yuPut(o.r ? 'kosode' : 'amano', p.x < c + VW / 2 ? c + VW + 16 : c - 16); e.dir = Math.sign(p.x - e.x) || 1; if (e.type === 'amano') e.hp = 1; } }
};
const kagamiT = () => { const o = G.yu.wana.find(o => o.k === 'kagami'); if (!o || o.on !== 2 || o.br) return []; const c = G.yu.lock[0]; return KAGX.map((x, i) => ({ ref: o.H && (o['m' + i] = o['m' + i] || {}), i, box: { x: c + x - 14, y: o.g - 80, w: 28, h: 80 }, hit() {} })).filter(q => !o.ng.includes(q.i)); };
const F7 = () => -G.yu.F.d, wanaHold = () => G.yu.wana.find(o => o.k === 'sasoi' && (o.on === 1 || o.on === 2 && o.a === 2));
function wanaPre(k) { const p = G.pl; if (wanaHold()) { for (const n of ['left', 'right', 'up', 'down', 'fire', 'jump', 'bomb', 'sp']) k[n] = 0; return; } const o = G.yu.wana.find(o => o.k === 'sasoi' && !o.on && o.near); if (o) o.up = k.up && !k.left && !k.right ? (o.up || 0) + 1 : 0; if (o && o.up > 2 && p.on && !p.hurt && !G.yu.hold) { o.on = 1; o.t = 0; k.up = 0; Snd.play('sasou', o.x); } }
function wanaStep() {
  const Y = G.yu, p = G.pl, s = yuS(p.x), tr = Y.wana; Y.wt++; for (const o of tr) { if (Y.lock && o.k !== 'kara' && o.k !== 'kagami') continue; if (o.k !== 'oni' && o.k !== 'kara' && o.k !== 'tenjo' && o.k !== 'mari' && o.k !== 'ya' && o.k !== 'sasoi' && o.k !== 'kagami' && Math.abs(s - o.s) > 420) continue; WANA[o.k](o, s); }
  const kg = tr.find(o => o.k === 'kagami' && o.on === 2), near = Y.lock && !kg && !tr.some(o => o.k === 'kara' && o.on === 2) ? null : tr.find(o => !(Y.wseen[o.k] > 260) && !(o.k === 'sasoi' && (o.near || o.on)) && (o.k === 'kara' || o.k === 'kagami' ? o.on === 2 : o.k === 'oni' ? o.on === 1 && o.t > 70 : s > o.s - 130 && s < (o.k === 'tenjo' ? o.s + 300 : o.s + 70))); Y.wtip = near ? WTIP[near.k] : null; Y.wq = tr.some(o => o.k === 'sasoi' && (o.near || o.on === 1 || o.on === 2)); if (kg && !kg.br && kg.u > 560) Y.wtip = KAGH[kg.kd]; if (near) Y.wseen[near.k] = (Y.wseen[near.k] || 0) + 1;
  Y.wbz = tr.some(o => o.k === 'kama' || o.k === 'hiwa' || o.k === 'yari' ? s > o.s - 150 && s < o.s + 110 : o.k === 'ya' ? o.on && o.t < 170 : o.k === 'tenjo' ? s > o.s - 90 && s < o.s + 530 : o.k === 'sasoi' && o.near); // 罠を抜けている間は、次の組は来ない
  Y.cmo = tr.some(o => o.k === 'oni' && o.on === 1) ? -44 : 46;
}
HENKA.yaban = (s, pb) => { if (hitBox(pb, { x: s.x - 9, y: s.y - 3, w: 18, h: 6 })) hurt(); return s.t < 130 && s.x > G.cam - 30 && s.x < G.cam + VW + 60; };
// 名は稽古の小さなまり(mari)と分ける。同じ名だと、稽古でこちらの動きが呼ばれて止まる
HENKA.omari = s => { s.x += s.v; s.y = yuG(s.x) - 17; if (s.t % 16 === 0) Snd.play('mariHazu', s.x); wanaHit({ x: s.x - 10, y: s.y - 9, w: 20, h: 25 }); if (yuS(s.x) < s.e) { boom(s.x, s.y, 1); for (let i = 0; i < 10; i++) fx('petal', s.x, s.y, { vx: (R0() - .5) * 6, vy: -R0() * 4, c: ['#e84860', '#ffd060', '#50a8a0'][i % 3], life: 40 }); Snd.play('nuke', s.x); return false; } return true; };
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a);
  Object.assign(CRY, {
    tatami: () => [0, .08, .16, .25].forEach(t => { T(170, 120, .05, 'square', .25, t); N(.04, 900, 500, .4, t, 1); }), hariDe: () => { N(.12, 3000, 6500, .7, 0, 1.2); T(1500, 2600, .09, 'square', .16); }, yariTsuki: () => { N(.1, 1600, 4200, .6, 0, 1); T(900, 300, .1, 'triangle', .4); }, ita: () => { T(240, 110, .1, 'square', .4); T(120, 90, .16, 'sine', .8, .05); },
    menLo: () => T(300, 300, .14, 'triangle', .6), menHi: () => T(760, 760, .14, 'triangle', .5), yaTobu: () => N(.16, 1200, 4600, .6, 0, 1.3), kamaFuri: () => { N(.34, 380, 1500, .5, 0, 1.3); T(90, 70, .2, 'sine', .4); }, mariKuru: () => { T(120, 80, .3, 'sine', .9); T(700, 1050, .16, 'triangle', .25); }, mariHazu: () => { T(130, 70, .12, 'sine', .8); N(.04, 1800, 900, .2, 0, 1); },
    shishiHoe: () => { T(150, 80, .5, 'sawtooth', .45); T(226, 120, .45, 'square', .16); N(.4, 600, 260, .5, 0, .8); }, hiMawaru: () => N(.4, 420, 1100, .4, 0, .8), tenGoto: () => [0, .2, .4, .6].forEach(t => { T(74, 50, .16, 'sine', .9, t); N(.12, 420, 160, .6, t, .8); }), tenOchi: () => { T(80, 28, .6, 'sine', 1); N(.5, 900, 120, 1, 0, .6); }, kurumaKita: () => { T(70, 130, .9, 'sawtooth', .5); N(1, 260, 1300, .8, 0, .7); }, goro: () => { T(62, 44, .16, 'sine', .9); N(.14, 300, 160, .5, 0, .8); },
    tobiraOchi: () => { T(110, 40, .4, 'sine', 1); N(.24, 1100, 260, .8, 0, .8); }, wanaNuke: () => [523, 659, 784, 1047].forEach((f, i) => T(f, f, .16, 'triangle', .4, i * .07)), karaDeru: () => { [0, .18, .36, .54, .72].forEach((t, i) => { T(160 + i * 22, 130 + i * 22, .09, 'square', .3, t); N(.06, 2400, 1200, .4, t, 1); }); T(55, 90, 1, 'sawtooth', .4); }, haguruma: () => [0, .06, .12].forEach(t => N(.03, 3200, 1600, .5, t, 2)), karaHarau: () => { N(.6, 260, 1000, .7, 0, .8); T(90, 160, .5, 'sawtooth', .3); }, karaKowa: () => { [900, 700, 520, 380, 260].forEach((f, i) => T(f, f * .8, .12, 'square', .3, i * .08)); N(.8, 2400, 200, .8, 0, .7); }
  });
  Object.assign(CRY, { kagami: () => [1319, 1568, 2093].forEach((f, i) => T(f, f, .5, 'sine', .25, i * .09)), kagamiWare: () => { N(.4, 5200, 2600, .8, 0, 1.4); [2637, 2093, 3136, 1760].forEach((f, i) => T(f, f * .97, .2, 'triangle', .2, i * .05)); }, kagamiNo: () => { T(220, 200, .3, 'triangle', .5); T(233, 210, .3, 'triangle', .4); }, sasou: () => [587, 622, 880, 784].forEach((f, i) => T(f, f * 1.01, .3, 'triangle', .35, i * .11)), baketa: () => { N(.3, 2400, 500, .7, 0, .8); [900, 760, 900, 700, 860].forEach((f, i) => T(f, f * .8, .08, 'square', .22, .18 + i * .09)); } });
  Object.assign(LV, { kagami: 1.3, kagamiWare: 1.5, kagamiNo: 1.4, sasou: 1.3, baketa: 1.5, tatami: 1.3, hariDe: 1.3, yariTsuki: 1.2, ita: 1.5, menLo: 1.5, menHi: 1.4, yaTobu: 1.3, kamaFuri: 1.1, mariKuru: 1.4, mariHazu: 1.1, shishiHoe: 1.4, hiMawaru: .8, tenGoto: 1.4, tenOchi: 1.8, kurumaKita: 1.7, goro: 1.2, tobiraOchi: 1.6, wanaNuke: 1.4, karaDeru: 1.6, haguruma: 1, karaHarau: 1.4, karaKowa: 1.7 });
}
