// 第一章の強さ調べ。そこに着くころの育ち具合で戦わせる: node rpg/test/shirabe1.js [回数]
const Battle = require('../js/battle.js'), Sho1 = require('../js/sho1_data.js'), N = +process.argv[2] || 1000;
const any = a => a[Math.floor(Math.random() * a.length)];
const WAYS = {
  // 弱点を突き、崩れたら気合いと強い技。危なければ回復し、大技の前は崩すか守る
  '仕組みを使う': (S, c) => {
    const b = [...S.foesUp()].sort((x, y) => y.broken - x.broken || x.hp - y.hp)[0], to = b.i, sk = id => { const i = c.skills.findIndex(s => s.id === id); return i >= 0 && !S.why(c, { type: 'skill', i }) ? { type: 'skill', i, to } : null; }, W = c.kinds.filter(k => b.known.includes(k)), T = c.kinds.filter(k => !b.miss.includes(k)), k = Math.min(3, c.kiai);
    if (!S.why(c, { type: 'ougi' })) return { type: 'ougi' }; const big = S.foesUp().some(f => f.charge);
    if (c.hp < c.max * (big ? .6 : .4)) { const h = sk('ikitsugi'); if (S.bag.onigiri) return { type: 'item', id: 'onigiri' }; if (h) return h; }
    if (c.sp < 10 && S.bag.ocha) return { type: 'item', id: 'ocha' };
    if (b.broken) { const a = [W.includes('光') && sk('tsukikage'), sk('iai'), sk('tsukikage')].find(Boolean); return a ? { ...a, boost: k } : { type: 'atk', kind: W[0] || T[0] || '刀', to, boost: k }; }
    if (W.length && b.shield <= k + 1) return { type: 'atk', kind: W[0], to, boost: b.shield - 1 };
    if (big) return { type: 'guard' }; const two = sk('two'); if (W.includes('刀') && two && b.shield > 2) return two; return { type: 'atk', kind: W[0] || T[0] || '刀', to, boost: 0 };
  },
  'でたらめ': (S, c) => { const to = any(S.foesUp()).i, L = [...c.kinds.map(kind => ({ type: 'atk', kind })), ...c.skills.map((_, i) => ({ type: 'skill', i })), { type: 'guard' }, { type: 'ougi' }, { type: 'item', id: 'onigiri' }].filter(a => !S.why(c, a)); return { ...any(L), to, boost: Math.random() < .4 ? 1 + Math.floor(Math.random() * 3) : 0 }; },
  '刀だけ': (S, c) => c.hp < c.max * .35 && S.bag.onigiri ? { type: 'item', id: 'onigiri' } : { type: 'atk', kind: '刀', boost: 0 }
};
// 戦いごとの、段、相手、持ち物
const BA = [['草履一匹', 1, ['zori']], ['草履と提灯', 1, ['zori', 'chochin'], { onigiri: 1 }], ['唐傘', 2, ['karakasa'], { onigiri: 1 }], ['唐傘と提灯', 3, ['karakasa', 'chochin'], { onigiri: 1 }], ['権兵衛', 2, ['gonbei'], { onigiri: 2 }], ['岩丸', 2, ['iwamaru'], { onigiri: 3 }], ['岩丸(3段)', 3, ['iwamaru'], { onigiri: 3 }], ['小袖と面', 4, ['kosode', 'menko'], { onigiri: 1 }], ['天邪鬼', 4, ['amano'], { onigiri: 2 }], ['面霊気', 5, ['menrei'], { onigiri: 3, ocha: 1 }], ['面霊気(4段)', 4, ['menrei'], { onigiri: 3, ocha: 1 }], ['面霊気(6段、装備あり)', 6, ['menrei'], { onigiri: 3, ocha: 2 }, { hagane: 1, haori: 1 }]];
function fight(way, [, lv, ks, bag = {}, eq], waza = ['two']) { const S = Battle.create({ cats: [Sho1.zeami({ exp: Sho1.NEED[lv - 1], eq, waza: lv > 2 ? waza : [] })], foes: Sho1.teki(ks), bag: { ...bag } });
  for (let n = 0; n < 900 && !S.over; n++) { S.advance(); if (S.isFoe(S.actor)) { S.foeAct(); continue; } const ev = S.act(way(S, S.cats[0])); if (!ev) throw new Error('選べない行動'); if (ev.some(e => e.t === 'story') && !S.over) S.awaken(S.cats[0]); } return S; }
if (require.main === module) for (const b of BA) { const R = [b[0].padEnd(8, '　')]; for (const k in WAYS) { let w = 0, h = 0; const T = []; for (let i = 0; i < N; i++) { const S = fight(WAYS[k], b); w += S.over === 'win'; if (S.over === 'win') h += S.cats[0].hp / S.cats[0].max; T.push(S.turn); } T.sort((x, y) => x - y); R.push(`${k} ${(w / N * 100).toFixed(0)}% ${T[N >> 1]}ターン 残り体力${w ? (h / w * 100).toFixed(0) : 0}%`); } console.log(R.join(' | ')); }
module.exports = { WAYS, BA, fight };
