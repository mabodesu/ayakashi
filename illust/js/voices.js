// 妖怪の声と物音。どれもその場で合成する。
// CRY = 音の作り方、LV = 音ごとの大きさ、voiceStep / voiceBoss = 動きを見て鳴らす時を決める
// スマホのスピーカーは低い音が出ないので、低い声にも 400Hz より上の成分を必ず入れる
const VOWEL = { a: [800, 1200, 2900], i: [320, 2250, 3000], u: [350, 1100, 2500], e: [480, 1850, 2700], o: [480, 860, 2700], n: [280, 1000, 2200] };
// 声。pts=高さの移り変わり(Hz)、d=長さ、vw=母音(2文字なら途中で変わる)、vib=[速さ,深さ]、rough=がらがら声の速さ
Snd.vox = function (pts, d, { v = .5, at = 0, vw = 'a', type = 'sawtooth', vib, rough, atk = .02 } = {}) {
  const a = this.ac, t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(), m = a.createGain(); v *= this.kg; o.type = type;
  o.frequency.setValueAtTime(pts[0], t); pts.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f, t + d * (i + 1) / (pts.length - 1)));
  g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(atk, d / 2)); g.gain.setValueAtTime(v, t + Math.max(atk, d * .55)); g.gain.exponentialRampToValueAtTime(.001, t + d);
  const A = VOWEL[vw[0]], B = VOWEL[vw[1] || vw[0]]; A.forEach((f, i) => { const q = a.createBiquadFilter(), k = a.createGain(); q.type = 'bandpass'; q.Q.value = 5 + i * 2; q.frequency.setValueAtTime(f, t); q.frequency.linearRampToValueAtTime(B[i], t + d * .7); k.gain.value = [1.6, 1.3, .8][i]; o.connect(q).connect(k).connect(m); });
  const lfo = (rate, amt, to) => { const l = a.createOscillator(), k = a.createGain(); l.frequency.value = rate; k.gain.value = amt; l.connect(k).connect(to); l.start(t); l.stop(t + d); };
  if (vib) lfo(vib[0], vib[1], o.frequency); if (rough) { m.gain.value = .6; lfo(rough, .5, m.gain); }
  m.connect(g).connect(this.dest); o.start(t); o.stop(t + d + .02);
};
const CRY = (() => {
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a), V = (...a) => Snd.vox(...a), r = (a, b) => a + Math.random() * (b - a), rep = (n, gap, f) => { for (let i = 0; i < n; i++) f(i * gap, i); };
  const knock = (f, v, at = 0) => { T(f, f * .86, .07, 'triangle', v, at); T(f * 2.7, f * 2.4, .03, 'square', v * .2, at); N(.025, f * 3, f * 2, v * .7, at, 2); }; // 木
  const bone = (f, v, at = 0) => { T(f, f * .94, .05, 'square', v * .4, at); T(f * 2.32, f * 2.2, .04, 'triangle', v, at); N(.02, 4200, 3000, v * .6, at, 3); }; // 骨
  const flap = (v, at = 0) => { N(.05, 1400, 3200, v, at, 1); N(.1, 2600, 700, v * .8, at + .04, .9); }; // 紙と布
  const bub = (n, v, at = 0) => rep(n, .06, t => { const f = r(300, 800); T(f, f * 1.9, .06, 'sine', v * r(.6, 1), at + t + r(0, .03)); }); // 泡
  const wet = (v, at = 0) => { N(.09, 1500, 420, v, at, 1.2); T(420, 180, .08, 'sine', v * .6, at); };
  return {
    /* 一つ目小僧: 下駄を鳴らす、いたずらな子ども */
    kozoIn: () => { V([480, 620, 540], .3, { vw: 'ea' }); }, kozoStep: () => knock(r(640, 720), .5),
    kozoAct: () => rep(4, .1, (t, i) => V([640 - i * 24, 520 - i * 24], .08, { vw: 'e', at: t })), kozoHit: () => V([620, 880, 700], .13, { vw: 'ia' }), kozoDie: () => { V([760, 980, 330], .5, { vw: 'ao', vib: [11, 30] }); rep(3, .11, t => knock(r(600, 800), .4, .25 + t)); },
    /* から傘: 一本足で跳ね、紙と竹の音 */
    karakasaIn: () => { flap(.6); V([300, 520], .22, { vw: 'ua', at: .08 }); }, karakasaJump: () => { knock(820, .6); T(240, 760, .2, 'triangle', .35, .02); }, karakasaLand: () => { knock(900, .8); knock(620, .4, .07); }, karakasaDive: () => { flap(.8); T(1500, 420, .42, 'sine', .3, .06); },
    karakasaHit: () => { N(.1, 3000, 1100, .7, 0, .8); V([420, 330], .1, { vw: 'e' }); }, karakasaDie: () => { V([560, 700, 200], .45, { vw: 'eo', vib: [16, 40] }); rep(6, .055, t => knock(r(500, 1300), .4, .14 + t)); flap(.7, .1); },
    /* 提灯お化け: 火の息づかいと、含み笑い */
    chochinIn: () => { N(.3, 300, 1500, .9, 0, .8); rep(3, .13, (t, i) => V([330 - i * 30, 280 - i * 30], .11, { vw: 'u', at: .12 + t })); }, chochinIdle: () => rep(3, .14, (t, i) => V([350 - i * 25, 300 - i * 25], .11, { vw: 'u', at: t })), chochinAct: () => { N(.42, 700, 2600, .6, 0, 2.5); V([200, 420], .4, { vw: 'ua', v: .25, atk: .25 }); }, chochinFire: () => { N(.32, 1800, 400, 1, 0, .7); V([420, 260], .22, { vw: 'a', v: .5 }); },
    chochinHit: () => { N(.08, 1900, 800, .8, 0, 1); T(300, 210, .1, 'triangle', .5); }, chochinDie: () => { V([460, 640, 180], .5, { vw: 'au', vib: [9, 26] }); N(.55, 900, 4800, .7, .08, 1.1); },
    /* 河童: 蛙のようにのどを鳴らす、相撲とり */
    kappaIn: () => rep(3, .12, (t, i) => V([420 + i * 40, 330 + i * 40], .09, { vw: 'e', rough: 38, at: t })), kappaAct: () => { V([210, 260, 200], .34, { vw: 'oi', rough: 30 }); }, kappaGo: () => { V([300, 520, 430], .55, { vw: 'oa', rough: 34 }); }, kappaStep: () => { N(.05, 900, 400, .7, 0, 1); T(300, 130, .06, 'triangle', .4); },
    kappaBow: () => { V([520, 300, 260], .42, { vw: 'eu', vib: [8, 18] }); bub(3, .4, .1); }, kappaHit: () => { knock(480, .7); V([460, 380], .09, { vw: 'e', rough: 40 }); }, kappaDie: () => { rep(3, .11, (t, i) => V([560 - i * 110, 380 - i * 90], .13, { vw: 'eo', rough: 36, at: t })); bub(6, .5, .2); },
    /* 小豆洗い: 小豆をとぎながら、低く歌う年寄り */
    azukiIn: () => V([230, 280, 220], .4, { vw: 'on', vib: [6, 7] }), azukiSong: () => [[220, .16], [220, .16], [262, .2], [220, .2], [196, .34]].reduce((t, [f, d]) => (V([f, f], d + .03, { vw: 'o', at: t, vib: [6, 4] }), t + d), 0), azukiAct: () => { rep(3, .1, (t, i) => V([420 + i * 50, 340 + i * 50], .09, { vw: 'i', at: t })); }, azukiThrow: () => rep(5, .03, t => N(.03, r(3000, 4600), 2400, .6, t, 3)), azukiHop: () => V([360, 700], .2, { vw: 'ia' }),
    azukiHit: () => V([340, 460, 300], .14, { vw: 'ae' }), azukiDie: () => { V([480, 560, 170], .55, { vw: 'ao', vib: [8, 22] }); rep(14, .04, t => N(.02, r(2600, 5200), 2200, .5, .15 + t + r(0, .02), 4)); },
    /* 濡れ女: うろこの擦れる音と、女の細い声 */
    nureIn: () => { V([360, 520, 470, 340], .9, { vw: 'ua', vib: [5.5, 14], atk: .15 }); N(.7, 2600, 4200, .3, 0, 2); }, nureCrawl: () => { N(.26, 1700, 3400, .6, 0, 2); N(.2, 3400, 1900, .4, .18, 2); }, nureAct: () => { V([260, 330, 640], .56, { vw: 'nu', vib: [7, 14], atk: .2 }); rep(7, .07, t => N(.03, 5200, 4200, .4, t, 4)); }, nureBite: () => { bone(900, .7); wet(.8, .02); },
    nureHit: () => { wet(.7); V([620, 520], .12, { vw: 'i' }); }, nureDie: () => { V([720, 980, 860, 210], 1.05, { vw: 'iu', vib: [8, 34] }); N(.8, 4600, 900, .5, .1, 1.5); },
    /* 船幽霊: 水の底からの、恨めしい声 */
    funaIn: () => { V([200, 300, 170], 1.1, { vw: 'uo', vib: [4.5, 12], atk: .3 }); bub(7, .4); }, funaIdle: () => V([250, 330, 290, 190], 1.1, { vw: 'ua', vib: [4, 12], atk: .3 }), funaAct: () => { bub(5, .7); N(.3, 500, 1400, .6, .1, 1); }, funaThrow: () => { N(.28, 900, 2600, .9, 0, .9); wet(.6, .05); },
    funaHit: () => { wet(.8); V([330, 250], .13, { vw: 'o' }); }, funaDie: () => { V([420, 480, 130], .95, { vw: 'au', vib: [6, 24], atk: .05 }); bub(10, .5, .2); },
    /* 朧車: 木の車のきしみと、男の大きなうなり */
    oboroIn: () => { V([130, 210, 180, 110], 1.3, { vw: 'oa', rough: 27, atk: .1 }); V([196, 315, 270, 165], 1.2, { vw: 'a', v: .25, rough: 22 }); rep(5, .16, t => knock(r(300, 460), .5, t)); }, oboroRoll: () => { knock(r(240, 330), .7); N(.12, 420, 260, .8, 0, 1); }, oboroWind: () => { T(520, 780, .16, 'sawtooth', .12); T(760, 1050, .13, 'square', .05, .06); knock(360, .5); }, oboroGrowl: () => V([120, 170], .5, { vw: 'na', rough: 25, atk: .15 }), oboroGo: () => { V([190, 300, 260], .8, { vw: 'a', rough: 30 }); N(.7, 300, 1300, .8, 0, .7); },
    oboroStun: () => { V([240, 190, 210, 130], .9, { vw: 'eo', vib: [5, 16] }); rep(4, .15, t => knock(r(420, 700), .3, t)); }, oboroBreath: () => { N(.42, 500, 2000, .8, 0, 2); V([140, 220], .4, { vw: 'ua', rough: 24, atk: .2, v: .3 }); }, oboroFire: () => { N(.35, 1600, 300, 1.1, 0, .6); V([260, 180], .25, { vw: 'a', rough: 30 }); }, oboroHit: () => { knock(r(330, 420), 1); knock(720, .3, .03); }, oboroOw: () => V([260, 210], .22, { vw: 'o', rough: 30 }),
    oboroDie: () => { V([300, 360, 240, 80], 1.7, { vw: 'ao', rough: 26 }); rep(16, .075, (t, i) => knock(r(220, 900), .9 - i * .04, .15 + t + r(0, .04))); N(1.1, 900, 160, 1, .2, .6); },
    /* 牛鬼: 牛の太い声、爪の音、毒の息 */
    ushiIn: () => { V([120, 185, 200, 150, 95], 1.6, { vw: 'no', rough: 21, atk: .2 }); V([182, 280, 300, 220, 140], 1.5, { vw: 'na', v: .25, atk: .3 }); }, ushiStep: () => rep(3, .05, t => { N(.03, 2400, 1300, .6, t, 2); T(r(500, 700), 380, .03, 'triangle', .4, t); }), ushiLow: () => V([95, 120, 180], .6, { vw: 'no', rough: 18, atk: .12 }), ushiJump: () => { V([180, 330], .35, { vw: 'oa', rough: 28 }); N(.5, 400, 1700, .8, 0, .8); },
    ushiBreath: () => { N(.45, 900, 2800, .7, 0, 1.8); V([130, 170], .42, { vw: 'nu', atk: .2, v: .3 }); }, ushiDoku: () => { N(.8, 1900, 600, .9, 0, 1); bub(9, .5); V([190, 150], .7, { vw: 'eu', rough: 20 }); }, ushiPant: () => rep(3, .3, t => { N(.13, 700, 1500, .7, t, 1.3); N(.13, 1300, 600, .6, t + .14, 1.3); }), ushiHit: () => { wet(.8); T(260, 130, .09, 'square', .25); }, ushiOw: () => V([230, 170], .28, { vw: 'no', rough: 24 }),
    ushiDie: () => { V([210, 330, 290, 170, 70], 2, { vw: 'ao', rough: 20 }); V([320, 480, 420, 250, 110], 1.7, { vw: 'a', v: .25, vib: [6, 16] }); N(1.2, 1300, 200, .8, .3, .7); },
    /* 第一幕のボス: 骨の鳴る音と、からっぽの声 */
    gashaRoar: () => { V([90, 150, 135, 70], 1.6, { vw: 'oa', rough: 16, atk: .12 }); V([179, 300, 268, 139], 1.5, { vw: 'oa', v: .4, rough: 23, atk: .2 }); rep(12, .1, t => bone(r(500, 1100), .35, t + r(0, .05))); }, gashaMove: () => rep(3, .07, t => bone(r(420, 900), .4, t + r(0, .03))), gashaTeeth: () => { bone(1150, .6); bone(860, .4, .03); }, gashaArm: () => { rep(6, .09, (t, i) => bone(380 + i * 90, .5, t)); V([120, 190], .55, { vw: 'nu', atk: .3, v: .35 }); }, gashaDrop: () => N(.2, 2600, 500, 1, 0, .8),
    gashaScrape: () => { N(.9, 1300, 2300, .9, 0, 3); rep(10, .085, t => bone(r(500, 800), .3, t)); }, gashaBreath: () => { V([100, 170], .6, { vw: 'na', rough: 19, atk: .3 }); N(.6, 500, 2300, .7, 0, 2); }, gashaFire: () => { N(.45, 1700, 260, 1.2, 0, .6); V([230, 130], .35, { vw: 'a', rough: 26 }); }, gashaHit: () => bone(r(620, 860), 1), gashaOw: () => { V([210, 160], .3, { vw: 'eo', rough: 20 }); bone(500, .4, .05); },
    gashaDie: () => { V([170, 260, 190, 60], 2.4, { vw: 'ao', rough: 17 }); rep(30, .09, (t, i) => bone(r(300, 1300), .7 - i * .015, .3 + t + r(0, .06))); }, gashaFall: () => rep(5, .06, t => bone(r(260, 900), .6, t)),
    /* 第二幕のボス: 海の底のうなりと、水の音 */
    umiRoar: () => { V([80, 125, 118, 60], 1.9, { vw: 'uo', rough: 13, atk: .25 }); V([161, 250, 235, 121], 1.8, { vw: 'uo', v: .45, vib: [4, 9], atk: .3 }); N(1.6, 420, 1300, .7, 0, .8); }, umiMove: () => { bub(4, .5); V([110, 130, 105], .7, { vw: 'nu', atk: .25, v: .4 }); }, umiGulp: () => { bub(8, .7); V([130, 210], .45, { vw: 'nu', atk: .2 }); }, umiSpit: () => { V([240, 150], .24, { vw: 'o', v: .7 }); N(.25, 700, 2400, .9, 0, .9); wet(.6); },
    umiSink: () => { V([190, 150, 85], 1.1, { vw: 'ou', rough: 14, atk: .15 }); bub(14, .5, .1); }, umiRise: () => { V([90, 130, 270], 1, { vw: 'na', rough: 18, atk: .3 }); N(1, 400, 2000, .6, 0, 1); }, umiPress: () => { N(.25, 2600, 400, 1.2, 0, .7); V([300, 180], .3, { vw: 'o' }); }, umiBub: () => bub(8, .7), umiHit: () => { wet(1); T(330, 150, .1, 'triangle', .5); }, umiOw: () => { V([200, 140], .36, { vw: 'uo', rough: 18 }); bub(3, .4); },
    umiDie: () => { V([150, 240, 170, 55], 2.6, { vw: 'ou', rough: 14, atk: .1 }); V([301, 470, 340, 112], 2.3, { vw: 'ou', v: .4, vib: [5, 14] }); bub(30, .5, .4); }, umiFall: () => { wet(.7); bub(4, .5); },
    /* 釣瓶落とし: 縄のきしみと、「夜なべ済んだか」と笑う太い声 */
    tsurubeIn: () => { rep(3, .15, (t, i) => V([210 - i * 14, 260, 190], .13, { vw: 'oa', rough: 24, at: t })); }, tsurubeCreak: () => { T(420, 610, .18, 'sawtooth', .16); T(610, 450, .2, 'square', .07, .12); }, tsurubeGo: () => { V([230, 340, 300], .42, { vw: 'oa', rough: 28 }); N(.4, 1700, 500, .7, 0, .8); }, tsurubeHa: () => rep(4, .11, (t, i) => V([330 - i * 22, 250 - i * 20], .09, { vw: 'a', rough: 26, at: t })), tsurubeHit: () => { knock(310, .8); V([270, 210], .1, { vw: 'o', rough: 30 }); }, tsurubeDie: () => { V([330, 420, 260, 110], .9, { vw: 'ao', rough: 24 }); rep(5, .08, t => knock(r(260, 520), .5, .2 + t)); },
    /* 化け草履: カラリン、コロリンと歌う、かん高い声 */
    zoriIn: () => [[660, 0], [660, .09], [880, .18], [740, .3], [740, .39], [587, .48]].forEach(([f, t]) => V([f, f * .97], .09, { vw: 'ao', at: t })), zoriStep: () => N(.04, 2300, 1300, .6, 0, 1.4), zoriJump: () => V([700, 1050], .1, { vw: 'ia' }), zoriHit: () => N(.06, 2400, 900, .7), zoriDie: () => { V([1050, 1250, 480], .3, { vw: 'ia' }); N(.12, 2600, 700, .7, .03, .9); },
    /* 栄螺鬼: 殻のふれあう音と、ふたの中でこもった声 */
    sazaeIn: () => { bone(560, .6); V([260, 330, 280], .4, { vw: 'nu', vib: [6, 8] }); }, sazaeStep: () => bone(r(380, 460), .4), sazaeShut: () => { bone(300, 1); bone(470, .7, .05); knock(240, .6, .02); }, sazaeShake: () => rep(4, .06, t => bone(r(420, 560), .5, t)), sazaeOpen: () => { V([300, 560, 420], .35, { vw: 'oa', rough: 32 }); bub(8, .6); wet(.7); }, sazaeTired: () => V([420, 340, 260], .5, { vw: 'eo', vib: [7, 16] }), sazaeHit: () => { wet(.6); bone(r(520, 640), .5); }, sazaeDie: () => { V([460, 520, 170], .6, { vw: 'ao', vib: [7, 22] }); rep(8, .06, t => bone(r(300, 800), .6, .12 + t)); bub(6, .5, .2); },
    /* 磯撫で: 水を裂く音 */
    isonadeIn: () => { N(.5, 500, 1500, .6, 0, 1.2); bub(4, .5); }, isonadeBub: () => bub(9, .8), isonadeGo: () => { N(.4, 600, 3200, 1, 0, .8); V([170, 260], .3, { vw: 'nu', rough: 22 }); }, isonadeHit: () => { wet(1); }, isonadeDie: () => { V([240, 300, 110], .5, { vw: 'ou', rough: 20 }); wet(.9); bub(8, .6, .1); }, awaEnd: () => bub(2, .7),
    /* 仕掛けと、猫の技 */
    cartWarn: () => { rep(5, .055, t => knock(r(260, 420), .7, t)); N(.3, 500, 300, .8, 0, 1); }, cartRoll: () => { knock(r(240, 330), .9); N(.12, 700, 360, .8, 0, 1); }, cartBreak: () => { rep(12, .05, (t, i) => knock(r(240, 900), .9 - i * .05, t)); N(.6, 1500, 260, 1, 0, .6); }, tideWarn: () => { N(.4, 420, 1500, .8, 0, .8); T(660, 640, .12, 'triangle', .3); },
    zan: () => { N(.2, 6200, 700, 1, 0, 1); T(2400, 380, .16, 'sawtooth', .16); T(170, 60, .2, 'sine', .9); }, luck: () => { T(880, 880, .08, 'triangle', .5); T(1318, 1318, .22, 'triangle', .5, .08); T(150, 70, .25, 'sine', .7); },
    /* 大蝦蟇: のどを鳴らす、頼もしい声。招き猫: 鈴 */
    gamaIn: () => { V([210, 250, 190], .2, { vw: 'eo', rough: 32 }); V([230, 300, 210], .3, { vw: 'eo', rough: 32, at: .24 }); }, gamaJump: () => { T(180, 520, .16, 'triangle', .5); V([260, 330], .1, { vw: 'e', rough: 34 }); }, gamaLand: () => { N(.16, 700, 240, 1, 0, .8); wet(.6); T(420, 200, .1, 'triangle', .4); },
    gamaLick: () => { T(300, 1500, .1, 'triangle', .5); N(.12, 900, 2800, .5, 0, 1.4); T(1400, 420, .1, 'triangle', .3, .13); }, gamaEat: () => { wet(.9); T(300, 900, .06, 'sine', .8, .05); T(700, 260, .09, 'sine', .7, .12); }, gamaHit: () => { V([420, 300, 230], .26, { vw: 'eo', rough: 36 }); wet(.6); }, gamaBye: () => rep(3, .19, (t, i) => V([220 + i * 30, 290 + i * 30, 210], .16, { vw: 'eo', rough: 32, at: t })),
    neko: () => { [[2093, 0], [2637, .09], [3136, .18], [4186, .27]].forEach(([f, t]) => { T(f, f, .5, 'sine', .5, t); T(f * 2.4, f * 2.4, .12, 'sine', .15, t); }); V([700, 1050, 980], .28, { vw: 'ia', at: .3, v: .4 }); },
    /* 奥義と、木の檻 */
    kiFull: () => { [[784, 0], [1175, .08], [1568, .16]].forEach(([f, t]) => { T(f, f, .3, 'triangle', .5, t); T(f * 2, f * 2, .2, 'sine', .2, t); }); }, ougi: () => { T(170, 60, .6, 'sine', 1); N(.12, 1200, 300, .9, 0, .7); T(150, 55, .6, 'sine', 1, .16); N(.5, 500, 5200, .5, .1, 1); [[587, .3], [880, .3], [1175, .3]].forEach(([f, t]) => T(f, f, .5, 'sawtooth', .1, t)); },
    maiGo: () => { [[1175, 0], [1397, .08], [1760, .16], [2093, .24]].forEach(([f, t]) => T(f, f, .3, 'triangle', .4, t)); }, mai: () => { N(.14, 6400, 1100, .9, 0, 1.2); T(2600, 900, .09, 'sawtooth', .12); T(r(1500, 1900), 1500, .16, 'triangle', .3, .03); },
    ryuGo: () => { V([150, 260, 310, 200, 120], 1.5, { vw: 'oa', rough: 19, atk: .15 }); V([226, 390, 465, 300, 180], 1.4, { vw: 'a', v: .3, atk: .2 }); N(1.3, 500, 2600, .6, 0, .8); }, ryu: () => N(.24, 700, 2200, .8, 0, .9),
    kamaGo: () => { T(1500, 260, .4, 'sine', .5); }, kama: () => { T(r(620, 760), 600, .12, 'triangle', .7); T(1870, 1800, .08, 'square', .1); N(.12, 3400, 5200, .4, 0, 1); }, kamaBang: () => { N(.9, 2600, 160, 1.3, 0, .5); T(420, 60, .6, 'sawtooth', .4); [[523, .1], [659, .14], [784, .18]].forEach(([f, t]) => T(f, f, .7, 'triangle', .4, t)); },
    kazeGo: () => { T(880, 880, .8, 'sine', .3); T(1320, 1320, .6, 'sine', .15, .02); }, ku: () => { knock(900, 1); T(587, 570, .4, 'triangle', .3); }, kaze: () => { N(1, 380, 3000, 1.2, 0, .7); N(.9, 1600, 500, .8, .25, .9); },
    oriHit: () => knock(r(420, 520), 1),
    /* 飛んでくるものが落ちる音 */
    stoneEnd: () => { knock(r(420, 520), .6); N(.05, 1600, 800, .4); }, beanEnd: () => rep(3, .025, t => N(.02, r(2800, 4800), 2400, .6, t, 4)), waterEnd: () => { N(.16, 2400, 800, .7, 0, 1); bub(2, .4, .03); }, boneEnd: () => rep(3, .07, t => bone(r(600, 1000), .5, t))
  };
})();
// 400Hzより上の実効値を測って決めた。足音は小さく、声は音楽と並び、大物の声は音楽を少し越える
const LV = {
  kozoIn: .57, kozoStep: .57, kozoAct: .76, kozoHit: 1.45, kozoDie: .96, karakasaIn: 1.38, karakasaJump: .89, karakasaLand: .78, karakasaDive: 1.06, karakasaHit: .89,
  karakasaDie: 1.44, chochinIn: 1.34, chochinIdle: .58, chochinAct: 2.38, chochinFire: .65, chochinHit: 1.31, chochinDie: .62, kappaIn: .92, kappaAct: 1.61, kappaGo: 1.67,
  kappaStep: 1.18, kappaBow: .51, kappaHit: .69, kappaDie: 1.25, azukiIn: 1.38, azukiSong: .83, azukiAct: 1.39, azukiThrow: 3.64, azukiHop: .70, azukiHit: 1.14,
  azukiDie: .65, nureIn: .51, nureCrawl: 1.26, nureAct: .68, nureBite: .86, nureHit: .98, nureDie: 1.92, funaIn: 1.41, funaIdle: .59, funaAct: 1.02,
  funaThrow: 1.11, funaHit: .79, funaDie: .72, oboroIn: 1.83, oboroRoll: 1.25, oboroWind: 1.07, oboroGrowl: 2.48, oboroGo: 2.79, oboroStun: 1.07, oboroBreath: 3.10,
  oboroFire: .93, oboroHit: .87, oboroOw: 1.53, oboroDie: 1.45, ushiIn: 1.98, ushiStep: 1.00, ushiLow: 3.26, ushiJump: 1.82, ushiBreath: 2.48, ushiDoku: .95,
  ushiPant: 2.19, ushiHit: 1.20, ushiOw: 1.57, ushiDie: 1.62, gashaRoar: 2.07, gashaMove: 1.33, gashaTeeth: .84, gashaArm: 1.55, gashaDrop: 1.29, gashaScrape: 1.77,
  gashaBreath: 2.95, gashaFire: .78, gashaHit: 1.00, gashaOw: 1.45, gashaDie: 1.28, gashaFall: 1.10, umiRoar: 1.73, umiMove: .94, umiGulp: 1.22, umiSpit: .83,
  umiSink: 1.29, umiRise: 2.70, umiPress: .82, umiBub: 1.29, umiHit: .95, umiOw: 1.25, umiDie: 1.01, umiFall: .74, stoneEnd: .74, beanEnd: 4.00,
  waterEnd: .91, boneEnd: 1.03,
  tsurubeIn: 3.1, tsurubeCreak: 2.3, tsurubeGo: 1.8, tsurubeHa: 2.4, tsurubeHit: 1.1, tsurubeDie: 1.6, zoriIn: .62, zoriStep: 1.4, zoriJump: 1.2, zoriHit: 1.4, zoriDie: 1.3, sazaeIn: .7, sazaeStep: 1, sazaeShut: 1, sazaeShake: 1.2,
  sazaeOpen: 1.3, sazaeTired: .9, sazaeHit: 1.1, sazaeDie: .7, isonadeIn: 1.2, isonadeBub: .8, isonadeGo: 1.7, isonadeHit: .9, isonadeDie: 1.4, awaEnd: .8, cartWarn: 1.6, cartRoll: 1.3, cartBreak: 1.1, tideWarn: 1.5, zan: 1.3, luck: 1.2,
  gamaIn: 1.4, gamaJump: 1.2, gamaLand: 1.2, gamaLick: 1.2, gamaEat: 1.2, gamaHit: 1.3, gamaBye: 1.4, neko: .85, kiFull: 1, ougi: 1.1, maiGo: 1, mai: 1, ryuGo: 1.6, ryu: 1, kamaGo: 1, kama: 1, kamaBang: 1, kazeGo: 1, ku: 1, kaze: 1, oriHit: 1
};
const TINY = /Step$|Roll$|Crawl$|Move$|End$|Teeth$|Fall$/; // 重なったら省いてよい音
const cry = (k, x) => Snd.play(k, x);
// 状態が n に入った時だけ真になる
const came = (e, n) => e.s === n && e.vs !== n;
const VSTEP = {
  kozo(e) { if (!e.s && e.on && e.t % 24 === 0) cry('kozoStep', e.x); if (e.s === 4) cry('kozoAct', e.x); },
  karakasa(e) { if (e.on !== e.von) cry(e.on ? 'karakasaLand' : 'karakasaJump', e.x); if (e.dive && !e.vd) cry('karakasaDive', e.x); e.von = e.on; e.vd = e.dive; },
  chochin(e) { if (e.s === 2) cry('chochinAct', e.x); if (e.s === 32) cry('chochinFire', e.x); if (!e.s && e.t % 230 === 120) cry('chochinIdle', e.x); },
  kappa(e) { if (came(e, 1)) cry('kappaAct', e.x); if (came(e, 2)) cry('kappaGo', e.x); if (came(e, 3)) cry('kappaBow', e.x); if (e.on && (e.s === 2 ? e.k % 7 === 0 : !e.s && e.t % 18 === 0)) cry('kappaStep', e.x); },
  azuki(e) { const c = e.s ? e.k % 130 : -1; if (c === 12) cry('azukiSong', e.x); if (c === 84) cry('azukiAct', e.x); if (c === 104) cry('azukiThrow', e.x); if (e.hop && !e.vh) cry('azukiHop', e.x); e.vh = e.hop; },
  nure(e) { if (came(e, 1)) cry('nureAct', e.x); if (e.s && e.k === 44) cry('nureBite', e.x); if (!e.s && e.t % 44 === 0) cry('nureCrawl', e.x); },
  tsurube(e) { if (came(e, 1)) cry('tsurubeCreak', e.x); if (came(e, 2)) cry('tsurubeGo', e.x); if (came(e, 4)) cry('tsurubeHa', e.x); if (e.s === 4 && e.k % 24 === 12) cry('tsurubeCreak', e.x); },
  zori(e) { if (e.on && e.t % 8 === 0) cry('zoriStep', e.x); if (!e.on && e.von) cry('zoriJump', e.x); e.von = e.on; },
  sazae(e) { if (came(e, 1)) cry('sazaeShut', e.x); if (e.s === 1 && e.k === 55) cry('sazaeShake', e.x); if (came(e, 2)) cry('sazaeOpen', e.x); if (came(e, 3)) cry('sazaeTired', e.x); if (!e.s && e.t % 26 === 0) cry('sazaeStep', e.x); },
  isonade(e) { if (came(e, 1)) cry('isonadeBub', e.x); if (came(e, 2)) cry('isonadeGo', e.x); },
  funa(e) { if (e.s === 3) cry('funaAct', e.x); if (e.s === 34) cry('funaThrow', e.x); if (!e.s && e.t % 260 === 190) cry('funaIdle', e.x); },
  oboro(e) { if ((e.s === 0 && Math.abs(e.v) > .3 && e.k % 13 === 0) || (e.s === 2 && e.k % 6 === 0)) cry('oboroRoll', e.x); if (e.s === 1 && e.k % 9 === 1) cry('oboroWind', e.x); if (came(e, 1)) cry('oboroGrowl', e.x); if (came(e, 3)) cry('oboroStun', e.x); if (came(e, 4)) cry('oboroBreath', e.x); },
  ushi(e) { if (e.s === 0 && e.k % 16 === 0) cry('ushiStep', e.x); if (came(e, 3)) cry('ushiPant', e.x); }
};
function voiceStep(e, on) { if (on) { if (!e.said) { e.said = 1; if (!FOES[e.type].mid) cry(e.type + 'In', e.x); } VSTEP[e.type]?.(e); } e.vs = e.s; }
// 斬られた声。続けて斬っても、うるさく重ならないように間をあける
function voiceHit(e, name = e.type, gap = 12) { if (G.time - (e.vq ?? -99) >= gap) { e.vq = G.time; cry(name + 'Hit', e.x); } if (CRY[name + 'Ow'] && G.time - (e.vo ?? -99) > 75) { e.vo = G.time; cry(name + 'Ow', e.x); } }
const bossName = B => B.kind || 'gasha';
function voiceBoss(B) {
  const T = B.t, x = B.x, c = s => came(B, s);
  if (B.dying) { if (B.dying % 12 === 0 && B.dying > 20 && B.dying < 180) cry(bossName(B) + 'Fall', x + (R0() - .5) * 160); }
  else if (B.kind === 'nura') { if (B.s === 'cha' && T === 14) cry('nuraCha', x); }
  else if (B.kind === 'nue') { if (B.s === 'rise' && T % 40 === 10 && T < 80) cry('nueVoice', x); if (B.s === 'idle' && T === 20) cry('nueMove', x); }
  else if (B.kind === 'umi') {
    if (B.s === 'rise' && T < 110 && T % 34 === 8) cry('umiBub', x); if (B.s === 'idle' && T === 14) cry('umiMove', x); if (B.s === 'spit' && T === 4) cry('umiGulp', x); if (B.s === 'surge' && T === 8) cry('umiSink', x);
    if (B.s === 'press') { const up = Math.round(64 * (B.rage ? .75 : 1)); if (T === 5) cry('umiRise', x); if (T === up) cry('umiPress', x); } if (B.s === 'geyser' && T === 6) cry('umiMove', x); if (B.s === 'geyser' && B.c !== B.vc) cry('umiBub', G.pl.x); B.vc = B.c;
  } else {
    const h = B.h[B.a || 0]; if (B.s === 'rise' && T < 90 && T % 16 === 4) cry('gashaMove', x); if (B.s === 'idle' && T % 40 === 12) cry('gashaMove', x); if (B.s === 'rain' && T % 13 === 0) cry('gashaTeeth', x); if (c('fire')) cry('gashaBreath', x);
    if (B.s === 'slam') { if (T === 4) cry('gashaArm', h.x); if (T === Math.round(52 * (B.rage ? .72 : 1))) cry('gashaDrop', h.x); } if (B.s === 'sweep') { if (T === 4) cry('gashaArm', h.x); if (T === Math.round(56 * (B.rage ? .72 : 1)) || T === Math.round(56 * (B.rage ? .72 : 1)) + 55) cry('gashaScrape', h.x); }
  }
  B.vs = B.s;
}
