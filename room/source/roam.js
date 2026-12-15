import * as T from 'three';
import {floorY} from './house.js';
const limit=T.MathUtils.clamp;
const names={exhibit0:'知序',exhibit1:'潮汐档案',exhibit2:'GitGalaxy',exhibit3:'ProjectLens',museum:'作品馆',gallery:'展廊',receiver:'深夜电台',archiveChest:'时间胶囊',server:'私人机房',bed:'卧室',coffee:'咖啡厨房',library:'阅读角',lab:'开发台',sofa:'客厅',album:'照片册',garden:'玻璃花房',scope:'观星露台',planet:'行星仪',deskSeat:'坐回书桌',mix:'声音与氛围',scenes:'更换窗景',scene0:'东京暮色',scene1:'霓虹雨夜',scene2:'湖畔春晨',scene3:'雪山极光'};
// Eye x/z and the point to look towards in the plan's floor coordinates.
const shots={gallery:[-4.36,5.28,-2.62,4.12,13.89],bed:[-13.47,5.82,-13.65,2.58,.18],coffee:[-11.34,6.52,-15.14,2.2,9.47],library:[-6.96,5.93,-7.4,2.8,.43],
 lab:[-6.9,12.91,-7.68,2.73,7.4],sofa:[.45,6.22,0,1.53,11.27],album:[-2.6,6.75,-.58,1.4,8.35],
 scope:[6.47,4.7,10,3.13,1.54],planet:[6.55,7.71,9.79,2.78,5.97],garden:[6.67,10.59,11.45,2.52,10.65],
 rest:[0,10.83,.16,2.9,-1.42],walk:[.08,6.19,0,3.15,.04]};
