// どの章でも使う部分: 進みぐあい(セーブ)、戦いのあとの育ち、うろつく妖怪、場所の移り方、床や足あとの絵、はじめの画面。
// 章のファイル(sho1.js、sho2.js)は Sho({...}) に中身を渡す。D は数字(sho1_data.js など)、fresh は始めの状態、areas は場所
const Sho = (() => {
const { $, el, app, snd, Bgm, layout } = RPG, { say, lines, fade, toast } = Talk, ALL = [];
let now = null; // 今遊んでいる章

function make({ party = null, need = null, no, key, D, title, area0, x0 = 130, fresh, areas, goal, opening, arrive = async () => { }, lost, tomo = null, tsure = () => null, isho = () => true }) { // isho(f): その進みぐあいで、四匹が仕事の衣装(isho.js)を着ているか
  const first = () => ({ v: 1, exp: 0, hp: D.hpAt(1), sp: D.spAt(1), eq: {}, waza: [], ougi: false, f: {}, n: 0, ...fresh() }), d = first(); let mem = null; // mem: 保存できない端末では、閉じるまで覚えておく
  const set = o => { for (const k in d) delete d[k]; Object.assign(d, o); };
  const load = () => { try { const s = localStorage.getItem(key); if (s) { const o = JSON.parse(s); if (o && o.v === 1) return { ...first(), ...o }; } } catch (e) { } return mem; };
  function save() { d.x = Math.round(Field.hero.x); mem = JSON.parse(JSON.stringify(d)); try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) { } }
  const me = () => D.hero(d), rest = () => { if (party) { for (let i = 0; i < 4; i++) { const h = D.hero(i, d.cats[i]); d.cats[i].hp = h.max; d.cats[i].sp = h.spMax; } return; } const c = me(); d.hp = c.max; d.sp = c.spMax; }, showGoal = () => { $('#goal').textContent = goal(); }, take = (id, n = 1) => { d.bag[id] = (d.bag[id] || 0) + n; };

  // 戻り値は win、lose、flee。負けても物語は止めない
  async function battle(ids, o = {}) {
    Talk.hold(); const lv = D.level(party ? d.cats[party()[0]].exp : d.exp); try {
      if (party) { const P = o.cats || party(), S = await RPG.fight({ cats: P.map(i => D.hero(i, { ...d.cats[i], hp: Math.max(1, d.cats[i].hp) })), foes: D.teki(ids, lv), bag: d.bag, tsunagi: P.length > 1, chikai: d.chikai, flee: !o.stay, bg: o.bg || 'machi', bgm: o.bgm || 'mid', intro: o.intro, story: o.story }); d.n++; S.cats.forEach((c, k) => { d.cats[P[k]].hp = Math.max(1, c.hp); d.cats[P[k]].sp = c.sp; }); Bgm.play(Field.area ? Field.area.song : null); if (S.over === 'win') { const e = S.foes.reduce((a, f) => a + f.exp, 0), m = S.foes.reduce((a, f) => a + f.mon, 0); d.mon += m; await grow(e, m ? `　${m}文をひろった` : ''); } return S.over; }
      const S = await RPG.fight({ cats: [me()], foes: D.teki(ids).map(t => ({ ...t, ...o.foe })), bag: d.bag, tsure: tsure(), flee: !o.stay, bg: o.bg || 'machi', bgm: o.bgm || 'mid', intro: o.intro, story: o.story }); d.n++;
      d.hp = S.cats[0].hp; d.sp = S.cats[0].sp; Bgm.play(Field.area ? Field.area.song : null);
      if (S.over === 'win') { const e = S.foes.reduce((a, f) => a + f.exp, 0), m = S.foes.reduce((a, f) => a + f.mon, 0); d.mon += m; await grow(e, m ? `　${m}文をひろった` : '', lv); }
      return S.over;
    } finally { Talk.free(); }
  }
  // 四匹の時は、戦わなかった猫にも同じ経験が入る
  async function growAll(e, more) { toast(`みんなの経験 +${e}${more}`); const up = []; d.cats.forEach((c, i) => { const a = D.hero(i, c); c.exp += e; const b = D.hero(i, c); if (b.lv > a.lv) { up.push([i, b.lv, b.skills.filter(w => !a.skills.some(x => x.id === w.id))]); c.hp = b.max; c.sp = b.spMax; } }); if (!up.length) return; snd('save'); await say(null, up.map(([i, n]) => `${Talk.NAMES[i]}は${n}段`).join('、') + 'になった。体力と技力がすべて戻った。'); for (const [i, , L] of up) for (const w of L) await say(null, `${Talk.NAMES[i]}は、新しい技「${w.name}」をひらめいた。${w.note}。`); }
  async function grow(e, more = '', lv = D.level(d.exp)) { if (party) return growAll(e, more); d.exp += e; toast(`経験 +${e}${more}`); const n = D.level(d.exp); if (n > lv) { rest(); snd('save'); await say(null, `${D.name}は${n}段になった。体力と技力がすべて戻った。`); for (const w of me().skills) if (w.lv > lv && w.lv <= n) await say(null, `新しい技「${w.name}」をひらめいた。${w.note}。`); } }
  // うろつく妖怪との戦い。負けたら、その場所の入り口で目をさます
  const wild = bg => async f => { const r = await battle(f.ids, { bg, intro: f.intro }); if (r === 'lose') { rest(); await fade(true); Field.hero.x = Field.area.home; save(); await fade(false); await say(party ? party()[0] : D.who, lost); } else save(); return r; };
  const foes = L => L.map(([ids, x0, r = 46]) => ({ ids, art: D.TEKI[ids[0]].art, x0, r }));
  async function duel(k, win, lose, bg = 'machi') { const r = await battle([k], { stay: true, bg, intro: D.TEKI[k].name + 'と手合わせ' }); if (r === 'win') { await win(); } else { d.hp = 1; await lines(lose); toast('体力が1になった。お地蔵さまか、おにぎりで回復できる'); } showGoal(); save(); }
  const yasumu = id => ({ id, label: 'お地蔵さま', ...jizo, acts: () => [{ n: '手を合わせる', fn: async () => { rest(); snd('save'); await say(null, '手を合わせると、体の疲れが消えていく。体力と技力がすべて戻った。ここまでを記録した。'); save(); } }] });
  const hako = (id, x, y, text, get) => ({ id, x, y, h: 40, label: 'つづら', draw: g => { const o = d.f[id]; hwood(g, -13, -17, 26, 17, '#b8804c', '#5c3824', rng(5), 6); g.strokeStyle = '#22141a'; g.lineWidth = .9; g.strokeRect(-13, -17, 26, 17); if (o) { g.fillStyle = '#1a1018'; g.fillRect(-11, -19, 22, 4); } else { hwood(g, -14.4, -21, 28.8, 6, '#d89c60', '#7c4c30', rng(6), 7); g.strokeRect(-14.4, -21, 28.8, 6); fude(g, [[0, -21], [0, -1]], 1.6, '#c83c48', 1, 1, 2); } }, acts: () => d.f[id] ? [] : [{ n: 'あける', fn: async () => { d.f[id] = 1; snd('item'); get(); await say(null, text); save(); } }] });
  async function go(a, x, dir = 1, quiet) { Talk.hold(); try { await fade(true); d.area = a; Field.enter(areas()[a](), x, dir); showGoal(); if (!quiet) Bgm.play(Field.area.song); save(); await fade(false); } finally { Talk.free(); } await arrive(a); }
  const refresh = () => { const h = { ...Field.hero }, a = areas()[d.area](); Field.enter(a, h.x, h.dir); Field.hero.y = h.y; showGoal(); };
  const enter = () => { now = K; Isho.toki = () => isho(d.f); Talk.NAMES.chibi = 'ちび'; Field.who = D.who; Field.tomo = tomo; Field.retsu = []; $('#title').hidden = true; };
  async function start() { enter(); Talk.hold(); try { set(first()); $('#fade').classList.add('on'); Field.enter(areas()[area0](), x0, 1); Field.open(); showGoal(); await opening(); } finally { Talk.free(); } }
  function resume() { enter(); set(load()); if (!areas()[d.area]) d.area = area0; Field.enter(areas()[d.area](), d.x || x0); Field.open(); showGoal(); Bgm.play(Field.area.song); }
  const openBag = async () => { await Talk.bag(d, goal() || '物語は、ここまで', D, K.notes ? K.notes() : null, party && party()); save(); };
  const K = { no, D, title, need, isho, get d() { return d; }, set d(o) { if (o !== d) set(o); }, load, save, me, rest, goal, showGoal, take, battle, grow, wild, foes, duel, yasumu, hako, go, refresh, start, resume, openBag, get AREAS() { return areas(); }, home };
  ALL[no] = K; return K;
}

/* ---------- 場所の絵 ---------- */
const jimen = (g, a, b, C, seed, dots = 1) => { g.fillStyle = grad(g, 0, GY, 0, VH, ...C); g.fillRect(a, GY, b - a, VH - GY); const r = rng(seed + (a | 0)); for (let i = 0; i < 260 * dots; i++) { const t = r(), y = GY + 2 + t * 30, x = a + r() * (b - a), w = .8 + t * 3 + r() * 2; fude(g, [[x, y], [x + w / 2, y + .25], [x + w, y]], .3 + t * .35, i % 3 ? 'rgba(30,18,46,.4)' : 'rgba(255,220,214,.2)', .2, .1, 2); } g.fillStyle = 'rgba(255,226,206,.5)'; g.fillRect(a, GY - .2, b - a, .8); };
const akari = (g, x, y, r = 70) => { g.save(); g.translate(x, GY + 3); g.scale(1, .24); g.fillStyle = rgrad(g, 0, 0, 4, r, 'rgba(255,186,96,.55)', 'rgba(255,150,70,0)'); g.fillRect(-r, -8, r * 2, r * 1.6); g.restore(); };
const yuka = (g, a, b, c0, c1) => { const r = rng(7); hwood(g, Math.floor(a / 40) * 40, GY, b - a + 80, VH - GY, c0, c1, r, 40); for (const y of [8, 18]) { g.fillStyle = 'rgba(30,12,16,.45)'; g.fillRect(a, GY + y, b - a, .8); } g.fillStyle = 'rgba(255,236,200,.5)'; g.fillRect(a, GY, b - a, .8); };
const ashi = (g, X) => { for (let i = 0; i < X.length; i++) { g.save(); g.translate(X[i], GY + 12 + i % 2 * 5); g.rotate(.1); ell(g, 0, 0, 3.4, 1.5); fs(g, 'rgba(10,6,16,.75)'); ell(g, 3.6, 0, 1.3, 1); fs(g, 'rgba(10,6,16,.75)'); g.restore(); } }; // 黒足袋の足あと
const jizo = { h: 44, draw: g => { g.translate(0, -GY); hjizo(g, 0); } };

/* ---------- はじめの画面 ---------- 四匹の第一章から、好きな猫を選ぶ */
const SOON = []; // 四匹の第一章が、すべてそろった
function home() {
  Field.shut(); Field.tomo = null; Field.retsu = []; now = null; Isho.toki = () => false; app.classList.remove('fight'); $('#end').hidden = true; $('#title').hidden = false; const C = $('#chaps'); C.textContent = ''; let first = null, last = null;
  for (let i = 0; i < 4; i++) {
    const K = ALL[i], o = K ? { who: K.D.who, name: K.D.name, title: K.title } : SOON[i], s = K && K.load(), on = s && s.f && s.f.start, b = el('div', 'chap' + (K ? '' : ' soon')), im = el('img'), t = el('div', 'ct'), r = el('div', 'cb'); im.src = Isho.kao(o.who); im.alt = ''; t.append(el('b', '', o.name), el('span', '', `「${o.title}」`), el('small', '', !K ? 'これから作ります' : !on ? 'まだ始めていない' : s.f.end ? `おわりまで進んだ　${K.D.level(s.exp)}段` : `とちゅう　${K.D.level(s.exp)}段`)); b.dataset.ch = i;
    if (K) { const p = el('button', 'pri', on ? s.f.end ? '章のあとから' : 'つづきから' : '物語を始める'); p.type = 'button'; p.onclick = () => { Snd.unlock(); on ? K.resume() : K.start(); }; r.append(p); first ||= p; if (on && !s.f.end) last ||= p; if (on) { const q = el('button', 'sec', 'はじめから'); q.type = 'button'; q.onclick = () => { if (!q.dataset.ok) { q.dataset.ok = 1; q.textContent = '記録を消して始める'; return; } Snd.unlock(); K.start(); }; r.append(q); } }
    b.append(im, t, r); C.append(b);
  }
  // 第二章から先。四匹の第一章を終えるとひらく。先に始めることもできる
  for (const K of ALL.slice(4)) {
    const s = K.load(), on = s && s.f && s.f.start, rest = (K.mae ? [ALL[K.mae]] : ALL.slice(0, 4)).filter(k => { const q = k.load(); return !(q && q.f && q.f.end); }), b = el('div', 'chap dai'), F = el('div', 'kao'), t = el('div', 'ct'), r = el('div', 'cb'); b.dataset.ch = K.no; for (let i = 0; i < 4; i++) { const im = el('img'); im.src = K.isho(s && s.f || {}) ? Isho.kao(i) : Neko.face(String(i)); im.alt = ''; F.append(im); }
    t.append(el('b', '', K.sho), el('span', '', `「${K.title}」`), el('small', '', on ? K.jotai ? K.jotai(s) : s.f.end ? 'おわりまで進んだ' : 'とちゅう' : rest.length ? K.mae ? `${ALL[K.mae].sho}のつづき` : rest.length === 4 ? '四匹の第一章のつづき' : `${rest.map(k => k.D.name).join('、')}の第一章のつづき` : K.maeji || '四匹が、京で出会う'));
    const p = el('button', on || !rest.length ? 'pri' : 'sec', on ? s.f.end ? '章のあとから' : 'つづきから' : rest.length ? '先に始める' : '物語を始める'); p.type = 'button'; p.onclick = () => { if (!on && rest.length && !p.dataset.ok) { p.dataset.ok = 1; p.textContent = 'それでも始める'; return; } Snd.unlock(); on ? K.resume() : K.start(); }; r.append(p); if (on && !s.f.end || !on && !rest.length) last = p;
    if (on) { const q = el('button', 'sec', 'はじめから'); q.type = 'button'; q.onclick = () => { if (!q.dataset.ok) { q.dataset.ok = 1; q.textContent = '記録を消して始める'; return; } Snd.unlock(); K.start(); }; r.append(q); } b.append(F, t, r); C.append(b);
  }
  (last || first).focus({ preventScroll: true }); layout.mode = ''; Scene.setBg('machi'); Scene.reset([], []); layout();
}
$('#home').onclick = () => { Bgm.play(null); home(); };
$('#bagB').onclick = () => { if (!now || Talk.busy() || Field.stop) return; snd('pick'); now.openBag(); };
addEventListener('keydown', e => { if ((e.key === 'b' || e.key === 'B') && app.classList.contains('walk') && !Talk.busy()) $('#bagB').click(); });
addEventListener('load', () => RPG.ready.then(home));
return { make, home, ALL, jimen, akari, yuka, ashi, jizo, get now() { return now; } };
})();
