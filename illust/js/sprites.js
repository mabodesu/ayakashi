const BONE = ['#8d7fa0', '#d9cfc4', '#fff8e6'];
// 猫侍と妖怪のドット絵。部品を組み合わせてコマを作る。
const S = {}, H1 = 1 / D;
const memo = {};
function cached(k, fn) { return memo[k] || (memo[k] = fn()); }
const pt = (x, y, a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r];


/* ---------- 猫侍 ---------- 原点は足元。who で4匹を描き分ける */
const CATS = [
  { id: 'zeami', name: '世阿弥', yomi: 'ぜあみ', trait: '剣の舞', note: '刀が強く、遠くまで届く', fur: ['#33241f', '#6b4a35', '#9a7050'], st: '#241a1c', eye: '#e8a92c', black: true, face: 3, sword: 4, reach: 10, hp: 5, bombs: 5, spd: 1.75, jump: 6.1 },
  { id: 'sesshu', name: '雪舟', yomi: 'せっしゅう', trait: '墨の爆', note: '焙烙玉を多く持ち、爆発も大きい', fur: ['#666b76', '#a2a7b1', '#d3d7de'], st: '#40444f', mask: true, eye: '#c07a1e', black: false, face: 2, sword: 3, reach: 0, hp: 5, bombs: 10, spd: 1.75, jump: 6.1 },
  { id: 'rikyu', name: '利休', yomi: 'りきゅう', trait: '一服の心', note: '体力が多く、打たれ強い', fur: ['#d39a6c', '#f0c79c', '#ffe6c8'], st: '#dca470', eye: '#e0a020', black: true, face: 5, sword: 3, reach: 0, hp: 8, bombs: 5, spd: 1.7, jump: 6.1 },
  { id: 'basho', name: '芭蕉', yomi: 'ばしょう', trait: '旅の足', note: '足が速く、高く跳べる', fur: ['#b35f28', '#e08a3e', '#f8b468'], st: '#b9662c', eye: '#9ab88a', black: false, face: 4, sword: 3, reach: 0, hp: 5, bombs: 5, spd: 2.15, jump: 6.7 }
];
const HAO = ['#173c86', '#2360bd', '#4a8ce6'], HAK = ['#26222f', '#3a3548', '#5d5672'], WHT = ['#b9b4c8', '#f2f0f4', '#ffffff'], FUR0 = ['#cfc0b4', '#f8f0e6', '#ffffff'];
S.cat = (leg, f, arm, af, gun, who = 0) => cached('cat' + [leg, f, arm, af, gun ? 1 : 0, who], () => {
  const C = CATS[who], p = new Pix(96, 76), X = 40, F = 72, FUR = C.mask ? ['#c3c7d2', '#f3f4f7', '#ffffff'] : FUR0, up = C.mask ? 1.4 : 0; // up: 雪舟は額の白い模様が見えるように、鉢巻きを少し上げる
  let hipY = F - 9, lean = 0, bob = 0, feet;
  if (leg === 'run') {
    const t = f / 8 * Math.PI * 2, foot = a => [Math.cos(a) * 9, Math.min(0, Math.sin(a)) * 6];
    feet = [foot(t + Math.PI), foot(t)]; bob = Math.abs(Math.sin(t)) > .7 ? -1 : 0; lean = 2; hipY += bob;
  } else if (leg === 'jump') { feet = [[-7, -2], [6, -7]]; lean = 1; }
  else if (leg === 'fall') { feet = [[-6, -5], [5, -1]]; }
  else if (leg === 'crouch') { feet = [[-7, 0], [8, 0]]; hipY = F - 5; }
  else { feet = [[-4, 0], [5, 0]]; bob = f % 4 === 2 ? 1 : 0; }
  const hx = X, shx = X + lean, shY = hipY - 10 + (leg === 'run' ? 0 : bob) + (leg === 'crouch' ? 2 : 0), hX = shx + 2, hY = shY - 7;
  const wag = Math.sin(f / (leg === 'run' ? 8 : 4) * Math.PI * 2);
  // ふさふさのしっぽ
  p.part(q => { q.path([[hx - 5, hipY - 1], [hx - 12, hipY], [hx - 17, hipY - 5 + wag], [hx - 17, hipY - 12 + wag * 2]], C.fur[1], 5.5); q.ell(hx - 17, hipY - 8 + wag, 3.4, 5, C.fur); q.clip = true; for (let i = 0; i < 4; i++) q.line(hx - 22, hipY - 12 + i * 3.4 + wag, hx - 13, hipY - 11 + i * 3.4 + wag, C.st, 1.3); for (let i = 0; i < 12; i++) q.line(hx - 20 + i * .5, hipY - 13 + i * 1.1 + wag, hx - 20.6 + i * .5, hipY - 11.5 + i * 1.1 + wag, C.fur[2]); q.clip = false; });
  // 鉢巻きのなびき
  const fl = leg === 'run' || leg === 'jump' ? 0 : 3;
  p.part(q => { q.path([[hX - 10, hY - 4], [hX - 16, hY - 4 + fl + wag], [hX - 23, hY - 6 + fl * 2 - wag]], WHT[1], 3); q.path([[hX - 10, hY - 3], [hX - 15, hY + fl], [hX - 20, hY + 2 + fl * 2 + wag]], WHT[0], 3); });
  const legd = (o, dark) => p.part(q => {
    const hp = [hx + (dark ? -2 : 2), hipY], ft = [hx + o[0], F - 2 + o[1]], kn = [(hp[0] + ft[0]) / 2 + 2, (hp[1] + ft[1]) / 2 - .5];
    q.path([hp, kn, [ft[0], ft[1] - 1]], HAK[dark ? 0 : 1], 7.4); if (!dark) { q.line(hp[0] - 1, hp[1], ft[0] - 2, ft[1] - 1, HAK[2], 1); q.line(hp[0] + 2, hp[1], ft[0] + 1, ft[1] - 1, HAK[0], 1); }
    q.rect(ft[0] - 2, ft[1], 7, 2, dark ? FUR[0] : FUR[1]);
  });
  const paw = (x, y, q, c = FUR[1]) => { q.ell(x, y, 2.6, 2.4, [FUR[0], c, c]); q.line(x + .3, y + .8, x + .3, y + 2, '#c9a9a0'); q.line(x + 1.5, y + .6, x + 1.5, y + 1.8, '#c9a9a0'); };
  // だんだら模様の袖
  const sleeve = (q, a, b, dark) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, n = Math.ceil(L * 3);
    for (let i = 0; i <= n; i++) { const d = i / n * L, w = 2.4 + i / n * 2; for (let v = -w; v <= w; v += .4) { const z = d > L - 4.4 + Math.abs(((v + 9) % 2.4) - 1.2) * 2; q.pt(a[0] + ux * d - uy * v, a[1] + uy * d + ux * v, z ? (dark ? WHT[0] : WHT[1]) : HAO[dark ? 0 : v * (ux >= 0 ? 1 : -1) < -1 ? 2 : 1]); } }
  };
  const sh = [shx + 2, shY + 2], sb = [shx - 3, shY + 2];
  const hold = gun && arm !== 'slash' && arm !== 'bomb' && arm !== 'hurt';
  let h1, h2 = null, ang = 0, blade = false;
  if (arm === 'slash') { const A = [[-7, -11, -2.3], [11, -5, -.75], [12, 4, .5], [10, 6, .85]][af]; h1 = [sh[0] + A[0], sh[1] + A[1]]; ang = A[2]; blade = true; h2 = [h1[0] - 2, h1[1] + 1]; }
  else if (hold) { if (arm === 'up') { h1 = [shx + 6, shY - 8]; h2 = [shx + 4, shY + 1]; ang = -Math.PI / 2; } else if (arm === 'down') { h1 = [shx + 6, shY + 10]; h2 = [shx + 4, shY + 4]; ang = Math.PI / 2; } else { const r = arm === 'throw' && af < 2 ? -2 : 0; h1 = [shx + 13 + r, shY + 5]; h2 = [shx + 6 + r, shY + 6]; } }
  else if (arm === 'up') { h1 = af < 1 ? [shx + 7, shY + 2] : [shx + 8, shY - 11]; }
  else if (arm === 'down') { h1 = [shx + 7, shY + 11]; }
  else if (arm === 'hurt') { h1 = [sh[0] + 9, sh[1] - 6]; h2 = [sb[0] - 9, sb[1] - 5]; }
  else if (arm === 'throw' || arm === 'bomb') { const A = arm === 'bomb' ? [[-6, -9], [7, -10], [12, 0]][af] : [[-6, 0], [13, 1], [12, 3]][af]; h1 = [sh[0] + A[0], sh[1] + A[1]]; }
  else if (leg === 'run') { const sw = -Math.cos(f / 8 * Math.PI * 2); h1 = [sh[0] + sw * 6 + 1, sh[1] + 8]; h2 = [sb[0] - sw * 6, sb[1] + 8]; }
  else if (leg === 'jump' || leg === 'fall') { h1 = [sh[0] + 9, sh[1] - 1]; h2 = [sb[0] - 8, sb[1] + 1]; }
  else { h1 = [sh[0] + 5, sh[1] + 8]; }
  if (h2) p.part(q => { sleeve(q, sb, h2, true); paw(...h2, q, FUR[0]); });
  legd(feet[0], true); legd(feet[1], false);
  // 鞘と柄
  p.part(q => { q.line(hx + 6, hipY - 4, hx - 15, hipY + 3, '#3b3448', 2.8); q.line(hx + 4, hipY - 5, hx - 12, hipY, '#8c82a8', 1); });
  if (!blade) p.part(q => { q.line(hx + 7, hipY - 5, hx + 14, hipY - 9, '#4a3f58', 2); for (let i = 0; i < 4; i++) q.pt(hx + 8.5 + i * 1.6, hipY - 5.6 - i * .95, '#e8d8a0'); q.rect(hx + 6, hipY - 7, 2, 5, '#c99a3a'); });
  // 羽織と黒い着物、裾のだんだら
  p.part(q => {
    const T = shY, B = hipY + 4;
    q.poly([[shx - 7, T], [shx + 7, T], [hx + 9, B], [hx - 11, B + 1]], (x, y) => { const k = B - y; if (x > shx + 1 + (T + 4 - y) * .1 && x < shx + 7 && y < hipY + 2) return HAK[Math.abs(y - hipY + 1) < .4 ? 2 : (x + 99) % 2.5 < .45 ? 1 : 0]; if (k < 1 + (2.2 - Math.abs((x + 60) % 4.4 - 2.2)) * 2.1) return WHT[x > hx + 5 ? 0 : 1]; const fold = Math.abs((x - hx) * .9 + (y - T) * .25 + 5) % 4; return x < shx - 5 ? HAO[2] : x > hx + 6 ? HAO[0] : fold < .5 && y > T + 4 ? HAO[0] : HAO[1]; });
    q.line(shx + 1, T, shx + 5, T + 5, WHT[1], 1); q.line(shx + 8, T, shx + 5, T + 5, WHT[1], 1); q.ell(shx + 4.7, T + 5.4, 1.2, 1, WHT[2]); q.line(shx + 4.3, T + 6, shx + 3.6, T + 9, WHT[1]); q.line(shx + 5.3, T + 6, shx + 6, T + 9, WHT[1]);
  });
  if (C.mask) p.part(q => { for (let i = 0; i < 9; i++) { const x = shx - 6 + i * 1.9, L = 3.4 + Math.sin(i / 8 * Math.PI) * 3.4 + (i % 2) * .8; q.poly([[x - 1.9, shY - 3], [x + 2, shY - 3], [x + .6, shY + L]], FUR[i < 2 ? 0 : 1]); } }, '#9a9fae');
  // ふっくらした頭
  p.part(q => {
    q.poly([[hX - 11, hY - 4], [hX - 10, hY - 14], [hX - 2, hY - 8]], C.fur[1]); q.poly([[hX + 2, hY - 8], [hX + 9, hY - 14], [hX + 11, hY - 4]], C.fur[0]);
    q.poly([[hX - 9, hY - 7], [hX - 9, hY - 11], [hX - 5, hY - 7]], '#f0b0a0'); q.poly([[hX + 5, hY - 7], [hX + 8, hY - 11], [hX + 9, hY - 7]], '#d89488');
    q.ell(hX, hY, 13, 9, C.fur); q.poly([[hX - 13, hY], [hX - 16, hY + 4], [hX - 12, hY + 4], [hX - 13, hY + 7], [hX - 6, hY + 8]], C.mask ? FUR[1] : C.fur[1]); q.poly([[hX + 13, hY], [hX + 15, hY + 4], [hX + 9, hY + 8]], C.mask ? FUR[0] : C.fur[0]); if (C.mask) { q.poly([[hX - 12, hY + 2], [hX - 16.5, hY + 7], [hX - 11, hY + 6.4], [hX - 12, hY + 9.6], [hX - 5, hY + 8]], FUR[1]); q.poly([[hX + 12, hY + 2], [hX + 16, hY + 6.6], [hX + 11.5, hY + 6.6], [hX + 11.5, hY + 9], [hX + 6, hY + 8]], FUR[1]); }
    q.clip = true; q.ell(hX + 3, hY + 7, 12, 4, FUR); q.ell(hX + 4, hY + 4, 7, 4, FUR[1]); if (!C.mask) q.poly([[hX + 3, hY - 6], [hX + 5, hY - 6], [hX + 4 + C.face, hY + 4], [hX + 4 - C.face, hY + 4]], FUR[1]);
    else { // 目の下から頬、口元は真っ白。目尻の下に濃い灰色のにじみ
      q.poly([[hX - 14, hY + 3.6], [hX - 6, hY + 3], [hX - 3, hY + 2.2], [hX + 3, hY + 1.6], [hX + 7, hY + 1.6], [hX + 11, hY + 2.6], [hX + 15, hY + 3.4], [hX + 14, hY + 10], [hX - 12, hY + 10]], FUR[1]);
      q.ell(hX - 6, hY + 1.2, 2.6, 1.5, C.fur[0]); q.ell(hX + 12, hY + 1.4, 1.6, 1.3, C.fur[0]); q.ell(hX - 9, hY - 1.6, 2.6, 1.2, C.fur[2]); }
    if (C.face > 4) q.ell(hX + 3, hY + 2, 11, 5, FUR[1]);
    // 毛並み
    const fr = rng(40 + who); for (let n = 0; n < 46; n++) { const a = fr() * 6.28, d = .45 + fr() * .5, x = hX + Math.cos(a) * 12 * d, y = hY + Math.sin(a) * 8 * d, k = x < hX - 3 ? -1 : x > hX + 9 ? 1 : 0; if (!k || C.mask && y > hY + 2.4) continue; q.line(x, y, x + k * (1 + fr() * 1.6), y + .9, n % 3 ? C.st : C.fur[2]); }
    for (const [y, L] of C.mask ? [[-2, 5], [.4, 4.4]] : [[-1, 6], [1, 5.5], [3, 5]]) { q.line(hX - 13.5, y + hY + .6, hX - 13.5 + L, hY + y, C.st, 1.2); q.line(hX + 11, hY + y + .4, hX + 15, hY + y + 1, C.st, 1.2); }
    for (const x of [-4, -1.5, 1, 3.5, 6]) q.line(hX + x, hY - 10, hX + x + .4, hY - 7.5, C.st, 1.2);
    for (let n = 0; n < 9; n++) q.line(hX - 6 + n * 2, hY + 6 + (n % 2), hX - 6.4 + n * 2, hY + 8, FUR[0]); q.clip = false;
  });
  // 「誠」の鉢巻き
  p.part(q => { for (let x = -12.5; x <= 13; x += .5) { const e = x * x / 110, mid = x > -1.5 && x < 9; for (let y = 0; y < 5.5; y += .5) q.pt(hX + x, hY - 8.7 - up + y + e, mid && C.black ? (y < 1 ? '#3a3348' : '#17131d') : y > 4.4 ? WHT[0] : x > 10 || x < -11 ? WHT[0] : y < .6 ? WHT[2] : WHT[1]); } });
  p.glyph('誠', hX + 4, hY - 6 - up, 11, C.black ? '#ffffff' : '#17131d', 'EdoMoji');
  const ex = [hX - 1, hX + 9];
  if (leg === 'idle' && f === 7) ex.forEach(x => { p.line(x - 2, hY, x, hY + .8, INK, 1.2); p.line(x, hY + .8, x + 2, hY, INK, 1.2); });
  else if (arm === 'hurt') ex.forEach(x => { p.line(x - 1.6, hY - 1.6, x + 1, hY, INK, 1.4); p.line(x + 1, hY, x - 1.6, hY + 1.6, INK, 1.4); });
  else ex.forEach((x, i) => { const w = i ? 1.7 : 2.1; p.ell(x, hY, w + .5, 2.7, INK); p.ell(x, hY + .1, w, 2.1, [mix(C.eye, '#5a2a10', .35), C.eye, mix(C.eye, '#ffffff', .45)]); p.ell(x + .3, hY + .1, w * (C.mask ? .72 : .55), C.mask ? 1.8 : 1.6, INK); p.rect(x - .5, hY - 1.2, 1, 1, '#ffffff'); p.pt(x + 1, hY + 1.5, '#ffffff'); });
  if (arm !== 'none' && arm !== 'hurt') { p.line(ex[0] - 2.5, hY - 3.4, ex[0] + 1.5, hY - 2.4, C.st, 1.3); p.line(ex[1] - 1.5, hY - 2.4, ex[1] + 2, hY - 3.4, C.st, 1.3); }
  if (C.mask) { // 雪舟: 額に白い模様、その下の鼻すじに灰色の模様、こげ茶の鼻。mabo の写真のとおり
    const x = hX + 4.4; for (const d of [-3.4, 3.2]) p.line(x + d, hY - 4.2, x + d * .85, hY - 2.6, C.st, 1.2);
    p.poly([[x - 2.6, hY - 4.4], [x + 2.6, hY - 4.4], [x + 2, hY - 1.6], [x + 1, hY - .4], [x - 1, hY - .4], [x - 2, hY - 1.6]], '#ffffff');
    p.poly([[x - 1.2, hY - 1.2], [x + 1.3, hY - 1.2], [x + 1.9, hY + .8], [x + 1.6, hY + 2.4], [x - 1.5, hY + 2.4], [x - 1.8, hY + .8]], C.fur[0]); p.line(x - .3, hY - .6, x - .5, hY + 1.6, C.st, 1); p.pt(x + 1, hY + .4, C.fur[1]); p.pt(x + 1, hY + 1, C.fur[1]);
    p.poly([[x - 1.6, hY + 2.2], [x + 1.8, hY + 2.2], [x + .2, hY + 4]], '#35221f'); p.pt(x - .5, hY + 2.5, '#7a5048');
  } else { p.poly([[hX + 3.4, hY + 2], [hX + 5.8, hY + 2], [hX + 4.6, hY + 3.2]], '#e07f86'); p.pt(hX + 4, hY + 2, '#ffc4c0'); }
  p.line(hX + 4.7, hY + 3.4, hX + 4.7, hY + 4.2, '#8d6262'); p.path([[hX + 1.8, hY + 5], [hX + 3, hY + 5.4], [hX + 4.7, hY + 4.4], [hX + 6.2, hY + 5.4], [hX + 7.4, hY + 5]], '#8d6262');
  for (const [a, b, c2, d] of [[-1, 4, -12, 3], [-1, 5, -12, 6], [8, 4, 17, 3], [8, 5, 17, 6]]) p.line(hX + a, hY + b, hX + c2, hY + d, '#ffffff');
  // 武器と手前の腕
  if (hold) p.part(q => {
    const c = [(h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2 - (ang ? 0 : 1)], dx = Math.cos(ang), dy = Math.sin(ang);
    q.line(c[0] - dx * 9, c[1] - dy * 9 + (ang ? 0 : 1), c[0] + dx * 9, c[1] + dy * 9, '#a9622c', 3); q.line(c[0] - dx * 2, c[1] - dy * 2 - 1, c[0] + dx * 19, c[1] + dy * 19 - (ang ? 0 : 1), '#8b93ad', 2); q.line(c[0], c[1] - 2, c[0] + dx * 18, c[1] + dy * 18 - 2, '#d3dbee', 1);
  });
  if (blade) p.part(q => {
    const [x, y] = h1, a = ang, L = who === 0 ? 29 : 24; q.line(...pt(x, y, a, -5), ...pt(x, y, a, 3), '#4a3f58', 2);
    q.line(...pt(x, y, a, 4), ...pt(x, y, a, L - 1), '#b4c8ec', 2); q.line(...pt(x, y, a, 5), ...pt(x, y, a, L), '#ffffff', 1);
    q.line(...pt(...pt(x, y, a, 3.5), a + 1.57, -2), ...pt(...pt(x, y, a, 3.5), a + 1.57, 2), '#e6b83c', 1);
  });
  p.part(q => { sleeve(q, sh, h1, false); paw(...h1, q); });
  return { img: p.canvas(), ox: X, oy: F };
});
S.arc = f => cached('arc' + f, () => {
  const p = new Pix(64, 64);
  for (let y = 0; y < 64; y += 1 / D) for (let x = 0; x < 64; x += 1 / D) {
    const dx = x - 26, dy = y - 32, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), lo = [-1.7, -1.3, -.4][f], hi = [.2, 1.1, 1.3][f];
    if (a < lo || a > hi) continue; const t = (a - lo) / (hi - lo), th = Math.sin(t * Math.PI) * [11, 12, 5][f] * (.6 + t * .5), k = (31 - r) / th;
    if (k > 0 && k < 1 && !(k > .7 && Math.round(r * 2) % 2)) p.pt(x, y, k < .28 ? '#ffffff' : k < .5 ? '#d8f2ff' : k < .75 ? '#94ccff' : '#5a9cec');
  }
  return { img: p.canvas(), ox: 26, oy: 32 };
});

