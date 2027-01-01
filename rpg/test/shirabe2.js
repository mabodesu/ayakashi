// 雪舟の第一章の強さ調べ: node rpg/test/shirabe2.js [回数]
const Battle = require('../js/battle.js'), Sho2 = require('../js/sho2_data.js'), N = +process.argv[2] || 1000;
const any = a => a[Math.floor(Math.random() * a.length)];
const WAYS = {
  '仕組みを使う': (S, c) => {
    const b = [...S.foesUp()].sort((x, y) => y.broken - x.broken || x.hp - y.hp)[0], to = b.i, sk = id => { const i = c.skills.findIndex(s => s.id === id); return i >= 0 && !S.why(c, { type: 'skill', i }) ? { type: 'skill', i, to } : null; }, W = c.kinds.filter(k => b.known.includes(k)), T = c.kinds.filter(k => !b.miss.includes(k)), k = Math.min(3, c.kiai), big = S.foesUp().some(f => f.charge);
    if (!S.why(c, { type: 'ougi' }) && (!b.eats || b.broken)) return { type: 'ougi' };
    if (c.hp < c.max * (big ? .6 : .4)) { if (S.bag.onigiri) return { type: 'item', id: 'onigiri' }; const h = sk('shakyo'); if (h) return h; }
    if (c.sp < 10 && S.bag.ocha) return { type: 'item', id: 'ocha' };
    if (b.broken) { const a = sk('oofude') || sk('horoku'); return a ? { ...a, boost: k } : { type: 'atk', kind: W[0] || T[0] || '爆', to, boost: k }; }
    if (W.length && b.shield <= k + 1) return { type: 'atk', kind: W[0], to, boost: b.shield - 1 };
    if (big) return { type: 'guard' }; const two = sk('tsurane'); if (W.includes('爆') && two && b.shield > 2) return two; return { type: 'atk', kind: W[0] || T[0] || '爆', to, boost: 0 };
  },
  'でたらめ': (S, c) => { const to = any(S.foesUp()).i, L = [...c.kinds.map(kind => ({ type: 'atk', kind })), ...c.skills.map((_, i) => ({ type: 'skill', i })), { type: 'guard' }, { type: 'ougi' }, { type: 'item', id: 'onigiri' }].filter(a => !S.why(c, a)); return { ...any(L), to, boost: Math.random() < .4 ? 1 + Math.floor(Math.random() * 3) : 0 }; },
  '墨だけ': (S, c) => c.hp < c.max * .35 && S.bag.onigiri ? { type: 'item', id: 'onigiri' } : { type: 'atk', kind: '墨', boost: 0 }
};
// 戦いごとの、段、相手、持ち物
const BA = [['木綿一枚', 1, ['ittan']], ['釣瓶落とし', 1, ['tsurube'], { onigiri: 1 }], ['木綿と釣瓶', 2, ['ittan', 'tsurube'], { onigiri: 1 }], ['塗壁', 1, ['nuri'], { onigiri: 3 }], ['塗壁(2段)', 2, ['nuri'], { onigiri: 2 }], ['鼠二匹', 3, ['nezumi', 'nezumi'], { onigiri: 1 }], ['屏風', 3, ['byobu'], { onigiri: 1 }], ['屏風と鼠', 4, ['byobu', 'nezumi'], { onigiri: 1 }], ['宵丸', 4, ['yoimaru'], { onigiri: 2 }], ['鉄鼠', 5, ['tesso'], { onigiri: 3, ocha: 1 }], ['鉄鼠(4段)', 4, ['tesso'], { onigiri: 3, ocha: 1 }], ['鉄鼠(6段、装備あり)', 6, ['tesso'], { onigiri: 3, ocha: 2 }, { shikage: 1, wataire: 1 }]];
// 物語の場面のあとは、鉄鼠は墨を食べられなくなり、墨も弱点になる(sho2.js の namida と同じ)
function wake(S) { S.awaken(S.cats[0]); const b = S.foes[0]; b.eats = null; b.weak = ['爆', '墨']; b.miss = []; }
function fight(way, [, lv, ks, bag = {}, eq], waza = ['tsurane']) { const S = Battle.create({ cats: [Sho2.hero({ exp: Sho2.NEED[lv - 1], eq, waza: lv > 1 ? waza : [] })], foes: Sho2.teki(ks), bag: { ...bag } });
  for (let n = 0; n < 900 && !S.over; n++) { S.advance(); if (S.isFoe(S.actor)) { S.foeAct(); continue; } const ev = S.act(way(S, S.cats[0])); if (!ev) throw new Error('選べない行動'); if (ev.some(e => e.t === 'story') && !S.over) wake(S); } return S; }
if (require.main === module) for (const b of BA) { const R = [b[0].padEnd(8, '　')]; for (const k in WAYS) { let w = 0, h = 0; const T = []; for (let i = 0; i < N; i++) { const S = fight(WAYS[k], b); w += S.over === 'win'; if (S.over === 'win') h += S.cats[0].hp / S.cats[0].max; T.push(S.turn); } T.sort((x, y) => x - y); R.push(`${k} ${(w / N * 100).toFixed(0)}% ${T[N >> 1]}ターン 残り体力${w ? (h / w * 100).toFixed(0) : 0}%`); } console.log(R.join(' | ')); }
module.exports = { WAYS, BA, fight, wake };
