// 「あやかし討伐」イラスト風(../illust/js)の絵と音を、そのまま借りるための土台。
// 借りる側の game.js などは読まないので、そこで決めている共通の名前を、ここで同じ意味で用意する
const G = { state: 'rpg', t: 0, cam: 0, cy: 0, combo: 0, pl: { x: 999, y: 0, dir: 1 }, auto: false };
const R0 = () => Math.random(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HIRO = 4600, Lang = { en: false }, tr = s => s, st = {};
// 図鑑、変化、幕の支度の台帳。借りる絵のファイルが書き足すので、入れ物だけ置く(hd9、hd19、hd20、hd33)
const ZS = {}, NIES = {}, HENE = {}, MJOB = [[], []], HJOB3 = [], ZC = {}, HJOB4 = [], HJOB5 = [], HJOB6 = [], FOES = { akaname: { len: () => 0 }, kurage: { R: 30 } };
// 屏風の牡丹と、鉄の玉。もとは読みこまない hd32、hd30 にある
const rouBotan = (g, x, y, r, c = ['#ffd0dc', '#f0607c', '#a01c40']) => { for (const [n, k] of [[8, 1], [7, .72], [5, .42]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + k * 2; ell(g, x + Math.cos(a) * r * k * .6, y + Math.sin(a) * r * k * .5, r * k * .5, r * k * .42, a); fs(g, rgrad(g, x + Math.cos(a) * r * k * .7, y + Math.sin(a) * r * k * .6, 0, r * k * .6, ...c), c[2], .4); } ell(g, x, y, r * .16, r * .14); fs(g, '#ffe070'); };
const siTama = big => hc('m6_tama' + big, () => hs(26, 26, g => { g.translate(13, 13); const R = big ? 10.5 : 8; ell(g, 0, 0, R, R); fs(g, rgrad(g, -R * .35, -R * .45, .5, R * 1.35, '#c4ccdc', [.25, '#7c849c'], [.65, '#3a3e54'], [1, '#14141f']), '#0a0812', 1.2); g.save(); g.clip(); g.fillStyle = 'rgba(16,16,28,.55)'; g.fillRect(-R, -1.6, R * 2, 3.2); g.fillStyle = 'rgba(200,210,230,.35)'; g.fillRect(-R, -1.6, R * 2, .6); g.restore(); for (let i = 0; i < 5; i++) { const x = -R * .76 + i * R * .38; ell(g, x, 0, .9, .9); fs(g, '#c8d0e0', '#14141f', .4); } if (big) for (const s of [-1, 1]) for (const x of [-4, 0, 4]) { ell(g, x, s * 5.6, .9, .9); fs(g, '#c8d0e0', '#14141f', .4); } }, 9));

// 家鳴がかつぐ材木。もとは読みこまない hd26 にある
const yaBeam = (g, x, y, w, h, c) => { g.fillStyle = grad(g, 0, y, 0, y + h, ...c); g.fillRect(x, y, w, h); g.strokeStyle = KS.ink; g.lineWidth = .8; g.strokeRect(x, y, w, h); };
// 鳥の羽の一枚。もとは読みこまない hd24 にある
const hane_ = (g, x, y, a, l, w, c, bar = 1) => { g.save(); g.translate(x, y); g.rotate(a); curve(g, [[0, -w * .4], [l * .5, -w * .62], [l * .92, -w * .3], [l, w * .1], [l * .85, w * .5], [l * .4, w * .55], [0, w * .4]], true); fs(g, grad(g, 0, 0, l, 0, c[1], c[0], c[1]), KS.ink, .6); if (bar) { g.save(); g.clip(); for (let i = 1; i < 5; i++) fude(g, [[l * (i * .2 + .06), -w], [l * (i * .2 + .1), 0], [l * (i * .2 + .06), w]], l * .055, 'rgba(50,26,18,.62)', .7, .7, 2); g.restore(); } fude(g, [[0, 0], [l * .5, -.2], [l * .95, .1]], .5, 'rgba(40,20,14,.7)', 1, .2, 2); g.restore(); };
// 目目連の障子。もとは読みこまない hd26 にある
const yaSho = (g, x, y, w, h, lit = 1, nx = 4, ny = 4) => { g.fillStyle = lit ? rgrad(g, x + w / 2, y + h * .5, 2, Math.max(w, h) * .8, '#fff2cc', [.5, '#f4cc8c'], [1, '#b87c50']) : grad(g, 0, y, 0, y + h, '#c4c0d8', '#7c78a0'); g.fillRect(x, y, w, h); g.strokeStyle = '#4a2c24'; g.lineWidth = .9; for (let i = 1; i < nx; i++) { g.beginPath(); g.moveTo(x + w * i / nx, y); g.lineTo(x + w * i / nx, y + h); g.stroke(); } for (let i = 1; i < ny; i++) { g.beginPath(); g.moveTo(x, y + h * i / ny); g.lineTo(x + w, y + h * i / ny); g.stroke(); } g.lineWidth = 2; g.strokeStyle = '#3a2020'; g.strokeRect(x, y, w, h); };
// 天井なめの舌の長さ。長くのばす所は、技の側(waza5.js)でかく
const tenjoL = e => e.s === 2 ? 14 : e.s === 1 ? 12 : 5;
