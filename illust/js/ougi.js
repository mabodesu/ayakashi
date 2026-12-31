// 作り込み4回目の追加分: 4匹それぞれの奥義(必殺技)と、捕まった町の猫の救出(木の檻、巻物、連れ帰る人数)
/* ---------- 奥義 ---------- 妖怪を倒すと気がたまり、満ちると1回使える。使う間は、敵も飛び道具も止まる */
const KI = 100, CUTIN = 46; // 名乗りの長さ(1/60秒)
const OUGI = [
  { name: '乱れ舞', len: 92, note: '舞いながら、画面の妖怪を次々に斬る' },
  { name: '水墨昇龍', len: 112, note: '墨の龍が、画面を駆け抜ける' },
  { name: '茶釜大爆発', len: 96, note: '大きな茶釜が落ちて、はじける' },
  { name: '一句の嵐', len: 104, note: '一句詠むと、突風が妖怪を吹き飛ばす' }
];
const HAIKU = ['夏草や', '兵どもが', '夢の跡']; // 松尾芭蕉
function kiUp(n) { if (G.ou || G.ki >= KI || G.pl.dead) return; G.ki = Math.min(KI, G.ki + n); if (G.ki >= KI) { G.kiT = 50; Snd.play('kiFull'); fx('msg', G.pl.x, G.pl.y - 66 - (G.pl.ride ? 26 : 0), { s: '奥義が使える', vy: -.3, life: 80, size: 28 }); } }
// 奥義が当たる相手。樽や招き猫には当てない
const foesIn = () => targets().filter(o => o.ref.type || o.ref === G.boss || o.ref.cage || o.ref.k === 'cart');
function ougiGo(p) {
  if (st.si) return siOugi(p); if (st.bk && G.bk.ryu) return ryuGo(p);
  if (G.ki < KI || p.dead || G.boss && (G.boss.s === 'rise' || G.boss.s === 'change' || G.boss.dying)) return false;
  if (!foesIn().length) { fx('msg', p.x, p.y - 60, { s: '妖怪がいない', vy: -.3, life: 40, size: 22 }); return false; }
  const near = foesIn().map(o => o.box.x + o.box.w / 2).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0];
  G.ki = 0; G.ouN = (G.ouN || 0) + 1; G.ou = { who: p.who, t: 0, set: new Set(), n: new Map(), x: G.boss ? G.boss.x : clamp(near, G.cam + 70, G.cam + VW - 70), ghost: [] }; p.arm = 'none'; p.at = 0; Snd.play('ougi'); Snd.shout(p.who); return true;
}
function ouHit(o, d) { G.stop = 0; o.hit(d, G.pl.dir); }
function stepOugi() {
  const p = G.pl, u = G.ou, t = ++u.t - CUTIN, C = G.cam; stepFx(); if (t < 0) return; if (!t) { G.es = []; Snd.play(['maiGo', 'ryuGo', 'kamaGo', 'kazeGo'][u.who]); }
  if (u.who === 0) { // 乱れ舞: まだ斬っていない相手から順に、舞い移りながら斬る
    if (t % 7 === 0 && t < 80) { const L = foesIn().sort((a, b) => (u.n.get(a.ref) || 0) - (u.n.get(b.ref) || 0)); const o = L[0], i = t / 7, x = o ? clamp(o.box.x + o.box.w / 2, C + 16, C + VW - 16) : C + 60 + (i * 97) % 270, y = o ? clamp(o.box.y + o.box.h * .7, 60 + layOff(), RY()) : 90 + layOff() + i * 37 % 90; u.at = { x, y: y + 14, dir: i % 2 ? -1 : 1, f: i % 3 }; u.ghost.push({ ...u.at, t: u.t }); Snd.play('mai', x); G.shake = 4;
      if (o) { u.n.set(o.ref, (u.n.get(o.ref) || 0) + 1); fx('cut', x, y - 8, { life: 15, big: 1, flip: i % 2 }); ouHit(o, o.ref === G.boss ? 3 : st.yu && FOES[o.ref.type]?.mid ? 2 : 9); } for (let j = 0; j < 7; j++) fx('petal', x, y - 10, { vx: (R0() - .5) * 5, vy: -R0() * 3, c: ['#ffb8d0', '#ffe0ea', '#f07898'][j % 3], life: 44 }); }
  } else if (u.who === 1) { const hx = ryuX(t); for (const o of foesIn()) if (!u.set.has(o.ref) && hx > o.box.x + o.box.w / 2) { u.set.add(o.ref); ouHit(o, o.ref === G.boss ? 26 : 13); for (let j = 0; j < 12; j++) fx('sumi', o.box.x + o.box.w / 2, o.box.y + o.box.h / 2, { vx: R0() * 5, vy: (R0() - .6) * 5, life: 28, r: 1.5 + R0() * 2.5 }); } if (t % 12 === 0) { G.shake = 3; Snd.play('ryu', hx); }
  } else if (u.who === 2) {
    if (t === 24) { G.shake = 12; Snd.play('slam'); for (const d of [-1, 1]) for (let j = 0; j < 6; j++) fx('dust', u.x + d * (20 + j * 6), RY(), { life: 18 }); } if (t > 28 && t < 58 && t % 7 === 0) { Snd.play('kama', u.x); G.shake = 3; }
    if (t === 60) { G.shake = 18; Snd.play('boom'); Snd.play('kamaBang', u.x); for (let j = 0; j < 7; j++) boom(u.x + (R0() - .5) * 200, RY() - 20 - R0() * 90, 2); for (const o of foesIn()) ouHit(o, o.ref === G.boss ? 26 : 14); for (let j = 0; j < 40; j++) { const a = j / 40 * 6.283; fx('spark', u.x, RY() - 40, { vx: Math.cos(a) * 7, vy: Math.sin(a) * 6, life: 40 }); } }
  } else { if (t < 48 && t % 15 === 2) Snd.play('ku'); if (t === 50) { Snd.play('kaze'); G.shake = 8; } if (t > 50) { const hx = C - 20 + (t - 50) * 11; for (const o of foesIn()) if (!u.set.has(o.ref) && hx > o.box.x) { u.set.add(o.ref); if (o.ref.type && !FOES[o.ref.type].heavy) o.ref.x += 14; ouHit(o, o.ref === G.boss ? 25 : 13); for (let j = 0; j < 6; j++) fx('petal', o.box.x, o.box.y + 10, { vx: 3 + R0() * 4, vy: (R0() - .6) * 3, c: j % 2 ? '#8cb060' : '#d8c868', life: 40 }); } } }
  if (u.t >= CUTIN + OUGI[u.who].len) { G.ou = null; p.inv = Math.max(p.inv, 70); }
}
const ryuX = t => G.cam - 30 + t * 6.2, ryuY = x => 104 + Math.sin(x / 34) * 34;

