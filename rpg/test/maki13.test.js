// 巻物「地図に、ない村」の決まりごと: 弱点、決断ごとのボス、敵の動き、物語の言葉、結末
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const Battle = require('../js/battle.js'), Maki = require('../js/maki_data.js'), Maki13 = require('../js/maki13_data.js'), { WAYS, BA, fight } = require('./shirabe19.js');
const read = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), four = () => [0, 1, 2, 3].map(i => Maki.hero(i, Maki.hiki(i, null)));

test('どの敵にも、四匹が突ける弱点がある', () => { const K = four().flatMap(c => c.kinds); for (const t of Object.values(Maki13.TEKI)) for (const w of t.masks ? t.masks.map(m => m.weak) : [t.weak]) assert.ok(w.some(k => K.includes(k)), t.name); assert.ok(Maki13.TEKI.takemaH.weak.some(k => four()[0].kinds.includes(k))); });
test('決断によって、ボスのはじめの姿がちがう', () => assert.equal(new Set(['A', 'B', 'C'].map(k => Maki13.TEKI['daidara' + k].masks[0].name)).size, 3));
test('声がとどくと、話を集めたぶんだけ構えがゆるむ', () => { const sh = n => { const b = Battle.create({ cats: four(), foes: Maki.teki(['daidaraA']), bag: {}, tsunagi: true }).foes[0]; Maki13.yobu(b, n); return b.masks[0].shield; }; assert.ok(sh(0) > sh(1) && sh(1) > sh(3)); });
test('仕組みを使えば勝て、攻めるだけではボスに勝てない', () => { const rate = (b, w, n) => { let k = 0; for (let i = 0; i < n; i++) k += fight(WAYS[w], b).over === 'win'; return k / n; }; for (const b of BA) assert.ok(rate(b, '仕組みを使う', 30) >= .9, b[0]); for (const b of BA.filter(b => /daidara/.test(b[1][0]))) assert.ok(rate(b, '攻めるだけ', 20) <= .2, b[0]); });
test('敵の動きには、一つずつ自分だけの動きがある', () => { const src = read('waza19.js'), old = ['waza.js', ...Array.from({ length: 17 }, (_, i) => `waza${i + 2}.js`)].map(read).join('\n'), name = {}; let n = 0;
  for (const t of Object.values(Maki13.TEKI)) for (const m of [...t.moves, ...(t.tame ? [t.tame.then] : []), ...(t.masks || []).flatMap(m => m.moves)]) { assert.match(src, new RegExp(`\\b${m.an}: \\{`), m.an); assert.doesNotMatch(old, new RegExp(`\\b${m.an}: \\{`), m.an); if (!name[m.an]) n++; name[m.an] ||= m.name; assert.equal(name[m.an], m.name); } assert.equal(n, 19); });
test('話す猫には、みな名前がある', () => { const names = read('talk.js').match(/const NAMES = \{([^}]*)\}/)[1], who = new Set([...read('maki13.js').matchAll(/(?:\[|say\()'([a-z]+\d?)', ['`][^a-z]/g)].map(m => m[1])); assert.ok(who.size > 2); for (const k of who) assert.match(names, new RegExp(`\\b${k}: '`), k); });
test('巻物の結末は三つで、それぞれ題がある', () => assert.equal(read('maki13.js').match(/owari: \[([^\]]*)\]/)[1].split("', '").length, 3));
test('どの結末にも、一年あとの言葉と、四匹の言葉がある', () => { const s = read('maki13.js'); for (const k of ['a_ki', 'a_ok', 'a_ta', 'a_ro', 'a_su']) assert.equal(s.split(`P('${k}'`).length, 4, k); assert.match(s, /nosenai, noseru, isshoni/); });
test('次の巻の予告は、もう届いた巻とかさならない', () => { for (let i = 1; i <= 13; i++) assert.ok(!read(`maki${i}.js`).includes(`title: '${Maki.TSUGI.title}'`)); });
const s13 = read('maki13.js'), hiku = n => eval(s13.match(new RegExp(`const ${n} = (\\[\\[.*?\\]\\]);`))[1]);
test('谷のことは、谷の者の話から、たどれる', () => { const H = hiku('SUI'); assert.deepEqual(H.map(h => h[1][h[2]]), ['山が、のびた', 'かくして、と願う時', '手の、ゆび']); for (const w of ['山と山のあいだが、もっと、あいてた', 'こわいことが、あるたびに、山に、願うんだ', '五つとも、てっぺんに、まるい岩']) assert.ok(s13.includes(w), w); });
test('地図に書く名前は三つで、選べるのは一つずつ', () => { const H = hiku('NA'); assert.deepEqual(H.map(h => h[1][h[2]]), ['おかえり坂', '三十二の田', 'おわん川']); for (const h of H) for (const w of h[1]) assert.ok(w.length <= 12); });
test('霧の道は、ゆっくり返る声のほうへ行く', () => { const e = [...s13.matchAll(/e: (\[\[.*?\]\]), a: (\d)/g)]; assert.equal(e.length, 3); for (const [, E, a] of e) { const w = eval(E).map(x => x[1]); assert.equal(w.indexOf(Math.max(...w)), +a); } });
test('手合わせは、世阿弥が一匹で受ける', () => assert.ok(s13.includes("battle(['takemaH'], { cats: [0]")));
