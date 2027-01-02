// 巻物「笑わない花よめ」の決まりごと: 弱点、決断ごとのボス、敵の動き、物語の言葉、結末
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const Battle = require('../js/battle.js'), Maki = require('../js/maki_data.js'), Maki14 = require('../js/maki14_data.js'), { WAYS, BA, fight } = require('./shirabe20.js');
const read = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), four = () => [0, 1, 2, 3].map(i => Maki.hero(i, Maki.hiki(i, null)));

test('どの敵にも、四匹が突ける弱点がある', () => { const K = four().flatMap(c => c.kinds); for (const t of Object.values(Maki14.TEKI)) for (const w of t.masks ? t.masks.map(m => m.weak) : [t.weak]) assert.ok(w.some(k => K.includes(k)), t.name); assert.ok(Maki14.TEKI.sawatari.weak.some(k => four()[0].kinds.includes(k))); });
test('決断によって、ボスのはじめの姿がちがう', () => assert.equal(new Set(['A', 'B', 'C'].map(k => Maki14.TEKI['ohaguro' + k].masks[0].name)).size, 3));
test('声がとどくと、話を集めたぶんだけ構えがゆるむ', () => { const sh = n => { const b = Battle.create({ cats: four(), foes: Maki.teki(['ohaguroA']), bag: {}, tsunagi: true }).foes[0]; Maki14.yobu(b, n); return b.masks[0].shield; }; assert.ok(sh(0) > sh(1) && sh(1) > sh(3)); });
test('仕組みを使えば勝て、攻めるだけではボスに勝てない', () => { const rate = (b, w, n) => { let k = 0; for (let i = 0; i < n; i++) k += fight(WAYS[w], b).over === 'win'; return k / n; }; for (const b of BA) assert.ok(rate(b, '仕組みを使う', 30) >= .9, b[0]); for (const b of BA.filter(b => /ohaguro/.test(b[1][0]))) assert.ok(rate(b, '攻めるだけ', 20) <= .2, b[0]); });
test('敵の動きには、一つずつ自分だけの動きがある', () => { const src = read('waza20.js'), old = ['waza.js', ...Array.from({ length: 18 }, (_, i) => `waza${i + 2}.js`)].map(read).join('\n'), name = {}; let n = 0;
  for (const t of Object.values(Maki14.TEKI)) for (const m of [...t.moves, ...(t.tame ? [t.tame.then] : []), ...(t.masks || []).flatMap(m => m.moves)]) { assert.match(src, new RegExp(`\\b${m.an}: \\{`), m.an); assert.doesNotMatch(old, new RegExp(`\\b${m.an}: \\{`), m.an); if (!name[m.an]) n++; name[m.an] ||= m.name; assert.equal(name[m.an], m.name); } assert.equal(n, 19); });
test('話す猫には、みな名前がある', () => { const names = read('talk.js').match(/const NAMES = \{([^}]*)\}/)[1], who = new Set([...read('maki14.js').matchAll(/(?:\[|say\()'([a-z]+\d?)', ['`][^a-z]/g)].map(m => m[1])); assert.ok(who.size > 2); for (const k of who) assert.match(names, new RegExp(`\\b${k}: '`), k); });
test('巻物の結末は三つで、それぞれ題がある', () => assert.equal(read('maki14.js').match(/owari: \[([^\]]*)\]/)[1].split("', '").length, 3));
test('どの結末にも、一年あとの言葉と、四匹の言葉がある', () => { const s = read('maki14.js'); for (const k of ['a_to', 'a_ze', 'a_mi', 'a_se', 'a_ts', 'a_sa', 'a_or']) assert.equal(s.split(`P('${k}'`).length, 4, k); assert.match(s, /mamoru, nigeru, tazuneru/); });
test('次の巻の予告は、もう届いた巻とかさならない', () => { for (let i = 1; i <= 14; i++) assert.ok(!read(`maki${i}.js`).includes(`title: '${Maki.TSUGI.title}'`)); });
const s14 = read('maki14.js'), hiku = n => eval(s14.match(new RegExp(`const ${n} = (\\[\\[.*?\\]\\]);`))[1]);
test('だれから守るのかは、屋敷の者の話から、たどれる', () => { const H = hiku('SUI'); assert.deepEqual(H.map(h => h[1][h[2]]), ['だれも、いない', 'もどって行った', '自分から']); for (const w of ['うらむ者など、ひとりも、おらん', '……そこから、もどっている', '口を、ふさいで、ください']) assert.ok(s14.includes(w), w); });
test('布の問いと、重しの問いは、話の中に答えがある', () => { assert.deepEqual(hiku('NU').map(h => h[1][h[2]]), ['つばさ', '口に、赤い糸', '縁談']); assert.ok(s14.includes('去年の秋に、この縁談を')); assert.deepEqual([...s14.matchAll(/この重しは\?', (\[.*?\]), (\d)/g)].map(m => eval(m[1])[+m[2]]), ['善六', 'おみね', 'おつた']); });
test('狐の見分け方は、町の者が先に教えてくれる', () => { for (const w of ['かげが、ないから、すぐ分かる', '風にさからって、ゆれるちょうちんは、狐', '狐のしっぽだけは']) assert.ok(s14.includes(w), w); });
test('手合わせは、世阿弥が一匹で受ける', () => assert.ok(s14.includes("battle(['sawatari'], { cats: [0]")));
