import * as T from 'three';
import {stairPoint,size,point} from './staircase.js';
import {floorY} from './house.js';
const limit=T.MathUtils.clamp;
const names={ascend:'沿旋梯去研究室',descend:'沿旋梯回客厅',floors:'楼梯 · 选择楼层',memories:'记忆建筑',bath:'水雾与呼吸',light:'调整灯光',radio:'深夜电台',desktop:'虚拟电脑',blueprint:'系统设计',papers:'论文阅读',typora:'代码打字',companion:'橘子',capsule:'时间胶囊',focus:'专注时钟',weather:'光影与天气',exhibit0:'知序',exhibit1:'潮汐档案',exhibit2:'GitGalaxy',exhibit3:'ProjectLens',museum:'作品馆',gallery:'展廊',receiver:'深夜电台',archiveChest:'时间胶囊',server:'私人机房',bed:'卧室',coffee:'咖啡厨房',library:'阅读角',lab:'开发台',sofa:'客厅',album:'照片册',garden:'玻璃花房',scope:'观星露台',planet:'行星仪',deskSeat:'坐回书桌',mix:'声音与氛围',scenes:'更换窗景',scene0:'东京暮色',scene1:'霓虹雨夜',scene2:'湖畔春晨',scene3:'雪山极光'};
// Eye x/z and the point to look towards in the plan's floor coordinates.
const shots={gallery:[-9.58,22.63,-9.6,4.26,31.59],court:[2.38,24.82,9.74,3,19.39],dining:[-3.19,23.66,-9.76,1.91,25.88],foyer:[1.12,23.76,5,3.16,31.43],bed:[-13.47,5.82,-13.65,2.58,.18],coffee:[-11.34,6.52,-15.14,2.2,9.47],library:[-6.96,5.93,-7.4,2.8,.43],
 lab:[-6.9,13.42,-7.68,2.73,7.4],sofa:[-1.92,13.2,-8.5,1.13,18.51],album:[-6.62,14.46,-8.52,.96,16.12],
 scope:[6.47,4.7,10,3.13,1.54],planet:[6.55,7.71,9.79,2.78,5.97],garden:[6.67,10.59,11.45,2.52,10.65],
 rest:[0,10.83,.16,2.9,-1.42],walk:[0,30.41,0,3.74,.04]};
