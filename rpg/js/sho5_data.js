// 第二章「闇市の四つ辻」の数字: 四匹の引きつぎ、敵、店の品。四匹の育ち方は第一章のデータ(sho1_data.js から sho4_data.js)をそのまま使う
// 直したら node rpg/test/shirabe5.js で、それぞれの戦いに勝てる割合を確かめる
const Sho5 = (() => {
  const R = typeof Battle === 'undefined', S = R ? [1, 2, 3, 4].map(i => require(`./sho${i}_data.js`)) : [Sho1, Sho2, Sho3, Sho4];
  // 四匹がそろった時に覚える、仲間のための技
  const TOMO = ['jo', 'sumigakure', 'kabau', 'oikaze'], MOTO = ['two', 'tsurane', 'uchimizu', 'yomikae'];
  const MIN = 260; // 第一章を終えた頃の経験。これより少なければ、ここまで上げる
  // 第一章の記録 s から、第二章の始めの一匹を作る。記録がなければ、ふつうに進めた時の強さ
  const hiki = (i, s) => { const e = Math.max(MIN, Math.min(s ? s.exp : 0, 530)), c = { exp: e, eq: { ...(s ? s.eq : {}) }, waza: [...new Set([...(s ? s.waza : []), MOTO[i]])], ougi: true }, h = S[i].hero(c); return { ...c, hp: h.max, sp: h.spMax }; };
  const hero = (i, c) => ({ ...S[i].hero(c), lv: S[i].level(c.exp) });
  const SOUBI = S.map((s, i) => Object.entries(s.SOUBI).map(([id, o]) => ({ i, id, ...o })));

  const x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  const TEKI = {
    // 一匹ずつの戦い
    kumatetsu: { name: '用心棒 熊鉄', art: 'kumatetsu', neko: true, hp: 760, shield: 6, spd: 6, atk: 34, weak: ['刀', '光'], exp: 20, mon: 30, moves: [x('かなぼう', 'kanabou', .6, 1), x('樽なげ', 'tarunage', .4, .6, { n: 2 })], tame: { every: 3, name: '金棒を、高くふりあげた', then: x('地割り', 'jiwari', 1, 2) } },
    moku: { name: '目目連', art: 'moku', hp: 620, shield: 5, spd: 9, atk: 32, weak: ['墨', '爆'], exp: 20, mon: 20, moves: [x('百のまなざし', 'manazashi', .5, .9, { fx: 'kiai' }), x('障子ばさみ', 'shoujibasami', .5, 1)] },
    shami: { name: '三味長老', art: 'shami', hp: 700, shield: 5, spd: 8, atk: 32, weak: ['槍', '火'], exp: 20, mon: 20, moves: [x('べんべん節', 'benben', .6, .55, { n: 2 }), x('切れた糸', 'kireito', .4, .9, { fx: 'kiai' })] },
    makura: { name: '枕返し', art: 'makura', hp: 330, shield: 3, spd: 13, atk: 27, weak: ['弓', '風'], exp: 12, mon: 15, moves: [x('まくら投げ', 'makuranage', .6, .9), x('ひっくりかえし', 'hikkurikaeshi', .4, .7, { fx: 'kiai' })] },
    // 四つ辻の手合わせ
    rikyu: { name: '槍の猫', art: 'n2', neko: true, mairi: 'そこまで!', hp: 1050, shield: 6, spd: 6, atk: 34, weak: ['刀', '光'], exp: 15, mon: 0, moves: [x('石突き', 'ishizuki', .5, 1), x('湯げの壁', 'yugekabe', .25, .5, { fx: 'kiai' }), x('茶せん突き', 'chasenzuki', .25, .6, { n: 2 })] },
    basho: { name: '弓の猫', art: 'n3', neko: true, mairi: 'そこまで!', hp: 950, shield: 6, spd: 14, atk: 32, weak: ['墨', '爆'], exp: 15, mon: 0, moves: [x('笠かくれ矢', 'kasakakure', .5, 1), x('かけぬけ', 'kakenuke', .25, .9, { fx: 'kiai' }), x('二本がけ', 'nihongake', .25, .6, { n: 2 })] },
    // 黒足袋組の三匹。三ターンごとに、野分のかけ声で三つどもえの術
    yoimaru: { name: '黒足袋の宵丸', art: 'yoimaru', neko: true, hp: 1500, shield: 5, spd: 13, atk: 52, weak: ['爆', '光'], exp: 30, mon: 40, moves: [x('手裏剣', 'shuriken', .5, .6, { n: 2 }), x('影しばり', 'kageshibari', .5, .8, { fx: 'kiai' })] },
    yugiri: { name: '黒足袋の夕霧', art: 'yugiri', neko: true, hp: 1400, shield: 5, spd: 11, atk: 50, weak: ['火', '弓'], exp: 30, mon: 40, moves: [x('かんざし', 'kanzashi', .5, .6, { n: 2 }), x('うつり香', 'utsuriga', .5, .8, { fx: 'kiai' })] },
    nowaki: { name: '黒足袋の野分', art: 'nowaki', neko: true, hp: 1900, shield: 6, spd: 15, atk: 56, weak: ['槍', '墨', '刀'], exp: 40, mon: 60, moves: [x('鎖鎌', 'kusarigama', .5, 1), x('風切り', 'kazakiri', .5, .55, { n: 2 })], tame: { every: 3, name: '三匹が、目くばせをした', then: x('黒つむじ', 'kurotsumuji', 1, 1.35, { to: 'all' }) } },
    // 地下の蔵。四匹で戦う
    tenjo: { name: '天井なめ', art: 'tenjo', hp: 900, shield: 4, spd: 12, atk: 50, weak: ['弓', '光'], exp: 18, mon: 18, moves: [x('長い舌', 'nagajita', .6, 1), x('ほこり落とし', 'hokori', .4, .45, { to: 'all' })] },
    moku2: { name: '目目連', art: 'moku', hp: 1000, shield: 5, spd: 8, atk: 48, weak: ['墨', '槍'], exp: 20, mon: 20, moves: [x('百のまなざし', 'manazashi', .5, .9, { fx: 'kiai' }), x('障子ばさみ', 'shoujibasami', .5, 1)] },
    shami2: { name: '三味長老', art: 'shami', hp: 1100, shield: 5, spd: 9, atk: 50, weak: ['火', '刀'], exp: 22, mon: 24, moves: [x('べんべん節', 'benben', .6, .55, { n: 2 }), x('切れた糸', 'kireito', .4, .9, { fx: 'kiai' })] },
    makura2: { name: '枕返し', art: 'makura', hp: 760, shield: 3, spd: 14, atk: 46, weak: ['風', '爆'], exp: 16, mon: 16, moves: [x('まくら投げ', 'makuranage', .6, .9), x('ひっくりかえし', 'hikkurikaeshi', .4, .7, { fx: 'kiai' })] },
    // ボス。四つの宝を順にかかげる。宝ごとに弱点がちがい、持ち主の猫だけが崩せる
    chirizuka: { name: '塵塚怪王', art: 'chirizuka', hp: 10000, shield: 6, spd: 9, atk: 64, acts: 2, exp: 200, mon: 150, weak: ['刀', '光'], moves: [], story: { at: .35, id: 'nayobi' },
      masks: [
        { name: '面の宝', s: 0, shield: 6, weak: ['刀', '光'], moves: [x('千の面', 'sennomen', .5, .5, { to: 'all' }), x('はりつき面', 'haritsuki', .5, 1, { fx: 'kiai' })] },
        { name: '絵の宝', s: 1, shield: 6, weak: ['爆', '墨'], moves: [x('絵巻しばり', 'emakishibari', .5, 1), x('墨のなみだ', 'suminamida', .5, .5, { to: 'all' })] },
        { name: '釜の宝', s: 2, shield: 6, weak: ['槍', '火'], moves: [x('なべかまなだれ', 'nabekama', .5, .6, { n: 2 }), x('さめた湯', 'sametayu', .5, .9, { fx: 'kiai' })] },
        { name: '帳の宝', s: 3, shield: 6, weak: ['弓', '風'], moves: [x('大福帳あらし', 'daifukucho', .5, .5, { to: 'all' }), x('名なしの札', 'nanashi', .5, 1, { fx: 'saru' })] }],
      tame: { every: 4, name: 'がらくたの山が、ふくらみだした', then: x('塵の大なだれ', 'oonadare', 1, 1.5, { to: 'all' }) } }
  };
  for (const k in TEKI) TEKI[k].id = k;
  // 名を呼んだあと: 構えがうすくなり、攻撃もゆるむ
  function yobu(b) { b.atk = Math.round(b.atk * .85); b.charge = false; b.masks = b.masks.map(m => ({ ...m, shield: 4 })); b.shield = Math.min(b.shield, 4); b.shieldMax = 4; }
  const teki = ks => ks.map(k => TEKI[k]);
  return { name: '四匹', S, hiki, hero, SOUBI, TOMO, MOTO, TEKI, teki, yobu, level: e => S[0].level(e), hpAt: () => 1, spAt: () => 1, NEED: S[0].NEED, who: 0 };
})();
if (typeof module !== 'undefined') module.exports = Sho5;
