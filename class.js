/* 教室モード。7割ほど進んだ見本の町を、児童の町とは別の保存場所（KEYC）で開き、日付を好きなだけ進める。先生が画面に映して使う
 * 入り方：教師モードの画面のボタンだけ。開いたままページを読み直しても続くように、このタブの間だけ印（KEYT）を残す。自然には日付が進まず、アナリティクスとプレイ時間にも数えない
 * CLS は game.js にある。1 のあいだ、時間の止め方（away）と記録（logQ・logOpen）が変わる */
const KEYC='manabi-town-class',KEY1=KEY,KEYT='mt-class',cTab=v=>{try{if(v===undefined)return sessionStorage.getItem(KEYT);v?sessionStorage.setItem(KEYT,'1'):sessionStorage.removeItem(KEYT)}catch(e){}};
/* 見本の町。開いた日によらず、いつも同じ形になる。D 町の日（8年目の4月1日） */
function classTown(){const s=fresh(),D=(7*12+3)*MLEN,now=Date.now(),use=new Set();s.b=[];s.name='教室の町';s.intro=3;s.rank=2;s.clk=D;s.gd={off:1};s.tot=1200;
 let id=1;const put=(k,x,y,r=1,o={})=>{for(let i=0;i<B[k].s;i++)for(let j=0;j<B[k].s;j++)use.add(x+i+','+(y+j));s.b.push({id:id++,k,x,y,r,s:0,...o})};
 const HF=['san','yose','futago','naname','taira','dome','maru','tou','hoso','mori','neko','nordic','classic','umi','wafu','okashi'];
 /* 建物 [種類, x, y, ランク, 新しくしてからの月数]。月数が大きいほど、いたんでいる */
 for(const[k,x,y,r,m]of[['mayor',6,4,3,0],['bakery',2,5,1,3],['tailor',4,5,1,2],['furni',10,5,1,1],['bank',12,5,3,2],['florist',14,5,1,4],['grocery',2,7,1,9],['koumu',10,7,1,3],['library',12,7,1,2],['kazari',4,7,2,6],['field',0,10,2,2],['field',1,10,2,2],['field',2,10,1,5],['park',6,10,1,0],['hospital',14,8,1,2],['aquarium',15,15,1,1],['museum',10,14,1,2]])put(k,x,y,r,{a:D-m*MLEN});
 /* 家 [x, y, ランク, 建ててからの年, 修理してからの月数] */
 [[0,5,2,7,30],[1,5,2,6,20],[3,5,1,6,8],[5,5,1,5,60],[11,5,2,5,12],[13,5,1,4,20],[15,5,1,4,6],[16,5,1,2,10],[1,7,1,5,24],[3,7,2,4,10],[5,7,1,3,18],[11,7,1,3,12],[13,7,1,2,16],[1,2,1,1,6],[3,2,1,1,4],[12,2,1,1,9],[14,2,1,2,12]].forEach(([x,y,r,yr,m],i)=>put('house',x,y,r,{a:D-Math.min(m,yr*12)*MLEN,bt:D-yr*12*MLEN,v:{f:HF[i%HF.length],r:-1,w:-1,d:-1,p:0,t:0}}));
 /* 学校は工事中。町の15日で完成する */
 put('school',10,10,0,{site:{to:1,ms:3*DAY,end:now+3*DAY}});
 for(let x=0;x<18;x++)put('path',x,6);for(let y=0;y<18;y++)if(y!==6)put('path',8,y);for(let x=0;x<18;x++)if(x!==8)put(x<8?'pathW':'pathB',x,17);for(let x=0;x<17;x++)if(x!==8)put('path',x,3);
 for(const[k,x,y]of[['lamp',7,5],['lamp',9,5],['lamp',7,7],['lamp',9,7],['lamp',17,5],['lamp',7,16],['lamp',9,16],['fountain',6,8],['clock',16,7],['bench',5,9],['bench',7,9],['bench',5,16],['flower',5,8],['flower',7,8],['flower',0,7],['flower',17,7],['pond',4,10],['post',9,4],['kanban',7,4],['swing',5,11],['suna',6,11],['picnic',7,11],['yatai',3,16],['jihan',9,2],['fusha',3,11],['sd_neko',6,16],['sd_mori',1,16],['statue',12,16],['flag',16,10],['well',4,12],['sd_yuki',10,16],['sakura',0,2],['sakura',2,2],['sakura',5,2],['sakura',10,2],['sakura',13,2],['sakura',16,2],['tulip',4,2],['ajisai',11,2],['hedge',14,10],['hedge',14,11],['hedge',12,11],['momiji',0,16],['momiji',2,16],['momi',14,16],['tree',0,0],['tree',3,0],['tree',6,0],['tree',10,0],['tree',13,0],['tree',16,0],['tree',1,1],['tree',4,1],['tree',11,1],['tree',15,1],['tree',0,14],['tree',3,14],['tree',6,14],['tree',10,14],['tree',13,14],['tree',1,18],['tree',4,18],['tree',7,18],['tree',11,18],['tree',14,18],['tree',2,12],['tree',7,12],['tree',16,12]])if(!use.has(x+','+y))put(k,x,y);
 [['himawari',0],['cosmos',1],['pansy',2],['bara',0],['lavender',0],['yuri',1],['dahlia',2],['suisen',0]].forEach(([f,c],i)=>put('flw',[9,10,11,12,13,1,2,4][i],[12,12,12,12,12,14,14,14][i],1,{f,c,g:i===5?8:FLID[f].need}));
 /* 集めた物は、どれも7割 */
 const s7=l=>l.filter((_,i)=>i%10<7);s.own=[...new Set([...s.own,...s7(WEAR.filter(w=>w.r)).map(w=>w.id),...['classic','neko','mori'].flatMap(k=>setW(k).map(w=>w.id))])];
 s.fown=[...new Set([...s.fown,...s7(Object.values(FID).filter(f=>f.r)).map(f=>f.id),...['nordic','neko'].flatMap(k=>setF(k).map(f=>f.id))])];s.plan=Object.keys(HFORM).filter(k=>HFORM[k].s&&HF.includes(k)||['yuki','hoshi','street','modern','yume'].includes(k));s.fl=s7(FLALL);s.aqua=SEA_LIFE.slice(0,10).map(x=>x[0]);s.mus=MUS_LIFE.filter((_,i)=>i<12||i>17).map(x=>x[0]);s.ex=[{k:'mus',p:3,ids:['inseki','ammo','bara','suisho','haniwa'],ms:EXS[3][1],end:now+EXS[3][1]}];
 s.sets={};for(const k of['mori','umi','neko','classic'])s.sets[k+'W']=1;for(const k of['neko','nordic'])s.sets[k+'R']=1;
 s.me={...s.me,fit:'',outer:'',top:'classic',bottom:'classic',shoe:'classic',hat:'classic',bag:'classic'};
 s.room=sample('nordic');s.room2=sample('neko');for(const k of MK)s.mats[k]=k==='gold'?30:250;s.coin=150000;s.coinT=now;s.seed=[{f:'bara',c:1,g:0},{f:'cosmos',c:0,g:0}];
 /* 銀行。3年前から、毎月つみたててきた形にする */
 const n=dayN()+Math.floor(D/(MLEN/MDAY)),f=s.bk.f;for(const[k,m]of[['fund',3000],['jp',1000],['bond',1000]]){f[k]={mon:m,u:0,pay:0};for(let i=36;i>0;i--){f[k].u+=m/px(k,n-i*MDAY);f[k].pay+=m}}
 s.bk={...s.bk,n,mo:Math.floor(D/MLEN),sv:500000,ln:60000,lp:10000,log:[[D-36*MLEN,'つみたてを始めた'],[D-6*MLEN,'修理のために120,000円借りた']]};
 uid=id;return check(JSON.parse(JSON.stringify(s)))}

