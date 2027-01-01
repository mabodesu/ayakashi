// 第一章「言葉さらい」: 場所の絵、宿場の猫、町での行動「道づれ」、出来事。数字は sho4_data.js、どの章でも使う部分は kyoutsu.js
(() => {
const { $, snd, Bgm } = RPG, { say, ask, lines, fade, card, toast } = Talk, { jimen, akari, yuka, ashi } = Sho, PI_ = Math.PI;
Object.assign(CRY, { kamaiIn: () => { Snd.noise(1, 900, 3400, .3); Snd.tone(900, 1500, .6, 'sine', .15); }, kamaiGo: () => { Snd.noise(.25, 3400, 1200, .3); Snd.tone(1300, 1800, .12, 'triangle', .2); }, kamaiHit: () => Snd.tone(1700, 1000, .14, 'triangle', .3), kamaiGrowl: () => { Snd.noise(.9, 500, 3800, .3); Snd.tone(300, 620, .8, 'triangle', .2); }, kamaiBreath: () => Snd.noise(.9, 3600, 600, .35), kamaiStun: () => Snd.tone(1500, 500, .5, 'triangle', .3), kamaiDie: () => { Snd.noise(1.4, 2600, 300, .25); Snd.tone(900, 1300, 1, 'sine', .2); }, karasuGo: () => { Snd.tone(520, 380, .16, 'sawtooth', .2); Snd.tone(500, 360, .2, 'sawtooth', .2, .2); }, karasuHit: () => Snd.tone(640, 360, .14, 'sawtooth', .2), raijuGrowl: () => { Snd.tone(90, 60, .5, 'sawtooth', .35); Snd.noise(.4, 400, 1800, .2); }, nobusumaGo: () => Snd.noise(.3, 500, 1400, .2), furariGo: () => Snd.noise(.4, 300, 2000, .25) });

const NAMAE = ['そよ', 'はやて'], na = () => NAMAE[d.f.na || 0], naN = () => { Talk.NAMES.kamaiyasu = na(); };
const goal = () => { const f = d.f; return f.end ? '京へ向かう(つづきは、次の章で)' : f.boss ? '風待屋で待っている、お菊とお鈴に話す' : f.nowa ? '峠の頂で、風が鳴いている' : f.touge ? '風の峠を、頂まで登る' : f.gate ? '街道を東へ。つむじ風は、峠の方へ行った' : f.seki ? '関守の鉄斎に、通してもらう。手合わせするか、家族を道づれに' : f.start ? '宿場を東へ。「道づれにさそう」と、いっしょに来てくれる' : ''; };
const K = Sho.make({ no: 3, key: 'ayakashi-rpg-sho4', D: Sho4, title: '言葉さらい', area0: 'yado', x0: 150, fresh: () => ({ mon: 40, bag: { onigiri: 3, ocha: 1 }, area: 'yado', x: 150, e: [], tsure: null }), areas: () => AREAS, goal: () => goal(), opening: () => opening(), lost: 'おっと、休憩、休憩。道は、にげやしないさ。', tsure: () => Sho4.tsure(d.tsure, d.f['o_' + d.tsure]),
  tomo: { k: () => d.tsure || null, acts: () => d.tsure ? [{ n: `${Sho4.TSURE[d.tsure].name}と話す`, fn: michi }] : [], draw: (g, L, m, t) => { if (d.tsure !== 'gohei' || Field.area.sky === false) return; L.push([m.y - 2, () => { g.save(); g.translate(m.x - m.dir * 32, m.y - 2 - (m.leg === 'run' ? Math.abs(Math.sin(t * .25)) * 2 : 0)); g.fillStyle = 'rgba(10,6,30,.4)'; ell(g, 2, .5, 26, 4); g.fill(); g.scale(m.dir * .96, .96); umaHD(g, t); g.restore(); }]); } },
  async arrive(a) { naN(); const L = { shuku: [[3, 'やあ、みんな、おはよう! ……あれ。だれも、返事をしないな。'], [3, '(言葉をなくして、困っている猫ばかりだ。……いっしょに歩けば、何か思い出すかもしれないぞ)']], kaido: [[3, 'おお、すすきの海だ! ここで一句。……一句。……ええと。'], [3, '……こまったな。「きれいだ」しか、出てこない。']], touge: [[3, '風が、しゃべってる。……いや。だれかの言葉が、風に混じってるんだ。'], [3, '「ただいま」「おはよう」「またあした」……。ぜんぶ、宿場からさらわれた言葉だ。']] }[a]; if (L && !d.f[a]) { d.f[a] = 1; showGoal(); await lines(L); save(); } } });
const { d, me, save, rest, showGoal, take, grow, battle, wild, foes, duel, yasumu, hako, go, refresh, home } = K;
K.notes = () => ({ h: `道づれ帳(${d.e.length}人)　今の道づれ: ${d.tsure ? Sho4.TSURE[d.tsure].name : 'なし'}`, L: d.e.length ? d.e : [['まだ、だれも', '道づれといっしょに、その人の言葉が落ちている所へ行くと、書きとめる']] });
const hanasu = fn => ({ n: '話す', fn }), omou = id => d.f['o_' + id], tomoda = id => d.tsure === id;

/* ---------- 道づれ ---------- 一匹だけ、いっしょに歩いてもらえる。お地蔵さまの前なら、知り合いを呼んで入れかわれる */
const SASOU = {
  okiku: [[3, 'お菊さん、いっしょに歩かないか。部屋で考えるより、足で考えるほうが、早いよ。'], ['okiku', 'そんな、宿をあけるわけには。……いいえ。行きます。母親が、娘の名を呼べないなんて、いやですから。']],
  hayata: [[3, '早太、走る先が分からないなら、おれと歩こう。'], ['hayata', '歩く!? おれが!? ……へへ、そういや、歩いたことなんて、なかったな。']],
  gohei: [[3, '五平さん、馬もいっしょに、峠まで行かないか。'], ['gohei', 'こいつが動けばなあ。……おや。あんたが歩くと、ついていくぞ。足音が、歌みてえだからかのう。']],
  osuzu: [[3, 'お鈴ちゃん。その鈴、いい音だな。……道づれに、なってくれるかい。'], ['osuzu', 'うん! お母ちゃん、いい?'], ['okiku', '芭蕉さんから、はなれないこと。戦いになったら、木のうしろにかくれること。……お約束よ。'], [3, '約束は、おれも守る。日がくれる前に、必ず返すよ。']]
};
async function tsureru(id, quiet) { const old = d.tsure; if (!quiet) await lines(SASOU[id]); d.tsure = id; d.f['j_' + id] = 1; refresh(); snd('kiFull'); const t = Sho4.tsure(id, omou(id)); toast(`${t.name}が道づれになった${old && old !== id ? `(${Sho4.TSURE[old].name}は、もどった)` : ''}`); if (!d.f.oshie) { d.f.oshie = 1; await say(null, `戦いで「道づれ」を選ぶと、一度だけ助けてくれる。${t.name}の「${t.waza}」は、${t.note}。`); } save(); }
const sasou = id => tomoda(id) ? [] : [{ n: '道づれにさそう', duel: 1, fn: () => tsureru(id, d.f['j_' + id]) }];
async function yobu() { const L = Object.keys(SASOU).filter(k => d.f['j_' + k] && k !== d.tsure); const k = await ask(3, '(ふりむいて、だれを呼ぼうか)', [...L.map(i => Sho4.TSURE[i].name), 'このままでいい']); if (k < L.length) await tsureru(L[k], true); }
const jizoS = (id, x) => { const o = yasumu(id), a = o.acts; return { ...o, x, y: GY + 4, acts: () => [...a(), ...(!d.f.boss && Object.keys(SASOU).some(k => d.f['j_' + k] && k !== d.tsure) ? [{ n: '道づれを呼ぶ', fn: yobu }] : [])] }; };
// 道づれが、歩きながら話すこと。場所ごとにちがう
const MICHI = {
  okiku: { yado: 'この宿は、母から継いだんです。……母がつけてくれた私の名は、覚えているのに。', shuku: 'あの子が生まれた朝、お地蔵さまに、お礼まいりに行ったんです。街道の先の、鈴のお堂へ。', kaido: 'このすすき。……おぶって、歩いた道です。あの子、あの音が鳴ると、泣きやんで。……あの音、って、何でしたっけ。', touge: '芭蕉さんは、どうして、一つの宿に一晩だけなんです? ……ふふ。逃げているみたいですよ。' },
  hayata: { yado: '宿の中は、せまくて、走れねえ!', shuku: 'この文箱の文、あて名の字が、すっぽり消えちまった。おれ、どこへ走ればいいんだ?', kaido: '街道の道しるべが見えりゃ、体が思い出すんだけどなあ。右か、左か。', touge: 'おれ、人の「ただいま」を、何百も運んだ。自分のは……あれ、いつ言ったっけ。' },
  gohei: { yado: '馬は、外で待っとるよ。', shuku: '馬子唄の出だしが、出てこんのじゃ。こいつは、わしの唄がないと、坂を登らん。', kaido: '峠に、大きな松がある。わしの師匠は、あの松に唄を習うた、と言うとった。', touge: 'しっ。……聞こえんか。松が、何か、うなっとる。' },
  osuzu: { yado: 'お母ちゃん、わたしのこと、「あなた」って呼ぶの。……ちゃんと、分かってるよ。忘れちゃっただけだもん。', shuku: 'お父ちゃんは、関所にいるの。わたし、夕方になると、まどのところで待ってて、言うの。……なんて言うんだっけ。', kaido: 'ちりん、ちりん。ねえ、芭蕉さん。芭蕉さんのおうちにも、まどがある?', touge: 'こわくないよ。だって、夕方には帰るんだもん。芭蕉さんは、こわくない? 帰るとこ、ないのに。' }
};
const MICHI2 = { okiku: 'お鈴、お鈴、お鈴。……ふふ。何べん呼んでも、いいものですね。', hayata: 'おっかあの文、もう三べん読んだ。走るたび、ふところで、かさかさいうんだ。', gohei: 'はいよう、ほうほう。……ほれ、こいつも、上きげんじゃ。', osuzu: 'おかえり、おかえり! ……いっぱい、練習しとくの。' };
const michi = () => { const id = d.tsure; return omou(id) ? say(id, MICHI2[id]) : say(id, MICHI[id][d.area]); };
// その人の言葉が落ちている所。合う道づれがいれば、思い出せる
async function omoidasu(id, L, memo, extra) { await lines(L); d.f['o_' + id] = 1; d.e.push([Sho4.TSURE[id].name, memo]); snd('item'); Scene.flash(.3); toast(`${Sho4.TSURE[id].name}が、言葉を思い出した。助けも強くなった`); if (extra) await extra(); await grow(8); refresh(); save(); }
const haE = (g, t, x, y, s) => { const q = Math.sin(t / 26); g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, '#fff0b0', x, y + q * 4, 20, .6); g.restore(); kotohaE(g, x + Math.sin(t / 40) * 5, y + q * 4, q * .5, s, 1.35); };

/* ---------- 場所 ---------- */
const aki = { back: 'aki', tone: 'rgba(90,30,60,.08)' }, tsuchi = (g, a, b, sd) => { jimen(g, a, b, ['#b08c6c', '#7c5c58', '#38283c'], sd); const r = rng(sd + 3); for (let i = 0; i < 130; i++) { const x = r() * 1320, y = GY + 3 + r() * 28, k = r() * 3 | 0, q = r() * 3; if (x < a - 6 || x > b + 6) continue; g.save(); g.translate(x, y); g.rotate(q); ell(g, 0, 0, 2.6, 1.1); fs(g, ['#e0643c', '#f0a840', '#b83c38'][k]); g.restore(); } };
const nari = (g, a, b, L) => { for (const [f, x, m, ...o] of L) if (x < b + m && x + m > a) f(g, x, ...o); };
const AREAS = {
  yado: () => ({ name: '宿屋「風待屋」', w: 400, home: 150, sky: false, song: 'mono',
    paint(g, a, b) { const r = rng(21), I = '#1c1018'; g.fillStyle = grad(g, 0, 0, 0, GY, '#a88c70', '#8c6c58', '#5c4444'); g.fillRect(0, 0, 400, GY); for (let i = 0; i < 160; i++) { const x = r() * 400, y = r() * GY; fude(g, [[x, y], [x + 3, y + .6], [x + 6, y]], .7, i % 2 ? 'rgba(255,236,200,.15)' : 'rgba(40,20,20,.2)', .3, .3, 2); } g.fillStyle = grad(g, 0, 0, 0, 74, 'rgba(24,8,20,.85)', 'rgba(24,8,20,0)'); g.fillRect(0, 0, 400, 74); hwood(g, 0, 32, 400, 9, '#8c6044', '#4c3028', r, 60); g.strokeStyle = I; g.lineWidth = 1; g.strokeRect(-2, 32, 404, 9);
      hshoji(g, 24, 62, 92, 74, 6); g.strokeRect(24, 62, 92, 74); for (const [x, s] of [[136, '風待屋'], [156, '御宿']]) { g.fillStyle = '#f4e4bc'; g.fillRect(x, 58, 14, 50); g.strokeRect(x, 58, 14, 50); [...s].forEach((c, i) => ht(g, c, x + 7, 62 + i * 14, { a: .5, size: 11, c: '#3c2028', o: '#f4e4bc' })); }
      hwood(g, 196, GY - 40, 92, 41, '#a87850', '#5c3c30', r, 30); g.strokeRect(196, GY - 40, 92, 41); hwood(g, 190, GY - 46, 104, 7, '#c89468', '#7c5038', r, 50); g.strokeRect(190, GY - 46, 104, 7); g.fillStyle = '#fff4dc'; g.fillRect(206, GY - 51, 22, 5); g.strokeRect(206, GY - 51, 22, 5); for (let i = 0; i < 3; i++) { ell(g, 246 + i * 13, GY - 49, 5, 3.4); fs(g, ['#6c90b8', '#c87c5c', '#8cac78'][i], I, .7); } // 帳場
      hwood(g, 316, 41, 8, GY - 41, '#9c6c48', '#54382c', r, 8); g.strokeRect(316, 41, 8, GY - 41); g.fillStyle = grad(g, 0, 62, 0, GY, '#e0a090', '#a87078'); g.fillRect(334, 62, 56, GY - 62); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#a84c38' : '#b85c44'; g.fillRect(334 + i * 14, 56, 13.4, 46); } ht(g, '風待屋', 362, 68, { a: .5, size: 13, c: '#fff6dc', o: '#5c1c1c' }); hwood(g, 328, 50, 68, 7, '#8c6044', '#4c3028', r, 40); g.strokeRect(328, 50, 68, 7);
      hlantern(g, 184, 50); hlantern(g, 306, 50); glowAt(g, '#ffb050', 180, 96, 150, .3); yuka(g, a, b, '#a87c58', '#4c3030'); akari(g, 184, 0, 60); akari(g, 306, 0, 60); },
    npcs: [{ id: 'okiku', k: 'okiku', x: 240, y: GY + 9, dir: -1, label: 'お菊', when: () => !tomoda('okiku') && d.f.start, acts: () => [hanasu(okiku), ...(d.f.boss ? [] : sasou('okiku'))] }, { id: 'osuzu', k: 'osuzu', x: 286, y: GY + 16, dir: -1, h: 38, label: 'お鈴', when: () => !tomoda('osuzu') && d.f.start, acts: () => [hanasu(osuzu), ...(d.f.boss ? [] : sasou('osuzu'))] }],
    things: [{ id: 'mado', x: 70, y: GY + 4, h: 60, label: '窓', acts: () => d.f.start ? [{ n: '見る', fn: () => lines([[3, '窓のところに、小さな踏み台がある。'], [3, d.f.boss ? '(お鈴ちゃんは毎日ここで、おやじさんを待ってるんだ。……おれの里にも、こんな窓があったな)' : '(だれかが毎日、ここに立って、外を見ているみたいだ)']]) }] : [] }, { id: 'out', x: 372, y: GY + 4, h: 60, label: '宿場へ', acts: () => d.f.start ? [{ n: '外へ出る', fn: () => go('shuku', 50) }] : [] }], right: d.f.start ? () => go('shuku', 50) : null }),

  shuku: () => ({ name: '風待宿', w: 1240, home: 50, song: 'stage14', ...aki,
    paint(g, a, b) { nari(g, a, b, [[(g, x) => hhouse(g, [x, 118, null, '宿', 1]), -12, 130], [(g, x) => hhouse(g, [x, 120, null, '旅', 0]), 176, 130], [(g, x) => hhouse(g, [x, 112, null, '飛', 2]), 392, 130], [(g, x) => hhut(g, x, 92, 7), 600, 100], [(g, x) => hhouse(g, [x, 116, null, '語', 1]), 790, 130], [(g, x) => koyoE(g, x, GY + 2, 1.5, 1, 4), 340, 50], [(g, x) => koyoE(g, x, GY + 2, 1.7, 0, 7), 744, 50], [(g, x) => koyoE(g, x, GY + 2, 1.5, 2, 9), 940, 50], [(g, x) => tawaraE(g, x, GY + 2, 2), 530, 60]]); for (const [p, q] of [[120, 170], [706, 780], [974, 1062], [1186, 1240]]) hfence(g, p, q, 22, a, b); if (1040 < b + 30 && 1220 > a - 30) sekishoE(g, 1068, d.f.gate);
      tsuchi(g, a, b, 70); for (const x of [90, 290, 500, 880]) akari(g, x); },
    live(g, t) { if (!omou('osuzu') && !d.f.boss) haE(g, t, 1046, 122, 'お'); if (!tomoda('gohei')) { g.save(); g.translate(690, GY + 5); g.scale(-.96, .96); umaHD(g, t); g.restore(); } },
    wall: () => d.f.gate ? 1e9 : 1092, npcs: [
      { id: 'senkichi', k: 'senkichi', x: 236, y: GY + 7, dir: -1, label: '旅具屋 千吉', acts: () => [{ n: '買い物', fn: async () => { await say('senkichi', d.f.boss ? '「いらっしゃい」! ……へへ、この言葉が、いちばん出したかったんだ。' : 'ええと、ほら、あれだよ、あれ。……客が来たら言うやつ。まあいい、見てってくれ!'); await Talk.shop(d, Sho4, '旅具屋'); save(); } }, hanasu(() => say('senkichi', d.f.boss ? '京へ行くのかい。わらじは、かかとから減る。帰りの分も、一足持っていきな。' : '夜中に、ごうっと、ひどい風さ。朝になったら、品物の名前が、半分言えねえ。これは、ほら、「頭にかぶる、丸いの」だ。'))] },
      { id: 'hayata', k: 'hayata', x: 452, y: GY + 10, dir: 1, label: '飛脚 早太', when: () => !tomoda('hayata'), acts: () => [hanasu(hayata), ...(d.f.boss ? [] : sasou('hayata'))] },
      { id: 'gohei', k: 'gohei', x: 644, y: GY + 9, dir: 1, label: '馬子 五平', when: () => !tomoda('gohei'), acts: () => [hanasu(gohei), ...(d.f.boss ? [] : sasou('gohei'))] },
      { id: 'ochiyo', k: 'ochiyo', x: 852, y: GY + 8, dir: -1, label: '語り部 お千代', acts: () => [hanasu(ochiyo)] },
      { id: 'sekimori', k: 'sekimori', x: d.f.gate ? 1162 : 1112, y: GY + 13, dir: -1, z: 1.26, h: 60, label: '関守 鉄斎', acts: () => d.f.gate ? [hanasu(() => say('sekimori', d.f.boss ? '今日は、早く帰る。……娘が、窓で待っているのでな。' : '峠は荒れている。無理をするな。……帰ってこい。')), ...kazoku(1)] : [hanasu(sekimori), ...kazoku(0), { n: '手合わせ', duel: 1, fn: sekiTa }] }],
    things: [{ id: 'mise', x: 40, y: GY + 3, h: 60, label: '風待屋', acts: () => [{ n: '宿へ入る', fn: () => go('yado', 346, -1) }] }, jizoS('jizo1', 950)],
    left: () => go('yado', 346, -1), right: d.f.gate ? () => go('kaido', 40) : null }),

  kaido: () => ({ name: 'すすきの街道', w: 1300, home: 40, song: 'stage9', ...aki,
    paint(g, a, b) { const r = rng(15); for (let i = 0; i < 34; i++) { const x = 20 + i * 38 + r() * 18, s = 24 + r() * 20; if (x < b + 40 && x + 40 > a) susukiE(g, x, GY + 1, s, i); } nari(g, a, b, [[(g, x) => sugiHD(g, x, GY + 2, 128, 3), 120, 50], [(g, x) => sugiHD(g, x, GY + 2, 108, 5), 386, 50], [(g, x) => koyoE(g, x, GY + 2, 1.8, 1, 3), 640, 50], [(g, x) => sugiHD(g, x, GY + 2, 134, 8), 760, 50], [(g, x) => sugiHD(g, x, GY + 2, 118, 11), 1200, 50], [(g, x) => koyoE(g, x, GY + 2, 1.5, 2, 6), 1110, 50]]); if (470 > a - 20 && 470 < b + 20) dohyoE(g, 470, omou('hayata') || d.f.boss ? 1 : 0); if (930 > a - 50 && 930 < b + 50) suzudoE(g, 930);
      tsuchi(g, a, b, 120); for (let i = 0; i < 20; i++) { const x = 30 + i * 66 + r() * 20; if (x < b + 30 && x + 30 > a) susukiE(g, x, VH + 4, 15, i + 50); } },
    live(g, t) { suzuE(g, 948, GY - 45, Math.sin(t / 15) * .35, 1.1); if (!omou('hayata') && !d.f.boss) haE(g, t, 470, 122, '右'); if (!omou('okiku') && !d.f.boss) haE(g, t, 908, 108, 'す'); },
    things: [{ id: 'dohyo', x: 470, y: GY + 4, h: 62, label: '道しるべ', acts: () => [{ n: '見る', fn: dohyo }] }, { id: 'suzudo', x: 930, y: GY + 4, h: 80, label: '鈴の地蔵堂', acts: () => [{ n: '鈴を鳴らす', fn: suzudo }] }, hako('hako1', 700, GY + 5, '旅の猫が置いていった荷だ。「だれでも、どうぞ」と書いてある。おにぎりが1個、力だんごが1個、30文入っていた。', () => { take('onigiri'); take('dango'); d.mon += 30; }), jizoS('jizo2', 1060)],
    left: () => go('shuku', 1196, -1), right: () => go('touge', 40), fight: wild('kaido'), foes: d.f.boss ? [] : foes([[['nobusuma'], 240], [['furari'], 370, 34], [['furari', 'nobusuma'], 590, 40], [['nobusuma', 'nobusuma'], 820, 34], [['furari', 'nobusuma'], 1180, 40]]) }),

  touge: () => ({ name: '風の峠', w: 1200, home: 40, song: 'stage8', back: 'aki', tone: 'rgba(40,30,90,.16)',
    paint(g, a, b) { const r = rng(27); nari(g, a, b, [[(g, x) => sugiHD(g, x, GY + 2, 140, 21, 1), 90, 50], [(g, x) => sugiHD(g, x, GY + 2, 120, 22, 1), 190, 50], [(g, x) => hpine(g, x, GY + 2, 138, 5, .12), 330, 90], [(g, x) => hiwa(g, x, 46, 30, 3), 440, 50], [(g, x) => sugiHD(g, x, GY + 2, 128, 24, 1), 560, 50], [(g, x) => hiwa(g, x, 34, 20, 5), 640, 50], [(g, x) => sugiHD(g, x, GY + 2, 110, 25, 1), 880, 50], [(g, x) => hiwa(g, x, 60, 38, 8), 1130, 70]]); for (let i = 0; i < 16; i++) { const x = 20 + i * 76 + r() * 30; if (x < b + 30 && x + 30 > a) susukiE(g, x, GY + 1, 20, i + 80); } jimen(g, a, b, ['#9c8884', '#645464', '#2c2444'], 130); ashi(g, [520, 542, 564, 690, 712, 734]); },
    live(g, t, cam) { for (let i = 0; i < 7; i++) { const q = (t / (70 + i * 9) + i * .37) % 1, x = cam - 90 + q * 560, y = 40 + i * 22 + Math.sin(t / 20 + i) * 6; g.globalAlpha = Math.sin(q * PI_) * .5; fude(g, [[x - 60, y + 5], [x - 20, y - 3], [x + 20, y + 3], [x + 60, y - 2]], 2.4, '#e8fff4', .05, .05, 4); g.globalAlpha = 1; } if (!omou('gohei') && !d.f.boss) haE(g, t, 348, 112, 'ほ'); if (d.f.boss) return; const x = 1076, y = GY - 22 + Math.sin(t / 16) * 3; for (let i = 0; i < 18; i++) { const A = t * .03 + i * .7, R = 34 + i % 4 * 9; kotohaE(g, x + Math.cos(A) * R, y + Math.sin(A) * R * .6, A, 'ただいまおかえりおはようまたあした'[i], 1, .85); } g.save(); g.translate(x, y); g.scale(-1.35, 1.35); Scene.ART.kamai.draw(g, {}, t); g.restore(); },
    wall: () => d.f.boss ? 1e9 : d.f.nowa ? 1022 : 790, npcs: [{ id: 'nowaki', k: 'nowaki', x: 812, y: GY + 9, dir: -1, z: 1.22, h: 56, label: '黒足袋の猫', when: () => !d.f.nowa, acts: () => [{ n: '向き合う', fn: nowaki }] }],
    things: [{ id: 'matsu', x: 340, y: GY + 4, h: 84, label: 'うなる松', acts: () => [{ n: '耳をすます', fn: matsu }] }, hako('hako2', 610, GY + 5, 'おにぎりが2個と、お茶が1個入っていた。', () => { take('onigiri', 2); take('ocha'); }), { ...jizoS('jizo3', 930), when: () => d.f.nowa }, { id: 'boss', x: 1036, y: GY + 10, h: 96, label: '風の主', when: () => !d.f.boss, acts: () => d.f.nowa ? [{ n: '向き合う', fn: boss }] : [] }],
    left: () => go('kaido', 1260, -1), fight: wild('touge'), foes: d.f.boss ? [] : foes([[['raiju'], 200], [['karasu'], 450, 40], [['karasu', 'raiju'], 620, 30], [['itsumade'], 730, 24]]) })
};

/* ---------- 宿と、宿場の猫たち ---------- */
async function okiku() {
  if (d.f.end) return say('okiku', '芭蕉さんのお部屋は、あけておきますよ。……一晩だけ、じゃなくてもね。'); if (d.f.boss) return ending();
  await lines([['okiku', 'この子は、私の娘です。それは、分かるんです。好きな食べ物も、泣き虫なのも、ぜんぶ。'], ['okiku', 'なのに、名前だけが……。呼ぼうとすると、口の中が、からっぽになるんです。'], [3, 'どこかへ、さらわれたんだ。落としたものは、歩けば見つかるさ。'], ['okiku', '……思い出すのは、赤ん坊のころに歩いた、街道の音。あれは、何の音だったかしら。']]);
}
const osuzu = () => d.f.end ? say('osuzu', '芭蕉さん、いってらっしゃい! ……それでね、帰ってきたらね、「おかえり」って言うの!') : d.f.boss ? ending() : lines([['osuzu', 'わたしの名前はね、自分じゃ言わないの。お母ちゃんが、自分で思い出すまで、待ってるの。'], [3, '……つよいな、お前さんは。'], ['osuzu', 'ねえ、芭蕉さんのあの帳面、うしろに何て書いてあったの?'], [3, '……さあな。開けたことがないから、分からないんだ。']]);
const hayata = () => d.f.boss ? say('hayata', omou('hayata') ? 'おっかあの所まで、三日だ。……歩いて行こうと思う。走ると、着いちまうからな。' : 'あて名の字が、もどったよ! ……なんだ、おれあてじゃねえか、これ。') : lines([['hayata', '走りてえ! 走りてえのに、どこへ走るんだか、分かんねえ!'], ['hayata', 'この文、あて名が消えてるんだ。文ってのはさ、待ってる人がいるんだぜ。……たのむ、だれか、行き先を教えてくれ!']]);
const gohei = () => d.f.boss ? say('gohei', omou('gohei') ? 'あの松はな、おやじの声に、そっくりなんじゃ。……また、習いに行くわい。' : 'おお、唄がもどったわい! はいよう、ほうほう!') : lines([['gohei', 'この馬、昨日までは、わしの唄で、どんな坂も登ったんじゃ。'], ['gohei', '唄を、すっぽり忘れてしもうた。……わしはもう、ただの、馬のとなりに立っとるじじいじゃ。'], [3, 'いいや。馬は、あんたのそばを離れないじゃないか。']]);
async function ochiyo() {
  if (d.f.boss) return say('ochiyo', 'また、孫たちに話せるわい。……今夜は、「風に名前をつけた旅の猫」の話じゃ。');
  if (d.waza.includes('yomikae')) return lines([['ochiyo', 'わしは、話を百も知っとった。今は、みっつ。……ええんじゃ。みっつを、くり返し話すわい。'], ['ochiyo', '鎌鼬は、三匹で一組じゃ。転ばせる者、切る者、薬をぬる者。……ひとりでいる鎌鼬なぞ、聞いたことがない。']]);
  await lines([['ochiyo', 'おまえさん、言葉をさらう風を、追うのかえ。'], [3, 'ああ。大事な帳面を、持っていかれてね。'], ['ochiyo', 'わしも、ずいぶんさらわれた。じゃが、一つ、こつがある。'], ['ochiyo', '忘れた言葉を、追いかけてはいかん。自分の口で、もう一度、詠み直すんじゃ。言葉は、呼ばれると、帰ってくる。'], [3, '呼ばれると、帰ってくる。……いい言葉だなあ。'], ['ochiyo', 'ほれ、声に出してごらん。']]); d.waza.push('yomikae'); snd('item'); await say(null, '技「詠み返し」を覚えた。さらわれた言葉をすべて取り返し、体力も少し回復する。この技は、さらわれない。'); save();
}

/* ---------- 関所 ---------- 手合わせで通るか、家族を道づれにして話す */
async function sekimori() { d.f.seki = 1; showGoal(); save(); await lines([['sekimori', '止まれ。……通してよいのは、だれだったか。それを、忘れた。'], ['sekimori', '忘れた以上、だれも通さん。それが、関守のつとめだ。'], [3, 'まじめだなあ。……おや、その弁当の包み、風待屋ののれんと、同じ柄だね。'], ['sekimori', '朝、だれかが持たせてくれた。……だれだったか。この結び目を見ると、ここが、あたたかくなるのだが。'], [3, '(家族のだれかを連れてくれば、思い出すんじゃないか?)']]); }
const kazoku = gate => ['okiku', 'osuzu'].filter(k => tomoda(k) && !(d.f['s_' + k]) && !d.f.boss).map(k => ({ n: `${Sho4.TSURE[k].name}にまかせる`, duel: 1, fn: () => seki(k, gate) }));
async function seki(k) {
  const was = d.f.gate; d.f.seki = d.f['s_' + k] = 1; if (k === 'okiku') await lines([['okiku', 'あなた。……お弁当、まだ、食べていないじゃありませんか。'], ['sekimori', '…………。その声。'], ['okiku', '毎朝、結び目がきついって、文句を言うくせに。……ほら、貸して。'], ['sekimori', '……お菊。'], ['okiku', 'はい。……いってらっしゃい、は、今朝、ちゃんと言えましたよ。'], ['sekimori', 'ああ。言われた。だから、帰らねばならんと、それだけは、覚えていた。']]);
  else { await omoidasu('osuzu', [['osuzu', 'お父ちゃん!'], ['sekimori', '……子ども? ここは、あぶない。下がって……'], ['osuzu', 'あのね。夕方ね、窓のところでね、お父ちゃんが見えたらね、わたし、いつも言うの。'], ['osuzu', '……お、……おか、……'], [3, '(がんばれ。もう、舌の先まで来てるぞ)'], ['osuzu', '……おかえり! おかえり、お父ちゃん!'], ['sekimori', '…………ただいま。……まだ、昼だぞ、お鈴。'], ['osuzu', 'うん! でも、いま言いたかったの!'], [3, '(「おかえり」、か。……なんだろう。胸の、すみっこのほうが、ちくっとした)']], '夕方、窓で父を待って、言う言葉。「おかえり」'); }
  if (!was) { await lines([['sekimori', '……通ってよい。いや、通ってくれ。この宿場の言葉を、たのむ。'], [3, 'まかせとけ。足には自信があるんだ。']]); d.f.gate = 1; snd('creak'); refresh(); toast('鉄斎が、関所をあけてくれた'); } save();
}
async function sekiTa() { d.f.seki = 1; await lines([[3, '急いでるんだ。ひとつ、手合わせで決めないか。'], ['sekimori', 'おもしろい。この関は、二十年、やぶられたことがない。……それは、覚えている。']]); await duel('sekimori', async () => { d.f.gate = 1; await lines([['sekimori', 'まいった。……旅の者、どうしてそこまで、先を急ぐ。'], [3, '止まると、考えちまうからさ。……いや、なんでもない。'], ['sekimori', '行け。だが、日がくれたら、どこかへ帰れ。']]); snd('creak'); refresh(); toast('鉄斎が、関所をあけてくれた'); }, [['sekimori', '出直してこい。……弓の腕は、悪くない。'], [3, 'おっとっと。……少し、風よけが足りなかったな。']], 'seki'); }

/* ---------- 言葉の落ちている所 ---------- */
const hitogoto = (s, who) => lines([[3, s], [3, d.f.boss ? '(言葉は、みんな、帰るところへ帰ったんだな)' : `(だれかの言葉が、落ちている。……${who})`]]);
async function dohyo() { if (omou('hayata') || d.f.boss) return say(3, '「右 みやこ」。……字が、ちゃんと読める。道しるべは、こうでなくちゃ。'); if (!tomoda('hayata')) return hitogoto('道しるべの字が、消えている。これじゃ、右も左も分からない。', '走り慣れた足なら、思い出すかもしれないぞ');
  await omoidasu('hayata', [['hayata', 'この石! 右が京で、左が……左が、ええと。'], [3, '目をつぶって、足にきいてみな。いちばん走りたいのは、どっちだい。'], ['hayata', '…………左だ。左へ、三日。川をわたって、柿の木のある家。'], ['hayata', 'あれ。……なんで、家なんて知ってるんだ、おれ。'], [null, '文箱の文に、消えていた字が、ゆっくりと浮かびあがってきた。「早太へ 母より」。'], ['hayata', '……おれあてだ。「たまには、お帰り」って。……人の文ばっかり運んで、自分のは、ひと月もふところに入れたままだった。'], [3, '……はは。飛脚も、俳人も、いっしょだな。自分のことは、あとまわしだ。']], '行き先の分からない文は、自分あてだった。「たまには、お帰り 母より」'); }
async function suzudo() { snd('item'); if (omou('okiku') || d.f.boss) return say(3, 'ちりん、と、いい音だ。……名前ってのは、親がくれる、いちばん最初の歌だなあ。'); if (!tomoda('okiku')) return hitogoto('ちりん。……やさしい音だ。お地蔵さまの前だれは、だれかの手縫いだな。', '赤ん坊をおぶって、ここへ来た猫がいたらしい');
  await omoidasu('okiku', [[null, 'ちりん、と、お堂の鈴が鳴った。'], ['okiku', '……この音。……この音です、芭蕉さん。'], ['okiku', '夜泣きのひどい子でした。おぶって、歩いて、歩いて。ここまで来ると、この鈴が鳴って……あの子が、笑ったんです。'], ['okiku', 'だから、……だから。……す、……'], ['okiku', '…………お鈴。……お鈴! あの子は、お鈴です!'], [3, 'ああ。いい名前だ。……よかったなあ。'], ['okiku', '早く、呼んであげなくちゃ。……芭蕉さんにも、呼んでくれた方が、いたでしょう?'], [3, '……さあ、先を急ごうか。']], '娘の名前は「お鈴」。夜泣きの子が、お堂の鈴の音で笑ったから'); }
async function matsu() { snd('kaze'); if (omou('gohei') || d.f.boss) return say(3, 'はいよう、ほうほう。……松が、いい声でうなっている。'); if (!tomoda('gohei')) return hitogoto('ほう、ほう、と、松がうなっている。……何かの節みたいだ。', '唄の好きな猫なら、続きが分かるかもしれないぞ');
  await omoidasu('gohei', [['gohei', 'この、うなり。……ほう、ほう。……はいよう、ほうほう。'], [null, '馬の耳が、ぴんと立った。'], ['gohei', '♪ 峠三里は 風まかせ　はいよう　帰り三里は 馬まかせ　ほうほう'], ['gohei', '……おやじの唄じゃ。わしのおやじが、この坂で、毎日うとうとった。'], [3, '「帰り三里は、馬まかせ」。……馬は、帰り道を知っているのか。'], ['gohei', 'そりゃそうじゃ。馬でも、猫でも、帰る道だけは、体が覚えとる。……あんたは、ちがうんかい。'], [3, '…………。']], '父から習った馬子唄。「峠三里は風まかせ、帰り三里は馬まかせ」'); }

/* ---------- 峠 ---------- */
async function nowaki() {
  if (!d.f.nowaMet) { d.f.nowaMet = 1; await lines([['nowaki', 'へえ。ここまで来たのかい。風より足の速い猫が、いるもんだね。'], [3, 'その黒い足袋。……あんたが、つむじ風をけしかけたんだな。'], ['nowaki', 'けしかけた? 人聞きの悪い。教えてやっただけさ。「言葉をたくさん集めれば、お前の名前も、その中に見つかるよ」ってね。'], [3, '名前?'], ['nowaki', 'あの鎌鼬は、兄さんたちにおいていかれて、自分の名前を忘れちまったのさ。だれも、呼んでくれないからね。'], ['nowaki', '主さまは、名前のない里が、お好きなんだ。「あんた、だれだい」と聞く言葉がなければ、だれの家にでも、主人の顔で、すわっていられる。'], [3, '……そんなことのために、母親から、娘の名前まで取ったのか。'], ['nowaki', 'おや、怒るのかい。一晩で宿を忘れる、旅の猫が。'], [3, '…………忘れたことなんか、ないよ。名前は、ぜんぶ、あの帳面に書いてある。']]); } else await say('nowaki', 'しつこいねえ。旅の猫は、あきらめて次の宿へ行くもんだろう?');
  const r = await battle(['nowaki'], { bg: 'touge', stay: true, bgm: 'boss2', foe: d.e.length >= 2 ? { shield: 5 } : {} }); if (r !== 'win') { rest(); Field.hero.x = Field.area.home; save(); return say(3, 'いたた。……さらわれた言葉は、構えを崩せばもどるんだ。次は、うまくやるさ。'); }
  d.f.nowa = 1; await lines([['nowaki', 'ちっ。……いい風だったよ、芭蕉さん。'], [3, '帳面を、返してくれ。'], ['nowaki', '半分はね、もう京へ飛ばした。猫の名前が、びっしり書いてある、前の半分さ。主さまが、よろこびなさる。'], ['nowaki', 'のこりは、あの子が抱いて、はなさない。最後の一枚がどうのこうの、ってね。……あたしには、読めなかったよ。'], [3, '……最後の、一枚。'], [null, '野分は、枯葉の渦にまぎれて消えた。頂のほうで、風が、小さく鳴いている。']]); refresh(); save();
}
async function boss() {
  if (!d.f.met) { d.f.met = 1; await lines([['kamai', 'こないで! これは、ぼくの! ぜんぶ、ぼくの、ことば!'], [3, 'ずいぶん、集めたなあ。……名前は、見つかったかい。'], ['kamai', 'ない。……こんなにあるのに、ないの。「おすず」も、「ごへい」も、ちがうの。呼んでも、ぼくじゃないの。'], [3, '……そりゃあ、そうだ。それは、だれかが、だれかを呼ぶための言葉だからな。'], ['kamai', 'でも、ひとつだけ、あったかいのがある。……この、いちばんうしろの。でも、なんて読むのか、わからない。'], [3, '……その帳面を、返してくれないか。'], ['kamai', 'やだ! これがなくなったら、ぼく、ほんとに、からっぽになっちゃう!']]); } else await say('kamai', 'また来た! あげない、あげないったら!');
  const r = await battle(['kamai'], { bg: 'touge', bgm: 'boss7', stay: true, story: okaeri, foe: { calm: true, known: d.waza.includes('yomikae') ? ['弓'] : [] } }); if (r !== 'win') { d.ougi = false; rest(); Field.hero.x = 950; save(); return lines([[3, 'ふう。……言葉を取られると、どうにも、調子が出ないな。'], [3, d.waza.includes('yomikae') ? '「守る」で身をかためれば、さらわれない。取られたら「詠み返し」か、構えを崩すか、だ。' : '「守る」で身をかためれば、さらわれない。……語り部のお千代さんなら、取り返し方を知っているかもしれないぞ。']]); }
  d.f.boss = 1; Bgm.play('mono'); await lines([[null, '渦まいていた言葉の葉が、いっせいにほどけて、峠の下へ、飛んでいく。'], ['kamai', '……みんな、いっちゃった。……また、ぼく、からっぽだ。'], [3, '行ったんじゃない。帰ったのさ。……お前にも、ひとつ、やろう。']]);
  const a = await ask(3, '(この子に、名前をつけよう)', ['そよ。やさしく吹く風', 'はやて。どこまでも走る風']); d.f.na = a; naN(); await lines([[3, a ? '「はやて」。どこまでも走っていける風の名だ。' : '「そよ」。だれかの頬を、やさしくなでる風の名だ。'], ['kamaiyasu', `……${na()}。……${na()}。……ぼく、${na()}!`], [3, `${na()}。`], ['kamaiyasu', 'はい!'], [3, 'ほら。呼ばれると、帰ってきたろう。'], ['kamaiyasu', 'ぼく、みんなに、ごめんなさいって言う。……「ごめんなさい」は、ちゃんと、返さないでおいた。'], [3, 'はは。そいつは、いい言葉を、残しておいたな。']]);
  rest(); save(); await fade(true); d.area = 'yado'; d.tsure = null; Field.enter(AREAS.yado(), 180, 1); Bgm.play('mono'); showGoal(); save(); await fade(false); await say(null, '夕方。風待屋の窓に、あかりがともる。宿場のあちこちで、名前を呼ぶ声がしていた。');
}
// 戦いの途中で、句帳の最後の一枚を、はじめて開く
async function okaeri(S) {
  const c = Scene.cats[0], g = Scene.g, B = Scene.foes[0], b = S.foes[0]; await Scene.dim(.72); Bgm.play(null); await lines([['kamai', 'どうして、とれないの! おまえの、なかの、いちばん奥の、ことば!'], [3, '…………。'], [3, 'そこは、おれも、開けたことがないんだ。']]);
  snd('pick'); c.leg = 'crouch'; await lines([[3, '里を出る朝、姉さんが、帳面のいちばんうしろに、何か書いてた。'], [3, '読んだら、足が止まると思った。だから、一つの宿に一晩だけ。ふりむかずに、ずっと、歩いてきた。'], [3, '……読むよ。いっしょに、読もう。']]);
  const v = Scene.view(), x = v.x + v.w / 2, y = v.y + v.h * (RPG.app.classList.contains('port') ? .46 : .66); let on = 0, off = 0; Scene.add(1e6, (u, t) => { on = Math.min(1, on + .03); if (off) off = Math.min(1, off + .04); const o = ease(on) * (1 - off); if (o <= 0) return; g.globalAlpha = o; g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, '#ffe8b0', x, y, 120, .6); g.restore(); kuchoE(g, x, y, 1.15 * (.8 + .2 * o), ['おかえり'], [], clamp((t - 46) / 90, 0, 1)); g.globalAlpha = 1; }); snd('save'); await RPG.W(150);
  await lines([[3, '「おかえり」。'], [3, '……それだけかよ、姉さん。……いつ開いても、いいように、か。'], ['kamai', 'お、か、え、り。……それ、どういう、ことば?'], [3, '帰ってきたやつに、言う言葉さ。どんなに遠くても、どんなに遅くても、待ってたよ、ってな。'], [3, 'おれは、帰るところがないから、旅をしてるんだと思ってた。……逆だ。'], [3, '帰る場所があるから、旅ができたんだ。どこまでも、安心して。'], [3, 'お前も、だれかに、言ってほしかったんだな。']]); off = .01; await RPG.W(30);
  c.leg = 'idle'; await lines([[3, 'おかえり、小さな風。'], ['kamai', '…………!'], ['kamai', 'あったかい。……でも、とまらない。集めた言葉が、おなかの中で、あばれてる!'], [3, 'ぜんぶ、吐き出しちまえ! おれが受けとめて、一句に詠んでやる!']]);
  S.awaken(S.cats[0]); d.ougi = true; S.cats[0].seal = {}; b.moves = b.moves.filter(m => m.fx !== 'saru'); b.weak = ['弓', '風']; if (!b.known.includes('風')) b.known.push('風'); b.miss = []; Scene.flash(1); snd('kiFull'); c.arm = 'up'; c.at = 60; Scene.text('おかえり', 192, 110, { size: 30, c: ['#fffbe8', '#ffd080'], o: '#4c2410', len: 90, pop: true }); await RPG.W(74); await lines([[null, '鎌鼬は、もう言葉をさらわない。風も弱点になった。'], [null, '奥義「一句の嵐」が使えるようになった。気が満ち、体力が戻った。']]); await Scene.dim(0); Bgm.play('boss8');
}

