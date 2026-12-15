import * as T from 'three';
import {canvasMap} from './materials.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Use one solar phase for the light coming through every pane of glass.
// Work in linear light before the final output transform. Preserve point highlights in the dark.
export function city(scene,apartment,outside){
 const day={value:0},night={value:0},urban={value:1},airTint={value:new T.Vector3()};
 function grade(shader){
  Object.assign(shader.uniforms,{day,night,urban,airTint});
  shader.fragmentShader='uniform float day,night,urban;uniform vec3 airTint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec3 c=diffuseColor.rgb;
  float l=dot(c,vec3(.2126,.7152,.0722));
  float peak=max(c.r,max(c.g,c.b));
  // Separate the luminous skyline from the cloud layer with a soft
  // horizon mask. Keep its colour stable during slow camera movement.
  float skyBand=.5;
  #ifdef USE_MAP
   skyBand=smoothstep(.408,.54,vMapUv.y);
  #endif
  float lamps=smoothstep(.18,.91,peak)*smoothstep(.0,.49,min(c.g,c.r));
  vec3 cool=c*vec3(.077,.178,.456)+vec3(.028,.054,.148)*l;
  vec3 high=c*vec3(.027,.052,.159)+vec3(.028,.084,.221)*l;
  cool=mix(cool,high,skyBand*(1.-.65*airTint.z));
  cool=mix(cool,c,(.74-.692*skyBand)*lamps);
  vec3 morning=mix(vec3(.026,.076,.139),vec3(.637,.803,.967),smoothstep(.018,.63,l));
  vec3 lit=mix(c*vec3(.916,1.08,1.14),morning,urban*.69);
  lit+=vec3(.029,.049,.071)+vec3(.21,.163,.098)*pow(l,1.8);
  vec3 golden=c*mix(vec3(1.023,.91,.85),vec3(.881,1.05,1.17),airTint.x);
  vec3 finalSky=mix(mix(golden,cool,night),lit,day);
  finalSky=mix(finalSky,mix(vec3(.013,.028,.056),vec3(.31,.39,.53),day)+l*vec3(.31,.42,.51),airTint.y);
  diffuseColor.rgb=finalSky;
  `);
 }
 for(const m of [outside.material,apartment.sky.material,apartment.panel.material,apartment.bedWindow.material])m.onBeforeCompile=grade;
 let seed=339;
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
 const district=new T.Group();scene.add(district);
 const buildings=[],beacons=[],roofs=[];
 const atlas=canvasMap(1024,1024,(ctx,w,h)=>{
   const tone=['#202038','#302b47','#202841','#363957','#413148','#202f46','#282435','#3c3653'];
   for(let j=0;j<8;j++){
    const x=j*128;
    const g=ctx.createLinearGradient(x,0,x,1024);
    g.addColorStop(0,tone[j]);g.addColorStop(1,'#615269');ctx.fillStyle=g;ctx.fillRect(x,0,128,h);
    for(let i=0;i<64;i++){
      ctx.fillStyle=i%8?'#14162980':'#70799488';ctx.fillRect(x,i*16,128,i%8?2:3);
      if(rand()<.13)continue;
      const lit=rand()<.31;
      for(let u=0;u<8;u++){
        ctx.fillStyle=rand()<(lit?.77:.22)?['#fec380','#ffeda9','#f98e64','#adc0dc','#ffdfb6'][Math.floor(rand()*5)]:rand()<.5?'#131a31':'#2f344c';
        ctx.fillRect(x+u*16+3,i*16+5,j%2?13:9,7);
      }
    }
   }
 });
 function tower(x,z,w,d,top){
   const geo=new T.BoxGeometry(w,top+14,d),uv=geo.attributes.uv;
   for(let f=0;f<6;f++){
    const v=Math.floor(rand()*8);
    for(let i=4*f;i<4*f+4;i++)uv.setXY(i,(v+.01+uv.getX(i)*.98)/8,f===2?.003:.002+uv.getY(i)*Math.min(.99,(top+14)/22));
   }
   buildings.push(geo.translate(x,(top-14)/2,z));
   roofs.push(new T.BoxGeometry(w+.044,.06,d+.044).translate(x,top+.02,z));
   roofs.push(new T.BoxGeometry(w*.59,.28,d*.48).translate(x+.1,top+.19,z));
   if(rand()>.51){
    roofs.push(new T.BoxGeometry(.033,.98,.033).translate(x,top+.63,z));
    beacons.push(x,top+1.16,z)
   }
 }
 for(let z=-13;z<23;z+=2.74+rand()*.65){
   const distant=rand()<.52;
   tower(distant?21.2+rand():17.1+rand(),z,1.7+rand(),1.4+rand(),-5.8+rand()*5.6+(distant?rand()*3:0))
 }
 for(let x=-13;x<17;x+=2.5+rand()*1.7){
   tower(x,-10-rand()*5,1.8+rand(),2+rand(),-4.9+rand()*4.6)
 }
 const blocks=new T.Mesh(mergeGeometries(buildings),new T.MeshBasicMaterial({map:atlas}));district.add(blocks);
 const rooftop=new T.Mesh(mergeGeometries(roofs),new T.MeshBasicMaterial({color:0x32304e}));district.add(rooftop);
 blocks.material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{day,night});
   shader.fragmentShader='uniform float day,night;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 facade=diffuseColor.rgb;
   diffuseColor.rgb=facade*(.67-.43*day)+vec3(.023,.026,.057)*(1.2-.8*night)+day*vec3(.048,.068,.084);
   `);
 };
 const alerts=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(beacons,3)),new T.PointsMaterial({color:0xff5e4d,size:.047,transparent:true,depthWrite:false}));district.add(alerts);
 const road=new T.Mesh(new T.BoxGeometry(1.25,.17,36),new T.MeshBasicMaterial({color:0x282438}));road.position.set(15.06,-4.06,5);district.add(road);
 const flow=new T.BufferGeometry(),traffic=new Float32Array(2*3*66),tints=new Float32Array(traffic.length);
 const cars=Array.from({length:66},(_,i)=>{
   const sign=i%2?1:-1;
   const c=new T.Color(sign===1?0xff654b:0xffe6a4);
   c.toArray(tints,i*6);c.clone().multiplyScalar(.12).toArray(tints,i*6+3);
   return [rand()*36,sign*(1.2+rand()*1.15),15.06+sign*(.16+(i%3)*.14)]
 });
 flow.setAttribute('position',new T.BufferAttribute(traffic,3));
 flow.setAttribute('color',new T.BufferAttribute(tints,3));
 const motion=new T.LineSegments(flow,new T.LineBasicMaterial({vertexColors:true}));motion.frustumCulled=false;district.add(motion);
 const shimmer=canvasMap(64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32);
   g.addColorStop(0,'#fff');g.addColorStop(.15,'#ffefe59a');g.addColorStop(.32,'#ffe7c344');g.addColorStop(1,'#ffffff00');
   c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 const dust=new T.BufferGeometry(),p=new Float32Array(96*3);
 dust.setAttribute('position',new T.BufferAttribute(p,3));
 const motes=new T.Points(dust,new T.PointsMaterial({size:.045,map:shimmer,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffdea6}));
 motes.frustumCulled=false;scene.add(motes);
 const flyer=new T.Group();scene.add(flyer);
 for(const offset of [-1,0,1]){
  const o=new T.Sprite(new T.SpriteMaterial({map:shimmer,color:offset<0?0xff8566:0xffecc9,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  o.position.set(offset*.049,offset?0:.006,0);o.scale.setScalar(offset?.048:.09);flyer.add(o);
 }
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 return (time,mode,s,sun,dark)=>{
   const t=reduced.matches?0:time;
   day.value=sun;night.value=dark;urban.value=+(s.place<2);
   const home=(s.floor??1)===1;
   airTint.value.set(.5+.5*Math.cos(((s.clockHour??12)-6)*Math.PI/12),s.weather===1?.22:s.weather===2?.13:0,+(s.place!==0));
   district.visible=home&&mode==='walk'&&!!urban.value;
   if(district.visible){
    rooftop.material.color.setRGB(.026+sun*.07,.026+sun*.084,.054+sun*.113);
    alerts.material.opacity=.35+.55*Math.sin(t*2.7)**10;
    blocks.material.color.setRGB(.7+sun*.53,.71+sun*.68,.83+sun*.85);
    for(let i=0;i<cars.length;i++){
      const [u,v,x]=cars[i],z=T.MathUtils.euclideanModulo(u+t*v,36)-13;
      flow.attributes.position.setXYZ(i*2,x,-3.89,z);
      flow.attributes.position.setXYZ(i*2+1,x,-3.89,z-v*.12);
    }
    flow.attributes.position.needsUpdate=true;
   }
   flyer.visible=home&&mode!=='plan'&&s.place<2;
   if(flyer.visible){
    const walk=mode==='walk';flyer.position.set(((t/77)%1-.5)*(walk?28:15)+1.4,walk?3.8:3.05,walk?-15:-5.72);
    flyer.children[0].material.opacity=.35+Math.pow(Math.cos(2.4*t),12)*.65;
   }
   motes.visible=home&&mode!=='plan'&&!reduced.matches;
   if(motes.visible){
    for(let i=0;i<96;i++){
     p[i*3]=Math.sin(i*3.1)*3.94+.16*Math.sin(i+t*.24);
     p[i*3+1]=.19+((i*.81+.033*t)%3.2);
     p[i*3+2]=-1.75+((i*.155)%3.5)+.12*Math.cos(i+t*.11);
    }
    dust.attributes.position.needsUpdate=true;motes.material.opacity=.18+sun*.2;
   }
 }
}
