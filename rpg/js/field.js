// 町を歩く画面。Scene の画布を借りて描き、歩き、話しかけ、出入り、うろつく妖怪との出会いを受け持つ
// 場所の中身(絵、人、出入り口)は、章のファイル(sho1.js など)が渡す
const Field = (() => {
  const { $, el, app, snd, layout } = RPG, CHW = 320, LANE = [GY + 5, GY + 25]; // 奥と手前、歩ける幅
  const keys = {}, hero = { x: 60, y: GY + 14, dir: 1, go: null, leg: 'idle', an: 0 };
  let A = null, cam = 0, view = { w: VW, h: VH }, T = 0, near = null, held = false, safe = 0, chunks = new Map(), stepN = 0, shown = '';
  const tomo = { x: 0, y: 0, dir: 1, leg: 'idle', an: 0, id: 'tomo', h: 46, acts: () => api.tomo.acts() }; // 後ろをついてくる道づれ。api.tomo は { k: () => 猫の名かnull, acts }
  let ato = []; // 歩いたあと。四匹で歩く時は、ほかの三匹がここをたどる
  const busy = () => Talk.busy() || !A || api.stop;

  // 空と遠くの町。場所を移っても使い回す
  const sky = () => { const k = A.back || 'machi'; return backs[k] ||= BACK[k](); }, backs = {}, BACK = { imakyo: () => ({ s: hiruSora17(), f: kyomachi25(0), m: kyomachi25(1), fy: -4, my: 0 }), oinosaka: () => ({ s: tsukinashi17(), f: iroE(akiYama(), 'rgba(48,52,92,.75)'), m: iroE(moriT(), 'rgba(30,32,66,.85)'), fy: -4, my: 0 }), mirai: () => ({ s: tsukinashi17(), f: biru24(0), m: biru24(1), fy: -4, my: 0 }), samui: () => ({ s: samuiSora(), f: iroE(akiYama(), 'rgba(112,130,160,.72)'), m: iroE(moriT(), 'rgba(96,118,138,.62)', 1), fy: 46, my: 52 }), machi: () => ({ s: hsky(), f: hfar(), m: hmid(), fy: 4, my: 0 }), yama: () => ({ s: hsky2(), f: hfar2(), m: moriT(), fy: 22, my: 52 }), umiasa: () => ({ s: yoakeSora(), f: hfar2(), m: umiasaT(), fy: 6, my: 0 }), kawabe: () => ({ s: yoakeSora(), f: iroE(akiYama(), 'rgba(70,124,128,.62)'), m: umiasaT(), fy: 30, my: 0 }), umi: () => ({ s: hsky2(), f: hfar2(), m: umiT(), fy: 6, my: 0 }), aki: () => ({ s: akiSora(), f: akiYama(), m: akiMori(), fy: 46, my: 52 }), yamahiru: () => ({ s: hiruSora17(), f: iroE(akiYama(), 'rgba(112,160,178,.7)'), m: iroE(moriT(), 'rgba(88,138,118,.66)', 1), fy: 46, my: 52 }), yamayoru: () => ({ s: tsukinashi17(), f: iroE(akiYama(), 'rgba(44,40,92,.82)'), m: iroE(moriT(), 'rgba(28,28,66,.8)', 1), fy: 46, my: 52 }), hiru: () => ({ s: hiruSora17(), f: iroE(hfar(), 'rgba(132,172,206,.66)'), m: iroE(hmid(), 'rgba(122,126,170,.62)'), fy: 4, my: 0 }), tsukinashi: () => ({ s: tsukinashi17(), f: hfar(), m: hmid(), fy: 4, my: 0 }), yoake: () => ({ s: yoakeSora(), f: hfar(), m: hmid(), fy: 4, my: 0 }), hideri: () => ({ s: hideriSora(), f: iroE(akiYama(), 'rgba(206,150,108,.72)'), m: iroE(moriT(), 'rgba(176,124,76,.66)', 1), fy: 46, my: 52 }), kogane: () => ({ s: koganeSora(), f: iroE(akiYama(), 'rgba(176,186,140,.72)'), m: iroE(moriT(), 'rgba(224,164,60,.66)', 1), fy: 46, my: 52 }), hare: () => ({ s: yoakeSora(), f: iroE(akiYama(), 'rgba(132,112,168,.7)'), m: iroE(moriT(), 'rgba(92,104,140,.6)', 1), fy: 46, my: 52 }) };
  // 場所の絵は、横 CHW ずつ描いて持つ。見えている所と、その隣だけ
  function chunk(k) { let c = chunks.get(k); if (c) return c; const x0 = k * CHW; c = hs(CHW + 1, VH, g => { g.translate(-x0, 0); g.beginPath(); g.rect(x0, 0, CHW + 1, VH); g.clip(); A.paint(g, x0, x0 + CHW + 1); }, Math.min(HA, 4)); chunks.set(k, c); return c; }
  const drop = () => { for (const c of chunks.values()) c.c.width = c.c.height = 0; chunks.clear(); };

  function enter(a, x, dir = 1) { drop(); A = a; A.npcs ||= []; A.things ||= []; A.foes ||= []; Object.assign(hero, { x, y: GY + 14, dir, go: null, leg: 'idle' }); near = null; ato = []; for (let i = 0; i < 70; i++) ato.push([x - dir * i * 1.75, GY + 14 - Math.min(5, i * .1), dir]); Object.assign(tomo, { x: x - dir * 31, y: GY + 11, dir }); safe = 60; cam = clamp(x - view.w / 2, 0, Math.max(0, A.w - view.w)); for (const f of A.foes) Object.assign(f, { x: f.x0, y: GY + 16, dir: -1, t: Math.random() * 99 | 0, out: false }); $('#place').textContent = a.name; api.acts(true); }
  const see = o => !o.when || o.when();
  const spots = () => [...A.npcs.filter(see), ...A.things.filter(see)];
  // 近くの人や物に合わせて、下に行動のボタンを出す
  function acts(force) {
    const L = near && !busy() ? near.acts() : [], k = near ? near.id + L.map(a => a.n).join() : ''; if (!force && k === shown) return; shown = k; const B = $('#acts'); B.textContent = '';
    for (const a of L) { const b = el('button', 'act' + (a.duel ? ' duel' : ''), a.n); b.type = 'button'; b.tabIndex = -1; b.onclick = () => run(a); B.append(b); }
  }
  async function run(a) { if (busy()) return; snd('pick'); hero.go = null; hero.leg = 'idle'; held = false; const n = near; if (n && n.k) { hero.dir = n.x > hero.x ? 1 : -1; n.look = -hero.dir; } Talk.hold(); acts(true); try { await a.fn(); } finally { Talk.free(); for (const k in keys) keys[k] = false; acts(true); } }

  function tick(t) {
    T = t; if (!A) return; if (safe > 0 && !busy()) safe--; for (const n of A.npcs) if (n.walk && !busy()) { n.t = (n.t || 0) + 1; const u = Math.sin(n.t / 150); n.dx = u * n.walk; n.leg = Math.abs(Math.cos(n.t / 150)) > .25 ? 'run' : 'idle'; n.look = Math.cos(n.t / 150) > 0 ? 1 : -1; } else if (n.walk) n.leg = 'idle';
    if (busy()) { hero.leg = api.pose || 'idle'; return; }
    let vx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), vy = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0); if (vx || vy) hero.go = null;
    if (hero.go) { const dx = hero.go.x - hero.x, dy = hero.go.y - hero.y; if (Math.abs(dx) > 2) vx = Math.sign(dx) * Math.min(1, Math.abs(dx) / 2); if (Math.abs(dy) > 1) vy = Math.sign(dy); if (!vx && !vy) { const g = hero.go; if (!held) hero.go = null; if (g.spot && near === g.spot) { const a = near.acts()[0]; hero.go = null; if (a) { run(a); return; } } } }
    hero.x = clamp(hero.x + vx * 1.75, 10, A.w - 10); hero.y = clamp(hero.y + vy * .7, ...LANE); if (vx) hero.dir = vx > 0 ? 1 : -1; hero.leg = vx || vy ? 'run' : 'idle'; if (hero.leg === 'run') { hero.an += .32; if (++stepN % 17 === 0) try { Snd.noise(.05, 300, 140, .1); } catch (e) { } }
    if (A.wall) hero.x = Math.min(hero.x, A.wall()); if (api.retsu.length && (!ato.length || Math.hypot(ato[0][0] - hero.x, ato[0][1] - hero.y) > .6)) { ato.unshift([hero.x, hero.y, hero.dir]); if (ato.length > 80) ato.pop(); }
    if (api.tomo && api.tomo.k()) { const gx = hero.x - hero.dir * 31 - tomo.x, dy = hero.y - 2 - tomo.y, run = Math.abs(gx) > (tomo.leg === 'run' ? 3 : 16); tomo.leg = run ? 'run' : 'idle'; if (run) { tomo.x += Math.sign(gx) * Math.min(Math.abs(gx), 1.95); tomo.dir = Math.sign(gx); tomo.an += .32; } else tomo.dir = hero.x > tomo.x ? 1 : -1; tomo.y += clamp(dy, -.6, .6); }
    // 端まで歩くと、隣の場所へ
    if (vx < 0 && hero.x <= 11 && A.left) { edge(A.left); return; } if (vx > 0 && hero.x >= A.w - 11 && A.right) { edge(A.right); return; }
    let b = null, bd = 30; for (const s of spots()) { const d = Math.abs(s.x + (s.dx || 0) - hero.x) + Math.abs((s.y || GY + 8) - hero.y) * .3; if (d < bd) { bd = d; b = s; } } near = b || (api.tomo && api.tomo.k() && hero.leg === 'idle' ? tomo : null); acts();
    for (const f of A.foes) { if (f.out) continue; f.t++; const dx = hero.x - f.x, dy = hero.y - f.y, on = Math.abs(dx) < 84 && !safe, v = on ? 1.12 : .45; if (on && !f.saw) { f.saw = 40; snd('pop'); } if (f.saw) f.saw--; if (on) { f.dir = Math.sign(dx) || 1; f.x += f.dir * v; f.y += Math.sign(dy) * .3; } else { f.saw = 0; f.x += f.dir * v; if (f.x < f.x0 - f.r) f.dir = 1; if (f.x > f.x0 + f.r) f.dir = -1; }
      if (!safe && Math.abs(dx) < 15 && Math.abs(dy) < 9) { hit(f); return; } }
  }
  async function edge(fn) { api.stop = true; hero.leg = 'idle'; hero.go = null; held = false; acts(true); try { await fn(); } finally { api.stop = false; for (const k in keys) keys[k] = false; acts(true); } }
  const hit = f => edge(async () => { Scene.flash(1); snd('taiko'); const r = await A.fight(f); if (r === 'win') f.out = true; safe = 110; });

  function draw(g, v, t) {
    view = v; if (!A) return; const k = v.w / 2, to = clamp(hero.x - k, 0, Math.max(0, A.w - v.w)); cam += (to - cam) * (Math.abs(to - cam) > 300 ? 1 : .14); G.cam = cam; const ox = A.w < v.w ? (v.w - A.w) / 2 : 0;
    if (A.sky !== false) { const s = sky(); di(g, s.s, Math.min(0, v.w - VW), 0); g.save(); g.globalAlpha = .55; for (const [i, y, u] of [[0, 26, .05], [1, 48, .08]]) di(g, hcloud(i), (t * u + i * 210 - cam * .03 + 9999 * (VW + 200)) % (VW + 200) - 195, y); g.restore(); const tile = (im, u, y) => { const o = cam * u % im.w; for (let x = -o; x < v.w; x += im.w) di(g, im, x, y); }; tile(s.f, .12, s.fy); tile(s.m, .35, s.my); }
    else { g.fillStyle = '#0c0814'; g.fillRect(0, 0, v.w, VH); }
    g.save(); g.translate(ox - cam, 0); for (let c = Math.floor(cam / CHW); c * CHW < cam + v.w && c * CHW < A.w; c++) di(g, chunk(c), c * CHW, 0); if (A.live) A.live(g, t, cam);
    const L = []; for (const n of A.npcs) if (see(n)) L.push([n.y || GY + 8, () => man(g, n, t)]); for (const f of A.foes) if (!f.out) L.push([f.y, () => foe(g, f, t)]); for (const o of A.things) if (o.draw && see(o)) L.push([o.y || GY + 3, () => { g.save(); g.translate(o.x, o.y || GY + 3); o.draw(g, t); g.restore(); }]);
    if (api.tomo && api.tomo.k()) { const m = api.tomo.k(); L.push([tomo.y, () => man(g, { ...tomo, k: m, look: tomo.dir }, t)]); if (api.tomo.draw) api.tomo.draw(g, L, tomo, t); }
    api.retsu.forEach((w, i) => { const [x, y, dir] = ato[Math.min(ato.length - 1, 16 + (api.tomo && api.tomo.k() ? 18 : 0) + i * 16)] || [hero.x, hero.y, 1], yy = y - 1 - i; L.push([yy, () => { sh(g, x, yy); g.save(); g.translate(x, yy); g.scale(dir * 1.12, 1.12); drawCatHD(g, { leg: hero.leg, anim: (hero.an + i * 2.3) % 8, arm: 'none', at: 0, t: t + i * 31, who: w, flip: dir < 0, key: 'retsu' + w }); g.restore(); }]); });
    L.push([hero.y, () => { if (safe > 0 && safe < 100 && (t >> 2) % 2 && A.foes.length) g.globalAlpha = .55; sh(g, hero.x, hero.y); g.save(); g.translate(hero.x, hero.y); g.scale(hero.dir * 1.12, 1.12); drawCatHD(g, { leg: hero.leg, anim: hero.an % 8, arm: api.arm || 'none', at: api.at || 0, t, who: api.who, flip: hero.dir < 0, key: 'hero' }); g.restore(); g.globalAlpha = 1; }]);
    L.sort((a, b) => a[0] - b[0]).forEach(x => x[1]()); if (A.front) A.front(g, t, cam);
    if (near && !busy()) { const x = near.x + (near.dx || 0), y = (near.y || GY + 8) - (near.h || 46) + Math.sin(t / 12) * 1.5; if (near.label) ht(g, near.label, x, y - 12, { a: .5, size: 11, c: '#ffe9b0' }); polyP(g, [[x, y + 6], [x - 4, y + 1], [x + 4, y + 1]]); fs(g, '#ffd060', '#2a1020', .9); }
    if (hero.go && !hero.go.spot && !held && !busy()) { ell(g, hero.go.x, hero.go.y, 7 + Math.sin(t / 6), 2.2); fs(g, null, 'rgba(255,230,160,.8)', 1); } g.restore();
    if (A.tone) { g.fillStyle = A.tone; g.fillRect(0, 0, v.w, VH); } if (api.over) { g.save(); api.over(g, v, t); g.restore(); }
  }
  const sh = (g, x, y, w = 13) => { g.fillStyle = 'rgba(10,6,30,.4)'; ell(g, x, y + .5, w, w * .2); g.fill(); };
  function man(g, n, t) { const x = n.x + (n.dx || 0), y = n.y || GY + 8; if (x < cam - 30 || x > cam + view.w + 30) return; sh(g, x, y); g.save(); g.translate(x, y); g.scale((n.look || n.dir || 1) * (n.z || 1.08), n.z || 1.08); Neko.draw(g, n.k, { t: t + (n.x | 0), leg: n.leg || 'idle', anim: t * .3 % 8, arm: n.arm || 'none', at: n.arm ? 5 : 0, flip: (n.look || n.dir || 1) < 0, noppe: n.noppe && n.noppe(), fuda: n.fuda, key: 'm' + n.id }); g.restore(); }
  function foe(g, f, t) { if (f.x < cam - 40 || f.x > cam + view.w + 40) return; const S = Scene.ART[f.art], z = (S.fz || S.z * .8); sh(g, f.x, f.y, S.w * .8); g.save(); g.translate(f.x, f.y - (S.up || 0) * z); g.scale(z * f.dir, z); f.v ||= { art: f.art, n: 1, s: 0, men: 0 }; S.draw(g, f.v, t + f.x0); g.restore(); if (f.saw) ht(g, '!', f.x, f.y - 62, { a: .5, size: 18, c: '#ff8060' }); }

  /* ---------- 操作 ---------- 押した所へ歩く。押したままなら、指を追う。人や物を押すと、近づいて話す */
  const cv = $('#scene'), at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.x) / r.width * view.w + cam - (A.w < view.w ? (view.w - A.w) / 2 : 0), (e.clientY - r.y) / r.height * view.h]; };
  cv.addEventListener('pointerdown', e => { if (!app.classList.contains('walk') || busy()) return; const [x, y] = at(e); held = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } let s = null, bd = 24; for (const o of spots()) { const d = Math.abs(o.x + (o.dx || 0) - x); if (d < bd && y > (o.y || GY + 8) - 64) { bd = d; s = o; } } if (s) { held = false; hero.go = { x: s.x + (s.dx || 0) - Math.sign(s.x - hero.x || 1) * (s.k ? 22 : 4), y: clamp(s.y || GY + 8, ...LANE), spot: s }; } else hero.go = { x, y: clamp(y, ...LANE) }; });
  cv.addEventListener('pointermove', e => { if (!held || !hero.go || busy()) return; const [x, y] = at(e); hero.go = { x, y: clamp(y, ...LANE) }; });
  const up = () => { held = false; }; for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, up);
  addEventListener('keydown', e => { if (!app.classList.contains('walk') || busy()) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/^Arrow/.test(k)) e.preventDefault(); if (!e.repeat && (k === 'Enter' || k === ' ') && near) { const L = near.acts(), a = e.shiftKey && L.find(x => x.duel) || L[0]; e.preventDefault(); e.stopImmediatePropagation(); if (a) run(a); return; } keys[k] = true; });
  addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  for (const b of $('#pad').children) { const set = v => e => { e.preventDefault(); keys[b.dataset.k] = v; b.classList.toggle('on', v); }; b.addEventListener('pointerdown', set(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'contextmenu']) b.addEventListener(n, set(false)); }
  const api = { tick, draw, enter, acts, hero, run, stop: false, pose: null, arm: null, at: 0, over: null, who: 0, tomo: null, retsu: [], get area() { return A; }, get near() { return near; }, spots, open() { Scene.field = api; layout(); }, shut() { Scene.field = null; A = null; drop(); layout(); } };
  return api;
})();
