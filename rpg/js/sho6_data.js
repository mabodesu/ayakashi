// 第三章「誠の字」の数字: 第二章からの引きつぎ、敵、四匹の誓い。四匹の育ち方は第一章のデータのまま
// 直したら node rpg/test/shirabe6.js で、それぞれの戦いに勝てる割合を確かめる
const Sho6 = (() => {
  const P = typeof Battle === 'undefined' ? require('./sho5_data.js') : Sho5, MIN = 640, MAX = 1000; // 第二章を終えた頃の経験
  // 第二章の記録 s から引きつぐ。なければ、ふつうに進めた時の強さ
  const hiki = (i, s) => { const o = s && s.cats && s.cats[i], c = { exp: Math.max(MIN, Math.min(o ? o.exp : 0, MAX)), eq: { ...(o ? o.eq : {}) }, waza: [...new Set([...(o ? o.waza : []), P.MOTO[i], P.TOMO[i]])], ougi: true }, h = P.hero(i, c); return { ...c, hp: h.max, sp: h.spMax }; };
  // 四匹の誓い。一匹が一つずつ、二つから選ぶ。このあとの戦いで、ずっと効く
  const CHIKAI = [
    [{ id: 'senaka', t: '背を向けない', n: '崩れた敵へのダメージが、2倍から2.3倍になる' }, { id: 'yowaki', t: '弱い者に、刀を向けない', n: '「守る」で受けるダメージが、半分から3割になる' }],
    [{ id: 'mita', t: '見たままを、言う', n: '敵の弱点が、始めから一つ分かる' }, { id: 'kimetsuke', t: '見えない事を、決めつけない', n: '弱点でない攻撃をしても、「つなぎ」が切れない' }],
    [{ id: 'dare', t: 'だれが来ても、茶を出す', n: '体力の回復が、すべて1.3倍になる' }, { id: 'kane', t: '金で、刀を動かさない', n: '戦いの始めから、気が35たまっている' }],
    [{ id: 'kaeru', t: 'かならず、帰る', n: '一つの戦いで一度だけ、倒れる攻撃を体力1でこらえる' }, { id: 'namae', t: '名前で、呼ぶ', n: '戦いの始めから、気合いが2ある' }]
  ];
  const x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  const TEKI = {
    akaname: { name: '垢なめ', art: 'akaname', hp: 1150, shield: 4, spd: 11, atk: 54, weak: ['爆', '火'], exp: 20, mon: 16, moves: [x('長なめ', 'naganame', .6, 1), x('ぬるぬる床', 'nurunuru', .4, .7, { fx: 'kiai' })] },
    kozo: { name: '一つ目小僧', art: 'kozo', hp: 980, shield: 4, spd: 13, atk: 52, weak: ['光', '風'], exp: 20, mon: 18, moves: [x('豆腐投げ', 'toufu', .6, .6, { n: 2 }), x('大目玉', 'oomedama', .4, .9, { fx: 'kiai' })] },
    azuki: { name: '小豆洗い', art: 'azuki', hp: 1250, shield: 5, spd: 9, atk: 54, weak: ['刀', '弓'], exp: 24, mon: 22, moves: [x('小豆つぶて', 'azukitsubute', .6, .4, { n: 3 }), x('しょきしょき', 'shokishoki', .4, .5, { to: 'all' })] },
    kappa: { name: '河童', art: 'kappa', hp: 1400, shield: 5, spd: 12, atk: 56, weak: ['槍', '爆'], exp: 26, mon: 24, moves: [x('相撲', 'sumou', .55, 1.1), x('皿の水', 'saramizu', .45, .8, { fx: 'kiai' })] },
    onibi: { name: '鬼火', art: 'onibi', hp: 800, shield: 3, spd: 15, atk: 52, weak: ['墨', '光'], exp: 18, mon: 12, moves: [x('青い火の玉', 'aohidama', .6, .9), x('燃えうつり', 'moeutsuri', .4, .45, { to: 'all' })] },
    akasaya: { name: '赤鞘組の若い衆', art: 'akasaya', neko: true, mairi: '参った!', hp: 1500, shield: 5, spd: 12, atk: 56, weak: ['刀', '風', '爆'], exp: 30, mon: 0, moves: [x('鞘打ち', 'sayauchi', .6, .6, { n: 2 }), x('砂かけ', 'sunakake', .4, .8, { fx: 'kiai' })] },
    akasayaH: { name: '赤鞘組の若い衆', art: 'akasaya', neko: true, mairi: 'つええ……', hp: 900, shield: 4, spd: 11, atk: 46, weak: ['刀', '光'], exp: 30, mon: 0, moves: [x('鞘打ち', 'sayauchi', .6, .6, { n: 2 }), x('砂かけ', 'sunakake', .4, .8, { fx: 'kiai' })] }, // 世阿弥ひとりとの手合わせ
    gonzo: { name: '赤鞘の権蔵', art: 'gonzo', neko: true, mairi: '……見事だ', hp: 6200, shield: 8, spd: 10, atk: 66, acts: 2, weak: ['槍', '墨', '弓'], exp: 90, mon: 0, moves: [x('大太刀', 'oodachi', .5, .9), x('肩当て', 'kataate', .3, .7, { fx: 'kiai' }), x('赤い鞘', 'akaisaya', .2, .4, { to: 'all' })], tame: { every: 3, name: '大太刀を、ゆっくりと抜いた', then: x('地をはう一太刀', 'chihau', 1, 1.3, { to: 'all' }) } },
    // ボス。三枚の皿が、守られなかった三つの約束。どの皿も、二匹以上でなければ突けない弱点を持つ
    horoku: { name: '焙烙鬼', art: 'horoku', hp: 13500, shield: 7, spd: 10, atk: 70, acts: 2, exp: 260, mon: 200, weak: [], moves: [], story: { at: .4, id: 'iinaosu' },
      masks: [
        { name: '金の皿', s: 0, shield: 7, weak: ['刀', '槍'], moves: [x('銭の雨', 'zeniame', .5, .5, { to: 'all' }), x('取り立て', 'toritate', .5, 1, { fx: 'kiai' })] },
        { name: '口の皿', s: 1, shield: 7, weak: ['墨', '風'], moves: [x('二枚舌', 'nimaijita', .5, .6, { n: 2 }), x('言いのがれ', 'iinogare', .5, .9, { fx: 'saru' })] },
        { name: '涙の皿', s: 2, shield: 7, weak: ['光', '火', '弓', '爆'], moves: [x('涙の川', 'namidagawa', .5, .5, { to: 'all' }), x('指切り', 'yubikiri', .5, 1.05)] }],
      tame: { every: 4, name: '皿が、いっせいに鳴りだした', then: x('焙烙割り', 'horokuwari', 1, 1.5, { to: 'all' }) } }
  };
  for (const k in TEKI) TEKI[k].id = k;
  // 約束を言い直したあと。集めた話が多いほど、構えがうすくなる(n は 0 から 4)
  function naosu(b, n) { const k = n >= 3 ? 3 : n ? 4 : 5; b.atk = Math.round(b.atk * .88); b.charge = false; b.masks = b.masks.map(m => ({ ...m, shield: k })); b.shield = Math.min(b.shield, k); b.shieldMax = k; }
  return { ...P, hiki, CHIKAI, TEKI, teki: ks => ks.map(k => TEKI[k]), naosu, MIN, MAX };
})();
if (typeof module !== 'undefined') module.exports = Sho6;
