// 第一章「面のない舞台」: 場所の絵、町の猫、出来事、進みぐあい(セーブ)。数字は sho1_data.js
(() => {
const { $, app, snd, Bgm, layout } = RPG, { say, ask, lines, fade, card, toast } = Talk, KEY = 'ayakashi-rpg-sho1';
// 面霊気と天邪鬼の声(あやかし討伐の声は rou.js にあるので、似た音をここで作る)
Object.assign(CRY, { menreiIn: () => { Snd.tone(700, 690, .8, 'sine', .5); Snd.tone(466, 460, 1.1, 'sine', .5, .18); }, menreiHit: () => Snd.tone(500, 340, .12, 'triangle', .35), menreiGo: () => { Snd.tone(620, 300, .25, 'triangle', .35); Snd.noise(.15, 1800, 600, .3); }, menreiGrowl: () => Snd.tone(170, 90, .8, 'sawtooth', .22), menreiCry: () => { Snd.tone(620, 470, .6, 'sine', .35); Snd.tone(560, 400, .7, 'sine', .3, .3); }, menreiDie: () => { Snd.tone(466, 460, 1.2, 'sine', .5); Snd.tone(700, 694, 1.4, 'sine', .4, .3); }, amanoGo: () => Snd.tone(700, 1200, .1, 'square', .12), amanoHit: () => Snd.tone(900, 500, .1, 'square', .14) });

/* ---------- 進みぐあい ---------- */
const fresh = () => ({ v: 1, exp: 0, mon: 40, hp: 170, sp: 30, bag: { onigiri: 2, ocha: 1 }, eq: {}, waza: [], ougi: false, f: {}, area: 'gaku', x: 120, n: 0 });
let d = fresh(), mem = null; // mem: 保存できない端末では、閉じるまで覚えておく
const load = () => { try { const s = localStorage.getItem(KEY); if (s) { const o = JSON.parse(s); if (o && o.v === 1) return { ...fresh(), ...o }; } } catch (e) { } return mem; };
function save() { d.x = Math.round(Field.hero.x); mem = JSON.parse(JSON.stringify(d)); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } }
const me = () => Sho1.zeami(d), rest = () => { const c = me(); d.hp = c.max; d.sp = c.spMax; };
const goal = () => { const f = d.f; return f.end ? '京の北へ旅立つ(つづきは、次の章で)' : f.boss ? '楽屋へもどり、師匠に話す' : f.amano ? '蔵の奥の気配をたしかめる' : f.kura ? '面の蔵の奥へ進む' : f.gate ? '裏通りをぬけて、東のはずれの蔵へ' : f.iwa ? '門番の岩丸に通してもらう。手合わせで勝つか、ほかの手を探す' : f.start ? '町に出て、黒い足あとを追う。東へ続いている' : ''; };
const showGoal = () => { $('#goal').textContent = goal(); };
const take = (id, n = 1) => { d.bag[id] = (d.bag[id] || 0) + n; };

/* ---------- 戦い ---------- */
// 戻り値は win、lose、flee。負けても物語は止めない
async function battle(ids, o = {}) {
  Talk.hold(); const lv = Sho1.level(d.exp), names = me().skills.length; try {
    const S = await RPG.fight({ cats: [me()], foes: Sho1.teki(ids).map(t => ({ ...t, ...o.foe })), bag: d.bag, flee: !o.stay, bg: o.bg || 'machi', bgm: o.bgm || 'mid', intro: o.intro, story: o.story }); d.n++;
    d.hp = S.cats[0].hp; d.sp = S.cats[0].sp; Bgm.play(Field.area ? Field.area.song : null);
    if (S.over === 'win') { const e = S.foes.reduce((a, f) => a + f.exp, 0), m = S.foes.reduce((a, f) => a + f.mon, 0); d.exp += e; d.mon += m; toast(`経験 +${e}${m ? `　${m}文をひろった` : ''}`); const now = Sho1.level(d.exp); if (now > lv) { rest(); snd('save'); await say(null, `世阿弥は${now}段になった。体力と技力がすべて戻った。`); for (const w of me().skills.slice(0)) if (w.lv > lv && w.lv <= now) await say(null, `新しい技「${w.name}」をひらめいた。${w.note}。`); } }
    return S.over;
  } finally { Talk.free(); }
}
// うろつく妖怪との戦い。負けたら、その場所の入り口で目をさます
const wild = bg => async f => { const r = await battle(f.ids, { bg, intro: f.intro }); if (r === 'lose') { rest(); await fade(true); Field.hero.x = Field.area.home; save(); await fade(false); await say(0, '……う。気を失っていたのか。情けない。だれにも見られていないな?'); } else save(); return r; };
const foes = L => L.map(([ids, x0, r = 46]) => ({ ids, art: Sho1.TEKI[ids[0]].art, x0, r }));
async function duel(k, win, lose) { const r = await battle([k], { stay: true, bg: 'machi', intro: Sho1.TEKI[k].name + 'と手合わせ' }); if (r === 'win') { await win(); } else { d.hp = 1; await lines(lose); toast('体力が1になった。お地蔵さまか、おにぎりで回復できる'); } showGoal(); save(); }

/* ---------- 場所の絵 ---------- */
const jimen = (g, a, b, C, seed, dots = 1) => { g.fillStyle = grad(g, 0, GY, 0, VH, ...C); g.fillRect(a, GY, b - a, VH - GY); const r = rng(seed + (a | 0)); for (let i = 0; i < 260 * dots; i++) { const t = r(), y = GY + 2 + t * 30, x = a + r() * (b - a), w = .8 + t * 3 + r() * 2; fude(g, [[x, y], [x + w / 2, y + .25], [x + w, y]], .3 + t * .35, i % 3 ? 'rgba(30,18,46,.4)' : 'rgba(255,220,214,.2)', .2, .1, 2); } g.fillStyle = 'rgba(255,226,206,.5)'; g.fillRect(a, GY - .2, b - a, .8); };
const akari = (g, x, y, r = 70) => { g.save(); g.translate(x, GY + 3); g.scale(1, .24); g.fillStyle = rgrad(g, 0, 0, 4, r, 'rgba(255,186,96,.55)', 'rgba(255,150,70,0)'); g.fillRect(-r, -8, r * 2, r * 1.6); g.restore(); };
const yuka = (g, a, b, c0, c1) => { const r = rng(7); hwood(g, Math.floor(a / 40) * 40, GY, b - a + 80, VH - GY, c0, c1, r, 40); for (const y of [8, 18]) { g.fillStyle = 'rgba(30,12,16,.45)'; g.fillRect(a, GY + y, b - a, .8); } g.fillStyle = 'rgba(255,236,200,.5)'; g.fillRect(a, GY, b - a, .8); };
const ashi = (g, X) => { for (let i = 0; i < X.length; i++) { g.save(); g.translate(X[i], GY + 12 + i % 2 * 5); g.rotate(.1); ell(g, 0, 0, 3.4, 1.5); fs(g, 'rgba(10,6,16,.75)'); ell(g, 3.6, 0, 1.3, 1); fs(g, 'rgba(10,6,16,.75)'); g.restore(); } }; // 黒足袋の足あと
function kido(g, x, open) { const I = '#1c1018', C = ['#a87452', '#6c4434', '#2e1a1e']; for (const s of [0, 52]) { g.fillStyle = grad(g, x + s, 0, x + s + 8, 0, ...C); g.fillRect(x + s, GY - 74, 8, 76); g.strokeStyle = I; g.lineWidth = .9; g.strokeRect(x + s, GY - 74, 8, 76); } kawara(g, x - 12, GY - 88, 84, 14); hsign(g, '東木戸', x + 5, GY - 76); if (!open) { hwood(g, x + 8, GY - 52, 44, 52, '#8c5c44', '#4a2e2a', rng(3), 11); g.strokeRect(x + 8, GY - 52, 44, 52); g.fillStyle = '#4c3428'; g.fillRect(x + 8, GY - 30, 44, 5); } }
const jizo = { h: 44, draw: g => { g.translate(0, -GY); hjizo(g, 0); } };
const yasumu = id => ({ id, label: 'お地蔵さま', ...jizo, acts: () => [{ n: '手を合わせる', fn: async () => { rest(); snd('save'); await say(null, '手を合わせると、体の疲れが消えていく。体力と技力がすべて戻った。ここまでを記録した。'); save(); } }] });
const hako = (id, x, y, text, get) => ({ id, x, y, h: 40, label: 'つづら', draw: g => { const o = d.f[id]; hwood(g, -13, -17, 26, 17, '#b8804c', '#5c3824', rng(5), 6); g.strokeStyle = '#22141a'; g.lineWidth = .9; g.strokeRect(-13, -17, 26, 17); if (o) { g.fillStyle = '#1a1018'; g.fillRect(-11, -19, 22, 4); } else { hwood(g, -14.4, -21, 28.8, 6, '#d89c60', '#7c4c30', rng(6), 7); g.strokeRect(-14.4, -21, 28.8, 6); fude(g, [[0, -21], [0, -1]], 1.6, '#c83c48', 1, 1, 2); } }, acts: () => d.f[id] ? [] : [{ n: 'あける', fn: async () => { d.f[id] = 1; snd('item'); get(); await say(null, text); save(); } }] });

/* ---------- 場所 ---------- */
const AREAS = {
  gaku: () => ({ name: '月見座の楽屋', w: 400, home: 150, sky: false, song: 'mono',
    paint(g, a, b) { const r = rng(21), I = '#1c1018'; hwood(g, 0, 0, 400, GY, '#8c5f4a', '#3c2430', r, 14); g.fillStyle = grad(g, 0, 0, 0, 60, 'rgba(14,6,26,.8)', 'rgba(14,6,26,0)'); g.fillRect(0, 0, 400, 60); hshoji(g, 24, 74, 74, 66, 6); g.strokeStyle = I; g.strokeRect(24, 74, 74, 66); // 障子、鏡台、衣装、面の棚
      hwood(g, 122, GY - 30, 60, 30, '#a8684c', '#54302c', r, 20); g.strokeRect(122, GY - 30, 60, 30); ell(g, 152, GY - 54, 19, 21); fs(g, grad(g, 134, 100, 170, 150, '#dce8f8', '#8ca0c8'), '#5c3020', 2.6); fude(g, [[142, GY - 62], [150, GY - 68]], 2, 'rgba(255,255,255,.7)');
      hwood(g, 208, 96, 76, 5, '#c08a5c', '#6c4430', r, 12); g.strokeRect(208, 96, 76, 5); for (const [x, k] of [[219, 0], [238, 1], [257, 3]]) di(g, men7(k), x - 9, 74, 19, 22); ell(g, 274, 86, 7, 8); fs(g, 'rgba(20,10,24,.5)', '#e8c070', .7); // 一つだけ空いている
      for (const [x, c] of [[300, '#c8405c'], [322, '#3c6cb0'], [344, '#d89c3c']]) { polyP(g, [[x, 84], [x + 18, 84], [x + 22, 146], [x - 4, 146]]); fs(g, grad(g, x, 84, x + 18, 146, c, mix(c, '#1a1024', .5)), I, .8); for (let i = 0; i < 4; i++) hcrest(g, x + 5 + i % 2 * 9, 98 + i * 11, 2.6, '#fff2dc', c); } g.fillStyle = '#6c4430'; g.fillRect(290, 80, 88, 3);
      hlantern(g, 110, 60); hlantern(g, 292, 60); glowAt(g, '#ffa040', 200, 90, 150, .3); yuka(g, a, b, '#c08a60', '#6c4434'); if (d.f.start) ashi(g, [232, 246, 260, 274, 288, 302, 316, 330]); },
    npcs: [{ id: 'shisho', k: 'shisho', x: 200, y: GY + 7, dir: -1, label: '師匠', acts: () => [{ n: '話す', fn: shisho }] }, { id: 'kotetsu', k: 'kotetsu', x: 268, y: GY + 8, dir: -1, label: '小鉄', when: () => d.f.start, acts: () => [{ n: '話す', fn: kotetsu }] }],
    things: [{ id: 'out', x: 372, y: GY + 4, h: 60, label: '町へ', acts: () => d.f.start ? [{ n: '町へ出る', fn: () => go('tori', 130) }] : [] }], right: d.f.start ? () => go('tori', 130) : null }),

  tori: () => ({ name: '京の芝居町', w: 1260, home: 130, song: 'stage9', tone: 'rgba(20,10,60,.08)',
    paint(g, a, b) { const near = (x, w) => x < b + 30 && x + w > a - 30; for (const [p, q] of [[-10, 40], [262, 330], [628, 690], [850, 1180]]) hfence(g, p, q, 34, a, b); if (near(44, 200)) shibaiHD(g, 44, 200, '月見座'); if (near(330, 140)) hhouse(g, [330, 140, null, 'だんご', 1]); if (near(490, 140)) hhouse(g, [490, 140, [505, 110], '宿', 0]); if (near(640, 40)) hinomi(g, 640, 40); if (near(704, 140)) hhouse(g, [704, 140, null, 'そば', 2]); for (const x of [290, 900]) if (near(x - 20, 50)) nobori(g, x); for (const x of [870, 1060]) if (near(x - 40, 80)) hbark(g, x, rng(x)); if (near(950, 60)) { hcrate(g, 950, GY - 26); hcrate(g, 978, GY - 26); }
      jimen(g, a, b, ['#8c7088', '#5c4868', '#33264a'], 40); for (const x of [144, 400, 560, 774]) akari(g, x); ashi(g, [420, 440, 462, 484, 830, 852, 874, 1096, 1118, 1140]); if (near(1186, 74)) kido(g, 1186, !!d.f.gate); },
    wall: () => d.f.gate ? 1e9 : 1162, npcs: [
      { id: 'osome', k: 'osome', x: 262, y: GY + 9, dir: -1, label: 'お染', noppe: () => !d.f.boss, acts: () => [{ n: '話す', fn: osome }] },
      { id: 'ofuku', k: 'ofuku', x: 392, y: GY + 5, dir: 1, label: '団子屋 お福', acts: () => [{ n: '買い物', fn: async () => { await say('ofuku', d.f.boss ? 'いらっしゃい。今朝の団子は、とくべつ丸くできたよ。' : 'いらっしゃい。力だんごは、食べると気合いがわくよ。今夜は物騒だからねえ。'); await Talk.shop(d); save(); } }, { n: '話す', fn: () => say('ofuku', d.f.boss ? 'お染ちゃんの顔、戻ってよかったねえ。' : '門番の岩丸さん? うちの力だんごが大好物さ。仕事中は我慢してるけど、腹の虫は正直だよ。') }] },
      { id: 'hinoban', k: 'hinoban', x: 585, y: GY + 20, walk: 44, label: '火の番', acts: () => [{ n: '話す', fn: () => d.f.boss ? say('hinoban', '火の用心。おや、町がいつもの顔に戻った。') : lines([['hinoban', '火の用心。……と言いたいが、今夜は火より妙なものを見た。'], ['hinoban', '黒い足袋の猫が、屋根から屋根へ。面を抱えて、東のほうへ走っていったよ。'], [0, '面を? いつのことだ。'], ['hinoban', '夕の鐘のころさ。東の木戸の先は、古い蔵しかないんだがねえ。']]) }] },
      { id: 'gonbei', k: 'gonbei', x: 742, y: GY + 9, dir: -1, label: '浪人 権兵衛', acts: () => [{ n: '話す', fn: () => say('gonbei', d.f.gonbei ? 'その二の太刀、もう拙者より速い。くやしいが、見ていて気持ちがいい。' : '拙者の剣は二度斬る。一の太刀をしのいでも、二の太刀が届く。役者どの、ためしてみるか。') }, ...(d.f.gonbei ? [] : [{ n: '手合わせ', duel: 1, fn: gonbei }])] },
      { id: 'yakusha', k: 'yakusha', x: 930, y: GY + 8, dir: 1, label: '役者', noppe: () => !d.f.boss, acts: () => [{ n: '話す', fn: () => d.f.boss ? say('yakusha', '鏡を見るのが、こんなに楽しいとは。世阿弥さん、ありがとう。') : lines([['yakusha', '……わたしは、だれの役をやる役者だったかね。鏡を見ても、だれもいないんだ。', { no: true }], [0, '(お染と同じだ。面をつけて舞う者から、顔が消えていく)']]) }] },
      { id: 'kyaku1', k: 'kyaku1', x: 1020, y: GY + 21, dir: -1, label: '芝居好きの客', acts: () => [{ n: '話す', fn: () => say('kyaku1', d.f.boss ? '面なしで舞うんだって? そりゃあ見のがせない。一番前の席を取ったよ。' : '明日の大舞台、楽しみにしてるよ。世阿弥の面の舞は、京でいちばんだからね。') }] },
      { id: 'iwamaru', k: 'iwamaru', x: d.f.gate ? 1168 : 1184, y: GY + 9, dir: -1, z: 1.3, h: 54, label: '門番 岩丸', acts: () => d.f.gate ? [{ n: '話す', fn: () => say('iwamaru', d.f.iwaWin ? '見事な太刀であった。通るがよい。' : 'むぐむぐ。……なんだ、おれは何も食っておらんぞ。') }, ...(d.f.iwaWin || d.f.boss ? [] : [{ n: '手合わせ', duel: 1, fn: iwaDuel }])] : [{ n: '話す', fn: iwamaru }, { n: '手合わせ', duel: 1, fn: iwaDuel }] }],
    things: [{ id: 'za', x: 144, y: GY + 3, h: 62, acts: () => [{ n: '楽屋へ', fn: () => go('gaku', 330, -1) }] }, { ...yasumu('jizo1'), x: 680, y: GY + 4 }], right: d.f.gate ? () => go('ura', 40) : null }),

  ura: () => ({ name: '裏通り', w: 1180, home: 40, song: 'stage8', tone: 'rgba(10,8,50,.2)',
    paint(g, a, b) { const near = (x, w) => x < b + 30 && x + w > a - 30; shirokabe(g, -10, 420, a, b); hfence(g, 420, 860, 30, a, b); shirokabe(g, 860, 1200, a, b); for (const x of [150, 560, 800]) if (near(x - 40, 80)) hbark(g, x, rng(x)); for (const x of [250, 278, 620]) if (near(x, 28)) hcrate(g, x, GY - 26); if (near(470, 92)) kuraHD(g, 455, 92, '米'); if (near(1030, 110)) kuraHD(g, 1030, 110, '面'); jimen(g, a, b, ['#6c5c80', '#43365e', '#221a3c'], 90); ashi(g, [60, 84, 108, 330, 352, 700, 722, 744, 980, 1002, 1024, 1046]); if (near(1030, 110)) akari(g, 1085, 0, 50); },
    npcs: [{ id: 'kyaku2', k: 'kyaku2', x: 632, y: GY + 7, dir: -1, label: '荷運び', when: () => !d.f.boss, acts: () => [{ n: '話す', fn: nihakobi }] }],
    things: [{ ...yasumu('jizo2'), x: 950, y: GY + 4 }, hako('hako1', 395, GY + 5, '力だんごが1個と、30文が入っていた。', () => { take('dango'); d.mon += 30; }), { id: 'kura', x: 1085, y: GY + 3, h: 64, acts: () => [{ n: d.f.boss ? '中をのぞく' : '中へ入る', fn: d.f.boss ? () => say(0, '面たちは、もう静かに眠っている。起こすまい。') : () => go('kura', 40) }] }],
    left: () => go('tori', 1210, -1), fight: wild('ura'), foes: d.f.boss ? [] : foes([[['zori'], 210], [['chochin'], 330, 30], [['zori', 'chochin'], 530, 50], [['karakasa'], 760, 50], [['karakasa', 'zori'], 890, 30]]) }),

  kura: () => ({ name: '面の蔵', w: 980, home: 40, sky: false, song: 'stage8',
    paint(g, a, b) { for (let x = 0; x < 980; x += 480) di(g, naraku(), x, 0); g.fillStyle = 'rgba(16,6,30,.35)'; g.fillRect(a, 0, b - a, GY); const r = rng(5); for (let i = 0; i < 44; i++) { const x = 30 + i * 22 + r() * 8, y = 26 + (i * 53 % 92); if (x < a - 20 || x > b + 20) continue; g.globalAlpha = .92; const z = .6 + r() * .25; di(g, men7(i * 7 % 4), x, y, 40 * z * .62, 46 * z * .62); } g.globalAlpha = 1; for (const x of [120, 420, 720]) hlantern(g, x, 92); yuka(g, a, b, '#8c5c44', '#3c2430'); for (const x of [120, 420, 720]) akari(g, x, 0, 60); ashi(g, [70, 94, 118, 520, 544, 568, 800, 822, 844]); },
    live(g, t, cam) { for (let i = 0; i < 5; i++) { const x = 90 + i * 205, y = 70 + i * 31 % 50 + Math.sin(t / 30 + i) * 5; g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, '#9070e0', x, y, 24, .3 + Math.sin(t / 22 + i * 2) * .14); g.restore(); } if (!d.f.boss) { const x = 905, y = GY + 6; g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, '#b070e0', x, y - 40, 70, .5 + Math.sin(t / 18) * .12); g.restore(); g.save(); g.translate(x, y); g.scale(-1.3, 1.3); drawMenreiHD(g, { s: 0, k: 0 }, t); g.restore(); } },
    wall: () => d.f.amano ? 870 : 700, npcs: [], things: [hako('hako2', 300, GY + 5, 'おにぎりが2個と、お茶が1個入っていた。', () => { take('onigiri', 2); take('ocha'); }), { ...yasumu('jizo3'), x: 760, y: GY + 4, when: () => d.f.amano },
      { id: 'amano', x: 722, y: GY + 10, h: 60, label: '天邪鬼', when: () => !d.f.amano, draw: (g, t) => { g.scale(-1.35, 1.35); HFOE.amano(g, { t, s: 0 }, 0); }, acts: () => [{ n: '話す', fn: amano }] }, { id: 'boss', x: 880, y: GY + 10, h: 104, label: '面霊気', acts: () => d.f.amano ? [{ n: '向き合う', fn: boss }] : [] }],
    left: () => go('ura', 1060, -1), fight: wild('kura'), foes: foes([[['menko'], 210], [['kosode'], 430], [['kosode', 'menko'], 590, 34]]) }),

  butai: () => ({ name: '月見座の大舞台', w: 384, home: 190, sky: false, song: 'asa8',
    paint(g, a, b) { const r = rng(31), I = '#2a1810'; hwood(g, 0, 0, 384, GY, '#e8c078', '#b0803c', r, 24); // 松の鏡板
      fude(g, [[196, GY], [188, 140], [206, 112], [192, 84], [210, 60]], 15, I, 1, .5); fude(g, [[196, GY], [188, 140], [206, 112], [192, 84], [210, 60]], 12, '#8c5838', 1, .5); for (const [x, y, w] of [[150, 104, 44], [250, 92, 48], [196, 58, 52], [126, 70, 32], [282, 128, 36], [140, 138, 34]]) { fude(g, [[200, y + 12], [x, y + 6]], 5, '#6c4028', 1, .3); for (let i = 0; i < 3; i++) { ell(g, x + (i - 1) * w * .42, y - (i % 2) * 7, w * .44, w * .22); fs(g, grad(g, 0, y - 14, 0, y + 10, '#5cac6c', '#1c5c44'), '#12382c', .9); } for (let i = 0; i < 22; i++) { const q = x + (r() - .5) * w * 1.3, v = y - r() * 10 + 3; fude(g, [[q, v], [q + (r() - .5) * 4, v - 5]], .7, '#a8dc90', 1, .1, 2); } }
      for (const x of [0, 364]) { g.fillStyle = grad(g, x, 0, x + 20, 0, '#d89c60', '#8c5838', '#4c2c20'); g.fillRect(x, 0, 20, GY); g.strokeStyle = I; g.strokeRect(x, 0, 20, GY); } g.fillStyle = grad(g, 0, 0, 0, 20, '#8c2434', '#c83c48'); g.fillRect(0, 0, 384, 15); for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#f0c860' : '#fff2d0'; g.fillRect(i * 16 + 2, 15, 12, 3); } yuka(g, a, b, '#f0c890', '#b07c4c'); },
    live(g, t) { glowAt(g, '#fff0c0', 192, 130, 150, .35); }, front(g, t) { for (let i = 0; i < 13; i++) { const x = 8 + i * 31, y = VH + 5 + Math.sin(t / 16 + i * 1.7) * 1.2 + i % 2 * 3; g.fillStyle = '#1c1228'; ell(g, x, y, 12, 11); g.fill(); for (const s of [-1, 1]) { polyP(g, [[x + s * 10, y - 4], [x + s * 9, y - 17], [x + s * 2, y - 10]]); g.fill(); } } }, npcs: [], things: [] })
};
async function go(a, x, dir = 1, quiet) { Talk.hold(); try { await fade(true); d.area = a; Field.enter(AREAS[a](), x, dir); showGoal(); if (!quiet) Bgm.play(Field.area.song); save(); await fade(false); } finally { Talk.free(); } if (a === 'kura' && !d.f.kura) { d.f.kura = 1; showGoal(); await lines([[0, '棚という棚に、古い面……。どれも、こちらを見ている。'], [0, '(気のせいだ。役者が面をこわがって、どうする)']]); save(); } if (a === 'tori' && !d.f.tori) { d.f.tori = 1; await say(0, '黒い足あとは、通りを東へ続いている。'); save(); } }
const refresh = () => { const h = { ...Field.hero }, a = AREAS[d.area](); Field.enter(a, h.x, h.dir); Field.hero.y = h.y; showGoal(); };

