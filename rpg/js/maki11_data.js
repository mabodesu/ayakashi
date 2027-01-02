// 巻物「日が、かくれる日」の数字。直したら node rpg/test/shirabe17.js で、勝てる割合を確かめる
const Maki11 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // らごうの三つの顔。かけはじめ、まっ暗、金の輪
  const KAKE = { name: 'かけはじめの顔', s: 0, shield: 7, weak: ['弓', '刀', '火'], moves: [x('ひとかじり', 'hitokajiri', .5, 1), x('三日月の雨', 'mikazukiame', .5, .36, { n: 3 })] },
    YAMI = { name: 'まっ暗の顔', s: 1, shield: 7, weak: ['光', '爆', '槍'], moves: [x('昼の夜', 'hirunoyoru', .5, .48, { to: 'all' }), x('黒い日', 'kuroihi', .5, 1)] },
    WA = { name: '金の輪の顔', s: 2, shield: 7, weak: ['墨', '風', '槍'], moves: [x('金の輪しばり', 'kinnowa', .5, .99), x('光のつぶ', 'hikaritsubu', .5, .47, { to: 'all' })] };
  const rg = (masks, o = {}) => ({ name: 'らごう', art: 'ragou', hp: 17200, shield: 7, spd: 11, atk: 82, acts: 2, exp: 360, mon: 220, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '鳥の声が、ぴたりと、やんだ', then: x('日、のみこみ', 'hinomikomi', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    kageboshi: { name: 'ぬしなし影', art: 'kageboshi', hp: 1440, shield: 4, spd: 12, atk: 66, weak: ['光', '火', '刀'], exp: 30, mon: 26, moves: [x('影ぬい針', 'kagenuibari', .5, .36, { n: 3 }), x('影ふみ', 'kagefumi', .5, .91)] },
    hoshikui: { name: '星くい', art: 'hoshikui', hp: 1500, shield: 4, spd: 11, atk: 66, weak: ['槍', '爆', '墨'], exp: 30, mon: 26, moves: [x('星のたね', 'hoshinotane', .5, .45, { to: 'all' }), x('下から、ぱくり', 'shitapakuri', .5, .92)] },
    higarasu: { name: 'まいごの日がらす', art: 'higarasu', hp: 1420, shield: 4, spd: 13, atk: 66, weak: ['弓', '風', '槍'], exp: 30, mon: 26, moves: [x('やけた羽', 'yaketahane', .5, .44, { to: 'all' }), x('三本足', 'sanbonashi', .5, .36, { n: 3 })] },
    domonH: { name: '暦役 土門', art: 'domon', neko: true, mairi: '……まいった。……この負けは、書きとめておく。', hp: 1720, shield: 5, spd: 12, atk: 62, weak: ['刀', '光'], exp: 38, mon: 0, moves: [x('朱の書き直し', 'shunonaoshi', .5, .84), x('うるう打ち', 'uruuuchi', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    koyomiban: { name: '暦所の番方', art: 'koyomiban', neko: true, mairi: '……こよみに、ない、負けだ。', hp: 1550, shield: 4, spd: 12, atk: 60, weak: ['刀', '弓', '墨'], exp: 15, mon: 14, moves: [x('日めくり', 'himekuri', .5, .37, { n: 3 }), x('大の月、小の月', 'daishounotsuki', .5, .91)] },
    saka: { name: '坂の衆', art: 'saka', neko: true, mairi: '……こわいんだよ。……ただ、こわいんだ。', hp: 1500, shield: 4, spd: 11, atk: 59, weak: ['槍', '風', '爆'], exp: 15, mon: 8, moves: [x('石つぶて', 'ishitsubutes', .5, .37, { n: 3 }), x('なべかま、たいこ', 'nabekamataiko', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    ragouA: rg([YAMI, KAKE, WA], { atk: 84 }), // だまっていた昼
    ragouB: rg([KAKE, WA, YAMI], { hp: 17500 }), // 屋根の上から、さけんだ昼
    ragouC: rg([WA, YAMI, KAKE], { hp: 16200, atk: 79 }) // まちがいを、ならべた昼
  });
  const KOKORO = { t: '日が、かくれる日', s: 'まちがいは、かくせば、うそになる。ならべれば、道しるべになる。', moto: '宝暦十三年(1763年)九月一日、暦に書かれていない日食が起きた。当時の暦は、まだ十年も使っていない、新しいもの。けれど、各地の暦にくわしい者たちは、四分より大きく欠けると、前もって言いあてていたという。暦を作る役所どうしは、だれのせいかを言いあった。そのあと、暦のきまりは直され、明和四年(1767年)の暦には、小さな日食や月食も、これからは、すべてのせる、という断り書きが入った。日食の日、朝廷は政(まつりごと)を休み、寺や神社は祈った。まぶしい日を、じかに見てはいけないことも知られていて、江戸時代の記録には、水にうつして見た、とある。らごうは、古い星うらないで、日や月をかくす星とされた名前。日食は、新月が、日の前を通る時にだけ起きる。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki11;
