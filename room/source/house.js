import * as T from 'three';
import {canvasMap,rnd} from './materials.js';
import {furniture,bake} from './furniture.js';
import {getSky} from './sky.js';
import {floors} from './staircase.js';
import {west} from './west.js';
import {east} from './east.js';
import {lounge} from './lounge.js';

import {prepareInterior} from './interior.js';
import {atrium} from './atrium.js';
export const floorY=-2.555;
function boards(stone){
 const w=stone?1024:2048,h=1536;
 return canvasMap(w,h,c=>{
  c.fillStyle=stone?'#222638':'#2a1310';c.fillRect(0,0,w,h);
  const H=stone?128:54;
  for(let y=0;y<h;y+=H){
    let x=stone?0:-(rnd()*580|0);
    while(x<w){
      const W=stone?128:Math.floor(380+rnd()*330);
      const k=Math.floor(rnd()*20);
      c.fillStyle=stone?'rgb('+(86+k)+','+(91+k)+','+(116+k)+')':'rgb('+(142+k)+','+(73+k)+','+(42+k)+')';
      c.fillRect(x+1,y+1,W-2,H-2);
      c.fillStyle=stone?'#f8ffff28':'#ffbc815c';c.fillRect(x+1,y+1,W-2,1);
      if(!stone){
        for(let j=0;j<53;j++){
          c.lineWidth=.5+rnd()*1.75;c.strokeStyle=j%3?'#2d0a001a':'#ffceb01f';c.beginPath();
          const v=y+3+rnd()*(H-6),start=x+1+rnd()*220;
          c.moveTo(start,v);c.bezierCurveTo(start+25,v+2,x+W-60,v-4,x+W-1,v);c.stroke();
        }
      }
      x+=W;
    }
  }
  const img=c.getImageData(0,0,w,h);
  for(let i=0;i<img.data.length;i+=4){const d=(rnd()-.5)*(stone?14:21);for(let j=0;j<3;j++)img.data[i+j]+=d}
  c.putImageData(img,0,0);
  c.fillStyle=stone?'#15173941':'#2315244a';c.fillRect(0,0,w,h);
  c.globalCompositeOperation='screen';
  const pools=stone?[[12,11,3],[10,6,1],[8,1,1.7],[6,4,2]]:[[-14,9,3.8],[-7,8,3.7],[-7,1.3,4],[0,2.2,5],[4,1.6,3.1],[-3.6,11,4.5],[3,10,3.2],[-1,7,2],[-13,4.2,3.7]];
  for(let [x,z,r] of pools){
    const u=(stone?(x-5.55)/8.25:(x+16.9)/22.45)*w,v=(z+2)/16*h;
    let g=c.createRadialGradient(u,v,2,u,v,96*r);g.addColorStop(0,'#ff9944a0');g.addColorStop(1,'#ff702800');c.fillStyle=g;c.fillRect(u-96*r,v-96*r,192*r,192*r);
  }
  c.globalCompositeOperation='source-over';
  for(let i=0;i<4;i++){
    let x=i===1?w:0,y=i===3?h:0;
    let g=c.createLinearGradient(x,y,x+(i<2?(i?-70:70):0),y+(i>=2?(i===3?-55:80):0));
    g.addColorStop(0,'#170b19be');g.addColorStop(.47,'#10040d40');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,h);
  }
 })
}
function architecture(k){
 const {T,root,mat,box,cyl,rod,shadow,group,wood,ball,glow,block}=k;
 const dark=wood(0x946b61),oak=wood(0xffebcc),plum=mat(0x452d30),trim=mat(0x301b1c),bronze=mat(0xd19b64,{metalness:.46,roughness:.36});
 const structural=(...a)=>{const o=box(root,...a);o.castShadow=false;return o};
 structural(dark,-1.55,-.42,6,31.16,.78,16.53,.075);
 structural(trim,-1.55,-.81,6,30.84,.15,16.22,.06);
 for(const [x,width,out] of [[-5.675,22.45,false],[9.675,8.25,true]]){
  const m=mat(0xffffff,{map:boards(out),roughness:.71});
  if(!out)k.floor=m;
  const plane=new T.Mesh(new T.PlaneGeometry(width,16),m);
  plane.position.set(x,0,6);plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;root.add(plane);
 }
 // Cross-section of the shell. Roof and fourth wall are placed on a separate layer.
 structural(dark,-16.95,3.65,6,.26,7.3,16.2);
 structural(oak,-16.95,7.34,6,.36,.13,16.22);
 structural(dark,-9.67,3.66,-2.105,14.56,7.33,.22);
 structural(oak,-5.72,7.35,-2.09,22.74,.18,.38);
 structural(oak,-10.09,3.67,.58,.19,7.34,5.24);
 structural(oak,-10.09,3.67,9.43,.19,7.34,6.4);
 for(let z of [3.17,6.25,12.63])structural(trim,-10.09,3.67,z,.24,7.34,.15);
 structural(oak,-10.09,7.31,6,.23,.13,16.04);
 structural(wood(0xb87a56),-.12,1.38,-2.1,11.32,2.76,.21);
 structural(oak,.1,2.71,-1.69,11.02,.16,.82);
 structural(plum,5.19,3.68,-2.076,.77,7.36,.195);
 for(let i=0;i<11;i++)structural(dark,4.91+i*.057,3.69,-1.96,.029,7.32,.045);
 // Sliding doors and open threshold. Leave a gap from z=2.2 to 8.2.
 const glass=mat(0xafcaed,{transparent:true,opacity:.085,side:T.DoubleSide,depthWrite:false});
 for(let z of [-1.91,2.12,8.36,11.16,13.92]){
  structural(trim,5.54,3.66,z,.135,7.32,.15);
  structural(bronze,5.45,3.66,z,.017,7.32,.047);
 }
 for(const [z,len] of [[.09,3.84],[11.14,5.39]]){
   const o=structural(glass,5.54,3.57,z,.032,7,len);o.userData.pass=true;
   for(let y of [.19,6.93])structural(dark,5.54,y,z,.14,.23,len);
 }
 for(let z of [2,8.49])rod(root,bronze,[5.37,2.37,z],[5.37,3.66,z],.036);
 structural(dark,5.54,7.25,6,.25,.28,16.1);
 structural(bronze,5.54,.026,6,.265,.046,16);
 block(5.49,-2,5.61,2.15);block(5.49,8.3,5.61,14);block(-10.2,-2,-9.99,3.2);block(-10.19,6.18,-10,12.66);
 block(-4.25,-2,4.25,1.81);
 // A leather swivel chair on a brass five-star base.
 const deskChair=group(root,.02,0,3.27,-.115),leather=mat(0x713f2b),seam=mat(0xb76f3d);
 shadow(root,0,.01,3.4,4.45,3.75,.87);
 for(let j=0;j<5;j++){
  const p=group(deskChair,0,0,0,j*Math.PI*.4);
  rod(p,trim,[0,.48,0],[1.1,.24,0],.075);ball(p,trim,1.07,.14,0,.165,.15,.11);
 }
 cyl(deskChair,bronze,0,.88,0,.11,.17,1.25);
 box(deskChair,trim,0,1.26,0,1.8,.22,1.68,.105);
 box(deskChair,leather,0,1.49,0,1.95,.38,1.85,.175);
 box(deskChair,leather,0,2.2,.792,1.98,1.78,.34,.165).rotation.x=.14;
 for(let s of [-1,1]){
  box(deskChair,seam,.93*s,1.95,0,.16,.14,1.41,.064);
  rod(deskChair,bronze,[.93*s,1.33,-.49],[.93*s,1.92,-.49],.055);
  rod(deskChair,bronze,[.93*s,1.92,.67],[.93*s,1.3,.67],.055);
 }
 k.tag(deskChair,'deskSeat');block(-1,2.31,1,4.2);
 shadow(root,0,.015,1.2,12,6,.87);
 // A warm pool on the floor under each lamp.
 for(const [x,z,w,d] of [[-10,9,2,10],[-5,1,2,4],[-14,5.1,6,.6],[0,0,10,4],[-8,-.7,7,2]])shadow(root,x,.013,z,w,d,.61);
 const farSide=group(root);farSide.userData.live=true;
 const gallery=atrium(k,farSide);
 bake(farSide);
 return {farSide,gallery};
}

