/* 数字と一覧。値段・素材・時間を変えるときは、ここだけを直す */
const HOUR=36e5,DAY=24*HOUR,MIN=6e4;
Object.assign(M,{glass:['ガラス','<path d="M4 5l13-2v16L4 21z" fill="#a5e1f5" stroke="#4aa8cf" stroke-width="1.500"/><path d="M7 15l6-9M10 17l5-7" stroke="#fff" stroke-width="1.800"/>'],
gold:['金','<path d="M6 8h12l4 10H2z" fill="#d99a1a"/><path d="M6 8h12l1.500 4H4.500z" fill="#ffe07a"/>'],
coin:['お金','<circle cx="12" cy="12" r="10" fill="#d99a1a"/><circle cx="12" cy="11" r="9" fill="#ffd23e"/><path d="M12 6l1.700 3.300 3.600.500-2.600 2.500.600 3.600-3.300-1.700-3.300 1.700.600-3.600L6.700 9.800l3.600-.500z" fill="#d99a1a"/>']});
const MK=['wood','leaf','stone','brick','iron','glass','gold'];

/* 町のランク。最初の版は「町」まで */
const RANK=[{n:'空き地',size:12,sites:2,lv:1},{n:'村',size:16,sites:2,lv:2,pop:10,need:[['field',1]]},{n:'町',size:20,sites:3,lv:3,pop:30,need:[['field',2],['shop',2],['koumu',1]]},{n:'市',pop:80,need:[['school',1],['hospital',1],['aquarium',1]],soon:1}];
const RIVER=13,SEA=19,SAND=18; // 村で川の列、町で砂浜と海の列が加わる

/* 建物。c=素材 t=工事 s=大きさ cap=ちょうどよい人数 up=次のランク[必要な従業員,素材,工事] */
const SHOP_UP=[[5,{wood:20,brick:15,glass:5},4*HOUR],[9,{wood:30,brick:30,glass:20},8*HOUR]],BIG_UP=[[14,{brick:50,iron:40,glass:30},DAY],[22,{brick:90,iron:80,glass:70},2*DAY]];
const shopB=(n,e,x={})=>({n,g:'work',rk:1,c:{wood:15,brick:10,glass:5},t:2*HOUR,cap:[3,6,10],up:SHOP_UP,shop:1,e,...x});
const B={
house:{n:'木の家',n2:'二階建て',g:'home',rk:0,c:{wood:6,stone:4},t:30*MIN,live:[3,6],up:[[0,{wood:12,stone:8,brick:10},2*HOUR,1]],e:'住人が3人くらす'},
field:{n:'畑',jb:1,g:'work',rk:0,c:{wood:4,leaf:6},t:30*MIN,cap:[2,4,7],up:[[3,{wood:8,leaf:12},HOUR],[6,{wood:16,leaf:24},2*HOUR]],who:'農家',e:'店の売り上げがふえる'},
bakery:shopB('パン屋','ランクが上がると、近くの家に住める人がふえる'),
florist:shopB('花屋','花の種を買える。品物は毎日かわる'),bank:shopB('銀行','お金を貯金したり、投資したり、借りたりできる',{one:1}),kazari:shopB('飾り屋','柵や噴水など、とくべつな飾りをつくれるようになる'),
grocery:shopB('八百屋','畑のやさいを売って、売り上げがふえる'),
books:shopB('本屋','10問のうち8問以上に正解したときの金がふえる'),
tailor:shopB('服屋','服を買える。品物は毎日かわる',{one:1,rk:0,c:{wood:10,leaf:5,stone:5},t:30*MIN}),
furni:shopB('家具屋','自分の部屋の家具を買える。品物は毎日かわる',{one:1}),
koumu:{n:'工務店',g:'work',rk:1,c:{wood:20,iron:10},t:2*HOUR,cap:[3,6,10],up:SHOP_UP,one:1,e:'問題をとくと、工事がもっと早く進む'},
kikori:{n:'木こり小屋',g:'work',rk:0,c:{wood:10,leaf:10,stone:6},t:HOUR,cap:[3,6,10],up:SHOP_UP,jb:1,e:'問題をといた時間で、木と葉をつくる'},
renga:{n:'れんが工場',g:'work',rk:1,c:{wood:15,stone:20,brick:5},t:2*HOUR,cap:[3,6,10],up:SHOP_UP,jb:1,e:'問題をといた時間で、石とレンガをつくる'},
koba:{n:'町工場',g:'work',rk:1,c:{stone:15,brick:15,iron:10},t:2*HOUR,cap:[3,6,10],up:SHOP_UP,jb:1,e:'問題をといた時間で、鉄とガラスをつくる'},
kaitori:{n:'買い取り所',g:'work',rk:1,c:{wood:15,brick:10,iron:5},t:2*HOUR,cap:[3,6,10],up:SHOP_UP,one:1,e:'余った素材を売って、お金にできる'},
park:{n:'公園',g:'work',rk:1,c:{leaf:10,wood:5},t:2*HOUR,cap:[0],up:[],e:'近くの家に住める人が1人ふえる'},
library:{n:'図書館',g:'big',rk:2,c:{wood:50,brick:30,glass:20},t:12*HOUR,cap:[4,7,11],up:[[6,{wood:25,brick:20,glass:15},12*HOUR],[10,{wood:50,brick:40,glass:30},DAY]],one:1,e:'まちがえた問題を、まとめて見直せる'},
fire:{n:'消防署',g:'big',rk:2,c:{brick:60,iron:40},t:12*HOUR,cap:[6,10,15],up:[[8,{brick:35,iron:25},12*HOUR],[14,{brick:70,iron:50},DAY]],e:'近くの家に住める人が1人ふえる'},
hospital:{n:'病院',g:'big',rk:2,s:2,c:{brick:70,iron:40,glass:40},t:12*HOUR,cap:[10,16,24],up:BIG_UP,e:'近くの家に住める人が1人ふえる'},
school:{n:'学校',g:'big',rk:2,s:2,c:{wood:60,brick:80,stone:40,glass:20},t:3*DAY,cap:[10,16,24],up:BIG_UP,one:1,e:'1日5問、素材が1個多い問題が出る'},
aquarium:{n:'水族館',g:'big',rk:2,s:2,c:{stone:60,iron:50,glass:90},t:3*DAY,cap:[10,16,24],up:BIG_UP,one:1,who:'水族館',e:'海や川の生き物を集められる'},
museum:{n:'博物館',g:'big',rk:2,s:2,c:{wood:40,stone:80,brick:50,glass:40},t:3*DAY,cap:[10,16,24],up:BIG_UP,one:1,who:'博物館',e:'化石や昔の物を集められる'},
mayor:{n:'町長の家',g:'none',e:'自分の部屋がある。家のランクが上がると、部屋が広くなり、ランク3で2階ができる',up:[[0,{wood:12,stone:10,brick:8},2*HOUR],[0,{wood:30,brick:30,iron:10,glass:15},8*HOUR]]},
path:{n:'石だたみ',g:'deco',rk:0,c:{stone:2},q:3},tree:{n:'りんごの木',g:'deco',rk:0,c:{leaf:2,wood:1}},flower:{n:'花だん',g:'deco',rk:0,c:{leaf:2,wood:1}},bench:{n:'ベンチ',g:'deco',rk:0,c:{wood:3}},pond:{n:'池',g:'deco',rk:0,c:{stone:4,leaf:1}},lamp:{n:'街灯',g:'deco',rk:0,c:{iron:2,stone:1}},
fence:{n:'柵',g:'deco',rk:1,fl:1,c:{wood:2},q:2},flag:{n:'旗',g:'deco',rk:1,fl:1,c:{wood:2,leaf:3}},fountain:{n:'噴水',g:'deco',rk:1,fl:1,c:{stone:12,glass:4}},clock:{n:'時計台',g:'deco',rk:1,fl:2,c:{stone:15,iron:10,brick:10}},
statue:{n:'金の像',g:'deco',rk:1,fl:1,c:{gold:5,stone:5}},clockG:{n:'金の時計台',g:'deco',rk:1,fl:2,c:{gold:10,stone:15}}};

