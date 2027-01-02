// 巻物「百年、あかない蔵」の決まりごと: 弱点、決断ごとのボス、敵の動き、物語の言葉、結末
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const Battle = require('../js/battle.js'), Maki = require('../js/maki_data.js'), Maki15 = require('../js/maki15_data.js'), { WAYS, BA, fight } = require('./shirabe21.js');
const read = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), four = () => [0, 1, 2, 3].map(i => Maki.hero(i, Maki.hiki(i, null)));

test('どの敵にも、四匹が突ける弱点がある', () => { const K = four().flatMap(c => c.kinds); for (const t of Object.values(Maki15.TEKI)) for (const w of t.masks ? t.masks.map(m => m.weak) : [t.weak]) assert.ok(w.some(k => K.includes(k)), t.name); assert.ok(Maki15.TEKI.gunji.weak.some(k => four()[0].kinds.includes(k))); });
test('決断によって、ボスのはじめの姿がちがう', () => assert.equal(new Set(['A', 'B', 'C'].map(k => Maki15.TEKI['karyu' + k].masks[0].name)).size, 3));
test('声がとどくと、話を集めたぶんだけ構えがゆるむ', () => { const sh = n => { const b = Battle.create({ cats: four(), foes: Maki.teki(['karyuA']), bag: {}, tsunagi: true }).foes[0]; Maki15.yobu(b, n); return b.masks[0].shield; }; assert.ok(sh(0) > sh(1) && sh(1) > sh(3)); });
test('仕組みを使えば勝て、攻めるだけではボスに勝てない', () => { const rate = (b, w, n) => { let k = 0; for (let i = 0; i < n; i++) k += fight(WAYS[w], b).over === 'win'; return k / n; }; for (const b of BA) assert.ok(rate(b, '仕組みを使う', 30) >= .9, b[0]); for (const b of BA.filter(b => /karyu/.test(b[1][0]))) assert.ok(rate(b, '攻めるだけ', 20) <= .2, b[0]); });
test('敵の動きには、一つずつ自分だけの動きがある', () => { const src = read('waza21.js'), old = ['waza.js', ...Array.from({ length: 19 }, (_, i) => `waza${i + 2}.js`)].map(read).join('\n'), name = {}; let n = 0;
  for (const t of Object.values(Maki15.TEKI)) for (const m of [...t.moves, ...(t.tame ? [t.tame.then] : []), ...(t.masks || []).flatMap(m => m.moves)]) { assert.match(src, new RegExp(`\\b${m.an}: \\{`), m.an); assert.doesNotMatch(old, new RegExp(`\\b${m.an}: \\{`), m.an); if (!name[m.an]) n++; name[m.an] ||= m.name; assert.equal(name[m.an], m.name); } assert.equal(n, 19); });
test('話す猫には、みな名前がある', () => { const names = read('talk.js').match(/const NAMES = \{([^}]*)\}/)[1], who = new Set([...read('maki15.js').matchAll(/(?:\[|say\()'([a-z]+\d?)', ['`][^a-z]/g)].map(m => m[1])); assert.ok(who.size > 2); for (const k of who) assert.match(names, new RegExp(`\\b${k}: '`), k); });
test('巻物の結末は三つで、それぞれ題がある', () => assert.equal(read('maki15.js').match(/owari: \[([^\]]*)\]/)[1].split("', '").length, 3));
test('どの結末にも、一年あとの言葉と、四匹の言葉がある', () => { const s = read('maki15.js'); for (const k of ['a_gu', 'a_sa', 'a_ko', 'a_ot', 'a_on']) assert.equal(s.split(`P('${k}'`).length, 4, k); assert.match(s, /tojiru, yaku, kaku/); });
test('次の巻の予告は、もう届いた巻とかさならない', () => { for (let i = 1; i <= 15; i++) assert.ok(!read(`maki${i}.js`).includes(`title: '${Maki.TSUGI.title}'`)); });
const s15 = read('maki15.js'), hiku = n => eval(s15.match(new RegExp(`const ${n} = (\\[\\[.*?\\]\\]);`))[1]);
test('手合わせは、世阿弥が一匹で受ける', () => assert.ok(s15.includes("battle(['gunji'], { cats: [0]")));
test('音のわけは、町の者の話と、戸のようすから、たどれる', () => { const H = hiku('SUI'); assert.deepEqual(H.map(h => h[1][h[2]]), ['中から、しめている', '娘にそっくりの、人形', 'ねじが、切れかけているから']); for (const w of ['かんぬきが、ありません。……こちら側には', 'そっくりな人形も、作ったという', 'ねじが、切れかけた、こまみたい']) assert.ok(s15.includes(w), w); });
test('札の問いは、札とおなぎの話に答えがある', () => { assert.deepEqual(hiku('FU').map(h => h[1][h[2]]), ['あけるな、とだけ', '毎年、なぞっているから', 'わけは、口にて伝える']); assert.ok(s15.includes('毎年、正月に、札の墨を、なぞります')); });
test('音の数と、返事の意味が合う', () => { for (const [, n, a] of hiku('OTO')) assert.equal(a, n - 1); assert.ok(s15.includes('一つなら「うん」、二つなら「ちがう」、三つなら「あぶない」')); });
test('歯車の決まりは、町の者が先に教えてくれる', () => { for (const w of ['となりどうし、逆に回る', 'ばってんにかけると、逆向き', '小さいやつほど、いそがしく']) assert.ok(s15.includes(w), w); });