/* ---------- 出来事 ---------- */
async function shisho() {
  if (d.f.end) return say('shisho', '旅の支度はよいか。道は、北じゃ。お前の顔で、歩いておいで。'); if (d.f.boss) return ending(); await lines([['shisho', '面を追うか。ならば、だれの面を追うのか、よく考えることじゃ。'], [0, '……師匠の面です。ほかに何があるんです。'], ['shisho', 'ふむ。まあ、行っておいで。']]);
}
const kotetsu = () => lines([['kotetsu', '世阿弥兄さん、足あとは町の東へ続いてました。'], ['kotetsu', '戦う時は、「?」の弱点をさがして、続けて当てるといいって、師匠が。'], [0, '知っている。……続けて当てる、だな。']]);
async function osome() {
  if (d.f.boss) return lines([['osome', '見て、世阿弥。わたしの顔よ。目も、鼻も、ちゃんとある。'], ['osome', 'ねえ、昨日の夜、ずいぶん必死な顔で走っていたでしょう。あなたもあんな顔をするのね。'], [0, '……忘れてくれ。']]);
  await lines([['osome', '世阿弥……よね? わたし、わたしは……。鏡を見ても、顔がないの。', { no: true }], [0, 'お染、落ちつけ。お前は月見座の娘役だ。笑うと、左の目だけ細くなる。'], ['osome', '……そう。そうだった気がする。でも、すぐに消えてしまうの。', { no: true }], [0, '待っていろ。面を取り戻して、必ず元に戻す。']]); d.f.osome = 1; save();
}
async function gonbei() { await say('gonbei', '芝居の剣と、まことの剣。どちらが上か、いざ。'); await duel('gonbei', async () => { d.f.gonbei = 1; d.waza.push('two'); snd('item'); await lines([['gonbei', 'まいった。芝居の剣などと言って、すまぬ。'], ['gonbei', 'これは拙者の、とっておきだ。持っていけ。'], [null, '技「二の太刀」を教わった。続けて2回斬り、構えを2減らせる。']]); }, [['gonbei', 'そこまで。役者どの、無理をするな。'], [0, '……足がすべっただけだ。']]); }
async function iwamaru() {
  if (!d.f.iwa) { d.f.iwa = 1; await lines([['iwamaru', '止まれ。今夜は、この木戸はだれも通さん。'], [0, '面を盗んだやつが、この先へ逃げた。どけ。'], ['iwamaru', 'ならん。役目だからな。……ぐう。'], [0, '今の音は何だ。'], ['iwamaru', '何でもない。力ずくで通るか、あきらめるかだ。']]); showGoal(); save(); } else await say('iwamaru', '何度来ても通さん。……ぐう。');
  if (d.bag.dango && await ask(0, '(岩丸の腹が鳴っている。力だんごを渡そうか)', ['渡す', 'やめておく']) === 0) { d.bag.dango--; d.f.gate = 1; await lines([['iwamaru', 'こ、これは、お福の力だんご! ……いや、おれは役目の最中で。'], [0, 'おれは何も見ていない。お前も、何も見ていない。'], ['iwamaru', '……うむ。月がきれいだな。おれは月を見ている。']]); snd('creak'); refresh(); toast('木戸が開いた'); save(); }
}
async function iwaDuel() { d.f.iwa = 1; await say('iwamaru', 'ほう、力ずくか。よかろう。おれの山くずし、受けてみよ。'); await duel('iwamaru', async () => { d.f.iwaWin = 1; const was = d.f.gate; d.f.gate = 1; await lines([['iwamaru', 'ぬう、月明かりのような太刀筋……。見事だ。'], ['iwamaru', was ? 'また腕をみがいておく。' : '約束だ、通れ。この先は妖怪が出る。気をつけてな。']]); if (!was) { snd('creak'); refresh(); toast('木戸が開いた'); } }, [['iwamaru', '軽い。もっと腰を入れて来い。'], [0, '……今日は、刀の機嫌が悪い。'], ['iwamaru', '言っておくが、だんごでも持ってくれば……いや、何でもない。']]); }
async function nihakobi() { await lines([['kyaku2', 'しっ。蔵から出てきた面の化け物に見つかる。'], ['kyaku2', 'あいつは顔をつけ替えるんだ。怒った面は刀、泣いた面は光をいやがってた。'], ...(d.f.nimotsu ? [] : [['kyaku2', 'あんた、蔵へ行くのか。これ、食っていきな。']])]); if (!d.f.nimotsu) { d.f.nimotsu = 1; take('onigiri', 2); snd('item'); toast('おにぎりを2個もらった'); save(); } }
async function amano() {
  await lines([['amano', 'けけけ。来るな来るな。つまり、よく来たな。'], [0, 'お前が面を盗んだのか。'], ['amano', 'ちがうちがう。盗んだのは、黒足袋の連中さ。おれは、面を運ぶ道を教えただけ。'], ['amano', 'あの面を見せたら、蔵の面がみんな起きちまった。人に忘れられた面が、人の顔をほしがってなあ。'], [0, '……そこをどけ。'], ['amano', 'お前、さっきから刀をにぎる手がふるえてるぞ。こわいんだろ。けけけ!'], [0, 'だまれ。ふるえてなどいない!']]);
  const r = await battle(['amano'], { bg: 'kura', stay: true }); if (r !== 'win') { rest(); Field.hero.x = Field.area.home; save(); return say(0, '……まだだ。あんな小鬼に、笑われたままでいられるか。'); }
  d.f.amano = 1; await lines([['amano', 'いててて。もういい、もういい。つまり、もうごめんだ。'], ['amano', '黒足袋なら、面を抱えて京の北へ行っちまったよ。ここに面はない。けけ、むだ足だ。'], [0, '……ないのか。ここに。'], [0, '(それでも、お染たちの顔は、この奥にある)']]); refresh(); save();
}
async function boss() {
  if (!d.f.met) { d.f.met = 1; await lines([['menrei', 'われらは、面。笑う役も、泣く役も、みな、われらがつとめた。'], ['menrei2', '人は舞台がはねれば、われらを棚に置き、忘れる。'], ['menrei1', 'ならば、人の顔をもらう。忘れられるつらさを、思い知れ!'], [0, 'その顔は、あいつらが生きてきた顔だ。返してもらう。'], ['menrei3', 'おまえも面の役者。面がなければ、だれでもない。ははは!']]); } else await say('menrei', 'また来たか。面のない役者よ。');
  const r = await battle(['menrei'], { bg: 'kura', bgm: 'boss6', stay: true, story: sugao, foe: { calm: true } }); if (r !== 'win') { d.ougi = false; rest(); Field.hero.x = 790; save(); return lines([[0, '……強い。面が替わるたび、いやがる攻撃も変わる。'], [0, '怒りには刀、悲しみには光。よし、もう一度だ。']]); }
  d.f.boss = 1; Bgm.play('mono'); await lines([['menrei', '……あたたかい。だれのまねでもない舞を、久しぶりに見た。'], [0, 'おれも、初めて舞った。'], ['menrei2', '忘れられて、さびしかった。それだけであった。'], [0, '年に一度、蔵を開けて虫ぼしをする。その日はおれが、お前たちをつけて舞おう。'], ['menrei3', 'ははは。約束だぞ、面のない役者。'], ['menrei', '黒足袋を追うなら、気をつけよ。あの者らの主は、人の大事な物をうばい、その人になりすます。'], [null, '面たちは、静かに棚へ帰っていった。']]);
  rest(); save(); await fade(true); Field.hero.x = 60; d.area = 'tori'; Field.enter(AREAS.tori(), 1120, -1); Bgm.play('stage9'); showGoal(); save(); await fade(false); await say(0, '夜が明ける。……師匠に、話さなければ。');
}
// 戦いの途中で、素顔の舞に目ざめる
async function sugao(S) {
  const c = Scene.cats[0]; await Scene.dim(.8); Bgm.play(null); await lines([['menrei3', 'ははは! 面はどうした、面は! おまえの舞は、面の舞。おまえは、だれだ!'], [0, '……おれは。'], [0, '面の番を頼まれていたのは、おれだ。なのに、稽古に夢中で、目をはなした。'], [0, 'それを、だれにも言えなかった。失敗したと、知られるのがこわかった。'], ['shisho', '(お前の舞は見事じゃ。だが世阿弥、だれの顔で舞うておる)'], [0, 'こわがりで、見えっぱりで、負けるのが大きらいだ。……それが、おれの顔だ!']]);
  S.awaken(S.cats[0]); d.ougi = true; Scene.flash(1); snd('kiFull'); c.arm = 'up'; c.at = 60; Scene.add(90, (u, t) => hanafubuki(Scene.g, t + 40, 40, Math.min(1, (1 - u) * 4))); Scene.text('素顔の舞', 192, 110, { size: 30, c: ['#fff6c0', '#ffb030'], o: '#5a1410', len: 90, pop: true }); await RPG.W(70); await lines([[null, '奥義「乱れ舞」が使えるようになった。気が満ち、体力が戻った。']]); await Scene.dim(0); Bgm.play('boss8');
}
async function opening() {
  Talk.hold(); try { d = fresh(); $('#title').hidden = true; $('#fade').classList.add('on'); Field.enter(AREAS.gaku(), 150, 1); Field.open(); showGoal(); Bgm.play('mono'); await card('第一章', '世阿弥'); await card('面のない舞台', '京の芝居町、大舞台の前の夜'); await fade(false);
    await lines([['shisho', '世阿弥。明日は、いよいよ大舞台じゃな。'], [0, 'ええ。この「月の面」をつけて舞えば、京の猫はみな、おれに見とれます。'], ['shisho', '面をつけて、か。お前の舞は見事じゃ。だが、だれの顔で舞うておる。'], [0, '……? 師匠から受け継いだ、月の面の顔です。'], ['shisho', 'ふむ。……さて、その面は、どこにあるのかな。']]);
    Field.hero.dir = 1; snd('slam'); Scene.shake(6); await lines([[0, '何を言うんです。面なら、そこの棚に……。'], [0, '……ない。'], [null, '棚の、いちばん良い場所だけが、ぽっかりと空いていた。']]); d.f.start = 1; refresh(); Field.hero.x = 170; snd('creak');
    await lines([['kotetsu', 'た、大変です! お染姉さんが、自分の顔を思い出せないって!'], ['kotetsu', 'ほかの役者さんも、みんな顔がのっぺりして……。床に、黒い足あとがあります!'], [0, '(夕方、面の番をしていたのは……おれだ。稽古に出て、ここを空けた)'], ['shisho', '世阿弥。何か、知っておるのか。'], [0, '……いえ。何も。おれが行って、取り戻してきます。明日の幕が上がる前に。']]); save();
    toast('押した所へ歩く。近くの猫には話しかけられる'); } finally { Talk.free(); }
}
async function ending() {
  Talk.hold(); try {
    await lines([['shisho', '戻ったか。町の者の顔も、戻ったようじゃな。'], [0, '面は、取り返せませんでした。黒足袋という一味が、京の北へ持ち去ったと。'], ['shisho', 'そうか。']]);
    if (await ask('shisho', 'ほかに、言うことはあるか。', ['正直に話す', 'だまっている']) === 1) await lines([[0, '……いえ、何も。'], ['shisho', '顔に書いてあるぞ。お前の、その顔にな。'], [0, '…………。']]);
    await lines([[0, '面の番をしていたのは、おれです。稽古に夢中で、ここを空けました。'], [0, '言えませんでした。失敗したと知られるのが、こわかった。申しわけ、ありません。'], ['shisho', 'うむ。知っておったよ。'], [0, 'え。'], ['shisho', '稽古場の床が鳴っておったからの。わしが待っておったのは、面ではない。今の、その顔じゃ。'], ['shisho', 'さあ、客が待っておる。面はないが、どうする。'], [0, '……舞います。おれの顔で。']]);
    await fade(true); Bgm.play(null); await card('面のない舞台', '夜明けの月見座', 1800); d.area = 'gaku'; Field.enter(AREAS.butai(), 192, 1); $('#goal').textContent = ''; Bgm.play('asa8'); await fade(false); await Talk.sleep(700); await mai();
    await lines([['kyaku1', '日本一! いや、面があった時より、ずっといい!'], ['osome', '世阿弥ったら。笑うと、左の目だけ細くなるのね。わたしと同じ。'], [0, '……そうか。そんな顔を、していたのか。']]);
    await fade(true); Field.enter(AREAS.gaku(), 250, -1); $('#goal').textContent = ''; Bgm.play('mono'); await fade(false);
    await lines([['shisho', '行くのじゃな。'], [0, 'はい。月の面は、師匠が先代から受け継いだもの。必ず取り戻します。'], ['shisho', '急がんでもよい。面を見つけるころには、それがお前に要るかどうか、もうわかっておろう。'], ['kotetsu', '兄さん、黒足袋は絵や茶釜まで盗んでるって、うわさです。気をつけて!'], [0, '絵に、茶釜……。妙な盗人だ。よし、北へ向かう。'], [null, 'こうして世阿弥は、京の北へ旅立った。同じ夜、大事な物を盗まれた猫が、ほかにも三匹いた。']]);
    await fade(true); d.f.end = 1; save(); Bgm.play('roll'); const c = me(); await card('第一章 おわり', `世阿弥 ${c.lv}段　戦い ${d.n}回`, 3600); Field.shut(); home(); $('#fade').classList.remove('on');
  } finally { Talk.free(); }
}
// 素顔の舞。歩き、斬り、花吹雪の中で決める
async function mai() {
  const H = Field.hero, W = f => Scene.wait(f), walk = async (x, n) => { const x0 = H.x; H.dir = x > x0 ? 1 : -1; Field.pose = 'run'; await Scene.over(n, u => { H.x = lerp(x0, x, ease(u)); H.an += .22; }); Field.pose = null; }, cut = async (arm, at, n) => { Field.arm = arm; await Scene.over(n, u => { Field.at = Math.max(1, Math.round(at * (1 - u))); }); Field.arm = null; Field.at = 0; };
  let T0 = null; Field.over = (g, v, t) => { T0 ??= t; g.translate((v.w - VW) / 2, 0); hanafubuki(g, t - T0 + 30, 26, Math.min(1, (t - T0) / 60)); };
  snd('taiko'); await W(40); await walk(110, 70); await cut('up', 16, 46); snd('taiko'); await walk(270, 90); snd('slash'); await cut('slash', 17, 34); await walk(192, 50); H.dir = 1; snd('taiko'); await cut('up', 16, 60); for (let i = 0; i < 3; i++) { H.dir *= -1; snd('slash'); await cut('slash', 17, 20); } H.dir = 1; snd('taiko'); Field.arm = 'up'; Field.at = 5; Scene.flash(.8); await say(null, '顔をかくす物は、もう何もない。世阿弥は、世阿弥の顔で舞った。'); snd('win'); await W(50); Field.arm = null; Field.at = 0; Field.over = null;
}

