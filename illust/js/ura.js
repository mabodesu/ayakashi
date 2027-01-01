// 裏の幕。エンドロールまで見ると開く。夜桜の橋で、薩摩の猫「桜島」(大太刀)と長州の猫「萩」(鉄砲と策)が、二匹で組んで挑んでくる。
// ここは動き。絵は hd39_ura.js。幕ごとの入口は st.ex にまとめ、game.js や hd5_game.js から呼ばれる
const Ura = { met() { try { return !!localStorage.getItem('ayakashi-il-ura'); } catch (e) { return !!this.m; } }, meet() { this.m = 1; try { localStorage.setItem('ayakashi-il-ura', '1'); } catch (e) {} } };
const openN = () => typeof Roll !== 'undefined' && Roll.seen() ? STAGES.length : 8; // 遊べる幕の数。裏の幕と特別な幕は、クリアの褒美
const nextSt = i => i === 7 ? 0 : i + 1 < openN() ? i + 1 : 0; // 次に進む幕。なければ 0
const STAGE9 = {
  get name() { return Ura.met() ? '薩長の飼い猫' : '？？？'; }, num: '裏の幕', bgm: 'stage9', bossBgm: 'boss9', boss: 'satcho', bossName: '薩長同盟の飼い猫', mk: 'ura', w: 1000, bossX: 1e6, pits: [], platforms: [], tofu: [], coins: [], barrels: [], spawns: [], waves: [], haz: [], climbs: [], houses: [], neko: [], captives: [], fue: [],
  zones: [[0, '夜桜の橋'], [1e5, '萩の策'], [2e5, '同盟の本気']], jizo: [1e5, 2e5],
  ex: { start: () => uraStart(0), from: i => { uraStart(i); G.falls = 1; G.hurts = 1; for (let j = 0; j < i; j++) G.jz[j] = 1; }, targets: () => uraTargets(), world: () => uraWorld(), wall: p => { const L = G.ur && G.ur.lock; p.x = L ? clamp(p.x, L[0] + 12, L[1] - 12) : clamp(p.x, 14, st.w - 14); }, music: ['stage9', 'boss9', 'mono'],
    rows: s => [['戦い抜いた侍', G.pl.C.name], ['受けた傷', G.hurts + '回'], ['打ち返した玉', G.ur.kaeshi + '回'], ['かかった時間', s], ['倒れた回数', G.falls + '回'], ['この幕の得点', G.score - G.base]] }
};
STAGES.push(STAGE9);
const URA = 420, URC = URA + VW / 2, URHP = [0, 205, 205, 280];
const URS = { // 桜島と萩が、同時に出す技の組み合わせ
  1: [['tonbo', ''], ['tonbo', 'uchi'], ['chesto', ''], ['knock', 'toss'], ['funka', ''], ['maki', '']],
  2: [['', 'uchi'], ['', 'hora'], ['maki', 'kemuri'], ['knock', 'toss'], ['', 'hiya'], ['tonbo', 'hora']],
  3: [['tonbo', 'uchi'], ['domei', 'domei'], ['knock', 'toss'], ['chesto', 'hora'], ['maki', 'hiya'], ['domei', 'domei'], ['funka', 'kemuri']]
};
function uraStart(n) { G.ur = { t: 0, lock: null, in: 0, kaeshi: 0 }; if (n) { G.ur.lock = [URA, URA + VW]; G.ur.in = 999; Object.assign(G.pl, { x: URA + 80, y: GY }); G.pl.safe = G.pl.x; G.cam = URA; uraBoss(n + 1); } }
const uraCat = (w, x) => ({ w, x, y: GY, vx: 0, vy: 0, dir: -1, s: 'idle', t: 0, c: 0, arm: 'none', at: 0, leg: 'idle', anim: 0, flash: 0, hide: 0, cv: w });
function uraBoss(form) { const o = G.boss; G.boss = { kind: 'satcho', form, hp: URHP[form], max: URHP[form], s: o ? 'idle' : 'rise', t: 0, n: 0, gap: 30, a: o ? o.a : uraCat(0, URA + 280), b: o ? o.b : uraCat(1, URA + 340), rage: form === 3 ? 1 : 0, h: [], p: [], flash: 0, get x() { return this.a.x; }, get y() { return this.a.y - 30; }, set x(v) {}, set y(v) {}, dir: -1 }; }
const uraGo = (q, s) => { q.s = s || 'idle'; q.t = 0; q.c = 0; q.arm = 'none'; q.at = 0; q.leg = 'idle'; q.hide = 0; }, uraClamp = q => { q.x = clamp(q.x, URA + 26, URA + VW - 26); }, uraHit = b => { if (!G.pl.dead && hitBox(pbox(), b)) hurt(); };
const uraSay = (q, s) => fx('msg', clamp(q.x, URA + 70, URA + VW - 70), q.y - (q.w ? 62 : 84), { s, vy: -.25, life: 62, size: 24 });
// 山なりに跳ぶ。着いたら true
const uraFly = (q, g = .3) => { q.leg = q.vy < 0 ? 'jump' : 'fall'; q.x += q.vx; q.vy += g; q.y += q.vy; uraClamp(q); if (q.y >= GY && q.vy > 0) { q.y = GY; q.vy = 0; q.leg = 'idle'; return true; } return false; };

