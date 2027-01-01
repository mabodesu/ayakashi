// 戦いの画面の部品と進行、音楽、画面の大きさ。決まりごとは battle.js、絵は scene.js。物語の側からは RPG.fight() で戦いを始める
(() => {
const $ = s => document.querySelector(s), el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const app = $('#app'), portraits = {}, KANA = { 刀: 'かたな', 光: 'ひかり', 爆: 'ばくだん', 墨: 'すみ', 槍: 'やり', 火: 'ひ', 弓: 'ゆみ', 風: 'かぜ' };
let S = null, opt = {}, boost = 0, aim = 0, busy = true, onPick = null, shownTip = {};

/* ---------- 音楽 ---------- 曲は「あやかし討伐」の楽譜から、裏で計算して鳴らす */
const Bgm = {
  bufs: {}, want: null, node: null, now: null, on: true,
  load(n) { if (this.bufs[n] || !Snd.ac) return; this.bufs[n] = 'wait'; const put = r => { const b = Snd.ac.createBuffer(2, r.L.length, r.sr); b.copyToChannel(r.L, 0); b.copyToChannel(r.R, 1); this.bufs[n] = b; this.sync(); }, slow = () => setTimeout(() => { const m = MusicLib(); put(m.render(m.SONGS[n])); }, 50);
    try { const w = new Worker(URL.createObjectURL(new Blob([`const m=(${MusicLib})();const r=m.render(m.SONGS[${JSON.stringify(n)}]);postMessage(r,[r.L.buffer,r.R.buffer])`], { type: 'text/javascript' }))); w.onmessage = e => { put(e.data); w.terminate(); }; w.onerror = () => { w.terminate(); slow(); }; } catch (e) { slow(); } },
  play(n) { this.want = n; if (n) this.load(n); this.sync(); },
  sync() { const a = Snd.ac; if (!a) return; const n = this.on ? this.want : null; if (n === this.now) return; if (this.node) { const o = this.node; o.g.gain.setTargetAtTime(0, a.currentTime, .2); o.s.stop(a.currentTime + 1.2); this.node = null; } this.now = null; if (!n || !(this.bufs[n] instanceof AudioBuffer)) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = this.bufs[n]; s.loop = true; g.gain.value = .32; s.connect(g).connect(a.destination); s.start(); this.node = { s, g }; this.now = n; }
};
// 画面に出している値。決まりごとの側は先に計算が終わるので、見せる順に合わせて少しずつ追いつかせる
let V = null; const vfoe = b => ({ hp: b.hp, shield: b.shield, broken: b.broken > 0, known: [...b.known], weak: b.weak, charge: b.charge, soft: b.soft, hot: b.hot }), sync = () => { V = { foes: S.foes.map(vfoe), ki: S.ki, cats: S.cats.map(c => c.hp) }; };
function follow(e) { const f = V.foes[e.f]; if (e.t === 'hit' && e.eat) f.hp = e.hp; else if (e.t === 'hit') { f.hp = e.hp; if (!f.broken) f.shield = e.shield; if (e.reveal) f.known.push(e.kind); } else if (e.t === 'break') { f.broken = true; f.charge = false; f.hot = Scene.foes[e.f].hot = 0; } else if (e.t === 'hot') f.hot = e.n; else if (e.t === 'cool') { f.hot -= e.n; f.charge = false; } else if (e.t === 'fheal') f.hp = e.hp; else if (e.t === 'see' && e.kind) f.known.push(e.kind); else if (e.t === 'ouch' || e.t === 'heal') V.cats[e.who] = e.hp; }
const snd = (k, x) => { try { Snd.play(k, x); } catch (e) { } };

const cry = (i, k, or) => { const n = S.foes[i].art + k; snd(typeof CRY !== 'undefined' && CRY[n] ? n : or); }; // 妖怪ごとの声。なければ or

/* ---------- 画面の部品 ---------- */
const face = a => portraits[a] ||= foeFace(a);
function foeFace(a) { if (a === 'oboro') return hs(62, 62, q => { q.translate(4, 72); drawOboroHD(q, { s: 0, roll: 0, x: 0 }, 60); }, 4).c.toDataURL(); const A = Scene.ART[a]; if (A && A.kao) { const [x, y, s] = A.kao; return hs(s, s, q => { q.translate(-x, -y); A.draw(q, { s: 0, n: 1, men: 0, at: 0, face: 1 }, 60); }, 4).c.toDataURL(); } if (Neko.SAMU[a] || A && A.neko || a === 'menrei') return Neko.face(a); if (a === 'men') return Neko.face('menrei'); if (a === 'n2' || a === 'n3') return Neko.face(a[1]); const H = { zori: [-17, -36, 34], chochin: [-22, -26, 44], karakasa: [-22, -50, 44], kosode: [-22, -46, 44], amano: [-17, -44, 34] }[a]; return hs(H[2], H[2], q => { q.translate(-H[0], -H[1]); HFOE[a](q, { t: 60, s: 0, x: 0, y: 0, vx: 0, dir: 1, on: true, id7: 0 }, 0); }, 4).c.toDataURL(); }
function makeParty() { const P = $('#party'); P.textContent = ''; S.cats.forEach((c, i) => { const b = el('button', 'card'); b.type = 'button'; b.dataset.i = i; b.innerHTML = `<img alt="" src="${Neko.face(String(c.who))}"><span class="nm"></span><span class="st"></span><span class="hp"><i></i></span><span class="hv"></span><span class="sv"></span><span class="ka" role="img">${'<i></i>'.repeat(5)}</span>`; b.querySelector('.nm').textContent = c.name; b.disabled = true; b.onclick = () => onPick && onPick(i); P.append(b); }); }
function makeFoes() { const F = $('#foe'); F.textContent = ''; F.classList.toggle('many', S.foes.length > 1); S.foes.forEach((f, i) => { const b = el('button', 'fo'); b.type = 'button'; b.innerHTML = '<span class="n"><span class="fn"></span><span class="fst"></span></span><span class="bar"><i></i></span><span class="sh"><span class="shield" role="img"></span><span class="weak"></span></span>'; b.querySelector('.fn').textContent = f.name; b.onclick = () => setAim(i); b.disabled = S.foes.length < 2; F.append(b); }); }
function setAim(i) { if (!S || !S.foes[i] || S.foes[i].hp <= 0) return; const ch = i !== aim; aim = i; Scene.setAim(i); if (!busy) { if (ch) snd('drip'); choose.show(); } }
function paint() {
  S.cats.forEach((c, i) => { const b = $('#party').children[i], hp = V.cats[i]; b.classList.toggle('now', S.actor === i && !busy); b.classList.toggle('down', hp <= 0); b.classList.toggle('low', hp > 0 && hp < c.max * .3); b.querySelector('.hp i').style.width = hp / c.max * 100 + '%'; b.querySelector('.hv').textContent = hp; b.querySelector('.sv').textContent = '技 ' + c.sp; const mine = S.actor === i && !busy ? boost : 0;
    const K = b.querySelector('.ka'); K.setAttribute('aria-label', `気合い ${c.kiai}`); [...K.children].forEach((d, k) => { d.className = k < c.kiai ? k >= c.kiai - mine ? 'use' : 'on' : ''; }); b.querySelector('.st').textContent = hp <= 0 ? '倒れた' : [c.atkUp || c.jo ? '攻↑' : '', c.kage ? '守↑' : '', Object.keys(c.seal).length ? `言葉−${Object.keys(c.seal).length}` : '', c.guard ? '守' : '', c.cover ? 'かばう' : ''].filter(Boolean).join(' '); Scene.cats[i].glow = hp <= 0 ? null : c.cover ? '#70c0ff' : c.atkUp ? '#ffe070' : null; });
  S.foes.forEach((o, i) => { const b = { ...o, ...V.foes[i] }, F = $('#foe').children[i], q = s => F.querySelector(s); F.classList.toggle('gone', b.hp <= 0); F.classList.toggle('aim', i === aim && S.foesUp().length > 1); const d = q('.shield'); d.textContent = b.broken ? '崩' : b.shield; d.className = 'shield' + (b.broken ? ' broken' : ''); d.setAttribute('aria-label', b.broken ? '構えが崩れている' : `構え ${b.shield}`); q('.bar i').style.width = b.hp / b.max * 100 + '%';
    q('.fst').textContent = [b.charge ? '力をためている!' : '', b.masks ? b.masks[b.mask].name : '', b.heat && b.hot ? '熱' + b.hot : '', b.soft ? '守り↓' : ''].filter(Boolean).join(' '); const W = q('.weak'); W.textContent = ''; for (const k of b.weak) { const y = b.known.includes(k), e = el('span', y ? 'k' : 'k q', y ? k : '?'); e.title = y ? KANA[k] : 'まだ分からない弱点'; W.append(e); } });
  const ki = Math.round(V.ki), can = S.cats.some(c => c.ougiOn); $('#ki').hidden = !can; $('#ki').style.setProperty('--ki', ki); $('#ki').classList.toggle('full', (ki >= 100)); $('#ki span').textContent = (ki >= 100) ? '奥義が使える' : `気 ${ki}`; order();
}
function order() { const O = $('#order'); O.textContent = ''; const row = (L, cls) => { const r = el('span', 'row ' + cls); for (const w of L) { const foe = S.isFoe(w), f = el('span', foe ? 'f b' : 'f'), i = el('img'), o = foe ? S.foeOf(w) : S.cats[w]; i.src = foe ? face(o.art) : Neko.face(String(o.who)); i.alt = o.name; f.append(i); r.append(f); } return r; }; O.append(row(S.order.slice(Math.max(0, S.i)), 'cur'), el('b', '', '次'), row(S.over ? [] : S.preview(), 'nxt')); }
function banner(s, foe) { const b = $('#banner'); b.textContent = s; b.className = foe ? 'foe on' : 'on'; clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('on'), 1300 / Scene.speed); }
const note = s => { $('#note').textContent = s; };

/* ---------- 命令を選ぶ ---------- */
// at は今の段: top はじめ、skill 技、item 道具、ally 渡す相手。技や道具が多い物語の戦いだけ、段を分ける
function commands(c, at) {
  const B = S.foes[aim], good = k => B.known.includes(k) ? 'good' : '';
  const atk = c.kinds.map(k => ({ a: { type: 'atk', kind: k }, n: k, sub: `${boost + 1}回`, cls: 'atk', note: `${KANA[k]}で${boost + 1}回攻撃。${B.known.includes(k) ? '弱点。当てるたびに構えが1減る' : B.heat && k === '火' && B.miss.includes(k) ? '効きにくく、相手の熱が上がってしまう' : B.ate === k ? '食べられて、相手が回復してしまう。構えが崩れている間なら効く' : B.miss.includes(k) ? '弱点ではない' : '弱点かどうかは、当てると分かる'}`, mark: good(k) || (B.miss.includes(k) ? 'bad' : '') }));
  const skill = c.skills.map((s, i) => ({ a: { type: 'skill', i }, n: s.name, sub: `${s.kind ? s.kind + '・' : ''}技${s.cost}`, cls: 'skill', go: s.ally ? 'ally' : '', note: s.note + (s.kind && boost ? `。威力${Battle.BAI[boost]}倍` : s.ally && boost ? `。今は${1 + boost}渡す` : (s.heal || s.self) && boost ? `。回復${1 + boost * .5}倍` : ''), mark: s.kind ? good(s.kind) : '' }));
  const ougi = { a: { type: 'ougi' }, n: c.ougi, sub: '奥義', cls: 'ougi', note: c.ougiNote }, mamoru = { a: { type: 'guard' }, n: '守る', sub: '', cls: 'guard', note: '次の自分の番まで、ダメージが半分。次のターンは先に動ける' }, back = { n: '戻る', sub: '', cls: 'guard back', go: 'top', note: '' };
  if (at === 'ally') return [...S.cats.map(x => ({ a: { ...at.a, ...choose.held, ally: x.i }, n: x.name, sub: `気合い ${x.kiai}`, cls: 'skill', note: 'だれに渡す? 仲間を選んでください', off: x === c || x.hp <= 0 })), back];
  if (!S.bag) return [...atk, ...skill, ougi, mamoru];
  if (at === 'skill') return [...skill, back];
  if (at === 'item') return [...Object.entries(Battle.ITEMS).map(([id, o]) => ({ a: { type: 'item', id }, n: o.name, sub: `${S.bag[id] || 0}個`, cls: 'atk', note: o.note })), back];
  const nW = skill.some(s => s.mark) ? 'good' : '', has = Object.values(S.bag).some(n => n > 0);
  const T = S.tsure; return [...atk, { n: '技', sub: `${skill.length}種`, cls: 'skill', go: 'skill', mark: nW, note: '覚えた技を使う' }, { n: '道具', sub: '', cls: 'item', go: 'item', off: !has, note: has ? '持ち物を使う' : '何も持っていない' }, ...(T ? [{ a: { type: 'tsure' }, n: '道づれ', sub: T.used ? 'もう一度は無理' : T.name, cls: 'item', note: `${T.name}の「${T.waza}」。${T.note}。一つの戦いで一度だけ` }] : []), mamoru, c.ougiOn || !S.flee ? ougi : { a: { type: 'flee' }, n: '逃げる', sub: '', cls: 'guard', note: '戦いをやめて、町へ戻る道を開く' }];
}
function choose(c) { return new Promise(done => {
  boost = 0; busy = false; let at = 'top'; Scene.setOn(c.i); app.classList.add('ask'); $('#who').textContent = c.name; const box = $('#cmd'); if (!S.foes[aim] || S.foes[aim].hp <= 0) aim = S.foesUp()[0].i; Scene.setAim(aim);
  const end = a => { box.textContent = ''; onPick = null; Scene.setPick(false); app.classList.remove('ask', 'ally'); busy = true; Scene.setAim(-1); for (const b of $('#party').children) b.disabled = true; done({ ...a, boost, to: aim }); };
  const set = n => { n = clamp(n, 0, Math.min(3, c.kiai)); if (n !== boost) snd(n > boost ? 'combo' : 'drip'); boost = n; show(); };
  function show() {
    $('#bn').textContent = boost; $('#bminus').disabled = !boost; $('#bplus').disabled = boost >= Math.min(3, c.kiai); app.dataset.boost = boost; const was = [...box.children].indexOf(document.activeElement); box.textContent = '';
    const LC = commands(c, at); box.classList.toggle('n7', LC.length > 6); for (const o of LC) { const why = o.off ? '選べない' : o.a && o.a.type && !o.go ? S.why(c, o.a) : o.go === 'ally' ? S.why(c, o.a) : '', sl = c.seal && o.a && c.seal[o.a.type === 'atk' ? o.a.kind : o.a.type === 'skill' ? c.skills[o.a.i].id : ''], b = el('button', `c ${o.cls} ${o.mark || ''}${sl ? ' seal' : ''}`); if (sl) { o.n = '〇'.repeat([...o.n].length); o.sub = `あと${sl}ターン`; o.note = 'さらわれた言葉は、敵の構えを崩すか、時がたつともどる'; } b.type = 'button'; b.append(el('b', '', o.n), el('small', '', o.sub)); b.setAttribute('aria-disabled', !!why); const tell = () => note(why ? (why === '選べない' ? o.note : `${why}。${o.note}`) : o.note); b.onfocus = b.onmouseenter = tell; b.onclick = () => { if (why) { tell(); snd('clang'); return; } snd('pick'); if (o.go) go(o.go, o.a); else end(o.a); }; box.append(b); }
    if (was >= 0) (box.children[was] || box.children[0]).focus({ preventScroll: true }); paint();
  }
  choose.show = show;
  function go(n, a) { at = n; choose.held = a; const al = n === 'ally'; app.classList.toggle('ally', al); Scene.setPick(al); [...$('#party').children].forEach((b, i) => { b.disabled = !al || i === c.i || S.cats[i].hp <= 0; }); onPick = al ? i => { snd('pick'); end({ ...a, ally: i }); } : null; show(); box.querySelector('button:not([aria-disabled=true])').focus({ preventScroll: true }); }
  choose.key = e => { if (e.key === 'q' || e.key === 'Q') set(boost - 1); else if (e.key === 'e' || e.key === 'E') set(boost + 1); else if (e.key === 't' || e.key === 'T') { const L = S.foesUp(); setAim(L[(L.findIndex(f => f.i === aim) + 1) % L.length].i); } else if (e.key === 'Escape' && at !== 'top') go('top'); else if (/^Arrow/.test(e.key)) { moveFocus([...box.children], e.key); e.preventDefault(); } };
  $('#bminus').onclick = () => set(boost - 1); $('#bplus').onclick = () => set(boost + 1); show(); box.children[0].focus({ preventScroll: true }); hint(c);
}); }
// 矢印キーで、その向きにある一番近いボタンへ移る
function moveFocus(B, key) { const i = Math.max(0, B.indexOf(document.activeElement)), me = B[i].getBoundingClientRect(), v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key]; let best = null, bd = 1e9; for (const b of B) { const r = b.getBoundingClientRect(), dx = r.x + r.width / 2 - me.x - me.width / 2, dy = r.y + r.height / 2 - me.y - me.height / 2, f = dx * v[0] + dy * v[1], s = Math.abs(dx * v[1]) + Math.abs(dy * v[0]); if (b !== B[i] && !b.disabled && f > 4 && f + s * 2 < bd) { bd = f + s * 2; best = b; } } if (best) best.focus({ preventScroll: true }); }
// 初めての場面で一度だけ出す、短い手引き
function hint(c) { const b = S.foes[aim], up = S.foesUp(), tip = (k, s) => { if (shownTip[k]) return false; shownTip[k] = 1; note(s); return true; }, ch = up.find(f => f.charge); b.broken && tip('break', `構えが崩れた! 今はダメージが2倍。${S.cats.length > 1 ? '気合いをためた猫で' : '気合いを＋で使って'}、強い技を使おう`) || ch && tip('charge', `次の番に${ch.tame.then.name}が来る。構えを0にすれば止められる。難しければ守ろう`) || S.ougiOk() && c.ougiOn && tip('ougi', S.cats.length > 1 ? '気が満ちた。どの猫でも奥義を1回使える' : `気が満ちた。奥義「${c.ougi}」が使える`) || up.length > 1 && tip('aim', '敵を押すと、ねらう相手を変えられる') || !b.known.length && tip('weak', `「?」は${b.name}の弱点。いろいろな攻撃を当てて、見つけよう`) || b.known.length && tip('known', '弱点に当てるたび、構えが1減る。0にすると崩れる') || c.kiai > 2 && tip('kiai', '気合いがたまっている。＋で使うと、攻撃の回数や威力が増える'); }

