import {archiveWall} from './archivewall.js';
const PI=Math.PI,TAU=2*PI,{cos,sin}=Math;

// Local prop assemblies, separate from the floor boundaries and partitions.
export function workstation(k){
 const {root,box,cyl,ball,rod,group,shadow,tag,brass,oak,walnut,ink,black,pearl,ice,pink,card,sign,lowSeat,random}=k;
 const cyan=0x285264,leather=0x5a3b33;
// A free-standing workstation, with a split keyboard and twin reference panels.
 const table=tag(group(root),'desktop');
 shadow(table,0,.01,.36,14,5.28,.78);
 for(let x of [-4.81,4.81]){
  box(table,ink,x,.12,0,.74,.19,2.27,.065);
  box(table,cyan,x,1.28,0,.56,2.44,.72,.032);
  box(table,brass,x,1.51,.37,.17,1.72,.025);
 }
 box(table,walnut,0,2.43,0,10.55,.25,2.59,.06);
 box(table,oak,0,2.59,0,10.89,.2,2.61,.055);
 box(table,ice,0,2.45,1.305,10.32,.027,.029);
 box(table,ink,0,2.7,.65,5.6,.035,1.16,.017);
 function display(p,x,y,z,width,height,yaw,id,index){
  const g=tag(group(p,x,y,z,yaw),id);
  box(g,black,0,0,0,width+.16,height+.18,.18,.077);
  box(g,brass,0,-height*.5-.068,.096,.36,.016,.012);
  card(g,0,0,.095,width,height,(c,W,H)=>{
   c.fillStyle='#0e1a27';c.fillRect(0,0,W,H);c.fillStyle='#1c3443';c.fillRect(0,0,W,34);
   c.font='14px monospace';c.fillStyle='#bbf5e7';c.fillText(['workspace  /  src  /  renderer.ts','01    Typesetting','02    Architecture'][index],54,23);
   for(let i=0;i<3;i++){c.fillStyle=['#f38767','#ffd383','#8be8c8'][i];c.beginPath();c.arc(12+i*14,16,3,0,7);c.fill()}
   if(!index){
    c.fillStyle='#142330';c.fillRect(0,36,W*.22,H-36);
    c.font='16px monospace';
    ['SCENE','  assets','  modules','    field.ts','    render.ts','    stars.ts','    graph.ts','  views','  tests','  index.html'].forEach((s,i)=>{
     c.fillStyle=i===4?'#97e1ff':'#91afa8';c.fillText(s,22,77+i*26)
    });
    c.fillStyle='#233945';c.fillRect(W*.22,112,W*.78,27);
    const code=['// Celestial coordinates','export function orbit(t: number) {','  const angle = t * speed;','  let x = Math.cos(angle) * radius;','  let z = Math.sin(angle) * radius;','  return new THREE.Vector3(x, 0, z);','}','','function update(scene, time) {','  for (const body of scene.orbits) {','    const next = orbit(time);','    body.position.copy(next);','  }','}'];
    code.forEach((s,i)=>{
     const y=79+i*26;c.fillStyle='#78929d';c.fillText(String(i+1).padStart(2,'0'),W*.245,y);
     c.fillStyle=['#8fad9f','#faaf90','#d7b8ff','#70dbdf','#70dbdf','#f9c980'][i%6];c.font='18px monospace';c.fillText(s,W*.305,y)
    });
    c.fillStyle='#275164';c.fillRect(0,H-32,W,32);c.fillStyle='#b8f9f4';c.font='14px monospace';c.fillText('main     •     TypeScript                                        UTF-8',18,H-12)
   }else if(index===1){
    c.fillStyle='#ffeac4';c.font='42px Georgia';c.fillText('Algorithms',42,122);
    for(let j=0;j<19;j++){
     c.fillStyle=j===8||j===13?'#b8f3dc':'#688da0';c.fillRect(44,184+24*j,(W-90)*(.33+random()*.66),j===8?10:5)
    }
   }else{
    c.strokeStyle='#325164';for(let i=0;i<28;i++){c.beginPath();c.moveTo(0,i*32+34);c.lineTo(W,i*32+34);c.stroke();c.beginPath();c.moveTo(i*32,34);c.lineTo(i*32,H);c.stroke()}
    c.translate(W*.5,H*.49);c.lineWidth=2;
    for(let j=0;j<20;j++){c.strokeStyle=j%5?'#78ced5':'#e1f9ed';c.beginPath();c.ellipse(0,j*12-100,124,88,j*.21,0,TAU);c.stroke()}
   }
  },index?384:1024);
  const base=id==='papers'?2.49:2.69;
  rod(g,ink,[0,-.21,-.14],[0,base-y,-.14],.095);
  box(g,ink,0,base+.045-y,0,1.41,.095,.64,.046)
 }
 display(table,0,4.27,-.58,4.84,2.29,0,'desktop',0);
 for(let s of [-1,1]){
  display(table,3.64*s,4.18,-.21,1.82,2.65,-s*.45,s<0?'typora':'blueprint',s<0?1:2);
  const keyboard=tag(group(table,.61*s,2.78,.7,s*.115),'typora');
  box(keyboard,black,0,0,0,1.2,.11,.75,.044);
  for(let j=0;j<5;j++)for(let i=0;i<8;i++)box(keyboard,i===0||j===4?cyan:i===7&&j===0?pink:0xcccec0,-.495+i*.142,.085,-.276+j*.139,.128,.073,.119);
  const speaker=tag(group(table,s*4.92,3.27,.2,-s*.3),'radio');
  box(speaker,ink,0,0,0,.75,1.15,.72,.059);
  for(let [y,r] of [[-.165,.26],[.326,.108]]){
   cyl(speaker,black,0,y,.373,r,r,.076).rotation.x=PI/2;
   ball(speaker,brass,0,y,.413,r*.45,r*.45,.06)
  }
 }
 ball(tag(group(table),'desktop'),0xb6c9c1,1.84,2.816,.72,.17,.11,.25);
 const timer=tag(group(table,-2.83,2.93,.705),'focus');
 box(timer,ink,0,0,0,1.1,.51,.362,.06);
 sign(timer,0,0,.186,1,.41,'25 : 00',null,'#97e5ce');
 cyl(tag(group(table),'focus'),0xb98d60,3,3.05,.76,.21,.21,.7);
 cyl(table,black,3,3.4,.76,.186,.186,.01);
 lowSeat(root,-1.85,2.79,-3.03,'desktop',leather);
 for(let i of [-2,2]){
  const track=tag(group(root,i,6.2,1.18),'light');
  for(let x of [-1.42,1.42])rod(track,ink,[x,0,0],[x,4.38,0],.019);
  box(track,ink,0,0,0,3.94,.18,.32,.049);
  box(track,pearl,0,-.105,0,3.81,.046,.249)
 }
}
export function memoryPanel(k,rear,level){
 const {box,group,tag,oak,walnut,brass,ice,pearl,gold,card}=k;
 if(level===2){
  const drafting=tag(group(rear,0,3.6,.23),'memories');
  box(drafting,oak,0,0,0,5.71,3.56,.141,.062);
  card(drafting,0,0,.079,5.52,3.37,(c,w,h)=>{
   c.fillStyle='#193b47';c.fillRect(0,0,w,h);
   for(let i=0;i<w;i+=23){c.fillStyle='#8cbdba26';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}
   c.fillStyle='#d7edee';c.font='24px monospace';c.fillText('03  /  Torus knot',36,54);
   c.font='19px monospace';c.fillText('x = (2 + cos 3t) cos 2t',36,h-101);c.fillText('y = (2 + cos 3t) sin 2t',36,h-71);c.fillText('z = sin 3t',36,h-41);
   c.translate(w*.67,h*.47);
   for(let i=0;i<14;i++){
    c.strokeStyle=i%6?'#94d7d1a6':'#ffe4bc';c.lineWidth=i%6?1:2;c.beginPath();
    for(let j=0;j<360;j++){
     const t=TAU*j/360,r=62*(2+cos(3*t))+.8*i;
     c.lineTo(r*cos(2*t),r*sin(2*t)*.78+41*sin(3*t)+i)
    }
    c.closePath();c.stroke()
   }
  },768);
  box(drafting,walnut,0,-1.76,.093,5.85,.13,.41);
  for(let i=0;i<3;i++)box(drafting,[gold,ice,pearl][i],1.15+.44*i,-1.668,.143,.376,.062,.066);
  archiveWall(k,rear,2,0,3.6,.37);

 }else{
  const print=tag(group(rear,0,3.6,.21),'memories');
  archiveWall(k,rear,3,0,3.6,.42);
  for(let i=0;i<3;i++){
   const x=(i-1)*1.68;
   box(print,brass,x,0,0,1.57,3.94,.18,.036);
   card(print,x,0,.1,1.48,3.85,(c,w,h)=>{
    c.translate(-w*i,0);
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#35415f');g.addColorStop(.68,'#f3ac83');g.addColorStop(1,'#8a756c');
    c.fillStyle=g;c.fillRect(0,0,w*3,h);
    c.fillStyle='#fff2d1';c.beginPath();c.arc(w*1.5,h*.31,w*.338,0,TAU);c.fill();
    for(let j=0;j<6;j++){
     c.fillStyle=['#9e6e68','#835457','#614754','#443f4d','#313547','#1f2634'][j];
     c.beginPath();c.moveTo(0,h);
     for(let a=0;a<=3*w;a++)c.lineTo(a,h*(.48+.073*j+.099*sin(j+a*.009)+.03*sin(a*.019+2*j)+.012*cos(a*.1+j)));
     c.lineTo(3*w,h);c.fill()
    }
   },256)
  }

 }
}
export function bedstead(k){
 const {T,root,box,cyl,ball,rod,group,shadow,glow,tag,mat,brass,oak,walnut,gold,pearl,fixture,card,pendant,plant,mesh,hoop,random}=k;
 const clay=0xb46950,plaster=0xffdeac,linen=0xf5dbb0,teal=0x49716d,stone=0xafb8ad;
 // Headboard with illuminated crescent.
 const g=tag(group(root),'bed');
 for(let side of [-1,1]){
  fixture(g,walnut,side*4.68,3.63,0,1.7,7.24,.16);
  for(let i=0;i<9;i++)fixture(g,oak,side*(3.87+i*.197),3.63,.14,.068,7.24,.142);
  const x=side*3.62;
  box(g,walnut,x,.86,1.15,1.51,1.7,1.55,.092);
  for(let j=0;j<2;j++){
   box(g,oak,x,.53+j*.75,1.916,1.32,.67,.13,.042);
   ball(g,brass,x,.61+j*.75,2.05,.072)
  }
  box(g,brass,x,1.704,1.15,1.54,.06,1.59,.027);
  if(side===1){
   const photo=tag(group(g,x,2.23,.96),'album');
   box(photo,brass,0,0,0,.91,1.12,.09,.04);
   card(photo,0,0,.055,.78,1,(c,W,H)=>{
    const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#425676');grad.addColorStop(1,'#ffb186');c.fillStyle=grad;c.fillRect(0,0,W,H);c.fillStyle='#ffebc0';c.beginPath();c.arc(.67*W,.34*H,.18*W,0,TAU);c.fill();
    for(let q=0;q<3;q++){c.fillStyle=['#995f50','#5a4959','#363142'][q];c.beginPath();c.moveTo(0,H);for(let i=0;i<=W;i++)c.lineTo(i,.61*H+q*.12*H+sin(q+i*.011)*.12*H);c.lineTo(W,H);c.fill()}
   },192);
  }else plant(g,x,1.73,1.16,.73,stone,true);
  pendant(g,x,4.24,1,1.35);
 }
 // Recessed sunburst mural.
 const disk=tag(group(g,0,4.63,.11),'memories');
 cyl(disk,walnut,0,0,0,1.81,1.81,.14,64).rotation.x=PI/2;
 hoop(disk,gold,0,0,.089,1.69,.024);
 for(let i=0;i<54;i++){
  const a=i*TAU/54;rod(disk,brass,[.95*cos(a),.95*sin(a),.09],[(i%3===0?1.57:1.37)*cos(a),(i%3===0?1.57:1.37)*sin(a),.09],.018,6)
 }
 cyl(disk,pearl,0,0,.13,.86,.86,.1,60).rotation.x=PI/2;
 cyl(disk,clay,.28,.21,.213,.77,.77,.085,60).rotation.x=PI/2;
 glow(disk,-.56,-.38,.28,0xffab55,2.57,.42);
 box(g,walnut,0,1.57,.43,5.94,3.15,.49,.17);
 for(let i=0;i<13;i++)box(g,teal,(i-6)*.433,1.91,.74,.434,2.29,.3,.126);
 box(g,walnut,0,.47,3.69,5.66,.84,6.68,.17);
 box(g,brass,0,.39,3.69,5.71,.055,6.76,.01);
 box(g,linen,0,1.13,3.78,5.48,.64,6.48,.3);
 shadow(g,0,.032,3.72,9.68,10.05,.82);
 for(let side of [-1,1]){
  const pillow=box(g,plaster,side*1.23,1.82,1.74,2.43,.81,1.69,.39);
  pillow.rotation.set(.36,side*.056,side*.057);
  box(g,side===1?0xc8784f:teal,side*1.23,1.81,2.52,1.76,.69,1.03,.32).rotation.x=.55
 }
 // A continuous quilt overhanging three sides of the bed.
 const duvet=new T.PlaneGeometry(1,1,62,68),positions=duvet.attributes.position;
 for(let i=0;i<positions.count;i++){
  const u=positions.getX(i)*6.92,v=.5-positions.getY(i),a=Math.max(0,Math.abs(u)-2.65),b=Math.max(0,v*5.21-4.18);
  const y=1.651+.04*sin(9*u+v*3.3)+.025*sin(18*u-v*5)+.037*sin(v*9)-Math.hypot(a,b)+.138*Math.exp(-(((v-.085)*30)**2));
  positions.setXYZ(i,u-Math.sign(u)*a*.81,y,2.97+5.21*v-.89*b+.045*sin(u*3));
 }
 duvet.computeVertexNormals();
 mesh(g,mat(0x759d8d,{side:T.DoubleSide}),0,0,0,duvet).castShadow=true;
 box(g,linen,0,1.818,3.31,5.65,.27,.52,.126);
 box(g,0xb66d4d,0,1.732,6.24,5.63,.165,1.18,.08);
 for(let side of [-1,1]){
  box(g,0xb66d4d,side*2.801,1.28,6.24,.129,1.01,1.18,.059);
  for(let i=0;i<15;i++)rod(g,linen,[side*2.814,.79,5.72+i*.073],[side*2.824,.65+random()*.1,5.72+i*.073],.015,5)
 }
 const rug=card(g,0,.019,5.77,8.88,5.34,(c,w,h)=>{
  c.fillStyle='#9a5744';c.fillRect(0,0,w,h);
  for(let j=0;j<5;j++){c.strokeStyle=j%2?'#fbbd80':'#613c39';c.lineWidth=3;c.strokeRect(6+j*5,6+j*5,w-12-j*10,h-12-j*10)}
  for(let a=0;a<8;a++)for(let b=0;b<4;b++){c.save();c.translate(58+a*56,54+b*64);c.rotate(PI/4);c.strokeRect(-16,-16,32,32);c.restore()}
 });
 rug.rotation.x=-PI/2;
}
export function pool(k){
 const {T,root,box,cyl,ball,rod,group,shadow,glow,tag,mat,brass,oak,pearl,ice,fixture,plant,moving,mesh,hoop,cable}=k;
 const clay=0xb46950,plaster=0xffdeac,linen=0xf5dbb0,teal=0x49716d,stone=0xafb8ad;
 // Travertine wet room. A slatted screen keeps the entrance open on the south.
 const bath=tag(group(root),'bath');
 box(bath,stone,0,.019,4.15,5.71,.052,8.46);
 for(let i=0;i<18;i++)box(bath,oak,-2.7,3.63,i*.31,.21,7.23,.147);

 for(let j=0;j<6;j++)for(let i=0;i<6;i++)fixture(bath,(i+j)%3?0x689588:0x769e92,-2.26+.899*i,.575+1.15*j,0,.89,1.142,.066);
 const tub=group(bath,.36,0,3.66);tub.scale.z=1.65;
 const shape=[[0,.2],[.94,.2],[1.19,.29],[1.38,.86],[1.49,1.49],[1.46,1.63],[1.3,1.63],[1.25,1.51],[1.11,.56],[.97,.43],[0,.4]].map(v=>new T.Vector2(...v));
 const bowl=mesh(tub,mat(0xfff1d2),0,0,0,new T.LatheGeometry(shape,56));bowl.castShadow=true;
 cyl(tub,brass,0,.16,0,1.07,.97,.22,40);
 cyl(tub,mat(0x79b9b4,{roughness:.12,emissive:0x16455b}),0,1.33,0,1.217,1.2,.061,48);
 shadow(bath,.36,.047,3.66,4.88,7.06,.77);
 const ripple=moving(tub,-.22,1.366,-.71,(g,t)=>g.scale.setScalar(.67+.24*sin(t*1.58)));
 for(let r of [.19,.36,.5])hoop(ripple,ice,0,0,0,r,.006,true);
 cable(bath,brass,[[.14,0,.83],[.14,1.74,.83],[.14,2.27,.91],[.14,2.28,2.36],[.14,2.01,2.48]],.06);
 cyl(bath,mat(0x89e1ea,{transparent:true,opacity:.46,depthWrite:false,emissive:0x274656}),.14,1.687,2.48,.039,.035,.691);

 hoop(bath,pearl,0,4.65,.095,1.56,.052);
 const silver=k.canvasMap(384,384,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,w,h*.61);
  ['#434a59','#596875','#abbbb9','#697781','#afb4a8','#657582'].forEach((h,i)=>grad.addColorStop(i/5,h));
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.rotate(-.39);c.fillStyle='#e3f3ed32';c.fillRect(50,0,27,600);c.fillRect(88,0,8,600)
 });
 mesh(bath,new T.MeshBasicMaterial({map:silver}),0,4.65,.151,new T.CircleGeometry(1.5,60));
 box(bath,oak,0,2.78,.26,3.88,.107,.51,.03);
 for(let i=0;i<5;i++){
  const x=[-1.63,-1.31,-.96,1.23,1.57][i],h=[.41,.6,.24,.34,.51][i];
  cyl(bath,i>2?linen:i%2?teal:clay,x,2.84+h/2,.266,.112,.129,h);
  if(i<3)cyl(bath,brass,x,2.879+h,.266,.082,.082,.092);
  else {ball(bath,pearl,x,2.91+h,.266,.041,.089,.041);glow(bath,x,2.91+h,.266,0xffbe65,.82,.48)}
 }
 rod(bath,brass,[2.36,3.6,1.44],[2.36,3.6,3.38],.038);
 for(let z of [1.44,3.38])rod(bath,brass,[2.36,3.6,z],[2.8,3.6,z],.038);
 box(bath,linen,2.35,2.927,2.41,.123,1.47,1.347,.058);
 box(bath,teal,2.282,2.37,2.41,.022,.087,1.348);
 plant(bath,1.9,.05,.94,1.11,plaster);
}
