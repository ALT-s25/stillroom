
'use strict';
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const esc=x=>String(x).replace(/[<>"'&]/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[m]));
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('stillroom.'+k))??d}catch{return d}};
function write(k,v){try{localStorage.setItem('stillroom.'+k,JSON.stringify(v));return true}catch{return false}}
const paths={
 camera:'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm13.4 6.2a4.4 4.4 0 1 0-8.8 0 4.4 4.4 0 0 0 8.8 0',
 search:'M17.5 10.5A7.5 7.5 0 1 1 2.5 10.5a7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 fire:'M12 2c2 6-6 8-4 12-2 0-3-1-3-3-4 8 4 11 7 11 9 0 12-11 4-15 1 3-1 4-1 4 0-5-3-9-3-9Z',
 sea:'M2 7q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 17q2-3 5 0t5 0 5 0 5 0',
 bars:'M4 20V9M10 20V4M16 20v-6M22 20H2',
 pin:'M6 4h12m-10 0v6l-4 5h16l-4-5V4M12 15v7',
 up:'M5 19 19 5M6 5h13v13',run:'M3 12h18m-6-6 6 6-6 6',back:'M21 12H3l6 6m-6-6 6-6',
 timer:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 14l3-5M10 1h4m5 6 2-2',
 wave:'M2 11v3M6 7v10M10 3v18M14 7v10M18 5v14M22 10v4',
 apps:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',land:'m2 19 8-14 5 9 3-5 5 10zM16 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 down:'m6 9 6 6 6-6',play:'M7 4v16l13-8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',next:'M5 5v14l11-7zM19 5v14',prev:'M19 5v14L8 12zM5 5v14',
 eye:'M1.5 12Q12-3 22.5 12 12 27 1.5 12M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0',
 bulb:'M9 18h6m-5 4h4M9 15C8 12 5 12 5 8a7 7 0 0 1 14 0c0 4-3 4-4 7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14M12 17v.2',
 close:'M5 5l14 14M5 19 19 5',check:'M4 13l5 5L21 6',
 rain:'M7 15H6a4 4 0 1 1 0-8 6.1 6.1 0 0 1 11.8 1A3.5 3.5 0 0 1 18 15h-1M8 18l-1 3m6-5-1 3m5-1-1 3',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M21 14l-4 1 1 4M6 19l1-4-4-1M18 5l-1 4 4 1',
 wind:'M2 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2-4M4 16h10a3 3 0 1 1-3 3',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',note:'M4 3h16v12l-5 6H4zM15 21v-6h5M8 8h8M8 12h4',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',term:'m4 6 6 6-6 6m8 0h8',
 todo:'M4 6l2 2 4-4M13 6h8M4 16l2 2 4-4M13 16h8',
 file:'M12 3v12M7 8l5-5 5 5M4 15v5h16v-5',
 link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',desk:'M3 4h18v13H3zM8 21h8m-4-4v4',
 pen:'M4 16 17 3l4 4L8 20l-5 1Zm10-10 4 4',undo:'m3 5 1 6 6-1m-6 1a9 9 0 1 1 1 6',
 paper:'M3 4q4-2 9 1 5-3 9-1v16q-4-2-9 1-5-3-9-1zM12 5v16',
 keyboard:'M2 5h20v14H2zM6 9h.1m4 0h.1m4 0h.1m4 0h.1M7 15h10',
 chart:'M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zm-4-8v4M5 16v-4h14v4',
};
const icon=k=>`<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" fill="${['play','pause','next','prev'].includes(k)?'currentColor':'none'}"><path d="${paths[k]}"/></svg>`;
all('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
let tid;
function toast(text){
  const t=$('toast');t.textContent=text;t.hidden=false;clearTimeout(tid);tid=setTimeout(()=>t.hidden=true,2700);
}
function modal(title,body,kind=''){
 const p=$('panel');p.dataset.page=kind;p.innerHTML=`<div class="modalTop"><h2 id="panelTitle">${esc(title)}</h2><button data-act="close" class="plain" aria-label="关闭">${icon('close')}</button></div><div class="inside">${body}</div>`;
 if(!p.open)p.showModal();
 p.scrollTop=0;
}
const dismiss=()=>$('panel').close();
$('panel').onclick=e=>{if(e.target===$('panel')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}};
const scenes=[['tokyo','东京暮色',0],['neon','霓虹雨夜',1],['lake','湖畔春晨',3],['snow','雪山极光',2]];
const climates=[['sun','晴朗'],['rain','细雨'],['snow','落雪'],['wind','花吹雪']];
let place=clamp(read('place',0),0,3),weather=read('weather',scenes[place][2]),light=read('light',100);
let focus=read('timer',{duration:1500,left:1500,end:0,goal:''});
let isRoom=true,clean=false;
function paintClimate(){
  const [art,title]=scenes[place], [glyph,label]=climates[weather];
  $('placeName').textContent=title;
  if(!$('view').hidden)$('wall').src='room/'+art+'.png';
  $('dimmer').style.opacity=(100-light)/100;
  document.querySelector('.weather').innerHTML=icon(glyph)+label;
  document.querySelector('.weather').setAttribute('aria-label','天气 '+label+'，切换天气');
  Radio.setAmb(Radio.atmosphere,weather);
  write('weather',weather);write('place',place);write('light',light);
}
function setScene(i){
  place=i;weather=scenes[i][2];paintClimate();dismiss();
}
function chooseScene(){
  modal('窗外风景',`<div class="locations">${scenes.map(([n,s],i)=>`<button data-scene="${i}"><img alt="" src="room/${$('three').hidden?'':'sky/'}${n}.png"><span>${s}${i===place?icon('check'):''}</span></button>`).join('')}</div>`);
}
function openLight(){
  modal('光线与天气',`<button class="summaryRow" data-act="hours">${icon("sun")} 时段与日夜变化 ${icon("run")}</button><label>室内亮度 <output id="level">${light}%</output><input type="range" min="20" max="100" value="${light}" id="dimmerInput"></label><div class="opt">${climates.map(([ico,t],i)=>`<button data-climate="${i}" class="${weather===i?'chosen':''}">${icon(ico)}${t}</button>`).join('')}</div><button class="wide" data-act="scenes">更换窗外风景 ${icon('run')}</button>`);
  $('dimmerInput').oninput=e=>{light=+e.target.value;$('level').textContent=light+'%';$('dimmer').style.opacity=(100-light)/100;write('light',light)};
}
function updateRadio(){
 $('track').textContent=Radio.tracks[Radio.index].name;
 $('musicState').textContent=Radio.on?'正在播放':'唱片机';
 const ctrl=document.querySelector('.listen');
 ctrl.innerHTML=icon(Radio.on?'pause':'play');ctrl.setAttribute('aria-label',Radio.on?'暂停':'播放');
 document.body.classList.toggle('playing',Radio.on);
 document.body.classList.toggle('audible',Radio.on||Radio.atmosphere>0||Radio.shore>0||Radio.hearth>0);
}
function mix(){Mixer.show()}
$('audioFile').onchange=e=>{if(e.target.files[0]){Radio.upload(e.target.files[0]);mix()}e.target.value=''};
function timerStr(t){return [Math.floor(t/60),t%60].map(x=>String(x).padStart(2,'0')).join(':')}
function clock(){
 const now=new Date();
 if(focus.end){
   focus.left=Math.max(0,Math.ceil((focus.end-Date.now())/1000));
   if(!focus.left){finishSession();focus.end=0;focus.left=focus.duration;write('timer',focus);toast('本轮专注已完成，记录已更新。');if($('panel').open&&$('countdown'))focusPanel();try{Radio.chime()}catch{}}
 }
 const tick=timerStr(focus.left);
 const on=focus.end||focus.left!==focus.duration;
 if($('countdown')){
    $('countdown').textContent=tick;
    $('countdown').closest('.dial')?.style.setProperty('--round',100*(1-focus.left/focus.duration)+'%');
 }
 $('monitorTime').textContent=on?tick:now.toTimeString().slice(0,5);
 $('date').textContent=on?(focus.goal||'保持专注'):now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
 all('.timeTitle').forEach(el=>el.textContent=on?tick:'专注计时');
 document.body.classList.toggle('working',!!on);
}
function focusPanel(){Sessions.show()}
function reset(minutes){Sessions.reset(minutes)}
const products=[['desk','Infinite Desktop','无限画布与工作区',''],['chart','Blueprint','系统架构与流量模拟','blueprint'],['keyboard','Typora Wars','代码打字训练','typora'],['paper','PaperSpace','论文阅读与研究笔记','papers']];
function appList(){
 modal('工作室应用',window.Building.links()+Edition.links()+products.slice(1).map(([ic,title,sub,path])=>`<a ${path?`href="${path}/index.html"`:'data-act="desktop" href="#desktop"'} class="listItem">${icon(ic)}<span><strong>${title}</strong><small>${sub}</small></span>${icon('up')}</a>`).join('')+'<button class="wide" id="studioStarter" data-act="workshops">'+icon('code')+' 计算机练习桌面</button>');
}
function help(){
 modal(isRoom?'在房间里':'在无限桌面上',isRoom?
  `<p><b>全屋 · G</b>　点家具进入各个区域，按 M 打开导览，L 挑选楼层，J 查看记忆和继续工作。按 B 摆放客厅家具或换配色，按 T 调整天色，选择本地时间或自由预览。通过导览进入博物馆、机房、电台和时间胶囊。手机可以点下方的房间名称。</p><p><b>漫步</b>　WASD 行走，方向键左右转身，拖动环视。点地面可直行，遇到家具请绕开。手机使用左下角摇杆。按 E 或点上方按钮互动，按 R 回书桌。</p><p><b>桌前</b>　点亮显示器，打开可以拖动和缩放的工作桌面。墙上图纸、桌面键盘和左侧论文各是一款独立工具。三维模式下拖动环视，滚轮或双指缩放，按住右键拖动平移。按 R 回正视角。点「布置」或按 B 挪动咖啡、键盘、鼠标、台灯、论文、唱片机和猫窝。松手自动保存。插画模式在手机上可左右滑动。</p><p>按 C 打开取景器，拍下当前 3D 画面。按空格拍照，Esc 退出。打开「应用」里的「计算机练习桌面」可从一份示例开始。按 Ctrl + K 查找桌面内容。</p><p>点击窗景更换地点，点击台灯调节亮度和天气。点唱片机播放音乐，点音箱混合环境声。点击咖啡杯开始专注，猫咪也可以摸一摸。</p><p>按 H 隐藏标记，再次点击恢复。按 F 进入全屏。</p>`:
  `<p>拖动空白处平移，滚轮或双指捏合缩放。双击空白处新建笔记。拖动标题栏移动窗口，拉右下角调节尺寸，双击标题栏重命名。</p><p>点击两个窗口各自的链条，建立或取消连线。点底部比例让所有窗口回到视野。点左上角的桌面名称切换、备份或导入工作区。按 Ctrl + K 在所有工作区查找内容。</p><p>用顶栏文件夹管理各工作区的文件，点风景图标更换壁纸。笔记支持 Markdown 分栏预览，文字和代码也可以封入时间胶囊。代码和 PDF 窗口上方可进入练习或阅读。点清单任务旁的时钟，按任务计时。</p><p>内容和附件保留在本机浏览器。清除浏览器数据会导致记录丢失，请为重要文字及时下载副本。终端是桌面操作用的模拟环境。</p>`);
}
function hide(value){
 clean=value;document.body.classList.toggle('clean',clean);$('room').inert=clean;
 if(value)toast('轻点任意位置恢复界面');
}
const actions={
  apps:appList,scenes:chooseScene,weather:openLight,light:openLight,help,
  record:()=>Radio.play(!Radio.on),next:()=>Radio.play(true,(Radio.index+1)%Radio.tracks.length),
  prev:()=>Radio.play(true,(Radio.index+Radio.tracks.length-1)%Radio.tracks.length),
  local:()=>$('audioFile').click(),mix,mute:()=>Mixer.mute(),
  cat:()=>{Radio.purr();toast(['呼噜……','橘子翻了个身，又睡着了。','它把今天的待办都睡完了。'][Math.floor(Math.random()*3)])},
  start:()=>Sessions.toggle(),
  focus:focusPanel,reset:()=>reset(),close:dismiss,hide:()=>hide(!clean),
  full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏')}},
  room:()=>{location.hash='room'},desktop:()=>{dismiss();location.hash='desktop';routeRoom()}
};
document.addEventListener('click',e=>{
  if(clean){hide(false);return}
  const b=e.target.closest('[data-act],[data-song],[data-climate],[data-scene],[data-minutes]');
  if(!b)return;
  const d=b.dataset;
  if(d.act){e.preventDefault();actions[d.act]?.()}
  if(d.scene)setScene(+d.scene);
  if(d.climate){weather=+d.climate;paintClimate();openLight()}
  if(d.song)Mixer.track(+d.song);
  if(d.minutes)changeDuration(+d.minutes);
});
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,[contenteditable=true]')||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.repeat)return;
 if(e.key==='Escape'&&!isRoom)actions.room();
 else if(e.code==='KeyH'&&isRoom)actions.hide();
 else if(e.code==='KeyF')actions.full();
});
function fitRoom(){
 if(!$('view').hidden&&!$('wall').getAttribute('src'))$('wall').src='room/'+scenes[place][0]+'.png';
 const view=$('view');view.scrollLeft=$('stage').offsetWidth*.467-view.clientWidth*.5;
}
// Keep the mixer, timer and workspaces alive when working in a tool.
let openedHere=false,toolParcel=null;
function launchTool(name,parcel=null){
  toolParcel=parcel?{name,parcel}:null;
  dismiss();$('hint').hidden=true;
  openedHere=true;location.hash=name;
}
document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey||clean)return;
  const a=event.target.closest('a[href]');
  const app=products.find(p=>p[3]&&a?.getAttribute('href')===p[3]+'/index.html');
  if(app){event.preventDefault();launchTool(app[3])}
});
window.addEventListener('message',e=>{
  const frame=$('toolView').firstElementChild;
  if(!frame||e.source!==frame.contentWindow)return;
  if(toolParcel&&location.hash==='#'+toolParcel.name&&e.data==='stillroom.'+toolParcel.name+'.ready'){
    frame.contentWindow.postMessage(toolParcel.parcel,'*');toolParcel=null;return;
  }
  if(e.data!=='stillroom.back')return;
  if(openedHere)history.back();else location.replace('#room');
});
function routeRoom(){
  if(isRoom&&window.MemoryHouse&&!MemoryHouse.active)MemoryHouse.state();
  const app=products.find(p=>p[3]&&location.hash==='#'+p[3]),desktop=location.hash==='#desktop';
  const tool=$('toolView');isRoom=!desktop&&!app;
  $('room').hidden=!isRoom;$('desktop').hidden=!desktop;
  tool.hidden=!app;tool.replaceChildren();dismiss();
  if(app){
    const frame=document.createElement('iframe');
    frame.name='stillroom.tool';frame.title=app[1];frame.src=app[3]+'/index.html';
    frame.onload=()=>frame.contentWindow?.focus();
    tool.append(frame);document.title=app[1]+' · Stillroom';return;
  }
  openedHere=false;toolParcel=null;
  document.title=isRoom?'Stillroom · 记忆建筑':'Infinite Desktop · Stillroom';
  if(isRoom)fitRoom();else openDesktop();
}
window.addEventListener('hashchange',routeRoom);window.addEventListener('resize',()=>{if(isRoom)fitRoom()});
paintClimate();updateRadio();fitRoom();