export function roam({camera,house,canvas,hint,pins,reset,act,desk,bindings,notify}){
 const {levels,panel}=house;
 let ride=null,climbed=false,flight=null,walkTime=0,stride=0;
 const roomKey={2:'studyLevel',3:'suiteLevel',4:'roofLevel','-1':'artLevel','-2':'rackLevel'};
 let mode='desk',yaw=0,tilt=0,scale=1,px=0,pz=0,zoom=1,waypoint=null,resting=false;
 const keys=new Set(),tiny=matchMedia('(prefers-reduced-motion:reduce)');
 let glide=0,vx=0,vz=0;
 let eye={x:0,z:6},standing=3.65,location='',previous='',vector=[0,0];
 function clear(){vx=vz=0;keys.clear();waypoint=null;vector=[0,0]}
 function allowed(x,z){
  const r=.285;
  const [w,d]=size[levels.level];
  if(levels.level!==1){if(x< -w+.42||x>w-.42||z< -d+.42||z>d-.42)return false}
  else if(x< -16.43||x>18.68||z< -1.48||z>31.48||(x>13.29&&z<14.29))return false;
  return !levels.entry.blocks.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r);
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
  if(stairPoint(levels.level,x,z)>-.1)return 'floors';
  if(levels.level===2)return x< -5&&z< -4?'blueprint':x>5&&z< -4?'server':x>5&&z<5?'blueprint':x>5?'papers':x< -5&&z>7?'library':'desktop';
  if(levels.level===3)return x>13&&z<3?'bath':x>5&&z<5?'bed':x>5?'capsule':x< -5&&z>6?'radio':'library';
  if(levels.level===4)return x< -5?(z<0?'mix':'garden'):x>6&&z>3?'sofa':x>15&&z<1?'planet':'scope';
  if(levels.level===-2)return x>7&&z>2?'blueprint':'server';
  if(levels.level!==1)return roomKey[levels.level];
  if(z>=14)return x< -3?(z>28.46?'gallery':z>22?'dining':'sofa'):x>4&&z<26?'court':z>25?'foyer':'sofa';
  if(x>5.54)return z>8?'garden':z>4.92&&x>7?'planet':'scope';
  if(x< -10.1)return z<5.95?'bed':'coffee';
  if(x< -5.25)return z<6.5?'library':'lab';
  return z>6.6?'sofa':'deskSeat'
 }
 function updateUI(force=false){
  const next=area();
  if(!force&&next===previous)return;
  previous=next;notify(mode,resting?'sofa':location||next,levels.level);
 }
 function select(key){
  ride=null;document.body.classList.remove("climbing");
  const was=mode==='walk'?{x:eye.x,z:eye.z,yaw,tilt,level:levels.level}:null;
  clear();hint.hidden=true;flight=null;climbed=false;stride=0;
  const saved=typeof key==='object'?key:null;
  if(saved)key=saved.kind;
  levels.enter(key==='walk'?(saved?.floor||1):1);
  resting=key==='rest';
  location='';
  if(key==='desk'){
    mode='desk';reset(true);pins.hidden=false;
  }else if(key==='plan'){
    mode='plan';scale=1;px=pz=yaw=0;tilt=.552;
    if(saved){scale=limit(+saved.scale||1,.35,1.25);px=limit(+saved.px||0,-12,12);pz=limit(+saved.pz||0,-16,16);yaw=limit(+saved.yaw||0,-.55,.55);tilt=limit(+saved.tilt||.515,.20,1.23)}
  }else{
    let [x,z,a,b,c]=shots[key]||shots.walk;
    if(levels.level!==1){x=0;z=size[levels.level][1]-1.5;a=0;b=levels.level<0?5.24:3.28;c=-10}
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
    yaw=Math.atan2(a-eye.x,eye.z-c);tilt=Math.atan2(3.65-b,Math.hypot(a-eye.x,c-eye.z));zoom=1;
    mode='walk';standing=resting?3.12:3.65;
    if(resting){tilt=.048;yaw=-sofa.rotation.y}
    if(saved?.target){
      const [cx,cz,cy]=saved.target;
      outer:for(let radius of [2.8,3.8,4.2,1.8])for(let i=0;i<16;i++){
        const theta=2.2+i*.393,tx=cx+Math.sin(theta)*radius,tz=cz+Math.cos(theta)*radius;
        if(allowed(tx,tz)){
          eye.x=tx;eye.z=tz;yaw=Math.atan2(cx-tx,tz-cz);tilt=Math.atan2(3.65-cy-.45,radius);zoom=.60;
          break outer;
        }
      }
    }else if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)&&(resting||allowed(saved.x,saved.z))){
      eye={x:saved.x,z:saved.z};yaw=Number.isFinite(saved.yaw)?saved.yaw:0;tilt=limit(+saved.tilt||0,-1.22,1.38);zoom=limit(+saved.zoom||1,.55,1.22);
    }else if(key!=='walk')location=key;
    if(!tiny.matches&&was&&was.level===levels.level&&!saved){
      const d=Math.hypot(eye.x-was.x,eye.z-was.z);
      const steps=Math.ceil(d*8);
      let free=true;
      for(let i=1;i<steps;i++)if(!allowed(was.x+(eye.x-was.x)*i/steps,was.z+(eye.z-was.z)*i/steps)){free=false;break}
      if(free&&d<10)flight={...was,duration:.5+d*.064,progress:0};
    }
  }
  glide=tiny.matches||saved?0:1;
  if(!flight&&glide&&canvas.offsetWidth)canvas.animate([{opacity:.38},{opacity:1}],{duration:430,easing:'cubic-bezier(.18,.65,.3,1)'});
  pins.hidden=mode!=='desk';
  updateUI(true);
 }
 const current=()=>mode==='walk'?{kind:resting?'rest':mode,floor:levels.level,...eye,yaw,tilt,zoom}:{kind:mode,scale,px,pz,yaw,tilt};
 function turn(dx,dy,pan){
   flight=null;
   if(mode==='walk'){
    yaw-=dx*2.5/Math.max(440,canvas.clientWidth);tilt=limit(tilt-dy*1.68/canvas.clientHeight,-1.25,1.42);
   }else if(pan||scale<.97||camera.aspect<1){
    px=limit(px-dx*34*scale/canvas.clientWidth,-13,13);pz=limit(pz-dy*38*scale/canvas.clientWidth,-16,16)
   }else{
    yaw=limit(yaw-dx*.0019,-.55,.55);tilt=limit(tilt+dy*.0025,.20,1.23)
   }
 }
 function dolly(factor,x,y){
  if(mode==='walk'){zoom=limit(zoom*factor,.55,1.22);return}
  const s=limit(scale*factor,.35,1.25);
  px=limit(px+(x/canvas.clientWidth-.5)*(scale-s)*34,-13,13);
  pz=limit(pz+(y/canvas.clientHeight-.5)*(scale-s)*32,-16,16);
  scale=s;
 }
 function ascend(){
   if(ride||window.MemoryHouse?.active||mode!=='walk'||![1,2].includes(levels.level))return;
   const up=levels.level===1;
   clear();climbed=true;hint.hidden=true;flight=null;
   ride={up,time:0};document.body.classList.add('climbing');
 }
 function tick(dt){
   if(ride){
     const {up}=ride;clear();
     ride.time+=dt;
     const v=tiny.matches?1:Math.min(1,ride.time/3.15);
     const u=up?v:1-v;
     const [x,y,z]=point(u),[a,b,c]=point(u+(up?.14:-.14));
     camera.position.set(x,floorY+y+3.65-(up?0:8.8),z-(up?0:15));
     camera.fov=70;camera.near=.045;camera.far=145;
     camera.lookAt(a,camera.position.y+(up?.33:-.58),c-(up?0:15));
     camera.updateProjectionMatrix();camera.updateMatrixWorld();
     if(v>=1)select(up?{kind:'walk',floor:2,x:14.59,z:10,yaw:-Math.PI*.5,tilt:.06}:{kind:'walk',floor:1,x:17.1,z:20.18,yaw:0,tilt:.06});
     return
   }
   if(mode==='desk')return;
   const {aspect}=camera;
   glide=Math.max(0,glide-dt*1.52);
   if(mode==='plan'){
    const angle=tilt+(aspect<.8?.27:.15),base=Math.max(((aspect<.8?20.7:24.4)+Math.abs(yaw)*5.7)/aspect,17.9+Math.sin(angle)*3.45+Math.abs(yaw)*6.7);
    const dist=(base*3.39+3.0)*scale;
    camera.fov=32+glide**3*1.3;camera.far=300;camera.near=1.6;
    const target=new T.Vector3(.95+px,.18,16.6+pz);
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
      const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?7.8:3.12)/Math.max(1,Math.hypot(dx,dz));
      const a=tiny.matches?1:1-Math.exp(-dt*(dx||dz?14:22));
      vx+=((dx*Math.cos(yaw)+dz*Math.sin(yaw))*speed-vx)*a;
      vz+=((dx*Math.sin(yaw)-dz*Math.cos(yaw))*speed-vz)*a;
      move(vx*dt,vz*dt);
    }else if(waypoint){
      const dx=waypoint.x-x,dz=waypoint.z-z,len=Math.hypot(dx,dz);
      if(len<.08)waypoint=null;
      else{
       const d=Math.min(len,dt*3.28)/len;move(dx*d,dz*d);
       if(eye.x===x&&eye.z===z)waypoint=null;
      }
    }
    if(x!==eye.x||z!==eye.z){const was=location;location='';hint.hidden=true;updateUI(!!was)}
    const stair=stairPoint(levels.level,eye.x,eye.z);
    if(stair>5.25&&!climbed){climbed=true;clear();act('floors')}
    if(stair<.01)climbed=false;
    if(stair>.205&&(levels.level===1||levels.level===2)&&!climbed&&(dx||dz||waypoint))ascend();
    const pace=Math.hypot(eye.x-x,eye.z-z);
    if(pace)flight=null;
    stride+=(Math.min(1,pace/Math.max(.00001,dt)/4)-stride)*Math.min(1,dt*9);
    walkTime+=pace*3.12;
    const home=levels.level===1;
    const lower=home?limit(Math.min(-3-eye.x,eye.x+14,eye.z-14,22-eye.z)*1.45,0,1)*.54:0;
    const rise=levels.level!==1&&levels.level!==2?limit(stair/6.4,0,1)*3.44:0;
    const height=(resting?2.88:3.65)+rise-lower+(home&&eye.x< -10.1?limit((5-eye.z)*.64,0,1.08):0);
    standing+=(height-standing)*(tiny.matches?1:Math.min(1,13*dt));
    camera.fov=limit((aspect<1?82:65)*zoom+glide**3*4.5,37,92);
    camera.far=145;camera.near=.058;
    camera.position.set(eye.x,floorY+standing,eye.z);
    camera.rotation.order='YXZ';camera.rotation.set(-tilt,-yaw,0,'YXZ');
    if(!tiny.matches)camera.position.y+=.038*stride*Math.sin(walkTime*2);
    if(flight){
      const v=flight;
      v.progress=Math.min(1,v.progress+dt/v.duration);
      const alpha=(1-v.progress)**2*(1+v.progress*2);
      camera.position.x+=(v.x-eye.x)*alpha;camera.position.z+=(v.z-eye.z)*alpha;
      const diff=Math.atan2(Math.sin(v.yaw-yaw),Math.cos(v.yaw-yaw));
      camera.rotation.set(-tilt-alpha*(v.tilt-tilt),-yaw-diff*alpha,0,'YXZ');
      if(alpha<=0)flight=null;
    }
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function handle(ray){
  if(ride)return;
  const root=levels.entry.root;
  const results=ray.intersectObjects(levels.level!==1?[root]:mode==='plan'?[desk,root,panel]:[desk,root],true);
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
     return {evt:'tour',title:names[feature]||'查看',go:()=>{
      if(feature==='ascend'||feature==='descend'){if(mode==='plan')select({kind:'walk',floor:1,x:16.7,z:18.56,yaw:Math.PI,tilt:.13});else ascend()}
      else if(feature==='deskSeat')select('desk');
      else if(mode==='plan'&&shots[feature])select(feature);
      else act(feature,rec.point);
     }}
   }
   if(action?.evt){
    if(mode==='plan'&&action.evt!=='scenes'&&action.evt!=='cat')return {evt:'tour',title:'坐回书桌',go:()=>select('desk')};
    return {...action,point:rec.point};
   }
   const {x,y,z}=rec.point;
   if(mode==='plan'){
     if(x< -16.98||x>19.12||z< -2.25||z>32.14)return;
     let zone=z>14?(x< -3?(z>22?'dining':'sofa'):x>4?'court':'walk'):x<-10.12?z<5?'bed':'coffee':x>5.54?z>7.55?'garden':z>4.36?'planet':'scope':x< -4.4?z<6?'library':'lab':z<4?'desk':'walk';
     return {evt:'tour',title:names[zone]||'坐回书桌',go:()=>select(zone)};
   }
   if(y<floorY+1.17&&allowed(x,z))return {evt:'tour',title:'走到这里',go:()=>{waypoint={x,z}}};
   break;
  }
 }
 const controls=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
 window.addEventListener('keydown',e=>{
   if(ride||document.body.classList.contains('examining')||mode!=='walk'||e.metaKey||e.ctrlKey||e.altKey||!canvas.offsetWidth||document.querySelector('dialog[open]')||document.body.classList.contains('clean')||e.target.matches('input,textarea,select,[contenteditable]'))return;
   if(controls.includes(e.code)){keys.add(e.code);if(!e.code.startsWith('Shift'))e.preventDefault()}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 return {ascend,tick,current,turn,dolly,select,handle,clear,stick:(x,y)=>{vector=[x,y]},get mode(){return mode},get moving(){return !!(ride||flight||glide||Math.hypot(vx,vz)>.009||keys.size||waypoint||vector[0]||vector[1])}};
}
