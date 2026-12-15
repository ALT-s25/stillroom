// Soft shafts at the glazing, projected sunlight on the timber and rain on
// the outside face of each pane. All effects share the apartment's solar time.
// None needs the colour buffer, an additional light, or another shadow pass.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

function drizzle(T){
  // Two channels of a small, wrapping normal field. A is the shaded edge of
  // each lens. A second tile includes a wake left by the sliding beads.
  const size=512,rand=(()=>{let n=126133;return ()=>((n=n*16807%2147483647)/2147483647)})();
  function field(moving){
    const data=new Uint8Array(size*size*4);
    for(let i=0;i<(moving?28:1210);i++){
      const x=rand()*size,y=rand()*size,r=moving?2.7+rand()*2.9:.86+2.78*rand()**4;
      const length=moving?31+79*rand():0,h=r*(moving?1.45:1+.37*rand());
      const wobble=rand()*2-.95;
      for(let j=Math.floor(y-h);j<=y+h+length;j++){
        const b=(j-y)/h,v=moving?Math.max(0,(j-y-h)/length):0;
        const mid=x+r*wobble*(v>0?.5*Math.sin(v*9):.092*b);
        for(let a=Math.floor(mid-r);a<=mid+r;a++){
          const u=(a-mid)/(r*(1+.092*Math.max(-1,Math.min(1,b))));
          const q=u*u+b*b;
          const k=(((j+size)%size)*size+(a+size)%size)*4;
          if(q>1){
            if(!moving||b<.24||Math.abs(u)>.57||data[k+3]>25)continue;
            data[k]=86;data[k+1]=142;data[k+2]=180;
            data[k+3]=30*(1-v)*(1-.9*Math.abs(u));
            continue;
          }
          const edge=Math.sqrt(q),glint=Math.exp(-((u+.38)**2+(b-.41)**2)*17);
          const lower=Math.max(0,-b)*Math.min(1,.44+u*u);
          const light=glint+.69*lower;
          data[k]=Math.min(255,24+242*light);
          data[k+1]=Math.min(255,32+246*light);
          data[k+2]=Math.min(255,49+235*light);
          data[k+3]=Math.min(232,27+172*glint+edge*53+47*lower)*Math.min(1,r/2.15);
        }
      }
    }
    const map=new T.DataTexture(data,size,size);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=true;map.needsUpdate=true;
    return map;
  }
  const shader=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{dew:{value:field(false)},drops:{value:field(true)},rainTime:{value:0},late:{value:0}},
    vertexShader:`
      varying vec2 pane;
      void main(){
        pane=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D dew,drops;
      uniform float rainTime,late;
      varying vec2 pane;
      void main(){
        vec2 p=pane;
        float t=rainTime;
        float shift=t*.062+.018*sin(t*1.98)+.026*sin(t*.77);
        vec2 drift=vec2(.0023*sin(p.y*5.+t*.29),shift);
        vec4 a=texture2D(dew,p*1.48);
        vec4 b=texture2D(drops,p+drift);
        vec4 c=texture2D(drops,p*vec2(-1.32,1.39)+vec2(.32,.123*t-.037*sin(t*1.83)));
        vec4 bead=b.a>c.a?b:c;
        if(a.a*.66>bead.a) bead=vec4(a.rgb,a.a*.66);
        float mist=.068+.042*sin(p.x*14.+sin(p.y*2.3));
        vec3 sky=mix(vec3(.66,.76,.84),vec3(.24,.34,.48),late);
        gl_FragColor=vec4(mix(sky,bead.rgb,smoothstep(.0,.12,bead.a)),mist+bead.a*.91);
      }`
  });
  function pane(x,y,z,w,h,yaw=0){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.39,uv.getY(i)*h*.39);
    return g.rotateY(yaw).translate(x,y,z);
  }
  const front=new T.Mesh(pane(1.29,1.947,-2.073,7.08,3.259),shader);
  const side=new T.Mesh(mergeGeometries([
    pane(-13.16,2.09,-1.816,4.76,2.68),
    pane(5.541,1.005,.098,3.851,6.54,-Math.PI/2),
    pane(5.541,1.005,11.143,5.366,6.54,-Math.PI/2)
  ]),shader);
  front.renderOrder=side.renderOrder=1;
  return {front,side,shader};
}

