// 高得点者の一覧。ゲームセンターのように、幕を討ち終えるたびに上位10人を出し、入れば名前を刻める。
// 記録の置き場所は Board だけが知っている。共有の記録に替える時は、Board の load と save を差し替える
// (どちらも、終わったら cb を呼ぶ形にしてあるので、通信に替えてもほかは直さなくてよい)。
const Board = {
  MAX: 10, mem: {}, key: i => 'ayakashi-il-rank2-' + (i + 1),
  load(i, cb) { let L = this.mem[i]; if (!L) { try { L = JSON.parse(localStorage.getItem(this.key(i))); } catch (e) {} L = this.mem[i] = (Array.isArray(L) ? L : []).filter(e => e && Number.isFinite(e.s)).map(e => ({ n: String(e.n || '').slice(0, 5), s: e.s, w: e.w | 0, f: e.f | 0, id: String(e.id || ''), me: e.me ? 1 : 0 })); } cb(L); },
  // 同じ記録(id が同じ)は二度入れない。at: 入った順位、-1 はもうある、-2 は10位に届かない
  save(i, e, cb) { this.load(i, L => { if (L.some(o => o.id && o.id === e.id)) return cb(L, -1); const at = this.place(L, e.s); if (at >= this.MAX) return cb(L, -2); L.splice(at, 0, e); L.length = Math.min(L.length, this.MAX); try { localStorage.setItem(this.key(i), JSON.stringify(L)); } catch (x) {} cb(L, at); }); },
  place: (L, s) => { const k = L.findIndex(e => s > e.s); return k < 0 ? L.length : k; } // 同じ点なら、先に出した人が上
};
const KANA = ['あかさたなはまやらわ', 'いきしちにひみ・りを', 'うくすつぬふむゆるん', 'えけせてねへめ!れー', 'おこそとのほもよろ?'], ABC = ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVWXYZ.-!?', '0123456789', '猫侍誠剣月花風雪夜鬼'];
// 「゛゜小」を押すたびに、最後の字がこの順に変わる
const TURN = {}; for (const s of ['かが', 'きぎ', 'くぐ', 'けげ', 'こご', 'さざ', 'しじ', 'すず', 'せぜ', 'そぞ', 'ただ', 'ちぢ', 'つっづ', 'てで', 'とど', 'はばぱ', 'ひびぴ', 'ふぶぷ', 'へべぺ', 'ほぼぽ', 'あぁ', 'いぃ', 'うぅ', 'えぇ', 'おぉ', 'やゃ', 'ゆゅ', 'よょ']) [...s].forEach((c, i) => TURN[c] = s[(i + 1) % s.length]);
const NAME = { x: 12, y: 51, w: 36, h: 24.5, by: 178, bh: 34, bw: 90, len: 5, keys: ['゛゜小', '消す', 'ABC', '決定'] };
let lastName = ''; try { lastName = (localStorage.getItem('ayakashi-il-name') || '').slice(0, NAME.len); } catch (e) {}

