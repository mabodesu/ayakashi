// 戦闘の決まりごと。画面や音には触らず、起きたことを「出来事」の配列で返す。画面側(ui.js)はそれを順に見せる。
// 数字を変える時は、ここの NEKO と OBORO を直し、node rpg/test/shirabe.js で強さを確かめる
const Battle = (() => {
  const KIND = ['刀', '光', '爆', '墨', '槍', '火', '弓', '風'];
  const BAI = [1, 1.9, 2.8, 3.7]; // 気合いを 0〜3 使った時の、技の威力
  const KIAI_MAX = 5, KI_MAX = 100;
  // kind 攻撃の種類、pow 威力、hits 当たる回数、cost 技力。ally は仲間を一匹選ぶ技
  const NEKO = [
    { id: 0, name: '世阿弥', hp: 300, atk: 50, spd: 12, sp: 50, kinds: ['刀', '光'], ougi: '乱れ舞', ougiNote: '敵を何度も斬る大技。崩れた時にとくに強い', skills: [
      { id: 'iai', name: '居合', kind: '刀', pow: 2.2, hits: 1, cost: 10, note: '重い一太刀。崩れた敵に使いたい' },
      { id: 'tsuki', name: '月の舞', kind: '光', pow: 1, hits: 1, cost: 8, note: '光で斬り、3ターンの間、自分の攻撃が1.5倍' }] },
    { id: 1, name: '雪舟', hp: 280, atk: 46, spd: 8, sp: 60, kinds: ['爆', '墨'], ougi: '水墨昇龍', ougiNote: '墨の龍が大ダメージ。敵の守りも3ターン弱くなる', skills: [
      { id: 'horoku', name: '焙烙玉', kind: '爆', pow: 1.7, hits: 1, cost: 8, note: '大きな爆発' },
      { id: 'utsushi', name: '墨絵写し', kind: '墨', pow: .8, hits: 1, cost: 8, note: '弱点を一つ見抜き、3ターンの間、敵が受けるダメージを1.3倍にする' }] },
    { id: 2, name: '利休', hp: 420, atk: 38, spd: 6, sp: 70, kinds: ['槍', '火'], ougi: '茶釜大爆発', ougiNote: '敵にダメージ。仲間みんなの体力が大きく回復', skills: [
      { id: 'ippuku', name: '一服', heal: 85, cost: 10, note: '仲間みんなの体力を回復。気合いを2以上使うと、倒れた仲間も起きる' },
      { id: 'kabau', name: 'かばう', cost: 6, note: '次の自分の番まで、仲間への攻撃を引き受け、ダメージを半分にする' }] },
    { id: 3, name: '芭蕉', hp: 280, atk: 42, spd: 14, sp: 60, kinds: ['弓', '風'], ougi: '一句の嵐', ougiNote: '敵にダメージ。構えを必ず2減らす', skills: [
      { id: 'yatsugi', name: '矢継ぎ早', kind: '弓', pow: .6, hits: 3, cost: 8, note: '矢を3本続けて放つ' },
      { id: 'oikaze', name: '追い風', ally: true, cost: 6, note: '仲間一匹の気合いを1増やす。自分が使った気合いの分も渡す' }] }
  ];
  const OBORO = { name: '朧車', hp: 4500, shield: 6, spd: 9, atk: 66, acts: 2, weak: ['刀', '爆', '火'] };

  function create({ rnd = Math.random, boss = OBORO } = {}) {
    const cats = NEKO.map(n => ({ ...n, max: n.hp, spMax: n.sp, kiai: 1, used: false, guard: false, cover: false, first: false, atkUp: 0 }));
    const b = { ...boss, max: boss.hp, shieldMax: boss.shield, known: [], miss: [], broken: 0, charge: false, soft: 0 };
    const S = { cats, boss: b, turn: 0, order: [], i: -1, next: [], ki: 0, over: null, breaks: 0 };
    const alive = () => cats.filter(c => c.hp > 0), pick = a => a[Math.floor(rnd() * a.length)], yure = () => .95 + rnd() * .1;

    // 順番。守った猫は次のターンに先に動く。崩れている敵は並ばない
    function makeOrder(brokenThen) {
      const L = alive().map(c => ({ who: c.id, v: c.spd + rnd() * 4 + (c.first ? 100 : 0) }));
      if (!brokenThen) for (let k = 0; k < b.acts; k++) L.push({ who: 'boss', v: b.spd - k * 5 + rnd() * 4 });
      return L.sort((x, y) => y.v - x.v).map(x => x.who);
    }
    const addKi = n => { S.ki = Math.min(KI_MAX, S.ki + n); };

    // 敵にダメージ。弱点なら構えが減り、0 で崩れる
    function hitBoss(ev, c, kind, pow, { shave = null } = {}) {
      if (b.hp <= 0) return;
      const weak = b.weak.includes(kind), was = b.broken > 0;
      let reveal = false; if (weak && !b.known.includes(kind)) { b.known.push(kind); reveal = true; } if (!weak && kind && !b.miss.includes(kind)) b.miss.push(kind);
      const dmg = Math.max(1, Math.round(c.atk * pow * (c.atkUp ? 1.5 : 1) * (b.soft ? 1.3 : 1) * (weak ? 1.3 : 1) * (was ? 2 : 1) * yure()));
      b.hp = Math.max(0, b.hp - dmg); let broke = false; const n = was ? 0 : shave !== null ? shave : weak ? 1 : 0;
      if (n) { b.shield = Math.max(0, b.shield - n); addKi(7 * n); if (!b.shield) { broke = true; b.broken = 2; b.charge = false; S.breaks++; S.order = S.order.filter((w, i) => i <= S.i || w !== 'boss'); S.next = S.next.filter(w => w !== 'boss'); } }
      ev.push({ t: 'hit', who: c.id, kind, dmg, weak, reveal, broken: was, shield: b.shield, hp: b.hp }); if (broke) ev.push({ t: 'break' });
      if (b.hp <= 0) { S.over = 'win'; ev.push({ t: 'win' }); }
    }
    // 猫にダメージ。利休がかばっていれば、利休が半分で受ける(全体への攻撃はかばえない)
    function hitCat(ev, c, pow, all) {
      const cov = !all && cats.find(x => x.cover && x.hp > 0); let to = c, k = 1; if (cov) { to = cov; k = .5; } else if (c.guard) k = .5;
      const dmg = Math.max(1, Math.round(b.atk * pow * k * yure())); to.hp = Math.max(0, to.hp - dmg); addKi(2);
      ev.push({ t: 'ouch', who: to.id, dmg, cover: !!cov && cov !== c ? c.id : null, guard: k < 1, hp: to.hp });
      if (!to.hp) { to.guard = to.cover = to.first = false; to.atkUp = 0; to.kiai = 0; S.order = S.order.filter((w, i) => i <= S.i || w !== to.id); S.next = S.next.filter(w => w !== to.id); ev.push({ t: 'down', who: to.id }); if (!alive().length) { S.over = 'lose'; ev.push({ t: 'lose' }); } }
    }
    function startTurn(ev) {
      if (S.turn) for (const c of cats) { if (c.hp > 0 && !c.used) c.kiai = Math.min(KIAI_MAX, c.kiai + 1); c.used = false; if (c.atkUp) c.atkUp--; }
      if (S.turn && b.soft) b.soft--;
      S.turn++; if (b.broken) { b.broken--; if (!b.broken) { b.shield = b.shieldMax; ev.push({ t: 'recover' }); } }
      S.order = S.next.length ? S.next : makeOrder(b.broken > 0); for (const c of cats) c.first = false; S.i = -1; S.next = []; ev.unshift({ t: 'turn', n: S.turn });
    }
    // 次に動く者へ進む。戻り値は出来事の配列、S.actor に 0〜3 か 'boss'
    function advance() {
      const ev = []; if (S.over) return ev; if (S.i + 1 >= S.order.length) { S.next = S.next.length ? S.next : makeOrder(b.broken > 1); startTurn(ev); }
      S.i++; S.actor = S.order[S.i]; if (S.actor !== 'boss') { const c = cats[S.actor]; c.guard = c.cover = false; } return ev;
    }
    const ougiOk = () => S.ki >= KI_MAX;
    // 選べるかどうか。選べない時は、その理由を返す
    function why(c, a) {
      if (a.type === 'skill') { const s = c.skills[a.i]; if (c.sp < s.cost) return '技力が足りない'; if (s.ally && !cats.some(x => x.hp > 0 && x !== c)) return '渡せる仲間がいない'; }
      if (a.type === 'ougi' && !ougiOk()) return '気がまだ満ちていない'; return '';
    }
    function act(a) {
      const c = cats[S.actor], ev = [], bst = a.type === 'guard' || a.type === 'ougi' ? 0 : Math.min(3, c.kiai, a.boost || 0); if (S.over || !c || why(c, a)) return null;
      if (bst) { c.kiai -= bst; c.used = true; } ev.push({ t: 'act', who: c.id, a, boost: bst, name: a.type === 'skill' ? c.skills[a.i].name : a.type === 'ougi' ? c.ougi : a.type === 'guard' ? '守る' : a.kind });
      if (a.type === 'atk') for (let i = 0; i <= bst; i++) hitBoss(ev, c, a.kind, 1);
      else if (a.type === 'guard') { c.guard = c.first = true; if (S.next.length) S.next = [c.id, ...S.next.filter(w => w !== c.id)]; ev.push({ t: 'guard', who: c.id }); }
      else if (a.type === 'ougi') {
        S.ki = 0; if (c.id === 0) for (let i = 0; i < 5; i++) hitBoss(ev, c, '刀', 1.1); else if (c.id === 1) { hitBoss(ev, c, '墨', 4.4); b.soft = 4; } else if (c.id === 2) { hitBoss(ev, c, '火', 3.2); heal(ev, 170, false); } else hitBoss(ev, c, '風', 3.4, { shave: 2 });
      } else {
        const s = c.skills[a.i]; c.sp -= s.cost; if (s.kind) for (let i = 0; i < s.hits; i++) hitBoss(ev, c, s.kind, s.pow * BAI[bst]);
        if (s.id === 'tsuki') { c.atkUp = 4; ev.push({ t: 'up', who: c.id, s: '攻撃が上がった' }); }
        if (s.id === 'utsushi' && !S.over) { b.soft = 4; const u = b.weak.find(k => !b.known.includes(k)); if (u) b.known.push(u); ev.push({ t: 'see', kind: u || null }); }
        if (s.id === 'ippuku') heal(ev, s.heal * (1 + bst * .5), bst >= 2);
        if (s.id === 'kabau') { c.cover = true; ev.push({ t: 'cover', who: c.id }); }
        if (s.id === 'oikaze') { const to = cats[a.ally]; if (to && to.hp > 0) { to.kiai = Math.min(KIAI_MAX, to.kiai + 1 + bst); ev.push({ t: 'kiai', who: to.id, n: 1 + bst }); } }
      }
      return ev;
    }
    function heal(ev, n, raise) { for (const c of cats) { if (c.hp <= 0 && !raise) continue; const up = c.hp <= 0, v = Math.round(n * yure()), h = Math.min(c.max, c.hp + v); ev.push({ t: 'heal', who: c.id, n: h - c.hp, up, hp: h }); c.hp = h; if (up && S.next.length) S.next.push(c.id); } }
    // 朧車の考え。3ターンごとに力をため、次の番に大車輪。崩せば止まる
    function bossAct() {
      const ev = []; if (S.over || b.broken) return ev; const L = alive();
      if (b.charge) { b.charge = false; ev.push({ t: 'boss', k: 'sharin', name: '大車輪' }); for (const c of L) hitCat(ev, c, 1.55, true); return ev; }
      const last = !S.order.includes('boss', S.i + 1); if (S.turn % 3 === 0 && last) { b.charge = true; ev.push({ t: 'boss', k: 'tame', name: '車輪がうなりだした' }); return ev; }
      const r = rnd(); if (r < .5) { ev.push({ t: 'boss', k: 'tosshin', name: '突進' }); hitCat(ev, pick(L), 1); }
      else if (r < .8) { ev.push({ t: 'boss', k: 'hi', name: '恨みの火' }); for (let i = 0; i < 2 && !S.over; i++) hitCat(ev, pick(alive()), .6); }
      else { ev.push({ t: 'boss', k: 'kishimi', name: '恨みのうなり' }); for (const c of L) hitCat(ev, c, .45, true); } return ev;
    }
    // 次のターンの並び(画面の上に出す)
    function preview() { if (!S.next.length) S.next = makeOrder(b.broken > 1); return S.next; }
    Object.assign(S, { advance, act, bossAct, why, ougiOk, preview, alive }); return S;
  }
  return { create, KIND, NEKO, OBORO, BAI, KI_MAX, KIAI_MAX };
})();
if (typeof module !== 'undefined') module.exports = Battle;
