'use strict';
window.Capsules=(()=>{
  // The mailbox reads envelopes only. The contents and each envelope are
  // written and erased in the same transaction, including the original image.
  const panel=$('panel');
  let entries=[],serial=0,reading=0,preview='',pulse,dbPromise,visible=false;
  const pad=n=>String(n).padStart(2,'0');
  function date(ms){
    const d=new Date(ms);
    return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes());
  }
  function database(){
    if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
      const req=indexedDB.open('stillroom-timecapsules',1);
      req.onupgradeneeded=()=>{
        req.result.createObjectStore('envelopes',{keyPath:'id',autoIncrement:true});
        req.result.createObjectStore('letters');
      };
      req.onsuccess=()=>{
        const db=req.result;
        db.onversionchange=()=>{db.close();dbPromise=null};
        db.onclose=()=>{dbPromise=null};
        resolve(db);
      };
      req.onerror=()=>reject(req.error);
    }).catch(error=>{dbPromise=null;throw error});
    return dbPromise;
  }
  async function transaction(change,fn){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['envelopes','letters'],change?'readwrite':'readonly');
      let result;
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error||Error());
      fn(tx.objectStore('envelopes'),tx.objectStore('letters'),data=>result=data);
    });
  }
  async function reload(){
    const id=++reading;
    const list=await transaction(false,(a,b,done)=>{a.getAll().onsuccess=e=>done(e.target.result)});
    if(id===reading)entries=list.sort((a,b)=>a.openAt-b.openAt||b.id-a.id);
  }
  function cleanup(){
    serial++;clearInterval(pulse);
    if(preview)URL.revokeObjectURL(preview);
    preview='';visible=false;
  }
  function show(title,html){
    cleanup();visible=true;
    modal(title,html,'capsule');return serial;
  }
  function current(id){return id===serial&&panel.open&&panel.dataset.page==='capsule'}
  panel.addEventListener('close',()=>{if(!panel.open&&visible){cleanup();panel.querySelector('.postPaper')?.remove()}});
  new MutationObserver(()=>{if(visible&&panel.dataset.page!=='capsule')cleanup()}).observe(panel,{attributes:true,attributeFilter:['data-page']});
  const notice='<small class="postInfo">仅保存在此浏览器，清除站点数据会丢失。按设备本地时间锁定，未加密。标题始终可见。</small>';
  const err='<div class="postError" role="alert"></div>';
  function error(text='无法访问本地信箱，请检查浏览器存储权限和剩余空间。'){
    const el=panel.querySelector('.postError');
    if(el){el.textContent=text;el.scrollIntoView({block:'nearest'})}
    else toast(text);
  }
  function stamp(at){
    const day=date(at).slice(0,10).replace(/-/g,'.');
    return `<svg class="postArt" viewBox="0 0 202 124" aria-hidden="true">
      <g transform="translate(104 4) rotate(6 39 52)">
        <path d="M0 0H82V105H0Z" fill="#faf7e9" stroke="#fefcf2" stroke-width="5" stroke-dasharray="4 2"/>
        <path d="M5 5H77V100H5Z" fill="#32576a"/><path d="M8 8H74V97H8Z" fill="none" stroke="#d6d7bf"/>
        <circle cx="51" cy="36" r="13" fill="#f3a55b"/>
        <path d="M9 35q6-5 25-2m-13-2 12-1m14 14h26m-27 4h16m-14-26h20" stroke="#f6dbac" fill="none" stroke-width=".8"/>
        <path d="M9 73 18 67 31 65 34 36 42 36 47 67 52 67 67 76H9" fill="#f5e5bb"/>
        <path d="M32 36h12v-8l-6-4-6 4m.8 15 10-2 1 6-12 3m-.5 7 14-4v7l-14 3" fill="#c4613e"/>
        <path d="M35 30h6v4h-6" fill="#ffda91"/>
        <path d="M12 80q10-4 18 0t20 0t20 0M12 76q10-4 18 0t20 0t20 0M18 22q4-1 6 3 2-4 6-4m21-5q3 0 5 2 2-4 5-3" fill="none" stroke="#f5e7cc"/>
        <text x="41" y="93" fill="#f5e7cc" text-anchor="middle" font-family="Plex" font-size="8" letter-spacing="2">POST</text>
      </g>
      <g transform="rotate(-12 66 66)" fill="none" stroke="#78412f" opacity=".8">
        <circle cx="60" cy="65" r="39" stroke-width="1.8"/><circle cx="60" cy="65" r="35.5"/>
        <path d="M24 55h72M24 74h72m-2-29q13-8 26-2t23-1m-45 12q13-8 25-2t23-1m-46 12q13-8 25-2t23-1m-49 12q13-8 25-2t23-1"/>
        <g text-anchor="middle" fill="#78412f" stroke="none" font-family="Plex"><text x="60" y="68" font-size="11">${day}</text>
        <text x="60" y="49" font-size="9" letter-spacing="1.5">S.R.M.</text><text x="60" y="86" font-size="8">AIR MAIL</text></g>
      </g></svg>`;
  }
  function title(text,sub,at=Date.now()){
    return `<div class="postHead"><div><small>STILLROOM POST</small><h3>${text}</h3><span>${sub}</span></div>${stamp(at)}</div>`;
  }
  function status(m,now){
    if(m.openAt<=now)return m.opened?'重读':'拆信';
    const min=Math.ceil((m.openAt-now)/60000);
    if(min<2)return '还剩 '+Math.ceil((m.openAt-now)/1000)+' 秒';
    return '还剩 '+(min<60?min+' 分钟':min<1440?Math.ceil(min/60)+' 小时':Math.ceil(min/1440)+' 天');
  }
  function refresh(){
    const now=Date.now();
    for(const node of panel.querySelectorAll('[data-read-letter]')){
      const m=entries.find(x=>x.id===+node.dataset.readLetter);
      if(!m)continue;
      node.disabled=m.openAt>now;node.textContent=status(m,now);
    }
  }
  function mailbox(){
    const id=show('时间胶囊',`<section class="postPaper">
      ${title('寄给未来的我','选一个日子，让今天的消息晚一点到达。')}
      <button class="postSeal" id="postNew">${icon('pen')}写一封信</button>
    </section>
    <div id="postList"></div>${err}${notice}`);
    $('postNew').onclick=()=>compose();
    reload().then(()=>{
      if(!current(id))return;
      $('postList').innerHTML=entries.length?entries.map(m=>`
        <div class="postRow"><div>
          <strong>${esc(m.subject)}</strong>
          <small>${date(m.openAt)} 拆封</small></div>
          <button data-read-letter="${m.id}"></button>
          <button data-delete-letter="${m.id}" aria-label="删除信件" title="删除信件">${icon('close')}</button>
        </div>`).join(''):'<div class="postEmpty">信箱里还没有信。</div>';
      for(const row of all('[data-read-letter]'))row.onclick=()=>unseal(+row.dataset.readLetter);
      for(const row of all('[data-delete-letter]'))row.onclick=()=>remove(+row.dataset.deleteLetter);
      refresh();pulse=setInterval(refresh,1000);
    }).catch(()=>{if(current(id))error()});
  }
  function compose({subject='',body='',code=''}={}){
    const id=show('写一封信',`<form id="postForm">
      <section class="postPaper postWrite">
        ${title('致未来的我',date(Date.now()).slice(0,10).replace(/-/g,' / '))}
        <input id="postTitle" aria-label="标题" placeholder="为这封信起个标题" autocomplete="off">
        <textarea id="postBody" aria-label="正文" rows="5" placeholder="等你读到这封信时……"></textarea>
        <div id="postPhoto" hidden><img alt="附件预览"><button type="button" aria-label="移除图片">${icon('close')}</button></div>
        <details id="postCodeBox"><summary>${icon('code')} 附上代码</summary>
          <textarea id="postCode" aria-label="代码" placeholder="粘贴代码片段" rows="5" spellcheck="false"></textarea>
        </details>
        <button id="postChoose" type="button">${icon('land')} 附上图片</button>
        <input type="file" id="postFile" accept="image/png,image/jpeg,image/gif,image/webp,image/avif" hidden>
      </section>
      <label class="postDate">拆封时间<input type="datetime-local" id="postAt" required></label>
      <div class="postQuick">${['一分钟后','明天','一个月后','一年后'].map((s,i)=>'<button type="button" data-post-delay="'+i+'">'+s+'</button>').join('')}</div>
      ${notice}${err}
      <div class="postButtons"><button type="button" id="postBack">返回信箱</button><button type="submit" class="postSeal">${icon('capsule')}封存</button></div>
    </form>`);
    const form=$('postForm'),time=$('postAt'),seal=form.querySelector('button[type=submit]'),photo=$('postPhoto');
    let image=null,change=0,exact=0;
    $('postTitle').value=subject;$('postBody').value=body;$('postCode').value=code;
    $('postCodeBox').open=!!code;
    $('postBack').onclick=mailbox;
    const delays=all('[data-post-delay]');
    function preset(n){
      delays.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
      exact=0;
      if(n===-1)return;
      const d=new Date();
      if(n===0){exact=Date.now()+60000;d.setTime(exact)}
      if(n===1)d.setDate(d.getDate()+1);
      if(n===2||n===3){
        const day=d.getDate();
        d.setDate(1);d.setMonth(d.getMonth()+(n===2?1:12));
        const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
        d.setDate(Math.min(day,last));
      }
      time.value=date(+d).replace(' ','T');
    }
    delays.forEach((b,i)=>b.onclick=()=>preset(i));
    time.oninput=()=>preset(-1);preset(1);
    $('postChoose').onclick=()=>$('postFile').click();
    function dropImage(){
      change++;image=null;
      if(preview)URL.revokeObjectURL(preview);
      preview='';photo.hidden=true;
      $('postChoose').innerHTML=icon('land')+' 附上图片';
      seal.disabled=false;
    }
    photo.querySelector('button').onclick=dropImage;
    async function attach(file){
      if(!file)return;
      if(!/^image\/(png|jpeg|gif|webp|avif)$/.test(file.type))return error('请选 PNG、JPEG、GIF、WebP 或 AVIF 图片。');
      const rev=++change,src=URL.createObjectURL(file),test=new Image();
      seal.disabled=true;
      try{
        test.src=src;await test.decode();
        if(!current(id)||rev!==change){URL.revokeObjectURL(src);return}
        dropImage();image=file;preview=src;photo.querySelector('img').src=src;
        photo.hidden=false;$('postChoose').textContent='更换图片';form.querySelector('.postError').textContent='';
      }catch{
        URL.revokeObjectURL(src);
        if(current(id)&&rev===change){seal.disabled=false;error('无法读取这张图片，请换一张试试。')}
      }
    }
    $('postFile').onchange=e=>{attach(e.target.files[0]);e.target.value=''};
    form.onpaste=e=>{const f=e.clipboardData?.files[0];if(f?.type.startsWith('image/')){e.preventDefault();attach(f)}};
    form.onsubmit=async e=>{
      e.preventDefault();if(seal.disabled)return;
      const sent=Date.now(),openAt=exact||new Date(time.value).getTime();
      if(!(openAt>sent))return error('请选一个未来的拆封时间。');
      const item={body:$('postBody').value,code:$('postCode').value,image};
      if(!image&&!item.body.trim()&&!item.code.trim())return error('写下几句话，或附上一张图片、一段代码。');
      const meta={subject:$('postTitle').value.trim()||'致未来的我',sent,openAt,opened:false};
      seal.disabled=true;
      try{
        await transaction(true,(a,b)=>{a.add(meta).onsuccess=e=>b.add(item,e.target.result)});
        if(current(id))mailbox();else reload().catch(()=>{});
        toast('信已封存，将于 '+date(openAt)+' 开放拆阅。');
      }catch{if(current(id)){seal.disabled=false;error()}}
    };
  }
  function remove(key){
    const m=entries.find(v=>v.id===key);if(!m)return;
    const id=show('删除信件',`<p>永久删除「${esc(m.subject)}」及其附件？删除后无法恢复。</p>
      ${err}<div class="postButtons"><button id="postKeep">取消</button><button class="postSeal" id="postDelete">确认删除</button></div>`);
    $('postKeep').onclick=mailbox;
    $('postDelete').onclick=async()=>{
      try{
        await transaction(true,(a,b)=>{a.delete(key);b.delete(key)});
        if(current(id))mailbox();else reload().catch(()=>{});
      }catch{if(current(id))error()}
    };
  }
  async function unseal(key){
    const id=serial;
    try{
      const data=await transaction(true,(a,b,done)=>{
        a.get(key).onsuccess=e=>{
          const m=e.target.result;
          if(!m||m.openAt>Date.now())return;
          b.get(key).onsuccess=event=>{
            const item=event.target.result;
            if(!item)return;
            m.opened=true;a.put(m);done({m,item});
          };
        };
      });
      if(!current(id))return;
      if(!data)return mailbox();
      const {m,item}=data;
      const entry=entries.find(v=>v.id===key);if(entry)entry.opened=true;
      const view=show('拆信',`<section class="postPaper postRead">
        ${title(esc(m.subject),date(m.sent)+' 寄出',m.sent)}
        ${item.body?'<div class="postText">'+esc(item.body)+'</div>':''}
        ${item.image?'<img alt="随信图片" id="postImage">':''}
        ${item.code?'<pre><code>'+esc(item.code)+'</code></pre>':''}
      </section>${err}
      <div class="postButtons"><button id="postBack">返回信箱</button><button class="postSeal" id="postExport">${icon('save')}导出信件</button></div>`);
      if(item.image){preview=URL.createObjectURL(item.image);$('postImage').src=preview}
      $('postBack').onclick=mailbox;
      $('postExport').onclick=async()=>{
        try{await save(m,item)}catch{if(current(view))error('导出失败，请检查可用空间。')}
      };
    }catch{if(current(id))error()}
  }
  async function save(m,item){
    const src=item.image?await new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(reader.error);reader.readAsDataURL(item.image);
    }):'';
    const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
      <title>${esc(m.subject)}</title><style>body{margin:8vh auto;padding:24px;max-width:660px;background:#f3ecdb;color:#382d20;line-height:2;font:17px/2 Georgia,serif;overflow-wrap:anywhere}p{white-space:pre-wrap}pre{padding:18px;background:#282722;color:#fff4e2;overflow:auto}img{max-width:100%}small{color:#8f442f}</style>
      <small>STILLROOM POST　/　${date(m.sent)} 寄出　/　${date(m.openAt)} 可拆封</small>
      <h1>${esc(m.subject)}</h1><p>${esc(item.body)}</p>
      ${src?'<img alt="随信图片" src="'+esc(src)+'">':''}${item.code?'<pre><code>'+esc(item.code)+'</code></pre>':''}</html>`;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    a.download='Stillroom-'+date(m.sent).slice(0,10)+'-'+m.id+'.html';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  reload().catch(()=>{});
  window.addEventListener('focus',()=>{if(!visible)reload().catch(()=>{})});
  actions.capsule=mailbox;
  // The chest light reads this every frame. Entries are sorted by opening time.
  function pending(){
    const now=Date.now();
    let left=0,right=entries.length;
    while(left<right){
      const mid=(left+right)>>>1;
      if(entries[mid].openAt<=now)left=mid+1;else right=mid;
    }
    return entries.length-left;
  }
  return {compose,get pending(){return pending()},get ready(){return entries.filter(m=>!m.opened&&m.openAt<=Date.now()).length}};
})();
