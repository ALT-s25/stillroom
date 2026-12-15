import {tactile} from './tactile.js';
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
import {house} from './house.js';
import {roam} from './roam.js';

import {walkway} from './path.js';
import {atmosphere} from './atmosphere.js';
import {city} from './city.js';
import {rackView} from './racks.js';
import {companion} from './companion.js';
window.rackView=rackView;
const clamp=T.MathUtils.clamp, V=T.Vector3;
window.buildRoom=function({canvas,pins,pose,hint,act,readState,save,read,notify=()=>{},initial='plan'}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new T.Scene(),desk=new T.Group();
 scene.background=new T.Color(0x392535);
 scene.add(desk);
 const {draft,scenery,outside,top,shades,shell,grain}=studio(desk);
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
 const drink=new T.Mesh(new T.CircleGeometry(.165,48),new T.MeshStandardMaterial({color:0x939546,roughness:.19}));
 drink.rotation.x=-Math.PI/2;drink.position.y=.315;cup.add(drink);
 const mint=new T.Group();drink.add(mint);
 for(let j of [-1,1]){
   const leaf=new T.Mesh(new T.SphereGeometry(1,12,6),new T.MeshStandardMaterial({color:j===1?0x718528:0x99ad3b}));
   leaf.scale.set(.06,.031,.005);leaf.position.set(.04*j,.025,.006);leaf.rotation.z=j*.6;mint.add(leaf);
 }
 cat.position.set(2.781,.001,1.25);cat.scale.setScalar(.825);cat.rotation.y=-.28;
 const friend=companion({T,scene,desk,cat,tick,stroke,act});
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
  if(on&&tour.mode!=='desk')tour.select('desk');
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
  [player,'record','播放 / 暂停唱片'],[speaker,'mix','唱片与环境声'],[friend.body,'cat','摸摸橘子'],[cat,'companion','橘子的猫窝'],[outside,'scenes','更换窗景'],
  [top,'',''],[plant,'','']
 ]){
  models.push(obj);bindings.set(obj,{evt,title,obj});
 }
 const labels=[['blueprint',-3.265,1.949,-1.76],['papers',.13,.082,.275],['typora',-.01,.156,.325]].map(([name,...pt])=>[pins.querySelector('[data-app="'+name+'"]'),new V(...pt)]);
 let to={},cam={},lastCam='',framing=false;
 function pickView(key){
   if(key==='plan'||key==='walk'||key?.kind)return tour.select(key);
   if(tour.mode!=='desk')tour.select('desk');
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
 const apartment=house(scene,grain,shell,outside);
 const device=tactile(camera,canvas,apartment.devices);
 const paths=walkway(apartment.blocks),{decor}=apartment,urban=city(scene,apartment,outside);
 const air=atmosphere({T,scene,desk,apartment,grain,screen,spot,renderer});
 let floor=0,take=null,override=null;
 const locals=[[-15.98,.51,-.63,0xff9947,5.75],[-13.65,2.52,10,0xffb662,7],[-8.23,1.67,7.85,0xffb156,6.8],[-8.3,1.53,18.44,0xffbc76,7.5],[10.78,.41,9.54,0xff9b54,6.4],[-8.88,.94,.96,0xffaf63,5.37]].map(([x,y,z,tint,r])=>{
   const light=new T.PointLight(tint,0,r,1.64);scene.add(light);light.position.set(x,y,z);return light;
 });
 let dayPhase=0,nightPhase=0,prevHour=-1;
 let look='',deskFov=45;
 const tour=roam({camera,house:apartment,canvas,hint,pins,reset,act,desk,bindings,notify:(mode,where,level)=>{
   if(mode==='desk'){camera.fov=deskFov;camera.near=.05;camera.far=70;camera.updateProjectionMatrix();lastCam=''}
   notify(mode,where,level);
 }});
 reset(true);tour.select(initial);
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
   camera.fov=deskFov=clamp(2*Math.atan(.69/Math.max(camera.aspect,1.17))*180/Math.PI,41,61);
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
  if(framing||take||override)return;
  cursor.set(e.clientX/w*2-1,1-e.clientY/h*2);ray.setFromCamera(cursor,camera);
  if(decor.editing)return decor.pick(ray)?{evt:'move',title:'按住拖动家具'}:null;
  if(tour.mode!=='desk')return tour.handle(ray);
  const results=ray.intersectObjects(models,true);
  if(!results.length)return;
  let o=results[0].object;
  while(o&&!bindings.has(o))o=o.parent;
  if(roomLayout.editing&&o===friend.body)o=cat;
  let rec=bindings.get(o);
  if(roomLayout.editing)return roomLayout.items.has(o)?{obj:o,title:'拖动'+roomLayout.items.get(o).label,evt:'drag'}:undefined;
  return rec?{...rec,point:results[0].point}:null;
 }
 const pointers=new Map();let prevPinch=0,travel=0,panMode=false;
 const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{if(device.active)return device.down(e);
   hint.hidden=true;canvas.setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size>1){decor.finish();roomLayout.finish();prevPinch=gap();travel=50;return}
   downTime=performance.now();travel=0;panMode=e.button!==0||e.shiftKey;
   if(decor.editing&&!panMode){hit(e);decor.begin(ray)}
   if(roomLayout.editing&&!panMode)roomLayout.begin(hit(e)?.obj);canvas.style.cursor='grabbing';
 };
 function zoom(scale,x=w/2,y=h/2){
  if(tour.mode!=='desk')return tour.dolly(scale,x,y);
  let r=clamp(to.r*scale,1.98,8.14);
  let d=(to.r-r)*Math.tan(camera.fov*Math.PI/360);
  to.x=clamp(to.x+d*(x*2-w)/h*Math.cos(to.yaw),-3.6,3.6);
  to.y=clamp(to.y+d*(1-y*2/h)*Math.cos(to.pitch),.035,2.3);
  to.z=clamp(to.z-d*(1-y*2/h)*Math.sin(to.pitch),-.75,1.18);
  to.r=r;moved();
 }
 let hoverTime=0;
 canvas.onpointermove=e=>{if(device.active)return device.move(e);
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
   if(decor.moving){
      cursor.set(e.clientX/w*2-1,1-e.clientY/h*2);ray.setFromCamera(cursor,camera);decor.move(ray);renderer.shadowMap.needsUpdate=true;return;
   }
   if(roomLayout.moving){
      cursor.set(e.clientX/w*2-1,1-e.clientY/h*2);ray.setFromCamera(cursor,camera);roomLayout.drag();lastCam='';return;
   }
   if(tour.mode!=='desk')return tour.turn(dx,dy,panMode);
   if(panMode){
     to.x=clamp(to.x-dx*to.r/h,-3.68,3.68);to.y=clamp(to.y+dy*to.r/h,.04,2.2);
   }else{
     to.yaw=clamp(to.yaw-dx*3.1/Math.min(w+h*.33,1550),-1.125,1.125);
     to.pitch=clamp(to.pitch+dy*1.43/h,-.038,1.358);
     if(w/h<1)to.x=clamp(to.x-dx*.005,-3.24,3.24);
   }
   moved();
 };
 canvas.onpointerup=e=>{if(device.active)return device.up(e);
   pointers.delete(e.pointerId);canvas.style.cursor='grab';
   if(decor.editing){decor.finish();return}
   if(roomLayout.editing){roomLayout.finish();return}
   if(travel<7&&!panMode&&performance.now()-downTime<950&&!pointers.size){
     const item=hit(e);
     if(item?.go){hint.hidden=true;item.go();return}
     if(item?.evt)act(item.evt,item.point);
   }
 };
 canvas.onpointercancel=e=>{if(device.active)return device.up(e);decor.finish();roomLayout.finish();travel=999;pointers.delete(e.pointerId)};
 canvas.onpointerleave=()=>hint.hidden=true;
 canvas.onwheel=e=>{e.preventDefault();if(device.active)return;hint.hidden=true;zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.037:.00127),-.32,.32)),e.clientX,e.clientY)};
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
    if(tour.mode!=='desk'&&i%3!==0){
     // Stagger precipitation outside the terrace. Stop it at the greenhouse roof.
     const h=8.1-((y*1.58+t*(rain?6.1:k===2?.75:.49)*(.8+v))%8.1);
     const a=5.74+(x+6)*.48+h*.074+(rain?0:Math.sin(t*1.4+v*9)*.15);
     const depth=-1.97+(-z-2.21)*5.87;
     const b=(a>8.3&&depth>7.6&&h<6?-2:h)-2.55;
     if(rain){position.setXYZ(i*2,a,b,depth);position.setXYZ(i*2+1,a+.018,b+.216,depth)}
     else position.setXYZ(i,a,b,depth);
     continue;
    }
    let b=4.82-((y+t*(rain?4.7:k===2?.46:.34)*(.73+v))%5);
    let a=x+b*.165+(rain?0:Math.sin(t*1.7+x+v*44)*.28);
    if(a>=4.86)a=-7;
    let depth=z;
    if(tour.mode==='plan'){
     depth=-2.17;
     if(a< -2.2||b>3.56||b<.29)b=-5;
    }
    if(rain){position.setXYZ(i*2,a,b,depth);position.setXYZ(i*2+1,a+.026,b+.16,depth)}
    else position.setXYZ(i,a,b,depth);
   }
   position.needsUpdate=true;
 }
 function illuminate(place,light,hour,whole){
   const k=light/100;
   const [sky,tint,wall,power]=[
    [0xffe3ec,0xffb171,0xff995c,1],[0xb4caff,0xe7a2ea,0xf08cff,.6],
    [0xfff6e5,0xffe6a3,0xc2fbe5,1.37],[0xb1d4ff,0x82dce1,0x57b1f9,.74],
   ][place];
   const solar=Math.sin((hour-6)*Math.PI/12);
   dayPhase=T.MathUtils.smoothstep(solar,0,.8);
   nightPhase=T.MathUtils.smoothstep(-solar,0,.64);
   const d=dayPhase,n=nightPhase;
   const mix=(l,base,noon,midnight)=>l.color.setHex(base).lerp(new T.Color(noon),d).lerp(new T.Color(midnight),n);
   mix(hemi,sky,0xe3edff,0xaac0ff);
   mix(fill,0xffdfd6,0xfff3e8,0xc0cef1);
   mix(rim,tint,0xffe6bf,0x879fff);
   hemi.intensity=(.855*power*(1-.38*d)+d*.54)*(k*.59+.41)*(1-.18*n);
   rim.intensity=2.24*power*(1-.66*n)+.42*d;
   fill.intensity=k*(.57+.046*d-.16*n);
   spot.intensity=k*k*(4.4-1.6*d+.5*n);
   paperLight.intensity=k*(1.15-.39*d+.19*n);
   wash.intensity=k*k*(1.56-.55*d+.23*n);
   back.color.setHex(wall);back.intensity=k*1.22;
   locals.forEach((l,i)=>{l.intensity=whole?[3.55,5.76,3.98,7.5,4.32,2.26][i]*(.86+.44*n-.48*d)*k:0});
 }
 function draw(ms){
  frame=0;if(!active||document.hidden)return;
  frame=requestAnimationFrame(draw);
  if(w!==canvas.clientWidth||h!==canvas.clientHeight)resize();
  if(!w||!h)return;
  let s={...readState(),...override,floor:apartment.levels.level},dt=Math.min(.09,(ms-prevTime)*.001);
  const obscured=document.getElementById('panel')?.open;
  if(!take&&!document.body.classList.contains('climbing')&&dt<(obscured?.075:.029)&&!pointers.size&&!tour.moving&&Object.keys(to).every(k=>to[k]===cam[k]))return;
  prevTime=ms;
  keyboardStyle(s.keyboard);
  const mode=tour.mode,whole=mode!=='desk';
  if(!whole&&(s.place!==prevPlace||mode!==look))scenery(s.place);
  apartment.set(mode,s);
  desk.visible=s.floor===1||s.floor===2;
  desk.position.y=s.floor===2?-8.8:0;desk.position.z=s.floor===2?-15:0;
  if(s.place!==prevPlace||s.floor!==floor||prevLight!==s.light||mode!==look||s.clockHour!==prevHour){
   floor=s.floor;prevHour=s.clockHour;
   illuminate(s.place,s.light,s.clockHour,whole);
   if(whole){
    hemi.intensity*=1.16;fill.intensity*=1.19;rim.intensity*=.82;
    hemi.groundColor.setHex(0xa98278).lerp(new T.Color(0x736886),nightPhase);
   }else hemi.groundColor.setHex(0xf8af78);
   if(floor!==1){
     for(const l of locals)l.intensity=0;
     wash.intensity=back.intensity=0;
     hemi.intensity*=floor<0?.68:1.22;fill.intensity*=1.27;rim.intensity*=floor===4?1:.62;
     if(floor<0){hemi.color.setHex(0xbcd7ff);fill.color.setHex(0xc9e1ff);rim.color.setHex(0x96b5ed)}
   }
   {
    look=mode;
    if(whole){rim.position.set(9.3,17,-5.5);rim.target.position.set(-1.5,0,6)}
    else{rim.position.set(2.7,4.3,-2.66);rim.target.position.set(0,0,0)}
    const path=Math.cos((s.clockHour-6)*Math.PI/12);
    rim.position.x+=(whole?4.7:1.55)*path;
    rim.position.y*=.82+.31*dayPhase;
    rim.target.updateMatrixWorld();
    Object.assign(rim.shadow.camera,whole?{left:-19,right:19,top:16,bottom:-16,far:56}:{left:-5.6,right:5.6,top:4.4,bottom:-4,far:15});
    rim.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate=true;
   }
  }
  urban(ms*.001,mode,s,dayPhase,nightPhase);
  air(ms*.001,mode,s,dayPhase,nightPhase);
  if(s.weather!==prevWeather)setWeather(s.weather);
  prevWeather=s.weather;prevLight=s.light;prevPlace=s.place;
  refresh(s.time,s.date);
  drink.visible=!!s.drink&&s.drink!=='coffee';mint.visible=s.drink==='tea';
  drink.material.color.setHex(s.drink==='tea'?0x96923b:0xdfb781);
  if(whole){tour.tick(dt);apartment.tick(ms*.001,s)}else placeCamera();
  if(s.play)disc.rotation.y-=3.49*dt;
  friend.update(ms*.001,dt,mode,s,decor.pieces.couch,paths);breathe(ms*.001);blow(ms*.001,s.weather);
  if(weatherParts)weatherParts.visible=s.floor===1;
  if(take){
    const v=take,u=Math.min(1,(ms-v.at)/v.duration),k=u*u*(3-2*u);
    camera.position.lerpVectors(v.pos,v.end,k);camera.quaternion.slerpQuaternions(v.rot,v.face,k);
    camera.fov=T.MathUtils.lerp(v.angle,v.fov,k);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(u>=1)stopTake();
  }
  device.frame(ms,dt);
  renderer.render(scene,camera);
 }
 function stopTake(){
   if(!take)return;
   const old=take;take=null;lastCam='';camera.fov=old.angle;camera.updateProjectionMatrix();
   document.body.classList.remove('approaching');old.done();
 }
 function approach(action,point,done){
   if(!active||take||framing||decor.editing||roomLayout.editing){done();return}
   const pos=camera.position.clone(),rot=camera.quaternion.clone();
   const deskView=action==='desktop'&&floor===1&&tour.mode!=='plan';
   const p=deskView?screen.getWorldPosition(new V()):point?.clone();
   if(!p){done();return}
   const normal=pos.clone().sub(p),range=normal.length();
   const end=deskView?p.clone().add(new V(0,.05,2.31)):p.clone().addScaledVector(normal,tour.mode==='plan'?.68:.67);
   const twin=camera.clone();twin.position.copy(end);twin.lookAt(p);
   const angle=camera.fov;
   take={at:performance.now(),duration:deskView?560:390,pos,rot,end,face:twin.quaternion.clone(),angle,fov:deskView?33:angle*.79,done};
   document.body.classList.add('approaching');
 }
 const getView=()=>tour.mode==='desk'?{...to}:tour.current();
 function thumbnail(){
   if(!active||!w||!h)return '';
   const c=document.createElement('canvas');c.width=660;c.height=420;
   renderer.render(scene,camera);
   const ratio=Math.min(c.width/canvas.width,c.height/canvas.height);
   const ctx=c.getContext('2d');ctx.fillStyle='#141322';ctx.fillRect(0,0,c.width,c.height);
   const width=canvas.width*ratio,height=canvas.height*ratio;
   ctx.drawImage(canvas,(c.width-width)*.5,(c.height-height)*.5,width,height);
   return c.toDataURL('image/jpeg',.72);
 }
 function snapshot(){
   const s=readState();
   return {view:getView(),layout:roomLayout.snapshot(),arrangement:decor.snapshot(),
     state:{place:s.place,weather:s.weather,light:s.light,clockHour:s.clockHour,finish:s.finish,drink:s.drink,
     growth:s.growth,keyboard:s.keyboard,time:s.time,date:s.date}};
 }
 function recall(data,preview){
   override=preview?data.state:null;
   roomLayout.showPositions(data.layout);decor.preview(data.arrangement);
   const view=data.view;
   if(view?.kind)tour.select(view);else {tour.select('desk');if(view)pickView(view)}
   renderer.shadowMap.needsUpdate=true;
 }
 function show(on){
  tour.clear();
  active=on;if(!on){device.exit();stopTake()}cancelAnimationFrame(frame);
  if(on){resize();prevTime=-500;draw(performance.now())}
 }
 document.addEventListener('visibilitychange',()=>show(active));
 return {show,ascend:tour.ascend,inspect:id=>{tour.clear();hint.hidden=true;device.enter(id)},approach,thumbnail,snapshot,recall,design:cmd=>{decor.command(cmd);renderer.shadowMap.needsUpdate=true},reset:()=>tour.select('desk'),edit,restore,picture,pickView,visit:tour.select,stick:tour.stick,current:()=>tour.mode==='desk'?{...to}:tour.current(),frame:v=>{framing=v;hint.hidden=true;tour.clear()}};
};

