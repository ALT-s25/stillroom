
'use strict';
// The same set of physical coordinates drives the real-time keyboard and heat map.
// Typed characters and physical switches are independent, e.g. "=" and "+".
const Legion=(()=>{
 const W=18.65,H=5.94,P=.86,top=.75,pad=15.25;
 const layout=[];
 let prefs={style:'legion',light:'aurora',digits:'main'};
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('tw.keyboard.v2')||'{}'))}catch{}
 const small=()=>matchMedia('(max-width:680px)').matches;
 const on=()=>prefs.style==='legion'&&!small();
 const syms={
  alt:'Alt',ctrl:'Ctrl',shift:'Shift',caps:'CapsLk',esc:'Esc',ai:'AI',fn:'Fn',meta:'Win',space:'',enter:'Enter',back:'Backspace',tab:'Tab',
  insert:'Ins',print:'PrtSc',del:'Del',home:'Home',end:'End',pgup:'PgUp',pgdn:'PgDn',left:'←',right:'→',up:'↑',down:'↓',num:'Num'
 };
 const digitKeys={'0':'Digit0','1':'Digit1','2':'Digit2','3':'Digit3','4':'Digit4','5':'Digit5','6':'Digit6','7':'Digit7','8':'Digit8','9':'Digit9'};
 const map={...digitKeys,'`':'Backquote','-':'Minus','=':'Equal','[':'BracketLeft',']':'BracketRight','\\':'Backslash',';':'Semicolon',"'":'Quote',',':'Comma','.':'Period','/':'Slash',back:'Backspace',esc:'Escape',enter:'Enter',space:'Space',alt:'AltLeft',ctrl:'ControlLeft',shift:'ShiftLeft',meta:'MetaLeft',caps:'CapsLock',tab:'Tab',fn:'Fn',ai:'F23',insert:'Insert',del:'Delete',print:'PrintScreen',home:'Home',end:'End',pgup:'PageUp',pgdn:'PageDown',up:'ArrowUp',left:'ArrowLeft',right:'ArrowRight',down:'ArrowDown',num:'NumLock'};
 const numbers={num:'NumLock','/':'NumpadDivide','*':'NumpadMultiply','-':'NumpadSubtract','+':'NumpadAdd',enter:'NumpadEnter','.':'NumpadDecimal'};
 function add(key,x,y,w,h,region='main',code,secondary){
  code=code||map[key]||(/^[a-z]$/.test(key)?'Key'+key.toUpperCase():key.toUpperCase());
  const label=syms[key]??key.toUpperCase();
  layout.push({key,label,x,y,w,h,code,region,secondary:secondary||''});
 }
 let x=0;
 for(const [i,k] of ['esc','f1','f2','f3','f4','f5','f6','f7','f8','f9','f10','f11','f12','insert','print','del'].entries()){
  if([1,5,9,13].includes(i))x+=.19;
  const w=i===0?1:(14-4*.19)/15;
  add(k,x,0,w,.63,'function');x+=w;
 }
 for(const [i,k] of ['home','end','pgup','pgdn'].entries())add(k,pad+.85*i,0,.85,.63,'function');
 const rows=[
  [...'`1234567890-=', ['back',2]],
  [['tab',1.5],...'qwertyuiop[]',['\\',1.5]],
  [['caps',1.75],..."asdfghjkl;'",['enter',2.25]],
  [['shift',2.25],...'zxcvbnm,./',['shift',2.75,'ShiftRight']],
  [['ctrl',1.25],'fn','meta','alt',['space',5.47],['alt',1,'AltRight'],'ai',['ctrl',1.18,'ControlRight']]
 ];
 for(const [i,row] of rows.entries()){
  let x=0;
  for(const it of row){
   const [k,w=1,code]=Array.isArray(it)?it:[it];
   add(k,x,top+i*P,w,P,'main',code);x+=w;
  }
 }
 for(const [k,x,j] of [['up',13.96,4],['left',12.96,5],['down',13.96,5],['right',14.96,5]])add(k,x,top+j*P+.02,1,P,'arrows');
 const nums=[['num','/','*','-'],['7','8','9','+'],['4','5','6'],['1','2','3','enter'],['0','.']];
 const hints={'0':'Ins','1':'End','2':'↓','3':'PgDn','4':'←','6':'→','7':'Home','8':'↑','9':'PgUp','.':'Del'};
 for(const [i,row] of nums.entries()){
   let x=pad;
   for(const k of row){
    const w=k==='0'?1.7:.85;
    add(k,x,top+i*P,w,(k==='+'||k==='enter')?P*2:P,'numpad',numbers[k]||'Numpad'+k,hints[k]);x+=w;
   }
 }
 const loc=k=>`left:${k.x/W*100}%;top:${k.y/H*100}%;width:${k.w/W*100}%;height:${k.h/H*100}%`;
 const name=d=>(d.region==='numpad'?'小键盘 ':d.code.endsWith('Left')?'左 ':d.code.endsWith('Right')?'右 ':'')+(d.label||'Space');
 const theme=()=>{
  board.classList.toggle('legion',on());document.body.classList.toggle('hasLegion',on());
  board.dataset.light=prefs.light;
  board.setAttribute('aria-label',on()?'拯救者 Y9000P 笔记本键盘':small()?'触控键盘':'75% 机械键盘');
  const node=$('switchKeys');if(node)node.querySelector('span').textContent=on()?'Y9000P':'75% 机械';
 };
 function mount(){
   theme();if(!on())return false;
   const deck=document.createElement('div');deck.className='legionDeck';board.append(deck);
   for(const d of layout){
     const b=document.createElement('button');b.tabIndex=-1;b.type='button';
     b.setAttribute('aria-label',name(d));b.title=name(d);b.style.cssText=loc(d)+`;--hue:${185+(d.x+d.w*.5)/W*185};--y:${d.y}`;
     b.dataset.k=d.key;b.dataset.code=d.code;b.dataset.section=d.region;
     b.className='key '+d.region+(d.key.length===1&&/[a-z]/i.test(d.key)?' letter':'');
     b.innerHTML='<span class="shell"><span class="face"><span class="legend"></span><small></small></span></span>';
     const f=b.querySelector('.face');
     const smallLabel=d.region==='numpad'?d.secondary:shifted[d.key]||'';
     f.querySelector('small').textContent=smallLabel;
     if(d.key==='meta')f.insertAdjacentHTML('beforeend','<svg viewBox="0 0 18 18" class="emblem" fill="currentColor"><path d="M1 1H8.4V8.4H1ZM9.6 1H17V8.4H9.6ZM1 9.6H8.4V17H1ZM9.6 9.6H17V17H9.6Z"/></svg>');
     if(d.key==='ai')f.insertAdjacentHTML('beforeend','<svg class="emblem" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18C2 18 2 16 3 12l2-6q1-2 4-2h3l3 14H5Zm14-12q4 0 2 6l-2 6q-1 2-4 2h-3L9 6h10ZM7 18l4-12m2 12 4-12"/></svg>');
     if(d.key==='space')f.innerHTML+='<i class="spaceLine"></i>';
     deck.append(b);buttons.push(b);
   }
   return true;
 }
 function legends(){
   if(!on())return false;
   for(let i=0;i<layout.length;i++){
     const b=buttons[i],d=layout[i],k=d.key;
     b.querySelector('.legend').textContent=['meta','ai'].includes(k)?'':d.label;
     b.classList.toggle('latched',k==='caps'&&capsOn||k==='shift'&&shiftOn||k==='num'&&numLock);
   }return true
 }
 let physical='',numLock=true;
 function current(code,fn){physical=code||'';try{return fn()}finally{physical=''}}
 function highlight(key,bad){
   if(!on()||!physical)return false;
   const b=buttons.find(b=>b.dataset.code===physical);if(!b)return false;
   clearTimeout(b.timer);b.classList.add('pressed');b.classList.toggle('bad',!!bad);
   b.timer=setTimeout(()=>b.classList.remove('pressed','bad'),150);return true;
 }
 function aim(ch,indent){
   if(!on())return false;
   const key=swaps[ch]||baseKey(ch);
   const usePad=numLock&&prefs.digits==='num'&&/^[0-9.+*/-]$/.test(ch);
   const letter=/^[a-z]$/.test(key);
   const needs=ch&&!usePad&&(letter?(ch!==key)!==capsOn:!!shifted[key]&&ch!==key);
   const hand='`123456qwertasdfgzxcvb'.includes(key)?'ShiftRight':'ShiftLeft';
   for(const b of buttons){
    const k=b.dataset.k;
    const target=usePad?b.dataset.section==='numpad'&&k===ch:b.dataset.section!=='numpad'&&k===key;
    b.classList.toggle('target',target||!!(needs&&b.dataset.code===hand)||!!(indent&&k==='tab'));
   }
   return true;
 }
 function auxiliary(b){
  if(!on())return false;
  const k=b.dataset.k,id=b.dataset.code;
  if(k==='num'){
   numLock=!numLock;legends();render();highlight(k);toast(numLock?'屏幕数字键已开启':'屏幕数字键已关闭');return true
  }
  if(b.dataset.section==='numpad'){
    if(!numLock&&/^[0-9.]$/.test(k)){highlight(k);toast('请先点亮 Num 键');return true}
    hit(k==='enter'?'Enter':k);shiftOn=false;legends();return true;
  }
  if(['fn','meta','ctrl','alt','ai','insert','print','end','del','up','left','right','down','pgup','pgdn','home'].includes(k)||/^F\d+$/.test(id)){
   highlight(k);clickSound(k);return true
  }
  return false;
 }
 function heat(counts,peak){
  const parts=layout.map(d=>{
    const k=d.key,usable=k.length===1||k==='enter'||k==='space';
    const exact=d.region==='numpad'&&k.length===1;
    const row=counts.get(exact?baseKey(k):k);
    const n=(exact?row?.byChar?.get(k):row?.n)||0;
    const char=exact&&(baseKey(k)!==k||row&&row.char!==k)?'num:'+k:k;
    const extra=n?'background:rgba(240,106,50,'+(.25+.75*n/peak)+')':'';
    const label=escapeText(k==='space'?'Space':d.label);
    if(!usable)return `<span style="${loc(d)}">${label}</span>`;
    return `<button class="heatKey" style="${loc(d)};${extra}" title="${escapeText(name(d))} · ${n} 次" data-key="${escapeText(char)}">${label}</button>`
  }).join('');
  return '<div class="laptopHeat">'+parts+'</div>';
 }
 function notify(){
   if(window.parent!==window && window.name==='stillroom.tool')window.parent.postMessage({kind:'stillroom.keyboard',style:prefs.style},'*')
 }
 function options(){
   const set=(k,list)=>list.map(([name,t])=>`<button data-pref="${k}" data-value="${name}" aria-pressed="${prefs[k]===name}">${t}</button>`).join('');
   modal('键盘设置',`<div id="keyPrefs">
    <h3>物理布局</h3><div class="pref">${set('style',[['legion','拯救者 Y9000P'],['classic','75% 机械键盘']])}</div>
    <section ${prefs.style==='classic'?'hidden':''}>
    <h3>屏幕背光</h3><div class="pref lights">${set('light',[['aurora','光谱'],['ice','冰蓝'],['white','白光'],['night','关闭']])}</div>
    <h3>数字键提示位置</h3><div class="pref">${set('digits',[['main','主键区'],['num','数字小键盘']])}</div>
    <p>按近期款常见美式键位绘制。两侧数字键均可输入，热图按目标字符合并统计。Fn、系统键和部分组合键由电脑处理，网页只能点亮浏览器收到的按键。</p>
    </section>
    <div class="buttons"><button id="checkKeys">试按键位</button><button class="primary" id="okKeys">完成</button></div>
   </div>`);
   $('okKeys').onclick=close;
   $('checkKeys').onclick=()=>{close();testMode(true)};
   for(const b of document.querySelectorAll('.pref button')){
    b.onclick=()=>{
      prefs[b.dataset.pref]=b.dataset.value;try{localStorage.setItem('tw.keyboard.v2',JSON.stringify(prefs))}catch{}
      notify();drawBoard();render();options()
    }
   }
 }
 let testing=false;
 function testMode(value){
  buttons.forEach(b=>b.classList.remove("held"));
  testing=value;document.body.classList.toggle('testing',testing);
  $('tester').hidden=!testing;
  if(value){pause();pointKey('');$('testRead').textContent='按任意键查看键位 · Esc 退出';focusBoard()}
  else {render();focusBoard()}
 }
 function testLabel(code,key){
   $('testRead').textContent=(key===' '?'Space':key)+'　·　'+(code||'系统按键');
 }
 function trial(e){
   if(on()&&e.type==='keydown'){
     const before=numLock;
     if(e.code==='NumLock')numLock=e.getModifierState('NumLock');
     else if(/^Numpad[0-9]$/.test(e.code))numLock=/^[0-9]$/.test(e.key);
     if(e.code?.startsWith('Num')){
       legends();
       if(!testing&&before!==numLock)render();
       if(!testing&&!numLock&&/^Numpad[0-9]/.test(e.code))toast('数字区处于导航状态，请按 Num Lock 后再输入数字。')
     }
   }
   if(!testing)return false;
   if(e.key==='Escape'||e.key==='esc'){testMode(false);return true}
   if(e.preventDefault&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.preventDefault();
   if(e.type==='keydown')buttons.find(b=>b.dataset.code===e.code)?.classList.add('held');
   flash(e.key);testLabel(e.code,e.key);clickSound(e.key);return true
 }
 function boot(){
   $('switchKeys').onclick=options;
   window.addEventListener('keyup',e=>{if(testing)buttons.find(b=>b.dataset.code===e.code)?.classList.remove('held')});
   window.addEventListener('blur',()=>buttons.forEach(b=>b.classList.remove('held')));
   $('quitTest').onclick=()=>testMode(false);
   compact.addEventListener('change',()=>{if(testing)testMode(false)});
   notify();
 }
 return {on,mount,legends,aim,highlight,current,heat,auxiliary,boot,trial,testing:()=>testing,testMode,
  caps(e){if(on()&&e.key==='CapsLock'){capsOn=!!e.getModifierState?.('CapsLock');legends();render()}},
  label(code){return layout.find(d=>d.code===code)?.label||''}
 };
})();

