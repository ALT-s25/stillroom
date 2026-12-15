// Locomotion on the main hardwood floor. The loft steps and jumps are animated separately.
export function walkway(blocks){
 const clear=(x,z,r=.22)=>x>=-16.5&&x<5.24&&z>-1.6&&z<13.66&&!blocks.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r);
 function open(a,b,r=.22){
   const dx=b[0]-a[0],dz=b[1]-a[1],steps=Math.ceil(Math.hypot(dx,dz)*9);
   for(let i=1;i<=steps;i++)if(!clear(a[0]+dx*i/steps,a[1]+dz*i/steps,r))return false;
   return true;
 }
 function nearby(point){
   if(clear(...point.slice(0,2)))return point;
   for(let i=1;i<40;i++)for(let j=0;j<20;j++){
     const x=point[0]+.13*i*Math.cos(j*.31416),z=point[1]+.13*i*Math.sin(j*.31416);
     if(clear(x,z))return [x,z,.06];
   }
   return point;
 }
 // Only route around an obstruction when the direct path between anchors is blocked.
 function detour(a,b){
   if(open(a,b))return [];
   for(const margin of [.28,.17]){
     const pts=[a,b];
     for(const [x,z,u,v] of blocks){
       for(const sx of [x-margin,(x+u)*.5,u+margin])for(const sz of [z-margin,v+margin])
         if(clear(sx,sz,margin-.02))pts.push([sx,sz,.057]);
     }
     const n=pts.length,dist=Array(n).fill(Infinity),prev=[],used=new Set();
     dist[0]=0;
     for(let step=0;step<n;step++){
       let from=-1,best=Infinity;
       for(let j=0;j<n;j++)if(!used.has(j)&&dist[j]<best){best=dist[j];from=j}
       if(from<0)break;
       if(from===1){
         const path=[];
         for(let j=prev[1];j>0;j=prev[j])path.unshift(pts[j]);
         return path;
       }
       used.add(from);
       for(let j=1;j<n;j++){
         if(used.has(j))continue;
         const here=pts[from],there=pts[j],len=best+Math.hypot(here[0]-there[0],here[1]-there[1]);
         if(len<dist[j]&&open(here,there,margin-.025)){dist[j]=len;prev[j]=from}
       }
     }
   }
   return [];
 }
 return {nearby,detour};
}
