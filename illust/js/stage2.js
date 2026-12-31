// 第二幕 川と海辺。足場、敵の出る順番。絵は scenery2.js、妖怪の絵は yokai2.js、動きは foes2.js
const STAGE2 = {
  name: '川と海辺', num: '第二幕', bgm: 'stage2', bossBgm: 'boss2', boss: 'umi', bossName: '海坊主', w: 3340, bossX: 2956, sandX: 1960,
  pits: [[430, 560], [1010, 1120], [1580, 1960], [2420, 2500]],
  tofu: [1164, 2520],
  coins: [[170, 5, 'roof2'], [336, 3, GY - 26], [430, 8, GY - 8, 24], [664, 5, 'roof2'], [872, 3, 'roof2'], [1012, 6, GY - 26, 22], [1210, 5, 'roof2'], [1410, 3, 'roof2'], [1596, 21, GY - 24, 0], [2062, 3, 'roof2'], [2256, 5, 'roof2'], [2424, 5, GY - 26, 22], [2606, 3, 'roof2'], [2800, 3, 'roof2']],
  // x, 幅, 高さ(まんなかの盛り上がり)
  bridges: [[416, 158, 24]],
  huts: [[150, 116], [640, 126], [1190, 120], [2236, 124]],
  rocks: [[860, 58, 26], [2050, 60, 28], [2700, 50, 26], [3002, 58, 32], [3236, 58, 32]],
  crates: [[330, 2], [2160, 1]],
  stands: [[1400, 62], [2590, 74], [2792, 62]],
  boats: [[1034, 62], [1606, 50], [1698, 50], [1790, 50], [1880, 50], [2438, 46]],
  barrels: [290, 610, 960, 1360, 1530, 2010, 2390, 2560],
  captives: [[208, 'roof2', 'gun', 0], [780, GY, 'bomb', 1], [702, 'roof2', 'fish', 2], [1431, 'roof2', 'gun', 2], [2000, GY, 'fish', 0], [2298, 'roof2', 'hana', 1], [2627, 'roof2', 'bomb', 2], [2920, GY, 'fish', 0], [1350, GY, 'maki', 1, 'ori'], [2330, GY, 'maki', 2, 'ori']],
  gama: [1540, 2280], neko: [884, 1250, 2725], far: 230,
  haz: [[2040, 'tide'], [2780, 'tide']],
  // 4つ目があれば、その場所の水の中から出る
  spawns: [[10, 'azuki', 1], [70, 'kappa', 1], [150, 'kappa', 1, 478], [190, 'chochin', 1], [260, 'kappa', 1, 520], [330, 'azuki', 1], [400, 'sazae', 1], [470, 'chochin', 1], [530, 'nure', 1], [600, 'kappa', 1], [650, 'azuki', 1], [690, 'isonade', 1, 1065],
    [800, 'kappa', 1, 1032], [860, 'sazae', 1], [900, 'azuki', 1],
    [1290, 'funa', 1, 1664], [1400, 'isonade', 1, 1756], [1470, 'funa', 1, 1848], [1540, 'isonade', 1, 1930], [1500, 'chochin', 1],
    [1690, 'kappa', 1], [1740, 'sazae', 1], [1830, 'azuki', 1], [1900, 'karakasa', 1], [1960, 'kappa', -1], [2010, 'nure', 1], [2130, 'isonade', 1, 2460], [2200, 'azuki', 1], [2230, 'sazae', 1]].sort((a, b) => a[0] - b[0]),
  waves: [
    { cam: 1150, list: [[0, 'kappa', 1], [40, 'kappa', -1], [110, 'azuki', 1], [170, 'sazae', 1], [240, 'nure', -1], [300, 'chochin', 1], [360, 'kappa', 1], [380, 'kappa', -1]] },
    { cam: 2530, list: [[0, 'sazae', 1], [30, 'sazae', -1], [150, 'kappa', 1], [190, 'chochin', -1], [240, 'nure', 1], [280, 'azuki', -1], [340, 'kappa', 1], [360, 'kappa', -1], [9999, 'ushi', 1]] }
  ]
};
STAGE2.platforms = [];
for (const [x, w, arc] of STAGE2.bridges) STAGE2.platforms.push({ x, y: GY, w, arc });
for (const [x, w] of STAGE2.huts) STAGE2.platforms.push({ x: x - 4, y: GY - 54, w: w + 8 });
for (const [x, w, h] of STAGE2.rocks) STAGE2.platforms.push({ x: x + 3, y: GY - h, w: w - 6 });
for (const [x, n] of STAGE2.crates) STAGE2.platforms.push({ x, y: GY - 26, w: n * 28 });
for (const [x, w] of STAGE2.stands) STAGE2.platforms.push({ x, y: GY - 46, w });
for (const [x, w] of STAGE2.boats) STAGE2.platforms.push({ x, y: GY + 4, w, boat: true, sink: 0 });
const STAGES = [STAGE1, STAGE2];
STAGE1.bossName = 'がしゃどくろ';