/* ---------- 桜島: 大太刀 ---------- */
function uraA(q, B) {
  const p = G.pl, R = B.form === 3 ? .84 : 1, t = ++q.t, face = () => { q.dir = Math.sign(p.x - q.x) || 1; }, rest = (n, k) => { if (t > n) { uraGo(q); } else q.soft = k || 1; }; q.soft = 1; if (q.flash) q.flash--;
  if (q.y < GY && !['chesto', 'idle'].includes(q.s)) { uraFly(q); }
  if (q.s === 'idle') { if (q.y < GY) return void uraFly(q); face(); const d = Math.abs(p.x - q.x); if (d > 124) { q.x += q.dir * 1.15; q.leg = 'run'; q.anim += .2; } else if (d < 62) { q.x -= q.dir * .9; q.leg = 'run'; q.anim -= .15; } else q.leg = 'idle'; uraClamp(q); }
  else if (q.s === 'tonbo') { // 蜻蛉の構えから、まっすぐ踏みこむ一の太刀。振りきると刀が橋に食いこむ
    const a = Math.round(50 * R); q.arm = 'slash'; if (t < a - 12) face(); if (t === 1) Snd.play('uraKama', q.x); if (t === a - 12) { q.kira = 14; Snd.play('uraKira', q.x); } if (t < a) q.at = 17; else if (t === a) { q.ox = q.x; q.vx = q.dir * 7.4; Snd.play('uraTachi', q.x); uraSay(q, 'チェストにゃあ'); } if (t >= a && t < a + 13) { q.x += q.vx; uraClamp(q); q.leg = 'run'; q.anim += .6; q.at = 15 - (t - a) * .9; uraHit({ x: q.x + (q.dir > 0 ? 0 : -50), y: GY - 44, w: 50, h: 44 }); if (t % 2) fx('dust', q.x - q.dir * 16, GY, { life: 12 }); } if (t === a + 13) { G.shake = 8; Snd.play('slam'); } if (t >= a + 13) { q.at = 3; q.leg = 'crouch'; q.stuck = 1; rest(a + 84, 1.5); } else q.stuck = 0; }
  else if (q.s === 'chesto') { // 高く跳んで、真下へ。着いた所から波が走る
    const a = Math.round(34 * R); if (t < a) { face(); q.leg = 'crouch'; if (t === 1) Snd.play('uraKama', q.x); } else if (t === a) { q.vy = -7.8; q.y -= 1; q.vx = clamp((p.x - q.x) / 52, -4, 4); q.air = 1; Snd.play('uraTobi', q.x); q.tx = clamp(q.x + q.vx * 52, URA + 26, URA + VW - 26); } else if (q.air) { q.arm = 'slash'; q.at = q.vy < 3 ? 17 : 9; if (uraFly(q)) { q.air = 0; q.c = t; G.shake = 12; Snd.play('slam'); uraSay(q, 'チェスト'); for (const d of [-1, 1]) G.es.push({ k: 'nami7', x: q.x + d * 26, y: GY, vx: d * (B.form === 3 ? 2.8 : 2.3), vy: 0, t: 0 }); for (let i = 0; i < 10; i++) fx('wood', q.x + (R0() - .5) * 50, GY, { vx: (R0() - .5) * 5, vy: -R0() * 5, life: 30 }); uraHit({ x: q.x - 28, y: GY - 46, w: 56, h: 46 }); } else if (q.vy > 0) uraHit({ x: q.x - 15, y: q.y - 40, w: 30, h: 40 }); } else { q.arm = 'slash'; q.at = 3; q.leg = 'crouch'; q.soft = 1.4; if (t > q.c + 58) uraGo(q); } }
  else if (q.s === 'maki') { // 端から端まで、低くすべって斬りぬける。跳んでよける
    const a = Math.round(48 * R); if (t === 1) { q.to = p.x > q.x ? 1 : -1; q.dir = q.to; Snd.play('uraKama', q.x); } if (t < a) { q.leg = 'crouch'; q.arm = 'slash'; q.at = 17; const x0 = q.to > 0 ? URA + 34 : URA + VW - 34; q.x += (x0 - q.x) * .09; if (t % 6 === 0) fx('dust', q.x, GY, { life: 14 }); if (t === a - 10) { q.kira = 12; Snd.play('uraKira', q.x); } } else { const L = q.to > 0 ? URA + VW - 32 : URA + 32; if ((L - q.x) * q.to > 4) { if (t === a) Snd.play('nagi', q.x); q.x += q.to * 5.3; q.leg = 'crouch'; q.arm = 'slash'; q.at = 6; q.suberi = 1; uraHit({ x: q.x - 30, y: GY - 22, w: 60, h: 22 }); if (t % 3 === 0) fx('dust', q.x - q.to * 24, GY, { life: 14 }); q.e = t; } else { q.suberi = 0; q.arm = 'none'; q.leg = 'crouch'; q.dir = -q.to; rest(q.e + 62, 1.5); } } }
  else if (q.s === 'funka') { // 足を踏み鳴らすと、火の石が降る。落ちる所に輪が出る
    if (t < 46) { face(); q.leg = t > 30 ? 'jump' : 'crouch'; } if (t === 1) Snd.play('uraKama', q.x); if (t === 46) { G.shake = 15; Snd.play('boom'); uraSay(q, '噴火じゃ'); for (let i = 0; i < 16; i++) fx('spark', q.x, GY - 10, { vx: (R0() - .5) * 7, vy: -4 - R0() * 6, life: 40 }); } if (t >= 46) { q.leg = 'idle'; } if (t >= 70 && t < 70 + 52 * (B.form === 3 ? 3 : 2) && (t - 70) % 52 === 0) uraAme('ishi', 5); if (t > 120) q.leg = 'crouch'; rest(226, 1.3); }
  else if (q.s === 'knock') { // 萩の投げる玉を、太刀で打つ。斬ると打ち返せる
    if (t === 1) { q.to = B.b.x < URC ? URA + 96 : URA + VW - 96; } if (t < 50) { const d = q.to - q.x; if (Math.abs(d) > 4) { q.x += clamp(d * .12, -5, 5); q.leg = 'run'; q.anim += .3; q.dir = Math.sign(d); } else q.leg = 'idle'; } else { q.dir = q.to > URC ? -1 : 1; q.leg = 'idle'; q.arm = 'slash'; const u = (t - 50) % 62; q.at = u < 34 ? 17 : Math.max(3, 15 - (u - 34)); if (t > 50 + 62 * 3 - 20) { q.arm = 'none'; uraGo(q); } } }
  else if (q.s === 'domei') uraDomei(q, B, 0);
  else if (q.s === 'mai') { q.leg = 'crouch'; q.arm = 'hurt'; rest(128, 1.8); }
}
// 空から落ちるもの。ishi=火の石 hiya=火矢。すきまを二つ残す
function uraAme(v, n) { const gap = R0() * 7 | 0; for (let i = 0; i < 8; i++) if (i !== gap && i !== gap + 1 && (n > 5 || (i + gap) % 4)) G.es.push({ k: 'uraame', v, x: URA + 24 + i * 48, y: -14, vx: 0, vy: 0, t: 0 }); }

