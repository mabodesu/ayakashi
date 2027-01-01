// 第一章「白い絵」の数字: 雪舟の育ち方、技、品物、敵。画面には触らない。
// 直したら node rpg/test/shirabe2.js で、それぞれの戦いに勝てる割合を確かめる
const Sho2 = (() => {
  const B = typeof Battle !== 'undefined' ? Battle : require('./battle.js'), N = B.NEKO[1], [HOROKU, UTSUSHI] = N.skills;
  // lv の段で覚える技。tsurane は石切りの源を見抜くと分かる
  const WAZA = {
    horoku: { ...HOROKU, lv: 1 }, utsushi: { ...UTSUSHI, lv: 2 }, shakyo: { id: 'shakyo', name: '写経', self: .35, cost: 9, lv: 3, note: '心をしずめて一字ずつ書き、自分の体力を最大の35%回復' },
    oofude: { id: 'oofude', name: '大筆', kind: '墨', pow: 2.1, hits: 1, cost: 10, lv: 4, note: '身の丈より大きな筆で、ひと息に線を引く重い一撃' }, tsurane: { id: 'tsurane', name: '連ね玉', kind: '爆', pow: .9, hits: 2, cost: 7, note: 'ひもでつないだ玉が、続けて2回はじける。構えを2減らせる' },
    sumigakure: { id: 'sumigakure', name: '墨隠れ', cost: 9, note: '墨の霧でみんなを包み、2ターンの間、受けるダメージを3割へらす' } // 第二章で覚える
  };
  const NEED = [0, 18, 50, 100, 170, 260, 380, 530, 720, 950, 1230, 1560, 1950, 2400, 2910, 3480, 4120, 4830, 5620, 6500];
  const SOUBI = { shikage: { name: '鹿毛の太筆', atk: 7, cost: 90, note: '攻撃が7上がる' }, wataire: { name: '綿入れの羽織', cut: .85, cost: 80, note: '受けるダメージが15%へる' } };
  const level = exp => NEED.filter(n => exp >= n).length;
  const hpAt = lv => 165 + (lv - 1) * 26, spAt = lv => 34 + (lv - 1) * 5, atkAt = lv => 31 + (lv - 1) * 4;
  function hero(d) { const lv = level(d.exp), eq = d.eq || {}; return { ...N, lv, max: hpAt(lv), hp: Math.min(d.hp ?? 1e9, hpAt(lv)), spMax: spAt(lv), sp: Math.min(d.sp ?? 1e9, spAt(lv)), atk: atkAt(lv) + (eq.shikage ? SOUBI.shikage.atk : 0), cut: eq.wataire ? SOUBI.wataire.cut : 1, ougiOn: !!d.ougi, skills: Object.entries(WAZA).filter(([k, w]) => w.lv ? lv >= w.lv : (d.waza || []).includes(k)).map(([, w]) => w) }; }

  // eats は、当てると食べて回復してしまう攻撃の種類。構えが崩れている間は食べられない
  const TEKI = {
    ittan: { name: '一反木綿', art: 'ittan', hp: 80, shield: 2, spd: 13, atk: 15, weak: ['墨'], exp: 9, mon: 9, moves: [{ k: 'x', name: '巻きつき', an: 'makitsuki', w: .5, pow: .9, fx: 'kiai' }, { k: 'x', name: 'はたき', an: 'hataki', w: .5, pow: 1 }] },
    tsurube: { name: '釣瓶落とし', art: 'tsurube', hp: 110, shield: 2, spd: 8, atk: 18, weak: ['爆'], exp: 11, mon: 10, moves: [{ k: 'x', name: '落ちる', an: 'ochiru', w: .6, pow: 1 }, { k: 'x', name: 'ころがる', an: 'korogaru', w: .4, pow: .6, n: 2 }] },
    nuri: { name: '塗壁', art: 'nuri', hp: 560, shield: 5, spd: 5, atk: 27, weak: ['爆'], exp: 40, mon: 20, moves: [{ k: 'x', name: 'とおせんぼ', an: 'toosenbo', w: .6, pow: 1 }, { k: 'x', name: '地ひびき', an: 'jihibiki', w: .4, pow: .6, fx: 'kiai' }], tame: { every: 3, name: 'ゆっくりとかたむきはじめた', then: { k: 'x', name: '壁だおし', an: 'kabedaoshi', pow: 2, to: 'one' } } },
    nezumi: { name: '墨食い鼠', art: 'nezumi', hp: 100, shield: 2, spd: 15, atk: 19, weak: ['爆'], exp: 13, mon: 8, moves: [{ k: 'x', name: 'かじる', an: 'kajiru', w: .6, pow: 1 }, { k: 'x', name: '墨とばし', an: 'sumitobashi', w: .4, pow: .8 }] },
    byobu: { name: '屏風のぞき', art: 'byobu', hp: 190, shield: 3, spd: 10, atk: 23, weak: ['墨'], exp: 20, mon: 18, moves: [{ k: 'x', name: 'のぞき見', an: 'nozoki', w: .4, pow: .7, fx: 'kiai' }, { k: 'x', name: '屏風だおし', an: 'byobudaoshi', w: .6, pow: 1 }] },
    yoimaru: { name: '黒足袋の宵丸', art: 'yoimaru', neko: true, hp: 680, shield: 4, spd: 14, atk: 32, weak: ['爆', '墨'], exp: 60, mon: 60, moves: [{ k: 'x', name: '手裏剣', an: 'shuriken', w: .4, pow: .55, n: 2 }, { k: 'x', name: '煙がくれ', an: 'kemurigakure', w: .35, pow: 1 }, { k: 'x', name: '影しばり', an: 'kageshibari', w: .25, pow: .5, fx: 'kiai' }], tame: { every: 4, name: 'けむり玉に火をつけた', then: { k: 'x', name: '宵闇落とし', an: 'yoiyami', pow: 2.1, to: 'one' } } },
    tesso: { name: '鉄鼠', art: 'tesso', hp: 1450, shield: 5, spd: 9, atk: 36, weak: ['爆'], eats: '墨', exp: 150, mon: 100, story: { at: .4, id: 'namida' }, moves: [{ k: 'x', name: '鉄の牙', an: 'kiba', w: .35, pow: 1.15 }, { k: 'x', name: '鉄の玉', an: 'tetsudama', w: .3, pow: .6, n: 2 }, { k: 'x', name: '鼠の群れ', an: 'mure', w: .2, pow: .9, to: 'all' }, { k: 'x', name: '経をかじる', an: 'kyokajiri', w: .15, fx: 'heal', heal: .05 }], tame: { every: 4, name: '腹の墨が、ごぼごぼと鳴りだした', then: { k: 'x', name: '墨の大波', an: 'oonami', pow: 2.2, to: 'all' } } }
  };
  for (const k in TEKI) TEKI[k].id = k;
  const teki = ks => ks.map(k => TEKI[k]);
  return { who: 1, name: '雪舟', ougi: '水墨昇龍', hero, WAZA, NEED, SOUBI, TEKI, teki, level, hpAt, spAt, atkAt };
})();
if (typeof module !== 'undefined') module.exports = Sho2;
