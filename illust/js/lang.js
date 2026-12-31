// 言葉の切り替え。文はどこでも日本語のまま書き、描く直前(ht と窓の文)に tr() で英語へ替える。足りない文は Lang.miss にたまる。
// 文を足したら、ここの EN か ENR(数や名の入る文)にも足す。看板や旗、題字、俳句の字は絵なので日本語のまま
const EN = {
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
  '助けて': 'Help!', 'ありがとにゃ': 'Thank mew!', '町の猫を全員救出': 'All town cats rescued!', '助けた猫は数え直し': 'Rescue count reset', '豆腐、いかが': 'Tofu, anyone?', 'まいど': 'Thank you!', '呼び笛': 'Call whistle', '小判50枚、残り+1': '50 coins! +1 life',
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
  // 窓とボタン
  '音を出す': 'Sound on', '音を消す': 'Sound off', '音楽を消す': 'Music off', '音楽を出す': 'Music on', '全画面': 'Full screen', '元に戻す': 'Exit full screen'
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
  '鵺': ['Nue', 'ぬえ', 'Night chimera', '第三幕の終わり', 'End of Act 3', 'In the Tale of the Heike, it came each night with a black cloud and tormented the emperor. The archer Minamoto no Yorimasa shot it down. It had a monkey head, a tanuki body, a snake tail and tiger legs.']
};
// 数や名の入る文
const ENR = [
  [/^残り (\d+)$/, 'Lives $1'], [/^火縄銃 ?(\d+)$/, 'Musket $1'], [/^花火筒 ?(\d+)$/, 'Firewk $1'], [/^武運 ×(\d+)$/, 'Luck ×$1'], [/^(\d+)連斬$/, '$1 hits!'], [/^(.+)、奥義$/, (m, a) => tr(a) + "'s Special"], [/^(.+)、見参$/, (m, a) => tr(a) + ' is Here!'],
  [/^(\d+)(?:体|枚|回)$/, '$1'], [/^(\d+\/\d+)匹$/, '$1'], [/^(\d+)点$/, '$1 pts'], [/^(\d+)分(\d+)秒$/, (m, a, b) => a + ':' + b.padStart(2, '0')], [/^(\d+ \/ \d+) 体$/, '$1'], [/^全員 \+(\d+)$/, 'All! +$1'], [/^褒美 \+(\d+)$/, 'Bonus +$1'], [/^無傷 \+(\d+)$/, 'No hits +$1'],
  [/^一度も倒れずに討つと、褒美 \+(\d+)$/, 'Clear without falling for a +$1 bonus'], [/^この幕の最高 (\d+)$/, 'Best for this act: $1'], [/^最高 (\d+)$/, 'Best $1'], [/^第(\d+)位$/, 'No. $1'], [/^(\d+)位$/, '$1'], [/^(第.幕) 高得点者$/, (m, a) => tr(a) + ' High Scores'], [/^今回は (\d+)点$/, 'This time: $1 pts'], [/^(第.幕)へ$/, (m, a) => 'To ' + tr(a)],
  [/^招き猫 (\d+\/\d+)$/, 'Lucky cat $1'], [/^招き猫がそろった \+(\d+)$/, 'All lucky cats! +$1'], [/^灯籠に火が入った (\d\/4)$/, 'Lantern lit $1'], [/^おみくじ (.+)$/, (m, a) => 'Fortune: ' + tr(a)], [/^あとは任せたゲコ \+(\d+)$/, 'Over to you, ribbit +$1'], [/^図鑑に「(.+)」が載った$/, (m, a) => tr(a) + ' added to the Yokai Book'], [/^出会った数 (\d+)$/, 'Met $1'], [/^討った数 (\d+)$/, 'Defeated $1'], [/^出る所: (.+)$/, (m, a) => 'Found: ' + tr(a)],
  [/^「(.+)」のお地蔵さまから( \(Z\))?$/, (m, a, b) => 'Continue from ' + tr(a) + (b || '')], [/^(幕の始めから|猫を選び直す)( \(.\))$/, (m, a, b) => tr(a) + b], [/^(.+)。奥義「(.+)」$/, (m, a, b) => tr(a) + '. Special: ' + tr(b)], [/^(\S+)\([ぁ-ん]+\) (.+)$/, (m, a, b) => tr(a) + ', ' + tr(b)], [/^(第.幕) (\S+)$/, (m, a, b) => tr(a) + ': ' + tr(b)],
  [/^(.+)の (第.幕) (\d+)点を、(\d+)位に加えました。$/, (m, n, s, p, r) => `Added ${n}, ${tr(s)}, ${p} pts, at No. ${r}.`], [/^(.+)の (第.幕) (\d+)点は、もう入っています。$/, (m, n, s, p) => `${n}, ${tr(s)}, ${p} pts is already on the list.`], [/^(.+)の (第.幕) (\d+)点は、10位に届きませんでした。$/, (m, n, s, p) => `${n}, ${tr(s)}, ${p} pts did not make the top 10.`],
  [/^「あやかし討伐」(第.幕)で(\d+)点!$/, (m, a, b) => `Ayakashi Hunt: ${b} pts in ${tr(a)}!`], [/^名前: (.+)\((.+?)(、不倒)?\)$/, (m, a, b, c) => `Name: ${a} (${tr(b)}${c ? ', no falls' : ''})`]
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
    put($('#skip'), 'Skip training'); put($('#silent'), 'Click for sound'); put($('#dojo'), 'Training'); put($('#zukan'), 'Yokai Book'); put($('#ranks'), 'High scores'); put($('#credit'), 'Voice: HTS Voice NIT ATR503 M001 (Nagoya Institute of Technology, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>), modified');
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
