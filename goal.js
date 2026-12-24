/* 「町の目標」：つぎのランクになる条件と、いま何をすればよいかを見せる。どの行からも、その場所へ行ける */
/* 建物 k を建てるために、いま必要なこと。[説明, ボタン, おしたとき] */
function gHow(k,s){const d=B[k],w=S.b.find(b=>b.k===k&&b.site&&!b.r);if(w)return[`工事中。あと${span(w.site.end-Date.now())}`,'工事を進める',()=>{pan.b=w;openPan('info')}];
 if(noJob(k))return['仕事をさがしている人がいない。家を建てて、住人をふやそう','家を建てる',()=>{pan.tab='home';openPan('build')}];
 const l=Object.entries(d.c).filter(([m,n])=>S.mats[m]<n);if(l.length){const p=[...new Set(l.map(([m])=>Object.keys(PLACE).find(q=>PLACE[q].m&&PLACE[q].m.includes(m))).filter(Boolean))].map(q=>`${PLACE[q].n}（${PLACE[q].d}）`);return[`${s?s+'。':''}素材があと、${l.map(([m,n])=>`${M[m][0]}${n-S.mats[m]}個`).join('、')}いる。${p.length?p.join('、')+'で集まる':''}`,'問題をとく',()=>openPan('go')]}
 if(sites().length>=RANK[S.rank].sites)return[`${s?s+'。':''}素材はそろっている。いまの工事が終わったら建てよう`,'工事を見る',()=>{pan.b=sites()[0];openPan('info')}];
 return[`${s?s+'。':''}素材がそろっている。もう建てられる`,'建てる',()=>{pan.tab=d.g;openPan('build')}]}
/* 条件の1行ずつ */
function gRows(){const n=rankNeed();if(!n)return[];const r=n.r,p=pop(),R=[];
 {const ok=p>=r.pop,h=gHow('house','木の家は3人、二階建ては6人住める');R.push({ok,pic:gB('house'),t:'住人',v:p,m:r.pop,u:'人',how:r.pop-p>0?[`あと${r.pop-p}人。${h[0]}`,h[1],h[2]]:null})}
 for(const[k,m]of r.need){const v=k==='shop'?S.b.filter(b=>B[b.k].shop&&b.r>0).length:bs(k).length,ok=v>=m;let q=k;if(k==='shop'){const c=Object.keys(B).filter(x=>B[x].shop&&B[x].rk<=S.rank&&!(B[x].one&&S.b.some(b=>b.k===x))),cost=x=>sum(Object.entries(B[x].c),([a,b])=>Math.max(0,b-S.mats[a]));q=Object.keys(B).find(x=>B[x].shop&&S.b.some(b=>b.k===x&&b.site&&!b.r))||c.sort((a,b)=>cost(a)-cost(b))[0]||'bakery'}
  R.push({ok,pic:gB(k==='shop'?'bakery':k),t:k==='shop'?'店':B[k].n,v:Math.min(v,m),m,u:B[q].g==='big'?'':'',how:ok?null:gHow(q,k==='shop'?'パン屋や服屋など、どの店でもよい':'')})}
 return R}
