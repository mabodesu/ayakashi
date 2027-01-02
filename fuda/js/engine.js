// 自動対戦。node sim.js <試合数>
(function (root) {
const NODE = typeof module === 'object', DK = NODE ? require('./cards.js') : root.DK;
let seed = 1; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const val = (c, n, cheer, drum, st) => { if (c.hero) return c.p; let v = Math.max(0, c.p + (c.m || 0)); if (st && c.fx !== 'dry') v = Math.min(1, v); if (c.ab === 'bond' && !c.seal) v *= n[c.n]; v += cheer - (c.ab === 'cheer' && !c.seal ? 1 : 0); return drum ? v * 2 : v; };
function rowVals(S, s, r) { const R = S.b[s][r], n = {}; let ch = 0; for (const c of R) { if (!c.seal) { n[c.n] = (n[c.n] || 0) + 1; if (c.ab === 'cheer') ch++; } } return R.map(c => val(c, n, ch, S.drum[s][r], S.storm[r])); }
const score = (S, s) => { let t = 0; for (let r = 0; r < 3; r++) for (const v of rowVals(S, s, r)) t += v; return t; };
const clone = S => ({ ...S, h: S.h.map(a => a.slice()), d: S.d.map(a => a.slice()), g: S.g.map(a => a.slice()), b: S.b.map(x => x.map(a => a.slice())), w: S.w.slice(), l: S.l.slice(), pass: S.pass.slice(), n: S.n.slice(), drum: S.drum.map(a => a.slice()), storm: S.storm.slice(), ougi: S.ougi.slice() });
const base = c => c.o || c; // 場を離れた札は、元の強さに戻る
const drop = (S, s, r, c) => { S.b[s][r].splice(S.b[s][r].indexOf(c), 1); S.g[s].push(base(c)); };
const mut = (S, s, r, c, q) => { const d = { ...c, ...q, o: base(c) }; S.b[s][r][S.b[s][r].indexOf(c)] = d; if (!d.hero && d.p + (d.m || 0) <= 0) drop(S, s, r, d); return d; };
const add = (S, s, r, c, k) => mut(S, s, r, c, { m: (c.m || 0) + k });
function best(S, s, rows, ok = () => 1) { let b = null, m = -1; for (const r of rows) rowVals(S, s, r).forEach((v, i) => { const c = S.b[s][r][i]; if (!c.hero && ok(c, v) && v > m) { m = v; b = [r, c]; } }); return b; }
const unit = c => !c.sp && !c.hero;
function skill(S, s, c, r) { // c が今いる場所は s の r 列
  const o = 1 - s, k = c.k, f = c.fx, self = n => n && add(S, s, r, c, n); let q;
  if (f === 'hit' || f === 'hitany') { q = best(S, o, f === 'hit' ? [r] : [0, 1, 2]); if (q) add(S, o, q[0], q[1], -k); }
  if (f === 'sweep') for (const x of S.b[o][r].filter(x => !x.hero)) add(S, o, r, x, -k);
  if (f === 'up') { q = best(S, s, [r], x => x !== c); if (q) add(S, s, r, q[1], k); }
  if (f === 'upall') for (const x of S.b[s][r].filter(x => !x.hero && x !== c)) add(S, s, r, x, k);
  if (f === 'foe') self(k * S.b[o][r].length); if (f === 'grave') self(Math.min(k, S.g[s].filter(unit).length)); if (f === 'lost') self(k * S.l[s]); if (f === 'behind' && diff(S, s) < 0) self(k);
  if (f === 'push') { q = best(S, o, [r]); if (q) { S.b[o][r].splice(S.b[o][r].indexOf(q[1]), 1); S.b[o][(r + 1) % 3].push(q[1]); } }
  if (f === 'seal') { q = best(S, o, [0, 1, 2], x => !x.seal && (x.ab === 'bond' || x.ab === 'cheer')); if (q) mut(S, o, q[0], q[1], { seal: 1 }); }
  if (f === 'steal') { q = best(S, o, [0, 1, 2], x => x.p + (x.m || 0) <= k); if (q) { S.b[o][q[0]].splice(S.b[o][q[0]].indexOf(q[1]), 1); S.b[s][q[0]].push(q[1]); } }
  if (f === 'calm') S.storm[r] = 0; if (f === 'rob') { q = S.g[o].filter(unit).sort((a, b) => b.p - a.p)[0]; if (q) S.g[o].splice(S.g[o].indexOf(q), 1); }
  if (f === 'cyc' && S.d[s].length) { S.h[s].push(S.d[s].pop()); const w = S.h[s].slice().sort((a, b) => (a.sp || a.ab ? 6 : a.p) - (b.sp || b.ab ? 6 : b.p))[0]; S.h[s].splice(S.h[s].indexOf(w), 1); S.d[s].unshift(w); }
}
function killTop(S, sides, rows) { let m = 0, L = []; for (const s of sides) for (const r of rows) rowVals(S, s, r).forEach((v, i) => { const c = S.b[s][r][i]; if (c.hero) return; if (v > m) { m = v; L = []; } if (v === m) L.push([s, r, c]); }); L.forEach(x => drop(S, ...x)); }
function place(S, s, c, r) {
  const t = c.ab === 'spy' ? 1 - s : s; S.b[t][r].push(c);
  if (c.ab === 'spy') for (let i = 0; i < 2 && S.d[s].length; i++) S.h[s].push(S.d[s].pop());
  if (c.ab === 'call') for (const k of ['h', 'd']) for (const x of S[k][s].filter(x => x.n === c.n)) { S[k][s].splice(S[k][s].indexOf(x), 1); S.b[s][r].push(x); }
  if (c.ab === 'heal') { const L = S.g[s].filter(x => !x.sp && !x.hero).sort((a, b) => (b.ab === 'spy') - (a.ab === 'spy') || b.p - a.p); if (L[0]) { S.g[s].splice(S.g[s].indexOf(L[0]), 1); place(S, s, L[0], L[0].row === 9 ? Math.max(0, S.storm.indexOf(0)) : L[0].row); } }
  if (c.ab === 'slay') { const o = 1 - s; if (rowVals(S, o, r).reduce((a, b) => a + b, 0) >= 10) killTop(S, [o], [r]); }
  if (c.fx) skill(S, s, c, r);
}
// 手: {c, r, t} / 奥義 {o}
function moves(S, s) {
  const M = [], seen = new Set();
  for (const c of S.h[s]) { if (seen.has(c.n)) continue; seen.add(c.n);
    if (!c.sp) (c.row === 9 ? [0, 1, 2] : [c.row]).forEach(r => M.push({ c, r }));
    else if (c.sp === 'drum') [0, 1, 2].forEach(r => S.drum[s][r] || M.push({ c, r })); else if (c.sp === 'storm') [0, 1, 2].forEach(r => S.storm[r] || M.push({ c, r }));
    else if (c.sp === 'decoy') S.b[s].forEach((R, r) => R.forEach(t => t.hero || M.push({ c, r, t }))); else M.push({ c }); }
  if (S.ougi[s]) { const k = S.ougi[s]; if (k === 'double') S.drum[s][0] || M.push({ o: k }); else if (k === 'storm') [0, 1, 2].forEach(r => S.storm[r] || M.push({ o: k, r })); else if (k === 'slay') M.push({ o: k }); else if (S.g[s].some(c => !c.sp && !c.hero)) M.push({ o: k }); }
  return M;
}
function apply(S, s, m) {
  if (m.o) { S.ougi[s] = ''; if (m.o === 'double') S.drum[s][0] = 1; if (m.o === 'storm') S.storm[m.r] = 1; if (m.o === 'slay') killTop(S, [1 - s], [0, 1, 2]); if (m.o === 'back') { const c = S.g[s].filter(c => !c.sp && !c.hero).sort((a, b) => (b.ab === 'spy') - (a.ab === 'spy') || b.p - a.p)[0]; S.g[s].splice(S.g[s].indexOf(c), 1); S.h[s].push(c); } return; }
  const { c, r } = m; S.h[s].splice(S.h[s].indexOf(c), 1);
  if (!c.sp) return place(S, s, c, r);
  if (c.sp === 'decoy') { S.b[s][r].splice(S.b[s][r].indexOf(m.t), 1, c.dummy); S.h[s].push(base(m.t)); return; }
  S.g[s].push(c); if (c.sp === 'drum') S.drum[s][r] = 1; if (c.sp === 'storm') S.storm[r] = 1; if (c.sp === 'clear') S.storm = [0, 0, 0]; if (c.sp === 'bomb') killTop(S, [0, 1], [0, 1, 2]);
}
const diff = (S, s) => score(S, s) - score(S, 1 - s);
const ev = (S, s) => moves(S, s).map(m => { const T = clone(S); apply(T, s, m); return { m, d: diff(T, s), k: T.h[s].length }; });
// 素直な打ち手: 一番点差が開く手を出し続ける。自分からは降りない
function plain(S, s) { const d = diff(S, s); if (S.pass[1 - s] && d > 0) return null; const L = ev(S, s).sort((a, b) => b.d - a.d); return L[0] ? L[0].m : null; }
// 考える打ち手: 間者を先に使い、安い札で勝ち、引き時を選ぶ
function think(S, s) {
  const o = 1 - s, d = diff(S, s), L = ev(S, s); if (!L.length) return null; const last = S.w[o] === 1, h = S.h[s].length, ho = S.h[o].length, fin = last && S.w[s] === 1;
  const cost = m => m.o ? 3 : m.c.sp ? (m.c.sp === 'decoy' ? 3 : 5) : m.c.ab === 'heal' ? 6 : m.c.hero ? 9 : m.c.p + (m.c.ab === 'bond' ? 1 : 0);
  if (S.pass[o]) { if (d > 0) return null; const W = L.filter(x => x.d > 0).sort((a, b) => cost(a.m) - cost(b.m)); if (W[0]) return W[0].m; if (!last && (d < -14 || h <= ho)) return null; return L.sort((a, b) => b.d - a.d)[0].m; }
  const spy = L.find(x => x.m.c && x.m.c.ab === 'spy'); if (spy) return spy.m;
  const dec = L.find(x => x.m.t && x.m.t.ab === 'spy'); if (dec) return dec.m;
  if (!last) { const used = S.n[s]; // 1回戦、または1勝したあとの2回戦: 札の枚数を守って引く
    if (S.w[s] === 1) { if (d >= 0 && h <= ho + 1 && used >= 1 || d < -8 || used >= 4) return null; }
    else if (d >= 12 && h >= ho - 1 || h <= 5 && d > 0 || d < -22 || h <= 4) return null; }
  const g = x => (x.d - d) - cost(x.m) * (fin ? 0 : .6); return L.sort((a, b) => g(b) - g(a))[0].m;
}
// 読む打ち手: 相手の手札は見ず、残り札から仮に配って、think 同士で最後まで打ってみて一番勝てる手を選ぶ
let K = NODE && +process.env.K || 24;
function read(S, s) {
  const o = 1 - s, M = moves(S, s), d = diff(S, s); if (S.pass[o] && d > 0) return null; if (!M.length) return null;
  const E = ev(S, s).sort((a, b) => b.d - a.d), T = [null, ...new Set([think(S, s), ...E.slice(0, 5).map(x => x.m), ...E.filter(x => x.m.c && x.m.c.ab === 'spy').map(x => x.m)])].filter((m, i) => m || !i);
  const sc = T.map(() => 0);
  for (let k = 0; k < K; k++) { const B = clone(S), pool = shuf(B.h[o].concat(B.d[o])); B.h[o] = pool.splice(0, B.h[o].length); B.d[o] = pool; shuf(B.d[s]);
    T.forEach((m, i) => { const X = clone(B); if (m) { apply(X, s, m); X.n[s]++; } else X.pass[s] = true; const q = play(X, s ? [k % 2 ? 'plain' : 'think', 'think'] : ['think', k % 2 ? 'plain' : 'think'], 1 - s); sc[i] += q.win === s ? 1 : q.win < 0 ? .4 : 0; }); }
  let b = T.length > 1 ? 1 : 0; sc.forEach((v, i) => { if (v > sc[b]) b = i; }); return T[b];
}
const AI = { plain, think, read }, OU = ['double', 'storm', 'slay', 'back'];
const deck = D => shuf(D.flatMap(c => Array.from({ length: c.cnt }, (_, j) => c.sp === 'decoy' ? { ...c, dummy: { n: '人形', p: 0, row: 0, ab: '' , hero: true} } : { ...c, nm: c.who ? c.who[j] : c.n })));
function game(D, A, trait = true) {
  const S = { h: [[], []], d: D.map(x => deck(DK[x])), g: [[], []], b: [[[], [], []], [[], [], []]], drum: [[0, 0, 0], [0, 0, 0]], storm: [0, 0, 0], ougi: [0, 1].map(() => OU[rnd() * 4 | 0]), w: [0, 0], l: [0, 0], pass: [false, false], n: [0, 0], D, trait, rounds: 0, sd: rnd() * 1e6 | 0 };
  for (const s of [0, 1]) { S.h[s] = S.d[s].splice(-10); for (let i = 0; i < 2; i++) { const c = S.h[s].slice().sort((a, b) => (a.sp || a.ab ? 9 : a.p) - (b.sp || b.ab ? 9 : b.p))[0], dup = S.h[s].find(x => x.ab === 'call' && S.h[s].filter(y => y.n === x.n).length > 1) || (c.p < 5 ? c : 0); if (dup) { S.h[s].splice(S.h[s].indexOf(dup), 1); S.h[s].push(S.d[s].pop()); S.d[s].unshift(dup); } } }
  const t0 = rnd() * 2 | 0; return A ? play(S, A, t0) : { S, t0 }; // A なしなら配りだけ返す
}
// 回の終わり: 勝敗、場の片づけ、勢力の特技。勝った側(引き分けは -1)を返す
function endRound(S) {
  const { D, trait } = S;
    const d = diff(S, 0), win = d > 0 ? 0 : d < 0 ? 1 : -1; for (const s of [0, 1]) if (win !== s) S.l[s]++; if (win >= 0) S.w[win]++;
    for (const s of [0, 1]) { const all = S.b[s].flatMap((R, r) => R.map(c => [c, r])), ord = all.filter(([c]) => !c.hero && base(c).p <= 5); const kept = new Set(all.filter(([c]) => c.fx === 'stay' && !c.old)), keep = trait && D[s] === 'y' && ord.length ? ord.reduce((a, x) => base(x[0]).p > base(a[0]).p ? x : a) : null; for (const x of all) if (x !== keep && !kept.has(x)) S.g[s].push(base(x[0])); S.b[s] = [[], [], []]; if (keep) S.b[s][keep[1]].push(keep[0]); for (const x of kept) S.b[s][x[1]].push({ ...x[0], old: 1, o: base(x[0]) }); 
      if (trait && (D[s] === 'n' && win !== s || D[s] === 'i' && win === s) && S.d[s].length) S.h[s].push(S.d[s].pop()); // 猫は負けた回、犬は勝った回のあとに1枚引く
      if (trait && D[s] === 't' && S.rounds === 1) { const L = S.g[s].filter(c => !c.sp && !c.hero && c.ab !== 'spy').sort((a, b) => b.p - a.p); if (L.length) { const c = L[0]; S.g[s].splice(S.g[s].indexOf(c), 1); S.h[s].push(c); } } // 鳥は1回戦のあと好きな1羽が手札に帰る
 }
    S.drum = [[0, 0, 0], [0, 0, 0]]; S.storm = [0, 0, 0]; S.pass = [false, false]; S.n = [0, 0]; return win;
}
function play(S, A, t) {
  while (S.l[0] < 2 && S.l[1] < 2) { S.rounds++;
    while (!S.pass[0] || !S.pass[1]) { if (!S.pass[t]) { const m = S.h[t].length || S.ougi[t] ? AI[A[t]](S, t) : null; if (m) { apply(S, t, m); S.n[t]++; } else S.pass[t] = true; } t = 1 - t; }
    const win = endRound(S); if (win >= 0) t = win; }
  return { w: S.w, win: S.l[0] < 2 ? 0 : S.l[1] < 2 ? 1 : -1, rounds: S.rounds };
}
function run(D, A, N, trait) { let g = [0, 0, 0], one = [0, 0], r3 = 0; for (let i = 0; i < N; i++) { const q = game(D, A, trait); g[q.win < 0 ? 2 : q.win]++; if (q.w[0]) one[0]++; if (q.w[1]) one[1]++; if (q.rounds === 3) r3++; } const p = x => (100 * x / N).toFixed(1); return `${D[0]}:${A[0]} 勝${p(g[0])} 1勝以上${p(one[0])} | ${D[1]}:${A[1]} 勝${p(g[1])} 1勝以上${p(one[1])} | 分${p(g[2])} 3回戦まで${p(r3)}`; }
// 勝ち筋の確認: 同じ配りを、相手の手札を見ない打ち手(read)に tries 回打たせ、何回勝てるかを数える。相手(think)は毎回同じ考え方で打つ
function solve(D, sd, tries, foe = 'think') { seed = sd; const { S, t0 } = game(D, null); let w = 0; for (let i = 0; i < tries; i++) { seed = sd * 1000 + i; if (play(clone(S), ['read', foe], t0).win === 0) w++; } let p = play(clone(S), ['plain', foe], t0).win === 0; return { w, p }; }
function deal(D, sd) { seed = sd; return game(D, null); }
if (!NODE) { root.ENG = { deal, moves, apply, endRound, rowVals, score, diff, think, read, clone, reseed: v => { seed = v; } }; return; }
// 配り集め: node sim.js deals <組> <欲しい数> <最初の種>
if (require.main === module && process.argv[2] === 'deals') { const [, , , D, N, sd0] = process.argv, L = []; for (let sd = +sd0; L.length < +N && sd < +sd0 + 400; sd++) { const { S, t0 } = deal([...D], sd); if (play(clone(S), ['plain', 'think'], t0).win === 0) continue; const q = solve([...D], sd, 8); if (q.w >= 4) L.push([sd, q.w]); } console.log(JSON.stringify([D, L])); }
else if (require.main === module && process.argv[2] === 'solve') { const [, , , D, N, tries, sd] = process.argv; for (let i = 0; i < +N; i++) { const q = solve([...D], +sd + i * 17, +tries); console.log(D, q.w, q.p ? 1 : 0); } } else if (require.main === module) { const [, , D = 'ny', a = 'plain', b = 'think', N = 200, sd = 7] = process.argv; seed = +sd; console.log(run([...D], [a, b], +N)); }
module.exports = { game, run, solve, deal, moves, apply, endRound, think, play, clone, rowVals };
})(globalThis);
