// 全画面と、進み具合の引きつぎ。右上の「全画面」ボタンか、Fキーで切り替える。
// iPhoneのブラウザには、ページを全画面にする仕組みがない。iPadにはあるが、下へなぞるとiPadの側で全画面が解ける。
// どちらも、ホーム画面のアイコンから開けば解けないので、その方法を案内する。アイコンの側は記録が別になるので、進み具合を文字にして写せるようにする
(() => {
  const d = document, r = d.documentElement, b = d.getElementById('full'), ask = r.requestFullscreen || r.webkitRequestFullscreen, quit = d.exitFullscreen || d.webkitExitFullscreen;
  const ok = !!ask && !!(d.fullscreenEnabled || d.webkitFullscreenEnabled), now = () => d.fullscreenElement || d.webkitFullscreenElement, mm = matchMedia('(display-mode: fullscreen)');
  const iphone = /iPhone|iPod/.test(navigator.userAgent), ipad = /iPad/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1; // iPadは、Macと名のることがある
  // ホーム画面から開いた時のように、はじめから画面いっぱいなら、ボタンはいらない
  const draw = () => { b.hidden = !now() && (mm.matches || navigator.standalone === true); b.textContent = now() ? '元に戻す' : '全画面'; };
  const make = (t, c, s, f) => { const e = d.createElement(t); e.className = c; e.textContent = s; if (f) { e.type = 'button'; e.onclick = f; } return e; }, p = s => make('p', '', s);
  let box = null;
  const shut = () => { if (box) box.remove(); box = null; };
  function open(title, ...kids) { shut(); box = make('section', 'cover', ''); box.id = 'fullbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title); const q = make('button', 'go sub', '閉じる', shut); box.append(make('h2', '', title), ...kids, q); d.getElementById('app').append(box); (box.querySelector('button') || q).focus({ preventScroll: true }); }

  /* 進み具合の引きつぎ */
  const HEAD = 'ayakashi-rpg-', SIRUSI = 'NYANZU1:';
  function keep() { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(HEAD)) o[k] = localStorage.getItem(k); } } catch (e) { } return o; }
  const has = () => Object.keys(keep()).length > 0, pack = () => SIRUSI + btoa(unescape(encodeURIComponent(JSON.stringify(keep()))));
  function unpack(s) { // 形の合わないものは、一つでもあれば取りこまない
    try { s = s.replace(/\s/g, ''); if (!s.startsWith(SIRUSI)) return null; const o = JSON.parse(decodeURIComponent(escape(atob(s.slice(SIRUSI.length))))), K = Object.keys(o); return K.length && K.every(k => k.startsWith(HEAD) && JSON.parse(o[k]).v === 1) ? o : null; } catch (e) { return null; }
  }
  const area = s => { const t = d.createElement('textarea'); t.value = s; t.rows = 3; t.spellcheck = false; t.setAttribute('autocapitalize', 'off'); return t; };
  const copyB = () => { const q = make('button', 'go', '進み具合をコピー', async () => { const s = pack(); try { await navigator.clipboard.writeText(s); q.textContent = 'コピーしました'; } catch (e) { const t = area(s); t.readOnly = true; q.replaceWith(p('下の文字を、すべて選んでコピーしてください。'), t); t.focus(); t.select(); } }); return q; };
  function utsusu() {
    const t = area(''), m = p(''), q = make('button', 'go', '取りこむ', () => {
      const o = unpack(t.value); if (!o) { m.textContent = '読み取れませんでした。「進み具合をコピー」で写した文字を、まるごと貼りつけてください。'; return; }
      if (has() && !q.dataset.ok) { q.dataset.ok = 1; q.textContent = '置きかえて取りこむ'; m.textContent = 'ここにある進み具合は、貼りつけたものに置きかわります。'; return; }
      const old = keep(); try { for (const k in old) localStorage.removeItem(k); for (const k in o) localStorage.setItem(k, o[k]); } catch (e) { try { for (const k in old) localStorage.setItem(k, old[k]); } catch (x) { } m.textContent = 'この端末には、記録を残せませんでした。'; return; }
      Sho.home(); open('進み具合を取りこみました', p('章の「つづきから」で、続きを遊べます。'));
    });
    t.placeholder = 'ここに貼りつける'; t.setAttribute('aria-label', '写した進み具合');
    open('進み具合を引きつぐ', ...(has() ? [p('ここの進み具合を、ほかで開いたゲームへ写す時:'), copyB()] : []), p('ほかでコピーした進み具合を、ここへ入れる時:'), t, q, m);
  }
  d.getElementById('utsusu').onclick = utsusu;

  /* 全画面 */
  function guide() {
    if (!iphone && !ipad) return open('全画面で遊ぶには', p('ここでは全画面にできませんでした。ゲームのページを、ChromeやSafariなどのブラウザで直接開いてお試しください。'));
    const L = d.createElement('ol'), on = has(); for (const s of [...(on ? ['下の「進み具合をコピー」を押す'] : []), '共有ボタンから「ホーム画面に追加」を選ぶ', 'できたアイコンから開く', ...(on ? ['はじめの画面の「進み具合を引きつぐ」に貼りつけて、取りこむ'] : [])]) L.append(make('li', '', s));
    open('全画面で遊ぶには', p(ipad ? 'ホーム画面のアイコンから開くと、下へなぞっても全画面のまま遊べます。' : 'ホーム画面のアイコンから開くと、画面いっぱいに遊べます。'), L, ...(on ? [copyB()] : []), ...(ok ? [make('button', 'go sub', '今だけ全画面にする(下へなぞると戻ります)', () => { shut(); go(); })] : []));
  }
  async function go() { try { await ask.call(r, { navigationUI: 'hide' }); } catch (e) { guide(); } }
  const flip = () => now() ? quit.call(d) : !ok || ipad ? guide() : go();
  b.onclick = () => { b.blur(); flip(); }; // 押したあとのEnterが、話の続きではなくこのボタンに行かないように、外しておく
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(e, draw); if (mm.addEventListener) mm.addEventListener('change', draw);
  addEventListener('keydown', e => {
    if (box) { e.stopImmediatePropagation(); if (e.key === 'Escape') shut(); return; } // 案内が出ている間は、うしろのゲームを動かさない
    if ((e.key === 'f' || e.key === 'F') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !b.hidden) flip();
  }, true);
  // なぞった時に、ページごと動かさない。一覧など、まだ送れる所だけは送れるようにする
  let y0 = 0; d.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  d.addEventListener('touchmove', e => { const y = e.touches[0].clientY, dy = y - y0; if (!e.cancelable || e.touches.length > 1) return; for (let n = e.target; n && n !== d; n = n.parentNode) { if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (dy > 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1)) return; } e.preventDefault(); }, { passive: false });
  draw();
})();
