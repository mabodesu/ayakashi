// 画面の部品と、戦いの進行。決まりごとは battle.js、絵は scene.js
(() => {
const $ = s => document.querySelector(s), el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const app = $('#app'), portraits = [], KANA = { 刀: 'かたな', 光: 'ひかり', 爆: 'ばくだん', 墨: 'すみ', 槍: 'やり', 火: 'ひ', 弓: 'ゆみ', 風: 'かぜ' };
let S = null, boost = 0, busy = true, onPick = null, shownTip = {};

/* ---------- 音楽 ---------- 曲は「あやかし討伐」の楽譜から、裏で計算して鳴らす */
const Bgm = {
  bufs: {}, want: null, node: null, now: null, on: true,
  load(n) { if (this.bufs[n] || !Snd.ac) return; this.bufs[n] = 'wait'; const put = r => { const b = Snd.ac.createBuffer(2, r.L.length, r.sr); b.copyToChannel(r.L, 0); b.copyToChannel(r.R, 1); this.bufs[n] = b; this.sync(); }, slow = () => setTimeout(() => { const m = MusicLib(); put(m.render(m.SONGS[n])); }, 50);
    try { const w = new Worker(URL.createObjectURL(new Blob([`const m=(${MusicLib})();const r=m.render(m.SONGS[${JSON.stringify(n)}]);postMessage(r,[r.L.buffer,r.R.buffer])`], { type: 'text/javascript' }))); w.onmessage = e => { put(e.data); w.terminate(); }; w.onerror = () => { w.terminate(); slow(); }; } catch (e) { slow(); } },
  play(n) { this.want = n; if (n) this.load(n); this.sync(); },
  sync() { const a = Snd.ac; if (!a) return; const n = this.on ? this.want : null; if (n === this.now) return; if (this.node) { const o = this.node; o.g.gain.setTargetAtTime(0, a.currentTime, .2); o.s.stop(a.currentTime + 1.2); this.node = null; } this.now = null; if (!n || !(this.bufs[n] instanceof AudioBuffer)) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = this.bufs[n]; s.loop = true; g.gain.value = .32; s.connect(g).connect(a.destination); s.start(); this.node = { s, g }; this.now = n; }
};
// 画面に出している値。決まりごとの側は先に計算が終わるので、見せる順に合わせて少しずつ追いつかせる
let V = null; const sync = () => { const b = S.boss; V = { hp: b.hp, shield: b.shield, broken: b.broken > 0, known: [...b.known], charge: b.charge, soft: b.soft, ki: S.ki, cats: S.cats.map(c => c.hp) }; };
function follow(e) { if (e.t === 'hit') { V.hp = e.hp; if (!V.broken) V.shield = e.shield; if (e.reveal) V.known.push(e.kind); } else if (e.t === 'break') { V.broken = true; V.charge = false; } else if (e.t === 'see' && e.kind) V.known.push(e.kind); else if (e.t === 'ouch' || e.t === 'heal') V.cats[e.who] = e.hp; }
const snd = (k, x) => { try { Snd.play(k, x); } catch (e) { } };

/* ---------- 画面の部品 ---------- */
function makeParty() { const P = $('#party'); P.textContent = ''; S.cats.forEach((c, i) => { const b = el('button', 'card'); b.type = 'button'; b.dataset.i = i; b.innerHTML = `<img alt="" src="${portraits[i]}"><span class="nm"></span><span class="st"></span><span class="hp"><i></i></span><span class="hv"></span><span class="sv"></span><span class="ka" role="img">${'<i></i>'.repeat(5)}</span>`; b.querySelector('.nm').textContent = c.name; b.disabled = true; b.onclick = () => onPick && onPick(i); P.append(b); }); }
function paint() {
  S.cats.forEach((c, i) => { const b = $('#party').children[i], hp = V.cats[i]; b.classList.toggle('now', S.actor === i && !busy); b.classList.toggle('down', hp <= 0); b.classList.toggle('low', hp > 0 && hp < c.max * .3); b.querySelector('.hp i').style.width = hp / c.max * 100 + '%'; b.querySelector('.hv').textContent = hp; b.querySelector('.sv').textContent = '技 ' + c.sp; const mine = S.actor === i && !busy ? boost : 0;
    const K = b.querySelector('.ka'); K.setAttribute('aria-label', `気合い ${c.kiai}`); [...K.children].forEach((d, k) => { d.className = k < c.kiai ? k >= c.kiai - mine ? 'use' : 'on' : ''; }); b.querySelector('.st').textContent = hp <= 0 ? '倒れた' : [c.atkUp ? '攻↑' : '', c.guard ? '守' : '', c.cover ? 'かばう' : ''].filter(Boolean).join(' '); Scene.cats[i].glow = hp <= 0 ? null : c.cover ? '#70c0ff' : c.atkUp ? '#ffe070' : null; });
  const b = { ...S.boss, ...V }; $('#shield').textContent = b.broken ? '崩' : b.shield; $('#shield').className = b.broken ? 'broken' : ''; $('#shield').setAttribute('aria-label', b.broken ? '構えが崩れている' : `構え ${b.shield}`); $('#fhp i').style.width = b.hp / b.max * 100 + '%'; $('#fst').textContent = [b.charge ? '力をためている!' : '', b.soft ? '守り↓' : ''].filter(Boolean).join(' ');
  const W = $('#weak'); W.textContent = ''; for (const k of b.weak) { const q = b.known.includes(k), e = el('span', q ? 'k' : 'k q', q ? k : '?'); e.title = q ? KANA[k] : 'まだ分からない弱点'; W.append(e); }
  const ki = Math.round(V.ki); $('#ki').style.setProperty('--ki', ki); $('#ki').classList.toggle('full', (ki >= 100)); $('#ki span').textContent = (ki >= 100) ? '奥義が使える' : `気 ${ki}`; order();
}
function order() { const O = $('#order'); O.textContent = ''; const row = (L, cls) => { const r = el('span', 'row ' + cls); for (const w of L) { const f = el('span', w === 'boss' ? 'f b' : 'f'), i = el('img'); i.src = w === 'boss' ? portraits[4] : portraits[w]; i.alt = w === 'boss' ? S.boss.name : S.cats[w].name; f.append(i); r.append(f); } return r; }; O.append(row(S.order.slice(Math.max(0, S.i)), 'cur'), el('b', '', '次'), row(S.over ? [] : S.preview(), 'nxt')); }
function banner(s, foe) { const b = $('#banner'); b.textContent = s; b.className = foe ? 'foe on' : 'on'; clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('on'), 1300 / Scene.speed); }
const note = s => { $('#note').textContent = s; };

/* ---------- 命令を選ぶ ---------- */
function commands(c) {
  const A = c.kinds.map(k => ({ a: { type: 'atk', kind: k }, n: k, sub: () => `${boost + 1}回`, cls: 'atk', note: () => `${KANA[k]}で${boost + 1}回攻撃。${S.boss.known.includes(k) ? '弱点。当てるたびに構えが1減る' : S.boss.miss.includes(k) ? '弱点ではない' : '弱点かどうかは、当てると分かる'}`, mark: S.boss.known.includes(k) ? 'good' : S.boss.miss.includes(k) ? 'bad' : '' }));
  c.skills.forEach((s, i) => A.push({ a: { type: 'skill', i }, n: s.name, sub: () => `${s.kind ? s.kind + '・' : ''}技${s.cost}`, cls: 'skill', ally: s.ally, note: () => s.note + (s.kind && boost ? `。威力${Battle.BAI[boost]}倍` : s.ally && boost ? `。今は${1 + boost}渡す` : s.heal && boost ? `。回復${1 + boost * .5}倍` : ''), mark: s.kind && S.boss.known.includes(s.kind) ? 'good' : '' }));
  A.push({ a: { type: 'ougi' }, n: c.ougi, sub: () => '奥義', cls: 'ougi', note: () => c.ougiNote }, { a: { type: 'guard' }, n: '守る', sub: () => '', cls: 'guard', note: () => '次の自分の番まで、ダメージが半分。次のターンは先に動ける' }); return A;
}
function choose(c) { return new Promise(done => {
  boost = 0; busy = false; Scene.setOn(c.id); app.classList.add('ask'); $('#who').textContent = c.name; const box = $('#cmd'), L = commands(c);
  const end = a => { box.textContent = ''; onPick = null; Scene.setPick(false); app.classList.remove('ask', 'ally'); busy = true; for (const b of $('#party').children) b.disabled = true; $('#cmdbar').onkeydown = null; done({ ...a, boost }); };
  const set = n => { n = clamp(n, 0, Math.min(3, c.kiai)); if (n !== boost) snd(n > boost ? 'combo' : 'drip'); boost = n; show(); };
  function show() {
    $('#bn').textContent = boost; $('#bminus').disabled = !boost; $('#bplus').disabled = boost >= Math.min(3, c.kiai); app.dataset.boost = boost; const at = [...box.children].indexOf(document.activeElement); box.textContent = '';
    for (const o of L) { const why = S.why(c, o.a), b = el('button', `c ${o.cls} ${o.mark || ''}`); b.type = 'button'; b.append(el('b', '', o.n), el('small', '', o.sub())); b.setAttribute('aria-disabled', !!why); const tell = () => note(why ? `${why}。${o.note()}` : o.note()); b.onfocus = b.onmouseenter = tell; b.onclick = () => { if (why) { tell(); snd('clang'); return; } snd('pick'); if (o.ally) ally(o); else end(o.a); }; box.append(b); }
    if (at >= 0) box.children[at].focus({ preventScroll: true }); paint();
  }
  function ally(o) { app.classList.add('ally'); box.textContent = ''; note('だれに渡す? 仲間を選んでください'); Scene.setPick(true); for (const x of S.cats) { const b = el('button', 'c skill'); b.type = 'button'; b.append(el('b', '', x.name), el('small', '', `気合い ${x.kiai}`)); b.disabled = x === c || x.hp <= 0; b.onclick = () => { snd('pick'); end({ ...o.a, ally: x.id }); }; box.append(b); $('#party').children[x.id].disabled = b.disabled; } const q = el('button', 'c guard back'); q.type = 'button'; q.append(el('b', '', '戻る')); q.onclick = back; box.append(q); onPick = i => { snd('pick'); end({ ...o.a, ally: i }); }; box.querySelector('button:not(:disabled)').focus({ preventScroll: true }); }
  function back() { app.classList.remove('ally'); onPick = null; Scene.setPick(false); for (const b of $('#party').children) b.disabled = true; show(); box.children[0].focus({ preventScroll: true }); }
  choose.key = e => { if (e.key === 'q' || e.key === 'Q') set(boost - 1); else if (e.key === 'e' || e.key === 'E') set(boost + 1); else if (e.key === 'Escape' && app.classList.contains('ally')) back(); else if (/^Arrow/.test(e.key)) { const B = [...box.children], i = Math.max(0, B.indexOf(document.activeElement)), me = B[i].getBoundingClientRect(), v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; let best = null, bd = 1e9; for (const b of B) { const r = b.getBoundingClientRect(), dx = r.x + r.width / 2 - me.x - me.width / 2, dy = r.y + r.height / 2 - me.y - me.height / 2, f = dx * v[0] + dy * v[1], s = Math.abs(dx * v[1]) + Math.abs(dy * v[0]); if (b !== B[i] && !b.disabled && f > 4 && f + s * 2 < bd) { bd = f + s * 2; best = b; } } if (best) best.focus({ preventScroll: true }); e.preventDefault(); } };
  $('#bminus').onclick = () => set(boost - 1); $('#bplus').onclick = () => set(boost + 1); show(); box.children[0].focus({ preventScroll: true }); hint(c);
}); }
// 初めての場面で一度だけ出す、短い手引き
function hint(c) { const b = S.boss, tip = (k, s) => { if (shownTip[k]) return false; shownTip[k] = 1; note(s); return true; }; b.broken && tip('break', '構えが崩れた! 今はダメージが2倍。気合いをためた猫で、強い技を使おう') || b.charge && tip('charge', '次の番に大車輪が来る。構えを0にすれば止められる。難しければ守ろう') || S.ougiOk() && tip('ougi', '気が満ちた。どの猫でも奥義を1回使える') || !b.known.length && tip('weak', '「?」は朧車の弱点。いろいろな攻撃を当てて、見つけよう') || b.known.length && tip('known', '弱点に当てるたび、構えが1減る。0にすると崩れる') || c.kiai > 2 && tip('kiai', '気合いがたまっている。＋で使うと、攻撃の回数や威力が増える'); }

/* ---------- 出来事を見せる ---------- */
const W = n => Scene.wait(n);
async function showHit(e, a, big) {
  const [x, y] = Scene.FACE, X = x + (Math.random() - .5) * 26, Y = y + (Math.random() - .5) * 22; Scene.burst(e.kind, X, Y, big); Scene.boss.hit = 12; Scene.shake(big || e.broken ? 9 : 4); snd(e.kind === '刀' || e.kind === '槍' ? 'slash' : e.kind === '爆' || e.kind === '火' ? 'boom' : 'hit'); snd('oboroHit');
  Scene.text(String(e.dmg), X, Y - 8, { size: e.broken || big ? 24 : 17, c: e.broken ? ['#fff6c0', '#ffb030'] : e.weak ? ['#fff', '#ffd070'] : '#fff', pop: true }); if (e.weak && !e.broken) Scene.text('弱点', X, Y + 15, { size: 11, c: '#ffe070', len: 40 }); if (e.reveal) snd('item'); paint();
}
async function swing(i, kind, pow) { const c = Scene.cats[i];
  if (kind === '刀') { c.arm = 'slash'; c.at = 17; await W(7); } else { c.arm = kind === '爆' ? 'bomb' : 'throw'; c.at = 18; await W(kind === '爆' ? 8 : 5); snd(kind === '爆' || kind === '墨' ? 'throw' : kind === '火' ? 'oboroFire' : kind === '風' ? 'kaze' : 'throw'); await Scene.fly(kind, i); } }
async function showAct(ev) {
  const A = ev.shift(), i = A.who, c = Scene.cats[i], a = A.a, hits = ev.filter(e => e.t === 'hit'), kind = hits[0] && hits[0].kind; if (a.type !== 'ougi') banner((a.type === 'atk' ? KANA[a.kind] + 'の攻撃' : A.name) + (A.boost ? `  気合い${A.boost}` : '')); if (A.boost) { c.glow = '#ffb040'; Scene.say(i, '気合い!', '#ffc050', 15); snd('kiFull'); await W(18); }
  if (a.type === 'ougi') { snd('taiko'); try { Snd.shout(i); } catch (e) { } app.classList.add('cut'); await Scene.cutin(i, A.name); app.classList.remove('cut'); await Scene.dim(1); }
  const near = kind === '刀'; if (near) { c.leg = 'run'; await Promise.all([Scene.move(c, 'dx', Scene.FACE[0] + 44 - c.x, 12), Scene.move(c, 'dy', 146 - c.y, 12)]); c.leg = 'idle'; }
  if (a.type === 'ougi') ougiArt(i);
  let n = 0; for (const e of ev) { follow(e);
    if (e.t === 'hit') { if (a.type === 'ougi') { if (i === 0) { c.arm = 'slash'; c.at = 15; await W(9); } else if (!n) await W(44); } else await swing(i, e.kind); await showHit(e, a, a.type === 'ougi' || a.type === 'skill' && hits.length === 1); if (hits.length > 1) await W(5); n++; }
    else if (e.t === 'break') { Scene.boss.s = 3; Scene.flash(1); Scene.shake(14); snd('oboroStun'); snd('slam'); banner('構え崩し!'); Scene.text('崩', Scene.FACE[0], Scene.FACE[1] - 34, { size: 42, c: ['#fff6c0', '#ff9a30'], o: '#5a1410', len: 70, pop: true }); paint(); await W(34); }
    else if (e.t === 'heal') { const d = Scene.cats[e.who]; if (e.up) { d.down = false; try { Snd.meow('revive', e.who); } catch (x) { } } if (e.n) Scene.say(e.who, '+' + e.n, '#90f0a0', 15); Scene.add(40, u => { const g = Scene.g; g.globalCompositeOperation = 'lighter'; glowAt(g, '#70ff90', d.x, d.y - 18 - u * 10, 30, 1 - u); }); if (!n++) snd('save'); }
    else if (e.t === 'guard') { c.arm = 'up'; c.at = 16; Scene.say(i, '守る', '#a0d8ff'); snd('clang'); await W(16); }
    else if (e.t === 'cover') { Scene.say(i, 'まかせて', '#a0d8ff', 15); snd('clang'); await W(20); } else if (e.t === 'up') { Scene.say(i, e.s, '#ffe070'); snd('item'); await W(14); }
    else if (e.t === 'see') { Scene.text(e.kind ? `弱点は「${e.kind}」` : '守りが弱まった', Scene.FACE[0], Scene.FACE[1] - 30, { size: 15, c: '#c0e0ff', len: 70 }); snd('item'); await W(22); } else if (e.t === 'kiai') { Scene.say(e.who, `気合い +${e.n}`, '#ffc050', 14); Scene.cats[i].arm = 'up'; Scene.cats[i].at = 16; snd('combo'); await W(24); }
    else if (e.t === 'win') return win();
  }
  await W(hits.length ? 12 : 8); if (near) { c.leg = 'run'; await Promise.all([Scene.move(c, 'dx', 0, 12), Scene.move(c, 'dy', 0, 12)]); c.leg = 'idle'; } if (a.type === 'ougi') await Scene.dim(0); sync(); paint();
}
function ougiArt(i) { const g = Scene.g, [x, y] = Scene.FACE;
  if (i === 0) Scene.add(70, (u, t) => hanafubuki(g, t + 40, 46, Math.min(1, (1 - u) * 4))); else if (i === 1) Scene.add(86, (u, t) => drawRyuHD(g, d => { const X = 400 - t * 5.4 + d; return [X, y + 8 + Math.sin(X / 34) * 20]; }, t, { L: 250, z: .8, op: (t >> 3) % 2, a: Math.min(1, (1 - u) * 6) }));
  else if (i === 2) { Scene.add(44, (u, t) => drawKamaHD(g, x, t < 20 ? -20 + (BYK + 20) * (t / 20) ** 2 : BYK, 1.1, t, clamp((t - 20) / 22, 0, 1), 0)); W(44).then(() => Scene.add(34, u => kamaBang(g, x, BYK - 30, u, 130))); snd('slam'); }
  else { Scene.add(92, (u, t) => kazeHD(g, t * 1.7, Math.min(1, t / 20, (1 - u) * 5))); Scene.add(80, (u, t) => { g.globalAlpha = Math.min(1, (1 - u) * 5); kuHD(g, HAIKU_, t, 262, 30, 21); }); snd('kaze'); } }
const BYK = 148, HAIKU_ = ['夏草や', '兵どもが', '夢の跡']; // 松尾芭蕉
async function showBoss(ev) {
  const B = Scene.boss, E = ev.shift(); banner(E.name, true);
  if (E.k === 'tame') { V.charge = true; B.s = 1; B.v = -1; snd('oboroGrowl'); snd('oboroWind'); Scene.text('力をためている', Scene.FACE[0], Scene.FACE[1] - 34, { size: 15, c: '#ff9080', len: 80 }); paint(); await W(56); return; }
  if (E.k === 'tosshin') { B.s = 1; snd('oboroWind'); await W(20); B.s = 2; B.v = 1; snd('oboroGo'); await Scene.move(B, 'dx', 54, 9); }
  else if (E.k === 'sharin') { await Scene.dim(.7, 8); B.s = 2; B.v = 2; snd('oboroGo'); await Scene.move(B, 'dx', -40, 14); await Scene.move(B, 'dx', 92, 9); Scene.flash(.8); Scene.shake(16); snd('boom'); }
  else if (E.k === 'hi') { B.s = 4; snd('oboroBreath'); await W(18); } else { B.s = 4; snd('oboroGrowl'); Scene.shake(6); Scene.add(40, u => { const g = Scene.g; for (let k = 0; k < 3; k++) { g.globalAlpha = 1 - u; g.beginPath(); g.arc(...Scene.FACE, 20 + (u * 200 + k * 26), -.7, .9); fs(g, null, '#c090ff', 3); } }); await W(20); }
  const all = E.k === 'sharin' || E.k === 'kishimi'; for (const e of ev) { follow(e);
    if (e.t === 'ouch') { const c = Scene.cats[e.who]; if (E.k === 'hi') { snd('oboroFire'); await Scene.over(13, u => { const g = Scene.g, x = lerp(Scene.FACE[0] + 14, c.x, u), y = lerp(Scene.FACE[1] + 14, c.y - 18, u); g.globalCompositeOperation = 'lighter'; glowAt(g, '#ff6020', x, y, 18); glowAt(g, '#ffe080', x, y, 9); }); }
      if (e.cover !== null) Scene.say(e.who, 'かばった', '#a0d8ff', 11); c.hurt = e.guard ? 8 : 20; c.hit = 14; Scene.shake(e.guard ? 3 : 6); snd(e.guard ? 'clang' : 'hurt'); Scene.text(String(e.dmg), c.x, c.y - 30, { size: 17, c: ['#ffe0e0', '#ff6060'], pop: true }); paint(); if (!all) await W(16); }
    else if (e.t === 'down') { Scene.cats[e.who].down = true; try { Snd.meow('down', e.who); } catch (x) { } Scene.say(e.who, '倒れた', '#ff9090'); paint(); await W(20); }
    else if (e.t === 'lose') { await W(30); return finish(false); } }
  await W(all ? 24 : 6); B.s = 0; B.v = 0; await Scene.move(B, 'dx', 0, 16); if (E.k === 'sharin') await Scene.dim(0, 8); sync(); paint();
}
async function win() { sync(); Scene.boss.s = 3; paint(); snd('oboroDie'); Bgm.play(null); Scene.shake(16); for (let i = 0; i < 6; i++) { Scene.burst('火', Scene.FACE[0] - 50 + Math.random() * 80, Scene.FACE[1] - 10 + Math.random() * 50, true); snd('boom'); await W(12); } Scene.flash(1); await Scene.move(Scene.boss, 'gone', 1, 40); await Scene.dim(0); for (const c of Scene.cats) { c.dx = c.dy = 0; c.leg = 'idle'; if (!c.down) { c.arm = 'up'; c.at = 200; } } try { Snd.announce('clear'); } catch (e) { } await W(70); finish(true); }
function finish(ok) { const t = S.turn, up = S.alive().length; if (!ok) Bgm.play(null); $('#etitle').textContent = ok ? '討伐完了' : '全員倒れてしまった'; $('#emsg').textContent = ok ? `${t}ターンで討伐。構え崩し${S.breaks}回、立っていた猫は${up}匹。` : S.breaks ? '大車輪の前に構えを崩すか、みんなで守ると耐えやすくなります。' : '「?」の弱点を見つけて構えを0にすると、朧車は動けなくなります。'; $('#end').hidden = false; app.classList.remove('fight'); $('#again').focus(); }

/* ---------- 進行 ---------- */
async function battle() {
  S = Battle.create(); RPG.S = S; Scene.reset(); shownTip = {}; makeParty(); $('#title').hidden = $('#end').hidden = true; app.classList.add('fight'); Scene.cats.forEach(c => { c.dx = 120; c.leg = 'run'; }); busy = true; S.preview(); sync(); paint(); note(''); Bgm.play('boss'); snd('oboroIn'); banner('朧車があらわれた', true);
  await Promise.all(Scene.cats.map((c, i) => Scene.move(c, 'dx', 0, 34 + i * 6))); Scene.cats.forEach(c => { c.leg = 'idle'; }); try { Snd.announce('start'); } catch (e) { } await W(40);
  while (!S.over) {
    const ev = S.advance(); sync(); for (const e of ev) { if (e.t === 'recover') { Scene.boss.s = 0; banner('朧車が立ち直った', true); snd('oboroGrowl'); paint(); await W(34); } } paint();
    if (S.actor === 'boss') { note(''); const q = S.bossAct(); if (q.length) await showBoss(q); } else { const a = await choose(S.cats[S.actor]); Scene.setOn(-1); note(''); app.dataset.boost = 0; await showAct(S.act(a)); } boost = 0;
  }
}
const RPG = window.RPG = { S: null }; // 調べる時に、外から戦いの様子を見るため
function layout() { // 横長は絵の上に部品を重ね、縦長は絵の下に並べる
  const w = innerWidth, h = innerHeight, port = h > w * .95; app.classList.toggle('port', port); let cw = Math.min(w, h * 16 / 9), ch = cw * 9 / 16, v = { x: 0, y: 0, w: VW, h: VH }; if (port) { cw = Math.min(w, 640); v = { x: 4, y: 6, w: 296, h: 162 }; ch = cw * v.h / v.w; const cap = h * .42; if (ch > cap) { cw *= cap / ch; ch = cap; } }
  app.style.setProperty('--u', (port ? Math.min(w, 560) / 56 : cw / 100) + 'px'); app.style.setProperty('--w', cw + 'px'); app.style.setProperty('--h', ch + 'px'); Scene.setView(v); Scene.size(cw, ch);
}
addEventListener('resize', layout); addEventListener('keydown', e => { if (app.classList.contains('ask') && choose.key) choose.key(e); });
function sound() { const on = !Snd.mute; $('#mute').textContent = on ? '音を消す' : '音を出す'; Bgm.on = on; Bgm.sync(); }
$('#mute').onclick = () => { Snd.mute = !Snd.mute; sound(); }; $('#fast').onclick = e => { Scene.speed = Scene.speed === 1 ? 2 : 1; e.currentTarget.textContent = Scene.speed === 1 ? '速さ ふつう' : '速さ 2倍'; };
$('#go').onclick = $('#again').onclick = () => { Snd.unlock(); battle(); };
(async () => {
  layout(); try { for (const n in FONT_DATA) { const f = new FontFace(n, `url(data:font/woff2;base64,${FONT_DATA[n]})`); await f.load(); document.fonts.add(f); } } catch (e) { }
  await new Promise(r => setTimeout(r, 30)); Scene.load(); for (let i = 0; i < 4; i++) portraits.push(catHead(0, i).c.toDataURL()); portraits.push(hs(62, 62, q => { q.translate(4, 72); drawOboroHD(q, { s: 0, roll: 0, x: 0 }, 60); }, 4).c.toDataURL()); $('#go').disabled = false; $('#go').textContent = '戦いを始める'; $('#go').focus();
})();
})();
