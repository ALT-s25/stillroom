import {floorKit} from './floors.js';
import {relief} from './relief.js';
const PI=Math.PI,TAU=2*PI,{cos,sin}=Math;
const labels=[['Zhixu','01  /  BRANCHES'],['Tidal Archive','02  /  ORBITS'],['GitGalaxy','03  /  HISTORY'],['ProjectLens','04  /  GRAPH']];
const colors=[0xb6e8a8,0xffaf70,0x90a3ff,0x77e0da];
export function underground(level,base){
 const k=floorKit(level,base),motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(level===-1)gallery(k);else computing(k);
 return (t,s)=>{for(const tick of k.updated)tick(motion.matches?0:t,s)};
}

// Corners overlap to seal in the light.
function vault(k,w,d,h,art){
 const {T,root,group,fixture,brass,ink,black,ice,gold,mat,mesh,canvasMap,random}=k;
 const edge=art?brass:0x496279,slab=art?0x171827:0x1e2b3a;
 const ns=[group(root,0,0,-d-.26),group(root,0,0,d+.26,PI)];
 const ew=[group(root,-w-.26,0,0,PI/2),group(root,w+.26,0,0,-PI/2)];
 for(const wall of [...ns,...ew]){
   const r=ns.includes(wall)?w:d;
   fixture(wall,slab,0,h/2,0,r*2+1,h+.1,.26);
   for(const y of [.15,h-1.07,h-.22])fixture(wall,edge,0,y,.16,2*r,.107,.08);
   for(let i=0;i<r;i++){
     const x=-r+1+i*2;
     fixture(wall,ink,x,h*.46,.159,1.96,h-.65,.062);
     fixture(wall,edge,x+.97,h*.46,.19,.026,h-.65,.042);
   }
 }
 fixture(root,black,0,h+.1,0,w*2+1,.22,d*2+1);
 fixture(root,ink,0,-.24,0,w*2+1,.47,d*2+1);
 const res=32;
 const map=canvasMap(w*res*2,d*res*2,(c,W,H)=>{
   const step=64;
   c.fillStyle=art?'#242338':'#2c4153';c.fillRect(0,0,W,H);
   for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){
     c.fillStyle='rgba(222,226,244,'+(random()*.091)+')';c.fillRect(x,y,step,step);
     if(!art){
       c.strokeStyle='#7c9db0a3';c.lineWidth=.72;c.strokeRect(x+3,y+3,58,58);
       for(const a of [6,58])for(const b of [6,58]){c.fillStyle='#051522';c.fillRect(x+a,y+b,1.4,1.4)}
     }
   }
   function pool(x,z,s,q,a){
     c.save();c.translate((x+w)*res,(z+d)*res);c.scale(s*res,q*res);
     const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,a);g.addColorStop(1,a.slice(0,7)+'00');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   if(art){
     pool(0,-5.8,7.8,9.6,'#e69d55ba');pool(0,2,2,16,'#ffd5aa77');
     for(let i=0;i<4;i++){
       const x=i%2?15.4:-15.4,z=i<2?-8:8,tint='#'+colors[i].toString(16);
       pool(x,z,8,8,tint+'b0');pool(x*.5,z,7,3,tint+'6a');pool(x*.85,z,8,1,tint+'61')
     }
   }else{
     pool(0,-12,10,11,'#78e1faad');pool(0,-5,3,17,'#73a6f265');
     for(let side of [-1,1])for(let x of [5.7,12.4,19.8]){
       pool(x*side,0,3,23,x===12.4?'#e7aa6e97':'#69d2ef96')
     }
   }
   for(let x=0;x<=W;x+=step){c.fillStyle='#12172590';c.fillRect(x,0,1,W)}
   for(let y=0;y<=H;y+=step){c.fillStyle='#15182590';c.fillRect(0,y,W,1)}
   for(const a of [[0,0,92,0],[W,0,W-92,0],[0,0,0,92],[0,H,0,H-92]]){
     const g=c.createLinearGradient(...a);
     g.addColorStop(0,'#030615cf');g.addColorStop(1,'#07111900');c.fillStyle=g;c.fillRect(0,0,W,H)
   }
   const raw=c.getImageData(0,0,W,H);
   for(let i=0;i<raw.data.length;i+=4){const m=random()*10-5;raw.data[i]+=m;raw.data[i+1]+=m;raw.data[i+2]+=m}
   c.putImageData(raw,0,0)
 });
 const ground=mesh(root,mat(0xffffff,{map,roughness:.56,emissiveMap:map,emissive:0x6c717a}),0,0,0,new T.PlaneGeometry(2*w+.44,2*d+.44));
 ground.rotation.x=-PI/2;ground.receiveShadow=true;
 return [...ns,...ew]
}