/* ---------- 始まりと終わり ---------- */
let P = null; // いま見せている句帳: L 右の頁、M 左の頁、k 字の出ぐあい、o 幕、f 飛ばされぐあい
const kuchoO = (g, v, t) => { const o = ease(P.o), f = P.f; g.fillStyle = `rgba(16,6,20,${.6 * o * (1 - f)})`; g.fillRect(0, 0, v.w, VH); g.globalAlpha = o; g.save(); g.translate(v.w / 2 + f * f * v.w * .8, 104 - f * 130); g.rotate(f * 5); glowAt(g, '#ffe0a0', 0, 0, 100, .4); kuchoE(g, 0, 0, Math.min(1.5, v.w / 130) * (1 - f * .6), P.L, P.M, P.k); g.restore(); if (f) for (let i = 0; i < 24; i++) { const q = clamp(f * 1.5 - i * .02, 0, 1); kotohaE(g, v.w * (-.1 + q * 1.2), 60 + (i * 47) % 130 - q * 50 + Math.sin(i + q * 9) * 16, i + q * 9, 'あいうえおかきくけこさしすせそたちつてとなにぬね'[i], 1.5, Math.sin(q * PI_)); } g.globalAlpha = 1; };
async function kucho(L, M) { P = { L, M, k: 0, o: 0, f: 0 }; Field.over = kuchoO; snd('pick'); await Scene.over(14, u => { P.o = u; }); await Scene.over(90, (u, t) => { P.k = u; if (t % 12 === 0) snd('drip'); }); await Scene.wait(30); }
const shimau = async () => { await Scene.over(12, u => { P.o = 1 - u; }); P = null; Field.over = null; };
async function opening() {
  Bgm.play('mono'); await card('第一章', '芭蕉'); await card('言葉さらい', '奥州の街道、すすきの宿場町'); d.f.start = 1; Field.enter(AREAS.yado(), 180, 1); await fade(false);
  await lines([['okiku', 'お客さん、うちは湯も自慢なんですよ。あと二、三日、ゆっくりなさったら。'], [3, 'ありがたいけど、明日の朝には発つよ。おれは、同じ枕で二晩は寝ないことにしてるんだ。'], ['osuzu', 'どうして? おうちに帰るの?'], [3, 'いいや。旅が、おれの家さ。……さて、寝る前に、今日の一句。']]);
  await kucho(['すすき野や', 'ゆうべの宿は', 'もうわすれ'], ['風待屋', 'お菊さん', 'お鈴ちゃん']); await lines([['osuzu', 'わたしの名前だ!'], [3, '道で会ったみんなの名前は、ぜんぶ書いておくのさ。おれは、忘れっぽいからね。'], ['osuzu', 'いちばんうしろにも、字があるよ。なんて書いてあるの?'], [3, 'おっと、そこは、開けないきまりなんだ。']]);
  snd('oboroWind'); Scene.over(70, u => { P.f = u; }).then(() => { P = null; Field.over = null; }); await Scene.wait(76); await lines([[3, 'うわっ! ……つむじ風!? 待て、おれの句帳!'], [null, '風は、宿の中をひとまわりすると、句帳をさらい、戸をけやぶって、闇の中へ消えた。']]);
  await fade(true); await Talk.sleep(500); d.f.start = 1; Field.enter(AREAS.yado(), 180, 1); await fade(false); await lines([[null, '朝。'], ['okiku', '芭蕉さん。……へんなことを、言うようですけど。'], ['okiku', 'この子の……この子の、名前が、出てこないんです。'], ['osuzu', '…………お母ちゃん?'], [3, 'なんだって? お鈴ちゃんだろう?'], ['okiku', '……え? ごめんなさい。いま、そこだけ、風の音にしか聞こえなくて。'], [3, '(教えても、とどかない。……自分で思い出すしか、ないのか)'], [3, 'おれはどうだ。おれの生まれた里の名は……。……はは。こりゃ、いけない。'], [3, 'あの風だ。言葉を、さらっていったんだ。……ちょっと、取り返してくるよ!']]); refresh(); save(); toast('町の猫に話しかけて「道づれにさそう」を選ぶと、いっしょに歩ける');
}
async function ending() {
  Talk.hold(); try {
    naN(); await lines([['okiku', 'お鈴! お鈴、ごはんよ!'], ['osuzu', 'はあい!'], [3, '……いい声だなあ。宿場じゅうに、聞こえるよ。'], ['okiku', '芭蕉さん! ……おかえりなさい。'], [3, '…………。'], [3, 'ああ。……ただいま。'], [null, '芭蕉は、その言葉を口にしたのが、何年ぶりか、思い出せなかった。']]); snd('kaze');
    await lines([[null, '窓から、小さな風がすべりこんで、お鈴の鈴を、ちりん、と鳴らした。'], ['kamaiyasu', '……ごめんなさい。'], ['osuzu', 'あ、風さんだ! ねえ、お名前は?'], ['kamaiyasu', `……${na()}!`], ['osuzu', `${na()}! じゃあ、あしたも来てね。わたし、「おかえり」って言ってあげる!`], ['kamaiyasu', '…………うん! ……うん!']]);
    await fade(true); Field.enter(AREAS.yado(), 180, 1); Bgm.play('asa8'); await fade(false); await say(null, '芭蕉は、生まれてはじめて、同じ宿に、二晩泊まった。'); const n = ['okiku', 'hayata', 'gohei', 'osuzu'].filter(omou).length;
    if (omou('hayata')) await lines([['hayata', '芭蕉さん! 里の姉さんに文を出すなら、おれが運ぶぜ。おっかあの家の、先だからな!'], [3, '……なんて書けばいいかな。十年も、出してないんだ。'], ['hayata', '「元気だ」で、いいんだよ。おっかあは、いつもそれだけで泣いてるって、となりの猫が言ってた。']]);
    if (omou('gohei')) await say('gohei', '行きは風まかせ、帰りは馬まかせじゃ。……帰りには、声をかけるんじゃぞ。迎えに行くでな。');
    if (d.f.s_okiku || d.f.s_osuzu) await lines([['sekimori', '関所は、いつでも開けておく。……「ただいま」と言う者は、だれでも通してよい。そう、決めた。']]);
    if (omou('okiku')) await lines([['okiku', '帳面の名前は、なくなってしまっても、私たちは、あなたの名前を忘れませんよ。芭蕉さん。']]);
    await lines([[3, '句帳の前の半分は、京へ飛ばされた。道で会った、みんなの名前だ。……あれは、人にやるわけにはいかない。'], [3, 'だれの家にも上がりこんで、主人の顔ですわる、か。……そんなやつに、「ただいま」を言わせてたまるか。']]);
    const a = await ask(3, '(「おかえり」のとなりに、ひとこと書いておこう)', ['いってきます', 'かならず、ただいまと言う']); d.f.e2 = a; await kucho(['おかえり'], a ? ['かならず', 'ただいま'] : ['いって', 'きます']); await shimau();
    await lines([['osuzu', 'いってらっしゃい! ……また、来る?'], [3, 'ああ。来るさ。……今度は、ちゃんと、ふりむくよ。'], [null, '街道のはずれで、芭蕉は、足を止めた。そして、はじめて、ふりむいた。窓に、小さな手が、いつまでもふられていた。']]);
    await kucho(['すすき野や', 'ふりむくたびに', '宿あかり'], n === 4 ? ['道づれ', '四人と一匹', '風ひとつ'] : []); await shimau(); await say(null, 'こうして芭蕉は、帰る場所をひとつふところに入れて、京へ旅立った。');
    await fade(true); d.f.end = 1; Field.enter(AREAS.yado(), 196, 1); $('#goal').textContent = ''; save(); Bgm.play('roll'); const c = me(); await card('第一章 おわり', `芭蕉 ${c.lv}段　道づれ帳 ${d.e.length}人　戦い ${d.n}回`, 3600); Field.shut(); home(); $('#fade').classList.remove('on');
  } finally { Talk.free(); }
}
RPG.sho4 = K;
})();
