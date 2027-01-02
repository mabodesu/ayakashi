// 操作の稽古(チュートリアル)。初めて遊ぶ時に、選んだ猫で自動で始まる。題名の画面の「操作の稽古」からも遊べる。
// 傷はすぐ治り、点にも記録にも入らない。いつでも「稽古を飛ばす」で抜けられる
// 場所は第一幕の町の左端を借りる。絵は第一幕のものをそのまま使う
const KEIKO = STAGES.keiko = Object.create(STAGE1, Object.getOwnPropertyDescriptors({
  name: '稽古', num: '', bgm: 'title', w: 742, bossX: 1e6, pits: [], tofu: [], coins: [], barrels: [], captives: [], gama: null, neko: [], far: 0, haz: [], up: null, down: null, climbs: [{ k: 'tsuta', x: 484, y0: GY - 60, y1: GY }], door: 0, henka: null, spawns: [], waves: [],
  get art() { return STAGE1.art; }
}));
let keikoSeen = false; try { keikoSeen = !!localStorage.getItem('ayakashi-il-keiko'); } catch (e) {}

/* ---------- 稽古の相手 ---------- */
// 巻藁。切っても倒れず、手裏剣と刀のどちらで当てたかを数える
FOES.wara = { hp: 999, score: 100, heavy: true, touch: () => [], box: e => ({ x: e.x - 11, y: e.y - 42, w: 22, h: 42 }), step: countHit, draw(g, e, w) { spr(g, S.wara(e.guard ? 1 : 0), e.x + (e.flash ? (e.flash % 2 ? 1.5 : -1.5) : 0), e.y, false, w); } };
// 凧。頭の上に浮かぶ
FOES.tako = { hp: 999, score: 100, heavy: true, air: true, touch: () => [], box: e => ({ x: e.x - 13, y: e.y - 14, w: 26, h: 28 }), step(e) { countHit(e); e.y = GY - 76 + Math.sin(e.t / 26) * 2; }, draw(g, e, w) { const R = pen(g); for (let i = 0; i < 62; i += H) R(e.x + Math.sin(i / 14 + e.t / 20) * 2 * (i / 62), e.y + 13 + i, H, H, '#d8d0c0'); spr(g, S.tako(), e.x, e.y, false, w); } };
function countHit(e) { if (e.lh !== undefined && e.hp < e.lh) { const u = G.ks; if (u) u[G.pl.arm === 'slash' ? 'cut' : 'shot']++; } e.lh = e.hp; }
DRAWS.mari = (g, s) => spr(g, S.mari((s.t >> 2) % 4), s.x, s.y);
S.wara = v => cached('wara' + v, () => {
  const p = new Pix(36, 54), X = 17, F = 51; p.part(q => { q.rect(X - 2, F - 12, 4, 12, '#6c4a2c'); q.rect(X - 9, F - 3, 18, 3, '#6c4a2c'); });
  p.part(q => q.poly([[X - 9, F - 43], [X + 9, F - 43], [X + 9, F - 9], [X - 9, F - 9]], (x, y) => (x * 2 + (y >> 2)) % 3 < .6 ? '#a8843c' : x > X + 4 ? '#b89448' : '#dcb868')); for (const y of [-38, -26, -14]) p.part(q => q.rect(X - 10, F + y, 20, 3, '#7a5a2c'));
  if (v) { p.part(q => q.ell(X, F - 30, 11, 11, '#6c5038')); p.part(q => q.ell(X, F - 30, 8.5, 8.5, '#8c6a48')); p.ell(X, F - 30, 2.5, 2.5, '#d8b060'); } else { p.ell(X, F - 31, 7.5, 7.5, '#f8f0e0'); p.ell(X, F - 31, 5, 5, '#c03038'); p.ell(X, F - 31, 2.2, 2.2, '#f8f0e0'); } return { img: p.canvas(), ox: X, oy: F };
});
S.tako = () => cached('tako', () => { const p = new Pix(34, 36), X = 16, Y = 17; p.part(q => q.rect(X - 12, Y - 14, 24, 28, '#f8f0e0')); p.rect(X - 12, Y - 14, 24, 4, '#c03038'); p.rect(X - 12, Y + 10, 24, 4, '#2360bd'); p.glyph('的', X + .5, Y - .5, 34, '#1c1420', 'EdoFude'); return { img: p.canvas(), ox: X, oy: Y }; });
S.mari = f => cached('mari' + f, () => { const p = new Pix(16, 16), a = f * Math.PI / 4; p.part(q => q.ell(7.5, 7.5, 5.5, 5.5, '#e04858')); for (const d of [0, 1.57]) { const c = Math.cos(a + d) * 5, s = Math.sin(a + d) * 5; p.line(7.5 - c, 7.5 - s, 7.5 + c, 7.5 + s, d ? '#ffe070' : '#ffffff', 1.4); } return { img: p.canvas(), ox: 7.5, oy: 7.5 }; });
// 師匠。白い眉とひげの、年を取った猫。f: 0,1 立つ 2,3 歩く 4 ほめる
S.shisho = f => cached('shisho' + f, () => {
  const p = new Pix(48, 50), X = 22, F = 46, r = f === 2 ? 2.5 : f === 3 ? -2.5 : 0, C = ['#b8aea4', '#eee6da', '#ffffff'], K = '#6a4a78', up = f === 4, b = f === 1 ? 1 : 0;
  p.part(q => { q.line(X - 7, F - 6, X - 13, F - 9, C[0], 3.4); q.line(X - 13, F - 9, X - 14, F - 15, C[0], 3.4); }); p.part(q => { q.ell(X - 3 - r, F - 2, 3.4, 2, C[1]); q.ell(X + 4 + r, F - 2, 3.4, 2, C[1]); });
  p.part(q => q.poly([[X - 6, F - 19], [X + 6, F - 19], [X + 9, F - 3], [X - 9, F - 3]], (x, y) => x > X + 4 ? '#4e3460' : (Math.round(x) + Math.round(y)) % 7 < 1 ? '#8a68a0' : K)); p.poly([[X - 1, F - 19], [X + 3, F - 19], [X + 1, F - 12]], '#f0e8d8'); p.rect(X - 8, F - 9.5, 16, 2.5, '#d8b050');
  const y = F + b * .5; p.part(q => { q.poly([[X - 10, y - 27], [X - 9.5, y - 37], [X - 2, y - 31]], C[1]); q.poly([[X + 10, y - 27], [X + 9.5, y - 37], [X + 2, y - 31]], C[0]); q.ell(X, y - 25, 11.5, 8.6, C); }); p.poly([[X - 8, y - 30], [X - 8, y - 34], [X - 4.5, y - 31]], '#e8a098');
  for (const d of [-1, 1]) { const x = X + 2 + d * 4.4; if (up) { p.line(x - 2, y - 24.5, x, y - 26, INK, 1); p.line(x, y - 26, x + 2, y - 24.5, INK, 1); } else { p.ell(x, y - 25, 1.5, 1.7, INK); p.pt(x - .5, y - 25.8, '#ffffff'); } p.part(q => q.line(x - 2.8, y - 28.6 + (d < 0 ? -.6 : .6) * -1, x + 2.8, y - 28.6 + (d < 0 ? .6 : -.6) * -1, '#ffffff', 2.4), '#8a8078'); }
  p.poly([[X + .8, y - 22.6], [X + 3.2, y - 22.6], [X + 2, y - 21.4]], '#d8747c'); p.part(q => q.poly([[X - 3, y - 20], [X + 7, y - 20], [X + 4, y - 14], [X + 2, y - 9.5], [X, y - 14]], '#ffffff'), '#a89c90'); p.line(X - .5, y - 20.2, X + 4.5, y - 20.2, up ? '#a02840' : '#6c5a54', 1);
  const hx = X + 11, hy = up ? F - 26 : F - 13; p.part(q => q.line(hx + 1, up ? F - 44 : F - 24, hx + 2, up ? F - 18 : F, '#a87840', 2.2)); p.part(q => { q.line(X + 5, F - 16, hx, hy, K, 4.2); q.ell(hx + 1, hy, 2.4, 2.2, C[1]); }); return { img: p.canvas(), ox: X, oy: F };
});

