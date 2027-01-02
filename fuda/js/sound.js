// 音。曲は「あやかし討伐」の譜面から作ったもの(bgm/)。効果音はその場で合成する
const SND = (() => {
  let ac = null, out, mus, nb, want = '', node = null, on = true; const buf = {}, vo = {}, asked = {}, LV = { title: .5, boss: .36 };
  try { on = localStorage.nyanzuOto2 !== '0'; } catch { }
  // 音量。0〜100 で、50 がもとの大きさ。m は曲、e は効果音と声
  const vol = { m: 50, e: 50 }; try { const q = JSON.parse(localStorage.nyanzuVol); for (const k in vol) if (q[k] >= 0 && q[k] <= 100) vol[k] = +q[k]; } catch { }
  let bm, bs, bv; const gain = (v, top = 1.4) => v > 50 ? 1 + (v - 50) / 50 * (top - 1) : (v / 50) ** 1.5, level = () => { if (!ac) return; const t = ac.currentTime; bm.gain.setTargetAtTime(gain(vol.m, 2), t, .02); for (const b of [bs, bv]) b.gain.setTargetAtTime(gain(vol.e), t, .02); };
  let heard = () => { }; const live = () => on && !!ac && ac.state === 'running';
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  window.BGM_IN = (k, s) => { if (ac) ac.decodeAudioData(bytes(s), b => { buf[k] = b; sync(); }, () => { }); };
  function unlock() {
    if (!on) return; if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } ac = new A(); ac.onstatechange = () => heard(); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 16; lim.connect(ac.destination); out = ac.createGain(); out.gain.value = .3; [bm, bs, bv] = [vol.m, vol.e, vol.e].map(v => { const g = ac.createGain(); g.gain.value = gain(v); return g; }); bm.gain.value = gain(vol.m, 2); bm.connect(lim); bs.connect(lim); bv.connect(lim); out.connect(bs); mus = ac.createGain(); mus.gain.value = 1; mus.connect(bm); const n = ac.sampleRate; nb = ac.createBuffer(1, n, n); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; for (const k in VOICE) ac.decodeAudioData(bytes(VOICE[k]), b => { vo[k] = b; }, () => { }); }
    if (ac.state !== 'running') ac.resume().catch(() => { }); sync();
  }
  function sync() { // いまの曲に切りかえる。曲の前後に .25 秒ずつ重なりがあり、輪の継ぎ目は聞こえない
    if (!ac) return; const k = on ? want : ''; if (node && node.k === k) return; if (k && !buf[k]) { if (!asked[k]) { asked[k] = 1; const s = document.createElement('script'); s.src = `bgm/${k}.js`; s.onerror = () => { asked[k] = 0; }; document.head.append(s); } }
    if (node) { const { s, g } = node, t = ac.currentTime; g.gain.setTargetAtTime(0, t, .3); s.stop(t + 1.6); node = null; } if (!k || !buf[k]) return;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.loop = true; s.loopStart = .2; s.loopEnd = .2 + LEN[k]; g.gain.value = LV[k] || .42; s.connect(g).connect(mus); s.start(0, .25); node = { s, g, k };
  }
  const LEN = { title: 64 * 60 / 88, fes1: 52, roll: 80, stage4: 128 * 60 / 118, stage9: 48 * 60 / 92, boss: 128 * 60 / 172 };
  const T = (f0, f1, d, type = 'square', v = .4, at = 0) => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d); };
  const N = (d, f0, f1, v = .5, at = 0, q = 1) => { const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + d); };
  const FXS = {
    pick: () => T(700, 1050, .07, 'square', .12), put: () => { N(.07, 1500, 400, .7); T(210, 110, .09, 'triangle', .6); }, taiko: () => { T(150, 62, .5, 'sine', 1.5); T(320, 120, .12, 'triangle', .7); N(.09, 1100, 300, 1, 0, .7); },
    hit: () => { N(.07, 1800, 500, .6, .12); T(320, 120, .08, 'square', .2, .12); }, slash: () => { N(.15, 5200, 900, .7, .1, 1.4); T(1500, 600, .08, 'sawtooth', .07, .1); }, boom: () => { N(.55, 700, 50, 1.7, .1, .5); T(120, 28, .5, 'sine', .9, .1); },
    heal: () => [659, 880, 1175].forEach((f, i) => T(f, f, .14, 'triangle', .4, .08 + i * .08)), up: () => [523, 659, 784].forEach((f, i) => T(f, f, .12, 'square', .13, .08 + i * .06)), spy: () => { T(880, 1500, .07, 'sine', .3, .08); T(620, 1200, .09, 'sine', .28, .17); },
    storm: () => { N(1, 380, 1500, .8, 0, .5); N(.9, 1500, 200, .8, .45, .5); T(90, 26, .6, 'sine', .9, .5); }, pass: () => { T(95, 38, .28, 'sine', .9); N(.16, 260, 90, .7, 0, .6); }, steal: () => { N(.12, 2600, 700, .5, .1, .8); T(1400, 500, .1, 'triangle', .2, .1); },
    win: () => [392, 440, 523, 587, 659, 784, 1047].forEach((f, i) => T(f, f, .3, 'triangle', .4, i * .13)), lose: () => [392, 349, 311, 262].forEach((f, i) => T(f, f * .98, .4, 'triangle', .35, i * .2))
  };
  const WHO = { 世阿弥: 0, 雪舟: 1, 利休: 2, 芭蕉: 3 }, BY = { hit: 'hit', hitany: 'hit', sweep: 'hit', push: 'hit', foe: 'up', up: 'up', upall: 'up', grave: 'up', steal: 'steal', rob: 'steal', seal: 'steal', cyc: 'spy', peek: 'spy' };
  const fx = k => { if (!ac || !on || ac.state !== 'running' || !FXS[k]) return; FXS[k](); };
  const voice = i => { const b = vo['name' + i]; if (!b || !ac || !on || ac.state !== 'running') return; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; g.gain.value = .9; s.connect(g).connect(bv); s.start(t + .15); mus.gain.setTargetAtTime(.45, t, .05); mus.gain.setTargetAtTime(1, t + b.duration, .2); };
  return {
    was: false, vol: k => vol[k], setVol(k, v) { vol[k] = v; try { localStorage.nyanzuVol = JSON.stringify(vol); } catch { } level(); }, fx, unlock, get on() { return on; }, get live() { return live(); }, onlive(f) { heard = f; }, set(v) { on = v; try { localStorage.nyanzuOto2 = on ? '1' : '0'; } catch { } if (on) { unlock(); fx('taiko'); } else sync(); heard(); }, hide() { if (ac) document.hidden ? ac.suspend().catch(() => { }) : on && ac.resume().catch(() => { }); }, bgm(k) { want = k; sync(); }, state: () => [ac && ac.state, node && node.k, Object.keys(vo).length],
    move(m) { if (!m) return fx('pass'); if (m.o) return fx({ double: 'taiko', storm: 'storm', slay: 'slash', back: 'heal' }[m.o]); const c = m.c; if (c.sp) return fx({ drum: 'taiko', bomb: 'boom', storm: 'storm', clear: 'heal', decoy: 'spy' }[c.sp]); fx(c.hero ? 'taiko' : 'put'); const e = c.ab === 'slay' ? 'slash' : c.ab === 'heal' ? 'heal' : c.ab === 'spy' ? 'spy' : c.ab === 'cheer' || c.ab === 'call' ? 'up' : BY[c.fx]; if (e) setTimeout(() => fx(e), 300); if (WHO[c.n] !== undefined) voice(WHO[c.n]); }
  };
})();
// 押す前に鳴っていたかを、鳴らし始める前に控える(音のボタンが使う)
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { SND.was = SND.live; }, true);
// 音は、ブラウザが「操作」と認める出来事の中でだけ始められる。何が認められるかは端末で違うので、どれでも試す
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, SND.unlock, true); document.addEventListener('visibilitychange', () => SND.hide());
