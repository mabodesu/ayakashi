// 第二章の決まりごと: つなぎ、仲間のための技、第一章からの引きつぎ、ボス、敵の動き
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const Battle = require('../js/battle.js'), Sho5 = require('../js/sho5_data.js'), { WAYS, BA, fight } = require('./shirabe5.js');
const four = (o = {}) => [0, 1, 2, 3].map(i => ({ ...Sho5.hero(i, { exp: 350, eq: {}, waza: [Sho5.TOMO[i], Sho5.MOTO[i]], ougi: true }), ...o }));
const make = (foe = {}, o = {}) => Battle.create({ cats: four(), foes: [{ ...Sho5.TEKI.nowaki, weak: ['刀', '墨', '槍', '弓'], shield: 30, hp: 99999, spd: 1, tame: undefined, ...foe }], bag: {}, tsunagi: true, rnd: () => .5, ...o });

test('第一章の育ちと装備を引きつぐ。記録がなくても始められる', () => {
  const none = Sho5.hiki(0, null), s = Sho5.hiki(1, { exp: 400, eq: { te: 'fude' }, waza: ['tsurane'] }), big = Sho5.hiki(2, { exp: 99999, eq: {}, waza: [] });
  assert.ok(none.exp >= 260 && none.hp > 0); assert.equal(s.exp, 400); assert.deepEqual(s.eq, { te: 'fude' }); assert.equal(s.waza.length, 1); assert.ok(big.exp <= 530);
  for (let i = 0; i < 4; i++) assert.ok(Sho5.hiki(i, null).waza.includes(Sho5.MOTO[i]));
});

test('四匹は、仲間のための技を一つずつ持つ', () => { four().forEach((c, i) => assert.ok(c.skills.some(s => s.id === Sho5.TOMO[i]), c.name)); });

test('どの敵にも、戦う猫が突ける弱点がある', () => {
  for (const [name, who, ids] of BA) { const C = Array.isArray(who) ? who : [0, 1, 2, 3], kinds = C.flatMap(i => Sho5.hero(i, Sho5.hiki(i, null)).kinds); for (const id of ids) { const t = Sho5.TEKI[id]; for (const w of t.masks ? t.masks.map(m => m.weak) : [t.weak]) assert.ok(w.some(k => kinds.includes(k)), `${name} ${id} ${w}`); } }
});

test('ボスの四つの宝は、一つずつちがう猫が突ける', () => {
  const H = [0, 1, 2, 3].map(i => Sho5.hero(i, Sho5.hiki(i, null)).kinds); Sho5.TEKI.chirizuka.masks.forEach((m, i) => assert.ok(m.weak.every(k => H[i].includes(k)), m.name));
});

test('名を呼ぶと、ボスの構えと攻撃がゆるむ', () => { const S = Battle.create({ cats: four(), foes: [Sho5.TEKI.chirizuka], bag: {}, tsunagi: true }), b = S.foes[0], a = b.atk; Sho5.yobu(b); assert.ok(b.atk < a && b.shield <= 4 && b.masks.every(m => m.shield === 4)); assert.ok(Sho5.TEKI.chirizuka.masks.every(m => m.shield === 6), 'もとの数字は変えない'); });

test('ちがう猫が続けて弱点を突くと、つなぎになる', () => {
  const S = make(), te = [], KIND = ['刀', '墨', '槍', '弓']; 
  for (let n = 0; n < 40 && te.length < 4; n++) { S.advance(); if (S.isFoe(S.actor)) { S.foeAct(); continue; } { const c = S.cats[S.actor], ev = S.act({ type: 'atk', kind: KIND[c.who], to: 0, boost: 0 }); for (const e of ev || []) if (e.t === 'hit') te.push(e.te || 1); } }
  assert.deepEqual(te.slice(0, 4), [1, 2, 3, 4]);
});

test('仕組みを使えば勝て、攻めるだけでは大事な戦いに勝てない', () => {
  const rate = (b, w, n) => { let k = 0; for (let i = 0; i < n; i++) k += fight(WAYS[w], b).over === 'win'; return k / n; };
  for (const b of BA) assert.ok(rate(b, '仕組みを使う', 30) >= .9, b[0]);
  for (const b of BA.filter(b => /黒足袋三匹|塵塚/.test(b[0]))) assert.ok(rate(b, '攻めるだけ', 30) <= .2, b[0]);
});

test('技と敵の動きには、一つずつ自分だけの動きがある', () => {
  const src = ['waza.js', 'waza2.js', 'waza3.js', 'waza4.js', 'waza5.js'].map(f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8')).join('\n'), ids = Object.values(Sho5.TEKI).flatMap(t => [...t.moves, ...(t.tame ? [t.tame.then] : []), ...(t.masks || []).flatMap(m => m.moves)]).map(m => m.an);
  for (const id of [...Sho5.TOMO, ...new Set(ids)]) assert.match(src, new RegExp(`\\b${id}: \\{`), id);
  const name = {}; for (const t of Object.values(Sho5.TEKI)) for (const m of [...t.moves, ...(t.masks || []).flatMap(m => m.moves)]) { name[m.an] ||= m.name; assert.equal(name[m.an], m.name, '名前のちがう技が、同じ動きを使っている'); }
});
