// 利休の第一章の強さ調べ: node rpg/test/shirabe3.js [回数]
const Battle = require('../js/battle.js'), Sho3 = require('../js/sho3_data.js'), N = +process.argv[2] || 1000;
const any = a => a[Math.floor(Math.random() * a.length)];
const smart = cool => (S, c) => {
  const b = [...S.foesUp()].sort((x, y) => y.broken - x.broken || x.hp - y.hp)[0], to = b.i, sk = id => { const i = c.skills.findIndex(s => s.id === id); return i >= 0 && !S.why(c, { type: 'skill', i }) ? { type: 'skill', i, to } : null; }, W = c.kinds.filter(k => b.known.includes(k)), T = c.kinds.filter(k => !b.miss.includes(k)), k = Math.min(3, c.kiai), big = S.foesUp().some(f => f.charge);
  if (!S.why(c, { type: 'ougi' })) return { type: 'ougi' };
  if (c.hp < c.max * (big || b.hot > 3 ? .6 : .4)) { if (S.bag.onigiri) return { type: 'item', id: 'onigiri' }; const h = sk('ippuku'); if (h) return h; }
  if (c.sp < 10 && S.bag.ocha) return { type: 'item', id: 'ocha' };
  if (b.broken) { const a = sk('chasen') || sk('hisyaku'); return a ? { ...a, boost: k } : { type: 'atk', kind: W[0] || T[0] || '槍', to, boost: k }; }
  if (W.length && b.shield <= k + 1) return { type: 'atk', kind: W[0], to, boost: b.shield - 1 };
  if (cool && (b.charge || b.hot > 3)) { const u = sk('uchimizu'); if (u) return u; }
  if (big) return { type: 'guard' }; const two = sk('juumonji'); if (W.includes('槍') && two && b.shield > 2) return two; return { type: 'atk', kind: W[0] || T[0] || '槍', to, boost: 0 };
};
const WAYS = {
  '仕組みを使う': smart(true), '打ち水なし': smart(false),
  'でたらめ': (S, c) => { const to = any(S.foesUp()).i, L = [...c.kinds.map(kind => ({ type: 'atk', kind })), ...c.skills.map((_, i) => ({ type: 'skill', i })), { type: 'guard' }, { type: 'ougi' }, { type: 'item', id: 'onigiri' }].filter(a => !S.why(c, a)); return { ...any(L), to, boost: Math.random() < .4 ? 1 + Math.floor(Math.random() * 3) : 0 }; },
  '火だけ': (S, c) => c.hp < c.max * .35 && S.bag.onigiri ? { type: 'item', id: 'onigiri' } : { type: 'atk', kind: '火', boost: 0 }
};
const BA = [['海月', 1, ['kurage']], ['化け蟹', 1, ['kani'], { onigiri: 1 }], ['蟹と海月', 2, ['kani', 'kurage'], { onigiri: 1 }], ['川獺', 2, ['kawauso'], { onigiri: 1 }], ['番三', 1, ['banzo'], { onigiri: 3 }], ['番三(2段)', 2, ['banzo'], { onigiri: 2 }], ['家鳴二匹', 3, ['yanari', 'yanari'], { onigiri: 1 }], ['豆狸', 3, ['mame'], { onigiri: 1 }], ['豆狸と家鳴', 4, ['mame', 'yanari'], { onigiri: 1 }], ['夕霧', 4, ['yugiri'], { onigiri: 2 }], ['分福茶釜', 5, ['bun'], { onigiri: 3, ocha: 1 }], ['分福茶釜(4段)', 4, ['bun'], { onigiri: 3, ocha: 1 }], ['分福茶釜(6段、装備あり)', 6, ['bun'], { onigiri: 3, ocha: 2 }, { kama: 1, juttoku: 1 }]];
// 物語の場面のあとは、熱がたまらなくなり、火も弱点になる(sho3.js の sameta と同じ)
function wake(S) { S.awaken(S.cats[0]); const b = S.foes[0]; b.heat = null; b.hot = 0; b.weak = ['槍', '火']; b.miss = []; }
function fight(way, [, lv, ks, bag = {}, eq], waza = ['uchimizu']) { const S = Battle.create({ cats: [Sho3.hero({ exp: Sho3.NEED[lv - 1], eq, waza: lv > 1 ? waza : [] })], foes: Sho3.teki(ks), bag: { ...bag } });
  for (let n = 0; n < 900 && !S.over; n++) { S.advance(); if (S.isFoe(S.actor)) { S.foeAct(); continue; } const ev = S.act(way(S, S.cats[0])); if (!ev) throw new Error('選べない行動'); if (ev.some(e => e.t === 'story') && !S.over) wake(S); } return S; }
if (require.main === module) for (const b of BA) { const R = [b[0].padEnd(8, '　')]; for (const k in WAYS) { let w = 0, h = 0; const T = []; for (let i = 0; i < N; i++) { const S = fight(WAYS[k], b); w += S.over === 'win'; if (S.over === 'win') h += S.cats[0].hp / S.cats[0].max; T.push(S.turn); } T.sort((x, y) => x - y); R.push(`${k} ${(w / N * 100).toFixed(0)}% ${T[N >> 1]}T 残${w ? (h / w * 100).toFixed(0) : 0}%`); } console.log(R.join(' | ')); }
module.exports = { WAYS, BA, fight, wake };
