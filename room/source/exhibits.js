import {relief} from './relief.js';
export function exhibits(kit,farSide){
 const {T,mat,box,ball,rod,group,glow,tag,canvasMap}=kit;
 const walnut=kit.wood(0xaf8073);
 const brass=mat(0xe4af68,{metalness:.48,roughness:.36,emissive:0x47270d});
 const gold=new T.MeshBasicMaterial({color:0xffe6a8});
 const dark=mat(0x261d1e),hands=[],lamps=[];
 const C=window.Collection;
 if(!C?.plate)return;
 let stars;const animate=[],reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function board(parent,map,x,y,z,w,h){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  parent.add(o);o.position.set(x,y,z);return o;
 }
 for(let i=0;i<4;i++){
  const wall=tag(group(farSide,3.93-i*2.46,4.56,13.89,Math.PI),'exhibit'+i);
  wall.scale.setScalar(.665);
  box(wall,walnut,0,0,.066,3.39,3.49,.192,.041);
  box(wall,brass,0,.122,.177,3.13,3.13,.052,.021);
  board(wall,canvasMap(680,680,c=>C.plate(c,i)),0,.122,.208,3.054,3.054);
  const label=canvasMap(1000,90,c=>{
    c.fillStyle='#271f1c';c.fillRect(0,0,1000,90);
    c.fillStyle='#f8ddad';c.font='38px Georgia';c.fillText('0'+(i+1),32,56);
    c.font='500 47px Georgia';c.textAlign='center';c.fillText(['Zhixu','Tidal Archive','GitGalaxy','ProjectLens'][i],500,59);
    c.fillStyle='#be975f';c.fillRect(166,45,95,2);c.fillRect(739,45,95,2)
  });
  board(wall,label,0,-1.558,.186,3.14,.28);
  const wheel=group(wall,0,.122,.296);
  animate.push(relief(kit,wheel,i));
  const metal=new T.Mesh(new T.TorusGeometry(1.122,.008,5,96),brass);
  wheel.add(metal);
  const hand=group(wheel);
  ball(hand,gold,0,1.122,0,.046);
  rod(hand,brass,[0,1.02,0],[0,1.2,0],.011);
  glow(hand,0,1.122,.045,0xffcb74,.29,.88);
  const lamp=group(wall,0,1.862,.05);
  box(lamp,dark,0,0,.18,.091,.065,.51);
  box(lamp,brass,0,-.021,.51,1.94,.096,.18,.037);
  box(lamp,gold,0,-.075,.52,1.81,.035,.15);
  lamps.push(glow(lamp,0,-.09,.49,0xffbf6d,1.8,.22));
  hands.push(hand);
  if(i===2){
   stars=new T.InstancedMesh(new T.SphereGeometry(.024,6,4),gold,192);
   const v=new T.Matrix4();
   for(let j=0;j<192;j++){
     const a=j*2.39996,r=.35+.61*(j%20)/20;
     v.makeTranslation(r*Math.cos(a),r*Math.sin(a)*.58,.12);
     stars.setMatrixAt(j,v);
   }
   stars.count=0;stars.frustumCulled=false;wheel.add(stars);
  }
 }
 return (t,s)=>{
   if(!farSide.visible)return;
   if(reduced.matches)t=0;
   for(const update of animate)update(t);
   for(let i=0;i<4;i++){
     const on=s.exhibit===C.projects[i].id;
     hands[i].rotation.z=t*.086*(i%2?-1:1)+i*1.77;
     lamps[i].material.opacity=on?.52:.16;
   }
   stars.count=Math.min(192,s.stars||0);
 };
}
