
(()=>{
 const root=$('three');
 let activeModel,framing=false,ratio=0,photoURL,session=0,pending=false;
 const ratios=[['原幅',0],['16:9',16/9],['4:3',4/3],['1:1',1],['9:16',9/16]];
 root.insertAdjacentHTML('beforeend',`<div id="finder" hidden>
 <div class="maskLens"></div>
 <div class="lensTop">
   <button data-act="exitCamera" aria-label="关闭取景器">${icon('close')}</button><span>取景器</span>
   <div class="grow"></div>
   <button id="keepShot" title="保存当前镜头位置">${icon('pin')} 记住视角</button>
   <button id="aspect" title="切换照片比例">原幅</button>
 </div>
 <div class="lensBottom"><div class="lenses">
  ${[['plan','全屋'],['desk','书桌'],['shelf','书架'],['sky','窗边'],['record','唱片'],['keyboard','键盘'],['cat','橘子'],['mine','收藏']].map(([k,t])=>`<button data-lens="${k}">${t}</button>`).join('')}
 </div><button id="shutter" aria-label="拍照" title="拍照 · 空格"></button></div>
 </div>`);
 function frame(){
   const a=ratios[ratio][1]||innerWidth/innerHeight,box=document.querySelector('.maskLens');
   box.style.width=Math.min(innerWidth,innerHeight*a)+'px';box.style.height=Math.min(innerHeight,innerWidth/a)+'px';
   $('aspect').textContent=ratios[ratio][0];
 }
 function close(){
   if(!framing)return;
   framing=false;session++;activeModel?.frame(false);activeModel=null;
   $('finder').hidden=true;document.body.classList.remove('framing');
 }
 function open(){
   if(framing)return close();
   const model=window.studioLens();
   if(!model)return;
   session++;framing=true;activeModel=model;model.frame(true);$('finder').hidden=false;document.body.classList.add('framing');
   document.querySelector('[data-lens=mine]').hidden=!read('viewpoint',null);frame()
 }
 $('keepShot').onclick=()=>{
   const model=window.studioLens();if(!model)return;
   if(write('viewpoint',model.current())){
     document.querySelector('[data-lens=mine]').hidden=false;toast('镜头位置已保存，点「收藏」可随时回到这里。');
   }else toast('未能保存视角');
 };
 $('aspect').onclick=()=>{ratio=(ratio+1)%ratios.length;frame()};
 document.querySelectorAll('[data-lens]').forEach(el=>el.onclick=()=>{
   const key=el.dataset.lens;
   window.studioLens()?.pickView(key==='mine'?read('viewpoint',null):key);
 });
 $('shutter').onclick=async()=>{
   const model=window.studioLens();if(!model||pending)return;
   const stamp=session;
   try{
     pending=true;
     const blob=await model.picture(ratios[ratio][1]||innerWidth/innerHeight);
     if(stamp!==session)return;
     const file=new File([blob],`${scenes[place][1]}-${new Date().toLocaleString('sv-SE').replaceAll(/[\s:]/g,'-')}.jpg`,{type:'image/jpeg'});
     if(photoURL)URL.revokeObjectURL(photoURL);
     photoURL=URL.createObjectURL(file);
     modal('工作室留影',`<img id="shot" src="${photoURL}" alt="刚拍摄的工作室照片">
     <div class="pictureMeta"><span>${scenes[place][1]} · ${climates[weather][1]}</span><span id="dimensions"></span></div>
     <div class="modalEnd"><button id="shootAgain">重拍</button><button id="savePic">${icon('save')} 下载</button><button class="wide" id="pinPic">${icon('desk')} 放到桌面</button></div>`,'picture');
     $('shot').onload=e=>{if($('dimensions'))$('dimensions').textContent=e.target.naturalWidth+' × '+e.target.naturalHeight};
     $('shootAgain').onclick=dismiss;
     const albumButton=document.createElement('button');
     albumButton.id='putAlbum';albumButton.className='summaryRow';
     albumButton.innerHTML=icon('camera')+' 收进客厅相册 '+icon('run');
     $('pinPic').parentElement.after(albumButton);
     albumButton.onclick=async()=>{
       albumButton.disabled=true;
       if(await window.StillAlbum.add(blob,scenes[place][1]+' · '+climates[weather][1])){
         albumButton.textContent='已存入客厅相册';
       }else albumButton.disabled=false;
     };
     $('savePic').onclick=()=>saveBlob(file,file.name);
     $('pinPic').onclick=()=>{dismiss();close();window.deskTools.photo(file)};
   }catch(e){toast('照片未能生成，请稍后再试')}finally{pending=false}
 };
 actions.exitCamera=close;actions.photo=open;
 window.addEventListener('resize',()=>{if(framing)frame()});
 window.addEventListener('hashchange',close);
 document.addEventListener('keydown',e=>{
   if(!framing||$('panel').open)return;
   if(['KeyH','KeyB','KeyC','KeyK','KeyM','KeyE','KeyG','KeyR','Escape','Space'].includes(e.code)){
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyC')close();
    else if(e.code==='Space')$('shutter').click()
   }
 },true);
})();

