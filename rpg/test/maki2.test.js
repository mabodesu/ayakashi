// 巻物「鳴らない半鐘」の決まりごと: 弱点、決断ごとのボス、敵の動き、物語の言葉、結末
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const Battle = require('../js/battle.js'), Maki = require('../js/maki_data.js'), Maki2 = require('../js/maki2_data.js'), { WAYS, BA, fight } = require('./shirabe8.js');
const read = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), four = () => [0, 1, 2, 3].map(i => Maki.hero(i, Maki.hiki(i, null)));

test('どの敵にも、四匹が突ける弱点がある', () => { const K = four().flatMap(c => c.kinds); for (const t of Object.values(Maki2.TEKI)) for (const w of t.masks ? t.masks.map(m => m.weak) : [t.weak]) assert.ok(w.some(k => K.includes(k)), t.name); assert.ok(Maki2.TEKI.tatsuH.weak.some(k => four()[0].kinds.includes(k))); });
test('決断によって、ボスのはじめの姿がちがう', () => assert.equal(new Set(['A', 'B', 'C'].map(k => Maki2.TEKI['modashi' + k].masks[0].name)).size, 3));
test('「聞こえたぞ」と返すと、話を集めたぶんだけ構えがゆるむ', () => { const sh = n => { const b = Battle.create({ cats: four(), foes: Maki.teki(['modashiA']), bag: {}, tsunagi: true }).foes[0]; Maki2.todoke(b, n); return b.masks[0].shield; }; assert.ok(sh(0) > sh(1) && sh(1) > sh(3)); });
test('仕組みを使えば勝て、攻めるだけではボスに勝てない', () => { const rate = (b, w, n) => { let k = 0; for (let i = 0; i < n; i++) k += fight(WAYS[w], b).over === 'win'; return k / n; }; for (const b of BA) assert.ok(rate(b, '仕組みを使う', 30) >= .9, b[0]); for (const b of BA.filter(b => /modashi/.test(b[1][0]))) assert.ok(rate(b, '攻めるだけ', 20) <= .2, b[0]); });
test('敵の動きには、一つずつ自分だけの動きがある', () => { const src = read('waza8.js'), old = ['waza.js', 'waza2.js', 'waza3.js', 'waza4.js', 'waza5.js', 'waza6.js', 'waza7.js'].map(read).join('\n'), name = {}; let n = 0;
  for (const [k, t] of Object.entries(Maki2.TEKI)) { for (const m of [...t.moves, ...(t.tame ? [t.tame.then] : []), ...(t.masks || []).flatMap(m => m.moves)]) { assert.match(src, new RegExp(`\\b${m.an}: \\{`), m.an); assert.doesNotMatch(old, new RegExp(`\\b${m.an}: \\{`), m.an); if (!name[m.an]) n++; name[m.an] ||= m.name; assert.equal(name[m.an], m.name); } } assert.equal(n, 18); });
test('話す猫には、みな名前がある', () => { const names = read('talk.js').match(/const NAMES = \{([^}]*)\}/)[1]; for (const f of ['maki2.js']) { const who = new Set([...read(f).matchAll(/(?:\[|say\()'([a-z]+\d?)', ['`][^a-z]/g)].map(m => m[1])); assert.ok(who.size > 2); for (const k of who) assert.match(names, new RegExp(`\\b${k}: '`), k); } });
test('巻物の結末は三つで、それぞれ題がある', () => { const s = read('maki2.js').match(/owari: \[([^\]]*)\]/)[1].split(','); assert.equal(s.length, 3); assert.equal(Maki.KISETSU.length, 4); });
test('どの結末にも、ひと月のちの言葉と、四匹の言葉がある', () => { const s = read('maki2.js'); for (const k of ['a_santa', 'a_otoki', 'a_sasu', 'a_jinzo', 'a_omatsu', 'a_tatsu']) assert.match(s, new RegExp(`'${k}'`)); assert.match(s, /narasu, kowasu, iwaseru/); });
test('次の巻の予告は、もう届いた巻とかさならない', () => { for (const f of ['maki1.js', 'maki2.js']) assert.ok(!read(f).includes(`title: '${Maki.TSUGI.title}'`)); });
