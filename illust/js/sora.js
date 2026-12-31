// 第三幕 暁の空。大きな鷹に乗って飛ぶ、横スクロールのシューティング。画面は自動で右へ進み、上下左右に自由に動ける。
// 進み方(配置)、鷹に乗った猫の動き、空の妖怪の動き、音。絵は hd24_sora.js(景色と鷹)と hd25_yokai8.js(妖怪)
// 動く物はみな、画面と一緒に進む(soraWorld で G.cam と同じだけずらす)。雲、小判、凧、お地蔵さまは空に止まっているので、左へ流れて見える
const STAGE3 = {
  name: '暁の空', num: '第三幕', bgm: 'stage3', bossBgm: 'boss3', boss: 'nue', bossName: '鵺', sky: 1, w: 7300, bossX: 6860, speed: 1,
  pits: [[-1e6, 1e6]], platforms: [], tofu: [], coins: [], barrels: [], spawns: [], waves: [], haz: [], climbs: [],
  zones: [[0, '江戸の夜空'], [2380, '雲の海'], [4660, '黒雲の中']], jizo: [2440, 4700],
  neko: [1500, 3560, 5900],
  // x, 高さ, 品, 柄, 檻
  captives: [[760, 104, 'hane', 0], [1960, 150, 'bomb', 1], [2960, 92, 'fish', 2], [3900, 146, 'maki', 0, 'ori'], [5200, 104, 'hane', 1], [6240, 140, 'fish', 2]],
  fue: [[1240, 120, 0], [3300, 70, 1], [5560, 130, 2]]
};
STAGES.push(STAGE3);
const SKYT = 70, SKYB = 190; // 飛べる高さ(猫の足もと)
// 敵の出る順番。[カメラの位置, 妖怪, 高さ, ほかの指定]
const SORA = (() => {
  const L = [], one = (x, k, y, o = {}) => L.push([x, k, y, o]), row = (x, k, n, y, dy = 0, o = {}, gap = 26) => { for (let i = 0; i < n; i++) one(x + i * gap, k, y + dy * i, { ph: i, ...o, gift: i === n - 1 ? o.gift : 0 }); };
  const kama = (x, y, dy = 26) => { for (let i = 0; i < 3; i++) one(x + i * 22, 'kamai', y + dy * i, { no: i }); };
  // 江戸の夜空: 野衾の群れで慣れてから、烏天狗と、ふらり火
  row(230, 'nobusuma', 5, 80, 0); row(420, 'nobusuma', 5, 150, 0, { gift: 'hane' }); one(600, 'furari', 90); one(660, 'furari', 140); row(800, 'nobusuma', 4, 60, 22); one(900, 'karasu', 90);
  one(1080, 'furari', 70); one(1120, 'furari', 156, { gift: 'bomb' }); one(1200, 'karasu', 70); one(1230, 'karasu', 140); row(1380, 'nobusuma', 6, 170, -20); kama(1560, 84); one(1700, 'raiju', 58); row(1760, 'nobusuma', 5, 120, 0, { gift: 'hane' });
  one(1900, 'karasu', 110, { gift: 'fish' }); one(1960, 'furari', 80); one(2000, 'furari', 150); kama(2120, 150, -26); row(2220, 'nobusuma', 6, 70, 18);
  // 雲の海: 雷獣と鎌鼬が本気を出す
  one(2520, 'raiju', 58); row(2560, 'nobusuma', 5, 130, 0, { up: 1 }); one(2700, 'karasu', 76); one(2730, 'karasu', 148); kama(2860, 100, 20); one(2980, 'ittan', 80, { gift: 'hane' }); one(3060, 'furari', 60); one(3090, 'furari', 110); one(3120, 'furari', 160);
  one(3260, 'raiju', 60); one(3330, 'raiju', 60, { hx: 90 }); row(3440, 'nobusuma', 7, 60, 18); one(3600, 'karasu', 60, { gift: 'bomb' }); one(3630, 'karasu', 110); one(3660, 'karasu', 160); kama(3800, 70); kama(3880, 160, -24); one(3980, 'itsumade', 70, { gift: 'fish' }); row(4080, 'nobusuma', 6, 150, -8);
  one(4400, 'kasha', 104);
  // 黒雲の中: いろいろ混ざって押し寄せる
  row(4800, 'nobusuma', 5, 70, 0); row(4860, 'nobusuma', 5, 160, 0, { gift: 'hane' }); one(5000, 'raiju', 58); one(5030, 'karasu', 120); one(5160, 'furari', 60); one(5180, 'furari', 100); one(5200, 'furari', 140); one(5220, 'furari', 175, { gift: 'fish' });
  kama(5340, 76, 34); kama(5430, 170, -34); one(5560, 'karasu', 70); one(5580, 'karasu', 150); one(5640, 'raiju', 58, { hx: 120 }); row(5760, 'nobusuma', 8, 60, 16, { gift: 'bomb' }, 20); one(5960, 'ittan', 90); one(5990, 'itsumade', 70); one(6120, 'raiju', 58); one(6150, 'raiju', 58, { hx: 60 });
  one(6260, 'karasu', 60, { gift: 'hane' }); one(6290, 'karasu', 110); one(6320, 'karasu', 160, { gift: 'fish' }); kama(6440, 80, 30); row(6480, 'nobusuma', 6, 170, -20);
  return L.sort((a, b) => a[0] - b[0]);
})();
const SORAC = [[330, 8, 120, 26], [700, 6, 70, 0], [980, 9, 150, -30], [1330, 7, 90, 0], [1640, 10, 130, 36], [2060, 6, 70, 0], [2320, 8, 140, 24], [2620, 9, 80, -30], [2880, 6, 170, 0], [3160, 10, 120, 34], [3500, 7, 160, 0], [3740, 8, 100, 28], [3990, 10, 120, 40], [4780, 7, 120, 0], [5080, 9, 160, 30], [5300, 6, 90, 0], [5480, 9, 110, -34], [5820, 8, 150, 26], [6060, 7, 90, 0], [6240, 14, 130, 40]];
const inS = () => st.sky && !G.room;
function startSora() {
  const p = G.pl; Object.assign(p, { x: G.cam - 40, y: 118, pw: 0, scd: 0, roll: 0, rcd: 0, on: false, tilt: 0, enter: 70 }); G.ev = 0; G.sw = 0; G.lock = 0; G.nasu = 0; G.yaT = 0;
  G.neko.forEach((n, i) => { n.y = [66, 176, 78][i]; }); G.caps.forEach((c, i) => { c.y0 = c.y; });
  for (const [x, n, y, arc] of SORAC) for (let i = 0; i < n; i++) G.coins.push({ x: x + VW + i * 15, y: y - Math.sin(i / (n - 1) * Math.PI) * arc }); G.coinAll = G.coins.length;
  G.fue = st.fue.map(([x, y], i) => ({ i, lay: 0, x: x + 200, y, who: [0, 1, 2, 3].filter(w => w !== p.who)[i] }));
}
/* ---------- 鷹に乗った猫 ---------- */
const ROLL = 34, ROLLCD = 58; // 宙返りの長さと、次までの間
const soraBox = p => ({ x: p.x - 5, y: p.y - 25, w: 12, h: 20 }), soraSafe = p => p.roll > 0;
// 猫ごとの撃ち方。風の羽を取ると、2段まで強くなる
const SORAU = [
  { cd: 13, f(p, w) { shoot3(p, { k: 'tsuki', dmg: 2 + w, r: [9, 15 + w * 5], vx: 6.4 }); } },
  { cd: 13, f(p, w) { for (let i = 0; i < 2 + w; i++) shoot3(p, { k: 'sumit', dmg: 1, home: .13, vx: 5, vy: (i - (1 + w) / 2) * 1.6 }); } },
  { cd: 14, f(p, w) { const n = 3 + w; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .15; shoot3(p, { k: 'shu', dmg: 1, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6 }); } } },
  { cd: 7, f(p, w) { p.alt = !p.alt; for (let i = 0; i <= w; i++) shoot3(p, { k: 'shu', dmg: 1, vx: 7.4, y: p.y - 20 + (w ? (i - w / 2) * 11 : p.alt ? -3 : 3) }); } }];
