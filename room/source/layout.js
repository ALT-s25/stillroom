import * as T from 'three';
import {canvasMap} from './materials.js';
const bounds=T.MathUtils.clamp;
export function layout({desk,cup,cat,keys,mouse,player,papers,arm,shades,renderer,ray,save,read}){
  const plane=new T.Plane(new T.Vector3(0,1,0),0);
  const defaults=new Map(),items=new Map();
  // Table footprints include the projection of movable parts above the surface.
  for(const [obj,id,rx,rz,idx,label] of [
   [cup,'cup',.224,.22,5,'咖啡'],[cat,'bed',.602,.432,7,'橘子的窝'],
   [keys,'keys',.945,.357,2,'键盘'],[mouse,'mouse',.168,.252,-1,'鼠标'],
   [player,'record',.805,.64,6,'唱片机'],[papers,'paper',.682,.576,4,'论文'],
   [arm,'lamp',.327,.31,3,'台灯']
  ]){
    defaults.set(id,obj.position.clone());
    const m={obj,id,rx,rz,shadow:shades[idx],label};
    if(m.shadow)m.offset=m.shadow.position.clone().sub(obj.position);
    items.set(obj,m);
  }
  const fixed=[[-2.985,-1.12,1.01,.26],[-3.82,.46,.38,.44],[-1.96,-.87,.16,.16],[-.23,-.885,1.356,.29],[3.14,-.94,.738,.302]];
  let active=null,delta,editing=false;
  const outline=new T.Mesh(new T.RingGeometry(.98,1,64),new T.MeshBasicMaterial({color:0xffda89,transparent:true,opacity:.95,depthTest:false}));
  outline.rotation.x=-Math.PI/2;outline.renderOrder=99;outline.visible=false;desk.add(outline);
  function persist(){
   save(Object.fromEntries([...items.values()].map(({id,obj})=>[id,[obj.position.x,obj.position.z]])));
  }
  function place(m,x,z){
   const {obj,rx,rz,shadow,offset}=m;
   obj.position.x=x;obj.position.z=z;
   const mat=x+rx> -1.49&&x-rx<1.53&&z+rz>.21&&z-rz<1.43;
   obj.position.y=mat?.022:0;
   if(shadow){shadow.position.copy(obj.position).add(offset);shadow.position.y=obj.position.y+.002}
   if(active===m)outline.position.set(x,.033,z);
   renderer.shadowMap.needsUpdate=true;
  }
  const saved=read();
  for(const m of items.values()){
   const v=saved?.[m.id];
   if(Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<5))place(m,...v);
  }
  function valid(m,x,z){
   const overlap=(a,b,c,d)=>Math.abs(a-x)<m.rx+c-.024&&Math.abs(b-z)<m.rz+d-.024;
   if(fixed.some(rect=>overlap(...rect)))return false;
   for(const other of items.values()){
     const p=other.obj.position;
     if(m!==other&&overlap(p.x,p.z,other.rx,other.rz))return false;
   }
   return true;
  }
  function finish(){
   if(active){active=null;outline.visible=false;persist()}
  }
  function begin(obj){
    const m=items.get(obj);
    if(!editing||!m)return false;
    const pos=ray.ray.intersectPlane(plane,new T.Vector3());
    if(!pos)return false;
    active=m;delta=pos.sub(obj.position);
    outline.visible=true;outline.scale.set(m.rx*1.25,m.rz*1.25,1);
    outline.position.set(obj.position.x,.03,obj.position.z);
    return true;
  }
  function drag(){
    if(!active)return;
    const pos=ray.ray.intersectPlane(plane,new T.Vector3());
    if(!pos)return;
    const {rx,rz}=active,p=active.obj.position;
    const x=bounds(pos.x-delta.x,-4.21+rx,4.21-rx),z=bounds(pos.z-delta.z,-1.45+rz,1.77-rz);
    if(valid(active,x,z))place(active,x,z);
    else if(valid(active,p.x,z))place(active,p.x,z);
    else if(valid(active,x,p.z))place(active,x,p.z);
  }
  function restore(){
   finish();
   for(const m of items.values()){
    const {x,z}=defaults.get(m.id);place(m,x,z);
   }
   persist();
  }
  function snapshot(){return Object.fromEntries([...items.values()].map(({id,obj})=>[id,[obj.position.x,obj.position.z]]))}
  function showPositions(coords){
   for(const m of items.values()){
    const v=coords?.[m.id],d=defaults.get(m.id);
    if(v?.length===2&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<5))place(m,...v);else place(m,d.x,d.z);
   }
  }
  return {snapshot,showPositions,items,begin,finish,drag,restore,get moving(){return !!active},get editing(){return editing},set(on){finish();editing=on}};
}

export function steam(cup){
 const vapor=canvasMap(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'#fff5e3a3');g.addColorStop(.43,'#fff7ea41');g.addColorStop(1,'#fff7e900');
  c.fillStyle=g;c.fillRect(0,0,96,96);
 });
 const curls=Array.from({length:11},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:vapor,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));cup.add(o);return o;
 });
 return time=>{
  curls.forEach((p,i)=>{
   const k=(time*.42+i/11)%1;
   p.position.set(.052*Math.sin(time*1.8-k*8)+.046*Math.sin(i*7.2),.35+k*.48,.045*Math.cos(i*5.3));
   p.scale.set(.067+k*.1,.145+k*.13,1);p.material.opacity=.175*Math.sin(k*3.14);
  })
 }
}