function gallery(k){
 const {T,root,box,cyl,ball,rod,group,shadow,glow,tag,block,mat,brass,ink,black,gold,pearl,ice,pink,sky,light,fixture,card,sign,moving,mesh,hoop,updated,random}=k;
 const [north,rear,left,right]=vault(k,24,18,12,true);
 const champagne=mat(0xdca96e,{emissive:0x603119,metalness:.43,roughness:.35});
 const bronze=mat(0x664a3c,{emissive:0x23110b,metalness:.32,roughness:.45});
 const colorsMat=colors.map(color=>new T.MeshBasicMaterial({color}));
 // Each gallery has a main opening onto the nave and a side passage behind its partition.
 for(const s of [-1,1]){
   const x=9*s;
   fixture(root,ink,s*14.82,5.97,0,12.08,11.94,.55);
   block(s*8.78,-.3,s*20.86,.3);
   for(let j=0;j<24;j++)fixture(root,bronze,s*(9.1+j*.493),5.97,0,.09,11.86,.68);
   // Four engraved wing markers can be seen obliquely from the entrance.
   for(const side of [-1,1]){
     const i=(s>0?1:0)+(side>0?2:0);
     const g=tag(group(root,s*12.8,4.65,side*.387,side>0?0:PI),'exhibit'+i);
     const hue='#'+colors[i].toString(16);
     fixture(g,bronze,0,0,0,4.51,7.26,.1);
     card(g,0,0,.056,4.39,7.12,(c,w,h)=>{
       const grad=c.createLinearGradient(0,0,w,h);
       grad.addColorStop(0,'#141620');grad.addColorStop(1,hue+'4a');
       c.fillStyle='#080e1b';c.fillRect(0,0,w,h);
       c.fillStyle=grad;c.fillRect(0,0,w,h);
       c.strokeStyle=hue+'55';c.lineWidth=2;c.strokeRect(15,15,w-30,h-30);
       c.font='148px Georgia';c.textAlign='center';c.fillStyle='#fff0d1';c.fillText('0'+(i+1),w*.5,210);
       c.fillStyle=hue;c.font='39px Georgia';c.fillText(labels[i][0],w*.5,296);
       c.font='20px monospace';c.fillText(labels[i][1].split('  /  ')[1],w*.5,345);
       c.translate(w*.5,h*.73);
       for(let j=1;j<=27;j++){
         c.strokeStyle=hue+(j%3?'7e':'e9');
         c.beginPath();c.ellipse(0,0,60+j*4,50+1.9*j,j*.072+i*.51,0,TAU);c.stroke()
       }
     },480);
     fixture(g,colorsMat[i],0,3.78,.04,3.87,.053,.24);
     glow(g,0,3.73,.055,colors[i],2.93,.21);
   }
   for(let z of [-16.7,-1,1,16.7]){
     const pier=group(root,x,0,z);
     block(x-.7,z-1.15,x+.7,z+1.15);
     fixture(pier,black,0,5.98,0,1.37,11.96,2.26);
     for(let i=0;i<6;i++)fixture(pier,bronze,-s*.69,5.85,-1+i*.4,.078,11.6,.064);
     for(let j of [-1,1]){
       fixture(pier,champagne,-s*.69,5.71,j*1.13,.137,11.25,.115);
       fixture(pier,gold,-s*.76,5.74,j*1.13,.025,10.97,.06);
     }
     for(let y of [.32,8.85,9.28,11.43])fixture(pier,brass,0,y,0,1.48,.13,2.39);
     shadow(pier,0,.011,0,5.2,5,.8)
   }
   for(let z of [-8.86,8.86]){
     const crest=group(root,x,0,z,-s*PI/2);
     fixture(crest,ink,0,10.67,0,14.8,2.68,1.24);
     const n=(s>0?1:0)+(z>0?2:0);
     for(const a of [1,-1]){
       const face=group(crest,0,0,.627*a,a<0?PI:0);
       fixture(face,champagne,0,9.54,0,13.5,.134,.115);
       fixture(face,colorsMat[n],0,9.40,.062,12.8,.04,.07);
       tag(sign(face,0,10.61,.071,7.7,1.68,...labels[n],'#'+colors[n].toString(16)),'exhibit'+n);
     }
     for(const dir of [-1,1]){
       fixture(crest,champagne,dir*6.71,3.5,0,.14,7,1.12);
       fixture(crest,pearl,dir*6.62,3.54,0,.042,6.95,.97);
     }
     for(const dir of [-1,1])for(let a=0;a<12;a++){
       const q=(a+.5)*PI/24,u=dir*(4.28+2.43*cos(q)),v=6.95+2.43*sin(q);
       const rail=group(crest,u,v,0);rail.rotation.z=dir*q;
       fixture(rail,champagne,0,0,0,.12,.337,1.12);
       fixture(rail,pearl,-dir*.075,0,0,.032,.341,.96);
     }
   }
   for(const a of [3.61,3.82,7.74])fixture(root,a===3.61?gold:brass,s*a,.018,0,a===3.61?.039:.072,.021,35.78);
   for(let j=-8;j<=8;j++){
     fixture(root,brass,s*5.78,.019,2*j,3.86,.022,.04);
     if(j%2===0)fixture(root,champagne,s*5.78,.029,2*j,.33,.028,.33).rotation.y=.785
   }
   for(const x of [4.68,8.11]){
     fixture(root,bronze,x*s,11.53,0,.3,.38,36);
     fixture(root,gold,x*s,11.322,0,.124,.055,36);
   }
   for(const wall of [north,rear])for(let i=0;i<14;i++){
     const x=s*(5.29+i*.94);
     fixture(wall,i%3===0?champagne:bronze,x,5.45,.29,.12,10.74,.215);
     if(i%3===0)fixture(wall,gold,x,5.47,.403,.038,9.41,.035)
   }
 }
 for(let i=0;i<4;i++){
   const s=i%2?1:-1,x=s*15.4,z=i<2?-8:8;
   const wall=i%2?right:left;
   const piece=tag(group(wall,z*s,0,.28),'exhibit'+i);
   card(piece,0,5.66,.031,13.9,10.8,(c,w,h)=>{
     c.fillStyle='#122035';c.fillRect(0,0,w,h);
     const hue='#'+colors[i].toString(16);
     const g=c.createRadialGradient(w/2,h*.43,2,w/2,h*.43,w*.6);
     g.addColorStop(0,hue+'b8');g.addColorStop(.74,hue+'19');g.addColorStop(1,'#0e1320');
     c.fillStyle=g;c.fillRect(0,0,w,h);
     c.translate(w/2,h*.44);
     for(let j=0;j<320;j++){c.fillStyle=j%2?'#fff5ccd1':'#deedff63';c.fillRect((random()-.5)*w,(random()-.5)*h,random()*2+1,2)}
     for(let j=0;j<22;j++){
       c.strokeStyle=hue+(j%5?'4e':'bf');c.lineWidth=j%5?1:2;
       c.beginPath();c.ellipse(0,0,148+12*j,136+4*j,j*.058+i*.47,0,TAU);c.stroke()
     }
     for(let n=0;n<26;n++){
       c.strokeStyle=hue+(n%4?'45':'98');c.lineWidth=1.1;
       c.beginPath();
       for(let j=-w/2;j<=w/2;j+=4){
         const f=j*.01+i;
         c.lineTo(j,h*.36+n*5+41*sin(f+1.44+n*.08)+25*cos(f*1.52+i)+8*sin(f*4.1+n*.33));
       }
       c.stroke()
     }
   },896);
   for(let j of [-1,1])fixture(piece,colorsMat[i],j*7.02,5.58,.065,.036,10.64,.054);
   const g=tag(group(root,x,0,z,-s*PI/2),'exhibit'+i),accent=colorsMat[i];
  g.scale.setScalar(1.33);
  shadow(g,0,.007,0,5.4,5.4,.86);
  cyl(g,black,0,.173,0,1.55,1.62,.346,48);
  cyl(g,brass,0,.377,0,1.44,1.51,.067,48);
  cyl(g,ink,0,1.01,0,1.135,1.28,1.27,36);
  cyl(g,accent,0,1.686,0,1.306,1.306,.045,48);
  cyl(g,black,0,1.81,0,1.41,1.41,.21,48);
  hoop(g,accent,0,1.924,0,1.07,.018,true);
  box(g,brass,0,1.07,1.22,1.87,.72,.051);
  sign(g,0,1.07,1.249,1.826,.68,...labels[i]);
  const pose=moving(g,0,3.666,-.44,(p,t)=>{p.position.y=3.673+.082*sin(t*.617+i);p.rotation.y=.21*sin(t*.396+i)});
  pose.scale.setScalar(i===2?1.83:1.63);
  updated.push(relief(k,pose,i));
  const reliefRoot=pose.children[0];
  if(i===0||i===1)reliefRoot.scale.z=1;
  for(let r of [1.82,1.922]){
   const ring=hoop(g,r<1.9?brass:accent,0,3.66,-.626,r,r<1.9?.05:.015);
   ring.rotation.y=r<1.9?.16:-.3;
  }
  for(let j of [-1,1])rod(g,brass,[.79*j,7.04,0],[.79*j,9.04,0],.029,7);
  hoop(g,accent,0,.014,0,1.98,.022,true);
  cyl(g,brass,0,7.03,0,1.059,1.133,.202,48);cyl(g,accent,0,6.918,0,.89,.89,.044,48);
  glow(g,0,6.84,0,colors[i],2.7,.28);glow(g,0,1.951,0,colors[i],2.76,.24);
  block(x-2.13,z-2.13,x+2.13,z+2.13)
 }

 const atrium=tag(group(root,0,0,-5),'museum');
 const copper=mat(0xe6a271,{metalness:.39,roughness:.24,emissive:0x69341a});
 // Suspension and floor medallion mark the centre without obstructing the promenade.
 for(const r of [2.41,2.76,3.27]){
   hoop(atrium,r===2.76?pearl:brass,0,.035,0,r,.032,true);
   hoop(atrium,r===2.76?gold:champagne,0,11.27,0,r,.065,true);
 }
 for(let j=0;j<48;j++){
    const a=j*TAU/48,b=group(atrium,0,0,0,a);
    fixture(b,j%4?brass:gold,2.994,.027,0,j%4?.18:.39,.03,.04);
    const h=1.51+.72*cos(3*a);
    rod(b,champagne,[3.2,11.22,0],[3.2,11.22-h,0],.017,5);
    ball(b,pearl,3.2,11.22-h,0,.052);
 }
 const knot=moving(atrium,0,6.94,0,(g,t)=>{g.rotation.y=.27*sin(t*.25);g.rotation.z=t*.093+.62;g.position.y=6.94+.091*cos(t*.74)});
 mesh(knot,copper,0,0,0,new T.TorusKnotGeometry(1.78,.298,180,12,2,3));
 for(let i=0;i<2;i++)mesh(knot,i?gold:pearl,0,0,(i?1:-1)*.302,new T.TorusKnotGeometry(1.78,.038,180,6,2,3));
 ball(knot,pearl,0,0,0,.514);glow(knot,0,0,0,0xffbe83,4.6,.64);
 for(const wall of [north,rear]){
   const gate=tag(group(wall,0,3.83,.47),'museum');
   box(gate,brass,0,0,0,9.16,2.35,.088);
   sign(gate,0,0,.05,9.08,2.28,'Stillroom Collection','B1     /     DIGITAL  SCULPTURE');
   for(let j=-16;j<=16;j++){
     const h=4.1-Math.abs(j)*.21;
     fixture(gate,j%4?brass:gold,j*.27,1.49+h/2,0,.09,h,.062)
   }
 }
 light(-2.26,6.52,-3.48,0xffc57e,41,16);light(2.12,5.36,-6.19,0x8dbfff,26,13);
}
function computing(k){
 const {T,root,box,cyl,ball,rod,group,shadow,glow,tag,block,mat,brass,oak,walnut,ink,black,gold,pearl,ice,pink,sky,light,fixture,card,sign,panel,shell,floor,moving,mesh,hoop,cable,random,canvasMap}=k;
 const steel=0x4e6177,graphite=0x222f42;

 const [north,rear,left,right]=vault(k,22,17,9,false);
 for(let side of [left,right,rear])for(let j=0;j<3;j++){
  rod(side,steel,[-6.91,1.83+j*.84,.42],[6.91,1.83+j*.84,.42],.16,12);
  for(let i=0;i<7;i++)box(side,ink,i*2.22-6.74,2.6,.425,.146,2.5,.388);
 }
 // Rear exhaust fans share one cutout texture.
 const rotor=new T.MeshBasicMaterial({map:canvasMap(192,192,(c,w,h)=>{
  c.translate(w/2,h/2);c.fillStyle='#4b6276';
  for(let i=0;i<9;i++){
   c.rotate(TAU/9);c.beginPath();c.moveTo(7,-7);c.bezierCurveTo(41,-21,89,-8,92,3);
   c.lineTo(77,40);c.bezierCurveTo(71,30,48,10,7,10);c.fill()
  }
 }),alphaTest:.4});
 for(let j=-2;j<=2;j++){
  const fan=tag(group(rear,j*2.82,5.31,.42),'server');
  box(fan,steel,0,0,0,2.54,2.36,.176,.066);
  cyl(fan,black,0,0,.159,1.064,1.064,.15,48).rotation.x=PI/2;
  hoop(fan,ice,0,0,.247,1.032,.012);
  const blades=moving(fan,0,0,.254,(g,t)=>g.rotation.z=t*(1.85+j*.16));
  mesh(blades,rotor,0,0,0,new T.PlaneGeometry(2,2));
  for(let r of [.39,.662,.925])hoop(fan,graphite,0,0,.317,r,.019);
  cyl(fan,steel,0,0,.32,.22,.22,.058,24).rotation.x=PI/2;
  for(let i=0;i<6;i++)rod(fan,ink,[0,0,.308],[cos(i*PI/3),sin(i*PI/3),.308],.025,6);
 }

 // A strip of modular drive bays shared between adjacent rack rows.
 const face=new T.MeshBasicMaterial({map:canvasMap(384,992,(c,w,h)=>{
  c.fillStyle='#0c1220';c.fillRect(0,0,w,h);
  for(let j=0;j<16;j++){
   const y=j*62;
   const bg=c.createLinearGradient(0,y,0,y+57);
   bg.addColorStop(0,'#35445a');bg.addColorStop(.27,'#192639');bg.addColorStop(1,'#101923');c.fillStyle=bg;c.fillRect(0,y,w,59);
   if(j===1||j===11||j===12){
    for(let k=0;k<16;k++){
     const x=k*23+9;c.fillStyle='#060d12';c.fillRect(x,y+6,20,48);
     c.fillStyle=j===1?'#6887aa':'#4c7183';c.fillRect(x+2,y+22,16,24);
     c.fillStyle=random()<.88?'#71ebe2':'#f9ac68';c.fillRect(x+6,y+11,8,4)
    }
    continue;
   }
   for(let k=0;k<3;k++){
    const x=10+k*112;c.fillStyle='#0a1216';c.fillRect(x,y+8,105,43);
    for(let a=0;a<3;a++)for(let b=0;b<16;b++){c.fillStyle='#243348';c.fillRect(x+4+b*6,y+11+a*11,4,5)}
    c.fillStyle=random()<.25?'#ffb460':'#70c9ff';c.fillRect(x+6,y+42,13,4)
   }
   c.fillStyle='#a4b3ca';c.fillRect(346,y+12,28,10);
   c.fillStyle='#a6f2da';c.fillRect(354,y+32,9,9)
  }
 })});
 const pulse=[];
 function bank(x,z,yaw,id){
  const g=tag(group(root,x,0,z,yaw),'server');
  shadow(g,0,.005,0,3.61,3.19,.89);
  box(g,graphite,0,2.96,0,2.11,5.89,1.83);
  box(g,black,0,3,.946,1.92,5.6,.18);
  mesh(g,face,0,2.89,1.041,new T.PlaneGeometry(1.796,4.9));
  for(let s of [-1,1]){
   box(g,steel,s*.986,3,1.053,.11,5.88,.183);
   box(g,black,s*1.062,3,0,.027,5.38,1.48);
   for(let j=0;j<15;j++)box(g,graphite,s*1.08,1.28+j*.21,0,.018,.065,1.19);
  }
  box(g,ice,0,5.82,1.048,1.78,.044,.09);
  sign(g,0,5.55,1.058,1.64,.316,id,null,'#c1e1f1');
  for(let y of [.55,1.86,3.77,5.26])box(g,steel,0,y,1.068,1.785,.024,.067);
  for(let j=0;j<3;j++){
   const m=[0xdaa449,0x5994df,0x42b0c9][j],y=4.86-.064*j;
   cable(g,m,[[-.7+j*.24,y,1.06],[-.84,y-.24*j,1.35],[-.86,.82+j*.22,1.24],[-.51+j*.23,.86,1.08]],.019,15)
  }
  for(let j=0;j<4;j++)pulse.push([g,.863,1.17+j*.96,1.103]);
 }

 // Service lanes meet at two open crosswalks. The office shares glazing with the east rack aisles.
 const orange=new T.MeshBasicMaterial({color:0xffad62});
 const glass=mat(0x89c5f5,{transparent:true,opacity:.115,depthWrite:false,metalness:.14,roughness:.12,emissive:0x102936});
 for(let s of [-1,1]){
   for(let x of [3.37,6.26,11,17.91]){
     fixture(root,graphite,x*s,8.33,0,.56,.37,34);
     for(let j=-4;j<=4;j++){
       fixture(root,black,x*s,8.02,j*3.71,.471,.21,3.42);
       fixture(root,x===3.37?pearl:ice,x*s,7.889,j*3.71,.184,.076,3.21);
       if(x===3.37)fixture(root,ice,x*s,.023,j*3.71,.078,.032,3.21)
     }
   }
   for(let j=-4;j<=4;j++){
     const z=j*3.71;
     fixture(root,steel,s*13.42,8.6,z,17.11,.29,.17);
     const chevron=fixture(root,s<0?ice:orange,3.81*s,.019,z,.39,.017,.059);
     chevron.rotation.y=-s*.6;
   }
   for(let x of [7.06,15.66,20.62]){
     const y=x===20.62?8.43:7.42;
     for(let j=0;j<3;j++)rod(root,[0x4197b9,0xe58955,steel][j],[s*(x+j*.42),y,-16.93],[s*(x+j*.42),y,16.93],j===2?.16:.079);
     for(let j=-8;j<=8;j++)fixture(root,graphite,s*(x+.42),y-.22,j*2,1.53,.156,.144);
   }
   for(let i=0;i<5;i++){
     const x=s*(10.92+i*2.12);
     fixture(north,steel,x,4.4,.274,.23,8.69,.2);
     fixture(north,ice,x,4.4,.387,.035,8.41,.02);
   }
 }
 for(const [x,cz,letter] of [[-8.7,-7,'A'],[-15.8,-7,'B'],[-8.7,6,'C'],[-15.8,6,'D'],[8.7,-7,'E'],[15.8,-7,'F']]){
   const dir=Math.sign(x);
   for(let i=0;i<4;i++){
     const z=cz+(i-1.5)*2.21;
     bank(x,z,-dir*PI/2,letter+'  /  0'+(i+1));
     for(let j=0;j<3;j++)cable(root,[0x4197b9,0xe58955,steel][j],[[x-dir*(1.05-j*.36),7.42,z],[x-dir*.27,7.37,z+.11*j],[x,6.99,z+.16*j],[x,5.75,z+.16*j]],.047,9);
   }
   block(x-1.14,cz-4.4,x+1.14,cz+4.4);
   const end=tag(group(root,x,0,cz+4.46),'server');
   sign(end,0,4.02,0,1.32,1.55,letter,'CLUSTER','#88efef');
   fixture(end,orange,0,2.92,0,1.22,.045,.04);
   for(let j=0;j<2;j++)fixture(root,steel,x+(j?.88:-.88),.032,cz,.094,.042,9.76);
 }
 function pane(x,z,len,across){
   const frame=group(root,x,0,z,across?0:PI/2);
   fixture(frame,glass,0,3.39,0,len,6.69,.045).userData.pass=true;
   for(const y of [.21,6.65])fixture(frame,steel,0,y,0,len,.39,.16);
   for(const y of [1.85,2.04,6.42])fixture(frame,y===6.42?ice:graphite,0,y,0,len,.05,.12);
   const n=Math.ceil(len/3);
   for(let i=0;i<=n;i++)fixture(frame,steel,(i/n-.5)*len,3.41,0,.083,6.82,.134);
   const a=across?len/2:.06,b=across?.06:len/2;
   block(x-a,z-b,x+a,z+b)
 }
 pane(7.12,4.68,5.36,false);pane(7.12,12.43,3.14,false);
 pane(12.46,2,10.68,true);pane(12.46,14,10.68,true);pane(17.8,8,12,false);
 fixture(root,graphite,12.48,6.94,8,10.97,.34,12.21);
 for(let x of [8.01,12.4,17.08])fixture(root,pearl,x,6.724,8,.129,.06,11.8);
 const doorway=group(root,7.12,0,9.11,-PI/2);
 fixture(doorway,steel,0,6.14,0,3.58,1.395,.16);
 tag(sign(doorway,0,6.08,.091,3.36,1.14,'Lab 01','OBSERVATION','#a1ebf1'),'blueprint');
 function consoleDesk(x,z,yaw,feature,name){
   const g=tag(group(root,x,0,z,yaw),feature);
   shadow(g,0,.016,0,7.6,3.98,.86);
   for(let d of [-1,1])box(g,graphite,d*2.33,.996,0,.57,1.992,1.64);
   box(g,steel,0,2,0,5.78,.21,1.94,.066);
   box(g,black,0,2.127,.45,2.55,.06,.66,.03);
   for(let j=0;j<3;j++){
     const a=(j-1)*1.82,monitor=group(g,a,0,-.44+Math.abs(a)*.12,-a*.119);
     box(monitor,graphite,0,2.51,-.072,.1,.79,.12);
     box(monitor,black,0,3.13,0,1.85,1.24,.119,.05);
     card(monitor,0,3.13,.067,1.743,1.117,(c,w,h)=>{
       c.fillStyle='#0b1b2f';c.fillRect(0,0,w,h);
       c.font='bold 28px monospace';c.fillStyle='#c2e2fa';c.fillText(name+'  /  0'+(j+1),31,51);
       for(let b=0;b<5;b++){
         const t=76+b*31;
         c.fillStyle='#193955';c.fillRect(31,t,w-62,19);
         c.fillStyle=(j+b)%3?'#76e7de':'#f5ac7b';c.fillRect(31,t,(w-62)*(.21+random()*.77),19)
       }
     },384)
   }
   for(let i=0;i<10;i++)box(g,i===9?orange:steel,-2.43+i*.153,2.151,.49,.12,.08,.26);
   sign(g,0,1.58,.94,3.82,.669,name,null);
   const co=Math.abs(cos(yaw)),si=Math.abs(sin(yaw));
   const a=co*2.9+si*.98,b=si*2.9+co*.98;
   block(x-a,z-b,x+a,z+b)
 }
 consoleDesk(15.94,8.2,-PI/2,'blueprint','BLUEPRINT');
 consoleDesk(-16.63,14.54,PI,'server','SERVICE');
 consoleDesk(-5.86,-13.46,.33,'server','TRAFFIC');
 consoleDesk(5.86,-13.46,-.33,'server','LATENCY');
 // A suspended oscilloscope mural terminates the view through the observation office.
 const glassWall=tag(group(right,8,4.5,.46),'blueprint');
 fixture(glassWall,steel,0,0,0,9.13,4.73,.12);
 card(glassWall,0,0,.067,8.91,4.54,(c,w,h)=>{
   c.fillStyle='#101d30';c.fillRect(0,0,w,h);
   c.fillStyle='#6a8ca0';c.font='20px monospace';c.fillText('STILLROOM   /   OBSERVATION     +     01',43,58);
   for(let i=0;i<36;i++){
     c.lineWidth=1.36;c.strokeStyle=i%6?'#5fc7e6ac':'#fac392';
     c.beginPath();
     for(let x=0;x<=w;x+=3)c.lineTo(x,h*.41+i*4+sin(x*.015+i*.116)*h*.28*cos(x*.009-.987));
     c.stroke()
   }
 },980);
 const status=tag(group(north,0,0,.57),'server');
 for(let dir of [-1,1]){
   const dashboard=group(status,dir*6.23,4.12,0);
   fixture(dashboard,steel,0,0,0,6.52,4.46,.208);
   card(dashboard,0,0,.113,6.37,4.31,(c,w,h)=>{
     c.fillStyle='#07172b';c.fillRect(0,0,w,h);
     c.font='bold 48px monospace';c.fillStyle='#afdffa';c.fillText(dir===1?'02  /  FLOW':'01  /  NODES',48,75);
     c.strokeStyle='#22455e';c.lineWidth=1;
     for(let j=0;j<13;j++){c.beginPath();c.moveTo(48,106+j*30);c.lineTo(w-48,106+j*30);c.stroke()}
     for(let a=0;a<3;a++){
       c.strokeStyle=['#86e4fe','#e8a678','#51bec7'][a];c.lineWidth=4;c.beginPath();
       for(let j=0;j<=100;j++){
         const x=48+(w-96)*j/100;
         c.lineTo(x,185+a*112+31*sin(dir*j*.23+a*6.5)+24*sin(.1*j+a)+27*random());
       }
       c.stroke()
     }
   },768)
 }
 for(let d of [-1,1]){
   sign(status,6.32*d,6.97,0,6.55,1.28,d===-1?'Operations':'Telemetry','B2     /     SIMULATION','#a5eff5');
   for(let i=0;i<8;i++)fixture(status,d<0?ice:orange,d*(3.44+.79*i),.44,0,.674,.027,.04);
 }
 const orb=tag(group(root,0,6.04,-6.69),'server');
 const wire=new T.MeshBasicMaterial({color:0x54bedf,wireframe:true,transparent:true,opacity:.52});
 const core=new T.MeshBasicMaterial({color:0x2eb2d2,transparent:true,opacity:.28});
 mesh(orb,core,0,0,0,new T.IcosahedronGeometry(1.677,2));
 const earth=moving(orb,0,0,0,(o,t)=>{o.rotation.y=.125*t;o.rotation.z=.24});
 mesh(earth,wire,0,0,0,new T.IcosahedronGeometry(1.69,2));
 for(let j=0;j<4;j++){
   const orbit=group(earth,0,0,0,1.18*j);orbit.rotation.z=-.9+j*.61;
   hoop(orbit,j%2?ice:sky,0,0,0,1.927+.066*j,.014,true);
   ball(orbit,j%2?orange:pearl,1.927+.066*j,0,0,.086)
 }
 for(let j=0;j<8;j++){
   const a=j*TAU/8;
   ball(earth,j%4?pearl:orange,1.672*cos(a),.14*sin(a*4.5),1.672*sin(a),.047)
 }
 glow(orb,0,0,0,0x369bff,4.32,.41);
 // Batch the blinking status lights. A single draw call handles all panels.
 root.updateWorldMatrix(true,true);
 const cells=new T.InstancedMesh(new T.BoxGeometry(.055,.056,.025),ice,pulse.length),pose=new T.Object3D();
 cells.userData.pass=true;cells.userData.live=true;root.add(cells);
 pulse.forEach(([p,x,y,z],i)=>{
  pose.position.set(x,y,z).applyMatrix4(p.matrix);
  pose.rotation.copy(p.rotation);pose.updateMatrix();cells.setMatrixAt(i,pose.matrix);
 });
 let last=-1;
 k.updated.push(t=>{
  const step=Math.floor(t*5);if(last===step)return;last=step;
  for(let i=0;i<pulse.length;i++)cells.setColorAt(i,new T.Color(sin(i*1.573+step*.273)>.38?0x143743:0xc8ffff));
  cells.instanceColor.needsUpdate=true
 });
 const terminal=tag(group(root,0,0,-16.81),'server');
 box(terminal,graphite,0,3.81,0,5.08,4.51,.22,.09);
 box(terminal,black,0,3.81,.16,4.87,4.28,.12);
 card(terminal,0,3.81,.23,4.71,4.12,(c,w,h)=>{
  c.fillStyle='#09131f';c.fillRect(0,0,w,h);c.fillStyle='#91e5f3';c.font='32px monospace';c.fillText('STILLROOM    /    B2',46,72);
  c.strokeStyle='#18445d';c.lineWidth=1;
  for(let r of [91,168,192,232]){c.beginPath();c.arc(w*.5,h*.49,r,0,TAU);c.stroke()}
  const pts=[[0,-174],[160,0],[-160,0],[0,174],[0,0]];
  c.translate(w*.5,h*.49);
  for(let a of pts)for(let b of pts){
   c.strokeStyle='#387e89';c.lineWidth=2;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  for(let [x,y] of pts){
   c.fillStyle='#11384d';c.strokeStyle='#78f3ff';c.lineWidth=4;c.beginPath();c.arc(x,y,34,0,TAU);c.fill();c.stroke();
   for(let i=-1;i<=1;i++){c.fillStyle='#78cde0';c.fillRect(x-17,y+i*10-3,34,6)}
  }
  c.textAlign='center';c.font='26px monospace';c.fillStyle='#82cad4';c.fillText('NETWORK SIMULATOR',0,h*.432)
 },768);
 box(terminal,graphite,0,.89,.74,4.03,1.776,1.23);
 box(terminal,steel,0,1.885,.84,4.31,.22,1.54,.055);
 box(terminal,black,-.46,2.04,1.08,2.35,.075,.7,.03);
 for(let j=0;j<5;j++)for(let i=0;i<15;i++)box(terminal,i===14?ice:steel,-1.527+.15*i,2.1,.828+j*.125,.134,.052,.114);
 for(let j=0;j<3;j++)cyl(terminal,[ice,pink,gold][j],.963+j*.345,2.084,1.15,.106,.106,.212,10);

 block(-2.24,-17,2.24,-15.14);
 light(0,4.5,-11.75,0x54c7fc,43,14);light(0,5.1,5.12,0x67c4ff,37,18);
}
