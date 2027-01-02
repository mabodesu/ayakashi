// 巻物「うそつき地蔵の、ほんとう」の数字。直したら node rpg/test/shirabe18.js で、勝てる割合を確かめる
const Maki12 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // おとろしの三つの顔。口をむすんだ顔、髪のからまった顔、目のほどけた顔
  const MUSUBI = { name: '口をむすんだ顔', s: 0, shield: 7, weak: ['刀', '墨', '風'], moves: [x('ちょうちょ、しばり', 'chouchoshibari', .5, 1), x('のみこんだ言葉', 'nomikonda', .5, .47, { to: 'all' })] },
    KARAMI = { name: 'からまった顔', s: 1, shield: 7, weak: ['火', '爆', '槍'], moves: [x('髪ぶらんこ', 'kamiburanko', .5, 1), x('からまり、ぐるぐる', 'karamariguru', .5, .36, { n: 3 })] },
    HODOKE = { name: '目のほどけた顔', s: 2, shield: 7, weak: ['光', '弓', '槍'], moves: [x('なみだの、つな引き', 'namidatsuna', .5, .48, { to: 'all' }), x('札のふぶき', 'fudafubuki', .5, .36, { n: 3 })] };
  const ot = (masks, o = {}) => ({ name: 'おとろし', art: 'otoroshi', hp: 17600, shield: 7, spd: 11, atk: 83, acts: 2, exp: 380, mon: 230, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '鳥居が、みしり、と鳴った', then: x('鳥居おとし', 'toriiotoshi', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    karami: { name: 'からみ縄', art: 'karami', hp: 1490, shield: 4, spd: 13, atk: 67, weak: ['刀', '火', '光'], exp: 31, mon: 26, moves: [x('足からめ', 'ashikarame', .5, .91), x('なわとび', 'nawatobi', .5, .45, { to: 'all' })] },
    fudamushi: { name: '札むし', art: 'fudamushi', hp: 1430, shield: 4, spd: 13, atk: 67, weak: ['風', '火', '弓'], exp: 31, mon: 26, moves: [x('ぺたぺた札', 'petapetafuda', .5, .36, { n: 3 }), x('りんぷん、ひらり', 'fudakona', .5, .45, { to: 'all' })] },
    katamusubi: { name: 'かた結び', art: 'katamusubi', hp: 1580, shield: 5, spd: 9, atk: 67, weak: ['槍', '爆', '墨'], exp: 32, mon: 27, moves: [x('ごろごろ玉', 'gorogorodama', .5, .92), x('ぎゅう、と、しめる', 'gyuushime', .5, .9)] },
    murajiH: { name: '風見流の 村路', art: 'muraji', neko: true, mairi: '……まいった。……ああ。……やっと、負けた。', hp: 1760, shield: 5, spd: 13, atk: 62, weak: ['刀', '光'], exp: 40, mon: 0, moves: [x('風見どり', 'kazamidori', .5, .83), x('うら風、おもて風', 'urakaze', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    torite: { name: '捕り手', art: 'torite', neko: true, mairi: '……お、おさばきは、……まだ、なのに。', hp: 1560, shield: 4, spd: 12, atk: 61, weak: ['刀', '弓', '風'], exp: 16, mon: 14, moves: [x('さすまた', 'sasumataH', .5, .91), x('なげ縄', 'nagenawa', .5, .37, { n: 3 })] },
    nawashu: { name: '縄なえの衆', art: 'nawashu', neko: true, mairi: '……おれだって、……ほんとうは。', hp: 1520, shield: 4, spd: 11, atk: 60, weak: ['火', '槍', '墨'], exp: 16, mon: 9, moves: [x('縄むち', 'nawamuchi', .5, .37, { n: 3 }), x('わらの山', 'waranoyama', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    otoroshiA: ot([MUSUBI, KARAMI, HODOKE], { atk: 85 }), // 地蔵のせいに、した
    otoroshiB: ot([KARAMI, MUSUBI, HODOKE], { hp: 17900 }), // ひとりのせいに、した
    otoroshiC: ot([HODOKE, KARAMI, MUSUBI], { hp: 16500, atk: 80 }) // 聞き直した
  });
  const KOKORO = { t: 'うそつき地蔵の、ほんとう', s: 'よかれと思うなら、まず、たずねよ。ほんとうの願いは、紙のうらに、ある。', moto: '東京の南蔵院には、縄でぐるぐるまきの「しばられ地蔵」がある。願いをかける時に縄でしばり、かなったら、ほどく。大みそかには、縄をほどいて、おたきあげをする。「大岡政談」には、こんな話がある。地蔵の前で昼ねをした手代が、反物をぬすまれた。お奉行は「だまって見ていた地蔵も、同じ罪」と、地蔵に縄をかけて引き回し、めずらしがって白州におしかけた見物の者から、科料として反物を一つずつ出させ、その中から、ぬすまれた品を見つけたという。ただし、地蔵が作られたのは、大岡忠相が町奉行になるより前で、この話は、あとから作られたものと見られている。おとろしは、江戸時代の妖怪の絵巻に出てくる、長い髪の妖怪。絵と名前だけで、何をする者かは、書かれていない。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki12;
