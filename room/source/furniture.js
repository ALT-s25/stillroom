import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canvasMap,rnd} from './materials.js';

export function furniture(root,grain,blocks){
 const palette=new Map(),timber=new Map(),unit=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,10);
 function mat(hex,opts={}){return new T.MeshStandardMaterial({color:hex,roughness:.76,...opts})}
 function wood(hex=0xffffff){
   if(!timber.has(hex))timber.set(hex,mat(hex,{map:grain,roughness:.61}));
   return timber.get(hex);
 }
 function group(parent,x=0,y=0,z=0,yaw=0){
  const o=new T.Group();parent.add(o);o.position.set(x,y,z);o.rotation.y=yaw;return o;
 }
 function put(parent,m,x,y,z,g){
  if(!m?.isMaterial){
    if(!palette.has(m))palette.set(m,mat(m));
    m=palette.get(m);
  }
  let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);
  o.receiveShadow=true;o.castShadow=!m.transparent&&!m.isMeshBasicMaterial;return o;
 }
 function box(p,m,x,y,z,w,h,d,r=0){
  if(r>0)return put(p,m,x,y,z,new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2,h/2,d/2)));
  const o=put(p,m,x,y,z,unit);o.scale.set(w,h,d);return o;
 }
 function ball(p,m,x,y,z,a,b=a,c=a){
  let o=put(p,m,x,y,z,sphere);o.scale.set(a,b,c);return o;
 }
 function cyl(p,m,x,y,z,a,b,h,n=24){return put(p,m,x,y,z,new T.CylinderGeometry(a,b,h,n))}
 const up=new T.Vector3(0,1,0);
 function rod(p,m,a,b,r,n=10){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),c=new T.Vector3(...a).addScaledVector(v,.5);
  const o=cyl(p,m,c.x,c.y,c.z,r,r,v.length(),n);o.quaternion.setFromUnitVectors(up,v.normalize());return o;
 }
 const soft=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  [[0,1],[.36,.82],[.7,.29],[1,0]].forEach(([r,k])=>g.addColorStop(r,'rgba(255,255,255,'+k+')'));
  c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const mats=new Map();
 function shadow(p,x,y,z,w,d,opacity=.7){
  if(!mats.has(opacity))mats.set(opacity,new T.MeshBasicMaterial({map:soft,color:0x1b0a0b,transparent:true,opacity,depthWrite:false}));
  const o=put(p,mats.get(opacity),x,y+.002,z,new T.PlaneGeometry(w,d));
  o.rotation.x=-Math.PI/2;o.userData.pass=true;return o;
 }
 function glow(p,x,y,z,color,size,opacity=.45){
   const o=new T.Sprite(new T.SpriteMaterial({map:soft,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}));
   o.position.set(x,y,z);o.scale.set(size,size,1);p.add(o);o.userData.pass=true;return o;
 }
 const tag=(o,id)=>{o.userData.feature=id;return o};
 const block=(x,z,u,v)=>blocks.push([Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v)]);
 return {T,root,mat,wood,box,ball,cyl,rod,group,shadow,glow,tag,block,canvasMap,rnd};
}

// Bake the static furniture in local floor coordinates. A batch never spans two selectable props.
export function bake(root){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),batches=new Map(),old=[],swatches=new Map();
 function collect(o,feature='',pass=false){
  if(o.userData.live||!o.visible)return;
  feature=o.userData.feature||feature;pass=pass||o.userData.pass;
  if(o.isMesh&&!Array.isArray(o.material)&&o.geometry.attributes.position&&!o.isInstancedMesh){
   let m=o.material,g=o.geometry;
   const useColor=!m.userData.dye&&m.isMeshStandardMaterial&&!m.map&&!m.transparent&&!m.vertexColors&&!m.emissive.getHex()&&!m.normalMap&&!m.alphaMap&&!m.bumpMap;
   if(useColor){
     const id=[m.side,m.roughness.toFixed(1),m.metalness.toFixed(1),m.flatShading].join('/');
     if(!swatches.has(id)){const base=m.clone();base.color.set(0xffffff);base.vertexColors=true;swatches.set(id,base)}
     m=swatches.get(id);
   }
   const key=[m.id,feature,o.castShadow,o.receiveShadow,pass,o.renderOrder,useColor?1:0].join('|');
   if(!batches.has(key))batches.set(key,{m,parts:[],feature,pass,sample:o});
   let attr=g.index?g.toNonIndexed():g.clone();
   if(!attr.attributes.normal)attr.computeVertexNormals();
   attr.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
   const n=attr.attributes.position.count;
   if(useColor){
    const data=new Float32Array(n*3),c=o.material.color;
    for(let i=0;i<n;i++)c.toArray(data,i*3);
    attr.setAttribute('color',new T.BufferAttribute(data,3));
   }
   if(!attr.attributes.uv)attr.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));
   for(const k in attr.attributes)if(!['position','normal','uv'].includes(k)&&!(k==='color'&&m.vertexColors))attr.deleteAttribute(k);
   batches.get(key).parts.push(attr);old.push(o);
  }
  o.children.forEach(c=>collect(c,feature,pass));
 }
 collect(root);
 for(const {m,parts,feature,pass,sample} of batches.values()){
  const geo=parts.length===1?parts[0]:mergeGeometries(parts);
  if(!geo)throw Error('Incompatible furniture geometry '+feature);
  const o=new T.Mesh(geo,m);root.add(o);o.userData={feature,pass};
  o.castShadow=sample.castShadow;o.receiveShadow=sample.receiveShadow;o.renderOrder=sample.renderOrder;
 }
 for(const o of old)o.removeFromParent();
 function trim(o){for(const c of o.children.slice()){if(!c.isGroup||c.userData.live)continue;trim(c);if(!c.children.length)c.removeFromParent()}}
 trim(root);
}
