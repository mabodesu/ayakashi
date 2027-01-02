// 屯所: 四匹がそろったあとの、よりどころ。巻物の棚から、一話で終わる物語を選んで読む
// 巻を足す時は、makiN.js で RPG.tonsho.tsuika({ id, title, dai, areas, start, goal, e(結末の名), ... }) とし、終わりに owaru(結末の番号) を呼ぶ
(() => {
const { snd, Bgm, el } = RPG, { say, ask, lines, fade, card, toast } = Talk, { jimen } = Sho;
const san = () => { const s = Sho.ALL[5] && Sho.ALL[5].load(); return s && s.cats ? s : null; }, NA = ['まこと', 'ひなた', 'あした'], MAKI = [], yomi = () => MAKI.find(m => m.id === d.maki);
const K = Sho.make({ no: 6, key: 'ayakashi-rpg-tonsho', D: Maki, title: '屯所の棚', area0: 'tonsho', x0: 250, party: () => [0, 1, 2, 3], isho: () => false, areas: () => AREAS, goal: () => yomi() ? yomi().goal() : Object.keys(d.m).length ? '棚の巻物をひらく。読み返しても、ちがう道を選べる' : '棚の巻物を、ひらいてみる', opening: () => opening(), lost: '……まだだ。たのまれた仕事の、とちゅうだ。',
  fresh: () => { const s = san(), b = s ? s.bag : {}; return { cats: [0, 1, 2, 3].map(i => Maki.hiki(i, s)), chikai: s && s.chikai && s.chikai.length === 4 ? [...s.chikai] : Maki.CHIKAI.map(L => L[0].id), na: s && s.f.na || 0, mon: Math.max(220, Math.min(s ? s.mon : 0, 600)), bag: { onigiri: Math.max(4, b.onigiri || 0), ocha: Math.max(3, b.ocha || 0), dango: Math.max(2, b.dango || 0) }, area: 'tonsho', x: 250, e: [], m: {}, kokoro: [], kisetsu: 0, maki: null }; } });
K.sho = '巻物'; K.mae = 5; K.maeji = '一話ずつ読める、新撰組の仕事と、時空の旅人'; K.jotai = s => s.maki ? `「${(MAKI.find(m => m.id === s.maki) || {}).title || ''}」のとちゅう` : `読み終えた巻 ${Object.keys(s.m).length}　いまは${Maki.KISETSU[s.kisetsu % 4]}`;
const { d, save, rest, showGoal, go } = K, hanasu = fn => ({ n: '話す', fn }), na = () => NA[d.na] || NA[0], ki = () => d.kisetsu % 4;
K.na = na; K.notes = () => yomi() ? { h: '聞き集めた話', L: d.e.length ? d.e : [['まだ、何も', '聞いた話を、ここに書きとめる']] } : { h: '心得帖', L: d.kokoro.length ? d.kokoro.map(k => [`「${k.t}」`, k.s]) : [['まだ、白い', '巻を一つ読み終えると、心得が一つふえる']] };

/* ---------- 屯所 ---------- */
// 季節のけしき。夏はホタル、秋は落ち葉、冬は雪、春は花びら
const mau = (g, t, c, k) => { for (let i = 0; i < (k === 0 ? 12 : 26); i++) { const r = rng(i * 7 + 3), v = .25 + r() * .5, x = c - 30 + ((r() * 520 + t * (k ? v * .6 : .1) + Math.sin(t / 40 + i) * 14) % 520 + 520) % 520, y = k ? (r() * 230 + t * v) % 230 - 10 : 110 + r() * 70 + Math.sin(t / 50 + i * 2) * 12; if (!k) { glowAt(g, '#c0ff70', x, y, 8, .35 + .35 * Math.sin(t / 22 + i * 2)); continue; } g.save(); g.translate(x, y); g.rotate(t / 30 + i); ell(g, 0, 0, k === 2 ? 1.7 : 3.2, 1.7); fs(g, k === 1 ? ['#e88840', '#d84c38', '#e8b850'][i % 3] : k === 2 ? '#ffffff' : '#ffc8d8'); g.restore(); } };
const JI = [['#8c9478', '#5c6450', '#283430'], ['#b8806c', '#7c4c5c', '#341c40'], ['#dce0f4', '#98a0c8', '#444c7c'], ['#d0a8a0', '#94708c', '#4c3458']];
const AREAS = { tonsho: () => { Field.who = 0; Field.retsu = []; Field.tomo = null; Talk.NAMES.chibi = na(); const k = ki(), n = Object.keys(d.m).length; return { name: `新撰組 屯所　${Maki.KISETSU[k]}`, w: 1920, home: 250, song: 'asa8', back: ['yama', 'aki', 'machi', 'yoake'][k], tone: ['rgba(60,120,120,.06)', 'rgba(255,140,90,.07)', 'rgba(140,160,255,.1)', 'rgba(255,190,190,.07)'][k],
  paint(g, a, b) { hfence(g, 0, 70, 30, a, b); hfence(g, 560, 660, 32, a, b); teraE(g, 190, 1); makiE(g, 440, n); monE(g, 710, 1); jimen(g, a, b, JI[k], 5); }, live(g, t, c) { hataE(g, 520, t, 1); mau(g, t, c, k); },
  npcs: [{ id: 'z1', k: '1', x: 486, y: GY + 18, dir: -1, label: '雪舟', acts: () => [hanasu(() => say(1, n ? '……読み終えた巻は、ひもの色を、変えてある。また、ひらいてもいい。' : '……たのまれごとは、巻物にする。わたしが絵で、芭蕉が、言葉。'))] }, { id: 'z2', k: '2', x: 340, y: GY + 10, dir: -1, label: '利休', acts: () => [hanasu(() => say(2, ['暑い日こそ、熱いお茶でございます。', '新しいお茶の、季節でございます。', '雪の日のお客さまには、まず、お湯を。', '花の下の一服。……よい仕事のあとの、ごほうびでございますね。'][k]))] }, { id: 'z3', k: '3', x: 620, y: GY + 20, dir: -1, label: '芭蕉', acts: () => [hanasu(() => say(3, ['「ほたる火や たのまれごとの 数ほどに」。……多いなあ。', '「落葉はき はいたそばから たのみごと」。', '「雪の戸を たたく音なら すぐあける」。……これは、気に入ってる。', '「花ちるや 誠の旗は まだ散らず」。'][k]))] },
    { id: 'chibi', k: 'chibi', x: 140, y: GY + 20, h: 38, walk: 20, label: na(), acts: () => [hanasu(() => say('chibi', n ? '心得帖、読めるようになったんだ。……まだ、ひらがなだけ。' : '棚、おれもみがいたんだぞ。……いちばん下の段だけ。'))] }, { id: 'gonzo', k: 'gonzo', x: 390, y: GY + 20, z: 1.3, h: 60, dir: 1, label: '権蔵', acts: () => [hanasu(() => say('gonzo', ['棚は、おれが作った。……十年は、もつ。つまり、十年は、たのまれごとがあるってことだ。', '芋が、とれた。勝手口に、置いといた。……礼は、いらん。', '雪は、かいておいた。……戸の前だけは、あけとけ。だれか、来るからな。', 'くわが、刀より、手になじんできやがった。'][k]))] },
    { id: 'otake', k: 'otake', x: 590, y: GY + 8, dir: -1, label: '青物屋 お竹', acts: () => [{ n: '買い物', fn: async () => { await say('otake', '仕事の前だろ? 腹に入れる物を、持っていきな。'); await Talk.shop(d, Maki, '青物屋 お竹'); save(); } }, hanasu(() => say('otake', '村の連中、用もないのに、ここへ来たがるんだよ。……あたしもだけどさ。'))] }, ...MAKI.flatMap(m => d.m[m.id] && m.kyaku ? m.kyaku(d.m[m.id]) : [])],
  things: [{ id: 'tana', x: 440, y: GY + 4, h: 76, label: '巻物の棚', acts: () => [{ n: '巻物を選ぶ', duel: 1, fn: () => tana() }, { n: '時空の旅人', duel: 1, fn: () => tana(1) }] }, { id: 'tokifune', x: 72, y: GY + 10, h: 74, label: '時の舟', draw: (g, t) => { ell(g, 0, 7, 72, 11); fs(g, '#5c8cb8', 'rgba(30,40,70,.8)', 1.6); tokifune24(g, 0, t, 1, 2); }, acts: () => [{ n: '時空の旅人', duel: 1, fn: () => tana(1) }] }, { id: 'kokoroe', x: 250, y: GY + 4, h: 84, label: 'お堂', acts: () => [{ n: '心得帖を読む', fn: kokoroe }, { n: 'ひと休みする', fn: async () => { await fade(true); rest(); await Talk.sleep(300); await fade(false); toast('みんなの体力と技力が戻った'); save(); } }] }],
  right: async () => { Field.hero.x -= 16; await say(0, '(出かける前に、棚の巻物を、ひらいておこう)'); } }; } };
async function kokoroe() { if (!d.kokoro.length) return lines([[null, 'まっ白な帳面だ。表紙に「心得帖」と、四匹の字で、一字ずつ書いてある。一匹分、字が足りないので、最後に、小さな足あとが押してある。']]); return Talk.sheet('心得帖', () => { const R = el('div', 'cols'); for (const k of d.kokoro) R.append(Talk.col(k.t, [Talk.li(k.s, ''), Talk.li('もとになった、本当の話', k.moto)])); return R; }); }
// 巻物の棚と、時の舟(時空の旅人)。読んでいない巻、読み終えた巻、次に届く巻。toki: 1 の巻は、時空の旅人
async function tana(toki) {
  let to = null; await Talk.sheet(toki ? '時空の旅人' : '巻物の棚', (draw, shut) => { const R = el('div', 'cols'); R.append(Talk.col(toki ? 'ひらける旅' : 'ひらける巻', MAKI.filter(m => !m.toki === !toki).map(m => { const q = d.m[m.id]; return Talk.li(`「${m.title}」`, `${m.dai}。${q ? `読み終えた。見た結末 ${q.es.length}/${m.owari.length}` : `まだ読んでいない。${m.jikan}`}`, q ? '読み返す' : 'ひらく', false, () => { to = m; shut(); }); })), toki ? Talk.col('これから届く旅', [Talk.li(`「${Maki.TSUGI.title}」`, `${Maki.TSUGI.dai}。……まだ、舟が、動かない`)]) : Talk.col('時をこえる話', [Talk.li('時空の旅人', '歴史の、名高い出来事へ。……庭の池に、時の舟が来ている', 'ひらく', false, () => { to = 'toki'; shut(); })])); return R; });
  if (to === 'toki') return tana(1); if (!to) return; if (d.m[to.id] && await ask(null, `「${to.title}」を、はじめから読み返す。段や道具は、そのまま。季節は進まない。`, ['読み返す', 'やめておく'])) return;
  Talk.hold(); try { d.maki = to.id; d.f = { start: 1 }; d.e = []; rest(); await to.start(); } finally { Talk.free(); }
}
async function opening() {
  d.f.start = 1; Bgm.play('asa8'); save(); await card('新撰組 屯所', 'たのまれごとは、巻物になる'); await fade(false);
  await lines([[null, '壬生の寺に、赤い旗が立って、ひと月。門の前には、毎朝、だれかが立つようになった。'], ['gonzo', 'ほらよ。たのまれた物だ。……まがってねえかは、聞くな。'], [1, '……棚。まがってない。'], [2, 'どなたのお困りごとも、忘れぬように。一つの仕事を、一つの巻物に、いたしましょう。'], [3, '雪舟が絵をかいて、おれが言葉を書く。で、最後に、世阿弥が一行、心得をしめる!'], [0, '……なぜ、おれだ。'], ['chibi', '世阿弥の話、いちばん短いから!'], [null, '棚には、もう、一本目が置いてあった。ひもに、ひとつぶの米が、むすびつけてある。']]); save();
}
/* ---------- 巻のはじめと終わり ---------- */
K.tsuika = m => { MAKI.push(m); Object.assign(AREAS, m.areas); };
// 場所を、暗いままで切りかえる
K.AREA = (a, x, dir = 1) => { d.area = a; Field.enter(AREAS[a](), x, dir); showGoal(); Bgm.play(Field.area.song); save(); };
// 巻をとちゅうで閉じる
K.tojiru = async () => { Field.hero.x += 18; if (await ask(null, '巻物を閉じて、屯所へ帰る? この巻は、次にひらいた時、はじめからになる。', ['まだ、ここにいる', '閉じて帰る'])) { d.maki = null; d.f = { start: 1 }; d.e = []; await go('tonsho', 400); } };
// 巻を読み終える。e は結末の番号。はじめて読み終えた時だけ、心得がふえて、季節がめぐる
K.owaru = async (e, kokoro, ato) => {
  const m = yomi(), q = d.m[m.id] || { n: 0, es: [] }, hajime = !q.n; Talk.hold(); try {
    Bgm.play('roll'); await fade(true); const f = { ...d.f }; delete f.start; d.m[m.id] = { n: q.n + 1, e, es: [...new Set([...q.es, e])].sort(), f }; if (hajime) { d.kokoro.push(kokoro); d.kisetsu++; } d.maki = null; d.f = { start: 1 }; const n = d.e.length; d.e = []; rest(); d.area = 'tonsho'; d.x = 400; save();
    await card(`「${m.title}」おわり`, `${m.owari[e]}　聞き集めた話 ${n}/${m.hanashi}　見た結末 ${d.m[m.id].es.length}/${m.owari.length}`, 3600); K.AREA('tonsho', 300); await fade(false); await ato(hajime);
    await lines([[null, `世阿弥が筆をとり、巻物の終わりに、一行、書いた。`], [0, `「${kokoro.s}」`]]); if (hajime) { snd('save'); toast('心得帖に、一つ書きとめた'); await say(null, `季節がめぐり、屯所は${Maki.KISETSU[ki()]}になった。心得帖には、この巻のもとになった、本当にあった話も書いてある。`); } const yo = MAKI.find(x => !d.m[x.id] && !x.toki === !m.toki) || MAKI.find(x => !d.m[x.id]); await say(null, yo ? yo.toki ? `池の時の舟が、行き先を見つけたようだ。時空の旅人「${yo.title}」。` : `棚には、まだ読んでいない巻物がある。「${yo.title}」。` : `時の舟に、つぎの行き先が、うかんだ。「${Maki.TSUGI.title}」。……まだ、舟が、動かない。`); save();
  } finally { Talk.free(); }
};
const tsuzuki = K.resume; K.resume = () => { tsuzuki(); const m = yomi(); if (m && m.tsuzuki) m.tsuzuki(); };
RPG.tonsho = K;
})();
