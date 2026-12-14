import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function ivy(T,desk) {
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const {PI,sin,cos}=Math;
  let seed=124;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const garland=new T.Group();
  garland.name='Ivy and festoon lights';
  desk.add(garland);

  function texture(size,paint) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    paint(canvas.getContext('2d'),size);
    const result=new T.CanvasTexture(canvas);
    result.colorSpace=T.SRGBColorSpace;
    result.anisotropy=4;
    return result;
  }
  function batch(pieces,material) {
    const geometry=mergeGeometries(pieces);
    pieces.forEach(p=>p.dispose());
    const mesh=new T.Mesh(geometry,material);
    garland.add(mesh);
    return mesh;
  }
  const wire=(points,radius,n=12,sides=5)=>new T.TubeGeometry(
    new T.CatmullRomCurve3(points),n,radius,sides,false
  );
  const stems=[],leaves=[],cord=[],bulbs=[],glints=[];
  const veins=texture(256,(c,s)=>{
    const body=c.createLinearGradient(0,0,s,0);
    for(const [position,colour] of [[0,'#fff8ce'],[.054,'#ceceaa'],[.2,'#e8e8d2'],
      [.49,'#f9f5d9'],[.543,'#c4cbad'],[.87,'#ece9cd'],[1,'#fff6a4']]){
      body.addColorStop(position,colour);
    }
    c.fillStyle=body;c.fillRect(0,0,s,s);
    for(let i=0;i<960;i++){
      c.fillStyle=i%2?'#86784818':'#fff9b02b';
      c.fillRect(random()*s,random()*s,2+random()*8,1+random()*8);
    }
    for(let i=0;i<6;i++)for(const d of [-1,1]){
      c.strokeStyle='#fff4adab';c.lineWidth=1.9;
      const j=i*35+3;
      c.beginPath();c.moveTo(128,j);
      c.quadraticCurveTo(128+69*d,j+6,128+122*d,j+24);c.stroke();
    }
    c.fillStyle='#fff1a5';c.fillRect(126,0,4,s);
  });
  const greens=[0x727f30,0x788c35,0x475e27,0x606e2b,0x63772c,0x405322,0x8f973d,0x556829];
  // A folded midrib, two raised lobes and a tapering drip tip. Both sides
  // catch the studio's existing window light without any extra lights.
  function blade(origin,size,angle,azimuth,pitch,lime){
    const g=new T.PlaneGeometry(1,1,8,9);
    const {position,uv}=g.attributes;
    const color=new T.Color(greens[Math.floor(random()*greens.length)]);
    const vertex=[];
    const curl=(random()-.5)*.31;
    for(let j=0;j<position.count;j++){
      const s=1-uv.getY(j),t=uv.getX(j)*2-1;
      const width=.455*(.68+.48*sin(PI*s**.62))*(1-s)**.695;
      const lobe=Math.sin(PI*Math.abs(t))*(1-s)**4;
      const x=t*width+.05*sin(PI*s);
      const y=-s+.154*lobe-.029*Math.abs(t)*(1-s);
      const z=.21*sin(s*PI)-.145*Math.abs(t)*(1-s)+.065*lobe+curl*s*s+.017*sin(17*s)*t;
      position.setXYZ(j,x*size,y*size,z*size);
      const k=(.8+.19*s+.24*t+.33*Math.abs(t)**6)*lime;
      vertex.push(color.r*k,color.g*k,color.b*k);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(vertex,3));
    g.computeVertexNormals();
    g.rotateX(pitch);g.rotateY(azimuth);g.rotateZ(angle);
    g.translate(origin.x,origin.y,origin.z);
    leaves.push(g);
  }
  function vine(x,y,z,length,drift,size,phase){
    const path=t=>v(
      x+t*drift+(.041*sin(9*t+phase)+.027*cos(14*t+phase))*(.44+t*.6),
      y-t*length,
      z+.043*sin(7*t+phase)+.022*t
    );
    const n=Math.max(5,Math.ceil(length/(size*.553)));
    stems.push(wire(Array.from({length:20},(_,i)=>path(i/19)),.006,32));
    for(let i=0;i<=n;i++){
      const t=Math.min(1,(i+random()*.24)/n);
      const petiole=path(t);
      const d=i===n?.11:i%2===0?-1:1;
      const scale=size*(.79+random()*.39)*(1-.32*t*t);
      const end=petiole.clone().add(v(d*scale*(.19+random()*.23),-.023,.023+random()*.026));
      const middle=petiole.clone().lerp(end,.54);middle.y+=.023;
      stems.push(wire([petiole,middle,end],.0039,4,4));
      blade(end,scale,d*(.32+random()*.72),random()*1.24-.62,random()*.69-.39,.75+random()*.49);
    }
  }
  // Cascade along the bookcase upright. The shorter strands end above the
  // architectural elevation, leaving its brass corners and title exposed.
  vine(-4.52,3.72,-1.032,.85,.096,.199,.3);
  vine(-4.34,3.79,-1.013,1.35,.027,.192,3);
  vine(-4.123,3.73,-.99,1.676,-.095,.174,1.8);
  vine(-3.966,3.71,-1.12,.726,-.136,.194,4.1);
  vine(-3.762,3.737,-1.251,.621,-.094,.158,2.3);
  vine(-3.629,3.688,-1.274,.34,.041,.154,.5);
  // Corner growth in front of the left mullion, well clear of the mountain.
  vine(-2.33,3.727,-1.76,.629,.026,.149,2.77);
  vine(-2.189,3.715,-1.743,1.158,.113,.145,.16);
  vine(-2.055,3.748,-1.765,.619,.061,.129,3.5);
  vine(-1.857,3.714,-1.74,.35,.06,.115,.92);
  batch(stems,new T.MeshStandardMaterial({color:0x67552a,roughness:.92}));
  batch(leaves,new T.MeshStandardMaterial({
    map:veins,side:T.DoubleSide,vertexColors:true,roughness:.53,emissive:0x0c1002
  }));

  // Suspend the two spans at the actual transoms. Perspective places the
  // lower bulbs below the floating view hint and well above the ridgeline.
  function stringLights(x0,x1,depth,n){
    const curve=t=>v(x0+(x1-x0)*t,3.56-4*depth*t*(1-t),-1.875+.061*sin(PI*t));
    cord.push(wire(Array.from({length:29},(_,i)=>curve(i/28)),.0087,51,6));
    for(let i=0;i<n;i++){
      const p=curve((i+.74)/(n+.48));
      const drop=.067+.035*random();
      const q=p.clone().add(v(.013*(random()-.5),-drop,.006));
      cord.push(wire([p,p.clone().lerp(q,.44),q],.0051,3,5));
      cord.push(new T.CylinderGeometry(.022,.024,.048,10).translate(q.x,q.y+.006,q.z));
      const y=q.y-.048;
      const globe=new T.SphereGeometry(.033,14,10);
      globe.scale(.918,1.261,.918);
      const colour=[],pos=globe.attributes.position;
      for(let k=0;k<pos.count;k++){
        const r=1-Math.min(1,Math.abs(pos.getY(k))/.042);
        colour.push(1,.388+r*.49,.068+r*.398);
      }
      globe.setAttribute('color',new T.Float32BufferAttribute(colour,3));
      globe.translate(q.x,y,q.z);
      bulbs.push(globe);
      glints.push(q.x,y,q.z+.021);
    }
  }
  stringLights(-2.292,1.788,.557,8);
  stringLights(1.788,4.855,.484,5);
  batch(cord,new T.MeshStandardMaterial({color:0x291d17,roughness:.71}));
  batch(bulbs,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  const bloom=texture(128,(c,s)=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [p,color] of [[0,'#ffe99edc'],[.142,'#ffb04492'],[.29,'#ff8d244b'],
      [.47,'#ff781022'],[.72,'#ff75030c'],[1,'#ff650000']])g.addColorStop(p,color);
    c.fillStyle=g;c.fillRect(0,0,s,s);
  });
  const lights=new T.BufferGeometry();
  lights.setAttribute('position',new T.Float32BufferAttribute(glints,3));
  // Camera-facing halos share a single draw call and contribute no shadows.
  garland.add(new T.Points(lights,new T.PointsMaterial({
    map:bloom,size:.796,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,toneMapped:false
  })));
  return garland;
}