function shoot3(p, o) { G.shots.push({ t: 0, set: new Set(), x: p.x + 18, y: p.y - 20, vy: 0, ...o }); }
function soraHome(s) { let o = null, d = 1e9; for (const q of foesIn()) { const x = q.box.x + q.box.w / 2, y = q.box.y + q.box.h / 2, e = Math.abs(x - s.x) + Math.abs(y - s.y) * 1.4; if (x > s.x && e < d) { d = e; o = [x, y]; } } if (o) s.vy += clamp((o[1] - s.y) * .02 - s.vy * .08, -s.home * 2, s.home * 2); else s.vy *= .97; }
function soraPlayer(k) {
  const p = G.pl, C = p.C, hit = n => k[n] && !prev[n], L = G.cam; p.on = false; p.dir = 1; p.crouch = false; p.safe = p.x;
  if (p.dead) {
    if (++p.dead === 6) catDown(p); p.vy = Math.min(p.vy + .16, 4.4); p.y += p.vy; p.x += .3; p.tilt += (.5 - p.tilt) * .05;
    if (p.dead > 95) { G.falls++; p.lives--; p.pw = Math.max(0, p.pw - 1); if (p.lives <= 0) { p.lives = 0; G.state = 'over'; G.t = 0; prev = { ...k }; return; } Object.assign(p, { dead: 0, hp: C.hp, inv: 190, x: L - 40, y: 118, vx: 0, vy: 0, enter: 60, roll: 0, bombs: Math.max(p.bombs, C.bombs), arm: 'none', at: 0 }); catBack(p); }
    return;
  }
  if (p.hurt > 0) p.hurt--; if (p.inv > 0) p.inv--; if (p.rcd > 0) p.rcd--; if (p.scd > 0) p.scd--; if (p.cd > 0) p.cd--; if (p.at > 0 && !--p.at) p.arm = 'none'; p.anim += .1;
  if (p.enter > 0) { p.enter--; p.vx = p.enter ? (L + 84 - p.x) * .06 : 0; p.vy = 0; p.x += p.vx; }
  else {
    const S = C.spd * 1.14, mx = (k.right ? 1 : 0) - (k.left ? 1 : 0), my = (k.down ? 1 : 0) - (k.up ? 1 : 0), d = mx && my ? .76 : 1; p.vx += (mx * S * d - p.vx) * .32; p.vy += (my * S * d - p.vy) * .32;
    p.x = clamp(p.x + p.vx, L + 26, L + VW - 40); p.y = clamp(p.y + p.vy, SKYT, SKYB);
  }
  p.tilt += (clamp(p.vy * .1, -.24, .24) - p.tilt) * .16;
  if (p.roll > 0) p.roll--; if (hit('jump') && !p.rcd) { p.roll = ROLL; p.rcd = ROLL + ROLLCD; Snd.play('hyu'); for (let i = 0; i < 5; i++) fx('petal', p.x - 10 + i * 5, p.y, { vx: -1 - R0() * 2, vy: (R0() - .5) * 2, c: i % 2 ? '#f4e6c8' : '#b08858', life: 34 }); }
  if (hit('sp') && ougiGo(p)) return;
  if (hit('bomb') && p.bombs > 0) { p.bombs--; p.arm = 'bomb'; p.at = 18; G.shots.push({ k: 'bomb', x: p.x + 8, y: p.y - 28, vx: 4.2, vy: -2, t: 0, sky: 1 }); Snd.play('throw'); }
  if (k.fire && p.roll < 8) {
    const m = soraSlash(), near = targets().some(o => hitBox(m, o.box)) || G.es.some(s => s.cut && hitBox(m, { x: s.x - 5, y: s.y - 5, w: 10, h: 10 }));
    if (near && !p.scd && p.arm !== 'bomb') { p.arm = 'slash'; p.at = 17; p.scd = 20; p.struck = new Set(); chainStart(p); Snd.play('slash'); }
    if (!p.cd) { const U = SORAU[p.who]; p.cd = U.cd; if (p.gun > 0) { p.gun--; shoot3(p, p.gk === 'hana' ? { k: 'hana', dmg: 2, vx: 6 } : { k: 'ball', dmg: 3, vx: 8 }); Snd.play('gun'); } U.f(p, p.pw); if (p.arm === 'none' || p.arm === 'throw') { p.arm = 'throw'; p.at = 11; } if (p.who !== 3 || p.alt) Snd.play('throw'); }
  }
  if (p.arm === 'slash' && p.at <= 14 && p.at >= 6) {
    const b = soraSlash(); for (const o of targets()) if (!p.struck.has(o.ref) && hitBox(b, o.box)) { p.struck.add(o.ref); o.hit(C.sword + (p.chain === 2 ? 2 : 0), 1); chainHit(p, o); }
    G.es = G.es.filter(s => { if (!s.cut || !hitBox(b, { x: s.x - 6, y: s.y - 6, w: 12, h: 12 })) return true; Snd.play('clang'); if (G.cuts++ < CUT_MAX) addScore(50); for (let i = 0; i < 4; i++) fx('spark', s.x, s.y, { vx: R0() * 4, vy: (R0() - .6) * 3, life: 16 }); return false; });
  }
}
const soraSlash = () => { const p = G.pl; return { x: p.x - 4, y: p.y - 50, w: 44 + p.C.reach + (p.chain === 2 ? 8 : 0), h: 64 }; };
/* ---------- 空の進み方 ---------- */
function soraShift(d) { const p = G.pl; G.cam += d; for (const L of [G.en, G.es, G.shots, G.fx]) for (const o of L) o.x += d; for (const i of G.items) i.x += d; for (const e of G.en) if (e.x0 !== undefined) e.x0 += d; for (const c of G.coins) if (c.loose) c.x += d; p.x += d; if (G.al) G.al.x += d; }
function soraWorld() {
  const p = G.pl, pb = pbox(), S = st.speed; G.lock = G.boss || G.en.some(e => FOES[e.type].mid) ? 1 : 0; G.sw += G.lock ? 1.7 : S;
  if (!G.lock) soraShift(Math.min(S, st.bossX - G.cam));
  while (G.ev < SORA.length && SORA[G.ev][0] <= G.cam && !G.lock) { const [x, k, y, o] = SORA[G.ev++]; if (x < G.cam - (FOES[k].mid ? 130 : 30)) continue; if (FOES[k].mid && G.en.length) { G.ev--; if (G.cam > x + 110) G.en = []; for (const e of G.en) e.leave = 1; break; } const e = spawn(k, 1, y); e.y = e.y1 = y; e.cd = 20 + R0() * 40; Object.assign(e, o); if (FOES[k].mid) { G.lock = 1; break; } }
  if (!G.boss && G.cam >= st.bossX - .5) { G.en = []; G.es = []; nueStart(); } if (G.boss) { nueStep(); if (G.boss) voiceBoss(G.boss); }
  for (const c of G.coins) { if (p.dead) break; const dx = p.x - c.x, dy = p.y - 16 - c.y, d = Math.hypot(dx, dy) || 1; c.lt = (c.lt || 0) + 1; if (c.loose && c.lt > 26 || d < 42) { const v = c.loose ? 5 : 3.4; c.x += dx / d * v; c.y += dy / d * v; if (c.loose) c.vy = 0; } else if (c.loose && c.y > SKYB - 20) c.vy = -.2; }
  if (G.cam > 200) G.coins = G.coins.filter(c => c.x > G.cam - 30); stepExtras();
  G.caps = G.caps.filter(c => { c.t++; if (c.hitT) c.hitT--; if (!c.s) { c.y = c.y0 + Math.sin(c.t / 38) * 7; if (!c.cage && !p.dead && hitBox({ x: p.x - 22, y: p.y - 34, w: 48, h: 46 }, { x: c.x - 10, y: c.y - 28, w: 20, h: 30 })) saveCat(c); } else { if (c.t === 20) drop(c.x + 14, c.y - 20, c.item); if (c.t > 30) { c.y -= 1.5; c.x += .4; } } return c.x > G.cam - 60 && c.y > -60; });
  G.items = G.items.filter(i => { i.t++; if (i.t < 16) i.y += i.vy = Math.min(i.vy + .2, 0); else { i.vy = 0; i.x -= .62; i.y += Math.sin(i.t / 22) * .42; } i.y = clamp(i.y, 56, SKYB); const g = { x: i.x - 15, y: i.y - 28, w: 30, h: 30 }; if (!p.dead && i.t > 12 && hitBox({ x: p.x - 20, y: p.y - 36, w: 46, h: 48 }, g)) { soraItem(p, i); return false; } return i.x > G.cam - 30; });
  st.jizo.forEach((x, i) => { if (G.jz[i] || p.dead || p.x < x) return; for (let j = 0; j <= i; j++) G.jz[j] = 1; if (G.cam > x + 40) return; p.hp = p.C.hp; Snd.play('suzu'); fx('msg', p.x, p.y - 58, { s: 'お地蔵さまが見守る', vy: -.25, life: 90 }); for (let n = 0; n < 12; n++) fx('petal', p.x, p.y - 20, { vx: (R0() - .5) * 3, vy: -R0() * 2.4, c: ['#ffe890', '#ffffff', '#ffb8d0'][n % 3], life: 40 }); Tsuzuki.put(i); });
  if (G.zname && ++G.zname.t > 150) G.zname = null; if (!G.boss && !G.card && G.intro < 1) { let n = 0; st.zones.forEach((z, i) => { if (G.cam + 150 > z[0]) n = i; }); if (!G.zn[n]) { G.zn[n] = 1; G.zname = { s: st.zones[n][1], t: 0 }; } }
  if (!G.nasu && G.cam > 3420 && G.cam < 3500) { G.nasu = 1; G.items.push({ k: 'nasu', x: G.cam + VW + 10, y: 64, vy: 0, t: 20 }); }
}
function soraItem(p, i) {
  let s; Snd.play('item'); if (i.k === 'hane') { if (p.pw < 2) { p.pw++; s = '風の羽、技が強くなった'; Snd.play('luck'); } else { s = '風の羽 +1000'; addScore(900); } }
  else if (i.k === 'nasu') { s = '一富士、二鷹、三茄子'; addScore(4900); luck(5); kiUp(100); showCard('縁起よし'); Snd.play('save'); } else if (i.k === 'ya') { s = '頼政の矢'; Snd.play('yumi'); G.shake = 5; shoot3(p, { k: 'ya', dmg: 30, r: [16, 10], vx: 9.5 }); for (let n = 0; n < 12; n++) fx('petal', p.x + 10, p.y - 20, { vx: R0() * 5, vy: (R0() - .5) * 4, c: '#ffe890', life: 30 }); }
  else if (i.k === 'gun' || i.k === 'hana') { p.gun = Math.min((p.gk === i.k ? p.gun : 0) + (i.k === 'gun' ? 20 : 15), 60); p.gk = i.k; s = i.k === 'gun' ? '火縄銃' : '花火筒'; } else if (i.k === 'maki') { s = '奥義の巻物'; kiUp(50); } else if (i.k === 'bomb') { p.bombs += 3; s = '焙烙玉+3'; } else { p.hp = Math.min(p.C.hp, p.hp + 3); s = '体力回復'; }
  fx('msg', p.x, p.y - 46, { s, vy: -.4, life: 70 }); addScore(100);
}
/* ---------- 助太刀の猫も、小さな鷹で来る ---------- */
function soraSuke() {
  const p = G.pl; if (G.upT > 0) G.upT--; if (!p.dead && !G.boss) for (const f of G.fue) if (hitBox({ x: p.x - 20, y: p.y - 34, w: 46, h: 46 }, { x: f.x - 14, y: f.y - 32, w: 28, h: 34 })) { G.fue = G.fue.filter(o => o !== f); sukeCall(f.who); G.al.x = G.cam - 30; G.al.y = p.y - 40; break; }
  G.fue = G.fue.filter(f => f.x > G.cam - 30); const a = G.al; if (!a) return; a.t++; a.anim += .1; a.dir = 1; if (a.cd > 0) a.cd--; if (a.at > 0 && !--a.at) a.arm = 'none';
  if (a.bye) { a.bye++; a.x += 1 + a.bye * .12; a.y -= .9; if (a.x > G.cam + VW + 40) G.al = null; return; }
  if (--a.life <= 0 || G.boss && G.boss.dying) { a.bye = 1; a.arm = 'none'; fx('msg', a.x, a.y - 50, { s: SUKE[a.who].w, vy: -.3, life: 80 }); return; }
  const up = p.y > 100 ? -1 : 1, tx = clamp(p.x - 30, G.cam + 22, G.cam + VW), ty = p.y + up * 42 + Math.sin(a.t / 20) * 4; a.vy = clamp((ty - a.y) * .07, -2.4, 2.4); a.x += clamp((tx - a.x) * .07, -2.6, 2.6); a.y += a.vy;
  if (a.who === 2 && --a.heal <= 0) { if (p.hp < p.C.hp) { p.hp++; a.heal = 420; Snd.play('item'); fx('msg', p.x, p.y - 52, { s: '一服どうぞ、体力+1', vy: -.3, life: 70 }); } else a.heal = 30; }
  if (!a.cd && G.en.length + (G.boss ? 1 : 0)) { a.cd = [16, 18, 17, 9][a.who]; a.arm = 'throw'; a.at = 11; const P = { ...a }; SORAU[a.who].f(P, 0); }
}
/* ---------- 空の妖怪 ---------- k は今の動きになってからの時間。leave が立つと去る */
const aim3 = (e, v, da = 0) => { const p = G.pl, a = Math.atan2(p.y - 16 - e.y, p.x - e.x) + da; return { x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 }; }, cbox = (w, h) => e => ({ x: e.x - w / 2, y: e.y - h / 2, w, h }), go3 = (e, n) => { e.s = n; e.k = 0; }, off3 = e => { if (e.x < G.cam - 34 || e.y < -40) { G.en = G.en.filter(o => o !== e); return true; } return false; };
FOES.nobusuma = { hp: 1, score: 120, air: true, fly: 90, box: cbox(24, 18), step(e) { // 野衾: 群れで、波を描いて滑空する
  e.dir = -1; e.x -= 1.75; e.y = e.y1 + Math.sin((e.t0 = (e.t0 || 0) + 1) / 26 + (e.ph || 0) * .1) * (e.up ? 44 : 24); off3(e); }, draw() {} };
