'use strict';
window.Dial=(()=>{
  // The FM scale selects the four built-in scores. Nothing leaves the device.
  const stations=[89.3,94.7,99.5,105.9],names=['Lo-fi','Acoustic','Ambient','Jazz'];
  const nearest=f=>stations.reduce((a,x,i)=>Math.abs(f-x)<Math.abs(f-stations[a])?i:a,0);
  let deadline=0,timer=0,previous=.5,selected=0;
  function checkTime(){
    if(!deadline||Date.now()<deadline)return;
    deadline=0;Radio.play(false);
    if($('panel').open&&$('panel').dataset.page==='mixer')Mixer.show();
    toast('深夜电台已定时关机');
  }
  document.addEventListener('visibilitychange',checkTime);
  function sleep(minutes){
    clearTimeout(timer);
    deadline=minutes?Date.now()+minutes*60000:0;
    if(minutes)timer=setTimeout(checkTime,minutes*60000);
  }
  function scale(){
    let marks='';
    for(let i=0;i<=100;i++){
      const label=i%10===0,x=i*5,y=label?19:i%5?7:13;
      marks+='<path d="M'+x+' 0v'+y+'"/>';
      if(label)marks+='<text x="'+x+'" y="35">'+(88+i/5)+'</text>';
    }
    return '<svg viewBox="-12 0 524 40" aria-hidden="true">'+marks+'</svg>';
  }
  function open(){
    modal('深夜电台',`
      <div id="receiver">
        <div class="fmPlate"><b>STILLROOM</b><span>FM　/　AUX</span><i>SR – 04</i></div>
        <div class="fmGlass">
          <div class="fmTop">
            <div class="fmReadout"><div><strong id="fmNumber"></strong><small id="fmUnits"></small></div>
              <span id="fmSong"></span></div>
            <div class="fmScope"><small id="fmStatus"></small><canvas id="fmWave" width="460" height="102" aria-label="实时音频波形"></canvas></div>
          </div>
          <div id="fmBand">${scale()}<i id="fmNeedle"></i></div>
        </div>
        <div class="fmConsole">
          <div class="fmLeft">
            <div class="fmKeys">${stations.map((f,i)=>`<button data-frequency="${i}" title="${Radio.tracks[i].name}" aria-label="${f} ${Radio.tracks[i].name}"><b>${f}</b><span>${names[i]}</span></button>`).join('')}</div>
            <div class="fmBottom">
              <button id="fmPower"></button>
              <button id="fmMute"></button>
              <input aria-label="电台音量" id="fmVol" type="range" min="0" max="100">
              <output id="fmLevel"></output>
            </div>
          </div>
          <div class="fmTuning">
            <div id="fmKnob" role="slider" aria-label="调频，使用方向键切换频道" tabindex="0" aria-valuemin="88" aria-valuemax="108"><i></i></div>
            <small>拖动调频</small>
          </div>
        </div>
      </div>
      <div class="fmOptions">
        <button id="fmAux">${icon('file')}本地音乐</button>
        <button id="fmMix" data-act="mix">${icon('wave')}混音</button>
        <label>${icon('timer')}<select id="fmSleep" aria-label="定时关机">
          <option value="0">定时关机</option>${[10,20,30,45,60,90].map(t=>'<option value="'+t+'">'+t+' 分钟</option>').join('')}
        </select></label>
        <input id="fmFile" type="file" accept="audio/*" hidden>
      </div>
      <div class="fmHelp"><span id="fmHelp"></span><button id="fmCancel"></button></div>
    `,'station');
    const el=$('receiver'),knob=$('fmKnob'),band=$('fmBand'),canvas=$('fmWave'),pen=canvas.getContext('2d');
    const wave=new Float32Array(1024);
    let dragging=false,stamp='',last=-100,current;
    function paint(f){
      current=clamp(f,88,108);
      const pct=(current-88)/20;
      $('fmNeedle').style.left=((12+500*pct)/524*100)+'%';
      knob.style.setProperty('--angle',(pct*278-139)+'deg');
      knob.setAttribute('aria-valuenow',current.toFixed(1));
      $('fmNumber').textContent=Radio.index===4?'AUX':current.toFixed(1);
    }
    function sync(){
      const i=Radio.index,aux=i===4,vol=Math.round(100*Radio.vol),on=Radio.on;
      if(!aux)selected=i;
      el.classList.toggle('isPlaying',on);el.classList.toggle('isAux',aux);
      $('fmSong').textContent=Radio.tracks[i].name;
      $('fmUnits').textContent=aux?'LOCAL':'MHz';
      $('fmStatus').textContent=on?(vol?'●　STEREO':'MUTE'):'STANDBY';
      $('fmPower').innerHTML=icon(on?'pause':'play')+(on?'暂停':'播放');
      $('fmMute').innerHTML=icon(vol?'wave':'close');
      $('fmMute').setAttribute('aria-label',vol?'静音':'取消静音');
      $('fmVol').value=vol;$('fmLevel').textContent=vol+'%';
      $('fmHelp').textContent=aux?'文件仅在本次打开页面期间使用。':'四个频道均在本地实时合成。';
      $('fmAux').textContent=aux?'更换音乐':'本地音乐';
      if(!$('fmSleep').value||!deadline)$('fmSleep').value='0';
      $('fmCancel').hidden=!deadline;
      if(deadline)$('fmCancel').textContent=Math.ceil((deadline-Date.now())/60000)+' 分钟后关机 · 取消';
      all('[data-frequency]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.frequency===i));
      if(!dragging)paint(stations[selected]);
    }
    function choose(i){
      if(i!==Radio.index)Radio.play(Radio.on,i);
      Radio.tune();sync();
    }
    function bindDrag(target){
      target.onpointerdown=e=>{
        if(e.button!==0||dragging)return;
        const rect=target.getBoundingClientRect(),initial=current;
        dragging=true;target.setPointerCapture(e.pointerId);
        function drag(p){
          const f=target===band?88+20*((p.clientX-rect.left)/rect.width*524-12)/500:
            initial+((p.clientX-e.clientX)-(p.clientY-e.clientY))*.103;
          const i=nearest(f);
          if(i!==Radio.index)choose(i);
          paint(f);Radio.tune(current-stations[i]);
        }
        target.onpointermove=drag;
        target.onlostpointercapture=()=>{
          dragging=false;target.onpointermove=null;choose(nearest(current));
        };
        if(target===band)drag(e);
      };
    }
    bindDrag(knob);bindDrag(band);
    knob.onkeydown=e=>{
      const step={ArrowUp:1,ArrowRight:1,ArrowLeft:-1,ArrowDown:-1,Home:-4,End:4}[e.key];
      if(step){e.preventDefault();choose(clamp(selected+step,0,3))}
    };
    all('[data-frequency]').forEach(b=>b.onclick=()=>choose(+b.dataset.frequency));
    $('fmPower').onclick=()=>{Radio.play(!Radio.on);sync()};
    $('fmVol').oninput=e=>{Radio.setVol(+e.target.value/100);sync()};
    $('fmMute').onclick=()=>{if(Radio.vol)previous=Radio.vol;Radio.setVol(Radio.vol?0:previous);sync()};
    $('fmAux').onclick=()=>{if(Radio.tracks[4]&&Radio.index!==4)choose(4);else $('fmFile').click()};
    $('fmFile').onchange=e=>{
      const file=e.target.files[0];e.target.value='';
      if(file){Radio.upload(file,Radio.on);sync()}
    };
    $('fmCancel').onclick=()=>{sleep(0);sync()};
    $('fmSleep').onchange=e=>{sleep(+e.target.value);sync()};
    function render(ms){
      if(!el.isConnected||!$('panel').open){if(dragging)Radio.tune();return}
      requestAnimationFrame(render);
      if(ms-last<(Radio.on?40:250))return;
      last=ms;
      const key=[Radio.index,Radio.on,Radio.vol,Math.ceil((deadline-Date.now())/60000)].join('-');
      if(stamp!==key){stamp=key;sync()}
      Radio.waveform(wave);
      pen.clearRect(0,0,460,102);
      pen.strokeStyle=Radio.on?'#ffcd7d':'#916437';pen.lineWidth=2;
      pen.beginPath();
      for(let x=0;x<460;x++)pen.lineTo(x,51-47*Math.tanh(wave[x*2]*8));
      pen.stroke();
    }
    sync();requestAnimationFrame(render);
  }
  actions.radio=open;
  return {get station(){return Radio.on?Radio.index:-1}};
})();
