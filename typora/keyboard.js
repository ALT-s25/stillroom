'use strict';
const $=id=>document.getElementById(id);
const board=$('board');
const shifted = Object.fromEntries([... "1234567890-=[]\\;',./`"].map((k,i)=>[k,'!@#$%^&*()_+{}|:"<>?~'[i]]));
const baseKey = s => Object.keys(shifted).find(k=>shifted[k]===s) || s.toLowerCase();
const upper = k => shifted[k] || k.toUpperCase();
const nameKey = k => ({' ':'Space','\n':'Enter','\t':'Tab','shift':'Shift','back':'Backspace'})[k] || k.toUpperCase();
const compact=matchMedia('(max-width:680px)');
const rows=[
  ['esc',...'1234567890-=', ['back',2],'`'],
  [['tab',1.5],...'qwertyuiop[]',['\\',1.5],'home'],
  [['caps',1.75],..."asdfghjkl;'",['enter',2.25],'pgup'],
  [['shift',2.25],...'zxcvbnm,./',['shift',1.75],'up','pgdn'],
  [['ctrl',1.25],['meta',1.25],['alt',1.25],['space',6.25],'alt','fn','ctrl','left','down','right']
];
const touchscreen=[
  [...'1234567890'],
  [...'qwertyuiop'],
  [...'asdfghjkl',"'"],
  [['shift',1.5],...'zxcvbnm',['back',1.5]],
  [['symbols',1.45],['tab',1.35],',',['space',3.6],'.',['enter',1.6]]
];
const special=[
  [...'!@#$%^&*()'],[...'_-+=[]{}<>'],[...';:\'"`~\\|/?'],
  ['shift',...'.,&*+-=', ['back',2]],touchscreen[4]
];
const keyLabels={esc:'Esc',back:'⌫',del:'Del',tab:'Tab',caps:'Caps',enter:'Enter',shift:'Shift',ctrl:'Ctrl',meta:'⌘',alt:'Alt',fn:'Fn',home:'Home',pgup:'PgUp',pgdn:'PgDn',space:'',left:'←',up:'↑',down:'↓',right:'→',symbols:'?123'};
const codes={esc:'Escape',enter:'Enter',back:'Backspace',tab:'Tab',space:' ',caps:'CapsLock',shift:'Shift',alt:'Alt',ctrl:'Control',meta:'Meta',del:'Delete',up:'ArrowUp',down:'ArrowDown',right:'ArrowRight',left:'ArrowLeft',home:'Home',pgup:'PageUp',pgdn:'PageDown'};
const swaps={'\n':'enter','\t':'tab',' ':'space'};
let shiftOn=false,capsOn=false,symbols=false,buttons=[];
function legends(){
  if(Legion.legends())return;
  for(const b of buttons){
    const k=b.dataset.k;
    b.querySelector('.legend').textContent=k==='symbols'&&symbols?'ABC':keyLabels[k]??(compact.matches&&!symbols&&shiftOn?upper(k):k.toUpperCase());
    b.classList.toggle('latched',k==='caps'&&capsOn||k==='shift'&&shiftOn);
  }
}
function drawBoard(){
  board.replaceChildren();buttons=[];
  if(Legion.mount()){legends();return}
  for(const list of compact.matches?(symbols?special:touchscreen):rows){
    const row=document.createElement('div');row.className='keyrow';board.appendChild(row);
    for(const entry of list){
      const [k,w]=typeof entry==='string'?[entry,1]:entry;
      const b=document.createElement('button');
      b.dataset.k=k;
      b.className='key '+(k==='esc'||k==='enter'?'orange ':k.length>1&&k!=='space'?'dark ':'')+(/[a-z]/.test(k)&&k.length===1?'letter':'');
      b.style.width=(100*w/(compact.matches?10:16))+'%'; b.tabIndex=-1;
      b.setAttribute('aria-label',keyLabels[k]||'Space');
      b.innerHTML='<span class="shell"><span class="face"><span class="legend"></span><small></small></span></span>';
      if(k.length===1)b.setAttribute('aria-label',nameKey(k));
      if(shifted[k]&&!compact.matches)b.querySelector('small').textContent=shifted[k];
      if(k==='space')b.querySelector('.face').insertAdjacentHTML('beforeend','<i class="stamp"></i>');
      if(['fn','ctrl','alt','meta'].includes(k))b.title='使用帮助';
      if(['pgup','pgdn'].includes(k))b.title='切换练习';
      row.appendChild(b); buttons.push(b);
    }
  }
  legends();
}
function pointKey(ch,indent=false){
  if(Legion.aim(ch,indent))return;
  const base=baseKey(ch);
  const target=swaps[ch]||(compact.matches&&symbols?ch:base);
  const missing=compact.matches&&ch&&!buttons.some(a=>a.dataset.k===target);
  const needShift=ch!==base&&(!capsOn||!/^[A-Z]$/.test(ch));
  for(const b of buttons){
    const k=b.dataset.k;
    b.classList.toggle('target',k===target||k==='shift'&&needShift&&!missing&&!(compact.matches&&symbols)||k==='tab'&&indent||
     k==='symbols'&&!!missing);
  }
}
function flash(key,bad=false){
  if(Legion.highlight(key,bad))return;
  for(const b of buttons){
    const id=b.dataset.k;
    if(id===key&&key.length>1||codes[id]===key||id.length===1&&(compact.matches&&symbols?key:baseKey(key))===id){
      clearTimeout(b.timer);
      b.classList.add('pressed');b.classList.toggle('bad',bad);
      b.timer=setTimeout(()=>b.classList.remove('pressed','bad'),135);
    }
  }
}
function virtual(b){
  if(!b)return;
  return Legion.current(b.dataset.code,()=>{
    if(Legion.trial({key:b.dataset.k,code:b.dataset.code||b.dataset.k}))return;
    if(Legion.auxiliary(b))return;
    return virtualInput(b)
  });
}
function virtualInput(b){
  const k=b.dataset.k;
  if(k==='symbols'){symbols=!symbols;shiftOn=false;drawBoard();render();return;}
  if(k==='shift'){shiftOn=!shiftOn;legends();flash('Shift');clickSound('shift');return;}
  if(k==='caps'){capsOn=!capsOn;legends();flash('CapsLock');clickSound('caps');render();return;}
  if(['fn','meta','ctrl','alt'].includes(k)){help();return;}
  if(['pgup','pgdn','left','right'].includes(k)){change(['pgup','left'].includes(k)?-1:1);return;}
  if(k==='home'){reset();return;}
  if(k==='up'||k==='down'){pickExercise();return;}
  let key=k==='del'?'Backspace':codes[k]||k;
  if(k.length===1&&(shiftOn!== (capsOn&&/[a-z]/.test(k))))key=upper(k);
  hit(key);
  shiftOn=false;legends();
}
board.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();virtual(e.target.closest('button'));
});
board.addEventListener('click',e=>{if(!e.detail)virtual(e.target.closest('button'))});
compact.addEventListener('change',()=>{symbols=shiftOn=false;drawBoard();render()});
drawBoard();