// Reconstruct which part of the glazing is visible from a given fragment
// along the sunlight direction. Keep the original material and its grain.
function sunlight(mat,light,reflections){
  const writing=mat.name==='Walnut writing surface';
  mat.customProgramCacheKey=()=>writing?'morning-glow':'terrace-glow';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.sunlight=light;
    if(writing)Object.assign(shader.uniforms,reflections);
    shader.vertexShader='varying vec3 pRoom;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      pRoom=(modelMatrix*vec4(transformed,1.)).xyz;
      #include <project_vertex>
    `);
    const lacquer=writing?'uniform sampler2D roomSky,pixels; uniform float varnish;\n':'';
    shader.fragmentShader=lacquer+'varying vec3 pRoom; uniform vec4 sunlight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=pRoom;
      float d=sunlight.x;
      vec3 tint=mix(vec3(1.,.523,.182),vec3(.93,.796,.572),sunlight.z);
      ${writing?`
      vec2 at=p.xy+vec2(d,sunlight.y)*(p.z+1.974);
      float windowLight=smoothstep(-2.24,-2.03,at.x)*(1.-smoothstep(4.65,4.88,at.x))
        *smoothstep(.32,.61,at.y)*(1.-smoothstep(3.39,3.71,at.y))
        *smoothstep(.055,.19,abs(at.x-1.79));
      float slats=smoothstep(.21,.86,sin((at.y+.038*at.x)*33.));
      float stripe=1.-slats*.61*smoothstep(2.72,3.18,at.y);
      float direct=windowLight*stripe*sunlight.w*smoothstep(-.01,-.002,p.y);
      outgoingLight+=direct*tint*(sqrt(diffuseColor.rgb)*.32+.025);
      // The horizontal walnut slab acts as a very rough mirror. Trace only
      // the two bright rectangular sources, with mip levels for the blur.
      if(varnish>0.&&cameraPosition.z>p.z+.05&&p.y>-.009){
        vec2 mirror=vec2(p.x-cameraPosition.x,cameraPosition.y-p.y)/(cameraPosition.z-p.z);
        vec2 pane=p.xy+mirror*(p.z+1.98);
        vec2 glass=(p.xy+mirror*(p.z+6.)-vec2(.99,1.09))/vec2(15.68,7.84)+.5;
        vec2 crt=(p.xy+mirror*(p.z+.84)-vec2(-.23,1.026))/vec2(2.66,1.214);
        float display=(1.-smoothstep(.39,.56,max(abs(crt.x),abs(crt.y))))*smoothstep(-.84,-.66,p.z);
        float pass=(1.-smoothstep(3.31,3.76,pane.y))*smoothstep(.22,.56,pane.y)
          *smoothstep(-2.42,-2.1,pane.x)*(1.-smoothstep(4.72,4.94,pane.x))
          *smoothstep(.027,.172,abs(pane.x-1.79));
        vec3 glassLight=textureLod(roomSky,glass,4.65).rgb;
        vec3 screenLight=textureLod(pixels,crt+.5,5.39).rgb;
        outgoingLight+=(glassLight*pass*varnish*(1.-display)+screenLight*display*.12)
          *vec3(1.,.86,.79)*clamp(diffuseColor.r*1.76+.41,.42,1.);
      }
      `:`
      float across=5.53-p.x;
      float at=p.z-across*(.18+d*.51);
      float crossbar=abs(fract((at+1.92)/4.03+.5)-.5)*4.03;
      float frame=smoothstep(.08,.19+across*.044,crossbar);
      float border=smoothstep(.12,.71,across)*(1.-smoothstep(5.,7.91,across*sunlight.y))
        *smoothstep(-1.9,-.98,at)*(1.-smoothstep(12.97,13.93,at));
      float rail=smoothstep(.45,.87,cos(at*11.63));
      float direct=border*frame*(1.-.34*rail)*sunlight.w;
      outgoingLight+=direct*tint*(.57*sqrt(diffuseColor.rgb)+.051);
      `}
      #include <opaque_fragment>
    `);
  };
}