let CU=[],CM='',CO=true;
const cBox=document.createElement('section');cBox.id='cls';cBox.hidden=true;cBox.setAttribute('aria-label','教室モード');document.body.append(cBox);
const cLoad=t=>{S=t;boot2();drawCls()};
function openClass(){if(CLS)return;saveNow();clearTimeout(saveT);CLS=1;KEY=KEYC;cTab(1);CU=[];CM='';let t=null;try{t=load()}catch(e){}cLoad(t||classTown());setTimeout(()=>CLS&&whole(),50)}
function leaveClass(){if(!CLS)return;saveNow();clearTimeout(saveT);CLS=0;KEY=KEY1;cTab(0);closePan();cLoad(load()||fresh())}
/* n 日進める。町の1日ずつ、税金・工事・いたみ・銀行を進める。税金は月が変わるたびに自動で受けとる */
function classGo(n){n=Math.floor(n);if(!CLS||!(n>0))return;n=Math.min(1800,n);CU.push(JSON.stringify(S));CU=CU.slice(-10);
 const tot=()=>S.bk.sv+sum(KABU,k=>valF(k[0],bkNow())),a={b:tot(),c:S.coin,o:fixL().length,d:S.b.filter(dead).length,s:sites().length};let tax=0;
 for(let i=0;i<n;i++){const m=tCal().m;S.clk++;S.coinT-=TDAY;for(const b of sites())b.site.end-=TDAY;for(const e of S.ex)e.end-=TDAY;for(const b of sites())if(b.site.end<=Date.now())classDone(b);
  if(tCal().m!==m){const v=Math.trunc(income());tax+=v;S.coin=Math.max(0,S.coin+v)}bankRun()}S.tm=Math.floor(tDays()/MLEN);S.tx=0;
 S.a5=0;const o=fixL().length,d=S.b.filter(dead).length,df=v=>(v<0?'－':'＋')+yen(Math.abs(Math.round(v)));
 CM=[`${n}日進めた`,tax&&`税金 ${df(tax)}`,`銀行 ${df(tot()-a.b)}`,sites().length<a.s&&`工事が${a.s-sites().length}つ完成`,o>a.o&&`いたんだ建物 ${a.o}→${o}`,d>a.d&&`寿命の家 ${a.d}→${d}`].filter(x=>x).join('、');
 IMG.clear();ground=null;after();if(!$('full').hidden&&$('full').className==='bank')drawBank();if(pan.k)drawPan();drawCls();saveNow()}
