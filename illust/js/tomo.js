// 作り込み3回目の追加分: 乗れる大蝦蟇、隠れた招き猫、夜空の百鬼夜行と沖の化け鯨
/* ---------- 絵 ---------- */
/* 大蝦蟇: 猫たちの味方。鞍がわりに浅葱の布をかけている。pose 0 座る 1 息を吸う 2 跳ぶ 3 口を開く */
S.gama = pose => cached('gama' + pose, () => {
  const p = new Pix(92, 66), X = 44, F = 60, air = pose === 2, b = pose === 1 ? 1.4 : 0, Y = F - 19 - b, SK = '#7c8a4c', BL = '#cfc48c', r = rng(31);
  const wart = (x, y) => Math.max(0, Math.sin(x * .9 + 1) + Math.sin(y * 1.1 + x * .3) - 1.35) * .7;
  // 奥の足
  inked(p, q => { if (air) { q.path([[X - 16, Y + 8], [X - 30, Y + 15], [X - 38, Y + 11]], SK, 6); q.path([[X + 16, Y + 8], [X + 25, Y + 15]], SK, 5); } else { q.ell(X + 21, F - 3, 7, 2.4, SK); q.path([[X + 14, Y + 8], [X + 18, F - 4]], SK, 6); } }, { r: 4, d: .28 });
  // 胴と頭
  inked(p, q => { q.ell(X - 5, Y, 25 + b, 17 + b, SK); q.ell(X + 13, Y - 5, 20, 13.5, SK); q.ell(X + 15, Y - 17, 7, 6, SK); }, { r: 13, d: .03, k: .9, ex: wart });
  inked(p, q => { q.ell(X + 12, Y + 9, 15, 7 + b, BL); }, { r: 7, d: .02, ex: (x, y) => Math.abs((x - X) % 5) < .6 ? .22 : 0 });
  // 浅葱の掛け布。裾は白い山形
  p.part(q => q.poly([[X - 20, Y - 14], [X - 1, Y - 18], [X + 3, Y - 2], [X - 1, Y + 7], [X - 19, Y + 8], [X - 24, Y - 3]], (x, y) => y > Y + 6.5 - Math.abs(((x - X + 40) % 7) - 3.5) * 1.5 ? '#f2f0f4' : (x + y * .4) % 8 < .8 ? '#1b4c98' : '#2360bd'), SUMI);
  // 顔: 大きな目と、横に広い口
  eye(p, X + 17, Y - 17, 5.4, 1.4, .3, { pr: 2.1, lid: pose === 1 ? .35 : .14, bag: 1, skin: SK, ry: 5 }); p.pt(X + 30, Y - 8, SUMI); p.pt(X + 30.5, Y - 7.5, SUMI);
  if (pose === 3) { p.part(q => q.poly([[X + 12, Y - 5], [X + 33, Y - 7], [X + 35, Y + 1], [X + 25, Y + 6], [X + 13, Y + 3]], '#7a2c30'), SUMI); inked(p, q => q.ell(X + 25, Y + 3, 7, 2, '#d0706c'), { r: 3 }); }
  else p.path([[X + 7, Y - 5], [X + 14, Y - 1.6], [X + 24, Y - 1.4], [X + 32, Y - 5]], SUMI, 1.8);
  p.clip = true; for (const d of [9, 12]) p.pt(X + d, Y + 1, '#d88878'); for (let i = 0; i < 26; i++) { const x = X - 27 + r() * 56, y = Y - 18 + r() * 26; if (x < X + 5 && x > X - 25) continue; p.px(x, y, i % 3 ? '#a4b068' : '#56622f'); } p.clip = false;
  // 手前の足
  inked(p, q => { if (air) { q.ell(X - 17, Y + 8, 9, 7, SK); q.path([[X - 20, Y + 10], [X - 31, Y + 19], [X - 41, Y + 18]], SK, 6.4); q.path([[X + 10, Y + 9], [X + 18, Y + 18]], SK, 6); q.ell(X + 20, Y + 19, 5, 2.2, SK); } else { q.ell(X - 16, F - 10, 12, 8.6, SK); q.ell(X - 10, F - 2.4, 12, 2.6, SK); q.path([[X + 6, Y + 8], [X + 9, F - 4]], SK, 6.6); q.ell(X + 12, F - 2.4, 7.6, 2.6, SK); } }, { r: 6, d: .04, ex: wart });
  return { img: rim(p), ox: X, oy: F };
});
S.maneki = f => cached('maneki' + f, () => {
  const p = new Pix(30, 36), X = 14, F = 33, W = '#f0ece0', a = f ? -2.5 : 0;
  inked(p, q => { q.ell(X, F - 8, 8, 8, W); q.ell(X, F - 19, 7.4, 6.6, W); q.poly([[X - 7, F - 21], [X - 6, F - 28], [X - 1.6, F - 24]], W); q.poly([[X + 7, F - 21], [X + 6, F - 28], [X + 1.6, F - 24]], W); q.path([[X + 7, F - 11], [X + 10.4, F - 17], [X + 10, F - 24 + a]], W, 4.4); q.ell(X - 5, F - 1.6, 3.6, 1.8, W); q.ell(X + 5, F - 1.6, 3.6, 1.8, W); }, { r: 6, d: .02 });
  p.poly([[X - 5.4, F - 22], [X - 5.4, F - 26], [X - 2.6, F - 23.6]], '#d07060'); p.poly([[X + 5.4, F - 22], [X + 5.4, F - 26], [X + 2.6, F - 23.6]], '#d07060'); arcL(p, X - 3, F - 18.5, 1.8, 1.4, 3.3, 6.1); arcL(p, X + 3, F - 18.5, 1.8, 1.4, 3.3, 6.1); p.rect(X - .5, F - 17, 1.5, 1, '#c85c58'); arcL(p, X - 1.2, F - 15.8, 1.4, 1, 0, 3.1); arcL(p, X + 1.4, F - 15.8, 1.4, 1, 0, 3.1);
  p.rect(X - 6, F - 13.4, 12.5, 1.6, '#c8343c'); p.ell(X, F - 11, 1.8, 1.8, '#f0c040'); p.part(q => q.ell(X - 1.6, F - 5.4, 4, 4.8, '#f0c040'), '#8a5c18'); p.line(X - 1.6, F - 8, X - 1.6, F - 3, '#8a5c18');
  return { img: rim(p), ox: X, oy: F };
});

