// 巻物「百年、あかない蔵」の数字。直したら node rpg/test/shirabe21.js で、勝てる割合を確かめる
const Maki15 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // 火龍車の三つの顔。火をはく顔、歯車の目、すすの涙
  const HI = { name: '火を、はく顔', s: 0, shield: 7, weak: ['風', '墨', '槍'], moves: [x('火の舞', 'karyuenbu', .5, .48, { to: 'all' }), x('火のきば', 'hinokiba', .5, 1)] },
    HAGURUMA = { name: '歯車の目', s: 1, shield: 7, weak: ['爆', '刀', '弓'], moves: [x('かみあう、歯車', 'hagurumahasami', .5, .36, { n: 3 }), x('大車輪', 'daisharin', .5, .47, { to: 'all' })] },
    SUSU = { name: 'すすだらけの顔', s: 2, shield: 7, weak: ['光', '火', '墨'], moves: [x('百年の、すす', 'hyakunensusu', .5, .48, { to: 'all' }), x('大筒、三つ', 'ootsutsu', .5, .35, { n: 3 })] };
  const ka = (masks, o = {}) => ({ name: '火龍車', art: 'karyu', hp: 18400, shield: 7, spd: 11, atk: 84, acts: 2, exp: 420, mon: 250, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '百年ぶんの、花火', then: x('百年花火', 'hyakunenhanabi', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    chahakobi: { name: '茶運びおばけ', art: 'chahakobi', hp: 1540, shield: 4, spd: 14, atk: 68, weak: ['槍', '火', '刀'], exp: 34, mon: 28, moves: [x('お茶を、どうぞ', 'ochadouzo', .5, .92), x('くるり、おぼん', 'kururiobon', .5, .5, { n: 2 })] },
    ootokei: { name: '大時計おばけ', art: 'ootokei', hp: 1700, shield: 5, spd: 8, atk: 69, weak: ['爆', '墨', '弓'], exp: 35, mon: 31, moves: [x('鐘が、七つ', 'nanatsugane', .5, .44, { to: 'all' }), x('ながい針', 'nagaihari', .5, .5, { n: 2 })] },
    zenmaimukade: { name: 'ぜんまいむかで', art: 'zenmaimukade', hp: 1560, shield: 4, spd: 13, atk: 68, weak: ['風', '刀', '光'], exp: 34, mon: 28, moves: [x('ばね、のびーる', 'banenobiru', .5, .91), x('きりきりまい', 'kirikirimai', .5, .44, { to: 'all' })] },
    gunji: { name: '鉄砲方 火渡 軍次', art: 'gunji', neko: true, mairi: '……この腕の、ふるえが、とまらんのだ。……あの日から。', hp: 1840, shield: 5, spd: 13, atk: 63, weak: ['刀', '光'], exp: 42, mon: 0, moves: [x('火なわの、一発', 'hinawauchi', .5, .82), x('筒ばらい', 'tsutsubarai', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    horite: { name: '宝さがしの衆', art: 'horite', neko: true, mairi: '……ちぇっ。……中に何があるか、知りたかっただけだよ!', hp: 1560, shield: 4, spd: 12, atk: 61, weak: ['風', '刀', '墨'], exp: 16, mon: 14, moves: [x('つるはし', 'tsuruhashi', .5, .9), x('土を、どっさり', 'tsuchidossari', .5, .43, { to: 'all' })] },
    deshi: { name: 'からくり屋の弟子', art: 'deshi', neko: true, mairi: '……百年ぶんの、わざなんです。……もえたら、もう、だれも……。', hp: 1560, shield: 4, spd: 12, atk: 61, weak: ['槍', '火', '弓'], exp: 16, mon: 9, moves: [x('もどり歯車', 'modorihaguruma', .5, .91), x('けんかごま', 'kenkagoma', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    karyuA: ka([HAGURUMA, HI, SUSU], { atk: 86 }), // 札を守り、とじる
    karyuB: ka([HI, HAGURUMA, SUSU], { hp: 18600 }), // わけごと、焼く
    karyuC: ka([SUSU, HI, HAGURUMA], { hp: 17200, atk: 81 }) // わけを書いて、あける
  });
  const KOKORO = { t: '百年、あかない蔵', s: '「するな」だけを、のこすな。「なぜ」を、のこせ。', moto: '江戸時代、からくり人形は芝居や祭りで親しまれた。寛政八年(1796)には細川半蔵が「機巧図彙」という本に、茶運び人形や和時計の作り方を、図を付けて書いた。わざを秘密にせず、だれでも作れるように伝えた本だ。言い伝えを守る工夫もある。大坂では、安政元年(1854)の地震と津波で、川へ船でにげた人がおおぜい亡くなった。百五十年ほどまえの地震の話が、うまく伝わっていなかったのだ。そこで、どうすればよいかを石にきざみ、次の年に橋のたもとに立てた。いまも毎年、地蔵盆のころに石を洗い、文字に墨を入れなおしている。百年たった道具に魂がやどる、という話は「付喪神絵巻」にある。この話の町と火の龍は、作り話。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki15;
