// 第一幕 夜の江戸の町。足場、敵の出る順番。絵は scenery.js
const VW = 384, VH = 216, GY = 184;
const STAGE1 = {
  name: '夜の江戸の町', num: '第一幕', bgm: 'stage1', bossBgm: 'boss', w: 3260, bossX: 2876,
  pits: [[742, 792], [1690, 1866]],
  tofu: [1184, 2470],
  // 小判。x, 枚数, 高さ('roof2'=いちばん上の足場の上), 山なりの高さ
  coins: [[250, 5, 'roof2'], [392, 3, GY - 26], [560, 5, 'roof2'], [742, 5, GY - 30, 26], [925, 6, 'roof2'], [1140, 5, GY], [1318, 5, 'roof2'], [1506, 5, 'roof2'], [1690, 11, GY - 22, 14], [2134, 5, 'roof2'], [2300, 5, 'roof2'], [2520, 5, 'roof2'], [2706, 4, GY]],
  // x, 幅, 二階(x,幅), 看板, のれんの色
  houses: [[60, 150, null, 'そば', 0], [236, 120, [250, 90], '茶', 1], [470, 170, null, '団子', 2], [900, 150, [920, 110], '酒', 0], [1076, 190, null, 'すし', 1], [1300, 130, [1312, 100], '薬', 2], [1456, 170, [1500, 90], '湯', 0], [1930, 160, null, '紙', 1], [2116, 130, [2126, 104], '櫛', 2], [2270, 170, null, 'うなぎ', 0], [2500, 150, [2516, 110], '鍛冶', 1]],
  crates: [[384, 2], [668, 1], [1036, 1], [1274, 2], [1646, 1], [2452, 2], [2700, 1]],
  stands: [[2934, 58], [3130, 58]],
  boats: [[1712, 48], [1794, 48]],
  barrels: [180, 440, 652, 1060, 1440, 1900, 2100, 2256, 2670],
  captives: [[590, GY, 'gun', 0], [975, 'roof2', 'bomb', 1], [1360, GY, 'fish', 2], [1560, 'roof2', 'hana', 0], [2180, 'roof2', 'fish', 1], [2600, GY, 'gun', 2], [2740, GY, 'bomb', 0], [2790, GY, 'fish', 1], [1136, 'roof2', 'maki', 2, 'ori'], [2350, GY, 'maki', 0, 'ori']],
  gama: [1240, 1870], neko: [330, 1160, 2420], far: 1200,
  haz: [[1090, 'cart'], [2440, 'cart']],
  // カメラの左端がこの位置に来たら出現。side: 1 右から -1 左から 0 その場に煙で
  spawns: [[20, 'kozo', 1], [60, 'tsurube', 1, 436], [90, 'kozo', 1], [170, 'karakasa', 1], [250, 'chochin', 1], [300, 'zori', 1], [306, 'zori', 1], [312, 'zori', 1], [340, 'kozo', -1], [400, 'karakasa', 1], [470, 'zori', 1], [474, 'zori', -1], [480, 'zori', 1], [540, 'chochin', 1],
    [1200, 'chochin', 1], [1240, 'kozo', 1], [1270, 'tsurube', 1, 1650], [1290, 'zori', -1], [1296, 'zori', -1], [1302, 'zori', -1], [1330, 'karakasa', 1], [1480, 'chochin', 1], [1560, 'chochin', 1], [1640, 'kozo', 1], [1700, 'zori', 1], [1706, 'zori', 1],
    [2180, 'chochin', 1], [2240, 'karakasa', 1], [2270, 'zori', 1], [2276, 'zori', 1], [2282, 'zori', 1], [2288, 'zori', -1], [2310, 'tsurube', 1, 2690], [2360, 'karakasa', -1], [2400, 'kozo', 1]],
  // カメラが止まり、全部倒すまで進めない
  waves: [
    { cam: 880, list: [[0, 'kozo', 1], [30, 'kozo', -1], [80, 'karakasa', 1], [130, 'chochin', 1], [200, 'zori', 1], [208, 'zori', -1], [216, 'zori', 1], [224, 'zori', -1], [250, 'chochin', -1], [330, 'tsurube', 1], [360, 'karakasa', 1]] },
    { cam: 1900, list: [[0, 'chochin', 1], [20, 'chochin', -1], [70, 'karakasa', 1], [120, 'kozo', -1], [180, 'zori', 1], [186, 'zori', 1], [192, 'zori', 1], [198, 'zori', -1], [204, 'zori', -1], [270, 'tsurube', -1], [300, 'karakasa', 1], [340, 'kozo', 1], [9999, 'oboro', 1]] }
  ]
};
STAGE1.platforms = [];
for (const [x, w, up] of STAGE1.houses) { STAGE1.platforms.push({ x: x - 6, y: GY - 60, w: w + 12 }); if (up) STAGE1.platforms.push({ x: up[0] - 5, y: GY - 106, w: up[1] + 10 }); }
for (const [x, n] of STAGE1.crates) { STAGE1.platforms.push({ x, y: GY - 26, w: n * 28 }); }
for (const [x, w] of STAGE1.stands) STAGE1.platforms.push({ x, y: GY - 46, w });
for (const [x, w] of STAGE1.boats) STAGE1.platforms.push({ x, y: GY + 4, w, boat: true });

