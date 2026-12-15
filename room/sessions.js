
'use strict';
const Sessions=(()=>{
 const daykey=n=>new Date(n).toLocaleDateString('sv-SE');
 const rounds=()=>read('rounds',[]);
 const save=()=>{write('timer',focus);clock()};
 const busy=()=>!!focus.end||focus.left!==focus.duration;
 const minute=x=>Math.round(x/60);
 const today=()=>rounds().filter(r=>daykey(r.at)===daykey(Date.now()));
 let pending;
 function finish(){
   const done={at:focus.end,seconds:focus.duration,goal:focus.goal||'自由专注',task:focus.task};
   const data=rounds();
   if(!data.some(r=>r.at===done.at)){
     write('rounds',[done,...data].slice(0,1000));
     window.MemoryHouse?.log('focus',done.goal,{seconds:done.seconds,detail:Math.round(done.seconds/60)+' 分钟'},{at:done.at,uid:'focus-'+done.at});
     Home.grow(done.at);
   }
   delete focus.task;
 }
 function confirmChange(title,onConfirm){
  modal(title,`<p>当前计时尚未完成。这一轮不会计入专注记录。</p><div class="modalEnd"><button data-act="focus">继续当前一轮</button><button class="wide" id="replaceRun">重新计时</button></div>`);
  $('replaceRun').onclick=onConfirm;
 }
 function reset(minutes){
   focus.duration=minutes?minutes*60:focus.duration;
   focus.end=0;focus.left=focus.duration;
   save();show();
 }
 function chooseDuration(m){
   if(!Number.isInteger(m)||m<1||m>120)return;
   if(m*60===focus.duration)return;
   if(busy())return confirmChange('切换时长？',()=>reset(m));
   reset(m)
 }
 function startTask(task){
   const prep=()=>{
    focus.goal=task.text.slice(0,64);focus.task=task;
    reset();$('panel').querySelector('[data-act=start]').focus();
   };
   if(busy())return confirmChange('切换专注任务？',prep);
   prep()
 }
 function toggle(){
   if(focus.end){
    focus.left=Math.max(1,Math.ceil((focus.end-Date.now())/1000));focus.end=0;
    save();show()
   }else{
    try{Radio.unlock()}catch{}
    focus.end=Date.now()+focus.left*1000;save();dismiss()
   }
 }
 function show(){
   const daily=today(),mins=daily.reduce((n,r)=>n+minute(r.seconds),0);
   const len=minute(focus.duration);
   modal('专注时钟',`<div class="dial"><div><small>${focus.end?'专注中':busy()?'已暂停':'准备专注'}</small><div id="countdown">${timerStr(focus.left)}</div><span>本轮 ${len} 分钟</span></div></div>
   <input type="text" id="goal" maxlength="64" aria-label="专注目标" placeholder="这段时间想完成什么？" value="${esc(focus.goal)}">
   <div class="opt durations">${[5,15,25,50].map(n=>`<button data-minutes="${n}" class="${n===len?'chosen':''}">${n} 分钟</button>`).join('')}<button id="customTime" class="${[5,15,25,50].includes(len)?'':'chosen'}">自定</button></div>
   <form id="durationForm" hidden><input type="number" step="1" min="1" max="120" required value="${len}" aria-label="自定分钟数"><span>分钟</span><button class="ok">确定</button></form>
   <div class="modalEnd"><button data-act="reset">重置</button><button data-act="start" class="wide">${focus.end?'暂停':busy()?'继续':'开始专注'}</button></div>
   <button class="summaryRow" id="progressDay">${icon('bars')}<span>今日 ${daily.length} 轮 · ${mins} 分钟</span>专注记录 ${icon('run')}</button>`, 'sessions');
   $('goal').oninput=e=>{focus.goal=e.target.value;delete focus.task;save()};
   $('progressDay').onclick=historyView;
   $('customTime').onclick=()=>{
    const f=$('durationForm');f.hidden=!f.hidden;
    if(!f.hidden)f.querySelector('input').select();
   };
   $('durationForm').onsubmit=e=>{e.preventDefault();chooseDuration(+e.currentTarget.querySelector('input').value)};
   clock();
 }
 function historyView(){
  const data=rounds(),scores=[];
  for(let i=6;i>=0;i--){
    const d=new Date();d.setDate(d.getDate()-i);
    const entries=data.filter(v=>daykey(v.at)===daykey(d));
    scores.push({v:entries.reduce((n,r)=>n+minute(r.seconds),0),name:i?'日一二三四五六'[d.getDay()]:'今',key:daykey(d)});
  }
  const max=Math.max(1,...scores.map(d=>d.v));
  modal('专注记录',`<div class="historyTop"><div><small>近七天专注时长</small><strong>${scores.reduce((s,d)=>d.v+s,0)} <span>分钟</span></strong></div><button data-act="focus">${icon('timer')} 返回计时</button></div>
    <div class="seven">${scores.map(d=>`<div title="${d.key} · ${d.v} 分钟"><span>${d.v||'·'}</span><i style="height:${d.v/max*72+3}px"></i><small>${d.name}</small></div>`).join('')}</div>
    <div class="caption">最近完成</div>
    ${data.length?data.slice(0,40).map((r,i)=>`<div class="runRow"><div><strong>${esc(r.goal)}</strong><small>${new Date(r.at).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})} · ${minute(r.seconds)} 分钟</small></div>${r.task?`<button data-done="${i}">${icon('check')} ${r.checked?'已完成':'勾选任务'}</button>`:`<button data-again="${i}">${icon('undo')} 再来一轮</button>`}</div>`).join(''):'<p class="muted">完成第一轮专注后，这里会记录目标和用时。</p>'}
    ${data.length?`<button class="summaryRow" id="exportRuns">${icon('save')} 导出全部 ${data.length} 条记录</button>`:''}`, 'sessions');
  all('[data-again]').forEach(btn=>btn.onclick=()=>{
   const r=data[+btn.dataset.again],repeat=()=>{focus.goal=r.goal;delete focus.task;reset(minute(r.seconds))};
   if(busy())confirmChange('切换专注目标？',repeat);else repeat();
  });
  all('[data-done]').forEach(btn=>btn.onclick=()=>{
   const r=data[+btn.dataset.done];
   if(r.checked)return;
   if(window.deskTools.complete(r.task)){
    r.checked=true;write('rounds',data);historyView()
   }else{btn.textContent='原任务已更改';btn.disabled=true}
  });
  if($('exportRuns'))$('exportRuns').onclick=()=>{
   const body=data.map(r=>[new Date(r.at).toLocaleString('zh-CN'),minute(r.seconds)+' 分钟',r.goal].join(' · ')).join('\n');
   saveBlob(new Blob([body],{type:'text/plain;charset=utf-8'}),'专注记录.txt');
  }
 }
 return {finish,show,reset,toggle,chooseDuration,startTask}
})();
function finishSession(){Sessions.finish()}
function changeDuration(m){Sessions.chooseDuration(m)}
function saveBlob(blob,name){
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),8000);
}
clock();setInterval(clock,500);

