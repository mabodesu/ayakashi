// 巻物「よくできた小判」の数字。直したら node rpg/test/shirabe10.js で、勝てる割合を確かめる
const Maki4 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // にせ金霊の三つの姿。表をはがすと、裏が出て、その下に地金がある
  const OMOTE = { name: '表の顔', s: 0, shield: 7, weak: ['刀', '槍'], moves: [x('まばゆい光', 'kinpika', .5, .5, { to: 'all' }), x('小判おとし', 'kobanotoshi', .5, 1.05)] },
    URA = { name: '裏の顔', s: 1, shield: 7, weak: ['墨', '光', '風'], moves: [x('花の彫り', 'urahana', .5, .4, { n: 3 }), x('判を押す', 'hankoosi', .5, .95, { fx: 'kiai' })] },
    JIGANE = { name: '地金の顔', s: 2, shield: 7, weak: ['爆', '弓', '火'], moves: [x('とけた金', 'tokeru', .5, .5, { to: 'all' }), x('にぶい色', 'nibuiro', .5, .85, { fx: 'saru' })] };
  const ko = (masks, o = {}) => ({ name: 'にせ金霊', art: 'kanedama', hp: 16400, shield: 7, spd: 12, atk: 81, acts: 2, exp: 300, mon: 180, weak: [], moves: [], story: { at: .42, id: 'fuukiri' }, masks, tame: { every: 4, name: '包みが、うなりはじめた。「あけるな、あけるな」', then: x('あけるな', 'akeruna', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    gamaguchi: { name: 'がま口蛙', art: 'gamaguchi', hp: 1250, shield: 4, spd: 11, atk: 64, weak: ['槍', '爆', '光'], exp: 24, mon: 34, moves: [x('がま口ばさみ', 'gamakuchi', .55, 1), x('銭ふぶき', 'zenifuki', .45, .45, { to: 'all' })] },
    zenimu: { name: '銭むかで', art: 'zenimu', hp: 1100, shield: 3, spd: 15, atk: 60, weak: ['刀', '墨', '弓'], exp: 23, mon: 28, moves: [x('銭まき', 'zenimaki', .5, .8, { fx: 'saru' }), x('銭ぐるま', 'zeniguruma', .5, .5, { n: 2 })] },
    fuigo: { name: 'ふいご坊', art: 'fuigo', hp: 1500, shield: 5, spd: 8, atk: 64, weak: ['風', '刀', '火'], exp: 26, mon: 14, moves: [x('あつい風', 'atsukaze', .45, .45, { to: 'all' }), x('とびひばな', 'hibanatobi', .55, .38, { n: 3 })] },
    tetsuzoH: { name: '用心棒 鉄三', art: 'tetsuzo', neko: true, mairi: '……ここまでだ', hp: 1450, shield: 5, spd: 10, atk: 58, weak: ['刀', '光'], exp: 32, mon: 0, moves: [x('つちうち', 'tsuchiuchi', .55, .52, { n: 2 }), x('火ばさみ', 'hibashi', .45, .8)] }, // 世阿弥ひとりとの手合わせ
    tetsuzoN: { name: '用心棒 鉄三', art: 'tetsuzo', neko: true, mairi: '……つちが、重い', hp: 3400, shield: 6, spd: 10, atk: 64, weak: ['刀', '火', '風'], exp: 32, mon: 0, moves: [x('つちうち', 'tsuchiuchi', .55, .52, { n: 2 }), x('火ばさみ', 'hibashi', .45, .85)], tame: { every: 3, name: '大づちを、高く、ふりかぶった', then: x('大づち', 'ookanazuchi', 1, 1.25, { to: 'all' }) } },
    teshita: { name: '弥蔵の手下', art: 'teshita', neko: true, mairi: '割に、あわねえ……', hp: 1350, shield: 4, spd: 12, atk: 56, weak: ['槍', '弓', '墨'], exp: 11, mon: 20, moves: [x('銭つぶて', 'zenitsubute', .5, .38, { n: 3 }), x('そろばんすべり', 'soroban', .5, .9)] },
    // 決断によって、はじめの顔も、強さも変わる
    kanedamaA: ko([OMOTE, JIGANE, URA], { atk: 84 }), // 包みを閉じたまま、親子を逃がした夜。うそは、いちばん厚い
    kanedamaB: ko([URA, OMOTE, JIGANE], { hp: 16900 }), // 銀次を番屋へつれていった夜
    kanedamaC: ko([JIGANE, URA, OMOTE], { hp: 14900, atk: 76 }) // みんなで包みをあけた夜。金の皮は、もう、はげている
  });
  const KOKORO = { t: 'よくできた小判', s: '腕は、使い道までが腕のうち。封をしたうそは、だれかがあけるまで、重くなる。', moto: '江戸の決まりでは、金貨や銀貨のにせ物を作ると、いちばん重い「はりつけ」の刑だった。いっぽう幕府も、元禄八年(1695年)から、小判の金を、およそ八割七分から五割七分にへらし、うすくなった色を、表だけ金色に仕上げて使わせた。金座などが紙に包んで封をした金は、あけずに、そのまま通用した。中にまじり物を入れれば、にせ金作りと同じ罪だった。「金霊(かねだま)」は、鳥山石燕の妖怪の本(1779年)にも出てくる、よい行いをした家に来るという、金の気。' };
  return { TEKI: T, fuukiri: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki4;
