
(()=>{
 let keyboard=read('keyboard','legion');
 window.addEventListener('message',e=>{
   const child=$('toolView').firstElementChild;
   if(!child||child.contentWindow!==e.source||location.hash!=='#typora'||e.data?.kind!=='stillroom.keyboard'||!['legion','classic'].includes(e.data.style))return;
   keyboard=e.data.style;write('keyboard',keyboard)
 });
 let editing=false,model,three=read('mode','3D')==='3D';
 const view=$('three'),pose=$('pose');
 $('pins').innerHTML=products.slice(1).map(([,name,,app])=>`<a class="pin" data-app="${app}" href="${app}/index.html"><b></b>${name} ${icon('up')}</a>`).join('');
 function sync(){
  if(three&&isRoom&&!model){
   try{
    model=window.buildRoom({
     save:v=>{if(!write('layout',v))toast('浏览器未能保存本次摆放');else window.MemoryHouse?.log('design','整理了书桌',{detail:'窗边书桌'})},read:()=>read('layout',{}),
     canvas:$('space'),pins:$('pins'),pose,hint:$('hint'),
     notify:(mode,where,id)=>{Home.update(mode,where);Building.decorate(mode,where,id)},initial:location.hash==='#desk'?'desk':'plan',
     act:Building.use,
     readState:()=>({place,weather,light,keyboard,time:$('monitorTime').textContent,date:$('date').textContent,play:Radio.on,...Home.state(),...Edition.state(),...window.Collection?.state()})
    });
   }catch(error){console.warn('3D',error);three=false;toast('当前设备无法开启 3D，已切换到插画。')}
  }
  document.querySelector('.roomHead [data-act=edit]').hidden=!three;
  if(editing&&(!three||!isRoom))edit(false);
  $('photo').hidden=!three;view.hidden=!three;$('view').hidden=three;
  Home.sync(three);
  model?.show(three&&isRoom);
  if(!three){$('wall').src='room/'+scenes[place][0]+'.png';fitRoom()}
 }
 function toggle(on){three=on;sync();write('mode',three?'3D':'art')}
 function visit(to){
   if(editing)edit(false);
   if(!three)toggle(true);
   model?.visit(to)
 }
 actions.view3=()=>visit('plan');actions.view2=()=>toggle(false);
 actions.seat=()=>visit('desk');actions.stroll=()=>visit('walk');
 window.visitRoom=visit;
 function edit(value){
   if(!model)return;
   editing=value;
   document.body.classList.toggle('rearrange',value);
   document.querySelector('.roomHead [data-act=edit]').setAttribute('aria-pressed',String(value));
   $('organize').hidden=!value;model.edit(value);
 }
 actions.edit=()=>{if(editing)return edit(false);if(document.body.dataset.view==='desk')return edit(true);actions.interior()};actions.editDesk=()=>{dismiss();edit(true)};actions.restoreDesk=()=>{model?.restore();toast('已还原初始摆放')};
 actions.pose=()=>model?.reset();
 window.studioLens=()=>three&&isRoom&&!editing?model:null;
 window.addEventListener('hashchange',sync);
 document.addEventListener('keydown',e=>{
   if(window.MemoryHouse?.active||document.body.classList.contains('examining')||!isRoom||!three||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.repeat||clean)return;
   if(!editing){
    if(e.code==='KeyR')actions.seat();
    if(e.code==='KeyG')actions.view3();
    if(e.code==='KeyM')actions.atlas();
    if(e.code==='KeyT'&&!document.body.classList.contains('framing'))actions.hours();
    if(e.code==='KeyE'&&!$('nearby').hidden)$('nearby').click();
    if(e.code==='KeyW'&&document.body.dataset.view!=='walk'&&!document.body.classList.contains('framing'))actions.stroll();
   }
   if(e.code==='KeyC'&&!editing)actions.photo();
   if(e.code==='KeyB'||(editing&&e.key==='Escape'))actions.edit();
 });
 $('space').addEventListener('webglcontextlost',e=>{e.preventDefault();three=false;sync();toast('3D 暂时不可用，已恢复插画模式')});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 sync();
})();

