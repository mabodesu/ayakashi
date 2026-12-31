"""「討伐開始」「討伐完了」の声と、4匹の名を呼ぶ声(name0から3)を作り、js/announce.js に入れる。
イラスト風だけの版。names と付けると、名の声だけを作り直す(前の二つはそのまま残す)。
使い方: python3 -I build_voice.py            合成音声(要 open-jtalk, hts-voice-nitech-jp-atr503-m001, ffmpeg, numpy, scipy)
        python3 -I build_voice.py start.wav clear.wav   録音した声に差し替える(同じ響きの加工をする。素のままなら最後に raw と付ける)
声: HTS Voice "NIT ATR503 M001" (c) 名古屋工業大学 国際音声技術研究所ほか、CC BY 3.0。加工して使用。表示は site/README.md と index.html"""
import sys, os, subprocess as sp, tempfile, base64
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
R = 44100; tmp = tempfile.mkdtemp(); here = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(3)
def load(p):
    q = tmp + '/in.wav'; sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-ac', '1', '-ar', str(R), q], check=True); return trim(wavfile.read(q)[1] / 32768)
def trim(x):
    k = np.where(abs(x) > abs(x).max() * .02)[0]; return x[max(0, k[0] - 400):k[-1] + 1500]
def say(t, fm, r, a=.57, jf=1.7, slow=1.):
    p = tmp + '/s.wav'; sp.run(['open_jtalk', '-x', '/var/lib/mecab/dic/open-jtalk/naist-jdic', '-m', '/usr/share/hts-voice/nitech-jp-atr503-m001/nitech_jp_atr503_m001.htsvoice', '-ow', p, '-s', '48000', '-p', '240', '-a', str(a), '-fm', str(fm), '-r', str(r), '-jf', str(jf), '-b', '.25', '-g', '4'], input=t.encode(), check=True)
    if slow != 1: sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-af', f'atempo={slow}', tmp + '/u.wav'], check=True); p = tmp + '/u.wav'
    return load(p)
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=R, output='sos'), x)
def join(ps, gap): return np.concatenate([y for p in ps for y in (p / np.sqrt((p ** 2).mean()) * .1, np.zeros(int(gap * R)))])
def shout(x, wet=1., tail=.7):
    # 小さい所を持ち上げ、軽くひずませて張りを出し、広い所で叫んだような響きを足す
    e = np.sqrt(sosfilt(butter(1, 18, fs=R, output='sos'), x ** 2).clip(1e-7)); x = x / (e + .02) ** .55; x /= abs(x).max(); x = band(x, 110, 9000); x = x + .7 * band(x, 1800, 4200); x = np.tanh(x / abs(x).max() * 2.3)
    n = int(1.0 * R); t = np.arange(n) / R; ir = band(rng.standard_normal(n) * np.exp(-t * 6.5), 250, 5000); ir[:int(.022 * R)] = 0; ir /= np.sqrt((ir ** 2).sum()); x = np.concatenate([x, np.zeros(int(tail * R))])
    y = x + .2 * wet * fftconvolve(x, ir)[:len(x)]; y[int(.13 * R):] += .1 * wet * x[:-int(.13 * R)]; y[-4000:] *= np.linspace(1, 0, 4000); return y / abs(y).max() * .95
def enc(k, y):
    w = f'{tmp}/{k}.wav'; m = f'{tmp}/{k}.mp3'; wavfile.write(w, R, (y * 32767).astype('int16')); sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-b:a', '64k', m], check=True); print(k, round(len(y) / R, 2), '秒', os.path.getsize(m), 'bytes', w); return base64.b64encode(open(m, 'rb').read()).decode()
js = here + '/../js/announce.js'; out = {}
if 'names' in sys.argv:
    import re; out = {k: v for k, v in re.findall(r"(start|clear): '([^']+)'", open(js).read())}
else:
    a = [v for v in sys.argv[1:] if v != 'raw']; pair = [load(p) for p in a] if a else [join([say('討伐', 0, .92), say(w, 1, .82)], .05) for w in ('開始', '完了')]
    for k, x in zip(('start', 'clear'), pair): out[k] = enc(k, x / abs(x).max() * .95 if 'raw' in sys.argv else shout(x))
for i, w in enumerate(('世阿弥', '雪舟', '利休', '芭蕉')): out[f'name{i}'] = enc(f'name{i}', shout(say(w, 2, .5, jf=2.1, slow=.8), .7, .4)) # 選ぶ画面で続けて呼ぶので、響きは短め
open(js, 'w').write("// tools/build_voice.py が作る「討伐開始」「討伐完了」と、猫の名を呼ぶ声(mp3)。声の素材: HTS Voice \"NIT ATR503 M001\"、名古屋工業大学、CC BY 3.0、加工して使用\nconst ANNOUNCE = {" + ', '.join(f"{k}: '{v}'" for k, v in out.items()) + '};\n')