/* 沖の化け鯨: 骨だけになった鯨。左向きで、足元(oy)が水面 */
S.kujira = () => cached('kujira', () => {
  const p = new Pix(168, 70), F = 52, B = '#c8c8a8', D2 = '#8c9484', sp = x => F - 14 - Math.sin((x - 40) / 112 * Math.PI) * 20 + (x > 120 ? (x - 120) * .18 : 0);
  for (let x = 58; x < 124; x += 7) { const y = sp(x), L = 30 - Math.abs(x - 84) * .28; inked(p, q => q.path([[x, y], [x - 3.5, y + L * .5], [x + 1, y + L]], D2, 2.2), { r: 2, d: .12 }); }
  for (let x = 44; x < 150; x += 5) { const y = sp(x), k = 1 - Math.max(0, x - 90) / 95; inked(p, q => { q.ell(x, y, 2.8 * k + .6, 3 * k + .8, B); q.poly([[x - 1, y - 2], [x + 2.4, y - 2], [x + 3, y - 6 * k - 1.4]], B); }, { r: 3, d: .06 }); }
  inked(p, q => q.poly([[146, sp(150) - 1], [156, sp(150) - 15], [165, sp(150) - 17], [158, sp(150) - 3], [164, sp(150) + 7], [154, sp(150) + 5]], B), { r: 5, d: .06 });
  inked(p, q => { q.ell(44, F - 17, 14, 13, B); q.poly([[44, F - 28], [22, F - 20], [4, F - 9], [5, F - 5], [40, F - 8]], B); }, { r: 9, d: .05 }); inked(p, q => q.poly([[8, F], [38, F - 4], [50, F - 7], [48, F], [28, F + 5]], B), { r: 5, d: .1 });
  p.part(q => q.ell(43, F - 16, 4.6, 5, '#1c2c30'), SUMI); p.rect(42, F - 17, 2, 2, '#f0d870'); for (let x = 10; x < 38; x += 3) p.line(x, F - 7 + (x > 30 ? -1 : 0), x, F - 4, SUMI);
  return { img: p.canvas(), ox: 0, oy: F };
});