/* ---------- 萩: 鉄砲と策 ---------- */
function uraB(q, B) {
  const p = G.pl, R = B.form === 3 ? .84 : 1, t = ++q.t, face = () => { q.dir = Math.sign(p.x - q.x) || 1; }; q.soft = 1; if (q.flash) q.flash--; const far = () => p.x < URC ? URA + VW - 40 : URA + 40, hop = x => { q.vx = (x - q.x) / 46; q.vy = -6.9; q.y -= 1; Snd.play('uraTobi', q.x); };
  if (q.y < GY && !q.hide) { if (uraFly(q)) { q.vx = 0; fx('dust', q.x, GY, { life: 12 }); } return; }
  if (q.s === 'idle') { face(); q.leg = 'idle'; if (Math.abs(p.x - q.x) < 88 && t > 54) { q.t = 0; hop(far()); } }
  else if (q.s === 'uchi') { // 狙い撃ち。赤い筋の高さに弾が来る。上はしゃがみ、下は跳ぶ
    const N = B.form === 1 ? 2 : 3, a = Math.round(50 * R), seg = a + 22, i = (t - 1) / seg | 0, u = (t - 1) % seg; if (i >= N) return uraGo(q); q.arm = 'aim'; if (u === 0) { face(); q.lo = R0() < .5; if (i && q.lo === q.pl && R0() < .6) q.lo = !q.lo; q.pl = q.lo; Snd.play('uraNerai', q.x); } q.leg = q.lo ? 'crouch' : 'idle'; q.aim = u < a ? u / a : 0; if (u === a) { const y = q.lo ? GY - 11 : GY - 27; G.es.push({ k: 'uratama', x: q.x + q.dir * 26, y, vx: q.dir * 6.6, vy: 0, t: 0 }); Snd.play('uraJu', q.x); G.shake = Math.max(G.shake, 4); q.kick = 8; } }
  else if (q.s === 'hora') { // ほうろく玉を三つ。落ちて、少しして破れつする
    const N = 3; if (t === 1) uraSay(q, B.form === 2 ? 'これも策よ' : '策はあるぞ'); if (t >= 26 && (t - 26) % 24 === 0 && q.c < N) { const x = clamp(p.x + (q.c - 1) * 62 + p.vx * 12, URA + 26, URA + VW - 26); q.c++; face(); G.es.push({ k: 'urahora', x: q.x + q.dir * 8, y: GY - 34, vx: (x - q.x) / 46, vy: -5.4, g: .2, t: 0, gd: 0 }); q.thr = 14; Snd.play('throw', q.x); } q.arm = q.thr > 0 ? 'bomb' : 'none'; q.at = q.thr > 0 ? q.thr-- : 0; if (t > 150) { uraGo(q); } q.soft = t > 90 ? 1.3 : 1; }
  else if (q.s === 'kemuri') { // けむりに消えて、反対がわから撃つ
    if (t === 1) Snd.play('uraKemu', q.x); if (t === 16) { for (let i = 0; i < 6; i++) fx('puff', q.x + (R0() - .5) * 34, GY - 20 - R0() * 26, { life: 26 }); q.hide = 1; } if (t === 66) { q.x = far(); for (let i = 0; i < 6; i++) fx('puff', q.x + (R0() - .5) * 34, GY - 20 - R0() * 26, { life: 26 }); Snd.play('uraKemu', q.x); } if (t === 78) uraGo(q, 'uchi'); }
  else if (q.s === 'hiya') { // 空へ火矢を放つ
    face(); q.arm = t < 92 ? 'ue' : 'none'; if (t === 1) Snd.play('uraNerai', q.x); if (t === 30 || t === 46 || t === 62) { Snd.play('uraJu', q.x); fx('spark', q.x, GY - 50, { vx: 0, vy: -8, life: 20 }); q.kick = 8; } const N = B.form === 3 ? 3 : 2; if (t >= 80 && (t - 80) % 58 === 0 && q.c < N) { q.c++; uraAme('hiya', 8); } q.soft = t > 92 ? 1.3 : 1; if (t > 110 + N * 58) uraGo(q); }
  else if (q.s === 'toss') { // 桜島へ玉を投げる。打つ手前で見切れる
    const s = B.a; if (t === 1 && Math.abs(q.x - (s.to > URC ? URA + VW - 34 : URA + 34)) > 50) { hop(s.x > URC ? URA + VW - 34 : URA + 34); return; } if (t < 50) { q.dir = Math.sign(s.x - q.x) || 1; return; } const u = (t - 50) % 62, i = (t - 50) / 62 | 0; if (i >= 3) return uraGo(q); q.dir = s.x > q.x ? 1 : -1; q.arm = u < 16 ? 'bomb' : 'none'; q.at = u < 16 ? 16 - u : 0; if (u === 8) { G.es.push({ k: 'urakan', x: q.x + q.dir * 8, y: GY - 34, vx: (s.x + s.dir * 20 - q.x - q.dir * 8) / 28, vy: -2.9, g: .22, t: 0, m: 0 }); Snd.play('throw', q.x); } if (u === 36) { const e = G.es.find(e => e.k === 'urakan' && !e.m); if (e && s.s === 'knock') { Object.assign(e, { m: 1, x: s.x + s.dir * 22, y: GY - 14, g: 0, vy: 0, vx: s.dir * (B.form === 3 ? 4.5 : 3.7) }); Snd.play('uraKan', s.x); G.shake = 6; fx('cut', e.x, e.y, { life: 12, big: 1 }); } } }
  else if (q.s === 'domei') uraDomei(q, B, 1);
  else if (q.s === 'mai') { q.leg = 'crouch'; q.arm = 'hurt'; q.soft = 1.8; if (t > 128) uraGo(q); }
  if (q.kick) q.kick--;
}
// 同盟奥義: 背中を合わせ、波と火矢を交互に放つ。放ち終えると、そろって息が切れる
function uraDomei(q, B, k) {
  const t = q.t, tx = URC + (k ? 17 : -17); if (t < 46) { const d = tx - q.x; q.x += clamp(d * .14, -6, 6); q.leg = Math.abs(d) > 4 ? 'run' : 'idle'; q.anim += .3; q.dir = Math.abs(d) > 4 ? Math.sign(d) : k ? 1 : -1; return; } q.x = tx; q.dir = k ? 1 : -1;
  if (t === 46 && !k) { showCard('同盟奥義'); G.card.y = 44; Snd.play('uraDomei', q.x); } const N = 4, u = t - 96, i = u / 54 | 0, v = u % 54; if (u < 0) { q.kiai = 1; q.leg = 'idle'; return; } q.kiai = 0;
  if (i < N) { if (!k) { q.arm = 'slash'; q.at = v < 20 ? 17 : Math.max(3, 15 - (v - 20)); if (v === 24 && i % 2 === 0) { G.shake = 10; Snd.play('slam'); for (const d of [-1, 1]) G.es.push({ k: 'nami7', x: URC + d * 40, y: GY, vx: d * 2.5, vy: 0, t: 0 }); } } else { q.arm = 'ue'; if (v === 10 && i % 2) { Snd.play('uraJu', q.x); q.kick = 8; uraAme('hiya', 8); } } return; }
  q.leg = 'crouch'; q.arm = 'none'; q.soft = 1.7; if (u === N * 54 + 2 && !k) uraSay(q, '息が切れた'); if (u > N * 54 + 138) uraGo(q);
}

