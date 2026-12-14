import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Local coordinates are desk units. Each assembly remains independently pickable.
export function computer(THREE, desk) {
  const T = THREE;
  const { PI, sin, cos, abs, sqrt } = Math;
  const group = (parent, name, x, y, z) => {
    const g = new T.Group();
    g.position.set(x,y,z); g.name=name; parent.add(g);
    return g;
  };
  const monitor = group(desk,"Display",-.23,0,-.90);
  const mat = group(desk,"Felt",.018,0,.823);
  const keys = group(desk,"Keyboard",-.23,.022,.8);
  const mouse = group(desk,"Mouse",1.14,.022,.825);
  mouse.rotation.y=.165;
  const finish=(color,roughness=.54,metalness=.03,other={})=>
    new T.MeshStandardMaterial({color,roughness,metalness,...other});
  const graphite=finish(0x27272b,.38,.36),carbon=finish(0x111218,.56,.15);
  const satin=finish(0x464147,.33,.53),brass=finish(0xd8a065,.29,.72);
  const coral=finish(0xff7927,.4,.02,{emissive:0x4e1203,emissiveIntensity:.32});
  const ivory=finish(0xffefd2,.51),sand=finish(0xd9c4a1,.47);
  const led=new T.MeshBasicMaterial({color:0xffbb62});
  function mesh(o,geometry,material,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,material);o.add(m);m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;return m;
  }
  const box=(o,m,x,y,z,w,h,d,r=0)=>mesh(o,r?
    new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
  const pipe=(o,m,r,p)=>mesh(o,new T.TubeGeometry(
    new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),p.length*6,r,8),m);
  function texture(width,height,paint) {
    const canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    paint(canvas.getContext("2d"),width,height);
    const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=8;return t;
  }
  // Merge static details per material. Keep screen separate for live canvas updates.
  function batch(o){
    const bins=new Map();
    for(const part of [...o.children]){
      if(!part.isMesh)continue;
      const m=part.material;
      part.updateMatrix();
      const geo=part.geometry.index?part.geometry.toNonIndexed():part.geometry;
      geo.applyMatrix4(part.matrix);
      if(!bins.has(m))bins.set(m,[]);
      bins.get(m).push(geo);o.remove(part);
    }
    for(const [m,geos] of bins){
      const single=mesh(o,mergeGeometries(geos,false),m);
      if(m.isMeshBasicMaterial||m.transparent)single.castShadow=false;
      for(const g of geos)g.dispose();
    }
  }
  // A sequence of rounded horizontal cross-sections for molded, tapered forms.
  function molded(o,m,profile,x=0,z=0,steps=4){
    const p=[],uv=[],ind=[],n=(steps+1)*4;
    profile.forEach(([y,w,d,r],j)=>{
      for(let k=0;k<4;k++)for(let i=0;i<=steps;i++){
        const a=(k+i/steps)*PI*.5;
        const X=(k===0||k===3?1:-1)*(w/2-r)+cos(a)*r;
        const Z=(k<2?1:-1)*(d/2-r)+sin(a)*r;
        p.push(X,y,Z);uv.push(X/profile[0][1]+.5,.5-Z/profile[0][2]);
        if(j){
          const offset=(j-1)*n,u=k*(steps+1)+i;
          const a=offset+u,b=offset+(u+1)%n;
          ind.push(a,a+n,b,b,a+n,b+n);
        }
      }
    });
    const last=(profile.length-1)*n;
    for(let i=1;i<n-1;i++)ind.push(0,i,i+1,last,last+i+1,last+i);
    const g=new T.BufferGeometry();g.setIndex(ind);
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();return mesh(o,g,m,x,0,z);
  }
  let seed=41072;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);

  // Monitor pedestal: a stepped machined foot, hinge, vented cabinet, and trim.
  molded(monitor,carbon,[[.002,.974,.462,.044],[.021,.994,.482,.046]],0,.025,8);
  molded(monitor,brass,[[.021,.994,.482,.046],[.026,.994,.482,.046]],0,.025,8);
  molded(monitor,graphite,[[.026,1,.49,.046],[.046,1,.49,.046],[.059,.973,.463,.037],[.06,.942,.439,.032]],0,.025,8);
  box(monitor,carbon,0,.072,-.082,.345,.033,.176,.014);
  box(monitor,satin,0,.45,-.087,.302,.752,.132,.023).rotation.x=-.048;
  box(monitor,graphite,0,.436,-.078,.313,.693,.124,.013).rotation.x=-.048;
  box(monitor,carbon,0,.86,-.129,.407,.43,.127,.033);
  box(monitor,graphite,0,1.01,-.024,2.712,1.294,.104,.034);
  box(monitor,carbon,0,1.01,.027,2.72,1.3,.045,.016);
  box(monitor,graphite,0,1.01,.045,2.715,1.295,.019,.009);
  box(monitor,carbon,0,1.026,.055,2.681,1.231,.006,.002);
  box(monitor,satin,0,.388,.056,2.714,.049,.012,.004);
  box(monitor,brass,0,.366,.062,2.674,.003,.002);
  box(monitor,carbon,0,1.008,-.095,1.36,.64,.075,.032);
  for(let i=0;i<66;i++)box(monitor,carbon,(i-32.5)*.034,1.594,-.077,.015,.064,.005);
  for(let i=0;i<4;i++)box(monitor,graphite,1.144+.041*i,.387,.063,.021,.008,.003);
  box(monitor,led,1.309,.388,.064,.024,.006,.003);
  for(let i=-2;i<=2;i++)box(monitor,brass,i*.009,.387,.064,.004,.017-abs(i)*.004,.002).rotation.z=-.35;
  pipe(monitor,carbon,.011,[[.376,.764,-.106],[.523,.298,-.124],[.639,.071,-.153],[.744,.018,-.193],[.852,.013,-.236],[1.071,.012,-.383],[1.162,.012,-.522],[1.186,.012,-.694],[1.194,.009,-.763],[1.195,-.021,-.782],[1.192,-.144,-.79]]);
  batch(monitor);
  const screen=mesh(monitor,new T.PlaneGeometry(2.663,1.214),
    new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),0,1.026,.0592);
  screen.name="Display glass";
  screen.castShadow=screen.receiveShadow=false;

  // Dark wool desk pad with irregular dyed fibers and a double rolled edge.
  const wool=texture(1536,640,(ctx,w,h)=>{
    const im=ctx.createImageData(w,h);
    for(let i=0;i<im.data.length;i+=4){
      const c=40+(random()+random()+random()-1.5)*27;
      im.data[i]=c;im.data[i+1]=c+1;im.data[i+2]=c+9;im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    for(let i=0;i<48000;i++){
      ctx.strokeStyle=random()<.5?"#c7ada32c":"#14172274";
      const x=random()*w,y=random()*h,a=random()*PI;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+cos(a)*7,y+sin(a)*7);ctx.stroke();
    }
    ctx.strokeStyle="#908885";ctx.lineWidth=1.3;ctx.setLineDash([5,4]);
    ctx.beginPath();ctx.roundRect(13,13,w-26,h-26,32);ctx.stroke();
  });
  molded(mat,carbon,[[.001,3.005,1.202,.071],[.009,3.02,1.22,.077]],0,0,9);
  molded(mat,finish(0xffffff,.98,0,{map:wool}),[[.009,3.02,1.22,.077],[.015,3.02,1.22,.077],[.021,3.009,1.209,.076],[.021,2.997,1.197,.073]],0,0,9);
  batch(mat);

  // Compact 75% keyboard. The entire legend set uses a single texture atlas.
  const deck=group(keys,"PBT keycaps",0,.025,0);
  deck.rotation.x=.059;
  molded(deck,carbon,[[-.005,1.814,.672,.024],[.003,1.86,.704,.026]]);
  molded(deck,satin,[[.003,1.86,.704,.026],[.047,1.86,.704,.026],[.06,1.848,.695,.021],[.061,1.821,.681,.018]]);
  box(deck,brass,0,.058,0,1.838,.005,.688,.002);
  box(deck,graphite,0,.062,0,1.808,.006,.666,.003);
  for(let s of [-1,1])box(keys,carbon,s*.784,.016,-.258,.106,.032,.085,.008);
  const rows=[
    ["Esc","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12","Prt","Del","Home"],
    ["~","1","2","3","4","5","6","7","8","9","0","-","=",["Back",2],"End"],
    [["Tab",1.5],"Q","W","E","R","T","Y","U","I","O","P","[","]",["\\",1.5],"PgUp"],
    [["Caps",1.75],"A","S","D","F","G","H","J","K","L",";","'",["Enter",2.25],"PgDn"],
    [["Shift",2.25],"Z","X","C","V","B","N","M",",",".","/",["Shift",1.75],"↑","Fn"],
    [["Ctrl",1.25],["◆",1.25],["Alt",1.25],["",6.25],"Alt","Fn","Ctrl","←","↓","→"]
  ];
  const legends=[];
  const ink=texture(2048,768,(ctx,w,h)=>{
    ctx.fillStyle="#30251f";ctx.textAlign="center";ctx.textBaseline="middle";
    rows.forEach((row,j)=>{
      let col=0;
      row.forEach((label,i)=>{
        const [key,units]=Array.isArray(label)?label:[label,1];
        const amber=["Esc","Enter","","↑","↓","←","→"].includes(key);
        const paint=amber?coral:(key.length>1||i===15? sand:ivory);
        const x=(col+units/2-8)*.111,z=(j-2.5)*.108;
        const a=units*.111-.006,b=.102;
        const top=.13+.004*Math.cos(j*1.12);
        molded(deck,paint,[
          [.068,a,b,.009],[.075,a,b,.009],
          [top-.005,a-.015,b-.018,.009],[top-.001,a-.02,b-.023,.008],[top,a-.026,b-.027,.007]
        ],x,z,2);
        if(key){
          const cx=(col+units*.5)*128,cy=(j+.5)*128;
          ctx.font="bold "+(key.length>2?29:key.length>1?34:43)+"px Arial, sans-serif";
          ctx.fillText(key,cx,cy+2,units*102);
          const g=new T.PlaneGeometry(a-.022,b-.026);
          const uv=g.attributes.uv;
          for(let t=0;t<4;t++)uv.setXY(t,(col+uv.getX(t)*units)/16,(5-j+uv.getY(t))/6);
          g.rotateX(-PI/2);g.translate(x,top+.00065,z);
          legends.push(g);
        }
        col+=units;
      });
    });
  });
  batch(deck);
  const markings=mesh(deck,mergeGeometries(legends),finish(0xffffff,.8,0,{map:ink,transparent:true,depthWrite:false}));
  markings.castShadow=false;legends.forEach(g=>g.dispose());
  for(let i=0;i<3;i++)box(keys,i?brass:led,.754+i*.032,.062,.354,.016,.005,.002);
  batch(keys);

  // Bent walnut shell. The center seam follows the same analytic surface as
  // the two click panels. A separate black rubber tread wraps the wheel.
  const walnut=texture(512,512,(ctx,w,h)=>{
    const im=ctx.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=4*(y*w+x),u=x+8*sin(.011*y+.014*x)+5*sin(.023*y+x*.004);
      const g=sin(.071*u)*9+sin(u*.5)*4+sin(u*.25)*9+random()*8;
      im.data[i]=139+g;im.data[i+1]=77+.68*g;im.data[i+2]=44+.48*g;im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
  });
  const wood=finish(0xffffff,.32,.08,{map:walnut,side:T.DoubleSide});
  const body=(t,a)=>{
    const radius=Math.pow(Math.max(0,1-t*t),.277);
    const width=.155*radius*(.96+.084*sin(t*3.6)-.036*cos(4*t));
    return [width*sin(a),.048+(.128+.031*t)*radius*Math.pow(Math.max(0,cos(a)),.64),.253*t];
  };
  const p=[],uv=[],faces=[];
  for(let j=0;j<=40;j++)for(let i=0;i<=28;i++){
    p.push(...body(j/20-1,(i/28-.5)*PI));uv.push(i/28,j/40);
    const a=j*29+i;
    if(i<28&&j<40)faces.push(a,a+29,a+1,a+1,a+29,a+30);
  }
  const shell=new T.BufferGeometry();
  shell.setAttribute("position",new T.Float32BufferAttribute(p,3));
  shell.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  shell.setIndex(faces);shell.computeVertexNormals();mesh(mouse,shell,wood);
  molded(mouse,carbon,[[.002,.251,.441,.116],[.012,.289,.481,.138],[.039,.3,.496,.146],[.048,.29,.491,.143]],0,0,12);
  const seam=Array.from({length:18},(_,i)=>body(-.995+i*.058,0));
  pipe(mouse,carbon,.0026,seam);
  for(const s of [-1,1])pipe(mouse,brass,.0025,Array.from({length:26},(_,i)=>body(-.99+i*.079,s*PI/2)));
  mesh(mouse,new T.SphereGeometry(1,16,12),carbon,0,.157,-.09).scale.set(.022,.018,.065);
  const wheel=mesh(mouse,new T.CylinderGeometry(.04,.04,.032,28),graphite,0,.152,-.09);
  wheel.rotation.z=PI/2;
  for(let i=-4;i<=4;i++){
    const a=i*.25;
    box(mouse,satin,0,.152+.04*cos(a),-.09+.04*sin(a),.031,.003,.003).rotation.x=a;
  }
  batch(mouse);
  return {screen,monitor,keys,mouse};
}
