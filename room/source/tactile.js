import * as T from 'three';
export {tactile};
// Intersect in receiver coordinates so controls follow the table after redecorating.
function tactile(camera,canvas,kit){
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),-.315);
 const v=new T.Vector3(),point=new T.Vector3(),aim=new T.PerspectiveCamera();
 const origin=new T.Vector3(),rotation=new T.Quaternion();
 let item=null,drag=null,t0=0,angle=0,lid=0;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function enter(id){
   item=id==='receiver'?kit.receiver:kit.chest;
   if(!item)return;
   origin.copy(camera.position);rotation.copy(camera.quaternion);angle=camera.fov;t0=performance.now();
   window.Building.controls(id,exit);
 }
 function exit(){
   if(!item)return;
   drag=null;item=null;canvas.style.cursor='grab';window.Building.controls(null);
 }
 function position(e){
   const b=canvas.getBoundingClientRect();
   ray.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),camera);
   if(item===kit.chest)return ray.intersectObject(kit.envelope,true).length?'letter':null;
   if(!ray.ray.applyMatrix4(item.matrixWorld.clone().invert()).intersectPlane(plane,point))return null;
   if(point.y<.34&&point.y>.06&&point.x<.47&&point.x>0)return point.x<.225?'vol':'fm';
   if(point.y<.6&&point.y>.34&&point.x>0&&point.x<.47)return 'scale';
   if(point.x>-.5&&point.x<0&&point.y>0&&point.y<.62)return 'power';
   return null;
 }
 function down(e){
   const key=position(e);
   if(!key||drag)return;
   canvas.setPointerCapture(e.pointerId);
   const [vol,fm]=window.Building.tuning();
   drag={key,x:e.clientX,y:e.clientY,id:e.pointerId,vol,fm,moved:false};
   if(key==='scale')window.Building.turn('fm',(point.x-.054)/.336);
 }
 function move(e){
   if(!drag){canvas.style.cursor=position(e)?'pointer':'default';return}
   if(drag.id!==e.pointerId)return;
   const {key,x,y}=drag;
   if(Math.hypot(e.clientX-x,e.clientY-y)<4&&!drag.moved)return;
   drag.moved=true;
   if(key==='fm'||key==='vol')window.Building.turn(key,drag[key]+(e.clientX-x+y-e.clientY)/Math.min(250,canvas.clientWidth*.46));
   if(key==='scale'&&position(e))window.Building.turn('fm',(point.x-.054)/.336);
 }
 function up(e){
   if(!drag||drag.id!==e.pointerId)return;
   const {key,moved,fm,vol}=drag;drag=null;
   if(moved||e.type==='pointercancel')return;
   if(key==='fm')window.Building.turn('fm',fm>=1?0:fm+1/3);
   else if(key==='vol')window.Building.turn('vol',vol>=.99?0:vol+.1);
   else if(key==='power'||key==='letter')window.Building.turn(key);
 }
 function frame(ms,dt){
   if(!item&&!lid)return;
   const opened=item===kit.chest;
   const u=reduced.matches?1:Math.min(1,Math.max(0,(ms-t0)/620));
   lid=T.MathUtils.damp(lid,opened&&u>.38?1:0,6.7,reduced.matches?2:dt);
   if(!opened&&lid<.001)lid=0;
   kit.hinge.rotation.x=-1.59*lid;
   kit.envelope.position.y=1.161+Math.max(0,lid-.53)*.72;
   kit.envelope.rotation.x=.34*lid;
   if(!item)return;
   if(!opened){
     const values=window.Building.tuning();
     kit.grips.forEach((o,i)=>o.rotation.z=(.5-values[i])*4.68);
   }
   const k=u*u*(3-2*u);
   item.localToWorld(opened?aim.position.set(.07,2.49,1.38):aim.position.set(.05,.99,1.66));
   const target=item.localToWorld(opened?v.set(0,1.35,-.03):v.set(0,.365,.1));
   aim.lookAt(target);
   camera.position.lerpVectors(origin,aim.position,k);camera.quaternion.slerpQuaternions(rotation,aim.quaternion,k);
   const minFov=T.MathUtils.radToDeg(2*Math.atan((opened?.35:.39)/camera.aspect));
   camera.fov=T.MathUtils.lerp(angle,Math.max(opened?46:36,minFov),k);
   camera.near=.031;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 return {get active(){return !!item},enter,exit,down,move,up,frame};
}
