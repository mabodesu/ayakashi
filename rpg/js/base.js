// 「あやかし討伐」イラスト風(../illust/js)の絵と音を、そのまま借りるための土台。
// 借りる側の game.js などは読まないので、そこで決めている共通の名前を、ここで同じ意味で用意する
const G = { state: 'rpg', t: 0, cam: 0, cy: 0, combo: 0, pl: { x: 999, y: 0, dir: 1 }, auto: false };
const R0 = () => Math.random(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HIRO = 4600, Lang = { en: false }, tr = s => s, st = {};
// 図鑑、変化、幕の支度の台帳。借りる絵のファイルが書き足すので、入れ物だけ置く(hd9、hd19、hd20、hd33)
const ZS = {}, NIES = {}, HENE = {}, MJOB = [[], []], HJOB4 = [], HJOB5 = [], HJOB6 = [], FOES = { akaname: { len: () => 0 }, kurage: { R: 30 } };
// 屏風の牡丹と、鉄の玉。もとは読みこまない hd32、hd30 にある
const rouBotan = (g, x, y, r, c = ['#ffd0dc', '#f0607c', '#a01c40']) => { for (const [n, k] of [[8, 1], [7, .72], [5, .42]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + k * 2; ell(g, x + Math.cos(a) * r * k * .6, y + Math.sin(a) * r * k * .5, r * k * .5, r * k * .42, a); fs(g, rgrad(g, x + Math.cos(a) * r * k * .7, y + Math.sin(a) * r * k * .6, 0, r * k * .6, ...c), c[2], .4); } ell(g, x, y, r * .16, r * .14); fs(g, '#ffe070'); };
const siTama = big => hc('m6_tama' + big, () => hs(26, 26, g => { g.translate(13, 13); const R = big ? 10.5 : 8; ell(g, 0, 0, R, R); fs(g, rgrad(g, -R * .35, -R * .45, .5, R * 1.35, '#c4ccdc', [.25, '#7c849c'], [.65, '#3a3e54'], [1, '#14141f']), '#0a0812', 1.2); g.save(); g.clip(); g.fillStyle = 'rgba(16,16,28,.55)'; g.fillRect(-R, -1.6, R * 2, 3.2); g.fillStyle = 'rgba(200,210,230,.35)'; g.fillRect(-R, -1.6, R * 2, .6); g.restore(); for (let i = 0; i < 5; i++) { const x = -R * .76 + i * R * .38; ell(g, x, 0, .9, .9); fs(g, '#c8d0e0', '#14141f', .4); } if (big) for (const s of [-1, 1]) for (const x of [-4, 0, 4]) { ell(g, x, s * 5.6, .9, .9); fs(g, '#c8d0e0', '#14141f', .4); } }, 9));

// 家鳴がかつぐ材木。もとは読みこまない hd26 にある
const yaBeam = (g, x, y, w, h, c) => { g.fillStyle = grad(g, 0, y, 0, y + h, ...c); g.fillRect(x, y, w, h); g.strokeStyle = KS.ink; g.lineWidth = .8; g.strokeRect(x, y, w, h); };
