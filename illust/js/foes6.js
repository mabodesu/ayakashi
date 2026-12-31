// 第二幕の広げた分に出る妖怪: 川獺、化け蟹、砂かけ婆、輪入道。絵は hd22_yokai7.js
FOES.kawauso = {
  // 川獺: 笠をかぶった子に化けて歩いてくる。近づくと正体を出し、飛びかかる。飛んだ後は転んでいる
  hp: 4, score: 400, box: e => ({ x: e.x - 11, y: e.y - (e.s === 3 ? 20 : 34), w: 22, h: e.s === 3 ? 20 : 34 }), touch: e => e.s === 3 ? [] : [{ x: e.x - 8, y: e.y - 28, w: 16, h: 26 }],
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.soft = e.s === 3; const a = Math.abs(dx);
    if (!e.s) { e.dir = Math.sign(dx) || 1; const nx = e.x + e.dir * (on ? e.met ? 1 : .55 : 1.2); if ((!on || a > 60) && (!inPit(nx + e.dir * 9) || !on)) e.x = nx; if (on && e.on && e.cd <= 0 && a < 118) go(1); }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; e.met = 1; if (e.k > 34) { go(2); e.vy = -4.4; e.vx = clamp(dx / 38, -2.8, 2.8); e.on = false; } }
    else if (e.s === 2) { const nx = clamp(e.x + e.vx, G.cam + 12, G.cam + VW - 12); if (!inPit(nx) || e.y < RY() - 4) e.x = nx; if (e.on && e.k > 8) { if (inPit(e.x)) e.x -= e.dir * 20; go(3); } }
    else if (e.k > 52) { go(0); e.cd = 40 + R0() * 50; } grav(e);
  }, draw() {}
};
FOES.kani = {
  // 化け蟹: 甲羅が固く、横に歩く。はさみを振り上げた時と、地面に刺さった時は、腹がすきだらけ
  hp: 13, score: 650, heavy: true, box: e => ({ x: e.x - 21, y: e.y - 32, w: 42, h: 32 }), touch: e => e.s === 3 ? [] : e.s === 2 && e.k > 3 ? [{ x: e.dir > 0 ? e.x - 14 : e.x - 40, y: e.y - 26, w: 54, h: 26 }] : [{ x: e.x - 15, y: e.y - 26, w: 30, h: 24 }],
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; const a = Math.abs(dx); e.guard = !e.s; e.soft = e.s === 3;
    if (!e.s) { if (e.k === 1 || e.k > 44) { e.dir = Math.sign(dx) || 1; e.k = 2; } const nx = e.x + e.dir * (on ? .8 : 1.2); if ((!on || a > 34) && (!inPit(nx + e.dir * 18) || !on)) e.x = nx; if (on && e.on && e.cd <= 0 && a < 58) go(1); }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; if (e.k > 44) go(2); } else if (e.s === 2) { if (e.k > 9) { go(3); G.shake = Math.max(G.shake, 5); Snd.play('slam'); for (let i = 0; i < 4; i++) fx('dust', e.x + e.dir * (16 + i * 7), e.y, { life: 16 }); } } else if (e.k > 70) { go(0); e.cd = 60 + R0() * 50; } grav(e);
  }, draw() {}
};
FOES.sunakake = {
  // 砂かけ婆: 離れた所から、砂を山なりに三つ投げる。近づくと後ろへ下がる
  hp: 5, score: 450, box: e => ({ x: e.x - 11, y: e.y - 36, w: 22, h: 36 }),
  step(e, dx, on, p) {
    const go = n => { e.s = n; e.k = 0; }; e.k = (e.k || 0) + 1; e.soft = e.s === 3; const a = Math.abs(dx);
    if (!e.s) { e.dir = Math.sign(dx) || 1; const d = !on || a > 150 ? e.dir : a < 64 ? -e.dir : 0, nx = clamp(e.x + d * .8, G.cam - 30, G.cam + VW + 40); e.run = d; if (d && (!inPit(nx + d * 9) || !on)) e.x = nx; if (on && e.on && e.cd <= 0 && a < 220) go(1); }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; if (e.k > 46) { for (let i = 0; i < 3; i++) G.es.push({ k: 'suna', cut: 1, x: e.x + e.dir * 12, y: e.y - 36, vx: clamp(dx / 62, -3, 3) * (.72 + i * .28), vy: -4 - i * .25, t: 0 }); go(3); } }
    else if (e.k > 58) { go(0); e.cd = 60 + R0() * 60; } grav(e);
  }, touch: e => [{ x: e.x - 8, y: e.y - 30, w: 16, h: 28 }], draw() {}
};
SPOUT.suna = (s, pb) => { s.vy += .13; if (hitBox(pb, { x: s.x - 5, y: s.y - 5, w: 10, h: 10 }) && G.pl.inv <= 0 && !G.pl.dead) { hurt(); return false; } if (s.vy > 0 && s.y > RY() - 3 && !inPit(s.x)) { for (let i = 0; i < 3; i++) fx('dust', s.x + (i - 1) * 8, RY(), { life: 18 }); return false; } return s.y < RY() + 40; };
FOES.wanyu = {
  // 輪入道: 火の輪が宙を転がり、炎を強めてから、地面すれすれを突っ走る。跳び越えると、向こうで目を回す
  hp: 8, score: 600, air: true, fly: 80, heavy: true, box: e => ({ x: e.x - 17, y: e.y - 17, w: 34, h: 34 }), touch: e => e.s === 3 ? [] : [{ x: e.x - 13, y: e.y - 13, w: 26, h: 26 }],
  step(e, dx, on, p) {
    const o = layOff(), go = n => { e.s = n; e.k = 0; }, f = RY() - 18; e.k = (e.k || 0) + 1; e.soft = e.s === 3; e.r = (e.r || 0) + (e.s === 2 ? e.dir * .26 : e.s === 1 ? e.dir * e.k * .008 : e.s === 3 ? .01 : e.dir * .05);
    if (!e.s) { e.dir = Math.sign(dx) || 1; const want = clamp(p.x + (e.x > p.x ? 140 : -140), G.cam + 24, G.cam + VW - 24); e.x += clamp((want - e.x) * .025, -1.7, 1.7); e.y += (f - 44 + Math.sin(e.t / 22) * 8 - e.y) * .05; if (on && e.cd <= 0 && Math.abs(dx) > 70) go(1); }
    else if (e.s === 1) { e.dir = Math.sign(dx) || 1; e.y += (f - e.y) * .1; if (e.k % 5 === 0) fx('spark', e.x - e.dir * 12, e.y + 14, { vx: -e.dir * 2, vy: -1.5, life: 16 }); if (e.k > 48) go(2); }
    else if (e.s === 2) { e.x += e.dir * 3.3; e.y = f - Math.abs(Math.sin(e.k / 9)) * 7; if (e.k % 4 === 0) fx('spark', e.x - e.dir * 14, e.y + 14, { vx: -e.dir, vy: -1.4, life: 18 }); if (e.k > 96 || (e.dir > 0 ? e.x > G.cam + VW - 18 : e.x < G.cam + 18)) go(3); }
    else { e.y += (f - 2 - e.y) * .1; if (e.k > 64) { go(0); e.cd = 70 + R0() * 60; } }
  }, draw() {}
};
{
  const T = (...a) => Snd.tone(...a), N = (...a) => Snd.noise(...a), V = (...a) => Snd.vox(...a);
  Object.assign(CRY, {
    kawausoIn: () => { V([700, 860], .12, { vw: 'a', v: .4 }); V([860, 780], .16, { vw: 'i', at: .16, v: .4 }); }, kawausoAct: () => { V([900, 1300, 1000], .3, { vw: 'iu', v: .5, vib: [18, 60] }); N(.12, 2000, 700, .4, 0, 1); }, kawausoGo: () => V([1000, 1400], .16, { vw: 'a', v: .5 }), kawausoHit: () => V([1300, 900], .1, { vw: 'i', v: .5 }), kawausoDie: () => { V([1300, 1500, 600], .5, { vw: 'iu', v: .5, vib: [12, 60] }); N(.25, 900, 300, .5, .15, .8); },
    kaniIn: () => { for (let i = 0; i < 4; i++) N(.03, 2600, 1400, .6, i * .07, 3); V([240, 200], .3, { vw: 'u', v: .4, rough: 30 }); }, kaniStep: () => { for (let i = 0; i < 2; i++) N(.025, 2400, 1500, .5, i * .05, 3); }, kaniAct: () => { for (let i = 0; i < 3; i++) { T(1500, 700, .05, 'square', .25, i * .12); N(.04, 3400, 1800, .7, i * .12, 3); } V([260, 330], .4, { vw: 'a', v: .4, rough: 30 }); }, kaniGo: () => { N(.12, 1800, 500, .9, 0, 1.4); T(900, 300, .08, 'square', .3); }, kaniHit: () => { N(.05, 2600, 1200, .8, 0, 3); T(620, 420, .06, 'triangle', .5); }, kaniDie: () => { V([320, 300, 120], .7, { vw: 'ao', v: .5, rough: 30 }); for (let i = 0; i < 6; i++) N(.05, 2600 - i * 300, 900, .6, i * .06, 2); },
    sunakakeIn: () => V([520, 600, 480], .34, { vw: 'ie', v: .45, rough: 26, vib: [9, 30] }), sunakakeAct: () => { V([480, 640, 720], .5, { vw: 'eo', v: .45, rough: 26 }); for (let i = 0; i < 4; i++) N(.08, 5200, 3000, .4, i * .1, .8); }, sunakakeGo: () => { N(.34, 6200, 2400, .9, 0, .6); V([760, 620], .2, { vw: 'e', v: .5, rough: 26 }); }, sunakakeHit: () => V([760, 540], .13, { vw: 'a', v: .5, rough: 30 }), sunakakeDie: () => { V([720, 860, 300], .6, { vw: 'ea', v: .5, rough: 26, vib: [8, 40] }); N(.5, 5000, 1200, .6, .1, .6); },
    wanyuIn: () => { N(.3, 500, 1500, .7, 0, .8); V([200, 240], .4, { vw: 'o', v: .5, rough: 26 }); }, wanyuStep: () => { N(.06, 700, 400, .5, 0, 1.4); T(180, 130, .06, 'triangle', .4); }, wanyuAct: () => { for (let i = 0; i < 6; i++) N(.07, 500 + i * 160, 1400 + i * 200, .5, i * .09, 1); V([200, 260, 330], .7, { vw: 'oa', v: .5, rough: 30 }); }, wanyuGo: () => { N(.7, 900, 2600, .8, 0, .7); T(120, 220, .5, 'sawtooth', .3); }, wanyuHit: () => { N(.06, 1600, 600, .7, 0, 1.4); T(300, 200, .08, 'triangle', .5); }, wanyuDie: () => { V([280, 330, 110], .8, { vw: 'oa', v: .55, rough: 30 }); for (let i = 0; i < 7; i++) N(.08, 1500 - i * 150, 400, .6, i * .08, 1); }
  });
  const both = n => e => { if (came(e, 1)) cry(n + 'Act', e.x); if (came(e, 2) || n === 'sunakake' && came(e, 3)) cry(n + 'Go', e.x); };
  for (const k of ['kawauso', 'kani', 'sunakake', 'wanyu']) { for (const n of ['In', 'Act', 'Go', 'Step', 'Hit', 'Die']) if (CRY[k + n]) LV[k + n] = n === 'Step' ? .7 : 1.2; VSTEP[k] = e => { both(k)(e); if (CRY[k + 'Step'] && !e.s && e.t % 34 === 0) cry(k + 'Step', e.x); }; }
  ZUKAN.splice(ZUKAN.findIndex(z => z.id === 'ushi'), 0,
    { id: 'kawauso', n: '川獺', y: 'かわうそ', w: '水車の里、蛍の沼、舟宿の町', t: '年を経ると人に化ける。能登の七尾では、夜道で提灯の火を消し、人に相撲を挑むといわれた。鳥山石燕は、笠と着物で立って歩く姿を描いた。' },
    { id: 'kani', n: '化け蟹', y: 'ばけがに', w: '水車の里から先の地上と水の底', t: '山梨の長源寺では、旅の僧が「両足八足、横行自在、眼は天を差す、何者ぞ」と問い、答えに詰まる者を襲った。正体は大きな蟹だったという。' },
    { id: 'sunakake', n: '砂かけ婆', y: 'すなかけばばあ', w: '水車の里、滝の谷、舟宿の町', t: '奈良などで、人けのない森のかげや神社のかげを通ると、砂をばらばらとふりかけて人を驚かす。その姿を見た者はいない、といわれた。' },
    { id: 'wanyu', n: '輪入道', y: 'わにゅうどう', w: '滝の谷と舟宿の町、雲の道', t: '燃える車輪の真ん中に、大きな顔がある。鳥山石燕の絵では、「此所勝母の里」と書いた札を戸口に貼ると、近づかないとされる。' });
  Object.assign(ZC, { x: 12, w: 51.4, n: 7 });
}
