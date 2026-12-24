/* 銀行。現実の2日（MDAY）を、町の1か月として計算する（24日で1年）。利息と株の値段は毎日、つみたては町の毎月1日。金利と決まりは、2026年12月の日本の数字に合わせた
 * 貯金：普通預金 年0.5％／つみたてMISA（NISA をもとにした、町の制度）：投資信託を毎月1日に買う。もうけに税金はかからない。1か月に買えるのは、町長の月収の3分の1まで（多くても10万円。制度の上限の年120万円に合わせた）
 * 値段は銀行の日付から決まる。日付が同じ町どうしなら、値段も同じ。読みこみ直しても変わらない */
const BK={save:.005,tax:.20315,y:12*MDAY,cap:1200000,fee:.001,loan:.038,late:.146,base:Math.floor(Date.UTC(2026,9,1)/864e5)};
/* 投資信託：[番号, 名前, 平均の伸び（年）, 値動きの大きさ（年）, はじめの値段, 世界の株につられる割合, 説明]。銀行ランク2で世界の株、ランク3で全部 */
const KABU=[['fund','世界の株',.06,.17,100,1,'世界中の会社の株を、まとめて少しずつ買う'],['jp','日本の株',.05,.19,100,.7,'日本の会社の株を、まとめて少しずつ買う'],['half','株と債券',.04,.09,100,.85,'株と債券を半分ずつ買う。株だけのときより、動きが小さい'],['bond','日本の債券',.02,.03,100,0,'国などにお金を貸して、利息をもらう。ふえ方も動きも小さい']],KID=Object.fromEntries(KABU.map(k=>[k[0],k]));
const dayN=(k=dkey())=>{const[y,m,d]=k.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,d)/864e5)};
const rnd01=(a,b)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+77,0xc2b2ae35);h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);return((h^h>>>15)>>>0)/4294967296};
const nrm=(a,b)=>Math.sqrt(-2*Math.log(1-rnd01(a,b)*.999999))*Math.cos(2*Math.PI*rnd01(a,b+500));
const PX={};let PM=MDAY;/* 日ごとの値段。世界の株の動きにつられる分と、それぞれの動きを合わせる。ときどき大きく下がる */
function px(id,n){const[,,mu,sg,p0,w]=KID[id],j=KABU.findIndex(k=>k[0]===id),l=PX[id]||(PX[id]=[p0]),t=Math.max(0,n-BK.base);for(let i=l.length;i<=t;i++){const m=nrm(i,1),z=j?w*m+Math.sqrt(1-w*w)*nrm(i,j+1):m,s=sg/Math.sqrt(12*PM),cr=rnd01(i,9)<.02/PM?-.1:0;l.push(l[i-1]*Math.exp(mu/12/PM-s*s/2+.002*sg/.17/PM+s*z+cr*sg/.17))}return l[t]}
/* 1か月が md 日だったころの値段。日数が変わっても、持っている分の値打ちが変わらないように使う */
function pxOld(id,n,md){const sv={...PX};for(const k in PX)delete PX[k];PM=md;const v=px(id,n);PM=MDAY;for(const k in PX)delete PX[k];Object.assign(PX,sv);return v}
/* 問題で進んだ町の日数も数える。町の MLEN÷MDAY 日（現実の1日分）で、銀行の日付が1つ進む */
const bkOff=()=>Math.floor((S.clk||0)/(MLEN/MDAY)),bkNow=()=>Math.max(S.bk.n,dayN()+bkOff());
const f1=v=>Math.floor(v+1e-6).toLocaleString('ja-JP'),pc=v=>(v>=0?'＋':'－')+Math.abs(v*100).toFixed(1)+'％',sg1=v=>(v>=0?'＋':'－')+f1(Math.abs(v));
const fixBk=d=>{const n=v=>Number.isFinite(+v)?Math.max(0,+v):0,t=dayN();d=d&&typeof d==='object'?d:{};const q=Math.max(t,n(d.n)),ps=Array.isArray(d.pos)?d.pos:[];
 /* つみたてが1種類だったころの記録は、世界の株にする。信用取引の保証金は、貯金にもどす */
 const o=d.f&&typeof d.f==='object'?d.f:{fund:{mon:d.mon,pay:d.pay,u:d.md===MDAY?d.u:n(d.pay)/px('fund',q)}},f=Object.fromEntries(KABU.map(([id])=>{const v=o[id]&&typeof o[id]==='object'?o[id]:{};return[id,{mon:Math.min(BK.cap/12,Math.floor(n(v.mon))),u:n(v.u),pay:n(v.pay)}]}));
 return{md:MDAY,mo:Number.isInteger(d.mo)?d.mo:-1,ln:n(d.ln),lp:n(d.lp),od:d.od?1:0,sv:n(d.sv)+sum(ps,p=>n(p&&p.m)),n:n(d.n)||t,f,log:(Array.isArray(d.log)?d.log:[]).filter(x=>Array.isArray(x)&&x.length===2).map(x=>[n(x[0]),esc(String(x[1]))]).slice(-20)}};