export function house(scene,grain,shell,outside){
 const root=new T.Group();root.position.y=floorY;scene.add(root);
 const blocks=[],kit=furniture(root,grain,blocks);
 const {farSide,gallery}=architecture(kit);
 const westTick=west(kit),pieces=lounge(kit),eastTick=east(kit);
 const decor=prepareInterior(kit,pieces,blocks,floorY);
 const ticks=[westTick,eastTick].filter(fn=>typeof fn==='function');
 const levels=floors(scene,grain,kit,blocks);
 bake(root);
 const backdrop=canvasMap(640,400,(c,w,h)=>{
   const g=c.createRadialGradient(306,215,48,306,216,358);
   g.addColorStop(0,'#44303a');g.addColorStop(.76,'#1b192b');g.addColorStop(1,'#100f1c');c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 const panel=new T.Mesh(new T.PlaneGeometry(7.43,3.47),new T.MeshBasicMaterial());
 panel.position.set(1.36,1.96,-2.23);kit.tag(panel,'scenes');scene.add(panel);
 const sky=new T.Mesh(new T.CylinderGeometry(65,65,104,96,1,true),new T.MeshBasicMaterial({side:T.BackSide}));
 const vista=new T.Mesh(new T.PlaneGeometry(18,8.72),new T.MeshBasicMaterial({side:T.DoubleSide}));
 vista.position.set(-17.15,floorY+4.37,23);vista.rotation.y=Math.PI*.5;vista.userData.pass=true;scene.add(vista);
 const sideVista=new T.Mesh(new T.PlaneGeometry(5.53,8.72),new T.MeshBasicMaterial());
 sideVista.position.set(16.35,floorY+4.37,13.85);sideVista.userData.pass=true;scene.add(sideVista);
 kit.skyDome=sky;sky.position.set(0,2,0);scene.add(sky);
 const edge=new T.Mesh(new T.CircleGeometry(67,72),new T.MeshBasicMaterial({color:0x222239}));edge.rotation.x=-Math.PI/2;edge.position.y=-49;scene.add(edge);
 const oldBG=scene.background,loaded=[],panos=[];
 function map(i){
  if(!loaded[i]){
    const tex=getSky(i);tex.colorSpace=T.SRGBColorSpace;
    loaded[i]=tex;
  }
  return loaded[i]
 }
 let prev=-1,style='',lastLevel=0;
 function set(mode,s){
  decor.finishColor(s.finish);
  kit.dial.color.setHex(s.station>=0?0xffeb78:0xb95b32);kit.seal.color.setHex(s.letter?0xffdf84:0xc07451);
  if(mode!==style||lastLevel!==levels.level){
   lastLevel=levels.level;
   style=mode;
   const whole=style!=='desk',open=style==='plan';
   shell.forEach(o=>o.visible=!whole);
   outside.visible=!whole;levels.display(style);vista.visible=sideVista.visible=panel.visible=open;sky.visible=edge.visible=style==='walk'&&lastLevel>0;farSide.visible=style==='walk'&&(lastLevel===1||lastLevel===2);
   if(lastLevel<0)scene.background=new T.Color(0x14171e);
   if(lastLevel>0)scene.background=open?backdrop:oldBG;

  }
  if(s.place!==prev){
   prev=s.place;
   if(!panos[prev]){
    const m=getSky(prev);m.wrapS=T.MirroredRepeatWrapping;m.repeat.set(-2,1);m.offset.set(1.458,0);
    panos[prev]=m;
   }
   sky.material.map=panos[prev];panel.material.map=map(prev);vista.material.map=map(prev);sideVista.material.map=map(prev);vista.material.needsUpdate=sideVista.material.needsUpdate=true;
   sky.material.needsUpdate=panel.material.needsUpdate=true;
  }
 }
 root.updateMatrixWorld(true);
 return {root,devices:kit,levels,blocks,panel,sky,bedWindow:kit.bedWindow,decor,set,tick:(t,s)=>{levels.tick(t,s);if(levels.level>2||levels.level<0)return;gallery?.(t,s);for(const fn of ticks)fn(t,s)}};
}