/* 墨の龍。頭と、筆の腹で押したような胴 */
S.ryuBody = k => cached('ryuB' + k, () => {
  const p = new Pix(36, 36), q = 13 - k * 1.1, r = rng(k + 5); inked(p, z => { z.ell(17, 17, q, q * .92, '#3c3a44'); z.poly([[13, 18 - q], [17, 11 - q], [21, 18 - q]], '#1c1a22'); }, { r: 6, d: .1, ex: (x, y) => Math.abs(((x + y * .6 + 40) % 5) - 2.5) < .7 ? .35 : 0 });
  p.clip = true; for (let i = 0; i < 60; i++) p.pt(17 + (r() - .5) * q * 2, 17 + r() * q, r() > .5 ? '#d8d4c8' : '#8c8890'); for (let i = -2; i < 3; i++) arcL(p, 17 + i * 5, 19, 3, 3, 3.4, 6, '#a8a49c'); p.clip = false; return { img: p.canvas(), ox: 17, oy: 17 };
});
S.ryuHead = f => cached('ryuH' + f, () => {
  const p = new Pix(88, 64), X = 36, Y = 34, K = '#4a4852', m = f ? 6 : 2; for (const [a, b] of [[-10, -14], [-20, -8], [-22, 2], [-18, 12]]) p.path([[X, Y + b * .3], [X + a, Y + b], [X + a * 1.7, Y + b * 1.2 - 3]], SUMI, 3.4);
  inked(p, q => { q.path([[X + 2, Y - 10], [X - 8, Y - 20], [X - 12, Y - 28]], '#c8c0ac', 3); q.path([[X - 6, Y - 18], [X - 14, Y - 19]], '#c8c0ac', 2.4); }, { r: 3 });
  inked(p, q => { q.ell(X + 2, Y, 15, 12, K); q.poly([[X + 8, Y - 8], [X + 30, Y - 6], [X + 37, Y - 8], [X + 38, Y], [X + 10, Y + 4]], K); q.poly([[X + 4, Y + 5], [X + 30, Y + 5 + m], [X + 28, Y + 9 + m], [X + 4, Y + 12]], K); }, { r: 9, d: .08 });
  p.poly([[X + 10, Y + 3.5], [X + 34, Y + 1], [X + 28, Y + 5 + m], [X + 10, Y + 7]], '#8c2c30'); for (const x of [16, 22, 28, 33]) p.poly([[X + x, Y + 1.6], [X + x + 3, Y + 1.2], [X + x + 1.6, Y + 5]], '#f4f0e0');
  eye(p, X + 9, Y - 5, 4.4, 1.4, .4, { pr: 1.3, lid: .22, bag: 1, skin: K, ry: 3.8 }); p.path([[X + 3, Y - 10], [X + 9, Y - 11.4], [X + 16, Y - 8]], SUMI, 2.4); p.path([[X + 35, Y - 5], [X + 43, Y - 13], [X + 38, Y - 22]], SUMI, 1.4); p.path([[X + 33, Y + 3], [X + 44, Y + 10], [X + 40, Y + 21]], SUMI, 1.4); p.ell(X + 35, Y - 5, 1.2, 1, SUMI);
  return { img: rim(p), ox: X, oy: Y };
});
/* 大きな茶釜。f: 0 静か 1 ふたが踊る */
S.kama = f => cached('kama' + f, () => {
  const p = new Pix(124, 104), X = 61, F = 98, K = '#4c4650', y = f ? -6 : 0, r = rng(9);
  inked(p, q => { q.ell(X, F - 34, 48, 33, K); q.rect(X - 52, F - 40, 104, 6, '#5c5460'); q.ell(X - 46, F - 52, 6, 7, '#5c5460'); q.ell(X + 46, F - 52, 6, 7, '#5c5460'); q.rect(X - 24, F - 5, 48, 5, '#38323c'); }, { r: 18, d: .05, ex: (a, b) => (Math.round(a / 4) + Math.round(b / 4)) % 2 && b > F - 34 ? .16 : 0 });
  inked(p, q => { q.ell(X, F - 68 + y, 26, 7, '#6c6270'); q.ell(X, F - 77 + y, 6, 5, '#a87838'); }, { r: 8, d: .05 }); p.glyph('茶', X, F - 25, 52, '#e8c878');
  p.clip = true; for (let i = 0; i < 90; i++) p.pt(X - 40 + r() * 40, F - 58 + r() * 14, '#a89cac'); p.clip = false; return { img: rim(p), ox: X, oy: F };
});
function drawOugi(g, cam) {
  const u = G.ou; if (!u) return; const p = G.pl, R = pen(g), c = CATS[u.who], t = u.t - CUTIN, py = p.y;
  if (t < 0) { // 名乗り: 斜めの帯に大きな猫と技の名
    const k = Math.min(1, u.t / 7), o = u.t > CUTIN - 6 ? (CUTIN - u.t) / 6 : 1; g.globalAlpha = .55 * o; g.fillStyle = '#0c0818'; g.fillRect(0, 0, VW, VH); g.globalAlpha = o; const col = ['#8c2440', '#34323c', '#8a5a1c', '#3c6434'][u.who];
    for (let j = 0; j < 92; j += H) { const e = Math.sin(j * .9) * 5 + Math.sin(j * 2.3) * 4, y = 58 + j; R((1 - k) * -VW + e, y, VW, H, j < 2 || j > 89 ? '#f0d890' : mix(col, '#0c0818', Math.abs(j - 46) / 80)); } for (let i = 0; i < 26; i++) { const x = ((i * 67 - u.t * (9 + i % 5)) % 460 + 460) % 460 - 50; R(x, 62 + (i * 29) % 84, 26 + i % 4 * 9, H, 'rgba(255,255,255,.3)'); }
    const s = S.cat('idle', 0, u.who ? 'none' : 'slash', 0, false, u.who), z = 2.9, X = 92 - (1 - k) * 130; g.save(); g.beginPath(); g.rect(0, 42, VW, 107); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(s.img, snap(X - s.ox * z), snap(196 - s.oy * z), s.img.width / D * z, s.img.height / D * z); g.restore();
    text(g, c.name + '、奥義', 262 + (1 - k) * 160, 65, { a: .5, size: 34, c: '#ffe890', font: 'EdoFude' }); text(g, OUGI[u.who].name, 262 + (1 - k) * 220, 84, { a: .5, size: u.t < 12 ? 104 : 84, c: '#fff8e8', o: '#2a0c14', font: 'EdoFude' }); g.globalAlpha = 1; return;
  }
  const L = OUGI[u.who].len, a = Math.min(1, t / 8, (L - t) / 10);
  g.save(); g.translate(-cam, u.who ? 0 : -snap(G.cy));
  if (u.who === 0) for (const h of u.ghost) { const q = u.t - h.t; if (q > 22) continue; g.globalAlpha = 1 - q / 22; spr(g, S.cat(['run', 'jump', 'fall'][h.f], 2, 'slash', Math.min(3, q >> 1), false, 0), h.x - h.dir * 16, h.y, h.dir < 0); }
  else if (u.who === 1) { const hx = ryuX(t); for (let i = 34; i > 0; i--) { const x = hx - i * 7; if (x < cam - 30 || x > cam + VW + 30) continue; g.globalAlpha = Math.min(1, (36 - i) / 8); spr(g, S.ryuBody(Math.min(8, i / 4 | 0)), x, ryuY(x)); if (i === 8 || i === 20) for (const d of [-1, 1]) for (let j = 0; j < 14; j += H) R(x + j * .5, ryuY(x) + d * (9 + j), 2.5 - j * .1, 1, SUMI); } g.globalAlpha = 1; spr(g, S.ryuHead((t >> 3) % 2), hx, ryuY(hx)); for (let i = 0; i < 20; i++) { const x = hx - 20 - (i * 43) % 260; g.globalAlpha = .35; R(x, ryuY(x) + Math.sin(i * 7) * 30, 14 + i % 9, 1.5, '#3c3a44'); } }
  else if (u.who === 2) { if (t < 60) { const y = t < 24 ? -20 + (GY + 20) * (t / 24) ** 2 : GY; g.globalAlpha = .5; g.fillStyle = '#0c0818'; g.fillRect(snap(u.x - 40), GY + 1, 80, 3); g.globalAlpha = 1; const j = t > 28 ? (t % 4 < 2 ? 1 : -1) : 0; spr(g, S.kama(t > 28 && (t >> 2) % 2 ? 1 : 0), u.x + j, y); if (t > 28) for (let i = 0; i < 14; i++) { const q = (t / 22 + i * .31) % 1; g.globalAlpha = (1 - q) * .7; const w = 5 + q * 9; R(u.x - 24 + (i * 17) % 48 - w / 2 + Math.sin(i + t / 5) * 4, GY - 74 - q * 46, w, w * .6, '#f0ece4'); } } else { const q = (t - 60) / 36; g.globalAlpha = Math.max(0, .8 - q * 2.2); g.fillStyle = '#fff4c8'; g.fillRect(cam, 0, VW, VH); g.globalAlpha = Math.max(0, 1 - q); for (let i = 0; i < 120; i++) { const w = i / 120 * 6.283, d = 30 + q * 190; R(u.x + Math.cos(w) * d, GY - 40 + Math.sin(w) * d * .7, 3, 3, i % 2 ? '#ffb838' : '#fff0a0'); } } }
  g.globalAlpha = 1; g.restore();
  if (u.who === 3) { g.globalAlpha = a * .5; g.fillStyle = '#10200c'; g.fillRect(0, 0, VW, VH); g.globalAlpha = a; HAIKU.forEach((w, i) => { const q = t - i * 15; if (q < 0) return; const x = 252 - i * 48 + (t > 50 ? (t - 50) ** 1.5 : 0); [...w].forEach((ch, j) => { if (q > j * 3) text(g, ch, x, 40 + i * 9 + j * 26, { a: .5, size: 54, c: '#fff8e8', o: '#1c2c14', font: 'EdoFude' }); }); }); if (t > 50) for (let i = 0; i < 90; i++) { const x = ((i * 71 + (t - 50) * (13 + i % 6)) % 520) - 70, y = (i * 47) % 200 + Math.sin(x / 40 + i) * 8; if (i % 3) R(x, y, 18 + i % 5 * 8, H, '#e8f8d8'); else R(x, y, 3.5, 2, i % 2 ? '#8cb060' : '#d8c868'); } g.globalAlpha = 1; }
}
function hudOugi(g) { // 気の帯と、連れている町の猫
  const x = 206, f = G.ki >= KI, R = pen(g); if (G.kiT > 0) G.kiT--; text(g, '奥義', x, 17, { size: 22, c: f ? (G.t >> 3) % 2 ? '#fff6c0' : '#ffc040' : '#c8b8e8' }); R(x + 25, 23, 31, 5, INK); R(x + 25.5, 23.5, 30, 4, '#3c2c50'); R(x + 25.5, 23.5, 30 * G.ki / KI, 4, f ? ((G.t >> 3) % 2 ? '#fff6c0' : '#ffb030') : '#a878e0'); R(x + 25.5, 23.5, 30 * G.ki / KI, 1, f ? '#ffffff' : '#d8b8ff'); if (f && !isTouch()) text(g, 'F', x + 59, 17, { size: 22, c: '#ffe890' });
  const y = G.pl.ride ? 45 : 32; if (G.held) { spr(g, S.neko(), 5, y + 1); text(g, '×' + G.held, 18, y, { size: 22, c: '#ffe0ea' }); }
}
S.neko = () => cached('neko', () => { const p = new Pix(14, 13); p.part(q => { q.poly([[1, 6], [1.5, .5], [5.5, 3]], '#f8f0e6'); q.poly([[11, 6], [10.5, .5], [6.5, 3]], '#f8f0e6'); q.ell(6, 7, 5.2, 4.4, '#f8f0e6'); }); p.px(3.6, 6.4, INK); p.px(7.6, 6.4, INK); p.pt(6, 8.5, '#e07f86'); return { img: p.canvas(), ox: 0, oy: 0 }; });
let kiSeen = ''; // スマホの奥義ボタン。たまった分だけ縁が金色になり、満ちると光る
let ryuSeen = 0; function ougiBtn(el = document.getElementById('sp')) { const ry = st.bk && G.bk && G.bk.ryu === 1 && G.state === 'play' ? 1 : 0; if (el && ry !== ryuSeen) { ryuSeen = ry; el.classList.toggle('ryu', !!ry); el.lastChild.textContent = ry ? Lang.en ? 'Star!' : '流れ星' : Lang.en ? 'Special' : '奥義'; } const k = Math.round(G.ki || 0) + ''; if (!el || k === kiSeen) return; kiSeen = k; el.style.setProperty('--ki', k); el.classList.toggle('full', +k >= KI); }

