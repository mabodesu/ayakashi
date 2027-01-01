// 守る幕の九つ目「あやかし関所」。旅人の言い分から、化けている者を見破る。問題はその場で作り、答えが一つに決まる物だけを出す。絵は hd49_sekisho.js
MMF.kyubi = { two: 1, hp: 3, v: 0, m: 0, k: 0, s: 8000, big: () => true, z: 1, h: 90, n: '九尾の狐', go: 'oniHoe' };
const KSN = ['一番', '二番', '三番', '四番', '五番', '六番'], KSK = '〇一二三四五六';
// 組。n=旅人の数 b=化けた者の数の幅 c=言い分の数 k=使う言い分の種類 show=化けた者の数を先に知らせる neko=旅人が四匹の猫
const KSG = [
  { n: 3, b: [1, 1], c: 1, k: 'BG', show: 1 }, { n: 4, b: [1, 2], c: 1, k: 'BGA' }, { n: 4, b: [1, 3], c: 1, k: 'BGAD' },
  { n: 4, b: [1, 3], c: 1, k: 'BGADTU' }, { n: 5, b: [2, 3], c: 1, k: 'BGADTUC' }, { n: 5, b: [2, 4], c: 1, k: 'ADTUCO' }, { n: 6, b: [2, 4], c: 1, k: 'BGADTUCO' },
  { n: 4, b: [1, 3], c: 2, k: 'BGTUC', fox: 1 }, { n: 5, b: [2, 3], c: 2, k: 'BGATUC', fox: 1 },
  { n: 4, b: [1, 1], c: 2, k: 'BGTU', fox: 1, show: 1, neko: 1 }, { n: 5, b: [2, 2], c: 2, k: 'BGATU', fox: 1, show: 1, neko: 1 }, { n: 6, b: [2, 3], c: 2, k: 'BGATUC', fox: 1, neko: 1 }
], KSCH = [0, 3, 7];
/* ---------- 問題作り ---------- 言い分 [種類, x, y] を、だれが化けているか m(ビット)から調べる */
const ksB = (m, i) => m >> i & 1, ksKz = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
function ksHon([t, x, y], i, m, n) { // この言い分は、ほんとうか
  const L = i > 0 && ksB(m, i - 1), R = i < n - 1 && ksB(m, i + 1); return !!(t === 'B' ? ksB(m, x) : t === 'G' ? !ksB(m, x) : t === 'A' ? !ksB(m, x) && !ksB(m, y) : t === 'D' ? ksB(m, x) !== ksB(m, y) : t === 'O' ? ksB(m, x) || ksB(m, y) : t === 'C' ? ksKz(m) === x : t === 'T' ? L || R : !L && !R);
}
const ksBun = ([t, x, y]) => t === 'B' ? KSN[x] + 'は、化けている' : t === 'G' ? KSN[x] + 'は、本物だ' : t === 'A' ? KSN[x] + 'と' + KSN[y] + 'は、どちらも本物だ' : t === 'D' ? KSN[x] + 'と' + KSN[y] + 'の、片方だけ化けている' : t === 'O' ? KSN[x] + 'と' + KSN[y] + 'の、少なくとも片方は化けている' : t === 'C' ? '化けているのは、ちょうど' + KSK[x] + '匹' : t === 'T' ? 'となりに、化けた者がいる' : 'となりは、みな本物だ';
function ksAu(S, m, n, o) { // m だとすると、みなの言い分とつじつまが合うか
  const z = ksKz(m); if (z < 1 || o.show && z !== o.su) return false; for (let i = 0; i < n; i++) { const h = S[i].map(c => ksHon(c, i, m, n)); if (!ksB(m, i)) { if (h.includes(false)) return false; } else if (h.every(Boolean)) return false; } return true; // 化けた者は、少なくとも一つうそをつく
}
function ksTsukuru(g, rnd) { // 答えが一つだけの問題ができるまで、作りなおす
  const n = g.n, P = [...g.k], ri = k => Math.floor(rnd() * k); for (let tr = 0; tr < 6000; tr++) { const su = g.b[0] + ri(g.b[1] - g.b[0] + 1); let m = 0; while (ksKz(m) < su) m |= 1 << ri(n); const ty = [...Array(n)].map((_, i) => ksB(m, i) ? g.fox && rnd() < .6 ? 2 : 1 : 0), S = [], ok = ty.every((t, i) => { const L = []; for (let j = 0; j < g.c; j++) { const want = t === 0 || t === 2 && j === (i + tr) % 2, c = ksHitotsu(P, i, m, n, want, rnd, L); if (!c) return false; L.push(c); } S.push(L); return true; }); if (!ok || new Set(S.flat().map(c => c.join())).size < n * g.c * .8 || new Set(S.flat().map(c => c[0])).size < Math.min(3, P.length)) continue; const o = { show: g.show, su }; let k = 0; for (let q = 1; q < 1 << n; q++) if (ksAu(S, q, n, o) && ++k > 1) break; if (k === 1) return { n, m, ty, S, su, show: g.show, fox: g.fox, neko: g.neko }; }
  return { n: 3, m: 2, ty: [0, 1, 0], S: [[['B', 1]], [['G', 1]], [['G', 0]]], su: 1, show: 1 };
}
function ksHitotsu(P, i, m, n, want, rnd, L) { // want どおりの(ほんとう、またはうその)言い分を一つ
  const ri = k => Math.floor(rnd() * k); for (let q = 0; q < 40; q++) { const t = P[ri(P.length)]; let x = ri(n), y = ri(n); if (t === 'C') x = 1 + ri(n - 1); else if ('BG'.includes(t)) { if (x === i) continue; } else if ('ADO'.includes(t)) { if (x === y || x === i || y === i) continue; if (x > y) [x, y] = [y, x]; } const c = 'TU'.includes(t) ? [t] : 'BGC'.includes(t) ? [t, x] : [t, x, y]; if (ksHon(c, i, m, n) === want && !L.some(o => o.join() === c.join() || 'TU'.includes(o[0]) && 'TU'.includes(t) || o[0] === 'C' && t === 'C' || 'BG'.includes(o[0]) && 'BG'.includes(t) && o[1] === c[1])) return c; } return null;
}
/* ---------- 進め方 ---------- */
const KSW = [{ n: '舞', c: 2, memo: '一人をえらぶ。化けていれば、しっぽが出る' }, { n: '影絵', c: 1, memo: '一人をえらぶ。その人ととなりに、化けた者が何匹いるか' }, { n: 'お茶', c: 1, memo: '一人をえらぶ。言い分を、もう一つ聞ける' }, { n: '一句', c: 1, memo: '化けた者が、ぜんぶで何匹いるかを詠む' }];
function ksStart(ch) {
  const o = G.mm, ama = ch === (o && o.ch0) && o.gate <= 0 ? o.ama + 1 : 0; G.en = []; G.es = []; G.shots = []; G.fx = [];
  G.mm = { t: 0, ch0: ch, w: KSCH[ch], ama, gate: 8, gmax: 8, gh: 0, ki: 0, sel: -1, last: G.pl.who, cur: 0, kb: 0, chie: 4 + Math.min(3, ama), ph: 'kuru', pt: 0, sure: 0, ou: null, dawn: 0, end: 0, rep: 0, zn: st.zones[ch][1], hm: o ? o.hm : 0, tada: o ? o.tada : 0, hp: 3, cats: [0, 1, 2, 3].map(who => ({ who, away: 0 })), foes: [], tip: { mk: 0, sa: 0, wz: 0 } };
  Object.assign(G.pl, { x: -600, y: GY, dead: 0, hp: G.pl.C.hp, inv: 0 }); G.cam = 0; G.boss = null; ksKumi();
}
function ksKumi() { // つぎの組が来る
  const K = G.mm, Q = K.Q = ksTsukuru(KSG[K.w], R0); K.mk = Array(Q.n).fill(0); K.note = Array(Q.n).fill(null); K.more = Array(Q.n).fill(null); K.kd = Q.show ? Q.su : 0; K.ph = 'kuru'; K.pt = 0; K.sel = -1; K.sure = 0; K.use = 0; K.bad = null; K.cur = 0; K.idle = 0; const r = Math.floor(R0() * 6), N = [0, 1, 2, 3, Math.floor(R0() * 4), Math.floor(R0() * 4)].slice(0, Q.n); for (let i = N.length - 1; i > 0; i--) { const j = Math.floor(R0() * (i + 1)); [N[i], N[j]] = [N[j], N[i]]; }
  K.R = [...Array(Q.n)].map((_, i) => ({ x: VW + 30 + i * 46, v: (i + r) % 6, who: Q.neko ? N[i] : -1, d: -1, s: '' })); if (Q.neko && K.w === 9 && K.hp === 3) { Snd.play('oniHoe'); G.shake = 8; } else Snd.play('nekoDon');
}
const ksX = (i, n) => VW / 2 + (i - (n - 1) / 2) * Math.min(58, 320 / n), ksMy = () => G.mm.ph === 'kiku' && !G.mm.end;
function ksMark(i) { const K = G.mm; K.cur = i; K.sure = 0; K.bad = null; K.mk[i] = (K.mk[i] + 1) % 3; K.tip.mk++; K.idle = 0; Snd.play('pick', ksX(i, K.Q.n)); }
function ksWaza(w, i) { // 猫の聞きこみ。知恵の玉を使う
  const K = G.mm, Q = K.Q, W = KSW[w]; if (K.chie < W.c || w === 3 && K.kd || w < 3 && (w === 2 ? K.more[i] : K.note[i] && K.note[i].w === w)) { mmSay(192, 130, K.chie < W.c ? '知恵の玉が足りない' : 'もう聞いた', 15); return Snd.play('hazure'); } const x = i >= 0 ? ksX(i, Q.n) : 192;
  if (w === 0) { const b = ksB(Q.m, i); K.note[i] = { w, b }; K.mk[i] = b ? 1 : 2; mmSay(x, 122, b ? 'しっぽが出た' : '本物だにゃ', 16); } else if (w === 1) { let k = 0; for (const j of [i - 1, i, i + 1]) if (j >= 0 && j < Q.n && ksB(Q.m, j)) k++; K.note[i] = { w, k }; mmSay(x, 122, '影が、' + KSK[k].replace('〇', '無') + (k ? '匹' : 'し'), 16); } else if (w === 2) { const P = [...'BGATUC'], t = Q.ty[i], c = ksHitotsu(P, i, Q.m, Q.n, t === 0 ? true : t === 1 ? false : R0() < .5, R0, Q.S[i]); if (!c) return Snd.play('hazure'); K.more[i] = c; } else { K.kd = Q.su; mmSay(192, 122, '化けた者は、' + KSK[Q.su] + '匹', 18); }
  K.chie -= W.c; K.use++; K.tip.wz++; K.sel = -1; K.bad = null; K.idle = 0; Snd.play(['zan', 'ryu', 'chagama', 'kaze'][w] === 'chagama' ? 'suzu' : ['zan', 'nekoKa', 'suzu', 'kaze'][w], x); for (let j = 0; j < 5; j++) fx('petal', x + (j - 2) * 9, 140, { vy: -.7, life: 30, c: '#ffe890' });
}
function ksTashi() { // 目印と、言い分のつじつまを調べる
  const K = G.mm, Q = K.Q; if (!K.mk.includes(1) && !K.mk.includes(2)) { mmSay(192, 130, '先に、目印をつけよう', 15); return Snd.play('hazure'); } if (K.chie < 1) { mmSay(192, 130, '知恵の玉が足りない', 15); return Snd.play('hazure'); } K.chie--; K.use++; let m = 0; K.mk.forEach((v, i) => { if (v === 1) m |= 1 << i; }); K.bad = K.mk.map((v, i) => { const h = [...Q.S[i], ...(K.more[i] ? [K.more[i]] : [])].map(c => ksHon(c, i, m, Q.n)); return v === 1 ? h.slice(0, Q.S[i].length).every(Boolean) : h.includes(false); }); const n = K.bad.filter(Boolean).length; mmSay(192, 130, n ? 'つじつまが、' + KSK[n] + 'つ合わない' : 'みな、つじつまが合う', 16); Snd.play(n ? 'hazure' : 'suzu');
}
function ksSabaku() { const K = G.mm; if (!ksMy()) return; if (!K.mk.includes(1)) { mmSay(192, 130, '化けた者に、目印をつけよう', 15); return Snd.play('hazure'); } if (!K.sure) { K.sure = 1; K.sel = -1; return Snd.play('pick'); } K.sure = 0; K.tip.sa++; K.ph = 'saba'; K.pt = 0; K.ng = 0; K.bad = null; Snd.play('donden'); Snd.meow('ougi', K.last); } // 裁き
function ksAke(i) { // 一人ずつ、正体が分かる
  const K = G.mm, R = K.R[i], b = ksB(K.Q.m, i), v = K.mk[i] === 1, x = R.x; if (b) { R.s = 'deta'; for (let j = 0; j < 7; j++) fx('puff', x + (R0() - .5) * 30, 168 - R0() * 30, { vy: -.5, life: 30 }); } if (b && v) { K.hm++; G.kills++; addScore(700); mmSay(x, 122, '見破った', 16); Snd.play('die', x); } else if (b) { K.ng++; mmSay(x, 122, '見のがした', 16); Snd.play('hazure', x); R.s = 'nige'; } else if (v) { K.ng++; R.s = 'okoru'; mmSay(x, 122, '本物だにゃ!', 16); Snd.meow('down', K.Q.neko ? R.who : 2); } else { R.s = 'ok'; Snd.play('pick', x); } if (b && !K.Q.neko) Zukan.add(K.Q.ty[i] === 2 ? 'kitsune' : 'mame');
}
function ksKekka() { // 一組の終わり
  const K = G.mm, Q = K.Q; K.ph = 'ato'; K.pt = 0; if (K.ng) { K.gate = Math.max(0, K.gate - K.ng); K.gh = 16; G.hurts++; G.shake = 7; Snd.play('slam'); } else { addScore(Q.n * 500 + (K.use ? 0 : Q.n * 700)); if (!K.use) K.tada++; K.chie = Math.min(7, K.chie + 1); if (Q.neko) { K.hp--; G.shake = 8; } Snd.play('suzu'); }
}
function ksTsugi() {
  const K = G.mm; if (K.ph !== 'ato' || K.pt < 24) return; if (K.gate <= 0) { G.falls++; G.state = 'over'; G.t = 0; return; } if (K.Q.neko) { if (K.hp <= 0) { K.ph = 'maitta'; K.pt = 0; Snd.play('oniHoe'); G.shake = 14; addScore(8000); return; } K.w = 9 + 3 - K.hp; return ksKumi(); }
  K.w++; const c = KSCH.indexOf(K.w); if (c > 0) { K.ch0 = c; K.ama = 0; G.jz[c - 1] = 1; Tsuzuki.put(c - 1); K.gate = Math.min(K.gmax, K.gate + 3); K.chie = Math.min(7, K.chie + 2); K.zn = st.zones[c][1]; } ksKumi();
}
function ksStep(k, hit) {
  const K = G.mm; if (K.zn && G.intro < 1) { G.zname = { s: K.zn, t: 0 }; K.zn = ''; } if (G.zname && ++G.zname.t > 110) G.zname = null; if (G.card && ++G.card.t > 130) G.card = null; if (G.intro && --G.intro === CALL) Snd.play('donden'); G.time++; K.t++; K.pt++; if (G.stop) G.stop = 0; if (K.gh) K.gh--; K.dawn += (K.w / 11 - K.dawn) * .01; if (G.intro > 60) { stepFx(); return; }
  if (K.end) { if (++K.end === 30) { addScore(K.gate * 6000 + K.chie * 2000); const v = () => stageClear(); monoOpen(st.mm.end, v); if (G.state !== 'mono') v(); } return stepFx(); } ksKeys(k, hit); const Q = K.Q;
  K.R.forEach((R, i) => { const x = ksX(i, Q.n); if (K.ph === 'kuru' || K.ph === 'kiku' || K.ph === 'saba') { const d = x - R.x; R.go = Math.abs(d) > 1; R.x += clamp(d, -4.4, 4.4); } else if (K.ph === 'ato' && K.pt > 30) { R.go = 0; } }); if (K.ph === 'kuru' && K.pt > 40 && K.R.every(R => !R.go)) { K.ph = 'kiku'; K.pt = 0; } if (K.ph === 'kiku') K.idle++; if (K.ph === 'saba' && K.pt % 36 === 0) { const i = K.pt / 36 - 1; if (i < Q.n) ksAke(i); else ksKekka(); } if (K.ph === 'maitta' && K.pt > 170) K.end = 1; stepFx();
}
/* ---------- 操作 ---------- */
const KSP = { x: 14, y: 42, w: 356 }, ksH = () => Math.min(19, 91 / G.mm.Q.n), KSB = [[4, 56], [63, 101]]; // 言い分の紙
function ksTap(x, y) {
  const K = G.mm; K.kb = 0; if (x > 350 && y < 30) { G.state = 'pause'; return; } if (K.ph === 'ato') return ksTsugi(); if (!ksMy()) return; const n = K.Q.n; if (y >= MMP.y - 1) { if (x < 62) { K.mk.fill(0); K.sure = 0; K.bad = null; return Snd.play('pick'); } if (x < 166) return ksTashi(); for (let i = 0; i < 4; i++) if (x >= MMP.cat(i) && x < MMP.cat(i) + 36) return ksPick(i); if (x >= MMP.ou[0]) ksSabaku(); return; }
  let i = -1; if (y > 138) { i = [...Array(n).keys()].find(i => Math.abs(ksX(i, n) - x) < Math.min(28, 160 / n)); } else if (y > KSP.y) i = Math.floor((y - KSP.y) / ksH()); if (i >= 0 && i < n) { K.sel >= 0 ? (K.cur = i, ksWaza(K.sel, i)) : ksMark(i); } else { K.sel = -1; K.sure = 0; }
}
function ksPick(w) { const K = G.mm; K.sure = 0; K.last = w; if (K.sel === w) { if (w === 3) return ksWaza(3, -1); K.sel = -1; } else K.sel = w; Snd.play('pick'); }
function ksKeys(k, hit) {
  const K = G.mm, n = K.Q.n, a = (hit('right') || hit('down') ? 1 : 0) - (hit('left') || hit('up') ? 1 : 0); if (a) { K.cur = (K.cur + a + n) % n; K.kb = 1; } if (K.ph === 'ato') { if (hit('fire') || hit('jump') || hit('bomb')) ksTsugi(); return; } if (!ksMy()) return; if (hit('fire')) { K.kb = 1; K.sure = 0; K.sel >= 0 ? ksWaza(K.sel, K.cur) : ksMark(K.cur); } if (hit('jump')) { K.kb = 1; K.sel = K.sel >= 3 ? -1 : K.sel + 1; if (K.sel >= 0) K.last = K.sel; K.sure = 0; Snd.play('pick'); } if (hit('bomb')) { K.kb = 1; if (K.sel >= 0) K.sel = -1; else ksSabaku(); } if (hit('sp')) ksTashi();
}
const ksTip = K => {
  const Q = K.Q; if (K.ph === 'ato') return K.ng ? K.ng + 'つ、まちがえた。言い分を見くらべてみよう' : K.use ? 'お見事。みな見破った' : '聞きこみなしで見破った。お見事'; if (K.ph !== 'kiku') return ''; if (K.sure) return say('もう一度Cで、裁く', 'もう一度ふれると、裁く'); if (K.sel >= 0) return CATS[K.sel].name + '。' + KSW[K.sel].memo; if (K.tip.mk < 2 && K.w < 1) return say('矢印でえらび、Zで目印。化けた者に「化」をつけよう', '旅人にふれて、化けた者に「化」をつけよう');
  const N = [...Array(Q.n).keys()], j = Math.floor(K.idle / 420), u = N.filter(i => !K.mk[i]); if (!u.length && K.mk.includes(1)) return K.kd && K.mk.filter(v => v === 1).length !== K.kd ? '化けた者の数が、合っていない' : say('決まったら、Cで裁く', '決まったら、右下で裁こう'); if (K.idle > 420 && j % 2) { const i = N[(j >> 1) % Q.n]; return 'もし' + KSN[i] + 'が本物なら、' + ksBun(Q.S[i][0]); } if (K.idle > 2400) return 'まよったら、猫の聞きこみをたのもう'; return Q.neko ? Q.fox && K.idle % 840 < 420 ? 'この中に、にせの猫がいる' : '化けた者は、うそを一つはまぜる' : Q.fox ? '化けた者は、うそを一つはまぜる。本物は、うそを言わない' : '化けた者は、かならずうそをつく。本物は、うそを言わない';
};
const STAGE18 = mmStage({ name: 'あやかし関所', num: '特別な幕・九', bgm: 'stage18', boss: 'kyubi', bossName: '九尾の狐', mk: 'sekisho', koe: ['御用改め', '一件落着'], zones: ['雨の関所', '口のうまい旅人', '狐の知恵くらべ'] }, {
  W: KSG, hiru: 1, zy: 150, end: 'sekishoEnd', gate: '信', saved: '関所の信用', lost: '関所を破られた回数'
});
Object.assign(STAGE18.ex, { start: () => { G.mm = null; ksStart(0); }, from: i => { G.falls = 1; G.hurts = 1; for (let j = 0; j < i; j++) G.jz[j] = 1; ksStart(i); }, again: () => ksStart(G.mm.ch0), step: ksStep, tap: ksTap, bgm: () => G.mm && G.mm.Q && G.mm.Q.neko ? 'boss10' : 'stage18', rows: s => [['関所の信用', G.mm.gate + '/' + G.mm.gmax], ['見破った数', G.mm.hm + '匹'], ['自分の頭だけで解いた', G.mm.tada + '組'], ['かかった時間', s], [STAGE18.mm.lost, G.falls + '回'], ['この幕の得点', G.score - G.base]] });
STAGES.push(STAGE18);
Object.assign(MONO, {
  sekisho: ['都へつづく山道に、古い関所がある。', '雨の夜、旅人にまじって、化けた者が来るという。', '見た目では分からない。たよりは、言い分だけ。', 'うそを見破り、都の町を守りぬけ。'],
  sekishoEnd: ['「わらわの負けじゃ。よくぞ見破った」', '雨がやみ、関所に朝の光がさしてきた。', '狐は、みやげに油あげをもらって帰っていった。', '「うそは、かわいい物だけにするにゃ」']
});
