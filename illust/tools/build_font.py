"""ゲーム内で使う文字だけを取り出して js/font.js を作る。文字を増やしたら実行し直す。要 fonttools, brotli
使い方: python3 -I build_font.py ZenAntique-Regular.ttf YujiBoku-Regular.ttf
フォントはどちらも google/fonts の ofl/ にあり、SIL Open Font License 1.1"""
import sys, glob, os, base64, io
from fontTools import subset
from fontTools.ttLib import TTFont
js = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js')
t = set(''.join(open(f, encoding='utf-8').read() for f in glob.glob(js + '/*.js') if not f.endswith('font.js')))
t |= {chr(c) for c in list(range(32, 127)) + list(range(0x3041, 0x30FF))}
out = []
for name, path in zip(('EdoMoji', 'EdoFude'), sys.argv[1:]):
    f = TTFont(path); s = subset.Subsetter(subset.Options()); s.populate(text=''.join(t)); s.subset(f)
    b = io.BytesIO(); f.flavor = 'woff2'; f.save(b); out.append('  %s: "%s"' % (name, base64.b64encode(b.getvalue()).decode()))
open(js + '/font.js', 'w').write('// Zen Antique, Yuji Boku. SIL Open Font License 1.1\nconst FONT_DATA = {\n' + ',\n'.join(out) + '\n};\n')