FOES.furari = { hp: 3, score: 250, air: true, fly: 90, box: cbox(26, 26), step(e, dx, on, p) { // ふらり火: ふらふら漂い、火の粉を放つ
  e.k = (e.k || 0) + 1; e.dir = -1; e.x -= e.leave ? 2 : .75 + Math.sin(e.t / 31) * .5; e.y = clamp(e.y + Math.cos(e.t / 23 + e.y1) * .9, 48, 184); if (!e.s && on && e.cd <= 0 && dx < -40) go3(e, 1); if (e.s && e.k > 30) { for (const a of [-.2, .2]) G.es.push({ k: 'fire', cut: 1, ...aim3(e, 1.7, a) }); Snd.play('furariAct', e.x); go3(e, 0); e.cd = 110 + R0() * 40; } off3(e); }, draw() {} };
FOES.karasu = { hp: 8, score: 400, air: true, fly: 90, box: cbox(28, 36), step(e, dx, on, p) { // 烏天狗: 止まって羽の矢を投げ、最後は剣を構えて突っ込む
  e.k = (e.k || 0) + 1; e.dir = -1; const hx = G.cam + (e.hx || 300);
  if (!e.s) { e.x += clamp((hx - e.x) * .05, -2.6, 2.6); e.y += (e.y1 + Math.sin(e.t / 24) * 12 - e.y) * .08; if (on && e.k > 56 && Math.abs(hx - e.x) < 12) go3(e, (e.n || 0) > 1 || e.leave ? 2 : 1); }
  else if (e.s === 1) { if (e.k === 26) { e.n = (e.n || 0) + 1; for (const a of [-.24, 0, .24]) G.es.push({ k: 'hane3', cut: 1, ...aim3(e, 2.2, a) }); Snd.play('karasuGo', e.x); } if (e.k > 46) go3(e, 0); }
  else if (e.s === 2) { e.x += .4; e.y += (clamp(p.y - 14, 50, 184) - e.y) * .08; if (e.k > 40) go3(e, 3); } else { e.x -= 4; off3(e); } }, draw() {} };
