// 巻物「わらってはいけない町」の数字。直したら node rpg/test/shirabe16.js で、勝てる割合を確かめる
const Maki10 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // 倩兮女の三つの顔
  const TAKA = { name: '高わらいの顔', s: 0, shield: 7, weak: ['槍', '弓', '風'], moves: [x('からから、大笑い', 'karakara', .5, .48, { to: 'all' }), x('はらの皮、よじれ', 'haranokawa', .5, 1)] },
    HISO = { name: 'ひそみ笑いの顔', s: 1, shield: 7, weak: ['光', '刀', '墨'], moves: [x('くすくす', 'kusukusu', .5, .36, { n: 3 }), x('袖の、ないしょ話', 'sodekage', .5, .99)] },
    TSUKU = { name: '作り笑いの顔', s: 2, shield: 7, weak: ['火', '爆', '墨'], moves: [x('はりついた、えがお', 'hohoemi', .5, 1.01), x('おかめ吹雪', 'okamefubuki', .5, .47, { to: 'all' })] };
  const kk = (masks, o = {}) => ({ name: '倩兮女', art: 'kerakera', hp: 17200, shield: 7, spd: 11, atk: 82, acts: 2, exp: 360, mon: 220, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '天井が、みしり、と鳴った', then: x('二階くずし', 'nikaikuzushi', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    waraibukuro: { name: 'わらい袋', art: 'waraibukuro', hp: 1500, shield: 4, spd: 11, atk: 66, weak: ['槍', '弓', '光'], exp: 30, mon: 26, moves: [x('わらい玉', 'waraidama', .5, .92), x('もらい笑い', 'moraiwarai', .5, .45, { to: 'all' })] },
    kamikoro: { name: 'かみころし', art: 'kamikoro', hp: 1440, shield: 4, spd: 12, atk: 66, weak: ['墨', '風', '爆'], exp: 30, mon: 26, moves: [x('しゃっくり', 'shakkuri', .5, .9), x('ぷっ、と、ふきだす', 'fukidashi', .5, .36, { n: 3 })] },
    higemusha: { name: 'ひげむしゃ', art: 'higemusha', hp: 1420, shield: 4, spd: 13, atk: 66, weak: ['刀', '火', '光'], exp: 30, mon: 26, moves: [x('ちくちく', 'chikuchiku', .5, .36, { n: 3 }), x('ひげがらめ', 'higegarame', .5, .91)] },
    ishibeH: { name: '改め役 石部', art: 'ishibe', neko: true, mairi: '……まいった。……笑うなよ。', hp: 1720, shield: 5, spd: 12, atk: 62, weak: ['刀', '光'], exp: 38, mon: 0, moves: [x('毛ぬき、一本', 'kenukiippon', .5, .84), x('しずまれい', 'shizumarei', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    aratame: { name: '改めの手先', art: 'aratame', neko: true, mairi: '……ひげが。わしの、ひげが……', hp: 1550, shield: 4, spd: 12, atk: 60, weak: ['刀', '弓', '墨'], exp: 15, mon: 14, moves: [x('ひげ、改め', 'higearatame', .5, .91), x('口どめ札', 'kuchidome', .5, .43, { to: 'all' })] },
    kyakuw: { name: '町の衆', art: 'kyakuw', neko: true, mairi: '……笑いてえんだよ。……それだけ、なんだよ。', hp: 1500, shield: 4, spd: 11, atk: 59, weak: ['槍', '風', '爆'], exp: 15, mon: 8, moves: [x('座布団なげ', 'zabutonnage', .5, .37, { n: 3 }), x('おしくらまんじゅう', 'oshikura', .5, .92)] },
    // 決断によって、はじめの顔も、強さも変わる
    kerakeraA: kk([TSUKU, HISO, TAKA], { atk: 84 }), // 寄席を、とじた夜
    kerakeraB: kk([TAKA, TSUKU, HISO], { hp: 17500 }), // おふれを、やぶった夜
    kerakeraC: kk([HISO, TAKA, TSUKU], { hp: 16200, atk: 79 }) // おわりまで、話を聞いた夜
  });
  const KOKORO = { t: 'わらってはいけない町', s: 'だれかを、わらうな。だれかと、わらえ。その話が、おわるまで、待って。', moto: '江戸の終わりごろ、天保の改革で、落語などを聞かせる「寄席」が、きびしく減らされた。天保十三年(1842年)二月、江戸の町にあった二百十一けんのうち、残されたのは、古くからの十五けんだけ。話してよいものも、神道や学問、いくさ物語、昔話などに、しぼられた。けれど、改革を進めた老中がやめると、おふれはゆるみ、寄席は、またたく間にふえた、という。百年ほどあとの昭和十六年(1941年)には、落語家たちが、時節に合わないとされた噺を五十三、みずから演じないことにし、浅草の寺に「はなし塚」を立てて、ほうむった。噺がもどったのは、いくさが終わった、次の年だった。倩兮女は、江戸時代の絵師、鳥山石燕がえがいた、へいのむこうで笑う、大きな女の妖怪。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki10;