const bkLog=(n,t)=>{S.bk.log.push([bkT(n),t]);S.bk.log=S.bk.log.slice(-20)};
/* 投資信託の、いまの金額・毎月の合計 */
const valF=(id,n)=>S.bk.f[id].u*px(id,n),monF=()=>sum(KABU,k=>S.bk.f[k[0]].mon),/* 1か月に買える上限。500円きざみで、少なくとも500円 */
capF=()=>Math.min(BK.cap/12,Math.max(500,Math.floor(salary()/3/500)*500)),openF=id=>bkR()>(id==='fund'?1:2);
/* 銀行の日付 n を、町の日数にする */
const bkT=n=>Math.max(0,Math.floor(tDays()-(bkNow()-n)*(MLEN/MDAY)));
/* 工事のための借金。町の1年に入る税金の3分の1まで（少なくとも25,000円）。12か月で、毎月1日に返す。返せないと、金利が上がり、新しく借りられない */
const loanMax=()=>Math.max(25000,Math.floor(income()*4/1000)*1000),loanLeft=()=>S.bk.od?0:Math.max(0,Math.floor(loanMax()-S.bk.ln));
function borrow(v,what){const k=S.bk;k.ln+=v;k.lp=Math.ceil(k.ln/12);bkLog(bkNow(),`${what}のために${yen(v)}借りた`)}
const loanInt=()=>Math.ceil(S.bk.ln*(S.bk.od?BK.late:BK.loan)/12),loanDue=()=>Math.ceil(Math.min(S.bk.ln,S.bk.lp))+loanInt();
function loanMonth(n){const k=S.bk;if(!(k.ln>0))return;const i=loanInt(),v=loanDue();if(k.sv+S.coin>=v){const a=Math.min(k.sv,v),c=Math.ceil(v-a);k.sv-=a;S.coin=Math.max(0,S.coin-c);k.ln=Math.max(0,k.ln-(v-i));k.od=0;if(k.ln<1){k.ln=k.lp=0;const t='銀行の借金を全部返した';bkLog(n,t);note(t)}else bkLog(n,`借金を${yen(v)}返した（うち利息${yen(i)}）`)}else{k.ln+=i;k.od=1;const t=`お金が足りなくて、借金の${yen(v)}を返せなかった。金利が年14.6％に上がる`;bkLog(n,t);note(t)}}
/* 月が変わっていたら、変わった月の数だけつみたてる。買えない月があれば1を返す */
function bkMonth(n,td){const k=S.bk,m=Math.floor(td/MLEN);let bad=0;if(k.mo<0||k.mo>Math.floor(tDays()/MLEN)){k.mo=m;return 0}while(k.mo<m){k.mo++;loanMonth(n);let room=capF();for(const[id]of KABU){const f=k.f[id],a=Math.min(f.mon,room);if(!a||!openF(id))continue;if(k.sv>=a){k.sv-=a;room-=a;f.u+=a/px(id,n);f.pay+=a}else bad=1}}return bad}
/* 利息・つみたてを、銀行の1日ずつ進める */
function bankRun(){const k=S.bk;if(!k)return;const to=dayN()+bkOff(),mo=k.mo;if(to<=k.n){if(bkMonth(k.n,tDays()))bkLog(k.n,'貯金が足りなくて、つみたてできない月があった');if(k.mo!==mo)save();return}let from=Math.max(k.n,to-400),am=k.sv,fz=0;for(let n=from+1;n<=to;n++){k.n=n;k.sv+=k.sv*BK.save/BK.y*(1-BK.tax);for(const[id]of KABU)k.f[id].u*=1-BK.fee/BK.y;
  if(bkMonth(n,bkT(n)))fz=1;
 }
 if(fz)bkLog(to,'貯金が足りなくて、つみたてできない月があった');save()}