/* ランクが上がると、できるようになること */
function gGet2(i){const a=RANK[i-1],r=RANK[i],l=Object.values(B).filter(d=>d.rk===i&&(d.g==='work'||d.g==='big')).map(d=>d.n),x=[];if(r.size>a.size)x.push(`町が広くなる（${a.size}×${a.size}マス→${r.size}×${r.size}マス）`);if(r.sites>a.sites)x.push(`一度に工事できる数が${a.sites}か所から${r.sites}か所になる`);if(r.lv>a.lv)x.push(`建物をランク${r.lv}まで上げられる`);if(i===1)x.push('川が流れる');if(i===2)x.push('砂浜と海ができる');if(l.length)x.push('新しく建てられる：'+l.join('、'));return x}
/* いまやるとよいこと。いちばん上が、おすすめ */
function gTodo(){const L=[],add=(t,b,f)=>L.some(x=>x[0]===t)||L.push([t,b,f]),go=b=>()=>{pan.b=b;openPan('info')},n=rankNeed(),d=nextDo();
 if(n&&n.ok&&!n.r.soon)add(`条件がそろった。「${n.r.n}」にしよう`,'ランクを上げる',rankUp);else if(d)add(d[0],'行く',d[1]);const has1=w=>d&&d[0].includes(w);
 if(S.qs.some(qDone))add('お願いをかなえた。お礼をもらおう','行く',()=>{closePan();if(getComputedStyle($('tg')).display!=='none'&&!$('side').classList.contains('open'))$('tg').click()});
 if(S.ex.some(e=>e.ok)&&!has1('調査隊'))add('調査隊が帰ってきた。見つけた物を見よう','行く',()=>openCol(S.ex.find(e=>e.ok).k));
 if(mkL().length&&!has1('いっぱい'))add('施設で素材ができている','受け取る',()=>mkTake(mkL()));
 if(S.a5>=5&&pot()>=1)add('町の税金がたまっている','受け取る',takeCoin);
 if(S.b.some(b=>dead(b)&&!b.site)&&!has1('寿命'))add('寿命がきた家を、取りこわそう','行く',go(S.b.find(b=>dead(b)&&!b.site)));if(fixL().length&&!has1('いたんだ'))add('いたんだ建物を、修理しよう','行く',()=>{pan.tab='home';openPan('build')});
 for(const b of works())if(b.s>1&&money(b).net<0){add(`${bname(b)}が赤字。働く人をへらそう`,'行く',go(b));break}
 {const b=[...sites()].sort((a,c)=>a.site.end-c.site.end)[0];if(b)add(`${bname(b)}の工事を進めよう（あと${span(b.site.end-Date.now())}）`,'行く',go(b))}
 {const b=S.b.find(b=>canUp(b).ok);if(b)add(b.k==='house'?'木の家を、二階建てにできる':`${bname(b)}を、ランク${b.r+1}にできる`,'行く',go(b))}
 if(pop()-staff()>=3)add(`仕事をさがしている住人が${pop()-staff()}人いる。仕事場を建てよう`,'行く',()=>{pan.tab='work';openPan('build')});
 if(!has1('問題を'))add('問題をといて、素材とお金を集めよう','行く',()=>openPan('go'));return L.slice(0,4)}
function drawGoal(){$('stitle').textContent='町の目標';const n=rankNeed(),R=gRows(),T=gTodo(),left=R.filter(r=>!r.ok).length;
 $('sbody').innerHTML=`<div class="gst">${RANK.map((r,i)=>`<i class="${i===S.rank?'on':i<S.rank?'dn2':''}">${r.n}${i===S.rank?'<small>いま</small>':''}</i>`).join('<u>→</u>')}</div>
 <h3>つぎにすること</h3><ol class="gtd">${T.map((t,i)=>`<li class="${i?'':'top'}"><span>${i?'':'<small>おすすめ</small>'}${t[0]}</span><button class="${i?'pl':'go'}" data-gt="${i}">${t[1]}</button></li>`).join('')}</ol>
 ${n?`<h3>「${n.r.n}」になる条件</h3><p>${n.r.soon?'「市」は、次の版でなれるようになる。いまのうちに、そろえておこう。':left?`あと${left}つそろうと、「${n.r.n}」にできる。`:'全部そろった！'}</p>${n.ok&&!n.r.soon?`<button class="go" id="gru">「${n.r.n}」にする</button>`:''}
 ${R.map((r,i)=>`<div class="gcd ${r.ok?'ok':''}"><div class="gpc">${r.pic}</div><div><b>${r.t}<em>${r.ok?'できた':`${r.v}／${r.m}${r.u}`}</em></b><i class="bar"><b style="width:${Math.min(100,100*r.v/r.m)}%"></b></i>${r.how?`<small>${r.how[0]}</small>`:''}</div>${r.how?`<button class="pl" data-gh="${i}">${r.how[1]}</button>`:''}</div>`).join('')}
 ${n.r.soon?'':`<div class="box"><b>「${n.r.n}」になると</b><ul class="gul">${gGet2(S.rank+1).map(t=>`<li>${t}</li>`).join('')}</ul></div>`}`:''}
 ${RANK.slice(S.rank+2).map(r=>`<div class="box"><b>その先の「${r.n}」の条件</b><small>${[`住人${r.pop}人`,...r.need.map(([k,m])=>`${k==='shop'?'店':B[k].n}${m}つ`)].join('、')}</small></div>`).join('')}`;
 on('[data-gt]',e=>{T[+e.dataset.gt][2]();if(pan.k==='goal')drawGoal()});on('[data-gh]',e=>R[+e.dataset.gh].how[2]());if($('gru'))$('gru').onclick=rankUp}
{const b=document.createElement('button');b.id='glb';b.className='zb';b.textContent='町の目標';b.onclick=()=>pan.k==='goal'?closePan():openPan('goal');$('set').parentNode.prepend(b);$('tnext').onclick=()=>openPan('goal')}
