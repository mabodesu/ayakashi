// 強さ調べ。遊び方を変えて何度も戦わせ、勝つ割合とターン数を出す: node rpg/test/shirabe.js [回数]
const Battle = require('../js/battle.js'), N = +process.argv[2] || 2000;
const any = a => a[Math.floor(Math.random() * a.length)];
const WAYS = {
  // 弱点を突き、崩れた時に気合いと強い技を使う。危なければ回復し、大車輪の前は崩すか守る
  '仕組みを使う': (S, c) => {
    const b = S.boss, low = S.cats.filter(x => x.hp < x.max * .5).length, ok = a => !S.why(c, a), W = c.kinds.filter(k => b.known.includes(k)), T = c.kinds.filter(k => !b.miss.includes(k));
    const B = Math.min(3, c.kiai), dead = S.cats.some(x => x.hp <= 0);
    if (S.ougiOk() && (b.broken ? c.id < 2 : c.id === 2 && low > 1 || c.id === 3 && b.shield <= 2)) return { type: 'ougi' };
    if (c.id === 2 && ok({ type: 'skill', i: 0 }) && (low > 1 || dead && c.kiai > 1)) return { type: 'skill', i: 0, boost: dead ? 2 : 0 };
    if (b.broken) { if (c.id === 3 && S.order.slice(S.i + 1).includes(0) && ok({ type: 'skill', i: 1 }) && S.cats[0].kiai < 3) return { type: 'skill', i: 1, ally: 0, boost: 0 }; const i = c.skills.findIndex((s, i) => s.pow > 1 && ok({ type: 'skill', i })); return i >= 0 && c.id < 2 ? { type: 'skill', i, boost: B } : { type: 'atk', kind: W[0] || c.kinds[0], boost: B }; }
    if (c.id === 1 && !b.soft && b.shield <= 3 && ok({ type: 'skill', i: 1 })) return { type: 'skill', i: 1 };
    if (c.id === 3 && ok({ type: 'skill', i: 1 }) && b.shield <= 3) return { type: 'skill', i: 1, ally: S.cats[0].hp > 0 ? 0 : S.alive()[0].id };
    if (b.charge && W.length && b.shield <= B + 1) return { type: 'atk', kind: W[0], boost: b.shield - 1 };
    return { type: 'atk', kind: W[0] || T[0] || c.kinds[0], boost: 0 };
  },
  'でたらめ': (S, c) => { const L = [...c.kinds.map(kind => ({ type: 'atk', kind })), { type: 'skill', i: 0 }, { type: 'skill', i: 1, ally: any(S.alive().filter(x => x !== c))?.id }, { type: 'guard' }, { type: 'ougi' }].filter(a => !S.why(c, a)); return { ...any(L), boost: Math.random() < .4 ? 1 + Math.floor(Math.random() * 3) : 0 }; },
  '弱点も気合いも使わない': (S, c) => ({ type: 'atk', kind: c.kinds.find(k => !S.boss.weak.includes(k)), boost: 0 })
};
function fight(way) { const S = Battle.create(); for (let n = 0; n < 900 && !S.over; n++) { S.advance(); if (S.actor === 'boss') S.bossAct(); else if (!S.act(way(S, S.cats[S.actor]))) throw new Error('選べない行動'); } return S; }
if (require.main === module) for (const k in WAYS) { let w = 0, br = 0, down = 0; const T = []; for (let i = 0; i < N; i++) { const S = fight(WAYS[k]); w += S.over === 'win'; br += S.breaks; down += S.cats.filter(c => !c.hp).length; T.push(S.turn); } T.sort((a, b) => a - b); console.log(`${k}: 勝ち ${(w / N * 100).toFixed(0)}%  ターン ${T[N >> 1]} (${T[N * .1 | 0]}〜${T[N * .9 | 0]})  崩し ${(br / N).toFixed(1)}回  倒れた猫 ${(down / N).toFixed(1)}`); }
module.exports = { WAYS, fight };