/* 飾りの追加。u 分け方（road 道、green 緑と花、obj 置き物、ser シリーズ）、road 道としてあつかう物 */
{const a=(k,n,u,rk,c,x)=>B[k]={n,g:'deco',u,rk,c,...x};
a('pathB','レンガの道','road',0,{brick:2},{q:3,road:1});a('pathW','板の道','road',0,{wood:2},{q:3,road:1});a('pathT','飛び石','road',0,{stone:2},{q:3,road:1});a('pathH','カラータイルの道','road',1,{glass:1,stone:2},{q:3,road:1});
a('sakura','さくらの木','green',0,{leaf:3,wood:1});a('momiji','もみじの木','green',0,{leaf:3,wood:1});a('momi','もみの木','green',0,{leaf:3,wood:1});a('hedge','生け垣','green',0,{leaf:3},{q:2});a('tulip','チューリップ畑','green',0,{leaf:4});a('ajisai','あじさい','green',0,{leaf:3});
a('post','赤いポスト','obj',0,{iron:3});a('well','井戸','obj',0,{stone:5,wood:3});a('swing','ブランコ','obj',0,{iron:4,wood:2});a('suna','砂場','obj',0,{wood:3,stone:3});a('kanban','案内板','obj',0,{wood:4});a('picnic','ピクニックテーブル','obj',0,{wood:5});a('yatai','くだものの屋台','obj',1,{wood:6,leaf:3});a('jihan','自動はんばい機','obj',1,{iron:6,glass:3});a('fusha','風車','obj',1,{wood:12,stone:10},{fl:1});
for(const[k,n,c]of[['mori','切り株ときのこ',{wood:5,leaf:4}],['umi','大きないかり',{iron:8,stone:3}],['okashi','キャンディの木',{leaf:5,glass:3}],['wafu','石どうろう',{stone:10}],['hoshi','ロケットの像',{iron:8,glass:3}],['street','スケートの台',{iron:6,stone:5}],['classic','石の花つぼ',{stone:8,leaf:3}],['neko','ねこの像',{wood:6,stone:3}],['dino','きょうりゅうの像',{stone:6,leaf:4}],['yuki','雪だるま',{stone:4,glass:4}],['yume','にじのアーチ',{glass:8}],['mahou','魔法のなべ',{iron:8,leaf:3}],['oshiro','よろいの像',{iron:10}],['idol','小さなステージ',{iron:6,glass:5}],['modern','四角い像',{stone:6,brick:4}],['nordic','木の馬の像',{wood:9}],['chic','金の街灯',{iron:7,glass:4}]])a('sd_'+k,n,'ser',1,c,{sr:k});
B.path.road=1;for(const[u,l]of[['road','path'],['green','tree flower'],['obj','bench pond lamp fence flag fountain clock statue clockG']])for(const k of l.split(' '))B[k].u=u}
/* 飾り屋を建てるとつくれる飾り（fl は飾り屋のランク）と、花屋の種から育てる花 */
B.florist.one=1;B.kazari.one=1;Object.assign(B,{azumaya:{n:'あずまや',g:'deco',rk:1,fl:2,c:{wood:12,brick:6,stone:6}},merry:{n:'メリーゴーランド',g:'deco',rk:1,fl:3,c:{iron:15,glass:10,wood:10}},kikyu:{n:'気球',g:'deco',rk:1,fl:3,c:{iron:8,glass:8,leaf:12}},flw:{n:'花',g:'deco',u:'flw',rk:0,c:{}}});for(const k in B)if(B[k].fl)B[k].u='kz';
const DSUB=[['road','道'],['green','緑と花'],['obj','置き物'],['ser','シリーズ'],['kz','飾り屋の飾り'],['flw','花の種']],FSTOCK=[6,8,10],FRARE=[2,3,4];
for(const k in B)B[k].k=k,B[k].s=B[k].s||1;
/* 素材をつくる施設：つくる物。MCAP はランクごとの、ためられる数。SELL は素材1個の売り値（買い取り所のランク1・2・3） */
const MFAC={kikori:['wood','leaf'],renga:['stone','brick'],koba:['iron','glass']},MCAP=[20,40,60],/* 空の施設が、いっぱいになるまでの、問題をとく時間。どのランクも同じ */MFULL=7*MIN,mkT=r=>MFULL/MCAP[r-1],/* 仕込み：1時間に1個分ずつ、働く人がいる施設で進む（遊んでいない間も）。これだけでは素材にならず、問題をといたときに、つくる数が2倍になって減っていく。PREP はためられる数 */PREP=[10,20,30],mkPrep=ms=>{for(const b of S.b)if(MFAC[b.k]&&b.r>0&&b.s>0){const m=b.mk=b.mk||[0,0,0,0];m[3]=Math.min(PREP[b.r-1],(m[3]||0)+Math.max(0,ms)/HOUR)}},mkN=b=>MFAC[b.k]&&b.r>0&&b.mk?b.mk[0]+b.mk[1]:0,
SELL={wood:[10,12,15],leaf:[10,12,15],stone:[10,12,15],brick:[10,12,15],iron:[15,18,22],glass:[15,18,22],gold:[100,120,150]};
/* jb の建物（畑・木こり小屋・れんが工場・町工場）は、いくつでも建てられる。ただし、仕事をさがしている人がいるときだけ。工事中の物には、そこで働く人数の分を先に取っておく */
const jobFree=()=>Math.max(0,pop()-staff()-sum(S.b.filter(b=>B[b.k].jb&&b.site&&!b.r),b=>B[b.k].cap[0])),noJob=k=>!!B[k].jb&&jobFree()<1;
const JOB={field:'農家',school:'学校',koumu:'工務店'};

