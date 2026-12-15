// All dimensions are relative to the terrace floor. Only the satellites, globe
// and growing mint change; everything else can be batched with its neighbours.
export function east(kit) {
  const { T, root, mat, wood, box, ball, cyl, rod, group, shadow, glow, tag, block, canvasMap } = kit;
  const { PI, sin, cos } = Math, tau = 2 * PI;
  let seed = 7193;
  const rand = () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296;
  const deck = group(root);
  const metal = (c,e) => mat(c,{roughness:.31,metalness:.48,emissive:e});
  const charcoal = metal(0x302e35,0x080916), copper = metal(0x86532a,0x391705);
  const gilt = metal(0xffc369,0x914b14), bronze = metal(0x563623,0x1d0c07);
  const umber = wood(0x976b51), slat = wood(0xf8c187);
  const enamel = mat(0xf6e9cf,{roughness:.28,emissive:0x342538});
  const basic = (color,opt) => new T.MeshBasicMaterial({color,...opt});
  const filament = basic(0xffefb0), torch = basic(0xffb34e);
  function mesh(p,geo,m,x=0,y=0,z=0) {
    const o = new T.Mesh(geo,m);
    o.position.set(x,y,z); p.add(o); return o;
  }
  function hoop(p,m,x,y,z,r,w,arc=tau) {
    return mesh(p,new T.TorusGeometry(r,w,6,Math.round(64*arc/tau),arc),m,x,y,z);
  }
  const focus = canvasMap(128,128,(ctx,w,h)=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    for(const [s,a] of [[0,.95],[.19,.69],[.51,.23],[1,0]])g.addColorStop(s,'rgba(255,255,255,'+a+')');
    ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
  });
  function pool(p,x,y,z,w,d,m) {
    const ground=mesh(p,new T.PlaneGeometry(w,d),m,x,y,z);
    ground.rotation.x=-PI/2;
    ground.userData.pass=true;
  }
  const halo = (color,opacity)=>basic(color,{map:focus,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const amber=halo(0xff8729,.51), ice=halo(0x53c7ff,.4);

  // Parapet and hanging Edison lamps. No lights cross the glasshouse.
  function parapet(x,z,angle,length,n,lights) {
    const p=group(deck,x,0,z,angle), step=length/n;
    box(p,bronze,length/2,.186,0,length,.369,.21);
    box(p,copper,length/2,.37,0,length,.06,.246);
    for(const h of [1.03,1.66,2.31,2.96])box(p,charcoal,length/2,h,0,length,.036,.036);
    box(p,charcoal,length/2,3.19,0,length,.13,.147);
    box(p,copper,length/2,3.256,0,length,.023,.156);
    for(let i=0;i<=n;i++){
      box(p,charcoal,i*step,1.796,0,.105,2.955,.105);
      box(p,gilt,i*step,3.285,0,.13,.064,.139);
    }
    if(!lights)return;
    for(let j=0;j<n;j++){
      const point=t=>[(t+j)*step,3.16-.43*sin(PI*t),.117];
      for(let i=0;i<10;i++)rod(p,charcoal,point(i/10),point((i+1)/10),.019,5);
      for(let i=0;i<4;i++){
        const [u,h,v]=point((i+.5)/4);
        cyl(p,bronze,u,h-.071,v,.043,.053,.148,8);
        ball(p,filament,u,h-.216,v,.081,.113,.081);
        glow(p,u,h-.22,v,0xff892d,1.04,.87);
      }
      pool(p,(j+.5)*step,.029,.61,4.2,2.9,amber);
    }
  }
  parapet(5.65,-1.91,0,7.98,2,true);
  parapet(13.63,-1.91,-PI/2,9.6,3,true);
  parapet(13.63,7.69,-PI/2,6.16,2,false);
  // Keep the deck's near edge low enough to read the cutaway from above.
  parapet(13.63,13.85,PI,7.98,2,false);

  // Ivory refractor on a split-leg survey tripod.
  const scope=group(deck,9.8,0,1.55);
  tag(scope,'scope'); block(8.59,.28,11.05,2.88);
  shadow(scope,0,.028,0,4.3,3.4,.55);
  for(let i=0;i<3;i++){
    const g=group(scope,0,0,0,.56+i*tau/3);
    const brace=t=>[0,.055+2.776*t,1.37-1.128*t];
    const [x,y,z]=brace(.36);
    rod(g,bronze,[0,.87,0],[x,y,z],.032);
    cyl(g,charcoal,0,.081,1.37,.067,.116,.153,12);
    shadow(g,0,.025,1.37,.56,.49,.89);
    const leg=group(g,0,.055,1.37);
    leg.rotation.x=-.386;
    box(leg,slat,0,.89,0,.124,1.81,.119,.016);
    for(const a of [-1,1])box(leg,slat,.096*a,2.022,0,.074,1.984,.141,.01);
    for(const h of [.174,1.05,1.259,2.179,2.905]){
      const width=h<1?.151:.291;
      box(leg,charcoal,0,h,0,width,.113,.185,.012);
      box(leg,copper,0,h+.06,0,width,.016,.188);
      cyl(leg,gilt,0,h,.106,.039,.041,.046,12).rotation.x=PI/2;
    }
  }
  for(const [h,r,t,m] of [[1.89,.049,.119,copper],[2.25,.176,.83,charcoal],[2.796,.344,.176,charcoal],[2.89,.38,.04,gilt],[2.992,.305,.176,bronze],[3.168,.221,.212,charcoal],[3.33,.281,.155,gilt]]){
    cyl(scope,m,0,h,0,r,r,t,28);
  }
  cyl(scope,charcoal,0,1.844,0,.537,.461,.075,3).rotation.y=.56;
  cyl(scope,charcoal,0,3.51,0,.185,.185,.28);
  const head=group(scope,0,3.886,0,2.105);
  for(const k of [-1,1]){
    box(head,bronze,k*.394,-.285,0,.106,.694,.318,.05);
    cyl(head,gilt,k*.419,0,0,.172,.172,.158).rotation.z=PI/2;
    cyl(head,charcoal,k*.511,0,0,.1,.1,.135,12).rotation.z=PI/2;
  }
  const body=group(head); body.rotation.x=-.422;
  const barrel=(z,r,d,m,x=0,y=0,b=r)=>cyl(body,m,x,y,z,r,b,d,36).rotation.x=PI/2;
  barrel(.173,.313,3.04,enamel);
  for(const z of [-1.32,-.66,.66,1.462]){
    barrel(z,.368,.125,charcoal);
    barrel(z+.07,.369,.018,gilt);
  }
  barrel(1.779,.39,.569,enamel);
  barrel(2.048,.405,.114,charcoal);barrel(2.097,.406,.028,copper);
  barrel(2.12,.349,.026,mat(0x12283d,{emissive:0x1e3462,roughness:.1}));
  barrel(-1.502,.287,.28,charcoal,0,0,.164);
  barrel(-1.751,.141,.29,copper);barrel(-1.935,.174,.169,charcoal);
  barrel(-1.998,.182,.039,gilt);barrel(-2.022,.131,.02,charcoal);
  cyl(body,charcoal,0,-.14,-1.545,.1,.106,.753).rotation.z=PI/2;
  for(const s of [-1,1])cyl(body,gilt,s*.384,-.14,-1.545,.116,.116,.142,18).rotation.z=PI/2;
  box(body,bronze,0,.374,-.911,.123,.211,.327);
  barrel(-.878,.079,.887,enamel,0,.523);barrel(-.488,.12,.23,charcoal,0,.523);
  barrel(-1.341,.061,.23,charcoal,0,.523);barrel(-.406,.122,.028,gilt,0,.523);

  // Hand-engraved brass planetarium. A faint cyan lamp catches the lower rings.
  const world=group(deck,9.7,0,5.98);
  tag(world,'planet');block(9.01,5.23,10.39,6.72);
  shadow(world,0,.028,0,2.92,2.8,.77);
  pool(world,0,.032,0,5.78,4.9,ice);
  for(let i=0;i<3;i++){
    const g=group(world,0,0,0,.34+i*tau/3);
    rod(g,bronze,[0,.067,.649],[0,1.941,.479],.059);
    rod(g,copper,[0,1.25,.533],[0,.64,0],.027);
    ball(g,gilt,0,.081,.649,.084);shadow(g,0,.025,.649,.36,.397);
  }
  for(const [h,r,b,t,m] of [[.647,.179,.127,.126,gilt],[1.925,.69,.62,.087,bronze],[1.99,.722,.713,.077,gilt],[2.08,.677,.698,.1,umber],[2.179,.417,.54,.114,copper],[2.25,.366,.401,.047,gilt],[2.35,.129,.32,.144,bronze],[2.617,.082,.124,.425,gilt]]){
    cyl(world,m,0,h,0,r,b,t,48);
  }
  const planetY=3.39;
  for(let i=0;i<32;i++){
    const a=tau*i/32;
    box(world,gilt,.607*sin(a),2.14,.607*cos(a),.017,.022,i%4?.049:.116).rotation.y=a;
  }
  const ocean=canvasMap(640,320,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [k,v] of [[0,'#e6ffff'],[.19,'#50f4ff'],[.42,'#07c9e8'],[.56,'#0690ce'],[1,'#043e7d']])g.addColorStop(k,v);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<128;i++){
      let y=rand()*h;c.strokeStyle=i%4?'#deffff4d':'#01599450';
      c.lineWidth=rand()*3;c.beginPath();
      for(let x=0;x<=w;x+=4)c.lineTo(x,y+5*sin(x*tau*4/w+y*.038)+2*sin(x*tau*12/w+y*.09));
      c.stroke();
    }
    c.strokeStyle='#defdffad';c.lineWidth=1.5;
    for(let x=0;x<w;x+=32)c.strokeRect(x,0,32,h);
    for(let y=0;y<h;y+=32)c.strokeRect(0,y,w,32);
  });
  const globe=mesh(world,new T.SphereGeometry(.517,42,26),basic(0xffffff,{map:ocean}),0,planetY);
  tag(globe,'planet');
  globe.userData.live=true;globe.rotation.z=-.22;
  const aqua=basic(0x90fdff);
  glow(world,0,planetY,0,0x31efff,3.01,.9);
  const orbiters=[];
  for(const [radius,tilt,speed] of [[.717,.27,0],[.843,.27,0],[1.134,-.371,.43],[1.386,.254,-.259],[1.566,.12,.16]]){
    const path=group(world,0,planetY,0);
    path.rotation.z=tilt;path.rotation.x=tilt*.36;
    hoop(path,speed?gilt:aqua,0,0,0,radius,speed?.014:.023).rotation.x=PI/2;
    if(speed){
      const orbit=group(path);
      orbit.userData.live=true;
      tag(orbit,'planet');
      const size=speed<0?.129:.091;
      tag(ball(orbit,gilt,radius,0,0,size),'planet');
      tag(ball(orbit,filament,radius,size*.799,0,size*.39),'planet');
      orbiters.push({orbit,speed});
    }
  }
  hoop(world,copper,0,planetY,0,1.19,.013).rotation.set(.48,.814,.32);

  // Folded leaves, petals, vines and tree crowns share a single material.
  const soil=mat(0x31231b), leafMaterial=mat(0xffffff,{
    vertexColors:true,side:T.DoubleSide,roughness:.66,emissive:0x0b0803
  });
  leafMaterial.name='Glasshouse foliage';
  const bands=canvasMap(256,128,(c,w,h)=>{
    c.fillStyle='#e9dfcb'; c.fillRect(0,0,w,h);
    for(let i=0;i<2800;i++){
      c.fillStyle=i%3?'#6741324a':'#ffffff89';c.fillRect(rand()*w,rand()*h,1+rand(),1);
    }
    c.fillStyle='#5530218a';
    for(let y of [9,13,117])c.fillRect(0,y,w,2);
  });
  const vases=[0xd7b788,0xb85e35,0x638174,0xe6e0c2].map(color=>
    mat(color,{map:bands,roughness:.49,emissive:0x1d0c02}));
  const greens=[0x517539,0x8fab4d,0x739539,0x49815a,0x404f21,0x95b236];
  const scarlet=[0x832621,0xcd3d20,0xf07623,0xfa6031,0xad2a22,0xc34517];
  const gold=[0x56723d,0xb2a831,0x8c9135,0x98ac3f,0xc2af40,0x526d35];
  const pick=a=>a[Math.floor(rand()*a.length)];
  function leaves(parent) {
    const coords=[],index=[],colors=[],uv=[];
    function blade(x,y,z,angle,length,breadth,rise,curl,tint,bright=1) {
      const a=cos(angle),b=sin(angle);
      const color=new T.Color(tint), start=coords.length/3;
      const twist=rand()-.5;
      for(let j=0;j<=3;j++){
        const t=j/3,s=sin(PI*t),d=length*t,fold=Math.abs(curl)*s*.12;
        const k=bright*(.58+t*.61);
        for(let i=-1;i<=1;i++){
          const l=i*breadth*(.012+s*(1.12-t*.35));
          coords.push(x+a*d+b*l, y+rise*t+curl*s-twist*l-fold*i*i, z+b*d-a*l);
          const v=k*(i===0?1.18:i===1?.936:.73);
          colors.push(color.r*v,color.g*v,color.b*v);uv.push((i+1)*.5,t);
          if(j>0&&i> -1){
            const u=start+3*j+i+1;
            index.push(u-4,u-1,u,u-4,u,u-3);
          }
        }
      }
    }
    function finish() {
      const geo=new T.BufferGeometry();
      for(const [key,items,size] of [['position',coords,3],['uv',uv,2],['color',colors,3]]){
        geo.setAttribute(key,new T.Float32BufferAttribute(items,size));
      }
      geo.setIndex(index);geo.computeVertexNormals();
      const cloud=mesh(parent,geo,leafMaterial);
      cloud.castShadow=false;cloud.receiveShadow=true;
      return cloud;
    }
    return {blade,finish};
  }
  const stem=mat(0x536232),bark=mat(0x493121);
  function pot(p,x,y,z,r,h,type=0) {
    const glaze=vases[type];
    shadow(p,x,y+.009,z,r*3.7,r*3.51,.89);
    cyl(p,glaze,x,y+h*.49,z,r*.969,r*.752,h*.975,24);
    cyl(p,glaze,x,y+h*.94,z,r,r,h*.12,24);
    cyl(p,soil,x,y+h+.004,z,r*.883,r*.886,.012,22);
    return group(p,x,y+h+.01,z);
  }
  function herb(container,size,flower=0,curve=0) {
    const {blade,finish}=leaves(container);
    for(let k=0;k<23;k++){
      const t=k/23,angle=2.399*k;
      const length=size*(.36+.4*t)*(.81+rand()*.3);
      const rise=size*(.88-t*.99)*(.7+rand()*.5);
      blade(0,0,0,angle,length,.095*size,curve?rise*1.33:rise,size*(.153+rand()*.255),pick(greens),1.12);
    }
    if(flower){
      for(let i=0;i<6;i++){
        const a=i*2.399,r=size*Math.sqrt(i)*.183;
        const x=cos(a)*r,y=size*(.93+.12*rand()-.08*i),z=sin(a)*r;
        rod(container,stem,[0,0,0],[x,y,z],size*.018,5);
        for(let k=0;k<24;k++){
          const az=2.4*k,l=size*(.101+rand()*.089);
          blade(x,y,z,az,l,l*.28,size*(.18-.24*k/24),.05*size,flower,1.2);
        }
      }
    }
    return finish();
  }
  function tree(x,z,r,h,palette) {
    const tree=pot(deck,x,0,z,r,r*1.79,0);
    const {blade,finish}=leaves(tree);
    const trunk=[[0,0,0],[.045,h*.23,-.126],[-.118,h*.43,-.246],[.21,h*.67,-.12],[-.14,h*.95,.156]];
    for(let i=0;i<4;i++)rod(tree,bark,trunk[i],trunk[i+1],r*(.135-.029*i),8);
    for(let i=0;i<20;i++){
      const n=1+i%3,a=i*2.399;
      const radius=r*(2.15-.41*n)*(.76+.44*rand());
      const x=radius*cos(a),z=radius*sin(a),y=trunk[n][1]+(.14+.19*rand())*h;
      const point=[x*.669,(y+trunk[n][1])*.5,z*.62];
      rod(tree,bark,trunk[n],point,r*.053,6);
      rod(tree,bark,point,[x,y,z],r*.026,5);
      for(let k=0;k<21;k++){
        const b=k*2.399,rad=.58*r*rand(),x1=x+rad*cos(b),z1=z+rad*sin(b);
        const y1=y+(.32-rand()*.5)*r;
        const tint=pick(palette),l=r*(.24+rand()*.3);
        if(palette===scarlet){
          for(let q=-1;q<=1;q++)blade(x1,y1,z1,b+.68*q,l*(q?.7:1),l*.176,l*(rand()-.82),l*.21,tint,1+n*.24);
        } else blade(x1,y1,z1,b,l*.92,l*.26,l*(rand()-.45),l*.13,tint,1+n*.23);
      }
    }
    finish();
  }
  tree(11.82,-1.04,.665,3.84,gold);block(11.13,-1.89,12.62,-.25);
  tree(12.5,6.64,.62,3.28,scarlet);block(11.87,5.99,13.23,7.44);
  for(const [x,z,r,h,f] of [[12.94,3.01,.56,1.09,0xf8dab9],[12.92,4.37,.52,.76,0xaab4f2],[8.41,-1.155,.514,.929,0],[6.85,-1.22,.58,.873,0xffc839]]){
    herb(pot(deck,x,0,z,r,h,0),r*1.61,f);
    block(x-r,z-r,x+r,z+r);
  }

  // The glasshouse has a wide side opening onto the deck. The front doors
  // remain pushed against the side panels to preserve a clear line of sight.
  const house=group(deck);
  tag(house,'garden');
  const x0=8.51,x1=13.48,z0=7.76,z1=13.72,eave=4.735,ridge=6.328;
  const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;
  const roofAngle=Math.atan2(ridge-eave,w/2),pitchWidth=Math.hypot(ridge-eave,w/2);
  const glass=basic(0x97c2e3,{side:T.DoubleSide,transparent:true,opacity:.102,depthWrite:false});
  const roofglass=basic(0xffbd78,{side:T.DoubleSide,transparent:true,opacity:.104,depthWrite:false});
  const glint=basic(0xffd693,{side:T.DoubleSide,transparent:true,opacity:.27,depthWrite:false});
  const pane=(x,y,z,w,h,az=0,roll=0,m=glass)=>{
    const s=mesh(house,new T.PlaneGeometry(w,h),m,x,y,z);
    s.rotation.set(0,az,roll,'YZX');
    return s;
  };
  block(x0,z0,x1,z0+.176);
  block(x0,z0,x0+.084,9.265);block(x0,12.226,x0+.084,z1);
  block(x0,z1-.085,10.166,z1);block(11.82,z1-.085,x1,z1);
  block(x1-.084,z0,x1,z1);
  shadow(house,cx,.024,cz,w*1.49,d*1.46,.88);
  box(house,bronze,cx,.085,cz,w,.153,d);
  for(let j=0;j<14;j++)box(house,slat,cx,.159,z0+(j+.5)*d/14,w-.09,.042,d/14-.013);
  pool(house,cx,.187,cz,7.31,8.12,amber);
  for(const x of [x0,x1]){
    const dir=x===x0?-1:1,mid=(cx+x)/2;
    for(const height of [.19,eave,ridge-1.31]){
      const skip=height<.2&&dir<0;
      if(skip)continue;
      box(house,height===eave?bronze:copper,x,height,cz,.1,.086,d+.178);
    }
    for(let j=0;j<=4;j++){
      const z=z0+j*d/4;
      if(j!==2||dir>0)box(house,bronze,x,eave/2,z,.081,eave,.083);
      rod(house,copper,[x,eave,z],[cx,ridge,z],.055,6);
      rod(house,gilt,[x,eave+.032,z],[cx,ridge+.032,z],.013,6);
      if(j===4)continue;
      if(dir>0||j===0||j===3){
        pane(x,eave/2,z+d/8,d/4,eave,PI/2);
        box(house,bronze,x,2.94,z+d/8,.064,.057,d/4);
        box(house,bronze,x,.229,z+d/8,.064,.1,d/4);
        pane(x-.011,3.94,z+.24,.036,1.53,PI/2,-.121,glint);
      }
    }
    const slope=dir*roofAngle;
    const o=pane(mid,(ridge+eave)/2,cz,pitchWidth,d,0,0,roofglass);
    o.rotation.set(-PI/2,0,-slope,'ZXY');
    for(const t of [.47,.5]){
      const x=cx+(mid-cx)*2*t,y=ridge+(eave-ridge)*t;
      box(house,t===.5?bronze:copper,x,y,cz,.054,.062,d+.116);
    }
    const bright=pane(mid+.173,(ridge+eave)/2+.03-.173*Math.tan(slope),cz,.075,d,0,0,glint);
    bright.rotation.set(-PI/2,0,-slope,'ZXY');
  }
  box(house,bronze,cx,ridge,cz,.139,.113,d+.27);
  box(house,gilt,cx,ridge+.062,cz,.07,.03,d+.29);
  for(const z of [z0,z1]){
    const back=z===z0;
    box(house,bronze,cx,eave,z,w+.12,.111,.104);
    box(house,gilt,cx,eave-.063,z,w+.12,.024,.106);
    for(let j=0;j<=6;j++){
      const x=x0+w*j/6,h=eave+Math.min(j,6-j)*(ridge-eave)/3;
      if(j===0||j===6)continue;
      const bottom=!back&&j===3?eave:.155;
      box(house,bronze,x,(h+bottom)/2,z,.062,h-bottom,.074);
    }
    for(let j=0;j<3;j++){
      if(!back&&j===1)continue;
      const x=x0+w*(j+.5)/3;
      pane(x,eave/2,z,w/3,eave);
      for(const h of [.22,2.97])box(house,copper,x,h,z,w/3,.06,.08);
    }
  }
  // Exposed pendant cluster. Pool lighting is baked onto the deck and oak table.
  for(const [z,h] of [[8.6,3.96],[10.41,4.575],[12.42,4.2]]){
    rod(house,charcoal,[cx,ridge,z],[cx,h,z],.021,6);
    cyl(house,copper,cx,h+.021,z,.104,.128,.223,14);
    ball(house,filament,cx,h-.268,z,.146,.24,.146);
    glow(house,cx,h-.26,z,0xff9327,1.59,.65);
    glow(house,cx,h-.26,z,0xff7326,3.55,.17);
  }
  for(const z of [8.16,9.44,10.86,12.19,13.39]){
    for(const x of [11.83,13.115]){
      box(house,umber,x,1.18,z,.112,2.06,.112);
      box(house,copper,x,.24,z,.132,.17,.132);
    }
  }
  block(11.656,8.05,13.36,13.5);
  box(house,umber,12.526,1.945,10.76,1.649,.423,5.49);
  box(house,slat,12.526,2.169,10.76,1.765,.164,5.611,.039);
  box(house,gilt,11.639,2.121,10.76,.025,.035,5.53);
  box(house,slat,12.5,.531,10.76,1.586,.119,5.49);
  for(let i=0;i<4;i++){
    const z=8.8+i*1.37;
    box(house,slat,11.683,1.917,z,.063,.315,1.323,.016);
    ball(house,gilt,11.627,1.92,z,.052);
    cyl(house,vases[i%3],12.114,.842,z,.32,.254,.523);
  }
  pool(house,12.275,2.263,10.46,2.77,4.72,amber);
  for(const [z,r,h,t,f] of [[8.586,.399,.59,0,0],[9.417,.337,.515,2,0xffcd7a],[11.772,.423,.604,1,0],[12.89,.493,.655,0,0xf2caac]]){
    herb(pot(house,12.449,2.255,z,r,h,t),r*1.52,f);
  }
  const mint=pot(house,12.353,2.255,10.532,.584,.646,2);
  const mintLeaves=herb(mint,1.135,0,1);
  tag(mintLeaves,'garden');
  mintLeaves.userData.live=true;
  for(const [x,z,r,f] of [[9.111,8.427,.494,0xfef7d2],[10.11,8.375,.404,0],[9.174,12.979,.474,0xffcd8d]]){
    const p=pot(house,x,.187,z,r,.994,1);
    herb(p,1.08,f,1);
    block(x-r,z-r,x+r,z+r);
  }
  const vines=leaves(house);
  for(let j=0;j<16;j++){
    const longSide=j<9;
    const x=longSide?13.195:8.841+(j-9)*.673,z=longSide?8.234+j*.621:8.049;
    const length=1.009+rand()*1.633;
    rod(house,stem,[x,4.76,z],[x,4.76-length,z],.018,5);
    for(let i=0;i<17;i++){
      const k=1.22-i*.025;
      vines.blade(x,4.74-length*i/17,z,i*2.4,.278*k,.125*k,-.284*k,.127,pick(gold),1.48);
    }
  }
  vines.finish();
  const can=group(house,11.121,.194,12.474,-1.21);
  const tin=metal(0x95aab4,0x20242c);
  shadow(can,0,.011,0,1.74,1.37,.84);
  cyl(can,tin,0,.324,0,.31,.36,.623);
  cyl(can,bronze,0,.63,0,.235,.268,.047);
  cyl(can,charcoal,0,.65,0,.22,.243,.036);
  cyl(can,copper,0,.05,0,.371,.364,.052);
  hoop(can,tin,0,.601,0,.294,.023,PI);
  hoop(can,tin,.309,.378,0,.229,.037,PI).rotation.z=-PI/2;
  rod(can,tin,[-.21,.22,0],[-.794,.634,0],.053);
  cyl(can,copper,-.785,.634,0,.113,.057,.133).rotation.z=.86;
  const hole=basic(0x302617);
  cyl(can,hole,-.851,.688,0,.092,.092,.008).rotation.z=.86;

  return (time,state)=>{
    globe.rotation.y=time*.107;
    for(const {orbit,speed} of orbiters)orbit.rotation.y=speed*time+speed*6;
    const growth=Math.max(0,Math.min(5,state?.growth||0));
    mintLeaves.scale.setScalar(.36+growth*.148);
    mintLeaves.rotation.z=.023*sin(time*1.32);
  };
}
