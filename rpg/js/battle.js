// 戦闘の決まりごと。画面や音には触らず、起きたことを「出来事」の配列で返す。画面側(ui.js)はそれを順に見せる。
// 数字を変える時は、ここの NEKO と OBORO(第一章の敵は sho1.js)を直し、node rpg/test/shirabe.js で強さを確かめる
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
  // 敵の技は moves から w の割合で選ぶ。to one=一匹 all=全員、n 回数、fx 追加の効き目(kiai 気合いを1へらす、heal 敵が回復)、an 動き(waza.js)。
  // tame は every ターンごとに力をため、次の番に出す大技。masks があれば、立ち直るたびに面をつけ替え、弱点と技が変わる
  const OBORO = { name: '朧車', art: 'oboro', hp: 4500, shield: 6, spd: 9, atk: 66, acts: 2, weak: ['刀', '爆', '火'],
    moves: [{ k: 'tosshin', name: '突進', w: .5, pow: 1 }, { k: 'hi', name: '恨みの火', w: .3, pow: .6, n: 2 }, { k: 'kishimi', name: '恨みのうなり', w: .2, pow: .45, to: 'all' }],
    tame: { every: 3, name: '車輪がうなりだした', then: { k: 'sharin', name: '大車輪', pow: 1.55, to: 'all' } } };
  const ITEMS = { onigiri: { name: 'おにぎり', hp: 120, cost: 12, note: '体力を120回復' }, ocha: { name: 'お茶', sp: 30, cost: 15, note: '技力を30回復' }, dango: { name: '力だんご', kiai: 2, cost: 25, note: '気合いを2増やす' } };

  // ougiOn が false の猫は、まだ奥義を使えない。cut は受けるダメージの倍率。bag は持ち物の数(使うと減る)。flee は逃げられるか。tsure は道づれ(一度だけ助けてくれる)。tsunagi は、ちがう猫が弱点を続けて突くと強くなる「つなぎ」
  function create({ rnd = Math.random, cats: from = NEKO, foes: foeDefs = [OBORO], bag = null, flee = false, tsure = null, tsunagi = false, chikai = [] } = {}) {
    const V = new Set(chikai); // 四匹の誓い。id の意味は sho6_data.js の CHIKAI
    const cats = from.map((n, i) => ({ cut: 1, ougiOn: true, ...n, i, who: n.id, max: n.max || n.hp, spMax: n.spMax || n.sp, kiai: V.has('namae') ? 2 : 1, used: false, guard: false, cover: false, first: false, atkUp: 0, seal: {}, haya: false, jo: 0, kage: 0 }));
    const foes = foeDefs.map((d, i) => { const f = { ...d, i, max: d.hp, shieldMax: d.shield, known: [...(d.known || [])], miss: [], broken: 0, charge: false, soft: 0, hot: 0, mask: 0, seen: {}, told: false }; if (f.masks) wear(f, 0); else if (V.has('mita')) shiru(f); return f; });
    const S = { cats, foes, get boss() { return foes[0]; }, turn: 0, order: [], i: -1, next: [], ki: V.has('kane') ? 35 : 0, over: null, breaks: 0, bag, flee, tsure: tsure && { ...tsure, used: false }, te: tsunagi ? [] : null };
    const alive = () => cats.filter(c => c.hp > 0), foesUp = () => foes.filter(f => f.hp > 0), pick = a => a[Math.floor(rnd() * a.length)], yure = () => .95 + rnd() * .1, isFoe = w => typeof w === 'string', foeOf = w => foes[+w.slice(1)];

    // 面をつけ替える。分かった弱点は、面ごとに覚えておく
    function wear(f, n) { const m = f.masks[f.mask = n]; f.weak = m.weak; f.moves = m.moves; f.shield = f.shieldMax = m.shield; f.known = f.seen['k' + n] ||= []; f.miss = f.seen['m' + n] ||= []; if (V.has('mita')) shiru(f); }
    function shiru(f) { const w = f.weak[0]; if (w && !f.known.includes(w)) f.known.push(w); }
    // 順番。守った猫は次のターンに先に動く。崩れている敵は並ばない
    function makeOrder(left) {
      const L = alive().map(c => ({ who: c.i, v: c.spd + rnd() * 4 + (c.first ? 100 : 0) }));
      for (const f of foesUp()) if (f.broken <= left) for (let k = 0; k < (f.acts || 1); k++) L.push({ who: 'f' + f.i, v: f.spd - k * 5 + rnd() * 4 });
      return L.sort((x, y) => y.v - x.v).map(x => x.who);
    }
    const addKi = n => { S.ki = Math.min(KI_MAX, S.ki + n); }, drop = w => { S.order = S.order.filter((x, i) => i <= S.i || x !== w); S.next = S.next.filter(x => x !== w); };

    // 敵にダメージ。弱点なら構えが減り、0 で崩れる
    function hitFoe(ev, c, b, kind, pow, { shave = null } = {}) {
      if (!b || b.hp <= 0 || S.hold) return;
      const weak = b.weak.includes(kind), was = b.broken > 0;
      let reveal = false; if (weak && !b.known.includes(kind)) { b.known.push(kind); reveal = true; } if (!weak && kind && !b.miss.includes(kind)) b.miss.push(kind);
      // つなぎ。まだつないでいない猫が弱点を突くたびに一手ふえ、四の手で終わる。弱点でない攻撃をすると切れる
      let te = 0; if (S.te && kind) { if (!weak) { if (!was && !V.has('kimetsuke')) S.te = []; } else { if (S.te.length === 4 && S.te[3] !== c.i || S.te.includes(c.i) && S.te[S.te.length - 1] !== c.i) S.te = []; if (!S.te.includes(c.i)) { S.te.push(c.i); if (S.te.length > 1) te = S.te.length; if (te === 4) addKi(15); } } }
      const dmg = Math.max(1, Math.round(c.atk * pow * (S.te && weak ? 1 + .15 * (S.te.length - 1) : 1) * (c.jo ? 1.25 : 1) * (c.atkUp ? 1.5 : 1) * (b.soft ? 1.3 : 1) * (weak ? 1.3 : 1) * (was ? V.has('senaka') ? 2.3 : 2 : 1) * (b.heat && kind === '火' && !was ? .5 : 1) * yure()));
      // 好物の攻撃は、食べて回復してしまう。崩れている間は食べられない
      if (b.eats === kind && !was) { const h = Math.min(b.max, b.hp + Math.round(dmg * .6)); ev.push({ t: 'hit', who: c.i, f: b.i, kind, eat: true, dmg: h - b.hp, weak: false, reveal: false, broken: false, shield: b.shield, hp: h }); b.hp = h; b.ate = kind; if (!b.miss.includes(kind)) b.miss.push(kind); return; }
      // 物語の場面がある敵は、その体力まで減った所で一度止まる
      const stop = b.story && !b.told && b.hp - dmg <= b.max * b.story.at; b.hp = stop ? Math.ceil(b.max * b.story.at) : Math.max(0, b.hp - dmg); let broke = false; const n = was ? 0 : shave !== null ? shave : weak ? 1 : 0;
      if (n) { b.shield = Math.max(0, b.shield - n); addKi(7 * n); if (!b.shield) { broke = true; b.hot = 0; b.broken = 2; b.charge = false; S.breaks++; drop('f' + b.i); } }
      ev.push({ t: 'hit', who: c.i, f: b.i, kind, dmg, te, weak, reveal, broken: was, shield: b.shield, hp: b.hp }); if (broke && b.hp > 0) { ev.push({ t: 'break', f: b.i }); for (const x of cats) modosu(ev, x); } if (b.heat && kind === '火' && !was && b.hp > 0) heatUp(ev, b);
      if (stop) { b.told = S.hold = true; ev.push({ t: 'story', f: b.i, id: b.story.id }); }
      if (b.hp <= 0) { drop('f' + b.i); ev.push({ t: 'fall', f: b.i }); if (!foesUp().length) { S.over = 'win'; ev.push({ t: 'win' }); } }
    }
    // 空だき。熱がたまるほど、敵の攻撃が強くなる。崩すか、冷ますと下がる
    function heatUp(ev, b) { if (b.hot < b.heat.max) { b.hot++; ev.push({ t: 'hot', f: b.i, n: b.hot }); } }
    // 猫にダメージ。利休がかばっていれば、利休が半分で受ける(全体への攻撃はかばえない)
    function hitCat(ev, b, c, m) {
      const all = m.to === 'all', cov = !all && cats.find(x => x.cover && x.hp > 0); let to = c, k = 1; if (cov) { to = cov; k = .5; } else if (c.guard) k = V.has('yowaki') ? .3 : .5;
      const dmg = Math.max(1, Math.round(b.atk * m.pow * k * to.cut * (to.kage ? .7 : 1) * (1 + b.hot * (b.heat ? b.heat.pow : 0)) * yure())); to.hp = Math.max(0, to.hp - dmg); addKi(2); const kaeru = !to.hp && V.has('kaeru') && !to.kaetta; if (kaeru) { to.hp = 1; to.kaetta = true; }
      ev.push({ t: 'ouch', who: to.i, dmg, cover: !!cov && cov !== c ? c.i : null, guard: k < 1, hp: to.hp }); if (kaeru) ev.push({ t: 'up', who: to.i, s: 'かならず、帰る!' });
      if (m.fx === 'kiai' && to.hp && to.kiai && k === 1) { to.kiai--; ev.push({ t: 'drain', who: to.i, n: 1 }); }
      if (m.fx === 'saru' && to.hp && k === 1) saru(ev, to);
      if (!to.hp) { to.guard = to.cover = to.first = false; to.atkUp = 0; to.kiai = 0; drop(to.i); ev.push({ t: 'down', who: to.i }); if (!alive().length) { S.over = 'lose'; ev.push({ t: 'lose' }); } }
    }
    // 言葉をさらう。攻撃か技の名を一つ消す。攻撃は必ず一つ残し、同時に三つまで。words の技は、さらわれない
    const SEAL = 3, sealed = c => Object.keys(c.seal);
    function saru(ev, c) {
      if (sealed(c).length >= 3) return; const K = c.kinds.filter(k => !c.seal[k]), L = c.skills.filter(s => !s.words && !c.seal[s.id]).map(s => [s.id, s.name]); if (K.length > 1) L.push(...K.map(k => [k, k])); if (!L.length) return;
      const [id, name] = pick(L); c.seal[id] = SEAL; ev.push({ t: 'saru', who: c.i, id, name });
    }
    function modosu(ev, c) { const n = sealed(c).length; if (!n) return; c.seal = {}; ev.push({ t: 'modoru', who: c.i, n }); }
    // もう一度動く。一ターンに一度だけ
    const again = c => { c.haya = true; S.order.splice(S.i + 1, 0, c.i, c.i); };
    function startTurn(ev) {
      if (S.turn) for (const c of cats) { if (c.hp > 0 && !c.used) c.kiai = Math.min(KIAI_MAX, c.kiai + 1); c.used = c.haya = false; if (c.atkUp) c.atkUp--; if (c.jo) c.jo--; if (c.kage) c.kage--; for (const k in c.seal) if (!--c.seal[k]) delete c.seal[k]; }
      S.turn++; for (const b of foesUp()) { if (S.turn > 1 && b.soft) b.soft--; if (b.broken) { b.broken--; if (!b.broken) { b.shield = b.shieldMax; ev.push({ t: 'recover', f: b.i }); if (b.masks) { wear(b, (b.mask + 1) % b.masks.length); ev.push({ t: 'mask', f: b.i, mask: b.mask, name: b.masks[b.mask].name }); } } } else if (S.turn > 1 && b.heat) heatUp(ev, b); }
      S.order = S.next.length ? S.next : makeOrder(0); for (const c of cats) c.first = false; S.i = -1; S.next = []; ev.unshift({ t: 'turn', n: S.turn });
    }
    // 次に動く者へ進む。戻り値は出来事の配列、S.actor に猫の番号か、敵の 'f0' など
    function advance() {
      const ev = []; if (S.over) return ev; if (S.i + 1 >= S.order.length) { S.next = S.next.length ? S.next : makeOrder(1); startTurn(ev); }
      S.i++; S.actor = S.order[S.i]; if (!isFoe(S.actor)) { const c = cats[S.actor]; c.guard = c.cover = false; } return ev;
    }
    const ougiOk = () => S.ki >= KI_MAX;
    // 選べるかどうか。選べない時は、その理由を返す
    function why(c, a) {
      if (c.seal[a.type === 'skill' ? c.skills[a.i].id : a.type === 'atk' ? a.kind : '']) return 'この言葉は、さらわれている'; if (a.type === 'tsure' && (!S.tsure || S.tsure.used)) return 'この戦いでは、もう助けてもらった';
      if (a.type === 'skill') { const s = c.skills[a.i]; if (s.haya && c.haya) return 'このターンは、もう使った'; if (c.sp < s.cost) return '技力が足りない'; if (s.ally && !cats.some(x => x.hp > 0 && x !== c)) return '渡せる仲間がいない'; }
      if (a.type === 'item' && !(S.bag && S.bag[a.id] > 0)) return '持っていない'; if (a.type === 'flee' && !S.flee) return 'この戦いからは逃げられない';
      if (a.type === 'ougi' && !c.ougiOn) return 'まだ使えない'; if (a.type === 'ougi' && !ougiOk()) return '気がまだ満ちていない'; return '';
    }
    function act(a) {
      S.hold = false; const c = cats[S.actor], ev = [], bst = a.type === 'atk' || a.type === 'skill' ? Math.min(3, c ? c.kiai : 0, a.boost || 0) : 0; if (S.over || !c || why(c, a)) return null;
      const aim = () => foes[a.to] && foes[a.to].hp > 0 ? foes[a.to] : foesUp()[0], each = fn => { for (const f of foesUp()) fn(f); };
      if (bst) { c.kiai -= bst; c.used = true; } ev.push({ t: 'act', who: c.i, a, boost: bst, name: a.type === 'skill' ? c.skills[a.i].name : a.type === 'ougi' ? c.ougi : a.type === 'guard' ? '守る' : a.type === 'item' ? ITEMS[a.id].name : a.type === 'flee' ? '逃げる' : a.type === 'tsure' ? S.tsure.waza : a.kind });
      if (a.type === 'atk') for (let i = 0; i <= bst; i++) hitFoe(ev, c, aim(), a.kind, 1);
      else if (a.type === 'guard') { c.guard = c.first = true; if (S.next.length) S.next = [c.i, ...S.next.filter(w => w !== c.i)]; ev.push({ t: 'guard', who: c.i }); }
      else if (a.type === 'flee') { S.over = 'flee'; ev.push({ t: 'flee' }); }
      else if (a.type === 'item') { const o = ITEMS[a.id]; S.bag[a.id]--; if (o.hp) mend(ev, c, o.hp); if (o.sp) { const n = Math.min(c.spMax - c.sp, o.sp); c.sp += n; ev.push({ t: 'sp', who: c.i, n }); } if (o.kiai) { c.kiai = Math.min(KIAI_MAX, c.kiai + o.kiai); ev.push({ t: 'kiai', who: c.i, n: o.kiai }); } }
      else if (a.type === 'tsure') {
        const o = S.tsure, b = aim(); o.used = true; if (o.heal) mend(ev, c, c.max * o.heal); if (o.sp) { const n = Math.min(c.spMax - c.sp, o.sp); c.sp += n; ev.push({ t: 'sp', who: c.i, n }); } if (o.kiai) { c.kiai = Math.min(KIAI_MAX, c.kiai + o.kiai); ev.push({ t: 'kiai', who: c.i, n: o.kiai }); }
        if (o.stop) for (const f of foesUp()) { const stop = f.charge; f.charge = false; if (o.soft) f.soft = 4; if (stop || o.soft) ev.push({ t: 'cool', f: f.i, n: 0, stop }); } if (o.words) modosu(ev, c); if (o.pow) hitFoe(ev, c, b, '', o.pow, { shave: o.shave }); if (o.haya) again(c);
      }
      else if (a.type === 'ougi') {
        S.ki = 0; if (c.id === 0) for (let i = 0; i < 5; i++) each(f => hitFoe(ev, c, f, '刀', 1.1)); else if (c.id === 1) each(f => { hitFoe(ev, c, f, '墨', 4.4); f.soft = 4; }); else if (c.id === 2) { each(f => hitFoe(ev, c, f, '火', 3.2)); heal(ev, 170, false); } else each(f => hitFoe(ev, c, f, '風', 3.4, { shave: 2 }));
      } else {
        const s = c.skills[a.i], b = aim(); c.sp -= s.cost; if (s.all) each(f => hitFoe(ev, c, f, s.kind, s.pow * BAI[bst])); else if (s.kind) for (let i = 0; i < s.hits; i++) hitFoe(ev, c, aim(), s.kind, s.pow * BAI[bst]);
        if (s.id === 'tsuki') { c.atkUp = 4; ev.push({ t: 'up', who: c.i, s: '攻撃が上がった' }); }
        if (s.id === 'jo') for (const x of alive()) { x.jo = 4; ev.push({ t: 'up', who: x.i, s: '攻撃が上がった' }); } if (s.id === 'sumigakure') for (const x of alive()) { x.kage = 3; ev.push({ t: 'up', who: x.i, s: '守りが上がった' }); }
        if (s.id === 'utsushi' && b.hp > 0) { b.soft = 4; const u = b.weak.find(k => !b.known.includes(k)); if (u) b.known.push(u); ev.push({ t: 'see', f: b.i, kind: u || null }); }
        if (s.id === 'ippuku') heal(ev, s.heal * (1 + bst * .5), bst >= 2);
        if (s.cool && b.hp > 0) { const stop = b.charge, n = Math.min(b.hot, s.cool + bst); b.hot -= n; b.charge = false; ev.push({ t: 'cool', f: b.i, n, stop }); }
        if (s.haya) { again(c); ev.push({ t: 'haya', who: c.i }); } if (s.words) modosu(ev, c);
        if (s.self) mend(ev, c, c.max * s.self * (1 + bst * .5));
        if (s.id === 'kabau') { c.cover = true; ev.push({ t: 'cover', who: c.i }); }
        if (s.id === 'oikaze') { const to = cats[a.ally]; if (to && to.hp > 0) { to.kiai = Math.min(KIAI_MAX, to.kiai + 1 + bst); ev.push({ t: 'kiai', who: to.i, n: 1 + bst }); } }
      }
      return ev;
    }
    function mend(ev, c, v) { if (V.has('dare')) v *= 1.3; const h = Math.min(c.max, c.hp + Math.round(v)); ev.push({ t: 'heal', who: c.i, n: h - c.hp, up: false, hp: h }); c.hp = h; }
    function heal(ev, n, raise) { for (const c of cats) { if (c.hp <= 0 && !raise) continue; const up = c.hp <= 0, v = Math.round(n * (V.has('dare') ? 1.3 : 1) * yure()), h = Math.min(c.max, c.hp + v); ev.push({ t: 'heal', who: c.i, n: h - c.hp, up, hp: h }); c.hp = h; if (up && S.next.length) S.next.push(c.i); } }
    // 敵の番。ためた次の番は大技、そうでなければ技を割合で選ぶ。崩せばためは止まる
    function foeAct() {
      const ev = [], b = foeOf(S.actor); if (S.over || b.broken || b.hp <= 0) return ev; const w = 'f' + b.i, say = m => ev.push({ t: 'foe', f: b.i, k: m.k, an: m.an, name: m.name, all: m.to === 'all' });
      const use = m => { say(m); if (m.fx === 'heal') { const h = Math.min(b.max, b.hp + Math.round(b.max * m.heal)); ev.push({ t: 'fheal', f: b.i, n: h - b.hp, hp: h }); b.hp = h; } if (!m.pow) return; if (m.to === 'all') for (const c of alive()) hitCat(ev, b, c, m); else for (let i = 0; i < (m.n || 1) && !S.over; i++) hitCat(ev, b, pick(alive()), m); };
      if (b.charge) { b.charge = false; use(b.tame.then); return ev; }
      if (b.tame && S.turn % b.tame.every === 0 && !S.order.includes(w, S.i + 1)) { b.charge = true; say({ k: 'tame', name: b.tame.name }); return ev; }
      let r = rnd(); const m = b.moves.find(m => (r -= m.w) < 0) || b.moves[b.moves.length - 1]; use(m); return ev;
    }
    // 物語の場面で奥義に目ざめる。気が満ち、体力も戻る
    function awaken(c) { c.ougiOn = true; S.ki = KI_MAX; c.hp = Math.max(c.hp, Math.round(c.max * .7)); }
    // 次のターンの並び(画面の上に出す)
    function preview() { if (!S.next.length) S.next = makeOrder(1); return S.next; }
    Object.assign(S, { advance, act, foeAct, why, ougiOk, preview, alive, foesUp, isFoe, foeOf, awaken }); return S;
  }
  return { create, KIND, NEKO, OBORO, ITEMS, BAI, KI_MAX, KIAI_MAX };
})();
if (typeof module !== 'undefined') module.exports = Battle;
