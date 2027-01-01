// 巻物「川上と川下」の数字。直したら node rpg/test/shirabe11.js で、勝てる割合を確かめる
const Maki5 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // ひでりがみの三つの顔。川上の顔と、川下の顔は、せなかあわせで、おたがいを見たことがない
  const KAMI = { name: '川上の顔', s: 0, shield: 7, weak: ['墨', '刀', '風'], moves: [x('せきどめ', 'sekikui', .5, .92, { fx: 'saru' }), x('水がくし', 'mizugakushi', .5, .46, { to: 'all' })] },
    SHIMO = { name: '川下の顔', s: 1, shield: 7, weak: ['槍', '弓', '光'], moves: [x('枯れ穂の雨', 'karehari', .5, .4, { n: 3 }), x('からいど', 'karaido', .5, 1, { fx: 'kiai' })] },
    HI = { name: '日の顔', s: 2, shield: 7, weak: ['爆', '火', '刀'], moves: [x('一本足', 'ipponashi', .5, .5, { to: 'all' }), x('照りつけ', 'teritsuke', .5, 1.05)] };
  const hi = (masks, o = {}) => ({ name: 'ひでりがみ', art: 'hiderigami', hp: 16600, shield: 7, spd: 12, atk: 81, acts: 2, exp: 300, mon: 180, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: '日輪が、ふくらみはじめた。「一滴も、やらぬ」', then: x('一滴も、やらぬ', 'hiagari', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    hibigame: { name: 'ひびわれ亀', art: 'hibigame', hp: 1450, shield: 5, spd: 8, atk: 63, weak: ['槍', '爆', '墨'], exp: 26, mon: 22, moves: [x('甲羅ごま', 'kouragoma', .5, .5, { n: 2 }), x('土けむり', 'tsuchikemuri', .5, .45, { to: 'all' })] },
    kagerou: { name: 'かげろう坊', art: 'kagerou', hp: 1100, shield: 3, spd: 15, atk: 60, weak: ['風', '光', '弓'], exp: 23, mon: 20, moves: [x('ゆらぎ身', 'yuragimi', .5, .9), x('照りかえし', 'terikaeshi', .5, .75, { fx: 'saru' })] },
    hinamazu: { name: '干なまず', art: 'hinamazu', hp: 1300, shield: 4, spd: 11, atk: 64, weak: ['刀', '火', '槍'], exp: 25, mon: 26, moves: [x('はねおび', 'haneobi', .55, 1), x('ひげなり', 'higenari', .45, .45, { to: 'all' })] },
    kantaH: { name: '若者頭 勘太', art: 'kanta', neko: true, mairi: '……くそ。つええな、あんた', hp: 1450, shield: 5, spd: 12, atk: 58, weak: ['刀', '光'], exp: 32, mon: 0, moves: [x('二段づき', 'nidanzuki', .55, .52, { n: 2 }), x('すき返し', 'sukikaeshi', .45, .8)] }, // 世阿弥ひとりとの手合わせ
    kamiwaka: { name: '上瀬の若い衆', art: 'kamiwaka', neko: true, mairi: 'おれたちの、川なのに……', hp: 1400, shield: 4, spd: 11, atk: 56, weak: ['刀', '弓', '墨'], exp: 11, mon: 10, moves: [x('くわ払い', 'kuwabarai', .5, .9), x('土くれ投げ', 'tsuchikure', .5, .38, { n: 3 })] },
    shimowaka: { name: '下瀬の若い衆', art: 'shimowaka', neko: true, mairi: '水を……くれよ……', hp: 1350, shield: 4, spd: 12, atk: 56, weak: ['槍', '風', '爆'], exp: 11, mon: 10, moves: [x('竹やり突き', 'takeyarizuki', .5, .95), x('から桶まわし', 'karaoke', .5, .48, { n: 2 })] },
    // 決断によって、はじめの顔も、強さも変わる
    hiderigamiA: hi([HI, KAMI, SHIMO], { atk: 84 }), // 片方に、ぜんぶ流した夜
    hiderigamiB: hi([KAMI, SHIMO, HI], { hp: 16900 }), // 約束どおり、半分にした夜
    hiderigamiC: hi([SHIMO, KAMI, HI], { hp: 15000, atk: 76 }) // くじを引いた夜。二つの顔が、はじめて、となりを見た
  });
  const KOKORO = { t: '川上と川下', s: 'まっすぐな半分が、正しいとは、かぎらない。線を引くまえに、むこう岸の名を、呼べ。', moto: '雨の少ない讃岐(いまの香川県)では、線香を水時計のかわりに使った。田の広さに合わせた長さの線香をたき、燃えている間だけ、田に水を引ける。「線香水」という。順番を決めて配る水は「番水」。それでも水が足りない年には、水をあきらめる田を出して、ほかの田を救うことがある。いまの農林水産省の説明にも「犠牲田」という名で出てくる。「ひでりがみ(魃)」は、もとは中国の本に出てくるけもので、手が一つ、足が一つ、風のように走り、日でりをよぶという。鳥山石燕も『今昔画図続百鬼』に描いた。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki5;
