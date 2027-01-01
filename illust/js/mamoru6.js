// 守る幕の八つ目「石庭の一手」。時間は流れない。妖怪の次の手が見えているので、押す、引く、投げるで崩して、灯籠を守る。絵は hd48_sekitei.js
// 盤の動きは、写しを作ってためし指しできるように、画面と切りはなして書く(S が盤。u が駒)
MMF.tsuchigumo = { two: 1, hp: 11, v: 0, m: 0, k: 0, s: 8000, big: () => true, z: 1, h: 60, n: '土蜘蛛', go: 'oniHoe' };
const IKC = 8, IKR = 5, IKX = c => 62 + c * 37, IKY = l => 84 + l * 24, IKD = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// 妖怪。a=攻め方(te となりを打つ、yumi まっすぐ飛ばす、tobi まっすぐ走ってぶつかる) d=傷 m=歩ける数 fly=池に落ちない
const IKF = {
  kozo: { n: '一つ目小僧', hp: 2, m: 3, a: 'te', d: 1, memo: 'となりを打つ。池に落とせる' }, karakasa: { n: '唐傘お化け', hp: 2, m: 4, a: 'te', d: 1, memo: 'よく動いて、となりを打つ' }, chochin: { n: '提灯お化け', hp: 2, m: 2, a: 'yumi', d: 1, fly: 1, memo: '火を飛ばす。最初に当たった者が傷つく' },
  wanyu: { n: '輪入道', hp: 3, m: 2, a: 'tobi', d: 2, memo: 'まっすぐ走る。何もなければ池や石へ' }, kappa: { n: '河童', hp: 3, m: 3, a: 'te', d: 1, fly: 1, memo: '池では倒せない' }, nuri: { n: '塗壁', hp: 5, m: 1, a: 'te', d: 2, memo: 'かたい。池に落とすのが早い' }, kitsune: { n: '妖狐', hp: 3, m: 3, a: 'yumi', d: 1, memo: 'よく動き、狐火を飛ばす' },
  kogumo: { n: '子蜘蛛', hp: 1, m: 4, a: 'te', d: 1, memo: '小さいが、すばやい' }, tsuchigumo: { n: '土蜘蛛', hp: 11, m: 2, a: 'yomo', d: 2, big: 1, memo: 'まわり四つを打つ。池では傷だけ' }
};
const IKW = [ // 猫の技
  { n: '斬る', m: 3, memo: 'となりを斬って傷二つ。一ます押す' }, { n: '焙烙玉', m: 3, memo: '二ます先より遠くへ投げる。傷一つ、まわりを外へ押す' }, { n: '引く', m: 3, memo: 'まっすぐ先の相手を、手前まで引きよせる' }, { n: '風', m: 4, memo: 'まっすぐ先の全員を、一ます押す' }];
