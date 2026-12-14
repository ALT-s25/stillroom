
'use strict';
const Mixer=(()=>{
 const mixes=[
   {title:'雨夜编程',place:1,light:65,weather:1,vol:.28,song:3,on:true,ambient:.56,sea:0,fire:.19},
   {title:'湖畔午读',place:2,light:90,weather:3,vol:.27,song:1,on:true,ambient:.48,sea:.42,fire:0},
   {title:'壁炉小憩',place:3,light:58,weather:2,vol:.23,song:2,on:false,ambient:.21,sea:0,fire:.85}
 ];
 const saved=()=>read('mixes',[]);
 const pct=n=>Math.round(n*100);
 function apply(m){
   place=m.place;light=m.light;weather=m.weather;paintClimate();
   Radio.setVol(m.vol);Radio.setAmb(m.ambient,weather);Radio.layers(m.sea,m.fire);
   Radio.play(m.on,m.song);dismiss();toast('已切换到「'+m.title+'」');
 }
 function save(){
   modal('保存氛围',`<form id="saveMix"><label>名字<input maxlength="20" required autocomplete="off" value="${esc(scenes[place][1]+' · '+(Radio.on?Radio.tracks[Radio.index].name:'环境声'))}"></label>
   <p class="muted">保存窗景、天气、亮度与声音设置。${Radio.index===4?'本地音乐只在当前会话使用，收藏中仅保留环境声。':''}</p>
   <div class="modalEnd"><button type="button" data-act="mix">返回</button><button class="wide">保存</button></div></form>`,'saveMix');
   const f=$('saveMix');f.querySelector('input').select();
   f.onsubmit=e=>{
    e.preventDefault();const title=f.querySelector('input').value.trim();
    if(!title)return;
    const entry={title,place,weather,light,vol:Radio.vol,song:Radio.index===4?0:Radio.index,on:Radio.on&&Radio.index!==4,ambient:Radio.atmosphere,sea:Radio.shore,fire:Radio.hearth};
    if(!write('mixes',[entry,...saved()])){dismiss();toast('浏览器未能保存氛围');return}
    show('saved');
   };
 }
 function range(id,ico,title,n){
   return `<label class="mixRange">${icon(ico)}<span>${title}</span><input type="range" id="${id}" min="0" max="100" value="${pct(n)}"><output>${pct(n)}%</output></label>`;
 }
 function show(page='channels'){
   const list=saved();
   const song=Radio.tracks[Radio.index];
   const rows=Radio.tracks.map((t,i)=>`<button data-song="${i}" class="listItem trackItem ${Radio.index===i?'selected':''}">${icon(Radio.on&&Radio.index===i?'pause':'play')}<span>${esc(t.name)}</span><small>${['Lo-fi','Acoustic','Ambient','Jazz','本地文件'][i]}</small></button>`).join('');
   const templates=mixes.map((m,i)=>`<button data-pick="${i}"><img src="room/sky/${scenes[m.place][0]}.png" alt=""><strong>${m.title}</strong></button>`).join('');
   modal('声音与氛围',`
    <div class="jukebox">
      <div class="sleeve"><img src="room/sky/${scenes[place][0]}.png" alt=""><i></i></div>
      <div><strong>${esc(song.name)}</strong><span>${scenes[place][1]}　/　${Radio.on?'播放中':'已暂停'}</span></div>
      <button data-skip="-1" aria-label="上一曲">${icon('prev')}</button>
      <button class="listenBig" data-song="${Radio.index}" aria-label="${Radio.on?'暂停':'播放'}">${icon(Radio.on?'pause':'play')}</button>
      <button data-skip="1" aria-label="下一曲">${icon('next')}</button>
    </div>
    <div class="tabsMix">${[['channels','混音'],['songs','唱片'],['saved','我的氛围']].map(([k,t])=>`<button data-page="${k}" class="${page===k?'selected':''}">${t}</button>`).join('')}</div>
    ${page==='channels'?`<div class="mixPresets">${templates}</div>${range('volume','wave','唱片',Radio.vol)}${range('nature',climates[weather][0],['晚风','细雨','寒风','鸟鸣'][weather],Radio.atmosphere)}${range('sea','sea','海浪',Radio.shore)}${range('fire','fire','壁炉',Radio.hearth)}`:page==='songs'?`${rows}<button class="listItem" data-act="local">${icon('file')}从设备选择音乐</button>`:
     list.length?`<div class="myMixes">${list.map((m,i)=>`<div class="deskRow"><button data-favorite="${i}" class="listItem"><img src="room/sky/${scenes[m.place][0]}.png" alt=""><span><strong>${esc(m.title)}</strong><small>${scenes[m.place][1]} · ${m.on?Radio.tracks[m.song].name:'环境声'}</small></span>${icon('play')}</button><button class="plain" aria-label="移除收藏" data-forget="${i}">${icon('close')}</button></div>`).join('')}</div>`:`<p class="muted">调好光线和声音后，点下方的「保存氛围」。</p>`}
    <div class="modalEnd"><button data-act="mute">全部静音</button><button class="wide" id="newMix">${icon('pin')}保存氛围</button></div>`,'mixer');
   for(const btn of all('.tabsMix button'))btn.onclick=()=>show(btn.dataset.page);
   const update=()=>{
    Radio.setVol(+$('volume').value/100);Radio.setAmb(+$('nature').value/100,weather);Radio.layers(+$('sea').value/100,+$('fire').value/100);updateRadio()
   };
   for(const el of all('.mixRange input'))el.oninput=()=>{el.nextElementSibling.value=el.value+'%';update()};
   for(const el of all('[data-skip]'))el.onclick=()=>{Radio.play(true,(Radio.index+Number(el.dataset.skip)+Radio.tracks.length)%Radio.tracks.length);show(page)};
   for(const el of all('[data-pick]'))el.onclick=()=>apply(mixes[+el.dataset.pick]);
   for(const el of all('[data-favorite]'))el.onclick=()=>apply(list[+el.dataset.favorite]);
   for(const el of all('[data-forget]'))el.onclick=()=>{
    if(el.dataset.armed){list.splice(+el.dataset.forget,1);write('mixes',list);show(page);return}
    el.dataset.armed=1;el.textContent='移除';el.style.color='#ffa58a';
   };
   $('newMix').onclick=save;
 }
 return {show,track(i){const page=document.querySelector('.tabsMix .selected')?.dataset.page||'songs';Radio.play(i!==Radio.index||!Radio.on,i);show(page)},mute(){Radio.setAmb(0,weather);Radio.layers(0,0);Radio.play(false);show()}};
})();

