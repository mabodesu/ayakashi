// 第三章の決まりごと: 第二章からの引きつぎ、四匹の誓い、ボス、敵の動き、物語の言葉
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const Battle = require('../js/battle.js'), Sho6 = require('../js/sho6_data.js'), { WAYS, BA, fight } = require('./shirabe6.js');
const read = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), four = (o = {}) => [0, 1, 2, 3].map(i => ({ ...Sho6.hero(i, Sho6.hiki(i, null)), ...o }));
const make = (chikai, foe = {}, o = {}) => Battle.create({ cats: four(o), foes: [{ ...Sho6.TEKI.akasaya, weak: ['刀', '槍'], shield: 30, hp: 99999, spd: 1, ...foe }], bag: {}, tsunagi: true, chikai, rnd: () => .5 });
// who の番まで進めて、その猫に act をさせる
const turn = (S, who, act) => { for (let n = 0; n < 60; n++) { S.advance(); if (S.isFoe(S.actor)) { S.foeAct(); continue; } const c = S.cats[S.actor]; if (c.who === who) return S.act(act); S.act({ type: 'guard' }); } throw new Error('番が来ない'); };

test('第二章の育ちを引きつぐ。記録がなくても始められる', () => {
  const s = { cats: [0, 1, 2, 3].map(() => ({ exp: 800, eq: {}, waza: [] })) }; assert.equal(Sho6.hiki(1, s).exp, 800); assert.equal(Sho6.hiki(1, null).exp, Sho6.MIN); s.cats[2].exp = 99999; assert.equal(Sho6.hiki(2, s).exp, Sho6.MAX);
  for (let i = 0; i < 4; i++) for (const w of [Sho6.MOTO[i], Sho6.TOMO[i]]) assert.ok(Sho6.hiki(i, null).waza.includes(w));
});

test('誓いは、四匹が二つずつ、八つともちがう', () => { const L = Sho6.CHIKAI.flat(); assert.equal(Sho6.CHIKAI.length, 4); assert.equal(L.length, 8); assert.equal(new Set(L.map(c => c.id)).size, 8); for (const c of L) assert.ok(read('battle.js').includes(`'${c.id}'`), c.id + 'が戦いに効いていない'); });

test('始めから効く誓い: 弱点が分かる、気がたまる、気合いがある', () => {
  assert.equal(make([]).foes[0].known.length, 0); assert.ok(make(['mita']).foes[0].known.length >= 1); assert.equal(make(['kane']).ki, make([]).ki + 35);
  assert.ok(make(['namae']).cats.every((c, i) => c.kiai > make([]).cats[i].kiai));
});

test('背を向けない: 崩れた敵へのダメージがふえる', () => { const dmg = ch => { const S = make(ch); S.foes[0].broken = 9; return turn(S, 0, { type: 'atk', kind: '刀', to: 0, boost: 0 }).find(e => e.t === 'hit').dmg; }; assert.ok(dmg(['senaka']) > dmg([])); });

test('かならず帰る: 倒れる攻撃を、一度だけ体力1でこらえる', () => {
  const S = make(['kaeru'], { atk: 99999, spd: 99 }); let up = 0, one = 0; for (let n = 0; n < 200 && !S.over; n++) { S.advance(); if (S.over) break; if (S.isFoe(S.actor)) { const ev = S.foeAct(); if (ev.some(e => e.t === 'up')) { up++; one += ev.filter(e => e.t === 'up').length; } } else S.act({ type: 'guard' }); } assert.ok(up >= 1 && one >= 1); assert.equal(S.over, 'lose');
});

test('どの敵にも、四匹が突ける弱点がある', () => { const K = four().flatMap(c => c.kinds); for (const t of Object.values(Sho6.TEKI)) for (const w of t.masks ? t.masks.map(m => m.weak) : [t.weak]) assert.ok(w.some(k => K.includes(k)), t.name); assert.ok(Sho6.TEKI.akasayaH.weak.some(k => four()[0].kinds.includes(k))); });

test('約束を言い直すと、話を集めたぶんだけボスの構えがゆるむ', () => {
  const sh = n => { const b = Battle.create({ cats: four(), foes: [Sho6.TEKI.horoku], bag: {}, tsunagi: true }).foes[0], a = b.atk; Sho6.naosu(b, n); assert.ok(b.atk < a); return b.masks[0].shield; }; assert.ok(sh(0) > sh(1) && sh(1) > sh(3)); assert.ok(Sho6.TEKI.horoku.masks.every(m => m.shield === 7), 'もとの数字は変えない');
});

test('仕組みを使えば勝て、攻めるだけではボスに勝てない', () => { const rate = (b, w, n) => { let k = 0; for (let i = 0; i < n; i++) k += fight(WAYS[w], b).over === 'win'; return k / n; }; for (const b of BA) assert.ok(rate(b, '仕組みを使う', 30) >= .9, b[0]); assert.ok(rate(BA.find(b => b[1].includes('horoku')), '攻めるだけ', 30) <= .2); });

test('敵の動きには、一つずつ自分だけの動きがある', () => {
  const src = read('waza6.js'), old = ['waza.js', 'waza2.js', 'waza3.js', 'waza4.js', 'waza5.js'].map(read).join('\n'), name = {};
  for (const t of Object.values(Sho6.TEKI)) for (const m of [...t.moves, ...(t.tame ? [t.tame.then] : []), ...(t.masks || []).flatMap(m => m.moves)]) { assert.match(src, new RegExp(`\\b${m.an}: \\{`), m.an); assert.doesNotMatch(old, new RegExp(`\\b${m.an}: \\{`), m.an); name[m.an] ||= m.name; assert.equal(name[m.an], m.name); }
});

test('話す猫には、みな名前がある', () => { const src = read('sho6.js'), names = read('talk.js').match(/const NAMES = \{([^}]*)\}/)[1], who = new Set([...src.matchAll(/(?:\[|say\()'([a-z]+)', ['`][^a-z]/g)].map(m => m[1])); assert.ok(who.size > 8); for (const k of who) assert.match(names, new RegExp(`\\b${k}: '`), k); });
