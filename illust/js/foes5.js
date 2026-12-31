// 芝居町、稲荷の杜、蔵の町の妖怪: 化け狐、一反木綿、塗壁、ろくろ首。絵は hd20_yokai6.js
FOES.kitsune = {
  // 化け狐: 間をとって狐火を三つ放つ。斬られると、煙になって反対側へ回る。放った後が斬りどき
  hp: 6, score: 500, box: e => e.s === 3 ? { x: e.x - 2, y: e.y + 300, w: 4, h: 4 } : { x: e.x - 12, y: e.y - 40, w: 24, h: 40 },
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.soft = e.s === 2;
    if (!e.s) { e.dir = Math.sign(dx) || 1; const a = Math.abs(dx), d = !on || a > 130 ? e.dir : a < 76 ? -e.dir : 0, nx = clamp(e.x + d * 1.15, G.cam - 30, G.cam + VW + 40); e.run = d; if (d && (!inPit(nx + d * 9) || !on)) e.x = nx; if (on && e.on && e.cd <= 0 && a < 210) go(1); }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; if (e.k > 44) { for (let i = 0; i < 3; i++) G.es.push({ k: 'kitsunebi', cut: 1, x: e.x + e.dir * 10, y: e.y - 34 - i * 7, vx: e.dir * (1.1 + i * .3), vy: -1.2 + i * .55, t: -i * 7 }); go(2); } }
    else if (e.s === 2) { if (e.k > 62) { go(0); e.cd = 60 + R0() * 50; } }
    else if (e.k > 34) { go(0); e.cd = 46; boom(e.x, e.y - 18, .6); }
    if (e.s < 3 && e.flash === 4 && e.hp > 0 && !e.used && on) { e.used = 1; boom(e.x, e.y - 18, .8); const to = clamp(p.x + (e.x > p.x ? -96 : 96), G.cam + 24, G.cam + VW - 24); if (!inPit(to)) e.x = to; go(3); }
    grav(e);
  }, touch: e => e.s === 3 ? [] : [{ x: e.x - 8, y: e.y - 32, w: 16, h: 30 }], draw() {}
};
SPOUT.kitsunebi = (s, pb) => { const p = G.pl; if (s.t < 0) { s.x -= s.vx; s.y -= s.vy; return true; } if (s.t < 90) { const dx = p.x - s.x, dy = p.y - 18 - s.y, d = Math.hypot(dx, dy) || 1; s.vx += dx / d * .035; s.vy += dy / d * .045; const v = Math.hypot(s.vx, s.vy); if (v > 1.7) { s.vx *= 1.7 / v; s.vy *= 1.7 / v; } } if (hitBox(pb, { x: s.x - 5, y: s.y - 5, w: 10, h: 10 }) && p.inv <= 0 && !p.dead) { hurt(); return false; } if (s.t > 170) { fx('wisp', s.x, s.y, { life: 24, vy: -.5 }); return false; } return s.x > G.cam - 30 && s.x < G.cam + VW + 30 && s.y < RY() + 6; };
FOES.ittan = {
  // 一反木綿: ひらひら漂い、狙いを付けると、まっすぐ横へ飛び抜ける
  hp: 3, score: 350, air: true, fly: 66, box: e => ({ x: e.x - 20, y: e.y - 8, w: 40, h: 18 }), touch: e => e.s === 2 ? [{ x: e.x - 18, y: e.y - 5, w: 36, h: 12 }] : [],
  step(e, dx, on, p) {
    const o = layOff(), go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.soft = e.s === 3;
    if (!e.s) { e.dir = Math.sign(dx) || 1; const want = clamp(p.x + (e.x > p.x ? 130 : -130), G.cam + 26, G.cam + VW - 26), ty = clamp(p.y - 78, 44 + o, 112 + o) + Math.sin(e.t / 26) * 14; e.x += clamp((want - e.x) * .02, -1.5, 1.5) + Math.sin(e.t / 19) * .5; e.y += (ty - e.y) * .04; if (on && e.cd <= 0 && Math.abs(dx) > 60) go(1); }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; e.y += (clamp(p.y - 16, 40 + o, RY() - 12) - e.y) * .09; e.x -= e.dir * .35; if (e.k > 46) go(2); }
    else if (e.s === 2) { e.x += e.dir * 3.5; e.y += Math.sin(e.k / 5) * .9; if (e.k > 74 || (e.dir > 0 ? e.x > G.cam + VW - 12 : e.x < G.cam + 12)) go(3); }
    else { e.y -= .4; if (e.k > 54) { go(0); e.cd = 60 + R0() * 60; } }
  }, draw() {}
};
FOES.nuri = {
  // 塗壁: 行く手をふさぐ、大きな壁。上を打っても通らない。しゃがんで足もとを払うとよく効く。前に倒れてくる
  hp: 18, score: 800, heavy: true, low: true, box: e => e.s === 3 ? { x: e.dir > 0 ? e.x - 8 : e.x - 50, y: e.y - 17, w: 58, h: 17 } : { x: e.x - 17, y: e.y - 62, w: 34, h: 62 },
  touch: e => e.s === 2 && e.k > 6 ? [{ x: e.dir > 0 ? e.x : e.x - 50, y: e.y - 30, w: 50, h: 28 }] : e.s === 3 ? [] : [{ x: e.x - 12, y: e.y - 56, w: 24, h: 54 }],
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.guard = e.s < 3; e.soft = e.s === 3; if (!e.s && (e.k === 1 || e.k > 70)) { e.dir = Math.sign(dx) || 1; e.k = 2; }
    if (!e.s) { const nx = e.x + e.dir * (on ? .38 : 1.1); if ((!on || Math.abs(dx) > 40) && (!inPit(nx + e.dir * 18) || !on)) e.x = nx; if (on && e.on && e.cd <= 0 && dx * e.dir > 0 && Math.abs(dx) < 62) go(1); }
    else if (e.s === 1) { if (e.k > 48) go(2); } else if (e.s === 2) { if (e.k > 15) { go(3); G.shake = Math.max(G.shake, 8); Snd.play('slam'); for (let i = 0; i < 5; i++) fx('dust', e.x + e.dir * i * 11, e.y, { life: 18 }); } }
    else if (e.s === 3) { if (e.k > 82) go(4); } else if (e.k > 28) { go(0); e.cd = 90 + R0() * 50; } grav(e);
  }, draw() {}
};
FOES.rokuro = {
  // ろくろ首: 三味線を抱えて座り、首だけがするすると伸びてくる。伸びた後は、首が絡まって動けない
  hp: 5, score: 450, box: e => ({ x: e.x - 13, y: e.y - 36, w: 26, h: 36 }), len: e => e.s !== 2 ? 0 : e.k < 24 ? ease_(e.k / 24) : e.k < 40 ? 1 : Math.max(0, 1 - (e.k - 40) / 26),
  head(e) { const q = this.len(e), x0 = e.x + e.dir * 3, y0 = e.y - 44 - (e.s === 1 ? Math.min(e.k, 30) * .5 : 0); return q ? [x0 + (e.tx - x0) * q, y0 + (e.ty - y0) * q - Math.sin(q * Math.PI) * 26] : [x0, y0]; },
  touch(e) { const L = [{ x: e.x - 9, y: e.y - 28, w: 18, h: 28 }]; if (e.s === 2 && e.k < 42) { const [x, y] = this.head(e); L.push({ x: x - 7, y: y - 7, w: 14, h: 14 }); } return L; },
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.soft = e.s >= 2;
    if (!e.s) { e.dir = Math.sign(dx) || 1; const nx = e.x + e.dir * (on ? .4 : 1.1); if ((!on || Math.abs(dx) > 90) && (!inPit(nx + e.dir * 10) || !on)) e.x = nx; if (on && e.on && e.cd <= 0 && Math.abs(dx) < 150) go(1); }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; if (e.k > 40) { go(2); e.tx = e.x + clamp(dx, -140, 140); e.ty = clamp(p.y - 18, e.y - 120, e.y - 8); } } else if (e.s === 2) { if (e.k > 66) go(3); } else if (e.k > 50) { go(0); e.cd = 70 + R0() * 50; } grav(e);
  }, draw() {}
};
const ease_ = t => t * t * (3 - 2 * t);
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a), V = (...a) => Snd.vox(...a);
  const pin = (f, t, v = .5) => { T(f, f * .985, .3, 'triangle', v, t); T(f * 2, f * 1.97, .12, 'square', v * .16, t); N(.02, 3000, 1800, v * .7, t, 2); };
  Object.assign(CRY, {
    kitsuneIn: () => { V([620, 900], .1, { vw: 'o', v: .5 }); V([680, 960, 700], .16, { vw: 'on', at: .14, v: .5 }); }, kitsuneAct: () => { for (let i = 0; i < 3; i++) { N(.2, 500, 2400, .5, i * .14, 1.4); T(520 + i * 120, 880 + i * 120, .18, 'sine', .3, i * .14); } }, kitsuneGo: () => V([760, 1080, 640], .22, { vw: 'oa', v: .5 }), kitsuneHit: () => V([1040, 700], .12, { vw: 'a', v: .5, rough: 30 }), kitsuneDie: () => { V([980, 1240, 420], .55, { vw: 'oa', v: .5, vib: [10, 40] }); N(.3, 2400, 500, .5, .1, .8); },
    ittanIn: () => { N(.12, 900, 2600, .6, 0, 1); N(.14, 2400, 800, .5, .13, 1); }, ittanAct: () => { for (let i = 0; i < 5; i++) N(.06, 1200 + i * 200, 2600, .5, i * .11, 1); V([300, 420], .4, { vw: 'u', v: .25 }); }, ittanGo: () => { N(.42, 500, 3600, .9, 0, .7); }, ittanHit: () => N(.09, 3200, 1400, .8, 0, 1), ittanDie: () => { N(.4, 3600, 500, .8, 0, .7); V([520, 640, 240], .45, { vw: 'eu', v: .4, vib: [14, 40] }); },
    nuriIn: () => { V([420, 380, 340], .5, { vw: 'nu', v: .5, rough: 14 }); N(.3, 700, 300, .6, 0, 1); }, nuriStep: () => { N(.09, 600, 260, .8, 0, 1); T(150, 90, .1, 'sine', .6); T(460, 330, .05, 'triangle', .3); }, nuriAct: () => { V([360, 440, 520], .7, { vw: 'ua', v: .5, rough: 18 }); for (let i = 0; i < 5; i++) N(.04, 1800, 700, .4, i * .1, 2); }, nuriHit: () => { N(.07, 1500, 500, .8, 0, 1.4); V([420, 360], .1, { vw: 'n', v: .3 }); }, nuriDie: () => { V([460, 520, 200], .8, { vw: 'ou', v: .5, rough: 12 }); for (let i = 0; i < 8; i++) N(.08, 900 - i * 60, 300, .7, i * .07, 1); },
    rokuroIn: () => { pin(440, 0); pin(587, .16); pin(554, .32); }, rokuroIdle: () => { pin([392, 440, 523][Math.random() * 3 | 0], 0, .4); pin(440, .18, .3); }, rokuroAct: () => { V([500, 640, 820], .6, { vw: 'uo', v: .45, vib: [7, 18] }); }, rokuroGo: () => { V([820, 960, 700], .4, { vw: 'ae', v: .5, vib: [16, 50] }); T(400, 1100, .3, 'sine', .25); }, rokuroHit: () => { V([880, 640], .12, { vw: 'a', v: .5 }); pin(330, 0, .3); }, rokuroDie: () => { V([900, 1100, 380], .6, { vw: 'ae', v: .5, vib: [9, 40] }); [660, 523, 392].forEach((f, i) => pin(f, .1 + i * .1, .5)); }
  });
  for (const k of ['kitsune', 'ittan', 'nuri', 'rokuro']) for (const n of ['In', 'Act', 'Go', 'Step', 'Idle', 'Hit', 'Die']) if (CRY[k + n]) LV[k + n] = n === 'Step' || n === 'Idle' ? .8 : 1.2;
  const both = n => e => { if (came(e, 1)) cry(n + 'Act', e.x); if (came(e, 2)) cry(n + 'Go', e.x); }; Object.assign(VSTEP, { kitsune: both('kitsune'), ittan: both('ittan'), nuri(e) { if (came(e, 1)) cry('nuriAct', e.x); if (!e.s && e.t % 46 === 0) cry('nuriStep', e.x); }, rokuro(e) { both('rokuro')(e); if (!e.s && e.t % 130 === 60) cry('rokuroIdle', e.x); } });
}
{
  const at = id => ZUKAN.findIndex(z => z.id === id); // 第一幕の並びに入れる
  ZUKAN.splice(at('oboro'), 0, { id: 'rokuro', n: 'ろくろ首', y: 'ろくろくび', w: '芝居町の地上、空、奈落', t: '寝ている間に、首がするすると伸びる。江戸の随筆にいくつも話が残り、文化七年には、江戸の見世物に首の長い男が出たという。' },
    { id: 'kitsune', n: '化け狐', y: 'ばけぎつね', w: '稲荷の杜の、すべての道', t: '大晦日の夜、関東の狐が王子の榎の下に集まり、衣装をととのえて稲荷へ参るといわれた。その狐火の列を、歌川広重が絵に描いている。' },
    { id: 'ittan', n: '一反木綿', y: 'いったんもめん', w: '大橋から先の空', t: '鹿児島の肝付の言い伝え。夕暮れに白い布がひらひら飛んできて、首に巻きつくという。刀で切ると消え、手に血が残ったという話もある。' },
    { id: 'nuri', n: '塗壁', y: 'ぬりかべ', w: '蔵の町の、すべての道', t: '福岡の遠賀の海辺で、夜道の行く先が急に壁になり、進めなくなる。上を打っても何もないが、棒で下を払うと消えるという。' });
  Object.assign(ZC, { x: 13, w: 59.6, n: 6 });
}
