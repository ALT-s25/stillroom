import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {rnd,walnut,plan,canvasMap} from './materials.js';
import {getSky} from './sky.js';

export function studio(desk){
 const V=T.Vector3;
 const mat=(color,opts)=>new T.MeshStandardMaterial({color,roughness:.73,...opts});
 const geo=(g,m,x,y,z,p=desk)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;
 }
 const box=(m,x,y,z,w,h,d,r=0,p=desk)=>geo(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,p);
 // Assemble the workstation from satin walnut, blackened iron and brass.
 let grain=walnut(),wood=mat(0xe0d3d7,{map:grain,bumpMap:grain,bumpScale:.022,roughness:.373});
 const dark=mat(0x704539,{map:grain}),aged=mat(0xb7866f,{map:grain}),frame=mat(0x432c28),iron=mat(0x2e2323),brass=mat(0xffbc69,{metalness:.54,roughness:.22}),beige=mat(0xc4a987);
 const top=box(wood.clone(),0,-.093,.095,8.5,.186,3.42,.037);
 top.name='Walnut writing surface';
 box(aged,0,-.23,.086,8.34,.139,3.22,.02);
 box(brass,0,-.157,1.805,8.39,.008,.006);
 box(dark,0,-.98,-1.362,8.35,1.51,.12);
 for(let s of [1,-1]){
  box(aged,3.36*s,-1.425,.086,1.54,2.36,3.13);
  for(let y=0;y<4;y++){
   box(wood,3.36*s,-.58-y*.55,1.668,1.46,.514,.087,.014);
   box(brass,3.36*s,-.53-y*.55,1.763,.38,.038,.129,.01);
  }
 }
 const shellStart=desk.children.length;
 box(dark,0,-2.68,1,19,.25,19);
 box(aged,0,-1.35,-2.09,17,3,.28);
 box(wood,0,.166,-1.693,11.5,.108,.85,.016);
 // Room shell & window
 box(iron,0,4.81,.5,14,.19,12);
 for(let sign of [1,-1]){
   box(dark,sign*5.32,.5,2,.21,9,8.1);
   box(frame,sign*5.2,.9,-1.94,.28,7,.27);
 }
 const shell=desk.children.slice(shellStart);
 box(aged,-4.11,1.76,-2.27,3.59,5.8,.49);
 box(dark,.48,4.32,-2.09,10.4,1.38,.24);
 for(let x of [-2.3,1.79,4.86]){
   box(frame,x,1.92,-2.016,.122,3.75,.16);
   box(iron,x+.035,1.95,-2.116,.151,3.8,.08);
   box(aged,x-.038,1.95,-1.926,.015,3.8,.023);
 }
 for(let y of [.28,3.61])box(frame,1.46,y,-2.01,7.34,.113,.176);
 // Flush brass fittings on the centre mullion.
 const fittings=[];
 for(const y of [.49,1.74,3.27]){
   fittings.push(new T.BoxGeometry(.061,.164,.019).translate(1.79,y,-1.924));
   for(const end of [-1,1])fittings.push(new T.SphereGeometry(.009,8,5).translate(1.79,y+.061*end,-1.913));
 }
 fittings.push(new T.CylinderGeometry(.027,.027,.074,14).rotateX(Math.PI/2).translate(1.79,1.74,-1.878));
 fittings.push(new T.CylinderGeometry(.017,.022,.188,14).rotateZ(.08).translate(1.795,1.656,-1.845));
 fittings.push(new T.SphereGeometry(.024,12,7).translate(1.803,1.567,-1.845));
 geo(mergeGeometries(fittings),brass,0,0,0);
 box(aged,1.46,3.72,-1.92,7.38,.114,.238);
 const outside=geo(new T.PlaneGeometry(64,25),new T.MeshBasicMaterial({color:0xffffff}),.99,1.09,-6);
 outside.name='Desk skyline';
 outside.castShadow=outside.receiveShadow=false;
 const skyCache=[];
 function scenery(n){
  if(!skyCache[n]){
   const tex=getSky(n);
   tex.colorSpace=T.SRGBColorSpace;
   tex.repeat.set(64/15.68,25/7.84);tex.offset.set((1-tex.repeat.x)/2,(1-tex.repeat.y)/2);
   skyCache[n]=tex;
  }
  outside.material.map=skyCache[n];outside.material.needsUpdate=true;
 }
 // Library: each book gets its own spine typography & tint, batched onto one atlas.
 const covers=['#704132','#83432e','#515147','#212839','#a9845d','#603026','#a05c32','#524536','#462e2a','#60514d','#2e4542','#e3b787'];
 const authors=['THE  CITY','KAFKA','MONET','MUSIC','TOKYO','ARCHITECTURE','WAVES','BACH','HOKUSAI','WIND','SPRING','PERSPECTIVE'];
 let atlas=canvasMap(1536,512,(c,w,h)=>{
   for(let i=0;i<12;i++){
    c.save();c.translate(128*i,0);c.fillStyle=covers[i];c.fillRect(0,0,128,h);
    for(let j=0;j<62;j++){c.fillStyle=rnd()>.5?'#0000000c':'#ffffff0c';c.fillRect(rnd()*124,0,rnd()*4,h)}
    c.fillStyle='#f7c980';
    for(let mark of [20,26,441,486])c.fillRect(4,mark,120,3);
    c.font='24px Georgia';c.textAlign='center';c.fillText('0'+(i+1),64,474);
    c.translate(55,220);c.rotate(-Math.PI/2);c.font='bold 29px Georgia';c.fillText(authors[i],0,0);c.restore();
   }
 });
 const stack=[],sides=[];
 function books(x,y,z,span,sc,depth){
  for(let i=0;x<span;i++){
   let w=(.103+rnd()*.093)*sc,h=(.64+rnd()*.28)*sc,d=depth*(.90+rnd()*.1),cover=Math.floor(rnd()*12);
   let body=new T.BoxGeometry(w,h,d);body.translate(x+w/2,y+h/2,z);stack.push(body);
   const spine=new T.BoxGeometry(w-.004,h,.023);const uv=spine.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+cover)/12);
   spine.translate(x+w/2,y+h/2,z+d/2);sides.push(spine);
   x+=w+.005+rnd()*.015;
  }
 }
 for(let y of [.27,1.247,2.23,3.215]){
  box(wood,-4.825,y,-1.523,1.38,.088,.89,.009);
  books(-5.25,y+.044,-1.473,-4.32,.96,.61);
 }
 box(wood,-4.188,1.88,-1.56,.095,3.54,.92,.01);
 box(aged,-3.236,2.783,-1.78,1.86,.112,.66,.009);
 books(-4.1,2.839,-1.73,-2.55,.86,.5);books(-3.91,0,-1.115,-2.19,.90,.48);
 geo(mergeGeometries(stack),beige,0,0,0);
 geo(mergeGeometries(sides),mat(0xffffff,{map:atlas}),0,0,0);
 // A hand-drawn, framed architectural elevation.
 const draft=new T.Group();desk.add(draft);
 draft.position.set(-3.22,1.794,-1.952);
 box(iron,0,0,0,1.64,1.786,.112,.012,draft);
 geo(new T.PlaneGeometry(1.575,1.707),new T.MeshStandardMaterial({map:plan(),emissive:0x08182f}),0,0,.058,draft);
 for(let s of [-1,1])for(let h of [-1,1])geo(new T.SphereGeometry(.025,10,7),brass,s*.736,h*.797,.059,draft);
 // Books laid flat beside lamp & a pencil crock
 for(let i=0;i<3;i++){
  const a=new T.Group();a.position.set(-3.82,.06+i*.125,.463);desk.add(a);a.rotation.y=-.16+i*.148;
  box(beige,0,0,0,.695,.099,.868,0,a);
  for(let s of [-1,1])box(i==1?iron:aged,0,s*.052,0,.71,.02,.89,.008,a);
  box(i==1?iron:aged,-.35,0,0,.022,.108,.88,0,a)
 }
 geo(new T.CylinderGeometry(.152,.144,.304,25),beige,-1.966,.153,-.871);
 geo(new T.CylinderGeometry(.136,.136,.025,25),iron,-1.966,.296,-.871);
 for(let i=-3;i<=3;i++){
  const h=.306+rnd()*.206;
  let rod=geo(new T.CylinderGeometry(.013,.016,h,8),i%3?aged:brass,-1.966+.057*i,h/2+.235,-.87+rnd()*.1);
  rod.rotation.z=-i*.137;rod.rotation.x=rnd()*.28-.14;
 }
 // Soft contact shadows anchor small objects even on low-power devices.
 const shade=canvasMap(160,160,c=>{
  let g=c.createRadialGradient(80,80,1,80,80,80);
  for(let [v,k] of [[0,.98],[.47,.77],[.74,.31],[1,0]])g.addColorStop(v,'rgba(16,4,4,'+k+')');
  c.fillStyle=g;c.fillRect(0,0,160,160);
 });
 let sh=new T.MeshBasicMaterial({map:shade,opacity:.88,transparent:true,depthWrite:false});
 let shades=[];for(let [x,z,w,d,h=.002] of [[-.225,-.79,2.25,1.47],[.11,.82,4.86,2.36],[-.23,.83,3.22,1.31,.024],[-3.28,-.42,1.34,1.24],[-2.55,.92,2.25,1.71],[-1.625,.36,.84,.75],[2.53,.085,2.76,1.88],[2.79,1.28,1.98,1.17],[3.36,-.85,1.63,1.48],[-2.82,-1.11,3.6,1.3],[2.44,-1.67,1.3,.87,.224],[3.57,-1.7,1.25,.96,.224]]){
   const a=geo(new T.PlaneGeometry(w,d),sh,x,h,z);
   a.rotation.x=-Math.PI/2;a.castShadow=false;shades.push(a);
 }
 return {scenery,outside,draft,top,shades,shell,grain};
}

