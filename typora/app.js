'use strict';
const icons={
  library:'M4 4v16M9 4v16M14 5l5-1 3 15-5 1z',
  add:'M12 5v14M5 12h14', upload:'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
  edit:'M4 16 16 4l4 4L8 20H4zM13 7l4 4',remove:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
  chart:'M3 20V4M3 20H21M8 16V11M13 16V5M18 16V8',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 2.8q-1 .5-1 2.2M12 17h.01',
  back:'M20 12H4M10 5l-7 7 7 7',code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
  timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 14l3-4M9 2h6M18 7l2-2',
  down:'M6 9l6 6 6-6',restart:'M4 9a8.5 8.5 0 1 1 0 6M4 3v6h6',
  shuffle:'M3 6h3c5 0 7 12 12 12h3l-3-3M21 18l-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3l-3-3M21 6l-3 3',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q3 4 0 8M19 5q6 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6M22 9l-6 6',
  heat:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  pause:'M8 5v14M16 5v14',close:'M6 6l12 12M6 18L18 6',
  cup:'M7 4h10v5q0 7-5 7T7 9ZM7 6H3q0 6 5 6M17 6h4q0 6-5 6M12 16v4M8 20h8',
  play:'M6 4l13 8-13 8Z', keyboard:'M2 5h20v14H2ZM6 10h.1M10 10h.1M14 10h.1M18 10h.1M8 15h8'
};
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
for(const i of document.querySelectorAll('[data-icon]')) i.innerHTML=icon(i.dataset.icon);
const dialog=$('dialog');
let records=[],lang='Python',audioOn=true,mode='free',num=0;
try{
  const saved=JSON.parse(localStorage.getItem('tw6')||'{}');
  if(Object.hasOwn(library,saved.lang))lang=saved.lang;
  if(Array.isArray(saved.records))records=saved.records.filter(r=>
    r&&typeof r.lang==='string'&&Object.hasOwn(library,r.lang)&&
    ['free','race'].includes(r.mode)&&Number.isInteger(r.num)&&r.num>=0&&
    r.num+1<library[r.lang].length&&Number.isFinite(r.date)&&
    Number.isFinite(r.wpm)&&Number.isFinite(r.acc)&&r.tally&&
    Object.entries(r.tally).every(([k,v])=>/^(?:enter|space|[a-z0-9\[\]\\;',.\/=\-`])$/.test(k)&&Number.isInteger(v)&&v>0)
  );
  audioOn=saved.audio!==false;
}catch{}
let portable=true;
function save(){
  try{localStorage.setItem('tw6',JSON.stringify({records,audio:audioOn,lang}))}
  catch{portable=false}
}
let dismiss;
function toast(s){
  $('toast').hidden=false;$('toast').textContent=s;
  clearTimeout(dismiss);dismiss=setTimeout(()=>$('toast').hidden=true,2400);
}
function paintSound(){
  $('sound').innerHTML=icon(audioOn?'sound':'mute');
  $('sound').title='键盘音效'+(audioOn?'已开启':'已关闭');
  $('sound').setAttribute('aria-pressed',String(audioOn));
}
$('sound').onclick=()=>{audioOn=!audioOn;paintSound();save();clickSound('Enter');focusBoard()};
paintSound();

const topics=()=>library[lang].slice(1);
const curr=()=>custom?[custom.title,custom.text]:drill?['错键专项',drill.text]:topics()[num];
let wrongCodes={},painted=-1,lastLine=null,startNum=0,undo=[];
let phase='ready',pos=0,offset=0,attempts=0,miss=0,tally={},elapsed=0,since=0,code='',bad='',chars=[],lines=[];
const free=()=>mode==='free';
const elapsedMs=()=>elapsed+(phase==='run'?performance.now()-since:0);
const clock=s=>[Math.floor(s/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');
const day=(t=Date.now())=>new Date(t).toLocaleDateString('sv-SE');
const focusBoard=()=>$('typing').focus({preventScroll:true});
function stats(){
  const ms=free()?elapsedMs():Math.min(60000,elapsedMs());
  return {ms,wpm:Math.round((offset+pos)*12000/Math.max(1000,ms)),acc:attempts?Math.round(1000*(attempts-miss)/attempts)/10:0};
}
function update(){
  const {ms,wpm,acc}=stats();
  $('time').textContent=clock(free()?Math.floor(ms/1000):Math.ceil((60000-ms)/1000));
  $('wpm').textContent=wpm;$('accuracy').textContent=attempts?acc:'—';
  if(!free()&&ms>=60000&&phase==='run')finish();
}
setInterval(()=>{if(phase==='run')update()},100);
function best(today=false){
  const date=today?day():null;
  return records.reduce((v,r)=>r.mode===mode&&r.lang===lang&&
    (custom?r.item===custom.id&&r.rev===custom.rev:drill?!!r.targets:!r.item&&!r.targets)&&
    (!today||day(r.date)===date)?Math.max(v??0,r.wpm):v,null);
}
function load(){
  const raw=curr()[1];
  code=typeable(raw);pos=0;bad='';chars=[];lines=[];painted=-1;lastLine=null;undo=[];$('lines').replaceChildren();
  $('filename').textContent=(drill?'drill.txt':(custom?'custom.':'practice.')+library[lang][0]);
  $('problem').textContent=curr()[0];$('problem').title=curr()[0];
  $('lang').innerHTML=`<span class="langIcon">${icon('code')}</span>${lang}${icon('down')}`;
  const pieces=raw.split('\n');
  for(let i=0;i<pieces.length;i++){
    const line=document.createElement('div');line.dataset.line=i+1;
    const text=pieces[i]+(i+1===pieces.length?'':'\n');
    const keys=/^(def|for|while|in|if|else|return|static|let|const|int|fn|mut|func|class|void|long|public|new|var|yield|type|function|range|bool|char|u32|i32|String|true|false|template|typename|struct|private|defer)$/;
    for(const token of text.match(/\w+|[^\w]/gu)||[]){
      const color=keys.test(token)?'keyword':/^\d+$/.test(token)?'number':/^[+\-*/%=<>!|&]$/.test(token)?'operator':'normal';
      for(const ch of token){
        const span=document.createElement('span');
        span.className=!typeable(ch)?'skipped':ch==='\n'?'newline':color;
        span.textContent=ch==='\n'?'↵':ch;line.appendChild(span);
        if(typeable(ch))chars.push(span);
      }
    }
    lines.push(line);$('lines').appendChild(line);
  }
  render();
}
function render(){
  const at=chars[pos];
  for(let i=Math.max(0,Math.min(painted,pos));i<=Math.min(chars.length-1,Math.max(painted,pos));i++){
    const node=chars[i];
    node.classList.toggle('done',i<pos);
    node.classList.toggle('here',i===pos);
    node.classList.toggle('wrong',i===pos&&!!bad);
    node.classList.toggle('blank',i===pos&&code[i]===' ');
  }
  painted=pos;
  if(lastLine!==at?.parentElement){
    lastLine?.classList.remove('active');
    lastLine=at?.parentElement;
    lastLine?.classList.add('active');
  }
  const area=$('lines');
  if(at){
    const top=at.parentNode.offsetTop;
    area.scrollTop=Math.max(0,top-area.clientHeight*.42);
    area.scrollLeft=Math.max(0,at.offsetLeft-area.clientWidth*.72);
  }
  $('position').textContent=pos+' / '+code.length;
  $('progress').style.width=100*pos/code.length+'%';
  $('pause').hidden=phase!=='run';
  $('status').classList.toggle('warn',!!bad);
  const indent=code[pos]===' '&&/^\s*$/.test(code.slice(code.lastIndexOf('\n',pos-1)+1,pos));
  pointKey(code[pos]||'',indent);
  $('status').innerHTML=icon('keyboard');
  $('status').append(phase==='ready'?(compact.matches?'轻触亮起的按键开始':'直接键入代码开始'):phase==='stop'?'练习已暂停':phase==='end'?'本轮已结束':bad?`按下了 ${bad}，应输入 ${nameKey(code[pos])}`:indent?'按 Tab 完成缩进':'继续输入');
  if(phase==='ready'||phase==='end')$('record').innerHTML=icon('cup')+ '今日最佳　'+(best(true)??'—')+' WPM';
  update();
}
function reset(){
  phase='ready';elapsed=offset=attempts=miss=0;tally={};wrongCodes={};startNum=num;shiftOn=capsOn=symbols=false;
  if(compact.matches)drawBoard();else legends();
  $('timeLabel').textContent=free()?'用时':'剩余';
  document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===mode));
  load();focusBoard();
}
function change(delta=1){
  if(custom){
    const list=collection.filter(item=>item.lang===lang);
    if(list.length<2){shelf();return}
    custom=list[(list.findIndex(item=>item.id===custom.id)+delta+list.length)%list.length];
  }else{
    drill=null;
    num=(num+delta+topics().length)%topics().length;
  }
  reset();
}
function start(){
  if(phase==='ready'||phase==='stop'){since=performance.now();phase='run'}
}
function hit(key){
  if(dialog.open)return;
  if(key==='Escape'){if(phase==='run')pauseNow();else if(phase==='ready')help();return;}
  if(phase==='end'){reset();if(key==='Enter')return;}
  if(!free()&&elapsedMs()>=60000){finish();return}
  if(key==='Backspace'){
    if(bad)bad='';else pos=undo.pop()??0;
    flash(key);clickSound(key);render();return;
  }
  let ch=key==='Enter'?'\n':key;
  if(key==='Tab'){
    const indent=code.slice(code.lastIndexOf('\n',pos-1)+1,pos);
    const spaces=code.slice(pos).match(/^ +/)?.[0];
    if(/\S/.test(indent)||!spaces){toast('Tab 仅用于行首缩进');return;}
    ch=spaces;
  }
  if(!/^[\x20-\x7e\n]+$/.test(ch))return;
  start();
  const ok=code.startsWith(ch,pos);
  clickSound(key,!ok);flash(key,!ok);
  attempts++;
  if(!ok){
    bad=nameKey(key);miss++;
    const k=swaps[code[pos]]||baseKey(code[pos]);
    tally[k]=(tally[k]||0)+1;
    const point=code.charCodeAt(pos);wrongCodes[point]=(wrongCodes[point]||0)+1;
  }else{
    bad='';undo.push(pos);pos+=ch.length;
    if(pos===code.length){
      if(free()){finish();return}
      offset+=pos;if(!custom)num=(num+1)%topics().length;load();return;
    }
  }
  render();
}
window.addEventListener('keydown',e=>{
  if(dialog.open)return;
  return Legion.current(e.code,()=>processStroke(e));
});
function processStroke(e){
  if(Legion.trial(e))return;
  Legion.caps(e);
  if(Legion.on() && (e.ctrlKey||e.metaKey||e.altKey||e.key.length>1))Legion.highlight(e.key);
  if(e.isComposing||e.keyCode===229||e.key==='Process'||e.key==='Dead'){toast('请切换到英文输入法');return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Tab'&&(e.shiftKey||document.activeElement!==$('typing')||phase!=='run'&&!(phase==='ready'&&code[0]===' ')))return;
  if([' ','Enter'].includes(e.key)&&document.activeElement.matches('button,a'))return;
  if(e.key==='Shift'||e.key==='CapsLock'){flash(e.key);return}
  if(e.key.length!==1&&!['Enter','Tab','Escape','Backspace'].includes(e.key))return;
  e.preventDefault();
  if(e.repeat&&e.key!=='Backspace')return;
  if(e.key.length===1&&e.key.charCodeAt(0)>127){toast('请切换到英文输入法');return}
  focusBoard();hit(e.key);
}
window.addEventListener('paste',e=>{if(!dialog.open){e.preventDefault();toast('请逐字输入，粘贴不计入练习')}});
function pause(){
  if(phase==='run'){elapsed=elapsedMs();phase='stop';render()}
}
function close(){
  dialog.close();
  if(phase==='stop'){start();render()}
  focusBoard();
}
function modal(title,content,actions={}){
  pause();
  dialog.className='';
  $('popup').innerHTML=`<div class="modalhead"><h2>${title}</h2><button id="close" aria-label="关闭">${icon('close')}</button></div>${content}`;
  $('close').onclick=close;
  for(const b of $('popup').querySelectorAll('[data-act]')){
    b.onclick=()=>{dialog.close();actions[b.dataset.act](b.dataset.index)};
  }
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
const action=(id,text,n='',cls='')=>`<button data-act="${id}" data-index="${n}" class="${cls}">${text}</button>`;
dialog.oncancel=e=>{e.preventDefault();close()};
dialog.onclick=e=>{if(e.target===dialog)close()};
function pauseNow(){
  pause();
  modal('练习已暂停',`<p>${lang} · ${escapeText(curr()[0])}，已输入 ${pos} / ${code.length} 个字符。</p><div class="buttons">${action('reset','重新开始')}${action('resume','继续练习','','primary')}</div>`,{reset,resume:close});
}
window.addEventListener('blur',()=>{if(phase==='run')pauseNow()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='run')pauseNow()});
function finish(){
  elapsed=elapsedMs();phase='end';bad='';
  const {ms,wpm,acc}=stats();
  if(window.parent!==window&&window.name==='stillroom.tool')parent.postMessage({kind:'stillroom.event',type:'practice',title:lang+' · '+(free()?curr()[0]:'60 秒挑战'),meta:{detail:wpm+' WPM · 准确率 '+acc+'%'}},'*');
  const first=wpm>(best()??0);
  const source=custom?{item:custom.id,title:custom.title,rev:custom.rev}:drill?{targets:drill.targets}:{};
  records.unshift({lang,mode,date:Date.now(),wpm,acc,ms,tally,miss,num:startNum,wrongCodes,...source});save();
  render();
  modal(free()?'练习完成':'挑战结束',
    `<p>${lang} · ${free()?escapeText(curr()[0]):'60 秒挑战'}${first?'　刷新本机最佳':''}</p>
    <div class="result"><div>${wpm}<small>WPM</small></div><div>${acc}%<small>准确率</small></div><div>${(ms/1000).toFixed(1)}<small>用时（秒）</small></div></div>
    <p>输入 ${offset+pos} 个字符，误按 ${miss} 次。${miss?'注意 '+hotList(tally)+'。':''}</p>
    <div class="buttons">${action('retry','再来一次')}${action('next',drill?'返回题库':custom?'我的题库':free()?'下一题':'切换题目','',miss?'':'primary')}${miss?action('review','错键复练','','primary'):''}</div>`,
    {retry:()=>{num=startNum;reset()},review:()=>heatMap('round'),next:()=>drill?pickExercise():custom?shelf():change()});
}
function hotList(t){return Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>nameKey(k)+' × '+v).join('、')}
function pickExercise(){
  modal('选择练习题',topics().map(([t,c],i)=>action('choose',`<span>${t}</span><small>${c.length} 字符</small>`,i,i===num&&!drill&&!custom?'active':'')).join('')+action('shelf','我的题库　→'),
    {choose:i=>{custom=drill=null;num=+i;reset()},shelf});
}
$('choose').onclick=pickExercise;
$('lang').onclick=()=>modal('编程语言',Object.keys(library).map(l=>action('choose',l,l,l===lang?'active':'')).join(''),{choose:l=>{lang=l;num=0;custom=drill=null;save();reset()}});
$('change').onclick=()=>change();$('restart').onclick=reset;$('pause').onclick=pauseNow;
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
  if(mode!==b.dataset.mode){mode=b.dataset.mode;if(!free())drill=null;reset();if(!free())toast('首键开始倒计时，完成一题后自动切换。')}
  else focusBoard();
};
function help(){
  modal('使用帮助',`<article><h3>逐字输入</h3><p>使用英文输入法，照着代码打字。按 Enter 换行，行首按 Tab 补齐缩进，空格也可逐个输入。亮起的键帽提示下一键。手机可直接点按键帽，Shift 只作用于下一键。</p>
  <h3>自由练习与限时挑战</h3><p>第一个字符开始计时。自由练习写完即结束，挑战模式会自动换题，连续输入 60 秒。按 Esc 暂停。切换模式、语言或题目会重新开始。</p>
  <h3>键盘</h3><p>点 Y9000P 可以切换键盘和屏幕背光。试按模式显示浏览器收到的键位，按 Esc 退出。橙色提示下一个按键，符号会同时提示另一只手的 Shift。</p>
  <h3>如何计分</h3><p>每五个有效字符折算一词。WPM 按净输入字符数和用时计算，最短按一秒计。拼错时光标停留，直接重打即可。退格可清除提示或撤销字符。准确率为正确输入次数占全部尝试的比例，一次 Tab 算一次尝试。</p>
  <h3>题库与错键复练</h3><p>「我的题库」支持导入 UTF-8 纯文本。仅练习英文、数字、符号、空格和换行，其他字符显示为灰色并自动跳过。自定义题目在挑战中循环出现。</p>
  <p>打开「错键热图」选择需要练习的按键，或在结算后按本轮失误复练。今日最佳按语言和模式统计，自定义题目与错键专项分开计分。成绩与题库只保存在本机浏览器。</p></article>`)
}
$('help').onclick=help;
$('history').onclick=showRecords;
$('mine').onclick=shelf;
$('heat').onclick=()=>heatMap();
reset();
desktopBridge();
Legion.boot();