export function roam({camera,house,canvas,hint,pins,reset,act,desk,bindings,notify}){
 const {blocks,root,panel}=house;
 let mode='desk',yaw=0,tilt=0,scale=1,px=0,pz=0,zoom=1,waypoint=null,resting=false;
 const keys=new Set(),tiny=matchMedia('(prefers-reduced-motion:reduce)');
 let glide=0,vx=0,vz=0;
 let eye={x:0,z:6},standing=4.42,location='',previous='',vector=[0,0];
 function clear(){vx=vz=0;keys.clear();waypoint=null;vector=[0,0]}
 function allowed(x,z){
  const r=.285;
  if(x<-16.43||x>13.26||z< -1.48||z>13.52||(x<5.2&&x>-9.55&&z>12.42))return false;
  return !blocks.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r);
 }
 function move(dx,dz){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));
  for(let i=0;i<steps;i++){
   if(allowed(eye.x+dx/steps,eye.z))eye.x+=dx/steps;
   if(allowed(eye.x,eye.z+dz/steps))eye.z+=dz/steps;
  }
 }
 function area(){
  if(mode!=='walk')return '';
  const {x,z}=eye;
  if(x>5.54)return z>8?'garden':z>4.92&&x>7?'planet':'scope';
  if(x< -10.1)return z<5.95?'bed':'coffee';
  if(x< -5.25)return z<6.5?'library':'lab';
  return z>6.6?'sofa':'deskSeat'
 }
 function updateUI(force=false){
  const next=area();
  if(!force&&next===previous)return;
  previous=next;notify(mode,resting?'sofa':location||next);
 }
 function select(key){
  clear();hint.hidden=true;
  const saved=typeof key==='object'?key:null;
  if(saved)key=saved.kind;
  resting=key==='rest';
  location='';
  if(key==='desk'){
    mode='desk';reset(true);pins.hidden=false;
  }else if(key==='plan'){
    mode='plan';scale=1;px=pz=yaw=0;tilt=.552;
    if(saved){scale=limit(+saved.scale||1,.35,1.25);px=limit(+saved.px||0,-12,12);pz=limit(+saved.pz||0,-8,8);yaw=limit(+saved.yaw||0,-.55,.55);tilt=limit(+saved.tilt||.515,.20,1.23)}
  }else{
    let [x,z,a,b,c]=shots[key]||shots.walk;
    eye.x=x;eye.z=z;
    const sofa=house.decor.pieces.couch;
    if(key==='sofa'){a=sofa.position.x;c=sofa.position.z}
    if(key==='album'){const table=house.decor.pieces.tea;a=table.position.x;c=table.position.z}
    if(resting){
       eye.x=sofa.position.x-.57*Math.sin(sofa.rotation.y);
       eye.z=sofa.position.z-.57*Math.cos(sofa.rotation.y);
    }else if(!allowed(x,z)){
       search:for(let radius=.32;radius<8;radius+=.32)for(let i=0;i<32;i++){
         const nx=x+radius*Math.sin(i*Math.PI/16),nz=z+radius*Math.cos(i*Math.PI/16);
         if(allowed(nx,nz)){eye.x=nx;eye.z=nz;break search}
       }
    }
    yaw=Math.atan2(a-eye.x,eye.z-c);tilt=Math.atan2(4.42-b,Math.hypot(a-eye.x,c-eye.z));zoom=1;
    mode='walk';standing=resting?3.12:4.42;
    if(resting){tilt=.048;yaw=-sofa.rotation.y}
    if(saved?.target){
      const [cx,cz,cy]=saved.target;
      outer:for(let radius of [2.8,3.8,4.2,1.8])for(let i=0;i<16;i++){
        const theta=2.2+i*.393,tx=cx+Math.sin(theta)*radius,tz=cz+Math.cos(theta)*radius;
        if(allowed(tx,tz)){
          eye.x=tx;eye.z=tz;yaw=Math.atan2(cx-tx,tz-cz);tilt=Math.atan2(4.42-cy-.45,radius);zoom=.60;
          break outer;
        }
      }
    }else if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)&&(resting||allowed(saved.x,saved.z))){
      eye={x:saved.x,z:saved.z};yaw=Number.isFinite(saved.yaw)?saved.yaw:0;tilt=limit(+saved.tilt||0,-1.22,1.38);zoom=limit(+saved.zoom||1,.55,1.22);
    }else if(key!=='walk')location=key;
  }
  glide=tiny.matches||saved?0:1;
  if(glide&&canvas.offsetWidth)canvas.animate([{opacity:.38},{opacity:1}],{duration:430,easing:'cubic-bezier(.18,.65,.3,1)'});
  pins.hidden=mode!=='desk';
  updateUI(true);
 }
 const current=()=>mode==='walk'?{kind:resting?'rest':mode,...eye,yaw,tilt,zoom}:{kind:mode,scale,px,pz,yaw,tilt};
 function turn(dx,dy,pan){
   if(mode==='walk'){
    yaw-=dx*2.5/Math.max(440,canvas.clientWidth);tilt=limit(tilt-dy*1.68/canvas.clientHeight,-1.25,1.42);
   }else if(pan||scale<.97||camera.aspect<1){
    px=limit(px-dx*34*scale/canvas.clientWidth,-13,13);pz=limit(pz-dy*38*scale/canvas.clientWidth,-8,8)
   }else{
    yaw=limit(yaw-dx*.0019,-.55,.55);tilt=limit(tilt+dy*.0025,.20,1.23)
   }
 }
 function dolly(factor,x,y){
  if(mode==='walk'){zoom=limit(zoom*factor,.55,1.22);return}
  const s=limit(scale*factor,.35,1.25);
  px=limit(px+(x/canvas.clientWidth-.5)*(scale-s)*34,-13,13);
  pz=limit(pz+(y/canvas.clientHeight-.5)*(scale-s)*32,-8,8);
  scale=s;
 }
 function tick(dt){
   if(mode==='desk')return;
   const {aspect}=camera;
   glide=Math.max(0,glide-dt*1.52);
   if(mode==='plan'){
    const angle=tilt+(aspect<.8?.24:0),base=Math.max(((aspect<.8?17.2:19.1)+Math.abs(yaw)*3.7)/aspect,9.4+Math.sin(angle)*4.2+Math.abs(yaw)*7.7);
    const dist=(base*3.39+3.0)*scale;
    camera.fov=32+glide**3*1.3;camera.far=300;camera.near=1.6;
    const target=new T.Vector3(-1.55+px,.22,5.91+pz);
    camera.position.set(Math.sin(yaw)*Math.cos(angle),Math.sin(angle),Math.cos(yaw)*Math.cos(angle)).multiplyScalar(dist).add(target);
    camera.lookAt(target);
   }else{
    const {x,z}=eye;
    if(document.querySelector('dialog[open]')||document.body.classList.contains('clean'))clear();
    const key=k=>+keys.has(k);
    yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*1.82;
    const dx=key('KeyD')-key('KeyA')+vector[0],dz=key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown')-vector[1];
    if(resting&&(dx||dz||waypoint)){select('sofa');return}
    if(dx||dz||Math.hypot(vx,vz)>.009){
      if(dx||dz)waypoint=null;
      const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?7.8:4.1)/Math.max(1,Math.hypot(dx,dz));
      const a=tiny.matches?1:1-Math.exp(-dt*(dx||dz?14:22));
      vx+=((dx*Math.cos(yaw)+dz*Math.sin(yaw))*speed-vx)*a;
      vz+=((dx*Math.sin(yaw)-dz*Math.cos(yaw))*speed-vz)*a;
      move(vx*dt,vz*dt);
    }else if(waypoint){
      const dx=waypoint.x-x,dz=waypoint.z-z,len=Math.hypot(dx,dz);
      if(len<.08)waypoint=null;
      else{
       const d=Math.min(len,dt*4.4)/len;move(dx*d,dz*d);
       if(eye.x===x&&eye.z===z)waypoint=null;
      }
    }
    if(x!==eye.x||z!==eye.z){const was=location;location='';hint.hidden=true;updateUI(!!was)}
    const height=resting?3.12:4.42+(eye.x<-10.1?limit((5-eye.z)*.64,0,1.08):0);
    standing+=(height-standing)*(tiny.matches?1:Math.min(1,13*dt));
    camera.fov=limit((aspect<1?82:65)*zoom+glide**3*4.5,37,92);
    camera.far=95;camera.near=.058;
    camera.position.set(eye.x,floorY+standing,eye.z);
    camera.rotation.order='YXZ';camera.rotation.set(-tilt,-yaw,0,'YXZ');
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function handle(ray){
  const results=ray.intersectObjects(mode==='plan'?[desk,root,panel]:[desk,root],true);
  for(const rec of results){
   let o=rec.object;
   if(!o.isMesh||!o.material.visible||o.userData.pass)continue;
   let feature,action,skip=false;
   while(o){
     if(!o.visible||o.userData.pass){skip=true;break}
     feature=feature||o.userData.feature;action=action||bindings.get(o);o=o.parent;
   }
   if(skip)continue;
   if(feature){
     return {evt:'tour',title:names[feature],go:()=>{
      if(feature==='deskSeat')select('desk');
      else if(mode==='plan'&&shots[feature])select(feature);
      else act(feature);
     }}
   }
   if(action?.evt){
    if(mode==='plan'&&action.evt!=='scenes'&&action.evt!=='cat')return {evt:'tour',title:'坐回书桌',go:()=>select('desk')};
    return action;
   }
   const {x,y,z}=rec.point;
   if(mode==='plan'){
     if(x< -16.98||x>13.82||z< -2.25||z>14.34)return;
     let zone=x<-10.12?z<5?'bed':'coffee':x>5.54?z>7.55?'garden':z>4.36?'planet':'scope':x< -4.4?z<6?'library':'lab':z<4?'desk':'sofa';
     return {evt:'tour',title:names[zone]||'坐回书桌',go:()=>select(zone)};
   }
   if(y<floorY+1.17&&allowed(x,z))return {evt:'tour',title:'走到这里',go:()=>{waypoint={x,z}}};
   break;
  }
 }
 const controls=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
 window.addEventListener('keydown',e=>{
   if(mode!=='walk'||e.metaKey||e.ctrlKey||e.altKey||!canvas.offsetWidth||document.querySelector('dialog[open]')||document.body.classList.contains('clean')||e.target.matches('input,textarea,select,[contenteditable]'))return;
   if(controls.includes(e.code)){keys.add(e.code);if(!e.code.startsWith('Shift'))e.preventDefault()}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 return {tick,current,turn,dolly,select,handle,clear,stick:(x,y)=>{vector=[x,y]},get mode(){return mode},get moving(){return !!(glide||Math.hypot(vx,vz)>.009||keys.size||waypoint||vector[0]||vector[1])}};
}
