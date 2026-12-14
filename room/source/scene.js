import * as T from 'three';
import {computer} from './computer.js';
import {laptop} from './laptop.js';
import {studio} from './studio.js';
import {display,rnd} from './materials.js';
import {lamp} from './lamp.js';
import {sill} from './sill.js';
import {vinyl} from './vinyl.js';
import {ivy} from './ivy.js';
import {layout,steam} from './layout.js';
import {pet} from './pet.js';

const clamp=T.MathUtils.clamp, V=T.Vector3;
window.buildRoom=function({canvas,pins,pose,hint,act,readState,save,read}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new T.Scene(),desk=new T.Group();
 scene.background=new T.Color(0x392535);
 scene.add(desk);
 const {draft,scenery,outside,top,shades}=studio(desk);
 const {monitor,keys,mouse,screen}=computer(T,desk),refresh=display(screen);
 const original=keys.children.slice(),portable=laptop(T,keys);
 let lastStyle;
 function keyboardStyle(style){
   if(lastStyle===style)return;
   lastStyle=style;
   keys.clear();
   if(style==='classic')keys.add(...original);
   else keys.add(portable);
   renderer.shadowMap.needsUpdate=true;
 }
 const {lamp:arm,light:spot,papers,cup}=lamp(T,desk);
 const {lantern,light:paperLight,plant}=sill(T,desk);
 const {player,disc,speaker}=vinyl(T,desk);player.position.z=.065;
 ivy(T,desk);
 const {cat,tick,stroke}=pet(T,desk);
 cat.position.set(2.781,.001,1.25);cat.scale.setScalar(.825);cat.rotation.y=-.28;
 const hemi=new T.HemisphereLight(0xffe0e4,0xf8af78,1.16);
 const fill=new T.DirectionalLight(0xffdfc6,.85);fill.position.set(-.6,4,4);
 const rim=new T.DirectionalLight(0xffb669,2.44);rim.position.set(2.7,4.3,-2.66);
 rim.castShadow=true;rim.shadow.mapSize.set(2048,2048);
 Object.assign(rim.shadow.camera,{left:-5.6,right:5.6,top:4.4,bottom:-4,near:.2,far:15});
 rim.shadow.normalBias=.011;rim.shadow.bias=-.00028;
 const wash=new T.PointLight(0xff9053,2.4,4.5,1.62);wash.position.set(2.02,1.99,1.59);
 const back=new T.PointLight(0xff753e,1.21,3.2,1.7);back.position.set(-.21,.72,-1.42);
 scene.add(hemi,fill,rim,wash,back);
 const camera=new T.PerspectiveCamera(45,1,.05,70);
 let w=0,h=0,prevPlace=-1,prevLight=-1,prevWeather=-1;
 const ray=new T.Raycaster(),cursor=new T.Vector2();
 let frame=0,active=false,prevTime=0,downTime=0;
 const models=[],bindings=new Map();
 const roomLayout=layout({desk,cup,cat,keys,mouse,player,papers,arm,shades,renderer,ray,save,read}),breathe=steam(cup);
 function edit(on){
  roomLayout.set(on);hint.hidden=true;
  if(on){
    Object.assign(to,{yaw:0,pitch:.74,r:6.38,x:0,y:.2,z:.08});
    moved();
  }else reset();
 }
 function restore(){roomLayout.restore();lastCam=''}

 for(const [obj,evt,title] of [
  [monitor,'desktop','进入无限桌面'],[mouse,'desktop','进入无限桌面'],[draft,'blueprint','Blueprint · 系统架构'],
  [keys,'typora','Typora Wars · 代码打字'],[papers,'papers','PaperSpace · 论文阅读'],
  [cup,'focus','专注时钟'],[arm,'light','调节桌灯'],[lantern,'light','光线与天气'],
  [player,'record','播放 / 暂停唱片'],[speaker,'mix','唱片与环境声'],[cat,'cat','摸摸橘子'],[outside,'scenes','更换窗景'],
  [top,'',''],[plant,'','']
 ]){
  models.push(obj);bindings.set(obj,{evt,title,obj});
 }
 const labels=[['blueprint',-3.265,1.949,-1.76],['papers',.13,.082,.275],['typora',-.01,.156,.325]].map(([name,...pt])=>[pins.querySelector('[data-app="'+name+'"]'),new V(...pt)]);
 let to={},cam={},lastCam='',framing=false;
 function pickView(key){
   let v;
   if(key==='desk')return reset();
   if(key==='keyboard')v={yaw:-.12,pitch:1.01,r:w/h<1?3.94:2.18,x:keys.position.x,y:.076,z:keys.position.z};
   if(key==='cat')v={yaw:cat.position.x>0?-.51:.36,pitch:.334,r:w/h<1?3.24:2.55,x:cat.position.x,y:.37,z:cat.position.z};
   if(key==='record')v={yaw:-.495,pitch:.59,r:w/h<1?3.61:2.79,x:player.position.x,y:.38,z:player.position.z};
   if(key==='shelf')v={yaw:.54,pitch:.424,r:4.2,x:-2.035,y:.832,z:.12};
   if(key==='sky')v={yaw:-.092,pitch:.043,r:1.99,x:.64,y:2.195,z:-1.196};
   if(typeof key==='object'&&key&&Object.keys(to).every(k=>Number.isFinite(key[k])))v=key;
   if(v){Object.assign(to,v);moved()}
 }
 function picture(aspect){
    const original=renderer.getPixelRatio();
    const ratio=Math.min(3,Math.sqrt(6400000/(w*h)),Math.max(original,1920/w,1080/h));
    try{
      renderer.setPixelRatio(ratio);
      renderer.render(scene,camera);
      const out=document.createElement('canvas');
      out.width=Math.floor(Math.min(canvas.width,canvas.height*aspect));
      out.height=Math.floor(Math.min(canvas.height,canvas.width/aspect));
      const x=(canvas.width-out.width)/2,y=(canvas.height-out.height)/2;
      out.getContext('2d').drawImage(canvas,x,y,out.width,out.height,0,0,out.width,out.height);
      return new Promise((res,rej)=>out.toBlob(blob=>blob?res(blob):rej(Error('photo')),'image/jpeg',.97))
    }finally{
      renderer.setPixelRatio(original);renderer.render(scene,camera)
    }
 }
 function reset(snap=false){
   Object.assign(to,{yaw:.022,pitch:.302,r:6.17,x:0,y:.892,z:0});
   if(snap)Object.assign(cam,to);
   pose.removeAttribute('data-moved');pose.querySelector('span').textContent='拖动环视 · 滚轮缩放';
 }
 reset(true);
 function moved(){
  if(!pose.hasAttribute('data-moved')){
   pose.dataset.moved='1';pose.querySelector('span').textContent='回正视角 · R';
  }
 }
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight;
   if(!w||!h)return;
   renderer.setPixelRatio(Math.min(2,window.devicePixelRatio,Math.sqrt(3300000/(w*h))));
   renderer.setSize(w,h,false);
   camera.aspect=w/h;
   camera.fov=clamp(2*Math.atan(.69/Math.max(camera.aspect,1.17))*180/Math.PI,41,61);
   camera.updateProjectionMatrix();lastCam='';
 }
 function placeCamera(){
   for(const k of Object.keys(to)){
    cam[k]+=(to[k]-cam[k])*.235;
    if(Math.abs(to[k]-cam[k])<.00013)cam[k]=to[k];
   }
   const key=Object.values(cam).join('/');
   if(lastCam===key)return;
   lastCam=key;
   let {yaw,pitch,r,x,y,z}=cam;
   camera.position.set(x+r*Math.cos(pitch)*Math.sin(yaw),y+r*Math.sin(pitch),z+r*Math.cos(pitch)*Math.cos(yaw));
   camera.position.x=clamp(camera.position.x,-5.04,5.04);
   camera.position.y=clamp(camera.position.y,.55,4.55);
   camera.lookAt(x,y,z);
   camera.updateMatrixWorld();
   for(const [node,v] of labels){
    const anchor=v.clone();if(node.dataset.app==='typora')anchor.add(keys.position);if(node.dataset.app==='papers')anchor.add(papers.position);
    const p=anchor.project(camera),a=(p.x+1)*.5*w,b=(1-p.y)*.5*h;
    node.hidden=p.z>1||p.z<0||a<57||a>w-57||b<88||b>h-86;
    node.style.left=a+'px';node.style.top=b+'px';
   }
 }
 function hit(e){
  if(framing)return;
  cursor.set(e.clientX/w*2-1,1-e.clientY/h*2);ray.setFromCamera(cursor,camera);
  const results=ray.intersectObjects(models,true);
  if(!results.length)return;
  let o=results[0].object;
  while(o&&!bindings.has(o))o=o.parent;
  let rec=bindings.get(o);
  if(roomLayout.editing)return roomLayout.items.has(o)?{obj:o,title:'拖动'+roomLayout.items.get(o).label,evt:'drag'}:undefined;
  return rec;
 }
 const pointers=new Map();let prevPinch=0,travel=0,panMode=false;
 const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
   hint.hidden=true;canvas.setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size>1){roomLayout.finish();prevPinch=gap();travel=50;return}
   downTime=performance.now();travel=0;panMode=e.button!==0||e.shiftKey;
   if(roomLayout.editing&&!panMode)roomLayout.begin(hit(e)?.obj);canvas.style.cursor='grabbing';
 };
 function zoom(scale,x=w/2,y=h/2){
  let r=clamp(to.r*scale,1.98,8.14);
  let d=(to.r-r)*Math.tan(camera.fov*Math.PI/360);
  to.x=clamp(to.x+d*(x*2-w)/h*Math.cos(to.yaw),-3.6,3.6);
  to.y=clamp(to.y+d*(1-y*2/h)*Math.cos(to.pitch),.035,2.3);
  to.z=clamp(to.z-d*(1-y*2/h)*Math.sin(to.pitch),-.75,1.18);
  to.r=r;moved();
 }
 let hoverTime=0;
 canvas.onpointermove=e=>{
   const a=pointers.get(e.pointerId);
   if(!a){
    if(performance.now()-hoverTime<46)return;
    hoverTime=performance.now();
    const item=hit(e);
    canvas.style.cursor=item?.evt?'pointer':'grab';
    hint.hidden=!item?.title||item.evt==='scenes'||e.pointerType==='touch';
    if(!hint.hidden){
     hint.textContent=item.title;hint.style.left=clamp(e.clientX,110,w-110)+'px';hint.style.top=Math.max(55,e.clientY)+'px';
    }
    return;
   }
   const dx=e.clientX-a.x,dy=e.clientY-a.y;travel+=Math.abs(dx)+Math.abs(dy);
   a.x=e.clientX;a.y=e.clientY;
   if(pointers.size>=2){
     const d=gap();if(d>0&&prevPinch>0)zoom(prevPinch/d);
     prevPinch=d;return;
   }
   if(travel<4)return;
   if(roomLayout.moving){
      cursor.set(e.clientX/w*2-1,1-e.clientY/h*2);ray.setFromCamera(cursor,camera);roomLayout.drag();lastCam='';return;
   }
   if(panMode){
     to.x=clamp(to.x-dx*to.r/h,-3.68,3.68);to.y=clamp(to.y+dy*to.r/h,.04,2.2);
   }else{
     to.yaw=clamp(to.yaw-dx*3.1/Math.min(w+h*.33,1550),-1.125,1.125);
     to.pitch=clamp(to.pitch+dy*1.43/h,-.038,1.358);
     if(w/h<1)to.x=clamp(to.x-dx*.005,-3.24,3.24);
   }
   moved();
 };
 canvas.onpointerup=e=>{
   pointers.delete(e.pointerId);canvas.style.cursor='grab';
   if(roomLayout.editing){roomLayout.finish();return}
   if(travel<7&&!panMode&&performance.now()-downTime<950&&!pointers.size){
     const item=hit(e);
     if(item?.evt==='cat')stroke();
     if(item?.evt)act(item.evt);
   }
 };
 canvas.onpointercancel=e=>{roomLayout.finish();travel=999;pointers.delete(e.pointerId)};
 canvas.onpointerleave=()=>hint.hidden=true;
 canvas.onwheel=e=>{e.preventDefault();hint.hidden=true;zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.037:.00127),-.32,.32)),e.clientX,e.clientY)};
 // Windborne leaves, rain and snow occupy the volume between the sill and the skyline.
 const seeds=Array.from({length:900},()=>[rnd()*15-6,rnd()*5,-2.21-rnd()*2.7,rnd()]);
 let weatherParts;
 function setWeather(kind){
   if(weatherParts){
    scene.remove(weatherParts);weatherParts.geometry.dispose();weatherParts.material.dispose();weatherParts=null;
   }
   if(!kind)return;
   const g=new T.BufferGeometry(),rain=kind===1;
   g.setAttribute('position',new T.BufferAttribute(new Float32Array((rain?1800:kind===2?510:186)*3),3));
   weatherParts=rain?new T.LineSegments(g,new T.LineBasicMaterial({color:0xcad6ec,opacity:.46,transparent:true})):new T.Points(g,new T.PointsMaterial({color:kind===2?0xe8f6ff:0xffbdbd,size:kind===2?.036:.062,opacity:.9,transparent:true}));
   weatherParts.frustumCulled=false;scene.add(weatherParts);
 }
 function blow(t,k){
   if(!weatherParts)return;
   const {position}=weatherParts.geometry.attributes,rain=k===1;
   for(let i=0;i<position.count/(rain?2:1);i++){
    const [x,y,z,v]=seeds[i];
    let b=4.82-((y+t*(rain?4.7:k===2?.46:.34)*(.73+v))%5);
    let a=x+b*.165+(rain?0:Math.sin(t*1.7+x+v*44)*.28);
    if(a>=4.86)a=-7;
    if(rain){position.setXYZ(i*2,a,b,z);position.setXYZ(i*2+1,a+.026,b+.16,z)}
    else position.setXYZ(i,a,b,z);
   }
   position.needsUpdate=true;
 }
 function illuminate(place,light){
   const k=light/100;
   const [sky,tint,wall,power]=[
    [0xffe3ec,0xffb171,0xff995c,1],[0xb4caff,0xe7a2ea,0xf08cff,.6],
    [0xfff6e5,0xffe6a3,0xc2fbe5,1.37],[0xb1d4ff,0x82dce1,0x57b1f9,.74],
   ][place];
   hemi.color.setHex(sky);hemi.intensity=.946*power*(k*.65+.35);rim.color.setHex(tint);rim.intensity=2.21*power;
   fill.intensity=k*.626;spot.intensity=k*k*4.7;paperLight.intensity=k*1.27;
   wash.intensity=k*k*1.78;back.color.setHex(wall);back.intensity=k*1.48;
 }
 function draw(ms){
  frame=0;if(!active||document.hidden)return;
  frame=requestAnimationFrame(draw);
  if(w!==canvas.clientWidth||h!==canvas.clientHeight)resize();
  if(!w||!h)return;
  let s=readState(),dt=Math.min(.09,(ms-prevTime)*.001);
  if(dt<.029&&!pointers.size&&Object.keys(to).every(k=>to[k]===cam[k]))return;
  prevTime=ms;
  keyboardStyle(s.keyboard);
  if(s.place!==prevPlace)scenery(s.place);
  if(s.place!==prevPlace||prevLight!==s.light)illuminate(s.place,s.light);
  if(s.weather!==prevWeather)setWeather(s.weather);
  prevWeather=s.weather;prevLight=s.light;prevPlace=s.place;
  refresh(s.time,s.date);placeCamera();
  if(s.play)disc.rotation.y-=3.49*dt;
  tick(ms*.001);breathe(ms*.001);blow(ms*.001,s.weather);
  renderer.render(scene,camera);
 }
 function show(on){
  active=on;cancelAnimationFrame(frame);
  if(on){resize();prevTime=-500;draw(performance.now())}
 }
 document.addEventListener('visibilitychange',()=>show(active));
 return {show,reset,edit,restore,picture,pickView,current:()=>({...to}),frame:v=>{framing=v;hint.hidden=true}};
};

