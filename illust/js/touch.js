// スマホの操作。左半分は、親指を置いた所に出てくる移動パッド。右は攻撃、跳ぶ、焙烙玉。
// お手本: Dead Cells のスマホ版(浮かぶ移動パッド、右端に跳ぶ)と、Apple の画面操作の指針(大きなボタン、押した手ごたえ、絵で示す)。
// 指を離さずボタンの間を滑らせてよく、2つの間を押すと両方押したことになる。攻撃は押しっぱなしで出続ける。
// 画面の大きさと向き。iPhone は全画面にできないので、縦のまま中身だけ横に回して、長い辺いっぱいに映せるようにする
const View = { hv: 216, cy: 0, rot: false, want: null, key: '' }; // want が null なら、スマホの縦画面では初めから大きく映す
try { const v = localStorage.getItem('ayakashi-il-turn'); if (v) View.want = v === '1'; } catch (e) {}
function layout() { // 変わっていたら true
  const b = document.body, W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, t = b.classList.contains('touch'), key = [W, H, t, View.want].join(); if (key === View.key) return false; View.key = key; View.W = W; View.H = H;
  const tall = t && H > W; View.rot = tall && (View.want ?? W < 600); b.classList.toggle('port', tall && !View.rot); b.classList.toggle('land', t && (!tall || View.rot)); b.classList.toggle('rot', View.rot);
  Object.assign(b.style, View.rot ? { width: H + 'px', height: W + 'px', transform: `translateX(${W}px) rotate(90deg)` } : { width: '', height: '', transform: '' });
  // 専用ページを iPhone の Safari で開いた時は、全画面で遊ぶ方法を題名の画面で知らせる
  if (self === top && navigator.standalone === false && !/ Line\//.test(navigator.userAgent)) { b.classList.add('hs'); document.getElementById('tip').textContent = Lang.en ? 'Use Share, then Add to Home Screen, to play in full screen' : '共有ボタンの「ホーム画面に追加」で、画面いっぱいに遊べます'; }
  document.getElementById('turn').innerHTML = Lang.en ? View.rot ? 'Upright' : 'Play on a big sideways screen<small>Tap, then turn your phone sideways</small>' : View.rot ? '縦向きに<wbr>戻す' : '横向きの大きな画面で遊ぶ<small>押したら、スマホを横に持ってください</small>'; b.classList.toggle('low', t && !tall && W > H * 2.1); return true; // low: ブラウザの帯で背が低くなった横画面
}
// 指の位置を、回した画面の中の座標に直す
const toLocal = (x, y) => View.rot ? [y, View.W - x] : [x, y];
const localRect = el => { const r = el.getBoundingClientRect(); return View.rot ? { left: r.top, top: View.W - r.right, width: r.height, height: r.width } : r; };
const latch = {}; // ごく短く触れただけでも、必ず1回は押したことにする
function initTouch(touch, onUse) {
  const $ = id => document.getElementById(id), ctl = $('ctl'), base = $('stick'), knob = $('knob'), btns = [...ctl.querySelectorAll('[data-k]')].map(el => ({ el, k: el.dataset.k })), R = 44, DEAD = 9, ptr = new Map(); let rects = null, stick = null;
  const on = () => document.body.classList.add('touch'); if (matchMedia('(pointer:coarse)').matches) on();
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') on(); }, true); addEventListener('keydown', () => document.body.classList.remove('touch'));
  const measure = () => { rects = btns.map(b => { const r = localRect(b.el); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }); }; addEventListener('viewchange', () => { rects = null; clear(); });
  $('turn').addEventListener('click', () => { onUse(); View.want = !View.rot; try { localStorage.setItem('ayakashi-il-turn', View.want ? '1' : '0'); } catch (e) {} });
  const place = s => { const o = localRect(ctl); if (!s) { base.style.left = base.style.top = ''; knob.style.transform = ''; base.classList.remove('on'); return; } base.style.left = s.bx - o.left + 'px'; base.style.top = s.by - o.top + 'px'; const dx = s.x - s.bx, dy = s.y - s.by; knob.style.transform = `translate(${dx}px,${dy}px)`; base.classList.add('on'); };
  function update() {
    // 8方向。真横は広く取り、上と下は、はっきり倒した時だけ入れる
    const s = stick, dx = s ? s.x - s.bx : 0, dy = s ? s.y - s.by : 0, d = Math.hypot(dx, dy), live = d > DEAD, a = Math.abs(dx), v = Math.abs(dy); touch.left = live && dx < 0 && a > v * .5; touch.right = live && dx > 0 && a > v * .5; touch.up = d > 18 && dy < 0 && v > a * .85; touch.down = d > 18 && dy > 0 && v > a * .85;
    const h = {}; for (const [, p] of ptr) for (const k of p) h[k] = 1; for (const b of btns) { const now = !!h[b.k]; if (now !== !!touch[b.k]) { b.el.classList.toggle('on', now); if (now) latch[b.k] = true; if (now && navigator.vibrate) try { navigator.vibrate(9); } catch (e) {} } touch[b.k] = now; }
  }
  // 太鼓合戦では、画面のどこに触れても打てる。左半分は「跳」の輪の高さなら跳ぶ、その下は攻撃。右半分は近いほうのボタン
  const drumAt = (x, y, o) => { if (x < o.left + o.width * .5) { const r = localRect($('hd')); return y < r.top + ((FESY.k + FESY.d) / 2 - View.cy) * r.width / VW ? 'jump' : 'fire'; } const d = k => { const i = btns.findIndex(b => b.k === k); return Math.hypot(x - rects[i].x, y - rects[i].y); }; return d('jump') < d('fire') ? 'jump' : 'fire'; };
  const press = e => { rects || measure(); const [px, py] = toLocal(e.clientX, e.clientY); let near = null, nd = 1e9; const hit = []; rects.forEach((r, i) => { const d = Math.hypot(px - r.x, py - r.y); if (d < r.r + 11) hit.push(btns[i].k); if (d - r.r < nd) { nd = d - r.r; near = btns[i].k; } }); return hit.length ? st.mt ? [near] : hit : nd < 34 ? [near] : []; }; // 太鼓合戦は色を打ち分けるので、2つの間に触れた時は近いほうだけ
  function clear() { ptr.clear(); stick = null; place(null); update(); }
  ctl.addEventListener('pointerdown', e => {
    e.preventDefault(); onUse(); rects || measure(); const b = press(e), o = localRect(ctl), [x, y] = toLocal(e.clientX, e.clientY); if (b.length) ptr.set(e.pointerId, b);
    else if (st.mt && G.state === 'play') { latch[drumAt(x, y, o)] = true; ptr.set(e.pointerId, []); if (navigator.vibrate) try { navigator.vibrate(9); } catch (e) {} }
    else if (!stick && x < o.left + o.width * .5) { stick = { id: e.pointerId, bx: x, by: y, x, y }; place(stick); } else ptr.set(e.pointerId, []); update();
  });
  addEventListener('pointermove', e => {
    if (stick && e.pointerId === stick.id) { const s = stick; [s.x, s.y] = toLocal(e.clientX, e.clientY); const dx = s.x - s.bx, dy = s.y - s.by, d = Math.hypot(dx, dy); if (d > R) { s.bx += dx * (1 - R / d); s.by += dy * (1 - R / d); } place(s); update(); } // 倒しすぎたらパッドがついてくる
    else if (ptr.has(e.pointerId)) { ptr.set(e.pointerId, press(e)); update(); }
  });
  const up = e => { if (stick && e.pointerId === stick.id) { stick = null; place(null); update(); } else if (ptr.delete(e.pointerId)) update(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  for (const n of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  const fs = $('full'), root = document.documentElement; if (document.fullscreenEnabled && root.requestFullscreen) { fs.hidden = false; fs.addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await root.requestFullscreen(); await screen.orientation?.lock?.('landscape'); } } catch (e) {} fs.blur(); }); document.addEventListener('fullscreenchange', () => { fs.textContent = tr(document.fullscreenElement ? '元に戻す' : '全画面'); }); }
  return clear;
}
