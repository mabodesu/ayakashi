// 第一章「言葉さらい」の数字: 芭蕉の育ち方、技、道づれ、品物、敵。画面には触らない。
// 直したら node rpg/test/shirabe4.js で、それぞれの戦いに勝てる割合を確かめる
const Sho4 = (() => {
  const B = typeof Battle !== 'undefined' ? Battle : require('./battle.js'), N = B.NEKO[3], [YATSUGI] = N.skills;
  // lv の段で覚える技。yomikae は語り部のお千代に教わる。haya はそのあと続けて2回動く、all は敵みんな、words はさらわれた言葉を取り返す
  const WAZA = {
    yatsugi: { ...YATSUGI, lv: 1 }, tsumuji: { id: 'tsumuji', name: 'つむじ風', kind: '風', pow: 1.7, hits: 1, cost: 8, lv: 2, note: '風を巻きおこし、敵を高く吹きあげる' },
    hayaashi: { id: 'hayaashi', name: '早足', haya: true, cost: 6, lv: 3, note: '続けて2回動ける。1ターンに一度だけ' }, ipponsugi: { id: 'ipponsugi', name: '一本杉', kind: '弓', pow: 2.1, hits: 1, cost: 10, lv: 4, note: '杉より高く射上げた矢が、真上から落ちる' },
    kogarashi: { id: 'kogarashi', name: '木枯らし', kind: '風', pow: 1.3, hits: 1, all: true, cost: 9, lv: 5, note: '枯葉まじりの風で、敵みんなを吹く' },
    yomikae: { id: 'yomikae', name: '詠み返し', words: true, self: .22, cost: 5, note: 'さらわれた言葉をすべて取り返し、体力も少し回復' },
    oikaze: N.skills[1] // 第二章で覚える
  };
  const NEED = [0, 18, 50, 100, 170, 260, 380, 530, 720, 950, 1230, 1560, 1950, 2400, 2910, 3480, 4120, 4830, 5620, 6500];
  const SOUBI = { yumi: { name: '籐巻きの弓', atk: 7, cost: 90, note: '攻撃が7上がる' }, mino: { name: '旅の蓑', cut: .85, cost: 80, note: '受けるダメージが15%へる' } };
  // 道づれ。一つの戦いで一度だけ助けてくれる。b は、なくした言葉を思い出したあとの強さ
  const TSURE = {
    okiku: { name: 'お菊', waza: 'にぎりめし', note: '体力と技力を回復', a: { heal: .4, sp: 10 }, b: { heal: .7, sp: 20 } },
    hayata: { name: '早太', waza: '韋駄天', note: '気合いを増やし、続けて2回動ける', a: { kiai: 1, haya: true }, b: { kiai: 3, haya: true } },
    gohei: { name: '五平', waza: '馬のひとけり', note: '敵の構えを減らす', a: { pow: 1.2, shave: 2 }, b: { pow: 2, shave: 3 } },
    osuzu: { name: 'お鈴', waza: '鈴の音', note: '敵のためを止め、さらわれた言葉を取り返す', a: { stop: true, words: true }, b: { stop: true, words: true, soft: true } }
  };
  const tsure = (id, omoi) => id ? { id, name: TSURE[id].name, waza: TSURE[id].waza, note: TSURE[id].note, ...TSURE[id][omoi ? 'b' : 'a'] } : null;
  const level = exp => NEED.filter(n => exp >= n).length;
  const hpAt = lv => 180 + (lv - 1) * 27, spAt = lv => 38 + (lv - 1) * 5, atkAt = lv => 29 + (lv - 1) * 4;
  function hero(d) { const lv = level(d.exp), eq = d.eq || {}; return { ...N, lv, max: hpAt(lv), hp: Math.min(d.hp ?? 1e9, hpAt(lv)), spMax: spAt(lv), sp: Math.min(d.sp ?? 1e9, spAt(lv)), atk: atkAt(lv) + (eq.yumi ? SOUBI.yumi.atk : 0), cut: eq.mino ? SOUBI.mino.cut : 1, ougiOn: !!d.ougi, skills: Object.entries(WAZA).filter(([k, w]) => w.lv ? lv >= w.lv : (d.waza || []).includes(k)).map(([, w]) => w) }; }

  // fx: 'saru' は言葉をさらう。攻撃か技の名が一つ消え、しばらく使えない。守っていれば、さらわれない
  const x = (name, an, w, pow, o = {}) => ({ k: 'x', name, an, w, pow, ...o });
  const TEKI = {
    nobusuma: { name: '野衾', art: 'nobusuma', hp: 80, shield: 2, spd: 11, atk: 16, weak: ['弓'], exp: 9, mon: 8, moves: [x('目かくし', 'mekakushi', .4, .8, { fx: 'kiai' }), x('すべり落ち', 'kakkuu', .6, 1)] },
    furari: { name: 'ふらり火', art: 'furari', hp: 95, shield: 2, spd: 12, atk: 18, weak: ['風'], exp: 11, mon: 10, moves: [x('火の羽', 'hinohane', .5, .55, { n: 2 }), x('火の輪飛び', 'hinowa', .5, 1)] },
    karasu: { name: '烏天狗', art: 'karasu', hp: 210, shield: 4, spd: 13, atk: 23, weak: ['弓'], exp: 20, mon: 16, moves: [x('黒羽の矢', 'kurobane', .5, .5, { n: 2 }), x('急降下', 'kyuukouka', .5, 1.05)] },
    raiju: { name: '雷獣', art: 'raiju', hp: 165, shield: 3, spd: 15, atk: 23, weak: ['風'], exp: 18, mon: 14, moves: [x('雷の爪', 'rairou', .6, 1), x('いかずち', 'ikazuchi', .4, .8, { fx: 'kiai' })] },
    itsumade: { name: '以津真天', art: 'itsumade', hp: 260, shield: 4, spd: 9, atk: 25, weak: ['弓', '風'], exp: 24, mon: 20, moves: [x('いつまで', 'itsumadeto', .4, .7, { fx: 'saru' }), x('蛇の尾', 'hebio', .6, 1)] },
    sekimori: { name: '関守 鉄斎', art: 'sekimori', neko: true, hp: 600, shield: 7, spd: 6, atk: 28, weak: ['弓'], exp: 40, mon: 20, moves: [x('さすまた', 'sasumata', .6, 1), x('高札なげ', 'kousatsu', .4, .7, { fx: 'kiai' })], tame: { every: 3, name: 'さすまたを、高くかまえた', then: x('関所どめ', 'sekidome', 1, 2, { to: 'one' }) } },
    nowaki: { name: '黒足袋の野分', art: 'nowaki', neko: true, hp: 900, shield: 7, spd: 15, atk: 32, weak: ['弓', '風'], exp: 60, mon: 60, moves: [x('鎖鎌', 'kusarigama', .4, 1), x('風切り', 'kazakiri', .3, .55, { n: 2 }), x('言葉ぬすみ', 'kotonusumi', .3, .6, { fx: 'saru' })], tame: { every: 4, name: '鎖を、ぶんぶんと回しだした', then: x('大野分', 'oonowaki', 1, 2.1, { to: 'one' }) } },
    kamai: { name: '鎌鼬', art: 'kamai', hp: 1950, shield: 8, spd: 16, atk: 33, weak: ['弓'], exp: 150, mon: 100, story: { at: .4, id: 'okaeri' }, moves: [x('鎌の風', 'kamakaze', .35, .55, { n: 2 }), x('足ばらい風', 'korobase', .25, .9, { fx: 'kiai' }), x('言葉さらい', 'kotosarai', .4, .75, { fx: 'saru' })], tame: { every: 4, name: '風が、ひとところに集まりだした', then: x('千の言の葉', 'sennokoto', 1, 2, { to: 'all' }) } }
  };
  for (const k in TEKI) TEKI[k].id = k;
  const teki = ks => ks.map(k => TEKI[k]);
  return { who: 3, name: '芭蕉', ougi: '一句の嵐', hero, WAZA, NEED, SOUBI, TEKI, teki, TSURE, tsure, level, hpAt, spAt, atkAt };
})();
if (typeof module !== 'undefined') module.exports = Sho4;
