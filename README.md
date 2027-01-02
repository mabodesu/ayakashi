# 新撰組にゃんず「あやかし討伐」

猫の侍になって、江戸の妖怪を討つドット絵の横スクロールアクション。趣味の作品です。

遊ぶ: https://mabodesu.github.io/ayakashi/

イラスト風の版: https://mabodesu.github.io/ayakashi/illust/ (`illust/` に入っています)

RPG「新撰組にゃんずRPG」四匹それぞれの第一章と、四匹が出会う第二章「闇市の四つ辻」、新撰組を名のる第三章「誠の字」、一話ずつ読む巻物(一本目「からの米俵」): https://mabodesu.github.io/ayakashi/rpg/ (`rpg/` に入っています。絵と音は `illust/js/` のものを読みこみます。物語は `rpg/js/sho1.js` から `sho6.js`(sho5 が第二章、sho6 が第三章)、敵や育ち方の数字は `sho1_data.js` から `sho6_data.js`、技ごとの動きは `waza.js` から `waza6.js`。巻物は、屯所と棚が `tonsho.js`、共通の数字が `maki_data.js`、一本目が `maki1.js`、`maki1_data.js`、`waza7.js`、`e7.js`。題名の画面(表紙)は `hyoshi.js`。全画面の切り替えと、進み具合の引きつぎは `zengamen.js`。新撰組ができる前の、四匹の仕事の衣装は `isho.js`。`rpg/js/` か `illust/js/` を直したら `node rpg/ban.js` を実行してください。確かめは `node --test rpg/test/*.test.js`)

カードゲーム「札合戦」: https://mabodesu.github.io/ayakashi/fuda/ (`fuda/` に入っています。絵と曲は `illust/` のものから書き出した画像と音です。効果音は `fuda/js/sound.js` がその場で鳴らします)

絵、音楽、効果音は、すべて `js/` のコードがその場で描き、鳴らしています。書体の利用条件は `FONT-LICENSE.txt` にあります。

## 声

「討伐開始」「討伐完了」の声は、Open JTalk と、音響モデル HTS Voice "NIT ATR503 M001"(名古屋工業大学、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/))で合成し、響きなどを加工したものです。

猫の「復活にゃあー」「にゃー」の声は、このゲームのために録音した声を加工したものです。
