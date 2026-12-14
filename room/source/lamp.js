import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function lamp(T, desk) {
  const tau = Math.PI * 2;
  const v = (...p) => new T.Vector3(...p);
  const up = v(0,1,0);
  let seed=0x38187;
  const random=()=> (seed = Math.imul(seed,1664525)+1013904223>>>0) / 4294967296;
  function group(parent,x,y,z,name){
    const obj = new T.Group();
    obj.position.set(x,y,z); obj.name=name; parent.add(obj); return obj;
  }
  function texture(w,h,draw){
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    draw(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=8;
    return t;
  }
  function mesh(parent,g,m,x=0,y=0,z=0) {
    const obj=new T.Mesh(g,m);
    obj.position.set(x,y,z); obj.castShadow=true; obj.receiveShadow=true;
    parent.add(obj); return obj;
  }
  const material=(color,metalness=.06,roughness=.51,extra={})=>
    new T.MeshStandardMaterial({color,metalness,roughness,...extra});
  function spun(parent,profile,m,x=0,y=0,z=0,n=64){
    return mesh(parent,new T.LatheGeometry(profile.map(([radius,h])=>new T.Vector2(radius,h)),n),m,x,y,z);
  }
  function cyl(parent,x,y,z,r,h,m,n=40){
    return mesh(parent,new T.CylinderGeometry(r,r,h,n),m,x,y,z);
  }
  function ring(parent,x,y,z,r,t,m){
    const obj=mesh(parent,new T.TorusGeometry(r,t,8,64),m,x,y,z);obj.rotation.x=-Math.PI/2;return obj;
  }
  function between(parent,p0,p1,w,m,depth=0){
    const a=v(...p0), b=v(...p1);
    const d=b.clone().sub(a);
    const g=depth?new RoundedBoxGeometry(w,d.length(),depth,2,.006):
      new T.CylinderGeometry(w,w,d.length(),16);
    const obj=mesh(parent,g,m,...a.lerp(b,.5).toArray());
    obj.quaternion.setFromUnitVectors(up,d.normalize());return obj;
  }
  function wire(parent,points,width,m,n=36){
    const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
    return mesh(parent,new T.TubeGeometry(curve,n,width,8,false),m);
  }

  // Rolled bronze. Fine variations follow the lathe and broader bands
  // suggest reflections from the edges of the window and warm room lights.
  const patina=texture(512,256,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w,0);
    for(const [x,k] of [[0,150],[.047,224],[.08,181],[.18,114],[.21,155],[.25,240],
      [.275,160],[.42,116],[.53,195],[.59,140],[.67,237],[.71,151],[.73,111],
      [.78,161],[.816,255],[.84,213],[.92,120],[1,150]])grad.addColorStop(x,'rgb('+[k,k,k].join(',')+')');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let k=0;k<2000;k++){c.fillStyle=random()<.5?'#fff1':'#11090115';c.fillRect(random()*w,random()*h,random()*210,.55)}
  });
  const brass=material(0xe39f52,.58,.27,{emissive:0x231005}),
    accent=material(0xffc270,.56,.23,{emissive:0x2c1707}),
    bronze=material(0xa86534,.55,.31,{map:patina,emissive:0x100903}),
    steel=material(0x58372b,.5,.29),
    gun=material(0x2b211d,.43,.35),black=material(0x161113,.1,.58);
  const base=group(desk,-3.3,0,-.43,'Anglepoise');
  spun(base,[[.004,.006],[.288,.006],[.304,.016],[.307,.029],[.304,.082],
    [.296,.09],[.24,.096],[.128,.101],[.09,.112],[.082,.126],[.066,.134],[0,.135]],bronze);
  ring(base,0,.028,0,.302,.006,accent);
  ring(base,0,.084,0,.298,.0045,brass);
  ring(base,0,.006,0,.277,.006,black);
  cyl(base,0,.158,0,.054,.074,brass);
  for(let i=0;i<4;i++)ring(base,0,.149+i*.009,0,.054,.0035,steel);
  cyl(base,0,.199,0,.033,.053,gun);
  cyl(base,.155,.102,.087,.024,.024,brass);
  cyl(base,.155,.12,.087,.017,.018,black);
  // Double-side pivot plates with shim washers and slotted caps.
  function pivot([x,y,z],r){
    const j=group(base,x,y,z,'Brass pivot');
    j.rotation.x=Math.PI/2;
    cyl(j,0,0,0,r,.135,bronze);
    for(const d of [-1,1]){
      cyl(j,0,d*.07,0,r*.90,.01,accent);
      cyl(j,0,d*.081,0,r*.81,.012,steel);
      cyl(j,0,d*.094,0,r*.45,.018,brass,8);
      cyl(j,0,d*.104,0,r*.32,.01,accent);
      between(j,[-r*.18,d*.109,-r*.1],[r*.18,d*.109,r*.1],.0023,gun);
    }
  }
  const A=[0,.23,0],B=[-.283,.984,-.048],C=[.445,1.46,.04];
  pivot(A,.073);pivot(B,.076);pivot(C,.063);
  for(const [a,b] of [[A,B],[B,C]]){
    for(const d of [-1,1]){
      const u=[a[0],a[1],a[2]+d*.048],v1=[b[0],b[1],b[2]+d*.048];
      between(base,u,v1,.051,steel,.029);
      between(base,[u[0]-.019,u[1],u[2]+d*.014],[v1[0]-.019,v1[1],v1[2]+d*.014],.0045,brass);
    }
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]), dx=.078*Math.sin(angle),dy=-.078*Math.cos(angle);
    const D=[a[0]+dx,a[1]+dy,a[2]],E=[b[0]+dx,b[1]+dy,b[2]];
    between(base,D,E,.012,brass);
    for(const [p,q] of [[a,D],[b,E]]){
      between(base,p,q,.029,steel,.03);
      between(base,q,[q[0],q[1],q[2]+.026],.017,accent);
    }
    const dyn=group(base,...D,'Tension spring');
    dyn.quaternion.setFromUnitVectors(up,v(...E).sub(v(...D)).normalize());
    cyl(dyn,0,.21,0,.022,.324,gun);
    const coil=Array.from({length:201},(_,k)=>[.0225*Math.cos(k*tau/8),.05+k*.0016,.0225*Math.sin(k*tau/8)]);
    wire(dyn,coil,.0037,brass,300);
    for(const y of [.042,.381])cyl(dyn,0,y,0,.029,.02,accent);
  }
  // The cord is deliberately slack between pivots.
  wire(base,[[-.17,.04,-.2],[-.32,.016,-.3],[-.53,.016,-.5],[-.59,.016,-.76],[-.51,-.09,-1.35]],.012,black);
  wire(base,[[0,.158,-.04],[-.19,.41,-.083],[-.334,.77,-.09],[-.335,.949,-.09],[-.29,1.028,-.095],
    [.12,1.242,-.04],[.43,1.456,-.036],[.51,1.588,-.028],[.64,1.627,.012],[.666,1.57,.06]],.009,black,66);
  between(base,C,[.692,1.411,.105],.025,brass);
  const shade=group(base,.702,1.398,.11,'Enamel reflector');
  shade.rotation.order='ZXY';shade.rotation.z=.221;shade.rotation.x=-.376;
  const dome=[[.332,-.24],[.329,-.213],[.313,-.168],[.285,-.117],[.244,-.073],
    [.198,-.038],[.151,-.011],[.108,.007],[.088,.016],[0,.019]];
  spun(shade,dome,bronze,0,0,0,88);
  const enamel=material(0xffe4ac,.13,.39,{side:T.DoubleSide,emissive:0xffb245,emissiveIntensity:1.55});
  spun(shade,dome.map(([r,h])=>[Math.max(0,r-.005),h-.004]),enamel,0,0,0,88);
  ring(shade,0,-.24,0,.331,.007,accent);
  ring(shade,0,-.218,0,.33,.003,brass);
  spun(shade,[[.106,.005],[.108,.039],[.091,.056],[.08,.067],[.078,.176],[.07,.19],[.044,.198],[0,.202]],bronze);
  for(const [y,r] of [[.016,.108],[.044,.103],[.073,.08],[.174,.078],[.19,.07]])ring(shade,0,y,0,r,.0045,accent);
  for(let i=0;i<15;i++){
    const t=i*tau/15,x=.078*Math.cos(t),z=.078*Math.sin(t);
    cyl(shade,x,.128,z,.0048,.057,gun,8);
  }
  cyl(shade,0,.211,0,.033,.032,brass);cyl(shade,0,-.046,0,.065,.131,gun);
  const glow=new T.MeshBasicMaterial({color:0xffefc2});
  mesh(shade,new T.SphereGeometry(.094,40,24),glow,0,-.18,0);
  shade.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
  const light=new T.PointLight(0xffb05a,3.65,3.35,1.75);
  light.position.set(0,-.275,0);shade.add(light);light.name='Golden desk pool';
  const flare=texture(128,128,c=>{
    const grad=c.createRadialGradient(64,64,0,64,64,64);
    for(const [k,color] of [[0,'#fff4cdff'],[.18,'#ffd083ac'],[.38,'#ffb44d43'],[1,'#ff8a1800']])grad.addColorStop(k,color);
    c.fillStyle=grad;c.fillRect(0,0,128,128);
  });
  const halo=new T.Sprite(new T.SpriteMaterial({map:flare,blending:T.AdditiveBlending,transparent:true,opacity:.44,depthWrite:false}));
  halo.position.set(0,-.287,.03);halo.scale.setScalar(.83);shade.add(halo);
  halo.onBeforeRender=()=>{
    const on=light.visible&&light.intensity>0;
    halo.material.opacity=on?.43:0;glow.color.setHex(on?0xfff2c7:0xe4d5c4);enamel.emissiveIntensity=on?1.55:0;
  };


  // Technical sketchbook: all strokes are made in page space to follow rotation.
  function notesTexture(variant){
    return texture(1160,956,(c,w,h)=>{
      c.fillStyle=['#f7e5c0','#fbecce','#f3e0bd'][variant]; c.fillRect(0,0,w,h);
      for(let k=0;k<24000;k++){
        c.fillStyle=random()<.5?'#4527170b':'#ffffff30';
        c.fillRect(random()*w,random()*h,random()*1.5+1,1);
      }
      const line=(pts,col='#624633',thick=1.35)=>{
        c.strokeStyle=col;c.lineWidth=thick;c.beginPath();
        pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
      };
      for(let x=40;x<w;x+=25)line([[x,10],[x,h-10]],'#54473418',.75);
      for(let y=38;y<h;y+=25)line([[10,y],[w-10,y]],'#54473418',.75);
      function label(text,x,y,size=26,col='#3f3840',a=0){
        c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.font='italic '+size+'px "Times New Roman",serif';c.fillText(text,0,0);c.restore()
      }
      label(variant?'III.   Surface integrals   /   notebook':'II.   Parametric surfaces   &   harmonics',60,69,33);
      label('Fig. 0'+(3+variant),985,69,22);line([[57,91],[1102,91]],'#382c20aa',2.4);
      // Isometric torus with cross sections.
      const project=(a,b)=>{
        const r=147+57*Math.cos(b);
        return [290+r*Math.cos(a)+.12*r*Math.sin(a),290+.42*r*Math.sin(a)-57*Math.sin(b)-.068*r*Math.cos(a)];
      };
      for(let i=0;i<48;i++)line(Array.from({length:65},(_,k)=>project(tau*i/48,tau*k/64)),'#49352ac2',1.5);
      for(let i=0;i<22;i++)line(Array.from({length:101},(_,k)=>project(tau*k/100,tau*i/22)),'#42363788',1.3);
      line([[295,173],[453,123],[530,123]],'#713622');label('R + r',463,117,21);
      label('u (θ, φ)',95,433,24,'#553b32',-.04);
      line([[575,145],[575,412],[1100,412]]);line([[573,280],[1098,280]],'#64411199');
      for(let i=0;i<=16;i++)line([[575+i*32,145],[575+i*32,412]],'#8d694687',1);
      for(let j=0;j<3;j++){
        const rev=j===2?-1:1;
        line(Array.from({length:260},(_,k)=>[575+k*2,280-rev*(104-j*25)*Math.sin(k/27+j*.83)*Math.exp(-k*.0017)]),
          ['#254276','#a34c35','#604e41'][j],j===0?3:2);
      }
      label('x(t)',561,133,22);
      label('0        π/2         π           3π/2         2π          5π/2',570,447,23);
      line([[50,480],[1110,480]],'#54473473');
      for(let i=0;i<7;i++){
        const t=i*Math.PI/6;
        line([[90+Math.cos(t)*41,646-Math.sin(t)*100],[352+Math.cos(t)*71,608-Math.sin(t)*65],[560,623]],'#42393399',1.6);
        line([[90+Math.cos(t)*41,646+Math.sin(t)*100],[352+Math.cos(t)*71,608+Math.sin(t)*65],[560,623]],'#423933aa',1.6);
      }
      line([[87,531],[87,762]]);line([[42,646],[565,646]]);
      label('n × v',112,543,23);label('S',323,529,23);
      ['P(u,v) = ((R + r cos v) cos u,','(R + r cos v) sin u,  r sin v)','∂P / ∂u  ×  ∂P / ∂v  =  N','∬   | N |  du dv  =  4 π² R r','F(t) = Σ aₙ eⁱⁿᵗ'].forEach((s,i)=>label(s,610+random()*18,538+i*58,32,'#3b3942',-.022+random()*.04));
      label('∫  f(x) cos (ωx) dx        →        f̂(ω)  =  A(ω) + i B(ω)',70,839,33,'#344558',-.026);
      label('dS² = (R + r cos v)² du² + r² dv²',67,900,30);
      line([[646,665],[975,661]],'#864c3390',2.4);line([[54,916],[616,916]],'#3a526988',1.6);
    });
  }
  const papers=group(desk,-2.55,0,.89,'Field notes');
  const paperEdge=material(0xd0b58e,0,.86);
  for(let i=0;i<5;i++){
    const layer=group(papers,[.034,-.018,.049,-.04,0][i],.004+i*.004,[-.03,.021,-.024,.008,0][i],'Leaf');
    layer.rotation.y=[.12,-.12,.066,-.055,.034][i];
    const w=1.32,h=1.115;
    mesh(layer,new T.BoxGeometry(w,.0035,h),paperEdge);
    const page=new T.PlaneGeometry(w,h,24,18),p=page.attributes.position;
    for(let k=0;k<p.count;k++){
      const radius=Math.max(0,Math.abs(p.getX(k))+.83*Math.abs(p.getY(k))-.905);
      p.setZ(k,radius**2*(.27+.035*i));
    }
    page.computeVertexNormals();
    mesh(layer,page,material(0xffffff,0,.83,{map:notesTexture(i===4?0:1+i%2),side:T.DoubleSide}),0,.0023,0).rotation.x=-Math.PI/2;
  }
  const penPivot=group(papers,.12,.059,.332,'Fountain pen');
  penPivot.rotation.y=.4;
  const pen=group(penPivot,0,0,0,'Lacquer barrel');
  pen.rotation.z=-Math.PI/2;
  const lacquer=material(0x14171d,.35,.23);
  spun(pen,[[0,-.35],[.023,-.348],[.031,-.333],[.036,-.29],[.036,-.039],[.033,-.035],[.032,.133],[.031,.19],[.022,.27],[0,.276]],lacquer);
  for(const [y,r,h] of [[-.313,.036,.009],[-.102,.037,.006],[-.071,.037,.017],[-.045,.037,.005],[.162,.033,.017],[.25,.025,.007]])cyl(pen,0,y,0,r,h,accent);
  wire(pen,[[-.024,-.313,.017],[-.038,-.294,.019],[-.041,-.145,.021],[-.035,-.13,.018]],.0055,accent);
  spun(pen,[[.013,.264],[.021,.29],[.004,.358],[0,.363]],accent);
  between(pen,[-.019,.296,0],[-.003,.36,0],.0011,steel);

  // Speckled stoneware with a hand-pulled handle, glazed rim and coffee meniscus.
  const cup=group(desk,-1.63,0,.36,'Coffee');
  const coaster=material(0x653320,.13,.61,{map:patina});
  spun(cup,[[0,.002],[.213,.002],[.225,.01],[.224,.027],[.215,.033],[.2,.029],[.19,.023],[0,.022]],coaster);
  ring(cup,0,.03,0,.205,.003,brass);
  const speckle=texture(760,360,(c,w,h)=>{
    c.fillStyle='#e6d3b8';c.fillRect(0,0,w,h);
    for(let i=0;i<4400;i++){
      c.fillStyle=random()<.7?'#6c4d3299':'#311c16af';
      c.beginPath();c.arc(random()*w,random()*h,random()**3*2.5+.24,0,tau);c.fill();
    }
  });
  const clay=material(0xffffff,.025,.28,{map:speckle});
  const glaze=material(0xead5b4,.035,.27);
  spun(cup,[[0,.024],[.101,.024],[.111,.029],[.112,.044],[.126,.048],[.146,.064],
    [.16,.097],[.169,.14],[.183,.313],[.185,.341],[.183,.352],[.176,.353]],clay);
  spun(cup,[[.176,.353],[.169,.35],[.168,.337],[.151,.142],[.125,.083],[0,.081]],glaze);
  ring(cup,0,.35,0,.176,.006,glaze);
  ring(cup,0,.044,0,.11,.003,coaster);
  const handle=group(cup,0,0,0,'Handle');handle.rotation.y=-.12;
  wire(handle,[[.163,.293,0],[.226,.31,0],[.277,.286,0],[.286,.222,0],[.258,.164,0],[.212,.132,0],[.15,.123,0]],.023,glaze,40);
  for(const y of [.123,.292])mesh(handle,new T.SphereGeometry(.03,16,12),glaze,y>.2?.178:.16,y,0);
  const espresso=texture(384,384,(c,w,h)=>{
    c.fillStyle='#26130e';c.fillRect(0,0,w,h);
    for(let i=0;i<2500;i++){
      const a=random()*tau,r=(.943+.056*random()-.078*random()**9)*w/2;
      c.fillStyle=random()<.6?'#d9ac70ad':'#ad6b39ae';c.beginPath();c.arc(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r,random()*2+.55,0,tau);c.fill();
    }
    c.strokeStyle='#f6b965b3';c.lineWidth=3;c.beginPath();c.arc(192,192,159,3.6,4.55);c.stroke()
  });
  mesh(cup,new T.CircleGeometry(.167,80),material(0xffffff,.18,.22,{map:espresso}),0,.313,0).rotation.x=-Math.PI/2;
  ring(cup,0,.314,0,.164,.002,material(0x975a2c,.17,.32));
  return {lamp:base,light,papers,cup};
}

