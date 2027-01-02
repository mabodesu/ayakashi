// 巻物「ふたり、いる殿さま」の数字。直したら node rpg/test/shirabe23.js で、勝てる割合を確かめる
const Maki17 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // 影のわずらいの三つの顔。やさしい顔、こわい顔、からっぽの顔
  const YASASHI = { name: 'やさしい顔', s: 0, shield: 7, weak: ['墨', '槍', '火'], moves: [x('もちまき、大ばんぶるまい', 'mochimaki', .5, .48, { to: 'all' }), x('あまい話', 'amaihanashi', .5, 1)] },
    KOWAI = { name: 'こわい顔', s: 1, shield: 7, weak: ['刀', '弓', '爆'], moves: [x('殿の、一かつ', 'tonoikkatsu', .5, .47, { to: 'all' }), x('お触れ書き、三まい', 'ofuresanmai', .5, .36, { n: 3 })] },
    KARA = { name: 'からっぽの顔', s: 2, shield: 7, weak: ['火', '光', '風'], moves: [x('いれかわり', 'irekawari', .5, 1), x('影ふみ', 'kagewofumu', .5, .35, { n: 3 })] };
  const ka = (masks, o = {}) => ({ name: '影のわずらい', art: 'kagewa', hp: 19200, shield: 7, spd: 11, atk: 86, acts: 2, exp: 440, mon: 265, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: 'ふたりぶんの、長い影', then: x('影の、ひとのみ', 'kagenomi', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    kagamimusha: { name: 'かがみ武者', art: 'kagamimusha', hp: 1660, shield: 4, spd: 13, atk: 70, weak: ['爆', '刀', '墨'], exp: 36, mon: 30, moves: [x('うつし斬り', 'utsushigiri', .5, .92), x('ひかり返し', 'hikarigaeshi', .5, .44, { to: 'all' })] },
    hankobozu: { name: 'はんこ坊主', art: 'hankobozu', hp: 1640, shield: 4, spd: 12, atk: 70, weak: ['火', '風', '弓'], exp: 36, mon: 30, moves: [x('ぺたんこ印', 'petankoin', .5, .92), x('見ずに、ぽんぽん', 'mizunipon', .5, .5, { n: 2 })] },
    unazuki: { name: 'うなずき張り子', art: 'unazuki', hp: 1800, shield: 5, spd: 8, atk: 71, weak: ['槍', '光', '刀'], exp: 37, mon: 33, moves: [x('うなずき、頭つき', 'unazukizuki', .5, .91), x('さようで、ござる', 'sayodegozaru', .5, .44, { to: 'all' })] },
    hyogo: { name: '剣術指南 柳瀬 兵庫', art: 'hyogo', neko: true, mairi: '……見ぬかれて、おったか。……わしの刀は、どちらの殿にも、向けられん。', hp: 1950, shield: 5, spd: 13, atk: 65, weak: ['刀', '光'], exp: 43, mon: 0, moves: [x('柳の、受けながし', 'yanaginagashi', .5, .82), x('まよいの、二段', 'mayoinidan', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    ashigaru: { name: '城の足軽', art: 'ashigaru', neko: true, mairi: '……なあ。……おれたち、だれを、守ってるんだ?', hp: 1640, shield: 4, spd: 12, atk: 63, weak: ['槍', '火', '弓'], exp: 17, mon: 14, moves: [x('やりぶすま', 'yaributsuma', .5, .91), x('陣笠とばし', 'jingasatobashi', .5, .43, { to: 'all' })] },
    murashu: { name: '村の衆', art: 'murashu', neko: true, mairi: '……やっと、話を聞いてくれる殿さまが、来たんだ。……取り上げないで、くれ。', hp: 1640, shield: 4, spd: 12, atk: 63, weak: ['風', '刀', '墨'], exp: 17, mon: 9, moves: [x('くわの、ひとふり', 'kuwafuri', .5, .9), x('むしろ旗', 'mushirobata', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    kagewaA: ka([YASASHI, KOWAI, KARA], { atk: 88 }), // ごんざを、ただひとりの殿に
    kagewaB: ka([KOWAI, KARA, YASASHI], { hp: 19400 }), // 照政を、もとの殿に
    kagewaC: ka([KARA, YASASHI, KOWAI], { hp: 18000, atk: 83 }) // ふたりで、ほんとうを話す
  });
  const KOKORO = { t: 'ふたり、いる殿さま', s: 'あまい話だけの殿は、半分。にがい話だけの殿も、半分。', moto: '江戸時代の藩では、行いのわるい主君を、家老たちが話し合って座敷に押しこめ、隠居させることがあった。「主君押込」とよばれる。心を入れかえたと認められ、殿の座にもどった例もある。また、殿がなくなっても、あとつぎが決まるまで、その死を隠したり、年を偽ったりすることも、広く行われた。家が取りつぶされれば、家来みなが、くらしをなくすからだ。将軍の吉宗は享保六年(1721)、だれでも意見を入れられる「目安箱」を置いた。自分そっくりの姿を見る「影の病」は、「奥州ばなし」に、三代つづけて主人が自分の姿を見た家の話が残る。この城と殿たちは、作り話。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki17;