/* ---------- 大蝦蟇に乗る ---------- st.gama = [待っている場所, 別れるカメラの位置]。乗っている間は蝦蟇が傷を引き受け、舌で妖怪も飛び道具も食べる */
const GAMA_HP = 5, SADDLE = 25, TONGUE = 84;
function startTomo(roof) {
  G.gama = st.gama ? { x: st.gama[0], end: st.gama[1], y: GY, s: 0, t: 0, hp: GAMA_HP, lick: 0 } : null; G.farT = 0;
  G.neko = (st.neko || []).map(x => ({ x, y: roof(x), s: 0, t: 0 })); G.nekoN = 0;
}
function stepTomo() {
  const p = G.pl, o = G.gama; for (const n of G.neko) n.t++; if (!o) return; o.t++;
  if (!o.s) {
    if (o.x < G.cam - 60) G.gama = null; else if (!p.dead && !p.hurt && !G.wave && !p.climb && hitBox(pbox(), { x: o.x - 20, y: GY - 44, w: 40, h: 44 })) { o.s = 1; p.ride = o; Zukan.add('gama'); p.arm = 'none'; p.at = 0; p.inv = Math.max(p.inv, 40); Snd.play('gamaIn', o.x); fx('msg', o.x, GY - 78, { s: 'ゲコッ、乗ったな', vy: -.3, life: 80 }); fx('dust', o.x, GY, { life: 16 }); }
  } else if (o.s === 1) {
    o.x = p.x; o.y = p.y; if (o.lick && --o.lick) lick(p, o);
    if (p.vy > 1.5) o.fall = p.vy; else if (p.on && o.fall) { // 着地の地響き
      if (o.fall > 3.5) { G.shake = Math.max(G.shake, 5); Snd.play('gamaLand', p.x); for (const d of [-1, 1]) fx('dust', p.x + d * 18, p.y, { life: 16 }); for (const q of targets()) if (q.ref !== G.boss && !q.ref.neko && hitBox({ x: p.x - 34, y: p.y - 22, w: 68, h: 26 }, q.box)) q.hit(4, p.dir); } o.fall = 0; }
    if (p.on && !inPit(p.x) && (G.cam >= o.end || G.boss || G.wave)) { const v = o.hp * 1000; addScore(v); fx('msg', p.x, p.y - 84, { s: 'あとは任せたゲコ +' + v * G.mul, vy: -.25, life: 110 }); getOff(p, o); }
  } else { o.x -= 2.6; o.y = RY() - Math.abs(Math.sin(o.t / 11)) * 26; if (o.t % 34 === 0) Snd.play('gamaJump', o.x); if (o.x < G.cam - 60) G.gama = null; }
}
function getOff(p, o) { o.s = 2; o.t = 0; p.ride = null; p.vy = -4.4; p.on = false; p.inv = Math.max(p.inv, 70); Snd.play('gamaBye', o.x); fx('puff', p.x, p.y - 14, { life: 18 }); }
// 傷は蝦蟇が引き受ける。水の上では力尽きない
function rideHurt(p) { const o = p.ride; o.hp = Math.max(inPit(p.x) ? 1 : 0, o.hp - 1); p.inv = 70; G.shake = 5; luck(-2); Snd.play('gamaHit', p.x); fx('puff', p.x, p.y - 24, { life: 14 }); if (!o.hp) { fx('msg', p.x, p.y - 84, { s: 'もう降参ゲコ', vy: -.3, life: 80 }); getOff(p, o); } }
function rideFire(p, k) { if (k.up || k.down && !p.on) return false; const o = p.ride; o.lick = 17; o.set = new Set(); p.cd = 25; Snd.play('gamaLick', p.x); return true; }
const tongueLen = o => Math.sin(Math.min(1, (17 - o.lick) / 15) * Math.PI) * TONGUE;
function lick(p, o) {
  const L = tongueLen(o), b = { x: p.dir > 0 ? p.x + 10 : p.x - 26 - L, y: p.y - 33, w: 16 + L, h: 20 };
  for (const q of targets()) if (!o.set.has(q.ref) && hitBox(b, q.box)) { o.set.add(q.ref); const e = q.ref, small = e.type && !FOES[e.type].heavy && !FOES[e.type].mid; q.hit(small ? 7 : 4, p.dir); if (small && e.gone) { Snd.play('gamaEat', e.x); luck(1); fx('msg', e.x, q.box.y - 12, { s: 'ぱくっ', vy: -.4, life: 34, size: 24 }); } }
  G.es = G.es.filter(s => { if (!s.cut || !hitBox(b, { x: s.x - 6, y: s.y - 6, w: 12, h: 12 })) return true; if (G.cuts++ < CUT_MAX) addScore(50); Snd.play('gamaEat', s.x); return false; });
}
// 水に浮く。乗っている時だけ、水面が床になる
const swim = (p, y1) => p.ride && inPit(p.x) && p.vy >= 0 && y1 >= GY + 10 ? GY + 10 : null;
function drawRide(g, p) {
  const o = p.ride, pose = o.lick ? 3 : !p.on ? 2 : Math.abs(p.vx) > .1 ? ((G.t >> 3) % 2 ? 2 : 0) : (G.t >> 5) % 2, hop = p.on && Math.abs(p.vx) > .1 ? Math.abs(Math.sin(G.t / 5)) * 4 : 0, y = p.y - hop;
  if (o.lick) { const R = pen(g), L = tongueLen(o), x0 = p.x + p.dir * 24, ty = y - 20; for (let i = 0; i < L; i += H) { const w = 3 + (i > L - 7 ? 2.4 : 0), z = Math.sin(i * .16 + G.t * .8) * .8; R(x0 + p.dir * i, ty - w / 2 - H + z, H, w + 1, SUMI); R(x0 + p.dir * i, ty - w / 2 + z, H, w, '#d0706c'); R(x0 + p.dir * i, ty - w / 2 + z, H, 1, '#f0a898'); } }
  spr(g, S.gama(pose), p.x, y, p.dir < 0); if (p.y > GY + 4) { const R = pen(g); for (let i = -30; i < 31; i += 4) R(p.x + i, GY + 10 + Math.sin(G.t / 6 + i) * 1.2, 3, 1.5, '#d8f0e0'); }
  return y - SADDLE;
}
function drawTomo(g, cam) {
  const o = G.gama; if (o && o.s !== 1 && o.x > cam - 60 && o.x < cam + VW + 60) { spr(g, S.gama(o.s ? 2 : (o.t >> 5) % 2), o.x, o.y, true); if (!o.s && (o.t >> 5) % 3) text(g, '乗るゲコ?', o.x, GY - 66, { a: .5, size: 24, c: '#d8f0a0' }); }
  const R = pen(g); for (const n of G.neko) { if (n.x < cam - 20 || n.x > cam + VW + 20) continue;
    if (n.s) { spr(g, S.maneki((n.t >> 3) % 2), n.x, n.y - Math.max(0, Math.sin(Math.min(n.t / 24, 1) * Math.PI)) * 22); continue; }
    const q = (n.t % 110) / 26; if (q < 1) { const L = Math.sin(q * Math.PI) * 6, y = n.y - 14; for (let i = -L; i <= L; i += H) { R(n.x + i, y, H, H, '#fff4b0'); R(n.x, y + i, H, H, '#fff4b0'); } R(n.x - .5, y - .5, 1.5, 1.5, '#ffffff'); } }
}
function hudTomo(g) { const o = G.pl.ride; if (!o) return; text(g, '大蝦蟇', 4, 32, { size: 20, c: '#d8f0a0' }); const R = pen(g); for (let i = 0; i < GAMA_HP; i++) { R(40 + i * 9, 36, 8, 5, INK); R(40.5 + i * 9, 36.5, 7, 4, i < o.hp ? '#8cb048' : '#3c2c50'); if (i < o.hp) R(40.5 + i * 9, 36.5, 7, 1, '#d8f0a0'); } }

