// 助太刀の猫と、呼び笛の絵
const hfue = () => hc('fue', () => hs(30, 24, g => {
  g.save(); g.translate(14, 11); g.rotate(-.32); curve(g, [[-9, 3], [-12, 7], [-10, 11]]); fs(g, null, '#c8303c', 1.4); for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(-10, 10); g.lineTo(-10 + i * 1.3, 15.5); fs(g, null, i % 2 ? '#e8505c' : '#a82030', 1); }
  g.beginPath(); g.moveTo(-10, -3); g.lineTo(11, -3); g.quadraticCurveTo(13, 0, 11, 3); g.lineTo(-10, 3); g.quadraticCurveTo(-12, 0, -10, -3); g.closePath(); fs(g, grad(g, 0, -3, 0, 3, '#f4dc90', [.45, '#d8a848'], [1, '#8c5c20']), '#22121a', .9);
  for (const x of [-7, -5.6, 8]) { g.beginPath(); g.moveTo(x, -2.8); g.lineTo(x, 2.8); fs(g, null, '#a8242e', .9); } ell(g, 1, -.4, 2.2, 1.4); fs(g, '#3a1c14', '#22121a', .4); g.beginPath(); g.moveTo(-9, -1.8); g.lineTo(9, -1.8); fs(g, null, 'rgba(255,255,255,.7)', .7); g.restore();
}));
function sukeHD(g, vis, shadow) {
  const T = G.t; if (!G.room && !G.ks) for (const f of G.fue) if (f.lay === G.lay && vis(f.x, 40)) { const y = f.y - 12 - Math.abs(Math.sin(T / 18)) * 4, w = 1 + Math.sin(T / 9) * .12; glowAt(g, '#ffe070', f.x, y, 30 * w, .7); glowAt(g, '#80c0ff', f.x, y, 18 * w, .5); di(g, hfue(), f.x - 19, y - 14, 38, 30); if ((T >> 5) % 4) ht(g, '呼び笛', f.x, f.y - 50, { a: .5, size: 12, c: '#ffe8a0' }); }
  const a = G.al; if (!a || a.hide || G.room) return; const wet = swims(a) && !a.on, c = CATS[a.who], end = a.life < 180 && !a.bye;
  if (!wet) shadow(a.x, a.y, 12); g.save(); g.translate(a.x, a.y); if (a.bye) g.globalAlpha = clamp((48 - a.bye) / 20, 0, 1); else if (end) g.globalAlpha = .65 + .35 * Math.sin(T / 4); if (wet) { g.translate(0, -16 + Math.sin(T / 16) * 1.2); g.rotate(a.dir * clamp(Math.abs(a.vx) * .3, 0, .5)); g.translate(0, 16); } g.scale(a.dir < 0 ? -1 : 1, 1);
  drawCatHD(g, { leg: a.on ? Math.abs(a.vx) > .1 ? 'run' : 'idle' : a.vy < 0 ? 'jump' : 'fall', anim: a.anim, arm: a.arm, at: a.at, t: T, who: a.who, chain: a.chain, gun: false, gk: 'gun', flip: a.dir < 0, key: 'al' + a.who });
  if (a.arm === 'slash' && a.at <= 15 && a.at > 4) { g.translate(6 + c.reach / 2, -20); if (a.chain === 1) g.scale(1, -1); slashHD(g, a.at, 1 + c.reach / 40); } g.restore();
  if (!a.bye) { const y = a.y - 60, w = 26; ht(g, c.name, a.x, y - 3, { a: .5, size: 10.5, c: '#bfe4ff' }); g.fillStyle = 'rgba(16,10,34,.8)'; g.fillRect(a.x - w / 2 - .7, y + 11.3, w + 1.4, 3.4); g.fillStyle = end ? '#ff9a70' : '#78c8ff'; g.fillRect(a.x - w / 2, y + 12, w * a.life / SUKE_T, 2); }
}
