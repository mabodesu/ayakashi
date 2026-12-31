// 途中の変化。町では火事、川と海辺では嵐になる。景色が変わり、上から降ってくるもの(赤い輪で先に知らせる)と、妖怪の出方が変わる。
// 地上の道だけで起こる。a から b までのカメラの位置で続く。絵は hd17_henka.js
STAGE1.henka = { k: 'kaji', a: 1290, b: 2500, card: '火事だ', every: 175 };
STAGE2.henka = { k: 'arashi', a: 1560, b: 2380, card: '嵐が来た', every: 165 };
STAGE1.spawns.push([1395, 'chochin', 1], [1430, 'chochin', -1], [1590, 'karakasa', -1], [2070, 'chochin', 1], [2110, 'zori', 1], [2116, 'zori', 1]); STAGE2.spawns.push([1610, 'chochin', 1], [1790, 'sazae', 1], [1870, 'kappa', -1], [2090, 'karakasa', 1], [2170, 'kappa', 1]);
for (const s of [STAGE1, STAGE2]) s.spawns.sort((a, b) => a[0] - b[0]);
function henkaStep() {
  const H = st.henka, p = G.pl; if (!H) { G.hk = 0; return; } const on = G.cam > H.a && G.cam < H.b && !G.boss, to = on ? 1 : 0; G.hk = clamp((G.hk || 0) + clamp(to - (G.hk || 0), -.008, .008), 0, 1); if (!on) return;
  if (G.henN !== G.stage) { G.henN = G.stage; if (!G.lay) { showCard(H.card); Snd.play(H.k === 'kaji' ? 'hansho' : 'kaminari'); } }
  if (G.lay || p.climb || p.dead) return; G.henT = (G.henT || 0) + 1; if (H.k === 'kaji' && G.henT % 420 === 0) Snd.play('hansho'); if (G.henT % (G.wave ? H.every * 1.7 | 0 : H.every) !== 0) return;
  const x = clamp(p.x + p.vx * 22 + (R0() - .5) * 70, G.cam + 24, G.cam + VW - 24); G.es.push({ k: H.k === 'kaji' ? 'hibashira' : 'inazuma', keep: 1, x, y: GY, vx: 0, vy: 0, t: 0 }); if (H.k === 'kaji') Snd.play('hinoko', x);
}
const HENKA = {
  // 燃える木切れ。輪の所へ落ち、少しの間、低い火が残る。水の上では消える
  hibashira(s, pb) { const top = topRoof(s.x); if (s.t === 50) { s.pit = inPit(s.x); Snd.play('slam'); G.shake = Math.max(G.shake, 4); for (let i = 0; i < 7; i++) fx(s.pit ? 'splash' : 'spark', s.x, GY - 4, { vx: (R0() - .5) * 5, vy: -R0() * 4, life: 22 }); } const y = GY - (50 - s.t) * 9; if (s.t > 30 && s.t <= 50 && hitBox(pb, { x: s.x - 9, y: y - 16, w: 18, h: 18 })) hurt(); if (s.t > 50 && s.t < 118 && hitBox(pb, { x: s.x - 9, y: GY - 13, w: 18, h: 13 })) hurt(); return s.t < (s.pit ? 52 : 130); },
  // 稲妻。妖怪にも当たる
  inazuma(s, pb) { if (s.t === 50) { G.flashT = 16; Snd.play('kaminari'); G.shake = Math.max(G.shake, 7); const b = { x: s.x - 13, y: G.cy, w: 26, h: GY - G.cy }; for (const o of targets()) if (hitBox(b, o.box)) o.hit(8, 0); for (let i = 0; i < 8; i++) fx('spark', s.x, GY - 3, { vx: (R0() - .5) * 6, vy: -R0() * 4, life: 22 }); } if (s.t >= 50 && s.t < 58 && hitBox(pb, { x: s.x - 9, y: 0, w: 18, h: GY })) hurt(); return s.t < 66; }
};
const topRoof = x => { let y = GY; for (const p of st.platforms) if (!p.lay && !p.boat && x > p.x && x < p.x + p.w) y = Math.min(y, p.y); return y; };
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a);
  Object.assign(CRY, { hansho: () => { for (let i = 0; i < 5; i++) { const t = i * .24; T(1180, 1150, .5, 'triangle', .5, t); T(2790, 2740, .22, 'sine', .2, t); T(1760, 1730, .3, 'sine', .16, t); } }, hinoko: () => { N(.5, 900, 300, .5, 0, .8); N(.05, 2400, 1200, .5, .1, 2); N(.05, 2000, 1000, .5, .3, 2); }, kaminari: () => { N(.12, 5200, 1800, 1, 0, .5); N(1.4, 420, 60, 1, .05, .6); T(90, 34, .9, 'sine', .8, .04); } }); Object.assign(LV, { hansho: 1.1, hinoko: 1, kaminari: 1.6 });
}
