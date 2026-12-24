/* プレイ時間。今日と今週（月曜〜日曜）の合計を、町の画面の左上に出す。この端末のこのブラウザの分だけで、どこにも送らない。
 * 町づくりや着せかえの時間も数える。30秒なにもさわらないと止まる（ほかの3つのゲームと同じ）。
 * 問題をといている時間と、それ以外（町づくりや着せかえ、買い物など）を分けて出す。
 * 記録は、日付ごとの全部の時間と、頭に q を付けた日付ごとの、問題をといた時間。
 * 町の記録とは別に持つので、町を始めからにしても消えない */
const PLAY=(()=>{const K='manabi-town-play',IDLE=3e4;let last=Date.now(),inp=Date.now(),add=0,adq=0,saved=Date.now(),mem={};
 const key=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const num=v=>Number.isFinite(v)&&v>0?v:0;
 const get=()=>{try{const o=JSON.parse(localStorage.getItem(K)||'null');if(o&&typeof o==='object'&&!Array.isArray(o))mem=o}catch{}return mem};
 let day=key();get();
 function save(){const o=get();if(add>0)o[day]=Math.min(864e5,num(o[day])+add);o['q'+day]=Math.min(num(o[day]),num(o['q'+day])+adq);add=adq=0;for(const k of Object.keys(o).filter(k=>k[0]!=='q').sort().slice(0,-30)){delete o[k];delete o['q'+k]}try{localStorage.setItem(K,JSON.stringify(o))}catch{}saved=Date.now()}
 const week=()=>{const d=new Date(),r=[];d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);for(let i=0;i<7;i++){r.push(key(d));d.setDate(d.getDate()+1)}return r};
 const sum=l=>l.reduce((a,k)=>a+num(mem[k])+(k===day?add:0),0),sumQ=l=>l.reduce((a,k)=>a+Math.min(num(mem[k]),num(mem['q'+k]))+(k===day?adq:0),0);
 /* 分ける前の記録は、町に残っている「といた時間」を使って分ける */
 const split=()=>{if(CLS||!S)return;for(const k of Object.keys(mem))if(k[0]!=='q'&&mem['q'+k]===undefined)mem['q'+k]=Math.min(num(mem[k]),num(S.day.d===k?S.day.ms:S.hist[k]));try{localStorage.setItem(K,JSON.stringify(mem))}catch{}};split();
 const fmt=ms=>{const m=Math.floor(ms/6e4),h=Math.floor(m/60);return h?`${h}時間${m%60}分`:`${m}分`};
 const el=document.createElement('div');el.id='tplay';el.innerHTML='<div><span>プレイ時間</span><span>今日</span><span>今週</span><span>問題をとく</span><b></b><b></b><span>それ以外</span><b></b><b></b></div><p><span class="pw">注意　おうちの人に決められた時間を守って取り組みましょう。プレイ時間は記録されています。</span><span class="pn">注意　決められた時間を守ろう。プレイ時間は記録されています。</span></p>';$('tday').after(el);const bs=[...el.querySelectorAll('b')];
 const now=()=>{const d=[key()],w=week(),a=sumQ(d),b=sumQ(w);return[a,b,Math.max(0,sum(d)-a),Math.max(0,sum(w)-b)].map(fmt)};
 function draw(){now().forEach((t,i)=>{if(bs[i].textContent!==t)bs[i].textContent=t})}
 function step(){const n=Date.now(),dt=n-last;last=n;if(key()!==day){save();day=key()}if(!CLS&&!document.hidden&&n-inp<IDLE&&dt>0){const t=Math.min(dt,3000);add+=t;if(Z&&full())adq+=t}if(n-saved>1e4&&add)save();draw()}
 for(const e of['pointerdown','pointermove','keydown'])addEventListener(e,()=>{inp=Date.now()},{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){step();save()}else last=Date.now()});addEventListener('pagehide',save);
 setInterval(step,1000);draw();
 /* 端末をうつすときに使う。data：いままでの分、load：受けとった分に入れかえる（日付と時間の形だけを通す） */
 return{now,data:()=>{save();return{...mem}},load:o=>{add=adq=0;const n={};if(o&&typeof o==='object')for(const k in o)if(/^q?\d{4}-\d\d-\d\d$/.test(k)&&(num(o[k])||o[k]===0))n[k]=Math.min(864e5,num(o[k]));mem=n;split();try{localStorage.setItem(K,JSON.stringify(n))}catch{}draw()}}})();
