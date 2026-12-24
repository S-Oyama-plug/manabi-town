/* 使い方の説明。初めて開いた画面で1回だけ出す。あとからは「使い方」のボタンで読める。
 * GD の1枚：h 見出し、p 説明、s 絵、r 「現実では」、q たしかめ問題 {t 問い, a [正しい答え, ほかの答え…], e わけ} */
const gRow=(...l)=>`<div class="gfl">${l.join('<u>→</u>')}</div>`,gIc=(s,t)=>`<i>${s}<small>${t}</small></i>`,gB=(k,r=1)=>svgOf(k,r,84),
gBar=(l)=>`<div class="gbr">${l.map(([t,v,m,c])=>`<div><span>${t}</span><b style="width:${Math.max(2,56*v/m)}%;background:${c}"></b><em>${yen(v)}</em></div>`).join('')}</div>`;
const GD={
go:{n:'問題をとく',l:()=>[
 {h:'問題をといて、素材を集めよう',s:gRow(gIc(icon('wood',40),'木'),gIc(icon('stone',40),'石'),gIc(icon('iron',40),'鉄')).replaceAll('→',''),p:'行く場所で、問題ともらえる素材が変わる。漢字の読みは木と葉、漢字の書きは石とレンガ、計算は鉄とガラス。'},
 {h:'給料も、もらえる',s:icon('coin',64),p:`1問正解するごとに、給料が${yen(QPAY)}入る。10問のうち7問以上正解するとクリアで、町の時間が進む。8問以上なら、金ももらえる。`},
 {h:'まちがえても、だいじょうぶ',p:'まちがえた問題は、同じ回の中でもう一度出る。次の日からの問題にもまざる。答えを読んで、つぎに正解しよう。'}]},
write:{n:'漢字を書く',l:()=>[{h:'わくの中に、漢字を書こう',p:'指かペンで、1画ずつゆっくり大きく書く。画の数と形を見て、合っているかを調べる。読み取れないときは、手本が出るので、なぞって練習できる。'}]},
time:{n:'町の時間',l:()=>[
 {h:'町の時間が進んだ',s:`<div>${phBar()}</div>`,p:'問題をクリアすると、朝、昼、夜と進む。3回クリアすると、町の1日がたつ。税金がたまり、工事も早く進む。'},
 {h:'町のカレンダー',s:`<b class="gbig">${tDate()}</b>`,p:`1か月は${MLEN}日、12か月で1年。クリアしなくても、現実の${MDAY}日で町の1か月がたつ。次の月まで、あと${tCal().left}日。`}]},
build:{n:'建てる',l:()=>[
 {h:'素材で、建物を建てよう',s:gRow(gIc(icon('wood',40),'素材'),gIc(site3(),'工事'),gIc(gB('house'),'完成')),p:`工事には時間がかかる。問題を1問正解すると、${quick()}分早く進む。`},
 {h:'家と仕事場を、両方ふやそう',s:gRow(gIc(gB('house'),'住人がふえる'),gIc(gB('bakery'),'働く')),p:'家を建てると住人がふえる。仕事場があると、住人が働いて、町にお金が入る。どちらかだけでは、町は大きくならない。'}]},
kazari:{n:'飾り',l:()=>[{h:'飾りで、町をにぎやかに',s:gRow(gIc(gB('fence'),'柵'),gIc(gB('fountain'),'噴水'),gIc(gB('sakura'),'さくら')).replaceAll('→',''),p:'飾りは工事がいらず、すぐ置ける。いらなくなったら「しまう」で、もう一度使える。飾り屋を建てると、柵や噴水もつくれる。'}]},
work:{n:'店のもうけ',l:()=>[
 {h:'もうけは、どうやって決まる？',s:gBar([['売り上げ',120000,120000,'#2f9c8c'],['給料',60000,120000,'#e0a21a'],['もうけ',60000,120000,'#d2451a']]),p:`売り上げから、働く人の給料を引いた残りが「もうけ」。1人が1か月に${yen(EARN)}を売り上げ、給料は${yen(PAY)}。`},
 {h:'人をふやしすぎると、赤字になる',p:'売り上げがふえるのは「ちょうどよい人数」まで。それより多いと、給料だけがふえて、もうけがへる。給料のほうが多くなると「赤字」。',r:'本物の店も、同じように考えて人をやとっている。家賃や材料のお金もかかるので、売り上げがそのまま、もうけになるわけではない。'},
 {h:'たしかめよう',q:{t:'売り上げが80,000円、給料が40,000円。もうけは？',a:['40,000円','80,000円','120,000円'],e:'80,000－40,000＝40,000（円）。'}},
 {h:'店を、ランクアップしよう',p:'働く人を決められた人数までふやし、素材をそろえると、ランクを上げられる。一度もうけがへっても、ランクが上がると、前より多くかせげるようになる。'}]},
house:{n:'家',l:()=>[
 {h:'家には、住人がくらす',s:gRow(gIc(gB('house',1),'3人'),gIc(gB('house',2),'6人')),p:'近くに、公園・店・病院か消防署があると、住める人がふえる。家の形や色は「見た目を変える」で選べる。'},
 {h:'家も、古くなる',p:`家は、町の${LIFE}年をかけていたんでいく。修理すると、いたみはなおる。${LIFE}年で寿命がくるので、取りこわして建てかえる。`,r:'本物の家も、屋根やかべを手入れしながら、長く使っている。'}]},
people:{n:'町に入るお金',l:()=>[
 {h:'町長に入るお金は、2つ',s:gRow(gIc(icon('coin',40),'問題の給料'),gIc(gB('bakery'),'町の税金')).replace('→','＋'),p:`問題をといてもらう給料と、町の税金。町の店や施設のもうけの5％が、税金として町に入る。`},
 {h:'税金は、何のためにある？',p:'みんなから少しずつ集めて、みんなのために使うお金が税金。このゲームでも、町の建物の修理などに使える。',r:'本物の税金は、学校、道路、消防や警察、ごみを集める仕事などに使われている。物を買うときの消費税も、税金の1つ。'},
 {h:'たしかめよう',q:{t:'もうけが100,000円の5％は、いくら？',a:['5,000円','500円','50,000円'],e:'5％は0.05。100,000×0.05＝5,000（円）。'}}]},
tax:{n:'税金の受け取り',l:()=>[{h:'税金がたまってきた',s:icon('coin',64),p:`右上の「受け取る」を押すと、もらえる。問題を5問とくと押せる。たまるのは1か月分（現実の${MDAY}日）までなので、ときどき受け取ろう。`}]},
rank:{n:'町のランク',l:()=>[{h:'町のランクを上げられる',p:'左上の「ランクを上げる」を押そう。町が広くなり、新しい建物を建てられる。つぎのランクに必要なものは、いつも左上に出ている。'}]},
tailor:{n:'服屋',l:()=>[
 {h:'服を、試着して選ぼう',s:face(S.me,110),p:'服を選ぶと、鏡で試着できる。品物は毎日変わる。値段が高い服ほど、1日や1週間に買える数が少ない。'},
 {h:'買う前に、考えよう',p:'選ぶと「買うと のこり◯円」と出る。すぐ買わずに、1つだけ取り置きもできる。',r:'お金の使い道は「必要な物」と「ほしい物」に分けて考えると、使いすぎをふせげる。'}]},
furni:{n:'家具屋',l:()=>[{h:'家具を買って、部屋に置こう',s:gRow(gIc(fPic(FID.sofa,64),'買う'),gIc(gB('mayor'),'部屋に置く')),p:'買った家具は、町長の家の「部屋に入る」から置ける。同じシリーズでそろえると、まとまった部屋になる。品物は毎日変わる。'}]},
florist:{n:'花屋',l:()=>[
 {h:'花は、種から育てる',s:gRow(...[0,3,7,99].map((g,i)=>gIc(svgOf('flw',1,64,{f:'himawari',c:0,g}),['種','芽','つぼみ','花'][i]))),p:'種を買って町に植え、問題に正解すると育つ。植えた花は、全部いっしょに1つずつ育つ。何色の花かは、咲くまでわからない。',r:'本物のあさがおは、5月ごろに種をまくと、7月ごろから花が咲く。'},
 {h:'咲いた花は、図鑑にのる',p:'同じ花の花びんを、部屋にかざれるようになる。全部で57種類の花を、集めてみよう。'}]},
me:{n:'自分',l:()=>[{h:'着がえを楽しもう',s:face(S.me,110),p:'持っている服や髪型は、いつでも変えられる。気に入った組み合わせは「残す」で3つまで取っておける。顔や体を変えるには、服屋で売っている見た目変更チケットがいる。'}]},
room:{n:'自分の部屋',l:()=>[{h:'自分の部屋をつくろう',s:gRow(gIc(fPic(FID.bed,64),'選ぶ'),gIc(fPic(FID.bed,64,1),'回す'),gIc(gB('mayor'),'置く')),p:'下の家具を選んで、置く場所をタップする。置いた家具は、タップすると動かしたり回したりできる。壁紙や床も変えられる。★は、部屋のまとまりを表している。'}]},
aqua:{n:'水族館',l:()=>[{h:'調査隊を出して、生き物を集めよう',s:gRow(gIc(seaPic('medaka',0,60),'メダカ'),gIc(seaPic('madai',0,60),'マダイ'),gIc(seaPic('jin',0,60),'ジンベエザメ')).replaceAll('→',''),p:`遠い所ほど、時間がかかり、たくさん持ち帰る。何を持ち帰るかはランダムで、もう持っている生き物のこともある。問題に1問正解すると、調査が${EXQ}分早まる。種類がふえると、水族館の売り上げもふえる。`}]},
mus:{n:'博物館',l:()=>[{h:'化石や、昔の物を集めよう',s:gRow(gIc(musPic('ammo',0,60),'化石'),gIc(musPic('suisho',0,60),'鉱物'),gIc(musPic('haniwa',0,60),'昔の物')).replaceAll('→',''),p:`水族館と同じように、調査隊を出して集める。遠い所ほど、時間がかかり、たくさん持ち帰る。何を持ち帰るかはランダムで、もう持っている物のこともある。問題に1問正解すると、調査が${EXQ}分早まる。見つけた物をタップすると、説明が読める。`}]},
look:{n:'家の見た目',l:()=>[{h:'家の形と色を選ぼう',s:gRow(gIc(gB('house'),'形'),gIc(gB('mayor'),'色')).replace('→',''),p:'屋根、壁、ドアの色やもようは、何回変えても無料。シリーズの形は、設計図を1回買うと、どの家にも使える。'}]},
bk_sv:{n:'貯金',l:()=>[
 {h:'銀行は、お金をあずける所',s:gRow(gIc(icon('coin',44),'あずける'),gIc(gB('bank'),'銀行'),gIc(icon('coin',52),'利息がつく')),p:'あずけたお金には「利息」がついて、少しずつふえる。1年でふえる割合を「利率」という。この銀行の利率は、年0.5％。',r:'銀行は、あずかったお金を会社や家を買う人に貸している。貸した相手から受け取る利子の一部が、利息になる。'},
 {h:'たしかめよう',q:{t:'10,000円を1年あずけると、利息はいくら？（利率は年0.5％）',a:['50円','500円','5,000円'],e:'0.5％は0.005。10,000×0.005＝50（円）。ここから税金が約20％引かれて、もらえるのは約40円。'}}]},
bk_tm:{n:'つみたてMISA',l:()=>[
 {h:'投資は、ふえることも、へることもある',s:kGraph('fund',bkNow()),p:'「投資信託」は、たくさんの会社の株などを、まとめて少しずつ買える商品。値段は毎日変わる。長くつづけるとふえることが多いが、へることもある。',r:'「株」は、会社が仕事に使うお金を集めるために出すもの。会社がうまくいくと値段が上がり、うまくいかないと下がる。'},
 {h:'毎月、同じ金額ずつ買う',s:'<div class="gbr gm2"><div><span>値段が100円の月</span><b style="width:30%;background:#2f9c8c"></b><em>10個</em></div><div><span>値段が50円の月</span><b style="width:60%;background:#2f9c8c"></b><em>20個</em></div></div>',p:'毎月1,000円ずつ買うと、高い月は少なく、安い月は多く買える。買う時期を分けると、高いときにまとめて買う失敗をふせげる。'},
 {h:'すぐ使うお金は、投資しない',p:'来月の修理代や、ほしい物を買うお金は、貯金に残しておこう。毎月買える上限は、町長の月収の3分の1まで。'},
 {h:'たしかめよう',q:{t:'投資信託の説明で、正しいのはどれ？',a:['はらったお金より、へることがある','かならず、毎年ふえる','へった分は、銀行がはらってくれる'],e:'投資では、もとのお金が守られる約束はない。だから、使わないお金で、長くつづけるのが基本になる。'}}]},
bk_ln:{n:'借金',l:()=>[
 {h:'借りたお金は、利子を足して返す',s:gRow(gIc(icon('coin',44),'借りる'),gIc(icon('coin',56),'利子を足して返す')),p:'修理や取りこわしのお金が足りないときに借りられる。12か月に分けて、毎月1日に返す。利子の割合（金利）は、年3.8％。返せない月があると、金利が上がる。',r:'本物の借金は、時間がたっても、かってになくならない。借りる前に、本当に返せるかを考える。こまったときは、1人でなやまず、家の人や相談する所に話す。'},
 {h:'たしかめよう',q:{t:'10,000円を、金利が年4％で1年借りた。利子はいくら？',a:['400円','40円','4,000円'],e:'4％は0.04。10,000×0.04＝400（円）。1年後に、全部で10,400円返すことになる。'}}]},
old:{n:'建物の修理',l:()=>[{h:'建物が、いたんできた',s:gRow(gIc(gB('bakery'),'新しい'),gIc(`<span class="gold2">${gB('bakery')}</span>`,'いたみ')),p:'そのままにすると、住める人や売り上げがへる。「建てる」の画面から、まとめて修理できる。早めに修理するほど、1回の修理代は少ない。',r:'本物の道路や橋、学校も、古くなる。町や市は、税金を使って、少しずつ直している。'}]},
dead:{n:'家の寿命',l:()=>[{h:'家に、寿命がきた',s:`<span class="gold2">${gB('house',2)}</span>`,p:`建てて${LIFE}年たった家は、もう修理できない。家をタップして取りこわし、新しい家を建てよう。取りこわしにも、お金がかかる。`}]}
};
function site3(){return`<svg viewBox="-40 -50 80 86" width="64" height="64" aria-hidden="true">${site(2,1,26)(0,0)}</svg>`}
/* いま開いている画面の説明の番号 */
function gCtx(){if(full()){const c=$('full').className;if(c==='quiz'){const z=Z&&Z.l[Z.i];return z&&z.t==='w'&&!Z.done&&!Z.first?'write':''}
  if(c==='shop')return $('full').querySelector('.fw')?'florist':SH&&SH.k||'';if(c==='bank')return BT==='tm'&&bkR()<2?'':'bk_'+BT;return{me:'me',room:'room',aq:bs('aquarium').length?'aqua':'',mus:bs('museum').length?'mus':'',house:'look',hana:'florist'}[c]||''}
 if(pan.k==='build')return pan.tab==='deco'?'kazari':'build';if(pan.k==='info'){const b=pan.b;return!b||b.r<1?'':b.k==='house'?'house':B[b.k].cap&&B[b.k].cap[0]?'work':''}
 return{go:'go',people:'people'}[pan.k]||''}