// 局。t=番の数 m=盤(T 灯籠 ~ 池 # 石 1-4 猫) f=はじめの妖怪 s=番ごとにわいて出る妖怪
const IKM = [
  { t: 3, m: ['........', '..T1..~.', '....2...', '..T3..~.', '....4...'], f: ['kozo', 'kozo', 'karakasa'], s: [['kozo'], ['karakasa']] },
  { t: 4, m: ['..T.1...', '.2...~..', '.T.3....', '.....~..', '..T.4...'], f: ['kozo', 'chochin', 'kozo'], s: [['karakasa'], ['kozo', 'chochin'], ['kozo']] },
  { t: 4, m: ['.T.1.~..', '........', '.2#.T.~.', '...3....', '.T..4~..'], f: ['wanyu', 'kozo', 'chochin'], s: [['karakasa', 'kozo'], ['wanyu'], ['kozo', 'chochin']] },
  { t: 4, m: ['..~.1...', '.T.2.#..', '......~.', '.T.3.#..', '..~.4...'], f: ['kappa', 'kozo', 'nuri'], s: [['chochin', 'karakasa'], ['wanyu', 'kozo'], ['kappa']] },
  { t: 4, m: ['.T.1~...', '.....T..', '~.2.3.#.', '.....T..', '.T.4~...'], f: ['kitsune', 'karakasa', 'kappa'], s: [['wanyu', 'kozo'], ['kitsune', 'karakasa'], ['nuri', 'kozo']] },
  { t: 5, m: ['..T#1...', '.2...~..', '.T..T...', '.3...~..', '..T#4...'], f: ['nuri', 'kitsune', 'wanyu', 'karakasa'], s: [['kappa', 'chochin'], ['kitsune', 'kozo'], ['wanyu', 'karakasa'], ['nuri', 'kozo']] },
  { t: 7, m: ['.T.1~...', '........', 'T.2.3.~.', '........', '.T.4~...'], f: ['tsuchigumo', 'kogumo', 'kogumo'], s: [['kogumo', 'kozo'], ['kogumo', 'karakasa'], ['kogumo', 'kogumo'], ['wanyu', 'kogumo'], ['kogumo', 'kitsune'], ['kogumo', 'kogumo']] }
], IKCH = [0, 2, 4];
/* ---------- 盤 ---------- */
const ikAt = (S, c, l) => S.U.find(u => !u.dead && u.c === c && u.l === l), ikIn = (c, l) => c >= 0 && c < IKC && l >= 0 && l < IKR, ikIke = (S, c, l) => S.P.includes(l * IKC + c), ikUtsusu = S => ({ ...S, P: S.P, kill: [...S.kill], U: S.U.map(u => ({ ...u })), sp: S.sp.map(o => ({ ...o })) }); // 写し
function ikKizu(S, u, n, ev, by) { // 傷。灯籠なら、灯が消える
  if (u.t === 'iwa' || u.dead) return; if (u.t === 'to') { S.gate -= n; ev.push({ k: 'to', u, n }); return; } u.hp -= n; ev.push({ k: 'hit', u, n }); if (u.hp <= 0) { u.dead = 1; if (u.t === 'yo') { S.kill.push(by === 'yo' ? 'do' : 'ki'); } ev.push({ k: 'die', u, by }); }
}
function ikOsu(S, u, dc, dl, ev, by) { // 一ます押す
  if (u.dead || u.t === 'iwa' || u.t === 'to') return false; const c = u.c + dc, l = u.l + dl, o = ikIn(c, l) ? ikAt(S, c, l) : null; if (!ikIn(c, l) || o) { ev.push({ k: 'bump', u, c, l }); ikKizu(S, u, 1, ev, by); if (o) ikKizu(S, o, 1, ev, by); return false; } u.c = c; u.l = l; ev.push({ k: 'mv', u, c, l }); return !ikOchi(S, u, ev, by);
}
function ikOchi(S, u, ev, by) { // 池に落ちたか
  if (!ikIke(S, u.c, u.l) || u.t === 'yo' && IKF[u.k].fly) return false; ev.push({ k: 'ike', u }); if (u.t === 'yo' && IKF[u.k].big) { ikKizu(S, u, 3, ev, by); return u.dead; } u.hp = 0; u.dead = 1; if (u.t === 'yo') S.kill.push('ike'); ev.push({ k: 'die', u, by: 'ike' }); return true;
}
function ikAruke(S, u, m) { // 歩いて行ける升。猫は猫を、妖怪は妖怪をすりぬける
  const D = { [u.l * IKC + u.c]: 0 }, Q = [[u.c, u.l]], R = [[u.c, u.l]]; while (Q.length) { const [c, l] = Q.shift(), d = D[l * IKC + c]; if (d >= m) continue; for (const [a, b] of IKD) { const x = c + a, y = l + b, k = y * IKC + x; if (!ikIn(x, y) || D[k] !== undefined) continue; const o = ikAt(S, x, y); if (o && o.t !== u.t || ikIke(S, x, y) && !(u.t === 'yo' && IKF[u.k].fly)) continue; D[k] = d + 1; Q.push([x, y]); if (!o) R.push([x, y]); } } return R;
}
function ikMato(S, u) { // 技の届く升
  const R = []; if (u.w === 1) { for (const [a, b] of IKD) for (let n = 2; n < IKC; n++) if (ikIn(u.c + a * n, u.l + b * n)) R.push([u.c + a * n, u.l + b * n, a, b]); return R; }
  for (const [a, b] of IKD) { if (u.w === 0) { const o = ikAt(S, u.c + a, u.l + b); if (o && o.t !== 'iwa' && o.t !== 'to') R.push([o.c, o.l, a, b]); continue; } for (let n = 1; n < IKC; n++) { const c = u.c + a * n, l = u.l + b * n; if (!ikIn(c, l)) break; const o = ikAt(S, c, l); if (!o) continue; if (u.w === 2) { if (n > 1 && o.t !== 'iwa' && o.t !== 'to') R.push([c, l, a, b]); break; } if (o.t === 'iwa' || o.t === 'to') continue; R.push([c, l, a, b]); } } return R;
}
function ikWaza(S, u, [c, l, a, b], ev) { // 技を出す
  u.done = 1; u.mvd = 1; ev.push({ k: 'waza', u, c, l, a, b }); if (u.w === 0) { const o = ikAt(S, c, l); ikKizu(S, o, 2, ev, 'ne'); ikOsu(S, o, a, b, ev, 'ne'); }
  else if (u.w === 1) { const o = ikAt(S, c, l); if (o) ikKizu(S, o, 1, ev, 'ne'); for (const [x, y] of IKD) { const q = ikAt(S, c + x, l + y); if (q) ikOsu(S, q, x, y, ev, 'ne'); } }
  else if (u.w === 2) { const o = ikAt(S, c, l); while (!o.dead && Math.abs(o.c - u.c) + Math.abs(o.l - u.l) > 1) if (!ikOsu(S, o, -a, -b, ev, 'ne')) break; }
  else { const L = []; for (let n = 1; n < IKC; n++) { const o = ikAt(S, u.c + a * n, u.l + b * n); if (o) L.push(o); } for (const o of L.reverse()) ikOsu(S, o, a, b, ev, 'ne'); }
}
function ikSaki(S, u, c, l, [a, b]) { // この升からこの向きに攻めると、どこに当たるか
  const F = IKF[u.k]; if (F.a === 'te') return [[c + a, l + b]]; if (F.a === 'yomo') return IKD.map(([x, y]) => [c + x, l + y]); for (let n = 1; n < IKC; n++) { const x = c + a * n, y = l + b * n; if (!ikIn(x, y)) return F.a === 'yumi' ? [] : [[x - a, y - b]]; const o = ikAt(S, x, y); if (o && o !== u) return [[x, y]]; if (F.a === 'tobi' && ikIke(S, x, y)) return [[x, y]]; } return [];
}
function ikSeme(S, u, ev) { // 予告どおりに攻める
  if (u.dead || !u.pl) return; const F = IKF[u.k], [a, b] = u.pl; u.pl = null; ev.push({ k: 'seme', u, a, b }); if (F.a === 'te' || F.a === 'yomo') { for (const [c, l] of ikSaki(S, u, u.c, u.l, [a, b])) { const o = ikIn(c, l) && ikAt(S, c, l); if (o) ikKizu(S, o, F.d, ev, 'yo'); } return; }
  for (let n = 1; n < IKC; n++) { const c = F.a === 'tobi' ? u.c + a : u.c + a * n, l = F.a === 'tobi' ? u.l + b : u.l + b * n; if (!ikIn(c, l)) { if (F.a === 'yumi') ev.push({ k: 'hi', u, c, l }); return; } const o = ikAt(S, c, l); if (o) { if (F.a === 'yumi') ev.push({ k: 'hi', u, c, l }); ikKizu(S, o, F.d, ev, 'yo'); if (F.a === 'tobi') ikKizu(S, u, 1, ev, 'yo'); return; } if (F.a === 'tobi') { u.c = c; u.l = l; ev.push({ k: 'mv', u, c, l }); if (ikOchi(S, u, ev, 'yo')) return; } }
}
function ikKangae(S, u, rnd) { // 妖怪が、行き先と攻める向きを決める
  const F = IKF[u.k]; let B = null, v = -1e9; const nerai = new Set(S.U.filter(o => o !== u && !o.dead && o.pl).flatMap(o => ikSaki(S, o, o.c, o.l, o.pl).map(([c, l]) => l * IKC + c))); const gusoku = S.U.filter(o => !o.dead && (o.t === 'to' || o.t === 'ne'));
  for (const [c, l] of ikAruke(S, u, F.m)) for (const d of F.a === 'yomo' ? [IKD[0]] : IKD) { let n = rnd() * 1.6; const c0 = u.c, l0 = u.l; u.c = c; u.l = l; for (const [x, y] of ikSaki(S, u, c, l, d)) { const o = ikIn(x, y) && ikAt(S, x, y); if (o) n += o.t === 'to' ? 7 : o.t === 'ne' ? 5 : o.t === 'yo' ? -6 : 0; } u.c = c0; u.l = l0; if (nerai.has(l * IKC + c)) n -= 4; if (S.sp.some(o => o.c === c && o.l === l)) n -= 2; for (const [x, y] of IKD) if (ikIn(c + x, l + y) && ikIke(S, c + x, l + y) && !F.fly) n -= .7; n -= Math.min(...gusoku.map(o => Math.abs(o.c - c) + Math.abs(o.l - l))) * .5; if (n > v) { v = n; B = [c, l, d]; } }
  if (B) { u.c = B[0]; u.l = B[1]; u.pl = B[2]; }
}
let ikId = 1;
const ikYo = (k, c, l) => ({ id: ikId++, t: 'yo', k, c, l, hp: IKF[k].hp, max: IKF[k].hp, pl: null });
function ikAki(S, rnd, lo = 5) { // わいて出る升
  const L = []; for (let c = lo; c < IKC; c++) for (let l = 0; l < IKR; l++) if (!ikAt(S, c, l) && !ikIke(S, c, l) && !S.sp.some(o => o.c === c && o.l === l)) L.push([c, l]); return L[Math.floor(rnd() * L.length)];
}
function ikNarabe(w, gate, rnd) { // 局のはじめの盤
  const M = IKM[w], S = { P: [], U: [], sp: [], gate, n: M.t, w, kill: [], tn: 0 }; M.m.forEach((s, l) => [...s].forEach((x, c) => { if (x === '~') S.P.push(l * IKC + c); else if (x === 'T' || x === '#') S.U.push({ id: ikId++, t: x === 'T' ? 'to' : 'iwa', c, l, hp: 1, max: 1 }); else if (x > '0' && x < '5') S.U.push({ id: ikId++, t: 'ne', w: +x - 1, c, l, hp: 3, max: 3, mvd: 0, done: 0 }); }));
  M.f.forEach((k, i) => { const [c, l] = k === 'tsuchigumo' ? [6, 1] : ikAki(S, rnd); S.U.push(ikYo(k, c, l)); }); for (const u of S.U) if (u.t === 'yo') ikKangae(S, u, rnd); ikMaku(S, rnd); return S;
}
function ikMaku(S, rnd) { const L = (IKM[S.w].s[S.tn] || []).slice(0, Math.max(1, 3 - (S.ama || 0))); S.sp = []; if (S.U.filter(u => u.t === 'yo' && !u.dead).length >= (S.w === 6 ? 5 : 6)) return; for (const k of L) { const q = ikAki(S, rnd); if (q) S.sp.push({ k, c: q[0], l: q[1] }); } } // つぎにわく場所の予告
const ikYosou = S => { const C = ikUtsusu(S), ev = [], g = C.gate; for (const u of C.U) if (u.t === 'yo') ikSeme(C, u, ev); return { to: g - C.gate, ne: C.U.filter((u, i) => u.t === 'ne' && u.hp < S.U[i].hp).length, yo: C.U.filter((u, i) => u.t === 'yo' && u.dead && !S.U[i].dead).length }; }; // 番を終えたら、どうなるか
/* ---------- 進め方 ---------- */
function ikStart(ch) {
  const o = G.mm, w = IKCH[ch], ama = ch === (o && o.ch0) && o.gate <= 0 ? o.ama + 1 : 0; G.en = []; G.es = []; G.shots = []; G.fx = [];
  G.mm = { t: 0, ch0: ch, w, ama, gate: 9, gmax: 9 + Math.min(3, ama), gh: 0, ki: 0, sel: -1, last: G.pl.who, mode: 'mv', tg: null, pv: null, cur: [3, 2], kb: 0, V: {}, H: [], ph: 'hajime', pt: 0, q: [], ou: null, dawn: w / 7, end: 0, rep: 0, zn: '', tip: { sel: 0, mv: 0, wz: 0, en: 0, ou: 0 }, nk: o ? o.nk : 0, nd: o ? o.nd : 0, ni: o ? o.ni : 0, info: null, cats: [0, 1, 2, 3].map(who => ({ who, away: 0 })), foes: [] }; G.mm.gate = G.mm.gmax;
  Object.assign(G.pl, { x: -600, y: GY, dead: 0, hp: G.pl.C.hp, inv: 0 }); G.cam = 0; G.boss = null; G.mm.zn = st.zones[ch][1]; ikKyoku();
}
function ikKyoku() { const K = G.mm; K.S = ikNarabe(K.w, K.gate, R0); K.S.ama = K.ama; K.V = {}; for (const u of K.S.U) { const n = u.t === 'yo' ? 60 : u.t === 'ne' ? -60 : 0; K.V[u.id] = { x: IKX(u.c) + n, y: IKY(u.l), hp: u.hp, d: u.t === 'yo' ? -1 : 1, t: u.id * 17 % 60, a: 0, hit: 0 }; } K.H = []; K.sel = -1; K.tg = K.pv = null; K.ph = 'hajime'; K.pt = 0; K.yo = ikYosou(K.S); if (K.w === 6) { Snd.play('oniHoe'); G.shake = 10; } }
const ikNeko = w => G.mm.S.U.find(u => u.t === 'ne' && u.w === w), ikMy = () => G.mm.ph === 'te' && !G.mm.ou && !G.mm.end;
function ikMiseru(ev) { // 盤で起きたことを、絵と音にする
  const K = G.mm; let n = 0; for (const e of ev) { const u = e.u, V = K.V[u.id] || (K.V[u.id] = { x: IKX(u.c), y: IKY(u.l), hp: u.hp, d: -1, t: 0, a: 0, hit: 0 }), x = IKX(u.c), y = IKY(u.l);
    if (e.k === 'hit') { V.hit = 14; fx('cut', x, y - 12, { life: 14 }); fx('msg', x, y - 30 - n++ % 3 * 8, { s: '-' + e.n, vy: -.4, life: 44, size: 15 }); Snd.play('hit', x); } else if (e.k === 'to') { K.gh = 16; G.hurts++; G.shake = Math.max(G.shake, 7); V.hit = 18; fx('msg', x, y - 38, { s: '灯が消えた', vy: -.4, life: 54, size: 14 }); for (let i = 0; i < 5; i++) fx('spark', x, y - 20, { vx: (R0() - .5) * 4, vy: -R0() * 3, life: 20 }); Snd.play('slam', x); }
    else if (e.k === 'bump') { V.bu = [e.c - u.c, e.l - u.l, 12]; fx('dust', x, y, { life: 16 }); Snd.play('land', x); } else if (e.k === 'ike') { for (let i = 0; i < 4; i++) fx('splash', x + (i - 1.5) * 8, y, { life: 22 }); Snd.play('wave', x); }
    else if (e.k === 'waza') { V.a = 18; V.ak = ['slash', 'bomb', 'slash', 'throw'][u.w]; if (e.a) V.d = e.a; K.wz = { w: u.w, t: 0, x0: IKX(u.c), y0: IKY(u.l) - 14, x1: IKX(e.c), y1: IKY(e.l) - 10, a: e.a, b: e.b }; Snd.play(['zan', 'boom', 'tsukami', 'kaze'][u.w], x); Snd.meow && 0; }
    else if (e.k === 'seme') { V.lu = [e.a, e.b, 16]; if (e.a) V.d = e.a; if (IKF[u.k].big) { G.shake = 9; Snd.play('slam', x); } else Snd.play('slash', x); } else if (e.k === 'hi') K.hi = { t: 0, x0: x, y0: y - 14, x1: IKX(e.c), y1: IKY(e.l) - 10 };
    else if (e.k === 'die') { for (let i = 0; i < 6; i++) fx(i % 2 ? 'wisp' : 'puff', x + (R0() - .5) * 18, y - R0() * 24, { vy: -.6, life: 30 }); if (u.t === 'ne') { mmSay(x, y - 34, 'にゃー…', 18); Snd.meow('down', u.w); G.hurts++; } else { const by = e.by === 'ike' ? 2 : e.by === 'yo' ? 1 : 0; G.kills++; if (by === 1) K.nd++; if (by === 2) K.ni++; addScore((IKF[u.k].big ? 8000 : 500) + by * 300); K.ki = Math.min(MKI, K.ki + 10 + by * 5); if (by) mmSay(x, y - 40, by === 1 ? '同士討ち' : '池ぽちゃ', 15); Snd.play('die', x); if (HFOE[u.k] && u.k !== 'kogumo') Zukan.add(u.k); } } }
}
function ikKousin() { const K = G.mm; if (K.S.gate !== K.gate) { K.gate = Math.max(0, K.S.gate); } K.yo = ikYosou(K.S); K.tg = K.pv = null; K.cats.forEach(q => { const u = ikNeko(q.who); q.away = u.dead ? 99 : 0; }); } // 盤が変わったあと
function ikOwari() { // 負けか、局の終わりか
  const K = G.mm; if (K.gate <= 0) { K.gate = 0; G.falls++; G.state = 'over'; G.t = 0; return true; } const bo = K.w === 6 && !K.S.U.some(u => u.k === 'tsuchigumo' && !u.dead); if (bo || K.S.n <= 0) { if (K.w === 6 && !bo) return false; if (bo) for (const u of K.S.U) if (u.t === 'yo' && !u.dead) { const ev = []; ikKizu(K.S, u, 99, ev, 'ne'); ikMiseru(ev); } K.ph = 'kachi'; K.pt = 0; K.S.sp = []; for (const u of K.S.U) u.pl = null; K.sel = -1; return true; } return false;
}
function ikTsugi() { // つぎの局へ
  const K = G.mm; if (K.w === 6) { K.end = 1; return; } addScore(1000 + K.S.U.filter(u => u.t === 'ne' && !u.dead).length * 250); K.w++; const c = IKCH.indexOf(K.w); if (c > 0) { K.ch0 = c; K.ama = 0; G.jz[c - 1] = 1; Tsuzuki.put(c - 1); K.gate = Math.min(K.gmax, K.gate + 4); K.zn = st.zones[c][1]; Snd.play('suzu'); } else { K.gate = Math.min(K.gmax, K.gate + 1); Snd.play('item'); } ikKyoku();
}
function ikBanStep() { // 妖怪の番。ひとつずつ、順に動く
  const K = G.mm, S = K.S; if (--K.wait > 0) return; const u = K.q.shift(); if (u) { const a = S.U.find(o => o.id === u); if (!a || a.dead) return; const ev = []; ikSeme(S, a, ev); ikMiseru(ev); K.gate = Math.max(0, S.gate); K.wait = ev.length > 1 ? 34 : 14; return; }
  if (K.sub === 0) { K.sub = 1; K.wait = 14; S.n--; S.tn++; if (ikOwari()) return; if (K.w === 6 && S.n < 1) S.n = 1; for (const o of S.sp) { const b = ikAt(S, o.c, o.l), ev = []; if (b) { ikKizu(S, b, 1, ev, b.t === 'yo' ? 'yo' : 'ne'); ikMiseru(ev); mmSay(IKX(o.c), IKY(o.l) - 30, 'ふたをした', 14); addScore(200); } else { const n = ikYo(o.k, o.c, o.l); S.U.push(n); K.V[n.id] = { x: IKX(o.c), y: IKY(o.l) + 16, hp: n.hp, d: -1, t: 0, a: 0, hit: 0 }; for (let i = 0; i < 3; i++) fx('dust', IKX(o.c) + (i - 1) * 8, IKY(o.l), { life: 18 }); Snd.play('land', IKX(o.c)); } } S.sp = []; if (S.gate <= 0) ikOwari(); return; }
  if (K.sub === 1) { K.sub = 2; K.wait = 26; for (const o of S.U) if (o.t === 'yo' && !o.dead) ikKangae(S, o, R0); ikMaku(S, R0); if (K.w === 6 && S.tn >= 6 && !S.sp.length) { const q = ikAki(S, R0); if (q) S.sp.push({ k: 'kogumo', c: q[0], l: q[1] }); } return; } K.ph = 'te'; for (const o of S.U) if (o.t === 'ne') { o.mvd = o.done = 0; } K.H = []; ikKousin(); Snd.play('nekoDon');
}
function ikEndTurn() { const K = G.mm; if (!ikMy()) return; K.tip.en++; K.sel = -1; K.tg = K.pv = null; K.ph = 'yo'; K.q = K.S.U.filter(u => u.t === 'yo' && !u.dead).map(u => u.id); K.sub = 0; K.wait = 10; Snd.play('donden'); }
function ikMatta() { const K = G.mm; if (!ikMy()) return; if (K.tg) { K.tg = K.pv = null; return Snd.play('pick'); } const o = K.H.pop(); if (!o) return Snd.play('hazure'); K.S = o.S; K.ki = o.ki; G.score = o.sc; G.kills = o.kl; K.nd = o.nd; K.ni = o.ni; G.hurts = o.hu; K.gate = K.S.gate; ikKousin(); K.sel = o.sel; K.mode = ikNeko(o.sel) && ikNeko(o.sel).mvd ? 'wz' : 'mv'; Snd.play('nekoKa'); } // 待った
const ikKiroku = () => { const K = G.mm; K.H.push({ S: ikUtsusu(K.S), sel: K.sel, ki: K.ki, sc: G.score, kl: G.kills, nd: K.nd, ni: K.ni, hu: G.hurts }); };
function ikPick(w) { const K = G.mm, u = ikNeko(w); K.tg = K.pv = null; if (u.dead) return Snd.play('hazure'); K.last = w; if (K.sel === w) { if (u.done) K.sel = -1; else ikMode(); return; } K.sel = w; K.mode = u.mvd ? 'wz' : 'mv'; K.tip.sel++; Snd.play('pick'); }
function ikMode() { const K = G.mm, u = K.sel >= 0 && ikNeko(K.sel); if (!u || u.done) return Snd.play('hazure'); K.tg = K.pv = null; K.mode = K.mode === 'mv' || u.mvd ? 'wz' : 'mv'; Snd.play('pick'); }
function ikTame(m) { const K = G.mm, C = ikUtsusu(K.S), ev = []; ikWaza(C, C.U.find(u => u.t === 'ne' && u.w === K.sel), m, ev); K.tg = m; K.pv = { S: C, ev, yo: ikYosou(C) }; Snd.play('pick'); } // ためし指し
function ikKime() { const K = G.mm, u = ikNeko(K.sel), ev = []; ikKiroku(); K.tip.wz++; ikWaza(K.S, u, K.tg, ev); ikMiseru(ev); ikKousin(); K.sel = -1; if (K.gate <= 0 || K.w === 6 && !K.S.U.some(o => o.k === 'tsuchigumo' && !o.dead)) ikOwari(); }
function ikCell(c, l) {
  const K = G.mm, S = K.S, o = ikAt(S, c, l), u = K.sel >= 0 ? ikNeko(K.sel) : null; K.cur = [c, l]; K.info = null; if (K.tg && K.tg[0] === c && K.tg[1] === l) return ikKime();
  if (u && !u.done) { const M = ikMato(S, u).find(m => m[0] === c && m[1] === l); if (M && (K.mode === 'wz' || o && o.t === 'yo')) { K.mode = 'wz'; return ikTame(M); } if (K.mode === 'mv' && !u.mvd && !o && ikAruke(S, u, IKW[u.w].m).some(([a, b]) => a === c && b === l)) { ikKiroku(); K.tip.mv++; u.c = c; u.l = l; u.mvd = 1; ikKousin(); K.mode = 'wz'; Snd.play('jump', IKX(c)); return; } }
  K.tg = K.pv = null; if (o && o.t === 'ne') return ikPick(o.w); if (o && o.t === 'yo') { K.info = o.id; K.sel = -1; return Snd.play('pick'); } K.sel = -1;
}
function ikOugi() { const K = G.mm; if (K.ki < MKI || !ikMy()) return Snd.play('hazure'); K.ki = 0; K.tip.ou++; K.tg = K.pv = null; K.ou = { who: K.last, t: 0, l: 0, x: 60, y: 130, tx: 190, ty: 130 }; G.ouN++; Snd.play('ougi'); Snd.meow('ougi', K.last); }
function ikOuStep() {
  const K = G.mm, o = K.ou, t = ++o.t - OUMAE, S = K.S; if (t === 28) { const ev = [], Y = S.U.filter(u => u.t === 'yo' && !u.dead); if (o.who === 0) for (const u of Y) ikKizu(S, u, 1, ev, 'ne'); else if (o.who === 1) for (const u of [...Y].sort((a, b) => b.c - a.c)) ikOsu(S, u, 1, 0, ev, 'ne'); else if (o.who === 2) for (const u of S.U) { if (u.t === 'ne') { if (u.dead) { const q = ikAkiNe(S); if (!q) continue; [u.c, u.l] = q; } u.dead = 0; u.hp = u.max; u.mvd = u.done = 0; } } else for (const u of Y) u.pl = null; Snd.play(['zan', 'ryu', 'chagama', 'kaze'][o.who]); ikMiseru(ev); K.H = []; ikKousin(); if (ikOwari()) { K.ou = null; return; } } if (t > 74) K.ou = null;
}
const ikAkiNe = S => { for (let c = 0; c < IKC; c++) for (let l = 0; l < IKR; l++) if (!ikAt(S, c, l) && !ikIke(S, c, l)) return [c, l]; };
function ikStep(k, hit) {
  const K = G.mm; if (K.zn && G.intro < 1) { G.zname = { s: K.zn, t: 0 }; K.zn = ''; } if (G.zname && ++G.zname.t > 120) G.zname = null; if (G.card && ++G.card.t > 130) G.card = null; if (G.intro && --G.intro === CALL) Snd.play('donden'); G.time++; K.t++; if (G.stop) G.stop = 0; if (K.gh) K.gh--; K.dawn += (K.w / 7 - K.dawn) * .01;
  for (const u of K.S.U) { const V = K.V[u.id]; if (!V) continue; V.t++; for (const n of ['a', 'hit']) if (V[n]) V[n]--; for (const n of ['bu', 'lu']) if (V[n] && --V[n][2] <= 0) V[n] = null; const x = IKX(u.c), y = IKY(u.l), d = Math.hypot(x - V.x, y - V.y), v = Math.min(d, Math.max(2.4, d * .16)); V.go = d > 1; if (d > .1) { if (Math.abs(x - V.x) > 2 && !V.hit) V.d = Math.sign(x - V.x); V.x += (x - V.x) / d * v; V.y += (y - V.y) / d * v; } else if (!V.a && !V.lu && u.t === 'ne') V.d = 1; V.out = u.dead ? (V.out || 0) + 1 : 0; } if (K.wz && ++K.wz.t > 22) K.wz = null; if (K.hi && ++K.hi.t > 16) K.hi = null;
  if (G.intro > 60) { stepFx(); return; } if (!K.ou) ikKeys(k, hit); if (K.end) { if (++K.end === 90) { addScore(Math.ceil(K.gate) * 5500 + (K.nd + K.ni) * 400); const v = () => stageClear(); monoOpen(st.mm.end, v); if (G.state !== 'mono') v(); } } else if (K.ou) ikOuStep(); else if (K.ph === 'hajime') { if (++K.pt > 50 && !G.intro) { K.ph = 'te'; ikKousin(); } } else if (K.ph === 'yo') ikBanStep(); else if (K.ph === 'kachi') { if (++K.pt > 100) ikTsugi(); }
  stepFx(); if (K.ki >= MKI && !K.full) { K.full = 1; Snd.play('kiFull'); } if (K.ki < MKI) K.full = 0;
}
/* ---------- 操作 ---------- */
const IKB = [[4, 48], [56, 48], [108, 56]]; // 待った、動く/技、番を終える
function ikTap(x, y) {
  const K = G.mm; K.kb = 0; if (x > 350 && y < 30) { G.state = 'pause'; return; } if (!ikMy()) return; if (y >= MMP.y - 1) { if (x < 54) return ikMatta(); if (x < 106) return ikMode(); if (x < 166) return ikEndTurn(); for (let i = 0; i < 4; i++) if (x >= MMP.cat(i) && x < MMP.cat(i) + 36) return ikPick(i); if (x >= MMP.ou[0]) ikOugi(); return; }
  const c = Math.round((x - IKX(0)) / 37), l = Math.round((y - IKY(0) + 6) / 24); if (ikIn(c, l)) ikCell(c, l); else { K.sel = -1; K.tg = K.pv = K.info = null; }
}
function ikKeys(k, hit) {
  const K = G.mm, D = ['left', 'right', 'up', 'down']; K.rep = D.some(d => k[d]) ? K.rep + 1 : 0; for (const [d, i, v, m] of [['left', 0, -1, IKC], ['right', 0, 1, IKC], ['up', 1, -1, IKR], ['down', 1, 1, IKR]]) if (hit(d) || k[d] && K.rep > 16 && K.rep % 5 === 0) { K.cur[i] = clamp(K.cur[i] + v, 0, m - 1); K.kb = 1; }
  if (!ikMy()) return; if (hit('fire')) { K.kb = 1; ikCell(...K.cur); } if (hit('jump')) { K.kb = 1; if (K.sel >= 0 && !ikNeko(K.sel).done) ikMode(); else ikMatta(); } if (hit('bomb')) { K.kb = 1; if (K.sel >= 0 || K.tg) { K.sel = -1; K.tg = K.pv = null; } else ikEndTurn(); } if (hit('sp')) ikOugi();
}
const ikKazu = n => '〇一二三四五六七八九'[clamp(n, 0, 9)];
const ikTip = K => { // 読みの助け
  const S = K.S, u = K.sel >= 0 ? ikNeko(K.sel) : null, Y = (K.pv || K).yo; if (K.ph === 'yo') return ''; if (K.ph === 'kachi') return K.w === 6 ? '' : '守りぬいた。つぎの局へ'; if (K.ph !== 'te') return st.mm.hint[K.w];
  if (K.pv) { const k = K.pv.S.kill.length - S.kill.length, d = K.yo.to - Y.to, go = say('もう一度Zで決める', 'もう一度ふれると決まる'); return (K.pv.S.gate < S.gate ? 'それでは、灯籠にあたる' : K.pv.S.U.some((q, i) => q.t === 'ne' && q.hp < S.U[i].hp) ? '仲間にもあたる' : k ? ikKazu(k) + '体、倒せる' : d > 0 ? '灯籠を、' + ikKazu(d) + 'つ救える' : d < 0 ? 'かえって、灯籠があぶない' : Y.yo > K.yo.yo ? '同士討ちをさそえる' : '押す先をたしかめよう') + '。' + go; }
  if (K.info) { const o = S.U.find(o => o.id === K.info); if (o && !o.dead) return IKF[o.k].n + '。' + IKF[o.k].memo; } if (u) return K.mode === 'mv' && !u.mvd ? CATS[u.w].name + '。' + (K.tip.mv < 1 ? '青い升へ動ける' : IKW[u.w].memo) : CATS[u.w].name + '。' + IKW[u.w].memo;
  if (K.tip.sel < 1) return say('矢印とZで、猫をえらぶ', '猫にふれて、えらぼう'); if (K.ki >= MKI && K.tip.ou < 1) return say('Fで奥義', '気が満ちた。右下の奥義にふれよう'); if (Y.to > 0) return 'このまま番を終えると、灯が' + ikKazu(Y.to) + 'つ消える'; if (Y.ne) return '灯籠は無事。猫があぶない'; const nk = S.U.some(q => q.t === 'ne' && !q.dead && !q.done); return Y.yo ? '同士討ちになる。よい形だ' : nk ? S.sp.length ? '灯籠は無事。わく場所に乗れば、ふたができる' : '灯籠は無事。手のあいた猫がいる' : say('Cで番を終える', '番を終えよう');
};
const STAGE17 = mmStage({ name: '石庭の一手', num: '特別な幕・八', bgm: 'stage17', boss: 'tsuchigumo', bossName: '土蜘蛛', mk: 'sekitei', koe: ['いざ、対局', '勝負あり'], zones: ['序の局', '中の局', '終いの局'] }, {
  W: IKM, hiru: 1, end: 'sekiteiEnd', gate: '灯', saved: '守りぬいた灯', lost: '灯が消えた回数', hint: ['赤い升が、つぎに打たれる所。相手を押して、ずらそう', '提灯の火は、最初に当たった者を焼く。妖怪でもよい', '輪入道は、まっすぐ走る。池の手前に立たせよう', '河童は泳ぐ。塗壁は、池に落とすのが早い', '狐火の通り道に、ほかの妖怪を置いてみよう', '五番つづく。無理に倒さず、ずらして守ろう', '糸が鳴る。大きな影が、庭におりてくる']
});
Object.assign(STAGE17.ex, { start: () => { G.mm = null; ikStart(0); }, from: i => { G.falls = 1; G.hurts = 1; for (let j = 0; j < i; j++) G.jz[j] = 1; ikStart(i); }, again: () => ikStart(G.mm.ch0), step: ikStep, tap: ikTap, bgm: () => G.mm && G.mm.w === 6 ? 'boss10' : 'stage17', rows: s => [['守りぬいた灯', Math.ceil(G.mm.gate) + '/' + G.mm.gmax], ['倒した妖怪', G.kills + '体'], ['同士討ちと池ぽちゃ', G.mm.nd + G.mm.ni + '体'], ['かかった時間', s], [STAGE17.mm.lost, G.falls + '回'], ['この幕の得点', G.score - G.base]] });
STAGES.push(STAGE17);
Object.assign(MONO, {
  sekitei: ['古い寺の石庭に、ふしぎな灯籠がならんでいる。', '灯が消えると、眠っていた妖怪が目をさます。', '「力で勝てぬなら、頭で勝つにゃ」', '相手の一手先を読み、静かな庭を守りぬけ。'],
  sekiteiEnd: ['さいごの一手で、庭はしずけさを取りもどした。', '負けた妖怪が、もう一局とせがんでいる。', '四匹は碁盤をかこみ、朝まで打ちつづけた。', '灯籠の火が、にゃあと笑うようにゆれた。']
});