/* ---------- 出来事を見せる ---------- */
const W = n => Scene.wait(n);
async function showHit(e, a, big) {
  if (e.eat) { const [x, y] = Scene.face(e.f), B = Scene.foes[e.f]; B.s = 2; snd('spit'); Scene.add(26, u => { const g = Scene.g; for (let i = 0; i < 9; i++) { const q = i * 2.3, d = 34 * (1 - u); ell(g, x + Math.cos(q) * d, y + 8 + Math.sin(q) * d * .8, 5 * (1 - u) + 1, 4 * (1 - u) + 1); fs(g, '#141826'); } }); Scene.text('ごくり', x, y - 16, { size: 20, c: '#b0c0ff', pop: true }); await W(22); if (e.dmg) Scene.text('+' + e.dmg, x, y - 2, { size: 17, c: '#90f0a0' }); paint(); B.s = 0; return; }
  const [x, y] = Scene.face(e.f), z = S.foes[e.f].art === 'oboro' ? 1 : .6, X = x + (Math.random() - .5) * 26 * z, Y = y + (Math.random() - .5) * 22 * z; Scene.burst(e.kind, X, Y, big); Scene.foes[e.f].hit = 12; Scene.shake(big || e.broken ? 9 : 4); snd(e.kind === '刀' || e.kind === '槍' ? 'slash' : e.kind === '爆' || e.kind === '火' ? 'boom' : 'hit'); cry(e.f, 'Hit', 'hit');
  Scene.text(String(e.dmg), X, Y - 8, { size: e.broken || big ? 24 : 17, c: e.broken ? ['#fff6c0', '#ffb030'] : e.weak ? ['#fff', '#ffd070'] : '#fff', pop: true }); if (e.te) { Scene.text(['', '', '二の手', '三の手', '四の手!'][e.te], X, Y - 34, { size: 13 + e.te * 2, c: ['', '', '#a8f0c0', '#ffe070', '#ff9a50'][e.te], pop: true, len: 62 }); snd(e.te === 4 ? 'kiFull' : 'combo'); } if (e.weak && !e.broken) Scene.text('弱点', X, Y + 15, { size: 11, c: '#ffe070', len: 40 }); if (e.reveal) snd('item'); paint();
}
async function swing(i, kind, to) { const c = Scene.cats[i];
  if (kind === '刀') { c.chain = swing.n++ % 2; c.arm = 'slash'; c.at = 17; await W(7); } else { c.arm = kind === '爆' ? 'bomb' : 'throw'; c.at = 18; await W(kind === '爆' ? 8 : 5); snd(kind === '爆' || kind === '墨' ? 'throw' : kind === '火' ? 'oboroFire' : kind === '風' ? 'kaze' : 'throw'); await Scene.fly(kind, i, to); } }