/* ---------- 隠れた招き猫 ---------- st.neko = 場所。時々きらりと光り、攻撃を当てると出てくる。三つそろえると大きな点になる */
const NEKO_PT = 2000, NEKO_ALL = 20000;
const nekoTargets = () => G.neko.filter(n => !n.s && Math.abs(n.y - G.pl.y) < 170 && n.x > G.cam && n.x < G.cam + VW).map(n => ({ ref: Object.assign(n, { neko: 1 }), box: { x: n.x - 9, y: n.y - 26, w: 18, h: 26 }, hit: (d, dir) => { if (n.s || d === 8 && dir === -1) return; n.s = 1; n.t = 0; G.nekoN++; luck(3); addScore(NEKO_PT); Snd.play('neko', n.x); const all = G.nekoN === G.nekoAll; G.neko = oneSlot(G.neko, n); if (all) { G.score += NEKO_ALL; Snd.play('save'); }
  fx('msg', n.x, Math.max(44, n.y - 58), { s: all ? '招き猫がそろった +' + NEKO_ALL : `招き猫 ${G.nekoN}/${G.nekoAll}`, vy: -.25, life: 100 }); for (let i = 0; i < 8; i++) { G.coins.push({ x: clamp(n.x + (i - 3.5) * 11, G.cam + 10, G.cam + VW - 10), y: n.y - 30, vy: -3 - R0() * 2, loose: 1 }); G.coinAll++; } } }));

