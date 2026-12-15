import * as T from 'three';
import {canvasMap} from './materials.js';

// A set of moving glass-and-brass reliefs. Local +Z points into the room.
export function relief(kit,anchor,index){
 const root=kit.group(anchor,0,0,.24),tau=Math.PI*2;
 let seed=414;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const {sin,cos}=Math;
 const solid=color=>new T.MeshBasicMaterial({color});
 const bead=new T.SphereGeometry(1,12,8),gold=solid(0xffe6ac);
 const add=(g,m,p=root)=>{const mesh=new T.Mesh(g,m);p.add(mesh);return mesh};
 const mote=(x,y,z,r,m=gold,p=root)=>{const o=add(bead,m,p);o.position.set(x,y,z);o.scale.setScalar(r);return o};
 const line=(coords,tint,opacity)=>root.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(coords,3)),new T.LineBasicMaterial({color:tint,transparent:true,opacity,depthWrite:false})));
 if(index===0){
   const lines=[],leaves=[];
   function twig(x,y,z,theta,n,d){
     const x1=x+cos(theta)*d,y1=y+sin(theta)*d,z1=z+(random()-.5)*d*.69;
     lines.push(x,y,z,x1,y1,z1);
     if(n<6){
       twig(x1,y1,z1,theta+.18+random()*.46,n+1,d*(.77+random()*.09));
       twig(x1,y1,z1,theta-.23-random()*.42,n+1,d*(.74+random()*.10));
       if(n===3)twig(x1,y1,z1,theta+.04,n+1,d*.78);
     }
     if(n>=4)leaves.push([x1,y1,z1]);
   }
   twig(0,-.8,0,1.56,0,.37);
   line(lines,0xecc988,.88);
   const tips=new T.InstancedMesh(new T.SphereGeometry(1,8,6),solid(0xffffff),leaves.length);
   const pose=new T.Object3D();
   leaves.forEach(([x,y,z],i)=>{
     pose.position.set(x,y,z);pose.scale.set(.017,.041+random()*.028,.011);
     pose.rotation.set(random(),random()*1.8,random()*tau);pose.updateMatrix();
     tips.setMatrixAt(i,pose.matrix);tips.setColorAt(i,new T.Color([0x92b994,0xc0dfb1,0xe8c08f,0x679176,0x699680,0xf4d087][i%6]));
     if(i%18===0)kit.glow(root,x,y,z,0xffd385,.24,.68);
   });
   root.add(tips);
   for(let j=0;j<3;j++){
    const hoop=add(new T.TorusGeometry(.135+.023*j,.008,6,36),gold);hoop.position.y=-.83-.026*j;hoop.rotation.x=1.36
   }
   kit.rod(root,gold,[0,-.81,0],lines.slice(3,6),.013);
   root.position.set(.03,0,.21);root.scale.set(.94,.94,.46);
   return t=>{root.rotation.y=.27*sin(t*.24)}
 }
 if(index===1){
   root.position.z=.43;root.scale.set(.94,.94,.42);root.rotation.z=.31;
   const texture=canvasMap(1024,512,(c,w,h)=>{
     const stripes=['#ffe2b4','#ca8558','#f6c68b','#93573a','#f7deb0','#d2996f','#995340'];
     c.fillStyle='#be7b4e';c.fillRect(0,0,w,h);
     for(let j=-5;j<520;){
       c.strokeStyle=stripes[Math.floor(random()*stripes.length)];
       c.lineWidth=1+random()*11;c.beginPath();
       for(let x=0;x<w+1;x+=4)c.lineTo(x,j+2*sin(x*tau/w*5+j*.054)+.6*random());
       c.stroke();j+=.9+random()*6;
     }
   });
   const globe=add(new T.SphereGeometry(.524,56,36),new T.MeshStandardMaterial({map:texture,roughness:.83,emissiveMap:texture,emissive:0xffe3c2,emissiveIntensity:.3}));
   for(let j=0;j<8;j++){
    if(j===5)continue;
    const r=.71+.038*j,band=solid(j===3||j===6?0xffebcb:0xe9b376);
    band.side=T.DoubleSide;band.transparent=true;band.opacity=.48+.45*random();
    const ring=add(new T.RingGeometry(r,r+(j===2?.036:.021),112),band);ring.rotation.x=-1.24
   }
   const moon=mote(0,0,0,.039);
   kit.glow(moon,0,0,0,0xffcb74,6,.83);
   return t=>{
     globe.rotation.y=t*.087;const a=t*.22;
     moon.position.set(.9*cos(a),.44*sin(a),.19*sin(a));root.rotation.z=.29+.06*sin(t*.115);
   }
 }
 if(index===2){
   const points=[],colors=[];
   for(let i=0;i<1100;i++){
     const r=.93*random()**.59,a=r*4.4+i%3*tau/3+(random()-.5)*.8;
     points.push(r*cos(a),r*sin(a)*.56,(random()-.5)*.17);
     colors.push(...new T.Color(i%5?0xb7d8ff:0xffd093).toArray());
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   root.add(new T.Points(g,new T.PointsMaterial({vertexColors:true,size:.013,transparent:true,opacity:.64,blending:T.AdditiveBlending,depthWrite:false})));
   return t=>{root.rotation.z=.28+.076*sin(.18*t);root.rotation.y=.19*cos(.14*t)}
 }
 const edges=[],coords=[],p=[[0,0,0]],joints=[],mint=solid(0xa6e2d9);
 for(let i=0;i<6;i++){
   const a=tau*i/6,k=p.length;
   p.push([cos(a)*.48,sin(a)*.46,.17*cos(3*a)]);
   edges.push([0,k]);if(i)edges.push([k,k-4]);
   for(let j=-1;j<=1;j++){
    const b=a+j*.29,r=.68+random()*.24;
    edges.push([k,p.length]);p.push([cos(b)*r,sin(b)*r,.34*(random()-.5)]);
   }
 }
 edges.push([1,21]);
 for(const [a,b] of edges)coords.push(...p[a],...p[b]);
 line(coords,0x89e2cd,.68);
 for(let i=0;i<p.length;i++){
    const o=mote(...p[i],i%4===1?.036:.021,i%4===1?gold:mint);
    kit.glow(o,0,0,0,0x8febcd,10,.5);
 }
 for(let i=0;i<8;i++)joints.push(mote(0,0,0,.016));
 root.rotation.x=-.19;root.position.z=.46;root.scale.setScalar(.91);
 return t=>{
   root.rotation.y=.43*sin(t*.22);
   joints.forEach((o,i)=>{
     const [a,b]=edges[(i*4+Math.floor(t*.34))%edges.length],k=(t*.34+i)%1;
     o.position.fromArray(p[a]).lerp(new T.Vector3(...p[b]),k);
   })
 };
}
