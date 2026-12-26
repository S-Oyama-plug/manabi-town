# まなびタウン：作業の案内図

小学5年生向けの町づくり学習ゲーム。ビルドなしの HTML と JS で、main に push すると公開される。https://s-oyama-plug.github.io/manabi-town/
このリポジトリはだれでも読める。合いことば、先生用コード、児童のことは書かない。

## 変更のしかた（短い時間で終わらせる）

1. 下の表で直すファイルを決め、`grep -n` で場所をさがして、その行だけを直す。1行が長いので `cut -c1-400` などで切って見る。
2. `python3 tools/check.py --shot 画面の名前` で、変えた画面だけを見る。写真は `tools/out/` に出る。
3. `tools/publish.sh "変えた内容" 画面の名前` で、確認・版番号の付けかえ・コミット・公開をまとめてする。保存の形、時間、お金、全体の見た目を変えたときは、画面の名前を書かずに全部を確認する。
4. 公開ページに出るのを待たずに報告する。

- 更新するのは、このリポジトリだけ。仕様書（Claudeのドキュメント）、アーティファクトのゲーム、アイテム一覧（`items/`）は、「まとめて直して」と言われたときだけ直す。
- 全文を読まないファイル（問題と字形のデータ。大きい）：`jikei5.js` `mondai4.js` `mondai5.js` `kanji.js` `kanji4.js` `kanji5.js` `items/index.html`
- `check.py` は教室モードの見本の町を使い、外へは何も送らない。画面がひらくか、エラーと横のはみ出しがないかを見るだけ。計算やお金が正しいかは、変えた所を別に確かめる。

## どこに何があるか（index.html で読む順）

| ファイル | 中身 |
|---|---|
| `index.html` | 画面の枠と、すべてのCSS |
| `config.js` `alog.js` | 受け取り口のURL、遊ばれた記録 |
| `art.js` `sea.js` `mus.js` | 建物・人・服の絵、水族館の生き物、博物館の物 |
| `series.js` `more.js` `series2.js` `series3.js` `more2.js` | 服と家具（シリーズ、流行と定番） |
| `house.js` `hana.js` | 家の見た目、花屋の花 |
| `data.js` | **値段・素材・時間・建物・仕事・ランクの数字。数字を変えるときはまずここ** |
| `keisan.js` | 計算の問題・ヒント・答え合わせ |
| `bank.js` | 銀行（貯金、つみたて、借金） |
| `game.js` | 本体。保存、町、工事、仕事とお金、問題、店、着せかえ、部屋、教師モード |
| `guide.js` `goal.js` | 使い方の説明、町の目標 |
| `pad.js` `kbd.js` `kana.js` | テンキー、スマホのキーボード、かなの入力 |
| `make.js` `play.js` | 素材をつくる施設と買い取り所、プレイ時間 |
| `dev.js` `class.js` | ほかの端末で開く（パスキー）、教室モード |
| `gas/Code.gs` | 受け取り口。変えたら、先生がApps Scriptに貼り直してデプロイする（報告に書く） |

`mondai4.js` `mondai5.js` `jikei5.js` `kanji.js` `yomi.js` は、必要になったときに `addJs` で読む（版番号が付かないので、変えてもしばらく古いままのことがある）。

### game.js の中（関数の名前でさがす）

- 保存 `fresh` `load` `check` `save`／起動 `boot2` `intro`
- 町の絵 `render` `label` `crowd`、操作 `tap` `startPut` `doPut`、上の表示 `hud`
- 時間とお金 `tick` `townGo` `monthRun` `away` `newDay` `takeCoin` `income` `tally`
- 下から出る画面 `openPan(名前)` → `drawGo` `drawBuild` `drawInfo` `drawPeople` `drawSet`
- 全面の画面 `openFull` → `openShop` `openFlor` `openMe` `openFace` `openRoom` `openHouse` `openCol` `openTeach`
- 問題 `startQuiz` `drawQ` `answer` `right` `wrong` `endQuiz`

保存した町は `S`。形を変えるときは、`load` のあとの直し（`check`）に足して、今ある町がこわれないようにする。

## 先生が決めたこと

- キャラメイク、着せかえ、町づくり、部屋づくりを楽しめることが主軸。いちばん夢中になってほしいのは、町を大きくすること。
- **お金のバランスがくずれそうな変更は、影響と対策を必ず報告する。**
- まちがえた方が得になる作りにしない。入力で答えると、4択より多くもらえる。
- 1日に問題を20分くらいとくのがいちばん得で（遊ぶ時間は全体で30分くらい）、問題をとく時間が1時間をこえると少し効率が下がる。
- 問題を30分とくか、現実の2日で、町の1か月（15日）がたつ。税金は月ごと。
- 遊んでいない間の回収だけで得をしないようにする。
- 住人は名前でなく「パン屋のおじさん」のように職業でよぶ。
- 服の区分は、トップス・ボトムス・アウターとよぶ。
- 漢字の読みの入力は、ひらがなだけ。
- ゲームの中に「現実では」という説明を書かない。
