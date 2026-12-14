import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function vinyl(THREE, desk) {
  const T=THREE, PI=Math.PI, tau=2*PI;
  const group=(name,x=0,y=0,z=0)=>{
    const g=new T.Group();g.name=name;g.position.set(x,y,z);return g;
  };
  let seed=57;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function texture(size,paint){
    const surface=document.createElement('canvas');
    surface.width=surface.height=size;
    paint(surface.getContext('2d'),size);
    const map=new T.CanvasTexture(surface);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const material=(color,roughness=.54,metalness=0,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
  function mesh(g,geo,m,x,y,z){
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  }
  const box=(g,m,x,y,z,w,h,d,r=0)=>mesh(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
  const cyl=(g,m,x,y,z,r,h,n=48,rBase=r)=>mesh(g,new T.CylinderGeometry(r,rBase,h,n),m,x,y,z);
  const front=(g,m,x,y,z,r,d,n=48,rBase=r)=>{
    const p=cyl(g,m,x,y,z,r,d,n,rBase);p.rotation.x=PI/2;return p;
  };
  function hoop(g,m,x,y,z,r,t,flat=false){
    const p=mesh(g,new T.TorusGeometry(r,t,8,64),m,x,y,z);
    if(flat)p.rotation.x=-PI/2;
    return p;
  }
  function pipe(g,m,r,points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return mesh(g,new T.TubeGeometry(curve,32,r,10,false),m,0,0,0);
  }
  // Flatten only parts that move together. Keep the LP as its own pivot.
  function batch(g){
    g.updateWorldMatrix(true,true);
    const inverse=g.matrixWorld.clone().invert(), bins=new Map();
    g.traverse(node=>{
      if(!node.isMesh)return;
      const geo=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,node.matrixWorld));
      if(!bins.has(node.material))bins.set(node.material,[]);
      bins.get(node.material).push(geo);
      node.geometry.dispose();
    });
    g.clear();
    for(const [mat,list] of bins){
      const merged=mergeGeometries(list);
      list.forEach(geo=>geo.dispose());
      const object=new T.Mesh(merged,mat);
      object.castShadow=object.receiveShadow=true;
      g.add(object);
    }
  }
  const woodMap=texture(512,(c,s)=>{
    c.fillStyle='#98502c';c.fillRect(0,0,s,s);
    for(let j=0;j<1550;j++){
      const v=rnd()*s;
      c.lineWidth=.3+rnd()*2.35;
      c.strokeStyle=rnd()<.49?'rgba(255,187,97,.12)':'rgba(48,13,4,.16)';
      c.beginPath();
      for(let x=0;x<=s;x+=4){
        const y=v+4*Math.sin(x*.016+v*.013)+6*Math.cos(x*.008-v*.033)+.45*rnd();
        c.lineTo(x,y);
      }
      c.stroke();
    }
  });
  const walnut=material(0xffecdd,.42,.03,woodMap), rosewood=material(0xcda79b,.41,.02,woodMap);
  const carbon=material(0x191619,.48,.15), rubber=material(0x101013,.8), cone=material(0x3c3330,.61);
  const nickel=material(0xeee3d0,.28,.58), brass=material(0xe69c47,.32,.56), bronze=material(0x81452c,.46,.25);
  const gunmetal=material(0x64554d,.37,.49), paper=material(0xdbbb8a), lamp=material(0xff7724);
  lamp.emissive.setHex(0xfe4d09);lamp.emissiveIntensity=1.4;
  const player=group('Record console',2.55,0,.35), disc=group('Vinyl',-.155,.353,-.016);
  for(const x of [-.665,.665])for(const z of [-.51,.51]){
    cyl(player,rubber,x,.043,z,.082,.086,24);
    cyl(player,nickel,x,.055,z,.084,.038,24);
  }
  box(player,carbon,0,.088,0,1.553,.072,1.233,.019);
  box(player,walnut,0,.187,0,1.6,.192,1.28,.022);
  box(player,rosewood,0,.244,.636,1.563,.007,.009);
  box(player,rosewood,0,.127,.636,1.563,.006,.009);
  box(player,brass,-.586,.184,.643,.245,.057,.011,.005);
  box(player,carbon,-.586,.184,.65,.226,.045,.006);
  for(let i=0;i<4;i++)box(player,brass,-.664+i*.021,.184,.655,.014,.027,.004).rotation.z=-.3;
  box(player,brass,-.553,.184,.655,.106,.006,.003);
  for(const x of [-.751,.751])for(const z of [-.592,.592]){
    cyl(player,gunmetal,x,.285,z,.017,.006,12);
    box(player,rubber,x,.288,z,.019,.002,.004).rotation.y=x+z;
  }
  const px=disc.position.x,pz=disc.position.z;
  cyl(player,carbon,px,.303,pz,.561,.039,96);
  cyl(player,nickel,px,.326,pz,.553,.033,96);
  cyl(player,rubber,px,.344,pz,.542,.013,96);
  for(let i=0;i<110;i++){
    const a=i*tau/110;
    box(player,gunmetal,px+Math.sin(a)*.553,.327,pz+Math.cos(a)*.553,.013,.018,.002).rotation.y=a;
  }
  const press=texture(1024,c=>{
    c.translate(512,512);
    c.fillStyle='#151219';c.fillRect(-512,-512,1024,1024);
    for(let i=0;i<900;i++){
      const a=i*tau/900;
      const k=Math.pow(Math.abs(Math.cos(a+.34)),25);
      const f=Math.pow(Math.abs(Math.sin(a+.51)),15);
      c.fillStyle='rgba(255,180,100,'+(k*.33)+')';
      c.beginPath();c.moveTo(0,0);c.arc(0,0,512,a,a+.009);c.fill();
      c.fillStyle='rgba(139,157,230,'+(f*.27)+')';c.fill();
    }
    for(let r=130;r<510;r+=1.7){
      c.strokeStyle=rnd()>.5?'#eac9bc2b':'#03030a98';
      c.lineWidth=.72+rnd();
      c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    for(const r of [197,278,382,469,490]){
      c.strokeStyle='#09070eaa';c.lineWidth=5;
      c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    c.fillStyle='#fa7333';c.beginPath();c.arc(0,0,169,0,tau);c.fill();
    c.strokeStyle='#ffc67b';c.lineWidth=3;c.beginPath();c.arc(0,0,163,0,tau);c.stroke();
    c.fillStyle='#401f1b';c.textAlign='center';c.font='bold 34px Georgia';c.fillText('Stillroom',0,-73);
    c.font='bold 15px Arial';c.fillText('33 ⅓',-104,4);c.fillText('A',109,4);c.fillText('N O C T U R N E',0,107);
    c.fillRect(-106,64,212,2);
    for(let j=0;j<4;j++)c.fillRect(-61,76+j*5,122,2);
  });
  cyl(disc,carbon,0,.002,0,.533,.012,96);
  mesh(disc,new T.CircleGeometry(.531,96),material(0xffffff,.32,.18,press),0,.009,0).rotation.x=-PI/2;
  cyl(player,nickel,px,.377,pz,.012,.041,16);
  // Counterweight, gimbal, curved tonearm, cartridge and the needle tip.
  const armX=.551,armZ=-.355;
  for(const [h,r,d,m] of [[.302,.127,.038,carbon],[.326,.106,.018,nickel],[.378,.082,.085,gunmetal],[.431,.105,.041,carbon],[.459,.079,.017,brass],[.494,.067,.055,carbon],[.523,.036,.01,nickel]]){
    cyl(player,m,armX,h,armZ,r,d,32);
  }
  const arm=group('Tonearm',armX,.473,armZ);arm.rotation.y=-.47;player.add(arm);
  front(arm,nickel,0,0,-.135,.022,.232);
  front(arm,carbon,0,0,-.202,.069,.103,32);
  front(arm,nickel,0,0,-.15,.07,.022,32);
  front(arm,brass,0,0,-.235,.07,.009,32);
  pipe(arm,nickel,.018,[[0,0,0],[0,0,.18],[-.006,-.003,.364],[-.078,-.029,.574],[-.072,-.038,.643]]);
  front(arm,carbon,-.071,-.038,.635,.027,.046,18);
  box(arm,carbon,-.07,-.048,.713,.089,.042,.132,.008);
  box(arm,nickel,-.07,-.025,.713,.072,.009,.109,.003);
  box(arm,brass,-.07,-.077,.74,.061,.022,.058);
  box(arm,lamp,-.07,-.079,.769,.055,.008,.004);
  cyl(arm,carbon,-.07,-.098,.748,.003,.022,8);
  pipe(arm,nickel,.006,[[-.035,-.036,.73],[.017,-.01,.73],[.043,-.009,.73]]);
  cyl(player,carbon,.527,.339,-.086,.023,.109);
  box(player,nickel,.527,.4,-.086,.091,.016,.021);
  for(const [x,z,r] of [[.62,.412,.089],[.468,.449,.039],[-.651,.488,.042]]){
    cyl(player,carbon,x,.295,z,r+.008,.024,32);
    cyl(player,nickel,x,.332,z,r,.062,40);
    cyl(player,gunmetal,x,.366,z,r*.929,.009,40);
    box(player,paper,x,.372,z-r*.61,.006,.003,r*.481);
    for(let i=-3;i<=3;i++){
      const a=i*.49;
      box(player,brass,x+Math.sin(a)*(r+.023),.285,z-Math.cos(a)*(r+.023),.004,.002,.012).rotation.y=-a;
    }
  }
  box(player,carbon,.625,.287,.147,.036,.006,.236,.003);
  box(player,nickel,.625,.305,.171,.083,.04,.042,.006);
  cyl(player,lamp,.467,.29,.536,.012,.014,12);
  batch(player);batch(disc);player.add(disc);desk.add(player);

  const speaker=group('Bookshelf speaker',3.48,0,-.9);speaker.rotation.y=-.144;
  box(speaker,walnut,0,.572,0,.74,1.14,.62,.025);
  box(speaker,rosewood,0,.575,.313,.704,1.09,.023,.009);
  box(speaker,carbon,0,.574,.327,.658,1.047,.014,.011);
  for(const [y,r] of [[.385,.296],[.854,.161]]){
    front(speaker,gunmetal,0,y,.34,r,.026);
    front(speaker,rubber,0,y,.356,r*.961,.021);
    hoop(speaker,bronze,0,y,.365,r*.923,.006);
    hoop(speaker,carbon,0,y,.371,r*.766,r*.09);
    const paperCone=mesh(speaker,new T.CylinderGeometry(r*.7,r*.26,.044,64,1,true),cone,0,y,.349);
    paperCone.rotation.x=PI/2;paperCone.material.side=T.DoubleSide;
    for(let i=0;i<6;i++) {
      const a=(i+.5)*tau/6;
      front(speaker,gunmetal,Math.cos(a)*r*.876,y+Math.sin(a)*r*.876,.37,.009,.008,8);
    }
    const cap=mesh(speaker,new T.SphereGeometry(r*.342,28,14),y>.5?gunmetal:rubber,0,y,.357);
    cap.scale.z=.65;
  }
  for(const x of [-.294,.294]) for(const y of [.088,1.049]) front(speaker,gunmetal,x,y,.339,.013,.008,8);
  box(speaker,brass,0,.072,.34,.103,.022,.008);
  box(speaker,carbon,0,.072,.346,.076,.007,.004);
  // Printed jacket: evening light over three receding mountain ridges.
  const jacket=texture(512,(c,s)=>{
    const sky=c.createLinearGradient(0,0,0,s);
    sky.addColorStop(0,'#455b85');sky.addColorStop(.49,'#f3a864');sky.addColorStop(.7,'#ffe897');
    c.fillStyle=sky;c.fillRect(0,0,s,s);
    c.fillStyle='#fff5c1';c.beginPath();c.arc(306,239,109,0,tau);c.fill();
    for(const [j,ink] of ['#9c5846','#503450','#1a2135'].entries()){
      c.fillStyle=ink;c.beginPath();c.moveTo(0,512);let d=0;
      for(let x=0;x<=512;x+=3){
        d=.86*d+6*(rnd()-.5);
        c.lineTo(x,246+69*j+76*Math.sin(x*.009+2*j+4.7)+d);
      }
      c.lineTo(512,512);c.fill();
    }
    c.fillStyle='#fff3ca';c.font='italic bold 67px Georgia';c.fillText('Afterglow',28,82);
    c.font='18px Arial';c.fillText('E V E N I N G   S E S S I O N S',32,117);
    for(let j=0;j<9;j++){
      const x=108+132*rnd(),y=132+rnd()*72;
      c.strokeStyle='#492f30';c.lineWidth=2;c.beginPath();c.moveTo(x-8,y);c.lineTo(x,y+4);c.lineTo(x+8,y-2);c.stroke();
    }
    c.strokeStyle='#fcddae';c.strokeRect(14,14,484,484);
  });
  const inks=[0xa74931,0xce9943,0x385056,0xe6be82,0x1a242e,0xb65136,0x335066];
  for(let i=0;i<inks.length;i++){
    const h=.879+.013*(i%3), jacketGroup=group('LP jacket',-.542-i*.045,.006,-.047+i*.007);
    jacketGroup.rotation.order='YXZ';jacketGroup.rotation.y=.219;jacketGroup.rotation.z=-.045-i*.004;
    speaker.add(jacketGroup);
    box(jacketGroup,material(inks[i]),0,h/2,0,.033,h,.878,.003);
    box(jacketGroup,paper,0,h-.003,0,.018,.007,.851);
    for(const y of [.053,.113,.719,.784])box(jacketGroup,i===3?carbon:paper,0,y,.44,.028,.013,.003);
    if(i===inks.length-1){
      const cover=mesh(jacketGroup,new T.PlaneGeometry(.873,h-.006),material(0xffffff,.72,0,jacket),-.017,h/2,0);
      cover.rotation.y=-PI/2;
    }
  }
  batch(speaker);desk.add(speaker);
  return {player,disc,speaker};
}
