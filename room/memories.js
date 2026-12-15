window.MemoryHouse=(()=>{
 const titles={room:'公寓',lab:'机房实验',code:'代码',note:'笔记',photo:'照片',read:'论文',practice:'代码练习',focus:'专注',project:'项目',life:'生活',design:'布置'};
 const glyphs={room:'memories',lab:'server',code:'code',note:'note',photo:'camera',read:'paper',practice:'keyboard',focus:'timer',project:'stars',life:'cup',design:'desk'};
 const day=stamp=>{const d=new Date(stamp);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 const nowDay=()=>day(Date.now());
 const stamp=d=>new Date(d+'T12:00:00').getTime();
 const nice=d=>new Date(stamp(d)).toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'});
 const ts=t=>new Date(t).toTimeString().slice(0,5);
 const label=(v,n=200)=>String(v||'').slice(0,n);
 const panel=$('panel'),prefs={enabled:true,versions:false,...read('memorySettings',{})};
 let promise,session=[],unavailable=false,selected=nowDay(),query='',allDays=[],displayed=[],sequence=0,active=false,returnTo,previewLens;
 let lastRoom,recent=[],summary='';
 const toId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11);
 function db(){
   if(!promise)promise=new Promise((resolve,reject)=>{
     const req=indexedDB.open('stillroom-chronicle',1);
     req.onupgradeneeded=()=>req.result.createObjectStore('events',{keyPath:'uid'});
     req.onsuccess=()=>{const d=req.result;d.onversionchange=()=>{d.close();promise=null};resolve(d)};
     req.onerror=req.onblocked=()=>reject(Error('memory'));
   });return promise;
 }
 async function run(method,value){
   try{
    const store=await db();
    const result=await new Promise((resolve,reject)=>{
     const tx=store.transaction('events',['getAll','get'].includes(method)?'readonly':'readwrite');
     const target=tx.objectStore('events');
     const req=method==='bulk'?value.map(row=>target.put(row)):target[method](...(value===undefined?[]:[value]));
     tx.oncomplete=()=>resolve(['getAll','get'].includes(method)?req.result:true);tx.onabort=tx.onerror=()=>reject(tx.error);
    });
    if(method==='getAll'&&session.length)return [...new Map(result.concat(session).map(row=>[row.uid,row])).values()];
    if(method==='get')return session.find(r=>r.uid===value)||result;
    if(method==='clear')session=[];
    if(method==='delete')session=session.filter(row=>row.uid!==value);
    if(method==='bulk'||method==='put'){
      const ids=new Set((method==='bulk'?value:[value]).map(r=>r.uid));
      session=session.filter(row=>!ids.has(row.uid));
    }
    return result;
   }catch{
     unavailable=true;
     if(method==='getAll')return session.slice();
     if(method==='get')return session.find(r=>r.uid===value);
     if(method==='delete')session=session.filter(row=>row.uid!==value);
     else if(method==='clear')session=[];
     else for(const row of method==='bulk'?value:[value])session=[...session.filter(item=>item.uid!==row.uid),row];
     return false;
   }
 }
 const order=(a,b)=>b.at-a.at;
 function pinboard(list){
   recent=list.slice().sort(order).slice(0,5);summary=recent.map(row=>row.uid+row.at).join();
 }
 const ready=run('getAll').then(list=>{pinboard(list);});
 function state(){
   if(active)return lastRoom;
   let rec=window.studioLens?.()?.snapshot();
   if(rec)lastRoom=rec;
   return rec||lastRoom;
 }
 function log(type,title,meta={},options={}){
   if(!Object.hasOwn(titles,type)||active||!prefs.enabled&&!options.manual)return Promise.resolve();
   const at=options.at||Date.now(),d=day(at);
   const data={};
   for(const key of ['id','boardId','itemId','detail','page','doc','seconds','floor'])if(meta[key]!=null)data[key]=String(meta[key]).slice(0,220);
   if(meta.report)data.report=label(meta.report,120000);
   if(meta.text&&(prefs.versions||options.manual))data.text=label(meta.text,150000);
   const key=['code','note'].includes(type)?type+':'+data.boardId+':'+data.itemId:type==='read'?'read:'+data.doc:type==='lab'?'lab:'+data.id:type==='design'?'design':null;
   const uid=options.uid||((key&&!options.manual)?d+':'+key+(['code','note'].includes(type)&&prefs.versions?':'+Math.floor(at/300000):''):toId());
   const row={uid,day:d,at,type,title:label(title||titles[type],128),data,room:options.room||state(),image:options.image};
   pinboard([...recent.filter(r=>r.uid!==uid),row]);
   return run('put',row).then(saved=>{if(!saved&&options.manual)toast('浏览器存储受限，这条记录仅在本次打开时可用。');return row});
 }
 async function hydrate(){
   await ready;
   const entries=await run('getAll');
   pinboard(entries);
   const existing=new Set(entries.map(r=>r.uid));
   for(const r of read('rounds',[])){
    if(!r?.at||!Number.isFinite(r.at)||existing.has('focus-'+r.at))continue;
    entries.push({type:'focus',uid:'focus-'+r.at,at:r.at,day:day(r.at),title:r.goal||'专注时段',source:true,data:{seconds:String(r.seconds),detail:Math.round(r.seconds/60)+' 分钟'}});
   }
   for(const project of window.Collection?.projects||[]){
    const days=new Map();
    for(const date of project.dates)days.set(date,1+(days.get(date)||0));
    for(const [date,n] of days)entries.push({uid:project.id+'-'+date,type:'project',title:project.title,source:true,at:stamp(date),day:date,data:{id:project.id,detail:project.id+' · '+n+' 次提交 · UTC'}});
   }
   displayed=entries.sort(order);
   allDays=[...new Set([nowDay(),...entries.map(row=>row.day)])].sort().reverse();
 }
 const isOpen=()=>panel.open&&panel.dataset.page==='memory';
 function render(){
    const group=displayed.filter(r=>r.day===selected);
    const prev=allDays.find(d=>d<selected),next=allDays.slice().reverse().find(d=>d>selected);
    const cover=group.find(r=>r.image)||group.find(r=>r.room);
    const index=cover?.room?.state?.place??place;
    const bg=cover?.image||'room/sky/'+scenes[index][0]+'.png';
    const minutes=Math.round(group.filter(e=>e.type==='focus').reduce((v,e)=>v+Number(e.data.seconds||0),0)/60);
    const floor=Building.record(cover?.room?.view?.floor||1);
    const lastWork=displayed.find(e=>['note','code','read','lab'].includes(e.type));
    modal('记忆建筑',`<div class="memLayout">
     <div class="memCover">
      <img src="${esc(bg)}" alt=""><div class="memVeil"></div>
      <div class="memMast"><span>${cover?.room?floor[1]+'　/　'+floor[2]:'STILLROOM'}</span><small>${selected.slice(0,4)}</small></div>
      <div class="memDate">${nice(selected)}<small>${group.length} 条记录${minutes?'　·　专注 '+minutes+' 分钟':''}</small></div>
      ${cover?.room?`<button id="memRecall">${icon('memories')}回到这一刻 ${ts(cover.at)}</button>`:`<div class="memCaption">${cover?'这一天有活动记录，尚无房间快照。':'还没有记录。可以在房间里留下一帧。'}</div>`}
     </div>
     <section class="memRight">
       <div class="memNav"><button id="memPrev" aria-label="上个有记录的日期" ${prev?'':'disabled'}>${icon('back')}</button><button id="memChoose" title="浏览所有日期">${selected.replaceAll('-',' / ')} ${icon('down')}</button><button id="memNext" aria-label="下个有记录的日期" ${next?'':'disabled'}>${icon('run')}</button><button id="memToday" ${selected===nowDay()?'disabled':''}>今天</button></div>
       <div id="memList"></div>
       <div class="memBottom"><button id="memNew">${icon('camera')}留下此刻</button><button id="memWall">记忆墙</button><button id="memConfig">存储与备份</button></div>
     </section>
    </div>${lastWork?`<button class="memResume" id="memLast">${icon(glyphs[lastWork.type])}<span>继续上次的工作</span><b>${esc(lastWork.title)}</b>${icon('run')}</button>`:''}
     <div class="memFoot">${unavailable?'存储受限，记录仅本次有效。':prefs.enabled?'自动记录已开启 · 仅保存在本浏览器':'自动记录已暂停'}${prefs.versions?'　·　保留文本版本':''}　 /　 按 J 打开</div>`,'memory');
    const list=$('memList');
    list.innerHTML=group.map((r,i)=>`<button data-mrow="${i}"><span>${icon(glyphs[r.type])}</span><span><b>${esc(r.title)}</b><small>${esc(titles[r.type])}${r.data.detail?'　'+esc(r.data.detail):''}</small></span><time>${r.type==='project'?'GitHub':ts(r.at)}</time></button>`).join('')||'<div class="memEmpty">今天留给你来写。<small>打开放过实验的机房、翻阅论文或开始一次专注，完成后可以在这里继续。</small></div>';
    all('[data-mrow]').forEach(b=>b.onclick=()=>details(group[+b.dataset.mrow]));
    $('memPrev').onclick=()=>{if(prev){selected=prev;render()}};
    $('memNext').onclick=()=>{if(next){selected=next;render()}};
    $('memToday').onclick=()=>{selected=nowDay();render()};
    $('memChoose').onclick=()=>dates();
    $('memNew').onclick=()=>capture();
    $('memConfig').onclick=config;
    $('memWall').onclick=()=>enterHouse(()=>{
     const lab=window.Building.level===2;
     window.visitRoom({kind:'walk',floor:lab?2:3,x:0,z:innerWidth<innerHeight?7.2:10.3,yaw:Math.PI,tilt:.018,zoom:innerWidth<innerHeight?1.12:1.05});
    });
    if($('memLast'))$('memLast').onclick=()=>openItem(lastWork);
    if($('memRecall'))$('memRecall').onclick=()=>preview(cover);
 }
 function dates(){
   query='';
   modal('所有日期',`<div class="memFind">${icon('search')}<input id="memQ" placeholder="搜索日期、项目、笔记或实验" autocomplete="off"></div><div id="memDates"></div><button class="wide" id="memBack">返回</button>`,'memInner');
   const paint=()=>{
     const list=allDays.filter(d=>d.includes(query)||displayed.some(e=>e.day===d&&(e.title+' '+e.data.detail+' '+titles[e.type]).toLowerCase().includes(query)));
     $('memDates').innerHTML=list.map(d=>{
       const entries=displayed.filter(e=>e.day===d);
       return `<button data-md="${d}"><time>${d}</time><span>${esc(entries[0]?.title||'今天')}</span><small>${entries.length} 条</small>${icon('run')}</button>`;
     }).join('')||'<p>没有符合条件的记录。</p>';
     all('[data-md]').forEach(b=>b.onclick=()=>{selected=b.dataset.md;render()});
   };$('memQ').oninput=e=>{query=e.target.value.trim().toLowerCase();paint()};$('memBack').onclick=render;paint();
 }
 function details(row){
   const data=row.data,body=data.text||data.report;
   const openable=['lab','code','note','read','photo','practice','project','focus'].includes(row.type);
   modal(titles[row.type],`<article class="memDetail"><small>${row.day}　${row.type==='project'?'GitHub · UTC':ts(row.at)}</small><h3>${esc(row.title)}</h3>${row.image?`<img alt="" src="${esc(row.image)}">`:''}<p>${esc(data.detail||'')}</p>
     ${body?`<pre>${esc(body)}</pre>`:''}
     <div class="memActions">${openable?'<button id="memOpen">打开原项目</button>':''}${row.room?'<button id="memView">回看房间</button>':''}${body?'<button id="memCopy">复制为桌面笔记</button>':''}</div>
     <div class="memBottom"><button id="memBack">返回</button>${!row.source?'<button id="memDelete">删除记录</button>':'<small>来自已有数据</small>'}</div></article>`,'memInner');
   if($('memOpen'))$('memOpen').onclick=()=>openItem(row);
   if($('memView'))$('memView').onclick=()=>preview(row);
   if($('memCopy'))$('memCopy').onclick=()=>{dismiss();window.StudyDesk.note(row.title+' · '+row.day,body)};
   if($('memDelete'))$('memDelete').onclick=async e=>{
    if(!e.target.dataset.confirm){e.target.dataset.confirm=1;e.target.textContent='确认删除本条记忆';return}
    await run('delete',row.uid);await show(row.day);
   };
   $('memBack').onclick=render;
 }
 function openItem(r){
   const d=r.data;
   if(r.type==='lab'){if(window.LabBook?.open(d.id)===false)toast('原实验已移除，可以把记录复制为笔记。')}
   if(['code','note'].includes(r.type)){if(window.StudyDesk?.open(d.boardId,d.itemId)===false)toast('原文件已移除。')}
   if(r.type==='read')launchTool('papers',{kind:'stillroom.revisit',doc:d.doc,page:+d.page});
   if(r.type==='practice')launchTool('typora');
   if(r.type==='photo')window.StillAlbum.open(+d.id);
   if(r.type==='focus')actions.focus();
   if(r.type==='project'){Collection.choose(d.id);actions.museum()}
 }
 function enterHouse(fn){
   dismiss();
   const onRoom=()=>{if($('three').hidden)window.visitRoom('plan');fn()};
   if(isRoom)onRoom();else {window.addEventListener('hashchange',onRoom,{once:true});actions.room()}
 }
 function preview(row){
   enterHouse(()=>{
    const lens=window.studioLens?.();if(!lens)return toast('请开启 3D 视图后查看。');
    previewLens=lens;returnTo=lens.snapshot();active=true;
    document.body.classList.add('replaying');
    try{lens.recall(row.room,true)}catch{finishPreview();toast('该快照无法打开。');return}
    $('memBar').hidden=false;
    $('memBar').querySelector('span').textContent=row.day+'　'+ts(row.at)+'　/　'+row.title;
   })
 }
 function finishPreview(){
   if(!active)return;
   active=false;$('memBar').hidden=true;document.body.classList.remove('replaying');
   previewLens?.recall(returnTo,false);previewLens=returnTo=null;
 }
 async function capture(automatic=false){
   const lens=window.studioLens?.();
   if(!lens){if(!automatic)enterHouse(()=>{if(window.studioLens?.())capture();else toast('需要 3D 模式才能拍摄房间。')});return}
   const room=lens.snapshot();
   let image='';
   try{image=lens.thumbnail()}catch{}
   if(automatic)return log('room','今日的房间',{detail:scenes[room.state.place][1]},{room,image,uid:'home-'+nowDay()});
   modal('留下此刻',`<form id="memForm" class="memDetail">${image?`<img src="${image}" alt="当前取景">`:''}
   <label>标题<input id="memTitle" value="${nice(nowDay())}的房间" maxlength="100" required></label>
   <textarea placeholder="今天在研究什么？下次想从哪里继续？" id="memNote" maxlength="4000" aria-label="随手记"></textarea>
   <p>保存当前机位、家具摆放、光线与窗景。回看时不会覆盖现在的房间或工作文件。</p>
   <div class="memBottom"><button class="wide" id="memSubmit">保存快照</button><button type="button" id="memBack">取消</button></div></form>`,'memInner');
   $('memTitle').select();$('memBack').onclick=render;
   $('memForm').onsubmit=async e=>{
     e.preventDefault();$('memSubmit').disabled=true;
     await log('room',$('memTitle').value.trim()||'此刻',{text:$('memNote').value,detail:scenes[room.state.place][1]},{room,image,manual:true});
     await show(nowDay());
   };
 }
 async function show(d=nowDay()){
   const n=++sequence;selected=d;await hydrate();if(n!==sequence)return;render();
 }
 actions.memories=()=>{window.StudyDesk?.flush?.();return show(nowDay())};
 $('three').insertAdjacentHTML('beforeend',`<div id="memBar" hidden>${icon('memories')}<span></span><button id="memLeave">回到现在</button></div>`);
 $('memLeave').onclick=finishPreview;
 window.addEventListener('hashchange',finishPreview);
 window.addEventListener('keydown',e=>{
   if(!active)return;
   if(e.key==='Escape')finishPreview();
   if(!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code))e.stopImmediatePropagation();
 },true);
 window.addEventListener('message',e=>{
   if(!e.source||e.source!==$('toolView').firstElementChild?.contentWindow||e.data?.kind!=='stillroom.event')return;
   const {type,title,meta}=e.data;
   if(['read','practice'].includes(type)&&meta&&typeof title==='string')log(type,title,meta);
 });
 window.addEventListener('hashchange',()=>{if(isRoom)state()});
 const firstLook=async()=>{
    await ready;
    if(!prefs.enabled||active||document.body.matches('.examining,.framing,.rearrange,.climbing')||!window.studioLens?.())return;
    state();
    const exists=await run('get','home-'+nowDay());
    if(!exists)await capture(true);
 };
 setTimeout(firstLook,4200);
 window.addEventListener('stillroom.rest',()=>setTimeout(firstLook,1400));
 window.addEventListener('hashchange',()=>{if(isRoom)setTimeout(firstLook,3200)});
 setInterval(()=>{if(!document.hidden&&isRoom&&prefs.enabled&&!active)firstLook()},300000);
 function safeRoom(r){
   if(!r||typeof r!=='object'||!r.state||!r.view)return;
   const s=r.state,v=r.view;
   const num=(n,a,b,d=0)=>Number.isFinite(n)?clamp(n,a,b):d;
   const pick=(n,last)=>Math.trunc(num(n,0,last));
   const state={place:pick(s.place,3),weather:pick(s.weather,3),light:num(s.light,20,100,80),clockHour:num(s.clockHour,0,24,18),finish:pick(s.finish,3),drink:['coffee','tea','milk'].includes(s.drink)?s.drink:'coffee',growth:pick(s.growth,5),keyboard:s.keyboard==='classic'?'classic':'legion',time:label(s.time,8),date:label(s.date,66)};
   let view={kind:'plan'};
   if(v.kind==='walk'||v.kind==='rest'){
     view={kind:v.kind,floor:[1,2,3,4,-1,-2].includes(v.floor)?v.floor:1,x:num(v.x,-24,24),z:num(v.z,-18,32,6),yaw:num(v.yaw,-360,360),tilt:num(v.tilt,-1.2,1.3),zoom:num(v.zoom,.55,1.22,1)};
   }else if(v.kind==='plan'){
     view={kind:'plan',scale:num(v.scale,.35,1.25,1),yaw:num(v.yaw,-.55,.55),px:num(v.px,-12,12),pz:num(v.pz,-16,16),tilt:num(v.tilt,.2,1.23,.552)};
   }else if(v.r){
     view={r:num(v.r,1.98,8.14,6),x:num(v.x,-3.68,3.68),y:num(v.y,.035,2.3),z:num(v.z,-.75,1.18),pitch:num(v.pitch,-.03,1.35),yaw:num(v.yaw,-1.12,1.12)};
   }
   const layout={};for(const key of ['cup','bed','keys','mouse','record','paper','lamp']){
     const pt=r.layout?.[key];if(Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite))layout[key]=[num(pt[0],-4.2,4.2),num(pt[1],-1.5,1.8)];
   }
   let arrangement;
   if(Array.isArray(r.arrangement)&&r.arrangement.length===6&&r.arrangement.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)))arrangement=r.arrangement.map(p=>[num(p[0],-17,19),num(p[1],-2,32),pick(p[2],3)]);
   return {state,view,layout,arrangement};
 }
 function checked(line){
   if(!line||!Object.hasOwn(titles,line.type)||typeof line.type!=='string'||typeof line.uid!=='string'||line.uid.length>180||!Number.isFinite(line.at)||line.at<1||line.at>8.64e14||!/^\d{4}-\d{2}-\d{2}$/.test(line.day))throw Error();
   const image=typeof line.image==='string'&&line.image.length<800000&&/^data:image\/jpeg;base64,[0-9A-Za-z+/=]+$/.test(line.image)?line.image:'';
   const data={};
   for(const k of ['id','boardId','itemId','detail','doc','page','floor','seconds','text','report'])if(typeof line.data?.[k]==='string')data[k]=label(line.data[k],k==='text'||k==='report'?150000:220);
   return {uid:line.uid,day:line.day,type:line.type,title:label(line.title,128),at:line.at,image,room:safeRoom(line.room),data};
 }
 function memorySettings(){
   modal('存储与备份',`<div class="memSettings"><label><input type="checkbox" id="memEnabled" ${prefs.enabled?'checked':''}>自动记录房间和工作进度</label>
    <label><input type="checkbox" id="memVersions" ${prefs.versions?'checked':''}>另外保存编辑过的笔记与代码正文</label>
    <p>自动记录每天的一张房间快照、实验报告、文件标题与阅读位置。正文版本每个文件每五分钟内只保留最近一次记录，每条最多 15 万字符。已保存的版本会在原文件删除后继续保留。</p>
    <div class="memActions"><button id="memExport">${icon('save')}导出记忆</button><button id="memImport">导入并合并</button></div><input type="file" id="memFile" accept=".json,application/json" hidden>
    <p>记忆文件包含快照和记录中的文字，未加密。原始 PDF、相册、时间胶囊、工作区文件和机房方案需分别保存。导入后只有本机仍然存在的项目才能继续编辑。</p>
    <p id="memMessage" role="status"></p>
    <div class="memBottom"><button id="memBack">返回</button><button id="memClear">清除本机记忆</button></div></div>`,'memInner');
   const msg=$('memMessage');
   const setting=()=>{
    prefs.enabled=$('memEnabled').checked;prefs.versions=$('memVersions').checked;
    $('memVersions').disabled=!prefs.enabled;
    if(!write('memorySettings',prefs))msg.textContent='当前浏览器没有保存偏好。';
   };
   $('memEnabled').onchange=$('memVersions').onchange=setting;
   $('memVersions').disabled=!prefs.enabled;
   $('memExport').onclick=async()=>{
     const rows=await run('getAll');
     const link=document.createElement('a');
     const blob=new Blob([JSON.stringify({kind:'stillroom.memories',version:1,rows})],{type:'application/json'});
     link.href=URL.createObjectURL(blob);link.download='Stillroom-'+nowDay()+'.json';link.click();
     setTimeout(()=>URL.revokeObjectURL(link.href),60000);
     msg.textContent='已生成 '+rows.length+' 条记录的记忆文件。';
   };
   $('memImport').onclick=()=>$('memFile').click();
   $('memFile').onchange=async e=>{
     const file=e.target.files[0];e.target.value='';if(!file)return;
     if(file.size>128*1024*1024){msg.textContent='文件超过 128 MB。';return}
     try{
       const data=JSON.parse(await file.text());
       if(data.kind!=='stillroom.memories'||data.version!==1||!Array.isArray(data.rows))throw Error();
       const rows=data.rows.map(checked),keys=new Set((await run('getAll')).map(r=>r.uid));
       const additions=rows.filter(r=>{if(keys.has(r.uid))return false;keys.add(r.uid);return true});
       const saved=await run('bulk',additions);await hydrate();
       msg.textContent=(saved?'已合并 ':'仅本次可用 ')+additions.length+' 条，跳过同名记录 '+(rows.length-additions.length)+' 条。';
     }catch{msg.textContent='请使用完整的 Stillroom 记忆备份。'}
   };
   $('memClear').onclick=async e=>{
     if(!e.target.dataset.sure){e.target.dataset.sure='yes';e.target.textContent='再次点击确认清除';msg.textContent='清除后无法撤销。原始文件、已有专注记录和 GitHub 提交不会被删除。';return}
     await run('clear');recent=[];summary='';$('memEnabled').checked=false;setting();await show();
   };
   $('memBack').onclick=()=>show(selected);
 }
 function config(){memorySettings()}
 return {log,show,state,finishPreview,get active(){return active},get recent(){return recent},get summary(){return summary},get enabled(){return prefs.enabled}};
})();