FOES.kamai = { hp: 2, score: 220, air: true, fly: 90, box: cbox(34, 18), step(e, dx) { // 鎌鼬: つむじ風で知らせてから、3匹続けて駆け抜ける。3匹めは薬を持つ
  e.k = (e.k || 0) + 1; e.dir = -1; if (!e.gone0) { e.gone0 = 1; if (e.no === 2) e.gift = 'fish'; } if (!e.s) { e.x = G.cam + VW - 9; e.y = e.y1; if (e.k > 52) go3(e, 1); } else { e.x -= 5.4; e.y = e.y1 + Math.sin(e.k / 7) * 9; off3(e); } }, touch: e => e.s ? [{ x: e.x - 14, y: e.y - 6, w: 28, h: 13 }] : [], draw() {} };
FOES.raiju = { hp: 11, score: 450, air: true, fly: 58, box: cbox(34, 30), step(e, dx, on, p) { // 雷獣: 小さな黒雲に乗り、頭の上へ来て雷を落とす
  e.k = (e.k || 0) + 1; e.dir = Math.sign(dx) || -1; if (!e.s) { const tx = clamp(p.x + (e.hx ? e.hx - 60 : 0) + 6, G.cam + 40, G.cam + VW - 40); e.x += clamp((tx - e.x) * .04, -1.9, 1.9); e.y += (e.y1 + Math.sin(e.t / 20) * 5 - e.y) * .1; if (e.leave || (e.n || 0) > 2) go3(e, 3); else if (e.k > 70 && Math.abs(tx - e.x) < 24) go3(e, 1); }
  else if (e.s === 1) { if (e.k === 1) G.es.push({ k: 'rai', x: e.x, y: e.y + 12, vx: 0, vy: 0, t: 0, warn: 44 }); if (e.k > 72) { e.n = (e.n || 0) + 1; go3(e, 0); } } else { e.y -= 1.6; e.x -= 1; off3(e); } }, draw() {} };
