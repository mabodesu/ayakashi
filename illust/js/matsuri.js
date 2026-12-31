// 第五幕 夏祭りの太鼓合戦。お囃子の拍子に合わせて、赤は「斬る」、青は「跳ぶ」で打つ。連打の茶釜は、どちらのボタンでもよい。
// ここは譜面、拍子の判定、音とのそろえ方、妖怪の踊り、ボス、音。絵は hd28_matsuri.js(祭り)と hd29_yokai10.js(妖怪)
const STAGE5 = {
  name: '夏祭りの太鼓合戦', num: '第五幕', bgm: 'fes1', bossBgm: 'boss5', boss: 'gyobu', bossName: '隠神刑部', mt: 1, w: VW, bossX: 1e6, pits: [], platforms: [], tofu: [], coins: [], barrels: [], spawns: [], waves: [], haz: [], climbs: [], houses: [], neko: [], captives: [], fue: [],
  zones: [[0, '祭りの参道'], [1000, '踊りやぐら'], [2000, '太鼓合戦']], jizo: [1000, 2000]
};
STAGES.push(STAGE5);
// 譜面。1つの文字列が1小節で、字の数で等分する。d 斬る、k 跳ぶ、D 大きな斬る(点が倍)、R= 連打、- 休み。頭に : があれば、相手の手本(次の小節で同じに打つ)、~ は木の葉に化けて来る
const FES = [
  { song: 'fes1', bpm: 120, name: '祭りの参道', c: '-|-|d---d---|d---d---|d---k---|d---k---|d-d-d---|k-k-d---|d-d-k---|d-d-k-k-|d-d-dd--|R======-|d---k---|d-d-k---|d-k-d-k-|d-d-dd--|d-dd----|k-dd----|d-dd-d--|k-k-d---|d-d-k-k-|d-d-dd--|k-k-dd--|d-dd-k--|R======-|D-------' },
  { song: 'fes2', bpm: 132, name: '踊りやぐら', c: '-|-|:d---d---|:d-d-k---|:k-k-d---|:d-dd----|:d-dd-k--|:k-dd-k--|:d-k-dd--|:d-d-dd-k|:dd-dd---|:k-k-dd--|:dd-k-dd-|:d-kd-k--|:dd-dd-k-|:d-dd-dd-|R=======|D-------' },
  { song: 'boss5', bpm: 150, name: '太鼓合戦', boss: 1, turn: 20, back: 30, c: '-|-|d-d-d-d-|d-d-k---|d-dd-d--|k-k-d---|dd-d-k--|dd-dk---|d-k-d-k-|dd-dd---|k-dd-k--|dd-dd-k-|d-dd-dd-|k---k---|dd-k-dd-|R======-|d-kd-kd-|dd-dd-k-|dkd-dkd-|D---D---|-|-|d-d-k-k-|ddd-k---|ddd-ddd-|k-k-dd--|~dd-kd-k-|~ddd-k-k-|~d-dkd-dk|R======-|~ddd-dkd-|~k-kk-k--|~dddd-k--|~dkdk-d--|ddd-ddd-|kk-dd-k-|dddddd--|k-k-k-k-|R=======|D-------' }
];
const FES_RYO = .055, FES_KA = .12, FESX = 112, FESV = 150; // 良と可の幅(秒)、打つ所の横の位置、流れる速さ(1秒に進む幅)
const FESY = { d: GY - 20, k: GY - 80, r: GY - 24 }; // 打つ所の高さ
function fesNotes(P) {
  const L = [], B = 240 / P.bpm; let bar = 0; for (let s of P.c.split('|')) { const call = s[0] === ':', leaf = s[0] === '~'; if (call || leaf) s = s.slice(1); const put = (b, x) => { for (let i = 0; i < s.length; i++) { const t = (b + i / s.length) * B, c = s[i]; if ('dkD'.includes(c)) L.push({ t, k: c.toLowerCase(), big: c === 'D' ? 1 : 0, st: 0, leaf, ...x }); else if (c === 'R') { let j = i; while (s[j + 1] === '=') j++; L.push({ t, k: 'r', end: (b + (j + 1) / s.length) * B, st: 0, n: 0, ...x }); } } }; if (call) { put(bar++, { call: 1 }); } put(bar++, {}); } return { L, bars: bar, B };
}
/* ---------- 音とのそろえ方 ---------- 曲の今の位置を音の時計から読み、そこから「遅れ」を引いた時を、絵と判定の両方に使う */
const Mz = {
  node: null, g: null, t0: 0, off: null,
  lag() { if (this.off === null) { let v = NaN; try { v = parseFloat(localStorage.getItem('ayakashi-il-zure')); } catch (e) {} const a = Snd.ac; if (!isNaN(v)) this.off = v; else return clamp((a && (a.outputLatency || a.baseLatency) || .02) + .03, .03, .3); } return this.off; },
  set(v) { this.off = clamp(v, -.05, .6); try { localStorage.setItem('ayakashi-il-zure', this.off.toFixed(3)); } catch (e) {} },
  saved() { try { return localStorage.getItem('ayakashi-il-zure') !== null; } catch (e) { return true; } },
  live() { return !!Snd.ac && Snd.ac.state === 'running' && !G.auto; },
  raw() { return this.node && this.live() ? Snd.ac.currentTime - this.t0 : null; },
  level() { return Music.on && !Snd.mute ? .5 : 0; },
  start(n, at) { this.stop(); const b = Music.bufs[n]; if (!b || !this.live()) return; const a = Snd.ac, s = a.createBufferSource(), g = a.createGain(), w = .03; at = Math.max(0, at); if (at >= b.duration) return; s.buffer = b; g.gain.value = 0; g.gain.setTargetAtTime(this.level(), a.currentTime + w, .02); s.connect(g).connect(a.destination); s.start(a.currentTime + w, at); this.t0 = a.currentTime + w - at; this.node = s; this.g = g; this.lv = this.level(); },
  stop(f = .08) { if (!this.node) return; const t = Snd.ac.currentTime; this.g.gain.cancelScheduledValues(t); this.g.gain.setTargetAtTime(0, t, f); try { this.node.stop(t + f * 6); } catch (e) {} this.node = null; },
  tick() { if (this.node && G.state !== 'play') this.stop(); else if (this.node && this.lv !== this.level()) { this.lv = this.level(); this.g.gain.setTargetAtTime(this.lv, Snd.ac.currentTime, .05); } }
};
/* ---------- 幕の進み方 ---------- ph: ready 始まる前、awase 音合わせ、play 曲の間、rest 曲のあと、mad 倒れて戻るところ */
function startFes(part = 0) {
  G.mz = { part: 0, ph: 'ready', w: 0, t: 0, sc: 0, pop: [], fly: [], bub: [], cmb: 0, best: 0, ryo: 0, ka: 0, fu: 0, bad: 0, good: 0, hop: 0, fever: 0, err: 0, tun: 0, call: 0, wave: 0, ring: [0, 0], hop0: 0 }; Object.assign(G.pl, { x: 70, y: GY, on: true, dir: 1 }); fesPart(part); G.nekoAll = 0; G.nekoN = 0;
}
function fesPart(i) { const M = G.mz, P = FES[i]; Object.assign(M, { part: i, P, ...fesNotes(P), t: -.6, ph: 'ready', w: 0, back: 0, r0: [M.ryo, M.ka, M.fu] }); G.boss = null; if (P.boss) { const n = M.L.filter(o => o.k !== 'r').length; G.boss = { kind: 'gyobu', max: n, hp: n, x: 306, y: GY, s: 'rise', t: 0, h: [], rage: 0, flash: 0, al: 1, dir: -1, hit: 0 }; } }
function fesFrom(i) { const p = G.pl; startFes(i); p.safe = p.x; G.cam = 0; G.falls = 1; G.hurts = 1; for (let j = 0; j < i; j++) G.jz[j] = 1; }
const fesTone = (k, big) => { Snd.play(k === 'k' ? 'fesKa' : 'fesDon'); if (big) Snd.play('fesDodon'); };
function fesStep(k, hit) {
  const M = G.mz, p = G.pl, B = G.boss; G.time++; if (G.intro && --G.intro === CALL) Snd.announce('start'); if (G.card && ++G.card.t > 130) G.card = null; if (G.zname && ++G.zname.t > 150) G.zname = null; if (G.upT > 0) G.upT--; if (G.stop > 0) G.stop = 0;
  p.x = 70; p.vx = M.ph === 'play' && !M.part && !p.dead ? p.C.spd : 0; p.dir = 1; p.anim += M.ph === 'play' && M.part === 0 ? .16 * p.C.spd : .05; if (p.at > 0 && !--p.at) p.arm = 'none'; if (p.inv > 0) p.inv--; if (p.hurt > 0) p.hurt--; M.w++; for (const i of [0, 1]) if (M.ring[i]) M.ring[i]--; if (M.wave) M.wave--; if (M.call) M.call--;
  M.pop = M.pop.filter(o => ++o.t < 40); M.fly = M.fly.filter(o => { o.t++; o.x += o.vx; o.y += o.vy; o.vy += .22; return o.t < 60; }); M.bub = M.bub.filter(o => ++o.t < 50);
  if (M.hop > 0) { M.hop--; p.y = GY - Math.sin(M.hop / 20 * Math.PI) * 50; } else if (!p.dead) p.y = GY; p.on = M.hop <= 0; stepFx(); if (B) fesBoss(B, M);
  if (p.dead) return fesDead(k); const btn = (hit('fire') ? 1 : 0) + (hit('jump') ? 2 : 0);
  if (M.ph === 'ready') { if (G.intro > 0 || !fesReady(M)) return; if (M.part === 0 && Mz.live() && !Snd.mute && !Mz.saved() || M.want) return fesAwase(); if (M.w < 70) return; if (!M.shown) { M.shown = 1; } M.ph = 'play'; if (M.part) showCard(M.P.name); if (B) { B.s = 'cha'; } return; }
  if (M.ph === 'awase') return awaseStep(k, btn); if (M.ph === 'rest') return fesRest(btn);
  // 時を進める。音が鳴っている間は音の時計に合わせ、大きくずれたら(一休みのあとなど)曲のほうを合わせ直す
  M.t += 1 / 60; const r = Mz.raw(); if (r !== null) { const e = r - Mz.lag() - M.t; if (e > .5 || e < -.4) Mz.start(M.P.song, M.t + Mz.lag()); else M.t += Math.abs(e) > .05 ? e : e * .1; } else if (Mz.live() && M.t > -.55) Mz.start(M.P.song, M.t + Mz.lag());
  M.beat = M.t / (M.B / 4); M.sc += M.part ? 0 : .9; if (M.fever > 0) { M.fever -= 1 / 60; if (M.fever <= 0) { M.fever = 0; Snd.play('hyu'); } }
  if (hit('sp') && G.ki >= KI && !M.fever) { G.ki = 0; M.fever = 8; G.ouN++; Snd.shout(p.who); Snd.play('fesFever'); G.shake = 6; showCard('お囃子の加護'); }
  if (hit('bomb') && p.bombs > 0) { let o = null, d = FES_KA; for (const n of M.L) if (!n.st && !n.call && n.k !== 'r' && Math.abs(n.t - M.t) < d) { d = Math.abs(n.t - M.t); o = n; } if (o) { p.bombs--; fesPose(o.k); fesTone(o.k, 1); fesGood(o, 0); } } // 助けのばち: どちらの色でも良になる
  if (btn === 3) { let o = null; for (const n of M.L) if (!n.st && !n.call && n.k !== 'r' && Math.abs(n.t - M.t) < FES_KA && (!o || Math.abs(n.t - M.t) < Math.abs(o.t - M.t))) o = n; fesHit(o ? o.k : 'd'); } /* 同時に押した時は、来ている色のほうで打つ */ else if (btn & 1) fesHit('d'); else if (btn & 2) fesHit('k');
  for (const n of M.L) {
    if (n.st) continue; const d = n.t - M.t; if (d > 2.4) break;
    if (n.call) { if (d <= 0) { n.st = 1; M.call = 14; M.ck = n.k; M.bub.push({ k: n.k, t: 0, x: 262 + M.bub.length % 4 * 16 }); Snd.play(n.k === 'k' ? 'nekoKa' : 'nekoDon', 280); } continue; }
    if (n.k === 'r') { if (d <= 0 && !n.on) n.on = 1; if (M.fever && n.on && G.time % 7 === 0) fesRoll(n); if (M.t > n.end) { n.st = 1; if (n.n > 4) fesPop('お見事', '#ffe070', FESY.r - 34); } continue; }
    if (M.fever && d <= 0) { fesGood(n, 0); continue; } if (-d > FES_KA) fesMiss(n);
  }
  if (B && !B.rage && M.t >= M.P.turn * M.B && B.s !== 'change') { B.s = 'change'; B.t = 0; Snd.play('gyobuMove'); }
  if (M.t >= M.bars * M.B - .2) fesEnd();
}
const fesReady = M => G.auto || !Mz.live() || !!Music.bufs[M.P.song] || (Music.prepare(M.P.song), M.w > 60 * 9); // 曲の用意を待つ。9秒たったら曲なしでも始める
const fesPop = (s, c, y, big) => G.mz.pop.push({ s, c, y, big, t: 0 });
function fesPose(k) { const p = G.pl, M = G.mz; if (k === 'k') M.hop = 20; p.arm = 'slash'; p.at = 17; p.chain = k === 'k' ? 1 : p.chain === 0 ? 2 : 0; M.ring[k === 'k' ? 1 : 0] = 10; }
function fesHit(k) {
  const M = G.mz; fesPose(k); fesTone(k); const roll = M.L.find(n => n.k === 'r' && !n.st && M.t > n.t - .1 && M.t < n.end + .05); if (roll && !M.L.some(n => !n.st && !n.call && n.k !== 'r' && Math.abs(n.t - M.t) < .07)) return fesRoll(roll); let o = null, bd = FES_KA; for (const n of M.L) { if (n.st || n.call || n.k === 'r') continue; const d = Math.abs(n.t - M.t); if (d < bd) { bd = d; o = n; } if (n.t > M.t + 1) break; }
  if (!o) return; if (o.k !== k) { if (M.L.some(n => !n.st && !n.call && n.k === k && Math.abs(n.t - M.t) < FES_KA)) return; return fesMiss(o); } fesGood(o, M.t - o.t);
}
const fesMul = () => { const M = G.mz, m = 1 + Math.min(4, M.cmb / 15 | 0); if (m > G.mul) { G.mulT = 60; Snd.play('luck'); fesPop('武運 ×' + m, '#ffe070', 60); } G.mul = m; G.luck = 0; };
function fesGood(n, e) {
  const M = G.mz, ryo = Math.abs(e) < FES_RYO, y = FESY[n.k], B = G.boss; n.st = 1; M.cmb++; M.best = Math.max(M.best, M.cmb); fesMul(); ryo ? M.ryo++ : M.ka++; if (!n.got) { n.got = 1; addScore((ryo ? 400 : 160) * (n.big ? 4 : 1)); G.kills++; Zukan.add(n.leaf || n.k === 'd' ? 'mame' : 'chochin'); }
  fesPop(ryo ? '良' : '可', ryo ? '#ffd040' : '#c8d4f0', y - 34, 1); M.fly.push({ k: n.k, big: n.big, x: FESX, y, vx: 2.4 + R0() * 1.6, vy: -4.2 - R0(), t: 0 }); if (n.big) { fesTone('d', 1); G.shake = 8; boom(FESX, y, 1.4); } for (let i = 0; i < (ryo ? 6 : 3); i++) fx(ryo ? 'petal' : 'spark', FESX, y, { vx: (R0() - .3) * 5, vy: -R0() * 3.6, c: n.k === 'd' ? '#ff9a70' : '#80c8ff', life: 30 });
  if (M.fever && e === 0) { fesPose(n.k); fesTone(n.k); } else { kiUp(ryo ? 1.7 : .8); if (!M.fever && Math.abs(e) < .1 && Mz.live()) { M.err += (e - M.err) * .16; if (++M.tun > 8 && Math.abs(M.err) > .018) { Mz.off = clamp(Mz.lag() + M.err * .22, -.05, .6); M.err *= .78; } } } // 早すぎや遅すぎが続く時は、そろえ方のほうを少しずつ直す
  if (M.cmb % 30 === 0 && G.pl.hp < G.pl.C.hp) { G.pl.hp++; Snd.play('item'); fesPop('体力+1', '#ffb0c8', 84); } M.good++; if (M.good >= 8) { M.good = 0; M.bad = Math.max(0, M.bad - 1); } if (B) { B.hp = Math.max(1, B.hp - (ryo ? 1 : .7) * (n.big ? 3 : 1)); B.flash = 5; }
}
function fesRoll(n) { const M = G.mz; n.n++; n.hitT = 6; M.ring[0] = 6; addScore(n.got > 40 ? 0 : 60); n.got = (n.got || 0) + 1; Snd.play('chagama'); if (n.n === 1) Zukan.add('bunbuku'); if (n.n % 3 === 0) { G.coinGot++; if (++G.purse % 50 === 0) { G.pl.lives++; G.upT = 150; Snd.play('oneup'); } M.fly.push({ k: 'c', x: FESX, y: FESY.r - 10, vx: (R0() - .4) * 3, vy: -5, t: 0 }); } }
function fesMiss(n) {
  const M = G.mz, p = G.pl; n.st = 2; n.mt = M.t; M.fu++; M.cmb = 0; G.mul = 1; M.good = 0; fesPop('不可', '#a8a0d0', FESY[n.k] - 34, 1); Snd.play('fesFu'); if (++M.bad >= 3) { M.bad = 0; p.hp--; G.hurts++; p.hurt = 20; p.inv = 60; G.shake = 6; Snd.play('hurt'); fx('puff', p.x, p.y - 18, { life: 15 }); if (p.hp <= 0) { p.hp = 0; p.dead = 1; p.arm = 'none'; M.hop = 0; Mz.stop(.3); } }
}
// 倒れたら、少し前の節の頭から。取った点は二重に入らない
function fesDead(k) {
  const M = G.mz, p = G.pl; if (++p.dead === 6) catDown(p); p.y = GY; if (p.dead < 96) return; G.falls++; p.lives--; const b = Math.max(0, Math.floor((M.t / M.B - 2) / 4) * 4 + 1); M.t = b * M.B + .01; for (const n of M.L) if (n.t >= M.t || n.k === 'r' && n.end > M.t) { n.st = 0; n.on = 0; n.n = 0; } M.cmb = 0; M.bad = 0; M.fever = 0; M.fly = []; M.pop = []; M.err = 0;
  Object.assign(p, { arm: 'none', at: 0, vx: 0, vy: 0 }); if (p.lives <= 0) { p.lives = 0; G.state = 'over'; G.t = 0; Mz.stop(); prev = { ...k }; return; } Object.assign(p, { dead: 0, hp: p.C.hp, inv: 120 }); catBack(p);
}
function fesEnd() {
  const M = G.mz, B = G.boss; Mz.stop(.4); if (B) { if (B.hp > B.max * .45) { const b = M.P.back; M.t = b * M.B - .9; for (const n of M.L) if (n.t >= b * M.B - .01) { n.st = 0; n.on = 0; n.n = 0; } showCard('もう一番'); Snd.play('gyobuRoar'); return; } M.ph = 'win'; B.hp = 0; G.score += 0; bossDie(); return; }
  M.ph = 'rest'; M.w = 0; Snd.play('win'); G.pl.hp = G.pl.C.hp; M.bad = 0; M.fever = 0; const n = [M.ryo - M.r0[0], M.ka - M.r0[1], M.fu - M.r0[2]]; M.res = n; if (!n[2]) { addScore(3000); M.zen = 1; } else M.zen = 0; if (M.part === 1) Zukan.add('nekomata'); G.jz[M.part] = 1; Tsuzuki.put(M.part);
}
function fesRest(btn) { const M = G.mz; if (M.w > 330 || M.w > 90 && btn) { M.shown = 0; fesPart(M.part + 1); } }
function fesBoss(B, M) {
  B.t++; if (B.flash) B.flash--; if (B.dying) { B.dying++; if (B.dying % 10 === 0 && B.dying < 160) { boom(B.x + (R0() - .5) * 70, B.y - 44 + (R0() - .5) * 70, 1.6); Snd.play('fesDon'); G.shake = 6; } if (B.dying > 150) B.al = Math.max(0, 1 - (B.dying - 150) / 50); if (B.dying === 210) stageClear(); return; }
  if (B.s === 'change') { if (B.t < 70) G.shake = Math.max(G.shake, B.t / 20); if (B.t === 72) { B.rage = 1; G.shake = 15; Snd.play('boom'); Snd.play('gyobuRoar'); for (let i = 0; i < 6; i++) boom(B.x + (R0() - .5) * 120, B.y - 60 + (R0() - .5) * 90, 2); } if (B.t === 82) showCard('真の姿'); if (B.t > 120) { B.s = 'cha'; B.t = 0; } }
  const bt = Math.floor(M.beat || 0); if (M.ph === 'play' && bt !== B.bt) { B.bt = bt; if (bt % 2 === 0) B.hit = 12; } if (B.hit) B.hit--;
}
/* ---------- 音合わせ ---------- 太鼓を8回鳴らし、押した時とのずれのまん中の値を覚える */
function fesAwase() { const M = G.mz; M.want = 0; M.ph = 'awase'; M.w = 0; M.aw = { at: Snd.ac.currentTime + 1.2, n: 0, L: [], done: 0 }; Mz.stop(); }
const AWN = 10, AWD = .6;
function awaseStep(k, btn) {
  const M = G.mz, A = M.aw, a = Snd.ac; if (btn & 2 || !Mz.live()) { if (!Mz.saved()) Mz.set(Mz.lag()); return awaseEnd(); } if (A.done) { if (++A.done > 100) awaseEnd(); return; }
  const now = a.currentTime; while (A.n < AWN && A.at + A.n * AWD < now + .25) { const t = A.at + A.n * AWD - now; Snd.kg = 1.6; Snd.tone(210, 70, .3, 'sine', 1.2, Math.max(0, t)); Snd.noise(.05, 1200, 400, .8, Math.max(0, t), 1); Snd.kg = 1; A.n++; }
  A.u = now - Mz.lag(); if (btn & 1) { fesPose('d'); const e = now - A.at, n = Math.round((e - .12) / AWD); if (n >= 0 && n < AWN) A.L.push(e - n * AWD); }
  if (now > A.at + AWN * AWD + .5) { if (A.L.length >= 4) { const s = [...A.L].sort((x, y) => x - y), m = s[s.length >> 1]; Mz.set(m); M.err = 0; A.done = 1; A.ok = 1; Snd.play('save'); } else { A.at = now + 1; A.n = 0; A.L = []; A.no = 1; } }
}
function awaseEnd() { const M = G.mz; M.ph = 'ready'; M.w = 60; M.aw = null; }
const fesPauseAwase = () => { const M = G.mz; if (!M || !Mz.live() || M.ph === 'win' || G.pl.dead) return; const b = Math.max(0, Math.floor((M.t / M.B - 2) / 4) * 4 + 1); if (M.ph === 'play') { M.t = Math.max(-.6, b * M.B); for (const n of M.L) if (n.t >= M.t) { n.st = 0; n.on = 0; n.n = 0; } } if (M.ph === 'rest') return; M.want = 1; M.ph = 'ready'; M.w = 60; G.state = 'play'; if (G.boss && G.boss.s === 'rise') G.boss.t = 0; }; // 曲の途中なら、少し前の節へ戻ってから
/* ---------- 音 ---------- */
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a);
  Object.assign(CRY, {
    fesDon: () => { T(180, 62, .28, 'sine', 1.3); T(360, 130, .07, 'triangle', .6); N(.05, 900, 260, .8, 0, .8); }, fesKa: () => { T(1180, 900, .06, 'triangle', .7); N(.05, 3200, 1500, .9, 0, 1.4); T(560, 480, .05, 'square', .2); }, fesDodon: () => { T(120, 42, .6, 'sine', 1.4, .03); N(.3, 500, 80, 1, .03, .6); }, fesFu: () => { T(240, 170, .14, 'triangle', .35); }, fesFever: () => { [587, 784, 880, 1175, 1568].forEach((f, i) => T(f, f, .25, 'triangle', .4, i * .06)); for (let i = 0; i < 6; i++) T(130, 60, .12, 'sine', .9, i * .07); },
    nekoDon: () => { T(260, 110, .2, 'sine', .8); N(.04, 1000, 500, .4, 0, 1); T(900, 1250, .09, 'triangle', .22, .02); }, nekoKa: () => { T(1500, 1200, .06, 'triangle', .5); N(.04, 3600, 2000, .5, 0, 1.4); T(1250, 1600, .09, 'triangle', .22, .02); }, chagama: () => { T(1320 + R0() * 300, 1280, .16, 'triangle', .5); T(2640, 2600, .08, 'sine', .3); N(.03, 4200, 2400, .5, 0, 2); }, mameDie: () => T(700, 300, .1, 'triangle', .2),
    gyobuMove: () => { for (let i = 0; i < 4; i++) T(110 + i * 14, 50, .24, 'sine', 1, i * .14); }, gyobuRoar: () => { for (const f of [104, 110, 156]) T(f, f * .62, 1, 'sawtooth', .32); N(.8, 420, 150, .7, 0, .8); T(140, 48, .6, 'sine', 1.2, .1); }, gyobuDie: () => { T(420, 80, 1.3, 'sawtooth', .3); for (let i = 0; i < 5; i++) T(170 - i * 16, 50, .3, 'sine', 1.1, i * .2); N(1, 600, 120, .6, 0, .8); }, gyobuFall: () => T(150, 60, .24, 'sine', .9)
  });
  Object.assign(LV, { fesDon: 1.9, fesKa: 1.7, fesDodon: 1.8, fesFu: 1, fesFever: 1.5, nekoDon: 1.3, nekoKa: 1.3, chagama: 1.3, gyobuMove: 1.4, gyobuRoar: 1.7, gyobuDie: 1.7, gyobuFall: 1.2 });
}
FOES.mame = { hp: 1, score: 0, box: e => ({ x: e.x - 8, y: e.y - 20, w: 16, h: 20 }), step() {}, draw() {} }; FOES.bunbuku = FOES.nekomata = FOES.mame;
// 図鑑。言い伝えは調べて書いた
ZUKAN.push(
  { id: 'mame', n: '豆狸', y: 'まめだぬき', w: '第五幕の参道と太鼓合戦', t: '西日本でよく語られる小さな狸。体の皮を八畳の座敷ほどに広げ、人を中に招いて化かしたという。灘の酒蔵では、豆狸が住みつかないと、よい酒ができないといわれた。' },
  { id: 'bunbuku', n: '分福茶釜', y: 'ぶんぶくちゃがま', w: '第五幕の連打の所', t: '館林の茂林寺に伝わる茶釜。老僧の守鶴が持ってきたもので、いくらくんでも湯が尽きなかった。守鶴の正体は、年を経た狸だったという。昔話では、茶釜から手足を出して綱渡りをする。' },
  { id: 'nekomata', n: '猫又', y: 'ねこまた', w: '第五幕の踊りやぐら', big: 1, t: '年を取って、尾が二つに分かれた猫。戸塚の宿では、醤油屋の猫のトラが、夜になると手ぬぐいをかぶり、仲間の猫たちに踊りを教えていたという。そこは今も「踊場」と呼ばれる。' },
  { id: 'gyobu', n: '隠神刑部', y: 'いぬがみぎょうぶ', w: '第五幕の終わり', big: 1, t: '伊予の松山城を守った、八百八匹の狸の親玉。講談では、お家騒動に巻きこまれ、宇佐八幡の神の杖を持った稲生武太夫に敗れて、久万山の洞窟に封じられた。今も山口霊神にまつられる。' }
);