const bkR=()=>Math.max(0,...bs('bank').map(b=>b.r));
/* 値段のグラフ。町の1年分（24日） */
function kGraph(id,n,w=600,h=150){const l=Array.from({length:BK.y+1},(_,i)=>px(id,Math.max(BK.base,n-BK.y+i))),a=Math.min(...l),b=Math.max(...l),y=v=>h-10-(h-20)*(v-a)/(b-a||1),x=i=>6+(w-12)*i/BK.y,e=l[BK.y],up=e>=l[0];return`<svg class="kg" viewBox="0 0 ${w} ${h}" role="img" aria-label="この1年の値段。いちばん安いとき${f1(a)}、いちばん高いとき${f1(b)}、いま${f1(e)}"><path d="M0 ${y(l[0])}H${w}" stroke="#9fb4ba" stroke-dasharray="4 5"/><path d="${l.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('')}" fill="none" stroke="${up?'#1d8a6b':'#c9421a'}" stroke-width="3" stroke-linejoin="round"/><circle cx="${x(BK.y)}" cy="${y(e)}" r="5" fill="${up?'#1d8a6b':'#c9421a'}"/></svg>`}
let BT='sv',BA=1000,BF='fund';
function openBank(){if(!bkR())return;closePan();bankRun();BT='sv';openFull('bank');drawBank()}
function drawBank(){const k=S.bk,n=bkNow(),R=bkR(),fv=sum(KABU,q=>valF(q[0],n)),pay=sum(KABU,q=>k.f[q[0]].pay),F=$('full'),chip=(k2,l,v,f=x=>x)=>`<div class="chp">${l.map(x=>`<button data-c="${k2}" data-v="${x}" aria-pressed="${String(v)===String(x)}">${f(x)}</button>`).join('')}</div>`,lock=r=>`<div class="bkb"><h2>銀行をランク${r}にすると使えるよ</h2><p>いまはランク${R}。銀行をタップすると、ランクアップできる。</p></div>`;let h='';
 if(BT==='sv')h=`<div class="bkb"><h2>貯金 <b class="big2">${f1(k.sv)}円</b></h2><p>利率は、年0.5％。利息は毎日少しずつつき、税金を約20％引いた分がふえる。</p><p>いまの貯金を1年（12か月）あずけると、利息は約${f1(k.sv*BK.save*(1-BK.tax))}円。へることはない。</p>${chip('BA',[1000,5000,10000,50000,'全部'],BA,x=>x==='全部'?x:yen(x))}<div class="row"><button class="go" data-b="in" ${(BA==='全部'?S.coin>0:S.coin>=BA)?'':'disabled'}>あずける</button><button class="pl" data-b="out" ${(BA==='全部'?k.sv>=1:k.sv>=BA)?'':'disabled'}>引き出す</button></div></div>`;
 else if(BT==='tm'){if(R<2)h=lock(2);else{if(!openF(BF))BF='fund';const[id,nm,mu,,,,ds]=KID[BF],f=k.f[id],v=valF(id,n),M=monF(),cp=capF(),rm=Math.max(0,cp-(M-f.mon)),ex=f.mon||Math.min(3000,rm||500),q=Math.pow(1+mu,1/12)-1,ft=ex*(Math.pow(1+q,120)-1)/q,gl=(a,b)=>`<b class="${a>=b?'up':'dn'}">${sg1(a-b)}円${b?`（${pc(a/b-1)}）`:''}</b>`;
  h=`<div class="bkb"><h2>つみたてMISA <b class="big2">${f1(fv)}円</b></h2><p>はらったお金 ${f1(pay)}円　もうけ ${gl(fv,pay)}</p><p>MISA（ミーサ）は、もうけに税金がかからない、町の投資のしくみ。投資信託を、毎月1日に決まった金額ずつ買う。</p><p>1か月に買えるのは、町長の月収の3分の1まで。いまの月収は${yen(salary())}（町の税金 ${yen(Math.max(0,taxIn()))}、問題の給料 ${yen(wageM())}）なので、上限は<b>${yen(cp)}</b>。</p><p>${M?`いまは1か月に${yen(M)}で、つぎは${tCal().m%12+1}月1日（町のあと${tCal().left}日）。`:''}</p>${M>cp?`<p class="dn">月収がへって、つみたてが上限をこえている。つぎに買うのは、上限の${yen(cp)}まで。</p>`:''}${Math.min(M,cp)>k.sv?'<p class="dn">貯金が足りないので、つぎのつみたてで買えない分がある。</p>':''}
  <h3>投資信託を選ぶ</h3><div class="fds">${KABU.map(([a,t])=>`<button data-c="fd" data-v="${a}" aria-pressed="${a===id}" ${openF(a)?'':'disabled'}><b>${t}</b><small>${openF(a)?k.f[a].pay||k.f[a].mon?`${f1(valF(a,n))}円<br>毎月 ${yen(k.f[a].mon)}`:'まだ買っていない':'銀行ランク3で買える'}</small></button>`).join('')}</div>
  <h3>${nm}</h3><p>${ds}。平均すると年に${mu*100}％くらいふえるが、へる年もある。</p>${kGraph(id,n)}<p>この1年で ${pc(px(id,n)/px(id,Math.max(BK.base,n-BK.y))-1)}　はらったお金 ${f1(f.pay)}円　いま ${f1(v)}円　もうけ ${gl(v,f.pay)}</p>
  <h3>毎月買う金額（貯金から）</h3><div class="chp">${[...new Set([0,500,1000,3000,5000,10000,30000,rm,f.mon])].sort((a,b)=>a-b).filter(a=>a<=rm||a===f.mon).map(a=>`<button data-c="mon" data-v="${a}" aria-pressed="${a===f.mon}">${a?yen(a)+(a===rm?'（上限）':''):'しない'}</button>`).join('')}</div><div class="cal2"><b>毎月${yen(ex)}を10年つづけると</b><small>はらうお金は${yen(ex*120)}。平均どおりにふえると約${yen(Math.round(ft/1000)*1000)}。値段は上がったり下がったりするので、この金額になるとはかぎらない。</small></div><div class="row"><button class="pl" data-b="half" ${v>=1?'':'disabled'}>半分売る</button><button class="pl" data-b="sell" ${v>0?'':'disabled'}>全部売る</button></div></div>`}}
 else if(BT==='ln')h=`<div class="bkb"><h2>借金 <b class="big2 ${k.ln?'dn':''}">${yen(Math.ceil(k.ln))}</b></h2>${k.ln?`<p>つぎは${tCal().m%12+1}月1日に、${yen(loanDue())}返す（うち利息${yen(loanInt())}）。貯金から先に引き、足りない分は手持ちから引く。</p>${k.od?'<p class="dn">返済がおくれている。金利は年14.6％になり、新しく借りられない。1回返すと、もとの金利にもどる。</p>':''}<h3>早めに返す（手持ちから）</h3><div class="row"><button class="pl" data-b="r1" ${S.coin>=Math.min(5000,Math.ceil(k.ln))?'':'disabled'}>${yen(Math.min(5000,Math.ceil(k.ln)))}返す</button><button class="go" data-b="ra" ${S.coin>=Math.ceil(k.ln)?'':'disabled'}>全部返す</button></div>`:'<p>いまは借金がないよ。</p>'}<p>借りられるのは、修理や取りこわしのお金が足りないとき。あと${yen(loanLeft())}まで借りられる（1年分の税金の3分の1まで。少なくとも25,000円）。</p><p>金利は年3.8％。12か月に分けて、毎月1日に返す。</p></div>`;
 F.style.background='#dbe6ef';F.innerHTML=`<div class="sh bk"><header><div><h1>銀行</h1><span>いまは、${tDate()}。12か月で1年。問題を30分とくか、現実の${MDAY}日で、町の1か月がたつよ</span></div><span class="cn">${icon('coin',26)}手持ち ${yen(S.coin)}</span><span class="cn">銀行の合計 ${f1(k.sv+fv)}円</span>${k.ln?`<span class="cn dn">借金 ${yen(Math.ceil(k.ln))}</span>`:''}<button class="pl" id="fx">とじる</button></header><div class="bkt">${[['sv','貯金'],['tm','つみたてMISA'],['ln','借金']].map(([a,b])=>`<button data-bt="${a}" aria-pressed="${BT===a}">${b}</button>`).join('')}</div><section class="bkm">${h}<div class="bkb"><h3>記録</h3>${k.log.length?`<ul class="lg">${[...k.log].reverse().map(([d,t])=>{return`<li><small>${d>15000?'前の記録':tDate(d)}</small> ${t}</li>`}).join('')}</ul>`:'<p>まだ記録はないよ。</p>'}</div></section></div>`;
 const re=()=>{save();const y=F.querySelector('.bkm').scrollTop,z=F.scrollTop;drawBank();F.querySelector('.bkm').scrollTop=y;F.scrollTop=z};$('fx').onclick=closeFull;on('[data-bt]',e=>{BT=e.dataset.bt;drawBank()},F);
 on('[data-c]',e=>{const{c,v}=e.dataset;if(c==='BA')BA=v==='全部'?v:+v;else if(c==='mon'){const f=k.f[BF];if(+v>f.mon&&monF()-f.mon+ +v>capF())return toast(`つみたては、全部で1か月に${yen(capF())}までだよ`);f.mon=+v;bkLog(n,+v?`${KID[BF][1]}のつみたてを、毎月${yen(+v)}にした`:`${KID[BF][1]}のつみたてをやめた`)}else BF=v;re()},F);
 on('[data-b]',e=>{const b=e.dataset.b;
  if(b==='in'){const a=BA==='全部'?S.coin:BA;if(a<1||S.coin<a)return;S.coin-=a;k.sv+=a;bkLog(n,`${yen(a)}あずけた`)}
  if(b==='out'){const a=BA==='全部'?Math.floor(k.sv):BA;if(a<1||k.sv<a)return;k.sv-=a;S.coin+=a;bkLog(n,`${yen(a)}引き出した`)}
  if(b==='r1'||b==='ra'){const a=b==='ra'?Math.ceil(k.ln):Math.min(5000,Math.ceil(k.ln));if(S.coin<a||!a)return;S.coin-=a;k.ln=Math.max(0,k.ln-a);if(k.ln<1){k.ln=k.lp=k.od=0;seDone()}bkLog(n,`借金を${yen(a)}早めに返した`)}
  if(b==='half'||b==='sell'){const f=k.f[BF],q=b==='half'?.5:1,a=valF(BF,n)*q,c=f.pay*q;f.u-=f.u*q;f.pay-=c;if(q===1)f.u=f.pay=0;k.sv+=a;bkLog(n,`${KID[BF][1]}を${f1(a)}円分売った（${sg1(a-c)}円）`)}
  re()},F)}
SHOPS.bank=shopL('#2f5d8a',['#f4f1e8','#e6e0d0','#bcb39d'],S_('<circle cy="-4" r="11" fill="#d99a1a"/><circle cy="-5" r="10" fill="#ffd23e"/><path d="M-5-3h10M-5 0h10M0-3v7M-4.500-11L0-4l4.500-7" stroke="#a86a10" stroke-width="2" fill="none"/>'));
