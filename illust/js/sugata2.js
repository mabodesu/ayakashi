// ボスの第二形態。体力が半分を切ると、しばらく手出しできない「変わり目」をはさんで、姿と攻撃が変わる。絵は hd16_sugata2.js
const KAE = 132, KAEP = 72; // 変わり目の長さと、姿が変わる瞬間
function kaeru(B) { B.s = 'change'; B.t = 0; B.c = 0; B.hp = B.max / 2; G.es = []; for (const h of B.h) h.p = 0; Snd.play(B.kind === 'umi' ? 'umiMove' : B.kind ? B.kind + 'Move' : 'rattle'); }
function kaeStep(B, home) { // home: いつもの居場所へ寄せる
  home(); if (B.t < KAEP) { B.x += (R0() - .5) * (1 + B.t / 16); G.shake = Math.max(G.shake, B.t / 18); if (B.jaw !== undefined) B.jaw = Math.abs(Math.sin(B.t / 3)) * 7; if (B.t % 14 === 6) { Snd.play('rattle'); fx('spark', B.x + (R0() - .5) * 90, B.y + (R0() - .5) * 70, { vx: (R0() - .5) * 5, vy: -R0() * 4, life: 24 }); } }
  if (B.t === KAEP) { B.rage = 1; G.shake = 15; Snd.play('boom'); Snd.play(B.kind ? B.kind + 'Roar' : 'gashaRoar'); for (let i = 0; i < 6; i++) boom(B.x + (R0() - .5) * 130, B.y + (R0() - .5) * 90, 2); drop(clamp(G.pl.x, st.bossX + 40, st.bossX + VW - 40), RY() - 90, 'fish'); }
  if (B.t > KAEP && B.jaw !== undefined) B.jaw = 9; if (B.t === KAEP + 10) showCard('真の姿'); if (B.t > KAE) { B.s = 'idle'; B.t = 0; B.n = 0; B.c = 0; if (B.jaw !== undefined) B.jaw = 0; }
}
// 髑髏だけが体から離れ、三度はねて噛みつく。最後に目を回している間が攻めどき
const KAMU = { jun: 46, hop: 46, ma: 16, pai: 3, me: 78 };
function kamiStep(B, p) {
  const K = KAMU, a0 = st.bossX, L = B.h[0], R = B.h[1], hold = () => { L.x += (B.ax - 100 - L.x) * .08; L.y += (52 - L.y) * .08; R.x += (B.ax + 100 - R.x) * .08; R.y += (52 - R.y) * .08; };
  if (B.t === 1) { B.ax = B.x; B.ay = B.y; B.ph = 0; B.pt = 0; } hold(); B.pt++; const fl = GY - 54;
  if (B.ph === 0) { B.jaw = Math.abs(Math.sin(B.t / 3)) * 8; B.x = B.ax + Math.sin(B.t * 1.3) * 1.6; B.y += (B.ay - 20 - B.y) * .1; if (B.t % 9 === 0) Snd.play('rattle'); if (B.pt > K.jun) { B.ph = 1; B.pt = 0; } }
  else if (B.ph === 1) { // ねらいを定めて、はねる
    if (B.pt === 1) { B.x0 = B.x; B.y0 = B.y; B.tx = clamp(p.x + p.vx * 8, a0 + 40, a0 + VW - 40); Snd.play('gashaRoar'); } const u = B.pt / K.hop; B.x = lerp(B.x0, B.tx, u); B.y = lerp(B.y0, fl, u) - Math.sin(u * Math.PI) * 58; B.jaw = 11 * (1 - u * .8);
    if (!p.dead && u > .35 && hitBox(pbox(), { x: B.x - 24, y: B.y - 20, w: 48, h: 74 })) hurt();
    if (B.pt >= K.hop) { B.y = fl; G.shake = 11; Snd.play('slam'); B.c++; if (B.c !== 2) for (const d of [-1, 1]) G.es.push({ k: 'wave', x: B.x + d * 26, y: GY, vx: d * 2, vy: 0, t: 0 }); for (let i = 0; i < 8; i++) fx('spark', B.x, GY - 3, { vx: (R0() - .5) * 7, vy: -R0() * 4, life: 24 }); B.ph = B.c >= K.pai ? 3 : 2; B.pt = 0; } }
  else if (B.ph === 2) { B.jaw = Math.abs(Math.sin(B.pt / 2)) * 6; if (B.pt > K.ma) { B.ph = 1; B.pt = 0; } }
  else if (B.ph === 3) { B.dizzy = 1; B.jaw = 5; if (B.pt > K.me) { B.ph = 4; B.pt = 0; B.dizzy = 0; } }
  else { B.x += (B.ax - B.x) * .11; B.y += (B.ay - B.y) * .11; B.jaw *= .8; if (B.pt > 40) { B.ax = B.ay = undefined; B.s = 'idle'; B.t = 0; B.c = 0; } }
}
// 鬼火の輪。まわりを巡ってから、一つずつ飛んでくる。斬れる
function wanoStep(B) { if (B.t === 14) { Snd.play('gashaFire', B.x); for (let i = 0; i < 8; i++) G.es.push({ k: 'oni', cut: 1, x: B.x, y: B.y, vx: 0, vy: 0, t: 0, i, go: 62 + i * 17 }); } B.jaw = B.t < 60 ? B.t / 8 : 7; if (B.t > 230) { B.s = 'idle'; B.t = 0; } }
Object.assign(SPOUT, {
  oni(s, pb) { const B = G.boss, p = G.pl; if (!B) return false; if (s.t < s.go) { const a = s.i * Math.PI / 4 + s.t * .05, R = Math.min(68, s.t * 1.7); s.x = B.x + Math.cos(a) * R; s.y = B.y + Math.sin(a) * R * .8; } else if (s.t === s.go) { const dx = p.x - s.x, dy = p.y - 16 - s.y, d = Math.hypot(dx, dy) || 1; s.vx = dx / d * 2.3; s.vy = dy / d * 2.3; Snd.play('oboroFire', s.x); } if (!p.dead && p.inv <= 0 && hitBox(pb, { x: s.x - 4, y: s.y - 4, w: 8, h: 8 })) { hurt(); return false; } return s.t < s.go || s.y < GY + 4 && s.x > G.cam - 30 && s.x < G.cam + VW + 30; },
  // 吸い寄せられて飛んでいく板切れ。斬れる
  ita(s, pb) { const B = G.boss, p = G.pl; if (!B) return false; if (!p.dead && p.inv <= 0 && hitBox(pb, { x: s.x - 9, y: s.y - 4, w: 18, h: 8 })) { hurt(); return false; } return Math.abs(s.x - B.x) > 18; }
});
// 海の手。右と左から順に、頭の上へのびて叩きつける。伏せた手も斬れる
const TE = { life: 104, lock: 46, down: 54, stay: 88 };
function teStep(B, p, home, done) {
  home(); const N = 5, gap = 58; if (B.t % gap === 12 && B.c < N) { const h = B.h[B.c % 2]; h.t = 1; h.x = clamp(p.x + (B.c % 2 ? 60 : -60), st.bossX + 10, st.bossX + VW - 10); h.y = -40; B.c++; Snd.play('umiRise', h.x); } if (B.t > 12 + N * gap + 60) done();
}
function teMove(B, p) { for (const h of B.h) { if (!h.t) continue; h.t++; h.p = 1; if (h.t < TE.lock) { const x = clamp(p.x, st.bossX + 18, st.bossX + VW - 18); if (h.t < TE.lock - 12) h.x += (x - h.x) * .12; h.y += (24 - h.y) * .1; } else if (h.t < TE.down) { h.y += (GY - 38 - h.y) * .45; if (h.t === TE.down - 1) { h.y = GY - 38; G.shake = 9; Snd.play('slam'); for (let i = -2; i <= 2; i++) fx('splash', h.x + i * 9, GY - 4, { life: 24 }); } if (!p.dead && hitBox(pbox(), { x: h.x - 15, y: h.y, w: 30, h: 36 })) hurt(); } else if (h.t > TE.stay) { h.y -= 9; if (h.t > TE.life) { h.t = 0; h.y = -80; } } } }
// 大口をあけて吸い込む。真ん中の渦に入ると痛い。最後に水の玉をまとめて吐く
function suiStep(B, p, cx, done) {
  B.x += (cx - B.x) * .06; B.y += (72 - B.y) * .06; const t = B.t; if (t === 6) Snd.play('umiGulp', B.x); if (t > 34 && t < 190) { if (t % 26 === 9) Snd.play('kaze'); const d = Math.sign(cx - p.x); if (!p.dead && Math.abs(cx - p.x) > 3) p.x += d * (p.on ? .8 : .95); if (t % 27 === 12) { const s = B.c++ % 2 ? -1 : 1, low = B.c % 3 !== 0; G.es.push({ k: 'ita', cut: 1, x: cx + s * (VW / 2 + 16), y: GY - (low ? 12 : 44), vx: -s * 2.3, vy: 0, t: 0 }); } if (t > 50 && !p.dead && hitBox(pbox(), { x: cx - 17, y: GY - 16, w: 34, h: 18 })) hurt(); }
  if (t === 214) { Snd.play('umiSpit', B.x); G.shake = 8; for (let i = 0; i < 6; i++) { const tx = st.bossX + 30 + i * 65, F = 62, x = B.x, y = B.y + 34; G.es.push({ k: 'water', cut: 1, x, y, vx: (tx - x) / F, vy: (GY - 10 - y - .04 * F * F) / F, g: .08, t: 0 }); } } if (t > 280) done();
}
Object.assign(Music, { haste: 1, tune() { if (this.node && Snd.ac) this.node.s.playbackRate.setTargetAtTime(this.haste, Snd.ac.currentTime, .1); } });