// 雷。先に細い筋で知らせ、それから落ちる
SPOUT.rai = (s, pb) => { const w = s.warn; if (s.t === w) { Snd.play('kaminari'); G.shake = Math.max(G.shake, 5); } if (s.t > w && s.t < w + 14 && !G.pl.dead && hitBox(pb, { x: s.x - 8, y: s.y, w: 16, h: 260 })) hurt(); return s.t < w + 22; };
SPOUT.hiwa = (s, pb) => { if (s.y < 46 && s.vy < 0 || s.y > 196 && s.vy > 0) { s.vy *= -1; Snd.play('kashaBound', s.x); } if (!G.pl.dead && hitBox(pb, { x: s.x - 8, y: s.y - 8, w: 16, h: 16 })) hurt(); return s.x > G.cam - 30 && s.t < 400; };
FOES.kasha = { name: '火車', hp: 300, score: 3000, mid: true, heavy: true, air: true, fly: 104, box: e => ({ x: e.x - 30, y: e.y - 30, w: 60, h: 58 }), touch: e => e.s === 4 ? [] : [{ x: e.x - 24, y: e.y - 22, w: 46, h: 44 }], step(e, dx, on, p) {
  if (!e.met) { e.met = 1; Snd.play('kashaIn'); showCard('火車'); } e.k = (e.k || 0) + 1; e.dir = -1; const hx = G.cam + 306, fast = e.hp < 150 ? .72 : 1, T = n => Math.round(n * fast);
  if (!e.s) { e.x += clamp((hx - e.x) * .05, -4, 4); e.y += (104 + Math.sin(e.t / 34) * 34 - e.y) * .05; if (e.k > T(78) && Math.abs(e.x - hx) < 20) { const o = [1, 2, 4, 2, 1, 4]; go3(e, o[(e.n = (e.n ?? -1) + 1) % 6]); } }
  else if (e.s === 1) { e.y += (104 + Math.sin(e.t / 34) * 20 - e.y) * .05; if (e.k > 26 && (e.k - 26) % T(24) === 0 && e.k < 26 + T(24) * (fast < 1 ? 5 : 4)) { const d = (e.c = (e.c || 0) + 1) % 2 ? 1 : -1; G.es.push({ k: 'hiwa', x: e.x - 26, y: e.y, vx: -1.9 - R0() * .7, vy: d * (1.1 + R0() * .9), t: 0 }); Snd.play('kashaGo', e.x); } if (e.k > 26 + T(24) * 5) go3(e, 0); }
  else if (e.s === 2) { if (e.k > 30 && (e.k - 30) % T(30) === 0) { for (let i = -2; i <= 2; i++) G.es.push({ k: 'fire', cut: 1, ...aim3({ x: e.x - 22, y: e.y - 6 }, 2, i * .25) }); Snd.play('kashaGo', e.x); } if (e.k > 30 + T(30) * 2 + 10) go3(e, 0); }
  else if (e.s === 4) { if (e.k < T(48)) { e.x += (hx + 16 - e.x) * .1 + Math.sin(e.k * 1.6); e.y += (clamp(p.y - 12, 56, 180) - e.y) * .07; } else { if (e.k === T(48)) { Snd.play('kashaDash', e.x); e.hitB = 0; } e.x -= 6; if (!p.dead && hitBox(pbox(), { x: e.x - 24, y: e.y - 22, w: 46, h: 44 })) hurt(); if (e.x < G.cam - 60) { e.x = G.cam + VW + 60; go3(e, 0); e.y = 104; } } } }, draw() {} };
