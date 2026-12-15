// All measurements here are relative to the finished floor.
export function lounge(kit) {
  const {T, root, mat, wood, box, ball, cyl, rod, group, shadow, glow, tag, block, canvasMap, rnd} = kit;
  const tau = Math.PI * 2;
  const maple = wood(0xffe9d2), oak = wood(0xc69a82), rose = wood(0x8f746d);
  const brass = mat(0xe4ad5e,{metalness:.51,roughness:.36});
  const metal = mat(0x30282b,{metalness:.31}), iron = mat(0x201b20);
  const ivory = mat(0xf3dfb8), paper = mat(0xcbae86);
  const honey = mat(0xf9af65,{emissive:0xff8b31,emissiveIntensity:.84});
  const light = mat(0xffd993,{emissive:0xffc548,emissiveIntensity:1.25});
  const olive = mat(0x707731), leaf = mat(0x425739), green = mat(0x869c44);
  const leather = mat(0xab5735,{roughness:.47}), hide = mat(0x733921,{roughness:.56});
  leather.userData.dye=hide.userData.dye=true;
  const wine = mat(0x96452c), blue = mat(0x364956);
  const area = (name,...pos) => {
    const p=group(root,...pos); tag(p,name); return p;
  };
  const face = (p,m,x,y,z,w,h,horizontal=false) => {
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);
    mesh.position.set(x,y,z);mesh.receiveShadow=true;
    if(horizontal)mesh.rotation.x=-Math.PI/2;
    p.add(mesh);return mesh;
  };
  function printed(w,h,paint,gloss=0){
    const map = canvasMap(w,h,paint);
    return mat(0xffffff,gloss ? {map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:gloss} : {map});
  }
  function noise(c,w,h,n=9000){
    for(let i=0;i<n;i++){
      c.fillStyle=i%2?'#29151228':'#ffefc91d';
      c.fillRect(rnd()*w,rnd()*h,rnd()*4,1+rnd()*2);
    }
  }
  // Ceramic lamp shades with a spun paper body, ribs and brass finials.
  function lamp(p,x,z,h,r,wide=false) {
    const d=wide?r*.92:r*2.44,base=h-d;
    cyl(p,metal,x,.055,z,r*.62,r*.67,.11);
    cyl(p,brass,x,.12,z,r*.44,r*.57,.045);
    cyl(p,metal,x,base/2+.08,z,.029,.037,base,12);
    cyl(p,brass,x,base-.07,z,.09,.08,.22,12);
    const steps=wide?7:15;
    const profile=t=>wide?.63+.48*t-.68*t*t:.66+.35*Math.sin(Math.PI*t);
    for(let i=0;i<steps;i++){
      const y=i/steps;
      const rad=wide?(.98-.75*y*y):profile(y);
      const top=wide?(.98-.75*((i+1)/steps)**2):profile((i+1)/steps);
      cyl(p,i<2||i>=steps-2?honey:light,x,base+d*(i+.5)/steps,z,r*top,r*rad,d/steps,24);
      if(!wide)cyl(p,honey,x,base+d*y,z,r*rad+.008,r*rad+.008,.013,24);
    }
    if(wide)for(let i=0;i<18;i++){
      const t=i*tau/18;
      const at=q=>[x+r*(.98-.75*q*q)*Math.cos(t),base+d*q,z+r*(.98-.75*q*q)*Math.sin(t)];
      for(let j=0;j<4;j++)rod(p,honey,at(j/4),at((j+1)/4),.012,5);
    }
    cyl(p,brass,x,h+.023,z,r*(wide?.21:.67),r*(wide?.25:.69),.055);
    glow(p,x,base+d*.54,z,0xff9636,r*7,.54);
    shadow(p,x,.009,z,r*2.4,r*2.4,.64);
  }
  function plant(p,x,y,z,s){
    const a=group(p,x,y,z);a.scale.setScalar(s);
    cyl(a,ivory,0,.18,0,.28,.214,.36,16);
    cyl(a,oak,0,.36,0,.26,.26,.04,16);
    for(let i=0;i<14;i++){
      const t=i*tau/13,b=group(a,0,.345,0,t);
      const h=.16+rnd()*.38;
      rod(b,leaf,[0,0,0],[0,h,.23],.009,5);
      const l=ball(b,i%3===0?olive:i%2?leaf:green,0,h,.31,.093,.034,.217);
      l.rotation.x=-h+.25;l.rotation.z=.4*(rnd()-.5);
    }
  }
  function books(p,x,y,z) {
    [blue,wine,olive].forEach((m,i)=>{
      const a=group(p,x,y+.061+i*.13,z,i*.34-.25);
      box(a,paper,0,0,0,.427,.11,.59);
      for(let s of [-1,1])box(a,m,0,s*.058,0,.45,.014,.624);
      box(a,m,-.22,0,0,.018,.12,.624);
    });
  }
  // A corkboard of Tokyo polaroids and a branching thread.
  const board=printed(768,576,(c,w,h)=>{
    c.fillStyle='#a06039';c.fillRect(0,0,w,h);noise(c,w,h,49000);
    const pts=[[117,82],[346,132],[532,56],[664,180],[159,287],[260,409],[481,405],[624,326]];
    c.strokeStyle='#ffda95';c.lineWidth=5;
    for(const seq of [[0,1,2],[1,4,6,7],[3,6],[5,4]]){
      c.beginPath();for(const j of seq)c.lineTo(...pts[j]);c.stroke();
    }
    pts.forEach(([x,y],i)=>{
      c.save();c.translate(x,y);c.rotate((rnd()-.5)*.41);
      c.shadowBlur=8;c.shadowOffsetY=6;c.shadowColor='#211515b0';c.fillStyle='#fff8e6';c.fillRect(-78,-12,156,124);c.shadowBlur=c.shadowOffsetY=0;
      if(i===0){
        c.fillStyle='#4d392a';c.font='bold 20px Georgia';c.fillText('Field notes',-58,25);
        for(let k=0;k<5;k++)c.fillRect(-58,40+k*11,rnd()*47+66,2);
      }else{
        const g=c.createLinearGradient(0,0,0,76);
        g.addColorStop(0,i%2?'#132842':'#5d5163');g.addColorStop(1,i%3?'#fa9365':'#bce4e5');
        c.fillStyle=g;c.fillRect(-70,-4,140,87);
        c.fillStyle='#ffd792';c.beginPath();c.arc(27,36,10,0,tau);c.fill();
        for(let k=0;k<3;k++){
          c.fillStyle=['#805266','#49445b','#242738'][k];
          c.beginPath();c.moveTo(-70,83);
          for(let a=-70;a<=70;a+=2)c.lineTo(a,47+11*k+7*Math.cos(.065*a+i-k)+rnd()*6);
          c.lineTo(70,83);c.fill();
        }
        c.font='10px monospace';c.fillStyle='#4c372b';c.fillText('0'+(i+1)+'   TOKYO',-68,101);
      }
      c.fillStyle='#be5f34';c.beginPath();c.arc(0,1,7,0,tau);c.fill();c.restore();
    });
  });
  const spines=printed(1024,384,(c,w,h)=>{
    const palette=['#664135','#485257','#824533','#98704a','#263244','#734449','#303633','#64412a','#383138','#8c4336','#917360','#303e33','#393a47','#98794a','#885d41','#363846'];
    const volumes=['ATLAS','KAFKA','SYSTEMS','BACH','NETWORKS','TOKYO','THE ART OF C','FORM','TOKYO','MUSIC','COSMOS','IMAGES','MONET','GARDENS','DESIGN','CITIES'];
    for(let i=0;i<16;i++){
      c.save();c.translate(i*64,0);
      c.fillStyle=palette[i];c.fillRect(0,0,64,h);
      c.fillStyle='#dec599';c.font='18px Georgia';c.textAlign='center';
      for(let y of [19,24,321,357,361])c.fillRect(4,y,56,y===24?5:2);
      c.fillText('V.'+(i+1),32,344);
      c.translate(40,167);c.rotate(-Math.PI/2);c.font='bold 24px Georgia';c.fillText(volumes[i],0,0);c.restore();
    }
    noise(c,w,h);
  });
  const library=area('library',-7.73,0,-1.405);
  box(library,rose,0,3.53,-.39,4.409,7.06,.11);
  for(let x of [-2.143,-1.141,1.141,2.143])box(library,oak,x,3.49,0,.092,6.98,.882);
  for(let i=0;i<=6;i++){
    const y=.155+1.13*i;
    for(let [x,w] of [[-1.645,.92],[0,2.17],[1.645,.92]]){
      if(!x&&i>=3&&i<=4)continue;
      box(library,maple,x,y,0,w,.093,.87);
      if(i===6)continue;
      let cursor=x-w/2+.012;
      while(cursor<x+w/2-.11){
        let width=Math.min(x+w/2-cursor,.089+rnd()*.122);
        const height=.69+.32*rnd(),z=.29+.102*rnd();
        box(library,paper,cursor+width/2,y+.048+height/2,z-.293,width-.004,height,.585);
        const spine=face(library,spines,cursor+width/2,y+.048+height/2,z+.003,width-.003,height);
        const u=spine.geometry.attributes.uv,n=Math.floor(rnd()*16);
        for(let j=0;j<u.count;j++)u.setX(j,(n+.02+.96*u.getX(j))/16);
        cursor+=width+.006;
      }
    }
  }
  box(library,oak,0,4.11,.285,2.16,2.12,.195);
  face(library,board,0,4.11,.39,2.054,2.01);
  for(let x of [-1,1])for(let y of [-1,1])ball(library,brass,x,4.11+y*.98,.415,.036);
  box(library,rose,0,7.01,0,4.42,.165,.967);
  // Small brass picture lights throw a pool of warmth over the photographs.
  for(let x of [-1.84,.04,1.84]){
    rod(library,brass,[x,6.9,.31],[x,6.68,.825],.037);
    box(library,brass,x,6.65,.825,.75,.122,.182,.024);
    box(library,light,x,6.58,.825,.68,.035,.117);
    glow(library,x,6.4,.834,0xff9626,2.06,.56);
  }
  block(-9.96,-1.88,-5.48,-.87);
  const jute=printed(512,512,(c,w,h)=>{
    c.fillStyle='#a67246';c.fillRect(0,0,w,h);c.translate(w/2,h/2);
    for(let i=3;i<257;i+=4){
      c.lineWidth=3;c.strokeStyle=i%24===3?'#6d452d':'#dca669';
      c.setLineDash([3.4,1.2]);c.beginPath();c.arc(0,0,i,0,tau);c.stroke();
    }
    c.translate(-256,-256);noise(c,w,h,14000);
  });
  cyl(root,jute,-7.16,.032,1.43,2.185,2.19,.054,56);
  const chair=area('library',-7.02,.058,1.36,.44);
  shadow(chair,0,.009,0,4.27,4.07,.91);
  for(let x of [-.915,.915])for(let z of [-.78,.78])rod(chair,metal,[x,.01,z],[x*.89,.512,z*.89],.057);
  box(chair,hide,0,.573,0,2.39,.475,2.075,.154);
  box(chair,leather,0,.878,.152,2.13,.56,2.06,.228);
  for(let s of [-1,1]){
    box(chair,leather,s*1.097,1.045,-.002,.426,.926,2.02,.207).rotation.x=.079;
    box(chair,hide,s*1.097,.71,.883,.335,.063,.33,.023);
  }
  const head=group(chair,0,1.803,-.871);
  head.rotation.x=-.206;
  box(head,hide,0,0,0,2.402,2.409,.594,.282);
  box(head,leather,0,.025,.12,2.268,2.272,.627,.273);
  for(let x of [-.643,0,.643])for(let y of [-.496,.496])ball(head,hide,x,y,.418,.061,.061,.033);
  const page=printed(256,324,(c,w,h)=>{
    c.fillStyle='#ffecce';c.fillRect(0,0,w,h);c.fillStyle='#554332';
    c.font='bold 28px Georgia'; c.fillText('Chapter IV',25,38);
    for(let i=0;i<22;i++)c.fillRect(25,60+i*11,i%6===5?104:196,rnd()+2);
  });
  for(let s of [-1,1]){
    const a=group(chair,s*.362,1.266,.41);a.rotation.z=s*.164;
    box(a,paper,0,0,0,.726,.106,.936);
    box(a,blue,0,-.061,0,.755,.021,.964);
    face(a,page,0,.056,0,.722,.934,true);
  }
  block(-8.48,-.08,-5.72,2.78);
  const readingLight=area('mix',-9.371,0,.425);
  lamp(readingLight,0,0,4.06,.521);
  block(-9.81,.046,-8.96,.89);
  const stool=area('library',-8.987,.062,1.957);
  cyl(stool,metal,0,.043,0,.312,.35,.086);
  cyl(stool,brass,0,.51,0,.039,.047,.98);
  cyl(stool,maple,0,1.006,0,.495,.497,.089);
  books(stool,0,1.055,0);
  block(-9.441,1.46,-8.51,2.45);

  // The engineering bench has a continuous bent pegboard and two live-looking displays.
  const lab=area('lab',-7.91,0,8.06);
  const perforated=printed(512,384,(c,w,h)=>{
    c.fillStyle='#955630';c.fillRect(0,0,w,h);noise(c,w,h,10000);
    for(let i=0;i<32;i++)for(let j=0;j<24;j++){
      c.beginPath();c.arc(16*i+8,16*j+8,2.8,0,tau);c.fillStyle='#351c13';c.fill();
    }
  });
  box(lab,maple,0,2.452,0,4.035,.155,2.26,.035);
  box(lab,oak,0,3.91,-1.085,3.963,2.861,.127);
  face(lab,perforated,0,3.91,-1.013,3.945,2.845);
  box(lab,oak,-1.93,3.91,-.037,.136,2.861,2.203);
  face(lab,perforated,-1.86,3.91,-.037,2.192,2.845).rotation.y=Math.PI/2;
  box(lab,oak,0,5.393,-.815,4.021,.122,.686);
  box(lab,oak,-1.77,5.393,.281,.483,.122,1.599);
  box(lab,light,0,5.309,-.572,3.791,.049,.071);
  glow(lab,0,5.156,-.596,0xff973c,3.62,.338);
  plant(lab,-1.616,5.462,-.786,.882);
  books(lab,1.025,5.455,-.769);
  for(let x of [-1.48,1.48]){
    box(lab,rose,x,1.205,0,.991,2.356,2.009);
    for(let j=0;j<4;j++){
      box(lab,oak,x,.438+j*.553,1.028,.938,.504,.122,.017);
      box(lab,brass,x,.52+j*.553,1.125,.397,.067,.085,.012);
    }
  }
  for(let i=0;i<5;i++){
    let x=-1.53+i*.319;
    cyl(lab,metal,x,4.664,-.917,.035,.03,.487,8);
    cyl(lab,i%2?wine:iron,x,4.394,-.917,.077,.08,.306,10);
    box(lab,brass,x,4.641,-.949,.136,.061,.14);
  }
  for(let i=0;i<4;i++){
    let x=.44+i*.334;
    rod(lab,metal,[x,4.391,-.91],[x,4.963,-.91],.059);
    box(lab,brass,x,4.921,-.948,.153,.065,.14);
    for(let s of [-1,1])box(lab,metal,x+.061*s,4.318,-.91,.066,.166,.115).rotation.z=s*.36;
  }
  const display=printed(1024,320,(c,w,h)=>{
    c.fillStyle='#091b29';c.fillRect(0,0,w,h);
    c.fillStyle='#1b4253';
    for(let x=0;x<w;x+=24)c.fillRect(x,0,1,h);
    for(let y=0;y<h;y+=24)c.fillRect(0,y,w,1);
    c.font='bold 20px monospace';c.fillStyle='#96e4e8';
    c.fillText('01     LATENCY    /    ms',26,34);c.fillText('02     PROJECT LENS',544,34);
    for(let i=0;i<2;i++){
      c.beginPath();let v=170;
      for(let x=26;x<=489;x+=5){
        v=.76*v+.24*(160+i*32)+(rnd()-.47)*94;
        c.lineTo(x,Math.min(272,Math.max(63,v)));
      }
      c.strokeStyle=i===0?'#5ce2d6':'#eab574';c.lineWidth=i?2:4;c.stroke();
    }
    const pts=[[569,172],[713,94],[724,214],[895,126],[958,241],[821,269]];
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i];c.strokeStyle='#62c2cc';
      for(let j=i+1;j<Math.min(i+3,pts.length);j++){
        c.beginPath();c.moveTo(x,y);c.lineTo(...pts[j]);c.stroke();
      }
    }
    for(let [x,y] of pts){
      c.fillStyle='#226171';c.fillRect(x-35,y-17,70,34);
      c.fillStyle='#a1eee2';c.fillRect(x-26,y-8,51,3);c.fillRect(x-26,y+3,34,3);
    }
  },.86);
  for(let i=0;i<2;i++){
    const screen=group(lab,-1.065+1.467*i,2.531,-.529,.137-.259*i);
    box(screen,metal,0,.035,0,.682,.053,.434,.014);
    box(screen,iron,0,.292,0,.142,.466,.121);
    box(screen,metal,0,.914,0,1.453,.957,.126,.036);
    const monitor=face(screen,display,0,.922,.066,1.372,.846);
    const uv=monitor.geometry.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))*.5);
    ball(screen,light,.608,.457,.065,.014);
  }
  box(lab,iron,-.357,2.566,.513,1.691,.089,.597,.044);
  for(let i=0;i<5;i++)for(let j=0;j<15;j++){
    if(i===4&&j>3&&j<=9)continue;
    box(lab,i===0&&j===0?wine:blue,-1.108+.106*j+(i===4&&j===3?.313:0),2.622,.304+.105*i,i===4&&j===3?.735:.093,.051,.093);
  }
  ball(lab,iron,.869,2.602,.507,.128,.104,.176);
  // Low oscilloscope, breadboard and test leads.
  box(lab,paper,1.445,2.818,-.41,.775,.557,.557,.044);
  box(lab,iron,1.32,2.827,-.119,.421,.354,.034);
  for(let j=1;j<19;j++){
    const wave=t=>[1.119+t*.021,2.827+.097*Math.sin(t*.77),-.094];
    rod(lab,light,wave(j-1),wave(j),.008,5);
  }
  for(let y of [2.73,2.941])cyl(lab,iron,1.666,y,-.094,.072,.072,.085,12).rotation.x=1.57;
  box(lab,leaf,1.43,2.551,.507,.619,.039,.638);
  for(let x of [1.284,1.477,1.587]){
    box(lab,metal,x,2.602,.5,.082,.084,.235);
    for(let z of [.291,.726])cyl(lab,brass,x,2.59,z,.029,.032,.046,6);
  }
  shadow(lab,0,.008,.103,6.179,3.86,.884);
  block(-9.973,6.817,-5.836,9.267);
  const swivel=group(lab,.139,0,2.335);
  for(let i=0;i<5;i++){
    const foot=group(swivel,0,0,0,i*tau/5);
    rod(foot,metal,[0,.293,0],[0,.158,.55],.054);
    ball(foot,iron,0,.107,.525,.112,.108,.071);
  }
  cyl(swivel,brass,0,.887,0,.065,.081,1.261);
  cyl(swivel,metal,0,1.43,0,.568,.49,.106);
  cyl(swivel,leather,0,1.529,0,.563,.563,.152);
  ball(swivel,leather,0,1.601,0,.554,.073,.554);
  shadow(swivel,0,.005,0,1.792,1.792,.752);
  block(-8.399,9.794,-7.154,11.037);

  // The rug is drawn as concentric borders, radial rosettes and repeating knots.
  const rug=printed(1024,732,(c,w,h)=>{
    const fill=(k,x,y,a,b)=>{c.fillStyle=k;c.fillRect(x,y,a,b)};
    const amber='#e2a35a',navy='#28343e',red='#9c472a',cream='#f5d598',dark='#442d29';
    for(let [d,k] of [[0,dark],[4,amber],[9,navy],[20,cream],[23,red],[68,dark],[72,amber],[77,navy],[86,amber],[90,'#8d412e']]){
      fill(k,d,d,w-d*2,h-d*2);
    }
    function rosette(x,y,r,n){
      c.save();c.translate(x,y);
      for(let k of [dark,amber,navy,red,cream]){
        c.fillStyle=k;c.beginPath();
        for(let j=0;j<n*4;j++){
          const t=j*tau/(n*4),u=r*(j%2?.77:j%4===0?1:.865);
          c.lineTo(u*Math.cos(t),u*Math.sin(t));
        }
        c.fill();c.rotate(Math.PI/n);r*=.743;
      }
      c.restore();
    }
    for(let i=0;i<22;i++)for(let y of [45,h-45])rosette(45+i*(w-90)/21,y,21,8);
    for(let i=1;i<15;i++)for(let x of [45,w-45])rosette(x,45+i*(h-90)/15,21,8);
    for(let y=0;y<9;y++)for(let x=0;x<13;x++){
      rosette(142+x*61.7,121+y*61.4,x%2===y%2?13:25,6);
    }
    rosette(w/2,h/2,203,16);
    for(let x of [201,823])rosette(x,h/2,113,12);
    for(let i=0;i<h;i+=2)fill('#fdd7ac15',0,i,w,1);
    noise(c,w,h,56000);
  });
  kit.floor.name='Living room oak';
  rug.name='Living room carpet';
  rug.roughness=.96;rug.bumpMap=rug.map;rug.bumpScale=.004;
  box(root,hide,-8.5,-.516,18,9.36,.043,6.42,.019);
  face(root,rug,-8.5,-.493,18,9.36,6.42,true);
  const weave=canvasMap(256,256,(c,w,h)=>{
    c.fillStyle='#dfdcd3';c.fillRect(0,0,w,h);
    for(let i=0;i<256;i+=4){
      c.fillStyle='#4d43394a';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1);
    }
    noise(c,w,h,14400);
  });
  const cloth=color=>mat(color,{map:weave,bumpMap:weave,bumpScale:.012,roughness:1});
  const moss=cloth(0x697541),sage=cloth(0x818949),oat=cloth(0xffd4a2),cayenne=cloth(0xc05c3b);
  const sofa=area('sofa',-8.5,-.486,19.84);
  shadow(sofa,0,0,0,8.37,3.509,.94);
  for(let x of [-2.78,2.78])for(let z of [-.866,.866])cyl(sofa,rose,x,.174,z,.115,.086,.315,8);
  box(sofa,oak,0,.405,0,6.176,.293,2.139,.072);
  box(sofa,moss,0,.686,0,6.199,.457,2.236,.182);
  box(sofa,oak,0,.451,1.102,6.263,.257,.083,.036);
  for(let i=-1;i<=1;i++){
    const x=i*1.71;
    box(sofa,sage,x,.971,-.221,1.707,.477,1.917,.166);
    box(sofa,moss,x,1.538,.749,1.711,1.554,.711,.272).rotation.x=.114;
  }
  for(let s of [-1,1]){
    box(sofa,moss,s*2.848,1.152,0,.633,1.469,2.307,.292);
    box(sofa,sage,s*2.848,1.743,-.012,.643,.385,2.186,.179);
  }
  const fern=cloth(0x74804b);
  for(let [x,z,color,roll] of [[-1.434,-.01,cayenne,.28],[-2.116,-.328,oat,.675],[2.019,-.129,fern,-.465]]){
    const a=group(sofa,x,1.719,z,x<0?-.24:.3);
    a.rotation.x=.318;a.rotation.z=roll;
    box(a,color,0,0,0,1.132,1.119,.471,.222);
  }
  // A throw drapes continuously over the back, with an irregular folded hem.
  const rows=[[.195,1.214],[.276,1.51],[.334,1.931],[.391,2.239],[.57,2.397],[.807,2.432],[1.068,2.393],[1.24,2.192],[1.252,1.902],[1.219,1.578],[1.206,1.164],[1.226,.925]];
  const wrap=new T.PlaneGeometry(1.277,1,32,rows.length-1),verts=wrap.attributes.position;
  for(let j=0;j<rows.length;j++)for(let i=0;i<=32;i++){
    const [z,y]=rows[j],k=j*33+i,f=.034*Math.cos(i*1.31+j*.064)+.027*Math.sin(i*.556);
    const zz=z+f*(j<4?-1:1),yy=y+(j<7?f:0)+(j===11?.046*Math.sin(i/7):0);
    verts.setXYZ(k,1.096+i*.041+j*.013,yy,zz);
    if(j===11)rod(sofa,oat,[1.239+i*.041,yy,zz],[1.205+i*.041,yy-.149-rnd()*.055,zz+.031],.011,5);
  }
  wrap.computeVertexNormals();
  const blanket=oat.clone();blanket.side=T.DoubleSide;
  const knit=canvasMap(256,512,(c,w,h)=>{
    c.fillStyle='#ffefda';c.fillRect(0,0,w,h);
    for(const y of [6,19,40,47,459,466,484,499]){
      c.fillStyle=y===19||y===484?'#8d5242':'#7e604e';c.fillRect(0,y,w,y===19||y===484?9:3);
    }
    for(let y=0;y<h;y+=7)for(let x=0;x<w;x+=8){
      c.strokeStyle='#4e311632';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);
      c.lineTo(x+3,y+5);c.lineTo(x+6,y);c.stroke();
    }
  });
  blanket.map=knit;blanket.bumpMap=knit;blanket.bumpScale=.018;
  const quilt=new T.Mesh(wrap,blanket);quilt.receiveShadow=true;sofa.add(quilt);
  block(-11.6765,18.6065,-5.3235,21.0735);

  const tray=area('album',-8.5,-.486,16.18);
  shadow(tray,0,0,0,5.274,3.174,.85);
  for(let i=0;i<3;i++){
    let a=group(tray,0,0,0,i*tau/3);
    rod(a,rose,[0,.01,.852],[0,1.116,.52],.097);
    cyl(a,brass,0,.045,.852,.095,.096,.082,12);
  }
  cyl(tray,oak,0,1.03,0,1.045,.993,.078,48).scale.x=1.721;
  cyl(tray,maple,0,1.132,0,1.133,1.124,.128,48).scale.x=1.751;
  block(-10.454,15.005,-6.546,17.355);
  const sleeve=printed(360,360,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#222338');g.addColorStop(1,'#e86d4c');
    c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fbb05b';c.beginPath();c.arc(183,156,92,0,tau);c.fill();
    for(let i=0;i<4;i++){
      c.fillStyle=['#9b5145','#70414a','#442d3a','#211b2b'][i];
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=360;x+=4)c.lineTo(x,185+i*30+22*Math.sin(i*2+x*.021)+rnd()*5);
      c.lineTo(w,h);c.fill();
    }
    c.fillStyle='#ffefcf';c.font='bold 29px Georgia';c.fillText('STILLROOM',21,321);
    c.font='13px monospace';c.fillText('LIGHT IN THE CITY    /    VOL.   01',22,342);noise(c,w,h,5000);
  });
  const album=group(tray,-.772,1.247,.052,-.247);
  box(album,ivory,0,0,0,.944,.089,1.02,.009);
  box(album,blue,0,.046,0,.985,.021,1.048);
  face(album,sleeve,0,.058,0,.92,.966,true);
  cyl(tray,brass,.281,1.221,-.309,.265,.265,.043);
  cyl(tray,ivory,.281,1.388,-.309,.169,.138,.321);
  // Latte rosetta, poured from a broad base into a narrow stem.
  const crema=printed(192,192,(c,w,h)=>{
    const blend=c.createRadialGradient(106,84,5,96,96,96);
    for(const [f,v] of [[0,'#de9d58'],[.58,'#b46a35'],[.83,'#8b4b23'],[.94,'#e3aa6a'],[1,'#703a21']])blend.addColorStop(f,v);
    c.fillStyle=blend;c.fillRect(0,0,w,h);c.fillStyle='#fff1c9';
    for(let j=0;j<8;j++){
      const y=131-j*10,r=71-j*5;
      for(let d of [-1,1]){
        c.beginPath();c.moveTo(96,y+18);
        c.bezierCurveTo(96+d*r,y+8,96+d*r,y-30,96+d*r*.67,y-23);
        c.quadraticCurveTo(96+d*r*.34,y+4,96,y+5);c.fill();
      }
    }
    c.beginPath();c.moveTo(98,48);c.lineTo(90,137);c.lineTo(94,164);c.lineTo(101,135);c.fill();
    noise(c,w,h,2300);
  });
  crema.roughness=.22;
  const latte=new T.Mesh(new T.CircleGeometry(.153,32),crema);
  latte.rotation.x=-Math.PI/2;latte.rotation.z=2.86;latte.position.set(.281,1.553,-.309);tray.add(latte);
  const handle=new T.Mesh(new T.TorusGeometry(.082,.023,7,16),ivory);
  handle.position.set(.452,1.388,-.309);tray.add(handle);
  ball(tray,brass,1.062,1.416,.212,.181,.236,.181);
  cyl(tray,brass,1.062,1.636,.212,.07,.091,.13);
  for(let i=0;i<7;i++){
    const stem=group(tray,1.062,1.681,.212,i*2.392);
    const h=.264+rnd()*.44,r=.096+rnd()*.235;
    rod(stem,leaf,[0,0,0],[0,h,r],.011,5);
    for(let j=0;j<3;j++)ball(stem,i%2?wine:honey,(j-1)*.05,h+j*.017,r+rnd()*.065,.048,.05,.039);
  }
  const records=area('mix',-4.62,-.486,19.78);
  shadow(records,0,0,0,1.862,2.309,.84);
  box(records,rose,0,.205,0,1.08,.349,1.512,.012);
  for(let s of [-1,1]){
    box(records,maple,s*.53,.543,0,.067,1.05,1.523,.013);
    box(records,oak,0,.444,s*.735,1.011,.862,.073,.011);
  }
  for(let i=0;i<12;i++){
    const a=group(records,0,.906+.062*Math.sin(.84*i),-.581+i*.105);
    a.rotation.x=.208*Math.cos(i*.446);
    box(a,[wine,blue,ivory,leather,olive,iron][i%6],0,0,0,.93,.952,.067,.014);
    if(i===11||i===0){
      face(a,sleeve,0,0,i===11?.036:-.036,.925,.946).rotation.y=i===11?0:Math.PI;
    }
  }
  block(-5.2125,18.974,-4.0275,20.586);
  const side=area('mix',-12.36,-.486,19.86);
  cyl(side,maple,0,.55,0,.464,.456,1.092);
  const small=group(side,0,1.108,0);
  lamp(small,0,0,1.298,.411);
  block(-12.8615,19.3655,-11.8585,20.3545);
  const tall=area('mix',-4.56,-.486,18.45);
  lamp(tall,0,0,3.827,.59,true);
  block(-4.939,18.0425,-4.181,18.8575);
  plant(root,-12.28,-.486,18.42,1.477);
  block(-12.699,17.997,-11.861,18.843);
  // Walnut receiver with a luminous scale and a telescoping aerial.
  const radio=tag(group(tray,.225,1.204,.529,Math.PI+.048),'receiver');
  kit.receiver=radio;radio.userData.live=true;
  kit.grips=[];
  box(radio,rose,0,.321,0,1.02,.64,.405,.06);
  box(radio,brass,0,.326,.202,.97,.581,.027,.014);
  box(radio,iron,0,.326,.223,.943,.552,.024,.014);
  for(let i=0;i<12;i++)box(radio,oak,-.428+i*.037,.324,.247,.017,.472,.022,.005);
  box(radio,brass,.222,.457,.245,.391,.162,.024);
  box(radio,metal,.222,.457,.262,.376,.133,.012);
  for(let i=0;i<15;i++)box(radio,ivory,.054+.024*i,.489,.272,.006,i%3?.04:.066,.005);
  kit.dial=new T.MeshBasicMaterial({color:0x9d5527});
  const needle=box(radio,kit.dial,.081,.489,.278,.009,.058,.012);
  needle.name='Receiver pointer';needle.userData.live=true;
  for(const x of [.124,.326]){
    cyl(radio,brass,x,.213,.27,.078,.082,.069).rotation.x=Math.PI/2;
    cyl(radio,paper,x,.213,.307,.06,.062,.012).rotation.x=Math.PI/2;
    const dial=group(radio,x,.213,.315);kit.grips.push(dial);
    box(dial,metal,0,.032,0,.008,.044,.005);
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12;
      box(dial,brass,.064*Math.cos(a),.064*Math.sin(a),-.009,.006,.006,.018);
    }
  }
  const info=new T.Mesh(new T.PlaneGeometry(.362,.057),new T.MeshBasicMaterial({map:canvasMap(600,100,(c,w,h)=>{
    c.fillStyle='#492719';c.fillRect(0,0,w,h);c.font='600 47px monospace';c.fillStyle='#ffd995';c.textAlign='center';[89,95,99,106].forEach((n,i)=>c.fillText(n,66+i*155,66));
  })}));
  info.position.set(.222,.427,.269);radio.add(info);
  const caption=new T.Mesh(new T.PlaneGeometry(.39,.048),new T.MeshBasicMaterial({map:canvasMap(480,60,(c,w,h)=>{
    c.fillStyle='#31241d';c.fillRect(0,0,w,h);c.font='32px monospace';c.fillStyle='#ffedc8';c.textAlign='center';c.fillText('VOL',119,44);c.fillText('FM',368,44);
  })}));
  caption.position.set(.222,.091,.241);radio.add(caption);
  rod(radio,brass,[-.34,.609,-.146],[.19,1.079,-.146],.012);
  rod(radio,ivory,[.18,1.075,-.146],[.51,1.369,-.146],.007);
  ball(radio,brass,.51,1.369,-.146,.025);
  const chest=tag(group(root,-10.65,1.08,1.737,-.37),'archiveChest');
  box(chest,rose,0,.437,0,.714,.858,1.117,.021);
  box(chest,maple,0,.884,0,.764,.091,1.151,.029);
  chest.userData.live=true;kit.chest=chest;
  box(chest,blue,0,.964,0,.661,.092,.857,.023);
  for(let j of [-1,1]){
    box(chest,blue,0,1.1,.399*j,.661,.31,.057,.018);
    box(chest,blue,.303*j,1.1,0,.053,.31,.789,.018);
  }
  for(let j=0;j<4;j++)box(chest,j%2?paper:ivory,0,1.027+.021*j,-.12,.51,.016,.35).rotation.y=.045*j;
  for(const x of [-.208,.208])box(chest,brass,x,1.102,0,.032,.346,.87,.008);
  const hinge=group(chest,0,1.261,-.427);
  kit.hinge=hinge;box(hinge,oak,0,.049,.427,.668,.094,.87,.018);
  box(hinge,rose,0,-.016,.427,.55,.033,.747,.014);
  for(let x of [-.208,.208])box(hinge,brass,x,.095,.427,.033,.011,.85);
  kit.seal=new T.MeshBasicMaterial({color:0xc07451});
  box(hinge,kit.seal,0,-.031,.868,.133,.185,.021,.008);
  const envelope=group(chest,0,1.161,.147);
  kit.envelope=envelope;
  box(envelope,ivory,0,0,0,.474,.021,.331,.004);
  for(const s of [-1,1])rod(envelope,brass,[0,.013,.05],[s*.23,.013,-.16],.006);
  cyl(envelope,wine,0,.022,.045,.042,.051,.026);
  block(-11.047,1.103,-10.26,2.38);
  kit.fabrics=[moss,sage,leather,hide];
  return {seat:chair,couch:sofa,tea:tray,discs:records,low:side,tall};
}
