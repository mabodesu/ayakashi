// 効果音。音源ファイルは使わず、その場で合成する。
const Snd = {
  ac: null, mute: false,
  unlock() { if (!this.ac) { try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.out = this.ac.createGain(); this.out.gain.value = .3; this.wire(this.ac.destination); const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.nb = b; this.load(); } catch (e) { this.ac = null; } } if (this.ac && this.ac.state !== 'running') this.ac.resume().catch(() => {}); },
  // 妖怪の声が重なっても割れないように抑え、左右の位置をつける。kg は音ごとの大きさ
  kg: 1, dest: null, last: {}, burst: [],
  // 効果音と声の大きさは、下の g(効果音)と announce の g(声)で決める。最後の lim は、重なっても割れないための歯止め
  wire(dst) { const lim = this.ac.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .1; const post = this.ac.createGain(); post.gain.value = .8; lim.connect(post).connect(dst); const end = this.end = lim, a = this.ac, c = a.createDynamicsCompressor(), g = a.createGain(); c.threshold.value = -10; c.ratio.value = 8; c.attack.value = .003; c.release.value = .15; g.gain.value = 1; this.out.connect(c).connect(g).connect(end); this.pan = [-.6, -.3, 0, .3, .6].map(v => { if (!v || !a.createStereoPanner) return this.out; const p = a.createStereoPanner(); p.pan.value = v; p.connect(this.out); return p; }); this.dest = this.out; },
  // 「討伐開始」「討伐完了」の声。鳴っている間は音楽を下げる(talk)
  voice: {}, talk: 0,
  load() { const V = { ...ANNOUNCE, ...NYA }; for (const k in V) { const s = atob(V[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const p = this.ac.decodeAudioData(u.buffer, b => { this.voice[k] = b; }, () => {}); p && p.catch && p.catch(() => {}); } },
  announce(k) { const a = this.ac; if (!a || this.mute || a.state !== 'running') return; this.nanoriStop(); this.emit('taiko'); const b = this.voice[k]; if (!b) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = 1.35; s.connect(g).connect(this.end); s.start(a.currentTime + .06); this.talk = a.currentTime + b.duration - .4; },
  // 選ぶ画面で、猫の名を呼ぶ。続けて選ぶと、前の声をすっと消して、いまの猫だけを呼ぶ。決めた時(ok)は、同じ名を呼んでいる途中なら重ねない
  naT: null, nanori(who, ok) { const a = this.ac, t = a && a.currentTime, o = this.naT; if (!a || this.mute || a.state !== 'running') return; const b = this.voice['name' + who]; if (!b || ok && o && o.who === who && t < o.end) return; this.nanoriStop(); const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = 1.5; s.connect(g).connect(this.end); s.start(t + .04); this.naT = { s, g, who, end: t + b.duration }; this.talk = t + b.duration - .25; },
  nanoriStop() { const o = this.naT, a = this.ac; this.naT = null; if (!o || a.currentTime >= o.end) return; o.g.gain.setTargetAtTime(0, a.currentTime, .012); o.s.stop(a.currentTime + .08); },
  // 猫の声。k は 'revive' か 'down'。その猫だけの録音(revive0 など)があればそれを、なければ共通の声の高さを変えて使う
  meow(k, who = 0) { const a = this.ac; if (!a || this.mute || a.state !== 'running') return; const own = this.voice[k + who], b = own || this.voice[k]; if (!b) return; const s = a.createBufferSource(), g = a.createGain(), r = own ? 1 : [.95, 1.05, .87, 1.15][who]; s.buffer = b; s.playbackRate.value = r; g.gain.value = 1.15; s.connect(g).connect(this.end); s.start(); this.talk = a.currentTime + b.duration / r - .4; },
  // 奥義のかけ声。復活の声の「にゃあ」の所だけを、短く高く使う
  shout(who = 0) { const a = this.ac, b = this.voice['revive' + who]; if (!a || !b || this.mute || a.state !== 'running') return; const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime + .22; s.buffer = b; s.playbackRate.value = 1.18; g.gain.setValueAtTime(1.15, t); g.gain.setValueAtTime(1.15, t + .34); g.gain.linearRampToValueAtTime(0, t + .46); s.connect(g).connect(this.end); s.start(t, .56, .56); this.talk = a.currentTime + .6; },
  talking() { return !!this.ac && this.ac.currentTime < this.talk; },
  tone(f0, f1, d, type = 'square', v = .4, at = 0) { v *= this.kg; const a = this.ac, t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(this.dest); o.start(t); o.stop(t + d); },
  noise(d, f0, f1, v = .5, at = 0, q = 1) { v *= this.kg; const a = this.ac, t = a.currentTime + at, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nb; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(this.dest); s.start(t, Math.random() * .5); s.stop(t + d); },
  play(k, x) {
    if (!this.ac || this.mute || this.ac.state !== 'running') return;
    if (CRY[k]) { // 同じ声の重なりと、細かい音の鳴りすぎを防ぐ
      const t = this.ac.currentTime; if (t - (this.last[k] ?? -9) < .09) return; this.burst = this.burst.filter(b => t - b < .12); if (this.burst.length > (TINY.test(k) ? 2 : 6)) return; this.burst.push(t); this.last[k] = t;
      return this.cry(k, x);
    }
    this.emit(k);
  },
  cry(k, x) { this.kg = LV[k] || 1; this.dest = x === undefined ? this.out : this.pan[clamp(Math.round((x - G.cam) / VW * 4), 0, 4)]; try { CRY[k](); } finally { this.kg = 1; this.dest = this.out; } },
  emit(k) {
    const T = (...a) => this.tone(...a), N = (...a) => this.noise(...a);
    ({
      jump: () => T(260, 520, .13, 'square', .18), land: () => N(.06, 300, 120, .3),
      throw: () => N(.09, 2400, 5200, .3, 0, 3), slash: () => { N(.15, 5200, 900, .7, 0, 1.4); T(1500, 600, .08, 'sawtooth', .07); },
      hit: () => { N(.07, 1800, 500, .6); T(320, 120, .08, 'square', .2); }, clang: () => { T(2100, 1900, .16, 'triangle', .4); T(3170, 3000, .1, 'square', .08); },
      gun: () => { N(.26, 1500, 120, 1.3, 0, .6); T(180, 40, .2, 'sawtooth', .4); }, boom: () => { N(.55, 700, 50, 1.7, 0, .5); T(120, 28, .5, 'sine', .9); },
      die: () => { T(620, 90, .3, 'square', .07); N(.25, 900, 200, .5); }, hurt: () => { T(900, 1300, .08, 'sawtooth', .2); T(1300, 420, .25, 'sawtooth', .2, .08); },
      item: () => [523, 659, 784, 1047].forEach((f, i) => T(f, f, .12, 'square', .16, i * .06)), save: () => [659, 880, 1175].forEach((f, i) => T(f, f, .14, 'triangle', .4, i * .08)),
      spit: () => { N(.2, 500, 1600, .5); T(200, 420, .18, 'sawtooth', .12); }, slam: () => { N(.4, 260, 40, 1.8, 0, .5); T(90, 26, .45, 'sine', 1); },
      rattle: () => { for (let i = 0; i < 7; i++) T(700 + (i % 2) * 260, 500, .04, 'square', .14, i * .07); }, roar: () => { T(110, 50, .9, 'sawtooth', .4); N(.9, 300, 90, .8); },
      pick: () => T(700, 1050, .07, 'square', .14), start: () => { [392, 523, 587, 784].forEach((f, i) => T(f, f, .22, 'triangle', .45, i * .1)); T(98, 40, .5, 'sine', .8, .4); }, go: () => { T(1200, 1200, .07, 'square', .12); T(1200, 1200, .07, 'square', .12, .12); },
      moan: () => { for (const [f, d] of [[92, 0], [97, .1], [138, .25]]) { T(f, f * .72, 1.8, 'sawtooth', .16, d); } N(1.8, 700, 180, .5, 0, 4); },
      laugh: () => { for (let i = 0; i < 5; i++) T(520 - i * 34, 380 - i * 30, .06, 'sawtooth', .07, i * .08); },
      shiko: () => { T(95, 38, .28, 'sine', .9); N(.16, 260, 90, .7, 0, .6); }, drip: () => { T(880, 1500, .07, 'sine', .22); T(620, 1200, .09, 'sine', .2, .09); }, wash: () => { N(.07, 3400, 2600, .16, 0, 2); N(.09, 2600, 3600, .16, .11, 2); },
      hiss: () => { N(.35, 4200, 6200, .4, 0, 1.6); T(240, 480, .2, 'sawtooth', .1); }, wave: () => { N(.9, 380, 1500, .8, 0, .5); N(.8, 1500, 260, .7, .4, .5); },
      creak: () => { T(210, 150, .22, 'sawtooth', .09); T(330, 250, .16, 'square', .04, .08); }, claw: () => { N(.04, 2200, 1200, .25, 0, 2); N(.04, 1900, 1000, .2, .07, 2); }, pop: () => { N(.12, 2600, 700, .5, 0, .8); T(1400, 500, .1, 'triangle', .14); },
      coin: () => { T(1568, 1568, .06, 'square', .09); T(2093, 2093, .16, 'square', .09, .06); }, combo: () => T(880 + Math.min(G.combo, 12) * 90, 1200 + Math.min(G.combo, 12) * 90, .09, 'triangle', .26),
      taiko: () => { T(150, 62, .5, 'sine', 1.5); T(320, 120, .12, 'triangle', .7); N(.09, 1100, 300, 1, 0, .7); },
      win: () => [392, 440, 523, 587, 659, 784, 1047].forEach((f, i) => T(f, f, .3, 'triangle', .4, i * .13))
    })[k]?.();
  }
};
