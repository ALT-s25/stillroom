const Home=(()=>{
 const items=[
  ['bed','卧室','明日便签','bed'],['library','阅读角','书架与笔记','paper'],['desk','窗边书桌','坐回书桌','desk'],['scope','露台','提交星图','stars'],
  ['coffee','厨房','做杯饮料','cup'],['lab','开发台','私人机房','term'],['sofa','客厅','沙发与相册','sofa'],['garden','玻璃花房','照料薄荷','leaf'],
  ['court','枫树水院','照料薄荷','leaf'],['dining','长桌餐厅','做杯饮料','cup'],['foyer','玄关','记忆建筑','memories'],['gallery','展廊','作品馆','museum'],['receiver','客厅','深夜电台','radio'],['archiveChest','卧室','时间胶囊','capsule'],['album','相册','翻看照片','camera'],['planet','行星仪','潮汐档案','orbit'],['deskSeat','书桌','坐回书桌','desk']
 ];
 Object.assign(paths,{
  bed:'M3 6v15m0-4h18v4M4 11h6v5m0-6h8a3 3 0 0 1 3 3v4M6 8h1',
  stars:'m11 2 2.6 7.2L21 12l-7.4 2.5L11 22l-2.6-7.5L1 12l7.4-2.8L11 2zm8 0v5m-2.5-2.5h5',
  cup:'M4 9h13v5c0 9-13 9-13 0zM17 10h2a3 3 0 0 1 0 6h-2M7 2l1 3m4-3 1 3',
  sofa:'M5 12V8q0-4 4-4h6q4 0 4 4v4M5 19v2m14-2v2M2 15v-3a2.5 2.5 0 0 1 5 0v2h10v-2a2.5 2.5 0 0 1 5 0v3q0 4-4 4H6q-4 0-4-4Z',
  leaf:'M4 20Q7 11 16 8M6 16C1 7 12 5 20 3c1 12-3 19-14 13Z',
  orbit:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M5 9q-7 6-3 7t12-2q13-6 6-7',
 });
 const plants=()=>({growth:2,leaves:0,drink:'coffee',note:'',...read('life',{})});
 let state=plants();
 function save(){
   if(!write('life',state))toast('浏览器未能保存本次更改。');
 }
 function grow(at){
   if(state.round===at)return;
   state.round=at;
   state.growth=Math.min(5,state.growth+1);save();
   if($('panel').open&&$('panel').dataset.page==='garden')actions.garden();
 }
 let mode='plan',placeKey='',active=true;
 const modeMap={plan:'view3',walk:'stroll',desk:'seat',art:'view2'};
 function buttons(){
   const k=active?mode:'art';document.body.dataset.view=k;
   all('#mode button').forEach(node=>{
     const on=node.dataset.act===modeMap[k];
     node.classList.toggle('selected',on);node.setAttribute('aria-pressed',String(on));
   });
 }
 function update(value,id){
   if(mode===value&&placeKey===id&&document.body.dataset.view===value)return;
   mode=value;placeKey=id;buttons();
   const btn=$('nearby'),record=items.find(i=>i[0]===id);
   btn.hidden=!record||value!=='walk';
   if(!btn.hidden){
     btn.innerHTML=icon(record[3])+record[2]+' <kbd>E</kbd>';
     btn.onclick=()=>id==='deskSeat'?actions.seat():actions[id]?.();
   }
   $('atlas').querySelector('span').textContent=value==='walk'&&record?record[1]:'房间导览';
   $('tourTip').textContent=value==='walk'?'WASD 行走　·　拖动环视　·　E 互动　·　R 回书桌':'点击家具进入房间　·　拖动环视　·　滚轮缩放';
 }
 const go=k=>{dismiss();window.visitRoom(k)};
 $('three').insertAdjacentHTML('beforeend','<nav id="phoneRooms" aria-label="快速进入房间">'+items.slice(0,8).map(([id,name,cap,g])=>`<button data-jump="${id}">${icon(g)}${name}</button>`).join('')+'</nav>');
 all('#phoneRooms [data-jump]').forEach(el=>el.onclick=()=>go(el.dataset.jump));
 const quick=(key,title,sub,glyph)=>`<button class="listItem" data-act="${key}">${icon(glyph)}<span><strong>${title}</strong><small>${sub}</small></span>${icon('run')}</button>`;
 const ext=(href,name,note,glyph)=>`<a class="listItem" href="${href}" target="_blank" rel="noopener noreferrer">${icon(glyph)}<span><strong>${name}</strong><small>${note}</small></span>${icon('up')}</a>`;
 const demo=(id,title,sub,glyph)=>ext('https://alt-s25.github.io/'+id,title,sub+' · 在线演示',glyph);
 const repo=(id,title,sub,glyph)=>ext('https://github.com/ALT-s25/'+id,title,sub+' · GitHub 说明',glyph);
 const sheet=(name,body,id='lounge')=>modal(name,body,id);
 actions.court=()=>actions.garden();actions.dining=()=>actions.coffee();actions.foyer=()=>actions.memories();
 actions.atlas=()=>{
  if(window.Building.level!==1)return actions.floors();
  const fav=items.slice(0,8);
  sheet('房间导览',`<div id="roomPlan">${fav.map(([id,n,cap,g])=>`<button data-dest="${id}" class="${id===placeKey?'chosen':''}">${icon(g)}<strong>${n}</strong><small>${cap}</small></button>`).join('')}</div>
   ${Building.destinations()}${Building.links()}${Edition.links()}<button class="summaryRow" data-act="help">${icon('help')} 走动、拍照与快捷键 ${icon('run')}</button>`,'atlas');
  Building.bindViews();all('[data-dest]').forEach(b=>b.onclick=()=>go(b.dataset.dest));
 };
 actions.library=()=>sheet('阅读角',quick('papersDoor','PaperSpace','打开文献与复习卡','paper')+
    demo('zhixu-showcase/#map','知序','用对话分支读一篇笔记','link')+
    repo('prompt-shelf','PromptShelf','提示词模板库','note')+
    repo('readme-craft','ReadmeCraft','项目文档初稿','file')+
    quick('bed','明日便签',state.note?esc(state.note):'给下一次打开书桌的自己留个提示','pen'));
 actions.papersDoor=()=>launchTool('papers');
 actions.lab=()=>sheet('开发台',quick('server','私人机房','走近机柜，追踪请求与负载','server')+
    demo('drop-kit/','DropKit','JSON、Base64 和图片工具','file')+
    repo('ProjectLens','ProjectLens','项目地图与请求路径','link')+
    repo('devnest','DevNest','本地开发工作台','term')+
    repo('stock-command-lab','股海','算法可视化与历史数据','chart')+
    repo('repo-lens','RepoLens','Python 依赖分析','search')+
    repo('port-pilot','PortPilot','本机端口查询','desk')+
    repo('env-doctor','EnvDoctor','检查开发环境','check'));
 actions.sofa=()=>sheet('沙发时间',quick('radio','深夜电台','转动调谐旋钮，找一个适合此刻的频道','radio')+quick('radioClose','走到收音机前','直接转动茶几上的旋钮','radio')+quick('album','客厅相册','回看拍下的房间，也可以给照片题字','camera')+
    quick('mix','选一张唱片','把音乐和窗外的天气混在一起','wave')+
    quick('breakTime','靠一会儿','坐在沙发上看窗外的天色','sofa'));
 actions.breakTime=()=>go('rest');
 actions.planet=()=>sheet('行星仪',demo('tidal-archive/#aurelia','潮汐档案','前往金色星环','orbit')+
    quick('scope','提交星图','从一次次提交回看你的工作轨迹','stars')+
    demo('git-galaxy/','GitGalaxy','把提交日期变成星系','code'));
 actions.deskSeat=()=>actions.seat();
 actions.receiver=()=>actions.radio();actions.archiveChest=()=>actions.capsule();actions.gallery=()=>actions.museum();
 for(let i=0;i<4;i++)actions['scene'+i]=()=>setScene(i);
 actions.bed=()=>{
  sheet('明日便签',`${quick("capsule","时间胶囊","给未来的你写一封信","capsule")}${quick("chestClose","打开床边木匣","看看留给未来的信","capsule")}<form id="bedForm"><div class="slip"><div>${icon('pen')} 留给下次坐回书桌的我</div>
   <textarea maxlength="160" placeholder="明天从哪一步开始？" aria-label="下一步">${esc(state.note)}</textarea></div>
   <div class="modalEnd"><button type="button" id="forget">清空</button><button class="wide">放在床头</button></div></form>
   ${state.note?quick('startNote','带回书桌','将便签前 64 字用作专注目标','timer'):''}`,'bednote');
  const form=$('bedForm'),memo=form.querySelector('textarea');
  form.onsubmit=e=>{e.preventDefault();state.note=memo.value.trim();save();dismiss();toast(state.note?'便签已放在床头，书桌旁也能看见。':'便签已清空。');badge()};
  $('forget').onclick=()=>{memo.value='';memo.focus()};
  if($('panel').querySelector('[data-act=startNote]'))actions.startNote=()=>{
    if(focus.end||focus.left!==focus.duration){toast('已有一轮专注，请先完成或重置。');return}
    const text=memo.value.trim();if(!text)return memo.focus();
    state.note=text;save();focus.goal=text.slice(0,64);delete focus.task;write('timer',focus);
    go('desk');actions.focus();badge();
  };
 };
 $('three').insertAdjacentHTML('beforeend','<button id="noteFlag" data-act="bed" hidden>'+icon('note')+' 床头便签</button>');
 function badge(){$('noteFlag').hidden=!state.note}
 badge();
 const mintArt=n=>`<svg class="mintDrawing" viewBox="0 0 340 144" aria-hidden="true">
  <ellipse cx="170" cy="131" rx="84" ry="6" fill="#1a1613" opacity=".22"/>
  <path d="M170 97 Q179 72 169 ${90-n*14}" stroke="#819342" stroke-width="3" fill="none"/>
  ${Array.from({length:n},(_,i)=>`<g transform="translate(${173-i},${89-i*14}) scale(${1-i*.072})">${[-1,1].map(s=>`<g transform="scale(${s},1) rotate(${i%2?9:-2})"><path d="M0 0 Q2 -30 48 -24 Q31 7 0 0" fill="${(i+s+3)%3? '#92aa61':'#577342'}"/><path d="M0 0 L39 -20 M13 -7l4 -9m4 5 11 1" fill="none" stroke="#ced889" stroke-width="1.2"/></g>`).join('')}</g>`).join('')}
  <path d="M139 94h62l-7 36q-23 6-48 0z" fill="#b35d3d"/><rect x="135" y="89" width="70" height="12" rx="3" fill="#d88855"/>
  </svg>`;
 actions.garden=()=>{
  const n=state.growth;
  sheet('花房里的薄荷',`${mintArt(n)}
    <p>薄荷会随着你的专注慢慢长高。${watered()?'今天已经浇过水。':'今天可以给它浇点水。'}</p>
    <div class="modalEnd"><button id="water" ${watered()?'disabled':''}>${watered()?'已浇水':'浇水'}</button>
    <button class="wide" data-act="goCafe">去厨房泡茶</button></div>`,'garden');
  $('water').onclick=()=>{
    if(!watered()){state.water=new Date().toDateString();state.growth=Math.min(5,state.growth+1)}
    save();actions.garden()
  }
 };
 function watered(){return state.water===new Date().toDateString()}
 actions.goCafe=()=>go('coffee');
 actions.goGarden=()=>go('garden');
 const blends={coffee:'手冲咖啡',milk:'燕麦拿铁',tea:'薄荷茶'};
 actions.coffee=()=>{
  sheet('咖啡厨房',`<p>桌上是${blends[state.drink]||'手冲咖啡'}。选一杯带回去，点书桌上的杯子就能开始专注。</p>
   <div id="blends">${Object.entries(blends).map(([k,v])=>`<button data-pour="${k}"><i class="topCup"></i>${v}<small>${k==='tea'?'花房鲜叶':k==='coffee'?'浅烘焙':'双份浓缩'}</small></button>`).join('')}</div>
   ${quick('goGarden','到花房看看','看看薄荷的长势','leaf')}`,'coffee');
  all('[data-pour]').forEach(b=>b.onclick=()=>{

    state.drink=b.dataset.pour;save();window.MemoryHouse?.log('life',blends[state.drink],{detail:'带回书桌'});go('desk');toast(blends[state.drink]+'已放上书桌。')
  });
 };
 const stick=$('stick'),knob=stick.firstElementChild;
 function drag(e){
  if(!stick.hasPointerCapture(e.pointerId))return;
  const area=stick.getBoundingClientRect();
  const x=e.clientX-area.x-area.width/2,y=e.clientY-area.y-area.height/2;
  const m=Math.max(Math.hypot(x,y),33);
  knob.style.transform='translate('+x*30/m+'px,'+y*30/m+'px)';window.studioLens()?.stick(x/m,y/m)
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);drag(e)};
 stick.onpointermove=drag;
 stick.onlostpointercapture=()=>{knob.style.transform='';window.studioLens()?.stick(0,0)};
 return {grow,update,sync:on=>{active=on;buttons()},state:()=>({growth:state.growth,drink:state.drink})}
})();