/* 問題の場所 */
const PLACE={forest:{n:'ことばの森',d:'漢字の読み',m:['wood','leaf'],bg:'#2c7a45'},quarry:{n:'石切り場',d:'漢字の書き',m:['stone','brick'],bg:'#70587f'},
mine:{n:'鉱山',d:'計算',m:['iron','glass'],bg:'#4a5a78'},cave:{n:'ふしぎな洞くつ',d:'漢字の書きと計算',m:null,bg:'#7a4a3a'}};

/* 水族館 */
/* 調査隊。EXS 行き先：[名前, かかる時間, 持ち帰る数]。行き先で変わるのは、時間と数だけ。EXC 値段、EXQ 1問正解で早まる分。水族館と博物館から、1隊ずつ出せる */
const EXS=[['近所',HOUR,1],['となり町',2*HOUR,2],['遠くの町',4*HOUR,3],['日本一周',8*HOUR,5],['世界一周',12*HOUR,7]],EXC=5000,EXQ=10;
const SEA_LIFE=[
['medaka','メダカ',0,'体の長さは3〜4cm。たまごは水草に産みつけられ、水温25℃くらいで10日ほどたつとかえる。'],
['kingyo','キンギョ',0,'フナの仲間を、人が長い年月をかけて育てて生まれた魚。色や形のちがう品種がたくさんある。'],
['dojo','ドジョウ',0,'田んぼや川のどろの中にすむ。口のまわりに10本のひげがあり、えさをさがすのに使う。'],
['zari','アメリカザリガニ',0,'アメリカから来た生き物。大きなはさみで身を守り、おどろくと後ろ向きに泳いでにげる。'],
['namazu','ナマズ',0,'夜に動きだして、小魚やカエルを食べる。長いひげで、暗い水の中でもえさを見つける。'],
['kumanomi','カクレクマノミ',1,'毒のあるイソギンチャクの中でくらし、敵から身を守る。'],
['tatsu','タツノオトシゴ',1,'馬のような顔をしているが、魚の仲間。オスがおなかのふくろでたまごを育てる。'],
['kurage','ミズクラゲ',1,'かさのもようが4つの輪に見える。体のほとんどが水でできている。'],
['fugu','トラフグ',1,'おどろくと水をのんで体をふくらませる。内臓などに強い毒がある。'],
['madai','マダイ',2,'日本では、おいわいの日に食べる魚として親しまれている。'],
['katsuo','カツオ',2,'黒潮に乗って、春に北へ、秋に南へ旅をする。かつおぶしの材料になる。'],
['tako','ミズダコ',2,'世界でもっとも大きなタコの仲間。8本のうでに、たくさんの吸ばんがある。'],
['maguro','クロマグロ',3,'泳ぎながらえらに水を通して息をするので、ねむるときも泳ぎ続ける。'],
['kame','アオウミガメ',3,'おもに海草や海そうを食べる。産卵のときだけ、すなはまに上がる。'],
['jin','ジンベエザメ',4,'世界でいちばん大きな魚。大きな口で、小さなプランクトンなどを水ごとすいこんで食べる。']];

/* レアリティ1〜5の値段と、棚に出る割合 */
/* お金。現実の MDAY 日が町の1か月。住人1人の月収2万円をもとに、全部の値段を決める
 * PAY 月収　EARN 1人が1か月に売り上げるお金　TAXR 店などのもうけから町に入る税金　PRICE 服、FPRICE 家具、SPRICE 花の種（めずらしさの順） */
/* QPAY 問題1問の給料。何問といても同じ */
/* 町の時間。CLEAR 1回で正解する割合。これをこえるとクリアで、朝→昼→夜→次の朝と進む。TDAY 町の1日の長さ（1か月は MLEN 日、現実の MDAY 日） */
const MDAY=2,MLEN=15,CLEAR=.7,TDAY=MDAY*DAY/MLEN,PHN=['朝','昼','夜'];
/* 正解した問題をといた時間で、町の時間が進む。SOLVEM で町の1か月、SDAY で町の1日（その3分の1ごとに、朝→昼→夜）。CLEARH は、クリアで早まる工事の時間 */
/* 1日のめあては、問題をとく時間で20分。GIFT は、その日に問題をといた時間（分）ごとのごほうび [分, 素材の数, 金の数]。SLOWH をこえると、町の時間と施設が SLOWK 倍の速さになり、素材が1個へる（少なくとも1個） */
const GIFT=[[5,10,0],[10,20,0],[20,30,3]],SLOWH=60*MIN,SLOWK=.7;
const SOLVEM=30*MIN,SDAY=SOLVEM/MLEN,CLEARH=90*MIN;
/* 建物のいたみ。AGE 1か月にいたむ割合（％）　WORTH 新しいときの値打ち（×ランク）。修理代は、いたんだ分。取り壊しは値打ちの半分
 * OLD 残りがこの％以下になると、いたみ1・いたみ2。OLDS そのときの売り上げの割合 */
