// 巻物「三度流れた橋」の数字。直したら node rpg/test/shirabe15.js で、勝てる割合を確かめる
const Maki9 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // 橋姫の三つの顔。一度めの橋は石、二度めは流木、三度めはかすがい
  const ISHI = { name: '石の顔', s: 0, shield: 7, weak: ['槍', '爆', '刀'], moves: [x('石ながれ', 'ishinagare', .5, .36, { n: 3 }), x('ふちの、うず', 'fuchinouzu', .5, 1.01)] },
    RYU = { name: '流木の顔', s: 1, shield: 7, weak: ['火', '風', '墨'], moves: [x('流木ぜめ', 'ryubokuzeme', .5, .47, { to: 'all' }), x('せきとめ', 'sekitome', .5, 1)] },
    KASU = { name: 'かすがいの顔', s: 2, shield: 7, weak: ['光', '弓', '墨'], moves: [x('くぎの雨', 'kuginoame', .5, .48, { to: 'all' }), x('橋おとし', 'hashiotoshi', .5, .99)] };
  const hh = (masks, o = {}) => ({ name: '橋姫', art: 'hashihime', hp: 17200, shield: 7, spd: 11, atk: 82, acts: 2, exp: 360, mon: 220, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '川上で、ごう、と音がした', then: x('三度の、大水', 'sandonagare', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    kawaakago: { name: '川赤子', art: 'kawaakago', hp: 1420, shield: 4, spd: 12, atk: 66, weak: ['光', '風', '墨'], exp: 30, mon: 25, moves: [x('川の、夜泣き', 'kawayonaki', .5, .45, { to: 'all' }), x('足に、しがみつく', 'ashihippari', .5, .9)] },
    ryubokuw: { name: '流木わらし', art: 'ryubokuw', hp: 1520, shield: 4, spd: 11, atk: 67, weak: ['火', '刀', '槍'], exp: 30, mon: 27, moves: [x('丸太がえし', 'marutagaeshi', .5, .92), x('小枝ちらし', 'koedachirashi', .5, .36, { n: 3 })] },
    sodemogi: { name: '袖もぎ', art: 'sodemogi', hp: 1430, shield: 4, spd: 13, atk: 66, weak: ['弓', '爆', '光'], exp: 30, mon: 26, moves: [x('袖を、おいてけ', 'sodeoite', .5, .9), x('ころべ、ころべ', 'korobekorobe', .5, .45, { to: 'all' })] },
    kisukeH: { name: '大工の弟子 きすけ', art: 'kisuke', neko: true, mairi: '……まいった。……くぎより、かてえや。', hp: 1700, shield: 5, spd: 12, atk: 62, weak: ['刀', '光'], exp: 38, mon: 0, moves: [x('大のこ引き', 'ookobiki', .5, .84), x('かすがい打ち', 'kasugaiuchi', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    satowaka: { name: '里の衆', art: 'satowaka', neko: true, mairi: '……じゃあ、だれが、しずめてくれるんだよ……', hp: 1500, shield: 4, spd: 11, atk: 59, weak: ['槍', '風', '墨'], exp: 15, mon: 8, moves: [x('くわ、ひとなぎ', 'kuwanagi', .5, .92), x('川原の石', 'tsubutenage', .5, .37, { n: 3 })] },
    fushin: { name: '普請方の侍', art: 'fushin', neko: true, mairi: 'む……。図面に、ないことを。', hp: 1560, shield: 4, spd: 12, atk: 60, weak: ['刀', '弓', '爆'], exp: 15, mon: 14, moves: [x('赤い墨線', 'akasumi', .5, .43, { to: 'all' }), x('間竿づき', 'kenzaotsuki', .5, .91)] },
    // 決断によって、はじめの顔も、強さも変わる
    hashihimeA: hh([ISHI, KASU, RYU], { atk: 84 }), // 棟梁を、とめなかった夜
    hashihimeB: hh([KASU, RYU, ISHI], { hp: 17500 }), // だまって、にがした夜
    hashihimeC: hh([RYU, ISHI, KASU], { hp: 16200, atk: 79 }) // わけを、みんなで見た夜
  });
  const KOKORO = { t: '三度流れた橋', s: 'だれのせいかを、ひとりに負わせるな。なぜ流れたかを、みんなで見よ。', moto: '橋や堤が何度もこわれると、水の神へ人をささげた、という「人柱」の話が、各地に残っている。大阪の長柄の橋、島根の松江の橋では、「はかまに、つぎのある者を人柱に」と言いだした本人が、そのはかまをはいていた、と伝わる。三重の宮川の堤には、自分から申し出た松井孫右衛門の話がある。どれも言い伝えで、ほんとうにあったと、たしかめられたものは少ない。いっぽう京都の木津川には、大水のたびに橋板がういて流れ、綱でつながれて、水が引くとまた元にもどせる「流れ橋」がある。昭和二十八年(1953年)にかけられてから、二十回あまり流れた。流れるから、こわれずに、今もつかわれている。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki9;