/* ---------- 二匹の進行 ---------- */
function uraStep(B) {
  const a = B.a, b = B.b; B.t++; if (B.flash) B.flash--; for (const q of [a, b]) if (q.kira) q.kira--;
  if (B.s === 'mairi') { G.es = []; for (const q of [a, b]) { q.arm = B.t < 60 ? 'hurt' : 'none'; q.leg = B.t < 60 ? 'crouch' : 'idle'; if (q.y < GY) uraFly(q); if (B.t === 60) q.dir = Math.sign(G.pl.x - q.x) || 1; } if (B.t === 70) uraSay(a, 'まいった'); if (B.t === 104) uraSay(b, 'みごとだ'); if (B.t === 176) { G.boss = null; G.ur.end = 1; Ura.win = 1; try { localStorage.setItem('ayakashi-il-ura-win', '1'); } catch (e) {} if (G.auto && !G.monoOn) stageClear(); else monoOpen('uraEnd', stageClear); } return; }
  if (B.s === 'change') { G.es = []; for (const q of [a, b]) { q.arm = B.t < 50 ? 'hurt' : 'none'; if (q.y < GY) uraFly(q); else { q.leg = B.t < 50 ? 'crouch' : 'idle'; q.dir = Math.sign(G.pl.x - q.x) || 1; } } if (B.t === 60) uraSay(a, B.form === 1 ? 'まだまだ' : 'やるのう'); if (B.t === 92) uraSay(b, B.form === 1 ? 'つぎは策で参る' : '本気でいくぞ'); if (B.t === 50) drop(clamp(G.pl.x + 50, URA + 30, URA + VW - 30), GY - 80, 'fish'); if (B.t > 150) { const f = B.form + 1; uraBoss(f); G.jz[f - 2] = 1; Tsuzuki.put(f - 2); showCard(STAGE9.zones[f - 1][1]); Snd.play('uraDomei', URC); } return; }
  if (B.hp <= 0) { B.s = B.form < 3 ? 'change' : 'mairi'; B.t = 0; G.es = []; uraGo(a); uraGo(b); G.shake = 14; Snd.play('boom'); if (B.form === 3) { B.dying = 1; G.stop = 14; addScore(5000); G.score += 30000; } return; }
  uraA(a, B); uraB(b, B); if (a.s === 'idle' && b.s === 'idle' && a.y >= GY && b.y >= GY) { if (--B.gap <= 0) { const L = URS[B.form], [x, y] = L[B.n++ % L.length]; B.gap = B.form === 3 ? 26 : 40; uraGo(a, x); uraGo(b, y); } }
}
const uraDmg = (B, q, m) => d => { if (B.dying || B.s === 'change') return; d *= m * (q.soft || 1) * .8; kiUp(d * .35); B.hp = Math.max(0, B.hp - d); q.flash = 5; Snd.play('hit'); voiceHit(q, q.w ? 'hagi' : 'sakura', 14); };
function uraTargets() {
  const B = G.boss; if (!B || B.dying || B.s === 'rise' || B.s === 'change') return []; const a = B.a, b = B.b, L = [{ ref: B, box: { x: a.x - 20, y: a.y - 56, w: 40, h: 56 }, hit: uraDmg(B, a, 1) }]; if (!b.hide) L.push({ ref: b, box: { x: b.x - 14, y: b.y - 42, w: 28, h: 42 }, hit: uraDmg(B, b, 1.1) }); return L;
}
function uraWorld() {
  const K = G.ur, p = G.pl; K.t++; if (G.zname && ++G.zname.t > 150) G.zname = null; if (!K.lock && p.x > URA + 90) { K.lock = [URA - 60, URA + VW]; K.in = 1; }
  if (K.in && K.in < 330) { const t = K.in++; if (t > 40) K.lock = [URA, URA + VW]; p.x = Math.min(p.x, URA + 110); if (t === 30) { uraBoss(1); const B = G.boss; B.a.y = B.b.y = -70; B.a.vy = B.b.vy = 1; B.b.y = -700; Snd.play('uraTobi', URC); Ura.meet(); } const B = G.boss; if (B) { B.t++; const { a, b } = B; if (a.y < GY) { if (uraFly(a, .2)) { G.shake = 12; Snd.play('slam'); } } if (t > 126 && b.y < GY) { if (b.y < -80) b.y = -70; if (uraFly(b, .2)) Snd.play('jump', b.x); } a.dir = b.dir = -1; if (t === 84) { showCard('薩摩の猫、桜島'); G.card.y = 44; Snd.play('sakuraOw', a.x); } if (t === 196) { showCard('長州の猫、萩'); G.card.y = 44; Snd.play('hagiOw', b.x); } if (t === 300) uraSay(a, 'いざ、勝負'); if (t >= 329) { B.s = 'idle'; B.t = 0; } } }
  const to = K.lock ? URA : clamp(p.x - VW / 2 + 40, 0, URA); G.cam += clamp((to - G.cam) * .1, -5, 5); if (Math.abs(to - G.cam) < .4) G.cam = to; if (G.boss && K.in >= 330) uraStep(G.boss);
}

