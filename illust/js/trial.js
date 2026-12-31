// 試作用の短い幕。第一幕の初めの部分を、同じ場所、同じ足場のまま使い、敵は唐傘お化けだけにする
const TRIAL = { ...STAGE1, name: '夜の江戸の町', num: 'イラスト風 試作', w: 1290, bossX: 906, pits: [[742, 792]], tofu: [], captives: [], stands: [], boats: [],
  coins: STAGE1.coins.filter(c => c[0] < 1230), barrels: STAGE1.barrels.filter(x => x < 1290), platforms: STAGE1.platforms.filter(p => p.x < 1290),
  spawns: [[90, 'karakasa', 1], [170, 'karakasa', 1], [300, 'karakasa', 1], [340, 'karakasa', -1], [400, 'karakasa', 1], [540, 'karakasa', 1], [570, 'karakasa', 1], [700, 'karakasa', 1]],
  waves: [{ cam: 880, list: [[0, 'karakasa', 1], [60, 'karakasa', -1], [150, 'karakasa', 1], [230, 'karakasa', -1], [280, 'karakasa', 1]] }] };
STAGES.splice(0, STAGES.length, TRIAL);
