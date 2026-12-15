const PI=Math.PI,TAU=2*PI,{cos,sin}=Math;

// Reusable finishes and props. Each floor owns its shell, limits and circulation.
export function floorKit(level,k){
 const {T,root,mat,wood,box,ball,cyl,rod,shadow,glow,tag,group,canvasMap,block}=k;
 let seed=2183+level;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const brass=mat(0xd7a46c,{roughness:.37,metalness:.41,emissive:0x3e240b});
 const oak=wood(0xffe3b9),walnut=wood(0xa68679),ink=mat(0x202031),black=mat(0x101724);
 const gold=new T.MeshBasicMaterial({color:0xffdc97});
 const pearl=new T.MeshBasicMaterial({color:0xfff2d5});
 const ice=new T.MeshBasicMaterial({color:0x76ebf0});
 const pink=new T.MeshBasicMaterial({color:0xff9b77});
 const sky=new T.MeshBasicMaterial({color:0xa7bfff});
 const updated=[];
 function moving(p,x,y,z,fn){
  const g=group(p,x,y,z);g.userData.live=true;updated.push(t=>fn(g,t));return g
 }
 function mesh(parent,m,x,y,z,geometry){
  const o=new T.Mesh(geometry,m?.isMaterial?m:mat(m));o.position.set(x,y,z);parent.add(o);return o
 }
 function fixture(p,m,x,y,z,w,h,d,r=0){
  const o=box(p,m,x,y,z,w,h,d,r);o.castShadow=false;return o;
 }
 function light(x,y,z,color,power=10,distance=7){
  const l=new T.PointLight(color,power,distance,1.78);l.position.set(x,y,z);root.add(l);
 }
 function hoop(p,m,x,y,z,r,wire=.035,flat=false,arc=TAU){
  const o=mesh(p,m,x,y,z,new T.TorusGeometry(r,wire,6,60,arc));if(flat)o.rotation.x=PI/2;return o;
 }
 function cable(p,m,path,r=.03,steps=22){
  const c=new T.CatmullRomCurve3(path.map(a=>new T.Vector3(...a)));
  return mesh(p,m,0,0,0,new T.TubeGeometry(c,steps,r,6,false));
 }
 function card(p,x,y,z,w,h,painter,res=512){
  const map=canvasMap(res,Math.max(48,Math.round(res*h/w)),painter);
  return mesh(p,new T.MeshBasicMaterial({map}),x,y,z,new T.PlaneGeometry(w,h))
 }
 function sign(p,x,y,z,w,h,title,sub,accent='#f6d89f'){
  return card(p,x,y,z,w,h,(c,W,H)=>{
   c.fillStyle='#1a1a23';c.fillRect(0,0,W,H);c.textAlign='center';
   c.fillStyle=accent;c.font=`${H*(sub?.41:.55)}px Georgia`;c.fillText(title,W/2,H*(sub?.51:.69),W*.9);
   if(sub){c.fillStyle='#c6bfad';c.font=`${H*.185}px monospace`;c.fillText(sub,W/2,H*.83,W*.84)}
  })
 }
 function pendant(p,x,y,z,size=1){
  const lamp=tag(group(p,x,y,z),'light');
  rod(lamp,ink,[0,0,0],[0,7.32-y,0],.022);
  cyl(lamp,brass,0,.19*size,0,.13*size,.18*size,.37*size);
  ball(lamp,pearl,0,-.16*size,0,.3*size,.37*size,.3*size);
  hoop(lamp,brass,0,-.11*size,0,.36*size,.02,true);
  glow(lamp,0,-.17*size,.06,0xffa14c,2.24*size,.52);
 }
 function panel(p,x,z,w,color,slats,trim=brass){
  fixture(p,color,x,3.65,z,w,7.3,.21);
  if(slats)for(let i=0;i<slats;i++)fixture(p,color,x-w*.5+(i+.5)*w/slats,3.65,z+.135,w/(slats*1.88),7.3,.08);
  for(let y of [.16,7.14])fixture(p,trim,x,y,z+.186,w,.1,.065);
 }
 function windowBay(p,x,z,w,h=5.45,sill=1.13,sections=4){
  const frame=level===3?walnut:ink,top=sill+h;
  fixture(p,frame,x,sill*.5,z,w,sill,.24);fixture(p,frame,x,(7.3+top)/2,z,w,7.3-top,.24);
  for(let i=0;i<=sections;i++)fixture(p,frame,x-w*.5+w*i/sections,sill+h/2,z,.095,h,.18);
  for(let y of [sill,top,top-.73])fixture(p,frame,x,y,z+.03,w,.1,.18);
  fixture(p,oak,x,sill,z+.09,w,.15,.59);
  fixture(p,brass,x,sill,z+.391,w,.026,.016);
  const pane=tag(fixture(p,mat(0xbdd6ec,{transparent:true,opacity:.06,depthWrite:false}),x,sill+h/2,z-.126,w,h,.02),'scenes');
  pane.userData.pass=true;
 }
 function library(p,x,z,w,rows,n){
  const g=tag(group(p,x,0,z),'library');
  const palette=[0x334e54,0x514568,0x8c4340,0xc47646,0xccad79,0x2d373d,0xd1a586,0x747345];
  box(g,walnut,0,3.28,0,w,6.56,.17);
  box(g,walnut,0,.51,.41,w,1.02,.8);
  const gap=(w-.16)/n,rise=5.4/rows;
  for(let i=0;i<=n;i++)box(g,oak,(i-n*.5)*gap,3.28,.43,.11,6.56,.88);
  for(let j=0;j<=rows;j++){
   const y=1.1+rise*j;
   box(g,oak,0,y,.43,w,.103,.93);
   if(j===rows)break;
   box(g,gold,0,y+rise-.061,.81,w-.16,.021,.039);
   for(let i=0;i<n;i++){
    let l=(i-n*.5)*gap+.07,space=gap-.2;
    if((i*3+j)%5===1){
     for(let b=0;b<4;b++){
      box(g,palette[(b+j)%8],l+.58,y+.118+b*.14,.51,1.05,.13,.51).rotation.y=random()*.21;
     }
     space-=1.29;l+=1.29;
    }
    while(space>.2){
     const a=.11+.136*random(),h=rise*(.48+.32*random()),d=.43+random()*.15;
     box(g,palette[8*random()|0],l+a/2,y+.055+h/2,.55,a,h,d);
     if(random()<.72)box(g,brass,l+a/2,y+.04+h*.78,.554+d/2,a*.88,.03,.02);
     space-=a+.018;l+=a+.018;
    }
   }
  }
  for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*gap;
   box(g,oak,x,.55,.848,gap-.16,.81,.11,.025);
   box(g,brass,x,.65,.936,.44,.045,.09);
  }
  shadow(g,0,.005,.63,w*1.2,2.8,.74)
 }
 // Curved lanceolate leaves with a folded spine.
 const leafGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([
  0,0,0,-.17,.24,.14,.17,.24,.14,0,.32,.15,-.15,.51,.48,.15,.51,.48,0,.54,.57,0,.4,1
 ],3));
 leafGeo.setIndex([0,1,3,0,3,2,1,4,6,1,6,3,3,6,5,3,5,2,4,7,6,6,7,5]);leafGeo.computeVertexNormals();
 const leaves=[0x598651,0x418369,0x365a4c,0x8caf65,0x90bb8a].map(h=>mat(h,{side:T.DoubleSide}));
 function plant(p,x,y,z,size,pot=0x9f6751,blooms=false){
  const g=group(p,x,y,z);g.scale.setScalar(size);
  if(pot){
   cyl(g,pot,0,.29,0,.39,.29,.58);cyl(g,pot,0,.57,0,.43,.43,.105);
   cyl(g,0x231e1c,0,.63,0,.38,.38,.021);
   shadow(g,0,.004,0,1.45,1.45,.84)
  }
  for(let i=0;i<22;i++){
   const leaf=mesh(g,leaves[i%5],0,pot?.59:0,0,leafGeo);
   leaf.rotation.order='YXZ';leaf.rotation.y=i*2.4;leaf.rotation.x=-.04*i+random()*.22;
   leaf.scale.setScalar(.63+.38*random());
  }
  if(blooms)for(let i=0;i<5;i++){
   const a=i*2.4,b=.5+random()*.5,tip=[cos(a)*.36,b+(pot?.49:0),sin(a)*.36];
   rod(g,leaves[3],[0,pot?.55:0,0],tip,.013,5);
   const flower=group(g,...tip);flower.rotation.z=sin(a)*.52;
   cyl(flower,[0xff9978,0xffceb6,0xda98d4][i%3],0,0,0,.106,.036,.137,6);
   cyl(flower,gold,0,.067,0,.049,.06,.04,6)
  }
  return g
 }
 function lowSeat(p,x,z,yaw,id,color){
  const chair=tag(group(p,x,0,z,yaw),id);
  shadow(chair,0,.007,0,3.2,2.72,.8);
  for(let a of [-1,1])for(let b of [-1,1])rod(chair,brass,[.68*a,.03,.58*b],[.55*a,.83,.5*b],.052);
  box(chair,walnut,0,.82,0,1.75,.22,1.54,.09);
  box(chair,color,0,1.02,0,1.79,.36,1.62,.174);
  box(chair,color,0,1.63,-.694,1.77,1.52,.38,.185).rotation.x=-.17;
  for(let a of [-1,1])box(chair,color,a*.85,1.27,0,.28,.7,1.57,.13);
  for(let j of [-.4,0,.4])ball(chair,brass,j,1.89,-.54,.042);
 }
 const kit={...k,brass,oak,walnut,ink,black,gold,pearl,ice,pink,sky,light,fixture,hoop,cable,card,sign,pendant,panel,windowBay,library,plant,lowSeat,moving,mesh,random,updated};
 return kit;
}