// A keypress is the sum of a short filtered switch impact, two case modes
// and a quieter key return. Longer keys resonate lower than letters.
let audio,noise;
function clickSound(k,bad=false){
  if(!audioOn)return;
  try{
    if(!audio){
      audio=new AudioContext();
      noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.095),audio.sampleRate);
      const a=noise.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    }
    if(audio.state==='suspended')audio.resume();
    const t=audio.currentTime;
    const pitch=(k===' '?0.59:k.length>1?.83:1)*(1+Math.random()*.09);
    function tap(start,volume,returning=false){
      const filter=audio.createBiquadFilter();
      filter.type='bandpass';filter.frequency.value=(returning?4400:2400)*pitch;filter.Q.value=.82;
      const source=audio.createBufferSource();source.buffer=noise;source.connect(filter);
      const env=audio.createGain();env.gain.setValueAtTime(volume,start);env.gain.exponentialRampToValueAtTime(.0001,start+.045);
      filter.connect(env);env.connect(audio.destination);source.start(start);
      for(const tone of [484,870]){
        const osc=audio.createOscillator(),amp=audio.createGain();
        osc.frequency.value=tone*pitch*(returning?1.55:1);
        amp.gain.setValueAtTime(volume*.21,start);amp.gain.exponentialRampToValueAtTime(.0001,start+.056);
        osc.connect(amp);amp.connect(audio.destination);osc.start(start);osc.stop(start+.06);
      }
    }
    tap(t,.38);tap(t+.038+Math.random()*.015,.126,true);
    if(bad)tap(t+.082,.23);
  }catch{audioOn=false;paintSound()}
}
