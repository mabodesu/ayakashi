// 守る幕の七つ目「あやかし茶屋」。刀は抜かない。妖怪の客を、相性を考えて座らせ、好みの品を出して、機嫌よく帰ってもらう。絵は hd47_chaya.js
MMF.futakuchi = { two: 1, hp: 9, v: 0, m: 60, k: 0, s: 8000, big: () => true, z: 1, h: 90, n: '二口女', go: 'oniHoe' };
// 客。z=気性(0 水 1 火 2 山 3 どれでもない) s=好きな品(0 魚 1 そば 2 お茶 3 団子) n=たのむ品の数 m=お代 e=食べる長さ
const CYK = {
  kappa: { z: 0, s: 0, n: 1, m: 9, e: 130 }, kawauso: { z: 0, s: 1, n: 1, m: 9, e: 130 }, azuki: { z: 0, s: 3, n: 1, m: 9, e: 150 },
  chochin: { z: 1, s: 2, n: 1, m: 9, e: 120, up: 6 }, kitsune: { z: 1, s: 1, n: 1, m: 10, e: 130 }, wanyu: { z: 1, s: 0, n: 2, m: 18, e: 120, up: 8 },
  kozo: { z: 2, s: 3, n: 1, m: 9, e: 130 }, mame: { z: 2, s: 2, n: 1, m: 9, e: 130 }, karakasa: { z: 2, s: 1, n: 1, m: 9, e: 120 },
  warashi: { z: 3, s: 3, n: 1, m: 12, e: 420 }, /* 座敷童。となりの客の機嫌がなおる。ゆっくり食べる */ amano: { z: 3, s: -1, n: 1, m: 20, e: 130 }, /* 天邪鬼。ほしい物と逆の絵を見せる */ nuri: { z: 2, s: -1, n: 3, m: 30, e: 110 } /* 大食い */
};
const CYD = ['焼き魚', 'そば', 'お茶', '団子'], CYN = { kappa: '河童', kawauso: '川獺', azuki: '小豆洗い', chochin: '提灯お化け', kitsune: '妖狐', wanyu: '輪入道', kozo: '一つ目小僧', mame: '豆狸', karakasa: '唐傘お化け', warashi: '座敷童', amano: '天邪鬼', nuri: '塗壁' };
const CYU = { seki: { n: '席', c: 30, memo: '席を一つふやす' }, kou: { n: 'お香', c: 20, memo: 'お香。しばらく、みなの気持ちがやわらぐ' }, te: { n: '手伝い', c: 50, memo: '手伝いの猫。空いた注文を、自分で引き受ける' } };
const CYS = [[0, 1], [0, 2], [1, 1], [1, 2], [0, 0], [1, 0], [0, 3], [1, 3]], CYX = c => 112 + c * 52, CYY = l => 112 + l * 56, CYM = [[20, 104], [52, 104], [20, 158], [52, 158]], CYQ = i => [322 + i % 2 * 30, 176 - (i >> 1) * 38]; // 席がふえる順、席の場所、猫の持ち場、待つ場所
const CYW = [
  [[0, 'kozo', 2, 5], [8, 'mame', 2, 6], [18, 'karakasa', 1, 1]],
  [[0, 'kappa', 2, 5], [5, 'chochin', 2, 7], [17, 'kozo', 2, 3]],
  [[0, 'kitsune', 2, 3], [5, 'kawauso', 2, 4], [13, 'azuki', 2, 3], [20, 'mame', 2, 3]],
  [[0, 'warashi', 1, 1], [3, 'kappa', 2, 4], [6, 'kitsune', 2, 4], [16, 'karakasa', 3, 3], [20, 'chochin', 2, 4]],
  [[0, 'amano', 1, 1], [4, 'azuki', 3, 3], [8, 'chochin', 3, 4], [20, 'amano', 1, 1], [22, 'kozo', 3, 2]],
  [[0, 'wanyu', 2, 6], [3, 'kawauso', 3, 4], [14, 'karakasa', 3, 2], [20, 'kappa', 3, 2], [27, 'chochin', 2, 3]],
  [[0, 'nuri', 1, 1], [3, 'mame', 3, 3], [8, 'kitsune', 3, 3], [16, 'warashi', 1, 1], [18, 'kappa', 3, 3], [28, 'amano', 2, 4]],
  [[0, 'karakasa', 4, 1.4], [8, 'kappa', 3, 2], [14, 'wanyu', 2, 4], [20, 'azuki', 4, 2], [28, 'kitsune', 3, 2]],
  [[0, 'nuri', 2, 7], [3, 'amano', 2, 9], [6, 'kawauso', 4, 3], [14, 'chochin', 4, 3], [24, 'warashi', 1, 1], [27, 'kozo', 4, 2], [33, 'wanyu', 2, 3]],
  [[9, 'kappa', 3, 9], [14, 'mame', 3, 11], [20, 'kitsune', 3, 12], [48, 'azuki', 4, 9], [52, 'chochin', 4, 10], [90, 'kozo', 6, 8], [94, 'karakasa', 6, 9]]
];
function cyStart(ch) {
  const o = G.mm, w = MMCH[ch]; G.en = []; G.es = []; G.shots = []; G.fx = [];
  G.mm = { t: 0, ch0: ch, w, wt: -480 - (ch ? 0 : 200), q: [], gs: [], foes: [], builds: [], shots: [], help: [], zn: '', ama: ch === (o && o.ch0) && o.gate <= 0 ? o.ama + 1 : 0, money: [30, 90, 170][ch], got: o ? o.got : 0, gate: 10, gmax: 10, gh: 0, ki: 0, sel: -1, last: G.pl.who, pal: '', cur: [0, 1], kb: 0, gsel: null, tip: { mv: 0, bu: 0, ou: 0, se: 0 }, ou: null, dawn: w / 10, end: 0, rep: 0, kou: 0, haya: 0, seki: [4, 5, 6][ch], te: [], wa: o ? o.wa : 0, mz: 0, egao: o ? o.egao : 0,
    cats: [0, 1, 2, 3].map(who => ({ who, x: CYM[who][0], y: CYM[who][1], q: [], cook: null, hako: [], arm: 'none', at: 0, leg: 'idle', anim: 0, dir: 1, away: 0, hp: 1, max: 1 })) }; G.mm.money += G.mm.ama * 25; if (ch === 2) cyTe(G.mm);
  Object.assign(G.pl, { x: -600, y: GY, dead: 0, hp: G.pl.C.hp, inv: 0 }); G.cam = 0; G.boss = null; mmCard();
}
const cyTe = K => K.te.push({ i: K.te.length, x: 36, y: 134 + K.te.length * 50, cd: 120, q: null, t: 0, leg: 0, dir: 1, v: K.te.length });
const cyAru = (l, c) => { const i = CYS.findIndex(([a, b]) => a === l && b === c); return G.mm.foes.length ? i >= 4 : i >= 0 && i < G.mm.seki; }, cySuwa = (l, c) => G.mm.gs.find(e => e.l === l && e.c === c && e.s !== 'out'), cyMachi = () => G.mm.gs.filter(e => e.s === 'wait'), cyTonari = (l, c) => [[l, c - 1], [l, c + 1], [1 - l, c]].map(([a, b]) => cySuwa(a, b)).filter(Boolean);
const cyAi = (a, b) => { const x = CYK[a.k].z, y = CYK[b.k].z; return x === 3 || y === 3 ? 0 : x === y ? 1 : x + y === 1 ? -1 : 0; }; // 相性。1 なごむ -1 けんか
const cyMite = (e, l, c) => { const T = cyTonari(l, c).filter(o => o !== e), v = T.map(o => cyAi(e, o)); return v.includes(-1) ? -1 : v.includes(1) || T.some(o => o.k === 'warashi') ? 1 : 0; }; // ここに座ったら、どうなるか
const cyKibi = () => [1, 1.35, 1.75][mmCh(G.mm.w)] * Math.max(.4, 1 - G.mm.ama * .16);
const cyBub = (e, s, c) => { e.say = { s, t: 0, c }; };
function cySeat(e, l, c) { const K = G.mm; if (!cyAru(l, c) || cySuwa(l, c)) { Snd.play('hazure'); return false; } const a = cyMite(e, l, c); Object.assign(e, { l, c, s: 'walk', d: -1 }); K.gsel = null; K.tip.mv++; Snd.play(a < 0 ? 'hazure' : 'pick', e.x); if (a < 0) mmSay(CYX(c), CYY(l) - 54, 'となりと、けんかになりそう', 14); return true; }
function cyOrder(e) { const F = CYK[e.k]; e.s = 'order'; e.d1 = F.s < 0 ? Math.floor(R0() * 4) : R0() < .72 ? F.s : Math.floor(R0() * 4); e.task = null; Snd.play('nekoKa', e.x); }
// 注文を猫にわたす。who を決めなければ、その品の得意な猫
function cyTanomu(e, who = -1) {
  const K = G.mm, am = e.k === 'amano'; if (e.s !== 'order') return false; if (am && who < 0) { mmSay(e.x, e.y - 58, '絵と逆がほしい。猫をえらぼう', 14); Snd.play('hazure'); return false; } if (e.task && (who < 0 || e.task.on)) return false; if (e.task) cyYame(e.task); const w = who < 0 ? e.d1 : who, t = { e, d: am ? w : e.d1, who: w, on: 0 }; e.task = t; K.cats[w].q.push(t); K.tip.se++; Snd.play('pick', K.cats[w].x); return true;
}
const cyYame = t => { for (const q of G.mm.cats) q.q = q.q.filter(o => o !== t); };
function cyBuy(k) {
  const K = G.mm, U = CYU[k]; if (k === 'seki' && (K.seki >= 8 || K.foes.length) || k === 'te' && K.te.length >= 2) { mmSay(192, 84, 'もう、いっぱいだ', 16); return Snd.play('hazure'); } if (k === 'kou' && K.kou > 0) return Snd.play('hazure'); if (K.money < U.c) { mmSay(80, 176, '小判が足りない', 16); return Snd.play('hazure'); } K.money -= U.c; K.tip.bu++; if (k === 'seki') { const [l, c] = CYS[K.seki++]; for (let i = 0; i < 5; i++) fx('dust', CYX(c) + (i - 2) * 8, CYY(l), { life: 18 }); Snd.play('land', CYX(c)); } else if (k === 'kou') { K.kou = 1500; Snd.play('suzu'); } else { cyTe(K); Snd.play('pick'); }
}
function cyOut(e, ok) { // 帰る。ok=満足して
  const K = G.mm, F = CYK[e.k]; if (e.task) cyYame(e.task); e.task = null; e.s = 'out'; e.ok = ok; e.t0 = 0; if (ok) { const hi = e.mood > 70, mid = e.mood > 33, m = Math.round(F.m * (hi ? 1 : mid ? .75 : .5)); K.money += m; K.got += m; K.wa++; if (hi) K.egao++; G.kills++; K.renzoku = hi ? (K.renzoku || 0) + 1 : 0; addScore((hi ? 600 : mid ? 350 : 200) * F.n + Math.min(10, K.renzoku) * 50); K.ki = Math.min(MKI, K.ki + (hi ? 9 : 6) + F.n); fx('msg', e.x, e.y - 46, { s: '+' + m, vy: -.5, life: 44, size: 15 }); cyBub(e, hi ? 'egao' : 'maru'); Snd.play('coin', e.x); if (hi) for (let i = 0; i < 4; i++) fx('petal', e.x + (i - 1.5) * 9, e.y - 30, { vy: -.8, life: 34, c: '#ffc8d8' }); Zukan.add(e.k); } else { K.renzoku = 0; cyBub(e, 'ikari'); for (let i = 0; i < 6; i++) fx('puff', e.x + (R0() - .5) * 20, e.y - R0() * 34, { vy: -.6, life: 30 }); cyHyo(e.k === 'nuri' ? 2 : 1); }
}
function cyHyo(d) { const K = G.mm; if (K.end) return; K.gate -= d; K.gh = 16; G.hurts++; G.shake = Math.max(G.shake, 5); Snd.play('slam'); if (K.gate > 0 && K.gate <= 3 && !K.gw) { K.gw = 1; mmSay(192, 74, st.mm.abu, 20); } if (K.gate <= 0) { K.gate = 0; G.falls++; G.state = 'over'; G.t = 0; } }
function cyServe(t, x) { // 品がとどいた
  const K = G.mm, e = t.e; if (e.boss) return cyFutaKuu(e, t); if (e.task !== t || e.s !== 'order') return; e.task = null; if (e.k === 'amano' && t.d === e.d1) { e.mood -= 34; cyBub(e, 'ikari'); Snd.play('hazure', e.x); if (e.mood > 0) cyOrder(e); return; } e.s = 'eat'; e.t0 = 0; e.ed = t.d; e.mood = Math.min(100, e.mood + 16); Snd.play('pick', e.x);
}
/* 二口女。前と後ろの口が、いっしょに別の品をたのむ */
function cyFutaIn(K) { K.foes.push({ k: 'futakuchi', boss: 1, hp: MMF.futakuchi.hp, max: MMF.futakuchi.hp, x: 190, y: 172, t: 0, in: 0, ku: [null, null], tt: [0, 0], s: '' }); Snd.play('oniHoe'); G.shake = 10; }
function cyFutaKuu(e, t) { const i = e.ku.indexOf(t); if (i < 0) return; e.ku[i] = null; e.paku = [i, 40]; e.ed = t.d; e.hp--; addScore(400); G.mm.ki = Math.min(MKI, G.mm.ki + 7); Snd.play('pick', e.x); for (let j = 0; j < 4; j++) fx('petal', e.x + (i ? 22 : -14), e.y - 60, { vy: -.8, life: 30, c: '#ffe0a0' }); if (e.hp <= 0 && !e.man) { e.man = 1; e.t0 = 0; G.shake = 12; Snd.play('donden'); addScore(8000); const K = G.mm; K.q = []; for (const o of K.gs) if (o.s !== 'out') { o.mood = 100; cyOut(o, 1); } mmSay(190, 80, 'ごちそうさま', 24); } }
function cyFuta(e, K) {
  e.t++; if (e.fl) e.fl--; if (e.paku && --e.paku[1] <= 0) e.paku = null; if (e.man) { if (++e.t0 === 120) { K.end = 1; } return; } if (e.in < 120) { e.in++; return; }
  for (const i of [0, 1]) { const t = e.ku[i]; if (!t) { if (++e.tt[i] > 70) { let d = Math.floor(R0() * 4); if (e.ku[1 - i] && e.ku[1 - i].d === d) d = (d + 1) % 4; e.ku[i] = { e, d, who: -1, on: 0, t: 0 }; e.tt[i] = 0; Snd.play('nekoKa', e.x); } continue; } if (K.kou <= 0 || K.t % 2) t.t += cyKibi() * .72; if (t.t > 1500) { t.t = 500; cyHyo(1); cyBub(e, 'ikari'); const o = K.gs.filter(o => o.s === 'eat')[0]; if (o) { o.s = 'think'; o.t0 = 0; e.te = [o.x, o.y - 14, 40]; mmSay(o.x, o.y - 52, '横取りされた', 14); } } } if (e.te && --e.te[2] <= 0) e.te = null;
}
function cyFutaTap(e, who) { const K = G.mm, t = e.ku.find(t => t && t.who < 0); if (!t || e.man) return false; t.who = who < 0 ? t.d : who; K.cats[t.who].q.push(t); Snd.play('pick'); return true; }
function cyGuest(e) {
  const K = G.mm; e.t++; if (e.say && ++e.say.t > 70) e.say = null; const B = cyKibi() * (K.kou > 0 ? .5 : 1);
  if (e.s === 'wait') { const i = cyMachi().indexOf(e), [x, y] = CYQ(Math.min(i, 5)); e.x += clamp(x - e.x, -1.8, 1.8); e.y += clamp(y - e.y, -1.8, 1.8); e.d = -1; if (!K.ou && !(K.kyaku > 0)) e.mood -= .05 * B; }
  else if (e.s === 'walk') { const dx = CYX(e.c) - e.x, dy = CYY(e.l) - e.y, d = Math.hypot(dx, dy); if (d < 3) { e.x = CYX(e.c); e.y = CYY(e.l); e.s = 'think'; e.t0 = 0; e.d = e.c < 2 ? 1 : -1; } else { e.x += dx / d * 2.6; e.y += dy / d * 2.6; e.d = Math.sign(dx) || -1; } return true; }
  else if (e.s === 'think') { if (++e.t0 > 46) cyOrder(e); }
  else if (e.s === 'eat') { if (++e.t0 > CYK[e.k].e) { if (++e.n >= CYK[e.k].n) { cyOut(e, 1); return true; } e.s = 'think'; e.t0 = 0; } }
  else if (e.s === 'out') { e.t0++; if (e.t0 > 24) { e.d = 1; e.x += e.ok ? 2.4 : 3.6; e.y += clamp(146 - e.y, -1, 1); } return e.x < VW + 30; }
  e.ken = 0; if (e.s === 'think' || e.s === 'order' || e.s === 'eat') { const T = cyTonari(e.l, e.c), A = T.map(o => cyAi(e, o)), w = T.some(o => o.k === 'warashi'); e.ken = A.includes(-1) && K.kou <= 0 ? 1 : 0; e.nago = w || A.includes(1); if (e.s === 'order' || e.ken) e.mood -= (e.s === 'order' ? .1 : .03) * B * (e.ken ? 2.5 : e.nago ? .5 : 1); if (w) e.mood = Math.min(100, e.mood + .05); if (e.ken && e.t % 50 === 0) { fx('spark', (e.x + (T[A.indexOf(-1)] || e).x) / 2, e.y - 26, { vx: (R0() - .5) * 2, vy: -1, life: 20 }); if (e.t % 150 === 0) Snd.play('hit', e.x); } if (e.nago && !e.ken && e.t % 90 === 0) fx('petal', e.x, e.y - 40, { vy: -.5, life: 26, c: '#ffb8c8' }); }
  if (e.mood <= 0) { e.mood = 0; cyOut(e, 0); } return true;
}
function cyIku(q, x, y, v) { const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy); if (d < v + .5) { q.x = x; q.y = y; q.leg = 'idle'; return true; } q.x += dx / d * v; q.y += dy / d * v; q.leg = 'run'; q.anim = (q.anim || 0) + .34; if (Math.abs(dx) > 1) q.dir = Math.sign(dx); return false; }
function cyCat(q) { // 作って、運ぶ。同じ品の注文は、三つまで一度に作れる
  const K = G.mm, H = K.haya > 0 ? 2.4 : 1; if (q.at > 0 && --q.at === 0) q.arm = 'none'; const [mx, my] = CYM[q.who];
  if (q.hako.length) { const t = q.hako[0], [x, y] = t.e.boss ? [156, 166] : [t.e.x - 24, t.e.y + 2], ok = t.e.boss ? !t.e.man : t.e.task === t; if (!ok) { q.hako.shift(); return; } if (cyIku(q, x, y, 3.3 * H)) { q.dir = 1; cyServe(t); q.hako.shift(); } return; }
  if (!cyIku(q, mx, my, 3.6 * H)) return; q.dir = 1;
  if (!q.cook) { if (!q.q.length) return; const d = q.q[0].d, L = q.q.filter(t => t.d === d).slice(0, 3); q.q = q.q.filter(t => !L.includes(t)); for (const t of L) t.on = 1; q.cook = { d, L, t: 0, T: q.who === d ? 130 : 290 }; return; }
  const C = q.cook; if (C.L.length < 3 && C.t < C.T * .5) for (const t of [...q.q]) if (t.d === C.d && C.L.length < 3) { t.on = 1; C.L.push(t); q.q = q.q.filter(o => o !== t); } // 作り始めなら、あとからでも間に合う
  C.t += H; if (C.t % 40 < 1) { q.arm = 'slash'; q.at = 14; fx('puff', q.x + 14, q.y - 22, { vy: -.5, life: 20 }); } if (C.t >= C.T) { q.hako = C.L; q.cook = null; Snd.play('suzu', q.x); if (C.L.length > 1) mmSay(Math.max(64, q.x), q.y - 44, C.L.length === 2 ? '二つ、できたにゃ' : '三つ、できたにゃ', 14); }
}
function cyTeStep(h) { // 手伝いの猫。だれも受けていない注文を、ゆっくり引き受ける
  const K = G.mm, hx = 36, hy = 134 + h.i * 50; if (h.q && (h.q.e.task !== h.q || h.q.e.s !== 'order')) h.q = null; if (!h.q) { cyIku(h, hx, hy, 2.4); if (--h.cd <= 0) { h.cd = 30; const e = K.gs.find(e => e.s === 'order' && !e.task && e.k !== 'amano' && e.t0 !== undefined && e.mood < 86); if (e) { h.q = e.task = { e, d: e.d1, who: -1, on: 1, te: h }; h.t = 0; } } return; }
  if (h.t < 300) { if (cyIku(h, hx, hy, 2.4)) h.t += K.haya > 0 ? 2.4 : 1; return; } if (cyIku(h, h.q.e.x - 22, h.q.e.y + 2, 2.6)) { cyServe(h.q); h.q = null; h.cd = 60; }
}
function cyOugi(who) { const K = G.mm; if (K.ki < MKI || K.ou) { Snd.play('hazure'); return; } K.ki = 0; K.tip.ou++; K.ou = { who, t: 0, l: 0, x: 60, y: 140, tx: 190, ty: 150 }; G.ouN++; Snd.play('ougi'); Snd.meow('ougi', who); }
function cyOuStep() { // 奥義も、もてなしに使う
  const K = G.mm, o = K.ou, t = ++o.t - OUMAE; if (t < 0) return true; const L = K.gs.filter(e => e.s !== 'out');
  if (o.who === 0) { if (t % 8 === 0) for (const e of L) e.mood = Math.min(100, e.mood + 7); if (t === 4) Snd.play('zan'); } else if (o.who === 1) { if (t === 1) { Snd.play('ryu'); K.kou = Math.max(K.kou, 900); K.kyaku = 900; for (const e of cyMachi()) e.mood = 100; } }
  else if (o.who === 2) { if (t === 28) { G.shake = 10; Snd.play('chagama'); for (const e of L) if (e.s === 'order') { if (e.task) cyYame(e.task); e.task = { e, d: e.k === 'amano' ? (e.d1 + 1) % 4 : e.d1 }; cyServe(e.task); } for (const b of K.foes) for (const k of [...b.ku]) if (k && !b.man) { cyYame(k); cyFutaKuu(b, k); } } } else if (t === 1) { Snd.play('kaze'); K.haya = 720; }
  if (t > 74) K.ou = null; return false;
}
function cyWave() {
  const K = G.mm; if (K.wt < 0) { if (++K.wt < 0) return; K.q = []; for (const [t, k, n, gap] of CYW[K.w]) for (let i = 0; i < n; i++) K.q.push({ at: Math.round((t + i * gap) * (K.w < 3 || K.w === 9 ? 60 : 48)), k }); K.wmax = K.q.length; if (K.w === 9) cyFutaIn(K); Snd.play('suzu'); return; }
  K.wt++; if (cyMachi().length < 6) { const i = K.q.findIndex(q => q.at <= K.wt); if (i >= 0) { const { k } = K.q.splice(i, 1)[0]; K.gs.push({ k, x: VW + 16, y: 150, s: 'wait', mood: 100, t: Math.floor(R0() * 60), n: 0, d: -1, l: -1, c: -1 }); Snd.play('nekoDon'); } }
  if (K.w === 9 && K.foes.length && !K.foes[0].man && !K.q.length && K.gs.length < 2) for (const [i, k] of ['kozo', 'kappa', 'karakasa'].entries()) K.q.push({ at: K.wt + 300 + i * 420, k }); if (K.w < 9 && !K.q.length && !K.gs.length) { const a = mmCh(K.w); K.w++; K.wt = -420; K.money += 8 + K.w * 2; addScore(500); if (mmCh(K.w) !== a) { K.ch0 = a + 1; G.jz[a] = 1; Tsuzuki.put(a); K.gate = Math.min(K.gmax, K.gate + 3); K.wt -= 120; mmCard(); Snd.play('suzu'); } else Snd.play('item'); }
}
function cyStep(k, hit) {
  const K = G.mm; if (K.zn && G.intro < 1) { G.zname = { s: K.zn, t: 0 }; K.zn = ''; } if (G.zname && ++G.zname.t > 150) G.zname = null; if (G.card && ++G.card.t > 130) G.card = null; if (G.intro && --G.intro === CALL) Snd.play('donden'); G.time++; K.t++; if (G.stop) G.stop = 0;
  if (!K.ou) cyKeys(k, hit); if (K.gh) K.gh--; K.dawn += ((K.w + clamp(K.wt / 1500, 0, 1)) / 10 - K.dawn) * .01; if (K.ou && cyOuStep()) return; if (G.intro > 60) { stepFx(); return; } if (K.kou > 0) K.kou--; if (K.haya > 0) K.haya--; if (K.kyaku > 0) K.kyaku--;
  if (K.end) { if (++K.end === 110) { addScore(Math.ceil(K.gate) * 4800 + Math.min(K.money, 600) * 50 + K.egao * 300); const v = () => stageClear(); monoOpen(st.mm.end, v); if (G.state !== 'mono') v(); } } else cyWave();
  for (const q of K.cats) cyCat(q); for (const h of K.te) cyTeStep(h); K.gs = K.gs.filter(cyGuest); for (const b of K.foes) cyFuta(b, K); if (K.gsel && K.gsel.s !== 'wait') K.gsel = null; stepFx(); if (K.ki >= MKI && !K.full) { K.full = 1; Snd.play('kiFull'); } if (K.ki < MKI) K.full = 0;
}
/* ---------- 操作 ---------- 客か席にふれるだけ。猫の札を先にえらぶと、その猫にたのめる */
function cyCell(l, c) { const K = G.mm, B = K.foes[0]; K.cur = [l, c]; if (B && (c === 1 || c === 2)) { if (cyFutaTap(B, K.sel)) K.sel = -1; return; } const e = cySuwa(l, c); if (e) { if (cyTanomu(e, K.sel)) K.sel = -1; return; } const g = K.gsel || cyMachi()[0]; if (cyAru(l, c)) { if (g) cySeat(g, l, c); } else if (!K.kb) K.sel = -1; }
const cyGuestTap = e => { const K = G.mm; K.gsel = K.gsel === e ? null : e; Snd.play('pick'); }, cyPick = i => { const K = G.mm; K.pal = ''; K.sel = K.sel === i ? -1 : i; K.last = i; Snd.play('pick'); };
function cyTap(x, y) {
  const K = G.mm; K.kb = 0; if (x > 350 && y < 30) { G.state = 'pause'; return; } if (K.ou) return; if (K.wt < -40 && !G.intro && x > MMSK.x - 4 && x < MMSK.x + MMSK.w + 4 && y > MMSK.y - 3 && y < MMSK.y + MMSK.h + 3) return mmNext();
  if (y >= MMP.y - 2) { for (let i = 0; i < 3; i++) if (x >= MMP.card(i) && x < MMP.card(i) + 54) return cyBuy(Object.keys(CYU)[i]); for (let i = 0; i < 4; i++) if (x >= MMP.cat(i) && x < MMP.cat(i) + 36) return cyPick(i); if (x >= MMP.ou[0]) cyOugi(K.last); return; }
  if (x > 300) { let b = null, v = 24; for (const e of cyMachi()) { const d = Math.hypot(e.x - x, e.y - 18 - y); if (d < v) { v = d; b = e; } } if (b) cyGuestTap(b); return; } if (x < 84) { const i = CYM.findIndex(([a, b]) => Math.abs(a - x) < 17 && y < b + 6 && y > b - 46); if (i >= 0) cyPick(i); return; }
  const c = clamp(Math.round((x - 112) / 52), 0, 3), l = y > CYY(0) + 8 ? 1 : 0; if (y > 50) cyCell(l, c);
}
function cyKeys(k, hit) {
  const K = G.mm, on = d => hit(d) || k[d] && K.rep > 16 && K.rep % 5 === 0; K.rep = ['left', 'right', 'up', 'down'].some(d => k[d]) ? K.rep + 1 : 0; for (const [d, i, v] of [['left', 1, -1], ['right', 1, 1], ['up', 0, -1], ['down', 0, 1]]) if (on(d)) { K.cur[i] = clamp(K.cur[i] + v, 0, i ? 4 : 1); K.kb = 1; }
  if (hit('fire')) { K.kb = 1; if (K.pal) { cyBuy(K.pal); K.pal = ''; } else if (K.cur[1] === 4) { const L = cyMachi(), i = L.indexOf(K.gsel); K.gsel = L[(i + 1) % Math.max(1, L.length)] || null; Snd.play('pick'); } else cyCell(...K.cur); }
  if (hit('jump')) { K.kb = 1; const P = Object.keys(CYU), i = K.sel >= 0 ? K.sel : K.pal ? 4 + P.indexOf(K.pal) : -1, n = i + 1; K.sel = n < 4 ? n : -1; K.pal = n >= 4 && n < 7 ? P[n - 4] : ''; if (K.sel >= 0) K.last = K.sel; Snd.play('pick'); } if (hit('bomb')) { K.kb = 1; if (K.sel >= 0 || K.pal || K.gsel) { K.sel = -1; K.pal = ''; K.gsel = null; } else mmNext(); } if (hit('sp')) cyOugi(K.last);
}
const cyTip = K => { // 困っていそうなことから先に言う
  const W = cyMachi(), S = K.gs.filter(e => e.s === 'order' && !e.task), ken = K.gs.some(e => e.ken), am = S.some(e => e.k === 'amano'), low = K.gs.find(e => e.s !== 'out' && e.mood < 28);
  if (K.sel >= 0) return CATS[K.sel].name + '。' + st.mm.memo[K.sel]; if (K.pal) return CYU[K.pal].memo; if (K.gsel) return CYN[K.gsel.k] + '。' + ['水の気性。火の客とはけんかになる', '火の気性。水の客とはけんかになる', '山の気性。だれとでも座れる', K.gsel.k === 'amano' ? '見せる絵と、逆の物をほしがる' : 'となりの客の機嫌をなおす'][CYK[K.gsel.k].z]; if (K.tip.mv < 1 && W.length) return say('矢印で空いた席をえらび、Zで座らせる', '空いた席にふれて、お客を座らせよう'); if (K.tip.se < 1 && S.length) return say('お客をえらんでZ。得意な猫が作ってくれる', 'お客にふれると、得意な猫が作ってくれる');
  if (K.ki >= MKI && K.tip.ou < 1) return say('Fで奥義', '気が満ちた。右下の奥義にふれよう'); if (am) return '天邪鬼は、絵と逆の物がほしい。猫をえらんで出そう'; if (ken) return '水と火の客が、けんかしている。お香でしずめよう'; if (low) return CYN[low.k] + 'が、もう待ちきれない'; if (S.length > 1 && S.some((a, i) => S.some((b, j) => j > i && a.d1 === b.d1))) return '同じ品は、まとめてたのむと一度にできる'; return K.wt < 0 ? st.mm.hint[K.w] : '';
};
const STAGE16 = mmStage({ name: 'あやかし茶屋', num: '特別な幕・七', bgm: 'stage16', boss: 'futakuchi', bossName: '二口女', mk: 'chaya', koe: ['千客万来', '満員御礼'], zones: ['のれんを出す', '大入りの茶屋', '貸し切りの夜'] }, {
  W: CYW, U: CYU, hiru: 1, tip: cyTip, kumi: 1, end: 'chayaEnd', gate: '評', abu: '評判があぶない', saved: '茶屋の評判', lost: 'のれんを下ろした回数', memo: ['焼き魚がとくい', 'そばがとくい', 'お茶がとくい', '団子がとくい'],
  hint: ['お客にふれると、気性がわかる', '水の客と火の客は、となりにしない', '気性が同じ客をならべると、なごんで待ってくれる', '座敷童のとなりは、機嫌がなおる特等席', '天邪鬼が来るらしい。絵と逆の物を出そう', '輪入道は、二品たのむ', '塗壁は大食いだ。三品たのむ', '奥義も、もてなしに使える', '席と手伝いを、ふやしておこう', '大きな予約が入った。ふたり分、食べるらしい']
});
Object.assign(STAGE16.ex, { start: () => { G.mm = null; cyStart(0); }, from: i => { G.falls = 1; G.hurts = 1; for (let j = 0; j < i; j++) G.jz[j] = 1; cyStart(i); }, again: () => cyStart(G.mm.ch0), step: cyStep, tap: cyTap, bgm: () => G.mm && G.mm.foes.length ? 'boss10' : 'stage16', rows: s => [['茶屋の評判', Math.ceil(G.mm.gate) + '/' + G.mm.gmax], ['満足したお客', G.mm.wa + '人'], ['とびきりの笑顔', G.mm.egao + '人'], ['かかった時間', s], [STAGE16.mm.lost, G.falls + '回'], ['この幕の得点', G.score - G.base]] });
STAGES.push(STAGE16);
Object.assign(MONO, {
  chaya: ['たたかいの日々が終わり、四匹は茶屋をはじめた。', 'ところが、のれんをくぐるのは妖怪ばかり。', '水の妖怪と火の妖怪は、昔から仲がわるい。', '今夜は刀を置いて、おいしい物でもてなそう。'],
  chayaEnd: ['さいごのお客が、にこにこと帰っていった。', '水も火も、おなじ鍋をかこんで笑っている。', '「刀より、団子のほうが強いにゃあ」', 'あやかし茶屋は、あしたも店を開ける。']
});
