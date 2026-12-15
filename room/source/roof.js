import {floorKit} from './floors.js';

const {PI,sin,cos}=Math,TAU=PI*2;

// The boardwalk is also the unobstructed sight line between the two ends of the garden.
export function roof(k){
 const kit=floorKit(4,k);
 const {root,updated}=kit;
 deck(kit);
 waterGarden(kit);
 orangery(kit);
 hearth(kit);
 canopy(kit);
 telescope(kit);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 return (time,state)=>{
   const t=motion.matches?0:time;
   for(const tick of updated)tick(t,state);
 };
}

function deck(k){
 const {T,root,group,box,mat,mesh,canvasMap,random,brass,black,ink,fixture,wood,gold}=k;
 // Single tile atlas for all ground surfaces. Distinct plank widths make each deck readable at eye level.
 const surface=canvasMap(2208,1536,(c,w,h)=>{
   c.save();c.scale(48,48);c.translate(23,16);
   c.fillStyle='#383f47';c.fillRect(-23,-16,46,32);
   for(let i=0;i<23;i++)for(let j=0;j<16;j++){
     const v=94+random()*15|0;
     c.fillStyle='rgb('+v+','+(v+6)+','+(v+9)+')';c.fillRect(-23+2*i+.014,-16+2*j+.014,1.974,1.974);
     c.fillStyle='#c1d2dc60';c.fillRect(-23+2*i+.014,-16+2*j+.014,1.974,.014);
   }
   function planks(x,z,a,b,dx=.55){
     c.save();c.beginPath();c.rect(x,z,a,b);c.clip();
     c.fillStyle='#452f2b';c.fillRect(x,z,a,b);
     for(let j=z;j<z+b;j+=dx)for(let u=x-random()*4;u<x+a;){
       const len=3.42+random()*2.18;
       let v=random()*18|0;
       c.fillStyle='rgb('+(139+v)+','+(85+v)+','+(57+v)+')';c.fillRect(u+.012,j+.012,len-.024,dx-.024);
       for(let n=0;n<13;n++){
         c.fillStyle=n%2?'#fce3b62c':'#54190028';
         c.fillRect(u+.08+random()*len*.41,j+.04+random()*(dx-.08),len*(.1+.39*random()),random()*.022);
       }
       c.fillStyle='#f8e9c063';c.fillRect(u+.022,j+.015,len-.044,.018);u+=len;
     }
     c.restore();
   }
   function moss(x,z,a,b){
     c.fillStyle='#486144';c.fillRect(x,z,a,b);
     for(let j=0;j<15000;j++){
       c.fillStyle=['#8293574e','#213c2b62','#c8c76148'][j%3];
       c.fillRect(x+random()*a,z+random()*b,.017+random()*.08,.07+random()*.11);
     }
   }
   moss(-20.4,-.85,17.8,12.9);moss(3,-14.3,17.52,26.39);
   planks(-2.65,-16,5.3,32,.446);
   planks(-23,-2.9,26,2.68);
   planks(-19.1,-.2,11.1,10.34);
   planks(-15.4,9.96,3.82,2.71);
   planks(-8.1,3.52,6.12,3.01);
   planks(5.6,2.21,13.28,9.35);
   for(let i=0;i<6;i++){
     c.fillStyle='#adad9d';c.fillRect(2.83+.92*i,4.12,.804,2.72);
   }
   for(let s of [-1,1]){
     c.fillStyle='#e6b174';c.fillRect(s*2.51,-16,.035,32);
   }
   // The poles and foliage cast broad, soft penumbras across the stone.
   function wash(x,z,r,hex){
     const g=c.createRadialGradient(x,z,0,x,z,r);
     g.addColorStop(0,hex);g.addColorStop(1,hex.slice(0,7)+'00');
     c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
   }
   for(const [x,z,r] of [[-5.52,1.48,3.5],[6.8,12.4,2.4],[19.23,-9.71,3.1]]){
     wash(x,z,1.84,'#050912b8');
     for(let i=0;i<420;i++){
       const a=i*2.4,d=Math.sqrt(random())*r;
       wash(x+d*cos(a)-.47,z+d*sin(a)+.78,.19+random()*.55,'#08132524');
     }
   }
   for(let i of [-1,1])for(let z of [-11.4,-2.14,3.22,10.69])wash(i*3.27,z,1.94,'#ffac44a3');
   wash(12.2,6.11,4.41,'#fea1529e');
   c.restore();
   const img=c.getImageData(0,0,w,h);
   for(let i=0;i<img.data.length;i+=4){let v=(random()-.5)*19;img.data[i]+=v;img.data[i+1]+=v;img.data[i+2]+=v}
   c.putImageData(img,0,0)
 });
 const ground=mesh(root,mat(0xf5e9da,{map:surface,roughness:.86}),0,0,0,new T.PlaneGeometry(46,32));
 ground.rotation.x=-PI/2;ground.receiveShadow=true;
 fixture(root,ink,0,-.24,0,46.65,.46,32.63);
 const glass=mat(0x8babc1,{transparent:true,opacity:.065,depthWrite:false,side:T.DoubleSide});
 for(const [x,z,yaw,len] of [[0,-16.1,0,46.25],[0,16.1,PI,46.25],[-23.11,0,PI/2,32.2],[23.11,0,-PI/2,32.2]]){
   const g=group(root,x,0,z,yaw),n=Math.ceil(len/3.6);
   fixture(g,black,0,.12,0,len,.26,.19);
   fixture(g,brass,0,1.98,0,len,.055,.091);
   fixture(g,ink,0,1.91,0,len,.068,.065);
   const pane=mesh(g,glass,0,1,0,new T.PlaneGeometry(len,1.81));
   pane.userData.pass=true;
   for(let i=0;i<=n;i++){
     let u=len*(i/n-.5);
     fixture(g,black,u,1,0,.053,1.94,.068);
     fixture(g,brass,u,.29,0,.09,.19,.098)
   }
 }
 const cedar=wood(0xcda58b);
 for(let sign of [-1,1]){
   box(root,cedar,2.643*sign,.023,0,.094,.056,32);
   for(let i=-14;i<=14;i+=4)box(root,gold,2.422*sign,.009,i,.052,.014,.65)
 }
}