/* LIFE 家の寿命（町の年数）。家はこの年数をかけていたみ、寿命がきたら取りこわす */
const LIFE=30,DECAY=2.5,WORTH=b=>({house:10000,field:5000,park:5000}[b.k]||(B[b.k].g==='big'?60000:20000))*Math.max(1,b.r),OLD=[50,20],OLDS=[1,.8,.5];
/* 遊んでいない日が続いたとき：REST 日で建物のいたみが止まり、GONE 日で借金がなくなる（現実の日数） */
const REST=7,GONE=30;
const PAY=20000,QPAY=20,EARN=40000,BONUS=10000,TAXR=.025,START=5000,FPRICE=[0,2000,5000,15000,40000,100000],SPRICE=[0,200,500,1500,5000],yen=v=>Math.trunc(v).toLocaleString('ja-JP')+'円';
/* お金のつり合い：問題30分か現実の2日で町の1か月になり、1か月の回数がふえた分、税金の割合（TAXR 5％→2.5％）、いたみ（DECAY 5％→2.5％）、借りられる額を下げてある。SELLN は、買い取り所で1日に売れる数（ランク1・2・3） */
const SELLN=[30,60,90],TAXP=Math.round(TAXR*1000)/10;
const PRICE=[0,1000,3000,8000,20000,50000],WEIGHT=[0,45,30,15,8,2],REFRESH=[1000,3000,5000],STOCK=[10,12,14],RARE_MAX=[3,4,5],WEEKN=1;
/* 服：[場所, レアリティ, 名前, 絵]。fit は「全身」 */
const SLOT=[['top','トップス'],['bottom','ボトムス'],['outer','アウター'],['shoe','靴'],['hat','帽子'],['acc','アクセサリ'],['bag','バッグ'],['hair','髪型'],['hold','持ち物']];
const WEAR=[
['top',0,'Tシャツ','tee'],['fit',0,'オーバーオール','overall'],['fit',0,'ワンピース','onep'],['bottom',0,'長ズボン','jersey0'],['shoe',0,'茶色い靴','brown'],
['hair',0,'ショート','0'],['hair',0,'ボブ','1'],['hair',0,'ポニー','2'],['hair',0,'つんつん','3'],['hair',0,'くるくる','4'],['hair',0,'ロング','10'],['hair',0,'まん中分け','11'],['hair',0,'横むすび','12'],['hair',0,'ツインテール','13'],
['top',1,'しまのTシャツ','stripe'],['top',1,'パーカー','hoodie'],['top',1,'チェックのシャツ','check'],['top',1,'セーター','sweater'],['top',1,'体操服','gym'],
['top',2,'サッカーのシャツ','soccer'],['top',2,'セーラー服','sailor'],['top',2,'コックの上着','cook'],
['bottom',1,'ジーンズ','jeans'],['bottom',1,'半ズボン','shorts'],['bottom',1,'スカート','skirt'],['bottom',1,'ジャージ','jersey'],['bottom',2,'チェックのスカート','check'],['bottom',2,'サッカーのズボン','soccer'],['bottom',3,'はかま','hakama'],
['fit',2,'ゆかた','yukata'],['fit',3,'宇宙服','space'],['fit',3,'消防士の服','fireman'],['fit',3,'ドレス','gown'],['fit',4,'騎士のよろい','knight'],['fit',4,'忍者の服','ninja'],['fit',4,'恐竜の着ぐるみ','dino'],['fit',5,'王様の服','king'],
['outer',1,'カーディガン','cardi'],['outer',1,'デニムの上着','denim'],['outer',2,'ダウンジャケット','down'],['outer',2,'はっぴ','happi'],['outer',3,'マント','cape'],
['shoe',1,'運動ぐつ','sneaker'],['shoe',1,'長ぐつ','boots'],['shoe',1,'サンダル','sandal'],['shoe',2,'ブーツ','boot'],['shoe',2,'げた','geta'],['shoe',3,'ローラースケート','roller'],['shoe',4,'金のくつ','gold'],
['hat',1,'麦わら帽子','straw'],['hat',1,'キャップ','cap'],['hat',1,'ニット帽','knit'],['hat',1,'赤白帽子','redwhite'],['hat',2,'ベレー帽','beret'],['hat',2,'コック帽','chef'],['hat',2,'ヘルメット','helmet'],['hat',3,'魔法使いの帽子','wizard'],['hat',5,'王様のかんむり','crownk'],
['acc',1,'めがね','glasses'],['acc',1,'リボン','ribbon'],['acc',1,'マフラー','scarf'],['acc',2,'サングラス','sun'],['acc',2,'ちょうネクタイ','bow'],['acc',3,'ちょうの羽','wings'],['acc',5,'竜のつばさ','dragon'],
['bag',1,'ランドセル','randoseru'],['bag',1,'リュック','ruck'],['bag',1,'手さげ','tote'],['bag',2,'肩かけかばん','shoulder'],['bag',2,'楽器ケース','inst'],['bag',3,'クマのリュック','bear'],
['hair',1,'おさげ','5'],['hair',1,'まるぼうず','6'],['hair',2,'三つ編み','7'],['hair',2,'お団子','8'],['hair',3,'虹色の髪','9'],
['hold',1,'かさ','umb'],['hold',1,'虫とりあみ','net'],['hold',1,'本','book'],['hold',2,'風船','balloon'],['hold',2,'花束','flowers'],['hold',3,'望遠鏡','scope'],['hold',4,'空飛ぶほうき','broom'],
...S_WEAR,...M_WEAR].map(([z,r,n,k,s='',t=''])=>({id:z+':'+k,z,r,n,k,s,t}));
const WID=Object.fromEntries(WEAR.map(w=>[w.id,w]));
BOT.jersey0=PT('#3b5874');

