import * as T from 'three';
import {furniture,bake} from './furniture.js';
import {upper} from './upper.js';
import {underground} from './underground.js';
import {roof} from './roof.js';
export {size,stairPoint,point,floors};
const size={1:[19,32],2:[19,15],3:[19,15],4:[23,16],'-1':[24,18],'-2':[22,17]};

function stairPoint(level,x,z){
 if(level===1)return x>15.88&&x<18.47&&z>=20.27&&z<=23?Math.max(0,z-20.27):-1;
 if(level===2)return z>9&&z<11.05&&x>14.8?Math.max(0,x-14.8):-1;
 const [r,b]=size[level],d=z-(b-8.5);
 return Math.abs(x-(r-1.88))<1.13&&d>-.32&&d<7.92?Math.max(0,d):-1;
}
function point(t){
 const a=t*Math.PI*1.5;
 return [17.16+Math.sin(a)*.986,8.8*t,25-2.72*Math.cos(a)];
}
function spiral(k){
 const {T,root,group,box,wood,mat,cyl,rod,tag,block}=k;
 const a=tag(group(root),'ascend'),bronze=mat(0xac7240,{metalness:.44}),ivory=new T.MeshBasicMaterial({color:0xffd589}),walnut=wood(0xbb8866),ebony=mat(0x3c2a29);
 const N=32;
 cyl(a,ebony,17.16,4.89,25,.21,.26,9.78);
 for(let i=0;i<N;i++){
   const u=i/N,v=(i+1)/N,alt=v*8.8;
   const p=point(u),q=point(v);
   const e=t=>{const r=1.57;return [17.16+r*Math.sin(t*Math.PI*1.5),t*8.8,25-3.41*Math.cos(t*Math.PI*1.5)]};
   const [x,y,z]=e(u),[X,Y,Z]=e(v),mid=group(a,(p[0]+q[0])/2,alt,(p[2]+q[2])/2,Math.atan2(-(q[2]-p[2]),q[0]-p[0]));
   box(mid,walnut,0,-.077,0,Math.hypot(q[2]-p[2],q[0]-p[0])+.235,.154,1.45,.021);
   box(mid,ivory,0,-.083,-.726,.34,.026,.009);
   rod(a,ebony,[17.16,alt-.19,25],[p[0],alt-.19,p[2]],.065,7);
   rod(a,bronze,[x,y,z],[x,y+1.89,z],.034);
   for(const h of [0,.29,1.9])rod(a,h<1?ebony:bronze,[x,y+h,z],[X,Y+h,Z],.063);
   rod(a,ivory,[x,y+1.806,z],[X,Y+1.806,Z],.018);
 }
 box(a,walnut,17.15,.128,21.72,1.67,.258,1.14,.037);
 block(15.5,22,18.99,28.61);
}
function landing(k){
 const {root,box,wood,mat,group,rod,tag,block}=k;
 const oak=wood(0xc2926b),bronze=mat(0xdcac63);
 const a=tag(group(root),'descend');
 for(const z of [5.73,14.27])box(a,oak,17.24,-.12,z,3.5,.24,1.46);
 box(a,oak,15.86,-.11,10,.78,.22,1.7);
 for(const [x,z,X,Z] of [[15.5,6.45,15.5,9.18],[15.5,10.82,15.5,13.55],[15.5,6.45,18.94,6.45],[15.5,13.55,18.94,13.55]]){
  for(const h of [.32,1.85])rod(a,bronze,[x,h,z],[X,h,Z],.057);
  for(let i=0;i<=7;i++){
   const px=x+(X-x)*i/7,pz=z+(Z-z)*i/7;
   rod(a,bronze,[px,0,pz],[px,1.85,pz],.018)
  }
 }
 block(15.64,6.51,19,13.48);
}
function flight(k,id){
 const {T,box,group,root,wood,tag,block,mat,rod}=k;
 const [r,b]=size[id],x=r-1.88,z=b-8.5;
 const a=tag(group(root,x,0,z),'floors'),ink=mat(0x242129),rail=mat(0xbb8a58),glow=new T.MeshBasicMaterial({color:id<0?0x94dce3:0xffdc91}),tread=id<0?mat(0x474752):wood(0xa18569);
 for(let i=0;i<16;i++){
  const h=(i+1)*.215;
  box(a,ink,0,h/2,.4*i+.21,2.52,h,.399);
  box(a,tread,0,h+.02,.4*i+.21,2.54,.066,.41);
  box(a,glow,0,h-.045,.4*i-.001,2.26,.032,.01);
 }
 for(let s of [-1,1]){
  for(let i=0;i<=16;i+=2)rod(a,rail,[1.18*s,i*.215,.4*i],[1.18*s,i*.215+1.71,.4*i],.031);
  rod(a,rail,[1.18*s,1.71,0],[1.18*s,5.15,6.4],.056);
  block(x+s*1.25-.047,z+.13,x+s*1.25+.047,b)
 }
 box(a,ink,0,1.72,7.4,2.51,3.44,2.05);
 box(a,tread,0,3.46,7.4,2.54,.08,2.04);
 box(a,ink,0,4.06,8.21,2.9,8.12,.141);
 for(let s of [-1,1])box(a,glow,s*1.22,5.73,8.134,.032,4.42,.023);
 const c=k.canvasMap(384,464,(g,w,h)=>{
  g.fillStyle='#20252a';g.fillRect(0,0,w,h);g.fillStyle='#f3d4af';g.font='120px Georgia';g.textAlign='center';
  g.fillText(({3:'3F',4:'RF','-1':'B1','-2':'B2'})[id],192,194);g.fillRect(120,262,144,4);g.font='36px sans-serif';g.fillText('楼层导览',192,366);
 });
 const label=new T.Mesh(new T.PlaneGeometry(1.88,2.27),new T.MeshBasicMaterial({map:c}));
 a.add(label);label.rotation.y=Math.PI;label.position.set(0,6.17,8.13);
}
function floors(scene,grain,homeKit,blocks){
 const home=homeKit.root,base=home.position.y,entries=new Map([[1,{root:home,blocks}]]);
 spiral(homeKit);
 let id=1,mode='plan';
 function get(n){
  if(!entries.has(n)){
    const root=new T.Group(),blocks=[],k=furniture(root,grain,blocks);
    root.position.y=base;k.skyDome=homeKit.skyDome;
    const tick=n===4?roof(k):n<0?underground(n,k):upper(n,k);
    if(n===2)landing(k);else flight(k,n);
    bake(root);root.visible=false;scene.add(root);root.updateMatrixWorld(true);
    entries.set(n,{root,blocks,tick});
  }
  return entries.get(n);
 }
 function display(style){
  mode=style;
  const pair=mode==='walk'&&(id===1||id===2);
  if(pair)get(2);
  for(const [n,{root}] of entries){
    root.visible=mode!=='desk'&&(id===n||pair&&(n===1||n===2));
    const offset=pair&&n!==id&&n<=2&&n>=1?n-id:0;
    root.position.set(0,base+offset*8.8,offset*15);
    if(root.visible)root.updateMatrixWorld(true)
  }
 }
 function enter(n){
   id=Object.hasOwn(size,n)?Number(n):1;
   const node=get(id);display(mode);return node;
 }
 function tick(t,s){
   if(mode==='walk'&&id===1)get(2).tick?.(t,s);
   entries.get(id).tick?.(t,s)
 }
 return {enter,display,get level(){return id},get entry(){return entries.get(id)},tick};
}
