// 町の猫たち。「あやかし討伐」の猫の絵に、毛色と着物を足して使う。右向き、原点は足もと
const Neko = (() => {
  // 侍の体つきの猫。羽織の色は描く間だけ差しかえる
  const samurai = (n, o) => { const i = NYAN.push({ ...NYAN[n.from], ...n }) - 1; CATS.push({ ...CATS[0], name: n.name, reach: n.reach }); return { ...o, who: i }; };
  const SAMU = {
    gonbei: samurai({ from: 3, name: '権兵衛', reach: 6, base: ['#6a6470', '#3e3a46', '#1e1a24'], crown: '#17141c', st: '#0c0a10', white: ['#d8d0d8', '#e8e2e8', '#9c949c'], tail: ['#565060', '#302c38', '#121016'], tongue: false, ji: '浪', band: ['#5c3c28', '#9c6c48', '#6c4830'] }, { ao: ['#8c7a66', '#5f4f42', '#332822'], aoD: ['#54463a', '#332822', '#1c1410'] }),
    iwamaru: samurai({ from: 2, name: '岩丸', reach: 2, base: ['#d8b890', '#a87c58', '#6c4830'], crown: '#8c5c3c', st: '#5c3824', tail: ['#d0a478', '#a07048', '#5c3c28'], ji: '門', band: ['#1c4838', '#3c8c68', '#286048'], black: false }, { ao: ['#4c9c78', '#286850', '#143c30'], aoD: ['#286850', '#1c4c3c', '#0c2820'] })
  };
  // 町人の猫。毛の明るい色、暗い色、着物、白い毛
  const MACHI0 = { osome: ['#fff4ec', '#d8b8a8', '#d8486c', '#ffffff'], kotetsu: ['#f0b070', '#b87038', '#3c6cb0', '#fff4e0'], ofuku: ['#e8c8a0', '#a87850', '#c87828', '#fff8ec'], hinoban: ['#a8a8b4', '#5c5c6c', '#8c3028', '#f0f0f4'], kyaku1: ['#c8c8d4', '#70708c', '#6c5cb0', '#f8f8fc'], kyaku2: ['#8c6c50', '#4c3424', '#5c8c48', '#f4e8d8'], yakusha: ['#fff0d8', '#d0a070', '#2c8c9c', '#ffffff'] }, MI = {};
  for (const k in MACHI0) MI[k] = MACHI.push(MACHI0[k]) - 1;
  // のっぺり: 顔を忘れた役者にかぶさる、白い面のような影
  const noppe = (g, T) => { g.save(); g.translate(2, -21); g.globalAlpha = .96; ell(g, 0, 0, 8.6, 8.2); fs(g, rgrad(g, -2, -3, 1, 12, '#ffffff', '#e4dce8', '#a89cb8'), '#5c5068', .6); g.globalAlpha = .35 + Math.sin(T / 16) * .15; fude(g, [[-5, 1], [0, 2.4], [5, 1]], .8, '#8c7ca0', .2, .2); g.restore(); };
  function draw(g, k, o = {}) {
    const T = o.t || 0;
    if (SAMU[k]) { const c = SAMU[k], A = CATC.ao, D = CATC.aoD, dan = CATC.dan; CATC.ao = c.ao; CATC.aoD = c.aoD; CATC.dan = 0; try { drawCatHD(g, { leg: 'idle', anim: 0, arm: 'none', at: 0, ...o, who: c.who, key: o.key || 'neko' + k }); } finally { CATC.ao = A; CATC.aoD = D; CATC.dan = dan; } return; }
    if (k === 'shisho') return drawShishoHD(g, SHI, T, { walk: o.leg === 'run' ? 1 : 0, up: o.arm === 'up' ? 1 : 0 });
    g.save(); g.scale(1.12, 1.12); drawCaptiveHD(g, o.arm === 'up' ? 3 : o.leg === 'run' ? 1 : 2, MI[k], T); if (o.noppe) noppe(g, T);
    if (k === 'ofuku') { g.save(); g.translate(11, -9); for (let i = 0; i < 3; i++) { ell(g, 0, -4 - i * 4, 2.3, 2.1); fs(g, ['#f8f0e0', '#90c078', '#f0a0b0'][i], CATC.ink, .5); } fude(g, [[0, -14], [0, 3]], .8, '#c89058', 1, 1, 2); g.restore(); }
    if (k === 'hinoban') { g.save(); g.translate(11, -11 + Math.sin(T / 20)); hlantern(g, 0, 0); g.restore(); }
    g.restore();
  }
  const SHI = {}, pic = {};
  // 話す時の顔。四匹は大きな頭の絵、ほかは立ち姿の上半分
  function face(k, no) { const key = k + (no ? '!' : ''); if (pic[key]) return pic[key]; if (/^\d$/.test(k)) return pic[key] = catHead(0, +k).c.toDataURL(); const s = SAMU[k]; if (s) return pic[key] = catHead(0, s.who).c.toDataURL();
    const q = k === 'shisho' ? hs(44, 40, g => { g.translate(16, 50); draw(g, k, {}); }, 6) : TE[k] ? hs(52, 46, TE[k], 6) : hs(26, 23, g => { g.translate(11.6, 35); draw(g, k, { noppe: no }); }, 9); return pic[key] = q.c.toDataURL(); }
  const TE = { menrei: g => di(g, men7(0), 6, 0), menrei1: g => di(g, men7(1), 6, 0), menrei2: g => di(g, men7(2), 6, 0), menrei3: g => di(g, men7(3), 6, 0), amano: g => { g.translate(25, 52); g.scale(1.15, 1.15); HFOE.amano(g, { t: 60, s: 0 }, 0); } };
  return { draw, face, SAMU };
})();