/* ---------- 放つもの ---------- */
const uraSlash = s => { const p = G.pl; if (p.arm !== 'slash' || p.at > 15 || p.at < 5 || p.dead) return false; const w = 38 + p.C.reach; return hitBox({ x: p.dir > 0 ? p.x - 6 : p.x + 6 - w, y: p.y - 46, w, h: 50 }, { x: s.x - 10, y: s.y - 10, w: 20, h: 20 }); };
Object.assign(HENKA, {
  uratama: (s, pb) => { if (hitBox(pb, { x: s.x - 8, y: s.y - 3, w: 16, h: 6 })) { hurt(); return G.pl.inv < 99; } return s.x > G.cam - 30 && s.x < G.cam + VW + 30; },
  uraame: (s, pb) => { if (s.t < 42) { s.y = -14; return true; } s.vy = Math.min(5.6, s.vy + .32); if (hitBox(pb, { x: s.x - 9, y: s.y - 12, w: 18, h: 22 })) hurt(); if (s.y > GY - 4) { boom(s.x, GY - 6, .6); return false; } return true; },
  urahora: (s, pb) => { if (!s.gd) { s.x = clamp(s.x, URA + 10, URA + VW - 10); if (s.y > GY - 7) { s.gd = 1; s.y = GY - 7; s.vx = s.vy = s.g = 0; Snd.play('clang', s.x); } return true; } if (++s.gd > 56) { boom(s.x, GY - 14, 2); G.shake = 8; Snd.play('boom'); if (hitBox(pb, { x: s.x - 31, y: GY - 44, w: 62, h: 44 })) hurt(); return false; } return true; },
  urakan: (s, pb) => { // 打たれた玉。斬ると打ち返せる
    if (!s.m) return s.t < 60; if (s.m === 1 && uraSlash(s)) { s.m = 2; s.vx = -Math.sign(s.vx) * 7; G.ur.kaeshi++; addScore(3000); Snd.play('uraKan', s.x); G.shake = 7; G.stop = 4; fx('cut', s.x, s.y, { life: 14, big: 1 }); fx('msg', s.x, s.y - 50, { s: '打ち返した', vy: -.3, life: 50, size: 24 }); return true; }
    if (s.m === 1) { if (hitBox(pb, { x: s.x - 9, y: s.y - 9, w: 18, h: 18 })) { hurt(); boom(s.x, s.y, 1); return false; } } else { const B = G.boss; if (B) for (const q of [B.a, B.b]) if (!q.hide && Math.abs(q.x - s.x) < 22 && q.y > GY - 30) { boom(s.x, s.y, 1.8); Snd.play('boom'); uraDmg(B, { ...q, soft: 1 }, 1)(17); uraGo(q, 'mai'); q.flash = 8; return false; } }
    return s.x > G.cam - 20 && s.x < G.cam + VW + 20;
  }
});