/* 進めている途中の完成は、お祝いを出さずに記録だけする */
function classDone(b){b.r=b.site.to;b.site=null;b.m=0;b.a=tDays();if(b.k==='house')b.bt=b.a;autoStaff();note(`${bname(b)}が${b.r>1?`ランク${b.r}になった`:'完成した'}`)}
function drawCls(){cBox.hidden=!CLS;document.body.classList.toggle('clsm',!!CLS);if(!CLS)return;cShow();
 cBox.innerHTML=`<header><b>教室用</b><span>${tDate()}</span><button class="pl" id="cfold" aria-expanded="${CO}">${CO?'小さく':'日付を進める'}</button></header>${CO?`<div class="cg"><button class="go" data-n="1">1日</button><button class="go" data-n="${MLEN}">1か月</button><button class="go" data-n="${MLEN*12}">1年</button></div><form id="cfm"><input id="cn" type="number" min="1" max="1800" inputmode="numeric" aria-label="進める日数" placeholder="日数"><button class="pl">日進める</button></form><p role="status">${CM||`1か月は${MLEN}日、1年は${MLEN*12}日。日付は、おしたときだけ進む`}</p><div class="cg"><button class="pl" id="cu" ${CU.length?'':'disabled'}>ひとつ前にもどす</button><button class="pl" id="c0">最初の町にもどす</button></div><button class="pl" id="cx">教室モードを終わる</button>`:''}`;
 cBox.querySelectorAll('[data-n]').forEach(e=>e.onclick=()=>classGo(+e.dataset.n));$('cfold').onclick=()=>{CO=!CO;drawCls()};if(!CO)return;
 $('cfm').onsubmit=e=>{e.preventDefault();const n=Math.floor(+$('cn').value);if(!(n>=1&&n<=1800)){CM='1から1800までの数を入れてください';return drawCls()}classGo(n)};
 $('cu').onclick=()=>{const t=check(JSON.parse(CU.pop()));CM='ひとつ前にもどした';keep(()=>cLoad(t))};let sure=0;$('c0').onclick=()=>{if(!sure){sure=1;$('c0').textContent='もう一度おすともどる';return}CU.push(JSON.stringify(S));CM='最初の町にもどした';keep(()=>cLoad(classTown()))};$('cx').onclick=leaveClass}
/* もどすときに、銀行を開いていたら開いたままにする */
const keep=f=>{const bk=!$('full').hidden&&$('full').className==='bank',t=BT;f();if(bk&&bkR()){openFull('bank');BT=t;drawBank();cShow()}};
/* 問題・店・部屋の画面では、じゃまにならないようにかくす。銀行では出しておく */
const cShow=()=>{cBox.classList.toggle('off',!$('full').hidden&&$('full').className!=='bank'||!$('modal').hidden||!!put)};
let cD='';setInterval(()=>{if(!CLS)return;cShow();const d=tDate();if(d!==cD){cD=d;const e=cBox.querySelector('header span');if(e)e.textContent=d}},200);
/* 設定：見本の町を児童の町にうつせないように、うつす・やり直すの欄をかくす */
drawSet=(f=>function(){f();if(!CLS)return;for(const i of['ex','rs'])$(i)?.closest('.box').remove()})(drawSet);
drawTeach=(f=>function(){f();if(!TM.in||CLS)return;const e=document.createElement('section');e.className='tb';e.innerHTML='<h2>教室モード</h2><p>7割ほど進んだ見本の町を開き、日付を好きなだけ進められます。大きな画面に映して、銀行や老朽化のしくみを見せるときに使います。この端末の町は変わりません。</p><button class="go" id="tcl">教室モードを開く</button>';$('full').querySelector('header').after(e);$('tcl').onclick=()=>{closeFull();openClass()}})(drawTeach);
if(cTab())openClass();
