 window.Building=(()=>{
  Object.assign(paths,{
   stair:'M2 20h6v-5h5v-5h5V5h4M2 10l7-7M3 3h6v6',
   memories:'M12 21a9 9 0 1 0-8.6-11.7M1 5v5h5m6-3v5l3 2M4 15h.1M7 19h.1',
   bath:'M3 11h18M4 11v3a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5v-3M6 19v2m12-2v2M5 11V5c0-4 6-4 6 0M9 6h4'
  });
  const floors=[
   [4,'RF','星空花园','天文台 · 温室 · 水镜池 · 壁炉','scope','stars','#93b7e2'],
   [3,'3F','私人书屋','藏书廊 · 卧室 · 浴室 · 影音','library','paper','#df9f80'],
   [2,'2F','研究室','编程 · 会议 · 电子实验 · 连桥','desktop','term','#87bdbd'],
   [1,'1F','起居室','挑空客厅 · 枫树水院 · 长桌餐厅','atlas','sofa','#edbf86'],
   [-1,'B1','数字展馆','项目雕塑 · 作品档案','museum','museum','#d2b285'],
   [-2,'B2','机器厅','机柜 · 流量模拟 · 实验记录','server','server','#82c0da']
  ];
  let level=1,section='',pauseTravel=false;
  const record=id=>floors.find(f=>f[0]===id)||floors[3];
  const touch=matchMedia('(prefers-reduced-motion:reduce)');
  const links=()=>`<div class="houseLinks"><button data-act="memories">${icon('memories')}记忆建筑</button><button data-act="floors">${icon('stair')}楼层导览</button></div>`;
  const sights={
   1:[['下沉客厅','sofa'],['枫树水院','court'],['长桌餐厅','dining'],['作品墙','gallery'],['玄关','walk']],
   2:[['俯瞰客厅',-3.49,5.03,-1.16,1.04],['编程桌',0,-5.2,0,.085],['会议室',-5.31,-5.21,-1,0],['电子实验',6,-4.71,.86,.05],['玻璃连桥',2,12,-.631,.04]],
   3:[['书屋',-5,2,-1.05,.083],['卧室',8.35,.3,0,.13],['浴室',15.31,1.27,.15,.12],['影音角',-5.1,8.97,-1.6,0],['记忆墙',0,10.3,Math.PI,.018]],
   4:[['天文台',6.1,-1.1,.671,.063],['玻璃温室',-6,10.7,-.84,.09],['水镜池',-1,-1.2,-.93,.17],['壁炉',12.2,1.2,Math.PI,.23],['观景台',0,-9.3,0,0]],
   '-1':[['知序',-7.4,-8,-1.571,-.092],['潮汐档案',7.4,-8,1.571,-.092],['GitGalaxy',-7.4,8,-1.571,-.092],['ProjectLens',7.4,8,1.571,-.092],['中心展厅',0,7.5,0,-.23]],
   '-2':[['控制大厅',0,-7.4,0,.04],['玻璃观察室',10,8.2,1.57,.105],['检修区',-6.2,12.21,-1.58,.12],['中央机房',0,3.1,0,-.1]]
  };
  function destinations(){
   return `<section class="localViews"><b>${record(level)[2]} · 快速前往</b><div>${sights[level].map(([title],i)=>`<button data-look="${i}">${title}</button>`).join('')}</div></section>`;
  }
  function aim(i){
    const [,x,z,yaw,tilt]=sights[level][i];
    visit(typeof x==='string'?x:{kind:'walk',floor:level,x,z,yaw,tilt});
  }
  function bindViews(){for(const b of all('[data-look]'))b.onclick=()=>aim(+b.dataset.look)}
  const nearbyNames={desktop:'虚拟电脑',server:'机房实验',papers:'论文',blueprint:'架构图',bed:'明日便签',capsule:'时间胶囊',bath:'呼吸练习',radio:'电台',mix:'声音',garden:'花房',sofa:'休息',planet:'行星仪',library:'阅读角',scope:'观星',museum:'作品馆'};
  function decorate(mode,where,id=1){
   level=id;section=where;
   const [n,code,name,,dest,glyph]=record(level);
   document.body.dataset.floor=String(n);
   $('levelBrowser').innerHTML=`<b>${code}</b>${icon('down')}`;
   if(mode==='walk'&&(n!==1||where==='floors')){
    const stairs=where==='floors';
    $('atlas').querySelector('span').textContent=name;
    const action=nearbyNames[where]?where:dest;
    const title=stairs?(n===1?'沿旋梯上楼':n===2?'沿旋梯下楼':'上下楼'):nearbyNames[action]||({library:'阅读角',desktop:'虚拟电脑',scope:'观星',museum:'作品馆',server:'机房实验'})[dest];
    const btn=$('nearby');btn.hidden=false;
    btn.innerHTML=icon(stairs?'stair':glyph)+title+' <kbd>E</kbd>';
    btn.onclick=()=>stairs?([1,2].includes(n)?window.studioLens()?.ascend():actions.floors()):use(action);
    $('tourTip').textContent='WASD 行走　·　点击物件互动　·　L 换楼　·　J 记忆';
   }
  }
  function go(n){
    if(!floors.some(r=>r[0]===n))return;
    dismiss();
    const enter=()=>{
     if(n===1)window.visitRoom('walk');
     else window.visitRoom({kind:'walk',floor:n});
     if($('three').hidden)return;
     const [,code,name,desc]=record(n);
     const el=$('arrival');el.innerHTML=`<b>${code}</b><span>${name}<small>${desc}</small></span>`;
     el.getAnimations().forEach(a=>a.cancel());
     el.animate([{opacity:0,transform:'translateY(12px)'},{offset:.19,opacity:1,transform:'translateY(0)'},{offset:.8,opacity:1},{opacity:0}],{duration:touch.matches?100:2300,easing:'ease-out'});
    };
    if(isRoom)enter();else {window.addEventListener('hashchange',enter,{once:true});actions.room()}
  }
  actions.floors=()=>{
   if(window.MemoryHouse?.active)return;
   const index=floors.findIndex(f=>f[0]===level);
   modal('楼层导览',`<div class="flTower">${floors.map(([id,tag,name,caption,act,g,h])=>`<button data-level="${id}" style="--tone:${h}" aria-current="${level===id}"><b>${tag}</b>${icon(g)}<span>${name}<small>${caption}</small></span>${id===level?'<em>当前</em>':icon('run')}</button>`).join('')}</div>
   <div class="flMove"><button id="flUp" ${index===0?'disabled':''}>上一层 ↑</button><button id="flDown" ${index===5?'disabled':''}>下一层 ↓</button><button data-act="memories">${icon('memories')} 记忆建筑</button></div>${destinations()}<button data-act="hallHere" class="summaryRow"> ${icon('stair')} 走到这层的楼梯口 ${icon('run')}</button>`,'floors');
   bindViews();all('[data-level]').forEach(b=>b.onclick=()=>go(+b.dataset.level));
   $('flUp').onclick=()=>go(floors[index-1][0]);$('flDown').onclick=()=>go(floors[index+1][0]);
  };
  $('three').insertAdjacentHTML('beforeend','<div id="arrival"></div>');
  $('memoryEntry').innerHTML=icon('memories')+'<span>记忆</span>';
  $('houseNav').append($('memoryEntry'));
  actions.bath=()=>{
   modal('水雾与呼吸',`<div class="stillBath"><div></div><b id="breathCue">缓慢吸气</b></div>
     <div class="flMove"><button id="bathAmb"></button><button data-act="mix">${icon('wave')} 声音</button><button data-act="close">回到房间</button></div>`,'bath');
   const start=Date.now(),cue=$('breathCue'),b=$('bathAmb');
   const timer=setInterval(()=>{if(!cue.isConnected||!$('panel').open)return clearInterval(timer);
    cue.textContent=(Date.now()-start)%10000<4000?'缓慢吸气':'慢慢呼气';
   },150);
   const label=()=>b.textContent=Radio.shore?'关闭海浪':'听海浪';
   b.onclick=()=>{Radio.layers(Radio.shore?0:.52,Radio.hearth);label();updateRadio()};label();
  };
  function visit(to){dismiss();window.visitRoom(to)}
  actions.studyLevel=()=>go(2);actions.suiteLevel=()=>go(3);actions.roofLevel=()=>go(4);
  actions.artLevel=()=>go(-1);actions.rackLevel=()=>go(-2);
  actions.hall=()=>visit({kind:'walk',floor:1,x:17.15,z:20.31,yaw:Math.PI,tilt:.065});
  actions.hallHere=()=>{
    if(level===1)return actions.hall();
    const [w,b]=({2:[19,15],3:[19,15],4:[23,16],'-1':[24,18],'-2':[22,17]})[level];
    visit(level===2?{kind:'walk',floor:2,x:14.86,z:10,yaw:Math.PI/2,tilt:.45}:{kind:'walk',floor:level,x:w-1.88,z:b-8.61,yaw:Math.PI,tilt:.04});
  };
  document.addEventListener('keydown',e=>{
   if(document.body.classList.contains('climbing')||!isRoom||$('panel').open||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,textarea,select,[contenteditable]')||document.body.matches('.styling,.framing,.rearrange,.clean,.replaying'))return;
   if(e.code==='KeyL')actions.floors();
   if(e.code==='KeyJ')actions.memories();
   if(e.code==='PageUp'||e.code==='PageDown'){
     e.preventDefault();
     const i=floors.findIndex(f=>f[0]===level);
     const dest=floors[i+(e.code==='PageUp'?-1:1)];if(dest)go(dest[0]);
   }
  });
  const bar=document.createElement('div');bar.id='touchBar';bar.hidden=true;
  $('three').append(bar);
  let release=null;
  const tuning=()=>[Radio.vol,Radio.index/3];
  function turn(key,v){
    const value=Math.min(1,Math.max(0,v));
    if(key==='letter')return actions.capsule();
    if(key==='power')Radio.play(!Radio.on);
    if(key==='fm'){
      const idx=Math.round(value*3);
      if(idx!==Radio.index||!Radio.on)Radio.play(true,idx);
    }
    if(key==='vol')Radio.setVol(value);
    updateRadio();readout();
  }
  function readout(){
    if(!$('dialPower'))return;
    $('dialPower').textContent=Radio.on?'暂停':'播放';
    $('dialInfo').textContent=`FM ${[89.3,94.7,99.5,105.9][Radio.index]}  ·  ${Math.round(Radio.vol*100)}%`;
  }
  function controls(id,close){
    document.body.classList.toggle('examining',!!id);bar.hidden=!id;bar.replaceChildren();release=close;
    if(!id){window.dispatchEvent(new Event('stillroom.rest'));return}
    const radio=id==='receiver';
    bar.innerHTML=`<small>${radio?'拖动左旋钮调整音量，右旋钮切换频道':'轻点信封查看信箱，或给未来的自己写信'}</small><div>${radio?'<button id="dialPower"></button><button id="dialInfo" title="电台详情"></button>':'<button id="writeLetter">写封信</button><button id="mailbox">查看信箱</button>'}<button id="stopTouch">返回</button></div>`;
    $('stopTouch').onclick=close;
    if(radio){
      readout();$('dialPower').onclick=()=>turn('power');$('dialInfo').onclick=()=>actions.radio();
    }else{
      $('writeLetter').onclick=()=>window.Capsules.compose();$('mailbox').onclick=()=>actions.capsule();
    }
  }
  document.addEventListener('keydown',e=>{
    if(!release||$('panel').open||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape')release();
    else if($('dialPower')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')turn('fm',((Radio.index+(e.code==='ArrowRight'?1:3))%4)/3);
      else turn('vol',Radio.vol+(e.code==='ArrowUp'?.05:-.05));
    }else if(e.code==='Tab'||e.code==='Enter'||e.code==='Space'&&bar.contains(e.target))return;
    else if(e.code==='Space'&&$('dialPower'))turn('power');
    e.preventDefault();e.stopImmediatePropagation();
  },true);
  $('panel').addEventListener('close',readout);
  function inspect(id){
    dismiss();
    if(level!==1||document.body.dataset.view!=='walk')window.visitRoom(id==='receiver'?'sofa':'bed');
    const lens=window.studioLens();
    if(lens)lens.inspect(id);else actions[id]();
  }
  actions.radioClose=()=>inspect('receiver');
  actions.chestClose=()=>inspect('archiveChest');
  function use(action,point){
    if(pauseTravel||window.MemoryHouse?.active)return;
    if(level===1&&(action==='receiver'||action==='archiveChest'))return inspect(action);
    const launch=()=>{if(['typora','papers','blueprint'].includes(action))launchTool(action);else actions[action]?.()};
    const lens=window.studioLens();
    if(!lens||!point||!['desktop','archiveChest','receiver','server','capsule','radio','memories','papers','blueprint','typora'].includes(action)||touch.matches)return launch();
    pauseTravel=true;
    lens.approach(action,point,()=>{pauseTravel=false;if(isRoom&&!$('panel').open)launch()});
  }
  return {destinations,bindViews,controls,tuning,turn,links,go,decorate,record,use,get level(){return level},get where(){return section}};
 })()
