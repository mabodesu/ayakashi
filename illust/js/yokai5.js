// 空、地下、水の中の妖怪の動きと声。絵は hd14_yokai5.js。
// fly: 出る時の高さ(地上の時の y)。book: 図鑑で同じ頁に数える妖怪
FOES.chochin.fly = 74;
FOES.itsumade = {
  // 以津真天: 高い所から「いつまで」と鳴き、弧を描いて飛びかかる。通り過ぎた後が斬りどき
  hp: 4, score: 400, air: true, fly: 60, box: e => ({ x: e.x - 15, y: e.y - 13, w: 30, h: 26 }), touch: e => e.s === 2 ? [{ x: e.x - 11, y: e.y - 9, w: 22, h: 18 }] : [],
  step(e, dx, on, p) {
    const o = layOff(), go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.soft = e.s === 3;
    if (!e.s) { e.dir = Math.sign(dx) || 1; const want = clamp(p.x + (e.x > p.x ? 112 : -112), G.cam + 30, G.cam + VW - 30), ty = clamp(p.y - 84, 44 + o, 112 + o) + Math.sin(e.t / 20) * 7; e.vx = clamp((want - e.x) * .02, -1.7, 1.7); e.x += e.vx; e.y += (ty - e.y) * .04; if (on && e.cd <= 0 && Math.abs(dx) < 170) go(1); }
    else if (e.s === 1) { e.y -= .35; e.dir = Math.sign(dx) || 1; if (e.k === 4) fx('msg', e.x, e.y - 34, { s: 'いつまで', vy: -.25, life: 44, size: 22 }); if (e.k > 40) { go(2); e.x0 = e.x; e.y0 = e.y; e.tx = clamp(dx, -150, 150); e.ty = clamp(p.y - 16, e.y + 20, RY() - 14); } }
    else if (e.s === 2) { const u = e.k / 62; e.x = e.x0 + e.tx * 2 * u; e.y = e.y0 + (e.ty - e.y0) * Math.sin(u * Math.PI); e.dir = Math.sign(e.tx) || 1; if (u >= 1) go(3); }
    else { e.y += .5; if (e.k > 46) { go(0); e.cd = 80 + R0() * 60; } }
  }, draw() {}
};
FOES.akaname = {
  // 垢嘗: 床を這い、ためた後に長い舌をのばす。舌を引っこめた後は、しばらく動けない
  hp: 4, score: 350, box: e => ({ x: e.x - 12, y: e.y - 33, w: 24, h: 33 }), len(e) { return e.s !== 2 ? 0 : e.k < 8 ? e.k / 8 * 78 : e.k < 18 ? 78 : Math.max(0, 78 * (1 - (e.k - 18) / 12)); },
  touch(e) { const L = [{ x: e.x - 8, y: e.y - 26, w: 16, h: 26 }], n = this.len(e); if (n > 4) L.push({ x: e.dir > 0 ? e.x + 8 : e.x - 8 - n, y: e.y - 23, w: n, h: 8 }); return L; },
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.soft = e.s === 3;
    if (!e.s) { e.dir = Math.sign(dx) || 1; const nx = e.x + e.dir * (on ? .85 : 1.2); if (Math.abs(dx) > 30 && (!inPit(nx + e.dir * 9) || !on)) e.x = nx; if (on && e.on && e.cd <= 0 && Math.abs(dx) < 92) go(1); }
    else if (e.s === 1) { if (e.k > 32) go(2); } else if (e.s === 2) { if (e.k > 30) go(3); } else if (e.k > 44) { go(0); e.cd = 60 + R0() * 50; } grav(e);
  }, draw() {}
};
FOES.kurage = {
  // 海月の火の玉: ふわふわ寄ってきて、強く光った後に、まわりへしびれる輪を広げる
  hp: 2, score: 250, air: true, fly: 100, R: 27, box: e => ({ x: e.x - 11, y: e.y - 12, w: 22, h: 26 }), touch(e) { const r = e.s === 2 ? this.R * Math.min(1, e.k / 8) : 7; return [{ x: e.x - r, y: e.y - r, w: r * 2, h: r * 2 }]; },
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }, dy = p.y - 18 - e.y, L = !G.room && G.lay === 'down' ? RY() - 118 : 40 + layOff(); e.k = (e.k || 0) + 1;
    if (!e.s) { e.dir = Math.sign(dx) || 1; e.x += clamp(dx * .012, -.62, .62); e.y += clamp(dy * .012, -.42, .42) + Math.sin(e.t / 17) * .5; if (on && e.cd <= 0 && Math.hypot(dx, dy) < 62) go(1); } else if (e.s === 1) { if (e.k > 38) go(2); } else if (e.k > 22) { go(0); e.cd = 90 + R0() * 50; }
    e.y = clamp(e.y, L, RY() - 14);
  }, draw() {}
};
FOES.oyogi = {
  // 泳ぐ河童: 横に回って息をため、まっすぐ突っこむ
  hp: 4, score: 350, air: true, fly: 100, book: 'kappa', box: e => ({ x: e.x - 17, y: e.y - 11, w: 34, h: 22 }),
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.soft = e.s === 3;
    if (!e.s) { e.dir = Math.sign(dx) || 1; const want = clamp(p.x + (e.x > p.x ? 100 : -100), G.cam + 26, G.cam + VW - 26); e.x += clamp((want - e.x) * .02, -1.3, 1.3); e.y += clamp((p.y - 16 - e.y) * .03, -.8, .8) + Math.sin(e.t / 15) * .3; if (on && e.cd <= 0 && Math.abs(p.y - 16 - e.y) < 26) go(1); }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; e.x -= e.dir * .3; if (e.k > 30) go(2); } else if (e.s === 2) { e.x += e.dir * 3; if (e.k > 48 || e.x < G.cam + 14 && e.dir < 0 || e.x > G.cam + VW - 14 && e.dir > 0) go(3); } else if (e.k > 46) { go(0); e.cd = 60 + R0() * 50; }
    e.y = clamp(e.y, RY() - 112, RY() - 12);
  }, draw() {}
};
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a), V = (...a) => Snd.vox(...a), r = (a, b) => a + Math.random() * (b - a), bub = (n, v = .4) => { for (let i = 0; i < n; i++) { const f = r(500, 1100); T(f, f * 1.7, .06, 'sine', v, i * .05); } };
  Object.assign(CRY, {
    noboru: () => { N(.05, r(1400, 2200), 900, .5, 0, 2); T(r(300, 380), 260, .05, 'triangle', .4); }, ido: () => { T(900, 180, .5, 'sine', .35); N(.5, 2200, 400, .5, 0, .8); [0, .16, .3].forEach((t, i) => T(620 - i * 120, 560 - i * 120, .08, 'triangle', .4, t)); }, fusuma: () => { N(.28, 900, 2600, .8, 0, .9); T(520, 440, .07, 'triangle', .7, .26); T(1400, 1200, .03, 'square', .12, .26); },
    itsumadeIn: () => { for (const t of [0, .13, .26]) N(.09, 1200, 500, .6, t, 1); }, itsumadeAct: () => { V([430, 620, 560], .16, { vw: 'iu', v: .5 }); V([560, 600, 540], .17, { vw: 'ua', at: .17, v: .5 }); V([640, 820, 520, 330], .42, { vw: 'ae', at: .34, v: .55, vib: [9, 34], rough: 27 }); }, itsumadeDive: () => { N(.4, 700, 3200, .8, 0, .8); V([900, 700, 420], .3, { vw: 'e', v: .3, rough: 40 }); }, itsumadeHit: () => V([880, 560], .12, { vw: 'e', v: .5, rough: 40 }), itsumadeDie: () => { V([760, 980, 380, 210], .6, { vw: 'eo', v: .5, vib: [12, 50], rough: 30 }); },
    akanameIn: () => { V([300, 250], .2, { vw: 'n', v: .4, rough: 18 }); N(.1, 1800, 700, .5, .1, 2); }, akanameStep: () => N(.04, r(900, 1400), 600, .4, 0, 2), akanameAct: () => { for (const t of [0, .1, .2]) { T(520, 900, .06, 'sine', .4, t); N(.05, 1500, 2600, .5, t, 2); } }, akanameGo: () => { V([360, 760, 500], .3, { vw: 'ea', v: .5, rough: 22 }); N(.16, 700, 3000, .8, 0, 1); }, akanameHit: () => V([500, 330], .13, { vw: 'e', v: .5, rough: 30 }), akanameDie: () => { V([520, 420, 180], .5, { vw: 'ao', v: .5, rough: 16 }); bub(3); },
    kurageIn: () => { T(660, 990, .3, 'sine', .3); T(990, 1320, .3, 'sine', .2, .1); }, kurageAct: () => { for (let i = 0; i < 5; i++) T(700 + i * 130, 760 + i * 130, .08, 'triangle', .3, i * .1); }, kurageGo: () => { N(.25, 5200, 2400, .8, 0, 3); for (let i = 0; i < 5; i++) T(r(1400, 2600), r(800, 1400), .04, 'square', .16, i * .04); }, kurageHit: () => bub(2, .5), kurageDie: () => { T(1200, 300, .35, 'sine', .4); bub(5, .4); },
    oyogiIn: () => { bub(4); V([400, 480], .14, { vw: 'e', v: .3, at: .1 }); }, oyogiAct: () => { V([300, 420, 520], .4, { vw: 'ue', v: .4, rough: 24 }); }, oyogiGo: () => { N(.5, 500, 1900, .9, 0, .8); bub(5); }, oyogiHit: () => V([560, 400], .12, { vw: 'e', v: .5, rough: 26 }), oyogiDie: () => { V([600, 520, 260], .4, { vw: 'eu', v: .5, rough: 20 }); bub(6); }
  });
  for (const k of ['noboru', 'ido', 'fusuma']) LV[k] = 1; for (const k of ['itsumade', 'akaname', 'kurage', 'oyogi']) for (const n of ['In', 'Act', 'Dive', 'Go', 'Step', 'Hit', 'Die']) LV[k + n] = n === 'Step' ? .8 : 1.2;
  Object.assign(VSTEP, {
    itsumade(e) { if (came(e, 1)) cry('itsumadeAct', e.x); if (came(e, 2)) cry('itsumadeDive', e.x); }, akaname(e) { if (!e.s && e.t % 22 === 0) cry('akanameStep', e.x); if (came(e, 1)) cry('akanameAct', e.x); if (came(e, 2)) cry('akanameGo', e.x); },
    kurage(e) { if (came(e, 1)) cry('kurageAct', e.x); if (came(e, 2)) cry('kurageGo', e.x); }, oyogi(e) { if (came(e, 1)) cry('oyogiAct', e.x); if (came(e, 2)) cry('oyogiGo', e.x); }
  });
}
