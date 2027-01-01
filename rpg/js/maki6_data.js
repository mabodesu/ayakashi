// 巻物「名札のない子」の数字。直したら node rpg/test/shirabe12.js で、勝てる割合を確かめる
const Maki6 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // おばりよんの三つの顔。なくのも、わらうのも、だまるのも、だれかに、おぶってほしいから
  const NAKI = { name: 'なき顔', s: 0, shield: 7, weak: ['光', '墨', '弓'], moves: [x('夜なき', 'yonaki', .5, .46, { to: 'all' }), x('しがみつき', 'shigamitsuki', .5, .95, { fx: 'saru' })] },
    WARAI = { name: 'わらい顔', s: 1, shield: 7, weak: ['刀', '風', '爆'], moves: [x('鬼ごっこ', 'onigokko', .5, .4, { n: 3 }), x('たかい、たかい', 'takaitakai', .5, 1.02)] },
    DAMARI = { name: 'だまり顔', s: 2, shield: 7, weak: ['槍', '火', '墨'], moves: [x('札しぐれ', 'fudashigure', .5, .48, { to: 'all' }), x('朱のひと筆', 'shunohitofude', .5, 1, { fx: 'kiai' })] };
  const ob = (masks, o = {}) => ({ name: 'おばりよん', art: 'obariyon', hp: 16600, shield: 7, spd: 11, atk: 79, acts: 2, exp: 310, mon: 190, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '「……おばりよん」。だれかの背中に、のりたがっている', then: x('おばりよん', 'obusare', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    shimi: { name: 'しみ', art: 'shimi', hp: 1250, shield: 4, spd: 14, atk: 62, weak: ['火', '槍', '弓'], exp: 25, mon: 22, moves: [x('紙くいあな', 'kamikuiana', .5, .9), x('銀の粉', 'ginnokona', .5, .44, { to: 'all' })] },
    shubiki: { name: '朱引き', art: 'shubiki', hp: 1350, shield: 4, spd: 12, atk: 64, weak: ['刀', '墨', '風'], exp: 26, mon: 24, moves: [x('二本線', 'nihonsen', .5, .5, { n: 2 }), x('朱巻き', 'shumaki', .5, .85, { fx: 'saru' })] },
    okurumi: { name: 'からのおくるみ', art: 'okurumi', hp: 1300, shield: 4, spd: 10, atk: 61, weak: ['光', '爆', '弓'], exp: 25, mon: 20, moves: [x('からだっこ', 'karadakko', .5, .9), x('ゆりかご', 'yurikago', .5, .45, { to: 'all' })] },
    matsuzoH: { name: '世話役 松蔵', art: 'matsuzo', neko: true, mairi: '……参った。通りな', hp: 1550, shield: 5, spd: 10, atk: 59, weak: ['刀', '光'], exp: 33, mon: 0, moves: [x('はき返し', 'hakikaeshi', .55, .52, { n: 2 }), x('戸板おし', 'toitaoshi', .45, .82)] }, // 世阿弥ひとりとの手合わせ
    bannin: { name: '町の番人', art: 'bannin', neko: true, mairi: '役目なんだ……すまねえ', hp: 1450, shield: 4, spd: 11, atk: 57, weak: ['刀', '弓', '爆'], exp: 12, mon: 11, moves: [x('さすまた', 'sasumata12', .5, .95), x('よび子笛', 'yobikobue', .5, .42, { to: 'all' })] },
    dotewaka: { name: '土手下の若い衆', art: 'dotewaka', neko: true, mairi: 'あいつの、子なのに……', hp: 1400, shield: 4, spd: 13, atk: 57, weak: ['槍', '風', '墨'], exp: 12, mon: 10, moves: [x('石つぶて', 'ishitsubute12', .5, .37, { n: 3 }), x('むしろかぶせ', 'mushirokabuse', .5, .9)] },
    // 決断によって、はじめの顔も、強さも変わる
    obariyonA: ob([DAMARI, NAKI, WARAI], { atk: 82 }), // ほんとうの名を、うそで書きかえた夜
    obariyonB: ob([NAKI, WARAI, DAMARI], { hp: 16900 }), // 帳を、白いままにした夜
    obariyonC: ob([WARAI, NAKI, DAMARI], { hp: 15600, atk: 77 }) // みんなの名を、書いた夜
  });
  const KOKORO = { t: '名札のない子', s: '名は、呼ぶ者がいて、はじめて名になる。帳にないからといって、いないと言うな。', moto: '江戸の子どもは、迷子になった時のために、名と住まいを書いた「迷子札」を下げた。迷子や捨て子は、見つかった町が、町の費用で育てる決まりだった。安政四年(1857年)に日本橋の一石橋に建てられた石の柱は、片がわが「しらする方」、片がわが「たづぬる方」で、預かっている子のことと、さがしている子のことを、紙に書いて貼りあった。柱は、今も残っている。村や町の者は「人別帳」に名を書かれ、そこから外された者は「無宿」とよばれて、仕事にも宿にも困った。「おばりよん」は、いまの新潟県につたわる妖怪。「おぶっておくれ」と背中にとびのり、歩くほど重くなるが、家までおぶって帰ると、小判になっているという。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki6;