function lantern(k,x,z,size=1){
 const {box,group,root,black,gold,brass,pearl,tag,glow,shadow,block}=k;
 const g=tag(group(root,x,0,z),'light');g.scale.setScalar(size);
 shadow(g,0,.016,0,2,2,.8);
 box(g,black,0,.15,0,.9,.3,.9,.035);
 box(g,brass,0,.38,0,.57,.16,.57);
 box(g,gold,0,.88,0,.52,.91,.52);
 for(const i of [-1,1])for(const j of [-1,1])box(g,black,.294*i,.86,.294*j,.056,1.02,.056);
 for(let y of [.51,.89,1.23])box(g,black,0,y,0,.577,.021,.577);
 box(g,black,0,1.36,0,.84,.11,.84,.029);box(g,brass,0,1.44,0,.61,.045,.61);
 glow(g,0,.88,0,0xffa94c,2.5,.49);
 block(x-.42*size,z-.42*size,x+.42*size,z+.42*size);
}

function waterGarden(k){
 const {T,root,mat,box,mesh,tag,group,block,updated,brass,ink,plant,random,ball}=k;
 const pool=tag(group(root,-11.25,0,-8.8),'bath');
 block(-19.5,-14.3,-3,-3.3);
 const reflect=new T.ShaderMaterial({
   uniforms:{trim:{value:new T.Vector2(1.27,-.115)},skyMap:{value:null},clock:{value:0},center:{value:new T.Vector3(-2,1.5,5)},radius:{value:32},height:{value:58},tint:{value:new T.Color(0xffffff)}},
   vertexShader:`varying vec3 wp;
     void main(){vec4 pos=modelMatrix*vec4(position,1.);wp=pos.xyz;gl_Position=projectionMatrix*viewMatrix*pos;}`,
   fragmentShader:`uniform sampler2D skyMap;uniform vec2 trim;
     uniform float clock,radius,height;
     uniform vec3 center,tint;
     varying vec3 wp;
     void main(){
       vec3 fromEye=normalize(wp-cameraPosition);
       float t=clock*.71;vec2 p=wp.xz;
       float wave=sin(p.y*13.+1.3*sin(p.x*3.+t)+t*1.8)+.61*sin(p.y*28.+p.x*4.8-3.*t);
       vec3 n=normalize(vec3(wave*.006,1.,wave*.016+.009*sin(p.x*8.+p.y*6.+t)));
       vec3 ray=reflect(fromEye,n);
       vec2 d=wp.xz-center.xz;
       float a=max(.00001,dot(ray.xz,ray.xz)),b=dot(d,ray.xz);
       float u=(sqrt(max(0.,b*b-a*(dot(d,d)-radius*radius)))-b)/a;
       vec3 pt=wp+ray*u-center;
       vec2 uv=vec2(1.458-2.*fract(atan(pt.x,pt.z)/6.2831853+1.),trim.x*clamp(.5+pt.y/height,0.,1.)+trim.y);
       vec3 sky=texture2D(skyMap,uv).rgb*tint;
       float fresnel=pow(1.-max(0.,dot(n,-fromEye)),3.);
       vec3 water=mix(vec3(.012,.095,.116),sky*vec3(.92,.89,.97),.25+.61*fresnel);
       water+=vec3(.035,.088,.10)*smoothstep(1.1,1.64,wave);
       gl_FragColor=vec4(water,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 const water=mesh(pool,reflect,0,.137,0,new T.PlaneGeometry(16.48,10.98));water.rotation.x=-PI/2;
 let dome;
 updated.push(t=>{
   dome??=k.skyDome||root.parent?.children.find(o=>o.geometry?.type==='CylinderGeometry'&&o.material.side===T.BackSide&&o.material.map);
   const u=reflect.uniforms;u.clock.value=t;
   if(!dome)return;
   u.skyMap.value=dome.material.map;u.trim.value.set(dome.material.map.repeat.y,dome.material.map.offset.y);u.center.value.copy(dome.position);u.tint.value.copy(dome.material.color);
   u.radius.value=dome.geometry.parameters.radiusTop*dome.scale.x;u.height.value=dome.geometry.parameters.height*dome.scale.y
 });
 box(pool,ink,0,.06,0,16.75,.12,11.25);
 for(let s of [-1,1]){
   box(pool,brass,0,.108,s*5.52,16.57,.074,.067);
   box(pool,brass,s*8.27,.108,0,.061,.074,11.04);
 }
 for(let i=0;i<9;i++){
   const x=-7+random()*2,z=-4.32+random()*7.33;
   ball(pool,0x414b49,x,.15,z,.3+random()*.58,.22+random()*.53,.73).rotation.z=random()*.67;
   plant(pool,x,.24,z,.36+.52*random(),null,i%3===0);
 }
}

// Four open doorways allow a circuit straight through the greenhouse.
function orangery(k){
 const {T,root,mat,mesh,box,group,rod,cyl,glow,ball,block,brass,ink,gold,oak,walnut,black,tag,plant,sign,random,light,shadow,cable}=k;
 const g=tag(group(root,-13.5,0,5),'garden'),frame=0x254746;
 const glass=mat(0x82d4da,{roughness:.17,metalness:.25,transparent:true,opacity:.116,depthWrite:false,side:T.DoubleSide});
 const pane=(x,y,z,w,h,yaw=0)=>{
   const p=mesh(g,glass,x,y,z,new T.PlaneGeometry(w,h));
   p.rotation.y=yaw;p.userData.pass=true;return p
 };
 for(let s of [-1,1]){
   for(let i=-3;i<=3;i++){
     if(!i)continue;
     const x=(i-Math.sign(i)*.5)*1.387+Math.sign(i)*1.34;
     box(g,frame,x,2.81,5*s,.069,5.65,.093);
     box(g,frame,x,.32,5*s,1.396,.64,.12);
     pane(x,3.07,5*s,1.386,4.93);
     for(let y of [.61,1,4.34,5.6])box(g,y===.61?brass:frame,x,y,5*s,1.392,.073,.121);
   }
   for(let x of [-5.5,-1.34,1.34,5.5])box(g,frame,x,2.82,5*s,.18,5.66,.18);
   box(g,brass,0,5.15,5*s,2.63,.13,.13);
   box(g,frame,0,5.6,5*s,11.42,.13,.18);
   for(let x=-4.52;x<=4.61;x+=.76)box(g,frame,x,5.6+(5.5-Math.abs(x))*.21,5*s,.049,(5.5-Math.abs(x))*.42,.08);
   for(let z of [-5,-3.25,-1.51,1.51,3.25,5]){
     rod(g,frame,[s*5.5,5.57,z],[0,7.93,z],.09);
     rod(g,brass,[s*5.5,5.41,z],[0,7.77,z],.026);
     box(g,frame,s*5.5,2.81,z,.154,5.62,.156);
   }
   for(let z of [-3.25,3.25]){
     pane(s*5.5,3.1,z,3.5,5,PI/2);
     box(g,frame,s*5.5,.33,z,.16,.66,3.5);
     for(let y of [.65,1,4.32])box(g,y===.65?brass:frame,s*5.5,y,z,.13,.081,3.5);
   }
   const roof=pane(s*2.75,6.76,0,6,10);
   roof.rotation.set(-PI/2,-s*.405,0);
   for(let u of [1.83,3.66,5.5])box(g,frame,s*u,7.93-u*.425,0,.117,.123,10.38);
   for(let z of [-.02,10.02])block(-13.5+s*1.32,z-.07,-13.5+s*5.62,z+.07);
   for(let z of [-3.21,3.21])block(-13.5+s*5.5-.09,z+3.21,-13.5+s*5.5+.09,z+6.79);
 }
 box(g,frame,0,7.95,0,.18,.18,10.6);
 sign(g,0,5.55,5.13,3.92,.853,'The Orangery','BOTANICAL  /  HOUSE');
 const pots=[0xcd8054,0xb8b7a0,0x6b8b83,0xd5c4a1];
 for(let s of [-1,1])for(let t of [-1,1]){
   const bed=group(g,s*3.51,0,3.33*t);
   block(-13.5+s*3.5-1.52,5+3.33*t-1.26,-13.5+s*3.5+1.52,5+3.33*t+1.26);
   shadow(bed,0,.022,0,5.7,4.22,.8);
   box(bed,walnut,0,.52,0,2.83,1,2.32);
   box(bed,oak,0,1.08,0,3,.16,2.52,.062);
   for(let j=0;j<3;j++)plant(bed,j-1,1.18,-t*.6,.65+random()*.33,pots[j%4],j%2===0);
   plant(bed,-s*.65,1.18,t*.53,1.02,pots[3]);
   plant(bed,s*.59,1.18,t*.23,1.47,pots[2]);
   const hanger=group(g,s*3.3,5.29,t*3.21);
   for(let i of [-1,1])rod(hanger,brass,[i*.27,0,0],[0,1.21,0],.019);
   plant(hanger,0,-.41,0,.73,pots[0]);
 }
 for(let i of [-1,1]){
   const bulb=group(g,0,5.46,i*2.49);
   rod(bulb,brass,[0,.03,0],[0,2.48,0],.024);
   cyl(bulb,brass,0,0,0,.126,.42,.26);
   ball(bulb,gold,0,-.21,0,.244);
   glow(bulb,0,-.25,0,0xffc16b,2.78,.57)
 }
 light(-13.5,4.03,5,0xffbe72,23,10);
}

function hearth(k){
 const {T,root,mat,mesh,group,tag,shadow,box,ball,cyl,rod,walnut,oak,brass,ink,black,gold,pearl,block,glow,light,plant,hoop,moving,random,lowSeat}=k;
 // An open pergola, with the seat backs to the south.
 const g=group(root,12.2,0,7.04);
 for(let i of [-1,1]){
   box(g,oak,i*5.66,5.94,0,.22,.24,8.91);
   box(g,walnut,0,6.03,i*3.83,11.96,.28,.245);
   for(let j of [-1,1]){
     const post=group(g,i*5.66,0,j*3.83);
     box(post,walnut,0,3,0,.23,6,.23);
     box(post,brass,0,.47,0,.26,.94,.26);
     block(12.2+i*5.66-.12,7.04+j*3.83-.12,12.2+i*5.66+.12,7.04+j*3.83+.12);
     plant(post,.29*i,0,.15*j,1.24,0x495d5e);
   }
   const rope=[];
   for(let j=0;j<=20;j++){
     const x=-5.7+j*.57,y=5.73-.89*sin(j*PI/20);
     rope.push([x,y,3.8*i]);
     if(j%2){
       cyl(g,ink,x,y-.069,3.8*i,.05,.064,.12,10);
       ball(g,gold,x,y-.206,3.8*i,.098,.154,.098);
       glow(g,x,y-.204,3.8*i,0xff9e39,.84,.63);
     }
   }
   k.cable(g,ink,rope,.019);
 }
 for(let i=-8;i<=8;i++)box(g,oak,i*.698,6.21,0,.153,.28,8.99);
 const sofa=tag(group(g,0,0,2.42,PI),'sofa');
 shadow(sofa,0,.021,0,10.91,3.76,.77);
 box(sofa,walnut,0,.412,0,7.51,.46,2.15,.075);
 box(sofa,oak,0,.66,0,7.78,.16,2.19,.052);
 for(let i=-1;i<=1;i++){
   box(sofa,0xd9c1a2,2.34*i,.861,0,2.32,.421,2.01,.19);
   box(sofa,0xd9c1a2,2.34*i,1.58,-.93,2.32,1.64,.53,.206).rotation.x=-.14;
   for(let j of [-.63,.63])ball(sofa,0x997055,2.34*i+j,1.69,-.647,.04);
 }
 for(let s of [-1,1]){
   box(sofa,0xb6a98f,s*3.61,1.162,0,.44,1.031,2.21,.191);
   const pillow=box(sofa,s>0?0x2e6567:0x984e3e,2.7*s,1.535,-.28,1,1.09,.56,.253);
   pillow.rotation.set(-.23,-s*.29,s*.21);
   lowSeat(g,3.89*s,-.75,-s*1.11,'sofa',0x536666);
   block(12.2+3.89*s-1.03,5.15,12.2+3.89*s+1.03,7.31);
 }
 block(8.33,8.32,16.07,10.68);
 const fire=tag(group(g,0,0,-.93),'mix');
 block(10.62,4.51,13.78,7.71);
 shadow(fire,0,.028,0,5.1,5.1,.8);
 cyl(fire,ink,0,.41,0,1.54,1.28,.82,48);
 cyl(fire,brass,0,.866,0,1.56,1.56,.105,48);
 cyl(fire,0x392637,0,.955,0,1.25,1.25,.201,48);
 hoop(fire,gold,0,1.061,0,1,.023,true);
 for(let i=0;i<23;i++){
   let a=TAU*i/23;
   ball(fire,0x4d423e,1.12*cos(a),1.06,1.12*sin(a),.15,.14,.15);
 }
 // A single translucent batch for the flame tongues. Keep their bases rooted in the coals.
 const hot=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{time:{value:0}},
   vertexShader:`uniform float time; varying float rise,heat;
    void main(){
      vec3 p=position; rise=uv.y;
      heat=.5+.5*sin(3.95*p.z+4.6*p.x+4.4*time);
      float swing=1.95*p.x+2.14*p.z-6.12*time;
      p.x+=rise*(.16*sin(swing+4.*rise)+.05*sin(swing*1.21+9.*rise));
      p.z+=rise*.102*cos(swing+3.4*rise);
      p.y+=rise*(.16*sin(swing*1.45)+.083*cos(swing*2.19));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`varying float rise,heat;
    void main(){
      vec3 c=mix(vec3(1.,.136,.017),vec3(1.,.89,.26),pow(1.-rise,2.)*(.65+.35*heat));
      float strength=(1.-smoothstep(.16,.99,rise))*(.42+.35*heat);
      gl_FragColor=vec4(c,strength);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 k.updated.push(t=>hot.uniforms.time.value=t);
 for(let i=0;i<23;i++){
   const a=i*2.4,r=random()*.82,h=(1.47-r*.95)*(.71+.62*random());
   const flame=mesh(fire,hot,r*cos(a),1.08,r*sin(a),new T.ConeGeometry(.12+random()*.125,h,9,9).translate(0,h/2,0));
   flame.rotation.z=.18*sin(a);
 }
 for(let i=0;i<7;i++){
   const a=.897*i;
   rod(fire,i%2?0x512820:0x673328,[cos(a)*.9,1.056,sin(a)*.9],[cos(a+1.63)*.32,1.29,sin(a+1.63)*.32],.142,7)
 }
 const stars=[];
 for(let i=0;i<35;i++)stars.push((random()-.5)*1.33,random()*1.09,(random()-.5)*1.34);
 const sparks=moving(fire,0,1.39,0,(g,t)=>{
   g.rotation.y=t*.36;g.position.y=1.56+.12*sin(5*t)
 });
 const dots=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({size:.031,color:0xffbf61,depthWrite:false,transparent:true,opacity:.78}));
 dots.userData.pass=true;sparks.add(dots);
 glow(fire,0,1.44,.12,0xff612b,4.65,.51);
 light(12.2,2.16,6.11,0xff7929,21,8);
}
function telescope(k){
 const {T,root,box,cyl,ball,rod,group,shadow,glow,tag,block,mat,brass,oak,walnut,ink,black,gold,pearl,ice,pink,light,fixture,card,sign,pendant,floor,plant,lowSeat,moving,mesh,hoop,cable,random}=k;
 const slate=0x334659,paint=0xdbe2dd;
 const platform=tag(group(root,11.5,0,-7.9),'scope');
 for(let [r,y,h,m] of [[6.42,.012,.02,slate],[6.21,.023,.012,brass],[6.13,.036,.014,ink],[3.4,.05,.09,slate],[3.32,.125,.081,brass],[3.23,.18,.05,ink],[2.52,.215,.074,slate]]){
  cyl(platform,m,0,y,0,r,r,h,76);
 }
 for(let i=0;i<120;i++){
  const tick=group(platform,0,.22,0,i*TAU/120);
  box(tick,i%5?brass:pearl,0,0,3,.021,.015,i%5?.13:.33)
 }
 for(let r of [2.42,2.07,1.85])hoop(platform,r===2.42?gold:brass,0,.259,0,r,.018,true);
 // Tracking refractor with an altitude cradle, rack focuser and smaller finder.
 for(let i=0;i<3;i++){
  const strut=group(platform,0,0,0,TAU*i/3);
  rod(strut,walnut,[0,3.41,.31],[0,.26,1.66],.144);
  for(let dx of [-.16,.16])rod(strut,brass,[dx,3.26,.29],[dx,.36,1.63],.033);
  cyl(strut,brass,0,.36,1.666,.18,.26,.236);
  rod(strut,ink,[0,1.28,0],[0,1.28,1.21],.072)
 }
 cyl(platform,brass,0,3.21,0,.68,.53,.32,36);cyl(platform,slate,0,3.46,0,.592,.592,.29,36);
 const body=moving(platform,0,4.28,0,(g,t)=>g.rotation.y=-.29+.13*sin(t*.125));
 for(let i of [-1,1]){
  box(body,slate,0,-.32,.551*i,.376,1.11,.16,.07);
  cyl(body,brass,0,0,.68*i,.311,.311,.16,30).rotation.x=PI/2;
  cyl(body,black,0,0,.76*i,.22,.22,.055).rotation.x=PI/2;
 }
 const barrel=group(body);barrel.rotation.z=-.52;
 function tube(x,len,r,m,y=0){
  cyl(barrel,m,x,y,0,r,r,len,42).rotation.z=PI/2
 }
 tube(-.36,3.51,.506,paint);tube(-1.92,1.36,.642,slate);
 tube(-2.61,.083,.684,brass);tube(-2.665,.025,.56,black);
 tube(-2.686,.016,.47,mat(0x97ced2,{emissive:0x295e82,roughness:.14}));
 for(let x of [-2.44,-1.36,-1.19,-.53,.53,1.23])tube(x,.085,x< -1.21?.666:.551,brass);
 tube(1.52,.46,.438,ink);tube(1.82,.39,.292,brass);tube(2.08,.38,.205,black);tube(2.26,.125,.243,slate);
 tube(.61,1.45,.115,slate,.732);tube(-.079,.14,.145,brass,.732);
 rod(barrel,brass,[.55,.42,0],[.55,.72,0],.062);
 block(9.74,-9.62,13.45,-6.16);
 // An armillary sphere in the southwest corner.
 const dial=tag(group(root,18,0,-4),'planet');
 cyl(dial,slate,0,1.08,0,.73,1.05,2.16,16);cyl(dial,brass,0,2.19,0,.94,.94,.14);
 const axis=moving(dial,0,3.89,0,(g,t)=>g.rotation.y=t*.109);
 ball(axis,pearl,0,0,0,.31);glow(axis,0,0,0,0xffca74,2,.61);
 for(let i=0;i<6;i++)hoop(axis,i%2?brass:gold,0,0,0,1.11+i*.087,i%2?.043:.014).rotation.set(.29*i,.45*i,.17);
 rod(axis,brass,[0,-1.81,0],[0,1.78,0],.068);
 block(16.45,-5.55,19.55,-2.45);
 for(let i=0;i<16;i++){
   const a=i*TAU/16,pt=group(platform,0,.052,0,a);
   box(pt,brass,0,0,4.84,.027,.016,2.49);
   cyl(pt,i%2?brass:pearl,0,.027,5.73,.073,.073,.029,10);
 }
 for(let r of [4,5.3,5.77,6])hoop(platform,r===6?gold:brass,0,.057,0,r,.022,true);
 shadow(platform,0,.27,0,4.14,4,.57);
 light(10,4,-5,0x86e7ff,9,8);

 const specks=moving(root,0,0,0,(p,t)=>{p.position.y=.21*sin(t*.52);p.rotation.y=.022*sin(t*.37)});
 const positions=[];
 for(let i=0;i<225;i++)positions.push((random()-.5)*40.5,.8+random()*5.35,random()*26-13);
 const particles=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3)),new T.PointsMaterial({color:0xffefaa,size:.029,transparent:true,opacity:.76,depthWrite:false}));
 particles.userData.pass=true;specks.add(particles)
}

function canopy(k){
 const {T,root,group,tag,random,rod,cyl,ball,mat,block,mesh,brass,plant,shadow}=k;
 for(let i of [-1,1])for(let z of [-11.4,-2.14,3.22,10.69])lantern(k,i*3.27,z,.84);
 // Fine leaves use one batched, two-sided canopy. Upper leaves catch more light.
 const bark=mat(0x50302b);
 function acer(x,z,scale,tone,lean){
   const tree=tag(group(root,x,0,z),'weather');
   tree.scale.setScalar(scale);
   shadow(tree,0,.012,0,8.4,5.7,.55);
   cyl(tree,0x40534c,0,.26,0,1.34,1.21,.52,32);
   cyl(tree,brass,0,.528,0,1.39,1.39,.056,32);
   cyl(tree,0x2a2422,0,.577,0,1.29,1.29,.065,32);
   block(x-1.28*scale,z-1.28*scale,x+1.28*scale,z+1.28*scale);
   const points=[],colors=[],amber=tone.map(t=>new T.Color(t));
   for(let i=0;i<10;i++)plant(tree,cos(i*2.4)*.81,.61,sin(i*2.4)*.81,.54+random()*.51,null,i%4===0);
   function stem(a,b,r,q){
     const u=new T.Vector3(...a),dir=new T.Vector3(...b).sub(u);
     const o=cyl(tree,bark,a[0]+dir.x/2,a[1]+dir.y/2,a[2]+dir.z/2,q,r,dir.length()+r*.42,7);
     o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
   }
   function tuft([x,y,z],radius){
     for(let i=0;i<108;i++){
       const d=random(),a=random()*TAU,r=radius*Math.sqrt(d);
       const px=x+cos(a)*r,py=y+(1-d)*.49+random()*.56,pz=z+sin(a)*r;
       const dir=a+random()*.7,size=.147+random()*.218;
       const ux=cos(dir)*size,uz=sin(dir)*size,uy=(random()-.72)*size;
       const wx=-uz*.49,wz=ux*.49,wy=random()*.133;
       const col=amber[Math.min(amber.length-1,Math.floor(random()*amber.length))];
       points.push(px,py,pz,px+ux*.38+wx,py+uy*.38+wy,pz+uz*.38+wz,px+ux,py+uy,pz+uz,px,py,pz,px+ux,py+uy,pz+uz,px+ux*.34-wx,py+uy*.34+wy,pz+uz*.34-wz);
       const gain=.68+random()*.41+.33*(1-d);
       for(let l=0;l<6;l++)colors.push(col.r*gain,col.g*gain,col.b*gain)
     }
   }
   const trunk=[[0,.57,0],[-.31*lean,1.51,-.17],[-.09*lean,2.48,-.34],[.48*lean,3.72,-.09],[.79*lean,4.67,-.27],[.73*lean,5.52,-.14],[1.1*lean,6.56,.12],[1.04*lean,7.59,0]];
   for(let j=1;j<trunk.length;j++)stem(trunk[j-1],trunk[j],.30-j*.034,.264-j*.034);
   for(let i=0;i<12;i++){
     const p=trunk[2+(i*.405|0)],a=i*2.4,reach=(2+random()*1.12)*(1-i*.03);
     const n=[p[0]+cos(a)*reach*.56,p[1]+.61+random()*.52,p[2]+sin(a)*reach*.45];
     const tip=[n[0]+cos(a+.21)*reach*.32,n[1]+.34,n[2]+sin(a+.21)*reach*.41];
     stem(p,n,.115-i*.005,.068);stem(n,tip,.067,.046);
     for(let j of [-1,0,1]){
       const leaf=[tip[0]+cos(a+j*1.31)*.78,tip[1]+random()*1.13,tip[2]+sin(a+j*1.31)*.67];
       stem(tip,leaf,.054,.011);
       tuft(leaf,.82+random()*.72)
     }
   }
   tuft(trunk[7],1.89);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
   const canopy=mesh(tree,mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),0,0,0,geo);
   canopy.castShadow=canopy.receiveShadow=true
 }
 const blush=[0xda6648,0xb34027,0xe5834c,0xe5a456,0xfdb077,0x932617];
 const leaf=[0x34533a,0x759451,0x97ae60,0x34704b,0x87ad79];
 acer(-5.52,1.48,.955,blush,1);
 acer(6.8,12.4,.725,leaf,1);
 acer(19.23,-9.71,.78,blush,1);
 acer(-17.69,-10.74,.68,leaf,-1);
 // Clustered herbs, low rocks and feather grasses along the planting beds.
 for(let [x,z,span] of [[-5.86,8.55,3.23],[4.38,.52,2.98],[-18.34,11.1,2.63],[9.14,11.91,2.4],[19,-8.49,2.51],[-6.12,1.17,2.26]]){
   const bed=tag(group(root,x,0,z),'garden');
   shadow(bed,0,.017,0,4.24,2.5,.72);
   for(let i=0;i<9;i++){
     const dx=(i/9-.5)*span,dz=(random()-.5)*.79;
     plant(bed,dx,.09,dz,.42+.56*random(),null,!(i%3));
     if(i%3===0)ball(bed,0x62695e,dx,.113,dz,.32,.14+random()*.25,.31);
   }
 }
}
