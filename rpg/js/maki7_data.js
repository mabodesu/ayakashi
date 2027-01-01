// 巻物「十年めの、かたき」の数字。直したら node rpg/test/shirabe13.js で、勝てる割合を確かめる
const Maki7 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // おくり提灯の三つの顔。前へ前へと、さそう顔。ふっと、忘れる顔。恨みで、もえる顔
  const TOMO = { name: 'ともし顔', s: 0, shield: 7, weak: ['墨', '風', '弓'], moves: [x('うしろ灯', 'ushirobi', .5, .46, { to: 'all' }), x('十里の道', 'juurinomichi', .5, .36, { n: 3 })] },
    KIE = { name: 'きえ顔', s: 1, shield: 7, weak: ['光', '火', '槍'], moves: [x('ふっと消え', 'futtokie', .5, .98), x('わすれ煙', 'wasurekemuri', .5, .48, { to: 'all' })] },
    MOE = { name: 'もえ顔', s: 2, shield: 7, weak: ['刀', '爆', '墨'], moves: [x('恨みの灯', 'uraminohi', .5, .48, { to: 'all', fx: 'kiai' }), x('さび太刀', 'sabitachi', .5, 1.02)] };
  const ok = (masks, o = {}) => ({ name: 'おくり提灯', art: 'okuri', hp: 16400, shield: 7, spd: 11, atk: 79, acts: 2, exp: 320, mon: 200, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '十の灯が、一つずつ、ともりはじめた', then: x('十年ぶん', 'juunenbun', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    kareoba: { name: 'かれ尾花', art: 'kareoba', hp: 1320, shield: 4, spd: 12, atk: 64, weak: ['火', '風', '刀'], exp: 27, mon: 24, moves: [x('人かげ', 'hitokage', .5, .44, { to: 'all' }), x('穂なで', 'honade', .5, .36, { n: 3 })] },
    michishi: { name: 'まよい道しるべ', art: 'michishi', hp: 1420, shield: 4, spd: 10, atk: 65, weak: ['墨', '爆', '槍'], exp: 28, mon: 26, moves: [x('あっち、こっち', 'acchikocchi', .5, .9, { fx: 'saru' }), x('行き止まり', 'yukidomari', .5, .45, { to: 'all' })] },
    kaonashi: { name: '顔なしこけし', art: 'kaonashi', hp: 1360, shield: 4, spd: 13, atk: 63, weak: ['光', '弓', '槍'], exp: 27, mon: 24, moves: [x('だれだった?', 'daredatta', .5, .88), x('ころがり', 'koronkoron', .5, .44, { to: 'all' })] },
    hyomaH: { name: '検分役 兵馬', art: 'hyoma', neko: true, mairi: '……参りました。やはり、わたしは……', hp: 1600, shield: 5, spd: 12, atk: 61, weak: ['刀', '光'], exp: 34, mon: 0, moves: [x('抜き返し', 'nukikaeshi', .55, .52, { n: 2 }), x('鞘ばらい', 'sayabarai', .45, .82)] }, // 世阿弥ひとりとの手合わせ
    hanshi: { name: '藩の侍', art: 'hanshi', neko: true, mairi: 'くっ……! 役目が……!', hp: 1500, shield: 4, spd: 12, atk: 59, weak: ['刀', '弓', '爆'], exp: 13, mon: 12, moves: [x('三段突き', 'sandanzuki', .5, .37, { n: 3 }), x('とり縄', 'torinawa', .5, .9)] },
    yuwaka: { name: '湯の里の若い衆', art: 'yuwaka', neko: true, mairi: 'げんさんは……げんさんなんだよ……', hp: 1450, shield: 4, spd: 11, atk: 58, weak: ['槍', '風', '墨'], exp: 13, mon: 10, moves: [x('湯おけまき', 'yuokemaki', .5, .42, { to: 'all' }), x('湯もみ板', 'yumomiita', .5, .92)] },
    // 決断によって、はじめの顔も、強さも変わる
    okuriA: ok([MOE, KIE, TOMO], { atk: 82 }), // かたきを、討った夜
    okuriB: ok([KIE, TOMO, MOE], { hp: 16700 }), // 人ちがいだと、うそをついた夜
    okuriC: ok([TOMO, KIE, MOE], { hp: 15400, atk: 77 }) // みんなで、おぼえていると決めた夜
  });
  const KOKORO = { t: '十年めの、かたき', s: '恨みは、持っていてよい。ただ、それだけで、両手をふさぐな。', moto: '江戸時代、父のかたきを討つには、仕える藩にねがい出て、ゆるしをもらう決まりだった。旅のお金は自分で出すことが多く、二年や三年は当たり前、十年かかる者もいた。討ったあと、元の役目にもどれるとも、かぎらなかった。五十年近くかけて見つけた相手が、もうお坊さんになっていて、討たなかったという話も伝わる。武士が、病の親の世話をするために勤めを休む「看病断」という決まりもあった。かたき討ちは、明治になって禁じられた。「送り提灯」は、本所七不思議の一つ。夜道の先に灯がともり、近づくと消え、また先でともる。追っても、追いつけない。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki7;