/* 家具：[id, 種類, レアリティ, 名前, 幅, 奥行き]。種類 on=床に置く rug=しきもの wall=壁かけ paper=壁紙 floor=床 */
const FURN=[
['bed','on',0,'木のベッド',1,2],['desk','on',0,'つくえ',1,1],['chair','on',0,'いす',1,1],['p0','paper',0,'白い壁紙'],['f0','floor',0,'木の床'],
['shelf','on',1,'本だな',1,1],['plant','on',1,'観葉植物',1,1],['light','on',1,'電気スタンド',1,1],['chest','on',1,'木の箱',1,1],['low','on',1,'ちゃぶ台',1,1],['cush','on',1,'ざぶとん',1,1],['rug1','rug',1,'丸いラグ',2,2],['window','wall',1,'カーテンの窓'],['wclock','wall',1,'かけ時計'],['poster','wall',1,'魚のポスター'],['p1','paper',1,'しまの壁紙'],['f1','floor',1,'緑のカーペット'],
['sofa','on',2,'ソファ',2,1],['tv','on',2,'テレビ',1,1],['kotatsu','on',2,'こたつ',2,2],['fridge','on',2,'冷蔵庫',1,1],['bearF','on',2,'大きなクマ',1,1],['tankF','on',2,'水そう',1,1],['rug2','rug',2,'星のラグ',2,2],['pic','wall',2,'山の絵'],['p2','paper',2,'水玉の壁紙'],['f2','floor',2,'たたみ'],
['piano','on',3,'ピアノ',2,1],['bunk','on',3,'二段ベッド',1,2],['scopeF','on',3,'天体望遠鏡',1,1],['globe','on',3,'地球儀',1,1],['fireF','on',3,'だんろ',1,1],['p3','paper',3,'夜空の壁紙'],
['throne','on',4,'王様のいす',1,1],['bones','on',4,'恐竜の骨',2,1],['f3','floor',4,'金の床'],
['rocket','on',5,'ロケット',1,1],['castle','on',5,'お城の模型',2,2],
...S_FURN,...M_FURN].map(([id,z,r,n,w=1,d=1,s='',t=''])=>({id,z,r,n,w,d,s,t}));
const FID=Object.fromEntries(FURN.map(f=>[f.id,f]));
/* 1つの店で買える数。レアリティ:[数, d 1日 / w 1週間（月曜から）]。tk は名前変更チケット */
const LIMIT={1:[3,'d'],2:[2,'d'],3:[1,'d'],4:[1,'w'],5:[1,'w'],tk:[1,'d'],mt:[1,'w']};
/* 町の名前を変えるチケット。家具屋にいつでもならぶ */
const TICKET={id:'tk',z:'tk',n:'名前変更チケット',p:10000},FACET={id:'mt',z:'tk',n:'見た目変更チケット',p:50000};
/* 町長の家のランクごとの部屋の広さ。ランク3で2階ができる */
const ROOM_SIZE=[6,6,8,8];
const W3=['#d99a5b','#c98848','#a86c34'],pilla=(x,y,z)=>pg('#fff',P(x,y,z),P(x+.6,y,z),P(x+.6,y+.3,z),P(x,y+.3,z));
/* 家具の絵。O=向き（0 左手前, 1 右手前, 2 右奥, 3 左奥）。部品ごとに場所をつけて回し、奥から順にならべる */
const FD=(()=>{let O=0,W=1,D=1;const gP=P,gb=box,ge=el;
const T=(x,y)=>O===1?[y,W-x]:O===2?[W-x,D-y]:O===3?[D-y,x]:[x,y],N=(b,s)=>`\x01${b.join()}\x02${s}`;
const bd=p=>[0,1,2].flatMap(i=>{const v=p.map(q=>q.c[i]);return[Math.min(...v),Math.max(...v)]});
const Pt=(x,y,z=0)=>{const[a,b]=T(x,y),s=gP(a,b,z);return{c:[a,b,z],toString:()=>s}};
{const P=Pt,X=(x,y,z=0)=>P(x,y,z).toString().split(',').map(Number),pg=(f,...p)=>N(bd(p),`<polygon points="${p.join(' ')}" fill="${f}"/>`),
ln=(c,w,...p)=>N(bd(p),`<polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${w>4?'butt':'round'}"/>`),
rc=(x,y,w,d)=>{const[a,b]=T(x,y),[c,e]=T(x+w,y+d);return[Math.min(a,c),Math.min(b,e),Math.abs(a-c),Math.abs(b-e)]},
box=(x,y,z,w,d,h,c)=>{const[a,b,e,f]=rc(x,y,w,d);return N([a,a+e,b,b+f,z,z+h],gb(a,b,z,e,f,h,c))},
el=(x,y,z,rx,ry,f)=>{const[a,b]=T(x,y);return N([a-.2,a+.2,b-.2,b+.2,z,z],ge(a,b,z,rx,ry,f))},
fl=(y,a,b,z,h,f)=>O<2?pg(f,P(a,y,z),P(b,y,z),P(b,y,z+h),P(a,y,z+h)):'',fb=(y,a,b,z,h,f)=>O>1?pg(f,P(a,y,z),P(b,y,z),P(b,y,z+h),P(a,y,z+h)):'',
bb=(x,y,z,f)=>{const[a,b]=T(x,y),q=X(x,y,z);return N([a,a,b,b,z,z+1],f(q[0],q[1]))},
roof=(x,y,z,w,h,l,r)=>{const[a,b]=rc(x,y,w,w),t=gP(a+w/2,b+w/2,z+h);return N([a,a+w,b,b+w,z,z+h],`<polygon points="${gP(a,b+w,z)} ${gP(a+w,b+w,z)} ${t}" fill="${l}"/><polygon points="${gP(a+w,b,z)} ${gP(a+w,b+w,z)} ${t}" fill="${r}"/>`)};
const FD0={
bed:()=>box(.05,.05,0,.9,1.9,9,W3)+box(.05,.05,9,.9,.08,14,W3)+box(.09,.14,9,.82,.56,6,['#fff','#eee','#d8d8d8'])+box(.07,.7,9,.86,1.24,8,['#6fb6e8','#4a97cf','#3579ab'])+box(.2,.2,15,.6,.3,4,['#fff','#f0f0f0','#d5d5d5']),
bunk:()=>FD0.bed()+[[.05,.05,23],[.91,.05,23],[.05,1.91,17],[.91,1.91,17]].map(([a,b,z])=>box(a,b,z,.04,.04,38-z,W3)+box(a,b,43,.04,.04,11,W3)).join('')+box(.05,.05,38,.9,1.9,5,W3)+box(.09,.1,43,.82,.6,5,['#fff','#eee','#d8d8d8'])+box(.09,.7,43,.82,1.2,7,['#f08fb4','#e8628e','#b93c68'])+box(.2,.16,48,.6,.3,4,['#fff','#f0f0f0','#d5d5d5'])+ln('#a86c34',2.5,P(.96,1.4,2),P(.96,1.4,42))+ln('#a86c34',2.5,P(.96,1.7,2),P(.96,1.7,42))+[0,1,2,3].map(i=>ln('#a86c34',2.5,P(.96,1.4,8+i*9),P(.96,1.7,8+i*9))).join(''),
desk:()=>[[.1,.2],[.84,.2],[.1,.8],[.84,.8]].map(([a,b])=>box(a,b,0,.07,.07,17,W3)).join('')+box(.05,.15,17,.9,.75,3,['#eab273','#c98848','#a86c34'])+box(.6,.3,20,.22,.28,3,['#fff','#ddd','#bbb'])+box(.2,.3,20,.2,.25,5,['#ef5b2f','#c9421a','#8f2c0e']),
chair:()=>box(.26,.26,0,.07,.07,10,W3)+box(.68,.26,0,.07,.07,10,W3)+box(.26,.7,0,.07,.07,10,W3)+box(.68,.7,0,.07,.07,10,W3)+box(.24,.24,10,.52,.54,3,['#ef7a50','#c9421a','#8f2c0e'])+box(.24,.24,13,.52,.07,16,W3),
shelf:()=>box(.08,.1,0,.84,.4,54,W3)+[4,21,38].map((z,j)=>fl(.5,.14,.86,z,14,'#6d4526')+[0,1,2,3,4,5].map(i=>fl(.51,.17+i*.11,.26+i*.11,z,8+(i*7+j*3)%6,['#ef5b2f','#2f86c9','#ffd23e','#3f9a4c','#fff','#7d5bb0'][(i+j)%6])).join('')).join(''),
plant:()=>el(.5,.5,0,14,7,'#0002')+box(.34,.34,0,.32,.32,10,['#6b4a2f','#ef7a50','#c9421a'])+[[-14,-30],[12,-34],[-4,-46],[18,-20],[-18,-16]].map(([a,b])=>(([u,v])=>`<path d="M${u} ${v}q${a*.2} ${b*.8} ${a} ${b}q${-a*.1-6} ${-b*.6} ${-a} ${-b}z" fill="#3f9a4c" stroke="#7ccb6c" stroke-width="1"/>`)(X(.5,.5,10))).join(''),
light:()=>el(.5,.5,0,12,6,'#0002')+box(.38,.38,0,.24,.24,3,['#6d7f8d','#5b6b78','#43515c'])+box(.48,.48,3,.05,.05,34,['#6d7f8d','#5b6b78','#43515c'])+bb(.5,.5,36,(a,b)=>`<path d="M${a-9} ${b-14}h18l7 16h-32z" fill="#ffe98a"/><ellipse cx="${a}" cy="${b+2}" rx="16" ry="4" fill="#ffd23e"/>`),
chest:()=>box(.15,.22,0,.7,.52,16,['#c98848','#b3743c','#8a5a34'])+box(.13,.2,16,.74,.56,4,['#eab273','#c98848','#a86c34'])+fl(.76,.44,.56,10,8,'#ffd23e'),
low:()=>box(.15,.15,9,.7,.7,3,['#c98848','#a86c34','#8a5a34'])+box(.4,.4,0,.2,.2,9,W3)+bb(.5,.5,12,(a,b)=>`<ellipse cx="${a}" cy="${b}" rx="8" ry="4" fill="#fff"/><circle cx="${a-3}" cy="${b-2}" r="3.500" fill="#ff9a2e"/><circle cx="${a+3}" cy="${b-2}" r="3.500" fill="#ff9a2e"/>`),
cush:()=>box(.2,.2,0,.6,.6,4,['#7d5bb0','#5b3f8c','#4a3570'])+el(.5,.5,4,2,1.2,'#ffd23e'),
rug1:()=>el(1,1,0,56,28,'#f6b8cc')+el(1,1,0,44,22,'#fff')+el(1,1,0,32,16,'#e8628e'),
rug2:()=>pg('#27507f',P(.1,.1),P(1.9,.1),P(1.9,1.9),P(.1,1.9))+pg('#3b6ea8',P(.22,.22),P(1.78,.22),P(1.78,1.78),P(.22,1.78))+[[.6,.6],[1.3,.7],[1,1.1],[.6,1.4],[1.4,1.4]].map(([x,y])=>bb(x,y,0,(a,b)=>`<path d="M${a} ${b-5}l2 3 5 .5-4 2.500 1 4-4-2-4 2 1-4-4-2.500 5-.5z" fill="#ffd23e"/>`)).join(''),
sofa:()=>box(.06,.1,0,1.88,.24,26,['#7fb8d8','#4a97cf','#3579ab'])+box(.26,.34,0,1.48,.56,11,['#9bcbe6','#4a97cf','#3579ab'])+box(.06,.34,0,.2,.58,18,['#7fb8d8','#4a97cf','#3579ab'])+box(1.74,.34,0,.2,.58,18,['#7fb8d8','#4a97cf','#3579ab'])+box(.4,.36,11,.3,.14,10,['#ffd23e','#e0a21a','#b57a10']),
tv:()=>box(.08,.25,0,.84,.4,10,W3)+box(.12,.36,12,.76,.1,28,['#333','#17242b','#17242b'])+fl(.461,.16,.84,15,22,'#5fb4da')+fl(.462,.16,.84,15,7,'#46a957')+fl(.463,.6,.7,28,6,'#ffd23e'),
kotatsu:()=>box(.3,.3,0,1.4,1.4,11,['#ef7a50','#d9563a','#b83c17'])+pg('#f6b89f',P(.1,.1,1),P(1.9,.1,1),P(1.9,1.9,1),P(.1,1.9,1))+box(.36,.36,3,1.28,1.28,10,['#ef7a50','#d9563a','#b83c17'])+box(.42,.42,13,1.16,1.16,3,['#eab273','#c98848','#a86c34'])+bb(1,1,16,(a,b)=>`<ellipse cx="${a}" cy="${b}" rx="12" ry="6" fill="#8a5a34"/><circle cx="${a-4}" cy="${b-3}" r="4" fill="#ff9a2e"/><circle cx="${a+4}" cy="${b-3}" r="4" fill="#ff9a2e"/><circle cx="${a}" cy="${b-7}" r="4" fill="#ffb14f"/>`),
fridge:()=>box(.18,.16,0,.64,.6,52,['#f4f8fa','#e3ecef','#c3d0d6'])+fl(.761,.18,.82,33,1.5,'#a9b8bf')+fl(.762,.24,.28,38,9,'#8b99a8')+fl(.762,.24,.28,20,10,'#8b99a8')+fl(.762,.5,.62,40,6,'#ef5b2f'),
bearF:()=>el(.5,.6,0,18,8,'#0002')+bb(.55,.6,0,(a,b)=>`<g transform="translate(${a},${b})"><ellipse cx="-10" cy="-4" rx="8" ry="6" fill="#8a5a34"/><ellipse cx="10" cy="-4" rx="8" ry="6" fill="#8a5a34"/><ellipse cy="-16" rx="15" ry="16" fill="#a9713f"/>${O<2?`<ellipse cx="${O?3:-3}" cy="-13" rx="9" ry="10" fill="#e3c08f"/>`:""}<circle cx="-10" cy="-47" r="6" fill="#a9713f"/><circle cx="10" cy="-47" r="6" fill="#a9713f"/><circle cy="-37" r="14" fill="#a9713f"/>${O<2?`<g transform="translate(${O?4:-4},0)"><ellipse cy="-33" rx="6" ry="5" fill="#e3c08f"/><circle cx="-5" cy="-40" r="1.800" fill="#17242b"/><circle cx="5" cy="-40" r="1.800" fill="#17242b"/><ellipse cy="-35" rx="2.200" ry="1.600" fill="#17242b"/><path d="M-6-24l6 3 6-3v7l-6-3-6 3z" fill="#c9421a"/></g>`:`<circle cx="${O===2?5:-5}" cy="-9" r="5" fill="#8a5a34"/>`}</g>`),
tankF:()=>box(.08,.22,0,.84,.5,12,W3)+box(.1,.24,12,.8,.46,22,['#bfe9fa','#6fd0ee','#4db6e6'])+fl(.701,.1,.9,12,4,'#f3dd9f')+fb(.239,.1,.9,12,4,'#f3dd9f')+bb(.5,O<2?.71:.23,23,(a,b)=>`<g transform="translate(${a},${b}) scale(${O%2?-1:1},1)"><path d="M-10 -4q6-6 11 0l5-4v8l-5-4q-5 6-11 0z" fill="#ef5b2f"/><path d="M4 6q6-6 11 0l5-4v8l-5-4q-5 6-11 0z" fill="#ffd23e"/></g>`),
piano:()=>box(.08,.12,0,1.84,.34,38,['#333','#23303a','#17242b'])+box(.08,.46,0,1.84,.28,20,['#333','#23303a','#17242b'])+pg('#fff',P(.14,.5,20.500),P(1.86,.5,20.500),P(1.86,.72,20.500),P(.14,.72,20.500))+Array.from({length:14},(_,i)=>i%7==2||i%7==6?'':pg('#17242b',P(.22+i*.115,.5,21),P(.28+i*.115,.5,21),P(.28+i*.115,.62,21),P(.22+i*.115,.62,21))).join(''),
scopeF:()=>el(.5,.5,0,14,7,'#0002')+ln('#8a5a34',3,P(.5,.5,24),P(.25,.4,0))+ln('#8a5a34',3,P(.5,.5,24),P(.75,.4,0))+ln('#8a5a34',3,P(.5,.5,24),P(.5,.85,0))+ln('#27507f',10,P(.5,.18,21),P(.5,.66,37))+ln('#ffd23e',13,P(.5,.68,38),P(.5,.86,44))+ln('#17343f',5,P(.5,.1,18),P(.5,.16,20)),
globe:()=>el(.5,.5,0,12,6,'#0002')+box(.36,.36,0,.28,.28,4,W3)+bb(.5,.5,4,(a,b)=>`<path d="M${a} ${b}v-8" stroke="#8a5a34" stroke-width="3"/><circle cx="${a}" cy="${b-20}" r="14" fill="#3aa3d8"/><g transform="translate(${a},${b}) scale(${O%2?-1:1},1)"><path d="${O<2?"M-10-26q6-6 11-2-2 5 2 8-6 6-9 2zM3-14q6-4 8 0-3 6-8 5z":"M-3-31q9-2 12 5-3 8-8 6-6-4-4-11zM-11-17q5-2 6 3-1 4-3 3z"}" fill="#46a957"/><path d="M-12-34a18 18 0 1 0 24 27" fill="none" stroke="#d99a1a" stroke-width="2.500"/></g>`),
fireF:()=>box(.06,.12,0,.88,.44,40,['#c96f4f','#cf7857','#a5543a'])+box(.02,.08,40,.96,.52,4,['#eab273','#c98848','#a86c34'])+fl(.561,.22,.78,0,24,'#17242b')+(O<2?bb(.5,.57,2,(a,b)=>`<path d="M${a} ${b}q-12-6-4-18 2 5 5 4 0-8 5-12 10 14 2 25z" fill="#ff9a2e" transform="translate(0,3)"/><path d="M${a+1} ${b+2}q-6-4-1-11 6 5 1 11z" fill="#ffe46b"/>`):''),
throne:()=>box(.14,.14,0,.72,.72,12,['#c9421a','#d99a1a','#b57a10'])+box(.14,.14,12,.72,.14,44,['#ffe07a','#ffd23e','#d99a1a'])+fl(.281,.24,.76,16,34,'#c9421a')+box(.14,.28,12,.12,.56,10,['#ffe07a','#ffd23e','#d99a1a'])+box(.74,.28,12,.12,.56,10,['#ffe07a','#ffd23e','#d99a1a'])+bb(.5,.2,57,(a,b)=>`<path d="M${a-10} ${b}l-2-12 7 5 5-9 5 9 7-5-2 12z" fill="#ffd23e"/>`),
bones:()=>box(.06,.2,0,1.88,.6,6,['#8b99a8','#6d7f8d','#5b6b78'])+bb(1,.5,6,(a,b)=>`<g transform="translate(${a},${b}) ${["skewY(26)","skewY(-26)","scale(-1,1) skewY(-26)","scale(-1,1) skewY(26)"][O]}" fill="none" stroke="#fff6e2" stroke-width="3.500" stroke-linecap="round"><path d="M-46-18q18-14 36-14t30-12"/><path d="M-26-26v14M-18-28v18M-10-30v18M-2-32v16M-22 0l4-14M-6 0l-2-16M-6 0h6M-22 0h6"/><path d="M18-52q14-8 24 2l-2 6-16 2q-8-2-6-10z" fill="#fff6e2" stroke="none"/><circle cx="28" cy="-51" r="2" fill="#17343f" stroke="none"/></g>`),
rocket:()=>el(.5,.5,0,18,8,'#0002')+bb(.5,.5,2,(a,b)=>`<g transform="translate(${a},${b})"><path d="M-13-14l-9 14h12zM13-14l9 14H10z" fill="#c9421a"/><path d="M-13-4q-3-44 13-68 16 24 13 68z" fill="#f4f8fa"/><path d="M0-72q9 13 12 28h-24q3-15 12-28z" fill="#ef5b2f"/>${O<2?`<g transform="translate(${O?4:-4},0)"><circle cy="-34" r="7" fill="#17343f"/><circle cy="-34" r="5" fill="#8ad3f2"/></g>`:""}<path d="M-13-4h26l-3 5h-20z" fill="#6d7f8d"/></g>`),
castle:()=>box(.1,.1,0,1.8,1.8,5,['#8fcf5f','#7ab84d','#5f963a'])+[[.25,.25],[1.35,.25]].map(([x,y])=>box(x,y,5,.4,.4,42,['#fff','#eef0f4','#c5cad6'])+roof(x-.05,y-.05,47,.5,21,'#7d5bb0','#5b3f8c')).join('')+[[.65,.4,.7,1.1],[.4,.65,.25,.7],[1.35,.65,.25,.7]].map(([x,y,w,d])=>box(x,y,5,w,d,24,['#fff','#eef0f4','#c5cad6'])).join('')+box(.75,.7,29,.5,.5,26,['#fff','#f7f8fb','#c5cad6'])+roof(.7,.65,55,.6,25,'#e8628e','#b93c68')+fl(1.501,.85,1.15,5,15,'#8a5a34')+[.25,1.35].map(x=>box(x,1.35,5,.4,.4,32,['#fff','#eef0f4','#c5cad6'])+roof(x-.05,1.3,37,.5,19,'#7d5bb0','#5b3f8c')).join('')};
/* 画面の上で重なるか */
const hit=(a,b)=>[[0,2,1],[0,4,32],[2,4,32]].every(([i,j,k])=>a[i]-a[j+1]/k<b[i+1]-b[j]/k-1e-6&&b[i]-b[j+1]/k<a[i+1]-a[j]/k-1e-6);
{const u={box,fl,fb,bb,pg,P,X,ln,el,o:()=>O};Object.assign(FD0,S_FD(u),M_FD(u),M_RUG(u),M_FD2(u),M_FD3(u),M_FD4(u),M_FD5(u))}
/* a が b より奥（または下）なら1、手前なら2 */
const sep=(a,b)=>{let r=0;for(let i=0;i<6;i+=2){if(a[i+1]<=b[i]+1e-6&&a[i]<b[i+1]-1e-6)r|=1;if(b[i+1]<=a[i]+1e-6&&b[i]<a[i+1]-1e-6)r|=2}return r};
const sort=s=>{const l=s.split('\x01').slice(1).map(t=>{const[k,v]=t.split('\x02');return{b:k.split(',').map(Number),v}}),n=l.length,bf=l.map(()=>[]);
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(!hit(l[i].b,l[j].b))continue;const r=sep(l[i].b,l[j].b);if(r<2)bf[j].push(i);else if(r===2)bf[i].push(j)}
const done=Array(n).fill(false);let out='';for(let c=0;c<n;c++){let k=l.findIndex((_,i)=>!done[i]&&bf[i].every(j=>done[j]));if(k<0)k=done.indexOf(false);done[k]=true;out+=l[k].v}return out};
const memo={};return Object.fromEntries(Object.keys(FD0).map(id=>[id,(o=0)=>memo[id+o]??=(O=o,W=FID[id].w,D=FID[id].d,sort(FD0[id]()))]))}})();
/* 向きを変えたときの幅と奥行き。SAME はどの向きも同じ形 */
const turned=(f,o)=>o%2?{...f,w:f.d,d:f.w}:f,SAME=[...VASE,'rug1','nkuma','nkino','nrlamp','nwave','nhumi','cball','ctrash','ctramp','chibachi','rami','cush','low','light','plant','kotatsu','mtable','mdrop','mproj','mstool','tstool','tbeads','rcheck','rflow','rlemon','rsuika','rmoko','rbig','rging','rpersia',...['mori','umi','okashi','hoshi','street','classic','neko','dino','yuki','yume','mahou','oshiro','idol','nordic','chic'].map(s=>s+'_light'),'umi_rug','wafu_rug','classic_rug'];
/* 部屋の一覧で使う、床に置く家具の種類 */
const KINDS=[['bed','ベッド'],['desk','つくえ・台'],['chair','いす・ソファ'],['shelf','たな・箱'],['light','明かり'],['green','植物'],['fun','遊び・音楽'],['etc','そのほか']],KIND_OF={bed:'bed bunk mloft',desk:'nwave nthree ncafe cping ckit desk low kotatsu mtable mdress mpc tdine tgaku tmishin',chair:'nrsofa nbar nclear ntulip czaisu cbench cball chair cush sofa throne msofa mgame mstool mflow trock thamm tbeads tleath tstool',shelf:'nnui nwagon nhang cbox ctansu ckai ccup shelf chest mcase track',light:'nkuma nkino nrlamp ncandle light mdrop mproj',green:'neuca ngrass cpaki cbon ctul plant mmons tsabo tsun '+VASE.join(' '),fun:'narcade nscreen cmoku ctri ctsumi cguit ceasel ctramp cslide tv bearF piano scopeF globe bones rocket castle mtent trecord ttrain tdrum'};
const kindOf=f=>f.z!=='on'?f.z:f.s?f.id.split('_')[1]:(KINDS.find(([k])=>(KIND_OF[k]||'').split(' ').includes(f.id))||['etc'])[0];
const TAG={n:'流行',t:'定番'};
/* 壁かけ：f(z座標つきで四角をはる関数) */
const WD={window:q=>q(.1,.9,34,34,'#fff')+q(.16,.84,37,28,'#8ad3f2')+q(.48,.52,37,28,'#fff')+q(.1,.26,34,36,'#ef7a50')+q(.74,.9,34,36,'#ef7a50'),
wclock:q=>q(.26,.74,42,24,'#8a5a34')+q(.31,.69,44.500,19,'#fff')+q(.485,.515,53,8,'#17343f')+q(.5,.62,52.500,1.8,'#17343f'),
poster:q=>q(.2,.8,34,34,'#bfe9fa')+q(.2,.8,34,9,'#3aa3d8')+q(.34,.58,48,9,'#ef5b2f')+q(.58,.68,50,5,'#ffd23e'),
pic:q=>q(.08,.92,38,28,'#d99a1a')+q(.14,.86,41,22,'#cfeefa')+q(.14,.86,41,7,'#46a957')+q(.3,.44,48,8,'#6d7f8d')+q(.5,.7,48,11,'#8b99a8')};
Object.assign(WD,M_WD);
const PAPER={p0:['#fff6e2','#efe2c4'],p1:['#fbe0e8','#f3c6d5'],p2:['#dbeaf5','#c4dbeb'],p3:['#27365c','#1d2a4a'],...S_PAPER,...M_PAPER},FLOOR={f0:['#e0b070','#d5a261'],f1:['#8fcf8a','#84c47f'],f2:['#c9d08a','#bcc47c'],f3:['#ffe07a','#ffd23e'],...S_FLOOR,...M_FLOOR};
