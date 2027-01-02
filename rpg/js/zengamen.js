// 全画面。右上の「全画面」ボタンか、Fキーで切り替える。
// iPhoneのブラウザには、ページを全画面にする仕組みがないので、代わりにホーム画面へ置く方法を案内する
(() => {
  const d = document, r = d.documentElement, b = d.getElementById('full'), ask = r.requestFullscreen || r.webkitRequestFullscreen, quit = d.exitFullscreen || d.webkitExitFullscreen;
  const ok = !!ask && !!(d.fullscreenEnabled || d.webkitFullscreenEnabled), now = () => d.fullscreenElement || d.webkitFullscreenElement, mm = matchMedia('(display-mode: fullscreen)');
  // ホーム画面から開いた時のように、はじめから画面いっぱいなら、ボタンはいらない
  const draw = () => { b.hidden = !now() && (mm.matches || navigator.standalone === true); b.textContent = now() ? '元に戻す' : '全画面'; };
  let box = null;
  const shut = () => { if (box) box.remove(); box = null; };
  function guide() {
    if (box) return; const iphone = /iPhone|iPod/.test(navigator.userAgent), make = (t, c, s) => { const e = d.createElement(t); e.className = c; e.textContent = s; return e; };
    box = make('section', 'cover', ''); box.id = 'fullbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '全画面で遊ぶには');
    const q = make('button', 'go', '閉じる'); q.type = 'button'; q.onclick = shut;
    box.append(make('h2', '', '全画面で遊ぶには'), ...(iphone ? ['共有ボタンから「ホーム画面に追加」を選び、できたアイコンから開いてください。', '物語の進み具合は、このブラウザとアイコンとで別々に残ります。アイコンから開くと、はじめからになります。'] : ['ここでは全画面にできませんでした。ゲームのページを、ChromeやSafariなどのブラウザで直接開いてお試しください。']).map(s => make('p', '', s)), q);
    d.getElementById('app').append(box); q.focus();
  }
  async function flip() { if (now()) return quit.call(d); if (!ok) return guide(); try { await ask.call(r, { navigationUI: 'hide' }); } catch (e) { guide(); } }
  b.onclick = () => { b.blur(); flip(); }; // 押したあとのEnterが、話の続きではなくこのボタンに行かないように、外しておく
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(e, draw); if (mm.addEventListener) mm.addEventListener('change', draw);
  addEventListener('keydown', e => {
    if (box) { e.stopImmediatePropagation(); if (e.key === 'Escape') shut(); return; } // 案内が出ている間は、うしろのゲームを動かさない
    if ((e.key === 'f' || e.key === 'F') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !b.hidden) flip();
  }, true);
  draw();
})();
