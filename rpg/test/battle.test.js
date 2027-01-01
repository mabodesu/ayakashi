// 戦闘の決まりごとの確かめ: node --test rpg/test/battle.test.js
const test = require('node:test'), assert = require('node:assert'), Battle = require('../js/battle.js'), { WAYS, fight } = require('./shirabe.js');
const turnOf = (S, who) => { for (let n = 0; n < 40; n++) { S.advance(); if (S.actor === who) return S.cats[who]; if (S.isFoe(S.actor)) S.foeAct(); else S.act({ type: 'guard' }); } throw new Error('番が来ない'); };

test('弱点に当てると構えが減り、気合いの分だけ回数が増える', () => { const S = Battle.create(), c = turnOf(S, 0); c.kiai = 3; const ev = S.act({ type: 'atk', kind: '刀', boost: 3 }); assert.equal(ev.filter(e => e.t === 'hit').length, 4); assert.equal(S.boss.shield, 2); assert.equal(c.kiai, 0); });
test('弱点でない攻撃では構えは減らない', () => { const S = Battle.create(); turnOf(S, 3); S.act({ type: 'atk', kind: '弓' }); assert.equal(S.boss.shield, 6); assert.deepEqual(S.boss.miss, ['弓']); });
test('崩れると次のターンも動けず、その次に構えが戻る。ためも止まる', () => {
  const S = Battle.create(); turnOf(S, 0); S.boss.shield = 1; S.boss.charge = true; S.act({ type: 'atk', kind: '刀' }); assert.equal(S.boss.broken, 2); assert.equal(S.boss.charge, false); const t = S.turn;
  while (S.turn < t + 2) { const ev = S.advance(); if (S.turn < t + 2) { assert.ok(!S.isFoe(S.actor)); S.act({ type: 'guard' }); } else assert.ok(ev.some(e => e.t === 'recover')); } assert.equal(S.boss.shield, 6); assert.ok(S.order.includes('f0')); });
test('気合いを使ったターンは、たまらない', () => { const S = Battle.create(), c = turnOf(S, 0); c.kiai = 2; S.act({ type: 'atk', kind: '刀', boost: 1 }); const t = S.turn; while (S.turn === t) { S.advance(); if (S.turn === t) S.isFoe(S.actor) ? S.foeAct() : S.act({ type: 'guard' }); } assert.equal(c.kiai, 1); });
test('かばうと、ほかの猫への攻撃を利休が受ける', () => { const S = Battle.create({ rnd: () => 0 }), c = turnOf(S, 2); S.act({ type: 'skill', i: 1 }); const hp = S.cats.map(x => x.hp); S.boss.charge = false; S.turn = 1; S.actor = 'f0'; S.foeAct(); assert.ok(c.hp < hp[2]); assert.equal(S.cats[0].hp, hp[0]); });
test('一服は、気合い2で倒れた仲間を起こす', () => { const S = Battle.create(), c = turnOf(S, 2); S.cats[1].hp = 0; c.kiai = 2; S.act({ type: 'skill', i: 0, boost: 2 }); assert.ok(S.cats[1].hp > 0); });
test('仕組みを使えば勝ち、無視すれば負ける', () => { const win = k => { let w = 0; for (let i = 0; i < 200; i++) w += fight(WAYS[k]).over === 'win'; return w / 200; }; assert.ok(win('仕組みを使う') > .95); assert.ok(win('弱点も気合いも使わない') < .05); const d = win('でたらめ'); assert.ok(d > .45 && d < .9, `でたらめ ${d}`); });
