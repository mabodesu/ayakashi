// 第二章の強さ調べ: node rpg/test/shirabe5.js [回数]
const Battle = require('../js/battle.js'), Sho5 = require('../js/sho5_data.js'), N = +process.argv[2] || 300;
const any = a => a[Math.floor(Math.random() * a.length)];
// 弱点を突き、崩れたら気合いを使い、仲間のための技も使う
const smart = (S, c) => {
  const up = S.foesUp(), good = b => c.kinds.filter(k => b.known.includes(k)), b = up.find(f => f.broken) || [...up].sort((x, y) => !!good(y).length - !!good(x).length || x.hp - y.hp)[0], to = b.i, K = Math.min(3, c.kiai), big = up.some(f => f.charge);
  const sk = (id, o = {}) => { const i = c.skills.findIndex(s => s.id === id), a = { type: 'skill', i, to, ...o }; return i >= 0 && !S.why(c, a) ? a : null; }, low = S.alive().filter(x => x.hp < x.max * .55), W = good(b).filter(k => !c.seal[k]), T = c.kinds.filter(k => !b.miss.includes(k) && !c.seal[k]), F = c.kinds.filter(k => !c.seal[k]);
  if (!S.why(c, { type: 'ougi' }) && (c.who === 0 && b.broken || c.who === 2 && low.length > 1)) return { type: 'ougi', to };
  if (c.who === 2 && (low.length > 1 || S.cats.some(x => x.hp <= 0))) { const h = sk('ippuku', { boost: K }); if (h) return h; }
  if (c.hp < c.max * .35 && S.bag.onigiri) return { type: 'item', id: 'onigiri' };
  if (big && !b.broken) { const s = c.who === 1 && !c.kage && sk('sumigakure'); if (s) return s; if (c.hp < c.max * .5) return { type: 'guard' }; }
  if (b.broken) { const a = [...c.skills.keys()].filter(i => c.skills[i].kind && !S.why(c, { type: 'skill', i })).sort((i, j) => c.skills[j].pow * c.skills[j].hits - c.skills[i].pow * c.skills[i].hits)[0]; return a !== undefined ? { type: 'skill', i: a, to, boost: K } : { type: 'atk', kind: F[0], to, boost: K }; }
  if (c.who === 0 && !c.jo && S.turn % 4 === 1) { const j = sk('jo'); if (j) return j; }
  return { type: 'atk', kind: W[0] || T[0] || F[0], to, boost: W.length && b.shield <= K + 1 ? Math.max(0, b.shield - 1) : 0 };
};
const WAYS = { '仕組みを使う': smart,
  'でたらめ': (S, c) => { const to = any(S.foesUp()).i, L = [...c.kinds.map(kind => ({ type: 'atk', kind })), ...c.skills.map((s, i) => ({ type: 'skill', i, ally: (c.i + 1) % S.cats.length })), { type: 'guard' }, { type: 'ougi' }, { type: 'item', id: 'onigiri' }].filter(a => !S.why(c, a)); return { ...any(L), to, boost: Math.random() < .4 ? 1 + Math.floor(Math.random() * 3) : 0 }; },
  '攻めるだけ': (S, c) => ({ type: 'atk', kind: c.kinds.find(k => !c.seal[k]), to: S.foesUp()[0].i, boost: 0 }) };
// 名、戦う猫、敵、みんなの経験、持ち物
const BA = [['熊鉄', [0], ['kumatetsu'], 260, 2], ['目目連', [1], ['moku'], 260, 2], ['三味長老', [2], ['shami'], 260, 2], ['枕返し二匹', [3], ['makura', 'makura'], 260, 2], ['世阿弥と利休', [0], ['rikyu'], 330, 0], ['雪舟と芭蕉', [1], ['basho'], 330, 0], ['黒足袋三匹', 4, ['nowaki', 'yoimaru', 'yugiri'], 350, 3], ['天井なめと枕返し', 4, ['tenjo', 'makura2'], 450, 2], ['目目連と三味長老', 4, ['moku2', 'shami2'], 450, 2], ['三匹', 4, ['shami2', 'tenjo', 'makura2'], 480, 2], ['塵塚怪王', 4, ['chirizuka'], 530, 4]];
function fight(way, [, who, ks, exp, oni]) { const cats = (who === 4 ? [0, 1, 2, 3] : who).map(i => ({ ...Sho5.hero(i, { exp, eq: {}, waza: who === 4 ? [Sho5.MOTO[i], Sho5.TOMO[i]] : [Sho5.MOTO[i]], ougi: true }) })), S = Battle.create({ cats, foes: Sho5.teki(ks), bag: { onigiri: oni, ocha: 1 }, tsunagi: who === 4 });
  for (let n = 0; n < 2000 && !S.over; n++) { S.advance(); if (S.isFoe(S.actor)) { S.foeAct(); continue; } const ev = S.act(way(S, S.cats[S.actor])); if (!ev) throw new Error('選べない行動'); if (ev.some(e => e.t === 'story') && !S.over) Sho5.yobu(S.boss); } return S; }
if (require.main === module) for (const b of BA) { const R = [b[0].padEnd(8, '　')]; for (const k in WAYS) { let w = 0, h = 0; const T = []; for (let i = 0; i < N; i++) { const S = fight(WAYS[k], b); w += S.over === 'win'; if (S.over === 'win') h += S.cats.reduce((a, c) => a + c.hp / c.max, 0) / S.cats.length; T.push(S.turn); } T.sort((x, y) => x - y); R.push(`${k} ${(w / N * 100).toFixed(0)}% ${T[N >> 1]}T 残${w ? (h / w * 100).toFixed(0) : 0}%`); } console.log(R.join(' | ')); }
module.exports = { WAYS, BA, fight };
