// Distances in this module are in the loft's floor coordinates. The pet's
// local +Z is its nose; bed, sofa and desk contacts are measured at the feet.
const tau=Math.PI*2, floor=-2.555;
const {sin,cos,hypot,abs,max,min}=Math;
const lerp=(a,b,t)=>a+(b-a)*t;
function ease(t){t=max(0,min(1,t));return t*t*(3-2*t)}
const angle=(a,b)=>Math.atan2(sin(b-a),cos(b-a));

export function companion({T,desk,cat,tick,stroke}){
  const {actor,head,body:trunk,ears,eyes,irises,paws,tailRoot,tailGeo,fur}=tick.rig;
  const body=new T.Group();
  body.name='橘子';desk.add(body);body.add(actor);
  actor.position.y=-.18;
  // The desk shadow map is baked. Give the moving cat a separate contact shadow.
  const soft=document.createElement('canvas');
  soft.width=soft.height=96;
  const c=soft.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'#1c0c05ee');g.addColorStop(.52,'#1c0c0577');g.addColorStop(1,'#1c0c0500');
  c.fillStyle=g;c.fillRect(0,0,96,96);
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(soft),transparent:true,depthWrite:false,opacity:.73}));
  shadow.rotation.x=-Math.PI/2;shadow.userData.pass=true;
  shadow.raycast=()=>{};desk.add(shadow);
  // Small brass bell with two feathered ribbons. Comes out only on invitation.
  const lure=new T.Group(),ball=new T.SphereGeometry(1,14,9);
  desk.add(lure);lure.visible=false;
  const bead=(m,x,y,z,w,h,d)=>{let o=new T.Mesh(ball,new T.MeshStandardMaterial({color:m,roughness:.48}));o.position.set(x,y,z);o.scale.set(w,h,d);lure.add(o);return o};
  bead(0xc77a2d,0,0,0,.104,.104,.104);
  bead(0x567a81,.122,.109,-.02,.051,.172,.028).rotation.z=-.86;
  bead(0xffcb70,.051,.146,.034,.048,.161,.025).rotation.z=-.245;
  // The four limbs use a shared, small skinned surface. The foreleg bends
  // backwards at the elbow; the folded hind leg has a forward knee and a hock.
  const legs=new T.BufferGeometry(),rings=13,sides=12;
  const vertices=new Float32Array(4*rings*sides*3),indices=[],tints=[];
  const color=new T.Color(),ginger=new T.Color(0xe88e38),cream=new T.Color(0xffe6c6);
  const hindFeet=[];
  for(let leg=0;leg<4;leg++){
    for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
      const base=(leg*rings+i)*sides,k=base+j,q=base+(j+1)%sides;
      if(i)indices.push(k-sides,q-sides,k,q-sides,q,k);
      color.copy(ginger).lerp(cream,ease((i-8.45-.28*sin(j*2.7))/1.18));
      if(i===4||i===6)color.multiplyScalar(.63);
      tints.push(color.r,color.g,color.b);
    }
    if(leg>1){
      const foot=new T.Mesh(ball,new T.MeshStandardMaterial({color:0xffe2b9,roughness:.91}));
      foot.scale.set(.074,.05,.106);body.add(foot);hindFeet.push(foot)
    }
  }
  legs.setIndex(indices);legs.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));
  legs.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  const limbs=new T.Mesh(legs,fur);limbs.receiveShadow=true;body.add(limbs);
  const chest=new T.Mesh(new T.SphereGeometry(1,18,14),trunk.material);
  chest.receiveShadow=true;body.add(chest);
  body.traverse(o=>{if(o.isMesh)o.castShadow=false});
  const tailPos=tailGeo.attributes.position;
  const tucked=tailPos.array.slice();
  tailGeo.boundingSphere=new T.Sphere(new T.Vector3(),1.55);
  legs.boundingSphere=new T.Sphere(new T.Vector3(),1.47);
  const ankle=[.05,.10,.118,.117,.103,.086,.073,.064,.061,.061,.064,.056,.031];
  const thigh=[.044,.12,.157,.157,.141,.112,.083,.061,.057,.055,.054,.052,.027];
  const curlA=new Float32Array(16),curlB=new Float32Array(16);
  for(let i=0;i<16;i++){curlA[i]=sin(i*tau/15);curlB[i]=cos(i*tau/15)}
  let unfolded=false;
  function tailPose(t,s,fall,bow){
    if(s<=.001&&!unfolded)return;
    unfolded=s>.001;
    if(!unfolded){
      tailPos.array.set(tucked);
    }else{
      // Reorient each cross section along the curve without allocating a new
      // TubeGeometry each frame. The white tip curls forward when attentive.
      const sweep=.125*sin(t*3.1)+.052*sin(t*1.82);
      for(let i=0,k=0;i<=80;i++){
        const u=i/80,r=(.084-.042*u)*Math.sqrt(1-ease((u-.84)/.16)**2);
        const turn=.9-.60*bow+.36*sin(t*2.15)*u;
        const y=(1-fall)*(.616*u+.16*sin(2.1*u)-.122*sin(u*7.7))-.19*fall*u;
        const z=-(.582+.4*fall)*u-.15*sin(u*3.5)+.22*turn*Math.pow(u,4);
        const x=u*sweep+.18*sin(u*2.8)*sin(t*1.82)+.073*sin(5*u+t*4.35)*u*u;
        const dy=(1-fall)*(.616+.336*cos(2.1*u)-.9394*cos(u*7.7))-.19*fall;
        const dz=-(.582+.4*fall)-.525*cos(u*3.5)+.88*turn*u*u*u;
        const n=max(.02,hypot(dy,dz));
        for(let j=0;j<16;j++,k+=3){
          const d=r*curlA[j]/n;
          tailPos.array[k]=lerp(tucked[k],x+r*curlB[j],s);
          tailPos.array[k+1]=lerp(tucked[k+1],y-d*dz,s);
          tailPos.array[k+2]=lerp(tucked[k+2],z+d*dy,s);
        }
      }
    }
    tailPos.needsUpdate=true;tailGeo.computeVertexNormals();
  }
  const stride=1.19;
  let phase=0,stir=0,activity=0,playPose=0;
  function pose(t,s,pace,jump,arc,bow,crouch,alert){
    tick(t);
    const active=s>.004;
    limbs.visible=chest.visible=active;
    hindFeet.forEach(f=>f.visible=active);
    const wave=sin(phase*tau*2);
    const shoulder=.611+.024*pace*wave-.29*bow-.17*crouch+.062*jump;
    const hip=.617-.018*pace*wave+.106*bow-.19*crouch-.04*jump;
    trunk.position.set(.069*(1-s),lerp(trunk.position.y,.18+.5*(shoulder+hip),s),-.047*(1-s));
    trunk.scale.x=lerp(trunk.scale.x,.561+.07*jump+.049*bow,s);
    trunk.scale.y=lerp(trunk.scale.y,.259+.004*sin(t*2.9),s);
    trunk.scale.z=lerp(trunk.scale.z,.246,s);
    trunk.rotation.order='YXZ';
    trunk.rotation.set(0,lerp(.18,-Math.PI/2+.033*sin(phase*tau)*pace,s),lerp(.098,Math.atan2(shoulder-hip,.735)+.17*jump*arc,s));
    chest.scale.set(.215*s,.296*s,.247*s);
    chest.position.set(0,shoulder+.061,.298+.082*bow);
    tailRoot.position.set(.419*(1-s),lerp(.297,hip+.244,s),lerp(-.12,-.404-.071*jump,s));
    tailRoot.rotation.x*=1-s;tailRoot.rotation.y*=1-s;
    tailPose(t,s,jump,bow);
    const look=alert+.16*pace;
    head.position.x=lerp(head.position.x,.017*pace*sin(phase*tau)+.032*sin(t*2.6)*look,s);
    head.position.y=lerp(head.position.y+.053*alert,shoulder+.962-.612+.016*wave*pace+.013*sin(2*t)+.013*look-.091*bow,s);
    head.position.z=lerp(.168,.504+.045*bow+.061*jump,s);
    head.rotation.x=lerp(head.rotation.x-.08*alert,-.045+.14*bow-.21*look-.11*jump*arc+.042*sin(phase*tau)*pace,s);
    head.rotation.y=lerp(head.rotation.y,.211*look*sin(t*2.42)+.074*sin(phase*tau),s);
    head.rotation.z=lerp(head.rotation.z,.048*sin(t*3.81)*look,s);
    const blink=1-ease((.105-abs((t%3.925)-.12))/.08);
    const open=max(alert,s)*blink*(1-.82*bow);
    for(let i=0;i<2;i++){
      eyes[i].visible=open<.17;irises[i].visible=!eyes[i].visible;
      irises[i].scale.y=max(.15,open);
      ears[i].rotation.y=(i?1:-1)*(.13+.10*sin(t*2.04+i)*open+.22*jump);
    }
    for(let i=0;i<4;i++){
      const front=i<2,sign=i%2?1:-1;
      const a=(phase+((i%2)*.5)+(front?0:.65))%1;
      // Feet stay at fixed world coordinates on the stance interval.
      const swing=max(0,(a-.53)/.47);
      const reach=(a<.53?.265-a:-.265+.53*ease(swing))*stride;
      const swingHeight=.139*pace*sin(Math.PI*swing);
      const height=(front?shoulder:hip),side=sign*(front?.131:.146);
      const base=front?.304:-.326;
      const z=base+reach*pace+(front?.44:-.18)*bow+(front?.182:-.23)*jump;
      const y=.054+swingHeight+jump*(front?.15+.1*arc:.16-.12*arc)+((front&&i===0)?.13*playPose:0);
      if(front){
        const o=paws[i];
        o.position.x=lerp(i?-.133:-.359,side,s);
        o.position.y=lerp(o.position.y,y+.18,s);
        o.position.z=lerp(o.position.z,z,s);
        o.rotation.y=lerp(-.23,-sign*.04,s);
        o.rotation.x=.34*sin(swing*tau)*pace;
        o.scale.set(1-.24*s,1-.08*s,1-.17*s);
      }else hindFeet[i-2].position.set(side,y,z+.03);
      if(!active)continue;
      for(let j=0;j<rings;j++){
        const u=j/(rings-1),knee=sin(u*Math.PI),bend=front?-.11*knee:.108*sin(tau*u);
        const x=side*(1+.09*knee);
        const h=lerp(height+.12,y,u)*s+.18*(1-s);
        const v=lerp(base,z,u)+bend*(1-.51*jump);
        const radius=(front?ankle:thigh)[j]*ease(s/.58);
        for(let k=0;k<sides;k++){
          const n=((i*rings+j)*sides+k)*3;
          vertices[n]=x+radius*cos(k*tau/sides);
          vertices[n+1]=h;
          vertices[n+2]=v+radius*sin(k*tau/sides);
        }
      }
    }
    if(active){legs.attributes.position.needsUpdate=true;legs.computeVertexNormals()}
  }
  // The graph uses clear corridors. Elevated seats have their own launch points.
  // A move request during an arc waits until all four paws have landed.
  const nodes={
    nest:[0,0,0],step:[2.7,3.54,.014],cross:[2.91,5.25,.014],rug:[.12,5.52,.014],
    playL:[-2.41,5.59,.014],playR:[2.29,5.98,.014],hall:[-7.03,5.14,.014],
    door:[-11.19,5.53,.014],base:[-13.25,5.52,.014],loft:[-13.25,3.39,1.091],
    bed:[-13.31,.91,2.127],aisle:[-2,13.82,.014],edge:[2.36,9.78,.064],
    sofa:[.34,10.972,1.268]
  };
  const ground=['cross','rug','playL','playR','hall','aisle'];
  const defaults=Object.fromEntries(ground.map(key=>[key,nodes[key].slice()]));
  let bypass=[],destination='',pathKey='';
  const graph={},jumpEdges=new Set();
  for(const [a,b,j] of [
    ['nest','step',1],['step','cross'],['cross','rug'],['cross','aisle'],['aisle','edge'],['edge','sofa',1],
    ['rug','playL'],['rug','playR'],['cross','playR'],['playL','playR'],['playL','hall'],['hall','door'],
    ['door','base'],['base','loft',1],['loft','bed',1]
  ]){
    (graph[a]??=[]).push(b);(graph[b]??=[]).push(a);
    if(j){jumpEdges.add(a+b);jumpEdges.add(b+a)}
  }
  function route(from,to){
    let paths=[[from]];const seen=new Set([from]);
    while(paths.length){
      const path=paths.shift();
      for(let next of graph[path[path.length-1]]){
        if(next===to)return path[1]||next;
        if(!seen.has(next)){seen.add(next);paths.push([...path,next])}
      }
    }
  }
  const status={nest:'书桌猫窝',sofa:'沙发',bed:'卧室',rug:'客厅'};
  const api=window.CatLife;
  let at='nest',want=at,move=null,turn=0,rise=0,stretch=0,rest=0,wake=0,elapsed=0,auto=9,mode='',hour=12,playing=0,cycle=0;
  let last='nest',level=1;
  const state=()=>({at,where:status[at]||'过道',want:status[want]||'客厅',travel:!!move||want!==at,playing:!!playing,mode,level,position:[body.position.x,body.position.z,body.position.y-floor],paused:!!api?.resting?.()});
  function command(id){
    if(id==='stroke'){
      stroke();wake=3.12;auto=max(13,auto);return;
    }
    if(id==='stay'){
      playing=0;want=move?.to||at;auto=18;lure.visible=false;return;
    }
    if(id==='play'||id in status){
      playing=id==='play'?3:0;want=playing?'playL':id;auto=32;
      wake=3;rest=0;stroke();
    }
  }
  function face(target,dt){
    const d=angle(turn,target);
    turn+=min(1,dt*7)*d;return abs(d);
  }
  function frame(t,dt,current,s,couch,paths){
    if(couch){
      const offset=(x,z,y)=>[couch.position.x+x*cos(couch.rotation.y)+z*sin(couch.rotation.y),couch.position.z+z*cos(couch.rotation.y)-x*sin(couch.rotation.y),y+couch.position.y-.054];
      nodes.sofa=offset(.37,-.46,1.268);nodes.edge=offset(1.81,-1.8,.064);
      if(paths){
        if(!document.body.classList.contains('styling')&&pathKey===''){
          for(const k of ground)nodes[k]=paths.nearby(defaults[k]);
          pathKey='ready';
        }else if(document.body.classList.contains('styling'))pathKey='';
        nodes.edge=paths.nearby(nodes.edge);
      }
    }
    dt=Math.min(.09,Math.max(0,dt||0));
    hour=s?.clockHour??new Date().getHours();
    level=s?.floor??1;
    const desktop=current==='desk';
    // Cushions move in layout mode. Read the actual saved coordinate every frame.
    const home=nodes.nest;
    home[0]=cat.position.x;home[1]=cat.position.z;home[2]=cat.position.y+.18*cat.scale.y-floor;
    nodes.step[0]=(home[0]<0?-1:1)*max(2.08,min(3.82,abs(home[0])));
    nodes.step[1]=home[0]<0?5.05:3.59;
    if(paths)nodes.step=paths.nearby(nodes.step);
    // The camera cut doesn't move the animal. Finish the current step (or
    // jump), then come home via the same route used in the full apartment.
    if(mode!==current&&desktop){
      playing=0;auto=9;
      if(!api?.resting?.()){want='nest';rest=0}
    }
    if(mode!==current&&!mode)turn=cat.rotation.y;
    mode=current;
    elapsed+=dt;
    if(elapsed>=.6){elapsed=0;api?.refresh?.()}
    wake=max(0,wake-dt);rest=max(0,rest-dt);
    if(!desktop&&!move&&at===want&&!playing&&!api?.resting?.()){
      auto-=dt;
      if(auto<=0){
        cycle++;
        const night=hour<7||hour>21;
        want=at==='nest'?(night?'bed':'sofa'):at==='bed'?'nest':at==='sofa'?(cycle%3===0?'bed':'nest'):'nest';
        auto=25+(night?26:0)+10*sin(cycle*6.015);
        if(night&&want==='bed')auto+=14;
      }
    }
    const from=nodes[at];
    let x=from[0],z=from[1],y=from[2],shadeY=y,air=0,arc=0,crouch=0,bow=0,pace=0;
    if(!move&&at!==want&&!rest){
      if(rise<1){
        rise=min(1,rise+dt*1.91);
        stretch=1;
      }else if(stretch>0){
        stretch=max(0,stretch-dt*1.26);bow=sin(stretch*Math.PI);
      }else{
        if(!destination){
          destination=route(at,want);
          if(paths&&!jumpEdges.has(at+destination))bypass=paths.detour(from,nodes[destination]);
        }
        let next=destination;
        if(bypass.length){
          next=at==='detourA'?'detourB':'detourA';
          nodes[next]=bypass[0];
        }
        const p=nodes[next],jump=jumpEdges.has(at+next);
        const d=hypot(p[0]-x,p[1]-z);
        const yaw=Math.atan2(p[0]-x,p[1]-z);
        const delta=face(yaw,dt);
        if(delta<.145){
          if(bypass.length)bypass.shift();else destination='';
          move={from:at,to:next,d,jump,u:0,duration:jump?.65+d*.062:max(.04,d/(playing?3.5:2.45)),yaw};
        }
      }
    }
    if(move){
      const leg=move,to=nodes[leg.to];
      face(leg.yaw,dt);
      const prev=leg.u;
      leg.u=min(1,leg.u+dt/leg.duration);
      let u=leg.u;
      if(leg.jump){
        crouch=sin(Math.PI*min(1,u/.175))*.88+.66*Math.max(0,sin(Math.PI*min(1,max(0,(u-.848)/.152))));
        u=max(0,min(1,(u-.142)/.726));air=4*u*(1-u);
        arc=1-2*u;
        const dy=to[2]-y;
        y+=dy*u+(.99+.247*abs(dy))*air;
        shadeY=dy>0?(u>.62?to[2]:from[2]):(u>.31?to[2]:from[2]);
      }else{
        const sway=p=>p-sin(p*tau)*.085;
        const dist=(sway(u)-sway(prev))*leg.d;
        u=sway(u);
        phase=(phase+dist/stride)%1;pace=.82+.18*sin(Math.PI*u);
        y=shadeY=lerp(from[2],to[2],u);
      }
      x=lerp(x,to[0],u);z=lerp(z,to[1],u);
      if(leg.u===1){
        at=leg.to;move=null;
        if(playing&&at===want){
          playing--;rest=.48;playPose=1;
          want=playing?(at==='playL'?'playR':'playL'):'rug';
        }
        if(at===want){
          rest=1.26;wake=1.65;
          if(status[at]&&last!==at){last=at;api?.arrived?.(status[at])}
        }
      }
    }else if(at===want){
      stretch=0;
      if(!rest)rise=max(0,rise-dt*1.375);
      const yaw=at==='nest'?cat.rotation.y:at==='sofa'?Math.PI-.13+(couch?.rotation.y||0):at==='bed'?.25:-.31;
      face(yaw,dt);
    }
    const base=at==='nest'?cat.scale.x:1.04;
    const scale=move?lerp(base,move.to==='nest'?cat.scale.x:1.04,ease(move.u)):base;
    body.position.set(x,y+floor,z);body.rotation.y=turn;body.scale.setScalar(scale);
    // The compact workstation has no distant furniture. Only render the
    // final approach in that view; the full route still runs off camera.
    body.visible=(!desktop||at==='nest'||at==='step'||move?.to==='step')&&(level===1||level===2);
    shadow.visible=body.visible&&(at!=='nest'||!!move)&&air<.6;
    shadow.position.set(x,floor+shadeY+.012,z);
    shadow.material.opacity=.78*(1-min(1,air*1.63));
    shadow.scale.set(1.82-rise*.36,1.42+rise*.66,1);
    activity=lerp(activity,pace,min(1,dt*13));playPose=max(0,playPose-3.1*dt);
    stir=lerp(stir,wake>.4?1:0,min(1,dt*7));
    pose(t,ease(rise),activity,air,arc,bow,crouch,stir*(1-ease((wake-1.6)/.83)));
    lure.visible=!!playing&&!desktop&&level===1;
    if(lure.visible){
      const item=nodes[want];
      lure.rotation.y=sin(t*9)*1.1;lure.position.set(item[0]+sin(t*6)*.25,floor+.19+.105*sin(t*8),item[1]+.15*cos(t*5));
    }
  }
  api?.connect({command,state});
  frame(0,0,'plan',{});
  return {body,update:frame};
}
