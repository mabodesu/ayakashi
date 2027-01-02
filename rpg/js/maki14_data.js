// 巻物「笑わない花よめ」の数字。直したら node rpg/test/shirabe20.js で、勝てる割合を確かめる
const Maki14 = (() => {
  const M = typeof Battle === 'undefined' ? require('./maki_data.js') : Maki, x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  // お歯黒べったりの三つの顔。笑っている顔、角の出た顔、なみだの顔
  const NIKO = { name: 'にっこり、笑った顔', s: 0, shield: 7, weak: ['墨', '光', '弓'], moves: [x('黒い、笑い声', 'kuroiwarai', .5, .48, { to: 'all' }), x('笑い顔うつし', 'warautsushi', .5, 1)] },
    TSUNO = { name: '角の、出た顔', s: 1, shield: 7, weak: ['刀', '火', '槍'], moves: [x('角つき', 'tsunotsuki', .5, .36, { n: 3 }), x('角かくし、ふわり', 'tsunokakushi', .5, .47, { to: 'all' })] },
    NAMI = { name: 'なみだの、たまった顔', s: 2, shield: 7, weak: ['風', '爆', '光'], moves: [x('こらえた、なみだ', 'namidaame', .5, .48, { to: 'all' }), x('三三九度', 'sansankudo', .5, .35, { n: 3 })] };
  const oh = (masks, o = {}) => ({ name: 'お歯黒べったり', art: 'ohaguro', hp: 18000, shield: 7, spd: 11, atk: 83, acts: 2, exp: 410, mon: 240, weak: [], moves: [], story: { at: .42, id: 'yobu' }, masks, tame: { every: 4, name: 'みんな、おなじ、笑い顔', then: x('花よめ行列', 'yomegyoretsu', 1, 1.5, { to: 'all' }) }, ...o });
  const T = M.add({
    yomegitsune: { name: '嫁入りぎつね', art: 'yomegitsune', hp: 1480, shield: 4, spd: 14, atk: 67, weak: ['弓', '光', '刀'], exp: 33, mon: 27, moves: [x('狐ちょうちん', 'kitsunechochin', .5, .5, { n: 2 }), x('日照り雨', 'hiyorinoame', .5, .45, { to: 'all' })] },
    nagamochi: { name: '長持おばけ', art: 'nagamochi', hp: 1640, shield: 5, spd: 8, atk: 68, weak: ['爆', '火', '槍'], exp: 34, mon: 30, moves: [x('ふたで、ばたん', 'futabatan', .5, .92), x('着物、ぞろぞろ', 'kimonozorozoro', .5, .44, { to: 'all' })] },
    itoguruma: { name: '糸くるま', art: 'itoguruma', hp: 1500, shield: 4, spd: 13, atk: 67, weak: ['墨', '風', '刀'], exp: 33, mon: 27, moves: [x('ぐるぐる巻き', 'itomaki', .5, .91), x('つむの針', 'tsumusashi', .5, .5, { n: 2 })] },
    sawatari: { name: 'わたやの用心棒 沢渡', art: 'sawatari', neko: true, mairi: '……門は、あいている。……はじめから、あいていたのだ。', hp: 1800, shield: 5, spd: 13, atk: 62, weak: ['刀', '光'], exp: 42, mon: 0, moves: [x('さや払い', 'sayanagi', .5, .82), x('門がまえ', 'mongamae', .5, .5, { n: 2 })] }, // 世阿弥ひとりとの手合わせ
    oriko: { name: '織り手', art: 'oriko', neko: true, mairi: '……おりえちゃん。……ごめん。……まにあわなかった。', hp: 1500, shield: 4, spd: 13, atk: 60, weak: ['風', '刀', '墨'], exp: 16, mon: 9, moves: [x('杼を、なげる', 'hinage', .5, .9), x('おさ、とんとん', 'osauchi', .5, .43, { to: 'all' })] },
    watashu: { name: 'わたやの若い衆', art: 'watashu', neko: true, mairi: '……おれたちだって、……おかしいとは、思ってたんだ。', hp: 1580, shield: 4, spd: 11, atk: 61, weak: ['槍', '火', '弓'], exp: 16, mon: 14, moves: [x('祝いだる、ころがし', 'tarukorogashi', .5, .91), x('のしぶくろ、どさり', 'noshibukuro', .5, .9)] },
    // 決断によって、はじめの顔も、強さも変わる
    ohaguroA: oh([NIKO, TSUNO, NAMI], { atk: 85 }), // 約束どおり、守りぬく
    ohaguroB: oh([TSUNO, NIKO, NAMI], { hp: 18200 }), // つれて逃げる
    ohaguroC: oh([NAMI, TSUNO, NIKO], { hp: 16800, atk: 80 }) // いいえと言える席を、作る
  });
  const KOKORO = { t: '笑わない花よめ', s: '「いいえ」を言える所でだけ、「はい」は、ほんとうになる。', moto: '江戸時代の武家や大きな店では、縁談は、家と家が決めることが多かった。当人どうしは、茶屋などで、遠くから顔を見るくらい、ということもあった。仲人の中には、持参金の十分の一を、礼にもらう者もいた。夫が妻を離縁する時は、持参金を返し、「だれと再婚してもかまわない」と書いた離縁状をわたす。短い文なので「三くだり半」という。妻のほうからは離縁状を出せなかったが、鎌倉の東慶寺と、上州の満徳寺は、かけこんだ妻を助ける縁切寺として知られた。お歯黒べったりは、天保十二年(1841)の「絵本百物語」にある妖怪。角かくしをかぶり、目も鼻もなく、黒い歯で笑う口だけがある。' };
  return { TEKI: T, yobu: M.naosu, KOKORO };
})();
if (typeof module !== 'undefined') module.exports = Maki14;