function shafts(T,light){
  // Each sheet represents a thin slice of illuminated dust. Fade both ends
  // and let the depth buffer cut the slices against books, hands and plants.
  const sheets=[];
  for(const [x,width] of [[-.238,3.91],[3.285,2.93]]){
    for(let i=0;i<5;i++){
      const plane=new T.PlaneGeometry(1,1);
      plane.translate(0,.5,0).scale(width,1,1).translate(x,0,3.46-i*.146);
      sheets.push(plane);
    }
  }
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
    uniforms:{sunlight:light},
    vertexShader:`
      uniform vec4 sunlight;
      varying vec2 pane;
      varying vec2 spread;
      void main(){
        float run=position.y*min(4.97,position.z/sunlight.y);
        vec3 p=vec3(position.x-run*sunlight.x,position.z-run*sunlight.y,-1.891+run);
        pane=uv;spread=vec2(position.x,p.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 pane;
      varying vec2 spread;
      uniform vec4 sunlight;
      void main(){
        float edge=smoothstep(0.,.075,min(pane.x,1.-pane.x));
        float beam=edge*(1.-smoothstep(.01,.998,pane.y))*smoothstep(.0,.049,pane.y);
        float streak=.57+.24*sin(spread.x*6.44)+.091*sin(spread.x*14.)+.079*cos(spread.x*21.);
        vec3 tone=mix(vec3(1.,.593,.244),vec3(1.,.892,.686),sunlight.z);
        gl_FragColor=vec4(tone,beam*sunlight.w*streak*.051);
      }`
  });
  const rays=new T.Mesh(mergeGeometries(sheets),material);rays.frustumCulled=false;
  return rays;
}

// UV.y runs from stem to tip on both the windowsill and balcony leaf meshes.
function leafMotion(material,breeze){
  material.onBeforeCompile=shader=>{
    shader.uniforms.leafWind=breeze;
    shader.vertexShader='uniform vec2 leafWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=leafWind.x*2.2-position.z*1.8-position.x*1.1;
      float tip=leafWind.y*uv.y*uv.y;
      float flutter=.61*sin(phase)+.39*cos(phase*1.81+position.y);
      transformed.x+=tip*.032*flutter;
      transformed.y+=tip*.016*sin(phase+uv.x);
      transformed.z+=tip*.027*sin(phase*.69);
    `);
  };
}

export function atmosphere({T,scene,desk,apartment,screen}){
  const light={value:new T.Vector4()},reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const group=new T.Group();scene.add(group);
  function attach(mesh){mesh.userData.pass=true;mesh.raycast=()=>{};group.add(mesh)}
  const sun=shafts(T,light);attach(sun);
  let rain;
  const surface=desk.getObjectByName('Walnut writing surface'),sky=desk.getObjectByName('Desk skyline');
  const reflections={roomSky:{value:null},pixels:{value:screen.material.map},varnish:{value:0}};
  if(surface)sunlight(surface.material,light,reflections);
  const indoor={value:new T.Vector2()},outdoor={value:new T.Vector2()};
  const needle=apartment.root.getObjectByName('Receiver pointer');
  desk.getObjectByName('Window garden')?.traverse(o=>{
    if(o.material?.vertexColors)leafMotion(o.material,indoor)
  });
  const names=['Living room oak','Living room carpet'];
  apartment.root.traverse(o=>{
    if(names.includes(o.material?.name))sunlight(o.material,light);
    if(o.material?.name==='Glasshouse foliage')leafMotion(o.material,outdoor);
  });
  return (time,mode,s,day,night)=>{
    group.visible=(s.floor??1)===1;
    if(!group.visible){light.value.w=0;return}
    const hour=s.clockHour??12;
    const wind=reduced.matches?0:s.weather===3?1.55:s.weather===1?.99:.59;
    indoor.value.set(time,.49*wind);
    outdoor.value.set(time,wind);
    if(needle&&s.station>=0){
      const channel=[.081,.174,.268,.361,.388][s.station]??.202;
      needle.position.x+=(channel-needle.position.x)*(reduced.matches?1:.22);
    }
    reflections.roomSky.value=sky.material.map;
    reflections.varnish.value=mode==='desk'?.211-.14*night:0;
    const az=Math.cos((hour-6)*Math.PI/12);
    const power=(1-night)*(s.weather===1?.09:s.weather===2?.23:1)*(s.place===1?.49:s.place===3?.67:1);
    light.value.set(.52+az*.274,.738+.358*day,day,power);
    sun.visible=mode!=='plan'&&power>.12;
    if(s.weather===1&&!rain){
      rain=drizzle(T);attach(rain.front);attach(rain.side);
    }
    if(rain){
      rain.front.visible=s.weather===1;
      rain.side.visible=rain.front.visible&&mode!=='desk';
      rain.shader.uniforms.rainTime.value=reduced.matches?0:time;
      rain.shader.uniforms.late.value=night;
    }
  };
}
