import {floorKit} from './floors.js';
import {exhibits} from './exhibits.js';
export {atrium};
function atrium(kit,farSide){
 const k=floorKit(1,kit),{T,root,mat,wood,box,group,cyl,rod,shadow,glow,tag,block,canvasMap,random,fixture,plant,ball,hoop,light}=k;
 const oak=wood(0xffdea1),dark=wood(0x8f624a),brass=k.brass,ink=mat(0x322329),linen=mat(0xf4dec4),cream=k.pearl,warm=k.gold;
 const {PI,sin,cos}=Math;
 const granite=mat(0xfff4e6,{map:canvasMap(1024,1024,(c,w,h)=>{
    c.fillStyle='#c3ac9b';c.fillRect(0,0,w,h);
    for(let i=0;i<16000;i++){c.fillStyle=i%2?'#80655329':'#eedfbd50';c.fillRect(random()*w,random()*h,random()*4,random()*2)}
    for(let i=0;i<23;i++){
      c.strokeStyle=i%2?'#83665631':'#f3dfa930';c.lineWidth=random()*1.9;
      const x=random()*1600;c.beginPath();c.moveTo(x,-10);
      for(let j=1;j<26;j++)c.lineTo(x-j*34+sin(j*.6+i)*28+random()*15,j*42);
      c.stroke()
    }
 }),roughness:.52});
 // Open risers lead down into a conversation pit below the upper gallery.
 const deck=(x0,z0,x1,z1,y=0,m=oak)=>{
   const w=x1-x0,d=z1-z0;
   fixture(root,dark,(x0+x1)/2,(y-.77)/2-.025,(z0+z1)/2,w,y+.72,d);
   if(m===oak){
    const n=Math.ceil(d/.68);
    for(let i=0;i<n;i++){
     const seam=x0+(.08+.85*random())*w;
     for(const [a,b] of [[x0,seam],[seam,x1]])fixture(root,oak,(a+b)*.5,y-.031,z0+(i+.5)*d/n,b-a-.012,.061,d/n-.011);
    }
   }else fixture(root,m,(x0+x1)*.5,y-.031,(z0+z1)*.5,w-.009,.061,d-.009);
 };
 deck(-16.98,14,-14,22);deck(-3,14,19.06,22);
 deck(-16.98,22,19.06,32.04);
 deck(-14,14,-3,22,-.54,dark);
 for(let i=0;i<2;i++){
   let x=-14+i*.35,z=14+i*.35,a=-3-i*.35,b=22-i*.35;
   for(const [x0,z0,x1,z1] of [[x,z,a,z+.35],[x,b-.35,a,b],[x,z+.35,x+.35,b-.35],[a-.35,z+.35,a,b-.35]]){
    deck(x0,z0,x1,z1,-.18*(i+1),granite);
    fixture(root,warm,(x0+x1)/2,-.18*(i+1)-.088,(z0+z1)/2,x1-x0+.012,.027,z1-z0+.012);
   }
 }
 for(let i=0;i<10;i++){
  const z=15+i*1.798;
  for(let x of [-1,1])fixture(root,granite,x,.004,z,1.99,.018,1.788);
 }
 for(const x of [-2.02,2.02])fixture(root,brass,x,.021,23,.046,.015,17.96);
 fixture(root,dark,1,-.44,32.06,36.13,.75,.18);
 fixture(root,brass,1,-.087,32.16,36.11,.033,.015);
 // Double-height mullions and transparent western facade.
 const glazing=mat(0x91acb7,{transparent:true,opacity:.074,depthWrite:false,roughness:.19});
 function glassRun(p,x,z,w,n,a,h){
   const g=group(p,x,0,z,a);
   for(let i=0;i<=n;i++){
    const x=w*(i/n-.5);
    fixture(g,ink,x,h*.5,0,.123,h,.194);
    fixture(g,brass,x+.05,h*.5,.101,.012,h,.02);
   }
   for(const y of [.08,h-.08,h-1.02])fixture(g,ink,0,y,0,w,.15,.17);
   const pane=fixture(g,glazing,0,h*.5,0,w,h,.02);pane.userData.pass=true;
 }
 glassRun(root,-16.98,23,18,6,PI*.5,8.77);
 glassRun(root,16.34,14.04,5.51,2,0,8.77);
 const cover=group(farSide);
 glassRun(cover,19.07,23,18,6,-PI*.5,8.77);
 glassRun(cover,4.75,32,1.8,1,PI,8.77);
 glassRun(cover,14.88,32,8.37,3,PI,8.77);
 for(const [x,w] of [[-10.32,13.34],[.12,7.56],[8.15,5.2]]){
   fixture(cover,dark,x,4.4,32.07,w,8.8,.21);
   for(let a=x-w*.5+.06;a<x+w*.5;a+=.285)fixture(cover,oak,a,4.32,31.931,.113,8.64,.07);
   fixture(cover,warm,x,7.98,31.85,w,.043,.035);
 }
 for(let s of [-1,1]){
    fixture(cover,ink,1.02*s,3.24,31.82,2,6.49,.16);
    fixture(cover,dark,1.02*s,3.24,31.69,1.84,6.25,.15);
    rod(cover,brass,[.21*s,2.06,31.47],[.21*s,4.21,31.47],.042);
 }
 // The southern wall also carries the original archive prints.
 const exhibition=group(cover,-9.85,0,17.76);
 const gallery=exhibits(k,exhibition);
 const cabinet=tag(group(farSide,8.09,0,31.29,PI),'memories');
 for(let i=-2;i<=2;i++){
   const x=i*.967;
   fixture(cabinet,dark,x,3.09,0,.96,6.18,1.39);
   fixture(cabinet,oak,x,3.04,.704,.931,5.65,.046);
   fixture(cabinet,brass,x+.29,2.44,.752,.037,1.62,.072);
 }
 block(5.63,30.54,10.5,32);
 for(let i=0;i<6;i++)fixture(farSide,ink,5.48,3.78,30.5+i*.27,.13,7.56,.104);
 const bench=tag(group(root,8,0,29.13),'memories');
 box(bench,dark,0,.57,0,4.48,.23,1.3,.058);box(bench,linen,0,.833,0,4.35,.32,1.26,.116);
 for(let x of [-1.76,1.76])box(bench,ink,x,.29,0,.114,.59,1.13);
 block(5.75,28.48,10.25,29.78);
 plant(root,11.66,0,30.15,1.58,0x564635);
 block(11,29.52,12.28,30.81);
 for(let i=0;i<5;i++)box(bench,i%2?dark:linen,.957,1+i*.061,.01,.85,.057,.64,.013).rotation.y=.13*i;
 box(bench,0x646941,-1.09,1.06,.04,1.27,.18,.74,.08).rotation.y=.071;
 shadow(root,15.77,.02,25.2,7,9,.7);
 for(let z of [16.3,22.7,28.17]){
   const m=group(farSide,0,8.46,z);
   fixture(m,ink,0,0,0,5.67,.124,.3);
   fixture(m,warm,0,-.072,0,5.48,.026,.153);
 }shadow(root,8,.022,29.22,6.3,3,.71);
 // Dining room with a honed travertine table and paper lanterns.
 const table=tag(group(root,-9.73,0,25.91),'coffee');
 shadow(table,0,.028,0,13,6,.87);
 box(table,granite,0,1.82,0,8.53,.216,2.44,.095);
 for(let s of [-1,1]){
  box(table,dark,s*2.93,.91,0,.36,1.82,1.81,.05);
  for(let i=-1;i<=1;i++){
    const chair=group(table,i*2.52,0,s*1.89,s<0?PI:0);
    for(let side of [-1,1]){
     for(let z of [-.51,.49])rod(chair,dark,[side*.55,0,z],[side*.476,1.13,z*.87],.06);
     rod(chair,dark,[side*.52,1.02,.43],[side*.53,1.94,.65],.054);
    }
    box(chair,linen,0,1.03,0,1.25,.24,1.18,.077);
    box(chair,oak,0,1.81,.649,1.3,.492,.158,.069).rotation.x=.13;
    cyl(table,brass,i*2.52,1.944,s*.764,.43,.43,.019);
    cyl(table,linen,i*2.52,1.969,s*.764,.365,.341,.056);
    cyl(table,granite,i*2.52+.61,2.059,s*.59,.132,.099,.258);
    for(let a of [0,.074])rod(table,dark,[i*2.52-.59+a,1.961,s*.418],[i*2.52-.59+a,1.961,s*1.11],.017);
  }
 }
 block(-14.1,24.7,-5.36,27.12);
 for(let s of [-1,1])for(let i=-1;i<=1;i++)block(-10.38+i*2.52,25.91+s*1.89-.66,-9.08+i*2.52,25.91+s*1.89+.66);
 plant(table,0,1.94,0,.63,0x648979,true);
 for(let x of [-2.86,0,2.86]){
  const rise=5.35+.12*x;
  rod(table,ink,[x,rise,0],[x,8.8,0],.023);
  ball(table,warm,x,rise,0,.65,.67,.65);
  for(let a=-5;a<=5;a++)hoop(table,brass,x,rise+a*.109,0,Math.sqrt(.443-(a*.109)**2),.011,true);
  glow(table,x,rise,.16,0xffb654,3.36,.46);
 }
 light(-9.76,4.22,25.91,0xffb671,14,9);
 // A maple in a still pool. Leaf fans are instanced to keep the canopy inexpensive.
 const patio=tag(group(root,9.48,.01,19.68),'garden');
 box(patio,granite,0,.095,0,8.65,.19,7.63,.1);
 box(patio,ink,0,.178,0,8.36,.128,7.32,.068);
 const water=mat(0x336766,{roughness:.22,metalness:.15,emissive:0x0f2826});
 box(patio,water,0,.242,0,8.05,.064,7.07,.04);
 block(5.11,15.83,13.85,23.53);
 cyl(patio,dark,0,.408,0,1.84,1.96,.347,52);
 cyl(patio,0x5c6a35,0,.588,0,1.79,1.77,.09,52);
 for(let j=0;j<37;j++){
   const a=j*2.4,r=.17+random()*.3;
   ball(patio,j%2?0x69704b:0x807462,1.56*cos(a),.665,1.54*sin(a),r,r*.6,r*.71);
 }
 const bark=wood(0x835a42);
 const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1),mat(0xffffff,{roughness:.66,side:T.DoubleSide}),3600),m=new T.Object3D(),color=new T.Color();
 const palette=[0x9a3520,0xd05a24,0xe88429,0xc54720,0xae5821,0xf5a943,0xe26726];
 leaves.userData.live=true;leaves.userData.pass=true;patio.add(leaves);
 const spine=[[0,.5,0],[.22,1.9,.21],[-.12,3.2,.28],[.16,4.86,-.17],[.02,6.27,-.34]];
 for(let i=0;i<4;i++)rod(patio,bark,spine[i],spine[i+1],.24-.043*i);
 for(let i=0;i<24;i++){
   const a=i*2.399,layer=i%4,r=2.76-.52*layer+random()*.58;
   const x=r*cos(a),z=r*sin(a),y=3.95+.94*layer+.37*random();
   const joint=[x*.56,y-.97,z*.62];
   rod(patio,bark,spine[Math.min(3,1+layer)],joint,.078-.009*layer);
   rod(patio,bark,joint,[x,y,z],.04);
   for(let j=0;j<150;j++){
    const b=random()*PI*2,d=Math.sqrt(random());
    m.position.set(x+d*1.4*cos(b),y+.31*random()-.421*d*d,z+d*1.44*sin(b));
    m.rotation.set(random()-.58,b,random()-.5);
    m.scale.set(.145+random()*.18,.015,.091+random()*.06);m.updateMatrix();
    leaves.setMatrixAt(i*150+j,m.matrix);
    leaves.setColorAt(i*150+j,color.setHex(palette[Math.floor(random()*palette.length)]).multiplyScalar(.6+layer*.17+random()*.28));
   }
 }
 const rings=[];
 for(let i=0;i<6;i++){
   const base=group(patio,(-1)**i*(2.23+i*.17),.282,(random()-.5)*5.3);base.userData.live=true;
   const h=hoop(base,mat(0x91c6b4,{transparent:true,opacity:.41}),0,0,0,.48,.01,true);rings.push(base);
 }
 for(let x of [-3.83,3.83])for(let z of [-3.3,3.3]){
  cyl(patio,ink,x,.477,z,.187,.233,.47);
  cyl(patio,warm,x,.822,z,.15,.15,.337);
  cyl(patio,ink,x,1.031,z,.227,.227,.073);
  glow(patio,x,.87,z,0xffd19f,1.83,.6)
 }
 light(8.96,2.45,18,0xffaa55,14,9);
 shadow(root,9.2,.054,19.64,15,13,.74);
 // High windows and suspended brass rings over the recessed salon.
 for(let i=0;i<3;i++){
  const x=-9.5,y=6.88+i*.97,z=17,r=1.21+i*.477;
  const lamp=tag(group(root,x,y,z),'light');
  hoop(lamp,brass,0,0,0,r,.084,true);hoop(lamp,warm,0,-.056,0,r,.065,true);
  for(let j=0;j<3;j++){
   const a=j*2.094;
   rod(lamp,ink,[r*cos(a),0,r*sin(a)],[r*cos(a),11.75-y,r*sin(a)],.014);
  }
  lamp.userData.live=true;kit.chandelier??=[];kit.chandelier.push(lamp);
 }
 light(-8.58,4.22,17.04,0xffb370,13,9);
 for(let z of [15.37,21.34,29.73]){
   plant(root,-15.96,0,z,1.21,0x695248);
   block(-16.68,z-.73,-15.23,z+.73);
 }
 for(let i=0;i<14;i++)fixture(farSide,oak,-4.24+i*.18,3.64,30.36,.082,7.28,.17);
 block(-4.27,30.24,-1.86,30.46);
 const cap=group(farSide);cap.userData.live=true;
 // A temporary soffit covers the slit over the original desk alcove.
 fixture(cap,ink,-1.55,8.61,-1.04,31.22,.25,2.07);
 for(let i=-16;i<6;i+=3.6)fixture(cap,dark,i,7.98,4.95,.13,1.2,14.05);
 fixture(cap,dark,-5.69,7.96,-2.09,22.8,1.29,.22);
 fixture(cap,dark,-16.95,7.96,6,.22,1.29,16.16);
 for(let j=0;j<9;j++)fixture(cap,brass,-2.2,8.49,1.34+j*3.5,.041,.07,3.21);
 return (t,s)=>{
   if(farSide.visible)gallery(t,s);
   for(const lamp of kit.chandelier)lamp.visible=farSide.visible;
   for(let i=0;i<rings.length;i++)rings[i].scale.setScalar(.47+.38*sin(t*1.3+i)+i*.066);
 }
}
