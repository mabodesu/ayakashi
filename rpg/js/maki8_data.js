// 巻物「七つの浦の、くじら」の数字。直したら node rpg/test/shirabe14.js で、勝てる割合を確かめる
const Maki8 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // 骨くじらの三つの顔。潮をふく顔。からっぽの骨の顔。子をよぶ顔
  const SHIO = { name: '潮顔', s: 0, shield: 7, weak: ['槍', '風', '光'], moves: [x('潮ふき雨', 'shiofukiame', .5, .47, { to: 'all' }), x('尾びれ落とし', 'obireotoshi', .5, 1)] },
    HONE = { name: '骨顔', s: 1, shield: 7, weak: ['爆', '刀', '墨'], moves: [x('骨のつぶて', 'honenotsubute', .5, .36, { n: 3 }), x('がらんどう', 'garandou', .5, 1.02)] },
    KOYOBI = { name: '子よび顔', s: 2, shield: 7, weak: ['火', '弓', '墨'], moves: [x('子よび唄', 'koyobiuta', .5, .48, { to: 'all', fx: 'kiai' }), x('なみだ潮', 'namidashio', .5, .98)] };
  const hk = (masks, o = {}) => ({ name: '骨くじら', art: 'honeku', hp: 17000, shield: 7, spd: 11, atk: 81, acts: 2, exp: 340, mon: 210, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '沖の潮が、いっせいに、ひきはじめた', then: x('七つの浦を、のむ', 'nanaura', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    isonade: { name: '磯なで', art: 'isonade', hp: 1480, shield: 4, spd: 12, atk: 67, weak: ['槍', '爆', '刀'], exp: 29, mon: 26, moves: [x('そっと、なで', 'sottonade', .5, .45, { to: 'all' }), x('つり上げ', 'tsuriage', .5, .92)] },
    funayurei: { name: '舟幽霊', art: 'funayurei', hp: 1400, shield: 4, spd: 11, atk: 66, weak: ['光', '火', '弓'], exp: 28, mon: 25, moves: [x('ひしゃくを、くれ', 'hishakukure', .5, .36, { n: 3 }), x('底なし舟', 'sokonashibune', .5, .9)] },
    namikozo: { name: '波小僧', art: 'namikozo', hp: 1380, shield: 4, spd: 14, atk: 65, weak: ['風', '墨', '火'], exp: 28, mon: 24, moves: [x('ざぶんこ', 'zabunko', .5, .88), x('ひき波', 'hikinami', .5, .45, { to: 'all' })] },
    iwamatsuH: { name: '羽刺の頭 岩松', art: 'iwamatsu', neko: true, mairi: '……まいった。……おれの手は、まだ、動くんだな。', hp: 1680, shield: 5, spd: 11, atk: 62, weak: ['刀', '光'], exp: 36, mon: 0, moves: [x('一番銛', 'ichibanmori', .5, .84), x('手形切り', 'tegatagiri', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    urashu: { name: '浦の衆', art: 'urashu', neko: true, mairi: '……分かってる。分かってるんだよ、おれだって……', hp: 1500, shield: 4, spd: 11, atk: 59, weak: ['槍', '風', '墨'], exp: 14, mon: 8, moves: [x('櫂ぶり', 'kaiburi', .5, .92), x('網うち', 'amiuchi', .5, .43, { to: 'all' })] },
    toritate: { name: '灘屋の取り立て', art: 'toritate', neko: true, mairi: 'ちっ。……割に合わねえ。', hp: 1550, shield: 4, spd: 12, atk: 60, weak: ['刀', '弓', '爆'], exp: 14, mon: 14, moves: [x('そろばん攻め', 'sorobanzeme', .5, .37, { n: 3 }), x('証文しばり', 'shoumonshibari', .5, .9)] },
    // 決断によって、はじめの顔も、強さも変わる
    honekuA: hk([HONE, KOYOBI, SHIO], { atk: 84 }), // くじらを、いただいた夜
    honekuB: hk([KOYOBI, SHIO, HONE], { hp: 17300 }), // だまって、にがした夜
    honekuC: hk([SHIO, HONE, KOYOBI], { hp: 16000, atk: 79 }) // みんなで、見おくった夜
  });
  const KOKORO = { t: '七つの浦の、くじら', s: '手を合わせるのは、ゆるしてもらうためではない。忘れないためだ。', moto: '江戸時代、くじらが一頭とれれば七つの浦がにぎわう、と言われた。肉も、油も、骨も、ひげも使われ、舟をつくる者、網を編む者まで、大勢の暮らしをささえた。山口県の青海島には、元禄五年(1692年)に建てられた、くじらの墓がある。とったくじらの腹にいた、七十頭あまりの子を、葬った所だ。「海へ放しても、ひとりでは生きられない。どうか人といっしょに、仏になってほしい」という願いが刻まれている。寺には、くじらに戒名をつけて書きとめた過去帳ものこる。明治十一年(1878年)、紀州の太地では、子をつれたくじらを追った舟が嵐にあい、百人をこえる漁師が帰らなかった。骨だけのくじらが、雨の夜の海にあらわれた、という話も伝わっている。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki8;