swing.n = 0;
async function showAct(ev) {
  const A = ev.shift(), i = A.who, c = Scene.cats[i], a = A.a, hits = ev.filter(e => e.t === 'hit'), kind = hits[0] && hits[0].kind, to = hits[0] ? hits[0].f : 0, FACE = Scene.face(to); if (a.type !== 'ougi') banner((a.type === 'atk' ? KANA[a.kind] + 'の攻撃' : A.name) + (A.boost ? `  気合い${A.boost}` : '')); if (A.boost) { c.glow = '#ffb040'; Scene.say(i, '気合い!', '#ffc050', 15); snd('kiFull'); await W(18); }
  if (a.type === 'ougi') { snd('taiko'); try { Snd.shout(S.cats[i].who); } catch (e) { } app.classList.add('cut'); await Scene.cutin(S.cats[i].who, A.name); app.classList.remove('cut'); await Scene.dim(1); }
  // 技には、技ごとの動きがある(waza.js)。ないものは、攻撃の種類ごとの動き
  const Z = a.type === 'tsure' ? Waza.tsure[S.tsure.id] : Waza.cat[a.type === 'skill' ? S.cats[i].skills[a.i].id : a.type], X = { i, c, a, to, face: FACE, boost: A.boost }; swing.n = 0; c.step = 0;
  const near = Z ? Z.near : kind === '刀'; if (near) { c.leg = 'run'; await Promise.all([Scene.move(c, 'dx', FACE[0] + 44 - c.x, 12), Scene.move(c, 'dy', Math.min(160, Scene.foes[to].y) - 2 - c.y, 12)]); c.leg = 'idle'; }
  if (a.type === 'ougi') ougiArt(S.cats[i].who, FACE); if (Z && Z.start) await Z.start(X);
  let n = 0; for (const e of ev) { follow(e);
    if (e.t === 'hit') { if (a.type === 'ougi') { if (S.cats[i].who === 0) { c.arm = 'slash'; c.at = 15; await W(9); } else if (!n) await W(44); } else if (Z) { X.to = e.f; X.face = Scene.face(e.f); await Z.hit(X, n); } else await swing(i, e.kind, e.f); await showHit(e, a, a.type === 'ougi' || a.type === 'skill' && hits.length === 1); if (hits.length > 1) await W(5); n++; }
    else if (e.t === 'break') { const [x, y] = Scene.face(e.f); Scene.foes[e.f].s = 3; Scene.flash(1); Scene.shake(14); cry(e.f, 'Stun', 'rattle'); snd('slam'); banner('構え崩し!'); Scene.text('崩', x, y - 34, { size: S.foes[e.f].art === 'oboro' ? 42 : 32, c: ['#fff6c0', '#ff9a30'], o: '#5a1410', len: 70, pop: true }); paint(); await W(34); }
    else if (e.t === 'story') { paint(); await W(20); await endAct(c, near, a); sync(); if (opt.story) await opt.story(S, e); sync(); paint(); return; }
    else if (e.t === 'fall') { paint(); await fall(e.f); } else if (e.t === 'flee') { snd('kaze'); banner('その場をはなれた'); c.leg = 'run'; await Scene.move(c, 'dx', 130, 26); return; }
    else if (e.t === 'sp') { if (a.type === 'tsure') Scene.text('技力 +' + e.n, c.x, c.y - 64, { c: '#a0d0ff', size: 14 }); else Scene.say(i, '技力 +' + e.n, '#a0d0ff', 14); snd('save'); await W(20); }
    else if (e.t === 'heal') { const d = Scene.cats[e.who]; if (e.up) { d.down = false; try { Snd.meow('revive', S.cats[e.who].who); } catch (x) { } } if (e.n) Scene.say(e.who, '+' + e.n, '#90f0a0', 15); Scene.add(40, u => { const g = Scene.g; g.globalCompositeOperation = 'lighter'; glowAt(g, '#70ff90', d.x, d.y - 18 - u * 10, 30, 1 - u); }); if (!n++) snd('save'); }
    else if (e.t === 'guard') { c.arm = 'up'; c.at = 16; Scene.say(i, '守る', '#a0d8ff'); snd('clang'); await W(16); }
    else if (e.t === 'cover') { Scene.say(i, 'まかせて', '#a0d8ff', 15); snd('clang'); await W(20); } else if (e.t === 'up') { Scene.say(i, e.s, '#ffe070'); snd('item'); await W(14); }
    else if (e.t === 'see') { Scene.text(e.kind ? `弱点は「${e.kind}」` : '守りが弱まった', Scene.face(e.f)[0], Scene.face(e.f)[1] - 30, { size: 15, c: '#c0e0ff', len: 70 }); snd('item'); await W(22); } else if (e.t === 'kiai') { Scene.say(e.who, `気合い +${e.n}`, '#ffc050', 14); if (!Z) { c.arm = 'up'; c.at = 16; } snd('combo'); await W(24); }
    else if (e.t === 'modoru') { c.sealed = 0; Scene.say(i, '言葉がもどった', '#fff0b0', 15); snd('item'); Waza.modoru && Waza.modoru(c, e.n); await W(26); } else if (e.t === 'haya') { Scene.say(i, 'もう一度動ける', '#b0ffd0', 14); await W(14); }
    else if (e.t === 'hot') await atsui(e); else if (e.t === 'cool') { const [x, y] = Scene.face(e.f); Scene.foes[e.f].s = 0; Scene.foes[e.f].hot = V.foes[e.f].hot; Scene.text(e.stop ? 'ためが止まった' : e.n ? '熱が下がった' : 'びっくりしている', x, y - 30, { size: 15, c: '#a0e8ff', len: 70 }); paint(); await W(26); }
    else if (e.t === 'win') return win();
  }
  await W(a.type === 'tsure' && hits.length ? 40 : hits.length ? 12 : 8); await endAct(c, near, a); sync(); paint();
}
async function atsui(e) { const [x, y] = Scene.face(e.f); Scene.foes[e.f].hot = e.n; snd('oboroFire'); Scene.text('熱 ' + e.n, x, y - 34, { size: 13 + e.n * 2, c: ['#fff0a0', '#ff6030'], o: '#4a100c', len: 60, pop: true }); paint(); await W(20); }
// 技で動いた分を、元の所へ戻す
async function endAct(c) { const off = Math.abs(c.dx) + Math.abs(c.dy) + c.z > 1; c.trail = c.split = c.rot = c.chain = 0; c.leg = off ? c.z > 1 ? 'fall' : 'run' : 'idle'; await Promise.all([off && Scene.move(c, 'dx', 0, 12), off && Scene.move(c, 'dy', 0, 12), off && Scene.move(c, 'z', 0, 12), Scene.dark > .01 && Scene.dim(0)]); c.leg = 'idle'; }
function ougiArt(i, [x, y]) { const g = Scene.g;
  if (i === 0) Scene.add(70, (u, t) => hanafubuki(g, t + 40, 46, Math.min(1, (1 - u) * 4))); else if (i === 1) Scene.add(86, (u, t) => drawRyuHD(g, d => { const X = 400 - t * 5.4 + d; return [X, y + 8 + Math.sin(X / 34) * 20]; }, t, { L: 250, z: .8, op: (t >> 3) % 2, a: Math.min(1, (1 - u) * 6) }));
  else if (i === 2) { Scene.add(44, (u, t) => drawKamaHD(g, x, t < 20 ? -20 + (BYK + 20) * (t / 20) ** 2 : BYK, 1.1, t, clamp((t - 20) / 22, 0, 1), 0)); W(44).then(() => Scene.add(34, u => kamaBang(g, x, BYK - 30, u, 130))); snd('slam'); }
  else { Scene.add(92, (u, t) => kazeHD(g, t * 1.7, Math.min(1, t / 20, (1 - u) * 5))); Scene.add(80, (u, t) => { g.globalAlpha = Math.min(1, (1 - u) * 5); const v = Scene.view(); if (S.cats.length > 1) kuHD(g, HAIKU_, t, 262, 30, 21); else kuHD(g, HAIKU_, t, 222, v.y + 8, 17); }); // 一匹の戦いは、絵が大きく見えるので、句を内側に書く
    snd('kaze'); } }
