// 巻物「からの米俵」の数字。直したら node rpg/test/shirabe7.js で、勝てる割合を確かめる
const Maki1 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // ひだる神の三つの姿。どの姿も、二匹以上でなければ突けない弱点を持つ
  const HARA = { name: 'はらの口', s: 0, shield: 7, weak: ['爆', '火'], moves: [x('丸のみ', 'marunomi', .5, 1.05), x('腹の虫', 'haranomushi', .5, .5, { to: 'all' })] },
    TE = { name: 'にぎった手', s: 1, shield: 7, weak: ['刀', '槍', '弓'], moves: [x('にぎりつぶし', 'nigiritsubushi', .5, .95), x('取りあげ', 'toriage', .5, .7, { fx: 'kiai' })] },
    ME = { name: 'くぼんだ目', s: 2, shield: 7, weak: ['光', '墨', '風'], moves: [x('ひだるい風', 'hidaruikaze', .5, .5, { to: 'all' }), x('「もう、ない」', 'mounai', .5, .9, { fx: 'saru' })] };
  const kami = (masks, o = {}) => ({ name: 'ひだる神', art: 'hidaru', hp: 15500, shield: 7, spd: 10, atk: 79, acts: 2, exp: 240, mon: 120, weak: [], moves: [], story: { at: .42, id: 'hiraku' }, masks, tame: { every: 4, name: '底の見えない口を、大きくあけた', then: x('底なしの蔵', 'sokonashi', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    tawarako: { name: '俵ころ', art: 'tawarako', hp: 1350, shield: 4, spd: 10, atk: 62, weak: ['刀', '火'], exp: 24, mon: 14, moves: [x('ごろごろ', 'gorogoro', .6, 1), x('わらぼこり', 'waraboko', .4, .45, { to: 'all' })] },
    komemushi: { name: '米食い虫', art: 'komemushi', hp: 1050, shield: 4, spd: 14, atk: 58, weak: ['爆', '光', '弓'], exp: 20, mon: 12, moves: [x('鼻きり', 'hanakiri', .6, .5, { n: 2 }), x('虫の群れ', 'mushinomure', .4, .8, { fx: 'kiai' })] },
    nefuda: { name: '値札おばけ', art: 'nefuda', hp: 1250, shield: 5, spd: 12, atk: 60, weak: ['墨', '風', '槍'], exp: 24, mon: 40, moves: [x('値上げ', 'neage', .55, 1), x('売りおしみ', 'uriosimi', .45, .75, { fx: 'kiai' })] },
    kumatetsuH: { name: '用心棒 熊鉄', art: 'kumatetsu', neko: true, mairi: '……まいった', hp: 1250, shield: 5, spd: 7, atk: 56, weak: ['刀', '光'], exp: 30, mon: 0, moves: [x('かなぼう', 'kanabou', .6, 1), x('樽なげ', 'tarunage', .4, .6, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    yasukeH: { name: '桶屋 弥助', art: 'yasuke', neko: true, mairi: 'ちくしょう……', hp: 3000, shield: 6, spd: 11, atk: 62, weak: ['槍', '刀', '墨'], exp: 30, mon: 0, moves: [x('大きづち', 'ookizuchi', .55, 1), x('桶なげ', 'okenage', .45, .55, { n: 2 })], tame: { every: 3, name: '打ちこわしの、かけ声をかけた', then: x('打ちこわし', 'uchikowashi', 1, 1.25, { to: 'all' }) } },
    machi1: { name: '長屋の猫', art: 'machi1', neko: true, mairi: '腹が……へった', hp: 1300, shield: 4, spd: 9, atk: 54, weak: ['槍', '風'], exp: 10, mon: 0, moves: [x('なべぶた', 'nabebuta', 1, .9)] },
    machi2: { name: '長屋の猫', art: 'machi2', neko: true, mairi: 'もう、だめ……', hp: 1200, shield: 4, spd: 12, atk: 52, weak: ['弓', '火'], exp: 10, mon: 0, moves: [x('てんびん棒', 'tenbinbou', 1, .55, { n: 2 })] },
    // 決断によって、はじめの姿も、強さも変わる
    hidaruA: kami([HARA, ME, TE], { hp: 16500 }), // 種もみを炊いた夜。もっと食べたい、と腹から始まる
    hidaruB: kami([TE, HARA, ME], { atk: 82 }), // 戸を閉めた夜。にぎった手から始まる
    hidaruC: kami([ME, TE, HARA], { hp: 14200, atk: 74 }) // 蔵を見せた夜。町の猫が、うしろにいる
  });
  // 重兵衛が手をひらいたあと。集めた話が多いほど、構えがうすくなる(n は 0 から 4)
  const hiraku = M.naosu;
  const KOKORO = { t: 'からの米俵', s: 'こわさは、手をにぎらせる。先にひらいた手が、次の手をひらく。', moto: '天明七年(1787年)、米の値が上がり、何万もの人が、京の御所のまわりを歩いて祈った。「御所千度参り」という。町の者は、歩く人に、お茶やにぎり飯をくばった。幕府も、米を千五百俵出した。ひだる神は、山道で急に腹をすかせる妖怪。米を一口食べるか、手のひらに「米」と書いてなめると、治るという。' };
  return { TEKI: T, hiraku, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki1;