/* ---------- 稽古の中身 ---------- 上から順に進む。k: PCのキー、a: PCの説明、b: スマホの説明、lit: 光らせるボタン、d: 左の丸を倒す向き、m: 師匠の立つ所、at: 矢印を出す所 */
const dummy = (type, x, o) => G.en.push({ type, x, y: type === 'tako' ? GY - 76 : GY, vx: 0, vy: 0, dir: -1, t: 0, s: 0, cd: 0, flash: 0, on: true, leap: 1, hp: FOES[type].hp, ...o });
const LESSON = [
  { t: '右へ歩こう', k: ['→'], a: 'を押し続ける', b: '左下の丸に指を置き、右へずらす', lit: 'stick', d: 'right', m: 290, at: () => [250, GY - 8], step: (u, p) => p.x > 238 },
  { t: '木箱に跳び乗ろう', k: ['X'], a: 'で跳ぶ。長く押すと高く跳ぶ', b: '「跳ぶ」を押す。長く押すと高く跳ぶ', lit: 'jump', m: 470, at: () => [412, GY - 34], step: (u, p) => p.on && Math.abs(p.y - GY + 26) < 1 },
  { t: '木箱から下りよう', k: ['↓', 'X'], a: 'を同時に押す。屋根でも同じ', b: '丸を下へ倒したまま「跳ぶ」を押す', lit: 'stick jump', d: 'down', m: 470, at: () => G.pl.y < GY - 1 ? null : [412, GY - 34], step: (u, p) => p.drop > 0 },
  { t: '離れた的を攻撃しよう', k: ['Z'], a: 'で手裏剣を投げる。押し続けてもよい', b: '「攻撃」で手裏剣を投げる。押し続けてもよい', lit: 'fire', m: 645, at: () => [590, GY - 48], init() { dummy('wara', 590); }, step: u => u.shot > 1 },
  { t: '近づいて、刀で斬ろう', k: ['Z'], a: 'は、相手が近いと刀になる', b: '相手が近いと、同じ「攻撃」が刀になる', lit: 'fire', m: 645, at: () => [590, GY - 48], init() { dummy('wara', 590); }, step: u => u.cut > 1 },
  { t: '真上の凧をねらおう', k: ['↑', 'Z'], a: 'を同時に押すと、真上に投げる', b: '丸を上へ倒したまま「攻撃」を押す', lit: 'stick fire', d: 'up', m: 710, at: () => [656, GY - 96], init() { dummy('tako', 656); }, step: u => u.shot + u.cut > 0 },
  { t: 'しゃがんで、まりをよけよう', k: ['↓'], a: 'を押している間、しゃがむ', b: '丸を下へ倒している間、しゃがむ', lit: 'stick', d: 'down', m: 715, at: () => G.pl.y < GY - 1 ? [540, GY - 8] : null, step(u, p) {
    // 師匠は猫から離れて立ち、猫のいる方へ投げる。猫が右の端まで来たら左へ回る(右の端では、まりが届かず先へ進めなくなるため)
    u.hidari = p.x > (u.hidari ? 640 : 670); u.goal = u.hidari ? 565 : Math.min(715, G.cam + VW - 24);
    u.mt = u.walk || Math.abs(u.goal - u.mx) > 3 ? 0 : (u.mt || 0) + 1; if (u.mt % 130 === 50) { const d = Math.sign(p.x - u.mx) || -1; G.es.push({ k: 'mari', x: u.mx + d * 14, y: GY - 29, vx: d * 2.3, vy: 0, t: 0, keep: 1 }); Snd.play('throw'); }
    for (const s of G.es) if (s.k === 'mari' && Math.abs(s.x - p.x) < 9 && p.y > GY - 1 && p.crouch && !p.hurt) s.pass = 1; return G.es.some(s => s.pass && (s.x - p.x) * Math.sign(s.vx) > 16) && !p.hurt; } },
  { t: 'かたい的は、焙烙玉でこわそう', k: ['C'], a: 'で、少し離れて玉を投げる', b: '少し離れて、丸い玉の絵のボタンを押す', lit: 'bomb', m: 690, at: () => [598, GY - 50], init() { for (const x of [576, 598, 620]) dummy('wara', x, { guard: 1, hp: 8 }); }, step(u, p) { p.bombs = Math.max(p.bombs, 3); return !G.en.length; } },
  { t: '捕まった町の猫を助けよう', k: ['Z'], a: 'で檻をこわす。助けると品物をくれる', b: '「攻撃」で檻をこわす。お礼がもらえる', lit: 'fire', m: 690, at: () => G.caps.some(c => !c.s) ? [500, GY - 64] : null, init() { G.caps = [{ cage: CAGE, x: 500, y: GY, item: 'fish', v: 1, s: 0, t: 0 }]; }, step: () => G.held > 0 },
  { t: '蔦を登ろう', k: ['↑'], a: 'を、蔦の前で押し続ける', b: '蔦の前で、丸を上へ倒し続ける', lit: 'stick', d: 'up', m: 560, at: () => G.pl.climb ? null : [484, GY - 70], step: (u, p) => p.on && p.y < GY - 58 && Math.abs(p.x - 484) < 40 },
  { t: '奥義で、妖怪をまとめて討とう', k: ['F'], a: 'で使う。妖怪を倒すと、帯がたまる', b: '「奥義」を押す。帯は倒すとたまる', lit: 'sp', m: 715, step(u) {
    if (G.ou || u.did) { u.did = 1; return !G.ou; } G.ki = KI; if (!G.en.length && u.t > 20) ['chochin', 'zori', 'zori', 'karakasa', 'zori'].forEach((n, i) => { const e = spawn(n, i % 2 ? -1 : 1); e.x = G.cam + (i % 2 ? -10 - i * 8 : VW + 10 + i * 8); }); return false; } }
];
const MOVES = [ // 初めの「操作のしかた」の表。[光らせる場所, スマホの名, PCのキー, 説明]
  ['stick', '左下の丸', ['←→', '↑↓'], '歩く、登る、しゃがむ'], ['jump', '跳ぶ', ['X'], '跳ぶ。長く押すと高い'], ['fire', '攻撃', ['Z'], '手裏剣。近いと刀'], ['bomb', '玉の絵', ['C'], '焙烙玉。爆発する'], ['sp', '奥義', ['F'], '必殺技。帯が満ちたら'], ['start', '右上の印', ['Enter'], '一休み']
];
function keikoStart(who, auto) { newGame(who, 'keiko'); G.intro = 0; G.ks = { n: -1, t: 0, ok: 0, mx: 290, face: -1, auto, shot: 0, cut: 0 }; }
function keikoEnd() {
  const u = G.ks; if (!u) return; keikoSeen = true; try { localStorage.setItem('ayakashi-il-keiko', '1'); } catch (e) {}
  G.ks = null; if (u.auto) newGame(G.pl.who, G.start || 0), monoOpen(); else toMenu('select');
}
function keikoNext(u) { u.n++; u.t = u.ok = u.shot = u.cut = 0; G.en = []; G.es = []; G.shots = []; const L = LESSON[u.n]; if (L) { u.goal = L.m; L.init?.(); Snd.play('pick'); } else { Snd.play('win'); } }
// 真を返した時は、その回は世界を動かさない
function keikoStep(k, hit) {
  const u = G.ks, p = G.pl, any = ['start', 'fire', 'jump'].some(hit); u.t++;
  if (u.n < 0) { if (u.t > 30 && (any || u.tap)) { keikoNext(u); Object.assign(prev, k); } return u.n < 0; }
  p.hp = p.C.hp; p.lives = 3; G.comboT = 0; const d = u.goal - u.mx; u.walk = Math.abs(d) > 1.5 && !(u.mx > G.cam + VW - 22 && d > 0); if (u.walk) { u.mx += Math.sign(d) * Math.min(1.7, Math.abs(d)); u.face = Math.sign(d); } else u.face = Math.sign(p.x - u.mx) || 1;
  if (u.n >= LESSON.length) { if (u.t > 260 || u.t > 50 && any) { keikoEnd(); return true; } return false; }
  if (u.ok) { if (++u.ok > 62) keikoNext(u); return false; }
  if (LESSON[u.n].step(u, p, k)) { u.ok = 1; Snd.play('save'); for (const e of G.en) if (e.leap) { boom(e.x, ebox(e).y + 14); Snd.play('hit'); } G.en = []; for (let i = 0; i < 16; i++) fx('petal', p.x, p.y - 30, { vx: (R0() - .5) * 5, vy: -R0() * 3.4, c: ['#ffb8d0', '#ffe890', '#ffffff'][i % 3], life: 46 }); }
  return false;
}

