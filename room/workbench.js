// The file browser is a view over the same workspaces and attachment store as the canvas.
function StillroomWorkbench(api){
  'use strict';
  const {active,state,labels,glyph,asset,locate,download,update,persist}=api;
  paths.mailDesk='M3 5h18v14H3zM3 6l9 7 9-7';
  paths.deskFolder='M2 6a2 2 0 012-2h6l2 3h8a2 2 0 012 2v9a2 2 0 01-2 2H4a2 2 0 01-2-2z';
  paths.binDesk='M3 6h18M9 6V3h6v3m4 0-1 14H6L5 6m5 4v6m4-6v6';
  paths.starDesk='M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z';
  const menu=$('desktop');
  const files=menu.querySelector('[data-act=finder]');
  files.innerHTML=icon('deskFolder')+'<span>文件</span>';
  files.insertAdjacentHTML('afterend','<button data-act="wallpaper" title="更换桌面壁纸" aria-label="更换桌面壁纸">'+icon('land')+'</button>');
  const back=document.createElement('div');
  back.id='wb-paper';back.setAttribute('aria-hidden','true');menu.prepend(back);
  function source(board){
    const value=board.wallpaper;
    if(value==='plain')return '';
    const custom=board.items.find(c=>c.type==='image'&&c.id===value);
    return custom?asset(custom):'room/sky/'+(scenes.find(s=>s[0]===value)?.[0]||'tokyo')+'.png';
  }
  let turn=0;
  async function paint(){
    const board=active(),k=++turn;
    const url=await source(board);
    if(k!==turn)return;
    back.style.backgroundImage=url?'url("'+url+'")':'none';
    back.style.opacity=(board.tone??44)/100;
    menu.classList.toggle('wb-tinted',!!url);
  }
  function ensure(show){
    if(!menu.hidden)return true;
    window.addEventListener('hashchange',()=>{if(!menu.hidden)show()},{once:true});
    actions.desktop();
    return false;
  }
  function wallpaper(){
    if(!ensure(wallpaper))return;
    const board=active(),choices=[
      ...scenes.map(([id,text])=>({id,text,url:'room/sky/'+id+'.png'})),
      {id:'plain',text:'纯色网格'},
      ...board.items.filter(c=>c.type==='image'&&!c.sample).map(c=>({id:c.id,text:c.title,file:c}))
    ];
    modal('桌面壁纸',`<div id="wb-walls">${choices.map(({text},i)=>`<button data-wall="${i}"><i></i><span>${esc(text)}</span></button>`).join('')}</div>
    <div id="wb-tone"><label for="wb-level">壁纸亮度</label><input id="wb-level" type="range" min="10" max="90" value="${board.tone??44}"><output id="wb-shade"></output></div>
    <small>仅用于「${esc(board.title)}」。工作区内的图片也可设为壁纸。</small>
    <button class="wide" id="wb-own">${icon('file')} 导入图片并设为壁纸</button>
    <input id="wb-picture" hidden type="file" accept="image/png,image/jpeg,image/webp,image/avif">`,'paperChoice');
    const buttons=all('#wb-walls button');
    function show(){
      const chosen=choices.findIndex(item=>item.id===board.wallpaper);
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.max(0,chosen))));
      $('wb-shade').textContent=$('wb-level').value+'%';
      $('wb-level').disabled=board.wallpaper==='plain';
    }
    const change=()=>{show();paint();persist()};
    buttons.forEach(async(b,i)=>{
      const item=choices[i];
      b.onclick=()=>{board.wallpaper=item.id;change()};
      const url=item.file?await asset(item.file):item.url;
      if(url)b.firstChild.style.backgroundImage='url("'+url+'")';
      else if(item.file)b.disabled=true;
    });
    $('wb-level').oninput=e=>{board.tone=Number(e.target.value);change()};
    $('wb-own').onclick=()=>$('wb-picture').click();
    $('wb-picture').onchange=async e=>{
      const f=e.target.files[0];if(!f||!f.type.startsWith('image/'))return;
      const before=board.items.length;
      await api.importFiles([f]);
      const added=board.items[before];
      if(!added||added.type!=='image'||active()!==board)return;
      board.wallpaper=added.id;paint();persist();
      if($('panel').open&&$('panel').dataset.page==='paperChoice')wallpaper();
    };
    show();
  }
  function send(c){
    persist();
    if(!window.Capsules?.compose)return toast('时光胶囊暂不可用');
    window.Capsules.compose({subject:c.title,body:c.type==='code'?'':c.text,code:c.type==='code'?c.text:''});
  }
  // HTML is always text. Recognize a small Markdown subset on raw tokens and never
  // re-parse generated markup. A link needs an explicit HTTP(S) URL and a click.
  function inline(s){
    const exp=/`([^`\n]{1,2048})`|\*\*([^*\n]{1,2048})\*\*|~~([^~\n]{1,2048})~~|\*([^*\n]{1,2048})\*|\[([^\]\n]{1,512})\]\((https?:\/\/[^\s()]{1,2048})\)/gi;
    const tags=['','code','strong','del','em'];
    let out='',i=0;
    for(const m of s.matchAll(exp)){
      out+=esc(s.slice(i,m.index));
      const tag=tags[m.findIndex((v,j)=>j>0&&v!==undefined)];
      if(tag)out+='<'+tag+'>'+esc(m[tags.indexOf(tag)])+'</'+tag+'>';
      else{
        let url='';
        try{url=new URL(m[6]).href}catch{}
        out+=url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(m[5])+'</a>':esc(m[0]);
      }
      i=m.index+m[0].length;
    }
    return out+esc(s.slice(i));
  }
  function preview(text){
    let out='',fence=false,list='';
    const end=()=>{if(list)out+='</'+list+'>';list=''};
    for(const line of text.split(/\r?\n/)){
      if(/^\s*```/.test(line)){end();out+=fence?'</code></pre>':'<pre><code>';fence=!fence;continue}
      if(fence){out+=esc(line)+'\n';continue}
      const item=line.match(/^\s*([-*+]|\d+\.)\s+(?:\[([ xX])\]\s+)?(.*)$/);
      if(item){
        const type=/\d/.test(item[1])?'ol':'ul';
        if(list!==type){end();list=type;out+='<'+list+'>'}
        out+='<li>'+(item[2]?item[2]===' '?'☐ ':'☑ ':'')+inline(item[3])+'</li>';
        continue;
      }
      end();
      const head=line.match(/^(#{1,6})\s+(.+)/),q=line.match(/^>\s?(.*)/);
      if(head)out+='<h'+head[1].length+'>'+inline(head[2])+'</h'+head[1].length+'>';
      else if(q)out+='<blockquote>'+inline(q[1])+'</blockquote>';
      else if(/^(?:---+|___+)$/.test(line))out+='<hr>';
      else if(line)out+='<p>'+inline(line)+'</p>';
    }
    end();
    return out+(fence?'</code></pre>':'');
  }
  function markdown(c){
    const formats=[['标题','H','# ',''],['粗体','B','**','**'],['清单','☐','- [ ] ',''],['引用','❞','> ',''],['代码','&lt;/&gt;','```\n','\n```']];
    modal('Markdown',`<div id="wb-editbar">
      <input id="wb-title" aria-label="笔记文件名" maxlength="80" value="${esc(c.title)}">
      <div id="wb-mode"><button data-mode="edit">编辑</button><button data-mode="split">分栏</button><button data-mode="preview">预览</button></div></div>
      <div id="wb-editor">
        <textarea id="wb-text" aria-label="Markdown 源码" spellcheck="false" placeholder="# 标题&#10;&#10;开始写作…"></textarea>
        <article class="wb-article" id="wb-view"></article>
      </div>
      <footer id="wb-editfoot">${formats.map(([title,label],i)=>`<button title="${title}" aria-label="${title}" data-fmt="${i}">${label}</button>`).join('')}
        <span class="grow"></span><small id="wb-count"></small>
        ${c.labId?'<button id="wb-lab" title="重开机房实验" aria-label="重开机房实验">'+icon('bars')+'<span>重开实验</span></button>':''}
        <button id="wb-save" title="下载 Markdown" aria-label="下载 Markdown">${icon('save')}</button>
        <button id="wb-send" title="寄给未来的自己" aria-label="寄给未来的自己">${icon('mailDesk')}</button>
      </footer>`,'markdown');
    const ta=$('wb-text'),view=$('wb-view'),title=$('wb-title'),editor=$('wb-editor'),count=$('wb-count');
    ta.value=c.text;ta.setSelectionRange(0,0);
    ta.onscroll=()=>{
      if(editor.dataset.mode!=='split')return;
      const extent=ta.scrollHeight-ta.clientHeight;
      view.scrollTop=extent>0?(view.scrollHeight-view.clientHeight)*ta.scrollTop/extent:0;
    };
    function mode(type){
      editor.dataset.mode=type;
      all('#wb-mode button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===type)));
      if(type!=='preview')ta.focus();
    }
    function render(){
      view.innerHTML=preview(ta.value)||'<small>预览将在这里显示</small>';
      count.textContent=ta.value.length.toLocaleString()+' 字符';
    }
    all('#wb-mode button').forEach(el=>el.onclick=()=>mode(el.dataset.mode));
    all('#wb-editfoot [data-fmt]').forEach((el,i)=>el.onclick=()=>{
      if(editor.dataset.mode==='preview')mode('edit');
      const [,,start,end]=formats[i],a=ta.selectionStart,b=ta.selectionEnd;
      const block=i!==1&&a&&ta.value[a-1]!=='\n'?'\n':'';
      const inner=ta.value.slice(a,b);
      ta.setRangeText(block+start+inner+end,a,b,'end');
      const pos=a+block.length+start.length;
      ta.setSelectionRange(pos,pos+inner.length);ta.focus();ta.oninput();
    });
    let pending;
    ta.oninput=()=>{
      api.edit(c,ta.value);update(c);clearTimeout(pending);
      if(c.text.length<16000)render();else pending=setTimeout(render,160);
    };
    ta.onkeydown=e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){e.preventDefault();$('wb-editfoot').querySelector('[data-fmt="1"]').click()}
    };
    title.oninput=()=>{if(title.value.trim()){c.title=title.value.trim();update(c)}};
    title.onblur=()=>title.value=c.title;
    $('wb-send').onclick=()=>send(c);
    if(c.labId)$('wb-lab').onclick=()=>{persist();window.LabBook.open(c.labId)};
    $('wb-save').onclick=()=>download({...c,title:/\.(?:md|markdown)$/i.test(c.title)?c.title:c.title+'.md'});
    render();mode(innerWidth>720?'split':'edit');
  }
  function finder(){
    if(!ensure(finder))return;
    const boards=state.boards;
    let folder='all',selection,rows=[],entries=[];
    const scopes=[['all','全部文件','deskFolder'],['star','已收藏','starDesk'],['trash','最近删除','binDesk'],
      ...boards.map((board,i)=>[String(i),board.title,'desk'])];
    modal('工作区文件',`<div id="wb-tools">
      <label>${icon('search')}<input id="wb-search" autocomplete="off" type="search" aria-label="搜索文件" placeholder="名称、正文或任务"></label>
      <select id="wb-filter" aria-label="按类型筛选"><option value="">全部类型</option>${['note','code','image','pdf','todo','link','term'].map(key=>`<option value="${key}">${labels[key]}</option>`).join('')}</select>
      <button id="wb-new">${icon('plus')} Markdown</button>
      <button id="wb-import" title="导入到当前工作区" aria-label="导入到当前工作区">${icon('file')}</button>
      <input id="wb-picker" type="file" multiple hidden>
    </div>
    <div id="wb-box">
      <nav id="wb-scopes" aria-label="工作区">${scopes.map(([k,t,g],i)=>
        (i===3?'<small>工作区</small>':'')+`<button data-folder="${k}">${icon(g)}<span>${esc(t)}</span><small></small></button>`).join('')}</nav>
      <section id="wb-index"><div id="wb-order"><span id="wb-num"></span><select id="wb-sort" aria-label="排序"><option value="desk">默认顺序</option><option value="name">名称顺序</option><option value="type">文件类型</option></select></div><div id="wb-list"></div></section>
      <section id="wb-detail" aria-label="预览文件"></section>
    </div>
    <footer id="wb-bottom"><small></small><button data-act="wallpaper">${icon('land')} 壁纸</button><button data-act="boards">${icon('desk')} 管理工作区</button></footer>`,'finder');
    const list=$('wb-list'),detail=$('wb-detail'),filter=$('wb-filter'),input=$('wb-search'),sort=$('wb-sort'),frame=$('wb-box');
    const textOf=c=>c.type==='todo'?c.tasks.map(t=>(t.done?'☑ ':'☐ ')+t.text).join('\n'):c.type==='term'?c.log.join('\n'):c.text||'';
    const inScope=(entry,k)=>k==='trash'?entry.deleted:!entry.deleted&&(k==='all'||(k==='star'?entry.c.starred:entry.board===boards[+k]));
    function reload(){
      entries=boards.flatMap(board=>[
        ...board.items.map(c=>({board,c})),
        ...board.trash.map(({c},index)=>({board,c,index,deleted:true})).reverse()
      ]);
      draw();
    }
    function draw(){
      const q=input.value.toLowerCase().trim();
      rows=entries.filter(row=>inScope(row,folder)&&(!filter.value||row.c.type===filter.value)&&
       (!q||row.c.title.toLowerCase().includes(q)||textOf(row.c).toLowerCase().includes(q)));
      if(sort.value!=='desk')rows.sort(({c:a},{c:b})=>(sort.value==='type'?labels[a.type].localeCompare(labels[b.type],'zh-CN'):0)||a.title.localeCompare(b.title,'zh-CN',{numeric:true}));
      all('#wb-scopes button').forEach(el=>{
        const k=el.dataset.folder;
        el.setAttribute('aria-pressed',String(k===folder));
        el.lastElementChild.textContent=entries.filter(e=>inScope(e,k)).length;
      });
      $('wb-num').textContent=rows.length+' 项';
      $('wb-bottom').firstChild.textContent=folder==='trash'?'每个工作区保留最近删除的 12 项':'新建与导入至「'+active().title+'」';
      list.innerHTML=rows.map(({board,c},i)=>`<button data-row="${i}">${icon(glyph(c.type))}<span><b>${esc(c.title)}</b><small>${labels[c.type]} · ${esc(board.title)}</small></span>${c.starred?icon('starDesk'):''}</button>`).join('')||'<small>此处暂无文件</small>';
      select(rows.find(row=>row.c===selection?.c)||rows[0]);
    }
    const action=(op,title,kind='')=>`<button data-do="${op}" title="${title}" aria-label="${title}">${kind?icon(kind):title}</button>`;
    function select(row){
      selection=row;
      [...list.querySelectorAll('button')].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(rows[i]===row)));
      if(!row){detail.innerHTML='';frame.classList.remove('viewing');return}
      const {board,c,deleted}=row;
      detail.innerHTML=`<div class="wb-name">
        ${action('back','返回文件列表','back')}
        <strong>${esc(c.title)}</strong>
        ${!deleted?action('rename','重命名','pen')+action('star',c.starred?'取消收藏':'收藏','starDesk'):''}
        </div><div id="wb-preview"></div>
        <div id="wb-ops">
        ${deleted?action('restore','恢复文件'):action('open','在桌面定位')+(c.type==='note'?action('markdown','Markdown'):'')}
        ${!deleted&&['note','code'].includes(c.type)?action('send','寄给未来的自己','mailDesk'):''}
        ${action('download','下载副本','save')}${!deleted?action('delete','移入最近删除','binDesk'):''}
        </div>`;
      detail.querySelector('[data-do=star]')?.setAttribute('aria-pressed',String(!!c.starred));
      const previewBox=$('wb-preview');
      if(['image','pdf'].includes(c.type)){
        asset(c).then(url=>{
          if(!url){previewBox.textContent='附件不可用，请重新导入';return}
          const node=document.createElement(c.type==='pdf'?'iframe':'img');
          node.src=url;node.title=c.title;previewBox.append(node);
        });
      }else if(c.type==='note'){
        previewBox.classList.add('wb-article');
        previewBox.innerHTML=preview(c.text)||'<small>空白笔记</small>';
      }else{
        const pre=document.createElement('pre');pre.textContent=textOf(c)||'暂无内容';previewBox.append(pre);
      }
    }
    function choose(row){
      if(!row)return;
      select(row);frame.classList.add('viewing');
    }
    detail.onclick=e=>{
      const op=e.target.closest('[data-do]')?.dataset.do;
      if(!op||!selection)return;
      const {board,c,index}=selection;
      switch(op){
        case 'open':locate(board,c);break;
        case 'markdown':markdown(c);break;
        case 'back':frame.classList.remove('viewing');break;
        case 'star':c.starred=!c.starred;persist();draw();break;
        case 'rename':{
          const title=detail.querySelector('strong'),name=document.createElement('input');
          name.maxLength=80;name.value=c.title;name.setAttribute('aria-label','文件名称');
          title.replaceWith(name);name.focus();name.select();
          name.onkeydown=e=>{
            if(e.isComposing)return;
            if(e.key==='Escape'){e.preventDefault();name.value=c.title;name.blur()}
            if(e.key==='Enter')name.blur();
          };
          name.onblur=()=>{
            if(name.value.trim()&&name.value.trim()!==c.title){c.title=name.value.trim();update(c);persist()}
            draw();
          };break;
        }
        case 'delete':api.erase(c,board,true);frame.classList.remove('viewing');reload();break;
        case 'restore':api.restore(board,index);frame.classList.remove('viewing');reload();break;
        case 'download':download(c);break;
        case 'send':send(c);break;
      }
    };
    list.onclick=e=>choose(rows[e.target.closest('[data-row]')?.dataset.row]);
    list.ondblclick=e=>{
      const row=rows[e.target.closest('[data-row]')?.dataset.row];
      if(row&&!row.deleted)locate(row.board,row.c);
    };
    $('wb-scopes').onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn)return;
      frame.classList.remove('viewing');
      folder=btn.dataset.folder;list.scrollTop=0;draw();
    };
    filter.onchange=sort.onchange=input.oninput=()=>{frame.classList.remove('viewing');draw()};
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)choose(rows[0])};
    $('wb-new').onclick=()=>markdown(api.create());
    $('wb-import').onclick=()=>$('wb-picker').click();
    $('wb-picker').onchange=async e=>{
      const before=active().items.length;
      await api.importFiles(e.target.files);e.target.value='';
      if(!frame.isConnected)return;
      folder='all';input.value=filter.value='';
      selection={c:active().items[before]};
      reload();list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
    };
    reload();
  }
  return {paint,send,markdown,finder,wallpaper};
}
