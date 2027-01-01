// 巻物「戸をとじた長屋」の数字。直したら node rpg/test/shirabe9.js で、勝てる割合を確かめる
const Maki3 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // 虎狼狸の三つの頭。どの頭も、二匹以上でなければ突けない弱点を持つ
  const TORA = { name: '虎の頭', s: 0, shield: 7, weak: ['刀', '槍'], moves: [x('虎の爪', 'toranotsume', .5, .6, { n: 2 }), x('おどし声', 'odoshigoe', .5, .5, { to: 'all' })] },
    OOKAMI = { name: '狼の頭', s: 1, shield: 7, weak: ['爆', '弓', '火'], moves: [x('狼のひとのみ', 'hitonomi', .5, 1.05), x('夜の遠ぼえ', 'yorutooboe', .5, .8, { fx: 'saru' })] },
    TANUKI = { name: '狸の頭', s: 2, shield: 7, weak: ['墨', '光', '風'], moves: [x('ばけうわさ', 'bakeuwasa', .5, 1, { fx: 'kiai' }), x('腹だいこ', 'haradaiko', .5, .5, { to: 'all' })] };
  const ko = (masks, o = {}) => ({ name: '虎狼狸', art: 'korouri', hp: 16200, shield: 7, spd: 12, atk: 81, acts: 2, exp: 280, mon: 140, weak: [], moves: [], story: { at: .42, id: 'nanori' }, masks, tame: { every: 4, name: '三つの口が、同じうわさを、はじめた', then: x('うわさの渦', 'uwasanouzu', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    hisoga: { name: 'ひそひそ蛾', art: 'hisoga', hp: 1050, shield: 3, spd: 15, atk: 59, weak: ['弓', '光', '火'], exp: 22, mon: 12, moves: [x('耳うち', 'mimiuchi', .55, .85, { fx: 'saru' }), x('りんぷん', 'rinpun', .45, .45, { to: 'all' })] },
    nisemamo: { name: 'にせ守り', art: 'nisemamo', hp: 1300, shield: 4, spd: 10, atk: 64, weak: ['刀', '火', '爆'], exp: 24, mon: 30, moves: [x('ふだばり', 'fudabari', .55, .38, { n: 3 }), x('高いご利益', 'goriyaku', .45, 1)] },
    yodomi: { name: 'よどみ', art: 'yodomi', hp: 1550, shield: 5, spd: 8, atk: 64, weak: ['槍', '風', '墨'], exp: 26, mon: 14, moves: [x('どろはね', 'dorohane', .55, .55, { n: 2 }), x('足すくい', 'ashisukui', .45, .45, { to: 'all' })] },
    iwagoH: { name: '木戸頭 岩五郎', art: 'iwago', neko: true, mairi: '……おれの、負けだ', hp: 1400, shield: 5, spd: 10, atk: 58, weak: ['刀', '光'], exp: 30, mon: 0, moves: [x('竹づき', 'taketsuki', .55, .36, { n: 3 }), x('通せんぼ', 'takekabe', .45, .75, { fx: 'kiai' })] }, // 世阿弥ひとりとの手合わせ
    iwagoN: { name: '木戸頭 岩五郎', art: 'iwago', neko: true, mairi: '……ちくしょう。……ちくしょう', hp: 3300, shield: 6, spd: 10, atk: 64, weak: ['刀', '火', '風'], exp: 30, mon: 0, moves: [x('竹づき', 'taketsuki', .55, .36, { n: 3 }), x('通せんぼ', 'takekabe', .45, .75, { fx: 'kiai' })], tame: { every: 3, name: '大竹を、ぐうっと、しならせた', then: x('しなり大竹', 'shinaridake', 1, 1.25, { to: 'all' }) } },
    wakashu: { name: '木戸番の若い衆', art: 'wakashu', neko: true, mairi: 'もう……たくさんだ', hp: 1350, shield: 4, spd: 11, atk: 56, weak: ['槍', '弓', '墨'], exp: 10, mon: 0, moves: [x('石つぶて', 'ishitsubute', .5, .52, { n: 2 }), x('どなり声', 'donarigoe', .5, .9)] },
    // 決断によって、はじめの頭も、強さも変わる
    korouriA: ko([TORA, OOKAMI, TANUKI], { atk: 84 }), // だまって井戸をふさいだ夜。うわさは、いちばん太る
    korouriB: ko([OOKAMI, TANUKI, TORA], { hp: 16800 }), // みんなに言った夜。だれを責めるか、牙がさがしている
    korouriC: ko([TANUKI, TORA, OOKAMI], { hp: 14800, atk: 76 }) // 清吉が、自分で言った夜。うわさは、やせている
  });
  const KOKORO = { t: '戸をとじた長屋', s: '分からない時は、分からないと言え。空いた穴に、だれかを入れるな。', moto: '安政五年(1858年)、ころり(コレラ)が長崎から江戸まで広がり、江戸だけで、およそ三万人が亡くなったという。わけが分からないまま、人々は妖怪のしわざだと考え、「狐狼狸(ころり)」と書いた。多摩では、いたちに似た、三十センチほどの「コレラ獣」を見た、といううわさも出た。今では、よごれた水や食べ物からうつる病だと、分かっている。' };
  return { TEKI: T, nanori: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki3;
