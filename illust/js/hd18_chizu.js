// 小さな地図。上から空、地上、地下(水の中)。通った所は明るく、猫のいる所が点滅し、旗のある所がボスの居場所
function chizuHD(g) {
  if (!st.up || G.ks || G.room || G.boss || G.state === 'clear' || G.intro > 0) return; const p = G.pl, X = 134, W = 112, k = W / st.w, Y = [37.4, 43.4, 49.4], C = 64, L = [st.up, null, st.down], wet = !!st.down.water; G.went[(G.lay || 0) + ':' + (p.x / C | 0)] = 1;
  g.save(); g.globalAlpha = .86; g.beginPath(); g.moveTo(X - 5, 33); g.lineTo(X + W + 9, 33); g.lineTo(X + W + 9, 53.4); g.lineTo(X - 5, 53.4); g.closePath(); fs(g, 'rgba(18,12,42,.72)', 'rgba(170,150,220,.55)', .7);
  g.lineCap = 'butt'; for (const c of st.climbs) { g.lineWidth = .9; g.strokeStyle = c.k === 'ido' ? '#c8a070' : '#7cc060'; g.beginPath(); const i = c.k === 'ido' ? 1 : 0; g.moveTo(X + c.x * k, Y[i]); g.lineTo(X + c.x * k, Y[i + 1]); g.stroke(); }
  if (wet) for (const [a, b] of st.pits) { g.fillStyle = 'rgba(90,180,220,.7)'; g.fillRect(X + a * k, Y[1], Math.max(1.6, (b - a) * k), Y[2] - Y[1]); }
  ['up', 0, 'down'].forEach((n, i) => { const x0 = i === 1 ? 0 : L[i].x0, x1 = i === 1 ? st.w : L[i].x1; g.fillStyle = ['#8c7cc4', '#a88c74', wet ? '#4c90b4' : '#8070a4'][i]; g.fillRect(X + x0 * k, Y[i] - 1.1, (x1 - x0) * k, 2.2); g.fillStyle = ['#f0e4ff', '#ffe0a0', wet ? '#a8f0ff' : '#e0c8ff'][i]; for (let c = x0 / C | 0; c * C < x1; c++) if (G.went[n + ':' + c]) { const a = Math.max(x0, c * C), b = Math.min(x1, (c + 1) * C); g.fillRect(X + a * k, Y[i] - 1.1, (b - a) * k + .1, 2.2); } });
  if (!G.bonus && G.went[(G.lay || 0) + ':' + (doorX() / C | 0)]) { ell(g, X + doorX() * k, Y[G.lay === 'up' ? 0 : G.lay ? 2 : 1], 1.5, 1.5); fs(g, '#ffd040', '#3a1c14', .4); }
  const bx = X + (st.bossX + 150) * k; fude(g, [[bx, 43.4], [bx, 39], [bx, 35]], .9, '#fff4dc', 1, 1, 2); polyP(g, [[bx, 35], [bx + 6.4, 37], [bx, 39.2]]); fs(g, '#e83c3c', '#3a0c14', .4);
  const y = G.cy < 0 ? lerp(Y[1], Y[0], G.cy / LO.up) : lerp(Y[1], Y[2], G.cy / LO.down), q = 2.3 + Math.sin(G.t / 7) * .5; g.globalAlpha = 1; ell(g, X + p.x * k, y, q, q); fs(g, '#ffffff', '#d8303c', 1); g.restore();
}
