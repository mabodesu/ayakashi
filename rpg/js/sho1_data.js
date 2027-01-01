// 第一章「面のない舞台」の数字: 世阿弥の育ち方、技、品物、敵。画面には触らない。
// 直したら node rpg/test/shirabe1.js で、それぞれの戦いに勝てる割合を確かめる
const Sho1 = (() => {
  const B = typeof Battle !== 'undefined' ? Battle : require('./battle.js'), IAI = B.NEKO[0].skills[0], TSUKI = B.NEKO[0].skills[1];
  // lv の段で覚える技。two は手合わせで教わる
  const WAZA = {
    iai: { ...IAI, lv: 1 }, tsuki: { ...TSUKI, lv: 2 }, ikitsugi: { id: 'ikitsugi', name: '息つぎ', self: .35, cost: 9, lv: 3, note: '舞の呼吸で、自分の体力を最大の35%回復' },
    tsukikage: { id: 'tsukikage', name: '月影', kind: '光', pow: 2.2, hits: 1, cost: 10, lv: 4, note: '月の光をまとった重い一撃' }, two: { id: 'two', name: '二の太刀', kind: '刀', pow: .9, hits: 2, cost: 7, note: '続けて2回斬る。構えを2減らせる' },
    jo: { id: 'jo', name: '序破急', cost: 9, note: '拍子をとって舞い、3ターンの間、みんなの攻撃が1.25倍' } // 第二章で覚える
  };
  const NEED = [0, 18, 50, 100, 170, 260, 380, 530, 720, 950, 1230, 1560, 1950, 2400, 2910, 3480, 4120, 4830, 5620, 6500]; // その段になるのに要る経験
  const SOUBI = { hagane: { name: 'はがねの刀', atk: 7, cost: 90, note: '攻撃が7上がる' }, haori: { name: '刺し子の羽織', cut: .85, cost: 80, note: '受けるダメージが15%へる' } };
  const level = exp => NEED.filter(n => exp >= n).length;
  const hpAt = lv => 170 + (lv - 1) * 26, spAt = lv => 30 + (lv - 1) * 5, atkAt = lv => 30 + (lv - 1) * 4;
  // セーブの中身 d から、戦う世阿弥を作る
  function zeami(d) { const lv = level(d.exp), eq = d.eq || {}; return { ...B.NEKO[0], lv, max: hpAt(lv), hp: Math.min(d.hp ?? 1e9, hpAt(lv)), spMax: spAt(lv), sp: Math.min(d.sp ?? 1e9, spAt(lv)), atk: atkAt(lv) + (eq.hagane ? SOUBI.hagane.atk : 0), cut: eq.haori ? SOUBI.haori.cut : 1, ougiOn: !!d.ougi, skills: Object.entries(WAZA).filter(([k, w]) => w.lv ? lv >= w.lv : (d.waza || []).includes(k)).map(([, w]) => w) }; }

  const TEKI = {
    zori: { name: '化け草履', art: 'zori', hp: 85, shield: 2, spd: 10, atk: 15, weak: ['刀'], exp: 8, mon: 8, moves: [{ k: 'ate', name: '体当たり', an: 'korogari', w: .7, pow: 1 }, { k: 'ate', name: '鼻緒しばり', an: 'hanao', w: .3, pow: .6, fx: 'kiai' }] },
    chochin: { name: '提灯お化け', art: 'chochin', hp: 80, shield: 2, spd: 13, atk: 16, weak: ['光'], exp: 9, mon: 9, moves: [{ k: 'hi', name: '火の息', an: 'hinoiki', w: .6, pow: 1 }, { k: 'ate', name: '長い舌', an: 'shita', w: .4, pow: .8 }] },
    karakasa: { name: '唐傘お化け', art: 'karakasa', hp: 150, shield: 3, spd: 11, atk: 20, weak: ['刀', '光'], exp: 16, mon: 15, moves: [{ k: 'ate', name: '一本足げり', an: 'keri', w: .6, pow: 1 }, { k: 'ate', name: '回り傘', an: 'mawari', w: .4, pow: .6, n: 2 }] },
    kosode: { name: '小袖の手', art: 'kosode', hp: 180, shield: 3, spd: 12, atk: 23, weak: ['光'], exp: 20, mon: 18, moves: [{ k: 'ate', name: '袖打ち', an: 'sode', w: .6, pow: 1 }, { k: 'ate', name: '冷たい手', an: 'tsumetai', w: .4, pow: .7, fx: 'kiai' }] },
    menko: { name: 'さまよう面', art: 'men', hp: 110, shield: 2, spd: 14, atk: 21, weak: ['刀', '光'], exp: 15, mon: 12, moves: [{ k: 'ate', name: 'かみつき', an: 'kamitsuki', w: 1, pow: 1 }] },
    gonbei: { name: '浪人 権兵衛', art: 'gonbei', neko: true, hp: 430, shield: 4, spd: 10, atk: 23, weak: ['刀'], exp: 30, mon: 0, moves: [{ k: 'kiru', name: '斬りこみ', an: 'kirikomi', w: .6, pow: 1 }, { k: 'kiru', name: '二の太刀', an: 'futa', w: .4, pow: .6, n: 2 }], tame: { every: 3, name: '大上段にかまえた', then: { k: 'kiru', name: '大上段', an: 'daijodan', pow: 2.2, to: 'one' } } },
    iwamaru: { name: '門番 岩丸', art: 'iwamaru', neko: true, hp: 620, shield: 5, spd: 7, atk: 30, weak: ['光'], exp: 40, mon: 0, moves: [{ k: 'kiru', name: '突き出し', an: 'harite', w: .7, pow: 1 }, { k: 'kiru', name: 'にらみ', an: 'nirami', w: .3, pow: .6, fx: 'kiai' }], tame: { every: 3, name: 'どっしりと腰を落とした', then: { k: 'kiru', name: '山くずし', an: 'yama', pow: 2, to: 'one' } } },
    amano: { name: '天邪鬼', art: 'amano', hp: 560, shield: 4, spd: 13, atk: 30, weak: ['刀'], exp: 60, mon: 40, moves: [{ k: 'ate', name: 'ひっかき', an: 'hikkaki', w: .45, pow: 1 }, { k: 'ate', name: 'まねっこ', an: 'mane', w: .3, pow: .55, n: 2 }, { k: 'ate', name: 'あかんべえ', an: 'akanbe', w: .25, pow: .5, fx: 'kiai' }], tame: { every: 4, name: '悪だくみをしている', then: { k: 'ate', name: 'あべこべ返し', an: 'abekobe', pow: 2, to: 'one' } } },
    menrei: { name: '面霊気', art: 'menrei', hp: 1500, shield: 4, spd: 10, atk: 36, weak: ['刀'], exp: 150, mon: 100, story: { at: .35, id: 'sugao' }, tame: { every: 4, name: '面がいっせいに回りだした', then: { k: 'men', name: '百の面', pow: 2.3, to: 'all' } }, masks: [
      { name: '怒りの面', s: 1, weak: ['刀'], shield: 4, moves: [{ k: 'ate', name: '鬼の突進', an: 'oni', w: .6, pow: 1.15 }, { k: 'men', name: '怒りの面打ち', an: 'menuchi', w: .4, pow: .65, n: 2 }] },
      { name: '悲しみの面', s: 2, weak: ['光'], shield: 4, moves: [{ k: 'namida', name: '涙の雨', w: .6, pow: .9, to: 'all' }, { k: 'namida', name: 'すすり泣き', an: 'nagusame', w: .4, fx: 'heal', heal: .05 }] },
      { name: '笑いの面', s: 3, weak: ['刀', '光'], shield: 6, moves: [{ k: 'men', name: '高笑い', an: 'takawarai', w: .5, pow: .7, fx: 'kiai' }, { k: 'men', name: '笑い面の輪', an: 'wa', w: .5, pow: .5, n: 2 }] }] }
  };
  for (const k in TEKI) TEKI[k].id = k;
  const teki = ks => ks.map(k => TEKI[k]);
  return { who: 0, name: '世阿弥', ougi: '乱れ舞', hero: zeami, WAZA, NEED, SOUBI, TEKI, teki, level, zeami, hpAt, spAt, atkAt };
})();
if (typeof module !== 'undefined') module.exports = Sho1;
