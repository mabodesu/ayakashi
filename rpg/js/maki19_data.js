// 巻物「あすのない、茶会」の数字。直したら node rpg/test/shirabe25.js で、勝てる割合を確かめる
const Maki19 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // いわず火の三つの顔。あす火、のみこみ火、さけび火
  const ASU = { name: 'あす火', s: 0, shield: 7, weak: ['槍', '墨', '光'], moves: [x('あす、あす、あす', 'asuasuasu', .5, .48, { to: 'all' }), x('こげた文', 'kogetafumi', .5, .36, { n: 3 })] },
    NOMI = { name: 'のみこみ火', s: 1, shield: 7, weak: ['爆', '刀', '弓'], moves: [x('だまり鎖', 'damarigusari', .5, .36, { n: 3 }), x('まるのみ', 'hinomarunomi', .5, 1)] },
    SAKE = { name: 'さけび火', s: 2, shield: 7, weak: ['風', '槍', '刀'], moves: [x('火柱ならび', 'hibashiranarabi', .5, .48, { to: 'all' }), x('火の車輪', 'hinosharin', .5, 1.02)] };
  const iw = (masks, o = {}) => ({ name: 'いわず火', art: 'iwazu', hp: 20100, shield: 7, spd: 11, atk: 88, acts: 2, exp: 465, mon: 280, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '火が、すうっと、小さくなった', then: x('あすの、ない朝', 'asunonaiasa', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    onigawara: { name: '鬼がわら', art: 'onigawara', hp: 1900, shield: 5, spd: 8, atk: 73, weak: ['爆', '槍', '墨'], exp: 39, mon: 40, moves: [x('かわら手裏剣', 'kawarashuriken', .5, .5, { n: 2 }), x('輪宝まわし', 'rinbomawashi', .5, .44, { to: 'all' })] },
    hinawa: { name: '火なわ蛇', art: 'hinawa', hp: 1740, shield: 4, spd: 13, atk: 72, weak: ['刀', '墨', '風'], exp: 38, mon: 30, moves: [x('しめつけ、ちりちり', 'chirichirijime', .5, .92), x('とびひ', 'tobihinotane', .5, .44, { to: 'all' })] },
    karakabuto: { name: 'からかぶと', art: 'karakabuto', hp: 1700, shield: 5, spd: 11, atk: 72, weak: ['弓', '光', '槍'], exp: 38, mon: 28, moves: [x('かぶせ、くるり', 'kabusekururi', .5, .92), x('くわがた投げ', 'kuwagatanage', .5, .44, { to: 'all' })] },
    ranmaru: { name: '小姓 蘭丸', art: 'ranmaru', neko: true, mairi: '……まいりました。……よい、太刀すじです。', hp: 2050, shield: 5, spd: 14, atk: 67, weak: ['刀', '光'], exp: 45, mon: 0, moves: [x('ひととび、花ちらし', 'hanachirashi', .5, .82), x('ふすま、表と裏', 'fusumaomoteura', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    kikyoshu: { name: '明智の足軽', art: 'kikyoshu', neko: true, mairi: '……相手が、だれかも、知らされておらん。……おれは、だれと、戦っとるんだ。', hp: 1700, shield: 4, spd: 12, atk: 65, weak: ['風', '刀', '槍'], exp: 19, mon: 12, moves: [x('長やり、たたき', 'nagayaritataki', .5, .9), x('つるべ撃ち', 'tsurubeuchi', .5, .43, { to: 'all' })] },
    hayari: { name: 'はやる家来', art: 'hayari', neko: true, mairi: '……ここまで来て、ひき返せと。……この、ふるえる手を。……どこへ、やれば。', hp: 1700, shield: 4, spd: 13, atk: 65, weak: ['墨', '火', '弓'], exp: 19, mon: 16, moves: [x('かけこみ、一番', 'kakekomiichiban', .5, .91), x('ほら貝', 'horagai', .5, .43, { to: 'all' })] },
    // 決断によって、はじめの顔も、強さも変わる
    iwazuA: iw([NOMI, ASU, SAKE], { atk: 90 }), // 文をわたさず、だまって見送る
    iwazuB: iw([SAKE, NOMI, ASU], { hp: 20300 }), // 文を見せ、軍をひき返させる
    iwazuC: iw([ASU, SAKE, NOMI], { hp: 18900, atk: 85 }) // 文をわたし、寺の者をにがす
  });
  const KOKORO = { t: 'あすのない、茶会', s: '「あす、言おう」の、あすは、だれにも約束されていない。', moto: '天正10年(1582)6月2日の明け方、明智光秀の軍が、京の本能寺にいた織田信長を攻めた。本能寺の変という。光秀がなぜそうしたのかは、いまも定まった答えがない。前の日、信長は寺で茶会を開き、名高い茶入れ「つくも茄子」も持って来ていた、と伝わる。この茶入れは、のちに大坂の城の火事でこなごなになり、漆でつがれ、いまは静嘉堂文庫美術館にある。エックス線の写真で、つぎ目が見つかった。もとの寺のあとには「元本能寺」の町の名と石碑がのこり、2007年の発掘では、焼けて赤くなった瓦や、変わった「能」の字の瓦が出た。松丸と、二つの文は、作り話。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki19;
