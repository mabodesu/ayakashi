// 妖怪図鑑。討った妖怪(と、出会った気のいい妖怪)が、絵と言い伝えつきで載る。端末の中に残す。描く所は hd15_zukan.js
// 言い伝えは調べて書いた。がしゃどくろは昭和に本の中で生まれた妖怪なので、昔からの伝承とは書かない
// big: 中ボスとボス。会うまでは姿も出さない。pal: 討たずに、出会うと載る
const ZUKAN = [
  { id: 'kozo', n: '一つ目小僧', y: 'ひとつめこぞう', w: '町の地上、空、地下', t: '関東では、二月八日と十二月八日に山から下りてくるといわれた。家々は目の多い籠を軒先に出して追い払った。人を驚かすが、あまり悪さはしない。' },
  { id: 'karakasa', n: '唐傘お化け', y: 'からかさおばけ', w: '町と川の、いろいろな道', t: '一本足で跳ねる、古い傘の妖怪。出会ったという言い伝えはほとんどなく、絵や、かるた、双六の中で広く知られるようになった。' },
  { id: 'chochin', n: '提灯お化け', y: 'ちょうちんおばけ', w: '町と川の、いろいろな道', t: '破れた提灯が、口をあけて舌を出す。土地の言い伝えは少ないが、葛飾北斎の「お岩さん」のように、提灯に顔が浮かぶ絵が江戸時代に描かれた。' },
  { id: 'zori', n: '化け草履', y: 'ばけぞうり', w: '町の、すべての道', t: '粗末にされた履物が化けたもの。夜の家の中を、「カラリン、コロリン、カンコロリン」と歌いながら走り回るという。' },
  { id: 'tsurube', n: '釣瓶落とし', y: 'つるべおとし', w: '町の地上。大きな木の下', t: '大木の上から急に落ちてきて、下を通る人を驚かしたり、食べたりする。京都の亀岡では、笑いながら「夜業すんだか」と聞き、また木の上へ戻ったという。' },
  { id: 'itsumade', n: '以津真天', y: 'いつまで', w: '町と海の空の道', t: '『太平記』では、病がはやった年の秋、毎夜御所の屋根で「いつまで、いつまで」と鳴いた怪鳥。弓の名人の広有が射落とした。名は後に、絵師の鳥山石燕が鳴き声から付けた。' },
  { id: 'akaname', n: '垢嘗', y: 'あかなめ', w: '町の地下の水路', t: '古い風呂屋や荒れた屋敷にすみ、たまった垢をなめるという。江戸時代の本には「垢ねぶり」という名でも出てくる。風呂はこまめに洗おう。' },
  { id: 'oboro', n: '朧車', y: 'おぼろぐるま', w: '第一幕の中ほど', big: 1, t: '朧月の夜、京の賀茂の大路で車のきしむ音がした。出てみると、大きな顔の付いた牛車がいたという。祭りを見る場所争いに負けた恨みといわれる。' },
  { id: 'gasha', n: 'がしゃどくろ', y: 'がしゃどくろ', w: '第一幕の終わり', big: 1, t: '昔からの言い伝えではなく、昭和四十年代の初めごろに、本の中で生まれた新しい妖怪。その姿には、浮世絵師の歌川国芳が描いた大きな骸骨の絵が影響したといわれる。' },
  { id: 'kappa', n: '河童', y: 'かっぱ', w: '第二幕の川辺と水の中', t: '川や沼にすみ、頭の皿に水をたたえる。相撲ときゅうりが大好き。こちらがお辞儀をすると、お辞儀を返して皿の水をこぼし、力が抜けてしまうという。' },
  { id: 'azuki', n: '小豆洗い', y: 'あずきあらい', w: '第二幕の川辺と雲の道', t: '川のそばで、ショキショキと小豆を洗う音をさせる。「小豆洗おか、人取って食おか」と歌うともいう。音に誘われて近づくと、水に落ちてしまう。' },
  { id: 'nure', n: '濡れ女', y: 'ぬれおんな', w: '第二幕の川辺と水の中', t: '長い髪をぬらした、海辺の妖怪。島根の石見では、赤子を抱いてくれと人に頼む。抱くと石のように重くなり、逃げられなくなるという。' },
  { id: 'funa', n: '船幽霊', y: 'ふなゆうれい', w: '第二幕の川の上', t: '船に近づき、柄杓を貸せと言う。貸すと水をどんどんくみ入れて、船を沈めてしまう。底を抜いた柄杓を渡せば、助かるという。' },
  { id: 'sazae', n: '栄螺鬼', y: 'さざえおに', w: '第二幕の、いろいろな道', t: '年を経た栄螺が、鬼になったもの。絵師の鳥山石燕が天明四年の画集『百器徒然袋』に、波の上に現れた姿を描いた。' },
  { id: 'isonade', n: '磯撫で', y: 'いそなで', w: '第二幕の水の中から', t: '肥前の松浦などの海に出る、鮫に似た大きな魚。体は波の下に隠したまま、針の付いた尾びれで船の上の人を引っかけ、海へ落とすという。' },
  { id: 'kurage', n: '海月の火の玉', y: 'くらげのひのたま', w: '第二幕の水の底', t: '江戸時代の加賀で、夜に飛んできた火の玉を武士が斬ると、赤く透き通った粘るものが顔に付いた。土地の古老は、海月が風に乗ってさまよっているのだろうと話した。' },
  { id: 'ushi', n: '牛鬼', y: 'うしおに', w: '第二幕の中ほど', big: 1, t: '西日本の海辺や淵に出て、人や牛馬を襲う。牛の頭と角を持ち、毒を吐くという。石見では、濡れ女と組んで人をねらうと語られた。' },
  { id: 'umi', n: '海坊主', y: 'うみぼうず', w: '第二幕の終わり', big: 1, t: '静かな海に大きな坊主頭を現すと、海はたちまち荒れる。桶を貸せと言い、貸すと船に水を入れて沈める。底のない桶を渡し、その間に逃げるとよい。' },
  { id: 'tofu', n: '豆腐小僧', y: 'とうふこぞう', w: '町角と川辺', pal: 1, t: '笠をかぶり、盆にのせた豆腐を大事に持って歩く。人を襲わない、気のいい妖怪。古い伝承にはなく、江戸時代の本で人気者になった。' },
  { id: 'gama', n: '大蝦蟇', y: 'おおがま', w: '町と川辺の地上', pal: 1, t: '年を経て大きくなった蝦蟇。越後には、池のほとりの岩に腰かけて釣りをしていたら、その岩が赤い目をあけて、あくびをしたという話がある。' }
];
const Zukan = {
  got: {}, load() { try { this.got = JSON.parse(localStorage.getItem('ayakashi-il-zukan') || '{}') || {}; } catch (e) { this.got = {}; } },
  has(id) { return this.got[id] > 0; }, count() { return ZUKAN.filter(z => this.has(z.id)).length; },
  add(id) { const z = ZUKAN.find(z => z.id === id); if (!z || G.ks || G.stage === 'keiko') return; const first = !this.has(id); this.got[id] = (this.got[id] || 0) + 1; try { localStorage.setItem('ayakashi-il-zukan', JSON.stringify(this.got)); } catch (e) {} if (first) G.zk = { z, t: 0, all: this.count() === ZUKAN.length }; }
};
Zukan.load();
const ZC = { x: 14, y: 27, w: 71.2, h: 39, n: 5, r: 4 }; // 一覧のます目
const zkP = () => ZC.n * ZC.r, zkPage = () => G.zu.i / zkP() | 0, zkMax = () => Math.ceil(ZUKAN.length / zkP());
const zukanPage = d => { const u = G.zu, n = zkMax(); u.i = (zkPage() + d + n) % n * zkP(); u.t = 0; Snd.play('pick'); }; // 一覧の頁をめくる
function zukanOpen() { G.zu = { i: 0, open: false, back: G.state === 'select' ? 'select' : 'title', t: 0, e: null }; G.state = 'zukan'; G.t = 0; Snd.play('pick'); }
function zukanClose() { G.state = G.zu.back; G.t = 0; Snd.play('pick'); }
const zukanGo = d => { const u = G.zu; u.i = (u.i + d + ZUKAN.length) % ZUKAN.length; u.t = 0; Snd.play('pick'); };
function zukanStep(k, hit) {
  const u = G.zu; u.t++; if (hit('bomb')) { if (u.open) { u.open = false; Snd.play('pick'); } else zukanClose(); return; }
  if (hit('right')) zukanGo(1); if (hit('left')) zukanGo(-1); if (!u.open) { if (hit('down')) zukanGo(ZC.n); if (hit('up')) zukanGo(-ZC.n); } else if (hit('up') || hit('down')) zukanGo(hit('up') ? -1 : 1);
  if (G.t > 10 && (hit('start') || hit('fire') || hit('jump'))) { u.open = !u.open; u.t = 0; Snd.play('pick'); }
}
function zukanTap(x, y) {
  const u = G.zu; if (G.t < 15) return; if (y > 188) { if (x < 128) u.open ? zukanGo(-1) : zukanPage(-1); else if (x > 256) u.open ? zukanGo(1) : zukanPage(1); else if (u.open) { u.open = false; Snd.play('pick'); } else zukanClose(); return; }
  if (u.open) return; const c = Math.floor((x - ZC.x) / ZC.w), r = Math.floor((y - ZC.y) / ZC.h); if (c >= 0 && c < ZC.n && r >= 0 && r < ZC.r && zkPage() * zkP() + r * ZC.n + c < ZUKAN.length) { u.i = zkPage() * zkP() + r * ZC.n + c; u.open = true; u.t = 0; Snd.play('pick'); }
}
