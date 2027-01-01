// 守る幕の六つ目「迷いの竹林」。決まった道はない。竹垣を置いて道そのものを曲げ、妖怪を遠回りさせる。遊び方のもとは mamoru.js、絵は hd46_chikurin.js
Object.assign(MMF, { // k=光る竹につく傷
  takenoko: { two: 1, hp: 15, v: .36, m: 7, k: 2, s: 500, z: .95, h: 40 }, konoko: { two: 1, hp: 4, v: .62, m: 2, k: 1, s: 150, z: .95, h: 22 }, // 竹の子の妖怪は、倒すと小さな二匹にわかれる
  mukade: { two: 1, hp: 300, v: .42, m: 60, k: 0, s: 8000, big: e => meMukade(e), z: 1, h: 60, n: '大百足', go: 'oniHoe' }
});
const MEXS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(c => 74 + c * 31), MEYS = [80, 105, 130, 155, 180], MEG = [0, 2, 4], MEC = 10, MER = 5; // 升の場所、三つの入口の段
const MEU = { kaki: { n: '竹垣', c: 5, hp: 1, memo: '竹垣。通れなくなり、道が曲がる' }, mochi: { n: 'もち', c: 20, hp: 14, memo: 'とりもち。上を通る妖怪が、おそくなる' }, machi: { n: '町の猫', c: 40, hp: 9, memo: '町の猫。近くの妖怪に石を投げる' } };
const MER_ = [48, 112, 52, 128], MEMO6 = ['まわりの妖怪を、まとめて斬る', '焙烙玉。とどく広さは中くらい', 'お茶をかけて、足をおそくする', '手裏剣が、いちばん遠くまでとどく'];
const MEW = [
  [[0, 'kozo', 4, 2.6, '1'], [13, 'karakasa', 3, 2.6, '1']],
  [[0, 'zori', 5, 1.8, '1'], [10, 'kozo', 5, 1.8, '1'], [20, 'takenoko', 1, 1, '1']],
  [[0, 'takenoko', 3, 3.6, '1'], [12, 'karakasa', 5, 1.8, '1'], [22, 'zori', 6, 1, '1']],
  [[0, 'kozo', 5, 1.8, '02'], [9, 'mame', 5, 1.8, '20'], [20, 'takenoko', 3, 2.4, '02']],
  [[0, 'kamai', 3, 3, '02'], [9, 'karakasa', 6, 1.5, '20'], [19, 'suzume', 3, 2.4, '02']],
  [[0, 'nuri', 2, 5, '02'], [8, 'zori', 9, .9, '20'], [18, 'takenoko', 5, 1.9, '02']],
  [[0, 'kitsune', 7, 1.5, '02'], [11, 'suzume', 5, 1.6, '20'], [20, 'kamai', 4, 2, '02'], [28, 'takenoko', 4, 1.6, '20']],
  [[0, 'takenoko', 7, 1.5, '102'], [12, 'nuri', 3, 3, '021'], [22, 'zori', 10, .7, '012']],
  [[0, 'kamai', 6, 1.5, '021'], [10, 'suzume', 7, 1.2, '102'], [19, 'nuri', 4, 2.2, '120'], [28, 'kitsune', 9, .9, '012']],
  [[2, 'mukade', 1, 1, '1'], [14, 'kozo', 8, 2.6, '02'], [36, 'takenoko', 6, 3, '201'], [56, 'kamai', 4, 4, '02'], [76, 'zori', 12, 1.4, '012'], [98, 'karakasa', 12, 2.4, '120']]
];
const meFusagu = (l, c, q) => mmB(l, c) && mmB(l, c).k !== 'mochi' || G.mm.cats.some(o => o !== q && !o.away && o.l === l && o.c === c);
function meHiro(add, q) { // 光る竹からの歩数。add=[段, 升]をふさいだとして数える
  const D = Array(MEC * MER).fill(-1), W = []; for (let l = 0; l < MER; l++) for (let c = 0; c < MEC; c++) W.push(meFusagu(l, c, q) || add && add[0] === l && add[1] === c); const i0 = 2 * MEC; if (W[i0]) return D; D[i0] = 1; const Q = [i0]; for (let n = 0; n < Q.length; n++) { const i = Q[n], l = i / MEC | 0, c = i % MEC; for (const [a, b] of [[l, c - 1], [l - 1, c], [l + 1, c], [l, c + 1]]) { const j = a * MEC + b; if (a >= 0 && a < MER && b >= 0 && b < MEC && D[j] < 0 && !W[j]) { D[j] = D[i] + 1; Q.push(j); } } } return D;
}
const meTsugi = (D, l, c, pl) => { let r = null, v = D[l * MEC + c]; for (const [a, b] of [[l, c - 1], [l - 1, c], [l + 1, c], [l, c + 1]]) if (a >= 0 && a < MER && b >= 0 && b < MEC) { const d = D[a * MEC + b]; if (d > 0 && d < v) { v = d; r = [a, b]; } } return r; };
function meKazoe(K) { // 道の数えなおし。足あとの絵にも使う
  K.hiro = meHiro(); K.michi = MEG.map(l => { const P = [[VW + 6, MEYS[l]], [MEXS[9], MEYS[l]]]; let q = [l, 9]; for (let n = 0; n < 60 && q; n++) { q = meTsugi(K.hiro, q[0], q[1]); if (q) P.push([MEXS[q[1]], MEYS[q[0]]]); } P.push([46, MEYS[2]]); return P; }); K.nagasa = MEG.map(l => K.hiro[l * MEC + 9]);
}
const meIru = (l, c) => G.mm.foes.some(e => !e.dead && !MMF[e.k].fly && (e.tl === l && e.tc === c || (MMF[e.k].big ? meFushi(e) : [[e.x, e.y]]).some(([x, y]) => Math.abs(x - MEXS[c]) < 20 && Math.abs(y - MEYS[l]) < 14)));
function meDame(l, c, b, q) { // 置けない升か
  if (b === 'mochi') return false; if (q && mmCat(l, c)) return false; if (meIru(l, c)) return true; const D = meHiro([l, c], q); return MEG.some(r => D[r * MEC + 9] < 0) || G.mm.foes.some(e => !e.dead && !MMF[e.k].fly && e.tc >= 0 && e.tl !== undefined && D[e.tl * MEC + e.tc] < 0);
}
const meGate = (e, K, n) => { mmGate(n); for (let i = 0; i < 5; i++) fx('spark', 42, MEYS[2] - 20, { vx: R0() * 3, vy: -R0() * 3, life: 20 }); };
const meD = (x, y, e) => MMF[e.k].big ? Math.min(...meFushi(e).map(([a, b]) => Math.hypot(a - x, b - y))) : Math.hypot(e.x - x, e.y - y); // 大百足は、どの節にも届く
const meSaki = e => MMF[e.k].fly ? e.x / 31 : e.tc < 0 ? 0 : (G.mm.hiro[e.tl * MEC + e.tc] || 0) + Math.hypot(e.x - MEXS[e.tc], e.y - MEYS[e.tl]) / 31; // 光る竹まで、あとどれだけか
const meNerai = (x, y, r) => { let b = null, v = 1e9; for (const e of G.mm.foes) if (!e.dead && e.x < VW - 2 && meD(x, y, e) < r) { const s = meSaki(e); if (s < v) { v = s; b = e; } } return b; };
function meAruku(e, K, v) { // 一歩すすむ。光る竹に着いたら true
  let n = v; while (n > 0) { const tx = e.tc < 0 ? 46 : MEXS[e.tc], ty = MEYS[e.tl], dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > .5) e.d = Math.sign(dx); if (d > n) { e.x += dx / d * n; e.y += dy / d * n; return false; } e.x = tx; e.y = ty; n -= d; if (e.tc < 0) return true; e.ato.push([e.tl, e.tc]); if (e.ato.length > 60) e.ato.shift(); meTsuita(e, K); if (e.tl === 2 && e.tc === 0) { e.tc = -1; continue; } const q = meTsugi(K.hiro, e.tl, e.tc); if (!q) return false; [e.tl, e.tc] = q; } return false;
}
function meTsuita(e, K) { const b = mmB(e.tl, e.tc); if (b && b.k === 'mochi') { e.mo = 62; if (!MMF[e.k].big && --b.hp <= 0) mmBreak(b); Snd.play('tsukami', e.x); } if (e.k === 'kamai' && !e.ki && e.tc < 8) { const w = meTonari(e); if (w) { e.ki = 1; meKiru(w, K, '竹垣を切られた'); } } }
const meTonari = e => G.mm.builds.find(b => b.k === 'kaki' && Math.abs(b.l - e.tl) + Math.abs(b.c - e.tc) === 1);
function meKiru(b, K, s) { b.hp = 0; K.builds = K.builds.filter(o => o !== b); fx('cut', b.x, b.y - 12, { life: 16, big: 1 }); for (let i = 0; i < 6; i++) fx('wood', b.x, b.y - R0() * 18, { vx: (R0() - .5) * 3, vy: -R0() * 3, life: 24 }); mmSay(b.x, b.y - 30, s, 14); Snd.play('kudaku', b.x); meKazoe(K); }
function meModoru(e, n) { // 来た道をもどる
  if (MMF[e.k].fly) { e.x = Math.min(VW + 6, e.x + n); return; } if (!e.ato.length) { e.x = Math.min(VW + 6, e.x + n); return; } const [l, c] = e.ato[e.ato.length - 1], dx = MEXS[c] - e.x, dy = MEYS[l] - e.y, d = Math.hypot(dx, dy); if (d <= n) { e.x = MEXS[c]; e.y = MEYS[l]; e.tl = l; e.tc = c; e.ato.pop(); } else { e.x += dx / d * n; e.y += dy / d * n; }
}
function meFoe(e) {
  const K = G.mm, F = MMF[e.k]; e.t++; if (e.fl) e.fl--; if (e.dead) return false; if (F.big) return F.big(e); if (e.os > 0) e.os--; if (e.mo > 0) e.mo--; const v = F.v * 1.3 * (e.os > 0 ? .55 : 1) * (e.mo > 0 ? .4 : 1);
  if (F.fly) { const dx = 42 - e.x, dy = MEYS[2] - e.y, d = Math.hypot(dx, dy); e.d = -1; if (d < 5) { meGate(e, K, F.k); return false; } e.x += dx / d * v * .8; e.y += dy / d * v * .8; return true; } if (meAruku(e, K, v)) { meGate(e, K, F.k); return false; } return true;
}
// 大百足。長い体で道をうめ、そばの竹垣をかみくだく。光る竹をかじると、また入口から来る
const MEFN = 13, meFushi = e => { const P = [[e.x, e.y]], tr = e.tr || []; for (let i = 1; i < MEFN; i++) { const q = tr[tr.length - 1 - i * 13]; if (!q) break; P.push(q); } return P; };
function meMukade(e) {
  const K = G.mm; e.tr = e.tr || []; const x = e.x, y = e.y, v = MMF.mukade.v * (e.hp < e.max / 2 ? 1.25 : 1) * (e.os > 0 ? .75 : 1); if (e.os > 0) e.os--; const at = meAruku(e, K, v); e.mu = (e.mu || 0) + Math.hypot(e.x - x, e.y - y); while (e.mu >= 1) { e.mu--; e.tr.push([e.x, e.y]); } if (e.tr.length > 190) e.tr.shift();
  if (at) { meGate(e, K, 3); const l = MEG[Math.floor(R0() * 3)]; Object.assign(e, { x: VW + 14, y: MEYS[l], tl: l, tc: 9, tr: [], ato: [], mu: 0 }); } if (++e.c > (e.hp < e.max / 2 ? 260 : 380)) { const b = e.tc >= 0 && meTonari(e); if (b) { e.c = 0; e.ka = 24; meKiru(b, K, 'かみくだかれた'); } } if (e.ka) e.ka--; return true;
}
function meNeko(q) {
  const K = G.mm, N = MMN[q.who], R = MER_[q.who]; if (q.hit) q.hit--; if (q.at > 0 && --q.at === 0) q.arm = 'none'; if (q.cd > 0) q.cd--; q.hp = q.max;
  const tx = MEXS[q.c], ty = MEYS[q.l]; if (q.go) { q.anim += .34; const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy); q.leg = 'run'; if (Math.abs(dx) > 1) q.dir = Math.sign(dx); if (d < 4) { q.x = tx; q.y = ty; q.go = 0; } else { q.x += dx / d * 3.6; q.y += dy / d * 3.6; } return; } q.leg = 'idle';
  if (q.at === 11 && q.pow) { q.pow = 0; for (const e of K.foes) if (!e.dead && e.x < VW && meD(q.x, q.y, e) < R + 4) { const B = MMF[e.k].big; if (q.who === 2) { e.os = 110; fx('splash', B ? q.x + q.dir * 20 : e.x, mmFY(e) - 12, { life: 18 }); } else fx('cut', B ? q.x + q.dir * 20 : e.x, B ? q.y - 14 : mmFY(e) - 14, { life: 12 }); mmHurt(e, q.who === 2 ? 1.5 : 3.4); } Snd.play(q.who === 2 ? 'wave' : 'hit', q.x); }
  if (q.cd > 0) return; const e = meNerai(q.x, q.y, R); if (!e) return; q.dir = Math.sign(e.x - q.x) || 1; q.cd = [42, 104, 62, 33][q.who];
  if (q.who === 0 || q.who === 2) { q.arm = 'slash'; q.at = 17; q.pow = 1; Snd.play('slash', q.x); } else if (q.who === 3) { q.arm = 'throw'; q.at = 12; K.shots.push({ k: 'shu', e, x: q.x + q.dir * 10, y: q.y - 15, t: 0, v: 5.4, d: 1.25 }); Snd.play('throw', q.x); } else { q.arm = 'bomb'; q.at = 18; K.shots.push({ k: 'bomb', x: q.x, y: q.y - 20, x0: q.x, y0: q.y - 20, x1: e.x + (e.x - (e.px || e.x)) * 30, y1: e.y - 4 + (e.y - (e.py || e.y)) * 30, T: 32, t: 0 }); Snd.play('throw', q.x); }
}
function meTama(s) {
  const K = G.mm; s.t++; if (s.k === 'bomb') { const u = s.t / s.T; s.x = lerp(s.x0, s.x1, u); s.y = lerp(s.y0, s.y1, u) - Math.sin(u * Math.PI) * 36; if (u < 1) return true; for (const e of K.foes) { const d = meD(s.x1, s.y1, e); if (!e.dead && d < 38) mmHurt(e, d < 22 ? 5.5 : 3.4); } for (let i = 0; i < 5; i++) fx('puff', s.x + (R0() - .5) * 40, s.y - R0() * 16, { life: 24 }); G.shake = Math.max(G.shake, 2); Snd.play('boom', s.x); return false; }
  const e = s.e; if (e.dead || !K.foes.includes(e) || s.t > 120) return false; let tx = e.x, ty = mmFY(e) - 12; if (MMF[e.k].big) { let m = 1e9; for (const [a, b] of meFushi(e)) { const d = Math.hypot(a - s.x, b - s.y); if (d < m) { m = d; tx = a; ty = b - 8; } } } const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy); if (d < 9) { mmHurt(e, s.d, s.x, s.k); Snd.play('hit', s.x); return false; } s.x += dx / d * s.v; s.y += dy / d * s.v; return true;
}
const STAGE15 = mmStage({ name: '迷いの竹林', num: '特別な幕・六', bgm: 'stage15', boss: 'mukade', bossName: '大百足', mk: 'chikurin', zones: ['朝もやの竹林', '二つの入口', '三方から来る'] }, {
  W: MEW, X: MEXS, Y: MEYS, cw: 31, ch: 25, z: .8, zf: .8, hiru: 1, U: MEU, memo: MEMO6, gx: 42, at: [[2, 4], [1, 2], [3, 3], [2, 1]], money: [60, 180, 320], tsuyo: [1.75, 2.5, 3.2], end: 'chikurinEnd', gate: '竹', abu: '光る竹があぶない', saved: '守りぬいた光る竹', lost: '光る竹をたおされた回数',
  init: K => { const L = [[1, 4], [1, 2], [3, 3], [3, 1]]; K.cats.forEach((q, i) => { [q.l, q.c] = L[i]; q.x = MEXS[q.c]; q.y = MEYS[q.l]; }); K.cur = [2, 5]; meKazoe(K); }, no: meDame, kawari: meKazoe, oshi: e => meModoru(e, MMF[e.k].big ? .5 : 2.4), neko: meNeko, tama: meTama, aruku: meFoe,
  umare: (e, K) => { const l = MEG[e.l]; Object.assign(e, { tl: l, tc: 9, y: MEYS[l], ato: [] }); }, dame: (l, c) => mmSay(MEXS[c], MEYS[l] - 26, meIru(l, c) ? '妖怪がいる' : 'ふさぐと、通れない', 14),
  hazusu: (b, K) => { const n = Math.ceil(MEU[b.k].c * (K.wt < 0 ? 1 : .5)); K.builds = K.builds.filter(o => o !== b); K.money += n; fx('msg', b.x, b.y - 24, { s: '+' + n, vy: -.5, life: 40, size: 15 }); Snd.play('coin', b.x); meKazoe(K); },
  shi: (e, K) => { if (e.k !== 'takenoko') return; for (const s of [-1, 1]) { const h = MMF.konoko.hp * mmTsuyo(); K.foes.push({ ...e, k: 'konoko', dead: 0, hp: h, max: h, x: e.x + s * 5, ato: [...e.ato], t: s * 20 + 40, mo: 0, os: 0, fl: 0 }); } },
  oki: K => { for (const e of K.foes) { e.px = e.qx; e.py = e.qy; e.qx = e.x; e.qy = e.y; } for (const b of K.builds) { b.t++; if (b.at) b.at--; if (b.k === 'machi' && --b.cd <= 0) { const e = meNerai(b.x, b.y, 86); if (e) { b.cd = 74; b.at = 16; b.dir = Math.sign(e.x - b.x) || 1; K.shots.push({ k: 'ishi', e, x: b.x, y: b.y - 18, t: 0, v: 4, d: 1.5 }); Snd.play('nage', b.x); } } } }, mn: K => K.w < 3 ? [1] : K.w < 7 ? [0, 2] : [0, 1, 2]
});
STAGES.push(STAGE15);
Object.assign(MONO, {
  chikurin: ['山のおくの竹林に、ひかる竹が一本だけある。', '夜道の猫を助けてくれる、大切な明かりだ。', 'その光をほしがって、妖怪がおしよせてきた。', '竹垣で道を曲げ、ぐるぐる迷わせてしまおう。'],
  chikurinEnd: ['迷いつかれた妖怪が、すわりこんで寝てしまった。', '四匹は竹垣をはずし、帰り道をあけてやった。', '光る竹が、みんなの足もとを照らしている。', '「もう迷うなよ、にゃあ」']
});