const BYK = 148, HAIKU_ = ['夏草や', '兵どもが', '夢の跡']; // 松尾芭蕉
const LUNGE = { ate: 1, kiru: 1, tosshin: 1 };
async function showFoe(ev) {
  const E = ev.shift(), i = E.f, B = Scene.foes[i], big = S.foes[i].art === 'oboro', FACE = Scene.face(i), g = Scene.g; banner(E.name, true);
  if (E.k === 'tame') { V.foes[i].charge = true; B.s = 1; B.v = -1; cry(i, 'Growl', 'roar'); if (big) snd('oboroWind'); Scene.text('力をためている', FACE[0], FACE[1] - 34, { size: 15, c: '#ff9080', len: 80 }); paint(); await W(56); return; }
  const heavy = E.k === 'sharin' || S.foes[i].tame && S.foes[i].tame.then.name === E.name; if (heavy) await Scene.dim(.7, 8);
  const Z = Waza.foe[E.an], X = { B, d: Scene.cats[ev.find(e => e.t === 'ouch')?.who ?? 0], f: FACE, now: () => Scene.face(i), cry: (k, or) => cry(i, k, or) }; let n = 0;
  if (Z) { if (Z.go) await Z.go(X); }
  else if (E.k === 'tosshin') { B.s = 1; snd('oboroWind'); await W(20); B.s = 2; B.v = 1; snd('oboroGo'); await Scene.move(B, 'dx', 54, 9); }
  else if (E.k === 'sharin') { B.s = 2; B.v = 2; snd('oboroGo'); await Scene.move(B, 'dx', -40, 14); await Scene.move(B, 'dx', 92, 9); Scene.flash(.8); Scene.shake(16); snd('boom'); }
  else if (E.k === 'kishimi') { B.s = 4; snd('oboroGrowl'); Scene.shake(6); Scene.add(40, u => { for (let k = 0; k < 3; k++) { g.globalAlpha = 1 - u; g.beginPath(); g.arc(...FACE, 20 + (u * 200 + k * 26), -.7, .9); fs(g, null, '#c090ff', 3); } }); await W(20); }
  else if (E.k === 'hi') { B.s = big ? 4 : 2; cry(i, 'Breath', 'spit'); await W(18); }
  else if (LUNGE[E.k]) { B.leg = 'run'; await Scene.move(B, 'dx', -10, 9); cry(i, 'Go', 'throw'); await Scene.move(B, 'dx', Scene.cats[ev.find(e => e.t === 'ouch')?.who ?? 0].x - B.x - 34 * (E.k === 'kiru' ? 1 : .8), heavy ? 7 : 11); B.leg = 'idle'; }
  else if (E.k === 'namida') { cry(i, 'Cry', 'moan'); Scene.add(54, (u, t) => { g.globalAlpha = Math.min(1, (1 - u) * 3) * .8; for (let k = 0; k < 46; k++) { const x = (k * 61.7) % VW, y = (k * 37 + t * 7) % VH; fude(g, [[x, y], [x - 1.5, y + 8]], 1.1, '#a8d4ff', .2, .8, 2); } }); await W(26); }
  else { cry(i, 'Go', 'laugh'); await W(12); }
  const all = E.all; for (const e of ev) { follow(e);
    if (e.t === 'ouch') { const c = Scene.cats[e.who]; if (Z) { if (Z.hit) await Z.hit(X, c, n++); else if (!Z.still) B.s = 2; } else if (E.k === 'hi') { snd('oboroFire'); await Scene.over(13, u => { const x = lerp(FACE[0] + 14, c.x, u), y = lerp(FACE[1] + (big ? 14 : 4), c.y - 18, u); g.globalCompositeOperation = 'lighter'; glowAt(g, '#ff6020', x, y, 18); glowAt(g, '#ffe080', x, y, 9); }); }
      if (!Z && E.k === 'men') { snd('throw'); const n = heavy ? 9 : 3; await Scene.over(heavy ? 30 : 15, u => { for (let k = 0; k < n; k++) { const v = clamp(u * (1 + n * .09) - k * .09, 0, 1), a = k / n * TAU + u * 6, R = heavy ? 46 * (1 - v) : 12; g.save(); g.translate(lerp(FACE[0], c.x, v) + Math.cos(a) * R, lerp(FACE[1], c.y - 18, v) + Math.sin(a) * R); g.rotate(u * 7 + k); di(g, men7(heavy ? k % 4 : B.men), -11, -12.6, 22, 25); g.restore(); } }); }
      if (Z) ; else if (E.k === 'kiru') { B.s = 2; B.at = 17; await W(7); snd('slash'); Scene.burst('刀', c.x, c.y - 20, heavy); } else if (E.k === 'ate') { B.s = 2; B.at = 17; await W(4); }
      if (e.cover !== null) Scene.say(e.who, 'かばった', '#a0d8ff', 11); c.hurt = e.guard ? 8 : 20; c.hit = 14; Scene.shake(e.guard ? 3 : heavy ? 12 : 6); snd(e.guard ? 'clang' : 'hurt'); if (heavy && !big) { Scene.flash(.6); snd('boom'); } Scene.text(String(e.dmg), c.x, c.y - 30, { size: heavy ? 22 : 17, c: ['#ffe0e0', '#ff6060'], pop: true }); paint(); if (!all) await W(16); }
    else if (e.t === 'up') { Scene.say(e.who, e.s, '#ffe070', 15); snd('kiFull'); paint(); await W(26); }
    else if (e.t === 'drain') { Scene.say(e.who, `気合い −${e.n}`, '#c0a0ff', 13); snd('drip'); paint(); await W(16); }
    else if (e.t === 'saru') { const c = Scene.cats[e.who]; snd('kaze'); Waza.sarau && await Waza.sarau(X, c, e.name); Scene.say(e.who, `「${e.name}」をさらわれた`, '#d0c0ff', 14); paint(); await W(30); }
    else if (e.t === 'fheal') { Scene.text('+' + e.n, FACE[0], FACE[1] - 20, { size: 16, c: '#90f0a0' }); snd('save'); paint(); await W(26); }
    else if (e.t === 'down') { Scene.cats[e.who].down = true; try { Snd.meow('down', S.cats[e.who].who); } catch (x) { } Scene.say(e.who, '倒れた', '#ff9090'); paint(); await W(20); }
    else if (e.t === 'lose') { await W(30); if (Z && Z.end) await Z.end(X); if (heavy) await Scene.dim(0, 8); return; } }
  await W(all ? 24 : 6); if (Z && Z.end) await Z.end(X); B.s = 0; B.v = B.rot = B.chain = B.te = 0; B.sq = 1; B.leg = ''; if (B.z > 1) Scene.move(B, 'z', 0, 9); await Scene.move(B, 'dx', 0, 16); B.z = 0; if (heavy) await Scene.dim(0, 8); sync(); paint();
}
// 倒れた敵が消える。手合わせの相手は、消えずに参ったをする
async function fall(i) { const B = Scene.foes[i], F = S.foes[i], [x, y] = Scene.face(i); B.s = 3; B.gone = 0; cry(i, 'Die', 'die'); if (F.neko) { Scene.text(F.mairi || 'まいった!', x, y - 30, { size: 17, c: '#ffe0a0', len: 90 }); await W(50); return; } if (F.calm) { Scene.flash(1); await W(40); return; } const n = F.art === 'oboro' ? 6 : F.art === 'amano' ? 4 : 1; if (n > 1) { Bgm.play(null); Scene.shake(16); } for (let k = 0; k < n; k++) { Scene.burst('火', x + (Math.random() - .5) * 14 * n, y + (Math.random() - .5) * 8 * n, n > 1); if (n > 1) snd('boom'); await W(n > 1 ? 12 : 4); } if (n > 1) Scene.flash(1); await Scene.move(B, 'gone', 1, n > 1 ? 40 : 18); }
async function win() { sync(); paint(); if (opt.trial) Bgm.play(null); await Scene.dim(0); for (const c of Scene.cats) { c.dx = c.dy = c.z = c.rot = c.trail = c.split = 0; c.leg = 'idle'; if (!c.down) { c.arm = 'up'; c.at = 200; } } if (opt.trial) try { Snd.announce('clear'); } catch (e) { } else snd('win'); await W(opt.trial ? 70 : 46); }
function finish(ok) { const t = S.turn, up = S.alive().length; if (!ok) Bgm.play(null); $('#etitle').textContent = ok ? '討伐完了' : '全員倒れてしまった'; $('#emsg').textContent = ok ? `${t}ターンで討伐。構え崩し${S.breaks}回、立っていた猫は${up}匹。` : S.breaks ? '大車輪の前に構えを崩すか、みんなで守ると耐えやすくなります。' : '「?」の弱点を見つけて構えを0にすると、朧車は動けなくなります。'; $('#end').hidden = false; app.classList.remove('fight'); $('#again').focus(); }

