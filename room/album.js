// Keep the contact sheet lightweight. Originals and their captions are committed together.
(()=>{
  'use strict';
  const limit=36, quota=64*1024*1024, titleLength=60;
  const panel=$('panel');
  let generation=0;
  const resources=new Set();
  function release(){
    generation++;
    resources.forEach(url=>URL.revokeObjectURL(url));resources.clear();
  }
  function urlFor(blob){
    const url=URL.createObjectURL(blob);resources.add(url);return url;
  }
  function current(id){
    return id===generation&&panel.open&&panel.dataset.page==='album';
  }
  panel.addEventListener('close',()=>{if(!panel.open)release()});
  new MutationObserver(()=>{
    if(resources.size&&panel.dataset.page!=='album')release()
  }).observe(panel,{attributes:true,attributeFilter:['data-page']});

  function openAlbum(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('stillroom-photo-album',1);
      req.onupgradeneeded=()=>{
        req.result.createObjectStore('prints',{keyPath:'id',autoIncrement:true});
        req.result.createObjectStore('originals');
      };
      let blocked=false;
      req.onblocked=()=>{blocked=true;reject(Error('blocked'))};
      req.onsuccess=()=>blocked?req.result.close():resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
  }
  async function albumTransaction(write,run){
    const db=await openAlbum();
    try{
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction(['prints','originals'],write?'readwrite':'readonly');
        let result;
        tx.oncomplete=()=>resolve(result);
        tx.onabort=()=>reject(tx.error||Error('aborted'));
        run(tx.objectStore('prints'),tx.objectStore('originals'),value=>result=value);
      });
    }finally{db.close()}
  }
  function list(){
    return albumTransaction(false,(store,files,done)=>{
      store.getAll().onsuccess=e=>done(e.target.result.reverse());
    });
  }
  async function shrink(blob){
    const image=new Image(),url=URL.createObjectURL(blob);
    try{
      image.src=url;await image.decode();
      const scale=Math.min(1,480/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,canvas.width,canvas.height);
      return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('preview')),'image/jpeg',.83));
    }finally{URL.revokeObjectURL(url)}
  }
  function used(items){return items.reduce((sum,item)=>sum+item.bytes,0)}
  function notice(message){
    toast(message);
    if(!panel.open||!['album','picture'].includes(panel.dataset.page))return;
    let status=$('albumMessage');
    if(!status){
      status=document.createElement('div');status.id='albumMessage';status.setAttribute('role','status');
      panel.querySelector('.inside').append(status);
    }
    status.textContent=message;
  }
  async function add(blob,caption){
    try{
      if(!(blob instanceof Blob)||!blob.size||!/^image\/(jpeg|webp|png)$/.test(blob.type))throw Error('format');
      if(blob.size>quota){notice('照片超过相册的 64 MB 上限，请直接下载。');return false}
      const preview=await shrink(blob);
      const item={date:Date.now(),caption:String(caption||'工作室留影').slice(0,titleLength),
        preview,bytes:blob.size+preview.size};
      const saved=await albumTransaction(true,(store,files,done)=>{
        store.getAll().onsuccess=e=>{
          const items=e.target.result;
          if(items.length>=limit||used(items)+item.bytes>quota){done(false);return}
          store.add(item).onsuccess=event=>{
            item.id=event.target.result;files.add(blob,item.id);done(true);
          };
        };
      });
      if(!saved)notice('相册最多存 36 张或 64 MB，请先下载并移除一些照片。');
      else $('albumMessage')?.remove();
      if(saved)window.MemoryHouse?.log('photo',item.caption,{id:item.id,detail:'客厅相册'});
      return saved;
    }catch{
      notice('未能存入相册，请检查浏览器存储权限和可用空间，或直接下载照片。');return false;
    }
  }
  window.StillAlbum={add,async open(key){const items=await list();const i=items.findIndex(e=>e.id===key);if(i>=0)view(items,i);else toast('这张照片已从相册移除。')}};

  const date=stamp=>new Date(stamp).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
  function render(body){
    release();modal('客厅相册',typeof body==='function'?body():body,'album');return generation;
  }
  function shoot(){
    if(!window.studioLens?.()){notice('请先回到房间并切换到 3D 模式。');return}
    dismiss();
    if(!document.body.classList.contains('framing'))actions.photo();
  }
  function failure(){
    render('<p>暂时无法读取相册。请检查浏览器是否允许此页面存储数据。</p><button id="retryAlbum" class="wide">重试</button>');
    $('retryAlbum').onclick=show;
  }
  async function show(focusId){
    const id=render('<p role="status">正在翻开相册…</p>');
    try{
      const items=await list();
      if(!current(id))return;
      const count=items.length;
      render(()=>`<div class="albumBar">
        <small>${count} / ${limit} 张　·　${(used(items)/1048576).toFixed(1)} / 64 MB</small>
        ${count?'<button id="albumShoot">'+icon('camera')+' 去拍照</button>':''}
      </div>
      ${count?`<div class="albumGrid">${items.map((item,i)=>
        `<button class="albumPrint" data-print="${i}" title="${esc(item.caption)}">
          <img alt="" src="${urlFor(item.preview)}" loading="lazy" decoding="async">
          <strong>${esc(item.caption)}</strong><small>${date(item.date)}</small>
        </button>`).join('')}</div>`:
        `<div class="albumBlank">
          <div class="albumSketch" aria-hidden="true">${icon('land')}</div>
          <strong>还没有照片</strong>
          <p>拍下喜欢的角落，选「收进客厅相册」留在这里。</p>
          <button class="wide" id="albumShoot">${icon('camera')} 去拍第一张</button>
        </div>`}
      <div class="albumFoot">照片只保存在当前浏览器，清除站点数据前请下载原图。</div>`);
      $('albumShoot').onclick=shoot;
      $('albumShoot').focus({preventScroll:true});
      all('[data-print]').forEach((button,i)=>{
        button.onclick=()=>view(items,i);
        if(items[i].id===focusId)button.focus();
      });
    }catch{if(current(id))failure()}
  }
  actions.album=()=>show();

  async function view(items,i){
    const item=items[i];
    const id=render(()=>`<div class="albumBar">
        <button id="albumBack">${icon('back')} 全部照片</button>
        <div class="albumNav">
          <button id="albumPrev" aria-label="上一张" ${i===0?'disabled':''}>${icon('prev')}</button>
          <small>${i+1} / ${items.length}</small>
          <button id="albumNext" aria-label="下一张" ${i===items.length-1?'disabled':''}>${icon('next')}</button>
        </div>
      </div>
      <figure class="albumFull">
        <img id="albumPhoto" alt="${esc(item.caption)}" src="${urlFor(item.preview)}">
        <figcaption><strong id="albumTitle">${esc(item.caption)}</strong><small>${date(item.date)}</small></figcaption>
      </figure>
      <div id="albumTools">
        <button id="albumNote">${icon('pen')} 题字</button>
        <button id="albumSave" disabled>${icon('save')} 下载原图</button>
        <button id="albumRemove">移除</button>
      </div>
      <form id="albumEdit" hidden><input id="albumInput" aria-label="给照片题字" maxlength="${titleLength}" autocomplete="off" placeholder="写下这一刻"><button type="button" id="albumCancel">取消</button><button class="albumOK">保存</button></form>
      <div id="albumConfirm" hidden><span>移除后无法恢复，确定移除这张照片？</span><button id="albumKeep">取消</button><button id="albumDelete">确认移除</button></div>`);
    const tools=$('albumTools'),edit=$('albumEdit'),confirm=$('albumConfirm'),input=$('albumInput');
    let busy=false;
    function mode(target){
      for(const el of [tools,edit,confirm])el.hidden=target!==el;
      $('albumBack').disabled=target!==tools;
      $('albumPrev').disabled=target!==tools||i===0;
      $('albumNext').disabled=target!==tools||i===items.length-1;
    }
    $('albumBack').onclick=()=>show(item.id);
    $('albumBack').focus({preventScroll:true});
    $('albumPrev').onclick=()=>view(items,i-1);
    $('albumNext').onclick=()=>view(items,i+1);
    $('albumNote').onclick=()=>{input.value=item.caption;mode(edit);input.focus();input.select()};
    $('albumCancel').onclick=()=>{if(!busy){mode(tools);$('albumNote').focus()}};
    $('albumRemove').onclick=()=>{mode(confirm);$('albumKeep').focus()};
    $('albumKeep').onclick=()=>{if(!busy){mode(tools);$('albumRemove').focus()}};
    async function mutate(remove,caption){
      if(busy)return;busy=true;
      try{
        const updated=await albumTransaction(true,(store,files,done)=>{
          store.get(item.id).onsuccess=e=>{
            const currentItem=e.target.result;
            if(!currentItem){done(false);return}
            if(remove){store.delete(item.id);files.delete(item.id)}
            else store.put({...currentItem,caption});
            done(true);
          };
        });
        if(!current(id))return;
        if(!updated||remove){show();return}
        item.caption=caption;$('albumTitle').textContent=caption;$('albumPhoto').alt=caption;
        mode(tools);$('albumNote').focus();
      }catch{if(current(id))notice('未能更新照片，请稍后重试。')}
      finally{busy=false}
    }
    edit.onsubmit=e=>{
      e.preventDefault();const caption=input.value.trim();
      if(!caption){input.focus();notice('请写一句题字再保存。');return}
      $('albumMessage')?.remove();mutate(false,caption);
    };
    $('albumDelete').onclick=()=>mutate(true);
    try{
      const blob=await albumTransaction(false,(_,files,done)=>{
        files.get(item.id).onsuccess=e=>done(e.target.result);
      });
      if(!current(id))return;
      if(!blob){show();return}
      $('albumPhoto').src=urlFor(blob);
      $('albumSave').disabled=false;
      const ext=blob.type==='image/jpeg'?'jpg':blob.type.split('/')[1];
      $('albumSave').onclick=()=>saveBlob(blob,'Stillroom-'+item.date+'.'+ext);
    }catch{if(current(id))notice('原图读取失败，目前显示的是缩略图。')}
  }
  panel.addEventListener('keydown',e=>{
    if(panel.dataset.page!=='album'||!$('albumTools')||$('albumTools').hidden||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();$(e.key==='ArrowLeft'?'albumPrev':'albumNext').click();
    }
  });
})();
