// 巻物「だれも、のらない舟」の数字。直したら node rpg/test/shirabe24.js で、勝てる割合を確かめる
const Maki18 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // やろか水の三つの顔。川の声、光る板の声、どろの声
  const KAWA = { name: '川の声', s: 0, shield: 7, weak: ['槍', '火', '弓'], moves: [x('やろか波', 'yarokanami', .5, .48, { to: 'all' }), x('さそいの手', 'sasoinote', .5, .36, { n: 3 })] },
    ITA = { name: '光る板の声', s: 1, shield: 7, weak: ['墨', '刀', '爆'], moves: [x('ほしい、ほしい、ほしい', 'hoshiihoshii', .5, .36, { n: 3 }), x('光の、うず', 'hikariuzu', .5, 1)] },
    DORO = { name: 'どろの声', s: 2, shield: 7, weak: ['風', '光', '刀'], moves: [x('どろ流し', 'doronagashi', .5, .48, { to: 'all' }), x('どろの、大口', 'dorooguchi', .5, 1.02)] };
  const ya = (masks, o = {}) => ({ name: 'やろか水', art: 'yaroka', hp: 19700, shield: 7, spd: 11, atk: 87, acts: 2, exp: 455, mon: 275, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '川が、すうっと、引いた', then: x('ぜんぶ、やろう', 'zenbuyarou', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    jihanki: { name: '自販機おばけ', art: 'jihanki', hp: 1850, shield: 5, spd: 8, atk: 72, weak: ['爆', '墨', '刀'], exp: 38, mon: 40, moves: [x('かんづめ鉄砲', 'kanzumeteppo', .5, .5, { n: 2 }), x('あたりが、出たら', 'atarigadetara', .5, .44, { to: 'all' })] },
    shingo: { name: '信号ひとつめ', art: 'shingo', hp: 1700, shield: 4, spd: 12, atk: 71, weak: ['弓', '槍', '風'], exp: 37, mon: 30, moves: [x('赤は、とまれ', 'akawatomare', .5, .92), x('青、黄、赤', 'aokiaka', .5, .44, { to: 'all' })] },
    kasabo: { name: 'ビニール傘小僧', art: 'kasabo', hp: 1650, shield: 4, spd: 14, atk: 71, weak: ['火', '刀', '光'], exp: 37, mon: 26, moves: [x('きりもみ傘', 'kirimomigasa', .5, .92), x('うらがえり、とっぷう', 'uragaeri', .5, .44, { to: 'all' })] },
    kenmochi: { name: '交番の 剣持', art: 'kenmochi', neko: true, mairi: '……一本。……まいりました。……本物の、剣だ。', hp: 2000, shield: 5, spd: 13, atk: 66, weak: ['刀', '光'], exp: 44, mon: 0, moves: [x('面、一本', 'menippon', .5, .82), x('小手から、胴', 'kotedou', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    kawashu: { name: '渡しの衆', art: 'kawashu', neko: true, mairi: '……なあ。……うちには、ちいさいのが、三匹いるんだ。……何か、知ってるなら。', hp: 1680, shield: 4, spd: 12, atk: 64, weak: ['風', '刀', '墨'], exp: 18, mon: 10, moves: [x('さお、ひとなぎ', 'saohitonagi', .5, .9), x('とも綱びき', 'tomozunabiki', .5, .43, { to: 'all' })] },
    kuchishu: { name: '多助の手下', art: 'kuchishu', neko: true, mairi: '……ほんとに、水が来るのか? ……おれの、おっかあも、川下なんだ。', hp: 1680, shield: 4, spd: 13, atk: 64, weak: ['槍', '火', '弓'], exp: 18, mon: 16, moves: [x('証文、つきつけ', 'shomontsuki', .5, .91), x('かます投げ', 'kamasunage', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    yarokaA: ya([DORO, KAWA, ITA], { atk: 89 }), // だまって、決まったとおりに
    yarokaB: ya([ITA, DORO, KAWA], { hp: 19900 }), // 力ずくで、村をにがす
    yarokaC: ya([KAWA, ITA, DORO], { hp: 18500, atk: 84 }) // わけを話し、石も残す
  });
  const KOKORO = { t: 'だれも、のらない舟', s: 'きのうの石は、あすへの手紙。読む者がいるかぎり、とどく。', moto: '木曽川のあたりには「やろか水」の話が残る。大雨の夜、川上から「やろうか、やろうか」と声がして、だれかが「いこさば、いこせ(くれるなら、よこせ)」と答えると、たちまち大水が来た、という。水や津波の害を伝える石の碑は、いまも各地に立つ。2018年の西日本豪雨では、百年以上まえの水害の碑があった町も、ふたたび大きな害を受けた。石があるのは知っていたが、よく読んでいなかった、という声が残る。国土地理院は2019年に、こうした碑を「自然災害伝承碑」として、地図の記号に加えた。この渡しと町は、作り話。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki18;
