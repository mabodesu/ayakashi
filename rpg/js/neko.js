// 町の猫たち。「あやかし討伐」の猫の絵に、毛色と着物を足して使う。右向き、原点は足もと
const Neko = (() => {
  // 侍の体つきの猫。羽織の色は描く間だけ差しかえる
  const samurai = (n, o) => { const i = NYAN.push({ ...NYAN[n.from], ...n }) - 1; CATS.push({ ...CATS[0], name: n.name, reach: n.reach }); return { ...o, who: i }; };
  const SAMU = {
    gonbei: samurai({ from: 3, name: '権兵衛', reach: 6, base: ['#6a6470', '#3e3a46', '#1e1a24'], crown: '#17141c', st: '#0c0a10', white: ['#d8d0d8', '#e8e2e8', '#9c949c'], tail: ['#565060', '#302c38', '#121016'], tongue: false, ji: '浪', band: ['#5c3c28', '#9c6c48', '#6c4830'] }, { ao: ['#8c7a66', '#5f4f42', '#332822'], aoD: ['#54463a', '#332822', '#1c1410'] }),
    iwamaru: samurai({ from: 2, name: '岩丸', reach: 2, base: ['#d8b890', '#a87c58', '#6c4830'], crown: '#8c5c3c', st: '#5c3824', tail: ['#d0a478', '#a07048', '#5c3c28'], ji: '門', band: ['#1c4838', '#3c8c68', '#286048'], black: false }, { ao: ['#4c9c78', '#286850', '#143c30'], aoD: ['#286850', '#1c4c3c', '#0c2820'] }),
    yoimaru: samurai({ from: 3, name: '宵丸', reach: 6, base: ['#54506c', '#2c2a42', '#131220'], crown: '#0e0c18', st: '#08070e', white: ['#8c88a8', '#a8a4c4', '#5c5878'], tail: ['#44405c', '#242238', '#0e0c18'], tongue: false, ji: '宵', band: ['#3c1030', '#a02c5c', '#601840'] }, { ao: ['#4c4868', '#2a2844', '#12101f'], aoD: ['#2a2844', '#1a182c', '#0a0814'] })
  };
  // 町人の猫。毛の明るい色、暗い色、着物、白い毛
  const MACHI0 = { osome: ['#fff4ec', '#d8b8a8', '#d8486c', '#ffffff'], kotetsu: ['#f0b070', '#b87038', '#3c6cb0', '#fff4e0'], ofuku: ['#e8c8a0', '#a87850', '#c87828', '#fff8ec'], hinoban: ['#a8a8b4', '#5c5c6c', '#8c3028', '#f0f0f4'], kyaku1: ['#c8c8d4', '#70708c', '#6c5cb0', '#f8f8fc'], kyaku2: ['#8c6c50', '#4c3424', '#5c8c48', '#f4e8d8'], yakusha: ['#fff0d8', '#d0a070', '#2c8c9c', '#ffffff'],
    oshou: ['#e8e4e0', '#a8a0a0', '#6c5040', '#ffffff'], koume: ['#fff4e4', '#e89c58', '#e86c80', '#ffffff'], haha: ['#fff4e4', '#e89c58', '#5c80b8', '#ffffff'], ofude: ['#c8b8d0', '#7c6c90', '#3c8070', '#fbf6ff'], gen: ['#b89878', '#6c4c38', '#50586c', '#f0e0cc'], hikyaku: ['#f4c890', '#c08040', '#3468a8', '#fff6e8'], kamisuki: ['#d4dce4', '#8490a0', '#b8a060', '#ffffff'] }, MI = {};
  for (const k in MACHI0) MI[k] = MACHI.push(MACHI0[k]) - 1;
  // のっぺり: 顔を忘れた役者にかぶさる、白い面のような影
  const noppe = (g, T) => { g.save(); g.translate(2, -21); g.globalAlpha = .96; ell(g, 0, 0, 8.6, 8.2); fs(g, rgrad(g, -2, -3, 1, 12, '#ffffff', '#e4dce8', '#a89cb8'), '#5c5068', .6); g.globalAlpha = .35 + Math.sin(T / 16) * .15; fude(g, [[-5, 1], [0, 2.4], [5, 1]], .8, '#8c7ca0', .2, .2); g.restore(); };
  function draw(g, k, o = {}) {
    const T = o.t || 0;
    if (SAMU[k]) { const c = SAMU[k], A = CATC.ao, D = CATC.aoD, dan = CATC.dan; CATC.ao = c.ao; CATC.aoD = c.aoD; CATC.dan = 0; try { drawCatHD(g, { leg: 'idle', anim: 0, arm: 'none', at: 0, ...o, who: c.who, key: o.key || 'neko' + k }); } finally { CATC.ao = A; CATC.aoD = D; CATC.dan = dan; } return; }
    if (k === 'shisho') return drawShishoHD(g, SHI, T, { walk: o.leg === 'run' ? 1 : 0, up: o.arm === 'up' ? 1 : 0 });
    const Z = k === 'koume' ? .8 : 1.12; g.save(); g.scale(Z, Z); drawCaptiveHD(g, o.arm === 'up' ? 3 : o.leg === 'run' ? 1 : 2, MI[k], T); if (o.noppe) noppe(g, T);
    if (k === 'ofuku') { g.save(); g.translate(11, -9); for (let i = 0; i < 3; i++) { ell(g, 0, -4 - i * 4, 2.3, 2.1); fs(g, ['#f8f0e0', '#90c078', '#f0a0b0'][i], CATC.ink, .5); } fude(g, [[0, -14], [0, 3]], .8, '#c89058', 1, 1, 2); g.restore(); }
    if (k === 'oshou') { fude(g, [[6, -16], [0, -10], [-6, -4]], 3.4, '#e0b048', .9, .9); for (let i = 0; i < 9; i++) { const a = i / 8 * PI_; ell(g, Math.cos(a) * 5.4 + 1, -15 + Math.sin(a) * 6, 1.1, 1.1); fs(g, '#8c3c2c', CATC.ink, .4); } for (const s of [-1, 1]) fude(g, [[2.8 + s * 2, -24.6], [2.8 + s * 5, -25.6], [2.8 + s * 7.4, -21.6]], 1.7, '#fff', .7, .2); }
    if (k === 'koume' || k === 'haha') { ell(g, 1.4, -14.4, 1.7, 1.7); fs(g, '#ffd850', CATC.ink, .5); if (k === 'koume') for (const s of [-1, 1]) { polyP(g, [[-6, -28], [-6 + s * 5, -31], [-6 + s * 5, -25.4]]); fs(g, '#e84860', CATC.ink, .5); } else fude(g, [[-8, -27], [1, -30.4], [10, -27]], 2.6, '#f4f0ff', .7, .7); }
    if (k === 'ofude') { fude(g, [[-9, -21], [-3, -29], [4, -36]], 1.5, '#b07c4c', 1, 1, 3); fude(g, [[3, -35], [5, -38], [7, -42]], 3, '#2a2430', .9, .1, 4); polyP(g, [[-5, -11], [6, -11], [7.4, -3], [-6.6, -3]]); fs(g, '#fff4dc', CATC.ink, .6); fude(g, [[0, -9], [1, -5]], 1.8, '#2a2430', .6, .1, 3); }
    if (k === 'gen') { fude(g, [[-9, -25], [0, -28], [9.4, -25]], 2.4, '#fff', .9, .9); polyP(g, [[-9, -26], [-15, -29], [-13, -23]]); fs(g, '#fff', CATC.ink, .5); fude(g, [[9, -3], [13, -14], [16, -23]], 1.8, '#a06c40', 1, 1, 3); g.save(); g.translate(16, -24); g.rotate(.3); g.fillStyle = '#788090'; g.fillRect(-5, -3, 10, 6); g.strokeStyle = CATC.ink; g.lineWidth = .7; g.strokeRect(-5, -3, 10, 6); g.restore(); }
    if (k === 'hikyaku') { fude(g, [[-20, -21], [0, -16], [17, -13]], 1.5, '#a06c40', 1, 1, 3); g.fillStyle = '#8c3c2c'; g.fillRect(-25, -25, 9, 12); g.strokeStyle = CATC.ink; g.lineWidth = .8; g.strokeRect(-25, -25, 9, 12); fude(g, [[-9, -25], [0, -28], [9.4, -25]], 2.6, '#3468a8', .9, .9); for (const s of [-1, 1]) { ell(g, s * 3.4 + .4, -1.3, 3.6, 2); fs(g, '#b04c30', CATC.ink, .5); } } // わらじに、赤い土
    if (k === 'kamisuki') { g.save(); g.translate(10, -12); g.rotate(-.12); for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#f0e8d4' : '#fffdf4'; g.fillRect(-9 + i, -5 - i * 2.2, 17, 11); g.strokeStyle = '#8c7c60'; g.lineWidth = .5; g.strokeRect(-9 + i, -5 - i * 2.2, 17, 11); } g.restore(); }
    if (k === 'hinoban') { g.save(); g.translate(11, -11 + Math.sin(T / 20)); hlantern(g, 0, 0); g.restore(); }
    g.restore();
  }
  const SHI = {}, pic = {}, PI_ = Math.PI;
  // 話す時の顔。四匹は大きな頭の絵、ほかは立ち姿の上半分
  function face(k, no) { const key = k + (no ? '!' : ''); if (pic[key]) return pic[key]; if (/^\d$/.test(k)) return pic[key] = catHead(0, +k).c.toDataURL(); const s = SAMU[k]; if (s) return pic[key] = catHead(0, s.who).c.toDataURL();
    const q = k === 'shisho' ? hs(44, 40, g => { g.translate(16, 50); draw(g, k, {}); }, 6) : TE[k] ? hs(52, 46, TE[k], 6) : hs(26, 23, g => { g.translate(11.6, 35); if (k === 'koume') g.scale(1.3, 1.3); draw(g, k, { noppe: no }); }, 9); return pic[key] = q.c.toDataURL(); }
  const TE = { tesso: g => { g.translate(20, 58); g.scale(1.05, 1.05); drawTessoHD(g, { s: 0, t: 0 }, 60); }, nuri: g => { g.translate(25, 56); HFOE.nuri(g, { t: 60, s: 0, k: 0 }, 0); }, namida: g => { g.translate(25, 40); g.scale(1.9, 1.9); drawSumiNezumi(g, 60, 1); }, menrei: g => di(g, men7(0), 6, 0), menrei1: g => di(g, men7(1), 6, 0), menrei2: g => di(g, men7(2), 6, 0), menrei3: g => di(g, men7(3), 6, 0), amano: g => { g.translate(25, 52); g.scale(1.15, 1.15); HFOE.amano(g, { t: 60, s: 0 }, 0); } };
  return { draw, face, SAMU };
})();
