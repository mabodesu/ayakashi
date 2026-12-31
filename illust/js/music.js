// 背景音楽。楽譜(文字列)から、三味線・尺八・太鼓・低音・歪んだ弦の音を計算で作り、切れ目なく繰り返す。
// 音の書き方: 「d5:3」= 高さ:長さ(16分音符いくつ分)。「r」は休み。1小節は16。
function MusicLib() {
  const SR = 32000, N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const freq = s => { const m = /^([a-g])([b#]?)(\d)$/.exec(s); return 440 * 2 ** ((N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const MIX = { shami: 1.55, koto: 1.3, flute: .72, bass: .85, gtr: 1.45, pad: 1 }; // 楽器ごとの音量の釣り合い
  let seed = 1; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9E3779B9 | 0; return ((seed ^ seed >>> 13) >>> 0) / 2147483648 - 1; };
  function render(song) {
    seed = 7; const st16 = 60 / song.bpm / 4, len = Math.round(song.bars * 16 * st16 * SR), L = new Float32Array(len), R = new Float32Array(len), WL = new Float32Array(len);
    // 曲の長さで折り返して書くので、余韻も含めて継ぎ目が出ない
    const put = (t0, buf, v, pan = 0, wet = .2) => { const s0 = Math.round(t0 * SR), l = v * Math.cos((pan + 1) * Math.PI / 4), r = v * Math.sin((pan + 1) * Math.PI / 4); for (let i = 0; i < buf.length; i++) { const k = (s0 + i) % len; L[k] += buf[i] * l; R[k] += buf[i] * r; WL[k] += buf[i] * v * wet; } };
    const memo = {}, once = (k, f) => memo[k] || (memo[k] = f());
    const I = {
      // 弦をはじく音 (Karplus-Strong)。三味線は短く明るく、琴は長く柔らかく
      pluck(f, d, bright, damp, buzz) { const n = Math.round(Math.min(d, 2.6) * SR), b = new Float32Array(n), P = SR / f, M = Math.ceil(P) + 2, q = new Float32Array(M); let lp = 0; for (let i = 0; i < M; i++) { lp += (rnd() - lp) * bright; q[i] = lp; } let w = 0, prev = 0; const rd = P - .5; for (let i = 0; i < n; i++) { let p = w - rd; if (p < 0) p += M; const a = p | 0, fr = p - a, x = q[a] * (1 - fr) + q[(a + 1) % M] * fr, y = (x + prev) * .5 * damp; prev = x; q[w] = y; w = (w + 1) % M; b[i] = buzz ? Math.tanh(x * 2.6 + .25 * Math.sin(x * 9)) * .7 : x; } const rel = Math.min(n, 500); for (let i = 0; i < rel; i++) b[n - 1 - i] *= i / rel; return b; },
      shami(f, d) { const b = I.pluck(f, Math.max(.16, Math.min(d * 1.15, .7)), .85, .986, true); let p = 0; for (let i = 0; i < 700; i++) { p += (rnd() - p) * .35; b[i] += p * (1 - i / 700) * .8; } return b; },
      koto(f, d) { return I.pluck(f, 2.4, .5, .9965, false); },
      flute(f, d) { const n = Math.round((d + .12) * SR), b = new Float32Array(n); let ph = 0, lp = 0, hp = 0; for (let i = 0; i < n; i++) { const t = i / SR, scoop = 1 - .035 * Math.exp(-t * 22), vib = 1 + .009 * Math.min(1, Math.max(0, t - .18) * 4) * Math.sin(t * 34.5); ph += f * scoop * vib / SR * 6.28318; const e = Math.min(1, t / .045) * Math.min(1, Math.max(0, (d + .1 - t) / .09)), x = rnd(); lp += (x - lp) * .28; hp += (lp - hp) * .06; b[i] = e * (Math.sin(ph) + .34 * Math.sin(2 * ph) + .2 * Math.sin(3 * ph) + .06 * Math.sin(5 * ph) + (lp - hp) * (.3 + 1.1 * Math.exp(-t * 26))) * .62; } return b; },
      bass(f, d) { const n = Math.round(d * SR), b = new Float32Array(n); let a = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const t = i / SR; a = (a + f / SR) % 1; const s = (a * 2 - 1) * .7 + (a < .5 ? .4 : -.4), c = .05 + .22 * Math.exp(-t * 13); y1 += (s - y1) * c; y2 += (y1 - y2) * c; b[i] = Math.tanh(y2 * 2.2) * Math.min(1, t * 400) * Math.min(1, (d - t) * 90); } return b; },
      // 歪んだ弦(5度の和音)。mute で刻み
      gtr(f, d, mute) { const n = Math.round(d * SR), b = new Float32Array(n), F = [f, f * 1.4983, f * 2, f * 1.004, f * 2.991], a = [0, .3, .6, .5, .1]; let y = 0, z = 0, h = 0; for (let i = 0; i < n; i++) { const t = i / SR; let s = 0; for (let k = 0; k < 5; k++) { a[k] = (a[k] + F[k] / SR) % 1; s += (a[k] * 2 - 1) * (k === 4 ? .25 : 1); } const e = mute ? Math.exp(-t * 17) : Math.min(1, (d - t) * 30) * (.8 + .2 * Math.exp(-t * 4)); s = Math.tanh(s * 1.5 * (mute ? .4 + e : 1)); const c = mute ? .2 : .36; y += (s - y) * c; z += (y - z) * c; h += (z - h) * .022; b[i] = (z - h) * e * Math.min(1, t * 500); } return b; },
      taiko(f, dec) { const n = Math.round(dec * 5 * SR), b = new Float32Array(n); let ph = 0, lp = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += f * (1 + 1.3 * Math.exp(-t * 38)) / SR * 6.28318; lp += (rnd() - lp) * .22; b[i] = Math.tanh((Math.sin(ph) + .3 * Math.sin(ph * 1.59)) * Math.exp(-t / dec) * 1.6 + lp * 2 * Math.exp(-t * 60)); } return b; },
      snare() { const n = .19 * SR | 0, b = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const t = i / SR, x = rnd(); b[i] = (x - p) * .5 * Math.exp(-t * 22) + Math.sin(t * 6.283 * (190 + 90 * Math.exp(-t * 60))) * .7 * Math.exp(-t * 26); p = x * .6; } return b; },
      hat(o) { const n = (o ? .22 : .05) * SR | 0, b = new Float32Array(n); let p = 0, q = 0; for (let i = 0; i < n; i++) { const x = rnd(), h = x - p; p = x; b[i] = (h - q) * .35 * Math.exp(-i / SR * (o ? 16 : 75)); q = h; } return b; },
      bell(f, dec) { const n = dec * 5 * SR | 0, b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; let s = 0; for (const [m, a] of [[1, 1], [1.51, .6], [2.32, .5], [2.98, .3], [4.1, .2]]) s += Math.sin(6.283 * f * m * t) * a * Math.exp(-t * m / dec); b[i] = s * .4; } return b; },
      wood() { const n = .12 * SR | 0, b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; b[i] = (Math.sin(6.283 * 1180 * t) + .6 * Math.sin(6.283 * 1810 * t)) * Math.exp(-t * 48); } return b; },
      pad(f, d) { const n = Math.round((d + .5) * SR), b = new Float32Array(n), a = [0, .3, .6]; let y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / SR; let s = 0; [1, 1.006, .994].forEach((m, k) => { a[k] = (a[k] + f * m / SR) % 1; s += a[k] * 2 - 1; }); y += (s - y) * .06; z += (y - z) * .06; b[i] = z * .5 * Math.min(1, t * 3) * Math.min(1, (d + .5 - t) * 2); } return b; }
    };
    const DR = { K: ['taiko', [58, .13], .55, 0, .08], O: ['taiko', [74, .34], .5, -.15, .4], o: ['taiko', [105, .2], .42, .3, .35], t: ['taiko', [330, .05], .42, .35, .2], S: ['snare', [], .62, 0, .22], h: ['hat', [0], .3, .3, .02], H: ['hat', [1], .32, .3, .05], k: ['bell', [2150, .07], .26, -.5, .2], W: ['wood', [], .5, .1, .5], G: ['bell', [196, .9], .5, 0, .6] };
    for (const tr of song.tracks) {
      let pos = tr.at * 16;
      if (tr.drums) { for (const bar of tr.drums) { for (const lane of bar.split('|')) [...lane].forEach((c, i) => { const q = DR[c]; if (q) { const v = i % 4 === 0 ? 1 : .82; put((pos + i) * st16, once(c, () => I[q[0]](...q[1])), q[2] * v * (tr.v || 1), q[3], q[4]); } }); pos += 16; } continue; }
      for (const tok of tr.notes.trim().split(/\s+/)) { const [n, l] = tok.split(':'), d = +l; if (n !== 'r') { const mute = n.endsWith('!'), nm = mute ? n.slice(0, -1) : n; put(pos * st16 + (tr.lag || 0), once(tr.i + n + d, () => I[tr.i](freq(nm), d * st16 * (tr.gate || 1), mute)), tr.v * MIX[tr.i], tr.pan || 0, tr.wet ?? .25); } pos += d; }
      if (pos % 16) throw new Error('小節の長さが合いません: ' + tr.i + ' ' + tr.at + ' → ' + pos);
    }
    // 響き。2周して余韻も輪にする
    const combs = [1187, 1423, 1601, 1867].map(m => ({ b: new Float32Array(m), i: 0, z: 0 })), ap = [241, 83].map(m => ({ b: new Float32Array(m), i: 0 })), off = 420;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < len; i++) { let s = 0; for (const c of combs) { const y = c.b[c.i]; c.z += (y - c.z) * .55; c.b[c.i] = WL[i] + c.z * .8; c.i = (c.i + 1) % c.b.length; s += y; } for (const a of ap) { const y = a.b[a.i], x = s + y * .5; a.b[a.i] = x; s = y - x * .5; a.i = (a.i + 1) % a.b.length; } if (pass) { L[i] += s * .3; R[(i + off) % len] += s * .3; } }
    if (song.raw) return { L, R, sr: SR };
    let pk = 0; for (let i = 0; i < len; i++) { L[i] = Math.tanh(L[i] * .7); R[i] = Math.tanh(R[i] * .7); pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); } for (let i = 0; i < len; i++) { L[i] *= .9 / pk; R[i] *= .9 / pk; }
    return { L, R, sr: SR };
  }
  const rep = (s, n) => Array(n).fill(s).join(' '), RB = {}; // 根音の刻み
  const gal = n => `${n}:2 ${n}:1 ${n}:1 ${n}:2 ${n}:1 ${n}:1 ${n}:2 ${n}:1 ${n}:1 ${n}:2 ${n}:2`, chug = (n, u) => `${n}!:2 ${n}!:1 ${n}!:1 ${n}!:2 ${u}:2 ${n}!:2 ${n}!:1 ${n}!:1 ${u}:4`;
  const SONGS = {
    // 第一幕 夜の江戸の町: 都節の三味線と太鼓を、疾走する低音と歪んだ弦に乗せる
    stage1: (() => {
      const A = `d5:3 eb5:3 d5:2 a4:2 bb4:2 a4:2 g4:2  a4:3 a4:3 g4:2 a4:4 d4:2 g4:2  bb4:3 a4:3 bb4:2 d5:4 eb5:2 d5:2  c5:3 bb4:3 g4:2 c5:2 d5:2 eb5:2 c5:2
        d5:3 eb5:3 g5:2 a5:4 g5:2 eb5:2  d5:3 eb5:1 d5:2 bb4:2 a4:8  bb4:2 d5:2 eb5:2 d5:2 bb4:2 a4:2 g4:2 bb4:2  a4:6 bb4:2 a4:2 a4:1 a4:1 a4:4`;
      const B = `g5:6 a5:2 bb5:8  a5:4 g5:4 eb5:4 g5:4  d5:12 eb5:2 g5:2  a5:6 g5:2 eb5:4 d5:4  eb5:6 g5:2 bb5:8  c6:4 bb5:4 g5:4 bb5:4  a5:16  a5:4 bb5:4 a5:4 g5:4`;
      const ra = ['d', 'd', 'bb', 'c', 'd', 'd', 'bb', 'a'], rb = ['g', 'g', 'd', 'd', 'eb', 'eb', 'a', 'a'], bs = r => r.map(n => gal(n + (n === 'a' || n === 'bb' ? 1 : 2))).join(' '), gt = r => r.map(n => { const o = n === 'a' || n === 'bb' || n === 'g' ? 2 : 3; return chug(n + o, n + o); }).join(' '), long = r => r.filter((_, i) => i % 2 === 0).map(n => `${n + (n === 'a' || n === 'g' ? 2 : 3)}:16 ${n + (n === 'a' || n === 'g' ? 2 : 3)}:16`).join(' ');
      const d1 = 'K.....K.K.......|....S.......S...|h.h.h.h.h.h.h.h.|..k...k...k...k.', d2 = 'K..K..K.K..K....|....S.......S..S|h.h.h.h.h.h.h.H.|O...........o.o.', fill = 'O..O..O.O.o.o.o.|....S...S.S.SSSS|t.tt.tt.t.t.tttt', intro = 'O.....O...O.....|t..t..t.t..t..t.|............W...', d3 = 'K...K...K...K...|....S.......S...|h.hhh.hhh.hhh.hh|O.......O.....o.';
      const riff = 'd4:2 d4:1 d4:1 eb4:2 d4:2 a3:2 d4:2 g4:2 eb4:2';
      return { bpm: 150, bars: 36, tracks: [
        { at: 0, drums: [intro, intro, intro, fill, d1, d1, d1, d2, d1, d1, d1, fill, d1, d2, d1, d2, d1, d2, d1, fill, d3, d3, d3, d2, d3, d3, d3, fill, intro, intro, 'O.o.O.o.O.o.O.o.|t.t.t.t.tttttttt', fill, d2, d2, d2, fill], v: 1 },
        { at: 0, i: 'shami', v: .62, pan: -.2, wet: .3, notes: rep(riff, 4) + ' ' + A }, { at: 12, i: 'shami', v: .58, pan: -.3, wet: .3, notes: A }, { at: 28, i: 'shami', v: .62, pan: -.2, wet: .3, notes: rep(riff, 8) },
        { at: 12, i: 'flute', v: .42, pan: .15, wet: .55, notes: 'd5:8 eb5:4 d5:4 a4:16 bb4:8 d5:8 c5:8 eb5:8 d5:4 g5:4 a5:8 d5:16 bb4:8 g4:8 a4:16' }, { at: 20, i: 'flute', v: .55, pan: 0, wet: .6, notes: B }, { at: 28, i: 'flute', v: .42, pan: .2, wet: .7, notes: 'r:32 a5:6 bb5:2 a5:8 g5:4 eb5:4 d5:8  r:16 a4:4 bb4:4 d5:4 eb5:4 g5:8 eb5:8 d5:16' },
        { at: 20, i: 'shami', v: .4, pan: -.5, wet: .2, notes: ['g4', 'g4', 'd4', 'd4', 'eb4', 'eb4', 'a4', 'a4'].map(n => `${n}:2 d5:1 d5:1 ${n}:2 d5:2 ${n}:2 d5:1 d5:1 ${n}:2 eb5:2`).join(' ') },
        { at: 2, i: 'bass', v: .5, wet: 0, gate: .92, notes: gal('d2') + ' ' + gal('d2') + ' ' + bs(ra) + ' ' + bs(ra) + ' ' + bs(rb) + ' ' + rep(gal('d2'), 4) + ' ' + rep(gal('d2'), 2) + ' ' + gal('bb1') + ' ' + gal('a1') },
        { at: 4, i: 'gtr', v: .3, pan: .5, wet: .1, notes: gt(ra) + ' ' + gt(ra) }, { at: 12, i: 'gtr', v: .28, pan: -.6, lag: .012, wet: .1, notes: gt(ra) }, { at: 20, i: 'gtr', v: .27, pan: .55, wet: .15, notes: long(rb) }, { at: 20, i: 'gtr', v: .27, pan: -.55, lag: .014, wet: .15, notes: long(rb) }, { at: 32, i: 'gtr', v: .3, pan: .3, wet: .1, notes: gt(['d', 'd', 'bb', 'a']) },
        { at: 20, i: 'koto', v: .3, pan: .45, wet: .5, notes: ['g4 bb4 d5 g5', 'g4 bb4 eb5 g5', 'd4 a4 d5 a5', 'd4 g4 a4 d5', 'eb4 bb4 eb5 g5', 'eb4 g4 bb4 eb5', 'a4 d5 eb5 a5', 'a4 bb4 d5 eb5'].map(b => { const q = b.split(' '); return [...q, q[2], q[1], q[2], q[3]].map(n => n + ':2').join(' '); }).join(' ') }
      ] };
    })(),
    // 中ボス: 鐘と締太鼓で追い立て、低音と歪んだ弦が同じ形をくり返す
    mid: (() => {
      const g1 = 'd3!:1 d3!:1 d3:2 d3!:1 d3!:1 eb3:2 d3!:1 d3!:1 f3:2 eb3:2 d3:2', g2 = 'd3!:1 d3!:1 d3:2 d3!:1 d3!:1 g3:2 f3!:1 f3!:1 eb3:2 c3:2 eb3:2', gg = `${g1} ${g1} ${g1} ${g2}`, bb = gg.replace(/!/g, '').replace(/([a-g]b?)3/g, '$12');
      const M = 'd5:3 eb5:3 d5:2 a4:4 d5:4  f5:3 eb5:3 d5:2 eb5:8  g5:3 f5:3 eb5:2 d5:4 bb4:4  a4:2 bb4:2 d5:2 eb5:2 d5:8', S = 'd5:1 d5:1 a4:1 d5:1 eb5:2 d5:2 a4:1 a4:1 bb4:1 a4:1 g4:2 a4:2  d5:1 d5:1 a4:1 d5:1 f5:2 eb5:2 d5:2 bb4:2 a4:4';
      const a = 'K..K..K.K..K..K.|....S.......S..S|t.tt.tt.t.tt.ttt|k.......k.......', b = 'K.K.K.K.K.K.K.K.|....S.......S...|hhhhhhhhhhhhhhhh|O..O..O.O..O..O.', f = 'O.O.OOO.O.O.OOOO|....S.S.S.S.SSSS|k.k.k.k.k.k.kkkk';
      return { bpm: 164, bars: 16, tracks: [{ at: 0, drums: [a, a, a, f, a, a, a, f, b, b, b, f, b, b, b, f] }, { at: 0, i: 'gtr', v: .32, pan: -.5, wet: .1, notes: rep(gg, 4) }, { at: 4, i: 'gtr', v: .28, pan: .5, lag: .013, wet: .1, notes: rep(gg, 3) }, { at: 0, i: 'bass', v: .5, wet: 0, gate: .94, notes: rep(bb, 4) },
        { at: 0, i: 'shami', v: .56, pan: -.15, wet: .3, notes: rep(S, 4) }, { at: 8, i: 'flute', v: .55, pan: .1, wet: .55, notes: rep(M, 2) }, { at: 12, i: 'shami', v: .5, pan: .25, wet: .3, notes: M }, { at: 8, i: 'pad', v: .3, pan: -.2, wet: .7, notes: 'd4:32 g4:32 d4:32 a4:32' }] };
    })(),
    // がしゃどくろ: 半音でにじり寄る低音と、地鳴りの大太鼓
    boss: (() => {
      const g1 = 'e2!:1 e2!:1 e2!:2 f2:2 e2!:1 e2!:1 e2!:2 bb2:2 a2:2 f2:2', g2 = 'e2!:1 e2!:1 e2!:2 g2:2 e2!:1 e2!:1 e2!:2 f2:2 d2:2 f2:2', r1 = `${g1} ${g1} ${g1} ${g2}`, up = r1.replace(/([a-g]b?)2/g, '$13'), lo = r1.replace(/!/g, '').replace(/([a-g]b?)2/g, (m, n) => n + (n === 'a' || n === 'bb' ? 1 : 2));
      const m1 = `e5:4 f5:4 e5:4 b4:4  c5:6 b4:2 a4:8  e5:4 f5:4 a5:4 b5:4  c6:6 b5:2 a5:4 f5:4  e5:4 f5:4 e5:4 b4:4  a4:4 b4:4 c5:4 e5:4  f5:8 e5:4 c5:4  b4:16`;
      const d1 = 'K.K...K.K.K...K.|....S.......S...|hhhhhhhhhhhhhhhh|O.......O.......', d2 = 'KKK.KKK.KKK.K.K.|....S.......S..S|h.h.h.h.h.h.h.H.|O..O..O.O..O..O.', f1 = 'O.O.OOO.o.o.oooo|....S...S.S.SSSS|k...k...k.k.kkkk', i1 = 'O...........O.O.|........t.......|G...............';
      return { bpm: 172, bars: 32, tracks: [
        { at: 0, drums: [i1, i1, i1, f1, d1, d1, d1, d2, d1, d1, d1, f1, d2, d2, d2, d2, d2, d2, d2, f1, i1, 'O..O..O.O..O..O.|t.t.t.t.t.t.t.t.', i1, f1, d1, d1, d1, d2, d1, d1, d1, f1] },
        { at: 0, i: 'gtr', v: .34, pan: -.5, wet: .1, notes: rep(up, 8) }, { at: 4, i: 'gtr', v: .3, pan: .5, lag: .013, wet: .1, notes: rep(up, 7) }, { at: 0, i: 'bass', v: .5, wet: 0, gate: .95, notes: rep(lo, 8) },
        { at: 12, i: 'flute', v: .55, pan: .1, wet: .6, notes: m1 }, { at: 24, i: 'flute', v: .5, pan: .1, wet: .6, notes: m1 }, { at: 24, i: 'flute', v: .3, pan: -.4, wet: .6, notes: m1.replace(/(\w+?)(\d):/g, (m, n, o) => n + (o - 1) + ':') },
        { at: 4, i: 'shami', v: .55, pan: -.15, wet: .3, notes: rep('e5:1 e5:1 f5:1 e5:1 b4:2 e5:2 f5:2 e5:2 c5:2 b4:2  a4:1 a4:1 b4:1 a4:1 f4:2 a4:2 b4:2 c5:2 b4:4  e5:1 e5:1 f5:1 e5:1 b4:2 e5:2 a5:2 f5:2 e5:2 c5:2  b4:1 b4:1 c5:1 b4:1 a4:2 f4:2 e4:8', 2) },
        { at: 0, i: 'pad', v: .5, pan: .2, wet: .8, notes: 'e3:64' }, { at: 0, i: 'pad', v: .4, pan: -.3, wet: .8, notes: 'e4:32 f4:32' }, { at: 12, i: 'pad', v: .3, pan: -.2, wet: .7, notes: 'e4:32 a4:32 e4:16 a4:16 f4:16 b4:16' }, { at: 20, i: 'pad', v: .5, pan: -.2, wet: .8, notes: 'e4:16 f4:16 bb4:16 b4:16' },
        { at: 20, i: 'shami', v: .5, pan: .1, wet: .5, notes: 'e4:4 f4:4 e4:8 e4:4 bb4:4 a4:8 e5:2 e5:2 f5:2 e5:2 e5:1 e5:1 e5:1 e5:1 e5:4 b4:1 b4:1 b4:1 b4:1 c5:1 c5:1 c5:1 c5:1 e5:1 e5:1 e5:1 e5:1 f5:1 f5:1 f5:1 f5:1' }
      ] };
    })(),
    // 第三幕 暁の空: 風に乗って駆け上がる、明るい三味線と尺八。低音が翼のように打つ
    stage3: (() => {
      const oct = n => n + (/^[efgab]/.test(n) ? 1 : 2), hi = n => n + (/^[efgab]/.test(n) ? 2 : 3), fly = n => `${n}:1 ${n}:1 ${n}:2 ${n}:1 ${n}:1 ${n}:2 ${n}:1 ${n}:1 ${n}:2 ${n}:2 ${n}:2`, ch3 = n => `${n}!:1 ${n}!:1 ${n}:2 ${n}!:1 ${n}!:1 ${n}:2 ${n}!:1 ${n}!:1 ${n}:2 ${n}:4`;
      const ra = ['e', 'e', 'c', 'd', 'e', 'g', 'a', 'b'], rb = ['c', 'd', 'e', 'e', 'c', 'd', 'g', 'b'], bs = r => r.map(n => fly(oct(n))).join(' '), gt = r => r.map(n => ch3(hi(n))).join(' '), lg = r => r.map(n => `${hi(n)}:16`).join(' ');
      const A = `e5:3 g5:3 a5:2 b5:6 a5:2  g5:3 a5:3 g5:2 e5:4 d5:4  e5:3 g5:3 e5:2 d5:4 b4:4  d5:3 e5:3 g5:2 a5:8  b5:3 a5:3 b5:2 d6:4 b5:4  a5:3 g5:3 a5:2 b5:4 g5:4  e5:2 g5:2 a5:2 b5:2 a5:4 g5:4  b5:12 a5:2 b5:2`;
      const B = `g5:8 e5:4 g5:4  a5:8 f#5:4 a5:4  b5:12 a5:2 b5:2  e6:12 d6:4  c6:8 b5:4 g5:4  a5:8 b5:4 d6:4  b5:16  f#5:4 a5:4 b5:8`;
      const run = 'e4:1 g4:1 a4:1 b4:1 d5:1 e5:1 g5:1 a5:1 b5:2 a5:1 g5:1 e5:2 d5:2';
      const i1 = 'O.......O.......|................|h.h.h.h.h.h.h.h.', i2 = 'O...O...O.O.O.O.|t.t.t.t.tttttttt|h.h.h.h.h.h.h.H.', d1 = 'K.....K.K..K....|....S.......S...|hhh.hhh.hhh.hhh.|O.......O..o..o.', d2 = 'K..K..K.K..K..K.|....S.......S..S|hhh.hhh.hhh.hhH.|O.......O..o.oo.', f = 'O.O.O.O.o.o.oooo|....S...S.S.SSSS|k...k...k.k.kkkk', d3 = 'K...K...K...K...|....S.......S...|h.H.h.H.h.H.h.H.|O.....O...O.....';
      return { bpm: 156, bars: 36, tracks: [
        { at: 0, drums: [i1, i1, i2, f, d1, d1, d1, d2, d1, d1, d2, f, d1, d2, d1, d2, d1, d2, d1, f, d3, d3, d3, d2, d3, d3, d3, f, d2, d2, d2, d2, d2, d2, d2, f] },
        { at: 0, i: 'shami', v: .5, pan: -.2, wet: .35, notes: rep(run, 4) }, { at: 4, i: 'shami', v: .62, pan: -.15, wet: .3, notes: A }, { at: 12, i: 'shami', v: .46, pan: -.35, wet: .3, notes: A }, { at: 12, i: 'flute', v: .5, pan: .1, wet: .6, notes: A }, { at: 20, i: 'flute', v: .58, pan: .05, wet: .65, notes: B }, { at: 28, i: 'shami', v: .62, pan: -.2, wet: .3, notes: A }, { at: 28, i: 'flute', v: .42, pan: .25, wet: .6, notes: B },
        { at: 0, i: 'bass', v: .5, wet: 0, gate: .92, notes: [...ra.slice(0, 4).map(n => fly(oct(n))), bs(ra), bs(ra), bs(rb), bs(ra)].join(' ') }, { at: 4, i: 'gtr', v: .28, pan: .5, wet: .1, notes: gt(ra) + ' ' + gt(ra) }, { at: 12, i: 'gtr', v: .26, pan: -.55, lag: .012, wet: .1, notes: gt(ra) }, { at: 20, i: 'gtr', v: .26, pan: .5, wet: .2, notes: lg(rb) }, { at: 20, i: 'gtr', v: .26, pan: -.5, lag: .014, wet: .2, notes: lg(rb) }, { at: 28, i: 'gtr', v: .29, pan: .4, wet: .1, notes: gt(ra) },
        { at: 20, i: 'koto', v: .34, pan: .45, wet: .5, notes: rb.map(n => { const q = { c: 'c5 e5 g5 b5', d: 'd5 f#5 a5 d6', e: 'e5 g5 b5 e6', g: 'g4 b4 d5 g5', b: 'b4 d5 f#5 b5' }[n].split(' '); return [q[0], q[1], q[2], q[3], q[2], q[1], q[2], q[3]].map(x => x + ':2').join(' '); }).join(' ') }, { at: 20, i: 'pad', v: .3, pan: -.2, wet: .7, notes: 'c4:16 d4:16 e4:32 c4:16 d4:16 g4:16 b3:16' }
      ] };
    })(),
    // 第三幕の終わり: 夜に鳴く細い笛と、黒雲のように渦巻く低い弦
    boss3: (() => {
      const g1 = 'c#3!:1 c#3!:1 c#3!:1 c#3:2 c#3!:1 d3:2 c#3!:1 c#3!:1 c#3!:1 g3:2 f#3:1 d3:2', g2 = 'c#3!:1 c#3!:1 c#3!:1 c#3:2 c#3!:1 e3:2 c#3!:1 c#3!:1 c#3!:1 d3:2 b2:1 d3:2', u = `${g1} ${g1} ${g1} ${g2}`, hiU = u.replace(/c#3/g, 'f#3').replace(/(?<![a-g#])d3/g, 'g3').replace(/e3/g, 'a3').replace(/b2/g, 'e3'), lo = s => s.replace(/!/g, '').replace(/([a-g]#?)(\d)/g, (m, n, o) => n + (o - 1));
      const cryN = 'g#5:12 r:4 g5:12 r:4 r:16 g#5:6 r:2 g5:6 r:2', M = 'c#5:3 d5:3 c#5:2 g#4:8  c#5:3 e5:3 d5:2 c#5:8  f#5:3 g5:3 f#5:2 d5:4 c#5:4  d5:2 c#5:2 b4:2 g#4:2 c#5:8  g#5:6 a5:2 g#5:4 e5:4  f#5:4 d5:4 c#5:8  a5:4 g#5:4 e5:4 d5:4  c#5:4 d5:4 g#4:8';
      const i1 = 'O...........O...|................|G...............', d1 = 'K..K..K.K..K..K.|....S.......S...|hhhhhhhhhhhhhhhh|O...............', d2 = 'K.K.K.K.K.K.K.K.|....S..S....S..S|hhhhhhhhhhhhhhhH|O..O..O.O..O..O.', f = 'O.OOO.OOo.oooooo|....S...S.S.SSSS|k..k..k.k..k.kkk';
      return { bpm: 176, bars: 32, tracks: [
        { at: 0, drums: [i1, i1, i1, f, d1, d1, d1, d2, d1, d1, d1, f, d2, d2, d2, d2, d2, d2, d2, f, i1, d1, i1, f, d2, d2, d2, d2, d2, d2, d2, f] }, { at: 0, i: 'gtr', v: .33, pan: -.5, wet: .1, notes: [u, u, u, hiU, u, u, hiU, u].join(' ') }, { at: 4, i: 'gtr', v: .3, pan: .5, lag: .013, wet: .1, notes: [u, u, hiU, u, u, hiU, u].join(' ') }, { at: 0, i: 'bass', v: .5, wet: 0, gate: .94, notes: [u, u, u, hiU, u, u, hiU, u].map(lo).join(' ') },
        { at: 0, i: 'flute', v: .5, pan: .3, wet: .9, notes: cryN }, { at: 20, i: 'flute', v: .5, pan: -.3, wet: .9, notes: cryN }, { at: 4, i: 'shami', v: .58, pan: -.15, wet: .3, notes: M }, { at: 12, i: 'flute', v: .55, pan: .1, wet: .6, notes: M }, { at: 24, i: 'flute', v: .55, pan: .1, wet: .6, notes: M }, { at: 24, i: 'shami', v: .5, pan: -.2, wet: .3, notes: M }, { at: 0, i: 'pad', v: .5, pan: .2, wet: .8, notes: 'c#3:64' }, { at: 12, i: 'pad', v: .32, pan: -.2, wet: .7, notes: 'f#4:32 g#4:32 c#4:32' }, { at: 24, i: 'pad', v: .32, pan: -.2, wet: .7, notes: 'f#4:32 c#4:32' }
      ] };
    })(),
    // 第四幕 からくり屋敷: 時計のように刻む木の音と琴。抜き足さし足の低音に、とぼけた三味線
    stage4: (() => {
      const kz = { d: 'd4 a4 d5 a4 eb5 a4 d5 a4', g: 'g4 bb4 d5 bb4 g5 bb4 d5 bb4', eb: 'eb4 g4 bb4 g4 d5 g4 bb4 g4', a: 'a3 eb4 a4 eb4 bb4 eb4 a4 eb4', bb: 'bb3 d4 a4 d4 bb4 d4 a4 d4', c: 'c4 g4 c5 g4 d5 g4 c5 g4' }, kt = r => r.map(n => kz[n].split(' ').map(x => x + ':2').join(' ')).join(' '), lo = n => n + (/^(a|bb)/.test(n) ? 1 : 2), sn = r => r.map(n => `${lo(n)}:2 r:2 ${lo(n)}:1 r:3 ${lo(n)}:2 r:2 ${lo(n)}:1 ${lo(n)}:1 r:2`).join(' '), wk = r => r.map(n => `${lo(n)}:3 ${lo(n)}:1 r:2 ${lo(n)}:2 ${lo(n)}:3 ${lo(n)}:1 ${lo(n)}:2 ${lo(n)}:2`).join(' ');
      const ra = ['d', 'd', 'eb', 'd', 'g', 'eb', 'a', 'd'], rb = ['g', 'g', 'bb', 'd', 'c', 'eb', 'a', 'a'];
      const A = `r:2 d5:1 eb5:1 d5:2 a4:2 r:2 bb4:2 a4:4  r:2 d5:1 eb5:1 g5:2 eb5:2 d5:4 r:4  r:2 eb5:1 g5:1 eb5:2 bb4:2 r:2 d5:2 bb4:4  a4:2 bb4:2 a4:2 g4:2 a4:8  r:2 g5:1 a5:1 g5:2 d5:2 r:2 eb5:2 d5:4  eb5:2 d5:2 bb4:2 g4:2 bb4:8  a4:3 bb4:1 a4:2 eb4:2 a4:3 bb4:1 d5:4  d5:2 r:2 d5:2 r:2 a4:2 r:2 d4:4`;
      const B = `g5:6 a5:2 bb5:4 a5:4  g5:4 d5:4 g5:8  f5:6 g5:2 f5:4 d5:4  a5:12 r:4  g5:6 eb5:2 c5:4 eb5:4  g5:4 bb5:4 g5:8  a5:6 bb5:2 a5:4 eb5:4  d5:4 eb5:4 a4:8`;
      const c0 = 'W...k...W...k...|................', c1 = 'W.k.W.k.W.k.W.kk|K.......K.......', d1 = 'K.....K...K.....|....t.......t.t.|W.k.W.k.W.k.W.k.|h.h.h.h.h.h.h.h.', d2 = 'K.....K...K..K..|....t..t....t.tt|W.k.W.k.W.kkW.kk|h.h.h.h.h.h.h.H.', d3 = 'K..K..K.K..K..K.|....S.......S...|W.kkW.kkW.kkW.kk|h.hhh.hhh.hhh.hh', f = 'O...o...O.o.o.o.|W.W.W.W.WWWWWWWW|k.k.k.k.k.k.kkkk', g = 'O...............|W.......W.......|G...............';
      return { bpm: 118, bars: 32, tracks: [
        { at: 0, drums: [g, c0, c0, c1, d1, d1, d1, d2, d1, d1, d1, f, d3, d3, d3, d2, d3, d3, d3, f, g, c0, c0, c1, d3, d3, d3, d2, d3, d3, d3, f] },
        { at: 0, i: 'koto', v: .42, pan: .4, wet: .5, notes: [kt(['d', 'd', 'eb', 'd']), kt(ra), kt(rb), kt(['d', 'eb', 'a', 'd']), kt(ra)].join(' ') }, { at: 4, i: 'shami', v: .6, pan: -.2, wet: .3, notes: A }, { at: 12, i: 'flute', v: .52, pan: .05, wet: .7, notes: B }, { at: 24, i: 'shami', v: .58, pan: -.2, wet: .3, notes: A }, { at: 24, i: 'flute', v: .34, pan: .25, wet: .8, notes: A },
        { at: 2, i: 'bass', v: .5, wet: 0, gate: .8, notes: [sn(['eb', 'd']), sn(ra), wk(rb), sn(['d', 'eb', 'a', 'd']), wk(ra)].join(' ') }, { at: 12, i: 'shami', v: .34, pan: -.5, wet: .2, notes: rb.map(n => { const x = n + 4; return `r:2 ${x}:1 ${x}:1 r:2 ${x}:2 r:2 ${x}:1 ${x}:1 r:2 ${x}:2`; }).join(' ') }, { at: 0, i: 'pad', v: .3, pan: -.2, wet: .8, notes: 'd3:32 eb3:16 d3:16' }, { at: 12, i: 'pad', v: .3, pan: -.2, wet: .7, notes: 'g3:32 bb3:16 d4:16 c4:16 eb4:16 a3:32 d3:32 a3:16 d3:16' }
      ] };
    })(),
    // 第四幕の終わり: 余裕たっぷりの足どりが、だんだん狂った時計になる
    boss4: (() => {
      const g1 = 'd3!:2 d3:1 d3!:1 eb3:2 d3!:2 g3:2 d3!:1 d3!:1 eb3:2 a3:2', g2 = 'd3!:2 d3:1 d3!:1 eb3:2 d3!:2 bb3:2 a3!:1 g3!:1 eb3:2 c#3:2', up = s => s.replace(/bb3/g, 'eb4').replace(/a3/g, 'd4').replace(/(?<!b)g3/g, 'c4').replace(/eb3/g, 'ab3').replace(/(?<![a-z#])d3/g, 'g3').replace(/c#3/g, 'f#3'), u = `${g1} ${g1} ${g1} ${g2}`, v = up(u), lo = s => s.replace(/!/g, '').replace(/([a-g][#b]?)(\d)/g, (m, n, o) => n + (o - 1));
      const M = 'd5:3 eb5:1 d5:2 a4:2 bb4:4 a4:4  d5:3 eb5:1 g5:2 eb5:2 d5:8  g5:3 a5:1 g5:2 eb5:2 d5:4 bb4:4  a4:2 bb4:2 d5:2 eb5:2 d5:8  a5:3 bb5:1 a5:2 g5:2 a5:8  g5:2 eb5:2 d5:2 bb4:2 d5:8  eb5:2 d5:2 c#5:2 d5:2 eb5:2 g5:2 a5:4  bb5:4 a5:4 d5:8', F = 'a5:12 bb5:4  a5:8 eb5:8  g5:12 a5:4  g5:4 eb5:4 d5:8  bb5:12 a5:4  g5:8 bb5:8  a5:4 g5:4 eb5:4 c#5:4  d5:16';
      const i1 = 'O.......O.......|W...W...W...W...|G...............', d1 = 'K..K..K.K.K..K..|....S.......S...|h.hhh.hhh.hhh.hh|W...W...W...W...', d2 = 'K.K.K.K.K.K.K.K.|....S..S....S.SS|hhhhhhhhhhhhhhhH|W.W.W.W.W.W.W.W.', f = 'O.OO.OO.o.oooooo|....S...S.S.SSSS|W.W.W.W.WWWWWWWW', ar = r => r.map(q => { const [a, b, c, d] = q.split(' '); return [a, b, c, d, c, b, a, b, c, d, c, b, a, b, c, d].map(x => x + ':1').join(' '); }).join(' '), k1 = 'd4 a4 d5 eb5', k2 = 'eb4 g4 bb4 d5', k3 = 'g4 bb4 d5 g5', k4 = 'a4 c#5 eb5 a5';
      return { bpm: 164, bars: 32, tracks: [
        { at: 0, drums: [i1, i1, i1, f, d1, d1, d1, d2, d1, d1, d1, f, d2, d2, d2, d2, d2, d2, d2, f, i1, i1, d1, f, d2, d2, d2, d2, d2, d2, d2, f] }, { at: 0, i: 'gtr', v: .32, pan: -.5, wet: .1, notes: [u, u, v, u, v, u, v, u].join(' ') }, { at: 4, i: 'gtr', v: .29, pan: .5, lag: .013, wet: .1, notes: [u, v, u, v, u, v, u].join(' ') }, { at: 0, i: 'bass', v: .5, wet: 0, gate: .94, notes: [u, u, v, u, v, u, v, u].map(lo).join(' ') },
        { at: 4, i: 'shami', v: .6, pan: -.15, wet: .3, notes: M }, { at: 12, i: 'flute', v: .54, pan: .1, wet: .6, notes: F }, { at: 12, i: 'koto', v: .3, pan: .45, wet: .5, notes: ar([k1, k1, k2, k2, k3, k3, k4, k1]) }, { at: 24, i: 'shami', v: .56, pan: -.2, wet: .3, notes: M }, { at: 24, i: 'flute', v: .5, pan: .15, wet: .6, notes: M }, { at: 24, i: 'koto', v: .28, pan: .45, wet: .5, notes: ar([k1, k1, k2, k1, k3, k2, k4, k1]) }, { at: 0, i: 'pad', v: .45, pan: .2, wet: .8, notes: 'd3:64' }, { at: 20, i: 'pad', v: .4, pan: -.2, wet: .8, notes: 'g3:32 a3:32' }
      ] };
    })(),
    // 第五幕 夏祭りの太鼓合戦: 参道のお囃子。篠笛と鉦(かね)、三味線
    fes1: (() => {
      const A = `e5:4 g5:2 a5:2 b5:4 a5:4  g5:2 a5:2 g5:2 e5:2 d5:8  e5:4 g5:2 a5:2 b5:2 d6:2 b5:4  a5:12 r:4  b5:2 b5:2 a5:2 g5:2 a5:4 e5:4  g5:2 g5:2 e5:2 d5:2 e5:8  d5:2 e5:2 g5:2 a5:2 b5:4 a5:2 g5:2  e5:12 r:4`, B = `d6:6 b5:2 a5:8  b5:4 a5:4 g5:4 e5:4  g5:6 a5:2 b5:8  a5:16  d6:6 e6:2 d6:4 b5:4  a5:4 b5:4 g5:8  e5:4 g5:4 a5:4 b5:4  e5:16`;
      const r = ['e', 'e', 'g', 'a', 'a', 'e', 'd', 'e'], q = ['d', 'e', 'g', 'a', 'd', 'g', 'a', 'e'], lo = n => n + (n === 'a' ? 1 : 2), bs = L => L.map(n => `${lo(n)}:4 ${lo(n)}:2 ${lo(n)}:2 ${lo(n)}:4 ${lo(n)}:2 ${lo(n)}:2`).join(' '), sh = L => L.map(n => { const o = n + (n === 'a' ? 3 : 4), f = { e: 'b4', g: 'd5', a: 'e4', d: 'a4' }[n]; return `r:2 ${f}:2 ${o}:2 ${f}:2 r:2 ${f}:2 ${o}:1 ${o}:1 ${f}:2`; }).join(' ');
      const i1 = 'O...O...O.O.O...|k...k...k.k.k...', i2 = 'O.O.O.O.O...O...|k.k.k.k.k.k.k.k.', d1 = 'K.......K.......|k.kkk.kkk.kkk.kk|....t.......t...', d2 = 'K.....K.K...K...|k.kkk.kkk.kkk.kk|....t.......t.tt|h...h...h...h...', f = 'K...K...K.K.K...|kkkkkkkkkkkkkkkk|t.t.t.t.t.t.tttt', e = 'O...............|k...............|G...............';
      return { bpm: 120, bars: 26, tracks: [{ at: 0, drums: [i1, i2, d1, d1, d1, d1, d1, d1, d1, f, d2, d2, d2, d2, d2, d2, d2, f, d2, d2, d2, d2, d2, d2, f, e], v: .9 }, { at: 2, i: 'flute', v: .6, pan: .1, wet: .45, notes: A }, { at: 10, i: 'flute', v: .62, pan: .1, wet: .45, notes: B }, { at: 18, i: 'flute', v: .6, pan: .1, wet: .45, notes: A }, { at: 18, i: 'shami', v: .5, pan: -.25, wet: .3, notes: A }, { at: 2, i: 'shami', v: .42, pan: -.35, wet: .25, notes: sh([...r, ...q]) }, { at: 2, i: 'bass', v: .5, wet: 0, gate: .85, notes: bs([...r, ...q, ...r]) }, { at: 10, i: 'koto', v: .3, pan: .45, wet: .45, notes: sh(q) }] };
    })(),
    // 踊りやぐら: 1小節ごとの掛け合い。前の小節は高い笛、答える小節は三味線
    fes2: (() => {
      const Q = ['a5:4 c6:2 a5:2 g5:4 e5:4', 'g5:2 a5:2 c6:4 d6:8', 'e6:4 d6:2 c6:2 a5:8', 'd6:2 c6:2 a5:2 g5:2 a5:8', 'c6:4 a5:4 g5:4 a5:4', 'e5:2 g5:2 a5:4 c6:8', 'd6:4 e6:4 d6:4 c6:4'], S = ['a4:4 c5:2 a4:2 g4:4 e4:4', 'g4:2 a4:2 c5:4 d5:8', 'e5:4 d5:2 c5:2 a4:8', 'd5:2 c5:2 a4:2 g4:2 a4:8', 'c5:4 a4:4 g4:4 a4:4', 'e4:2 g4:2 a4:4 c5:8', 'd5:4 e5:4 d5:4 c5:4'], call = Q.map(x => x + ' r:16').join(' '), ans = S.map(x => 'r:16 ' + x).join(' ');
      const r = ['a', 'c', 'a', 'd', 'c', 'c', 'g'], bo = n => n + (n === 'a' || n === 'g' ? 1 : 2), bs = r.map(n => `${bo(n)}:4 r:4 ${bo(n)}:4 r:4 ${bo(n)}:3 ${bo(n)}:3 ${bo(n)}:2 ${bo(n)}:4 ${bo(n)}:4`).join(' '), kz = r.map(n => { const c = { a: 'a3 e4 a4 e4', c: 'c4 g4 c5 g4', d: 'd4 a4 d5 a4', g: 'g3 d4 g4 d4' }[n].split(' '); return Array(4).fill(c.map(x => x + ':2').join(' ')).join(' '); }).join(' ');
      const c1 = 'K.......K.......|k...k...k...k...', a1 = 'K...K...K...K...|k.kkk.kkk.kkk.kk|....S.......S...|O.......O.......', a2 = 'K..K..K.K..K..K.|k.kkk.kkk.kkk.kk|....S.......S..S|O.......O...O...', i1 = 'O..O..O.O...O...|k.kkk.kkk.kkk.kk', i2 = 'O..O..O.O.O.O.O.|k.kkk.kkk.kkk.kk|............tttt', f = 'K.K.K.K.K.K.K.K.|kkkkkkkkkkkkkkkk|S...S...S.S.SSSS', e = 'O...............|G...............';
      return { bpm: 132, bars: 32, tracks: [{ at: 0, drums: [i1, i2, ...Array(14).fill(0).flatMap((_, i) => [c1, i % 4 === 3 ? a2 : a1]), f, e], v: .9 }, { at: 2, i: 'flute', v: .6, pan: .3, wet: .5, notes: call + ' ' + call }, { at: 2, i: 'shami', v: .62, pan: -.2, wet: .3, notes: ans + ' ' + ans }, { at: 16, i: 'flute', v: .4, pan: -.1, wet: .5, notes: ans }, { at: 2, i: 'bass', v: .5, wet: 0, gate: .85, notes: bs + ' ' + bs }, { at: 2, i: 'koto', v: .26, pan: .4, wet: .45, notes: kz + ' ' + kz }, { at: 30, i: 'flute', v: .6, pan: .1, wet: .5, notes: 'e6:2 d6:2 c6:2 a5:2 c6:2 a5:2 g5:2 e5:2 a5:16' }, { at: 30, i: 'shami', v: .6, pan: -.2, wet: .3, notes: 'a4:2 a4:2 a4:2 a4:2 g4:2 g4:2 e4:2 g4:2 a4:16' }] };
    })(),
    // 太鼓合戦: 大太鼓の応酬。後半は歪んだ弦も加わって、速く重くなる
    boss5: (() => {
      const g1 = 'd3!:2 d3!:2 d3:2 d3!:2 f3:2 d3!:2 g3:2 f3:2', g2 = 'd3!:2 d3!:2 d3:2 d3!:2 a3:2 g3:2 f3:2 c3:2', up = s => s.replace(/a3/g, 'd4').replace(/g3/g, 'c4').replace(/f3/g, 'bb3').replace(/d3/g, 'g3').replace(/c3/g, 'f3'), u = `${g1} ${g2}`, v = up(u), lo = s => s.replace(/!/g, '').replace(/([a-g][#b]?)(\d)/g, (m, n, o) => n + (o - 1));
      const M = 'd5:3 f5:3 g5:2 a5:4 g5:4  f5:2 g5:2 f5:2 d5:2 c5:4 d5:4  a5:3 c6:3 a5:2 g5:4 f5:4  g5:2 f5:2 d5:2 c5:2 d5:8  g5:3 a5:3 c6:2 d6:4 c6:4  a5:2 c6:2 a5:2 g5:2 a5:8  f5:4 g5:4 a5:4 c6:4  a5:2 g5:2 f5:2 g5:2 d5:8', F = 'd6:8 c6:4 a5:4  g5:4 a5:4 c6:8  a5:8 g5:4 f5:4  d5:4 f5:4 g5:8  d6:8 f6:4 d6:4  c6:4 a5:4 g5:8  f5:4 g5:4 a5:4 c6:4  d6:16';
      const i1 = 'O...O...O...O...|G...............', i2 = 'O.O.O.O.OOOOOOOO|t.t.t.t.tttttttt', d1 = 'O.....O.O.......|K...K...K...K...|h.h.h.h.h.h.h.h.|....S.......S...', d2 = 'O..O..O.O..O..O.|K...K...K...K...|h.h.h.h.h.h.h.H.|....S.......S..S', f = 'O.O.O.O.O.O.OOOO|S...S...S.S.SSSS|k.k.k.k.kkkkkkkk', z1 = 'O...............|G...............', z2 = 'O.O.O.O.OOOOOOOO|t.t.t.t.tttttttt|S...S...S.S.SSSS', e1 = 'O..O..O.O..O..O.|K.K.K.K.K.K.K.K.|hhhhhhhhhhhhhhhh|....S.......S...', e2 = 'O..O..O.O.O.OOOO|K.K.K.K.K.K.K.K.|hhhhhhhhhhhhhhhH|....S.......S.SS', en = 'O...............|G...............';
      return { bpm: 150, bars: 40, tracks: [{ at: 0, drums: [i1, i2, d1, d1, d1, d2, d1, d1, d1, d2, d1, d1, d1, d2, d1, d1, d1, d2, d1, f, z1, z2, e1, e1, e1, e2, e1, e1, e1, e2, e1, e1, e1, e2, e1, e1, e1, e2, f, en] },
        { at: 2, i: 'bass', v: .5, wet: 0, gate: .92, notes: lo([u, u, v, u, u, v, u, u, v].join(' ')) }, { at: 22, i: 'bass', v: .52, wet: 0, gate: .92, notes: lo([u, v, u, v, u, u, v, u].join(' ')) + ' ' + lo(u) }, { at: 2, i: 'shami', v: .62, pan: -.2, wet: .3, notes: M + ' ' + M }, { at: 10, i: 'flute', v: .52, pan: .15, wet: .5, notes: F }, { at: 22, i: 'gtr', v: .32, pan: -.5, wet: .1, notes: [u, v, u, v, u, u, v, u].join(' ') }, { at: 22, i: 'gtr', v: .3, pan: .5, lag: .013, wet: .1, notes: [u, v, u, v, u, u, v, u].join(' ') }, { at: 22, i: 'flute', v: .58, pan: .1, wet: .55, notes: F + ' ' + M }, { at: 22, i: 'shami', v: .56, pan: -.2, wet: .3, notes: M + ' ' + M }, { at: 0, i: 'pad', v: .4, pan: .2, wet: .8, notes: 'd3:32' }, { at: 20, i: 'pad', v: .45, pan: 0, wet: .8, notes: 'd3:32' }, { at: 38, i: 'gtr', v: .32, pan: .2, wet: .2, notes: 'd3:8 f3:4 g3:4 d3:16' }] };
    })(),
    // 第六幕 城壁を登る: 一段ずつ高くなる調べ。駆け上がる三味線と、重い太鼓
    stage6: (() => {
      const lo = n => n + (/^(a|b)/.test(n) ? 1 : 2), bs = L => L.map(n => `${lo(n)}:2 ${lo(n)}:1 ${lo(n)}:1 r:1 ${lo(n)}:1 ${lo(n)}:2 ${lo(n)}:2 ${lo(n)}:1 ${lo(n)}:1 r:1 ${lo(n)}:1 ${lo(n)}:2`).join(' '), up = { e: 'e4 g4 b4 e5', f: 'f4 a4 c5 f5', g: 'g4 b4 d5 g5', a: 'a4 c5 e5 a5', b: 'b4 d5 f#5 b5', c: 'c4 e4 g4 c5', d: 'd4 f4 a4 d5' }, kz = L => L.map(n => { const [p, q, r, s] = up[n].split(' '); return [p, q, r, s, r, q, r, s].map(x => x + ':2').join(' '); }).join(' ');
      const ra = ['e', 'e', 'f', 'e', 'g', 'a', 'f', 'e'], rb = ['a', 'a', 'g', 'g', 'f', 'f', 'e', 'e'], rc = ['e', 'f', 'g', 'a', 'c', 'd', 'e', 'e'];
      const A = `e5:2 e5:1 f5:1 a5:2 b5:2 a5:4 f5:2 e5:2  e5:2 b4:2 c5:2 e5:2 b4:8  f5:2 f5:1 a5:1 b5:2 c6:2 b5:4 a5:2 f5:2  e5:12 r:4  b5:2 b5:1 a5:1 b5:2 d6:2 b5:4 a5:4  c6:2 b5:2 a5:2 f5:2 a5:8  f5:2 a5:2 f5:2 e5:2 c5:4 b4:4  e5:12 r:4`;
      const B = `a5:6 b5:2 c6:4 b5:4  a5:4 e5:4 a5:8  b5:6 a5:2 g5:4 d5:4  b5:12 r:4  c6:6 b5:2 a5:4 f5:4  a5:8 f5:8  e5:4 f5:4 a5:4 b5:4  e6:16`;
      const C = `e5:2 b4:2 e5:2 f5:2 e5:4 b4:4  f5:2 c5:2 f5:2 a5:2 f5:4 c5:4  g5:2 d5:2 g5:2 b5:2 g5:4 d5:4  a5:2 e5:2 a5:2 c6:2 a5:8  c6:2 g5:2 c6:2 e6:2 c6:4 g5:4  d6:4 a5:4 d6:4 f6:4  e6:8 b5:8  e6:12 r:4`;
      const i1 = 'O.....O.O.......|k...k...k...k...', d1 = 'K..K....K..K....|....S.......S...|h.hhh.hhh.hhh.hh|O.......O.......', d2 = 'K..K..K.K..K..K.|....S.......S..S|h.hhh.hhh.hhh.hH|O.......O...O...', d3 = 'K...K...K...K...|....S.......S...|h.hhh.hhh.hhh.hh|O.O...O.O.O...O.', f = 'O.O.O.O.O.O.OOOO|S...S...S.S.SSSS|k.k.k.k.k.k.kkkk';
      return { bpm: 146, bars: 32, tracks: [{ at: 0, drums: [i1, i1, i1, f, d1, d1, d1, d2, d1, d1, d1, f, d2, d1, d2, d1, d2, d1, d2, f, d3, d3, d3, d3, d3, d3, d3, f, d2, d2, d2, f] },
        { at: 0, i: 'bass', v: .5, wet: 0, gate: .85, notes: [bs(['e', 'e', 'f', 'e']), bs(ra), bs(rb), bs(rc), bs(['e', 'f', 'g', 'e'])].join(' ') }, { at: 0, i: 'koto', v: .36, pan: .4, wet: .45, notes: [kz(['e', 'e', 'f', 'e']), kz(ra), kz(rb), kz(rc), kz(['e', 'f', 'g', 'e'])].join(' ') },
        { at: 4, i: 'shami', v: .62, pan: -.2, wet: .3, notes: A }, { at: 12, i: 'flute', v: .56, pan: .1, wet: .6, notes: B }, { at: 20, i: 'shami', v: .6, pan: -.2, wet: .3, notes: C }, { at: 20, i: 'flute', v: .4, pan: .2, wet: .6, notes: C }, { at: 28, i: 'shami', v: .58, pan: -.1, wet: .3, notes: A.split('  ').slice(0, 4).join(' ') }, { at: 12, i: 'pad', v: .3, pan: -.2, wet: .7, notes: 'a3:32 g3:32 f3:32 e3:32' }, { at: 20, i: 'pad', v: .32, pan: .2, wet: .7, notes: 'e3:16 f3:16 g3:16 a3:16 c4:16 d4:16 e4:32' }] };
    })(),
    // 第六幕の終わり: 天守の月夜。雅な琴と笛が、荒れた弦に呑まれていく
    boss6: (() => {
      const g1 = 'e3!:2 e3!:1 e3!:1 e3:2 f3:2 e3!:2 e3!:1 e3!:1 b3:2 a3:2', g2 = 'e3!:2 e3!:1 e3!:1 e3:2 f3:2 a3:2 g3:2 f3:2 d#3:2', w = `${g1} ${g2}`, hi = w.replace(/b3/g, 'e4').replace(/a3/g, 'd4').replace(/g3/g, 'c4').replace(/f3/g, 'bb3').replace(/d#3/g, 'g#3').replace(/(?<![a-z#])e3/g, 'a3'), lo = s => s.replace(/!/g, '').replace(/([a-g][#b]?)(\d)/g, (m, n, o) => n + (o - 1));
      const M = 'e5:6 f5:2 e5:4 b4:4  c5:4 b4:4 e5:8  f5:6 a5:2 b5:4 a5:4  f5:4 e5:4 d#5:8  e5:6 f5:2 a5:4 b5:4  c6:4 b5:4 a5:8  b5:3 c6:3 b5:2 a5:4 f5:4  e5:16', F = 'b5:12 c6:4  b5:8 a5:8  f5:12 a5:4  e5:16  b5:8 e6:8  d#6:8 b5:8  c6:6 b5:2 a5:4 f5:4  e5:16', kr = 'e4:1 f4:1 a4:1 b4:1 e5:1 b4:1 a4:1 f4:1 e4:1 f4:1 b4:1 c5:1 e5:1 c5:1 b4:1 f4:1 ';
      const i1 = 'O...............|........W.......|G...............', d1 = 'K.K.K.K.K.K.K.K.|....S.......S...|h.hhh.hhh.hhh.hh|O..O..O.........', d2 = 'K.KKK.K.K.KKK.K.|....S..S....S..S|hhhhhhhhhhhhhhhH|O..O..O.O..O..O.', f = 'O.OO.OO.o.oooooo|....S...S.S.SSSS|k.k.k.k.kkkkkkkk';
      return { bpm: 160, bars: 32, tracks: [{ at: 0, drums: [i1, i1, i1, f, d1, d1, d1, d2, d1, d1, d1, f, d2, d2, d2, d2, d2, d2, d2, f, i1, i1, d1, f, d2, d2, d2, d2, d2, d2, d2, f] }, { at: 0, i: 'koto', v: .4, pan: .35, wet: .6, notes: kr.repeat(12).trim() }, { at: 20, i: 'koto', v: .38, pan: .35, wet: .6, notes: kr.repeat(12).trim() }, { at: 4, i: 'gtr', v: .32, pan: -.5, wet: .1, notes: [w, w, hi, w, w, hi, w, w, hi, w, w, hi, w, w].join(' ') }, { at: 4, i: 'gtr', v: .29, pan: .5, lag: .013, wet: .1, notes: [w, w, hi, w, w, hi, w, w, hi, w, w, hi, w, w].join(' ') }, { at: 0, i: 'bass', v: .5, wet: 0, gate: .94, notes: [w, w, w, w, hi, w, w, hi, w, w, hi, w, w, hi, w, w].map(lo).join(' ') },
        { at: 4, i: 'shami', v: .58, pan: -.15, wet: .3, notes: M }, { at: 12, i: 'flute', v: .56, pan: .1, wet: .7, notes: F }, { at: 24, i: 'flute', v: .54, pan: .1, wet: .6, notes: M }, { at: 24, i: 'shami', v: .54, pan: -.2, wet: .3, notes: M }, { at: 0, i: 'pad', v: .4, pan: .2, wet: .8, notes: 'e3:64' }, { at: 20, i: 'pad', v: .4, pan: -.2, wet: .8, notes: 'a3:32 b3:32' }] };
    })(),
    // 第七幕 不夜の妖楼: にぎやかなお座敷の三味線と太鼓が、階を上がるほど熱を帯びる
    stage7: (() => {
      const lo = n => n + (/^(a|b)/.test(n) ? 1 : 2), bs = L => L.map(n => `${lo(n)}:3 ${lo(n)}:3 ${lo(n)}:2 ${lo(n)}:2 ${lo(n)}:1 ${lo(n)}:1 ${lo(n)}:2 ${lo(n)}:2`).join(' '), up = { d: 'd4 a4 d5', a: 'a3 e4 a4', bb: 'bb3 f4 bb4', g: 'g3 d4 g4', e: 'e4 a4 e5', f: 'f4 c5 f5', c: 'c4 g4 c5' }, tr = L => L.map(n => { const [p, q, r] = up[n].split(' '); return `${p}:2 ${r}:1 ${r}:1 ${q}:2 ${r}:2 ${p}:1 ${q}:1 ${r}:2 ${q}:2 ${r}:2`; }).join(' ');
      const ra = ['a', 'a', 'bb', 'a', 'd', 'd', 'bb', 'a'], rb = ['d', 'd', 'g', 'a', 'f', 'f', 'bb', 'a'], rc = ['bb', 'c', 'd', 'd', 'g', 'bb', 'a', 'a'];
      const A = `a5:2 a5:1 bb5:1 a5:2 f5:2 e5:4 a4:4  e5:2 e5:1 f5:1 e5:2 d5:2 bb4:4 a4:4  d5:3 d5:3 f5:2 bb5:4 a5:4  a5:2 f5:2 e5:2 f5:2 a5:8  d6:2 d6:1 c6:1 a5:2 f5:2 d5:4 a5:4  f5:2 f5:1 e5:1 d5:2 e5:2 f5:4 a5:4  bb5:3 a5:3 f5:2 d5:4 f5:4  e5:4 f5:2 e5:2 a4:8`;
      const B = `d6:6 c6:2 a5:8  f5:4 a5:4 d6:8  bb5:6 a5:2 g5:4 d5:4  e5:4 f5:4 a5:8  c6:6 a5:2 f5:4 c5:4  f5:4 a5:4 c6:8  d6:4 c6:4 bb5:4 a5:4  a5:12 r:4`;
      const C = `f5:2 r:1 f5:1 bb5:2 a5:2 f5:4 d5:4  g5:2 r:1 g5:1 c6:2 bb5:2 g5:4 e5:4  a5:2 r:1 a5:1 d6:2 c6:2 a5:4 f5:4  d5:2 f5:2 a5:2 d6:2 f6:8  g5:3 bb5:3 d6:2 c6:4 bb5:4  bb5:3 a5:3 f5:2 d5:4 f5:4  a5:2 a5:1 a5:1 bb5:2 a5:2 f5:2 e5:2 f5:4  a5:12 r:4`;
      const i1 = 'O..O..O.O.......|k..k..k.k.k.kkkk', d1 = 'K.....K.K..K....|....S.......S...|h.hhh.hhh.hhh.hh|O..O..O.....O...', d2 = 'K..K..K.K..K..K.|....S.......S..S|h.hhh.hhh.hhh.hH|O..O..O...k.k.kk', d3 = 'K...K...K...K...|....S.......S...|hhhhhhhhhhhhhhhh|O..O..O.O..O..O.', f = 'O..O..O.O.O.OOOO|S...S...S.S.SSSS|k..k..k.k.k.kkkk';
      return { bpm: 152, bars: 32, tracks: [{ at: 0, drums: [i1, i1, i1, f, d1, d1, d1, d2, d1, d1, d1, f, d2, d2, d2, d2, d2, d2, d2, f, d3, d3, d3, d3, d3, d3, d3, f, d2, d2, d2, f] },
        { at: 0, i: 'bass', v: .5, wet: 0, gate: .85, notes: [bs(['a', 'a', 'bb', 'a']), bs(ra), bs(rb), bs(rc), bs(['a', 'bb', 'd', 'a'])].join(' ') }, { at: 0, i: 'shami', v: .38, pan: .4, wet: .25, notes: [tr(['a', 'a', 'bb', 'a']), tr(ra), tr(rb), tr(rc), tr(['a', 'bb', 'd', 'a'])].join(' ') },
        { at: 4, i: 'shami', v: .64, pan: -.2, wet: .3, notes: A }, { at: 12, i: 'flute', v: .56, pan: .1, wet: .55, notes: B }, { at: 12, i: 'koto', v: .34, pan: -.4, wet: .5, notes: ['d', 'd', 'g', 'a', 'f', 'f', 'bb', 'a'].map(n => { const [p, q, r] = up[n].split(' '); return [p, q, r, q, p, q, r, q].map(x => x + ':2').join(' '); }).join(' ') }, { at: 20, i: 'shami', v: .62, pan: -.2, wet: .3, notes: C }, { at: 20, i: 'flute', v: .42, pan: .2, wet: .55, notes: C }, { at: 28, i: 'shami', v: .6, pan: -.15, wet: .3, notes: A.split('  ').slice(0, 4).join(' ') }, { at: 28, i: 'flute', v: .4, pan: .2, wet: .5, notes: A.split('  ').slice(0, 4).join(' ') }] };
    })(),
    // 第七幕の終わり: 天守の大宴席。重い足音の拍に、乱れ打ちの太鼓
    boss7: (() => {
      const g1 = 'g2:1 g2!:1 g2!:1 g2:2 g2!:1 ab2:2 g2!:1 g2!:1 g2:2 c3:2 ab2:2', g2 = 'g2:1 g2!:1 g2!:1 g2:2 g2!:1 ab2:2 eb3:2 d3:2 c3:2 ab2:2', w = `${g1} ${g2}`, hi = `c3:1 c3!:1 c3!:1 c3:2 c3!:1 d3:2 c3!:1 c3!:1 c3:2 eb3:2 d3:2 eb3:1 eb3!:1 eb3!:1 eb3:2 eb3!:1 d3:2 c3:2 ab2:2 g2:2 ab2:2`, lo = s => s.replace(/!/g, '').replace(/([a-g][#b]?)(\d)/g, (m, n, o) => n + (o - 1));
      const M = 'g5:3 g5:1 ab5:4 g5:4 d5:4  eb5:4 d5:2 c5:2 d5:8  g5:3 g5:1 c6:4 d6:4 c6:4  ab5:4 g5:4 g5:8  eb6:4 d6:4 c6:4 ab5:4  g5:2 ab5:2 c6:4 d6:8  c6:3 ab5:3 g5:2 eb5:4 d5:4  g5:16', F = 'd6:12 eb6:4  d6:4 c6:4 ab5:8  g5:8 c6:8  d6:16  eb6:12 d6:4  c6:8 ab5:8  g5:4 ab5:4 c6:4 d6:4  g6:16';
      const i1 = 'O.......O.......|................', i2 = 'O...O...O.O.O.O.|k...k...k.k.kkkk', d1 = 'K..KK..KK..KK..K|....S.......S...|h.hhh.hhh.hhh.hh|O.....O.O.....O.', d2 = 'K.KKK.K.K.KKK.K.|....S..S....S.SS|hhhhhhhhhhhhhhhH|O..O..O.O..O..O.', f = 'OO.OO.OO.OO.OOOO|S..S..S.S.S.SSSS|kkkkkkkkkkkkkkkk';
      return { bpm: 166, bars: 32, tracks: [{ at: 0, drums: [i1, i1, i2, f, d1, d1, d1, d2, d1, d1, d1, f, d2, d2, d2, d2, d2, d2, d2, f, i2, i2, i2, f, d2, d2, d2, d2, d2, d2, d2, f] }, { at: 0, i: 'pad', v: .42, pan: .2, wet: .8, notes: 'g2:64' }, { at: 4, i: 'gtr', v: .33, pan: -.5, wet: .1, notes: [w, w, hi, w, w, hi, w, hi, w, w, w, hi, w, w].join(' ') }, { at: 4, i: 'gtr', v: .3, pan: .5, lag: .013, wet: .1, notes: [w, w, hi, w, w, hi, w, hi, w, w, w, hi, w, w].join(' ') }, { at: 2, i: 'bass', v: .5, wet: 0, gate: .94, notes: [w, w, w, hi, w, w, hi, w, hi, w, w, w, hi, w, w].map(lo).join(' ') },
        { at: 4, i: 'shami', v: .6, pan: -.15, wet: .3, notes: M }, { at: 12, i: 'flute', v: .58, pan: .1, wet: .65, notes: F }, { at: 12, i: 'shami', v: .42, pan: .3, wet: .25, notes: 'g4:1 d5:1 g5:1 d5:1 '.repeat(32).trim() }, { at: 24, i: 'flute', v: .54, pan: .1, wet: .6, notes: M }, { at: 24, i: 'shami', v: .56, pan: -.2, wet: .3, notes: M }] };
    })(),
    // 第二幕 川と海辺: 寄せては返す3・3・2の拍に、琴のさざ波と三味線の船唄
    stage2: (() => {
      const tre = n => `${n}:3 ${n}:3 ${n}:2 ${n}:3 ${n}:3 ${n}:2`, ch = n => `${n}!:1 ${n}!:1 ${n}!:1 ${n}:3 ${n}!:1 ${n}!:1 ${n}!:1 ${n}!:1 ${n}!:1 ${n}:3 ${n}!:1 ${n}!:1`, map = (a, f) => a.map(f).join(' ');
      const ra = ['c', 'c', 'ab', 'ab', 'f', 'f', 'g', 'g'], rb = ['ab', 'c', 'f', 'c', 'c', 'f', 'g', 'g'], bo = n => n + (n === 'c' || n === 'f' ? 2 : 1), go = n => n + (n === 'c' ? 3 : 2);
      const A = `c5:3 d5:3 eb5:2 g5:4 eb5:2 d5:2  c5:4 g4:2 ab4:2 g4:8  ab4:3 c5:3 d5:2 eb5:4 d5:2 c5:2  d5:6 eb5:2 c5:8  f5:3 eb5:3 d5:2 c5:4 ab4:2 c5:2  eb5:4 d5:4 c5:4 ab4:4  g4:2 ab4:2 c5:2 d5:2 eb5:4 d5:4  g5:6 ab5:2 g5:8`;
      const B = `c6:6 g5:2 ab5:8  g5:4 ab5:4 g5:4 eb5:4  f5:12 g5:2 ab5:2  g5:16  eb5:6 f5:2 g5:8  ab5:4 g5:4 f5:4 eb5:4  d5:8 eb5:4 f5:4  g5:16`, wv = { c: 'c4 eb4 g4 c5', ab: 'ab3 c4 eb4 ab4', f: 'f3 ab3 c4 f4', g: 'g3 c4 d4 g4' }, rip = n => { const q = wv[n].split(' '); return [q[0], q[1], q[2], q[3], q[2], q[3], q[2], q[1]].map(x => x + ':2').join(' '); };
      const i1 = 'O.....O.....o...|....t.....t.....', d1 = 'K.....K.K.....K.|....S.......S...|h.hhh.hhh.hhh.hh|...k..k....k..k.', d2 = 'K..K..K.K..K..K.|....S.......S..S|h.hhh.hhh.hhh.hH|O.....O.....o.o.', f1 = 'O..O..O.o.o.oooo|....S..SS.S.SSSS|t.tt.tt.ttt.tttt', d3 = 'K..K..K.K..K..K.|....S.......S...|hhhhhhhhhhhhhhhh|O.......O..O....', sf = 'O..O..O.O..O..O.|........W.....W.|h..h..h.h..h..h.';
      return { bpm: 138, bars: 36, tracks: [
        { at: 0, drums: [i1, i1, sf, f1, d1, d1, d1, d2, d1, d1, d1, f1, d2, d1, d2, d1, d2, d1, d2, f1, d3, d3, d3, d2, d3, d3, d3, f1, i1, i1, sf, sf, d2, d2, d2, f1] }, { at: 0, i: 'koto', v: .5, pan: -.35, wet: .5, notes: map(['c', 'c', 'ab', 'g'], rip) + ' ' + map(ra, rip) + ' ' + map(ra, rip) + ' ' + map(rb, rip) + ' ' + map(['c', 'ab', 'f', 'g', 'c', 'ab', 'f', 'g'], rip) },
        { at: 4, i: 'shami', v: .64, pan: .15, wet: .3, notes: A }, { at: 12, i: 'shami', v: .62, pan: .15, wet: .3, notes: A }, { at: 28, i: 'shami', v: .6, pan: .1, wet: .35, notes: 'c5:1 c5:1 d5:1 c5:1 g4:2 c5:2 eb5:2 d5:2 c5:2 g4:2  ab4:1 ab4:1 c5:1 ab4:1 g4:2 ab4:2 c5:2 d5:2 eb5:4  f5:1 f5:1 g5:1 f5:1 eb5:2 d5:2 c5:2 ab4:2 c5:4  d5:2 eb5:2 d5:2 c5:2 g4:8 ' + A.split('  ').slice(0, 2).join(' ') + ' f5:3 eb5:3 d5:2 c5:4 ab4:2 c5:2 g4:2 c5:2 d5:2 eb5:2 g5:8' },
        { at: 12, i: 'flute', v: .42, pan: -.1, wet: .6, notes: 'g5:16 eb5:8 d5:8 c5:16 ab4:8 c5:8 f5:12 g5:4 ab5:8 f5:8 d5:8 eb5:8 g5:16' }, { at: 20, i: 'flute', v: .56, pan: 0, wet: .6, notes: B }, { at: 28, i: 'flute', v: .4, pan: .2, wet: .7, notes: 'g5:12 ab5:4 g5:16 r:16 g4:4 c5:4 d5:4 eb5:4 g5:16 c6:16 ab5:8 f5:8 g5:16' },
        { at: 2, i: 'bass', v: .5, wet: 0, gate: .92, notes: map(['ab', 'g', ...ra, ...ra, ...rb, 'c', 'ab', 'f', 'g', 'c', 'ab', 'f', 'g'], n => tre(bo(n))) }, { at: 4, i: 'gtr', v: .26, pan: .55, wet: .1, notes: map([...ra, ...ra], n => ch(go(n))) }, { at: 12, i: 'gtr', v: .25, pan: -.6, lag: .013, wet: .1, notes: map(ra, n => ch(go(n))) }, { at: 20, i: 'gtr', v: .26, pan: .55, wet: .15, notes: map(rb, n => go(n) + ':16') }, { at: 20, i: 'gtr', v: .26, pan: -.55, lag: .014, wet: .15, notes: map(rb, n => go(n) + ':16') }, { at: 32, i: 'gtr', v: .28, pan: .3, wet: .1, notes: map(['c', 'ab', 'f', 'g'], n => ch(go(n))) },
        { at: 20, i: 'shami', v: .38, pan: .5, wet: .2, notes: map(rb, n => { const q = wv[n].split(' '); return `${q[3]}:1 ${q[3]}:1 ${q[2]}:1 ${q[3]}:3 ${q[2]}:2 ${q[3]}:1 ${q[3]}:1 ${q[2]}:1 ${q[3]}:3 ${q[1]}:2`; }) }
      ] };
    })(),
    // 海坊主: うねる低い波と、半音でぶつかる唄
    boss2: (() => {
      const r1 = 'd2!:2 d2!:1 d2!:1 eb2:2 d2!:2 ab2:2 g2:2 eb2:4', r2 = 'd2!:2 d2!:1 d2!:1 f2:2 d2!:2 eb2:2 c2:2 eb2:4', rr = `${r1} ${r1} ${r1} ${r2}`, up = rr.replace(/([a-g]b?)2/g, '$13'), lo = rr.replace(/!/g, '').replace(/ab2/g, 'ab1').replace(/g2/g, 'g1');
      const m = `d5:6 eb5:2 d5:4 a4:4  bb4:8 a4:8  d5:6 eb5:2 g5:4 a5:4  bb5:12 a5:4  d6:8 bb5:4 a5:4  g5:4 a5:4 eb5:8  f5:4 eb5:4 d5:4 c5:4  d5:16`, sh = 'd5:1 d5:1 eb5:1 d5:1 a4:2 d5:2 eb5:2 d5:2 c5:2 a4:2  g4:1 g4:1 a4:1 g4:1 eb4:2 g4:2 a4:2 bb4:2 a4:4  d5:1 d5:1 eb5:1 d5:1 g5:2 eb5:2 d5:2 c5:2 bb4:2 a4:2  bb4:1 a4:1 bb4:1 a4:1 g4:2 eb4:2 d4:8';
      const w1 = 'O.......O.......|G...............|............o.o.', w2 = 'O..O..O.O..O..O.|t.t.t.t.tttttttt', d1 = 'K.K.K.K.K.K.K.K.|....S.......S...|hhhhhhhhhhhhhhhh|O..O..O.........', d2 = 'KK.KKK.KKK.KKK.K|....S.......S..S|h.hHh.hHh.hHh.hH|O.....O...O.....', f = 'O.OOO.OOo.ooo.oo|....S.S.S.S.SSSS|kkkkkkkkkkkkkkkk';
      return { bpm: 164, bars: 32, tracks: [
        { at: 0, drums: [w1, w1, w2, f, d1, d1, d1, d2, d1, d1, d1, f, d2, d2, d2, d2, d2, d2, d2, f, w1, w1, w1, w2, d1, d1, d1, d2, d2, d2, d2, f] }, { at: 0, i: 'gtr', v: .33, pan: -.5, wet: .1, notes: rep(up, 8) }, { at: 4, i: 'gtr', v: .3, pan: .5, lag: .013, wet: .1, notes: rep(up, 7) }, { at: 0, i: 'bass', v: .5, wet: 0, gate: .95, notes: rep(lo, 8) },
        { at: 4, i: 'shami', v: .55, pan: -.15, wet: .3, notes: rep(sh, 2) }, { at: 12, i: 'flute', v: .55, pan: .1, wet: .6, notes: m }, { at: 24, i: 'flute', v: .52, pan: .1, wet: .6, notes: m }, { at: 24, i: 'shami', v: .42, pan: -.3, wet: .3, notes: rep(sh, 2) },
        { at: 0, i: 'pad', v: .45, pan: .2, wet: .8, notes: 'd3:32 eb3:32' }, { at: 12, i: 'pad', v: .3, pan: -.2, wet: .7, notes: 'd4:32 g4:32 bb4:16 eb4:16 f4:16 d4:16' }, { at: 20, i: 'pad', v: .5, pan: -.1, wet: .8, notes: 'd4:16 eb4:16 ab4:16 a4:16' }, { at: 20, i: 'koto', v: .5, pan: .3, wet: .7, notes: 'd4:2 eb4:2 a4:2 bb4:2 d5:2 bb4:2 a4:2 eb4:2 '.repeat(2) + 'ab4:2 bb4:2 d5:2 eb5:2 ab5:2 eb5:2 d5:2 bb4:2 a4:1 bb4:1 d5:1 eb5:1 a4:1 bb4:1 d5:1 eb5:1 g5:4 a5:4' }
      ] };
    })(),
    // 題名と猫選び: 月夜の琴と尺八
    title: (() => {
      const ar = b => { const q = b.split(' '); return [q[0], q[1], q[2], q[3], q[4], q[3], q[2], q[1]].map(n => n + ':2').join(' '); }, bars = ['d3 a3 d4 eb4 a4', 'd3 a3 d4 g4 a4', 'bb2 g3 d4 eb4 bb4', 'a2 a3 d4 eb4 a4', 'g2 g3 bb3 d4 g4', 'bb2 g3 bb3 d4 g4', 'a2 a3 bb3 d4 a4', 'd3 a3 d4 eb4 d5'], d = 'O...........o...|................', e = 'O.......o.....o.|t...t...t.t.t...', w = 'O...............|............W.WW';
      return { bpm: 88, bars: 16, tracks: [
        { at: 0, i: 'koto', v: .6, pan: -.2, wet: .5, notes: [...bars, ...bars].map(ar).join(' ') },
        { at: 2, i: 'flute', v: .5, pan: .15, wet: .8, notes: 'a4:8 bb4:4 a4:4 d5:12 eb5:4  d5:6 bb4:2 a4:8 g4:16  bb4:8 a4:4 g4:4 a4:12 bb4:4 a4:16' }, { at: 9, i: 'flute', v: .55, pan: .1, wet: .8, notes: 'a5:12 g5:4 eb5:8 d5:8  bb4:4 d5:4 eb5:8 d5:16 g5:6 eb5:2 d5:4 bb4:4  a4:16 d5:16' },
        { at: 0, drums: [w, d, d, d, d, d, d, e, w, e, e, e, e, e, e, e], v: .7 }, { at: 8, i: 'bass', v: .34, wet: .1, notes: 'd2:16 d2:16 bb1:16 a1:16 g1:16 bb1:16 a1:16 d2:16' }, { at: 0, i: 'pad', v: .3, wet: .7, notes: 'd3:32 g3:16 a3:16 g3:32 a3:16 d3:16 d3:32 bb3:16 a3:16 g3:32 a3:16 d3:16' }
      ] };
    })()
  };
  return { SONGS, render };
}
if (typeof module !== 'undefined') module.exports = MusicLib;

const Music = {
  want: null, now: null, bufs: {}, wait: {}, on: true, node: null, duck: 1,
  // 計算は裏で行い、画面を止めない
  prepare(n) {
    if (this.bufs[n] || this.wait[n] || !Snd.ac) return; this.wait[n] = 1;
    const done = r => { const b = Snd.ac.createBuffer(2, r.L.length, r.sr); b.copyToChannel(r.L, 0); b.copyToChannel(r.R, 1); this.bufs[n] = b; this.sync(); };
    const slow = () => setTimeout(() => { const m = MusicLib(); done(m.render(m.SONGS[n])); }, 50);
    try {
      if (!this.wk) { this.wk = new Worker(URL.createObjectURL(new Blob([`const M=(${MusicLib.toString()})();onmessage=e=>{const r=M.render(M.SONGS[e.data]);postMessage({n:e.data,...r},[r.L.buffer,r.R.buffer])}`], { type: 'text/javascript' }))); this.cb = {}; this.wk.onmessage = e => { const f = this.cb[e.data.n]; delete this.cb[e.data.n]; f && f[0](e.data); }; this.wk.onerror = () => { const c = this.cb; this.cb = {}; for (const k in c) c[k][1](); }; }
      this.cb[n] = [done, slow]; this.wk.postMessage(n);
    } catch (e) { slow(); }
  },
  play(n) { this.want = n; const B = G.boss, h = B && B.rage && !B.dying ? 1.07 : 1; if (h !== this.haste) { this.haste = h; this.tune(); } this.sync(); },
  level() { return this.on && !Snd.mute ? .26 * this.duck : 0; },
  setDuck(v) { if (v !== this.duck) { this.duck = v; this.vol(); } },
  vol() { if (this.node) this.node.g.gain.setTargetAtTime(this.level(), Snd.ac.currentTime, .08); },
  sync() {
    if (!Snd.ac) return; if (!this.wait.title) for (const n of ['title', 'stage1', 'boss', 'stage2', 'boss2', 'mid']) this.prepare(n); if (st.sky && G.state === 'play' && !this.wait.boss3) for (const n of ['stage3', 'boss3']) this.prepare(n); if (st.ya && G.state === 'play' && !this.wait.boss4) for (const n of ['stage4', 'boss4']) this.prepare(n); if (st.yu && G.state === 'play' && !this.wait.boss7) for (const n of ['stage7', 'boss7']) this.prepare(n); if (st.si && G.state === 'play' && !this.wait.boss6) for (const n of ['stage6', 'boss6']) this.prepare(n); if (st.mt && G.state === 'play' && !this.wait.boss5) for (const n of ['fes1', 'fes2', 'boss5']) this.prepare(n);
    if (this.now === this.want) return; if (this.want && !this.bufs[this.want]) { this.prepare(this.want); if (this.node) this.fade(); this.now = null; return; }
    this.fade(); this.now = this.want; if (!this.want) return;
    const a = Snd.ac, s = a.createBufferSource(), g = a.createGain(); s.buffer = this.bufs[this.want]; s.loop = true; s.playbackRate.value = this.haste || 1; g.gain.value = this.level(); s.connect(g).connect(a.destination); s.start(); this.node = { s, g };
  },
  fade() { if (!this.node) return; const { s, g } = this.node, t = Snd.ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .25); s.stop(t + 1.5); this.node = null; }
};
