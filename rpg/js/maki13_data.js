// 巻物「地図に、ない村」の数字。直したら node rpg/test/shirabe19.js で、勝てる割合を確かめる
const Maki13 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // だいだらぼっちの三つの顔。手でかくした顔、霧でおこった顔、ねむれない顔
  const OOI = { name: '手で、かくした顔', s: 0, shield: 7, weak: ['槍', '光', '弓'], moves: [x('大きな、手のひら', 'tenohira', .5, .48, { to: 'all' }), x('ゆびはじき', 'yubihajiki', .5, 1)] },
    KIRI = { name: '霧の、かかった顔', s: 1, shield: 7, weak: ['風', '火', '爆'], moves: [x('雲をしぼる', 'kumoshibori', .5, .47, { to: 'all' }), x('足あと、ずしん', 'ashiato', .5, .36, { n: 3 })] },
    NEMU = { name: 'ねむれない顔', s: 2, shield: 7, weak: ['刀', '墨', '槍'], moves: [x('大あくび', 'ooakubi', .5, .48, { to: 'all' }), x('山を、ひとつまみ', 'yamatsumami', .5, 1)] };
  const dd = (masks, o = {}) => ({ name: 'だいだらぼっち', art: 'daidara', hp: 17800, shield: 7, spd: 10, atk: 83, acts: 2, exp: 390, mon: 230, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '両の手が、空に、かかった', then: x('空ふさぎ', 'sorafusagi', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    kirifusuma: { name: '霧ぶすま', art: 'kirifusuma', hp: 1450, shield: 4, spd: 13, atk: 67, weak: ['風', '火', '光'], exp: 32, mon: 26, moves: [x('すっぽり、つつむ', 'suppori', .5, .91), x('まっしろ', 'masshiro', .5, .45, { to: 'all' })] },
    yamabiko: { name: 'やまびこ', art: 'yamabiko', hp: 1480, shield: 4, spd: 14, atk: 67, weak: ['弓', '刀', '墨'], exp: 32, mon: 26, moves: [x('おーい、おーい', 'ooioi', .5, .45, { to: 'all' }), x('まねっこ', 'manekko', .5, .5, { n: 2 })] },
    nozuchi: { name: 'のづち', art: 'nozuchi', hp: 1600, shield: 5, spd: 9, atk: 67, weak: ['槍', '爆', '刀'], exp: 33, mon: 27, moves: [x('つち、どすん', 'tsuchidosun', .5, .92), x('すいこむ', 'suikomu', .5, .44, { to: 'all' })] },
    takemaH: { name: '谷の見はり たけま', art: 'takema', neko: true, mairi: '……通れ。……おれは、もう、だれも、追いかえしたくない。', hp: 1760, shield: 5, spd: 14, atk: 62, weak: ['刀', '光'], exp: 40, mon: 0, moves: [x('鳴子はじき', 'narukohajiki', .5, .82), x('枝わたり', 'edawatari', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    tomobito: { name: '役人の供', art: 'tomobito', neko: true, mairi: '……地図に、のせるだけ、だと、……聞いて、いたのに。', hp: 1560, shield: 4, spd: 12, atk: 61, weak: ['刀', '弓', '火'], exp: 16, mon: 14, moves: [x('間ざお、一間', 'kenzao', .5, .91), x('大はんこ、済', 'oohanko', .5, .9)] },
    tanishu: { name: '谷の衆', art: 'tanishu', neko: true, mairi: '……この谷しか、……知らねえんだ。', hp: 1520, shield: 4, spd: 11, atk: 60, weak: ['風', '槍', '墨'], exp: 16, mon: 9, moves: [x('うねを、たてる', 'unetate', .5, .9), x('水口を、あける', 'minakuchi', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    daidaraA: dd([OOI, KIRI, NEMU], { atk: 85 }), // かくし通す
    daidaraB: dd([KIRI, OOI, NEMU], { hp: 18000 }), // 役人の地図に、のせる
    daidaraC: dd([NEMU, KIRI, OOI], { hp: 16600, atk: 80 }) // いっしょに、かく
  });
  const KOKORO = { t: '地図に、ない村', s: 'かくして守れるのは、今日まで。あすを守るのは、知っている者の、数。', moto: '江戸時代の年貢は、ひとりずつではなく、村でまとめて納める決まりだった。これを「村請制」という。だれかが村から逃げると、その分を、残った者が負うこともあった。新しくひらいた田は、何年かのあいだ、年貢がかからないか、軽くなる。「鍬下年季」といい、三年から七年ほどが多く、十年、二十年という所もあった。山の奥には、いくさに負けた平家の者などがかくれ住んだ、という言い伝えの里が、いくつもある。だいだらぼっちは、各地に話がのこる大きな巨人。茨城の石岡には、日当たりが悪くて困っている村のために、山をどけてやった、という話がある。足あとが、くぼ地や沼になったともいう。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki13;