/* ---------- LINEで送り合う ---------- 外部の仕組みは使わず、点数をリンクの文字に入れて運ぶ */
const SITE = 'https://mabodesu.github.io/ayakashi/illust/', NAMEOK = new Set([...KANA.join(''), ...ABC.join(''), ...Object.keys(TURN), ...'なし']), SMAX = 1500000;
const Pass = {
  // 打ち間違いや途切れを見つけるための印。ずるを防ぐものではない
  sum(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1679616; return h.toString(36).padStart(4, '0'); },
  make(i, e) { const n = btoa(String.fromCharCode(...new TextEncoder().encode(e.n))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), b = ['AY2', i, e.w, e.f, e.s.toString(36), e.id, n].join('.'); return b + '.' + this.sum(b); },
  // 文の中から合言葉を探す。リンクでも、LINEの文まるごとでもよい。決まった字と、ありえる点数だけを通す
  read(t) {
    const out = [], ids = new Set(); for (const m of String(t).matchAll(/(AY2\.(\d)\.([0-3])\.(\d{1,3})\.([0-9a-z]{1,4})\.([0-9a-z]{6})\.([\w-]{1,24}))\.([0-9a-z]{4})/g)) {
      const i = +m[2], v = parseInt(m[5], 36); if (this.sum(m[1]) !== m[8] || !STAGES[i] || !(v > 0 && v <= SMAX) || ids.has(m[6])) continue; let n = ''; try { n = new TextDecoder().decode(Uint8Array.from(atob(m[7].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); } catch (e) { continue; }
      ids.add(m[6]); n = [...n].filter(c => NAMEOK.has(c)).slice(0, NAME.len).join('') || 'ななし'; out.push({ i, e: { n, s: v, w: +m[3], f: +m[4], id: m[6], me: 0 } }); }
    return out;
  },
  add(t) { const L = this.read(t); if (!L.length && /AY1\./.test(t)) return ['前の数え方の点なので、加えられません。新しい版でもう一度討ってもらい、送り直してもらってください。']; return L.length ? L.map(({ i, e }) => { let msg = ''; Board.save(i, e, (l, at) => { msg = `${e.n}の ${STAGES[i].num} ${e.s}点` + (at >= 0 ? `を、${at + 1}位に加えました。` : at === -1 ? 'は、もう入っています。' : 'は、10位に届きませんでした。'); }); return msg; }) : null; },
  link: (i, e) => `${SITE}?openExternalBrowser=1&r=${Pass.make(i, e)}`,
  letter: (i, e) => `「あやかし討伐」${STAGES[i].num}で${e.s}点!\n名前: ${e.n}(${CATS[e.w].name}${e.f ? '' : '、不倒'})\n開くと、あなたの高得点者の一覧に加わります。\n${Pass.link(i, e)}\n\nホーム画面のアイコンから遊ぶ人は、この文をまるごとコピーして、ゲームの「高得点者」の「点を加える」に貼ってください。`
};
const newId = () => { const a = crypto.getRandomValues(new Uint8Array(6)); return [...a].map(v => (v % 36).toString(36)).join(''); };
const mine = () => G.rank.at >= 0 ? G.rank.list[G.rank.at] : G.rank.list.find(e => e.me);
// 文字の窓。mode: 'send' 送る文、'add' 貼り付ける、'done' 知らせ
const Dlg = {
  el: null,
  init() {
    const $ = id => document.getElementById(id), d = this.el = $('dlg'); for (const n of ['keydown', 'keyup', 'contextmenu', 'selectstart', 'touchmove', 'pointerdown']) d.addEventListener(n, e => { e.stopPropagation(); if (n === 'keydown' && e.key === 'Escape') this.close(); });
    $('dlgno').addEventListener('click', () => this.close());
    $('dlgcopy').addEventListener('click', async () => { const t = $('dlgtext'); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { t.focus(); t.select(); t.setSelectionRange(0, t.value.length); try { ok = document.execCommand('copy'); } catch (x) {} } $('dlgmsg').textContent = tr(ok ? 'コピーしました。LINEなどに貼って送ってください。' : '文を長押しして、コピーしてください。'); });
    $('dlgok').addEventListener('click', async () => { const t = $('dlgtext'); if (!t.value.trim()) { try { t.value = await navigator.clipboard.readText(); } catch (e) {} } if (!t.value.trim()) { $('dlgmsg').textContent = tr('下の枠に、LINEで届いた文を貼り付けてください。'); return t.focus(); } const r = Pass.add(t.value); if (r) { this.done(r); Snd.play('save'); } else $('dlgmsg').textContent = tr('点数が見つかりませんでした。届いた文を、まるごとコピーして貼ってください。'); });
  },
  open(mode, msg, text = '') { const $ = id => document.getElementById(id); $('dlgmsg').textContent = tr(msg); $('dlgtext').value = text; $('dlgtext').hidden = mode === 'done'; $('dlgtext').readOnly = mode === 'send'; $('dlgcopy').hidden = $('dlgline').hidden = mode !== 'send'; $('dlgok').hidden = mode !== 'add'; $('dlgline').href = 'https://line.me/R/share?text=' + encodeURIComponent(text); this.el.hidden = false; },
  done(r) { this.open('done', r.join('\n')); if (G.state === 'rank') Board.load(G.rank.stage, L => { const me = G.rank.at >= 0 && G.rank.list[G.rank.at]; G.rank.list = L; if (me) G.rank.at = L.indexOf(me); }); },
  close() { this.el.hidden = true; document.activeElement && document.activeElement.blur(); window.focus(); }
};
async function rankSend() {
  const e = mine(); if (!e) return; const t = tr(Pass.letter(G.rank.stage, e));
  if (navigator.share && isTouch()) { try { await navigator.share({ text: t }); return; } catch (x) { if (x.name === 'AbortError') return; } } // iPhone では、送る先を選ぶ画面に LINE が出る
  Dlg.open('send', 'この文をLINEで送ってください。', t);
}
const rankAdd = () => Dlg.open('add', 'LINEで届いた文をコピーしてから「加える」を押してください。下の枠に貼ってもかまいません。');
// リンクから開いた時。住所の欄からは消しておき、読み込み直しても二度は出さない
function rankLink() {
  let q = ''; try { q = new URLSearchParams(location.search).get('r') || ''; if (q) history.replaceState(null, '', location.pathname); } catch (e) {} if (!q) return; const r = Pass.add(q); Dlg.open(r ? 'done' : 'add', r ? r.join('\n') + '\n\nホーム画面のアイコンから遊ぶ人は、LINEの文をまるごとコピーして、アイコンから開いたゲームの「高得点者」の「点を加える」に貼ってください。' : 'リンクが途中で切れているようです。LINEの文をまるごとコピーして「加える」を押してください。');
}
const RB = () => [mine() && ['LINEで送る', rankSend], ['点を加える', rankAdd], [G.rank.view ? (G.rank.stage + 1 < openN() ? '次の幕' : '戻る') : nextSt(G.stage) ? STAGES[nextSt(G.stage)].num + 'へ' : st.bk ? 'エンドロールへ' : 'タイトルへ', rankNext]];
function rankView(i = 0) { if (i >= openN()) return toMenu('title'); Board.load(i, L => { G.rank = { list: L, at: -1, stage: i, view: 1, s: 0, sel: 2 }; G.state = 'rank'; G.t = 0; }); }
function rankNext() { if (G.rank.view) return rankView(G.rank.stage + 1); if (nextSt(G.stage)) newGame(G.pl.who, nextSt(G.stage), G.pl), monoOpen(); else if (st.bk) rollOpen(); else toMenu('title'); }
// 送る画面を出すには、指を離した時(click)に呼ぶ必要がある
function rankClick(x, y) { if (G.t < 25 || y < 176) return; const i = clamp(Math.floor((x - 9) / 122), 0, 2), b = RB()[i]; if (b) { Snd.play('pick'); b[1](); } }

function rankStart() { // クリア画面の次。上位に入る点なら名前を聞く
  const s = G.score - G.base; Board.load(G.stage, L => { const at = Board.place(L, s); G.rank = { list: L, at: -1, s, stage: G.stage, sel: 2 }; G.t = 0; if (s > 0 && at < Board.MAX) { G.state = 'name'; G.nm = { txt: [...lastName], cx: lastName ? 9 : 0, cy: lastName ? 5 : 0, abc: Lang.en ? 1 : 0, pos: at, rep: 0 }; Snd.play('save'); } else G.state = 'rank'; });
}
function nameKey(cx, cy) {
  const m = G.nm, full = () => m.txt.length >= NAME.len; m.cx = cx; m.cy = cy;
  if (cy < 5) { if (full()) return Snd.play('drip'); m.txt.push((m.abc ? ABC : KANA)[cy][cx]); if (full()) { m.cx = 9; m.cy = 5; } return Snd.play('pick'); }
  const b = Math.min(3, cx * .4 | 0); if (b === 0) { const c = TURN[m.txt.at(-1)]; if (c) { m.txt[m.txt.length - 1] = c; Snd.play('pick'); } } else if (b === 1) nameDel(); else if (b === 2) { m.abc ^= 1; Snd.play('pick'); } else nameDone();
}
function nameDel() { if (G.nm.txt.pop() !== undefined) Snd.play('throw'); }
function nameDone() {
  const n = G.nm.txt.join('') || 'ななし'; if (G.nm.sent) return; G.nm.sent = 1; if (G.nm.txt.length) { lastName = n; try { localStorage.setItem('ayakashi-il-name', n); } catch (e) {} }
  Board.save(G.stage, { n, s: G.rank.s, w: G.pl.who, f: G.falls, id: newId(), me: 1 }, (L, at) => { G.rank.list = L; G.rank.at = Math.max(at, -1); G.state = 'rank'; G.t = 0; Snd.play('win'); });
}
function rankStep(k, hit) {
  if (G.state === 'rank') { // 左右でボタンを選ぶ。Enter はいつも先へ進む
    if (!Dlg.el.hidden) return; const q = G.rank, B = RB(); if (hit('left') || hit('right')) { do q.sel = (q.sel + (k.left ? 2 : 1)) % 3; while (!B[q.sel]); Snd.play('drip'); } if (G.t > 40) { if (hit('start')) rankNext(); else if (hit('fire') || hit('jump')) (B[q.sel] || B[2])[1](); } return; }
  const m = G.nm; if (G.t < 15) return; const dir = ['left', 'right', 'up', 'down'].find(n => k[n]); m.rep = dir && !hit(dir) ? m.rep + 1 : 0;
  if (dir && (hit(dir) || m.rep > 18 && m.rep % 5 === 0)) { const wide = m.cy === 5; if (dir === 'up') m.cy = (m.cy + 5) % 6; else if (dir === 'down') m.cy = (m.cy + 1) % 6; else { const d = dir === 'left' ? -1 : 1; m.cx = wide ? [0, 3, 6, 9][(Math.min(3, m.cx * .4 | 0) + d + 4) % 4] : (m.cx + d + 10) % 10; } Snd.play('drip'); }
  else if (hit('start')) nameDone(); else if (hit('fire') || hit('jump')) nameKey(m.cx, m.cy); else if (hit('bomb')) nameDel();
}
// 画面を触った時。字の間を触っても、いちばん近い字に入る
function nameTap(x, y) { if (G.t < 15) return; const N = NAME; if (y >= N.by - 2) nameKey([0, 3, 6, 9][clamp(Math.floor((x - 12) / N.bw), 0, 3)], 5); else if (y >= N.y - 3) nameKey(clamp(Math.floor((x - N.x) / N.w), 0, 9), clamp(Math.floor((y - N.y) / N.h), 0, 4)); }

function drawRanking(g) {
  const R = pen(g), fude = { font: 'EdoFude' }, r = G.rank; shade(g, .9);
  if (G.state === 'name') {
    const m = G.nm, N = NAME; text(g, `第${m.pos + 1}位`, 12, 2, { size: 52, c: '#ffd860' }); text(g, r.s + '点', 12, 31, { size: 26, c: '#ffe890' }); text(g, '名前を刻もう', VW - 12, 3, { a: 1, size: 28 }); if (!isTouch()) text(g, 'Z 入れる C 消す Enter 決定', VW - 12, 26, { a: 1, size: 18, c: '#c8c0e8' });
    for (let i = 0; i < N.len; i++) { const x = 113 + i * 28; R(x, 41, 24, 2, i === m.txt.length && (G.t >> 4) % 2 ? '#ffd860' : '#8a80b8'); if (m.txt[i]) text(g, m.txt[i], x + 12, 14, { a: .5, size: 50, ...fude }); }
    (m.abc ? ABC : KANA).forEach((s, j) => [...s].forEach((c, i) => { const x = N.x + i * N.w, y = N.y + j * N.h, on = m.cx === i && m.cy === j; R(x + 1, y + 1, N.w - 2, N.h - 2, on ? '#e6b83c' : '#4a4378'); R(x + 1.5, y + 1.5, N.w - 3, N.h - 3, on ? '#2360bd' : '#241c48'); text(g, c, x + N.w / 2, y + 2.5, { a: .5, size: 36 }); }));
    N.keys.forEach((c, i) => { const x = 12 + i * N.bw, on = m.cy === 5 && Math.min(3, m.cx * .4 | 0) === i; R(x + 1, N.by, N.bw - 2, N.bh, on ? '#ffe890' : i === 3 ? '#e6b83c' : '#5a4c80'); R(x + 1.5, N.by + .5, N.bw - 3, N.bh - 1, i === 3 ? '#a8283c' : on ? '#2360bd' : '#2c2768'); text(g, i === 2 && m.abc ? 'かな' : c, x + N.bw / 2, N.by + 7, { a: .5, size: 36 }); });
    return;
  }
  text(g, STAGES[r.stage].num + ' 高得点者', VW / 2, -2, { a: .5, size: 54, c: '#ffd860', o: '#7a1c24', ...fude });
  for (let i = 0; i < Board.MAX; i++) { // 下の順位から順に出てくる
    if (G.t < (Board.MAX - 1 - i) * 5) continue; const e = r.list[i], y = 28 + i * 13.5, me = i === r.at, c = me ? ((G.t >> 3) % 2 ? '#ffffff' : '#ffb040') : i === 0 ? '#ffe070' : i < 3 ? '#e8e0f8' : '#b8b0d8', o = { size: 26, c };
    if (me) R(44, y + 1, 296, 13, '#7a1c24'); text(g, i + 1 + '位', 76, y, { a: 1, ...o }); text(g, e ? e.n : '・・・', 90, y, o); if (!e) continue; text(g, CATS[e.w] ? CATS[e.w].name : '', 170, y, { ...o, size: 22 }); text(g, e.s, 284, y, { a: 1, ...o }); if (!e.f) text(g, '不倒', 296, y, { size: 22, c: '#ff9a60' });
  }
  text(g, r.at < 0 && !r.view ? `今回は ${r.s}点` : '不倒は、一度も倒れずに討った印', VW / 2, 164, { a: .5, size: 18, c: '#c8c0e8' });
  RB().forEach((b, i) => { if (!b) return; const x = 9 + i * 122, on = r.sel === i && !isTouch(); R(x + 1, 180, 120, 32, on ? '#ffe890' : '#5a4c80'); R(x + 1.5, 180.5, 119, 31, i === 0 ? '#1f7a44' : i === 2 ? '#a8283c' : '#2c2768'); text(g, b[0], x + 61, 187, { a: .5, size: 32 }); });
}
