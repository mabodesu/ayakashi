// 巻物「なみだを、売る女」の数字。直したら node rpg/test/shirabe22.js で、勝てる割合を確かめる
const Maki16 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // よよの三つの顔。すまし顔、どしゃぶり、ひとしずく
  const SUMASHI = { name: 'すました顔', s: 0, shield: 7, weak: ['刀', '弓', '爆'], moves: [x('なぎの、水かがみ', 'mizukagami', .5, .48, { to: 'all' }), x('ぬぐい去り', 'nuguisari', .5, 1)] },
    DOSHA = { name: 'どしゃぶりの顔', s: 1, shield: 7, weak: ['火', '光', '風'], moves: [x('どしゃぶり', 'doshaburi', .5, .47, { to: 'all' }), x('うずのみ', 'uzunomi', .5, .36, { n: 3 })] },
    SHIZU = { name: 'ひとしずくの顔', s: 2, shield: 7, weak: ['墨', '槍', '火'], moves: [x('おもい、ひとしずく', 'omoishizuku', .5, 1), x('言えなかった、ことば', 'ienakatta', .5, .35, { n: 3 })] };
  const yo = (masks, o = {}) => ({ name: 'よよ', art: 'yoyo', hp: 18800, shield: 7, spd: 11, atk: 85, acts: 2, exp: 430, mon: 260, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: 'ためこんだ、百の夜', then: x('百の夜の、大なみだ', 'hyakunoyoru', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    kobin: { name: 'こびんおばけ', art: 'kobin', hp: 1600, shield: 4, spd: 14, atk: 69, weak: ['爆', '刀', '弓'], exp: 35, mon: 29, moves: [x('びんづめ', 'binzume', .5, .92), x('せんを、ぽん', 'senpon', .5, .5, { n: 2 })] },
    sodeshibori: { name: 'そでしぼり', art: 'sodeshibori', hp: 1680, shield: 4, spd: 12, atk: 69, weak: ['火', '風', '刀'], exp: 35, mon: 29, moves: [x('そでで、ぎゅっ', 'sodedegyu', .5, .91), x('しぼり水', 'shiborimizu', .5, .44, { to: 'all' })] },
    musebigaeru: { name: 'むせびがえる', art: 'musebigaeru', hp: 1760, shield: 5, spd: 8, atk: 70, weak: ['槍', '墨', '光'], exp: 36, mon: 32, moves: [x('むせび声', 'musebigoe', .5, .44, { to: 'all' }), x('べろびんた', 'berobinta', .5, .5, { n: 2 })] },
    isaki: { name: '用心棒 伊佐木 宗馬', art: 'isaki', neko: true, mairi: '……なぜだ。……負けたのに、くやしくない。……何も、ないのだ。', hp: 1900, shield: 5, spd: 13, atk: 64, weak: ['刀', '光'], exp: 42, mon: 0, moves: [x('音のない、ひと太刀', 'otonashigiri', .5, .82), x('からっぽの、つき', 'karappotsuki', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    tedai: { name: 'なぎ水屋の手代', art: 'tedai', neko: true, mairi: '……こわさないで、くれ。……おれも、飲んでるんだ。……思い出すのが、こわいんだ。', hp: 1620, shield: 4, spd: 12, atk: 62, weak: ['槍', '火', '弓'], exp: 16, mon: 14, moves: [x('帳場の箱', 'choubabako', .5, .91), x('ひしゃく水', 'hishakumizu', .5, .43, { to: 'all' })] },
    shukuba: { name: '宿の衆', art: 'shukuba', neko: true, mairi: '……忘れたくなんか、なかったんだ。……返してくれよ。……あいつの、ことを。', hp: 1620, shield: 4, spd: 12, atk: 62, weak: ['風', '刀', '墨'], exp: 16, mon: 9, moves: [x('ぬれ手ぬぐい', 'nuretenugui', .5, .9), x('ちょうちん、ぶん回し', 'chochinbun', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    yoyoA: yo([SUMASHI, DOSHA, SHIZU], { atk: 87 }), // ふたをして、忘れる
    yoyoB: yo([DOSHA, SUMASHI, SHIZU], { hp: 19000 }), // かめを割る
    yoyoC: yo([SHIZU, DOSHA, SUMASHI], { hp: 17600, atk: 82 }) // ひとりずつ、となりで返す
  });
  const KOKORO = { t: 'なみだを、売る女', s: 'かなしみに、近道は、ない。……となりは、ある。', moto: 'とむらいで、頼まれて泣く「泣き女」は、ほんとうにあった仕事。「日本書紀」にも、泣く役の鳥が出てくる。近い時代まで、海ぞいの村を中心に各地で行われ、礼の米の量で「一升泣き」「二升泣き」と分けた所もあった。幕府は貞享元年(1684)に「服忌令」を出し、身内をなくした時、だれのために何日、喪に服するかを、こまかく決めた。そこでは、七つより小さい子には、喪の決まりがなかった。けれど、決まりがないことと、かなしくないことは、ちがう。小さな子の墓や、子をいたむ石仏は、江戸時代にも、数多く作られている。なぎ水と、妖怪よよは、作り話。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki16;
