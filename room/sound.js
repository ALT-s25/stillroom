
'use strict';
const Radio=(()=>{
  const tracks=[
    {name:'末班电车', bpm:74, chords:[[41,53,57,60,64,67],[40,52,55,59,62,67],[38,50,53,57,60,64],[43,53,57,60,62,67]],
      notes:[76,null,79,81,null,79,76,null,74,76,null,null,71,72,74,null,69,null,72,74,76,null,72,null,74,null,69,67,null,69,null,null]},
    {name:'风吹过湖面',bpm:90,chords:[[38,50,54,57,61,64],[42,52,57,61,64,68],[43,54,59,62,66,69],[45,55,59,62,64,69]],
      notes:[81,null,null,78,76,74,null,null,73,null,76,78,null,73,null,74,71,74,null,78,null,81,null,78,76,null,71,69,null,null,73,null]},
    {name:'极光来信',bpm:60,chords:[[35,47,54,57,62,66],[31,47,50,54,57,62],[38,50,54,57,61,64],[33,45,52,55,59,64]],
      notes:[78,null,null,81,null,78,null,null,74,null,71,null,null,null,76,null,78,null,74,null,null,69,null,null,71,null,null,null,69,71,null,null]},
    {name:'夜行列车 03',bpm:84,chords:[[34,46,53,57,62,65],[36,48,55,58,62,67],[33,45,52,55,60,64],[38,50,53,57,60,65]],
      notes:[72,74,null,77,null,null,81,79,77,null,74,null,70,67,null,null,76,72,null,null,69,67,null,null,65,null,69,72,74,null,null,null]}
  ];
  let sea,fire,shore=0,hearth=0;
  let bus,scope,filter,fuzz,player,input,echo,request=0;
  let ctx,music,amb,send,noise,gust,rattle,active=false,number=0,beatAt=0,beat=0,loop,weather=0,atmos=0,vol=.5,local,loaded;
  const amp=(to,v=1)=>{const n=ctx.createGain();n.gain.value=v;n.connect(to);return n};
  function unlock(){
    if(!ctx){
      ctx=new AudioContext();
      const master=ctx.createDynamicsCompressor();master.threshold.value=-14;master.ratio.value=4;master.connect(ctx.destination);
      amb=amp(master,0);
      scope=ctx.createAnalyser();scope.fftSize=1024;scope.connect(master);
      bus=amp(scope,0);
      filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=16500;filter.Q.value=-3;filter.connect(bus);
      player=amp(bus,1);
      noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
      const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      const bed=ctx.createBufferSource();bed.buffer=noise;bed.loop=true;
      const hiss=ctx.createBiquadFilter();hiss.type='bandpass';hiss.frequency.value=2600;hiss.Q.value=.75;
      fuzz=amp(bus,0);bed.connect(hiss);hiss.connect(fuzz);
      gust=ctx.createBiquadFilter();gust.type='lowpass';gust.Q.value=-4;bed.connect(gust);gust.connect(amb);
      const lfo=ctx.createOscillator();lfo.frequency.value=.12;lfo.connect(amp(gust.frequency,75));lfo.start();
      bed.start();
      // Surf swells slowly. The hearth mixes a low rumble with short filtered noise impulses.
      const wash=ctx.createBiquadFilter();wash.type='lowpass';wash.frequency.value=1150;wash.Q.value=-2;
      const swell=ctx.createOscillator();swell.frequency.value=.095;
      const surf=amp(wash,.55);swell.connect(amp(surf.gain,.34));swell.start();
      sea=amp(master,0);wash.connect(sea);bed.connect(surf);
      const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=240;low.Q.value=0;
      fire=amp(master,0);bed.connect(low);low.connect(fire);
      setInterval(()=>{
        if(!hearth||ctx.state!=='running'||Math.random()>.56)return;
        const t=ctx.currentTime+.018,d=.014+Math.random()**3*.14;
        const click=ctx.createBufferSource(),crackle=ctx.createBiquadFilter();click.buffer=noise;
        crackle.type='bandpass';crackle.frequency.value=470+Math.random()**2*3800;crackle.Q.value=1.5;
        const g=amp(fire,.0001);click.connect(crackle);crackle.connect(g);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12+Math.random()*.47,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+d);
        click.start(t,Math.random()*4,d+.005);click.onended=()=>{click.disconnect();g.disconnect();crackle.disconnect()};
      },107);
      rattle=setInterval(()=>{if(!atmos)return;const t=ctx.currentTime;
        if(weather===1){for(let j=0;j<4;j++)note(amb,t+j*.052,780+Math.random()*2700,.008+Math.random()*.02,.026,.001,'sine',.43)}
        else if(weather===3&&Math.random()<.03){note(amb,t,1960,.12,.16,.025,'sine',1.48);note(amb,t+.18,2480,.10,.16,.016,'sine',.82)}
      },220);
    }
    if(ctx.state==='suspended')ctx.resume();
  }
  function note(dest,t,hz,strength,duration,attack=.015,wave='sine',bend=1){
    const o=ctx.createOscillator(),g=amp(dest,.0001);o.type=wave;o.frequency.setValueAtTime(hz,t);
    if(bend!==1)o.frequency.exponentialRampToValueAtTime(hz*bend,t+duration*.67);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(strength,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);o.start(t);o.stop(t+duration+.02);o.onended=()=>{o.disconnect();g.disconnect()};
  }
  const hz=n=>440*2**((n-69)/12);
  // Give each tuning its own delay loop. Anything the sequencer already
  // scheduled fades with the old channel, including its echoes.
  function release(){
    if(!music)return;
    const old=music,feedback=echo;
    old.gain.setTargetAtTime(0,ctx.currentTime,.017);
    setTimeout(()=>{feedback.disconnect();old.disconnect()},155);
    music=send=echo=null;
  }
  function channel(){
    const delay=ctx.createDelay(),i=number;
    music=amp(filter,1);
    delay.delayTime.value=60/tracks[i].bpm*[.50,.375,.75,.66][i];
    send=amp(delay,[.19,.117,.35,.135][i]);delay.connect(music);
    echo=amp(delay,[.16,.19,.32,.14][i]);delay.connect(echo);
  }
  function key(t,k,v,d){
    if(number===1){
      note(music,t,hz(k),v*.81,d*.76,.004,'triangle');note(send,t,hz(k)*1.003,v,d,.005);
      note(music,t,hz(k)*2,v*.31,d*.25,.005);return;
    }
    if(number===2){
      note(music,t,hz(k),v*.74,d*1.41,.25);note(send,t,hz(k)*.997,v,d*1.13,.185);
      note(music,t,hz(k)*2.002,v*.12,d*.83,.072);return;
    }
    if(number===3){
      note(music,t,hz(k),v,d,.007);note(send,t,hz(k)*1.001,v,d,.01);
      note(music,t,hz(k)*3.006,v*.24,d*.19,.007);return;
    }
    note(music,t,hz(k),v,d,.018);note(send,t,hz(k)*1.001,v,d,.027);
    note(music,t,hz(k)*2.005,v*.22,d*.42,.012);note(music,t,hz(k)*3.01,v*.062,d*.24,.006);
  }
  function hat(t,s,d,f){
    const buf=ctx.createBufferSource();buf.buffer=noise;const h=ctx.createBiquadFilter();h.type='highpass';h.frequency.value=f;
    let envelope=amp(music,.0001);envelope.gain.setValueAtTime(s,t);envelope.gain.exponentialRampToValueAtTime(.0001,t+d);
    buf.connect(h);h.connect(envelope);buf.start(t,Math.random()*3,d);buf.onended=()=>{buf.disconnect();h.disconnect();envelope.disconnect()};
  }
  function tick(){
    const tr=tracks[number];if(!tr||!active)return;
    beatAt=Math.max(beatAt,ctx.currentTime);
    while(beatAt<ctx.currentTime+.16){
      const b=beat%8,bar=Math.floor(beat/8)%4,chord=tr.chords[bar],q=60/tr.bpm/2,t=beatAt+(b%2?[.037,.012,0,.088][number]:0);
      if(!b){chord.forEach((n,i)=>key(t+i*[.029,.015,.068,.011][number],n,i===0?.128:.046,i===0?q*7:q*10))}
      if(number===1&&b%2)key(t,chord[[2,4,3,5][(b-1)/2]],.047,q*4);
      if(number===3&&(b===2||b===7))key(t,chord[1]+(b===2?0:2),.052,q*2);
      if(b===5)key(t,chord[0]+7,.073,q*3);
      const mel=tr.notes[beat%32];
      if(beat%96>=64){
        if(b%2===0)key(t+.02,chord[2+((b/2+bar)%4)]+12,.052,q*4.8);
      }else if(mel&&beat%64<56)key(t+.014,mel,.074,q*3.7);
      if(number!==2){
        if(b===0||b===5)note(music,t,119,.20,.25,.004,'sine',.31);
        if(b===2||b===6){hat(t,.051,.16,1650);note(music,t,207,.053,.11,.001,'sine',.81)}
        hat(t,b%2?.045:.02,number===3?.18:.077,number===3?4650:7600);
      }
      beatAt+=q;beat++;
    }
  }
  function setAmb(v,type){
    atmos=v;weather=type;if(!v&&!ctx)return;unlock();
    gust.frequency.setTargetAtTime([360,2550,490,840][type],ctx.currentTime,.25);
    amb.gain.setTargetAtTime(v*[.26,.23,.26,.22][type],ctx.currentTime,.12)
  }
  function layers(s,h){
    shore=s;hearth=h;
    if(!s&&!h&&!ctx)return;
    unlock();sea.gain.setTargetAtTime(.35*s,ctx.currentTime,.11);fire.gain.setTargetAtTime(.36*h,ctx.currentTime,.1);
  }
  function setVol(v){
    vol=Math.max(0,Math.min(1,Number(v)||0));
    if(local&&!input)local.volume=vol;
    if(ctx)bus.gain.setTargetAtTime(active?vol:0,ctx.currentTime,.021)
  }
  function tune(distance=0){
    if(!ctx)return;
    const off=number===4||!active?0:Math.min(1,Math.abs(distance));
    filter.frequency.setTargetAtTime(([3250,9300,5300,7000][number]||16000)**(1-off)*330**off,ctx.currentTime,.024);
    fuzz.gain.setTargetAtTime(off*.04,ctx.currentTime,.017);
  }
  function play(on,index=number){
    if(!tracks[index])return;
    const session=++request;
    const changed=number!==index;number=index;
    active=on;clearInterval(loop);release();if(local)local.pause();
    if(on)unlock();
    if(on&&number===4&&!input){
      try{input=ctx.createMediaElementSource(local);input.connect(player);local.volume=1}catch{input=null}
    }
    setVol(vol);tune();
    if(on&&number===4){local.play().catch(()=>{
      if(session!==request)return;
      play(false);toast('此音频无法播放，请换一个本地文件')
    })}
    else if(on){if(changed)beat=0;channel();beatAt=ctx.currentTime+.035;tick();loop=setInterval(tick,90)}
    updateRadio()
  }
  function upload(file,on=true){
    if(local)local.pause();
    if(input){input.disconnect();input=null}
    if(loaded)URL.revokeObjectURL(loaded);
    loaded=URL.createObjectURL(file);local=new Audio(loaded);local.loop=true;
    tracks[4]={name:file.name.replace(/\.[^.]+$/,'')||'本地音乐'};play(on,4)
  }
  function waveform(samples){
    if(active&&scope)scope.getFloatTimeDomainData(samples);
    else samples.fill(0);
  }
  return {tracks,play,upload,unlock,setVol,setAmb,layers,tune,waveform,get shore(){return shore},get hearth(){return hearth},get on(){return active},get index(){return number},get vol(){return vol},get atmosphere(){return atmos},
    chime(){unlock();[72,76,79,84].forEach((p,i)=>note(ctx.destination,ctx.currentTime+i*.19,hz(p),.073,1.9))},
    purr(){unlock();const t=ctx.currentTime;for(let i=0;i<45;i++)note(ctx.destination,t+i*.039,88+12*Math.cos(i/9),.042,.066,.014,'triangle',.8)}
  };
})();

