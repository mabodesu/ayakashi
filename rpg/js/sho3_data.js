// 第一章「冷めた茶」の数字: 利休の育ち方、技、品物、敵。画面には触らない。
// 直したら node rpg/test/shirabe3.js で、それぞれの戦いに勝てる割合を確かめる
const Sho3 = (() => {
  const B = typeof Battle !== 'undefined' ? Battle : require('./battle.js'), N = B.NEKO[2], [IPPUKU] = N.skills;
  // lv の段で覚える技。uchimizu は火消しのおまつをもてなすと教わる。cool は、熱を下げ、ためを止める
  const WAZA = {
    ippuku: { ...IPPUKU, lv: 1, note: '茶を一服たてて、体力を85回復' }, hisyaku: { id: 'hisyaku', name: '柄杓の湯', kind: '火', pow: 1.7, hits: 1, cost: 8, lv: 2, note: '煮えた湯を、柄杓で大きくあびせる' },
    juumonji: { id: 'juumonji', name: '十文字', kind: '槍', pow: .9, hits: 2, cost: 7, lv: 3, note: '横と縦に、続けて2回。構えを2減らせる' }, chasen: { id: 'chasen', name: '大茶せん', kind: '槍', pow: 2.1, hits: 1, cost: 10, lv: 4, note: '巨大な茶せんを回して突く、重い一撃' },
    uchimizu: { id: 'uchimizu', name: '打ち水', cool: 3, cost: 5, note: '水をまいて、敵の熱を3下げる。力をためていれば、それも止める' },
    kabau: N.skills[1] // 第二章で覚える
  };
  const NEED = [0, 18, 50, 100, 170, 260, 380, 530, 720, 950, 1230, 1560, 1950, 2400, 2910, 3480, 4120, 4830, 5620, 6500];
  const SOUBI = { kama: { name: '鎌つきの手槍', atk: 7, cost: 90, note: '攻撃が7上がる' }, juttoku: { name: '厚手の十徳', cut: .85, cost: 80, note: '受けるダメージが15%へる' } };
  const SHINA = { cha: { name: '茶葉', cost: 8, unit: '服分', note: '「もてなす」で一つ使う' } };
  const level = exp => NEED.filter(n => exp >= n).length;
  const hpAt = lv => 190 + (lv - 1) * 29, spAt = lv => 36 + (lv - 1) * 5, atkAt = lv => 29 + (lv - 1) * 4;
  function hero(d) { const lv = level(d.exp), eq = d.eq || {}; return { ...N, lv, max: hpAt(lv), hp: Math.min(d.hp ?? 1e9, hpAt(lv)), spMax: spAt(lv), sp: Math.min(d.sp ?? 1e9, spAt(lv)), atk: atkAt(lv) + (eq.kama ? SOUBI.kama.atk : 0), cut: eq.juttoku ? SOUBI.juttoku.cut : 1, ougiOn: !!d.ougi, skills: Object.entries(WAZA).filter(([k, w]) => w.lv ? lv >= w.lv : (d.waza || []).includes(k)).map(([, w]) => w) }; }

  // heat は空だき。ターンごとに熱が1たまり、1につき pow の割合で攻撃が強くなる。火を当てても上がる
  const TEKI = {
    kurage: { name: '海月の火の玉', art: 'kurage', hp: 80, shield: 2, spd: 12, atk: 16, weak: ['槍'], exp: 9, mon: 8, moves: [{ k: 'x', name: 'しびれ足', an: 'shibire', w: .5, pow: .9, fx: 'kiai' }, { k: 'x', name: '火の玉おどり', an: 'hidama', w: .5, pow: 1 }] },
    kani: { name: '化け蟹', art: 'kani', hp: 120, shield: 2, spd: 5, atk: 19, weak: ['火'], exp: 12, mon: 11, moves: [{ k: 'x', name: '大ばさみ', an: 'hasami', w: .6, pow: 1 }, { k: 'x', name: '泡ふき', an: 'awa', w: .4, pow: .5, n: 2 }] },
    kawauso: { name: '川獺', art: 'kawauso', hp: 115, shield: 2, spd: 13, atk: 19, weak: ['槍'], exp: 12, mon: 12, moves: [{ k: 'x', name: 'ちょうちん消し', an: 'akarikeshi', w: .4, pow: .8, fx: 'kiai' }, { k: 'x', name: 'とびかかり', an: 'tobikakari', w: .6, pow: 1 }] },
    yanari: { name: '家鳴', art: 'yanari', hp: 100, shield: 2, spd: 15, atk: 20, weak: ['火'], exp: 13, mon: 9, moves: [{ k: 'x', name: '地団駄', an: 'jidanda', w: .5, pow: .55, n: 2 }, { k: 'x', name: '丸太うち', an: 'maruta', w: .5, pow: 1 }] },
    mame: { name: '豆狸', art: 'mame', hp: 190, shield: 3, spd: 10, atk: 23, weak: ['槍'], exp: 20, mon: 16, moves: [{ k: 'x', name: '腹つづみ', an: 'haratsuzumi', w: .5, pow: .9, fx: 'kiai' }, { k: 'x', name: '葉っぱ化かし', an: 'happa', w: .5, pow: 1 }] },
    banzo: { name: '木戸番 番三', art: 'banzo', neko: true, hp: 540, shield: 5, spd: 5, atk: 28, weak: ['槍'], exp: 40, mon: 20, moves: [{ k: 'x', name: '六尺棒', an: 'rokushaku', w: .6, pow: 1 }, { k: 'x', name: 'とおせんぼ払い', an: 'ashibarai', w: .4, pow: .7, fx: 'kiai' }], tame: { every: 3, name: '棒を大きくふりかぶった', then: { k: 'x', name: '木戸おろし', an: 'kidooroshi', pow: 2, to: 'one' } } },
    yugiri: { name: '黒足袋の夕霧', art: 'yugiri', neko: true, hp: 740, shield: 5, spd: 14, atk: 33, weak: ['槍', '火'], exp: 60, mon: 60, moves: [{ k: 'x', name: 'かんざし投げ', an: 'kanzashi', w: .4, pow: .55, n: 2 }, { k: 'x', name: '帯からめ', an: 'obikarame', w: .3, pow: .7, fx: 'kiai' }, { k: 'x', name: 'うつり香', an: 'utsuriga', w: .3, pow: 1 }], tame: { every: 4, name: '扇を、ぱちんと閉じた', then: { k: 'x', name: '百の顔', an: 'hyakumen', pow: 2.1, to: 'one' } } },
    bun: { name: '分福茶釜', art: 'bun', hp: 1600, shield: 5, spd: 10, atk: 33, weak: ['槍'], heat: { max: 5, pow: .15 }, exp: 150, mon: 100, story: { at: .4, id: 'sameta' }, moves: [{ k: 'x', name: '釜ころがし', an: 'kamakoro', w: .35, pow: 1.1 }, { k: 'x', name: 'はねる湯', an: 'haneyu', w: .35, pow: .58, n: 2 }, { k: 'x', name: '湯けむり', an: 'yukemuri', w: .3, pow: .9, to: 'all' }], tame: { every: 4, name: '釜の底が、まっ赤になった', then: { k: 'x', name: '空だき大噴火', an: 'funka', pow: 2, to: 'all' } } }
  };
  for (const k in TEKI) TEKI[k].id = k;
  const teki = ks => ks.map(k => TEKI[k]);
  return { who: 2, name: '利休', ougi: '茶釜大爆発', hero, WAZA, NEED, SOUBI, SHINA, TEKI, teki, level, hpAt, spAt, atkAt };
})();
if (typeof module !== 'undefined') module.exports = Sho3;
