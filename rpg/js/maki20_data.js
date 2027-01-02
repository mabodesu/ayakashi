// 巻物「鏡の、うらがわ」の数字。直したら node rpg/test/shirabe26.js で、勝てる割合を確かめる
const Maki20 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // おがみ鏡の三つの顔。日の面、かげの面、われた面
  const HINA = { name: '日の面', s: 0, shield: 7, weak: ['墨', '槍', '風'], moves: [x('てりかえし', 'kagamigaeshi', .5, .48, { to: 'all' }), x('おがみ手', 'ogamite', .5, .36, { n: 3 })] },
    KAGE = { name: 'かげの面', s: 1, shield: 7, weak: ['光', '爆', '弓'], moves: [x('ねがい札の雪', 'negaifudayuki', .5, .36, { n: 3 }), x('日かげおとし', 'hikageotoshi', .5, 1)] },
    WARE = { name: 'われた面', s: 2, shield: 7, weak: ['刀', '爆', '槍'], moves: [x('かけらの雨', 'kakeranoame', .5, .48, { to: 'all' }), x('うつし身', 'utsushimi', .5, 1.02)] };
  const og = (masks, o = {}) => ({ name: 'おがみ鏡', art: 'ogami', hp: 20300, shield: 7, spd: 11, atk: 88, acts: 2, exp: 470, mon: 290, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '数えきれない手が、いっせいに、合わさった', then: x('みんなの、おねがい', 'minnanoonegai', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    doutaku: { name: 'どうたく蛙', art: 'doutaku', hp: 1940, shield: 5, spd: 8, atk: 74, weak: ['爆', '槍', '風'], exp: 40, mon: 42, moves: [x('かぶせ、ごーん', 'kabusegoon', .5, .92), x('ひびき波', 'hibikinami', .5, .44, { to: 'all' })] },
    magatama: { name: 'まがたま虫', art: 'magatama', hp: 1700, shield: 4, spd: 14, atk: 72, weak: ['墨', '刀', '光'], exp: 38, mon: 32, moves: [x('三つどもえ', 'mitsudomoe', .5, .5, { n: 2 }), x('玉すだれ', 'tamasudare', .5, .44, { to: 'all' })] },
    ishigani: { name: '石ぼうちょう蟹', art: 'ishigani', hp: 1820, shield: 5, spd: 10, atk: 73, weak: ['弓', '爆', '火'], exp: 39, mon: 30, moves: [x('いなほ刈り', 'inahogari', .5, .92), x('水きり石', 'mizukiriishi', .5, .44, { to: 'all' })] },
    ikuma: { name: '門番 いくま', art: 'ikuma', neko: true, mairi: '……まいった。……あんたの足は、音が、しないな。', hp: 2080, shield: 5, spd: 13, atk: 68, weak: ['刀', '光'], exp: 46, mon: 0, moves: [x('たての、おしくら', 'tatenooshikura', .5, .82), x('ほこ、上下', 'hokouesita', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    kunahei: { name: 'くなの兵', art: 'kunahei', neko: true, mairi: '……声だけの女王に、あやまらされてたまるか。……顔を、見せてくれ。', hp: 1720, shield: 4, spd: 13, atk: 66, weak: ['風', '刀', '槍'], exp: 20, mon: 14, moves: [x('なげ縄', 'kunanonawa', .5, .9), x('どんぐりしぐれ', 'dongurishigure', .5, .43, { to: 'all' })] },
    oushi: { name: '国々の兵', art: 'oushi', neko: true, mairi: '……だれを、おがめばいい。……だれかを、おがまんと。……こわいんだ。', hp: 1740, shield: 4, spd: 11, atk: 66, weak: ['墨', '火', '弓'], exp: 20, mon: 16, moves: [x('おおたて、ばたん', 'ootatebatan', .5, .91), x('うらない骨', 'uranaibone', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    ogamiA: og([HINA, WARE, KAGE], { atk: 90 }), // 女王を、館へもどす
    ogamiB: og([WARE, KAGE, HINA], { hp: 20500 }), // 国々の王に、顔を見せる
    ogamiC: og([KAGE, HINA, WARE], { hp: 19100, atk: 85 }) // 塚をからにして、行き方を、ぼかす
  });
  const KOKORO = { t: '鏡の、うらがわ', s: '拝む手は、ふさがっている。ひらいて、はじめて、ささえられる。', moto: '中国の歴史書「魏志倭人伝」は、3世紀の女王、卑弥呼のことを、こう書く。王になってから、会えた者は少ない。弟が国の仕事を助け、ただひとりの男が食事を運び、言葉を伝えた。239年ごろ魏へ使いを送り、銅の鏡百枚などをもらった。247年には狗奴国と争っていて、魏の使い張政がおとずれた。亡くなると大きな塚が作られ、次に男の王が立つと国が乱れ、一族の十三歳の娘が王になって、しずまった。「水行十日、陸行一月」という道のりでは場所が決まらず、九州か近畿か、いまも分からない。奈良の纒向遺跡からは、2千をこえる桃の種が出た。光をあてると、うらの模様が壁にうつる古い鏡も、見つかっている。女王が桃を売っていたことと、四匹が道を教えたことは、作り話。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki20;