/* ---------- 捕まった町の猫 ---------- 0 縛られ 1,2 走る 3 万歳 */
S.captive = (pose, v = 0) => cached('cap' + pose + v, () => {
  const p = new Pix(40, 40), X = 20, F = 37, C = [['#8a5a34', '#c98a4c', '#efb878'], ['#5b5a74', '#9a9ab4', '#d0d0e4'], ['#c9b9ac', '#fbf3e6', '#ffffff']][v], K = ['#b0506a', '#5a8a4a', '#b8862e'][v];
  const r = pose === 1 ? 1 : pose === 2 ? -1 : 0;
  if (pose) { p.part(q => q.line(X - 2, F - 7, X - 2 - r * 5, F - 1, C[0], 3.4)); p.part(q => q.line(X + 2, F - 7, X + 2 + r * 5, F - 1, C[1], 3.4)); } else p.part(q => { q.ell(X + 5, F - 2, 5, 2, C[1]); });
  p.part(q => { q.poly([[X - 5, F - 16], [X + 5, F - 16], [X + 7, F - 4], [X - 7, F - 4]], (x, y) => Math.abs((x + y) % 3.5) < .5 ? '#ffffff' : (x - y + 99) % 7 < .5 ? mix(K, '#000000', .3) : x > X + 3 ? mix(K, '#201030', .3) : K); });
  p.part(q => { q.poly([[X - 8, F - 24], [X - 7, F - 32], [X - 1, F - 27]], C[1]); q.poly([[X + 8, F - 24], [X + 7, F - 32], [X + 1, F - 27]], C[0]); q.ell(X, F - 21, 9, 7, C); });
  p.poly([[X - 6, F - 26], [X - 6, F - 29], [X - 3, F - 26.5]], '#e8a098'); p.ell(X + 3, F - 18, 4, 2.6, C[2]); for (let i = 0; i < 3; i++) p.line(X - 9, F - 22 + i * 2, X - 5.5, F - 21.6 + i * 2, C[0]);
  if (pose) { for (const x of [1, 6]) { p.ell(X + x, F - 22, 1.3, 1.8, INK); p.pt(X + x - .5, F - 23, '#ffffff'); } p.poly([[X + 2.8, F - 20], [X + 4.6, F - 20], [X + 3.7, F - 19]], '#e07f86'); p.ell(X + 3.7, F - 17.4, 1.5, 1.1, '#a02840'); }
  else { p.line(X, F - 23, X + 2, F - 22, INK); p.line(X, F - 21, X + 2, F - 22, INK); p.line(X + 7, F - 23, X + 5, F - 22, INK); p.line(X + 7, F - 21, X + 5, F - 22, INK); p.px(X + 1, F - 19, '#7fd0ff'); p.px(X + 1, F - 18, '#7fd0ff'); p.rect(X + 2, F - 18, 3, 1, '#a02840'); for (const y of [-13, -10, -7]) p.part(q => { q.rect(X - 7, F + y, 14, 2, '#e4c27a'); for (let i = 0; i < 9; i++) q.line(X - 7 + i * 1.6, F + y + 1.5, X - 6.2 + i * 1.6, F + y, '#a8843c'); }, '#7a5a2c'); }
  if (pose === 3) p.part(q => { q.line(X - 5, F - 14, X - 11, F - 22, K, 3.4); q.line(X + 5, F - 14, X + 11, F - 22, K, 3.4); q.ell(X - 11, F - 23, 2, 2, C[2]); q.ell(X + 11, F - 23, 2, 2, C[2]); });
  return { img: p.canvas(), ox: X, oy: F };
});

