// 話す、選ぶ、知らせる、持ち物と店の画面
const Talk = (() => {
  const { $, el, app, snd, moveFocus } = RPG, box = $('#talk'), sleep = ms => new Promise(r => setTimeout(r, ms));
  const NAMES = { 0: '世阿弥', 1: '雪舟', 2: '利休', 3: '芭蕉', okiku: '女将 お菊', hayata: '飛脚 早太', gohei: '馬子 五平', osuzu: 'お鈴', ochiyo: '語り部 お千代', senkichi: '旅具屋 千吉', kamaiyasu: '鎌鼬', sekimori: '関守 鉄斎', nowaki: '黒足袋の野分', kamai: '鎌鼬', karasu: '烏天狗', chata: '茶太', oren: '葉屋 お蓮', nihei: '船頭 仁平', omatsu: '火消し おまつ', zenbei: '隠居 善兵衛', oyu: 'お夕', yugiri: '黒足袋の夕霧', banzo: '木戸番 番三', bun: '分福', bunyasu: '分福', mame: '豆狸', shisho: '師匠', kotetsu: '小鉄', osome: 'お染', ofuku: '団子屋 お福', hinoban: '火の番', kyaku1: '芝居好きの客', kyaku2: '荷運び', gonbei: '浪人 権兵衛', iwamaru: '門番 岩丸', yakusha: '役者', amano: '天邪鬼', oshou: '和尚', koume: '小梅', ofude: '筆屋 お筆', gen: '石切り 源', hikyaku: '飛脚', kamisuki: '紙すき', yoimaru: '黒足袋の宵丸', tesso: '鉄鼠', nuri: '塗壁', namida: '涙の鼠', menrei: '面霊気', menrei1: '怒りの面', menrei2: '悲しみの面', menrei3: '笑いの面' };
  let key = null, depth = 0, said = 0;
  const open = () => { depth++; app.classList.add('talking'); }, close = () => { if (!--depth) app.classList.remove('talking'); };
  // 一言。文字を順に出し、押すと全部出て、もう一度押すと進む。who が null なら地の文
  function say(who, text, { no = false, ask = null } = {}) { return new Promise(done => {
    open(); said++; box.hidden = false; app.classList.add('say'); box.classList.toggle('mono', who === null); const p = box.querySelector('p'), ch = box.querySelector('.ch'), nx = box.querySelector('.nx'), T = [...text]; if (who !== null) box.querySelector('img').src = Neko.face(String(who), no); box.querySelector('b').textContent = who === null ? '' : NAMES[who]; p.textContent = ''; ch.textContent = ''; nx.hidden = true; let n = 0, t0 = performance.now(), fin = false;
    const a = document.createTextNode(''), b = el('span', '', text); b.style.visibility = 'hidden'; p.append(a, b); // 残りの字も見えないまま置き、折り返しが動かないようにする
    const end = v => { box.onclick = null; key = null; const my = ++said; setTimeout(() => { if (my === said) { box.hidden = true; app.classList.remove('say'); } }, 30); close(); done(v); };
    const full = () => { fin = true; a.data = text; b.textContent = ''; if (ask) { ask.forEach((s, i) => { const q = el('button', 'act', s); q.type = 'button'; q.onclick = e => { e.stopPropagation(); snd('pick'); end(i); }; ch.append(q); }); ch.children[0].focus({ preventScroll: true }); } else nx.hidden = false; };
    (function step(t) { if (fin) return; n = Math.min(T.length, Math.floor((t - t0) / 26)); a.data = T.slice(0, Math.max(0, n)).join(''); b.textContent = T.slice(Math.max(0, n)).join(''); if (n >= T.length) full(); else requestAnimationFrame(step); })(t0);
    const tap = () => { if (!fin) full(); else if (!ask) { snd('drip'); end(0); } }; box.onclick = tap; key = e => { if (ask && fin) { if (/^Arrow/.test(e.key)) { moveFocus([...ch.children], e.key); e.preventDefault(); } return; } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) tap(); } };
  }); }
  const ask = (who, text, opts) => say(who, text, { ask: opts });
  async function lines(L) { open(); try { for (const [w, t, o] of L) await say(w, t, o); } finally { close(); } }
  const fade = async on => { $('#fade').classList.toggle('on', on); await sleep(480); };
  async function card(big, small, ms = 2300) { const c = $('#card'); c.textContent = ''; c.append(el('span', '', big), el('small', '', small)); c.classList.add('on'); await sleep(ms); c.classList.remove('on'); await sleep(700); }
  let tt; function toast(s) { const q = $('#toast'); q.textContent = s; q.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => q.classList.remove('on'), 2200); }

  // 一覧の画面(持ち物、店)。make は中身を作り直す関数で、閉じるまで待つ
  function sheet(title, make) { return new Promise(done => { open(); box.hidden = true; const M = $('#menu'), draw = () => { const at = [...M.querySelectorAll('button')].indexOf(document.activeElement); M.textContent = ''; M.append(el('h2', '', title), make(draw)); const q = el('button', 'go sub', '閉じる'); q.type = 'button'; q.onclick = shut; M.append(q); const B = [...M.querySelectorAll('button')]; (B[at] && !B[at].disabled ? B[at] : q).focus({ preventScroll: true }); }, shut = () => { M.hidden = true; key = null; close(); done(); };
    M.hidden = false; draw(); key = e => { if (e.key === 'Escape') shut(); else if (/^Arrow/.test(e.key)) { moveFocus([...M.querySelectorAll('button')], e.key); e.preventDefault(); } }; }); }
  const li = (name, note, btn, off, fn) => { const d = el('div', 'li'), s = el('span', '', name); if (note) s.append(el('small', '', note)); d.append(s); if (btn) { const b = el('button', '', btn); b.type = 'button'; b.disabled = off; b.onclick = fn; d.append(b); } return d; };
  const col = (h, L) => { const d = el('div'); d.append(el('h3', '', h), ...L); return d; };
  // D は章の数字(Sho1 など)。notes は、雪舟の絵帳のような、その章だけの覚え書き
  function bag(d, goal, D, notes) { return sheet('持ち物', draw => { const c = D.hero(d), R = el('div', 'cols'), next = D.NEED[c.lv];
    const use = id => { const o = Battle.ITEMS[id]; d.bag[id]--; if (o.hp) d.hp = Math.min(c.max, c.hp + o.hp); if (o.sp) d.sp = Math.min(c.spMax, c.sp + o.sp); snd('save'); draw(); };
    R.append(col(`${D.name} ${c.lv}段`, [li(`体力 ${c.hp} / ${c.max}`, `技力 ${c.sp} / ${c.spMax}`), li(`攻撃 ${c.atk}`, next ? `次の段まで、経験があと${next - d.exp}` : 'この章で上がれる、いちばん上の段'), ...c.skills.map(s => li(s.name, `${s.note}(技${s.cost})`)), ...(d.ougi ? [li('奥義 ' + D.ougi, '気が満ちると使える')] : []), ...Object.keys(d.eq).map(k => li(D.SOUBI[k].name, D.SOUBI[k].note))]),
      col(`道具(${d.mon}文)`, [...Object.entries(Battle.ITEMS).map(([id, o]) => li(`${o.name} ${d.bag[id] || 0}個`, o.note + (o.kiai ? '。戦いの中で使う' : ''), o.kiai ? '' : '使う', !d.bag[id] || (o.hp ? c.hp >= c.max : c.sp >= c.spMax), () => use(id))), li('今の目的', goal), ...(notes ? [el('h3', '', notes.h), ...notes.L.map(([n, s]) => li(n, s))] : [])])); return R; }); }
  function shop(d, D, name) { return sheet(name, draw => { const R = el('div', 'cols'), buy = (n, fn) => () => { d.mon -= n; fn(); snd('coin'); draw(); };
    R.append(col(`食べ物(持ち金 ${d.mon}文)`, Object.entries(Battle.ITEMS).map(([id, o]) => li(`${o.name} ${o.cost}文`, `${o.note}。今${d.bag[id] || 0}個`, '買う', d.mon < o.cost || (d.bag[id] || 0) >= 9, buy(o.cost, () => { d.bag[id] = (d.bag[id] || 0) + 1; }))).concat(Object.entries(D.SHINA || {}).map(([id, o]) => li(`${o.name} ${o.cost}文`, `${o.note}。今${d[id] || 0}${o.unit}`, '買う', d.mon < o.cost || (d[id] || 0) >= 9, buy(o.cost, () => { d[id] = (d[id] || 0) + 1; }))))),
      col('旅の品', Object.entries(D.SOUBI).map(([id, o]) => li(`${o.name} ${o.cost}文`, o.note, d.eq[id] ? '持っている' : '買う', d.eq[id] || d.mon < o.cost, buy(o.cost, () => { d.eq[id] = 1; }))))); return R; }); }
  $('#scene').addEventListener('click', () => { if (!box.hidden && box.onclick) box.onclick(); }); // 絵の方を押しても、話が進む
  addEventListener('keydown', e => { if (key) key(e); });
  return { say, ask, lines, fade, card, toast, bag, shop, sleep, busy: () => depth > 0, hold: open, free: close, NAMES };
})();
