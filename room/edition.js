const Edition=(()=>{
 const icons={
  museum:'M2 9l10-6 10 6H2Zm2 11h16M2 22h20M6 12v5m4-5v5m4-5v5m4-5v5',
  radio:'M3 9h18v11H3zM4 9l15-6M6 13h7m-7 3h7m5-2a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  capsule:'M2 5h20v14H2zm1 1 9 7 9-7M3 18l6-7m12 7-6-7',
  pet:'M3 12V3l6 4a9 9 0 0 1 6 0l6-4v9c2 11-20 11-18 0Zm5 0v1m8-1v1m-5 2h2l-1 1z',
  server:'M3 4h18v6H3zm0 10h18v6H3zM6 7h3m-3 10h3m8-10h.2M17 17h.2',
  moon:'M19 16A10 10 0 0 1 8 4a9 9 0 1 0 11 12Z',
  folder:'M3 5h7l2 3h9v12H3zM3 11h18'
 };
 Object.assign(paths,icons);
 const tools=[['museum','作品博物馆','museum'],['server','私人机房','server'],['desktop','虚拟电脑','desk'],['companion','橘子','pet'],['radio','深夜电台','radio'],['capsule','时间胶囊','capsule']];
 const links=()=>`<div class="places">${tools.map(([id,n,g])=>`<button data-act="${id}" class="goApp">${icon(g)}${n}${id==='capsule'&&window.Capsules?.ready?'<small class="mailReady">可拆信</small>':''}</button>`).join('')}</div>
  ${!$('three').hidden&&isRoom?`<button class="summaryRow" id="seeWall" data-act="seeWall">${icon('museum')} 到一楼作品墙前 ${icon('run')}</button>`:''}`;
 actions.seeWall=()=>{dismiss();window.visitRoom('gallery')};
 $('three').insertAdjacentHTML('beforeend','<button id="phoneTime" data-act="hours"><span>STILLROOM</span><strong></strong><small></small></button>');
 let settings=read('hours',{auto:true,minutes:1080});
 let mins=-1;
 function update(force=false){
   const now=new Date(), next=settings.auto?now.getHours()*60+now.getMinutes():settings.minutes;
   if(!force&&mins===next)return;
   mins=next;
   const h=mins/60;
   const label=h<5?'夜深':h<8?'晨曦':h<16?'白昼':h<19?'日落':'入夜';
   const labelTime=timerStr(mins);
   $('phoneTime').querySelector('strong').textContent=labelTime;
   $('phoneTime').querySelector('small').textContent=(settings.auto?now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'}):'预览')+'　·　'+label;
   $('nowTime').innerHTML=icon(h>=19||h<5?'moon':'sun')+`<b>${settings.auto?labelTime:label+' · 预览'}</b>`;
   $('nowTime').title=(settings.auto?'当地时间':'预览时间')+' · '+label+' · T';
   if($('clockHours')){
    $('clockHours').textContent=labelTime;$('timeText').textContent=label;$('hoursSlider').value=mins;
    $('useReal').classList.toggle('isOn',settings.auto);$('useReal').setAttribute('aria-pressed',String(settings.auto));
    $('timeExplain').textContent=settings.auto?'正在跟随电脑时间。':'固定预览，书桌时钟和专注计时不受影响。';
    $('daySky').style.setProperty('--view','url("'+new URL('room/sky/'+scenes[place][0]+'.png',location.href).href+'")');
    $('daySky').style.setProperty('--x',100*mins/1440+'%');
    const daylight=Math.max(0,Math.sin((h-6)*Math.PI/12));
    $('daySky').style.setProperty('--y',62-45*daylight+'%');
    $('daySky').style.setProperty('--lum',.46+daylight*.64);
    $('daySky').classList.toggle('nocturne',h<6||h>=19);
   }
 }
 function change(auto,minutes){
   settings={auto,minutes};update(true);write('hours',settings);
 }
 actions.hours=()=>{
   modal('天色与时间',`<div id="daySky"><b id="clockHours"></b><span id="timeText"></span><i></i></div>
    <input type="range" min="0" max="1439" step="1" id="hoursSlider" aria-label="预览一天中的时间">
    <div class="timeStrip">${[['黎明',345],['正午',720],['黄昏',1080],['深夜',1350]].map(([n,m])=>`<button data-hour="${m}">${n}</button>`).join('')}</div>
    <button id="useReal" class="summaryRow">${icon('timer')} 跟随当地时间 <span class="grow"></span>${icon('check')}</button>
    <p id="timeExplain"></p><div class="modalEnd"><button data-act="light">灯光与天气</button><button data-act="scenes">更换窗景 ${icon('run')}</button></div>`,'hours');
   $('hoursSlider').oninput=e=>change(false,+e.target.value);
   all('[data-hour]').forEach(n=>n.onclick=()=>change(false,+n.dataset.hour));
   $('useReal').onclick=()=>change(!settings.auto,mins);update(true);
 };
 update(true);setInterval(update,10000);
 const names={seat:'阅读椅',tea:'茶几',discs:'唱片箱',low:'边几灯',tall:'落地灯',couch:'沙发'};
 actions.interior=()=>{
  modal('布置公寓',`<div class="innerRows">
   <button id="arrange">${icon('sofa')}<span>摆放家具<small>在全屋视角移动椅子、沙发、茶几或灯具</small></span>${icon('run')}</button>
   <button data-act="editDesk">${icon('desk')}<span>整理书桌<small>挪动键盘、咖啡、台灯和猫窝</small></span>${icon('run')}</button>
   <button data-act="finishes">${icon('land')}<span>家具配色<small>调整沙发、椅面与木地板色调</small></span>${icon('run')}</button>
   </div>`,'interior');
  $('arrange').onclick=()=>{
   dismiss();window.visitRoom('plan');
   const model=window.studioLens();if(!model)return;
   document.body.classList.add('styling');
   $('arranger').hidden=false;model.design('start');
  };
 };
 const swatches=[['苔绿与胡桃木','#74783f'],['亚麻与浅橡木','#e1bf92'],['靛蓝与烟熏木','#3d546e'],['陶红与樱桃木','#ae5239']];
 let style=clamp(+read('finish',0)||0,0,3);
 actions.finishes=()=>{
   modal('家具配色',`<div class="swatches">${swatches.map(([name,color],i)=>`<button data-finish="${i}" aria-pressed="${i===style}"><i style="background:${color}"></i>${name} ${icon('check')}</button>`).join('')}</div><button data-act="close" class="wide">完成</button>`,'finish');
   all('[data-finish]').forEach(b=>b.onclick=()=>{
      style=+b.dataset.finish;write('finish',style);all('[data-finish]').forEach(el=>el.setAttribute('aria-pressed',el===b?'true':'false'));
   });
 };
 $('three').insertAdjacentHTML('beforeend',`<div id="arranger" hidden><span>拖动房间里的家具</span><button data-furnish="undo">撤销</button><button data-furnish="rotate">转向</button><button data-furnish="reset">还原</button><button data-furnish="end">完成</button></div>`);
 const design=cmd=>window.studioLens()?.design(cmd);
 all('[data-furnish]').forEach(btn=>btn.onclick=()=>design(btn.dataset.furnish));
 window.addEventListener('keydown',e=>{
   if($('arranger').hidden)return;
   if(e.key==='Escape')design('end');
   if(['KeyR','KeyG','KeyM','KeyW','KeyB','KeyT','KeyC','KeyH','KeyE','Escape'].includes(e.code))e.stopImmediatePropagation();
 },true);
 window.addEventListener('hashchange',()=>{if(!$('arranger').hidden)design('end')});
 function arranging(k,msg){
   if(k==='end'){document.body.classList.remove('styling');$('arranger').hidden=true;return}
   $('arranger').querySelector('span').textContent=msg||names[k]||'选一件家具拖动';
 }
 return {links,arranging,state:()=>({clockHour:mins/60,finish:style,station:window.Dial?.station??-1,letter:window.Capsules?.pending||window.Capsules?.ready||0})};
})();
window.Edition=Edition;