/* ---------- 絵 ---------- */
const keikoLit = () => { const u = G.ks; if (!u || G.state !== 'play') return ['', '']; if (u.n < 0) return [MOVES[(u.t / 70 | 0) % MOVES.length][0], '']; const L = LESSON[u.n]; return L && !u.ok ? [L.lit, L.d || ''] : ['', '']; };
function drawKeiko(g, cam) {
  const u = G.ks; if (!u) return; const R = pen(g);
  for (const x of [224, 452, 732]) { if (x < cam - 20 || x > cam + VW + 20) continue; R(x - .5, GY - 78, 2, 78, INK); R(x, GY - 78, 1, 78, '#a87848'); R(x, GY - 78, 16, 1, '#a87848'); for (let j = 0; j < 52; j += H) { const w = Math.sin(j / 9 - G.t / 14) * j * .035; R(x + 2 + w - .5, GY - 76 + j, 15, H, INK); R(x + 2 + w, GY - 76 + j, 14, H, j < 5 || j > 47 ? '#f2f0f4' : '#2360bd'); } text(g, '稽', x + 9.5, GY - 72, { a: .5, size: 24, font: 'EdoFude' }); text(g, '古', x + 9 + Math.sin(3 - G.t / 14), GY - 55, { a: .5, size: 24, font: 'EdoFude' }); }
  spr(g, S.shisho(u.ok || u.n >= LESSON.length ? 4 : u.walk ? 2 + (G.t >> 3) % 2 : (G.t >> 5) % 2), u.mx, GY - (u.ok ? Math.abs(Math.sin(u.ok / 6)) * 5 : 0), u.face < 0);
  const L = LESSON[u.n], a = L && !u.ok && L.at?.(); if (a) { const y = a[1] - Math.abs(Math.sin(G.t / 12)) * 5; for (let j = 0; j < 9; j += H) { const w = 9 - j; R(a[0] - w - 1, y - 9 + j, w * 2 + 2, 1.5, INK); } R(a[0] - 4, y - 17, 8, 8, INK); for (let j = 0; j < 9; j += H) { const w = 9 - j; if (w > 1) R(a[0] - w + 1, y - 9 + j, w * 2 - 2, H, '#ffd040'); } R(a[0] - 3, y - 16, 6, 7.5, '#ffd040'); }
}
// 鍵盤の絵。戻り値は次の x
function keyCap(g, x, y, s, on) { const w = s.length > 1 ? 36 : 16, R = pen(g), d = on ? 1.5 : 0; R(x, y + 1, w, 15, INK); R(x + .5, y + 2, w - 1, 13.5, '#8a80a8'); R(x + .5, y + d, w - 1, 12.5, on ? '#ffd040' : '#f4f0fc'); text(g, s, x + w / 2 + .5, y - 1.5 + d, { a: .5, size: 24, c: '#1c1430', o: null }); return x + w + 3; }
const KEYOF = { '←': 'left', '→': 'right', '↑': 'up', '↓': 'down', X: 'jump', Z: 'fire', C: 'bomb', F: 'sp', Enter: 'start' };
function panel(g, x, y, w, h) { const R = pen(g); R(x - 1.5, y - 1.5, w + 3, h + 3, INK); R(x - 1, y - 1, w + 2, h + 2, '#e6b83c'); R(x, y, w, h, '#1c1638'); }
function hudKeiko(g) {
  const u = G.ks; if (!u) return; const t = isTouch(), R = pen(g), fude = { font: 'EdoFude' };
  if (u.n < 0) { // 操作のしかた
    shade(g, .55); const X = t ? 66 : 80, W = t ? 208 : 216, now = (u.t / 70 | 0) % MOVES.length; panel(g, X, 8, W, 132); text(g, '操作のしかた', X + W / 2, 8, { a: .5, size: 40, c: '#ffe890', ...fude });
    MOVES.forEach(([, n, ks, s], i) => { const y = 34 + i * 17, on = i === now; if (on) R(X + 3, y - 1, W - 6, 17, '#4a3a8c'); if (t) text(g, n, X + 60, y + .5, { a: 1, size: 25, c: on ? '#ffd040' : '#c8e0ff' }); else { let x = X + 63 - ks.reduce((a, s) => a + (s.length > 1 ? 39 : 19), -3); for (const s of ks) x = keyCap(g, x, y, s, on); } text(g, s, X + 70, y + .5, { size: 25, c: on ? '#ffffff' : '#d8d0f0' }); });
    if ((u.t >> 5) % 3) { R(X + W / 2 - 74, 143, 148, 14, INK); text(g, say('Enter で、動かしながらの稽古へ', 'タップで、動かしながらの稽古へ'), X + W / 2, 142.5, { a: .5, size: 24, c: '#ffe890' }); } return;
  }
  if (u.n >= LESSON.length) { const y = 40; panel(g, 62, y, 260, 58); text(g, '稽古おわり', VW / 2, y - 2, { a: .5, size: 56, c: '#ffe890', ...fude }); text(g, '倒れても、その場から何度でもやり直せるにゃ', VW / 2, y + 26, { a: .5, size: 24 }); text(g, u.auto ? 'さあ、妖怪を討ちに行くにゃ' : 'いつでも、また稽古に来るにゃ', VW / 2, y + 41, { a: .5, size: 24, c: '#ffc0d8' }); return; }
  const L = LESSON[u.n], x = 56, y = 35, w = 272; panel(g, x, y, w, 37); { const s = S.shisho(u.ok ? 4 : 0); g.save(); g.beginPath(); g.rect(x, y, 34, 37); g.clip(); R(x, y, 34, 37, '#3c2c60'); g.drawImage(s.img, x - 6, y - 7, s.img.width / D * 1.15, s.img.height / D * 1.15); g.restore(); }
  text(g, `${u.n + 1}/${LESSON.length}`, x + 17, y + 26, { a: .5, size: 20, c: '#ffe890' });
  if (u.ok) { text(g, 'よくできたにゃ', x + 38 + (w - 38) / 2, y + 4, { a: .5, size: 44, c: '#ffe890', ...fude }); return; }
  text(g, L.t, x + 39, y, { size: 32, c: '#ffe890' }); let q = x + 39; if (t) text(g, L.b, q, y + 19, { size: 23 }); else { L.k.forEach((s, i) => { if (i) { text(g, '+', q - 1, y + 19, { size: 24 }); q += 9; } q = keyCap(g, q, y + 20, s, prev[KEYOF[s]] || (G.t >> 4) % 3 === 0); }); text(g, L.a, q, y + 20, { size: 24 }); }
}
let litSeen = '';
function keikoUi() { // 光らせるボタン、「飛ばす」の出し入れ
  const [a, d] = keikoLit(), on = !!G.ks && G.state === 'play', key = a + '|' + d + on; if (key === litSeen) return; litSeen = key; document.body.classList.toggle('keiko', on);
  const L = a.split(' '), s = document.getElementById('stick'); s.classList.toggle('lit', L.includes('stick')); s.dataset.d = d; for (const b of document.querySelectorAll('.b')) b.classList.toggle('lit', L.includes(b.dataset.k));
}
function keikoInit() {
  addEventListener('pointerdown', e => { if (G.ks && !(e.target.closest && e.target.closest('button'))) G.ks.tap = G.ks.n < 0 && G.ks.t > 30; });
  const s = document.getElementById('skip'), b = document.getElementById('dojo'); s.addEventListener('click', () => { s.blur(); Snd.unlock(); keikoEnd(); }); b.addEventListener('click', () => { b.blur(); Snd.unlock(); if (G.state === 'title' || G.state === 'select') keikoStart(G.sel, false); });
}
