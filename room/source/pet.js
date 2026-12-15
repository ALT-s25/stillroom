// A hand-shaped tabby. Local +z points toward the reader.
export function pet(T, desk) {
  const tau=Math.PI*2;
  const {sin,cos,abs,pow,max,min}=Math;
  const vec=(...p)=>new T.Vector3(...p);
  const smooth=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  function group(parent,name,x=0,y=0,z=0){
    const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }
  const cat=group(desk,'Mikan');
  const fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide,emissive:0x0b0402});
  function mesh(g,geo,mat=fur){
    const m=new T.Mesh(geo,mat);g.add(m);m.castShadow=true;m.receiveShadow=true;return m;
  }
  // Small static shapes on each moving part share one indexed mesh.
  function batch(parent){
    const p=[],n=[],c=[],ix=[];
    function add(geo,col){
      const start=p.length/3;
      const index=geo.index?.array;
      const color=new T.Color(col);
      const a=geo.attributes;
      p.push(...a.position.array);
      n.push(...a.normal.array);
      for(let i=0;i<a.position.count;i++)c.push(color.r,color.g,color.b);
      if(index)for(let i of index)ix.push(start+i);
      else for(let i=0;i<a.position.count;i++)ix.push(start+i);
    }
    function ball(col,x,y,z,w,h,d,tilt=0){
      const geo=new T.SphereGeometry(1,18,12);
      geo.scale(w,h,d).rotateZ(tilt).translate(x,y,z);add(geo,col);
    }
    function thread(col,r,pts){
      add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>vec(...a))),12,r,6,false),col);
    }
    function build(){
      const geo=new T.BufferGeometry();
      for(const [k,a] of [['position',p],['normal',n],['color',c]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3));
      geo.setIndex(ix);
      return mesh(parent,geo);
    }
    return {add,ball,thread,build};
  }
  function cloth(c){
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshStandardMaterial({map,roughness:.96,emissive:0x0a0301});
  }
  let seed=237273;
  function rnd(){return (seed=1664525*seed+1013904223>>>0)/4294967296}
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
  // Map the stripes on the sphere itself, so they meet cleanly at the UV seam.
  function coat(face){
    const w=512,h=320,can=canvas(w,h),ctx=can.getContext('2d'),a=ctx.createImageData(w,h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const phi=tau*i/w,theta=Math.PI*j/h;
      const x=-cos(phi)*sin(theta),u=abs(x),y=cos(theta),z=sin(phi)*sin(theta);
      const fuzz=.021*(rnd()-.5),shade=.83+.17*smooth(-.86,.4,y);
      let dark,cream;
      if(face){
        const brow=smooth(.12,.65,y+fuzz)*smooth(.19,.65,z);
        const front=pow(.5+.5*cos((u-.18*y)*32),2.3)*brow;
        const cheek=smooth(.64,.86,u)*smooth(-.38,.1,y)*pow(.5+.5*cos(y*31+u*4),2.5);
        const cap=smooth(.56,.08,z)*pow(.5+.5*cos(x*24+z*1.2),2);
        dark=max(front,cheek,cap*.85,smooth(.05,.025,u)*smooth(.17,.57,y));
        cream=smooth(-.16,-.43,y+fuzz+.095*u)*smooth(-.05,.43,z);
        cream=max(cream,smooth(.22,.14,u+fuzz+.4*y)*smooth(.18,-.18,y)*smooth(.6,.8,z));
      }else{
        const t=(x*23+1.6*y+.75*sin(z*6)+.5*Math.sin(x*12+y*4));
        dark=pow(.5+.5*cos(t),2.8)*smooth(-.61,.25,y+fuzz);
        cream=smooth(-.52,-.85,y+fuzz);
      }
      const noise=(rnd()-.5)*19, k=(j*w+i)*4;
      a.data[k]=(238-88*dark+16*cream)*shade+noise;
      a.data[k+1]=(144-77*dark+88*cream)*shade+noise;
      a.data[k+2]=(49-26*dark+144*cream)*shade+noise;
      a.data[k+3]=255;
    }
    ctx.putImageData(a,0,0);return cloth(can);
  }

  // Elliptical brocade cushion with a repeating seigaiha motif and contrasting piping.
  const clothCanvas=canvas(1024,256),ctx=clothCanvas.getContext('2d');
  ctx.fillStyle='#234960';ctx.fillRect(0,0,1024,256);
  ctx.lineWidth=1.6;ctx.strokeStyle='#9aa08f';
  for(let j=0;j<13;j++)for(let i=-1;i<=16;i++){
    const x=64*i+(j%2)*32,y=24*j;
    ctx.fillStyle='#21435b';ctx.beginPath();ctx.arc(x,y,32,Math.PI,tau);ctx.fill();
    for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(x,y,32-k*7,Math.PI,tau);ctx.stroke()}
  }
  for(let i=0;i<26000;i++){ctx.fillStyle=rnd()<.5?'#fff2':'#00101833';ctx.fillRect(1024*rnd(),256*rnd(),1.3,1.8)}
  const profile=[[0,.001],[.6,.001],[.665,.013],[.702,.038],[.72,.078],[.714,.11],[.707,.117],[.716,.129],[.711,.155],[.695,.175],[.65,.19],[.581,.201],[.482,.202],[.31,.191],[.16,.18],[0,.177]];
  const cushion=mesh(cat,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80),cloth(clothCanvas));
  cushion.scale.z=.701;
  const piping=batch(cat);
  for(const [r,y,w,col] of [[.711,.117,.011,0xe2a957],[.704,.162,.004,0xc99f67],[.699,.031,.004,0x9d7354]]){
    piping.add(new T.TorusGeometry(r,w,7,100).rotateX(Math.PI/2).scale(1,1,.701).translate(0,y,0),col);
  }
  piping.build();
  // The bedding stays wherever the owner put it. Only this subtree walks away.
  const actor=group(cat,'Orange tabby');
  const body=mesh(actor,new T.SphereGeometry(1,52,34),coat(false));
  body.position.set(.069,.435,-.047);body.rotation.z=.098;
  body.rotation.y=.18;
  const head=group(actor,'Chin',-.235,.472,.168);
  const cranium=mesh(head,new T.SphereGeometry(1,52,34),coat(true));
  cranium.scale.set(.302,.248,.237);
  // The outer ear is a tapered hollow shell. A smaller inner patch follows its bend.
  const ears=[];
  for(const sign of [-1,1]){
    const ear=group(head,'Ear',sign*.164,.131,-.026);ears.push(ear);
    const shell=batch(ear);
    function shape(inner){
      const geo=new T.BufferGeometry(),p=[],indices=[];
      const rows=12,cols=20;
      for(let j=0;j<=rows;j++){
        const q=j/rows, t=inner?.08+.81*q:q;
        const w=.115*Math.pow(1-t,.68)+.002;
        const cx=sign*(.114*t-.019*t*t);
        for(let i=0;i<=cols;i++){
          const a=inner?(i/cols-.5)*2:tau*i/cols;
          const x=cx+w*sin(a), y=.204*t;
          const z=.026*t+.78*w*cos(a)-.012*(1-t)*Math.max(0,cos(a))**4;
          p.push(x,y,z+(inner?.0025:0));
          const k=j*(cols+1)+i;
          if(j&&i)indices.push(k-cols-2,k-cols-1,k,k,k-1,k-cols-2);
        }
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(indices);geo.computeVertexNormals();
      shell.add(geo,inner?0xef9482:0xd8742a);
    }
    shape(false);shape(true);
    for(const edge of [-1,1]){
      const ridge=[];
      for(let i=0;i<10;i++){
        const t=i*.104,w=.115*pow(1-t,.68)+.002;
        ridge.push([sign*(.114*t-.019*t*t)+edge*w*.85,.204*t,.027*t+.411*w]);
      }
      shell.thread(edge===sign?0xc3652c:0xffcb84,.007,ridge)
    }
    shell.build();
  }
  // Cream muzzle, pink nose and individual whiskers.
  const features=batch(head),ink=0x4e281e;
  for(const d of [-1,1]){
    features.ball(0xffe7c6,d*.059,-.072,.217,.079,.051,.036,d*.08);
    features.ball(0xf59b67,d*.172,-.054,.189,.037,.016,.009,d*.09);
    for(let k=0;k<3;k++){
      features.ball(0x73442c,d*(.077+k*.014),-.075+(k===1?.007:0),.251-.0015*k,.0035,.0038,.003);
      features.thread(0xffecce,.00165,[[d*.096,-.079+k*.013,.244],[d*.195,-.082+k*.023,.244],
        [d*.278,-.101+k*.034,.234],[d*(.349+k*.009),-.14+k*.053,.206]]);
    }
    features.thread(ink,.0048,[[0,-.083,.25],[d*.017,-.094,.253],[d*.042,-.096,.255],[d*.053,-.087,.255]]);
  }
  features.thread(ink,.004,[[0,-.056,.249],[0,-.074,.251],[0,-.084,.251]]);
  features.ball(0x9b4d47,0,-.054,.254,.027,.015,.012);
  features.ball(0xbf6560,0,-.061,.255,.016,.014,.011);
  features.ball(0xffc3a9,-.009,-.049,.266,.006,.003,.002);
  features.build();
  const mouth=batch(head);
  mouth.ball(0x713322,0,-.11,.247,.031,.024,.011);
  mouth.ball(0xed8079,0,-.117,.257,.023,.016,.005);
  const meow=mouth.build();
  const eyes=[],irises=[];
  for(const d of [-1,1]){
    function lid(happy){
      const pts=[];
      for(let j=0;j<=10;j++){
        const q=j/10,x=d*(.062+.12*q);
        const y=.009+.006*q+(happy?.032:-.022)*Math.sin(Math.PI*q);
        pts.push(vec(x,y,.237*Math.sqrt(1-(x/.302)**2-(y/.248)**2)+.004));
      }
      return new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.0084,7,false);
    }
    const closed=lid(false);
    closed.morphAttributes.position=[lid(true).attributes.position];
    eyes.push(mesh(head,closed,new T.MeshBasicMaterial({color:0x3d201b})));
    const eye=group(head,'Amber eye',d*.12,.008,.218);
    eye.rotation.y=d*.335;
    const iris=batch(eye);
    iris.ball(0x482211,0,.002,0,.060,.061,.018);
    iris.ball(0xd3a040,0,-.003,.005,.054,.053,.019);
    iris.ball(0x261813,-d*.005,0,.014,.036,.048,.015);
    iris.ball(0xfffff8,-.012,.02,.030,.012,.012,.004);
    iris.ball(0xffefcf,.013,-.009,.030,.004,.004,.003);
    const lens=iris.build();
    lens.material=new T.MeshBasicMaterial({vertexColors:true});
    irises.push(eye);
    eye.visible=false;
  }


  const paws=[];
  for(const [x,z] of [[-.359,.305],[-.133,.333]]){
    const paw=group(actor,'Paw',x,.239,z);paws.push(paw);
    const toes=batch(paw);
    toes.ball(0xe8944f,0,.031,-.07,.094,.068,.124);
    toes.ball(0xffdfb3,0,.005,.011,.101,.054,.098);
    for(let j=-1;j<=1;j++){
      toes.ball(0xffe9c8,j*.053,-.004,.067-abs(j)*.009,.044,.046,.055);
    }
    for(const d of [-1,1]){
      toes.thread(0xdba575,.0024,[[d*.029,-.02,.114],[d*.029,.005,.115],[d*.029,.023,.109],[d*.027,.036,.091]]);
    }
    paw.rotation.y=-.23;toes.build();
  }
  // One continuous narrowing striped tail, curling around the front paws.
  const tailRoot=group(actor,'Tail',.419,.297,-.12);
  const spline=new T.CatmullRomCurve3([
    vec(0,0,0),vec(.106,.001,.114),vec(.136,.001,.227),
    vec(.064,-.009,.33),vec(-.089,-.011,.416),vec(-.29,-.023,.47),vec(-.48,-.028,.506)
  ]);
  const seg=80,sides=15;
  const tailGeo=new T.TubeGeometry(spline,seg,1,sides,false);
  const pos=tailGeo.attributes.position, colors=[];
  const ginger=new T.Color(0xe89449),stripe=new T.Color(0x9a4922),white=new T.Color(0xffe1bc);
  for(let j=0;j<=seg;j++){
    const t=j/seg,mid=spline.getPointAt(t);
    for(let i=0;i<=sides;i++){
      const k=j*(sides+1)+i,p=vec().fromBufferAttribute(pos,k).sub(mid);
      const phase=t+.014*sin(i*tau/sides-.5);
      const c=ginger.clone().lerp(stripe,pow(.5+.5*cos(phase*tau*6),1.95)*.86).lerp(white,smooth(.851,.89,phase));
      colors.push(c.r,c.g,c.b);
      const r=(.107-.035*t)*Math.sqrt(1-pow(smooth(.88,1,t),2));
      p.multiplyScalar(r).add(mid);
      pos.setXYZ(k,p.x,p.y,p.z);
    }
  }
  tailGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  tailGeo.computeVertexNormals();mesh(tailRoot,tailGeo);

  let when=-20,request=false,phase=0,from=0,pleased=0;
  function stroke(){request=true}
  function tick(t){
    if(request){
      // Repeated touches extend the pose without snapping back to sleep.
      if(pleased<.01)phase=t;
      from=pleased;when=t;request=false;
    }
    const a=t-when;
    const motion=t-phase;
    const breathing=sin(t*2.02)+.15*sin(t*4.04+.6);
    pleased=(from+(1-from)*smooth(0,.43,a))*(1-smooth(1.63,3.08,a));
    const chirp=smooth(.26,.48,a)*(1-smooth(.67,.95,a))+.64*smooth(.97,1.09,a)*(1-smooth(1.24,1.50,a));
    body.scale.set(.555+.004*breathing,.289+.009*breathing,.406+.004*breathing);
    body.position.y=.435+.006*breathing;
    head.position.y=.472+.003*breathing+.092*pleased;
    head.position.x=-.235+.021*pleased*sin(4.6*motion);
    head.rotation.set(.105-.39*pleased+.007*breathing,-.153+pleased*.16*sin(motion*3.3),-.127+.145*pleased*sin(motion*4.2));
    eyes.forEach(o=>o.morphTargetInfluences[0]=pleased);
    meow.visible=chirp>.01;meow.scale.y=max(.01,chirp);meow.position.y=-.087*(1-chirp);
    ears.forEach((ear,i)=>{
      const phase=(t+3.1*i)%7;
      const twitch=sin(phase*23)*Math.exp(-7*phase);
      ear.rotation.z=(i?1:-1)*(.08+.19*twitch-.15*pleased);
      ear.rotation.x=-.19+.21*pleased+.11*twitch;
      const flex=.5+.5*sin(8*motion+Math.PI*i);
      paws[i].position.y=.239+.014*flex*pleased;
      paws[i].position.z=(i?.333:.305)+.032*flex*pleased;
    });
    tailRoot.rotation.x=-.02-.018*sin(t*1.55)-(.082+.061*sin(7.2*motion))*pleased;
    tailRoot.rotation.y=.016*sin(t*1.29)+.076*pleased*sin(motion*4.6);
  }
  tick(0);
  tick.rig={actor,body,head,ears,eyes,irises,paws,tailRoot,tailGeo,fur};
  return {cat,tick,stroke};
}

