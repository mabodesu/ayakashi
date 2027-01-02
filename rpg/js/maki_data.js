// 巻物(一話で終わる物語)に共通の数字。第三章からの引きつぎ、敵の強さの合わせ方、巻ごとの敵を集める所
// 巻を足す時は、makiN_data.js で Maki.add({ 敵の名: {...} }) とする。敵の数字は、四匹が10段の時の強さで書く
const Maki = (() => {
  const P = typeof Battle === 'undefined' ? require('./sho6_data.js') : Sho6, MIN = 950, MAX = 1560, MOTO = 10, TEKI = {}; // 第三章を終えた頃の経験
  const hiki = (i, s) => { const o = s && s.cats && s.cats[i], c = { exp: Math.max(MIN, Math.min(o ? o.exp : 0, MAX)), eq: { ...(o ? o.eq : {}) }, waza: [...new Set([...(o ? o.waza : []), P.MOTO[i], P.TOMO[i]])], ougi: true }, h = P.hero(i, c); return { ...c, hp: h.max, sp: h.spMax }; };
  const add = T => { for (const k in T) { T[k].id = k; TEKI[k] = T[k]; } return T; };
  // どの巻から読んでもよいように、敵は四匹の段に合わせて強くなる
  const awase = (t, lv) => { const n = Math.max(0, lv - MOTO); return n ? { ...t, hp: Math.round(t.hp * (1 + .062 * n)), atk: Math.round(t.atk * (1 + .05 * n)) } : t; };
  const teki = (ks, lv = MOTO) => ks.map(k => awase(TEKI[k], lv));
  const KISETSU = ['夏', '秋', '冬', '春']; // 巻を一つ読み終えるたびに、一つめぐる
  // 棚に、題だけ見えている次の巻
  const TSUGI = { title: '鏡の、うらがわ', dai: '時の舟が運んできた、一まいの銅の鏡。……うらの模様に、ちいさな字。「女王さまは、もう、ひと月、だれにも、会っておられません」。……邪馬台国の、卑弥呼の館から' };
  return { ...P, hiki, add, teki, awase, TEKI, KISETSU, TSUGI, MIN, MAX, MOTODAN: MOTO };
})();
if (typeof module !== 'undefined') module.exports = Maki;
