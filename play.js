/* プレイ時間。今日と今週（月曜〜日曜）の合計を、町の画面の左上に出す。この端末のこのブラウザの分だけで、どこにも送らない。
 * 町づくりや着せかえの時間も数える。30秒なにもさわらないと止まる（ほかの3つのゲームと同じ）。
 * 町の記録とは別に持つので、町を始めからにしても消えない */
const PLAY=(()=>{const K='manabi-town-play',IDLE=3e4;let last=Date.now(),inp=Date.now(),add=0,saved=Date.now(),mem={};
 const key=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const num=v=>Number.isFinite(v)&&v>0?v:0;
 const get=()=>{try{const o=JSON.parse(localStorage.getItem(K)||'null');if(o&&typeof o==='object'&&!Array.isArray(o))mem=o}catch{}return mem};
 let day=key();get();
 function save(){const o=get();if(add>0)o[day]=Math.min(864e5,num(o[day])+add);add=0;for(const k of Object.keys(o).sort().slice(0,-30))delete o[k];try{localStorage.setItem(K,JSON.stringify(o))}catch{}saved=Date.now()}
 const week=()=>{const d=new Date(),r=[];d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);for(let i=0;i<7;i++){r.push(key(d));d.setDate(d.getDate()+1)}return r};
 const sum=l=>l.reduce((a,k)=>a+num(mem[k])+(k===day?add:0),0);
 const fmt=ms=>{const m=Math.floor(ms/6e4),h=Math.floor(m/60);return h?`${h}時間${m%60}分`:`${m}分`};
 const el=document.createElement('div');el.id='tplay';el.innerHTML='<div><span>プレイ時間</span><span>今日 <b></b></span><span>今週 <b></b></span></div><p>注意　おうちの人に決められた時間を守って取り組みましょう。プレイ時間は記録されています。</p>';$('tday').after(el);const[a,b]=el.querySelectorAll('b');
 function draw(){const x=fmt(sum([key()])),y=fmt(sum(week()));if(a.textContent!==x)a.textContent=x;if(b.textContent!==y)b.textContent=y}
 function step(){const n=Date.now(),dt=n-last;last=n;if(key()!==day){save();day=key()}if(!CLS&&!document.hidden&&n-inp<IDLE&&dt>0)add+=Math.min(dt,3000);if(n-saved>1e4&&add)save();draw()}
 for(const e of['pointerdown','pointermove','keydown'])addEventListener(e,()=>{inp=Date.now()},{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){step();save()}else last=Date.now()});addEventListener('pagehide',save);
 setInterval(step,1000);draw();
 /* 端末をうつすときに使う。data：いままでの分、load：受けとった分に入れかえる（日付と時間の形だけを通す） */
 return{data:()=>{save();return{...mem}},load:o=>{add=0;const n={};if(o&&typeof o==='object')for(const k in o)if(/^\d{4}-\d\d-\d\d$/.test(k)&&num(o[k]))n[k]=Math.min(864e5,num(o[k]));mem=n;try{localStorage.setItem(K,JSON.stringify(n))}catch{}draw()}}})();
