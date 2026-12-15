import {floorKit} from './floors.js';
import {workstation,memoryPanel,bedstead,pool} from './upperObjects.js';
const pi=Math.PI,tau=pi*2,{sin,cos}=Math;

export function upper(level,kit){
 const k=floorKit(level,kit),{root,T,block,box,cyl,rod,group,tag,shadow,glow,mesh,hoop,light,ball,library,sign,plant,lowSeat,card,canvasMap,mat,oak,walnut,ink,brass,black,gold,pearl,ice,random,fixture,updated}=k;
 const lab=level===2,trim=lab?ink:walnut,ivory=0xe4ccb0,teal=0x204852,plaster=lab?0xbec6c0:0xe0b68e;
 const glass=mat(0xaaddfa,{transparent:true,opacity:.108,roughness:.08,depthWrite:false});
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const pen=lab?ice:gold;
 function walls(x,z,yaw=0){return group(root,x,0,z,yaw)}
 function pane(p,x,y,z,w,h){
  const o=fixture(p,glass,x,y,z,w,h,.026);
  o.userData.pass=true;
 }
 function bay(p,x,w,n,sill=.3){
  fixture(p,trim,x,sill/2,0,w,sill,.19);
  fixture(p,trim,x,8.05,0,w,.9,.22);
  for(let i=0;i<=n;i++)fixture(p,trim,x-w*.5+w*i/n,3.88,0,.096,7.73,.155);
  for(const y of [sill,6.47,7.65])fixture(p,trim,x,y,.016,w,.095,.179);
  fixture(p,brass,x,sill,.139,w,.044,.093);
  pane(p,x,3.9,-.1,w,7.46);
 }
 function panel(p,x,w,m,slat=false){
  fixture(p,m,x,4.25,0,w,8.5,.218);
  fixture(p,trim,x,.23,.14,w,.45,.091);
  if(slat)for(let j=.15;j<w;j+=.31)fixture(p,m,x-w*.5+j,4.34,.146,.11,8.31,.098);
  for(const y of [.44,8.03])fixture(p,brass,x,y,.205,w,.038,.041);
 }
 function divider(x,z,w,side=false,m=null){
  const p=walls(x,z,side?pi/2:0),a=side?.16:w*.5,b=side?w*.5:.16;
  block(x-a,z-b,x+a,z+b);
  if(m)panel(p,0,w,m,m===oak||m===walnut);else{
   bay(p,0,w,Math.max(2,Math.round(w/2.9)),.19);
   for(let y of [2.35,2.45,2.55])fixture(p,brass,0,y,-.139,w,.019,.025);
  }
  return p;
 }
 function pot(x,z,s=1.8,m=ivory){
  plant(root,x,0,z,s,m);block(x-s*.37,z-s*.37,x+s*.37,z+s*.37);
 }
 function lamp(x,z,y,r=1){
  const p=tag(group(root,x,y,z),'light');
  rod(p,trim,[0,0,0],[0,8.5-y,0],.026);
  cyl(p,brass,0,.24*r,0,.079*r,.093*r,r*.6);
  ball(p,pearl,0,-.08*r,0,.27*r,.4*r,.27*r);
  hoop(p,brass,0,0,0,.295*r,.019,true);
  glow(p,0,-.12*r,.03,0xffba76,1.96*r,.46);
 }
 function rung(x,z,y,len=4){
  const p=tag(group(root,x,y,z),'light');
  for(const i of [-1,1])rod(p,ink,[len*.4*i,0,0],[len*.4*i,8.52-y,0],.022);
  box(p,trim,0,0,0,len,.18,.24,.034);
  box(p,pearl,0,-.086,0,len-.12,.063,.206,.026);
 }
 function seat(x,z,angle,id,color=teal,size=.84){
  const p=group(root,x,0,z,angle);p.scale.setScalar(size);lowSeat(p,0,0,0,id,color);
  block(x-size,z-size,x+size,z+size);
 }
 function desk(x,z,w,d,id,h=1.76){
  const p=tag(group(root,x,0,z),id);
  box(p,oak,0,h-.084,0,w,.168,d,.056);
  box(p,brass,0,h-.182,0,w-.14,.048,d-.12);
  for(let i of [-1,1]){
   box(p,trim,i*w*.398,h*.47,0,.25,h*.94,d*.82,.051);
   box(p,trim,i*w*.398,.055,0,.58,.11,d*.93,.044)
  }
  block(x-w/2,z-d/2,x+w/2,z+d/2);
  shadow(p,0,.007,0,w*1.51,d*1.67,.72);return p;
 }
 function rug(x,z,w,d,hue){
  const p=card(root,x,.019,z,w,d,(c,W,H)=>{
   c.fillStyle=hue;c.fillRect(0,0,W,H);
   for(let i=0;i<6;i++){
    c.strokeStyle=i===1?'#eac48490':'#f6ddc533';c.lineWidth=i===1?2:.8;
    c.strokeRect(5+i*3,5+i*3,W-10-i*6,H-10-i*6);
   }
   for(let j=0;j<H;j+=2){c.fillStyle=j%3?'#ffffff08':'#0507120d';c.fillRect(0,j,W,1)}
   if(d>15)for(let j=0;j<7;j++){
    c.save();c.translate(W*.5,H*(j+.5)/7);c.rotate(pi/4);
    for(let i=0;i<5;i++){const b=W*(.17-i*.026);c.strokeStyle='#f9d2ab50';c.lineWidth=.91;c.strokeRect(-b/2,-b/2,b,b)}
    c.restore();
   }
  },d>15?256:512);
  p.rotation.x=-pi/2;p.userData.pass=true;
 }
 function books(p,x,y,z,n=3){
  for(let j=0;j<n;j++){
   const b=tag(group(p,x,y+j*.137+.068,z,j*.19-.05),'papers');
   box(b,[0x407272,0xb87847,0x753c34][j%3],0,0,0,1.1,.135,.73,.016);
   box(b,ivory,0,0,.012,1.09,.097,.73);
  }
 }
 function cabinet(x,z,w,side=false){
  const p=walls(x,z,side?pi/2:0);
  library(p,0,0,w,6,Math.ceil(w/3.6));
  box(p,oak,0,6.64,.47,w+.16,.16,1.19);
  box(p,walnut,0,7.42,.085,w+.15,1.5,.15);
  for(let j=.2;j<w;j+=.35)box(p,walnut,-w/2+j,7.42,.2,.18,1.5,.09);
  if(side)block(x,z-w/2,x+.98,z+w/2);else block(x-w/2,z,x+w/2,z+.98);
 }
 const floorMap=canvasMap(1920,1536,(c,w,h)=>{
  c.fillStyle='#291a1d';c.fillRect(0,0,w,h);
  for(let i=0;i<h;i+=24){
   for(let j=-Math.floor(210*random());j<w;){
    const width=Math.round(157+118*random()),v=Math.floor(19*random());
    c.fillStyle=lab?`rgb(${118+v},${91+v},${79+v})`:`rgb(${157+v},${103+v},${72+v})`;
    c.fillRect(j+.6,i+.4,width-.74,23.4);
    c.fillStyle='#ffedcb26';c.fillRect(j+1,i+1,width-2,.9);
    for(let b=0;b<27;b++){
     c.fillStyle=b%3?'#20131b0d':'#fffac912';
     c.fillRect(j+width*.34*random(),i+2+random()*20,width*(.15+.48*random()),random()+.24)
    }
    j+=width
   }
  }
  for(const [x,z,r,clr] of (lab?[[-11,-10,8,'#ffbf8d50'],[-6,4,8,'#f3ce9740'],[0,-12,7,'#8ce6ff52'],[12,0,12,'#cea66933'],[-11,11,6,'#f2be8144']]:[[0,-8,10,'#ffc69768'],[-11,-5,9,'#ffbc7051'],[8,-3,8,'#fea26941'],[1,8,7,'#fffac544']])) {
   const X=(x+19.3)*w/38.6,Y=(z+15.3)*h/30.6;
   const g=c.createRadialGradient(X,Y,0,X,Y,50*r);g.addColorStop(0,clr);g.addColorStop(1,clr.slice(0,7)+'00');c.fillStyle=g;c.fillRect(0,0,w,h)
  }
 });
 const floorMat=mat(0xffffff,{map:floorMap,roughness:.52});
 function slab(x,z,u,v){
  const w=u-x,d=v-z,cx=(x+u)/2,cz=(z+v)/2;
  const geo=new T.PlaneGeometry(w,d),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+19.3+w*uv.getX(i))/38.6,(15.3-v+d*uv.getY(i))/30.6);
  const plank=mesh(root,floorMat,cx,0,cz,geo);plank.rotation.x=-pi/2;plank.receiveShadow=true;
  fixture(root,walnut,cx,-.124,cz,w,.232,d);
 }
 if(lab){
  slab(-19.3,-15.3,15.5,-3);slab(-19.3,-3,-15,7);slab(-4,-3,15.5,7);
  slab(-19.3,7,15.5,15.3);slab(15.5,-15.3,19.3,5);
 }else slab(-19.3,-15.3,19.3,15.3);
 const rear=walls(0,15.32,pi),west=walls(-19.32,0,pi/2),east=walls(19.32,0,-pi/2);
 const north=lab?-15.32:-9.54;
 fixture(root,lab?0x515363:0xc09277,0,8.65,(north+15.32)/2,38.74,.3,15.32-north);
 for(const x of [-18.9,-15,-9.4,-4,4,9.4,15,18.9]){
  fixture(root,trim,x,8.33,(north+15.32)/2,.15,.31,15.32-north);
  if(Math.abs(x)<5)fixture(root,pen,x,8.159,(north+15.32)/2,.045,.03,15.32-north-.4)
 }
 for(const z of lab?[-14.9,-5,7,14.9]:[-9.4,4.5,14.9])fixture(root,trim,0,8.13,z,38.5,.23,.22);
 panel(rear,0,8.3,trim,true);
 bay(rear,11.75,15.2,5);bay(rear,-11.75,15.2,5);
 memoryPanel(k,rear,level);
 for(const s of [-1,1]){
  pot(s*3.38,14.28,1.54);
  lamp(s*3.29,14.04,5.78,1.3);
 }
 function rail(x,z,len,yaw=0){
  const p=walls(x,z,yaw);
  box(p,trim,0,.12,0,len,.24,.14);
  box(p,oak,0,2.12,0,len,.14,.19,.043);
  box(p,pen,0,2.045,.064,len,.026,.035);
  const n=Math.ceil(len/2.6);
  for(let j=0;j<=n;j++)box(p,brass,-len*.5+j*len/n,1.08,0,.062,2.06,.065);
  pane(p,0,1.09,0,len,1.96);
 }
 function circular(x,y,z,size){
  const p=tag(group(root,x,y,z),'light');
  for(let j=0;j<3;j++){
   const a=tau*j/3;
   rod(p,trim,[size*cos(a),0,size*sin(a)],[.22*size*cos(a),8.5-y,.22*size*sin(a)],.021);
  }
  hoop(p,brass,0,.042,0,size,.073,true);hoop(p,pearl,0,-.044,0,size,.05,true);
 }
 function bench(x,z,n,id='radio',facing=0){
  const p=tag(walls(x,z,facing),id);
  const cover=lab?0x2b515e:0x9e6142;
  box(p,trim,0,.34,0,n*1.68,.57,1.85,.129);
  for(let j=0;j<n;j++){
   const off=(j-(n-1)/2)*1.68;
   box(p,cover,off,.778,.087,1.677,.4,1.73,.145);
   box(p,cover,off,1.31,-.68,1.67,1.71,.58,.22).rotation.x=-.12;
   if(j===0||j===n-1)box(p,j?ivory:0xd29864,off,1.47,-.27,1.12,1.02,.45,.207).rotation.set(-.27,.065,j?.23:-.24)
  }
  for(let s of [-1,1])box(p,cover,s*(n*.84+.08),.91,0,.31,1.65,1.87,.137);
  shadow(p,0,.007,0,n*2.44,3.3,.88);
  const long=n*.84+.23,a=Math.abs(sin(facing))>.5?1:long,b=a===1?long:1;
  block(x-a,z-b,x+a,z+b);
 }
 function blueprint(x,y,z,w,h,yaw=0){
  const p=tag(group(root,x,y,z,yaw),'blueprint');
  box(p,walnut,0,0,0,w+.22,h+.22,.18,.048);
  card(p,0,0,.1,w,h,(c,W,H)=>{
   c.fillStyle='#183644';c.fillRect(0,0,W,H);c.fillStyle='#d6ddd5';c.font='34px Georgia';c.fillText('Distributed systems',34,54);
   c.fillStyle='#8ad6c6';c.font='16px monospace';c.fillText('STILLROOM   /   SERVICE TOPOLOGY',34,82);
   for(let i=0;i<6;i++){
    const xx=W*[.13,.39,.65,.65,.88,.88][i],yy=H*[.57,.57,.39,.75,.39,.75][i];
    c.strokeStyle=i===1?'#e7ca89':'#79cec5';c.lineWidth=2;c.strokeRect(xx-.09*W,yy-26,.18*W,52);
    c.textAlign='center';c.fillText(['Client','Gateway','API','Worker','Store','Cache'][i],xx,yy+6);
    if(i<4){
     c.beginPath();c.moveTo(xx+.09*W,yy);
     if(i===1){c.lineTo(W*.52,yy);c.lineTo(W*.52,H*.39);c.lineTo(W*.56,H*.39);c.moveTo(W*.52,yy);c.lineTo(W*.52,H*.75);c.lineTo(W*.56,H*.75)}
     else c.lineTo(xx+W*(i?.14:.17),yy);
     c.stroke()
    }
   }
  },768);
  box(p,brass,0,-h/2-.04,.174,w,.08,.38);
 }
 if(lab){
  const front=walls(0,-15.32);
  bay(front,0,38.6,12,.63);
  panel(west,10.2,10.2,teal);bay(west,-1.5,13.2,4);panel(west,-11.7,7.2,walnut,true);
  bay(east,10,10.6,3);panel(east,-5.3,20,teal,true);
  block(-15.08,-3.09,-3.91,7.09);
  for(const z of [-3,7])rail(-9.5,z,11);
  for(const x of [-15,-4])rail(x,2,10,pi/2);
  for(const [y,size] of [[6.3,3.28],[4.6,2.36],[2.95,1.47]])circular(-9.5,y,2,size);
  for(let j=0;j<16;j++){
   const a=j*2.4,r=1.1+1.86*random();
   lamp(-9.5+cos(a)*r,2+sin(a)*r,random()*4.2+1.05,.48+random()*.46)
  }
  for(let i of [-1,1]){
   for(const z of [-5,7])fixture(root,trim,4*i,4.2,z,.27,8.42,.27);
   fixture(root,brass,2.95*i,.008,0,.036,.015,22);
   pot(i*5.01,-13.44,2.1,teal);
  }
  const studio=group(root,0,0,-13.49);studio.scale.setScalar(.8);workstation({...k,root:studio});
  block(-4.38,-14.59,4.38,-12.39);block(-2.28,-12.09,-.65,-10.49);
  rug(0,-11.61,9.94,6.13,'#354754');light(0,4.86,-10.8,0x99d7ff,18,11);
  // Glass conference room along the north-west window.
  divider(-13.8,-5.29,10.8);divider(-5.76,-11.72,7.12,true);
  blueprint(-19.02,3.89,-10.61,6.6,3.49,pi/2);
  const conference=desk(-12.06,-10.29,7.52,2.8,'blueprint');
  for(let s of [-1,1])for(let j=-1;j<=1;j++){
   seat(-12.06+j*2.31,-10.29+s*2.35,s<0?0:pi,'blueprint',0x685644,.8);
   box(conference,ivory,j*2.31,1.782,s*.79,1.16,.025,.79);
   cyl(conference,brass,j*2.31+.75,1.92,s*.64,.124,.122,.32)
  }
  plant(conference,0,1.76,0,.81);rung(-12.06,-10.29,5.61,6.46);
  pot(-17.82,-6.48);light(-12.1,4.68,-10.3,0xffd9a9,13,9);
  // Instrument lab, with miniature server modules and a working link to the simulator.
  divider(14,-4.67,10.5);divider(5.92,-12.72,5.1,true);
  for(let i=0;i<3;i++){
   const a=tag(group(root,17.98,0,-12.8+i*2.52,-pi/2),'server');
   box(a,ink,0,2.59,0,2.33,5.18,1.42,.04);
   for(let j=0;j<10;j++){
    box(a,black,0,.42+j*.46,.74,2.13,.4,.138);
    for(let l=0;l<9;l++)box(a,l===8?(j%3?ice:gold):teal,-.89+l*.215,.42+j*.46,.82,.114,.069,.023)
   }
  }
  block(17.17,-14,18.8,-6.61);
  const circuit=desk(11.76,-10.76,7.21,2.91,'server');
  for(let s of [-1,1]){
   let x=s*1.8;
   box(circuit,0xa5b3af,x,2.55,-.4,2.51,1.58,1.45,.1);
   card(circuit,x-.31,2.55,.34,1.61,1.23,(c,W,H)=>{
    c.fillStyle='#102834';c.fillRect(0,0,W,H);c.strokeStyle='#25485d';c.lineWidth=2;
    for(let i=0;i<16;i++){c.beginPath();c.moveTo(i*22,0);c.lineTo(i*22,H);c.moveTo(0,i*22);c.lineTo(W,i*22);c.stroke()}
    c.lineWidth=3;c.strokeStyle=s===1?'#9eebbf':'#ffca69';c.beginPath();
    for(let i=0;i<W;i++)c.lineTo(i,H*(.5+.27*sin(.1*i+s)*cos(i*.03)));c.stroke();
   },320);
   for(let i=0;i<3;i++)cyl(circuit,ink,x+.82,2.08+i*.45,.395,.125,.125,.187).rotation.x=pi/2;
   box(circuit,0x2d786f,x,1.807,.94,1.91,.094,.76);
   for(let i=0;i<7;i++)box(circuit,black,x-.76+i*.25,1.914,.94,.15,.135,.37);
   seat(11.76+x,-8.33,pi,'server',0x315765,.81);
  }
  rung(11.7,-10.8,5.31,6.57);light(11.8,4.4,-10,0x90f2ff,13,9);
  // Open studio with a diagram wall and a reading area.
  blueprint(18.99,3.69,.24,7,3.72,-pi/2);
  seat(12.13,-1.31,1.03,'blueprint');seat(12.13,2.42,2.18,'blueprint');
  const plinth=desk(14.87,.61,2.76,1.81,'blueprint',1.03);books(plinth,.32,1.034,0);
  rug(13.21,.45,9.46,7.74,'#2b4a50');circular(13.25,5.84,.53,2.27);
  cabinet(-18.81,11.23,7.03,true);
  bench(-12.69,13.67,3,'library',pi);const table=desk(-12.74,10.71,4.48,1.82,'papers',1.03);
  books(table,-.73,1.03,.07);plant(table,1.23,1.03,0,.74,ivory,true);
  for(let i=0;i<3;i++)lamp(-15.34+i*.71,10.86,4.92+i*.66,1.36);
  const paper=desk(9.71,13.39,6.44,2.32,'papers');
  plant(paper,2.51,1.76,0,1.11);books(paper,-2.15,1.76,.11,4);
  seat(9.6,11.08,0,'papers');rung(9.7,13.39,5.37,4.17);
  for(let s of [-1,1])for(let j=0;j<4;j++)box(root,pen,s*2.95,.019,-5+j*4,.065,.016,.31);
  const tags=[[-14,-5.09,'Meeting','01     /     BLUEPRINT'],[14.5,-4.49,'Systems','02     /     HARDWARE']];
  for(const [x,z,label,caption] of tags){
   const plate=tag(group(root,x,4.34,z),x<0?'blueprint':'server');
   box(plate,brass,0,0,0,2.72,1.04,.05);
   sign(plate,0,0,.03,2.68,1.01,label,caption,'#e8e6cf');
  }
  for(let i=0;i<3;i++)lamp(4.71+i*.58,1.46,5.57+sin(i*3.89)*.55,1.21);
  pot(5.1,1.42,2.34,0x214953);
  pot(-16.48,8.3,1.94,0xae8259);
  pot(16.13,-3.27,2.06,0xbdab88);
  for(let i=0;i<3;i++)rung(0,-6+i*7.05,7.25,3.6);
 }else{
  rug(0,2.18,3.78,19.45,'#704c3a');
  for(const s of [-1,1]){
   const x=s*3.66;
   for(const z of [-8.67,4.89]){
    const b=tag(group(root,x,0,z),'light');
    box(b,oak,0,.084,0,.73,.16,.73);
    box(b,gold,0,.708,0,.57,1.16,.57);
    box(b,trim,0,1.34,0,.69,.096,.69);
    box(b,gold,0,1.394,0,.57,.025,.57);
    for(let a of [-1,1])for(let d of [-1,1])box(b,trim,a*.296,.73,d*.296,.048,1.21,.048);
    for(let j=0;j<6;j++)box(b,trim,0,.22+j*.193,0,.6,.013,.6);
    glow(b,0,.88,.3,0xff9955,2.97,.38);shadow(b,0,.01,0,2.07,1.98,.61);
    block(x-.35,z-.35,x+.35,z+.35)
   }
  }
  pot(-5.51,7.01,1.89,0xb48562);
  for(let s of [-1,1]){
   const p=tag(group(root,-18.3,0,10.72+s*3.99,pi/2),'radio');
   box(p,ink,0,1.37,0,.9,2.74,.81,.093);
   for(const y of [.61,1.43,2.24]){
    cyl(p,brass,0,y,.417,.34,.34,.04).rotation.x=pi/2;
    cyl(p,black,0,y,.441,.304,.304,.044).rotation.x=pi/2;
    ball(p,ink,0,y,.49,.145,.145,.074)
   }
   block(-18.86,10.72+s*3.99-.45,-17.74,10.72+s*3.99+.45);
  }
  for(let j=0;j<3;j++){
   const p=tag(group(root,12.991,3.85,-6.78+j*1.82,-pi/2),'album');
   box(p,brass,0,0,0,1.64,3.16,.064,.02);
   card(p,0,0,.037,1.55,3.07,(c,W,H)=>{
    c.fillStyle='#d7c3a5';c.fillRect(0,0,W,H);
    const M=W*.058;
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,['#5c787b','#445366','#a67466'][j]);g.addColorStop(.52,'#f6c696');g.addColorStop(1,'#c56c45');
    c.fillStyle=g;c.fillRect(M,M,W-2*M,H-2*M);
    c.save();c.beginPath();c.rect(M,M,W-2*M,H-2*M);c.clip();
    c.fillStyle='#fff6ce';c.beginPath();c.arc(W*[.35,.63,.49][j],H*.31,W*.12,0,tau);c.fill();
    for(let i=0;i<5;i++){
     c.fillStyle=['#977563','#83544b','#556160','#334146','#233138'][i];c.beginPath();c.moveTo(0,H);
     for(let t=0;t<=W;t++)c.lineTo(t,(.49+i*.093+sin(t*.019+i+j*2)*.073+cos(t*.08+i)*.008)*H);
     c.lineTo(W,H);c.fill();
    }
    c.restore();
   },256)
  }
  // Long reading veranda with an unobstructed view from the entrance.
  rail(0,-15.2,38.5);for(let x of [-19.2,19.2])rail(x,-12.4,5.8,pi/2);
  const facade=walls(0,-9.55);
  bay(facade,-8.15,10.14,3);block(-13.2,-9.7,-3.08,-9.4);
  divider(11.16,-9.55,16.26,false,plaster);
  panel(west,-2.85,24.93,walnut);bay(east,7.61,15.42,4);bay(east,-4.78,9.25,3,1.73);
  divider(-18,-9.55,2.63,false,oak);
  for(let j=0;j<31;j++)fixture(root,j%2?oak:walnut,0,.032,-9.63-j*.184,38.51,.06,.179);
  for(let i of [-1,1]){
   bench(i*9.23,-10.76,3,'library',pi);
   const t=desk(i*9.12,-13.36,3.3,1.53,'papers',.99);books(t,.58,.99,.02);
   for(let j=0;j<4;j++)pot(i*(13.89+j*1.45),-14.41,1.4+.5*random(),0xbc8559);
   pot(i*3.26,-12.05,2.06,0xd4a56f);
   for(let j=0;j<5;j++)lamp(i*3.69,-8.4+j*4.54,5.84+(j%2)*.43,1.14);
   box(root,walnut,i*3.16,4.22,-9.41,.27,8.44,.36);
  }
  // Double-height library and rolling ladder.
  cabinet(-18.91,-1.88,14.44,true);divider(-12.01,5.98,14.53,false,walnut);
  const southwest=walls(-13.71,5.69,pi);
  library(southwest,0,0,8.26,6,3);block(-17.82,4.72,-9.5,5.79);
  rod(root,brass,[-17.73,6.12,-8.93],[-17.73,6.12,5.12],.047);
  for(let s of [-1,1])rod(root,oak,[-16.66,.1,.82*s],[-17.72,6.35,.82*s],.065);
  for(let j=0;j<10;j++)rod(root,oak,[-16.69-.108*j,.34+j*.598,-.82],[-16.69-.108*j,.34+j*.598,.82],.068);
  block(-17.97,-.92,-16.56,.92);
  const table=desk(-11.59,-2.18,4.85,2.49,'papers');
  books(table,-1.35,1.76,-.38,5);plant(table,1.71,1.76,-.36,.72,ivory);
  for(let s of [-1,1])seat(-11.59,-2.18+s*2.38,s<0?0:pi,'library',0x47665a);
  rug(-11.59,-2.18,8.75,8.69,'#7a4938');circular(-11.59,5.82,-2.18,2.37);
  light(-11.56,4.2,-2.1,0xffcb8e,17,10);
  // A sleeping suite and an enclosed, separately accessible bath.
  divider(4.25,-5.42,8.2,true,oak);
  divider(13.16,-5.64,7.69,true,plaster);
  divider(11.43,3.71,15.67,false,oak);
  const bed=walls(8.73,-9.26);bed.scale.setScalar(.78);bedstead({...k,root:bed});
  block(6.31,-9.42,11.14,-3.6);block(5.1,-9.42,12.28,-7.41);
  for(let s of [-1,1])rod(bed,trim,[3.62*s,7.24,1],[3.62*s,10.92,1],.021);
  light(8.85,4.45,-5.46,0xffc684,13,9);
  const bath=walls(16.24,-9.22);pool({...k,root:bath});block(14.96,-8.98,18.21,-2.98);
  light(16.16,4.4,-5.04,0x8ecdc5,11,8);
  // Wardrobe and media lounge are on opposite sides of the landing.
  const dresser=tag(walls(9.62,3.94),'capsule');
  block(4.99,3.75,14.25,5.4);
  for(let j=0;j<5;j++){
   const x=(j-2)*1.8;
 if(j===0||j===2){
  box(dresser,walnut,x,3.31,.1,1.79,6.62,.2);
  for(let u of [-.848,.848])box(dresser,walnut,x+u,3.31,.61,.085,6.62,1.18);
  for(let y of [1.16,5.42,6.56])box(dresser,oak,x,y,.6,1.72,.113,1.18);
  box(dresser,walnut,x,.58,.65,1.65,1.14,.98);
  box(dresser,brass,x,.66,1.149,.664,.085,.1);
  box(dresser,gold,x,5.342,1.077,1.58,.046,.062);
  rod(dresser,brass,[x-.88,4.99,.69],[x+.88,4.99,.69],.045);
  for(let l=0;l<5;l++){
   const jacket=group(dresser,x-.59+l*.291,4.964,.69,pi/2+.29);
   hoop(jacket,brass,0,-.03,0,.116,.019);
   for(let s of [-1,1])rod(jacket,oak,[0,-.14,0],[.43*s,-.41,0],.045);
   box(jacket,[0xd19c75,0xdbd9c4,0x6c837d,0x4e5b59,0x465669][(l+j)%5],0,-1.69,.02,.917,2.76,.219,.1);
  }
  for(let l=0;l<3;l++)box(dresser,[0x524538,0xcaa27e,0xeed7b7][l],x,5.58+l*.237,.67,1.19,.242,.819,.069);
  continue
 }
   box(dresser,walnut,x,3.31,.58,1.79,6.62,1.16);
   box(dresser,j%2?oak:0x9b6850,x,3.34,1.19,1.71,6.39,.12,.034);
   box(dresser,brass,x+.57,3.16,1.29,.037,1.72,.082);
  }
  bench(9.11,8.4,2,'capsule');rung(9.72,7.21,5.71,4.16);
  const screen=tag(group(root,-18.94,3.89,10.72,pi/2),'radio');
  box(screen,ink,0,0,0,7.57,4.45,.21);
  card(screen,0,0,.12,7.31,4.22,(c,W,H)=>{
   const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#192342');g.addColorStop(.6,'#b57c84');g.addColorStop(1,'#fac683');c.fillStyle=g;c.fillRect(0,0,W,H);
   c.fillStyle='#ffedbd';c.beginPath();c.arc(.69*W,.52*H,.13*H,0,tau);c.fill();
   for(let j=0;j<7;j++){c.fillStyle=['#9d666b','#704f63','#503f58','#3a3750','#302b48','#172138','#151729'][j];c.beginPath();c.moveTo(0,H);for(let a=0;a<=W;a++)c.lineTo(a,H*(.591+.059*j+.09*sin(j+a*.014)+.027*cos(3*j+a*.061)));c.lineTo(W,H);c.fill()}
   c.fillStyle='#ffedcf';c.font='32px Georgia';c.fillText('Stillroom FM',51,72)
  },768);
  bench(-9.3,10.76,3,'radio',-pi/2);rug(-12.3,10.66,10.36,7.52,'#543738');
  const t=desk(-13.31,10.53,2,3.81,'album',1.05);books(t,0,1.05,-.81);
  for(let i of [-1,1])lamp(-8,10.76+i*3.52,4.56,1.47);
  light(-16.52,3.33,10.81,0xff9873,13,8);
 }
 return (t,s)=>{for(const tick of updated)tick(motion.matches?0:t,s)};
}