/* ---------- 音 ---------- */
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a), nya = (f, d, v = .5) => { T(f, f * 1.5, d * .3, 'sawtooth', v * .5); T(f * 1.5, f * .7, d * .7, 'sawtooth', v * .5, d * .28); };
  Object.assign(CRY, { uraKama: () => { N(.25, 700, 1500, .4, 0, 1); T(150, 210, .25, 'sawtooth', .25); }, uraKira: () => { T(2093, 3136, .22, 'triangle', .5); T(3136, 3136, .3, 'sine', .3, .04); }, uraTachi: () => { N(.2, 5200, 900, 1, 0, .8); nya(210, .45, .9); T(90, 50, .25, 'sine', .8); }, uraTobi: () => { N(.25, 500, 1700, .5, 0, .8); T(260, 620, .2, 'triangle', .35); }, uraNerai: () => { T(880, 880, .05, 'square', .25); T(1175, 1175, .05, 'square', .25, .09); N(.04, 3000, 2000, .5, .16, 2); }, uraJu: () => { N(.32, 2600, 300, 1.1, 0, .6); T(150, 46, .22, 'sine', 1); N(.03, 7000, 5000, .8, 0, 1); }, uraKemu: () => N(.5, 900, 300, .7, 0, .6), uraKan: () => { T(1568, 1480, .5, 'triangle', .7); T(2349, 2300, .3, 'sine', .4); N(.06, 5000, 2500, .9, 0, 1); }, uraDomei: () => { [294, 440, 587, 880].forEach((f, i) => T(f, f, .6, 'sawtooth', .2, i * .08)); N(.8, 500, 4000, .5, 0, .7); T(70, 44, .9, 'sine', .9); },
    sakuraHit: () => nya(240, .16, .45), sakuraOw: () => nya(170, .5, .7), hagiHit: () => nya(520, .14, .4), hagiOw: () => nya(400, .4, .6) });
  Object.assign(LV, { uraKama: 1.1, uraKira: 1.4, uraTachi: 1.7, uraTobi: 1.1, uraNerai: 1.2, uraJu: 1.7, uraKemu: 1.1, uraKan: 1.7, uraDomei: 1.5, sakuraHit: 1.2, sakuraOw: 1.5, hagiHit: 1.1, hagiOw: 1.4 });
}
