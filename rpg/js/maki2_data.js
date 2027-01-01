// 巻物「鳴らない半鐘」の数字。直したら node rpg/test/shirabe8.js で、勝てる割合を確かめる
const Maki2 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // もだし鐘の三つの姿。どの姿も、二匹以上でなければ突けない弱点を持つ
  const NAWA = { name: 'なわの口', s: 0, shield: 7, weak: ['刀', '火'], moves: [x('なわじばり', 'nawajibari', .5, 1), x('口ふうじ', 'kuchifuuji', .5, .8, { fx: 'saru' })] },
    HIBI = { name: 'ひびの声', s: 1, shield: 7, weak: ['爆', '槍', '弓'], moves: [x('われ鐘', 'waregane', .5, .5, { to: 'all' }), x('鐘つぶし', 'kanetsubushi', .5, 1.05)] },
    SHITA = { name: '赤い舌', s: 2, shield: 7, weak: ['墨', '光', '風'], moves: [x('火の舌', 'hinoshita', .5, .6, { n: 2 }), x('熱い風', 'atsuikaze', .5, .5, { to: 'all' })] };
  const kane = (masks, o = {}) => ({ name: 'もだし鐘', art: 'modashi', hp: 15800, shield: 7, spd: 11, atk: 79, acts: 2, exp: 260, mon: 130, weak: [], moves: [], story: { at: .42, id: 'todoke' }, masks, tame: { every: 4, name: '鳴らないまま、大きくゆれはじめた', then: x('声のない大鐘', 'koenaki', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    uzumibi: { name: '埋み火', art: 'uzumibi', hp: 1400, shield: 5, spd: 8, atk: 62, weak: ['爆', '墨'], exp: 26, mon: 14, moves: [x('足もとの火', 'ashimotobi', .6, 1), x('灰かぶり', 'haikaburi', .4, .45, { to: 'all' })] },
    enra: { name: '煙々羅', art: 'enra', hp: 1150, shield: 4, spd: 12, atk: 58, weak: ['風', '光', '刀'], exp: 24, mon: 16, moves: [x('けむり巻き', 'kemurimaki', .55, .85, { fx: 'kiai' }), x('けむの顔', 'kemunokao', .45, .9)] },
    hisuzume: { name: '火の粉すずめ', art: 'hisuzume', hp: 900, shield: 3, spd: 16, atk: 56, weak: ['弓', '槍', '墨'], exp: 20, mon: 12, moves: [x('火のつぶて', 'hinotsubute', .6, .38, { n: 3 }), x('飛び火', 'tobihi', .4, .45, { to: 'all' })] },
    tatsuH: { name: '纏持ち 辰吉', art: 'tatsu', neko: true, mairi: '……まいりました', hp: 1300, shield: 5, spd: 11, atk: 56, weak: ['光', '刀'], exp: 30, mon: 0, moves: [x('まとい回し', 'matoimawashi', .55, 1), x('鳶口', 'tobiguchi', .45, .75, { fx: 'kiai' })] }, // 世阿弥ひとりとの手合わせ
    tatsuN: { name: '纏持ち 辰吉', art: 'tatsu', neko: true, mairi: '……通して、くれ', hp: 3100, shield: 6, spd: 11, atk: 62, weak: ['刀', '槍', '風'], exp: 30, mon: 0, moves: [x('まとい回し', 'matoimawashi', .55, 1), x('鳶口', 'tobiguchi', .45, .75, { fx: 'kiai' })], tame: { every: 3, name: 'はしごを、高くもちあげた', then: x('はしご落とし', 'hashigo', 1, 1.25, { to: 'all' }) } },
    hikeshi: { name: '火消しの若い衆', art: 'hikeshi', neko: true, mairi: '水を……くれ', hp: 1300, shield: 4, spd: 10, atk: 54, weak: ['弓', '火', '墨'], exp: 10, mon: 0, moves: [x('水でっぽう', 'mizudeppou', .5, .9), x('大のこ', 'oonoko', .5, .55, { n: 2 })] },
    // 決断によって、はじめの姿も、強さも変わる
    modashiA: kane([HIBI, SHITA, NAWA], { atk: 82 }), // 四匹が縄を切った夜。無理に鳴らされて、ひびわれている
    modashiB: kane([SHITA, NAWA, HIBI], { hp: 16500 }), // 鳴らさずに家をこわした夜。火がまわっている
    modashiC: kane([NAWA, HIBI, SHITA], { hp: 14400, atk: 74 }) // 佐助にまかせた夜。縄の奥から、声を待っている
  });
  const KOKORO = { t: '鳴らない半鐘', s: '一度のまちがいで、その声まで消すな。次の火を見るのも、その目だ。', moto: '江戸の町では、武家の火消し「定火消」が太鼓を打つまで、ほかの櫓は半鐘を鳴らせない決まりだった。火は水だけでは消せず、風下の家をこわして止めた。文化二年(1805年)、力士と火消し「め組」の大げんかでは、さわぎを広げた半鐘が島流しになった、という話が残る。こちらは、あとから作られた笑い話だともいう。' };
  return { TEKI: T, todoke: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki2;
