// 言葉の切り替え。文はどこでも日本語のまま書き、描く直前(ht と窓の文)に tr() で英語へ替える。足りない文は Lang.miss にたまる。
// 文を足したら、ここの EN か ENR(数や名の入る文)にも足す。看板や旗、題字、俳句の字は絵なので日本語のまま
const EN = {
  // 第八幕と結末、エンドロール
  "月下の決戦": "Moonlit Showdown", "第八幕": "Act 8", "化け猫": "Bakeneko", "油をなめる影": "The Shadow That Licks Oil", "踊る影": "The Dancing Shadow", "とどめは、流れ星で": "Finish it with Shooting Star",
  "見破った": "Found you!", "真の姿": "True Form", "月が沈み、朝が来た。": "The moon set, and morning came.", "大きな影は、小さな年寄り猫に戻っていた。": "The great shadow was a small old cat again.", "さびしくて、油をなめて、いつしか化けたのだという。": "Lonely, it licked lamp oil, and one day it had changed.", "「いっしょに、帰ろう」": "\"Come home with us.\"",
  "妖怪の城に、朝日がさす。": "Sunlight falls on the yokai castle.", "江戸の町に、しずかな朝が戻った。": "A quiet morning has returned to Edo.", "低い": "LOW", "高い": "HIGH", "最終奥義": "Final Special", "流れ星": "Shooting Star",
  "光る「流れ星」のボタンを押せ": "Press the glowing Star button!", "F キーで放て": "Press F to unleash it!", "この先に、だれかいる": "Someone is up ahead", "止まった前足を斬れ": "Strike the paw when it stops", "油に夢中のうちに、顔を斬れ": "Strike the face while it licks oil", "影のあるものが本物": "The real one casts a shadow",
  "火の落ちない所へ": "Move to where no fire falls", "息が切れた。今だ": "It is out of breath. Now!", "タップで先へ": "Tap: next", "Enter で先へ": "Enter: next", "新撰組にゃんず": "Shinsengumi Nyanz", "あやかし討伐": "Ayakashi Hunt",
  "主役": "Starring", "全八幕": "The Eight Acts", "出演の妖怪": "Yokai", "声": "Voice", "名古屋工業大学": "Nagoya Inst. of Technology", "CC BY 3.0 を加工": "CC BY 3.0, modified",
  "文字": "Fonts", "作": "Created by", "利休のパパ": "Rikyu's Papa", "作　利休のパパ": "Created by Rikyu's Papa", "遊んでくれて": "Thank you", "ありがとう": "for playing!",
  "支度中": "Getting ready", "終": "The End", "Enter でタイトルへ": "Enter: title screen", "タップでタイトルへ": "Tap: title screen", "もう一度 Enter で、終わりへ": "Enter again to skip to the end", "もう一度タップで、終わりへ": "Tap again to skip to the end",
  "戦い抜いた侍": "Samurai", "受けた傷": "Hits taken", "流れ星の褒美": "Shooting Star bonus", "エンドロールへ": "End credits", "エンドロール": "Credits",
  // 猫
  '世阿弥': 'Zeami', '雪舟': 'Sesshu', '利休': 'Rikyu', '芭蕉': 'Basho', '剣の舞': 'Sword Dance', '墨の爆': 'Ink Blast', '一服の心': 'Heart of Tea', '旅の足': "Traveler's Feet",
  '刀が強く、遠くまで届く': 'Strong sword with a long reach', '焙烙玉を多く持ち、爆発も大きい': 'Many bombs, and bigger blasts', '体力が多く、打たれ強い': 'Lots of health, very tough', '足が速く、高く跳べる': 'Runs fast and jumps high',
  '乱れ舞': 'Wild Dance', '水墨昇龍': 'Ink Dragon', '茶釜大爆発': 'Kettle Bomb', '一句の嵐': 'Haiku Storm',
  // 場所
  '第一幕': 'Act 1', '第二幕': 'Act 2', '夜の江戸の町': 'Edo by Night', '川と海辺': 'River and Seashore', '稽古': 'Training',
  '大橋': 'The Great Bridge', '月の空': 'Moonlit Sky', '川の底の道': 'Riverbed Path', '芝居町': 'Theater Town', '櫓の空': 'Above the Towers', '奈落': 'Under the Stage', '稲荷の杜': 'Inari Grove', '杉の上': 'Cedar Tops', '狐の穴': 'Fox Burrow', '蔵の町': 'Storehouse Town', '蔵の屋根': 'Storehouse Roofs', '隠し金蔵': 'Hidden Vault', '墓場への道': 'Graveyard Road',
  '水車の里': 'Water Mill Village', '夕焼けの雲': 'Sunset Clouds', '水車の淵': 'Mill Pool', '滝の谷': 'Waterfall Valley', '雷さまの雲': 'Thunder God Clouds', '滝つぼ': 'Plunge Pool', '蛍の沼': 'Firefly Marsh', '天の川': 'Milky Way', '沼の底': 'Marsh Bottom', '舟宿の町': 'Boathouse Town', '虹の橋': 'Rainbow Bridge', '沈み舟の淵': 'Sunken Boat Deep', '入り江の海': 'The Inlet',
  '雲の道': 'Cloud Road', '屋根の空': 'Rooftop Sky', '水の底': 'Underwater', '地下の水路': 'Underground Canal', '空の道': 'Sky Road', '地上へ': 'To the ground', '地下の道': 'Underground', 'ひみつの戸': 'Secret door', 'もどる': 'Back',
  'からくり水車小屋': 'Clockwork Mill', '蛍の庵': 'Firefly Hut', 'ひみつの蔵': 'Secret Storehouse', '月見の茶屋': 'Moon-Viewing Teahouse', '楽屋裏の舞台': 'Backstage', '狐の嫁入りの間': 'Fox Wedding Hall', '竜宮の間': 'Dragon Palace',
  // 第三幕
  '第三幕': 'Act 3', '暁の空': 'Dawn Sky', '江戸の夜空': 'Night over Edo', '雲の海': 'Sea of Clouds', '黒雲の中': 'Inside the Black Cloud', '風の羽、技が強くなった': 'Wind Feather: shots powered up', '風の羽 +1000': 'Wind Feather +1000', '一富士、二鷹、三茄子': 'Fuji, hawk, eggplant: luckiest dream!', '縁起よし': 'What Luck!', '頼政の矢': "Yorimasa's arrow", '頼政の矢が来た': "Yorimasa's arrow is here", '焙烙玉+3': 'Bombs +3', '猫': '猫', '矢': 'Arrow', '技 一段': 'Shot 1', '技 二段': 'Shot 2', '技 三段': 'Shot 3',
  '矢印で、上下左右に飛ぶ': 'Arrow keys: fly in any direction', '左下の丸で、上下左右に飛ぶ': 'Bottom-left pad: fly in any direction', 'Z を押し続けると連射。近い敵と弾は刀で斬る': 'Hold Z to keep firing. Your sword cuts nearby foes and shots', '「攻撃」を押し続けると連射。近い敵と弾は刀で斬る': 'Hold Attack to keep firing. Your sword cuts nearby foes and shots', 'X で宙返り。回っている間は当たらない': 'X: loop. Nothing can hit you while looping', '「跳ぶ」で宙返り。回っている間は当たらない': 'Jump: loop. Nothing can hit you while looping', 'C で焙烙玉。まわりの敵の弾も消す': 'C: bomb. It also clears nearby shots', '玉の絵で焙烙玉。まわりの敵の弾も消す': 'Bomb button: it also clears nearby shots', '緑の羽を取ると、技が強くなる': 'Green feathers power up your shots',
  // 遊んでいる時
  '残り': 'Lives', '手裏剣': 'Shuriken', '火縄銃': 'Musket', '花火筒': 'Firework gun', '進め': 'GO!', '討伐開始': 'Hunt Begins!', '討伐完了': 'Hunt Complete!', '一休み': 'Pause', '無念': 'Defeated', '奥義': 'Special', '大蝦蟇': 'Toad',
  '助けて': 'Help!', 'ありがとにゃ': 'Thank mew!', '町の猫を全員救出': 'All town cats rescued!', '豆腐、いかが': 'Tofu, anyone?', 'まいど': 'Thank you!', '呼び笛': 'Call whistle', '小判50枚、残り+1': '50 coins! +1 life',
  '見事な舞であった': 'A splendid dance.', 'よい絵が描けた': 'That made a fine picture.', 'お粗末さまでした': 'It was nothing, really.', '旅に戻るとしよう': 'My journey calls.', '一服どうぞ、体力+1': 'Have some tea. +1 health',
  '足もとを払え': 'Crouch and hit its feet!', '紅葉豆腐で体力満タン': 'Maple tofu: full health', '奥義の巻物': 'Special scroll', '焙烙玉+5': 'Bombs +5', '体力回復': 'Health restored', '奥義が使える': 'Special ready!', '妖怪がいない': 'No yokai here',
  '暴れ車だ': 'Runaway cart!', '大波が来る': 'Big wave!', '火事だ': 'Fire!', '嵐が来た': 'A Storm!', '水をくれ': 'We need water!', 'え組、参上': 'Fire crew is here!', 'にゃー…': 'Meow...', '復活にゃあー': "I'm back, meow!", '真の姿': 'True Form',
  '乗るゲコ?': 'Hop on, ribbit?', 'ゲコッ、乗ったな': 'Ribbit! Off we go!', 'もう降参ゲコ': 'I give up, ribbit', 'ぱくっ': 'Gulp!', '沼に明かりが戻った': 'The marsh is bright again!', '押すと空へ': 'Hold to fly up', '鈴を鳴らそう': 'Ring the bell', '火をともそう': 'Light the lanterns', 'お地蔵さまが見守る': 'Jizo watches over you',
  '大吉': 'Great luck', '中吉': 'Good luck', '小吉': 'Small luck', '凶': 'Bad luck', '小判がざくざく': 'Coins galore!', '焼き魚': 'Grilled fish', '狐が出た': 'Foxes appear!', '大きいつづら': 'Big basket', '小さいつづら': 'Small basket', '開けられるのは、どちらか1つ': 'You may open only one', 'どちらか1つ': 'Pick only one', 'いつまで': '"How long? How long?"',
  // 画面
  '絵を用意しています': 'Preparing the scenery', 'イラスト風': 'Illustrated', '誰で行く?': 'Choose your cat', 'Enter で はじめる': 'Press Enter to start', 'タップで はじめる': 'Tap to start',
  '← → で猫、↑ ↓ で幕を選び、Enter で決定': '← → cat   ↑ ↓ act   Enter to start', '猫をタップ、もう一度で決定。下の帯で幕を選ぶ': 'Tap a cat, tap again to start. Tap the bar to change act',
  'Enter 続ける': 'Enter: continue', 'タップで続ける': 'Tap to continue', 'Enter その場から続ける(この幕の得点は0に戻る)': 'Enter: continue here (act score returns to 0)', 'タップでその場から続ける(この幕の得点は0に戻る)': 'Tap to continue here (act score returns to 0)', 'C 長押しで選び直す': 'Hold C: change cat', 'キャラクターを選び直す': 'Change cat',
  '倒した妖怪': 'Yokai defeated', '連れ帰った町の猫': 'Town cats brought home', '見つけた招き猫': 'Lucky cats found', '集めた小判': 'Coins collected', 'かかった時間': 'Time', '倒れた回数': 'Falls', 'この幕の得点': 'Act score', 'この幕の新記録': 'New record for this act!',
  'Enter で高得点者の一覧へ': 'Enter: high scores', 'タップで高得点者の一覧へ': 'Tap for high scores', '声 NIT ATR503 M001 名古屋工業大学 CC BY 3.0 を加工': 'Voice: NIT ATR503 M001, Nagoya Inst. of Technology, CC BY 3.0, modified',
  'お地蔵さまが覚えている': 'Jizo Remembers', '途中からの時は、「倒れずに討った」褒美は付かない': 'No "never fell" bonus when you start partway', '幕の始めから': 'From the start of the act', '猫を選び直す': 'Change cat',
  // 高得点者
  '名前を刻もう': 'Enter your name', 'Z 入れる C 消す Enter 決定': 'Z: type  C: delete  Enter: done', 'かな': 'Kana', '゛゜小': '-', '消す': 'Delete', '決定': 'Done', '不倒': 'No falls', '不倒は、一度も倒れずに討った印': '"No falls" marks a clear without falling once', 'なし': 'None', 'ななし': 'No name',
  'LINEで送る': 'Send on LINE', '点を加える': 'Add a score', '次の幕': 'Next act', '戻る': 'Back', 'タイトルへ': 'To title', '前の数え方の点なので、加えられません。新しい版でもう一度討ってもらい、送り直してもらってください。': 'This score uses the old scoring, so it cannot be added. Ask your friend to play the new version and send it again.',
  'コピーしました。LINEなどに貼って送ってください。': 'Copied. Paste it into LINE or another app to send it.', '文を長押しして、コピーしてください。': 'Press and hold the text to copy it.', '下の枠に、LINEで届いた文を貼り付けてください。': 'Paste the message you received into the box below.', '点数が見つかりませんでした。届いた文を、まるごとコピーして貼ってください。': 'No score was found. Copy the whole message and paste it here.', 'この文をLINEで送ってください。': 'Send this message on LINE.',
  'LINEで届いた文をコピーしてから「加える」を押してください。下の枠に貼ってもかまいません。': 'Copy the message you received, then press "Add". You can also paste it into the box below.', 'リンクが途中で切れているようです。LINEの文をまるごとコピーして「加える」を押してください。': 'The link seems to be cut off. Copy the whole message and press "Add".', '開くと、あなたの高得点者の一覧に加わります。': 'Open the link to add this to your high scores.',
  'ホーム画面のアイコンから遊ぶ人は、この文をまるごとコピーして、ゲームの「高得点者」の「点を加える」に貼ってください。': 'If you play from a Home Screen icon, copy this whole message and paste it in the game under "High scores", "Add a score".', 'ホーム画面のアイコンから遊ぶ人は、LINEの文をまるごとコピーして、アイコンから開いたゲームの「高得点者」の「点を加える」に貼ってください。': 'If you play from a Home Screen icon, copy the whole message, open the game from the icon, and paste it under "High scores", "Add a score".',
  // 稽古
  '操作のしかた': 'How to Play', '左下の丸': 'Left circle', '歩く、登る、しゃがむ': 'Walk, climb, crouch', '跳ぶ': 'Jump', '跳ぶ。長く押すと高い': 'Jump. Hold to go higher', '攻撃': 'Attack', '手裏剣。近いと刀': 'Shuriken. Sword up close', '玉の絵': 'Bomb icon', '焙烙玉。爆発する': 'Bomb. It explodes', '必殺技。帯が満ちたら': 'Special move, when full', '右上の印': 'Top right', 'Enter で、動かしながらの稽古へ': 'Enter: try it yourself', 'タップで、動かしながらの稽古へ': 'Tap to try it yourself',
  '稽古おわり': 'Training Complete', '倒れても、その場から何度でもやり直せるにゃ': 'If you fall, you can always continue from there, meow', 'さあ、妖怪を討ちに行くにゃ': "Now let's go hunt some yokai, meow", 'いつでも、また稽古に来るにゃ': 'Come back to train anytime, meow', 'よくできたにゃ': 'Well done, meow!',
  '右へ歩こう': 'Walk to the right', 'を押し続ける': 'Hold it down', '左下の丸に指を置き、右へずらす': 'Put a thumb on the left circle and slide right',
  '木箱に跳び乗ろう': 'Jump onto the crate', 'で跳ぶ。長く押すと高く跳ぶ': 'to jump. Hold to jump higher', '「跳ぶ」を押す。長く押すと高く跳ぶ': 'Press Jump. Hold it to jump higher', '木箱から下りよう': 'Drop down from the crate', 'を同時に押す。屋根でも同じ': 'together. Works on roofs too', '丸を下へ倒したまま「跳ぶ」を押す': 'Hold the circle down and press Jump',
  '離れた的を攻撃しよう': 'Hit the far target', 'で手裏剣を投げる。押し続けてもよい': 'to throw shuriken. You can hold it', '「攻撃」で手裏剣を投げる。押し続けてもよい': 'Press Attack to throw shuriken. You can hold it', '近づいて、刀で斬ろう': 'Get close and use your sword', 'は、相手が近いと刀になる': 'becomes a sword slash up close', '相手が近いと、同じ「攻撃」が刀になる': 'Up close, Attack becomes a sword slash',
  '真上の凧をねらおう': 'Hit the kite above you', 'を同時に押すと、真上に投げる': 'together to throw straight up', '丸を上へ倒したまま「攻撃」を押す': 'Hold the circle up and press Attack', 'しゃがんで、まりをよけよう': 'Crouch under the ball', 'を押している間、しゃがむ': 'Hold it to stay crouched', '丸を下へ倒している間、しゃがむ': 'Hold the circle down to stay crouched',
  'かたい的は、焙烙玉でこわそう': 'Break hard targets with a bomb', 'で、少し離れて玉を投げる': 'to throw a bomb from a distance', '少し離れて、丸い玉の絵のボタンを押す': 'Step back and press the round bomb button', '捕まった町の猫を助けよう': 'Free the captured town cat', 'で檻をこわす。助けると品物をくれる': 'to break the cage and get a gift', '「攻撃」で檻をこわす。お礼がもらえる': 'Attack the cage. The cat gives you a gift',
  '蔦を登ろう': 'Climb the vine', 'を、蔦の前で押し続ける': 'Hold it in front of the vine', '蔦の前で、丸を上へ倒し続ける': 'At the vine, keep holding the circle up', '奥義で、妖怪をまとめて討とう': 'Clear all the yokai with your Special', 'で使う。妖怪を倒すと、帯がたまる': 'to use it. Defeat yokai to charge it', '「奥義」を押す。帯は倒すとたまる': 'Press Special. Defeating yokai charges it',
  // 図鑑の画面
  '妖怪図鑑': 'Yokai Book', '百鬼、ことごとく記す': 'Every yokai recorded', '矢印で選び、Zで開く。Cで戻る': 'Arrows: choose   Z: open   C: back', 'まだ見ぬ妖怪': 'Not yet met', '？？？': '???', 'どこかで会えるはず。気のいい妖怪なので、斬らずに近づいてみよう。': 'You should meet this one somewhere. It is friendly, so walk up to it without attacking.', '討つと、ここに絵と言い伝えが載る。空の道や地下の道にも、足をのばしてみよう。': 'Defeat it to see its picture and legend here. Try the sky roads and the underground roads too.',
  '前の頁': 'Previous', '一覧へ': 'List', '次の頁': 'Next', '← → で頁をめくる。Zで一覧へ、Cで戻る': '← → turn pages   Z: list   C: back', '図鑑が、すべてそろった': 'The Yokai Book is complete!',
  // 第四幕
  '綱の間': 'Rope Room', '荷の間': 'Crate Room', '目の間': 'Room of Eyes', '月の間': 'Moon Room', '返しの間': 'Turning Walls', '茶の間': 'Tea Room', '枕の間': 'Pillow Room', '歯車の間': 'Gear Room', 'からくり屋敷': 'Trick Mansion', '第四幕': 'Act 4', '奥座敷': 'Inner Hall', '掛け軸の絵の順に、綱を引こう': 'Pull the ropes in the order shown on the scroll', '順番が違う': 'Wrong order', '箱を押して、2つの石の床に1つずつのせよう': 'Push one crate onto each of the two stone plates', '猫では軽すぎる': 'A cat is too light', '障子の目が開いている間は、動かないで': 'Do not move while the eyes are open', '見つかった': 'You were seen', '鏡を打って回し、月の光を奥の玉へ届けよう': 'Hit the mirrors to turn them. Send the moonlight to the far orb', '同じ絵の壁どうしが、つながっている。壁の前で上を押そう': 'Walls with the same picture are linked. Stand at one and press up', '人形を打つと、止まったり動いたり。2体とも光る床で止めよう': 'Hit a doll to stop or start it. Stop both on their glowing mats', '枕返しが隠れた布団を、目で追って打とう': 'Watch where the imp hides, then hit that futon', '見やぶった': 'Found it!', 'はずれ': 'Wrong one', '回る板に乗って上へ。鐘を打つと、しばらく戸が開く': 'Ride the planks up. Hit the gong to open the door for a while', '戸が閉まった': 'The door closed', '見事、一度で解いた': 'Solved first try!', 'からくりが解けた': 'Puzzle solved!', '落ちた。もう一度': 'You fell. Try again', 'つぎは、ここだよ': 'This one is next', 'はじめから': 'Start over', 'にせもの': 'A fake!', '今だ': 'Now!', '同じ絵の綱を引いて、おもりを落とそう': 'Pull the rope with the same picture to drop a weight', '湯気の立つ茶わんが、本物のしるし': 'The real one has steam rising from the tea', '動くな': 'Don\'t move', '目が開くぞ': 'Eyes opening', 'どれだ': 'Which one?', 'やり直し': 'Reset',
  // 窓とボタン
  '音を出す': 'Sound on', '音を消す': 'Sound off', '音楽を消す': 'Music off', '音楽を出す': 'Music on', '全画面': 'Full screen', '元に戻す': 'Exit full screen',
  "針の畳は、引っこんだ間に渡る": "Cross while the needles are down", "天井の槍は、上がった順に追いかける": "Follow the spears as they lift", "低い矢は跳び、高い矢はしゃがむ": "Jump low arrows, duck high ones", "大鎌が通りすぎたら、くぐる": "Slip past behind the scythe", "転がる大まりは、跳びこえる": "Jump over the rolling ball", "獅子の火は、しゃがんでよける": "Duck under the lion's fire", "火の車は、腕の後ろについて抜ける": "Follow behind an arm of the fire wheel", "天井が落ちる前に、青い灯のくぼみへ": "Reach a blue-lit nook before it falls", "大火車だ、前へ走れ": "The great fire wheel! Run!", "落ちた手を斬って、からくりをこわせ": "Slash the hand when it lands", "誘いに乗るか、通りすぎるか。影をよく見て": "Accept, or walk on? Look at the shadow", "にせの姿が映る鏡を、見破って斬れ": "Find the false mirror and slash it", "べつの猫が映る鏡が、ひとつある": "One mirror shows another cat", "向きが逆の鏡が、ひとつある": "One reflection faces the wrong way", "跳んだり、しゃがんだりして、くらべよう": "Jump and duck, then compare", "動きが少し遅れる鏡を、さがそう": "One reflection moves a little late", "これは、まことの姿": "This one is true", "お茶でも、いかが？": "Some tea, perhaps?", "ごちそうが、ありますよ": "A feast is waiting", "舞を、見ていきませんか？": "Care to watch a dance?", "ひと休み、なさいませ": "Rest here a while", "▲ 上で、誘いに乗る": "\u25b2 Up: accept", "かかったね": "Gotcha!", "ごゆっくり": "Enjoy!", "攻撃を連打": "Mash attack!", "大火車": "Great Fire Wheel", "大からくり": "Giant Automaton", "鏡の部屋": "Hall of Mirrors", '第七幕': 'Act 7', '不夜の妖楼': 'Palace of No Night', '朱格子の大広間': 'Red Lattice Hall', '金襖の回廊': 'Golden Door Hall', '吹き抜けの大階段': 'Grand Staircase', '万灯の間': 'Room of 10,000 Lights', '天守の大宴席': 'Banquet at the Top', '攻撃を連打して振りほどけ': 'Mash ATTACK to break free!', '左右か攻撃を連打して振りほどけ': 'Mash LEFT / RIGHT or ATTACK to break free!', '左右から来る妖怪を斬って、階段を上へ': 'Yokai come from both sides. Climb the stairs!', '高い音はしゃがみ、低い音は跳ぶ': 'High note: crouch. Low note: jump.', '閉まった襖は、斬って破れる': 'Cut through the closed doors', '灯籠の真下で止まらないように': "Don't stop under the big lanterns", '酒を飲んでいる間が隙だ': 'Attack while it is drinking!', '高い火': 'High fire', '高': 'High', '低': 'Low', '振りほどいた回数': 'Broke free',
  '第六幕': 'Act 6', '鉄球の妖怪城': 'Castle of Iron Balls', '石垣': 'Stone Wall', '白壁': 'White Wall', '嵐の大屋根': 'Stormy Roofs', '黒壁の大天守': 'Black Keep', '天守の上': 'Top of the Keep', '見事': 'Nice!', '打ち返した': 'Sent back!', '不動の術': 'Art of Stillness', '鉄球を打ち返そう': 'Knock the balls back', '打ち出の小槌、無敵': 'Lucky Mallet! Invincible!', '鉄球は壊せない。跳べ': "Can't break it. Jump!", '宝': '宝', '屋根': 'Roof', '黒壁': 'Keep', '頂': 'Top', '突風 →': 'Gust →', '← 突風': '← Gust', '鉄球は武器では壊せない。跳んでよけよう': "Weapons can't break iron balls. Jump!", '梯子の前で上を押すと、登れる': 'Press up at a ladder to climb', '打ち出の小槌を取ると、しばらく無敵': 'The Lucky Mallet makes you invincible', 'つり台に乗ると、上の段へ行ける': 'Ride the hanging lift to go up', '突風の間は、しゃがむと流されない': 'Crouch so the gust cannot push you', 'ひびの入った板は、乗るとくずれる': 'Cracked boards fall when stepped on', '小槌を取って、鉄球を打ち返そう': 'Take the mallet and knock balls back', '跳び越えた鉄球': 'Balls jumped', '砕いた鉄球': 'Balls smashed',
  '第五幕': 'Act 5', '夏祭りの太鼓合戦': 'Festival Drum Battle', '祭りの参道': 'Festival Road', '踊りやぐら': 'Dance Tower', '太鼓合戦': 'Drum Battle', 'お囃子の加護': 'Festival Blessing', 'お見事': 'Splendid!', '良': 'Great', '可': 'OK', '不可': 'Miss', '体力+1': 'Health +1', 'もう一番': 'One More Round', '斬': 'Cut', '跳': 'Jump', '連打': 'Mash!', '拍子': 'combo', 'お囃子を用意しています': 'Tuning the instruments', 'ばち': 'Sticks', '続いた拍子': 'Longest combo',
  '輪に重なった時に、赤は攻撃、青は跳ぶ': 'When it meets the ring: red = attack, blue = jump', '「跳」と「斬」の輪をたたいても打てる': 'You can also tap the two rings on screen', '茶釜が来たら、攻撃を連打': 'A kettle! Tap attack as fast as you can', '焙烙玉のボタンは助けのばち。どちらの色も打てる': 'The bomb button is a spare stick. It hits either color', '猫又のお手本を見て、次に同じ拍子で打とう': 'Watch the dancer, then play the same beat', '一度も外さず、見事 +3000': 'Not a single miss! +3000', '体力が満タンに戻った': 'Health fully restored', 'Z で次へ': 'Z to continue', 'タップで次へ': 'Tap to continue',
  '音合わせ': 'Sound Check', '↑ 音合わせ': '↑ Sound Check', '音のずれを合わせる': 'Fix sound delay', '合いました': 'All set!', '太鼓が聞こえた時に、攻撃を押そう': 'Press attack each time you hear the drum', 'もう一度、太鼓が聞こえた時に攻撃を押そう': 'Once more: press attack when you hear the drum', '跳ぶを押すと、とばして始める(音を消して遊ぶ時など)': 'Press jump to skip (for playing without sound)'
};
// 妖怪: 日本語の名: [英語の名, かな, 意味, 出る所, 英語の出る所, 言い伝え]
const ENY = {
  '一つ目小僧': ['Hitotsume-kozo', 'ひとつめこぞう', 'One-eyed boy', '町の地上、空、地下', 'Town: ground, sky and underground', 'In eastern Japan it was said to come down from the mountains on the 8th of the 2nd and 12th months. People hung baskets, full of "eyes", from their eaves to scare it off. It startles people but does little harm.'],
  '唐傘お化け': ['Karakasa', 'からかさおばけ', 'Umbrella ghost', '町と川の、いろいろな道', 'Many roads in town and by the river', 'An old umbrella that hops on one leg. There are almost no tales of anyone meeting one. It became famous through pictures, playing cards and board games.'],
  '提灯お化け': ['Chochin-obake', 'ちょうちんおばけ', 'Paper lantern ghost', '', '', 'A torn paper lantern that opens its mouth and sticks out its tongue. Local tales are few, but in the Edo period artists drew faces in lanterns, as in Hokusai\'s "Oiwa-san".'],
  '化け草履': ['Bake-zori', 'ばけぞうり', 'Haunted sandal', '町の、すべての道', 'Every road in town', 'Footwear that was treated badly and turned into a yokai. At night it runs around the house singing "kararin, kororin, kankororin".'],
  '釣瓶落とし': ['Tsurube-otoshi', 'つるべおとし', 'Dropping head', '町の地上。大きな木の下', 'Town, under big trees', 'It drops suddenly from a tall tree to scare, or eat, people passing below. In Kameoka, Kyoto, it laughs, asks "Is your night work done?" and goes back up the tree.'],
  '以津真天': ['Itsumade', '', '"Until when?" bird', '町と海の空の道', 'Sky roads of the town and sea', 'In the Taiheiki, during a plague year, a strange bird cried "itsumade, itsumade" (until when?) over the palace every night until the archer Hiroari shot it down. The artist Toriyama Sekien later named it after its cry.'],
  '垢嘗': ['Akaname', 'あかなめ', 'Filth licker', '町の地下の水路', 'Canals under the town', 'It lives in old bathhouses and run-down homes and licks up the grime. Edo-period books also call it "akaneburi". Better keep your bath clean.'],
  '朧車': ['Oboroguruma', 'おぼろぐるま', 'Hazy-moon ox cart', '第一幕の中ほど', 'Middle of Act 1', 'On a hazy moonlit night in Kyoto, a cart was heard creaking along the road at Kamo. Outside stood an ox cart with a huge face. It is said to be the grudge of those who lost the fight for a good place to watch the festival.'],
  'がしゃどくろ': ['Gashadokuro', '', 'Giant skeleton', '第一幕の終わり', 'End of Act 1', 'Not an old legend, but a new yokai born in books around the late 1960s. Its look is said to come from the giant skeleton drawn by the ukiyo-e artist Utagawa Kuniyoshi.'],
  '河童': ['Kappa', 'かっぱ', 'River imp', '第二幕の川辺と水の中', 'Act 2, riverside and in the water', 'It lives in rivers and ponds and carries water in the dish on its head. It loves sumo and cucumbers. If you bow, it bows back, spills the water and loses its strength.'],
  '小豆洗い': ['Azuki-arai', 'あずきあらい', 'Bean washer', '第二幕の川辺と雲の道', 'Act 2, riverside and cloud road', 'By the river it makes the sound of washing azuki beans. Some say it sings "Shall I wash my beans, or catch a person to eat?" Those who follow the sound fall into the water.'],
  '濡れ女': ['Nure-onna', 'ぬれおんな', 'Wet woman', '', '', 'A yokai of the seashore with long wet hair. In Iwami, Shimane, she asks people to hold her baby. It becomes as heavy as stone and they cannot run away.'],
  '船幽霊': ['Funayurei', 'ふなゆうれい', 'Ship ghost', '第二幕の川の上', 'Act 2, on the river', 'It comes up to boats and asks to borrow a ladle, then pours in water until the boat sinks. Hand it a ladle with no bottom and you will be saved.'],
  '栄螺鬼': ['Sazae-oni', 'さざえおに', 'Turban shell demon', '第二幕の、いろいろな道', 'Many roads in Act 2', 'An old turban shell that became a demon. Toriyama Sekien drew one rising above the waves in his picture book of 1784.'],
  '磯撫で': ['Isonade', 'いそなで', 'Shore stroker', '第二幕の水の中から', 'Act 2, out of the water', 'A great shark-like fish of the seas around Matsura in old Hizen. It keeps its body under the waves and hooks people off boats with its barbed tail.'],
  '海月の火の玉': ['Kurage no Hinotama', 'くらげのひのたま', 'Jellyfish fireball', '第二幕の水の底', 'Act 2, underwater', 'In Kaga in the Edo period, a samurai cut a fireball flying at night, and something clear, red and sticky covered his face. An elder said it must have been a jellyfish drifting on the wind.'],
  '牛鬼': ['Ushi-oni', 'うしおに', 'Ox demon', '第二幕の中ほど', 'Middle of Act 2', 'It appears on beaches and in deep pools in western Japan and attacks people and cattle. It has the head and horns of an ox and breathes poison. In Iwami it is said to hunt together with the nure-onna.'],
  '海坊主': ['Umibozu', 'うみぼうず', 'Sea monk', '第二幕の終わり', 'End of Act 2', 'When its huge bald head rises from a calm sea, a storm follows at once. It asks for a bucket and sinks the ship with water. Give it a bucket with no bottom, and escape while it is busy.'],
  '豆腐小僧': ['Tofu-kozo', 'とうふこぞう', 'Tofu boy', '町角と川辺', 'Street corners and riverside', 'It wears a bamboo hat and carefully carries tofu on a tray. A friendly yokai that attacks no one. It is not from old folklore, but became popular in Edo-period books.'],
  '大蝦蟇': ['Ogama', 'おおがま', 'Giant toad', '町と川辺の地上', 'Town and riverside, on the ground', 'A toad grown huge with age. In Echigo a man sat fishing on a rock by a pond, until the rock opened its red eyes and yawned.'],
  'ろくろ首': ['Rokurokubi', 'ろくろくび', 'Long-necked woman', '芝居町の地上、空、奈落', 'Theater Town, every road', 'While she sleeps, her neck stretches longer and longer. Many Edo-period essays tell of it, and in 1810 a man with a long neck is said to have appeared in an Edo sideshow.'],
  '化け狐': ['Bake-gitsune', 'ばけぎつね', 'Shape-shifting fox', '稲荷の杜の、すべての道', 'Inari Grove, every road', 'On New Year\'s Eve the foxes of eastern Japan were said to gather under a tree in Oji, dress up, and visit the Inari shrine. Utagawa Hiroshige drew the line of their fox fires.'],
  '一反木綿': ['Ittan-momen', 'いったんもめん', 'Flying cotton cloth', '大橋から先の空', 'Skies past the Great Bridge', 'A tale from Kimotsuki, Kagoshima. At dusk a white cloth comes fluttering and wraps around your neck. In one story it vanished when cut with a sword, leaving blood on the hand.'],
  '塗壁': ['Nurikabe', 'ぬりかべ', 'Plaster wall', '蔵の町の、すべての道', 'Storehouse Town, every road', 'On the coast of Onga, Fukuoka, the night road ahead suddenly becomes a wall. Hitting the top does nothing, but sweep a stick along the bottom and it disappears.'],
  '川獺': ['Kawauso', 'かわうそ', 'River otter', '水車の里、蛍の沼、舟宿の町', 'Mill Village, Firefly Marsh, Boathouse Town', 'An old otter can take human form. In Nanao, Noto, it puts out lanterns on night roads and challenges people to sumo. Toriyama Sekien drew it walking upright in a hat and kimono.'],
  '化け蟹': ['Bakegani', 'ばけがに', 'Monster crab', '水車の里から先の地上と水の底', 'Past Mill Village, ground and underwater', 'At Chogenji temple in Yamanashi, a traveling monk asked "Two legs, eight legs, walks sideways, eyes to heaven: what is it?" and attacked those who could not answer. He was a giant crab.'],
  '砂かけ婆': ['Sunakake-baba', 'すなかけばばあ', 'Sand-throwing hag', '水車の里、滝の谷、舟宿の町', 'Mill Village, Falls, Boathouse Town', 'In Nara and nearby, she sprinkles sand on people who pass lonely woods or the shade of a shrine. It is said that nobody has ever seen her.'],
  '輪入道': ['Wanyudo', 'わにゅうどう', 'Wheel priest', '滝の谷と舟宿の町、雲の道', 'Waterfall Valley, Boathouse Town, clouds', 'A burning wheel with a huge face in the middle. In Toriyama Sekien\'s picture, a paper on your door reading "This is the village of Shobo" keeps it away.'],
  '野衾': ['Nobusuma', 'のぶすま', 'Flying quilt', '第三幕の空', 'The sky in Act 3', 'It lives in the mountains and puts out the lights of night travelers. In Tokyo, it was said to fly at people and cover their eyes and mouths. Toriyama Sekien wrote that it is really a giant flying squirrel.'],
  'ふらり火': ['Furaribi', 'ふらりび', 'Aimless fire', '第三幕の空', 'The sky in Act 3', 'A bird yokai wrapped in flames. Edo-period picture scrolls give it a face like a dog. No text explains it, so little is known. Some say it is a soul that never had a memorial service.'],
  '烏天狗': ['Karasu-tengu', 'からすてんぐ', 'Crow tengu', '第三幕の空', 'The sky in Act 3', 'A tengu dressed as a mountain monk, with the beak and wings of a crow. It flies freely and is a master of the sword. A famous tale says it taught young Ushiwakamaru on Mount Kurama in Kyoto.'],
  '鎌鼬': ['Kamaitachi', 'かまいたち', 'Sickle weasel', '第三幕の空のつむじ風', 'Whirlwinds in Act 3', 'It rides a whirlwind and cuts people. In Hida, it is said to be three gods: the first trips you, the second cuts you, and the third puts on medicine, so there is no blood and no pain.'],
  '雷獣': ['Raiju', 'らいじゅう', 'Thunder beast', '第三幕の雲の上', 'On the clouds in Act 3', 'A beast that falls from the sky with lightning. It is often described as like a puppy or a tanuki, with sharp claws. The painter Tani Buncho said that it loves corn.'],
  '火車': ['Kasha', 'かしゃ', 'Fire cart', '第三幕の中ほど', 'Middle of Act 3', 'It comes to funerals with black clouds and a storm, and carries off the bodies of people who did wrong. Some say an old cat turns into one. Some villages held two funerals to fool it.'],
  '鵺': ['Nue', 'ぬえ', 'Night chimera', '第三幕の終わり', 'End of Act 3', 'In the Tale of the Heike, it came each night with a black cloud and tormented the emperor. The archer Minamoto no Yorimasa shot it down. It had a monkey head, a tanuki body, a snake tail and tiger legs.'],
  '目目連': ['Mokumokuren', 'もくもくれん', 'Paper-screen eyes', '第四幕の目の間', 'Room of Eyes in Act 4', 'Countless eyes appear on the paper screens of a ruined house. The artist Toriyama Sekien is said to have made it up. In one story, a stingy merchant peels off the eyes and sells them to an eye doctor. Mend the holes in the paper and it goes away.'],
  '家鳴': ['Yanari', 'やなり', 'House rattlers', '第四幕の廊下', 'Corridors in Act 4', 'A house that creaks and shakes when no one touches it. Toriyama Sekien drew it as little demons shaking the house. In a tale of a haunted house in Tajima, a dagger thrust into the mat stopped the shaking at once.'],
  '天井嘗': ['Tenjo-name', 'てんじょうなめ', 'Ceiling licker', '第四幕の天井', 'Ceilings in Act 4', 'It licks dust and dirt off high ceilings with its long tongue. Stains on the ceiling are a sign that it has been there. In one story, people at Tatebayashi Castle caught one and made it clean the ceilings.'],
  '座敷童': ['Zashiki-warashi', 'ざしきわらし', 'Parlor child', '第四幕で迷った時', 'When you are stuck in Act 4', 'A red-faced child who lives in old houses in northeast Japan. It loves pranks and leaves small footprints in the ash. A house does well while it stays, and declines when it leaves. Here it gives lost cats a hint.'],
  '枕返し': ['Makura-gaeshi', 'まくらがえし', 'Pillow flipper', '第四幕の枕の間', 'Pillow Room in Act 4', 'It turns over or moves your pillow while you sleep. In a tale from Wakayama, woodcutters felled a great cypress, and that night the spirit of the tree turned their pillows.'],
  'ぬらりひょん': ['Nurarihyon', 'ぬらりひょん', 'Slippery old man', '第四幕の終わり', 'End of Act 4', 'An old man with a long head, drawn in Edo-period scrolls and in a book by Sekien. They explain little, so no one knows what it is. The idea that it walks into houses and leads all yokai spread only in the Showa era.'],
  '鉄鼠': ['Tesso', 'てっそ', 'Iron rat', '第六幕の城壁', 'Castle walls in Act 6', "The grudge of Raigo, a monk of Miidera, turned into rats. The Taiheiki tells of 84,000 rats with bodies of stone and teeth of metal that climbed Mount Hiei and chewed up sutras and statues. The artist Toriyama Sekien gave it this name."],
  '鬼火': ['Onibi', 'おにび', 'Demon fire', '第六幕の足場', 'Walkways in Act 6', 'A strange fire that drifts in the air. The Wakan Sansai Zue describes a blue light like a torch that scatters and gathers again, and draws the spirit out of people who come near.'],
  '朱の盤': ['Shu-no-Ban', 'しゅのばん', 'Red face', '第六幕の窓', 'Windows in Act 6', 'A bright red face seen at the Suwa shrine in Aizu: hair like needles, eyes like stars, a mouth split to the ears. A young samurai asked a stranger what it looked like. "Like this?" said the stranger, and changed his face.'],
  '長壁姫': ['Osakabe-hime', 'おさかべひめ', 'Lady of the keep', '第六幕の終わり', 'End of Act 6', 'A lady said to live at the very top of Himeji Castle. Some call her the god of the hill from before the castle was built. She appears in noble robes, and in one tale her anger turns her into a giant demon god. Others say she is an old fox.'],
  '小袖の手': ['Kosode-no-Te', 'こそでのて', 'Hands in a kimono', '第七幕の広間', 'Halls in Act 7', "Pale hands reach out of a kimono whose owner has died. Toriyama Sekien drew it. In one tale from Kyoto, a man bought his daughter a used kimono and white hands came out of it. When he gave it to a temple for prayers, she got well."],
  '天邪鬼': ['Amanojaku', 'あまのじゃく', 'Contrary imp', '第七幕の各階', 'Every floor in Act 7', "A little demon that reads minds and does the opposite of everything. In the folk tale of Princess Melon it sneaks into the house and takes her shape. The small demons under the feet of temple guardians go by this name too."],
  '屏風のぞき': ['Byobu-nozoki', 'びょうぶのぞき', 'Screen peeker', '第七幕の屏風のかげ', 'Behind screens in Act 7', 'It peeps at people from behind a folding screen. Toriyama Sekien drew it. No screen is too tall for it to look over.'],
  '三味長老': ['Shami-choro', 'しゃみちょうろう', 'Old shamisen', '第七幕の一の階', 'Floor 1 of Act 7', 'A shamisen once played by a master that turned into a yokai with age. Toriyama Sekien drew it. The name plays on a proverb: no novice becomes an elder without years of training.'],
  '面霊気': ['Menreiki', 'めんれいき', 'Spirit of masks', '第七幕の二の階', 'Floor 2 of Act 7', 'A spirit born from old masks, said to be linked to masks used by Hata no Kawakatsu in the days of Prince Shotoku. Toriyama Sekien drew it. It changes between angry, sad and laughing faces.'],
  '絡新婦': ['Jorogumo', 'じょろうぐも', 'Spider lady', '第七幕の三の階', 'Floor 3 of Act 7', 'A huge spider that turns into a beautiful woman. At Joren Falls in Izu it tied a thread to the foot of a resting man. He moved the thread to a tree stump, and the stump was pulled into the falls, roots and all.'],
  '茨木童子': ['Ibaraki-doji', 'いばらきどうじ', 'One-armed demon', '第七幕の四の階', 'Floor 4 of Act 7', 'A demon said to be the right hand of Shuten-doji. The samurai Watanabe no Tsuna cut off its arm in Kyoto. It came to his house dressed as his aunt, took the arm back and flew away.'],
  '酒呑童子': ['Shuten-doji', 'しゅてんどうじ', 'Demon chief', '第七幕の終わり', 'End of Act 7', "The chief of the demons on Mount Oe. Minamoto no Raiko and five others came dressed as mountain monks and gave him sake from the gods. It is said that even after he was beheaded, his head still bit at Raiko's helmet."],
  '化け猫': ['Bakeneko', 'ばけねこ', 'Changing cat', '第八幕の月の下', 'Under the moon of Act 8', "An old cat that has gained strange powers. People said that when it licked lamp oil, its huge shadow fell on the paper doors. Tales of cats dancing in hand towels remain in many places. In the essay collection Mimibukuro, a cat says that any cat that lives ten years can talk."],
  '豆狸': ['Mame-danuki', 'まめだぬき', 'Little tanuki', '第五幕の参道と太鼓合戦', 'Road and Drum Battle in Act 5', 'A small tanuki known in western Japan. It was said to spread its own skin as wide as a large room and invite people in to trick them. At the sake breweries of Nada, people said good sake needs one living in the storehouse.'],
  '分福茶釜': ['Bunbuku Chagama', 'ぶんぶくちゃがま', 'Lucky tea kettle', '第五幕の連打の所', 'Mashing parts of Act 5', 'A kettle kept at Morinji Temple in Tatebayashi. The old priest Shukaku brought it, and its hot water never ran out. He was really a very old tanuki. In the folk tale, the kettle grows legs and walks a tightrope.'],
  '猫又': ['Nekomata', 'ねこまた', 'Fork-tailed cat', '第五幕の踊りやぐら', 'Dance Tower in Act 5', 'An old cat whose tail has split in two. At the post town of Totsuka, a soy sauce shop cat named Tora put on a hand towel at night and taught other cats to dance. The place is still called Odoriba, the dancing place.'],
  '隠神刑部': ['Inugami Gyobu', 'いぬがみぎょうぶ', 'Tanuki chief', '第五幕の終わり', 'End of Act 5', 'Chief of the 808 tanuki who guarded Matsuyama Castle. In the storytellers\' version he joined a plot in the ruling house, lost to Ino Budayu, who held a staff from the god of Usa, and was sealed in a cave on Mt. Kuma.']
};
Object.assign(EN, {
  "江戸の町では、猫たちがのんびり暮らしていた。": "The cats of Edo lived a slow and happy life.",
  "ある夜、黒い雲がおりてきて、猫をさらっていった。": "One night a black cloud came down and carried the cats away.",
  "そこへ、町じゅうの妖怪が起きだした。": "Then yokai woke up all over town.",
  "新撰組にゃんず、出陣。仲間を取りもどせ。": "Shinsengumi Nyanz, move out! Bring our friends home.",
  "町の妖怪は、だれかに呼ばれて来たのだという。": "The yokai in town say that someone called them here.",
  "猫をのせた黒い雲は、川下へ流れていった。": "The black cloud drifted down the river with the cats.",
  "岸に、子猫の鈴がひとつ落ちていた。": "On the bank lay a kitten's little bell.",
  "鈴をひろい、川と海辺へ。": "They picked it up and set off for the river and the sea.",
  "黒い雲は海をこえ、暁の空へのぼっていく。": "The black cloud crossed the sea and rose into the dawn sky.",
  "走っても、もう追いつけない。": "Running, they could never catch it.",
  "その時、一羽の大きな鷹が舞いおりた。": "Just then, a great hawk swooped down.",
  "「のれ」と鳴いた気がした。空へ。": "Its cry seemed to say, \"Get on.\" Into the sky!",
  "黒い雲は、山おくの古い屋敷に消えた。": "The black cloud vanished into an old mansion deep in the hills.",
  "人の気配はない。なのに、歯車が回っている。": "No one was home, yet gears were turning.",
  "屋敷が丸ごと、大きなからくりになっていた。": "The whole mansion was one giant machine.",
  "仕掛けを解いて、奥へ進め。": "Solve its tricks and press on.",
  "屋敷をぬけると、森から祭りばやしが聞こえた。": "Past the mansion, festival music came from the woods.",
  "妖怪たちの、夏祭りだった。": "It was the summer festival of the yokai.",
  "「太鼓で勝てば、城への道を教えよう」": "\"Beat us on the drums, and we will show you the way to the castle.\"",
  "ばちを取れ。いざ、一番勝負。": "Take up the drumsticks. Time for a match!",
  "教わった道の先に、妖怪の城が立っていた。": "At the end of that road stood the castle of the yokai.",
  "さらわれた猫は、あの城の上にいる。": "The stolen cats were at the top.",
  "門は閉ざされ、上から鉄の球が落ちてくる。": "The gate was shut, and iron balls came crashing down.",
  "それなら、城壁を登るまでだ。": "Then there is only one way: climb the wall.",
  "城の上には、夜の明けない楼があった。": "On top of the castle stood a palace where night never ends.",
  "明かりと歌で、いつまでもにぎやかだ。": "Lights and songs kept it lively forever.",
  "城のあるじは、ひとりの夜がこわいのだという。": "They say its master is afraid of being alone at night.",
  "仲間を迎えに、上の階へ。": "Up the stairs, to bring our friends home.",
  "明かりが消え、歌もやんだ。": "The lights went out, and the songs stopped.",
  "さらわれた猫は、みんな無事だった。": "The stolen cats were all safe.",
  "「あの方は、ずっと泣いているのです」": "\"Our master never stops crying,\" they said.",
  "月の大屋根へ。この長い夜を、終わらせに。": "To the moonlit roof, to end this long night.",
  "タップで次へ": "Tap for next",
  "Z で次へ": "Z for next",
  "とばす": "Skip",
  "とばす (C)": "Skip (C)"
});
Object.assign(EN, {
  "裏の幕": "Secret Act",
  "薩長の飼い猫": "The Satcho Cats",
  "薩長同盟の飼い猫": "Cats of the Satcho Alliance",
  "夜桜の橋": "Cherry Night Bridge",
  "萩の策": "Hagi's Schemes",
  "同盟の本気": "The Alliance in Earnest",
  "打ち返した玉": "Balls hit back",
  "薩摩の猫、桜島": "Sakurajima, Satsuma cat",
  "長州の猫、萩": "Hagi, Choshu cat",
  "同盟奥義": "Alliance Special",
  "チェストにゃあ": "Chesto-nyaa!",
  "チェスト": "Chesto!",
  "噴火じゃ": "Eruption!",
  "これも策よ": "All part of the plan",
  "策はあるぞ": "I have a plan",
  "息が切れた": "Out of breath...",
  "まいった": "You win",
  "みごとだ": "Well fought",
  "まだまだ": "Not yet!",
  "やるのう": "Not bad",
  "つぎは策で参る": "Now for my schemes",
  "本気でいくぞ": "No more holding back",
  "いざ、勝負": "Let us fight!",
  "下、跳べ": "Low: jump!",
  "上、しゃがめ": "High: crouch!",
  "橋の上に、気配がする": "Someone is on the bridge",
  "飛んでくる玉は、斬って打ち返せ": "Slash the ball to hit it back",
  "刀が食いこんだ。今だ": "The sword is stuck. Now!",
  "息が切れた。今だ": "They are out of breath. Now!",
  "江戸に、おだやかな朝がもどったころ。": "Peaceful mornings had returned to Edo.",
  "屯所に、一通の果たし状がとどいた。": "Then a letter of challenge came to headquarters.",
  "差出人の名はない。肉球の印が、ふたつ。": "No name on it. Only two paw prints.",
  "待つのは京の都、夜桜の橋の上。": "They wait in Kyoto, on a bridge of cherry blossoms.",
  "二匹は刀と鉄砲をおさめ、からからと笑った。": "The two put away sword and gun, and laughed out loud.",
  "「時代が変わっても、猫は猫じゃ」": "\"Times may change, but a cat is a cat.\"",
  "「つぎは、ひなたぼっこで勝負だ」": "\"Next time, let us duel at sunbathing.\"",
  "夜桜の下、六匹の笑い声がひびいた。": "Under the blossoms, six cats laughed together.",
  "裏の幕がひらいた": "A secret act has opened",
  "猫を選ぶ画面で、幕を選べます": "Pick it on the cat select screen"
});
Object.assign(EN, {"裏の幕と特別な幕がひらいた": "Hidden Act and Special Act unlocked", "特別な幕": "Special Act", "屯所を守れ": "Defend the Barracks", "おだやかな日がつづいた、ある晩のこと。": "One night, after many peaceful days,", "行き場をなくした妖怪が、屯所をめざしていた。": "yokai with nowhere to go marched on the barracks.", "町の猫は、みな屯所に逃げこんでいる。": "All the town cats had taken shelter inside.", "四匹で力を合わせ、朝まで門を守りぬけ。": "Four cats, one gate. Hold it until morning!", "朝日がのぼり、妖怪たちは山へ帰っていった。": "The sun rose, and the yokai went home to the hills.", "門には傷がついたが、だれも欠けていない。": "The gate was scarred, but no one was lost.", "「腹がへったにゃあ」": "\"I'm hungry, meow.\"", "屯所の庭に、みそ汁のいい匂いがした。": "The smell of miso soup filled the yard.", "門": "Gate", "柵": "Fence", "火鉢": "Brazier", "町の猫": "Townie", "C つぎの波へ": "C: next wave", "つぎの波へ": "Next wave", "矢印で動かし、Zで猫をえらび、もう一度Zで置く": "Arrows to aim, Z to pick a cat, Z again to place", "猫にふれて、行かせたい場所にふれよう": "Tap a cat, then tap where it should go", "Xで柵や火鉢をえらび、Zで置く": "X to choose an item, Z to place it", "下の札にふれて、置きたい場所にふれよう": "Tap an item below, then tap a spot", "Fで奥義": "F: secret art", "気が満ちた。右下の奥義にふれよう": "Spirit full! Tap the art at lower right", "世阿弥。強い刀。空の敵にも届く": "Zeami: strong blade, reaches fliers", "雪舟。焙烙玉。まとめて吹き飛ばす": "Sesshu: bombs that blast groups", "利休。打たれ強い。となりを癒やす": "Rikyu: tough, heals neighbors", "芭蕉。手裏剣を遠くまで投げる": "Basho: throws stars down the lane", "柵。妖怪の足を止める": "Fence: stops yokai", "火鉢。通る妖怪を焼く。しばらくで消える": "Brazier: burns passers-by, then goes out", "町の猫。うしろから石を投げる": "Town cat: throws stones from behind", "空を飛ぶ妖怪は、柵をこえてくる": "Flying yokai pass over fences", "芭蕉と雪舟は、うしろから届く": "Basho and Sesshu fight well from the back", "ぬりかべは、かたい。みなで囲もう": "Nurikabe is tough. Gang up on it", "足の速い群れが来る": "A fast pack is coming", "利休のとなりは、傷がなおる": "Cats next to Rikyu recover", "奥義は、ためて使おう": "Save your secret art for a crowd", "手ごわい群れだ。火鉢が効く": "A tough crowd. Braziers help", "夜明け前。大きな影が来る": "Almost dawn. Something huge is coming", "宵の守り": "Evening Watch", "夜中の守り": "Midnight Watch", "明け方の守り": "Dawn Watch", "舞え、桜": "Dance, blossoms", "墨よ、走れ": "Run, ink", "一服、いかが": "Care for some tea?", "小判が足りない": "Not enough coins", "門があぶない": "The gate!", "にげるにゃ": "Run, meow!", "大入道": "Giant Monk", "助太刀、参上": "Reinforcements!", "守りぬいた門": "Gate saved", "門を破られた回数": "Gate lost"});
Object.assign(EN, {"特別な幕・二": "Special Act 2", "特別な幕・三": "Special Act 3", "嵐の船を守れ": "Defend the Storm Ship", "雪の峠越え": "Over the Snowy Pass", "荒れる沖": "Rough Waters", "真夜中の大波": "Midnight Waves", "嵐の目": "Eye of the Storm", "ふもとの雪道": "Snowy Foothills", "吹雪の峠": "Blizzard Pass", "山のいただき": "The Summit", "船": "Ship", "荷": "Cart", "船があぶない": "The ship!", "荷車があぶない": "The cart!", "守りぬいた船": "Ship saved", "守りぬいた荷車": "Cart saved", "船を沈められた回数": "Ship lost", "荷車を止められた回数": "Cart lost", "衣だこ": "Giant Octopus", "大天狗": "Great Tengu", "大波が来る": "Big wave!", "荷車が進む": "The cart rolls on", "火が消えた": "Fire out", "こおった": "Frozen!", "妖怪は、右と左から来る": "Yokai come from both sides", "大波は、道を一つ洗う。光ったら、どこう": "Waves sweep one lane. Move when it glows", "船がかたむくと、下り坂の妖怪は速い": "When the ship tilts, downhill yokai speed up", "船幽霊は、火を消してしまう": "Ship ghosts put out braziers", "利休は、大波にもながされない": "Rikyu stands firm in the waves", "かには、かたい。手裏剣がききにくい": "Crabs are tough against throwing stars", "大きな足音だ。柵で止めよう": "Heavy footsteps. Stop them with fences", "大波は、妖怪も押しもどす": "Waves push yokai back, too", "港まで、あとすこし": "The harbor is close", "海の底から、何かが来る": "Something rises from the deep", "荷車は、とちゅうで先へ進む": "The cart moves on between waves", "進む時は、置いたものの小判が少しもどる": "When it moves, your items refund some coins", "吹きだまりは置けない。妖怪もおそくなる": "Snowdrifts: no placing, and yokai slow down", "氷の上の妖怪は、すべって速い": "Yokai slide fast on ice", "雪女が、猫をこおらせる": "The Snow Woman freezes cats", "火鉢のそばなら、氷はすぐとける": "Braziers thaw frozen cats nearby", "一本だたらは、柵を一度とびこえる": "The One-Legged yokai hops one fence", "足の速い風の妖怪が来る": "Swift wind yokai are coming", "いただきは、もうすぐ": "The summit is near", "山のぬしが、おりてくる": "The lord of the mountain comes down", "嵐で、となりの島の村が水につかった。": "A storm had flooded a village on the next island.", "四匹は船を出し、町の猫を乗せてもどる。": "The four sailed out and took the cats aboard.", "ところが沖で、海の妖怪が船をかこんだ。": "But at sea, yokai surrounded the ship.", "右からも左からも来る。嵐をこえ、港へ帰れ。": "They come from both sides. Get everyone home!", "嵐がすぎ、海はうそのように静かになった。": "The storm passed, and the sea fell still.", "大きなたこが、そっと船を押してくれた。": "The great octopus gently pushed the ship along.", "港の明かりが見えてきた。": "The harbor lights came into view.", "「おかえりにゃあ」": "\"Welcome home, meow!\"", "山の村から、助けをもとめる文がとどいた。": "A letter came from a mountain village, asking for help.", "雪にとじこめられ、食べものがつきそうだ。": "They were snowed in, and food was running out.", "四匹は荷車に、米と干し魚を山とつんだ。": "The four loaded a cart with rice and dried fish.", "峠には、雪の妖怪が待っている。": "On the pass, the snow yokai are waiting.", "吹雪がやみ、山のいただきに朝が来た。": "The blizzard ended, and morning came to the summit.", "荷車は、ふもとの村へすべりおりていく。": "The cart slid down toward the village.", "村の猫が、手をふって出むかえた。": "The village cats waved them in.", "その夜、みんなであたたかい鍋をかこんだ。": "That night, everyone shared a warm hot pot."});
// 数や名の入る文
const ENR = [[/^(無傷で)?(吊り天井を抜けた|大火車から逃げきった|大からくりを止めた|鏡の仕掛けを見破った) \+(\d+)$/, (m, a, b, c) => ({ 吊: 'Ceiling passed', 大火: 'Outran the wheel', 大か: 'Automaton stopped', 鏡: 'Mirrors solved' })[b[0] === '大' ? b.slice(0, 2) : b[0]] + (a ? ', unhurt!' : '!') + ' +' + c], [/^第(\d+)波\/(\d+)$/, 'Wave $1/$2'], [/^早掛かり \+(\d+)枚$/, 'Early! +$1'], [/^階を制した \+(\d+)$/, 'Floor cleared! +$1'], [/^登りきった \+(\d+)$/, 'Climbed! +$1'], 
  [/^(.+)、おさめ$/, (m, a) => tr(a) + ' Complete'],
  [/^残り (\d+)$/, 'Lives $1'], [/^火縄銃 ?(\d+)$/, 'Musket $1'], [/^花火筒 ?(\d+)$/, 'Firewk $1'], [/^武運 ×(\d+)$/, 'Luck ×$1'], [/^(\d+)連斬$/, '$1 hits!'], [/^(.+)、奥義$/, (m, a) => tr(a) + "'s Special"], [/^(.+)、見参$/, (m, a) => tr(a) + ' is Here!'],
  [/^(\d+)(?:体|枚|回)$/, '$1'], [/^(\d+\/\d+)匹$/, '$1'], [/^(\d+)点$/, '$1 pts'], [/^(\d+)分(\d+)秒$/, (m, a, b) => a + ':' + b.padStart(2, '0')], [/^(\d+ \/ \d+) 体$/, '$1'], [/^全員 \+(\d+)$/, 'All! +$1'], [/^褒美 \+(\d+)$/, 'Bonus +$1'], [/^無傷 \+(\d+)$/, 'No hits +$1'],
  [/^一度も倒れずに討つと、褒美 \+(\d+)$/, 'Clear without falling for a +$1 bonus'], [/^この幕の最高 (\d+)$/, 'Best for this act: $1'], [/^最高 (\d+)$/, 'Best $1'], [/^第(\d+)位$/, 'No. $1'], [/^(\d+)位$/, '$1'], [/^(第.幕|裏の幕|特別な幕(?:・.)?) 高得点者$/, (m, a) => tr(a) + ' High Scores'], [/^今回は (\d+)点$/, 'This time: $1 pts'], [/^(第.幕|裏の幕|特別な幕(?:・.)?)へ$/, (m, a) => 'To ' + tr(a)],
  [/^招き猫 (\d+\/\d+)$/, 'Lucky cat $1'], [/^招き猫がそろった \+(\d+)$/, 'All lucky cats! +$1'], [/^灯籠に火が入った (\d\/4)$/, 'Lantern lit $1'], [/^おみくじ (.+)$/, (m, a) => 'Fortune: ' + tr(a)], [/^あとは任せたゲコ \+(\d+)$/, 'Over to you, ribbit +$1'], [/^図鑑に「(.+)」が載った$/, (m, a) => tr(a) + ' added to the Yokai Book'], [/^出会った数 (\d+)$/, 'Met $1'], [/^討った数 (\d+)$/, 'Defeated $1'], [/^出る所: (.+)$/, (m, a) => 'Found: ' + tr(a)],
  [/^「(.+)」のお地蔵さまから( \(Z\))?$/, (m, a, b) => 'Continue from ' + tr(a) + (b || '')], [/^(幕の始めから|猫を選び直す)( \(.\))$/, (m, a, b) => tr(a) + b], [/^(.+)。奥義「(.+)」$/, (m, a, b) => tr(a) + '. Special: ' + tr(b)], [/^(\S+)\([ぁ-ん]+\) (.+)$/, (m, a, b) => tr(a) + ', ' + tr(b)], [/^(第.幕|裏の幕|特別な幕(?:・.)?) (\S+)$/, (m, a, b) => tr(a) + ': ' + tr(b)],
  [/^(.+)の (第.幕|裏の幕|特別な幕(?:・.)?) (\d+)点を、(\d+)位に加えました。$/, (m, n, s, p, r) => `Added ${n}, ${tr(s)}, ${p} pts, at No. ${r}.`], [/^(.+)の (第.幕|裏の幕|特別な幕(?:・.)?) (\d+)点は、もう入っています。$/, (m, n, s, p) => `${n}, ${tr(s)}, ${p} pts is already on the list.`], [/^(.+)の (第.幕|裏の幕|特別な幕(?:・.)?) (\d+)点は、10位に届きませんでした。$/, (m, n, s, p) => `${n}, ${tr(s)}, ${p} pts did not make the top 10.`],
  [/^「あやかし討伐」(第.幕|裏の幕|特別な幕(?:・.)?)で(\d+)点!$/, (m, a, b) => `Ayakashi Hunt: ${b} pts in ${tr(a)}!`], [/^名前: (.+)\((.+?)(、不倒)?\)$/, (m, a, b, c) => `Name: ${a} (${tr(b)}${c ? ', no falls' : ''})`]
];
for (const n in ENY) { const [a, k, y, w, W, t] = ENY[n]; EN[n] = n === '大蝦蟇' ? EN[n] : a; if (k) EN[k] = y; if (w) EN[w] = W; }
const Lang = {
  en: false, miss: new Set(), memo: {}, J: /[ぁ-んァ-ヶ一-龠々]/,
  // 英語の図鑑だけで使う。同じかなが鳴き声にも名にも使われるため、名から引く
  yokai: z => Lang.en && ENY[z.n] ? { ...z, n: ENY[z.n][0], y: ENY[z.n][2], t: ENY[z.n][5] } : z,
  set(en) { this.en = en; try { localStorage.setItem('ayakashi-il-lang', en ? 'en' : 'ja'); } catch (e) {} this.dom(); },
  dom() { // 画面の外側のボタンと説明
    const E = this.en; document.documentElement.lang = E ? 'en' : 'ja'; document.body.classList.toggle('en', E); const K = ['Move, climb, crouch', 'Attack (with ↑: straight up)', 'Jump (with ↓: drop down)', 'Bomb', 'Special (when full)', 'OK, pause'];
    const put = (el, html) => { if (!el) return; if (el.jaHtml === undefined) el.jaHtml = el.innerHTML; el.innerHTML = E ? html : el.jaHtml; }, $ = s => document.querySelector(s);
    document.querySelectorAll('footer > span').forEach((s, i) => { if (s.jaHtml === undefined) s.jaHtml = s.innerHTML; s.innerHTML = E ? s.querySelector('kbd').outerHTML + K[i] : s.jaHtml; });
    const lab = (q, s) => { const n = $(q) && $(q).lastChild; if (n && n.nodeType === 3) { if (n.ja === undefined) n.ja = n.data; n.data = E ? s : n.ja; } }; lab('.b[data-k=sp]', 'Special'); lab('.b[data-k=fire]', 'Attack'); lab('.b[data-k=jump]', 'Jump');
    put($('#skip'), 'Skip training'); put($('#silent'), 'Click for sound'); put($('#dojo'), 'Training'); put($('#zukan'), 'Yokai Book'); put($('#ranks'), 'High scores'); put($('#endroll'), 'Credits'); put($('#credit'), 'Voice: HTS Voice NIT ATR503 M001 (Nagoya Institute of Technology, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>), modified');
    put($('#dlgok'), 'Add'); put($('#dlgline'), 'Send on LINE'); put($('#dlgcopy'), 'Copy'); put($('#dlgno'), 'Close'); $('#bgm').textContent = tr(Music.on ? '音楽を消す' : '音楽を出す'); $('#mute').textContent = tr(Snd.mute ? '音を出す' : '音を消す'); $('#full').textContent = tr(document.fullscreenElement ? '元に戻す' : '全画面'); View.key = '';
    $('#tip').textContent = E ? 'Turn on Portrait Orientation Lock on your iPhone to play on a bigger screen' : 'iPhoneの「画面縦向きのロック」をオンにすると、もっと大きく遊べます';
  },
  // 英語を幅 n 字ぶん(日本語の字の数で)に収まるよう、語の切れ目で折り返す
  wrap(s, w, size) { const c = this.cx || (this.cx = document.createElement('canvas').getContext('2d')); c.font = `${size * 10}px EdoMoji, serif`; const L = []; let a = ''; for (const x of s.split(' ')) { const b = a ? a + ' ' + x : x; if (a && c.measureText(b).width / 10 > w) { L.push(a); a = x; } else a = b; } if (a) L.push(a); return L; }
};
try { Lang.en = localStorage.getItem('ayakashi-il-lang') === 'en'; } catch (e) {}
function tr(s) {
  if (!Lang.en) return s; s = String(s); if (!Lang.J.test(s)) return s; if (EN[s] !== undefined) return EN[s]; if (Lang.memo[s] !== undefined) return Lang.memo[s]; let r = null;
  if (s.includes('\n')) r = s.split('\n').map(tr).join('\n'); else for (const [q, v] of ENR) if (q.test(s)) { r = s.replace(q, v); break; }
  if (r === null) { Lang.miss.add(s); r = s; } if (Object.keys(Lang.memo).length > 400) Lang.memo = {}; return Lang.memo[s] = r;
}
const tlen = s => { s = tr(s); let n = 0; for (const c of s) n += c.charCodeAt(0) < 256 ? .54 : 1; return n; }; // 字の幅(日本語の字の数で)
// 題名の画面の、言葉を選ぶ札
const LANGB = { x: 40, y: 11, w: 58, h: 21 };
const langTap = (x, y) => { const b = LANGB; if (y > b.y + b.h + 5 || x < b.x - 6 || x > b.x + b.w * 2 + 10) return false; const en = x > b.x + b.w + 2; if (en !== Lang.en) { Lang.set(en); Snd.play('pick'); } return true; };
