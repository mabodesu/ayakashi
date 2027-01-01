// 「あやかし討伐」イラスト風(../illust/js)の絵と音を、そのまま借りるための土台。
// 借りる側の game.js などは読まないので、そこで決めている共通の名前を、ここで同じ意味で用意する
const G = { state: 'rpg', t: 0, cam: 0, cy: 0, combo: 0, pl: { x: 999, y: 0, dir: 1 }, auto: false };
const R0 = () => Math.random(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HIRO = 4600, Lang = { en: false }, tr = s => s, st = {};
// 図鑑、変化、幕の支度の台帳。借りる絵のファイルが書き足すので、入れ物だけ置く(hd9、hd19、hd20、hd33)
const ZS = {}, NIES = {}, HENE = {}, MJOB = [[], []];
