// The west wing is measured from the finished floor. The counter runs along
// the west wall; its local +z faces into the room.
export function west(kit){
 const {T,root,mat,wood,box,ball,cyl,rod,group,shadow,glow,tag,block,canvasMap,rnd}=kit;
 const pi=Math.PI,{sin,cos,exp,abs,pow}=Math;
 const oak=wood(0xfce2b9),dark=wood(0x8f7167),wal=wood(0xc6a085);
 const iron=mat(0x2a2426,{metalness:.38,roughness:.39}),brass=mat(0xffbd68,{metalness:.48,roughness:.24,emissive:0x361504});
 const copper=mat(0xcf6536,{metalness:.5,roughness:.29,emissive:0x321005}),milk=mat(0xffebce,{roughness:.31});
 const warm=mat(0xffe3a8,{emissive:0xff983e,emissiveIntensity:1.2}),lip=mat(0xffab49,{emissive:0xff6a18});
 const leaf=mat(0x50712a),lime=mat(0x97ac45),black=mat(0x1e171a),sage=mat(0x6b806d),pine=mat(0x3c544d);
 function mesh(p,m,g,x,y,z){
   const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.receiveShadow=o.castShadow=true;return o;
 }
 function ring(p,m,x,y,z,r,w,angle=-pi/2){
   const o=mesh(p,m,new T.TorusGeometry(r,w,6,32),x,y,z);o.rotation.x=angle;return o;
 }
 function tube(p,m,pts,r){
   const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
   return mesh(p,m,new T.TubeGeometry(curve,23,r,7,false),0,0,0);
 }
 function pot(p,x,y,z,s=1,flowers=false){
   const g=group(p,x,y,z);g.scale.setScalar(s);
   cyl(g,flowers?copper:milk,0,.182,0,.201,.166,.364);
   ring(g,brass,0,.36,0,.189,.014);
   cyl(g,dark,0,.363,0,.182,.181,.008);
   for(let i=0;i<(flowers?8:14);i++){
     const t=i*2.4,rad=.12+rnd()*.33,b=cos(t)*rad,d=sin(t)*rad,h=.58+rnd()*.32+(flowers?.24:0);
     rod(g,leaf,[0,.32,0],[b,h,d],.009,5);
     const o=ball(g,i%3?leaf:lime,b*.84,h-.07,d*.84,.071,.159,.036);
     o.rotation.order='YXZ';o.rotation.y=-t;o.rotation.z=-1.05;
     if(flowers){
       for(let k=0;k<6;k++)ball(g,milk,b+.083*cos(k*pi/3),h+.027,d+.083*sin(k*pi/3),.077,.091,.075);
       ball(g,lip,b,h+.101,d,.064,.048,.064);
     }
   }
 }
 function cup(p,x,y,z,m,angle=0){
   const g=group(p,x,y,z,angle);
   cyl(g,milk,0,.018,0,.244,.195,.036);ring(g,brass,0,.036,0,.227,.006);
   cyl(g,m,0,.155,0,.153,.113,.239);
   cyl(g,dark,0,.276,0,.134,.134,.005);ring(g,milk,0,.273,0,.144,.009);
   ring(g,m,.156,.166,0,.075,.018,0);
   const foam=ball(g,milk,0,.28,0,.059,.004,.076);
   foam.rotation.y=-.48;
 }
 // Pleated fabric, a tucked duvet and a knitted throw all follow the same
 // indexed surface convention. The normals are derived after draping.
 function fabric(p,m,n,k,fn){
   const geo=new T.PlaneGeometry(1,1,n,k),pos=geo.attributes.position;
   for(let y=0,i=0;y<=k;y++)for(let x=0;x<=n;x++,i++)pos.setXYZ(i,...fn(x/n,y/k));
   geo.computeVertexNormals();
   return mesh(p,m,geo,0,0,0);
 }
 const linen=canvasMap(512,512,(c,w,h)=>{
   c.fillStyle='#edebe6';c.fillRect(0,0,w,h);
   for(let n=0;n<512;n+=2){
     c.fillStyle='rgba(97,78,71,'+(rnd()*.13)+')';c.fillRect(0,n,512,.7);c.fillRect(n,0,.45,512);
   }
   for(let n=0;n<3400;n++){c.fillStyle=rnd()<.5?'#fff5':'#35150313';c.fillRect(rnd()*512,rnd()*512,3,.9)}
 });
 const cloth=hex=>mat(hex,{map:linen,bumpMap:linen,bumpScale:.007,roughness:.99,side:T.DoubleSide});
 const ivory=cloth(0xffedcf),oat=cloth(0xecbb86),navy=cloth(0x526382);
 const bedroom=group(root,-13.49,1.08,0);
 const pad=group(root,-13.49,0,0);
 box(pad,dark,0,.526,.878,6.62,1.049,5.54);
 for(let n=0;n<8;n++)box(pad,n%3?wal:oak,0,1.034,-1.58+n*.637,6.62,.092,.634);
 for(let i=0;i<4;i++){
   const y=1.08-.27*i,z=3.65+.45*i;
   box(pad,dark,0,(y-.043)/2,z-.033,6.62,y-.043,.066);
   box(pad,oak,0,y-.034,z-.213,6.62,.068,.475,.012);
   box(pad,lip,0,y-.065,z+.002,5.9,.013,.008);
 }
 // A slatted headboard and a miniature skyline with its own subtle window glow.
 for(let i=0;i<23;i++)box(bedroom,i%3?wal:dark,-3.243,2.88,-1.78+i*.219,.13,5.77,.104);
 const dusk=canvasMap(672,384,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   ['#23346d','#814d93','#ef6a6c','#ff996c','#7c5286'].forEach((col,j)=>g.addColorStop(j/4,col));
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let j=0;j<360;j++){
     c.fillStyle=j%4?'#932c671b':'#ffcc9222';c.fillRect(rnd()*w,rnd()*h*.64,rnd()*71+13,rnd()*2+1);
   }
   for(let j=0;j<3;j++){
     for(let x=0;x<w;){
       const b=11+rnd()*27,top=171+52*j+rnd()*83;
       c.fillStyle=['#584975','#34395d','#222740'][j];c.fillRect(x,top,b+1,h-top);
       for(let a=top+6;a<h;a+=8)for(let f=x+3;f<x+b-3;f+=6){
         if(rnd()>.36)continue;c.fillStyle=rnd()>.5?'#ffbc6d':'#8294cc';c.fillRect(f,a,3,3);
       }
       if(rnd()>.7){c.fillStyle='#302940';c.fillRect(x+b*.5,top-14,1.4,14);c.fillStyle='#ff7661';c.fillRect(x+b*.5,top-16,2,2)}
       x+=b;
     }
   }
 });
 const windowPane=mesh(bedroom,new T.MeshBasicMaterial({map:dusk}),new T.PlaneGeometry(4.81,2.76),.33,3.565,-1.835);
 kit.bedWindow=windowPane;
 windowPane.castShadow=false;
 for(const x of [-2.1,.32,2.76])box(bedroom,dark,x,3.565,-1.79,.094,2.91,.074);
 for(const h of [2.159,4.955])box(bedroom,oak,.33,h,-1.793,4.96,.123,.16);
 rod(bedroom,brass,[-2.63,5.42,-1.48],[3.103,5.42,-1.48],.042);
 // The rod stays still while the free edge catches the breeze. Both curtains
 // share a draw call after the furniture bake and keep their original UVs.
 const voile=cloth(0xffead2),air={value:new T.Vector2()},still=matchMedia('(prefers-reduced-motion:reduce)');
 voile.emissive.setHex(0x553525);voile.emissiveIntensity=.42;
 voile.onBeforeCompile=shader=>{
   shader.uniforms.curtainAir=air;
   shader.vertexShader='uniform vec2 curtainAir;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float fall=1.0-uv.y;
    float phase=curtainAir.x*1.27+position.x*.92-uv.y*2.2;
    float billow=fall*fall*curtainAir.y;
    transformed.z+=billow*(.121+.089*sin(phase)+.033*cos(phase*1.82+uv.x*6.));
    transformed.x+=billow*.054*sin(phase*.83);
    transformed.y+=billow*.019*(1.+sin(phase));
   `);
 };
 for(let i of [-1,1]){
   for(let j=0;j<7;j++){
     const o=ring(bedroom,brass,.297+i*(1.421+j*.206),5.411,-1.48,.075,.015,0);
     o.rotation.y=.5*pi;
   }
   fabric(bedroom,voile,54,10,(u,v)=>[
     .297+i*(1.313+u*1.423+.157*sin(v*4.1)),5.366-3.32*v+.03*v*sin(u*32),
     -1.422+.096*cos(u*41+v*.7)+.035*sin(u*78)+v*.043
   ]);
 }
 // Hearth-scale bed with a folded linen edge and a heavy indigo runner.
 const bed=group(bedroom,.203,0,.37);tag(bed,'bed');
 block(-15.5,-1.73,-11.08,2.68);
 shadow(bed,0,.016,0,5.97,5.4,.92);
 box(bed,dark,0,.22,0,4.08,.39,4.32,.062);
 box(bed,oak,0,.34,0,4.42,.194,4.51,.044);
 box(bed,oak,0,1.028,-1.976,4.4,1.756,.108,.045);
 box(bed,ivory,0,.625,0,4.185,.416,4.395,.14);
 const fold=(u,v)=>{
   const x=u*2-1,t=abs(x),a=Math.max(0,t-.819)/.181,b=Math.max(0,v-.827)/.173;
   const dx=x*(2.5-.314*a*a)+a*.05*sin(35*v+5*x);
   const y=1.031-.61*a*a-.665*b*b+.33*a*b+.036*sin(18*x+v*6)*sin(v*13)
    +.023*cos(7*x-v*17)+.045*cos(33*v+sin(9*x))*t*t+.058*exp(-pow((v-.136)*13,2));
   return [dx,y,-1.1+4.004*v-.58*b*b+.028*sin(x*23)];
 };
 fabric(bed,ivory,68,46,fold);
 fabric(bed,oat,52,10,(u,v)=>{
   const p=fold(u,.105*v+.018);p[1]+=.052+.034*sin(v*pi);p[2]-=.032*cos(u*11);
   return p;
 });
 function throwPoint(u,v){
   const [x,y,z]=fold(.358+.57*u-.22*v+.013*sin(v*8),.605+.395*v);
   return [x,y+.138+.051*sin(30*u+v*3)+.027*cos(46*u+v*7),z+.104+.11*sin(5*u)];
 }
 const indigo=navy.clone(),twill=canvasMap(512,384,(c,w,h)=>{
   c.fillStyle='#35486a';c.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=3){
     c.fillStyle=y%6?'#ffffff14':'#13192528';c.fillRect(0,y,w,1);
     for(let x=y%4;x<w;x+=6)c.fillRect(x,y,2,3);
   }
   for(const y of [16,31,52,326,346,361]){
     c.fillStyle='#e6c696';c.fillRect(0,y,w,2);
   }
   c.strokeStyle='#e9d4ac';c.lineWidth=2;
   for(const y of [42,337])for(let x=0;x<=w;x+=18){
     c.beginPath();c.moveTo(x,y);c.lineTo(x+9,y-7);c.lineTo(x+18,y);c.lineTo(x+9,y+7);c.closePath();c.stroke();
   }
   for(let y=75;y<323;y+=36)for(let x=13+y%5*4;x<w;x+=34){
     c.fillStyle='#d4ccb666';c.fillRect(x,y,2,8);c.fillRect(x-3,y+3,8,2);
   }
 });
 indigo.color.setHex(0xfffdf8);indigo.map=twill;indigo.bumpMap=twill;
 fabric(bed,indigo,54,28,throwPoint);
 for(let j=0;j<38;j++){
   const a=throwPoint(j/38,1);rod(bed,ivory,a,[a[0]-.038,a[1]-.14+rnd()*.06,a[2]+.015],.011,5);
 }
 for(const [x,z,width,h,color,tilt] of [[-1.01,-1.444,1.97,1.018,ivory,-.12],[.992,-1.42,1.93,1.02,ivory,.072],[-.72,-.979,1.28,.724,navy,.07],[.65,-.977,1.32,.695,oat,-.079]]){
   const pillow=group(bed,x,.89+.42*h,z,tilt);
   pillow.rotation.x=-.31;
   for(const sign of [1,-1])fabric(pillow,color,22,13,(u,v)=>{
     const t=pow(Math.max(0,sin(pi*u)*sin(pi*v)),.46);
     return [(u-.5)*width,(.5-v)*h+.046*sin(8*u),sign*(.309*t+.014*sin(39*u+v*8)*sin(v*pi))];
   });
 }
 // Nightstand, ribbed paper globe and twin-bell clock.
 const bedside=group(bedroom,-2.6,0,-.636);tag(bedside,'bed');
 block(-16.69,-1.27,-15.47,.02);
 shadow(bedside,0,.02,0,1.66,1.72);
 box(bedside,wal,0,.517,0,1.12,.901,1.2,.036);
 box(bedside,oak,0,.994,0,1.16,.11,1.26,.025);
 for(let j=0;j<2;j++){
   box(bedside,oak,0,.324+j*.415,.613,1.02,.386,.052);
   ball(bedside,brass,0,.317+j*.415,.695,.058);
 }
 cyl(bedside,brass,-.101,1.104,-.104,.245,.31,.111);
 rod(bedside,brass,[-.101,1.1,-.104],[-.101,1.6,-.104],.046);
 ball(bedside,warm,-.101,1.826,-.104,.427,.503,.427);
 for(let j=-4;j<=4;j++)ring(bedside,copper,-.101,1.826+j*.106,-.104,.428*Math.sqrt(1-pow(j*.106/.503,2)),.0065);
 glow(bedside,-.101,1.856,.02,0xff931f,2.75,.55);
 const clock=group(bedside,.239,1.304,.435,-.309);
 ball(clock,brass,0,0,0,.215,.215,.101);
 cyl(clock,milk,0,0,.087,.183,.183,.028).rotation.x=pi/2;
 for(let i=0;i<12;i++)box(clock,iron,.151*sin(i*pi/6),.151*cos(i*pi/6),.103,.011,.033,.006).rotation.z=-i*pi/6;
 const hands=group(clock,0,0,.113);hands.userData.live=true;
 const minute=group(hands),hour=group(hands);
 rod(minute,black,[0,-.019,0],[0,.138,0],.008);
 rod(hour,black,[0,-.013,.01],[0,.093,.01],.012);
 ball(clock,copper,0,0,.128,.019);
 for(let s of [-1,1]){
   ball(clock,copper,.149*s,.158,0,.089,.062,.077).rotation.z=-s*.721;
   rod(clock,brass,[.08*s,-.151,0],[.151*s,-.253,0],.019);
 }
 pot(bedroom,-2.787,0,2.557,1.29);
 block(-16.8,2.18,-15.94,3.1);
 // Glazed handmade tiles, counter and individually framed cabinet fronts.
 const kitchen=group(root,-16.782,0,9.543,pi/2);
 const porcelain=canvasMap(1024,512,(c,w,h)=>{
   c.fillStyle='#987564';c.fillRect(0,0,w,h);
   for(let row=0;row<8;row++)for(let col=0;col<16;col++){
     const x=64*col,y=64*row;
     const g=c.createLinearGradient(x,y,x+62,y+62);
     g.addColorStop(0,'#ffe3b9');g.addColorStop(.31,'#ffe4bf');
     g.addColorStop(1,['#ebb887','#f8c6a0','#eec8a3'][Math.floor(rnd()*3)]);
     c.fillStyle=g;c.fillRect(x+1,y+1,62,62);
     c.strokeStyle='#fff1c791';c.lineWidth=2;c.beginPath();c.moveTo(x+2,y+62);c.lineTo(x+2,y+2);
     c.lineTo(x+62,y+2);c.stroke();
   }
 });
 const stone=canvasMap(384,384,(c,w,h)=>{
   c.fillStyle='#fae7d3';c.fillRect(0,0,w,h);
   for(let i=0;i<3500;i++){
     const x=rnd()*w,y=rnd()*h;
     c.fillStyle=rnd()>.5?'#fcfffaad':'#63321d1c';
     c.fillRect(x,y,rnd()*1.7,rnd()*2.2);
   }
   for(let i=0;i<27;i++){
     let x=rnd()*w,y=rnd()*h;
     c.strokeStyle='#9c503016';c.lineWidth=rnd()*1.8;c.beginPath();
     for(let j=0;j<50;j++){x+=rnd()*9-2;y+=rnd()*13-7;c.lineTo(x,y)}
     c.stroke();
   }
 });
 const quartz=mat(0xfff6ef,{map:stone,roughness:.3});
 const tiles=mat(0xffecdc,{map:porcelain,emissiveMap:porcelain,emissive:0x4e220b,roughness:.35});
 mesh(kitchen,tiles,new T.PlaneGeometry(6.48,3.24),0,4.093,.028);
 box(kitchen,wal,0,5.46,.4,6.54,.104,.81,.012);
 box(kitchen,lip,0,5.382,.51,6.32,.038,.038);
 box(kitchen,wal,0,5.784,.047,6.55,.1,.135);
 const bench=group(kitchen,0,0,0);
 block(-16.8,6.31,-15.08,12.79);
 box(bench,pine,0,1.211,.816,6.393,2.292,1.572,.055);
 box(bench,black,0,.109,.736,6.224,.207,1.45);
 shadow(bench,0,.015,.855,7.49,3.58,.82);
 for(let i=0;i<5;i++){
   const x=-2.537+i*1.271;
   const drawer=(y,height)=>{
     box(bench,sage,x,y,1.605,1.23,height,.072,.012);
     box(bench,pine,x,y,1.643,1.059,height-.131,.013);
     box(bench,sage,x,y,1.652,.992,height-.193,.014);
     const a=y+height/2-.154;
     for(let s of [-1,1])rod(bench,brass,[x+s*.252,a,1.66],[x+s*.252,a,1.742],.031);
     rod(bench,brass,[x-.279,a,1.747],[x+.279,a,1.747],.034);
   };
   drawer(2.056,.464);
   if(i===2){drawer(.975,1.636)}
   else {drawer(.548,.776);drawer(1.38,.802)}
 }
 // The stone is cut around the open basin. Faucet and taps use brass tubing.
 const sinkX=-1.06;
 box(bench,quartz,-2.523,2.421,.885,1.424,.16,1.746,.014);
 box(bench,quartz,1.464,2.421,.885,3.549,.16,1.746,.014);
 box(bench,quartz,sinkX,2.421,.252,1.5,.16,.483);
 box(bench,quartz,sinkX,2.421,1.615,1.5,.16,.286);
 box(bench,iron,sinkX,2.357,.98,1.511,.029,1.003);
 for(let s of [-1,1]){
   box(bench,brass,sinkX+.742*s,2.501,.98,.029,.012,.993);
   box(bench,brass,sinkX,2.501,.98+.489*s,1.515,.012,.029);
 }
 cyl(bench,brass,sinkX,2.38,.979,.106,.106,.026);
 cyl(bench,brass,sinkX,2.57,.307,.115,.137,.138);
 tube(bench,brass,[[sinkX,2.622,.31],[sinkX,3.335,.31],[sinkX,3.5,.375],[sinkX,3.554,.524],[sinkX,3.43,.731],[sinkX,3.293,.731]],.041);
 cyl(bench,copper,sinkX,3.334,.733,.069,.063,.174);
 for(const s of [-1,1]){
   cyl(bench,brass,sinkX+.33*s,2.612,.305,.054,.083,.211);
   rod(bench,brass,[sinkX+.211*s,2.71,.305],[sinkX+.486*s,2.71,.305],.031);
 }
 // Three copper pans on a wall rail; open shelf above the coffee maker.
 rod(kitchen,brass,[-1.963,4.872,.219],[1.039,4.872,.219],.036);
 for(let x of [-1.841,.946])rod(kitchen,brass,[x,4.872,.224],[x,4.872,.01],.046);
 for(const [x,r] of [[-1.417,.351],[-.482,.41],[.44,.317]]){
   const pan=group(kitchen,x,4.854,.259,-.092);
   rod(pan,brass,[0,0,0],[0,-.637,0],.036);
   ring(pan,iron,0,0,0,.056,.012,0);
   cyl(pan,copper,0,-.73,0,r,r*.935,.122,38).rotation.x=pi/2;
   ring(pan,brass,0,-.73,.069,r*.98,.012,0);
   ring(pan,copper,0,-.73,.067,r*.74,.012,0);
 }
 pot(kitchen,2.678,5.51,.388,1.357);
 pot(kitchen,-2.665,5.51,.388,1.05);
 for(let i=0;i<6;i++){
   const x=-1.801+i*.691,h=.421+.169*(i%3);
   cyl(kitchen,[milk,copper,sage][i%3],x,5.51+h/2,.37,.206,.187,h);
   cyl(kitchen,wal,x,5.538+h,.37,.212,.212,.056);
   ball(kitchen,brass,x,5.595+h,.37,.058,.048,.058);
 }
 // Lever espresso machine. The cup sits on a perforated metal drip tray.
 const maker=group(kitchen,2.279,2.501,.886);tag(maker,'coffee');
 shadow(maker,0,.006,.012,2.19,1.62,.89);
 box(maker,iron,0,.084,0,1.409,.169,1.243,.057);
 box(maker,black,0,.736,-.318,1.351,1.216,.584,.084);
 for(const x of [-.596,.596])box(maker,oak,x,.782,-.153,.146,1.29,.872,.048);
 box(maker,iron,0,1.273,0,1.408,.446,1.157,.068);
 box(maker,milk,0,1.293,.571,1.349,.333,.04,.018);
 box(maker,brass,0,1.091,.581,1.382,.029,.028);
 for(const x of [-.472,.472]){
   cyl(maker,iron,x,1.3,.628,.102,.107,.091).rotation.x=pi/2;
   box(maker,brass,x,1.339,.681,.012,.053,.016);
   ball(maker,x<0?lip:brass,x*.57,1.3,.607,.035);
 }
 cyl(maker,brass,0,1.301,.604,.151,.151,.041).rotation.x=pi/2;
 cyl(maker,black,0,1.301,.628,.124,.124,.014).rotation.x=pi/2;
 rod(maker,lip,[0,1.301,.646],[.069,1.374,.646],.009);
 cyl(maker,brass,-.101,.967,.364,.228,.218,.174);
 cyl(maker,black,-.101,.842,.364,.121,.078,.082);
 rod(maker,iron,[-.101,.961,.427],[.299,.977,.839],.046);
 rod(maker,wal,[.082,.967,.621],[.392,.983,.953],.062);
 tube(maker,brass,[[.523,1.066,.48],[.523,.853,.484],[.675,.657,.58],[.675,.496,.591]],.024);
 for(let i=0;i<13;i++)box(maker,i%2?brass:sage,(i-6)*.083,.184,.298,.047,.029,.573);
 cup(maker,-.126,.198,.331,milk,.068);
 for(const x of [-.46,0,.46])cyl(maker,milk,x,1.604,-.054,.116,.151,.22);
 glow(maker,-.157,.752,.493,0xffb159,.876,.196);
 // A small drip kettle on a trivet.
 const kettle=group(bench,.782,2.506,.866,-.181);
 cyl(kettle,oak,0,.037,0,.407,.424,.074);
 cyl(kettle,pine,0,.341,0,.188,.372,.53);
 cyl(kettle,brass,0,.615,0,.213,.218,.054);
 ball(kettle,wal,0,.681,0,.071,.062,.071);
 ring(kettle,wal,.327,.398,0,.205,.036,0);
 tube(kettle,brass,[[-.29,.233,0],[-.471,.267,0],[-.487,.491,0],[-.579,.648,0],[-.666,.663,0]],.035);
 // Small peninsula with a brass footrest and two three-legged stools.
 const cafe=group(root,-12.695,0,10.364,pi/2);tag(cafe,'coffee');
 block(-13.391,8.271,-12.012,12.463);
 shadow(cafe,0,.012,0,5.78,2.464,.869);
 box(cafe,quartz,0,2.451,0,4.204,.172,1.369,.018);
 box(cafe,quartz,-2.013,1.195,0,.178,2.39,1.369,.008);
 box(cafe,wal,2,1.195,-.094,.159,2.39,1.145);
 box(cafe,oak,0,1.195,-.413,3.87,2.39,.181);
 rod(cafe,brass,[-1.996,.481,.389],[1.994,.481,.389],.039);
 for(const x of [-.88,.866]){
   block(-12.085,10.364-x-.453,-11.135,10.364-x+.453);
   const seat=group(cafe,x,0,1.071);
   shadow(seat,0,.009,0,1.39,1.39,.901);
   cyl(seat,wal,0,1.643,0,.367,.309,.181);
   cyl(seat,oak,0,1.771,0,.424,.441,.146,34);
   ring(seat,copper,0,1.731,0,.427,.019);
   ring(seat,brass,0,.543,0,.371,.026);
   for(let i=0;i<3;i++){
     const a=sin(2*pi*i/3),b=cos(2*pi*i/3);
     rod(seat,dark,[.448*a,.024,.448*b],[.231*a,1.613,.231*b],.044);
     cyl(seat,brass,.446*a,.051,.446*b,.054,.054,.099);
   }
 }
 pot(cafe,1.007,2.542,-.128,1.18,true);
 cup(cafe,-1.436,2.546,.129,sage,.244);
 function fruit(p,x,y,z){
   cyl(p,milk,x,y+.087,z,.413,.238,.169);
   ring(p,brass,x,y+.169,z,.409,.014);
   for(let i=0;i<5;i++){
     const a=2*pi*i/5;
     ball(p,i%3?lip:lime,x+.227*cos(a),y+.238,z+.227*sin(a),.137,.132,.137);
   }
   ball(p,lip,x,y+.337,z,.15);
 }
 fruit(cafe,-.311,2.539,0);fruit(bench,-2.561,2.505,1.143);
 // Pendant above the peninsula and brass canopy.
 cyl(cafe,brass,0,7.251,0,.189,.133,.148);
 rod(cafe,iron,[0,5.471,0],[0,7.248,0],.022);
 cyl(cafe,brass,0,5.46,0,.146,.177,.257);
 ball(cafe,warm,0,5.07,0,.578,.355,.578);
 ring(cafe,brass,0,5.33,0,.39,.018);
 glow(cafe,0,4.99,0,0xffa340,2.718,.352);
 return (time,state)=>{
   const h=state.clockHour??12;
   hour.rotation.z=-pi*h/6;minute.rotation.z=-2*pi*(h%1);
   air.value.set(still.matches?0:time,state.weather===3?1.35:state.weather===1?.46:.73);
   voile.emissiveIntensity=.29+.82*Math.max(0,sin((h-6)*pi/12));
 };
}
