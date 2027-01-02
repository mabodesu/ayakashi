// 戦いの場面の絵。猫と妖怪は「あやかし討伐」の絵を使い、並びと動き、攻撃の光だけをここで描く。町を歩く時は、同じ画布を field.js に貸す
const Scene = (() => {
  const cv = document.getElementById('scene'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const HOME = [[220, 109], [264, 117], [229, 150], [276, 157]], HOME1 = [256, 146]; // 四匹の時と一匹の時の、猫の立つ所
  let view = { x: 0, y: 0, w: VW, h: VH }, bg = null, T = 0, last = 0, shake = 0, flash = 0, dark = 0, acc = 0, turn = 0;
  // 敵の絵。z 大きさ、face 攻撃が当たる所(足もとから、大きさをかける前)、w 影の幅、glow 後ろの光
  const neko = n => (g, f, T) => { const lunge = f.s === 2; Neko.draw(g, n, { leg: f.leg || 'idle', anim: T * .32 % 8, arm: f.s === 3 ? 'hurt' : lunge ? f.te ? 'throw' : 'slash' : f.s === 1 ? 'up' : 'none', at: lunge ? f.at : f.s === 1 ? 5 : 0, chain: f.chain, t: T, key: 'teki' + n }); };
  const yo = (k, o) => (g, f, T) => HFOE[k](g, o(f, T), 0);
  const ART = {
    oboro: { z: 1.32, face: [30, -38], w: 59, sx: 11, glow: '#9060ff', draw: (g, f, T) => { f.k = f.s === 1 ? 30 : 0; drawOboroHD(g, f, T); } },
    zori: { z: 1.35, face: [2, -18], w: 13, draw: yo('zori', (f, T) => (f.e ||= { x: 0, dir: 1 }, Object.assign(f.e, { t: T, on: f.s !== 2 }))) },
    chochin: { z: 1.25, face: [2, -32], w: 13, up: 32, draw: yo('chochin', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 2 || f.s === 1 ? 20 : 0 }))) },
    karakasa: { z: 1.2, face: [2, -34], w: 17, draw: yo('karakasa', (f, T) => (f.e ||= { x: 0, y: 0, vx: 0, dir: 1 }, Object.assign(f.e, { t: T, on: f.s !== 2, s: 10 }))) },
    kosode: { z: 1.35, face: [2, -28], w: 16, draw: yo('kosode', (f, T) => (f.e ||= { id7: 0 }, Object.assign(f.e, { t: T, s: f.s === 2 ? 1 : 0 }))) },
    amano: { z: 1.55, face: [2, -30], w: 16, glow: '#70c040', draw: yo('amano', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: 0 }))) },
    men: { z: 1.3, face: [0, -30], w: 11, up: 12, glow: '#a080ff', draw: (g, f, T) => { g.translate(0, -24 + Math.sin(T / 12) * 4); g.rotate(Math.sin(T / 17) * .16 + (f.s === 2 ? .4 : 0)); di(g, men7(f.n % 2 ? 1 : 0), -20, -24); } },
    menrei: { z: 1.34, face: [2, -42], w: 32, glow: '#b070e0', draw: (g, f, T) => { hc('m7me4', () => hs(40, 46, () => { }, 1)); drawMenreiHD(g, { s: f.s === 3 ? 4 : f.men || 0, k: 0 }, T); if (f.s === 3) { g.save(); g.translate(30, -8); g.rotate(1.2); di(g, men7(f.men || 0), -15, -17, 30, 34.5); g.restore(); } } },
    gonbei: { z: 1.3, face: [2, -20], w: 15, draw: neko('gonbei') }, iwamaru: { z: 1.6, face: [2, -20], w: 17, draw: neko('iwamaru') }
  };
  const ato = (f, T) => { if (f.s0 !== f.s) { f.s0 = f.s; f.t0 = T; } return T - f.t0; }; // 今の形になってからのコマ数
  Object.assign(ART, {
    ittan: { z: 1.3, face: [2, -34], w: 22, up: 30, kao: [-22, -24, 44], draw: yo('ittan', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s }))) },
    tsurube: { z: 1.0, face: [2, -25], w: 24, kao: [-34, -58, 68], draw: yo('tsurube', (f, T) => (f.e ||= { k: 0 }, Object.assign(f.e, { t: T, s: f.s, k: ato(f, T) }))) },
    nuri: { z: 1.16, fz: .95, face: [2, -42], w: 26, kao: [-24, -72, 48], draw: (g, f, T) => { HFOE.nuri(g, { t: T, s: f.s === 1 ? 1 : 0, k: Math.min(30, ato(f, T)) }, 0); if (f.e2 !== undefined) kabeE(g, f.e2); } },
    nezumi: { z: 1.7, face: [3, -11], w: 12, kao: [-14, -24, 30], draw: (g, f, T) => drawSumiNezumi(g, T, 0, f.s) },
    byobu: { z: 1.3, face: [3, -32], w: 20, kao: [-26, -60, 54], draw: yo('byobu', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 3 ? 3 : f.s, k: Math.min(30, ato(f, T)) }))) },
    yoimaru: { z: 1.34, face: [2, -20], w: 15, glow: '#7050c0', neko: true, draw: neko('yoimaru') },
    tesso: { z: 1.62, face: [3, -34], w: 24, glow: '#6070a0', kao: [-20, -66, 52], draw: (g, f, T) => drawTessoHD(g, { s: f.s === 2 ? 2 : f.s === 1 && f.te ? 1 : 0, t: 18 }, T) }
  });
  // 利休の章の敵
  Object.assign(ART, {
    kani: { z: 1.06, fz: .8, face: [0, -18], w: 30, kao: [-26, -48, 54], draw: yo('kani', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s, k: ato(f, T) }))) },
    kawauso: { z: 1.3, face: [2, -24], w: 16, kao: [-20, -54, 46], draw: yo('kawauso', (f, T) => (f.e ||= { met: 0, vy: 0 }, Object.assign(f.e, { t: T, s: f.s, met: f.s }))) },
    kurage: { z: 1.35, face: [0, -30], w: 12, up: 30, kao: [-18, -18, 36], draw: yo('kurage', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 1 ? 1 : 0, k: Math.min(20, ato(f, T)) }))) },
    yanari: { z: 1.9, face: [0, -14], w: 9, kao: [-17, -33, 34], draw: yo('yanari', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 2 ? 2 : 1 }))) },
    mame: { z: 1.7, face: [2, -16], w: 12, kao: [-14, -40, 32], draw: (g, f, T) => drawMameHD(g, { s: f.s === 2 ? 2 : f.s === 1 ? 1 : 0, b: f.b || 0 }, f.s === 3 ? 0 : T) },
    banzo: { z: 1.55, face: [2, -20], w: 17, neko: true, draw: neko('banzo') }, yugiri: { z: 1.34, face: [2, -20], w: 15, glow: '#c060a0', neko: true, draw: neko('yugiri') },
    bun: { z: 1.42, face: [6, -28], w: 30, kao: [-4, -60, 44], draw: (g, f, T) => drawBunHD(g, { s: f.s, hot: f.hot || 0, yasu: f.yasu }, T) }
  });
  // 芭蕉の章の敵。空を飛ぶものは、原点が体の中心
  Object.assign(ART, {
    nobusuma: { z: 1.4, face: [2, -30], w: 20, up: 30, kao: [-4, -18, 36], draw: yo('nobusuma', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s }))) },
    furari: { z: 1.35, face: [3, -28], w: 16, up: 28, kao: [-12, -28, 42], draw: yo('furari', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 1 || f.s === 2 ? 1 : 0 }))) },
    karasu: { z: 1.5, fz: 1, face: [2, -32], w: 18, up: 26, glow: '#5060a0', kao: [-16, -42, 46], draw: yo('karasu', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 2 ? f.te ? 1 : 3 : 0, k: 30 }))) },
    raiju: { z: 1.45, face: [3, -20], w: 20, up: 20, glow: '#c0b040', kao: [-12, -34, 48], draw: yo('raiju', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 1 || f.s === 2 ? 1 : 0 }))) },
    itsumade: { z: 1.4, face: [4, -32], w: 22, up: 30, glow: '#a05040', kao: [-6, -32, 42], draw: yo('itsumade', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 2 ? 1 : f.s === 3 ? 3 : 0, k: 0 }))) },
    sekimori: { z: 1.5, face: [2, -20], w: 17, neko: true, draw: neko('sekimori') }, nowaki: { z: 1.34, face: [2, -20], w: 15, glow: '#50a088', neko: true, draw: neko('nowaki') },
    kamai: { z: 1.75, fz: 1.3, face: [4, -26], w: 24, up: 24, glow: '#80e0c8', kao: [-4, -28, 42], draw: (g, f, T) => { if (!f.face && !f.yasu) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = T / 9 + i * .9, y = -24 + i * 7; g.beginPath(); g.ellipse(-2, y, 22 + Math.abs(i - 3) * 3, 5, 0, a, a + 3.2); fs(g, null, i % 2 ? 'rgba(200,255,236,.5)' : 'rgba(130,220,200,.4)', 1.7); } g.globalCompositeOperation = 'source-over'; } drawKamaiHD(g, { s: 2, no: 2, t: T }, T); } }
  });
  // 第二章の敵。n2 と n3 は、四つ辻で手合わせする利休と芭蕉
  Object.assign(ART, {
    kumatetsu: { z: 1.66, face: [2, -20], w: 18, neko: true, draw: neko('kumatetsu') }, n2: { z: 1.42, face: [2, -20], w: 15, neko: true, draw: neko('2') }, n3: { z: 1.42, face: [2, -20], w: 15, neko: true, draw: neko('3') },
    moku: { z: 1.3, face: [0, -2], w: 26, up: 26, fz: 1, kao: [-22, -22, 44], draw: yo('moku', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s, k: ato(f, T) }))) },
    shami: { z: 1.2, fz: .9, face: [2, -42], w: 16, glow: '#b070c0', kao: [-26, -80, 52], draw: yo('shami', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 1 ? 1 : f.s === 2 ? 2 : 0, k: ato(f, T) }))) },
    makura: { z: 1.45, face: [0, -18], w: 13, kao: [-20, -46, 40], draw: yo('makura', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s, k: ato(f, T) }))) },
    tenjo: { z: 1.2, face: [2, -4], w: 16, up: 44, fz: 1, kao: [-22, -24, 44], draw: (g, f, T) => { if (!f.face) { hwood(g, -44, -55, 88, 8, '#8c5c48', '#3c2430', rng(3), 44); g.strokeStyle = '#160e1c'; g.lineWidth = .9; g.strokeRect(-44, -55, 88, 8); } HFOE.tenjo(g, { t: T, s: f.s, k: 0 }, 0); } },
    chirizuka: { z: 1.02, face: [3, -42], w: 62, glow: '#a070d0', kao: [-28, -72, 60], draw: (g, f, T) => drawChirizukaHD(g, { s: f.men || 0, k: f.s === 1 ? 1 : 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 第三章の敵
  Object.assign(ART, {
    akaname: { z: 1.5, face: [4, -20], w: 15, kao: [-14, -46, 42], draw: yo('akaname', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s, k: ato(f, T) }))) },
    kozo: { z: 1.45, face: [2, -24], w: 14, kao: [-18, -46, 40], draw: yo('kozo', (f, T) => (f.e ||= { x: 0, y: 0, vx: 0, dir: 1 }, Object.assign(f.e, { t: T, s: f.s, k: ato(f, T) }))) },
    azuki: { z: 1.5, face: [2, -22], w: 15, kao: [-18, -44, 38], draw: yo('azuki', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s === 3 ? 0 : 1, k: f.s === 2 ? 100 : 10 }))) },
    kappa: { z: 1.45, face: [2, -24], w: 15, kao: [-18, -48, 42], draw: yo('kappa', (f, T) => (f.e ||= { x: 0, y: 0, vx: 0, vy: 0, dir: 1 }, Object.assign(f.e, { t: T, s: f.s, k: ato(f, T) }))) },
    onibi: { z: 1.6, face: [0, -28], w: 12, up: 18, glow: '#4080ff', kao: [-20, -36, 40], draw: yo('onibi', (f, T) => (f.e ||= {}, Object.assign(f.e, { t: T, s: f.s }))) },
    akasaya: { z: 1.42, face: [2, -20], w: 15, neko: true, draw: neko('akasaya') }, gonzo: { z: 1.74, face: [2, -20], w: 19, neko: true, draw: neko('gonzo') },
    horoku: { z: 1.02, face: [2, -84], w: 56, glow: '#e07850', kao: [-32, -122, 66], draw: (g, f, T) => drawHorokuHD(g, { s: f.men || 0, k: f.s === 1 ? 1 : 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「からの米俵」の敵
  Object.assign(ART, {
    tawarako: { z: 1.35, face: [0, -21], w: 18, kao: [-22, -42, 42], draw: (g, f, T) => drawTawarakoHD(g, { s: f.s }, T) },
    komemushi: { z: 1.4, face: [8, -18], w: 18, kao: [-14, -36, 42], draw: (g, f, T) => drawKomemushiHD(g, { s: f.s }, T) },
    nefuda: { z: 1.35, face: [1, -40], w: 14, kao: [-18, -62, 36], draw: (g, f, T) => drawNefudaHD(g, { s: f.s, n: f.ne || 0 }, T) },
    yasuke: { z: 1.5, face: [2, -20], w: 15, neko: true, draw: neko('yasuke') }, machi1: { z: 1.4, face: [2, -20], w: 14, neko: true, draw: neko('machi1') }, machi2: { z: 1.4, face: [2, -20], w: 14, neko: true, draw: neko('machi2') },
    hidaru: { z: .94, face: [3, -98], w: 58, glow: '#8060c0', kao: [-32, -136, 68], draw: (g, f, T) => drawHidaruHD(g, { s: f.men || 0, k: f.s === 1 ? 1 : 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「七つの浦の、くじら」の敵
  Object.assign(ART, {
    isonade: { z: 1.35, face: [14, -22], w: 30, kao: [-20, -46, 64], draw: (g, f, T) => drawIsonadeHD(g, { s: f.s }, T) },
    funayurei: { z: 1.3, face: [0, -62], w: 24, glow: '#70b8d8', kao: [-28, -92, 56], draw: (g, f, T) => drawFunayureiHD(g, { s: f.s }, T) },
    namikozo: { z: 1.35, face: [1, -32], w: 24, kao: [-34, -70, 68], draw: (g, f, T) => drawNamikozoHD(g, { s: f.s }, T) },
    iwamatsu: { z: 1.5, face: [2, -20], w: 17, neko: true, draw: neko('iwamatsu') }, urashu: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('urashu') }, toritate: { z: 1.55, face: [2, -20], w: 14, neko: true, draw: neko('toritate') },
    honeku: { z: .95, face: [19, -82], w: 60, glow: '#90c8e8', kao: [-17, -124, 108], draw: (g, f, T) => drawHonekuHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 「鏡の、うらがわ」の敵
  Object.assign(ART, {
    doutaku: { z: 1.05, face: [0, -44], w: 32, kao: [-44, -98, 88], draw: (g, f, T) => drawDoutakuHD(g, { s: f.s }, T) },
    magatama: { z: 1.05, face: [0, -48], w: 28, kao: [-42, -92, 84], draw: (g, f, T) => drawMagatamaHD(g, { s: f.s }, T) },
    ishigani: { z: 1.05, face: [0, -34], w: 34, kao: [-50, -88, 100], draw: (g, f, T) => drawIshiganiHD(g, { s: f.s }, T) },
    ikuma: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('ikuma') }, kunahei: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('kunahei') }, oushi: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('oushi') },
    ogami: { z: .92, face: [0, -76], w: 60, glow: '#ffd070', kao: [-70, -148, 140], draw: (g, f, T) => drawOgamiHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 「あすのない、茶会」の敵
  Object.assign(ART, {
    onigawara: { z: 1.05, face: [0, -44], w: 32, kao: [-42, -100, 84], draw: (g, f, T) => drawOnigawaraHD(g, { s: f.s }, T) },
    hinawa: { z: 1, face: [10, -62], w: 28, kao: [-32, -104, 76], draw: (g, f, T) => drawHinawaHD(g, { s: f.s }, T) },
    karakabuto: { z: 1.1, face: [0, -44], w: 30, kao: [-44, -106, 88], draw: (g, f, T) => drawKabutoHD(g, { s: f.s }, T) },
    ranmaru: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('ranmaru') }, kikyoshu: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('kikyoshu') }, hayari: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('hayari') },
    iwazu: { z: .92, face: [0, -72], w: 60, glow: '#ffb060', kao: [-62, -136, 124], draw: (g, f, T) => drawIwazuHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「だれも、のらない舟」の敵
  Object.assign(ART, {
    jihanki: { z: 1.05, face: [0, -52], w: 30, kao: [-38, -100, 76], draw: (g, f, T) => drawJihankiHD(g, { s: f.s }, T) },
    shingo: { z: 1, face: [0, -65], w: 32, kao: [-44, -106, 88], draw: (g, f, T) => drawShingoHD(g, { s: f.s }, T) },
    kasabo: { z: 1.1, face: [0, -56], w: 28, kao: [-38, -94, 76], draw: (g, f, T) => drawKasaboHD(g, { s: f.s }, T) },
    kenmochi: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('kenmochi') }, kawashu: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('kawashu') }, kuchishu: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('kuchishu') },
    yaroka: { z: .92, face: [0, -92], w: 62, glow: '#90e0ff', kao: [-56, -146, 112], draw: (g, f, T) => drawYarokaHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「ふたり、いる殿さま」の敵
  Object.assign(ART, {
    kagamimusha: { z: 1.15, face: [0, -34], w: 32, kao: [-36, -86, 72], draw: (g, f, T) => drawKagamiMushaHD(g, { s: f.s }, T) },
    hankobozu: { z: 1.1, face: [0, -66], w: 30, kao: [-38, -98, 76], draw: (g, f, T) => drawHankoHD(g, { s: f.s }, T) },
    unazuki: { z: 1.15, face: [24, -48], w: 40, kao: [-12, -84, 72], draw: (g, f, T) => drawUnazukiHD(g, { s: f.s }, T) },
    hyogo: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('hyogo') }, ashigaru: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('ashigaru') }, murashu: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('murashu') },
    kagewa: { z: .88, face: [0, -112], w: 58, glow: '#b898f0', kao: [-52, -166, 104], draw: (g, f, T) => drawKageHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「なみだを、売る女」の敵
  Object.assign(ART, {
    kobin: { z: 1.2, face: [0, -28], w: 28, kao: [-32, -80, 64], draw: (g, f, T) => drawKobinHD(g, { s: f.s }, T) },
    sodeshibori: { z: 1.1, face: [0, -74], w: 32, kao: [-38, -98, 76], draw: (g, f, T) => drawSodeshiboriHD(g, { s: f.s }, T) },
    musebigaeru: { z: 1.2, face: [0, -44], w: 36, kao: [-36, -66, 72], draw: (g, f, T) => drawMusebiHD(g, { s: f.s }, T) },
    isaki: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('isaki') }, tedai: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('tedai') }, shukuba: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('shukuba') },
    yoyo: { z: .91, face: [0, -106], w: 54, glow: '#a0d8ff', kao: [-48, -152, 96], draw: (g, f, T) => drawYoyoHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「百年、あかない蔵」の敵
  Object.assign(ART, {
    chahakobi: { z: 1.2, face: [0, -56], w: 28, kao: [-34, -86, 70], draw: (g, f, T) => drawChahakobiHD(g, { s: f.s }, T) },
    ootokei: { z: 1.1, face: [0, -66], w: 36, kao: [-40, -112, 80], draw: (g, f, T) => drawOotokeiHD(g, { s: f.s }, T) },
    zenmaimukade: { z: 1.15, face: [30, -68], w: 38, kao: [0, -106, 74], draw: (g, f, T) => drawZenmaiHD(g, { s: f.s }, T) },
    gunji: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('gunji') }, horite: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('horite') }, deshi: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('deshi') },
    karyu: { z: .98, face: [30, -104], w: 62, glow: '#ffb060', kao: [-20, -152, 100], draw: (g, f, T) => drawKaryuHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「笑わない花よめ」の敵
  Object.assign(ART, {
    yomegitsune: { z: 1.2, face: [0, -50], w: 26, kao: [-34, -86, 68], draw: (g, f, T) => drawYomegitsuneHD(g, { s: f.s }, T) },
    nagamochi: { z: 1.15, face: [0, -60], w: 44, kao: [-36, -88, 72], draw: (g, f, T) => drawNagamochiHD(g, { s: f.s }, T) },
    itoguruma: { z: 1.15, face: [0, -44], w: 32, kao: [-34, -78, 68], draw: (g, f, T) => drawItogurumaHD(g, { s: f.s }, T) },
    sawatari: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('sawatari') }, oriko: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('oriko') }, watashu: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('watashu') },
    ohaguro: { z: .98, face: [0, -90], w: 50, glow: '#ffc8dc', kao: [-48, -148, 96], draw: (g, f, T) => drawOhaguroHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「地図に、ない村」の敵
  Object.assign(ART, {
    kirifusuma: { z: 1.2, face: [0, -52], w: 34, up: 8, kao: [-34, -88, 68], draw: (g, f, T) => drawKirifusumaHD(g, { s: f.s }, T) },
    yamabiko: { z: 1.2, face: [0, -52], w: 26, kao: [-34, -90, 68], draw: (g, f, T) => drawYamabikoHD(g, { s: f.s }, T) },
    nozuchi: { z: 1.25, face: [0, -44], w: 34, kao: [-34, -74, 68], draw: (g, f, T) => drawNozuchiHD(g, { s: f.s }, T) },
    takema: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('takema') }, tomobito: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('tomobito') }, tanishu: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('tanishu') },
    daidara: { z: .98, face: [0, -58], w: 64, glow: '#d8ffb0', kao: [-58, -126, 116], draw: (g, f, T) => drawDaidaraHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「うそつき地蔵の、ほんとう」の敵
  Object.assign(ART, {
    karami: { z: 1.25, face: [4, -58], w: 30, kao: [-26, -86, 64], draw: (g, f, T) => drawKaramiHD(g, { s: f.s }, T) },
    fudamushi: { z: 1.3, face: [0, -56], w: 26, up: 10, kao: [-30, -88, 62], draw: (g, f, T) => drawFudamushiHD(g, { s: f.s }, T) },
    katamusubi: { z: 1.25, face: [0, -36], w: 32, kao: [-32, -70, 66], draw: (g, f, T) => drawKatamusubiHD(g, { s: f.s }, T) },
    muraji: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('muraji') }, torite: { z: 1.55, face: [2, -20], w: 14, neko: true, draw: neko('torite') }, nawashu: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('nawashu') },
    otoroshi: { z: .98, face: [0, -62], w: 62, glow: '#ffd890', kao: [-54, -122, 108], draw: (g, f, T) => drawOtoroshiHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「日が、かくれる日」の敵
  Object.assign(ART, {
    kageboshi: { z: 1.25, face: [0, -56], w: 28, kao: [-32, -94, 64], draw: (g, f, T) => drawKageboshiHD(g, { s: f.s }, T) },
    hoshikui: { z: 1.3, face: [0, -34], w: 32, kao: [-32, -66, 64], draw: (g, f, T) => drawHoshikuiHD(g, { s: f.s }, T) },
    higarasu: { z: 1.2, face: [0, -44], w: 26, up: 10, glow: '#ff9840', kao: [-24, -88, 62], draw: (g, f, T) => drawHigarasuHD(g, { s: f.s }, T) },
    domon: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('domon') }, koyomiban: { z: 1.55, face: [2, -20], w: 14, neko: true, draw: neko('koyomiban') }, saka: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('saka') },
    ragou: { z: .95, face: [0, -78], w: 60, glow: '#ffb050', kao: [-50, -130, 100], draw: (g, f, T) => drawRagouHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「わらってはいけない町」の敵
  Object.assign(ART, {
    waraibukuro: { z: 1.25, face: [0, -36], w: 30, kao: [-32, -76, 64], draw: (g, f, T) => drawWaraibukuroHD(g, { s: f.s }, T) },
    kamikoro: { z: 1.2, face: [0, -60], w: 28, kao: [-32, -94, 64], draw: (g, f, T) => drawKamikoroHD(g, { s: f.s }, T) },
    higemusha: { z: 1.3, face: [0, -38], w: 30, kao: [-32, -70, 64], draw: (g, f, T) => drawHigemushaHD(g, { s: f.s }, T) },
    ishibe: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: neko('ishibe') }, aratame: { z: 1.55, face: [2, -20], w: 14, neko: true, draw: neko('aratame') }, kyakuw: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('kyakuw') },
    kerakera: { z: .9, face: [0, -134], w: 60, glow: '#ffc080', kao: [-46, -182, 92], draw: (g, f, T) => drawKerakeraHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「三度流れた橋」の敵
  Object.assign(ART, {
    kawaakago: { z: 1.3, face: [0, -48], w: 28, kao: [-30, -80, 60], draw: (g, f, T) => drawKawaakagoHD(g, { s: f.s }, T) },
    ryubokuw: { z: 1.25, face: [0, -40], w: 26, kao: [-30, -72, 62], draw: (g, f, T) => drawRyubokuHD(g, { s: f.s }, T) },
    sodemogi: { z: 1.3, face: [2, -53], w: 30, kao: [-28, -78, 60], draw: (g, f, T) => drawSodemogiHD(g, { s: f.s }, T) },
    kisuke: { z: 1.5, face: [2, -20], w: 15, neko: true, draw: neko('kisuke') }, satowaka: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('satowaka') }, fushin: { z: 1.55, face: [2, -20], w: 14, neko: true, draw: neko('fushin') },
    hashihime: { z: .95, face: [0, -118], w: 62, glow: '#90c8e0', kao: [-46, -162, 92], draw: (g, f, T) => drawHashihimeHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「十年めの、かたき」の敵
  Object.assign(ART, {
    kareoba: { z: 1.4, face: [1, -24], w: 24, kao: [-24, -48, 48], draw: (g, f, T) => drawKareobaHD(g, { s: f.s }, T) },
    michishi: { z: 1.35, face: [0, -28], w: 20, kao: [-26, -56, 52], draw: (g, f, T) => drawMichishiHD(g, { s: f.s }, T) },
    kaonashi: { z: 1.25, face: [0, -52], w: 20, kao: [-24, -80, 48], draw: (g, f, T) => drawKaonashiHD(g, { s: f.s }, T) },
    hyoma: { z: 1.6, face: [2, -20], w: 15, neko: true, draw: neko('hyoma') }, hanshi: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('hanshi') }, yuwaka: { z: 1.45, face: [2, -20], w: 14, neko: true, draw: neko('yuwaka') },
    okuri: { z: .92, face: [0, -114], w: 54, glow: '#ff9850', kao: [-44, -164, 88], draw: (g, f, T) => drawOkuriHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「名札のない子」の敵
  Object.assign(ART, {
    shimi: { z: 1.3, face: [32, -14], w: 32, kao: [10, -38, 46], draw: (g, f, T) => drawShimiHD(g, { s: f.s }, T) },
    shubiki: { z: 1.4, face: [8, -54], w: 20, kao: [-14, -78, 46], draw: (g, f, T) => drawShubikiHD(g, { s: f.s }, T) },
    okurumi: { z: 1.4, face: [0, -36], w: 16, kao: [-22, -62, 44], draw: (g, f, T) => drawOkurumiHD(g, { s: f.s }, T) },
    matsuzo: { z: 1.6, face: [2, -20], w: 15, neko: true, draw: neko('matsuzo') }, bannin: { z: 1.5, face: [2, -20], w: 14, neko: true, draw: neko('bannin') }, dotewaka: { z: 1.45, face: [2, -20], w: 14, neko: true, draw: neko('dotewaka') },
    obariyon: { z: .92, face: [4, -96], w: 54, glow: '#b06878', kao: [-38, -146, 76], draw: (g, f, T) => drawObariyonHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「川上と川下」の敵
  Object.assign(ART, {
    hibigame: { z: 1.35, face: [14, -24], w: 30, kao: [6, -46, 48], draw: (g, f, T) => drawHibigameHD(g, { s: f.s }, T) },
    kagerou: { z: 1.35, face: [0, -34], w: 20, kao: [-24, -58, 48], draw: (g, f, T) => drawKagerouHD(g, { s: f.s }, T) },
    hinamazu: { z: 1.3, face: [20, -20], w: 32, kao: [-2, -44, 50], draw: (g, f, T) => drawHinamazuHD(g, { s: f.s }, T) },
    kanta: { z: 1.55, face: [2, -20], w: 14, neko: true, draw: neko('kanta') }, kamiwaka: { z: 1.45, face: [2, -20], w: 14, neko: true, draw: neko('kamiwaka') }, shimowaka: { z: 1.45, face: [2, -20], w: 14, neko: true, draw: neko('shimowaka') },
    hiderigami: { z: .94, face: [0, -84], w: 46, glow: '#e07030', kao: [-40, -140, 80], draw: (g, f, T) => drawHiderigamiHD(g, { s: f.men || 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「よくできた小判」の敵
  Object.assign(ART, {
    gamaguchi: { z: 1.35, face: [0, -24], w: 26, kao: [-27, -50, 54], draw: (g, f, T) => drawGamaguchiHD(g, { s: f.s }, T) },
    zenimu: { z: 1.35, face: [14, -34], w: 26, kao: [-4, -56, 46], draw: (g, f, T) => drawZenimuHD(g, { s: f.s }, T) },
    fuigo: { z: 1.35, face: [0, -28], w: 24, kao: [-25, -56, 52], draw: (g, f, T) => drawFuigoHD(g, { s: f.s }, T) },
    tetsuzo: { z: 1.65, face: [2, -20], w: 15, neko: true, draw: neko('tetsuzo') }, teshita: { z: 1.45, face: [2, -20], w: 14, neko: true, draw: neko('teshita') },
    kanedama: { z: 1.02, face: [0, -60], w: 50, glow: '#c89030', kao: [-46, -118, 92], draw: (g, f, T) => drawKanedamaHD(g, { s: f.men || 0, k: f.s === 1 ? 1 : 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「戸をとじた長屋」の敵
  Object.assign(ART, {
    hisoga: { z: 1.35, face: [0, -24], w: 18, up: 24, kao: [-22, -44, 44], draw: (g, f, T) => drawHisogaHD(g, { s: f.s }, T) },
    nisemamo: { z: 1.35, face: [0, -16], w: 18, kao: [-22, -48, 46], draw: (g, f, T) => drawNisemamoHD(g, { s: f.s }, T) },
    yodomi: { z: 1.35, face: [0, -16], w: 24, kao: [-24, -38, 46], draw: (g, f, T) => drawYodomiHD(g, { s: f.s }, T) },
    iwago: { z: 1.65, face: [2, -20], w: 15, neko: true, draw: neko('iwago') }, wakashu: { z: 1.45, face: [2, -20], w: 14, neko: true, draw: neko('wakashu') },
    korouri: { z: 1.02, face: [6, -46], w: 54, glow: '#70489c', kao: [-38, -98, 88], draw: (g, f, T) => drawKorouriHD(g, { s: f.men || 0, k: f.s === 1 ? 1 : 0, st: f.s, yasu: f.yasu }, T) }
  });
  // 巻物「鳴らない半鐘」の敵
  Object.assign(ART, {
    uzumibi: { z: 1.4, face: [2, -12], w: 20, glow: '#c05020', kao: [-20, -34, 44], draw: (g, f, T) => drawUzumibiHD(g, { s: f.s }, T) },
    enra: { z: 1.3, face: [1, -46], w: 16, kao: [-20, -66, 42], draw: (g, f, T) => drawEnraHD(g, { s: f.s }, T) },
    hisuzume: { z: 1.4, face: [4, -14], w: 16, up: 28, glow: '#e07028', kao: [-16, -30, 38], draw: (g, f, T) => drawHisuzumeHD(g, { s: f.s }, T) },
    tatsu: { z: 1.55, face: [2, -20], w: 15, neko: true, draw: (g, f, T) => neko('tatsu')(g, f, T) }, hikeshi: { z: 1.45, face: [2, -20], w: 14, neko: true, draw: neko('hikeshi') },
    modashi: { z: .98, face: [3, -56], w: 54, glow: '#a06830', kao: [-42, -128, 88], draw: (g, f, T) => drawModashiHD(g, { s: f.men || 0, k: f.s === 1 ? 1 : 0, st: f.s, yasu: f.yasu }, T) }
  });
  const mkCat = ([x, y], i, who) => ({ i, who, x, y, dx: 0, dy: 0, arm: 'none', at: 0, leg: 'idle', hurt: 0, down: false, hit: 0, glow: null, step: 0, z: 0, rot: 0, sq: 1, chain: 0, trail: 0, split: 0, old: [] });
  const mkFoe = (art, n, x, y) => { const A = ART[art]; return { art, n, A, x, y, s: 0, k: 0, dx: 0, hit: 0, roll: 0, v: 0, gone: 0, men: 0, at: 0, z: 0, rot: 0, sq: 1, chain: 0 }; };
  let cats = [], foes = [], aim = -1;
  const face = i => { const f = foes[i] || foes[0], A = f.A; return [f.x + f.dx + A.face[0] * A.z, f.y + A.face[1] * A.z]; };
  let fx = [], on = -1, pick = false, cut = null; const waits = [];

  let MAE = [q => { hhouse(q, [-22, 132, null, '茶屋', 1]); hhouse(q, [276, 132, null, '宿', 0]); hfence(q, 110, 276, 22); }];
  const BG = { machi(q) {
    di(q, hsky(), 0, 0); const f = hfar(), m = hmid(); q.drawImage(f.c, -150, -66, f.w, f.h); q.drawImage(m.c, -40, -84, m.w, m.h);
    for (const c of [f, m]) c.c.width = c.c.height = 0;
    q.save(); q.translate(0, -84); MAE[0](q); q.restore();
    BG.tsuchi(q); }, tsuchi(q) { q.fillStyle = grad(q, 0, 98, 0, VH, '#4a3a70', [.25, '#3a2e62'], [1, '#1c1640']); q.fillRect(0, 98, VW, VH - 98); const r = rng(8);
    for (let i = 0; i < 420; i++) { const d = Math.pow(r(), 1.5), y = 99 + d * (VH - 99), x = r() * VW, w = (1.5 + r() * 4) * (.5 + d * 1.6); q.globalAlpha = .1 + r() * .16; ell(q, x, y, w, w * .22); fs(q, r() < .5 ? '#a890d0' : '#0e0a28'); } q.globalAlpha = 1;
    q.fillStyle = rgrad(q, 44, 104, 4, 90, 'rgba(255,170,90,.34)', 'rgba(255,150,80,0)'); q.fillRect(0, 98, VW, 90); q.fillStyle = rgrad(q, 340, 104, 4, 90, 'rgba(255,170,90,.34)', 'rgba(255,150,80,0)'); q.fillRect(0, 98, VW, 90);
    q.fillStyle = grad(q, 0, 92, 0, 106, 'rgba(190,120,170,0)', [.5, 'rgba(190,120,170,.3)'], [1, 'rgba(190,120,170,0)']); q.fillRect(0, 92, VW, 14);
  },
    ura(q) { const keep = MAE; MAE = [q => { shirokabe(q, -10, 240, -10, 240); kuraHD(q, 210, 92, '蔵'); hfence(q, 300, 394, 34); hcrate(q, 40, GY - 26); hcrate(q, 68, GY - 26); hbark(q, 150, rng(150)); }]; BG.machi(q); MAE = keep; },
    // 夜の浜と、堺の町の木戸の前、船の底
    hama(q) { umiB(q); hpine(q, 16, 118, 84, 7, .1); hpine(q, 366, 116, 92, 4, -.12); },
    sakai(q) { umiB(q, 0); const keep = MAE; MAE = [p => { shirokabe(p, -10, 150, -10, 150); kuraHD(p, 262, 104, '蔵'); hfence(p, 150, 262, 30); hcrate(p, 12, GY - 26); }]; q.save(); q.translate(0, -84); MAE[0](q); q.restore(); MAE = keep; BG.tsuchi(q); },
    funa(q) { sokoE(q, 0, VW, 112, 3); tawaraE(q, 6, 116, 3); tawaraE(q, 306, 116, 2); for (const x of [96, 290]) { glowAt(q, '#ffa040', x, 62, 56, .5); hlantern(q, x, 50); } const r = rng(4); hwood(q, 0, 110, VW, VH - 110, '#84604a', '#241824', r, 46); for (let y = 120, d = 9; y < VH; y += d, d += 5) { q.fillStyle = 'rgba(16,6,12,.55)'; q.fillRect(0, y, VW, 1); } q.fillStyle = rgrad(q, 192, 150, 40, 240, 'rgba(0,0,0,0)', 'rgba(8,2,18,.55)'); q.fillRect(0, 0, VW, VH); },
    momonooka: BG26.momonooka, yamataiyoru: BG26.yamataiyoru, matsuriniwa: BG26.matsuriniwa, himikoyakata: BG26.himikoyakata, imakyo: BG25.imakyo, honnoji: BG25.honnoji, oinosaka: BG25.oinosaka, moerutera: BG25.moerutera, kandou: BG24.kandou, yorumachi: BG24.yorumachi, tokinokawa: BG24.tokinokawa, nukemichi: BG23.nukemichi, shironiwa: BG23.shironiwa, kaminoma: BG23.kaminoma, namidahora: BG22.namidahora, nagimae: BG22.nagimae, kamenoma: BG22.kamenoma, kuranaka: BG21.kuranaka, kuraura: BG21.kuraura, hinooku: BG21.hinooku, matsumichi: BG20.matsumichi, iwaiseki: BG20.iwaiseki, kuraiseki: BG20.kuraiseki, kirimichi: BG19.kirimichi, tanada: BG19.tanada, kuraitani: BG19.kuraitani, dojoniwa: BG18.dojoniwa, nawamori: BG18.nawamori, shirasu: BG18.shirasu, sakamae: BG17.sakamae, hora17: BG17.hora, kakeruhi: BG17.kakeruhi, yosemae: BG16.yosemae, yukaura: BG16.yukaura, koza: BG16.koza, kawahara: BG15.kawahara, daikuba: BG15.daikuba, yoruhashi: BG15.yoruhashi, hamabe: BG14.hamabe, iwaya: BG14.iwaya, yoruumi: BG14.yoruumi, momijiyu: BG13.momijiyu, susukihara: BG13.susukihara, hashimoto: BG13.hashimoto, fudatsuji: BG12.fudatsuji, hogogura: BG12.hogogura, doteshita: BG12.doteshita, karakawa: BG11.karakawa, tanbo: BG11.tanbo, wakeishi: BG11.wakeishi, fukiya: BG10.fukiya, ichomachi: BG10.ichomachi, kuramae: BG10.kuramae, idosoko: BG9.idosoko, nagaame: BG9.nagaame, idobata: BG9.idobata, yukashita: BG8.yukashita, kazami: BG8.kazami, kaji: BG8.kaji, tawara: BG7.tawara, tawarahiru: BG7.tawarahiru, komegura: BG7.kura, tera: BG6.tera, mibu: BG6.mibu, kawara: BG6.kawara, kyogen: BG6.kyogen, yami: BG5.yami, tsuji: BG5.tsuji, chika: BG5.chika, okuno: BG5.okuno, kaido: BGkaido, seki: BGseki, touge: BGtouge,
    // 竹林の山道
    yama(q) { const s = hsky2(), f = hfar2(); di(q, s, 0, 0); di(q, f, -120, -52, 640, 150); di(q, moriT(), -90, -52, 640, 150); for (const c of [s, f]) c.c.width = c.c.height = 0; const r = rng(12); for (let i = 0; i < 26; i++) { const x = i < 13 ? i * 11 + r() * 8 - 8 : 262 + (i - 13) * 11 + r() * 8; takeHD(q, x, 101 + r() * 6, 130, i, .7 + r() * .5); } BG.tsuchi(q); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#b8d8c8'; q.fillRect(0, 98, VW, VH); q.globalCompositeOperation = 'source-over'; for (let i = 0; i < 46; i++) { const x = r() * VW, y = 102 + r() * r() * 108; q.save(); q.translate(x, y); q.rotate(r() * 3); ell(q, 0, 0, 4, .9); fs(q, i % 3 ? 'rgba(110,170,110,.55)' : 'rgba(216,208,120,.5)'); q.restore(); } },
    // 古い経蔵。棚には、字の消えた巻物
    kyozo(q) { const r = rng(9); q.fillStyle = '#140c1a'; q.fillRect(0, 0, VW, 110); for (let i = 0; i < 5; i++) kyodana(q, -14 + i * 84, -6, 78, 110, i); q.fillStyle = grad(q, 0, 0, 0, 110, 'rgba(14,8,30,.25)', 'rgba(14,8,30,.62)'); q.fillRect(0, 0, VW, 110); hwood(q, 0, 108, VW, VH - 108, '#7c6450', '#241a26', r, 32); for (let y = 118, d = 9; y < VH; y += d, d += 5) { q.fillStyle = 'rgba(20,8,14,.5)'; q.fillRect(0, y, VW, .9); } for (let i = 0; i < 9; i++) kyomaki(q, 14 + i * 44 + r() * 14, 114 + r() * 88, .8 + r() * .5, r() * 6, i); for (const [x, y] of [[40, 128], [340, 128]]) { glowAt(q, '#ffa040', x, y - 14, 60, .55); hlantern(q, x, y - 24); } q.fillStyle = rgrad(q, 192, 150, 40, 240, 'rgba(0,0,0,0)', 'rgba(8,2,18,.6)'); q.fillRect(0, 0, VW, VH); },
    kura(q) { const r = rng(9); di(q, naraku(), 0, -58, 480, 184); q.fillStyle = 'rgba(14,6,26,.34)'; q.fillRect(0, 0, VW, 110); for (let i = 0; i < 15; i++) { const x = 12 + i * 26 + r() * 6, y = 22 + (i * 37 % 46); q.globalAlpha = .9; di(q, men7(i % 4), x - 9, y, 18, 20.7); } q.globalAlpha = 1; q.fillStyle = grad(q, 0, 84, 0, 112, 'rgba(10,4,20,0)', 'rgba(10,4,20,.6)'); q.fillRect(0, 84, VW, 28);
      hwood(q, 0, 108, VW, VH - 108, '#8c5c44', '#2c1a24', r, 32); for (let y = 118, d = 9; y < VH; y += d, d += 5) { q.fillStyle = 'rgba(20,8,14,.5)'; q.fillRect(0, y, VW, .9); } for (const [x, y] of [[40, 128], [340, 128]]) { glowAt(q, '#ffa040', x, y - 14, 60, .55); hlantern(q, x, y - 24); } q.fillStyle = rgrad(q, 192, 150, 40, 240, 'rgba(0,0,0,0)', 'rgba(8,2,18,.6)'); q.fillRect(0, 0, VW, VH); }
  };
  const shadow = (x, y, w) => { g.fillStyle = 'rgba(10,6,30,.42)'; ell(g, x, y, w, w * .2); g.fill(); };

  // 猫の絵だけ。影分身と残像にも使う
  const nekoE = (c, x, y, a = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y - 15); g.rotate(c.rot); g.translate(0, 15); g.scale(-(c.sq || 1), 1); drawCatHD(g, { leg: c.leg, anim: T * .32 % 8, arm: c.hurt ? 'hurt' : c.arm, at: c.at, chain: c.chain, t: T + c.i * 47, who: c.who, flip: true, key: 'rpg' + c.i }); g.restore(); };
  function drawCat(c) {
    if (c.hide) return; // 技の絵のほうで、代わりに描いている間
    const x = c.x + c.dx - c.step, y = c.y + c.dy - c.z; shadow(x, y + c.z + .5, 15 * (1 - Math.min(.5, c.z / 110)));
    c.old.forEach(([X, Y], i) => nekoE(c, X, Y, .1 + i * .07)); if (c.split > 1) for (const s of [-1, 1]) nekoE(c, x + s * c.split, y + 3, .5); if (c.glow) { g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, c.glow, x, y - 18, 34, .45 + Math.sin(T / 9) * .12); g.restore(); }
    if (on === c.i || pick && !c.down) { const a = .55 + Math.sin(T / 10) * .3; g.save(); g.globalAlpha = a; ell(g, x, c.y + .5, 17, 4); fs(g, null, '#ffd870', 1.3); g.restore(); }
    if (!c.down) return nekoE(c, x + (c.hit ? Math.sin(c.hit * 2) * 1.6 : 0), y);
    g.save(); g.translate(x + 6, y - 3); g.rotate(1.45); g.globalAlpha = .8; g.scale(-1, 1); drawCatHD(g, { leg: c.leg, anim: 0, arm: 'hurt', at: c.at, t: T + c.i * 47, who: c.who, flip: true, key: 'rpg' + c.i }); g.restore();
  }
  function drawFoe(f, i) {
    if (f.gone >= 1 || f.hide) return; const A = f.A, z = A.z, x = f.x + f.dx + (f.hit ? Math.sin(f.hit * 2.2) * 2.4 : 0), hot = f.s === 1; g.save(); g.globalAlpha = 1 - f.gone; shadow(x + (A.sx || 0) * z, f.y + 1, A.w * z * (1 - Math.min(.5, f.z / 110)));
    if (A.glow || hot) { const [, fy] = A.face; g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, hot ? '#ff5030' : A.glow, x + (A.sx || 0), f.y + fy * z - f.z, (A.w + 11) * z, hot ? .5 + Math.sin(T / 5) * .2 : .22); g.restore(); }
    g.save(); g.translate(x, f.y - (A.up || 0) * z * (f.s === 3 ? .5 : 1) - f.z); if (f.rot) { g.translate(0, A.face[1] * z); g.rotate(f.rot); g.translate(0, -A.face[1] * z); } if (f.s === 3 && f.art !== 'oboro' && f.art !== 'menrei' && !A.neko) g.rotate(-.18); g.scale(z * f.sq, z); A.draw(g, f, T + i * 31); g.restore(); g.restore();
    if (aim === i && foes.filter(q => !q.gone).length > 1) { const [X, Y] = face(i), b = Math.abs(Math.sin(T / 12)) * 3, y = Y - 26 * z - b; polyP(g, [[X, y + 9], [X - 7, y], [X + 7, y]]); fs(g, grad(g, 0, y, 0, y + 9, '#fff6b8', '#ffb030'), '#2a1020', 1.2); }
  }
  // 攻撃の形。x, y から敵の顔へ飛ぶ物と、当たった時の光
  const IRO = { 刀: '#e8f4ff', 光: '#fff2a0', 爆: '#ff9a40', 墨: '#5a6a90', 槍: '#c8d8f0', 火: '#ff7030', 弓: '#ffe8b0', 風: '#a8f0c0' };
  const TAMA = {
    槍: (x, y, a) => { g.rotate(a); polyP(g, [[-26, -.9], [10, -.9], [10, .9], [-26, .9]]); fs(g, '#8a4a34', '#1d1420', .6); polyP(g, [[10, -2.4], [22, 0], [10, 2.4]]); fs(g, '#eef4ff', '#1d1420', .6); },
    弓: (x, y, a) => { g.rotate(a); fude(g, [[-13, 0], [0, 0], [11, 0]], 1.3, '#d8b070', 1, 1, 2); polyP(g, [[10, -1.8], [16, 0], [10, 1.8]]); fs(g, '#eef4ff', '#1d1420', .5); for (const s of [-1, 1]) fude(g, [[-13, 0], [-16, s * 2.4]], 1, '#fff', 1, .2, 2); },
    爆: (x, y, a, u) => { g.rotate(u * 9); ell(g, 0, 0, 5, 5); fs(g, rgrad(g, -1.5, -2, .5, 6, '#7a7088', '#241c30'), '#120c18', .8); fude(g, [[0, -5], [2, -8], [5, -8]], 1, '#d8b070', 1, 1, 2); glowAt(g, '#ffb040', 5, -8, 7); },
    墨: () => { for (let i = 0; i < 6; i++) { ell(g, i * 4.4 + Math.sin(T / 3 + i) * 2, Math.sin(i * 2 + T / 4) * 3, 5 - i * .6, 4.2 - i * .5); fs(g, '#161a28'); } },
    火: () => { g.globalCompositeOperation = 'lighter'; glowAt(g, '#ff6020', 0, 0, 20); glowAt(g, '#ffe080', -2, 0, 10); },
    風: () => { for (let i = 0; i < 3; i++) { const q = T / 3 + i * 2; fude(g, [[-10, Math.sin(q) * 6], [0, Math.cos(q) * 8], [12, Math.sin(q + 1) * 6]], 2, 'rgba(200,255,220,.85)', .1, .05, 4); } },
    光: () => { g.globalCompositeOperation = 'lighter'; glowAt(g, '#fff0a0', 0, 0, 22); g.beginPath(); g.arc(0, 0, 9, .6, 5.2); g.arc(4, 0, 7, 5, .8, true); g.closePath(); fs(g, '#fffbe0'); }
  };
  const add = (len, fn) => { fx.push({ t: 0, len, fn }); }, back = (len, fn) => { fx.push({ t: 0, len, fn, ura: 1 }); }; // back は猫のうしろ
  const paintFx = ura => { for (const f of fx) if (!f.ura === !ura) { g.save(); f.fn(Math.min(1, f.t / f.len), f.t); g.restore(); } };
  const text = (s, x, y, o = {}) => add(o.len || 52, u => { const up = ease(Math.min(1, u * 3)) * 12, z = o.pop ? 1 + Math.max(0, 1 - u * 7) * .9 : 1; g.save(); g.globalAlpha = Math.min(1, (1 - u) * 4); g.translate(x, y - up); g.scale(z, z); ht(g, s, 0, -(o.size || 14) * .7, { a: .5, size: o.size || 14, c: o.c || '#fff', o: o.o || '#1a1030' }); g.restore(); });
  function burst(kind, x, y, big) {
    const C = IRO[kind] || '#ffffff', sd = Math.random() * 9;
    if (kind === '刀') add(16, u => { const q = ease(Math.min(1, u * 2)), L = (big ? 76 : 52); g.save(); g.globalAlpha = Math.min(1, (1 - u) * 2.4); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(-.7 + Math.sin(sd) * .7); fude(g, [[-L * q, -4], [0, 5], [L * q, -4]], big ? 11 : 7, '#9ad0ff', .02, .02); fude(g, [[-L * q, -4], [0, 5], [L * q, -4]], big ? 5 : 3, '#fff', .02, .02); g.restore(); });
    add(big ? 30 : 22, u => { g.save(); g.globalCompositeOperation = kind === '墨' ? 'source-over' : 'lighter'; if (kind !== '墨') glowAt(g, C, x, y, (big ? 62 : 36) * (.5 + u), 1 - u); const n = big ? 16 : 10; for (let i = 0; i < n; i++) { const a = i / n * TAU + sd, d = (big ? 54 : 32) * ease(u), q = (kind === '墨' ? 4 : 2) * (1 - u); g.globalAlpha = 1 - u; ell(g, x + Math.cos(a) * d * (.6 + i % 3 * .25), y + Math.sin(a) * d * .8, q, q); fs(g, kind === '墨' ? '#141826' : C); } g.restore(); });
    if (kind === '爆' || kind === '火') add(34, u => { g.save(); g.globalAlpha = (1 - u) * .8; for (let i = 0; i < 5; i++) { const s = 14 + u * 22; di(g, smokeHD(), x + Math.cos(i * 1.3 + sd) * 16 * (1 + u) - s, y + Math.sin(i * 2.1) * 11 - u * 18 - s, s * 2, s * 2); } g.restore(); });
  }
  // f 枚のコマを待つ。速さの設定で、進むコマの数が変わる
  const wait = f => new Promise(r => waits.push({ n: f, r })), over = (n, fn) => new Promise(r => fx.push({ t: 0, len: n, fn, end: r }));
  const say = (i, s, c, size) => text(s, cats[i].x + cats[i].dx, cats[i].y + cats[i].dy - cats[i].z - 46, { c, size: size || 13 });

  function draw() {
    const k = cv.width / view.w, sh = calm ? 0 : shake; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#120f33'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, (-view.x + (Math.random() - .5) * sh) * k, (-view.y + (Math.random() - .5) * sh) * k); g.lineJoin = g.lineCap = 'round';
    if (api.field) { for (const f of fx) if (f.end) f.fn(Math.min(1, f.t / f.len), f.t); g.translate(view.x, view.y); api.field.draw(g, view, T); return; }
    if (!bg) return; if (turn && !calm) { const X = view.x + view.w / 2, Y = view.y + view.h / 2; g.translate(X, Y); g.rotate(turn); g.translate(-X, -Y); } di(g, bg, 0, 0); if (bgName === 'machi' && cats.length > 1) { g.save(); g.globalAlpha = .55; for (const [i, y, v] of [[0, 26, .05], [1, 48, .08]]) di(g, hcloud(i), (T * v + i * 210) % (VW + 200) - 195, y); g.restore(); }
    foes.forEach(drawFoe); if (dark > .01) { g.fillStyle = `rgba(8,4,26,${dark * .55})`; g.fillRect(-10, -10, VW + 20, VH + 20); }
    paintFx(1); for (const c of cats) drawCat(c); paintFx(0);
    if (flash > .01) { g.fillStyle = `rgba(255,255,255,${flash * (calm ? .2 : .6)})`; g.fillRect(-10, -10, VW + 20, VH + 20); }
    if (cut) { const q = view.w / VW; g.setTransform(k * q, 0, 0, k * q, 0, (cv.height - VH * k * q) / 2); const u = cut.t / cut.len; obiMe(g, cut.who, cut.t, u); obiJi(g, cut.who, u, CATS[cut.who].name + '、奥義', cut.name); }
  }
  function tick() {
    T++; G.t = T; shake *= .86; flash *= .86; if (api.field) api.field.tick(T); for (const f of foes) { f.roll += f.v * 4; if (f.hit) f.hit--; if (f.at > 0) f.at--; } for (const c of cats) { if (c.trail) { c.old.push([c.x + c.dx - c.step, c.y + c.dy - c.z]); if (c.old.length > 5) c.old.shift(); } else if (c.old.length) c.old.shift(); if (c.hit) c.hit--; if (c.hurt) c.hurt--; if (c.at > 0) { c.at--; if (!c.at) c.arm = 'none'; } const to = on === c.i && !c.down ? 9 : 0; c.step += (to - c.step) * .18; }
    for (const f of fx) { f.t++; if (f.t >= f.len && f.end) { f.end(); f.end = null; } } fx = fx.filter(f => f.t < f.len); if (cut && ++cut.t >= cut.len) { const e = cut.end; cut = null; e(); }
    for (const w of [...waits]) if (--w.n <= 0) { waits.splice(waits.indexOf(w), 1); w.r(); }
  }
  let bgName = '';
  const api = { get cats() { return cats; }, get foes() { return foes; }, field: null, text, burst, wait, say, add, face, setAim(i) { aim = i; }, view: () => view, speed: 1, setOn(i) { on = i; }, setPick(v) { pick = v; }, shake(n) { shake = n; }, flash(n) { flash = n; },
    setView(v) { view = v; }, size(w, h) { const d = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.min(1600, Math.round(w * d)); cv.height = Math.round(cv.width * h / w); },
    load() { for (let i = 0; i < 4; i++) for (const e of [0, 1, 2, 3]) { catHead(e, i); catMark(i); } },
    setBg(n) { if (n === bgName && bg) return; if (bg) bg.c.width = bg.c.height = 0; bg = hs(VW, VH, BG[n], 4); bgName = n; },
    dim: (v, n = 12) => { const a = dark; return over(n, u => { dark = lerp(a, v, u); }).then(() => { dark = v; }); }, get dark() { return dark; }, setTurn(v) { turn = v; }, back, tama(kind, x, y, a, u, z = 1) { g.save(); g.translate(x, y); g.scale(z, z); TAMA[kind](x, y, a, u); g.restore(); }, dimNow(v) { dark = v; },
    cutin: (who, name) => new Promise(end => { cut = { who, name, t: 0, len: 78, end }; }), move: (o, k, to, n) => { const a = o[k]; return over(n, u => { o[k] = lerp(a, to, ease(u)); }).then(() => { o[k] = to; }); }, over,
    fly(kind, i, to, n = 15) { const c = cats[i], x0 = c.x - 16, y0 = c.y - 20, [x1, y1] = face(to), arc = kind === '爆' ? 34 : kind === '弓' ? 10 : 0; return over(n, u => { const x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * arc; g.translate(x, y); TAMA[kind](x, y, Math.atan2(y1 - y0 - Math.cos(u * Math.PI) * arc * 3, x1 - x0), u); }); },
    // 戦いの支度。who は猫の番号の配列、arts は敵の絵の名の配列
    reset(who = [0, 1, 2, 3], arts = ['oboro']) { fx = []; cut = null; on = aim = -1; pick = false; dark = flash = shake = turn = 0; cats = who.map((w, i) => mkCat(who.length > 1 ? HOME[i] : HOME1, i, w)); foes = arts.map((a, i) => a === 'oboro' ? mkFoe(a, i, 86, 150) : a === 'chirizuka' ? mkFoe(a, i, 92, 166) : arts.length > 1 ? mkFoe(a, i, [176, 138, 100][i], [138, 166, 136][i]) : mkFoe(a, i, 142, 156)); },
    g, T: () => T, calm, ART, BG, view0: () => view, mae(fn, n) { const k = MAE; MAE = [fn]; try { return n(); } finally { MAE = k; } } };
  // 画面の更新が速い端末でも、1秒に60コマで進める
  function loop(t) { requestAnimationFrame(loop); const dt = Math.min(100, t - (last || t)); last = t; acc += dt * api.speed * .06; let n = 0; while (acc >= 1 && n++ < 12) { acc--; tick(); } if (acc > 1) acc = 0; draw(); } requestAnimationFrame(loop); return api;
})();
