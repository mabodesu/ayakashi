"""イラスト風の版の専用ページを作る。使い方: python3 -I build_site.py リポジトリのclone先/illust
ドット絵版(/ayakashi/)と同じ住所の中に置くので、端末に残す記録の名前に il- を付けて分け、点数のリンクもこのページに向ける"""
import sys, os, shutil, json, re, hashlib
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); out = sys.argv[1]
OLD = 'https://mabodesu.github.io/ayakashi/'; URL = OLD + 'illust/'
shutil.rmtree(out, ignore_errors=True); shutil.copytree(src + '/js', out + '/js'); shutil.copytree(src + '/site', out, dirs_exist_ok=True)
n = m = 0
for f in os.listdir(out + '/js'):
    p = f'{out}/js/{f}'; s = open(p, encoding='utf-8').read(); a, b = s.count("'ayakashi-"), s.count(OLD); n += a; m += b
    if a or b: open(p, 'w', encoding='utf-8').write(s.replace("'ayakashi-", "'ayakashi-il-").replace(OLD, URL))
assert n >= 9 and m == 1, (n, m)
T = '新撰組にゃんず「あやかし討伐」イラスト風'; S = 'あやかし絵巻'; W = '猫の侍になって、江戸の妖怪を討つ、なめらかなイラスト風のアクション'
s = open(src + '/index.html', encoding='utf-8').read(); s = re.sub(r'<meta name="claude:search"[^>]*>\n', '', s); s = re.sub(r'<title>[^<]*</title>', f'<title>{T}</title>', s)
s = s.replace('<style>', f'''<meta name="description" content="{W}"><meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="{S}"><meta name="theme-color" content="#120f33">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<meta property="og:title" content="{T}"><meta property="og:description" content="{W}"><meta property="og:type" content="website"><meta property="og:url" content="{URL}"><meta property="og:image" content="{URL}og.jpg"><meta name="twitter:card" content="summary_large_image">
<style>''', 1)
# 新しい版と古い版の js が混ざって読まれないように、中身から決まる印を付ける
s = re.sub(r'src="(js/[^"]+)"', lambda q: 'src="%s?v=%s"' % (q[1], hashlib.md5(open(f'{out}/{q[1]}', 'rb').read()).hexdigest()[:8]), s)
open(out + '/index.html', 'w', encoding='utf-8').write(s)
json.dump({'id': '/ayakashi/illust/', 'name': T, 'short_name': S, 'start_url': './', 'scope': './', 'display': 'fullscreen', 'background_color': '#120f33', 'theme_color': '#120f33', 'icons': [{'src': f'icon-{k}.png', 'sizes': f'{k}x{k}', 'type': 'image/png'} for k in (180, 512)]}, open(out + '/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False)
