import {bake} from './furniture.js';
export function prepareInterior(kit,pieces,blocks,floorY){
 const {T,root}=kit,plane=new T.Plane(new T.Vector3(0,1,0),-floorY);
 const all=Object.entries(pieces).map(([id,obj])=>{
   const {x,z}=obj.position,box=blocks.find(b=>b[0]<=x&&x<=b[2]&&b[1]<=z&&z<=b[3]);
   bake(obj);obj.userData.live=true;
   return {id,obj,box,x,z,yaw:obj.rotation.y,turn:0,w:(box[2]-box[0])*.5,d:(box[3]-box[1])*.5};
 });
 const initial=all.map(p=>[p.x,p.z,0]);
 const snapshot=()=>all.map(({obj,turn})=>[obj.position.x,obj.position.z,turn]);
 const store=()=>{try{localStorage.setItem('stillroom.villa.layout',JSON.stringify(snapshot()))}catch{update('空间不足，摆放仅本次有效')}};
 const history=[];
 let editing=false,selected=null,drag=null,prev=-1;
 const ring=new T.Mesh(new T.RingGeometry(.975,1,80),new T.MeshBasicMaterial({transparent:true,opacity:.87,color:0xffd393,depthWrite:false,side:T.DoubleSide}));
 ring.rotation.x=-Math.PI*.5;ring.visible=false;ring.userData.pass=true;root.add(ring);
 const footprint=(p,x,z,r)=>{const a=r%2?p.d:p.w,b=r%2?p.w:p.d;return [x-a,z-b,x+a,z+b]};
 function valid(p,x,z,r){
   const [a,b,c,d]=footprint(p,x,z,r);
   if(a< -16.61||c>13.03||b< -1.84||d>30.8||b<14&&c>5.33&&a<5.72)return false;
   if(a< -3&&c> -14&&b<22&&d>14&&(a< -13.32||c> -3.68||b<14.68||d>21.32))return false;
   return !blocks.some(t=>t!==p.box&&a<t[2]-.075&&c>t[0]+.075&&b<t[3]-.075&&d>t[1]+.075);
 }
 function place(p,x,z,r){
    p.obj.rotation.y=p.yaw+r*Math.PI/2;p.turn=r;
    const onMat=x> -13.31&&x< -3.69&&z>14.68&&z<21.32,jute=Math.hypot(x+7.16,z-1.43)<2.2;
    p.obj.position.set(x,jute?.063:onMat?-.486:.021,z);
    p.box.splice(0,4,...footprint(p,x,z,r));p.obj.updateWorldMatrix(true,true);
    if(p===selected){
      ring.position.set(x,p.obj.position.y+.042,z);ring.scale.set((r%2?p.d:p.w)+.24,(r%2?p.w:p.d)+.26,1);
    }
 }
 function restore(arr){
  if(arr?.length===all.length&&arr.every(row=>Array.isArray(row)&&row.length===3&&row.every(Number.isFinite)&&Number.isInteger(row[2]))){
    all.forEach((p,i)=>place(p,...arr[i]));
    if(!all.every((p,i)=>valid(p,...arr[i])))all.forEach((p,i)=>place(p,...initial[i]));
  }
 }
 restore(initial);
 try{
   const saved=JSON.parse(localStorage.getItem('stillroom.villa.layout'));
   const old=JSON.parse(localStorage.getItem('stillroom.arrangement'));
   if(saved)restore(saved);
   else if(Array.isArray(old)&&old.length===6){
     // Carry offsets relative to each former anchor. Never rewrite the original layout.
     const anchor=[[-7.02,1.36],[-.031,11.434],[0,8.321],[3.687,11.676],[-3.78,11.85],[3.805,10.341]];
     const next=old.map(([x,z,r],i)=>[initial[i][0]+x-anchor[i][0],initial[i][1]+z-anchor[i][1],r]);
     restore(next);
   }
 }catch{}
 const update=(text='')=>window.Edition.arranging(selected?.id,text);
 function mark(p){selected=p;ring.visible=!!p;if(p)place(p,p.obj.position.x,p.obj.position.z,p.turn);update()}
 function record(arr){
   if(JSON.stringify(snapshot())===JSON.stringify(arr))return;
   history.push(arr);if(history.length>60)history.shift();store();window.MemoryHouse?.log('design','重新摆放家具',{detail:'一楼起居室'})
 }
 function command(key){
   finish();
   if(key==='start'){editing=true;mark(null);return}
   if(key==='end'){editing=false;mark(null);window.Edition.arranging('end');return}
   if(key==='undo'){if(history.length){restore(history.pop());store();mark(null)}else update('还没有移动家具');return}
   const before=snapshot(),p=selected;
   if(key==='rotate'){
     if(!p)return update('先选中一件家具');
     const {x,z}=p.obj.position,r=(p.turn+1)%4;
     if(!valid(p,x,z,r))return update('转向空间不足');
     place(p,x,z,r);update();
   }
   if(key==='reset'){restore(initial);mark(null)}
   record(before);
 }
 function pick(ray){
   const hits=ray.intersectObjects(all.map(p=>p.obj),true);
   for(const hit of hits){
     let node=hit.object;
     if(!node.isMesh||node.userData.pass)continue;
     while(node&&node.parent!==root)node=node.parent;
     const p=all.find(p=>p.obj===node);
     if(p)return p;
   }
 }
 const point=ray=>ray.ray.intersectPlane(plane,new T.Vector3());
 function begin(ray){
   const p=pick(ray);mark(p||null);
   if(!p)return;
   const hit=point(ray);if(!hit)return;
   drag={x:p.obj.position.x-hit.x,z:p.obj.position.z-hit.z,before:snapshot()};
 }
 function move(ray){
   const hit=point(ray);if(!hit||!drag)return;
   const p=selected,x=Math.round((hit.x+drag.x)*20)/20,z=Math.round((hit.z+drag.z)*20)/20;
   if(!valid(p,x,z,p.turn)){ring.material.color.setHex(0xf77961);update('这里摆不下');return}
   ring.material.color.setHex(0xffd393);place(p,x,z,p.turn);update();
 }
 function finish(){
   if(!drag)return;
   record(drag.before);drag=null;ring.material.color.setHex(0xffd393);update();
 }
 function finishColor(index){
   if(prev===index)return;prev=index;
   const colors=[
    [0x697541,0x818949,0xab5735,0x733921,0xffffff],
    [0xc1ac93,0xe7d5b9,0xc79962,0x986946,0xfffcf4],
    [0x293d53,0x466280,0x52727a,0x354351,0xa0cce8],
    [0xad5237,0xd57951,0xb87e50,0x833a30,0xffccbc]
   ][index]||[];
   if(!colors.length)return;
   kit.fabrics.forEach((m,i)=>m.color.setHex(colors[i]));
   kit.floor.color.setHex(colors[4]);if(index===1)kit.floor.color.multiplyScalar(1.56);
 }
 return {snapshot,preview:arr=>restore(arr||initial),get editing(){return editing},get moving(){return !!drag},pick,command,begin,move,finish,finishColor,pieces};
}