/* ---------- 弾、道具、飾り ---------- */
S.shuriken = f => cached('shu' + f, () => { const p = new Pix(13, 13), a = f * Math.PI / 8; p.part(q => { for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 2; q.poly([pt(6, 6, b, 5.4), pt(6, 6, b + .75, 2.4), pt(6, 6, b - .75, 2.4)], '#cfe0f8'); } q.ell(6, 6, 2, 2, '#8fa8cc'); }); p.px(6, 6, INK); return { img: p.canvas(), ox: 6, oy: 6 }; });
S.ball = v => cached('ball' + v, () => { const p = new Pix(16, 8); p.rect(0, 3, 9, 2, '#ffb040'); p.rect(5, 2, 7, 4, '#ffe890'); p.ell(12, 3.5, 3, 3, '#ffffff'); return { img: p.canvas(), ox: 10, oy: 4 }; });
S.fire = f => cached('fire' + f, () => { const p = new Pix(24, 18); p.path([[17, 9], [9, 8 + f % 2], [2, 7 + (f % 3)]], '#d8343c', 7); p.ell(16, 9, 6, 6, '#e8481f'); p.path([[16, 9], [8, 9]], '#ff9a30', 5); p.ell(17, 9, 4.4, 4.4, '#ffb838'); p.ell(18, 9, 2.4, 2.4, '#fffbd0'); return { img: p.canvas(), ox: 16, oy: 9 }; });
S.bone = f => cached('bone' + f, () => { const p = new Pix(28, 28), a = f * Math.PI / 4, A = pt(14, 14, a, 8), B = pt(14, 14, a, -8); p.part(q => { q.line(...A, ...B, BONE[1], 4); for (const P of [A, B]) for (const s of [-1, 1]) q.ell(...pt(...P, a + 1.57, s * 2.4), 2.6, 2.6, BONE[2]); }); return { img: p.canvas(), ox: 14, oy: 14 }; });
S.bomb = f => cached('bomb' + f, () => { const p = new Pix(16, 18); p.part(q => { q.ell(8, 11, 5, 5, ['#3a3450', '#5f5880', '#a49cc8']); q.rect(6, 4, 4, 3, '#a86a38'); }); p.rect(4, 11, 9, 1, '#d8343c'); p.px(8, 2, f % 2 ? '#fff0a0' : '#ff8a30'); p.px(9, 1, '#ffd050'); return { img: p.canvas(), ox: 8, oy: 11 }; });
S.item = k => cached('item' + k, () => {
  const p = new Pix(30, 26);
  if (k === 'fish') { p.part(q => { q.poly([[20, 12], [27, 5], [27, 19]], '#e8604c'); q.ell(12, 12, 10, 6, ['#b83a3c', '#f07a5c', '#ffb890']); }); p.ell(6, 10, 1.4, 1.4, '#fff'); p.ell(5.6, 10, .7, .8, INK); p.path([[9.5, 7.5], [11, 11], [9.5, 16]], '#b83a3c', 1.2); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) p.path([[12.5 + i * 2.2, 8.5 + j * 2.4], [13.6 + i * 2.2, 9.4 + j * 2.4], [12.5 + i * 2.2, 10.4 + j * 2.4]], '#d85a48'); for (let i = 0; i < 4; i++) p.line(21, 12, 26, 7.5 + i * 3, '#b83a3c'); p.ell(12, 15, 5, 1.5, '#ffe6d0'); }
  else { p.part(q => { q.rect(3, 6, 24, 17, '#b8743a'); q.rect(3, 6, 24, 2, '#e8a860'); q.rect(3, 20, 24, 3, '#83491f'); q.rect(6, 6, 2, 17, '#83491f'); q.rect(22, 6, 2, 17, '#83491f'); });
    for (let i = 0; i < 7; i++) p.line(8.5 + i * .3, 9 + i * 1.6, 21, 9.4 + i * 1.6, i % 2 ? '#a0622e' : '#cc8a4e'); p.rect(9, 8.5, 12, 11, '#f4dfb0'); p.glyph(k === 'gun' ? '銃' : k === 'hana' ? '花' : '爆', 15, 14, 20, k === 'gun' ? '#a01f33' : '#231c3a', 'EdoMoji'); }
  return { img: p.canvas(), ox: 15, oy: 23 };
});
S.heart = on => cached('heart' + on, () => { const p = new Pix(15, 14), c = on ? ['#b02a44', '#f0505c', '#ff9a98'] : '#4a3f63'; p.part(q => { q.ell(7, 9, 4, 3, c); q.ell(2.5, 5, 1.5, 2, c); q.ell(5.5, 2.5, 1.5, 2, c); q.ell(9, 2.5, 1.5, 2, c); q.ell(12, 5, 1.5, 2, c); }); if (on) p.rect(5, 8, 2, 1, '#ffc0b8'); return { img: p.canvas(), ox: 0, oy: 0 }; });
S.puff = f => cached('puff' + f, () => { const p = new Pix(48, 48), R = [6, 11, 15, 18, 20][f], cols = [['#ffb838', '#fff0a0', '#ffffff'], ['#e8602c', '#ffb838', '#fff4b8'], ['#6a4a78', '#e8703c', '#ffd060'], ['#4a3c66', '#7a6a98', '#b0a0c8'], ['#3f3560', '#5f5484', '#8478ac']][f];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? R * (.55 + (i % 3) * .16) : 0, s = R * [.62, .6, .5, .36, .2][f] * (1 - (i % 4) * .1); if (!i && f > 2) continue; p.ell(...pt(24, 24, a, d), s, s, cols); } return { img: p.canvas(), ox: 24, oy: 24 }; });
S.wisp = f => cached('wisp' + f, () => { const p = new Pix(16, 24); p.path([[8, 17], [7 + f % 2, 9], [9 - f % 3, 2]], '#2f7ad8', 4); p.ell(8, 17, 5, 5, '#3f9af0'); p.ell(8, 18, 3, 3, '#a8ecff'); p.ell(8, 18, 1, 1, '#ffffff'); return { img: p.canvas(), ox: 8, oy: 18 }; });
S.glow = (r, c) => cached('glow' + r + c, () => { const v = mk(r * 2 * D, r * 2 * D), g = v.getContext('2d'), R = r * D; g.fillStyle = c; for (let k = 6; k > 0; k--) { g.globalAlpha = .055; const q = R * k / 6; for (let y = -R; y < R; y++) { const w = Math.round(Math.sqrt(Math.max(0, q * q - y * y))); if (w) g.fillRect(R - w, R + y, w * 2, 1); } } return v; });
S.barrel = () => cached('barrel', () => { const p = new Pix(24, 30); p.part(q => { for (let y = 0; y < 25; y += H1) { const w = 8.2 + Math.sin(y / 25 * Math.PI) * 1.4; for (let x = -w; x <= w; x += H1) { const u = x / w; q.pt(12 + x, 3 + y, y < 1 ? '#f0bc80' : Math.abs((x + 40) % 3) < .5 ? '#6e3e20' : u < -.6 ? '#e0a062' : u < .1 ? '#c07c42' : u < .6 ? '#a4652f' : '#7a4722'); } for (const b of [5, 18]) if (y >= b && y < b + 2.5) for (let x = -w; x <= w; x += H1) q.pt(12 + x, 3 + y, Math.round((x + y) * 2) % 3 ? (x < 0 ? '#6cae78' : '#478058') : '#2c5a40'); } }); return { img: p.canvas(), ox: 12, oy: 27.5 }; });
