// 新撰組ができるまでの衣装(第一章、第二章と、第三章で羽織をもらうまで)。四匹は羽織と鉢巻きではなく、自分の仕事の姿をしている
//   世阿弥=能役者(烏帽子、金の鱗もようの装束、白い大口袴、扇)  雪舟=絵をかく僧(墨染めの衣、絡子、筆と巻紙)
//   利休=茶人(頭巾、十徳、ふくさ、柄杓)  芭蕉=旅の俳諧師(笠、柿渋の道服、頭陀袋、脚絆)
// Isho.toki() が true の間だけ、猫0〜3の絵(drawCatHD)と、話す時の顔(Neko.face)がこの姿になる。体の動きは hd2_cat.js の catPose のまま
const Isho = (() => {
  const I = CATC.ink, NASHI = [0, 1, 2, 3].map(i => NYAN.push({ ...NYAN[i], hachi: false }) - 1); // 鉢巻きのない頭
  // body 衣、ura 奥の袖、eri えり、naka 下の着物、obi 帯、hak はかま(奥の足は hakD)、suso すその長さ、sode 袖の深さ、ashi 足もとの細さ
  const C = [
    { body: ['#d8503c', '#a82c30', '#641424'], ura: ['#8c2430', '#5c1422', '#380a18'], eri: '#fff8e8', naka: ['#f4e8d0', '#c8b08c'], obi: '#e0b048', hak: ['#fffdf4', '#ece4d8', '#b8acb0'], hakD: '#a89ca4', hida: 'rgba(120,100,120,.6)', suso: 0, sode: 8.6, ashi: 6.4, moyo: 'uroko' },
    { body: ['#70707c', '#484854', '#26262f'], ura: ['#3c3c47', '#292932', '#17171e'], eri: '#fdfcfa', naka: ['#f0eef0', '#b4b0bc'], obi: '#2a2a33', hak: ['#8c8a94', '#64626e', '#3c3a46'], hakD: '#2c2a34', hida: 'rgba(24,22,32,.5)', suso: 2.6, sode: 9, ashi: 4.2 },
    { body: ['#4c4650', '#2c2830', '#15121a'], ura: ['#2c2830', '#1c191f', '#0e0c12'], eri: '#f4f0e4', naka: ['#98a078', '#606848'], obi: '#c8b888', hak: ['#8c9474', '#646c50', '#3c4434'], hakD: '#2e3428', hida: 'rgba(30,36,24,.55)', suso: 2, sode: 7.4, ashi: 5 },
    { body: ['#c89058', '#94602f', '#5a3620'], ura: ['#7c4e2c', '#56341f', '#342014'], eri: '#f8f0dc', naka: ['#5c7c58', '#38543c'], obi: '#3c4c38', hak: ['#8c8468', '#686048', '#403a30'], hakD: '#3a342c', hida: 'rgba(36,28,20,.5)', suso: 0, sode: 6, ashi: 3.3, kyahan: true }
  ];
  const uroko = (g, x0, y0, x1, y1, c) => { g.fillStyle = c; for (let y = y0, j = 0; y < y1; y += 3.1, j++) for (let x = x0 - (j % 2) * 1.9; x < x1; x += 3.8) { g.beginPath(); g.moveTo(x, y + 2.5); g.lineTo(x + 1.5, y); g.lineTo(x + 3, y + 2.5); g.closePath(); g.fill(); } };

  function leg(g, c, hx, hy, fx, fy, dark) {
    const dx = fx - hx, kx = hx + dx * .5 + 1.8 + Math.max(0, -fy) * .35, ky = hy + (fy - hy) * .48, ay = fy - 2.6, w = c.ashi;
    g.save(); g.translate(fx, fy); g.rotate((fy < -1 ? .28 : 0) * (dx < 0 ? 1.6 : -.3)); ell(g, 1.8, -1.5, 3.9, 2); fs(g, dark ? '#c9bfcb' : grad(g, 0, -3.4, 0, .4, '#fffdf8', '#d8c8c8'), I, .65); if (c.kyahan) { fude(g, [[0, -3], [3.2, -2.4], [5, -.6]], .9, '#a87c44', 1, 1, 3); fude(g, [[-2, -.1], [2, .5], [5.6, 0]], 1, '#a87c44', 1, 1, 2); } else for (const t of [2.8, 4.2]) fude(g, [[t, -1.9], [t + .4, -.4]], .42, '#a98a8e', 1, .4, 2); g.restore();
    const path = () => { g.beginPath(); g.moveTo(hx - 4.8, hy - 1); g.quadraticCurveTo(kx - w, ky, fx - w, ay + .5); g.quadraticCurveTo(fx, ay + 1.7, fx + w, ay + .3); g.quadraticCurveTo(kx + w - .4, ky, hx + 4.8, hy - 1); g.closePath(); };
    path(); fs(g, dark ? c.hakD : grad(g, hx - 6, 0, hx + 7, 0, ...c.hak), I, .7);
    if (c.kyahan) { g.save(); path(); g.clip(); polyP(g, [[fx - 7, ay - 2.6], [fx + 7, ay - 2.6], [fx + 7, ay + 4], [fx - 7, ay + 4]]); fs(g, dark ? '#b8b0b4' : '#f4ecdc', I, .6); fude(g, [[fx - 5, ay - 1], [fx + 5, ay - 1]], .5, '#8c7c70', 1, 1, 2); g.restore(); path(); fs(g, null, I, .7); } // 白い脚絆
    else if (!dark) for (const t of [-.5, 0, .5]) fude(g, [[hx + t * 4.8, hy], [kx + t * w, ky], [fx + t * w * 1.1, ay]], .5, c.hida, .6, .4, 4);
  }
  function sleeve(g, c, a, b, dark) { // 羽織の袖(catSleeve)より深く、先の四角い袖
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let n = [-u[1], u[0]]; if (n[1] < 0 || Math.abs(n[1]) < .12 && n[0] > 0) n = [-n[0], -n[1]];
    const at = (d, v) => [a[0] + u[0] * d + n[0] * v, a[1] + u[1] * d + n[1] * v], E = Math.max(4, L - .6), D = c.sode, path = () => { g.beginPath(); g.moveTo(...at(-1.6, -2.4)); g.quadraticCurveTo(...at(E * .5, -3.3), ...at(E, -2.7)); g.lineTo(...at(E + .6, D - .8)); g.quadraticCurveTo(...at(E + .4, D + .2), ...at(E - 1, D)); g.quadraticCurveTo(...at(E * .4, D - .6), ...at(E * .25, 3.4)); g.lineTo(...at(-1, 3.2)); g.quadraticCurveTo(...at(-3, .4), ...at(-1.6, -2.4)); g.closePath(); };
    path(); fs(g, grad(g, ...at(0, -3), ...at(0, D), ...(dark ? c.ura : c.body))); g.save(); g.clip();
    if (c.moyo) { g.save(); g.translate(...a); g.rotate(Math.atan2(u[1], u[0])); uroko(g, -3, -12, L + 4, 12, dark ? 'rgba(224,168,72,.45)' : 'rgba(255,212,110,.85)'); g.restore(); }
    fude(g, [at(E - .5, -3), at(E - .1, 2), at(E - .2, D)], 1.5, c.eri, 1, 1, 3); fude(g, [at(1, 2), at(E * .5, 1.6), at(E * .8, 3.4)], .55, 'rgba(10,6,16,.45)'); fude(g, [at(0, -1.2), at(E * .5, -2), at(E * .9, -1.5)], .6, 'rgba(255,244,226,.32)'); g.restore(); path(); fs(g, null, I, .75);
  }
  function body(g, c, who, S0, H0, wag, sway) {
    const [sx, sy] = S0, [hx, hy] = H0, B = hy + 2.6 + c.suso, l = [hx - 9.8 - sway, B + .8 + wag * .3], r = [hx + 9 - sway * .3, B + .4], path = () => { g.beginPath(); g.moveTo(sx - 6.6, sy + 1.4); g.quadraticCurveTo(sx - 4, sy - 1.4, sx + 1, sy - 1.2); g.quadraticCurveTo(sx + 6.4, sy - 1.2, sx + 7.6, sy + 1.6); g.quadraticCurveTo(hx + 9, sy + 8, ...r); g.quadraticCurveTo(hx, B + 2.2, ...l); g.quadraticCurveTo(hx - 8.8, sy + 8, sx - 6.6, sy + 1.4); g.closePath(); };
    path(); fs(g, grad(g, hx - 11, 0, hx + 10, 0, ...c.body)); g.save(); g.clip(); if (c.moyo) uroko(g, hx - 15, sy - 2, hx + 12, B + 4, 'rgba(255,212,110,.8)');
    for (const [a, b] of [[-5, -7.6], [-2.2, -3.6]]) fude(g, [[sx + a, sy + 4], [(sx + hx + a + b) / 2, (sy + hy) / 2], [hx + b, B]], .7, 'rgba(10,6,16,.4)');
    // えりもと: 下の着物がのぞき、右前に合わせる
    if (who === 2 || who === 3) { polyP(g, [[sx + 2, sy - 2], [sx + 9, sy - 2], [hx + 8, B + 3], [hx + 3.4, B + 3]]); fs(g, grad(g, 0, sy, 0, B, ...c.naka)); } else { polyP(g, [[sx + 1.6, sy - 2], [sx + 8.6, sy - 2], [sx + 5, sy + 5]]); fs(g, grad(g, 0, sy, 0, sy + 6, ...c.naka)); }
    fude(g, [[sx + 8.2, sy - 1], [sx + 6.6, sy + 2], [sx + 4, sy + 5]], 1.3, mix(c.eri, '#8c7c90', .25), .8, .6); fude(g, [[sx + 1.4, sy - 1], [sx + 4, sy + 2.6], [sx + 6.4, sy + 6.4]], 1.5, c.eri, .8, .6);
    if (who === 2 || who === 3) fude(g, [[sx + 1.4, sy], [sx + 1.4, sy + 7], [hx + 3.2, B + 1]], 1.3, c.body[2], .9, .9);
    fude(g, [[hx - 10, hy - 1.5], [hx, hy - .9], [hx + 10, hy - 2.2]], who === 0 ? 3 : 2.2, c.obi, 1, 1); g.restore(); path(); fs(g, null, I, .8);
    DOGU[who](g, sx, sy, hx, hy, wag);
  }
  // 帯や胸に付けた、仕事の道具
  const DOGU = [
    (g, x, y, hx, hy) => { g.save(); g.translate(hx + 5, hy - 1); g.rotate(-.95); polyP(g, [[0, -.9], [9, -1.5], [9, 1.5], [0, .9]]); fs(g, '#e8b848', I, .5); for (const q of [-.5, .5]) fude(g, [[1, q * .8], [8.6, q * 1.4]], .35, '#8c4420', 1, 1, 2); ell(g, 1.2, 0, .55, .55); fs(g, '#5c2418'); g.restore(); }, // 閉じた扇
    (g, x, y, hx, hy) => { for (const q of [[[x + .6, y], [x + 1.4, y + 4], [x + 2.4, y + 7]], [[x + 8, y], [x + 7.6, y + 4], [x + 6.8, y + 7]]]) fude(g, q, .9, '#8c6840', 1, 1, 3); g.save(); g.translate(x + 4.6, y + 9); polyP(g, [[-3.6, -2.4], [3.6, -2.4], [3.9, 2.8], [-3.9, 2.8]]); fs(g, '#a87840', I, .6); for (const q of [-1.2, 1.2]) fude(g, [[q, -2.2], [q, 2.6]], .4, '#6c4824', 1, 1, 2); fude(g, [[-3.6, .2], [3.7, .2]], .4, '#6c4824', 1, 1, 2); g.restore(); ell(g, x + 6.9, y + 6.6, 1, 1); fs(g, null, '#f0e4c8', .7); }, // 絡子
    (g, x, y, hx, hy, w) => { polyP(g, [[hx + 2.6, hy - 2.6], [hx + 7.4, hy - 3], [hx + 6.2 + w * .2, hy + 4.4]]); fs(g, '#8c4c98', I, .55); fude(g, [[hx + 4.6, hy - 2], [hx + 5.9, hy + 3]], .4, '#c48cd0', 1, .5, 2); for (const q of [-1, 1]) fude(g, [[x + 3.6, y + 7.6], [x + 3.6 + q * 1.3, y + 9.4], [x + 3.4 + q * .8, y + 11.2]], .8, '#e8e0cc', 1, .8, 3); }, // ふくさと、十徳のひも
    (g, x, y, hx, hy, w) => { fude(g, [[x + 6.6, y - .6], [x, y + 5], [hx - 6, hy - 1.6]], 1.3, '#f0e6d0', 1, 1, 4); g.save(); g.translate(hx - 6.2, hy + .2); g.rotate(w * .05); polyP(g, [[-4.2, -3], [4, -3], [4.6, 4.2], [-4.6, 4.2]]); fs(g, grad(g, 0, -3, 0, 5, '#fff8e8', '#d0c0a4'), I, .65); fude(g, [[-4.2, -.8], [4.2, -.8]], .5, '#a08c70', 1, 1, 2); g.restore(); } // 頭陀袋
  ];
  // 背中にさした物。世阿弥だけは、芝居でも使う刀
  const SENAKA = [
    (g, hy, w) => { g.save(); g.translate(5, hy - 3.4); g.rotate(-.33 + w * .03); g.beginPath(); g.moveTo(1, -1.2); g.quadraticCurveTo(-12, -1.8, -23, 1.2); g.lineTo(-22.8, 3); g.quadraticCurveTo(-12, .6, 1, 1.3); g.closePath(); fs(g, grad(g, 0, -1.4, 0, 2, '#a83c34', '#4c1018'), I, .6); g.restore(); },
    (g, hy, w) => { g.save(); g.translate(-5, hy - 6); g.rotate(-.62 + w * .02); polyP(g, [[-11, -2.5], [8, -2.5], [8, 2.5], [-11, 2.5]]); fs(g, grad(g, 0, -2.5, 0, 2.5, '#fffdf4', '#cfc4b0'), I, .65); for (const x of [-11, 8]) { ell(g, x, 0, 1, 2.5); fs(g, '#e8dcc4', I, .55); } for (const x of [-4, 2]) fude(g, [[x, -2.6], [x + .3, 2.6]], 1, '#8c3c38', 1, 1, 2); g.restore(); },
    (g, hy, w) => hisyaku(g, -3, hy - 1, -2.35 + w * .02, 19),
    () => { }
  ];
  function hisyaku(g, x, y, a, L) { g.save(); g.translate(x, y); g.rotate(a); fude(g, [[-5, 0], [L - 3, 0]], 2, I, 1, 1, 2); fude(g, [[-5, 0], [L - 3, 0]], 1.1, '#d0a860', 1, 1, 2); polyP(g, [[L - 3.4, -3], [L + 3, -3], [L + 3, 3.4], [L - 3.4, 3.4]]); fs(g, grad(g, 0, -3, 0, 4, '#e8c880', '#a87c40'), I, .65); ell(g, L - .2, -3, 3.2, 1); fs(g, '#7c5830', I, .5); g.restore(); }
  function fude_(g, x, y, a, L) { g.save(); g.translate(x, y); g.rotate(a); fude(g, [[-7, 0], [L - 6, 0]], 3, I, 1, 1, 2); fude(g, [[-7, 0], [L - 6, 0]], 1.9, '#b07c4c', 1, 1, 2); curve(g, [[L - 7, -1.8], [L - 2, -2.8], [L + 5, .4], [L - 2, 2.6], [L - 7, 1.8]], true); fs(g, grad(g, L - 7, 0, L + 5, 0, '#f4ecdc', [.35, '#4c4854'], [1, '#14121a']), I, .6); g.restore(); }
  const tsue = (g, x, y, a, L) => { g.save(); g.translate(x, y); g.rotate(a); fude(g, [[-9, 0], [L * .4, .7], [L, 0]], 2.8, I, 1, .8, 3); fude(g, [[-9, 0], [L * .4, .7], [L, 0]], 1.7, '#a07848', 1, .8, 3); g.restore(); };
  const TE = [katana, fude_, hisyaku, tsue]; // ふりおろす時に、手に持つ物

  // 頭の上。原点は頭の真ん中で、耳の間は x がおよそ -4 から 6
  const KABURI = [
    g => { fude(g, [[-7.6, -6.6], [-9.6, 2], [-3, 11]], .8, '#e8d8f0', 1, 1, 4); curve(g, [[-7.4, -7.6], [-8.4, -13], [-5.6, -19.4], [1, -22], [6, -20], [9.6, -14], [9.4, -7.8], [1, -9.4]], true); fs(g, grad(g, -8, -22, 9, -7, '#54505e', '#262330', '#100e16'), I, .8); polyP(g, [[-5.4, -19.2], [-13, -17.4], [-10.4, -12.6], [3.6, -15.4], [5.6, -20]]); fs(g, grad(g, -13, 0, 6, 0, '#3c3946', '#1a1722'), I, .7); fude(g, [[-4, -17], [0, -19.6], [4, -19.4]], .8, 'rgba(190,190,220,.5)'); fude(g, [[-7.9, -8.6], [1, -10.6], [9.9, -8.8]], 2, '#e0b048', .9, .9); }, // 折烏帽子
    g => { g.save(); g.translate(13.4, -8.6); g.rotate(-.95); fude(g, [[-7, 0], [6, 0]], 1.9, I, 1, 1, 2); fude(g, [[-7, 0], [6, 0]], 1.1, '#b07c4c', 1, 1, 2); curve(g, [[5.4, -1.1], [8, -1.6], [12, .2], [8, 1.5], [5.4, 1.1]], true); fs(g, '#1c1a24', I, .45); g.restore(); fude(g, [[-10.4, 5.4], [-8.4, 5], [-6.6, 5.8]], 1.3, 'rgba(24,22,32,.8)', .6, .3, 3); ell(g, -6, 7.6, .6, .5); fs(g, 'rgba(24,22,32,.75)'); }, // 耳にはさんだ筆と、ほおの墨
    g => { curve(g, [[-8.4, -7.2], [-9.6, -13.4], [-7, -17.8], [1, -19], [9, -17.8], [11, -13], [10.2, -7.4], [1, -9.6]], true); fs(g, grad(g, -9, -19, 10, -7, '#5c5664', '#332e3a', '#17131c'), I, .8); fude(g, [[-8.6, -8.4], [1, -10.8], [10.4, -8.6]], 2.3, '#1c1822', .9, .9); fude(g, [[-6.4, -15], [1, -16.6], [8, -15.2]], .6, 'rgba(10,6,14,.7)'); fude(g, [[-6.6, -16.4], [-2, -18], [2, -18]], .7, 'rgba(210,200,224,.4)'); }, // 頭巾
    g => { fude(g, [[-8.6, -7], [-11.6, 3], [-3.4, 11]], .9, '#8c4438', 1, 1, 4); g.beginPath(); g.moveTo(-18.6, -7.6); g.quadraticCurveTo(-7, -14, 1, -22.6); g.quadraticCurveTo(9, -14, 20.4, -7.6); g.quadraticCurveTo(1, -12.4, -18.6, -7.6); g.closePath(); fs(g, grad(g, -18, 0, 20, 0, '#f4dc9c', '#dcb468', '#94682f'), I, .8); g.save(); g.clip(); for (const q of [-15, -10, -5, 1, 7, 12, 17]) fude(g, [[1, -22], [q * .55 + .4, -14.4], [q, -7]], .45, 'rgba(110,70,28,.7)', .8, .8, 3); for (const [w, y] of [[5, -17.4], [11, -13.4]]) fude(g, [[1 - w, y + w * .22], [1, y], [1 + w, y + w * .22]], .5, 'rgba(110,70,28,.7)', .8, .8, 4); g.restore(); } // 菅笠。耳の先がのぞく
  ];

  function draw(g, o) {
    const who = o.who, c = C[who], P = catPose(o), key = 'isho' + (o.key || 'pl'), now = catNow[key], T = o.t, flat = { hy: P.hy, sy: P.sy, lean: P.lean, tilt: P.tilt, sway: P.sway, a: P.a, x1: P.h1[0], y1: P.h1[1], x2: P.h2[0], y2: P.h2[1], fx0: P.f[0][0], fy0: P.f[0][1], fx1: P.f[1][0], fy1: P.f[1][1] };
    const q = now && T - now.T < 12 && T >= now.T ? now : (catNow[key] = { ...flat }), fast = o.arm === 'slash' ? .8 : .5; if (T !== q.T) for (const k in flat) q[k] = lerp(q[k], flat[k], k[0] === 'f' ? .55 : fast); q.T = T; if (o.arm === 'slash' && o.at > 14) q.a = flat.a;
    const run = o.leg !== 'idle' && o.leg !== 'crouch', wag = Math.sin(run ? o.anim / 8 * TAU : T / 20), S0 = [q.lean, q.sy], HP = [0, q.hy], hd = [q.lean + 2, q.sy - 9.6], w = run ? 1 : .25, slash = o.arm === 'slash';
    catTail(g, -4, q.hy - .5, wag * (run ? 1 : 1.3), NYAN[who].tail); if (!slash || who === 0) SENAKA[who](g, q.hy, wag);
    if (P.back) { const h = [q.x2, q.y2], b = [q.lean - 3, q.sy + 2.4]; sleeve(g, c, b, h, true); pawAt(g, ...h, Math.atan2(h[1] - b[1], h[0] - b[0]), true); }
    leg(g, c, -2, q.hy, q.fx0, q.fy0, true); leg(g, c, 1.6, q.hy, q.fx1, q.fy1, false); body(g, c, who, S0, HP, wag, q.sway * .8 + Math.sin(T / 6) * .3 * w);
    const ex = o.arm === 'hurt' ? 3 : o.arm && o.arm !== 'none' ? 2 : T % 190 < 7 ? 1 : 0; g.save(); g.translate(...hd); g.rotate(q.tilt); di(g, catHead(ex, NASHI[who], o.K), -24, -23); KABURI[who](g); g.restore();
    const h = [q.x1, q.y1], s = [q.lean + 1.6, q.sy + 3.2]; if (slash) TE[who](g, ...h, q.a, o.L || (who ? 25 : 31)); sleeve(g, c, s, h, false); pawAt(g, ...h, Math.atan2(h[1] - s[1], h[0] - s[0]), false);
  }
  const pic = {}, kao = who => pic[who] ||= hs(50, 44, g => { g.lineJoin = g.lineCap = 'round'; g.translate(24, 25); g.scale(.93, .93); di(g, catHead(0, NASHI[who]), -24, -23); KABURI[who](g); }, HA * 1.7).c.toDataURL();

  // 呼ぶ側はどこも変えずにすむよう、猫0〜3の時だけ、もとの絵と差しかえる
  const api = { toki: () => false, draw, kao }, moto = drawCatHD; drawCatHD = (g, o) => api.toki() && (o.who || 0) < 4 ? draw(g, { ...o, who: o.who || 0 }) : moto(g, o); // eslint-disable-line no-func-assign
  const face = Neko.face; Neko.face = (k, no) => api.toki() && /^[0-3]$/.test(k) ? kao(+k) : face(k, no);
  return api;
})();