/* ---------- 町の猫の救出 ---------- 助けた猫は、幕の終わりまで倒れずに進むと連れ帰れる。倒れると数え直し。5つ目が 'ori' なら木の檻の中で、壊すと助けられる */
const HELD = 3000, HELD_ALL = 20000, CAGE = 5;
const heldPrize = () => !st.captives.length ? 0 : G.held * HELD + (G.held === st.captives.length ? HELD_ALL : 0);
function saveCat(c) { c.s = 1; c.t = 0; c.cage = 0; G.caps = oneSlot(G.caps, c); G.saved++; G.held++; addScore(500); luck(2); kiUp(10); Snd.play('save'); fx('msg', c.x, c.y - 52, { s: G.held === st.captives.length ? '町の猫を全員救出' : 'ありがとにゃ', vy: -.35, life: 56, size: 24 }); }
const cageTargets = () => G.caps.filter(c => c.cage && !c.s && Math.abs(c.y - G.pl.y) < 170).map(c => ({ ref: c, box: { x: c.x - 17, y: c.y - 40, w: 34, h: 40 }, hit: d => { c.cage -= d; c.hitT = 6; Snd.play('oriHit', c.x); if (c.cage <= 0 && !c.s) { for (let i = 0; i < 12; i++) fx('wood', c.x, c.y - 20, { vx: (R0() - .5) * 6, vy: -1 - R0() * 4, life: 34 }); Snd.play('cartBreak', c.x); saveCat(c); } } }));
function loseCats(p) { if (!G.held) return; fx('msg', p.x, RY() - 96, { s: '助けた猫は数え直し', vy: -.15, life: 90, size: 24 }); G.held = 0; }
S.ori = () => cached('ori', () => { const p = new Pix(44, 54), X = 21, F = 51, W = '#8c6038'; p.part(q => { q.rect(X - 18, F - 42, 36, 5, W); q.rect(X - 18, F - 5, 36, 5, W); for (const [x, w] of [[-17.5, 3.5], [-10.5, 1.5], [9.5, 1.5], [14.5, 3.5]]) q.rect(X + x, F - 40, w, 38, x < -12 || x > 12 ? '#a87848' : W); }); for (const x of [-17.5, 14.5]) p.rect(X + x, F - 37, .5, 32, '#d8a870'); p.rect(X - 18, F - 42, 36, .5, '#e8c088'); p.part(q => q.poly([[X - 4, F - 48], [X + 4, F - 48], [X + 4, F - 36], [X - 4, F - 36]], '#f0e8d0'), '#6c4a2c'); p.glyph('封', X + .5, F - 42, 15, '#b02a30', 'EdoMoji'); return { img: p.canvas(), ox: X, oy: F }; });
S.maki = () => cached('maki', () => { const p = new Pix(30, 26); p.part(q => { q.rect(5, 9, 20, 10, '#4a3a8c'); q.rect(3, 7, 3, 14, '#e0b040'); q.rect(24, 7, 3, 14, '#e0b040'); q.rect(12, 9, 5, 10, '#f4e8c0'); }); p.rect(5, 10, 20, 1, '#8c78d8'); p.glyph('奥', 14.8, 14.2, 13, '#a01f33', 'EdoMoji'); return { img: p.canvas(), ox: 15, oy: 23 }; });
