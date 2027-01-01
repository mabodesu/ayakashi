// 芭蕉の第一章の強さ調べ: node rpg/test/shirabe4.js [回数]
const Battle = require('../js/battle.js'), Sho4 = require('../js/sho4_data.js'), N = +process.argv[2] || 1000;
const any = a => a[Math.floor(Math.random() * a.length)];
const smart = tsu => (S, c) => {
  const b = [...S.foesUp()].sort((x, y) => y.broken - x.broken || x.hp - y.hp)[0], to = b.i, sk = id => { const i = c.skills.findIndex(s => s.id === id); return i >= 0 && !S.why(c, { type: 'skill', i }) ? { type: 'skill', i, to } : null; }, K = c.kinds.filter(k => !c.seal[k]), W = K.filter(k => b.known.includes(k)), T = K.filter(k => !b.miss.includes(k)), k = Math.min(3, c.kiai), big = S.foesUp().some(f => f.charge), lost = Object.keys(c.seal).length, t = S.tsure && !S.tsure.used ? S.tsure : null, M = { type: 'tsure', to };
  if (!S.why(c, { type: 'ougi' })) return { type: 'ougi' };
  if (tsu && t && (t.heal && c.hp < c.max * .5 || t.stop && big || t.shave && !b.broken && b.shield <= t.shave + 1 && b.shield > 1 || t.haya && b.broken)) return M;
  if (c.hp < c.max * (big ? .6 : .4)) { if (S.bag.onigiri) return { type: 'item', id: 'onigiri' }; const h = sk('yomikae'); if (h) return h; }
  if (c.sp < 10 && S.bag.ocha) return { type: 'item', id: 'ocha' };
  if (b.broken) { const h = c.sp >= 26 && sk('hayaashi'); if (h && k < 3) return h; const a = sk('ipponsugi') || sk('tsumuji') || sk('yatsugi'); return a ? { ...a, boost: k } : { type: 'atk', kind: W[0] || K[0], to, boost: k }; }
  if (lost > 1 || lost && !W.length) { const y = sk('yomikae'); if (y) return y; }
  if (W.includes('弓') && b.shield >= 3 && sk('yatsugi')) return sk('yatsugi'); if (W.length && b.shield <= k + 1) return { type: 'atk', kind: W[0], to, boost: b.shield - 1 };
  if (big) return { type: 'guard' }; return { type: 'atk', kind: W[0] || T[0] || K[0], to, boost: 0 };
};
const WAYS = {
  '仕組みを使う': smart(true), '道づれなし': smart(false),
  'でたらめ': (S, c) => { const to = any(S.foesUp()).i, L = [...c.kinds.map(kind => ({ type: 'atk', kind })), ...c.skills.map((_, i) => ({ type: 'skill', i })), { type: 'guard' }, { type: 'ougi' }, { type: 'item', id: 'onigiri' }, { type: 'tsure' }].filter(a => !S.why(c, a)); return { ...any(L), to, boost: Math.random() < .4 ? 1 + Math.floor(Math.random() * 3) : 0 }; },
  '風だけ': (S, c) => c.hp < c.max * .35 && S.bag.onigiri ? { type: 'item', id: 'onigiri' } : { type: 'atk', kind: c.seal['風'] ? '弓' : '風', boost: 0 }
};
const BA = [['野衾', 1, ['nobusuma']], ['ふらり火', 1, ['furari'], { onigiri: 1 }], ['野衾とふらり火', 2, ['furari', 'nobusuma'], { onigiri: 1 }], ['関守', 1, ['sekimori'], { onigiri: 3 }], ['関守(2段)', 2, ['sekimori'], { onigiri: 2 }], ['雷獣', 3, ['raiju'], { onigiri: 1 }], ['烏天狗', 3, ['karasu'], { onigiri: 1 }], ['烏天狗と雷獣', 4, ['karasu', 'raiju'], { onigiri: 2 }], ['以津真天', 4, ['itsumade'], { onigiri: 1 }], ['野分', 4, ['nowaki'], { onigiri: 2 }], ['鎌鼬', 5, ['kamai'], { onigiri: 3, ocha: 1 }], ['鎌鼬(4段)', 4, ['kamai'], { onigiri: 3, ocha: 1 }], ['鎌鼬(6段、装備あり)', 6, ['kamai'], { onigiri: 3, ocha: 2 }, { yumi: 1, mino: 1 }]];
// 物語の場面のあとは、言葉をさらわなくなり、風も弱点になる(sho4.js の okaeri と同じ)
function wake(S) { const c = S.cats[0], b = S.foes[0]; S.awaken(c); c.seal = {}; b.moves = b.moves.filter(m => m.fx !== 'saru'); b.weak = ['弓', '風']; b.miss = []; }
function fight(way, [, lv, ks, bag = {}, eq], { waza = ['yomikae'], tsure = 'okiku', omoi = 0 } = {}) { const S = Battle.create({ cats: [Sho4.hero({ exp: Sho4.NEED[lv - 1], eq, waza: lv > 1 ? waza : [] })], foes: Sho4.teki(ks), bag: { ...bag }, tsure: Sho4.tsure(tsure, omoi) });
  for (let n = 0; n < 900 && !S.over; n++) { S.advance(); if (S.isFoe(S.actor)) { S.foeAct(); continue; } const ev = S.act(way(S, S.cats[0])); if (!ev) throw new Error('選べない行動'); if (ev.some(e => e.t === 'story') && !S.over) wake(S); } return S; }
if (require.main === module) { const row = (b, WY, o) => { const R = [(b[0] + (o ? ' ' + o.tsure + o.omoi : '')).padEnd(8, '　')]; for (const k of WY) { let w = 0, h = 0; const T = []; for (let i = 0; i < N; i++) { const S = fight(WAYS[k], b, o); w += S.over === 'win'; if (S.over === 'win') h += S.cats[0].hp / S.cats[0].max; T.push(S.turn); } T.sort((x, y) => x - y); R.push(`${k} ${(w / N * 100).toFixed(0)}% ${T[N >> 1]}T 残${w ? (h / w * 100).toFixed(0) : 0}%`); } console.log(R.join(' | ')); };
  for (const b of BA) row(b, Object.keys(WAYS)); for (const t in Sho4.TSURE) for (const omoi of [0, 1]) row(BA[10], ['仕組みを使う'], { tsure: t, omoi }); }
module.exports = { WAYS, BA, fight, wake };
