import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function sill(THREE, desk) {
  const T = THREE, {sin,cos,PI}=Math;
  const tau = 2*PI, v=(...p)=>new T.Vector3(...p);
  let seed=235138;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function group(name,x,z){
    const g=new T.Group();
    g.name=name;g.position.set(x,.22,z);desk.add(g);
    return g;
  }
  const lantern=group('Washi lantern',2.44,-1.67);
  const plant=group('Window garden',3.57,-1.7);
  function texture(w,h,paint) {
    const a=document.createElement('canvas');a.width=w;a.height=h;
    paint(a.getContext('2d'),w,h);
    const t=new T.CanvasTexture(a);
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function attach(parent, geometry, material, shadow=true) {
    const obj=new T.Mesh(geometry,material);
    obj.castShadow=obj.receiveShadow=shadow;
    parent.add(obj);
    return obj;
  }
  const spin=(points,n=48)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n);
  function wire(points,r,segments=10,sides=6){
    return new T.TubeGeometry(new T.CatmullRomCurve3(points),segments,r,sides,false);
  }
  function batch(parent,list,mat){
    const merged=mergeGeometries(list);
    list.forEach(g=>g.dispose());
    attach(parent,merged,mat);
  }

  // Fine vertical fibres and horizontal splints follow the paper's UVs.
  const washi=texture(1024,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [p,k] of [[0,'#cb4c16'],[.13,'#ff8d2b'],[.31,'#ffc05b'],[.52,'#ffe69f'],[.69,'#ffd275'],[.88,'#ff932c'],[1,'#cd4a12']])g.addColorStop(p,k);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<54000;i++){
      c.fillStyle=rnd()>.45?'#8e450817':'#fffcdc2f';
      c.fillRect(rnd()*w,rnd()*h,.2+rnd()*1.9,rnd()*5);
    }
    for(let i=0;i<18;i++){
      const y=(i+.5)*h/18;
      c.beginPath();
      for(let x=0;x<=w;x+=4)c.lineTo(x,y+.67*sin(tau*x/w+i)+.32*cos(7*tau*x/w+i));
      for(const [width,k] of [[5.8,'#db4f1125'],[2.6,'#943d1888'],[1.35,'#5a291785']]){
        c.strokeStyle=k;c.lineWidth=width;c.stroke();
      }
    }
    for(let j=0;j<6;j++){
      const x=(j+.22)*w/6;
      c.fillStyle='#63270cb0';c.fillRect(x,0,3.1,h);
      c.fillStyle='#fff1c84f';c.fillRect(x+3.1,0,1.8,h);
    }
  });
  const profile=[];
  for(let i=0;i<=72;i++){
    const u=i/72;
    const radius=.31*Math.sqrt(1-.846*(2*u-1)**2)-.0015*cos(18*tau*u);
    profile.push([radius,.124+.642*u]);
  }
  attach(lantern,spin(profile,64),new T.MeshBasicMaterial({map:washi,toneMapped:false}),false);
  const wood=[
    spin([[0,.076],[.142,.076],[.152,.085],[.155,.098],[.129,.102],[.131,.127],[0,.129]]),
    spin([[.128,.761],[.133,.766],[.133,.78],[.122,.786],[.091,.788],[.086,.764],[0,.762]]),
    wire([v(-.035,.782,0),v(-.027,.835,0),v(0,.849,0),v(.027,.835,0),v(.035,.782,0)],.005,16)
  ];
  for(let j=0;j<4;j++){
    const a=.785+j*PI/2;
    wood.push(wire([v(.174*sin(a),.004,.174*cos(a)),v(.151*sin(a),.062,.151*cos(a)),v(.128*sin(a),.109,.128*cos(a))],.015,5,8));
  }
  batch(lantern,wood,new T.MeshStandardMaterial({color:0x452116,roughness:.42,emissive:0x230a02}));
  const light=new T.PointLight(0xffa344,.95,2.43,2);
  light.position.set(-.02,.426,.052);light.castShadow=false;lantern.add(light);
  const glow=texture(128,128,c=>{
    const halo=c.createRadialGradient(64,64,0,64,64,64);
    halo.addColorStop(0,'#ffd49092');halo.addColorStop(.41,'#ffb6553b');
    halo.addColorStop(.66,'#ff862313');halo.addColorStop(1,'#ff721000');
    c.fillStyle=halo;c.fillRect(0,0,128,128);
  });
  const bloom=new T.Sprite(new T.SpriteMaterial({
    map:glow,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false
  }));
  bloom.position.set(0,.453,0);bloom.scale.setScalar(1.53);
  bloom.raycast=()=>{};lantern.add(bloom);

  // Hand-thrown earthenware with an iron-speckled glaze.
  const ceramic=texture(768,256,(c,w,h)=>{
    c.fillStyle='#c49866';c.fillRect(0,0,w,h);
    for(let i=0;i<13500;i++){
      const r=.3+2.2*rnd()**5;
      c.fillStyle=['#533529aa','#e9ce993c','#6c53464f','#fff6ce87'][i%4];
      c.beginPath();c.ellipse(w*rnd(),h*rnd(),r,r*(.5+rnd()),0,0,tau);c.fill();
    }
    for(const y of [49,55,195,212]){
      c.fillStyle='#53362bad';c.fillRect(0,y,w,3);
    }
  });
  const pot=spin([[0,.003],[.137,.003],[.15,.009],[.154,.039],[.175,.049],[.197,.115],
    [.224,.245],[.224,.316],[.218,.353],[.225,.366],[.227,.39],[.219,.397],[.202,.395],[.198,.382],[.196,.357]]);
  attach(plant,pot,new T.MeshStandardMaterial({map:ceramic,roughness:.31,metalness:.035}));
  const stems=[new T.CylinderGeometry(.198,.18,.025,32).translate(0,.349,0)];
  const leaves=[], leafPrint=texture(128,256,(c,w,h)=>{
    c.fillStyle='#ebf0d6';c.fillRect(0,0,w,h);
    for(let i=0;i<1700;i++){
      c.fillStyle=rnd()>.5?'#f7eb9557':'#77926d27';
      c.fillRect(rnd()*w,rnd()*h,1+3*rnd(),2+6*rnd());
    }
    c.lineWidth=3;c.strokeStyle='#fff4aa';c.beginPath();c.moveTo(64,0);c.lineTo(64,h);c.stroke();
    for(let j=0;j<8;j++)for(const d of [-1,1]){
      const y=j*32+26;
      c.strokeStyle='#fcffc697';c.lineWidth=1.7;
      c.beginPath();c.moveTo(64,y);c.quadraticCurveTo(64+d*50,y-18,64+d*67,y-53);c.stroke();
    }
  });

  function leaf(start,a,length,rise,hue,twist) {
    const g=new T.PlaneGeometry(1,1,6,10);
    const {position,uv}=g.attributes;
    const colours=[];
    for(let i=0;i<position.count;i++){
      const p=uv.getY(i), t=2*uv.getX(i)-1;
      const breadth=Math.max(.003,Math.sin(PI*p**.782))**.74;
      const sideways=length*(.345*t*breadth+.067*sin(p*PI));
      const forward=length*(p*.94+.074*sin(p*PI));
      const fold=length*(.299*sin(PI*p)+rise*p-.109*Math.abs(t)*breadth);
      const X=start.x+sin(a)*forward+cos(a)*sideways;
      const Y=start.y+fold+twist*sideways;
      const Z=start.z+cos(a)*forward-sin(a)*sideways;
      position.setXYZ(i,X,Y,Math.max(-.337,Z));
      const shade=hue.clone().multiplyScalar(.61+.42*p+.18*t);
      colours.push(shade.r,shade.g,shade.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    g.computeVertexNormals();leaves.push(g);
  }

  const green=[0x578436,0x829a39,0xb4bf54,0x427441,0x718b32,0x4b713d,0x8fa144];
  for(let j=0;j<11;j++){
    const az=j*2.4+.23;
    const radius=j<3?.123:.285+rnd()*.086;
    const height=j<3?1.411-j*.064:.91+rnd()*.357;
    const stemPoint=t=>v(radius*sin(az)*t**1.29+.038*cos(5*t+j),.347+(height-.347)*t,
      .082+radius*cos(az)*t+.021*sin(4*t+j));
    stems.push(wire([0,.25,.5,.75,1].map(stemPoint),.0078,12));
    for(let i=0;i<8;i++){
      const t=.227+i*.105+rnd()*.035;
      const p=stemPoint(t);
      const angle=az+i*2.397+rnd()*.7;
      const end=p.clone().add(v(.054*sin(angle),.038+.048*rnd(),.052*cos(angle)));
      stems.push(wire([p,p.clone().lerp(end,.59).add(v(0,.014,0)),end],.004,4,5));
      const hue=new T.Color(green[Math.floor(rnd()*green.length)]);
      const len=.167+rnd()*.079;
      leaf(end,angle,len,-.73+.7*t+.29*rnd(),hue,rnd()*1.55-.76);
    }
  }
  const vine=t=>v(-.103-.39*t+.046*sin(8*t),.397+.157*sin(t*4.36)-t*.23,.052+.336*t);
  stems.push(wire(Array.from({length:15},(_,i)=>vine(i/14)),.005,28));
  for(let i=1;i<=12;i++)leaf(vine(i/12),i%2?.832:-1.279,.183-rnd()*.042,-.7-rnd()*.4,
    new T.Color(green[i%7]),.46*sin(i));
  batch(plant,stems,new T.MeshStandardMaterial({color:0x605333,roughness:.86}));
  batch(plant,leaves,new T.MeshStandardMaterial({
    side:T.DoubleSide,vertexColors:true,map:leafPrint,roughness:.54,emissive:0x080d02
  }));
  return {lantern,light,plant};
}