const gQuiet=()=>S.gd.off||S.intro<3||!$('modal').hidden;
/* k の説明を出す。i は何枚目か */
function guide(k,i=0,back=null){const l=GD[k].l(),g=l[i],last=i===l.length-1;S.gd[k]=1;save();const ans=g.q?shuf([0,1,2]):[];
 modal(`<div class="gu"><p class="gn">${GD[k].n}${l.length>1?`<span>${i+1}／${l.length}</span>`:''}</p><h2>${g.h}</h2>${g.s?`<div class="gs">${g.s}</div>`:''}${g.p?`<p>${g.p}</p>`:''}${g.r?`<div class="gr"><b>現実では</b>${g.r}</div>`:''}${g.q?`<p class="gq2">${g.q.t}</p><div class="ga">${ans.map(a=>`<button data-ga="${a}">${g.q.a[a]}</button>`).join('')}</div><p class="ge" role="status"></p>`:''}<div class="row gb">${i?'<button class="pl" id="gp0">もどる</button>':last?'':'<button class="pl" id="gpx">あとで読む</button>'}<button class="go" id="gp1">${last?'わかった':'つぎへ'}</button></div></div>`);
 const end=()=>{closeModal();if(back)back()};$('gp1').onclick=()=>last?end():guide(k,i+1,back);if($('gp0'))$('gp0').onclick=()=>guide(k,i-1,back);if($('gpx'))$('gpx').onclick=end;
 document.querySelectorAll('[data-ga]').forEach(e=>e.onclick=()=>{const ok=e.dataset.ga==='0';document.querySelectorAll('[data-ga]').forEach(x=>{x.disabled=true;if(x.dataset.ga==='0')x.className='ok'});if(!ok)e.className='ng3';document.querySelector('.ge').innerHTML=`<b>${ok?'正解！':'答えは、'+g.q.a[0]}</b><br>${g.q.e}`;if(ok)seOk()});$('gp1').focus({preventScroll:true})}
