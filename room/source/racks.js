import * as T from 'three';

export function rackView(canvas,{graph,onSelect}){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.04,140);
  scene.background=new T.Color(0x101923);scene.fog=new T.FogExp2(0x0d1520,.020);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eventScope=new AbortController(),on=(target,key,handler)=>target.addEventListener(key,handler,{signal:eventScope.signal});
  const P=T.Vector3,cap=T.MathUtils.clamp;
  const standard=(color,metalness=.46,roughness=.54)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const unlit=(color,extra={})=>new T.MeshBasicMaterial({color,...extra});
  const plates=new Map(),unit=new T.BoxGeometry(),meshes=[],units=[],port=new Map(),streams=[];
  function stamp(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
  }
  function obj(g,m,x=0,y=0,z=0){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;
  }
  function box(m,x,y,z,w,h,d){
    if(!plates.has(m))plates.set(m,[]);
    plates.get(m).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
  }
  function face(m,x,y,z,w,h){return obj(new T.PlaneGeometry(w,h),m,x,y,z)}
  function wire(m,points,r,n=18){
    const curve=new T.CatmullRomCurve3(points, false,'centripetal');
    const o=obj(new T.TubeGeometry(curve,n,r,6,false),m);
    return {curve,o}
  }
  function moveLight(x,y,z,color,intensity,reach){
    const l=new T.PointLight(color,intensity,reach,1.8);l.position.set(x,y,z);scene.add(l)
  }
  const ambient=new T.HemisphereLight(0xd9eaff,0x939797,1.38);scene.add(ambient);
  const key=new T.DirectionalLight(0xd3efff,1.68);key.position.set(1,4,3);scene.add(key);
  const iron=standard(0x253241),shadow=standard(0x0a1018),blue=standard(0x42546a),
   steel=standard(0xa6b8bf,.77,.32),gun=standard(0x536677,.55,.44),bronze=standard(0xc49356,.72,.36),
   dark=unlit(0x0a1119),cyan=unlit(0x73f7d8),honey=unlit(0xffbf73),white=unlit(0xd2fbff),
   bolt=standard(0xb1b5b5,.8,.44),ceramic=standard(0x202c38,.16,.7);
  const halo=stamp(96,96,c=>{
    const f=c.createRadialGradient(48,48,1,48,48,48);
    [[0,'#fff'],[.25,'#ffffff8f'],[.55,'#ffffff37'],[1,'#ffffff00']].forEach(([n,k])=>f.addColorStop(n,k));
    c.fillStyle=f;c.fillRect(0,0,96,96);
  });
  const soft=(x,y,z,w,h,color,opacity,flat=false)=>{
    const mat=unlit(color,{map:halo,transparent:true,opacity,depthWrite:false,blending:color?T.AdditiveBlending:T.NormalBlending});
    const p=face(mat,x,y,z,w,h);if(flat)p.rotation.x=-Math.PI/2;return p;
  };
  const n=graph.nodes.length,cols=n===1?1:Math.max(2,Math.ceil(n/7)),rows=Math.ceil(n/cols),
    pitch=4.64,width=(cols-1)*pitch+3.45,height=Math.max(5.35,1.81+rows*1.03),spacing=(height-1.87)/rows;
  const startX=-(cols-1)*pitch/2;
  const vent=stamp(256,96,c=>{
    c.fillStyle='#283544';c.fillRect(0,0,256,96);
    for(let i=0;i<32;i++)for(let j=0;j<12;j++){
      const u=i*8+(j%2?4:0),v=j*8+3;
      c.beginPath();c.arc(u,v,2.7,0,Math.PI*2);c.fillStyle='#0a111b';c.fill();c.strokeStyle='#435369';c.stroke();
    }
  });
  vent.wrapS=vent.wrapT=T.RepeatWrapping;vent.repeat.set(2,2);
  const grille=unlit(0xb6b8c2,{map:vent});
  // Raised access floor, overhead rails, return-air grilles and a warm service aisle.
  const floor=stamp(512,512,c=>{
    c.fillStyle='#293644';c.fillRect(0,0,512,512);
    for(let i=0;i<18000;i++){
      c.fillStyle=i%2?'#ffffff0d':'#0000001c';
      c.fillRect((117*i+.073*i*i)%512,(31*i+.011*i*i)%512,3,1)
    }
    c.strokeStyle='#0f1822';c.lineWidth=7;c.strokeRect(0,0,512,512);
    c.strokeStyle='#485563';c.lineWidth=1;c.strokeRect(4,4,504,504);
    for(const x of [18,494])for(const y of [18,494]){
      c.fillStyle='#111f2c';c.beginPath();c.arc(x,y,5,0,2*Math.PI);c.fill();
    }
  });
  floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(32,32);
  const vinyl=standard(0xffffff,.34,.3);vinyl.map=floor;
  face(vinyl,0,0,0,56,56).rotation.x=-Math.PI/2;
  const wallZ=-4.5;
  box(iron,0,height*.59,wallZ-.22,65,height*1.55,.34);
  box(iron,0,height+2.35,1,55,.34,15);
  for(let i=-16;i<=16;i++){
    const x=i*1.65;
    box(blue,x,height*.58,wallZ,.06,height*1.4,.15);
    if(!(i%3)){
      const vents=face(grille,x+.8,height*.76,wallZ+.01,1.43,height*.36);
      box(steel,x+.8,height*.555,wallZ+.06,1.52,.04,.06);
      box(white,x+.8,height*.52,wallZ+.065,1.17,.029,.035);
      soft(x+.8,height*.52,wallZ+.1,1.82,.58,0xbce7ff,.27);
    }
    box(shadow,x+.8,height+1.79,-.67,1.47,.38,7.3);
    box(gun,x+.8,height+1.59,-.67,1.47,.047,7.3);
    if(!(i%2))box(white,x+.8,height+1.54,-.74,.22,.059,6.8);
  }
  for(const s of [-1,1]){
    let x=s*(width*.5+1.34);
    box(blue,x,.042,-.8,.17,.08,6.7);box(honey,x,.089,-.8,.056,.02,6.7);
    box(iron,x,height*.5,wallZ+.33,.42,height,.5);
    box(honey,x,height*.54,wallZ+.6,.063,height*.84,.054);
    soft(x,height*.54,wallZ+.63,.96,height,0xff8844,.59);
    for(let k=0;k<15;k++)box(bronze,x+s*.34,.02,2.5-k*.4,.26,.02,.1);
    moveLight(x,2.6,-1.7,0xff8a4c,7,6);
    soft(x,.02,.4,2.2,7,0xff8645,.33,true)
  }
  box(iron,0,height+.63,-1.98,width+.89,.21,1.11);
  for(let i=0;i<3;i++)box(gun,0,height+.66+i*.115,-1.41,width+.9,.037,.055);
  for(let x=-width/2;x<=width/2;x+=.3)box(shadow,x,height+.7,-1.4,.054,.4,.06);
  moveLight(-1.6,height+.34,2,0x7dbaff,10,height+1);
  moveLight(1.3,1.43,3.8,0x4ab2bf,5,6);
  for(let col=0;col<cols;col++){
    const cx=startX+pitch*col,side=col<cols/2?1:-1;
    const alpha=String.fromCharCode(65+col);
    soft(cx,.018,-.63,6.3,5.25,0,.98,true);soft(cx,.02,1.1,3.8,4,0x47d7ff,.16,true);
    box(shadow,cx,.134,-.68,3.56,.252,2.8);
    box(gun,cx,.244,-.68,3.62,.092,2.87);
    box(iron,cx,height*.51,-.93,3.3,height-.25,2.4);
    box(dark,cx,height*.51,.277,3.19,height-.39,.14);
    box(gun,cx,height,-.87,3.49,.105,2.82);
    box(shadow,cx,height+.07,-.91,3.32,.08,2.58);
    for(let s of [-1,1]){
      const x=cx+s*1.59;
      box(blue,x,height*.52,.381,.13,height-.33,.26);
      box(steel,x+s*.035,height*.52,.522,.023,height-.42,.015);
      box(iron,x-s*.144,height*.52,.36,.175,height-.37,.24);
      box(white,x-s*.124,height-.36,.489,.088,.085,.028);
      for(let j=.49;j<height-.56;j+=.205){
        box(shadow,x-s*.15,j,.488,.085,.094,.035);
      }
      for(let j=0;j<3;j++){
        const wireX=x-s*(.095+j*.165);
        wire(j===0?bronze:shadow,[new P(wireX,height,-.24),new P(wireX,height+.44,-.34),new P(wireX-s*.58,height+.73,-1.3),new P(wireX-s*.86,height+.72,-2)],.047);
      }
    }
    const label=stamp(736,100,(c,w,h)=>{
      c.fillStyle='#29313c';c.fillRect(0,0,w,h);
      c.fillStyle='#e2f1f3';c.font='bold 54px monospace';c.fillText('RACK  '+alpha,23,70);
      c.fillStyle='#78d9c6';c.fillRect(400,42,42,10);
      c.fillStyle='#aec3ce';c.font='32px monospace';c.fillText('STILLROOM  01',465,60);
    });
    face(unlit(0xffffff,{map:label}),cx,height-.316,.511,2.67,.36);
    face(grille,cx,.55,.47,2.75,.39);
    box(cyan,cx,.284,.765,2.94,.028,.012);
    soft(cx,.303,.796,4,.46,0x59e8ef,.4);
    for(let row=0;row<rows;row++){
      const y=height-.89-(row+.5)*spacing;
      const node=graph.nodes[col*rows+row];
      if(!node){face(grille,cx,y,.46,2.54,spacing*.89);continue}
      const h=spacing*.91;
      box(blue,cx,y,.454,2.89,h,.34);
      box(shadow,cx,y,.58,2.77,h*.91,.184);
      box(gun,cx,y+h*.435,.69,2.74,.026,.049);
      box(iron,cx,y-h*.428,.69,2.74,.033,.049);
      // Captive screws, pull tabs, blanking plates, hot-swap drive bays.
      for(let s of [-1,1]){
        box(steel,cx+s*1.419,y,.7,.047,h*.617,.12);
        for(let j of [-1,1])box(bolt,cx+s*1.327,y+h*.327*j,.7,.038,.038,.027);
      }
      const drive=['db','storage','cache'].includes(node.type);
      for(let k=0;k<(drive?9:6);k++){
        const w=drive?.186:.28,x=cx-.425+w*k,bottom=y-h*.235;
        box(k%2===0?gun:blue,x,bottom,.739,w-.021,h*.271,.09);
        box(shadow,x,bottom,.787,w-.046,h*.18,.022);
        box(drive?bronze:steel,x,bottom-h*.056,.81,w*.57,h*.031,.035);
        box(cyan,x+w*.245,bottom+h*.077,.822,.025,.02,.012);
      }
      face(grille,cx-.973,y-h*.234,.787,.526,h*.262);
      const screen=stamp(744,108,()=>{}),mat=unlit(0xffffff,{map:screen});
      const screenMesh=face(mat,cx,y+h*.132,.705,2.5,h*.501);
      const hit=face(unlit(0xffffff,{visible:false}),cx,y,.835,2.85,h);
      hit.userData.id=node.id;meshes.push(hit);
      const led=unlit(0x80e8c1);
      const signal=obj(new T.BoxGeometry(.033,h*.74,.024),led,cx-1.315,y,.726);
      const jack=new P(cx+side*1.22,y-h*.221,.83);
      box(steel,jack.x,jack.y,.76,.14,.133,.125);
      box(shadow,jack.x,jack.y,.833,.11,.092,.03);
      port.set(node.id,{jack,side,cx,y,col});
      units.push({node,screen,led,screenMesh,signal,key:''});
    }
  }
  // Patch cables are routed between the faceplate sockets. Traffic pulses follow the same curves.
  const beadGeo=new T.SphereGeometry(.052,9,7),lightGeo=unlit(0xecfff8);
  for(const [index,e] of graph.edges.entries()){
    const src=port.get(e.a),dst=port.get(e.b),a=src.jack,b=dst.jack;
    const step=.065*(index%5),z=1.02+step;
    const bend=(v,delta,level)=>new P(v.jack.x+delta*v.side,v.jack.y,level);
    const path=[a,bend(src,.11,z)];
    if(src.col===dst.col){
      const offset=.64+step;
      path.push(bend(src,offset,z),bend(dst,offset,z));
    }else{
      const center=(a.x+b.x)*.5;
      if(Math.abs(a.x-b.x)>3.5){
        const y=.43+step;
        path.push(bend(src,.55,z),new P(a.x+.55*src.side,y,z),new P(b.x+.55*dst.side,y,z),bend(dst,.55,z));
      }else if(Math.abs(a.y-b.y)>.3){
        path.push(new P(center-step,a.y,z),new P(center+step,b.y,z));
      }else path.push(new P(center,a.y-.22-step,z));
    }
    path.push(bend(dst,.11,z),b);
    const material=unlit(0x368472),cable=wire(material,path,.017,28);
    const head=obj(beadGeo,lightGeo),trail=soft(0,0,0,.38,.38,0x63ffe1,.94);
    streams.push({e,cable,material,head,trail,offset:index*.28,active:false,speed:0})
  }
  for(const [m,matrices] of plates){
    const item=new T.InstancedMesh(unit,m,matrices.length);
    matrices.forEach((value,i)=>item.setMatrixAt(i,value));scene.add(item);
  }
  plates.clear();
  function update({model,selected,path,focusOnly}){
    for(const item of units){
      const n=item.node,m=model.metrics.get(n.id),chosen=selected===n.id;
      const color=m.offline||m.lost>.00001?'#ff8b67':m.load>.85?'#f4c278':'#76eed2';
      const caption=m.offline?'OFF':m.cap===Infinity?'IN':Math.round(m.load*100)+'%';
      const key=[chosen,color,caption].join('-');
      if(key===item.key)continue;item.key=key;
      item.led.color.set(chosen?'#f9d296':color);
      const c=item.screen.image.getContext('2d');
      c.fillStyle=chosen?'#384842':'#101e27';c.fillRect(0,0,744,108);
      if(chosen){c.strokeStyle='#d5b889';c.lineWidth=5;c.strokeRect(3,3,738,102)}
      c.fillStyle=chosen?'#ffdcac':'#8baebe';c.font='bold 41px monospace';c.fillText(n.label,20,70,97);
      c.fillStyle='#f0fbff';c.font='550 51px "Microsoft Yahei",sans-serif';
      const name=Array.from(n.name);c.fillText(name.slice(0,8).join('')+(name.length>8?'…':''),150,73,395);
      c.fillStyle=color;c.font='bold 49px monospace';c.textAlign='right';c.fillText(caption,717,73,147);c.textAlign='left';
      item.screen.needsUpdate=true;
    }
    for(const s of streams){
      const amount=model.flows.get(s.e.id),i=path.indexOf(s.e.a);
      const lit=i>=0&&path[i+1]===s.e.b;
      s.active=amount>0&&(lit||!focusOnly);
      s.cable.o.visible=!focusOnly||lit;
      s.material.color.set(!amount?0x5b4746:lit?0xdbb57d:0x437a80);
      s.trail.material.color.set(lit?0xffbe66:0x53ffed);
      s.head.visible=s.trail.visible=s.active;
      s.speed=.23+.079*Math.log10(amount+1);
      s.offset=lit?-i:s.e.a*.3;
      s.sequence=focusOnly?path.length-1:0;
    }
  }
  const pose={x:0,y:height*.47,yaw:-.102,pitch:.13,scale:1},target={...pose},pointer=new Map();
  let dragged=false,dist=0,w=0,h=0,base=12,raf,last=0;
  function reset(){Object.assign(target,{x:0,y:height*.47,yaw:-.102,pitch:.13,scale:1})}
  function zoom(factor){target.scale=cap(target.scale*factor,2.97/base,1.75)}
  function focus(id){
    const v=port.get(id);
    if(v)Object.assign(target,{x:v.cx,y:v.y,yaw:0,pitch:.015,scale:Math.min(1,Math.max(3.13,3.95/camera.aspect)/base)})
  }
  function resize(){
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2450000/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    base=Math.max((height+1.28)*1.69,(width+1.2)*1.39/camera.aspect)+1.2;
    zoom(1)
  }
  function frame(t){
    raf=requestAnimationFrame(frame);
    if(document.hidden)return;
    if(w!==canvas.clientWidth||h!==canvas.clientHeight)resize();
    const dt=Math.min(.09,.001*(t-last));
    const moving=Object.keys(target).some(k=>Math.abs(pose[k]-target[k])>.0001);
    if(!moving&&dt<.032)return;
    last=t;
    for(const k of Object.keys(target))pose[k]+=(target[k]-pose[k])*(reduce?1:1-Math.exp(-dt*13));
    const {x,y,yaw,pitch,scale}=pose;
    const actual=scale*base;
    camera.position.set(x+actual*Math.sin(yaw),cap(y+actual*Math.sin(pitch),.47,height+1.36),actual*Math.cos(yaw));
    camera.lookAt(x,y,0);
    for(const s of streams){
      if(!s.active)continue;
      const pos=reduce?.45:T.MathUtils.euclideanModulo(t*(s.sequence?.00097:.001*s.speed)+s.offset,s.sequence||1);
      s.head.visible=s.trail.visible=pos<=1;
      if(pos<=1){s.cable.curve.getPointAt(pos,s.head.position);s.trail.position.copy(s.head.position);s.trail.position.z+=.05}
    }
    renderer.render(scene,camera)
  }
  const ray=new T.Raycaster();
  function pick(e){
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera);
    return ray.intersectObjects(meshes,false)[0]?.object.userData.id
  }
  const pinch=()=>{const [a,b]=Array.from(pointer.values());return Math.hypot(a.x-b.x,a.y-b.y)};
  on(canvas,'pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);
    pointer.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});
    dragged=pointer.size>1;
    if(dragged)dist=pinch();
  });
  on(canvas,'pointermove',e=>{
    const p=pointer.get(e.pointerId);
    if(!p){canvas.style.cursor=pick(e)?'pointer':'grab';return}
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    if(pointer.size>1){const next=pinch();if(dist&&next)zoom(dist/next);dist=next;return}
    if(Math.hypot(p.x-p.startX,p.y-p.startY)>4)dragged=true;
    if(!dragged)return;
    canvas.style.cursor='grabbing';
    if(e.buttons===2||e.shiftKey||target.scale<.68){
      target.x=cap(target.x-dx*base*target.scale*.8/h,-width*.5,width*.5);
      target.y=cap(target.y+dy*base*target.scale*.8/h,.6,height-.5);
    }else{
      target.yaw=cap(target.yaw-dx*.004,-1.14,1.14);
      target.pitch=cap(target.pitch+dy*.004,-.51,.59)
    }
  });
  on(canvas,'pointerup',e=>{
    pointer.delete(e.pointerId);canvas.style.cursor='grab';
    if(!dragged&&e.button===0){const id=pick(e);if(id)onSelect(id)}
  });
  on(canvas,'pointercancel',e=>{dragged=true;pointer.delete(e.pointerId)});
  on(canvas,'contextmenu',e=>e.preventDefault());
  on(canvas,'wheel',e=>{e.preventDefault();zoom(Math.exp(cap(e.deltaY*(e.deltaMode?.04:.0018),-.35,.35)))});
  on(window,'keydown',e=>{
    if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='KeyW')zoom(.91);
    if(e.code==='KeyS')zoom(1.099);
    if(e.code==='KeyD'||e.code==='KeyA')target.x=cap(target.x+(e.code==='KeyD'?.32:-.32),-width*.5,width*.5);
    if(e.code==='KeyR')reset();
  });
  resize();frame(performance.now());
  function dispose(){
    eventScope.abort();cancelAnimationFrame(raf);
    const release=new Set();
    scene.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)release.add(o.geometry);
      if(o.material){release.add(o.material);if(o.material.map)release.add(o.material.map)}
    });
    release.forEach(r=>r.dispose());
    renderer.dispose();renderer.forceContextLoss();
  }
  return {update,zoom,focus,reset,dispose}
}
