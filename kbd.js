/* 答えのわくをタップすると、スマホ自身のキーボードで入れられる。計算は数字のテンキー、漢字の読みは、かなのキーボード。
 * 入力欄は1つだけで、問題の画面の外に置き、答えのわくに重ねる。問題がかわっても、キーボードは出たままになる */
const KBD=(()=>{const e=document.createElement('input');e.id='kbd';e.hidden=true;e.type='text';e.autocomplete='off';e.lang='ja';e.setAttribute('autocorrect','off');e.setAttribute('autocapitalize','off');e.setAttribute('spellcheck','false');e.setAttribute('enterkeyhint','done');e.setAttribute('aria-label','答え');document.body.append(e);
 let comp=0,want=0,kind='';/* want：キーボードで続けて入れている */
 const cur=()=>Z&&full()&&Z.l[Z.i],use=z=>z&&z.t!=='w'&&!Z.ch,F=$('full');
 const place=()=>{const b=F.querySelector('.inp');if(b&&!e.hidden){const r=b.getBoundingClientRect();Object.assign(e.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}};
 const show=()=>{const b=F.querySelector('.inp');if(b)b.innerHTML=shown(cur())};
 const mark=()=>{document.body.classList.toggle('kbon',document.activeElement===e&&!e.hidden);place()};
 /* 画面をかき直したあと、わくに重ね直す */
 const sync=()=>{const z=cur();if(!use(z)||Z.done===2){if(!Z||!full())want=0;if(!e.hidden){const w=want;e.hidden=true;e.blur();want=w}return mark()}
  const k=z.t==='k'?'text':'decimal';if(kind!==k){const f=document.activeElement===e;kind=k;e.inputMode=k;if(f){const w=want;e.blur();want=w}}
  e.hidden=false;e.readOnly=false;if(!comp&&e.value!==Z.s)e.value=Z.s;place();if(want&&!Z.done&&document.activeElement!==e)e.focus({preventScroll:true});mark()};
 /* 数字のキーボードには「あまり」や分数の線がないので、「．」をその代わりにする */
 const num=(v,z)=>{v=v.normalize('NFKC').replace(/[,、。・]/g,'.').replace(/\s/g,'').replace(/あま?$/,'');if(z.a.t==='r')v=v.replace(/[.\/]/,'あまり');else if(z.a.t==='f')v=v.replace('.','/');return/^(\d+((\.|\/|あまり)\d*)?)?$/.test(v)&&v.length<16?v:null},
 /* 漢字の読みは、ひらがなだけを通す。カタカナ、漢字、英字、数字、記号は入らない */
 HI=/^[ぁ-んー]*$/,kana=v=>{v=v.normalize('NFC').replace(/\s/g,'');return HI.test(v)&&v.length<15?v:null},hira=()=>toast('ひらがなで入れよう'),
 /* スマホとタブレットのキーボードの英字は通さない。パソコンのキーボードのローマ字は、ひらがなに直して入れる */
 phone=/Android|iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
 e.addEventListener('beforeinput',x=>{const z=cur();if(!z||z.t!=='k'||x.isComposing||comp||!x.data||!/^insert/.test(x.inputType)||/Composition/.test(x.inputType))return;if(!HI.test(x.data.normalize('NFC').trim())){x.preventDefault();hira()}});
 if(phone)e.addEventListener('keydown',x=>{const z=cur();if(z&&z.t==='k'&&!x.isComposing&&/^[a-z-]$/i.test(x.key)){x.preventDefault();x.stopPropagation();hira()}});
 e.oninput=()=>{const z=cur();if(!use(z)||Z.done){e.value='';return}const v=z.t==='k'?kana(e.value):num(e.value,z);if(v===null){if(!comp){if(z.t==='k'&&e.value)hira();e.value=Z.s}return}Z.s=v;show();if(!comp&&e.value!==v)e.value=v};
 e.addEventListener('compositionstart',()=>{comp=1});e.addEventListener('compositionend',()=>{comp=0;setTimeout(()=>e.oninput(),0)});
 e.onfocus=()=>{want=1;mark()};e.onblur=()=>{comp=0;if(!e.hidden&&cur()&&!Z.done)want=0;mark()};
 /* キーボードを出したまま押せるように、わくの下のボタンで入力欄から外れないようにする */
 for(const t of['pointerdown','mousedown'])F.addEventListener(t,x=>{if(x.target.closest('.kbr')&&document.activeElement===e)x.preventDefault()});
 addEventListener('resize',place);F.addEventListener('scroll',place);window.visualViewport?.addEventListener('resize',place);
 new MutationObserver(sync).observe(F,{childList:true,attributes:true,attributeFilter:['hidden','class']});
 key=(f=>function(c){f(c);if(!comp&&!e.hidden&&Z)e.value=Z.s})(key);romaji=(f=>function(c){f(c);if(!comp&&!e.hidden&&Z)e.value=Z.s})(romaji);
 return{sync}})();
/* わくの下に出すもの：キーボードを使う前は案内、使っている間は知らせとボタン */
const kbRow=z=>`<p class="kbh">${z.t==='k'?'わくをタップすると、スマホのキーボードで入れられる（ひらがなだけ）':'わくをタップすると、スマホのテンキーが出るよ'}</p><div class="kbr"><p>${Z.msg||(z.t==='m'&&z.a.t==='r'?'「．」をおすと「あまり」になるよ':z.t==='m'&&z.a.t==='f'?'上の数、「．」、下の数の順に入れよう':z.t==='k'?'ひらがなで入れよう':'')}</p><button data-f="ok">答える</button></div>`;