/* ---------- 鵺 ---------- 猿の顔、狸の胴、虎の手足、蛇の尾 */
const NUE_HP = 780;
function nueStart() { G.boss = { kind: 'nue', max: NUE_HP, hp: NUE_HP, x: st.bossX + VW + 90, y: 96, s: 'rise', t: 0, n: 0, c: 0, h: [], rage: 0, flash: 0, jaw: 0, al: 1 }; Snd.play('kaze'); }
function nueStep() {
  const B = G.boss, p = G.pl, L = st.bossX, q = B.rage ? .76 : 1, T = n => Math.round(n * q); B.t++; if (B.flash) B.flash--; const home = (k = .05) => { B.x += (L + 298 - B.x) * k; B.y += (100 + Math.sin(G.t / 38) * 26 - B.y) * k; }, idle = () => { B.s = 'idle'; B.t = 0; B.c = 0; B.jaw = 0; }, body = () => { if (!p.dead && hitBox(pbox(), { x: B.x - 34, y: B.y - 24, w: 62, h: 50 })) hurt(); };
  if (B.dying) { B.dying++; B.al = 1; if (B.dying % 9 === 0 && B.dying < 170) { boom(B.x + (R0() - .5) * 90, B.y + (R0() - .5) * 60, 2); Snd.play('boom'); G.shake = 8; } B.jaw = 8; if (B.dying > 50) { B.y += .75; B.x -= .2; } if (B.dying === 200) stageClear(); return; }
  if (B.s === 'rise') { B.al = clamp((B.t - 50) / 50, 0, 1); home(.035); G.shake = Math.max(G.shake, B.t < 90 ? 2 : 0); if (B.t === 84) { Snd.play('nueRoar'); G.shake = 10; } B.jaw = B.t > 84 && B.t < 124 ? 8 : 0; if (B.t === 96) showCard(st.bossName); if (B.t > 160) idle(); return; }
  if (!B.rage && B.hp < NUE_HP / 2) { B.al = 1; kaeru(B); } if (B.s === 'change') return kaeStep(B, home);
  if (B.rage && !p.dead && ++G.yaT % 660 === 240) { G.items.push({ k: 'ya', x: L + VW + 10, y: 60 + R0() * 110, vy: 0, t: 20 }); fx('msg', L + 250, 60, { s: '頼政の矢が来た', vy: -.1, life: 100, size: 26 }); }
  if (B.s === 'idle') { home(); B.jaw *= .8; if (B.t > T(58)) { const o = B.rage ? ['yami', 'naku', 'hebi', 'rai', 'tobi', 'naku', 'hebi'] : ['naku', 'hebi', 'rai', 'tobi']; B.s = o[B.n++ % o.length]; B.t = 0; B.c = 0; } }
  else if (B.s === 'naku') { home(.03); const N = B.rage ? 4 : 3, g = T(34); B.jaw = (B.t % g) > g - 14 || B.t % g < 8 ? 9 : 2; if (B.t > 20 && (B.t - 20) % g === 0 && B.c < N) { B.c++; const m = B.rage ? 13 : 11, hole = 1 + (R0() * (m - 3) | 0); for (let i = 0; i < m; i++) { if (i === hole || i === hole + 1) continue; const a = Math.PI + (i / (m - 1) - .5) * 1.9; G.es.push({ k: 'oto', cut: 1, x: B.x - 30, y: B.y - 8, vx: Math.cos(a) * 1.75, vy: Math.sin(a) * 1.75, t: 0 }); } Snd.play('nueVoice', B.x); } if (B.t > 20 + g * N + 16) idle(); }
  else if (B.s === 'hebi') { home(.03); const N = B.rage ? 3 : 2, g = T(66); if (B.t % g === 8 && B.c < N) { B.c++; G.es.push({ k: 'hebi', x: B.x + 20, y: clamp(p.y - 14, 50, 186), vx: 0, vy: 0, t: 0, keep: 1 }); Snd.play('nueHebi', B.x); } if (B.t > g * N + 50) idle(); }
  else if (B.s === 'rai') { home(.03); B.jaw = 4; const N = B.rage ? 8 : 5, g = T(24); if (B.t > 14 && (B.t - 14) % g === 0 && B.c < N) { const x = B.c % 2 ? L + 24 + R0() * 220 : p.x; B.c++; G.es.push({ k: 'rai', x, y: 6, vx: 0, vy: 0, t: 0, warn: 46, keep: 1 }); } if (B.t > 14 + g * N + 60) idle(); }
  else if (B.s === 'tobi') { const a = T(44), f = 30; if (B.t < a) { B.x += (L + 316 - B.x) * .08; B.y += (clamp(p.y - 14, 60, 170) - B.y) * .05; B.jaw = 5; B.x += Math.sin(B.t * 1.7) * .8; if (B.t === a - 8) { B.tx = clamp(p.x + 14, L + 50, L + 250); B.ty = clamp(p.y - 14, 60, 172); Snd.play('nueRoar'); } } else if (B.t < a + f) { if (B.t === a) { B.x0 = B.x; B.y0 = B.y; } const u = (B.t - a) / f; B.x = lerp(B.x0, B.tx, u); B.y = lerp(B.y0, B.ty, u) - Math.sin(u * Math.PI) * 22; B.jaw = 9; body(); } else { if (B.t < a + f + 12) body(); if (B.t > a + f + 18) home(.07); if (B.t > a + f + 70) idle(); } }
  else if (B.s === 'yami') { const C = 86, t = B.t % C; if (B.t < 34) { B.al = Math.max(.02, 1 - B.t / 26); } else { const N = 3; if (B.c >= N) { B.al = Math.min(1, B.al + .04); home(.08); if (B.al >= 1) idle(); return; } B.pt = (B.pt || 0) + 1; if (B.pt === 1) { B.x = L + VW - 26; B.y = clamp(p.y - 14, 56, 176); B.al = .04; Snd.play('nueVoice', B.x); } else if (B.pt < 44) { B.eye = B.pt / 44; } else { B.eye = 0; if (B.pt === 44) Snd.play('nueRoar'); B.al = Math.min(1, B.al + .16); B.jaw = 8; B.x -= 7; body(); if (B.x < L - 70) { B.pt = 0; B.c++; B.x = L + VW + 70; B.y = 96; } } } }
}
// 蛇の尾。赤い線で知らせてから、横へまっすぐ伸びて戻る
const hebiX = s => { const B = G.boss, t = s.t - 40; return t < 0 ? s.x : t < 16 ? lerp(s.x, st.bossX + 14, ease3(t / 16)) : t < 28 ? st.bossX + 14 : lerp(st.bossX + 14, s.x, (t - 28) / 20); }, ease3 = t => 1 - (1 - t) ** 2;
SPOUT.hebi = (s, pb) => { if (!G.boss || G.boss.dying) return false; if (s.t === 40) Snd.play('nueBite'); if (s.t > 40) { const x = hebiX(s); if (!G.pl.dead && hitBox(pb, { x, y: s.y - 6, w: s.x - x, h: 12 })) hurt(); } return s.t < 88; };
/* ---------- 音 ---------- */
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a), V = (...a) => Snd.vox(...a), r = (a, b) => a + Math.random() * (b - a);
  Object.assign(CRY, {
    hyu: () => { N(.34, 600, 3400, .8, 0, .9); T(420, 1300, .26, 'sine', .3); }, yumi: () => { T(220, 90, .3, 'triangle', .9); N(.5, 4200, 900, .7, .04, 1.2); T(1760, 2640, .3, 'sine', .3, .05); },
    nobusumaIn: () => N(.12, 1600, 700, .4, 0, 1), nobusumaHit: () => V([900, 1300], .07, { vw: 'i', v: .4 }), nobusumaDie: () => V([1100, 1500, 600], .18, { vw: 'iu', v: .45 }),
    furariIn: () => { N(.35, 400, 1500, .6, 0, .8); V([420, 380], .16, { vw: 'a', v: .35, rough: 28, at: .1 }); }, furariAct: () => { N(.3, 1700, 400, .9, 0, .7); V([520, 360], .15, { vw: 'a', v: .4, rough: 30 }); }, furariHit: () => V([560, 420], .1, { vw: 'a', v: .4, rough: 34 }), furariDie: () => { V([620, 480, 200], .4, { vw: 'au', v: .5, rough: 26 }); N(.5, 900, 4200, .6, 0, 1); },
    karasuIn: () => { for (const t of [0, .17]) V([560, 430], .13, { vw: 'a', v: .5, rough: 48, at: t }); }, karasuGo: () => { V([640, 460], .2, { vw: 'a', v: .5, rough: 50 }); N(.16, 1200, 4200, .7, 0, 1.4); }, karasuDash: () => { V([300, 520, 760], .4, { vw: 'oa', v: .5, rough: 30 }); N(.4, 700, 3600, .7, .1, 1); }, karasuHit: () => V([620, 520], .1, { vw: 'a', v: .5, rough: 44 }), karasuDie: () => { V([700, 560, 240], .55, { vw: 'ao', v: .55, rough: 40 }); N(.3, 2600, 700, .5, .1, 1); },
    kamaiIn: () => N(.8, 500, 2200, .6, 0, 2.4), kamaiGo: () => { N(.3, 1400, 5600, .9, 0, 1.6); T(1900, 2700, .16, 'triangle', .3, .04); }, kamaiHit: () => V([1100, 860], .08, { vw: 'i', v: .4 }), kamaiDie: () => { V([1300, 1500, 500], .26, { vw: 'iu', v: .5 }); N(.3, 3000, 900, .5, 0, 1.4); },
    raijuIn: () => { V([180, 240, 170], .4, { vw: 'uo', v: .5, rough: 24 }); N(.5, 200, 90, .8, 0, .7); }, raijuAct: () => { V([240, 420], .4, { vw: 'ue', v: .45, rough: 34, atk: .2 }); for (let i = 0; i < 6; i++) T(r(1600, 3000), r(800, 1500), .03, 'square', .14, .1 + i * .07); }, raijuHit: () => V([420, 300], .11, { vw: 'e', v: .5, rough: 36 }), raijuDie: () => { V([520, 380, 150], .5, { vw: 'eo', v: .5, rough: 26 }); N(.4, 400, 120, .7, .05, .7); },
    kashaIn: () => { V([260, 420, 380, 200], .9, { vw: 'ao', v: .7, rough: 30, vib: [6, 20] }); N(.9, 300, 1600, .8, 0, .7); }, kashaGo: () => { V([420, 620, 340], .3, { vw: 'na', v: .5, rough: 32 }); N(.3, 500, 2200, .8, 0, .8); }, kashaBound: () => T(240, 160, .06, 'triangle', .3), kashaAct: () => V([200, 300, 520], .6, { vw: 'na', v: .6, rough: 26, atk: .25 }), kashaDash: () => { V([460, 760, 420], .5, { vw: 'a', v: .7, rough: 40 }); N(.6, 400, 3000, 1, 0, .7); }, kashaHit: () => V([480, 340], .13, { vw: 'a', v: .5, rough: 40 }), kashaDie: () => { V([620, 780, 420, 140], 1.2, { vw: 'ao', v: .8, rough: 24, vib: [7, 40] }); N(1, 1800, 200, .9, .1, .7); },
    // 鵺: 夜に細く寂しく鳴く虎鶫の声と、うなり声
    nueVoice: () => { T(1980, 1920, .7, 'sine', .55); T(1990, 1930, .7, 'triangle', .16); T(990, 960, .7, 'sine', .18, .02); }, nueRoar: () => { V([110, 170, 130, 70], 1.1, { vw: 'ao', v: 1, rough: 21 }); N(.9, 300, 100, .8, 0, .6); T(1980, 1880, .9, 'sine', .3, .1); }, nueHebi: () => { N(.6, 4200, 6000, .5, 0, 1.6); T(260, 520, .5, 'sawtooth', .1); }, nueBite: () => { N(.2, 900, 4400, .9, 0, 1.2); T(520, 180, .14, 'square', .2); }, nueHit: () => V([240, 170], .13, { vw: 'o', v: .6, rough: 28 }), nueMove: () => V([140, 180, 120], .5, { vw: 'uo', v: .5, rough: 22 }), nueFall: () => { V([r(260, 420), r(90, 140)], .4, { vw: 'ao', v: .5, rough: 24 }); }, nueDie: () => { T(1980, 700, 1.9, 'sine', .55); V([220, 300, 160, 50], 1.9, { vw: 'ao', v: 1, rough: 18, vib: [6, 24] }); }
  });
  for (const k of ['nobusuma', 'furari', 'karasu', 'kamai', 'raiju', 'kasha', 'nue']) for (const n of ['In', 'Act', 'Go', 'Dash', 'Bound', 'Voice', 'Roar', 'Hebi', 'Bite', 'Hit', 'Move', 'Fall', 'Die']) LV[k + n] = { kasha: 1.4, nue: 1.5, nobusuma: .8 }[k] || 1.1; LV.hyu = 1; LV.yumi = 1.6;
  Object.assign(VSTEP, { karasu(e) { if (came(e, 2)) cry('karasuDash', e.x); }, kamai(e) { if (came(e, 1)) cry('kamaiGo', e.x); }, raiju(e) { if (came(e, 1)) cry('raijuAct', e.x); }, kasha(e) { if (came(e, 4)) cry('kashaAct', e.x); } });
}
// 図鑑。言い伝えは調べて書いた
ZUKAN.push(
  { id: 'nobusuma', n: '野衾', y: 'のぶすま', w: '第三幕の空', t: '山にすみ、夜道の人の明かりを消す。東京では、飛んできて目や口をふさぐといわれた。絵師の鳥山石燕は、野衾はむささびのことだと書いている。' },
  { id: 'furari', n: 'ふらり火', y: 'ふらりび', w: '第三幕の空', t: '炎に包まれた鳥の妖怪。江戸時代の絵巻では、犬のような顔をしている。説明の文がなく、くわしいことはわからない。供養されない人の魂が変わったものという説がある。' },
  { id: 'karasu', n: '烏天狗', y: 'からすてんぐ', w: '第三幕の空', t: '山伏の姿で、烏のようなくちばしと翼を持つ天狗。空を自在に飛び、剣の術にすぐれる。京の鞍馬山で、幼い牛若丸に剣を教えたという話が名高い。' },
  { id: 'kamai', n: '鎌鼬', y: 'かまいたち', w: '第三幕の空のつむじ風', t: 'つむじ風に乗ってきて、人の肌を切る。飛騨では三人連れの神だという。初めの者が転ばせ、次の者が切り、三番めの者が薬をぬるので、血も出ず痛みもない。' },
  { id: 'raiju', n: '雷獣', y: 'らいじゅう', w: '第三幕の雲の上', t: '雷とともに空から落ちてくる獣。子犬や狸に似て、するどい爪を持つと書かれることが多い。絵師の谷文晁の話では、とうもろこしが好物だという。' },
  { id: 'kasha', n: '火車', y: 'かしゃ', w: '第三幕の中ほど', big: 1, t: '葬式の時、黒雲と嵐を連れて現れ、行いの悪い人の亡きがらを奪っていく。年を取った猫がこれになるともいう。二度葬式をして、だます土地もあった。' },
  { id: 'nue', n: '鵺', y: 'ぬえ', w: '第三幕の終わり', big: 1, t: '『平家物語』では、夜ごと黒雲とともに御所を襲い、帝を苦しめた。弓の名人、源頼政が射落とすと、頭は猿、胴は狸、尾は蛇、手足は虎だった。鳴く声は、鵺という鳥に似ていたという。' });