/* ---------- 遠くの行列 ---------- 第一幕は月夜を渡る百鬼夜行、第二幕は沖をゆく骨の化け鯨 */
const shadeOf = new WeakMap();
function silhouette(s, c) { if (!shadeOf.has(s.img)) { const m = mk(s.img.width, s.img.height), q = m.getContext('2d'); q.drawImage(s.img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, m.width, m.height); shadeOf.set(s.img, m); } return shadeOf.get(s.img); }
function farLife(g, cam) {
  if (!st.far || G.red > .05 || cam < st.far && !G.farT) return; if (G.state === 'play') G.farT++; const T = G.farT, R = pen(g);
  if (st.houses) {
    const x0 = VW + 40 - T * .42; if (x0 < -330) return; const C = '#1d1640';
    for (let i = 0; i < 300; i += 3) { const x = x0 - 12 + i, e = Math.sin(i / 300 * Math.PI), y = 75 + Math.sin(i / 17 + T / 60) * 2; if (x < -4 || x > VW) continue; g.globalAlpha = .5 * e; R(x, y, 3, 5, '#8c78b4'); g.globalAlpha = .28 * e; R(x, y + 5, 3, 4, '#6c5a98'); } g.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const f = (T >> 3) + i, b = Math.abs(Math.sin(T / 9 + i * 1.3)) * 2.5, s = [S.kozo(f % 4), S.karakasa(f % 2, 0), S.tofu(f % 2, 1), S.zori(f % 4), S.azuki ? S.kozo((f + 2) % 4) : S.kozo(0), S.sazae(0, f % 4)][i % 6], x = x0 + i * 24, z = i % 6 === 3 ? .62 : .5; if (x < -30 || x > VW + 30) continue; const m = silhouette(s, C); g.save(); g.translate(snap(x), snap(76 - b)); g.scale(-z, z); g.drawImage(m, -s.ox, -s.oy, m.width / D, m.height / D); g.restore();
      if (i % 3 === 0) { g.save(); g.globalCompositeOperation = 'lighter'; blit(g, S.glow(9, '#c8641c'), x - 19, 50 - b); g.restore(); R(x - 11.5, 56.5 - b, 4, 5, '#ffcf78'); R(x - 10, 54 - b, H, 3, C); } }
  } else {
    const x0 = VW + 20 - T * .24, u = Math.sin(T / 170); if (x0 < -190) return; const y = 150 - u * 9; // 骨だけの背を見せて泳ぎ、時々潮を吹く
    g.save(); g.beginPath(); g.rect(0, 0, VW, 147); g.clip(); g.globalAlpha = .92; spr(g, S.kujira(), x0, y);
    if (u > .1) for (let i = 0; i < 60; i++) { const q = (T / 50 + i * .37) % 1, d = i % 2 ? 1 : -1; g.globalAlpha = (1 - q) * .8; R(x0 + 52 + d * q * (4 + i % 9), y - 31 - Math.sin(q * 2.6) * 24, 1, 1.5, '#e8f4e4'); }
    g.restore(); for (let i = 0; i < 176; i += 5) R(x0 - 8 + i, 146.5 + Math.sin(T / 14 + i) * .8, 4, 1, '#d8e0bc');
  }
}