/* 画面が変わったら「使い方」のボタンを付け、初めての画面なら説明を出す */
let gT=0;function gLook(){const k=gCtx(),F=$('full');$('gp').hidden=!(k&&!full());if(full()&&k&&k!=='write'){const x=$('fx');if(x&&!F.querySelector('.guse')){const b=document.createElement('button');b.className='pl guse';b.textContent='使い方';b.onclick=()=>guide(gCtx()||k);x.before(b)}}
 clearTimeout(gT);if(k&&!S.gd[k]&&!gQuiet())gT=setTimeout(()=>{if(gCtx()===k&&!S.gd[k]&&!gQuiet())guide(k)},350)}
{const ob=new MutationObserver(gLook);ob.observe($('full'),{childList:true,attributes:true,attributeFilter:['hidden','class']});ob.observe($('sbody'),{childList:true});ob.observe($('sheet'),{attributes:true,attributeFilter:['hidden']})}
$('gp').onclick=()=>{const k=gCtx();if(k)guide(k)};
/* 町を見ているとき：起きたことを、初めてのときだけ説明する。つづけて出ないよう、間をあける */
let gLast=0;setInterval(()=>{if(!S||document.hidden||full()||pan.k||put||gQuiet()||Date.now()-gLast<12000)return;const k=[['time',S.ph||S.clk],['rank',!$('rup').hidden],['dead',S.b.some(dead)],['old',fixL().length],['tax',!$('take').hidden&&income()>0&&pot()>=1]].find(([k,c])=>c&&!S.gd[k]);if(k){gLast=Date.now();guide(k[0])}},1500);
/* つぎにやること：お願いの上に、いつも1つ出す。スマホでも見える */
function nextDo(){const tb=t=>()=>{pan.tab=t;openPan('build')},n=rankNeed(),on=k=>S.b.some(b=>b.k===k),mk=(k,t)=>{const d=B[k],l=Object.entries(d.c).filter(([m,v])=>S.mats[m]<v).map(([m])=>M[m][0]);return l.length?[`問題をといて、${l.join('と')}を集めよう（${d.n}の素材）`,()=>openPan('go')]:[t,tb(d.g)]};if(S.intro<3)return null;
 if(S.b.some(b=>dead(b)&&!b.site))return['寿命がきた家を、取りこわそう',tb('home')];if(!$('rup').hidden)return['町のランクを上げよう',rankUp];if(fixL().length)return['いたんだ建物を、修理しよう',tb('home')];
 if(S.ex.some(e=>e.ok))return['調査隊が帰ってきた。見つけた物を見よう',()=>openCol(S.ex.find(e=>e.ok).k)];
 if(!on('field'))return mk('field','畑を建てて、仕事をつくろう');if(!on('tailor'))return mk('tailor','服屋を建てて、服を買おう');
 if(n&&!n.r.soon){const p=n.l[0],o=n.l.slice(1).find(x=>!x[1]);if(!p[1]&&pop()-staff()<2)return mk('house',`家を建てて、住人を${n.r.pop}人にしよう`);if(o){const k=Object.keys(B).find(k=>B[k].n===o[0]);return k?mk(k,`${o[0]}を建てよう（${o[2]}）`):[`${o[0]}を建てよう（${o[2]}）`,tb('work')]}if(!p[1])return mk('house',`家を建てて、住人を${n.r.pop}人にしよう`)}
 if(S.rank&&!on('bank'))return mk('bank','銀行を建てて、貯金を始めよう');if(S.rank&&!on('florist'))return mk('florist','花屋を建てて、花を育てよう');if(S.rank>1&&!on('aquarium'))return mk('aquarium','水族館を建てて、生き物を集めよう');if(S.rank>1&&!on('museum'))return mk('museum','博物館を建てて、化石を集めよう');
 return['問題をクリアして、町の時間を進めよう',()=>openPan('go')]}
{const e=document.createElement('button');e.id='nxd';e.hidden=true;let go=null,tx='';e.onclick=()=>go&&go();$('side').prepend(e);
hud=(f=>function(){f();const d=nextDo();e.hidden=!d;if(!d)return;go=d[1];if(tx!==d[0]){tx=d[0];e.innerHTML=`<small>つぎにやること</small>${tx}`}})(hud)}
/* 設定：説明の一覧 */
drawSet=(f=>function(){f();const d=document.createElement('div');d.className='box';d.innerHTML=`<b>使い方</b><small>読みたいものを選ぼう</small><div class="chp">${Object.entries(GD).map(([k,g])=>`<button data-gk="${k}">${g.n}</button>`).join('')}</div><button class="pl" id="gof">${S.gd.off?'初めての画面で、説明を出す':'初めての画面でも、説明を出さない'}</button><button class="pl" id="gre">もう一度、最初から説明を出す</button>`;$('sbody').prepend(d);
 d.querySelectorAll('[data-gk]').forEach(e=>e.onclick=()=>guide(e.dataset.gk));$('gof').onclick=()=>{if(S.gd.off)delete S.gd.off;else S.gd.off=1;save();drawSet()};$('gre').onclick=()=>{S.gd={};save();toast('初めての画面で、また説明を出すよ');drawSet()}})(drawSet);
if(S){hud();gLook()}