/* ---------- はじめの画面 ---------- */
function home() { Field.shut(); app.classList.remove('fight'); $('#end').hidden = true; $('#title').hidden = false; const s = load(), on = s && s.f && s.f.start; $('#cont').hidden = !on; $('#cont').textContent = on && s.f.end ? '第一章のあとから' : 'つづきから'; const n = $('#new'); n.disabled = false; n.textContent = on ? 'はじめから' : '物語を始める'; n.classList.toggle('sub', !!on); (on ? $('#cont') : n).focus(); layout.mode = ''; Scene.setBg('machi'); Scene.reset([0], []); layout(); }
$('#new').onclick = async () => { if (!$('#cont').hidden && !$('#new').dataset.ok) { $('#new').dataset.ok = 1; $('#new').textContent = '記録を消して、はじめから始める'; return; } delete $('#new').dataset.ok; Snd.unlock(); await opening(); };
$('#cont').onclick = async () => { Snd.unlock(); d = load(); $('#title').hidden = true; if (!AREAS[d.area]) d.area = 'gaku'; Field.enter(AREAS[d.area](), d.x || 130); Field.open(); showGoal(); Bgm.play(Field.area.song); };
$('#home').onclick = () => { Bgm.play(null); home(); };
$('#bagB').onclick = async () => { if (Talk.busy() || Field.stop) return; snd('pick'); await Talk.bag(d, goal() || '物語は、ここまで'); save(); };
addEventListener('keydown', e => { if ((e.key === 'b' || e.key === 'B') && app.classList.contains('walk') && !Talk.busy()) $('#bagB').click(); });
RPG.ready.then(home); RPG.sho1 = { get d() { return d; }, set d(v) { d = v; }, go, AREAS, battle, save, refresh, home };
})();