/* ---------- 進行 ---------- */
// 一戦する。o: cats と foes(決まりごとの形)、bag 持ち物、flee 逃げられるか、bg 背景、bgm 曲、intro 始めの文、story 途中の場面、trial お試し版
async function fight(o = {}) {
  opt = o; const keep = Scene.field; $('#toast').classList.remove('on'); S = Battle.create({ cats: o.cats, foes: o.foes, bag: o.bag, flee: o.flee, tsure: o.tsure, tsunagi: o.tsunagi, chikai: o.chikai }); RPG.S = S; aim = 0; if (o.trial) shownTip = {};
  Scene.setBg(o.bg || 'machi'); Scene.reset(S.cats.map(c => c.who), S.foes.map(f => f.art)); Scene.field = null; layout.mode = S.cats.length > 1 ? 'four' : 'one'; layout(); for (const f of S.foes) if (f.masks) Scene.foes[f.i].men = f.masks[0].s;
  makeParty(); makeFoes(); $('#title').hidden = $('#end').hidden = true; app.classList.add('fight'); Scene.cats.forEach(c => { c.dx = 120; c.leg = 'run'; }); busy = true; S.preview(); sync(); paint(); note(''); Bgm.play(o.bgm || 'boss'); cry(0, 'In', 'kaze'); banner(o.intro || S.foes.map(f => f.name).join('と') + 'があらわれた', true);
  await Promise.all(Scene.cats.map((c, i) => Scene.move(c, 'dx', 0, 34 + i * 6))); Scene.cats.forEach(c => { c.leg = 'idle'; }); if (o.trial) try { Snd.announce('start'); } catch (e) { } await W(o.trial ? 40 : 16);
  while (!S.over) {
    const ev = S.advance(); sync(); for (const e of ev) { if (e.t === 'hot') { follow(e); await atsui(e); } if (e.t === 'recover') { Scene.foes[e.f].s = 0; if (!S.foes[e.f].masks) { banner(S.foes[e.f].name + 'が立ち直った', true); cry(e.f, 'Growl', 'rattle'); paint(); await W(34); } } if (e.t === 'mask') { const F = Scene.foes[e.f]; Scene.flash(.5); F.men = S.foes[e.f].masks[e.mask].s; snd('laugh'); banner(`${e.name}につけ替えた`, true); paint(); await W(46); } } paint();
    if (S.isFoe(S.actor)) { note(''); const q = S.foeAct(); if (q.length) await showFoe(q); } else { const a = await choose(S.cats[S.actor]); Scene.setOn(-1); note(''); app.dataset.boost = 0; await showAct(S.act(a)); } boost = 0;
  }
  if (!o.trial) { await W(S.over === 'win' ? 20 : 10); app.classList.remove('fight'); layout.mode = ''; Scene.field = keep; layout(); } return S;
}
async function trial() { await fight({ trial: true }); finish(S.over === 'win'); }
const RPG = window.RPG = { S: null, $, el, app, fight, trial, Bgm, snd, W, moveFocus, layout, tips: () => shownTip }; // 物語の側と、調べる時に使う
function layout() { // 横長は絵の上に部品を重ね、縦長は絵の下に並べる。町を歩く時は、縦長でも絵を大きく出す
  const w = innerWidth, h = innerHeight, port = h > w * .95, one = layout.mode === 'one', walk = !!Scene.field; app.classList.toggle('port', port); app.classList.toggle('walk', walk); let cw = Math.min(w, h * 16 / 9), ch = cw * 9 / 16, v = one ? { x: 40, y: 44, w: 298, h: 167.6 } : { x: 0, y: 0, w: VW, h: VH };
  if (port) { cw = Math.min(w, 640); v = one ? { x: 44, y: 40, w: 262, h: 160 } : { x: 4, y: 6, w: 296, h: 162 }; if (walk) v = { x: 0, y: 0, w: VH * .95, h: VH }; ch = cw * v.h / v.w; const cap = h * .42; if (walk) { ch = Math.min(h - 260, h * .58); v.w = Math.min(VW, VH * cw / ch); ch = cw * VH / v.w; } else if (ch > cap) { cw *= cap / ch; ch = cap; } }
  app.style.setProperty('--u', (port ? Math.min(w, 560) / 56 : cw / 100) + 'px'); app.style.setProperty('--w', cw + 'px'); app.style.setProperty('--h', ch + 'px'); Scene.setView(v); Scene.size(cw, ch);
}
addEventListener('resize', layout); addEventListener('keydown', e => { if (app.classList.contains('ask') && choose.key) choose.key(e); });
// 絵の中の敵を押しても、ねらいを変えられる
$('#scene').addEventListener('pointerdown', e => { if (busy || Scene.field || !S || S.foes.length < 2) return; const r = e.currentTarget.getBoundingClientRect(), v = Scene.view(), x = v.x + (e.clientX - r.x) / r.width * v.w, y = v.y + (e.clientY - r.y) / r.height * v.h; let b = -1, bd = 44; S.foesUp().forEach(f => { const [X, Y] = Scene.face(f.i), d = Math.hypot(X - x, Y - y); if (d < bd) { bd = d; b = f.i; } }); if (b >= 0) setAim(b); });
function sound() { const on = !Snd.mute; $('#mute').textContent = on ? '音を消す' : '音を出す'; Bgm.on = on; Bgm.sync(); }
$('#mute').onclick = () => { Snd.mute = !Snd.mute; sound(); }; $('#fast').onclick = e => { Scene.speed = Scene.speed === 1 ? 2 : 1; e.currentTarget.textContent = Scene.speed === 1 ? '速さ ふつう' : '速さ 2倍'; };
$('#go').onclick = $('#again').onclick = () => { Snd.unlock(); trial(); };
RPG.ready = (async () => {
  layout(); try { for (const n in FONT_DATA) { const f = new FontFace(n, `url(data:font/woff2;base64,${FONT_DATA[n]})`); await f.load(); document.fonts.add(f); } } catch (e) { }
  await new Promise(r => setTimeout(r, 30)); Scene.load(); Scene.setBg('machi'); Scene.reset([0], []); $('#go').disabled = false;
})();
})();
