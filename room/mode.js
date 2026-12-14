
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
     save:v=>{if(!write('layout',v))toast('浏览器未能保存本次摆放')},read:()=>read('layout',{}),
     canvas:$('space'),pins:$('pins'),pose,hint:$('hint'),
     act:action=>{if(['typora','papers','blueprint'].includes(action))launchTool(action);else actions[action]?.()},
     readState:()=>({place,weather,light,keyboard,time:$('monitorTime').textContent,date:$('date').textContent,play:Radio.on})
    });
   }catch(error){console.warn('3D',error);three=false;toast('当前设备无法开启 3D，已切换到插画。')}
  }
  document.querySelector('.roomHead [data-act=edit]').hidden=!three;
  if(editing&&(!three||!isRoom))edit(false);
  $('photo').hidden=!three;view.hidden=!three;$('view').hidden=three;
  all('#mode button').forEach((node,i)=>{const on=i===+!three;node.classList.toggle('selected',on);node.setAttribute('aria-pressed',String(on))});
  model?.show(three&&isRoom);
  if(!three)fitRoom();
 }
 function toggle(on){three=on;sync();write('mode',three?'3D':'art')}
 actions.view3=()=>toggle(true);actions.view2=()=>toggle(false);
 function edit(value){
   if(!model)return;
   editing=value;
   document.body.classList.toggle('rearrange',value);
   document.querySelector('.roomHead [data-act=edit]').setAttribute('aria-pressed',String(value));
   $('organize').hidden=!value;model.edit(value);
 }
 actions.edit=()=>edit(!editing);actions.restoreDesk=()=>{model?.restore();toast('已还原初始摆放')};
 actions.pose=()=>model?.reset();
 window.studioLens=()=>three&&isRoom&&!editing?model:null;
 window.addEventListener('hashchange',sync);
 document.addEventListener('keydown',e=>{
   if(!isRoom||!three||$('panel').open||e.ctrlKey||e.metaKey||e.repeat||clean)return;
   if(e.code==='KeyR')actions.pose();
   if(e.code==='KeyC'&&!editing)actions.photo();
   if(e.code==='KeyB'||(editing&&e.key==='Escape'))actions.edit();
 });
 $('space').addEventListener('webglcontextlost',e=>{e.preventDefault();three=false;sync();toast('3D 暂时不可用，已恢复插画模式')});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 sync();
})();

