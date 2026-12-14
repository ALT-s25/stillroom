'use strict';
const escapeText=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
const sourceKey='tw6.library';
const normalizeText=s=>s.replace(/^\uFEFF/,'').replace(/\r\n?|\u2028|\u2029/g,'\n').replace(/\t/g,'    ');
const typeable=s=>s.replace(/[^\n\x20-\x7e]/gu,'');
const lengthOf=s=>Array.from(s).length;
const forbidden=/[\x00-\x09\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
const validText=s=>typeof s==='string'&&s.length<=6000&&lengthOf(s)<=3000&&/[!-~]/.test(s)&&!forbidden.test(s);
const languageFrom=s=>Object.keys(library).find(k=>s.toLowerCase().endsWith('.'+library[k][0]))||lang;
let custom=null,drill=null,collection=[];
try{
  const data=JSON.parse(localStorage.getItem(sourceKey)||'[]');
  if(Array.isArray(data))collection=data.filter(e=>e&&typeof e.id==='string'&&Number.isInteger(e.rev)&&
    typeof e.lang==='string'&&Object.hasOwn(library,e.lang)&&typeof e.title==='string'&&
    e.title.length<=90&&validText(e.text));
}catch{}
function commit(list){
  try{localStorage.setItem(sourceKey,JSON.stringify(list));collection=list;return true}
  catch{$('formError').textContent='无法保存到本机，请检查浏览器存储权限和剩余空间。';return false}
}
function openSet(item,kind='free'){
  custom=item;drill=null;num=0;mode=kind;lang=item.lang;save();reset();
}
function shelf(){
  modal('我的题库',`<div class="shelfHead">
    <span>${collection.length} 道自定义题</span><button id="newSet">${icon('add')}新建练习</button>
    </div>
    ${collection.length?'':'<div class="empty"><h3>把自己的代码变成练习</h3><p>新建练习后可粘贴代码或导入本地文件。题目只保存在这个浏览器中。</p></div>'}
    <div id="list">${collection.map((item,i)=>{
      const runs=records.filter(r=>r.item===item.id&&r.rev===item.rev&&r.mode==='free');
      return `<div class="item">${action('play',`<span>${escapeText(item.title)}</span><small>${item.lang}　${typeable(item.text).length} 字符${runs.length?'　最佳 '+Math.max(...runs.map(r=>r.wpm))+' WPM':''}</small>`,i,'itemName')}
       ${action('edit','编辑',i)}${action('del','删除',i)}${action('play',icon('play')+'练习',i,'start')}</div>`;
    }).join('')}</div>
    <div class="buttons">${action('builtin','查看内置练习')}</div>`,{
      play:i=>openSet(collection[i]),edit:i=>editSet(collection[i]),del:i=>removeSet(collection[i]),builtin:pickExercise
    });
  $('newSet').onclick=()=>editSet();
}
function removeSet(item){
  modal('删除练习',`<p>确定删除「${escapeText(item.title)}」吗？以前的成绩会保留，但无法再从记录重练这道题。</p>
    <p id="formError" role="alert"></p><div class="buttons">${action('back','取消')}<button id="removeSet" class="danger">删除题目</button></div>`,{back:shelf});
  $('removeSet').onclick=()=>{
    if(!commit(collection.filter(a=>a.id!==item.id)))return;
    if(custom?.id===item.id){custom=null;num=0;reset()}
    shelf();
  };
}
function editSet(item=null,incoming=null){
  modal(item?'编辑练习':'新建练习',`
    <form id="setForm">
    <div class="inline"><label>题目名称<input id="setName" maxlength="64" autocomplete="off" placeholder="例如，数组去重"></label>
    <label>语言<select id="setLang">${Object.keys(library).map(key=>'<option>'+key+'</option>').join('')}</select></label></div>
    <div class="shelfHead"><label for="setText">代码片段</label><button type="button" id="upload">${icon('upload')}导入文本文件</button></div>
    <input hidden id="sourceFile" type="file">
    <textarea id="setText" rows="8" wrap="off" autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="粘贴或输入代码。内容只用于打字，不会执行。"></textarea>
    <small id="setSize"></small>
    <p class="hint">保留空行与行尾换行，每个 Tab 转为四个空格。中文等非 ASCII 字符会显示，但无需输入。</p>
    <p id="formError" role="alert"></p>
    <div class="buttons"><button type="button" id="backList">返回题库</button>
    <button type="submit">保存</button><button type="submit" value="play" class="primary">保存并练习</button></div>
    </form>`);
  dialog.className='large';
  const form=$('setForm'), field=$('setText'),title=$('setName'),error=$('formError'),picker=$('sourceFile');
  function count(){
    const value=normalizeText(field.value),n=lengthOf(value),m=typeable(value).length;
    $('setSize').textContent=`${n} / 3000 字符　${m} 个需输入　${n-m} 个自动跳过`;
    error.textContent=n>3000?'代码过长，请缩短到 3000 个字符以内。':forbidden.test(value)?
      '请移除控制字符或双向文本标记。':n&&!validText(value)?'至少需要一个可输入的英文、数字或半角标点。':'';
    return value;
  }
  function fill(name,text,language){
    title.value=name.slice(0,64);$('setLang').value=language;
    field.value=text.slice(0,65536);count();
    if(text.length>65536)error.textContent='片段过大，仅载入开头部分。请选择需要练习的片段，保留最多 3000 个字符。';
  }
  if(item)fill(item.title,item.text,item.lang);
  else if(incoming)fill(incoming.title,incoming.text,languageFrom(incoming.title));
  else fill('','',lang);
  field.oninput=count;
  $('backList').onclick=shelf;
  $('upload').onclick=()=>picker.click();
  picker.onchange=async()=>{
    const file=picker.files[0];if(!file)return;
    picker.value='';
    if(file.size>262144){error.textContent='文件超过 256 KB，请改为粘贴所需片段。';return}
    try{
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      if(!field.isConnected)return;
      fill(file.name,text,languageFrom(file.name));
    }catch{error.textContent='无法读取，请使用 UTF-8 编码的纯文本文件。'}
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const text=count(),name=title.value.trim();
    if(!name||forbidden.test(name)){error.textContent='请填写有效的题目名称。';title.focus();return}
    if(!text){error.textContent='请先输入代码片段。';return}
    if(!validText(text))return;
    const language=$('setLang').value;
    const updated={id:item?.id||Date.now().toString(36)+Math.random().toString(36).slice(2),
      rev:item?item.rev+Number(item.text!==text||item.lang!==language):1,title:name,lang:language,text};
    if(!commit([updated,...collection.filter(a=>a.id!==updated.id)]))return;
    if(e.submitter?.value==='play'){dialog.close();openSet(updated)}
    else {if(custom?.id===updated.id)openSet(updated);shelf()}
  };
  title.focus();
}
function desktopBridge(){
  if(window.parent===window||window.name!=='stillroom.tool')return;
  window.addEventListener('message',e=>{
    const d=e.data;
    if(e.source!==window.parent||d?.kind!=='stillroom.code'||typeof d.text!=='string'||typeof d.title!=='string')return;
    editSet(null,{title:d.title.slice(0,64),text:d.text});
  });
  window.parent.postMessage('stillroom.typora.ready','*');
}

// Keep only the expected characters. Exercises never reuse private snippets.
const printable=n=>Number.isInteger(n)&&(n===10||n>=32&&n<=126);
const toKey=ch=>swaps[ch]||baseKey(ch);
const keyChar=k=>k==='space'?' ':k==='enter'?'\n':k;
const keyTitle=ch=>ch==='\n'?'Enter':ch===' '?'Space':ch;
function problemKeys(source){
  const totals=new Map();
  function merge(n,v){
    if(!printable(n)||!Number.isInteger(v)||v<1)return;
    const ch=String.fromCharCode(n),k=toKey(ch);
    const old=totals.get(k)||{char:ch,n:0,peak:0};
    if(v>old.peak){old.peak=v;old.char=ch}
    old.byChar??=new Map();old.byChar.set(ch,(old.byChar.get(ch)||0)+v);
    old.n+=v;totals.set(k,old);
  }
  const samples=source==='round'?[{wrongCodes}]:[
    ...(phase==='end'?[]:[{wrongCodes}]),...records
  ].slice(0,source==='last'?10:undefined);
  for(const r of samples){
    if(r.wrongCodes)for(const [n,v] of Object.entries(r.wrongCodes))merge(Number(n),v);
    else for(const [k,v] of Object.entries(r.tally))merge(keyChar(k).charCodeAt(0),v);
  }
  return [...totals].sort((a,b)=>b[1].n-a[1].n);
}
function heatMap(scope='last'){
  const ranked=problemKeys(scope),counts=new Map(ranked), peak=ranked[0]?.[1].n||1;
  const selected=new Set(ranked.slice(0,3).map(([k])=>k));
  const keys=Legion.on()?Legion.heat(counts,peak):rows.map(r=>'<div>'+r.map(entry=>{
    const [k,w]=typeof entry==='string'?[entry,1]:entry;
    const n=counts.get(k)?.n||0,canUse=k.length===1||k==='enter'||k==='space';
    const label=escapeText(k==='space'?'Space':keyLabels[k]??k.toUpperCase());
    const css=`flex:${w};${n?'background:rgba(240,106,50,'+(.25+.75*n/peak)+')':''}`;
    if(!canUse)return `<span style="${css}">${label}</span>`;
    return `<button class="heatKey" data-key="${escapeText(k)}" style="${css}" title="${label} · ${n} 次">${label}</button>`;
  }).join('')+'</div>').join('');
  modal('错键热图',`<div class="scope">${[['last','近期练习'],['all','全部记录'],['round','本轮']].map(([id,title])=>action('switch',title,id,id===scope?'active':'')).join('')}</div>
    <p class="hint">${scope==='round'?'仅统计本轮':scope==='all'?'统计全部记录和当前练习':'统计近期最多 10 轮，包含当前练习'}。颜色越亮，目标键误按次数越多。${Legion.on()?'数字区与主键区共享目标字符计数。':''}</p>
    <div class="map">${keys}</div>
    <div class="ranking">${ranked.length?ranked.slice(0,6).map(([k,r])=>`<button data-key="${escapeText(k)}"><kbd>${escapeText(keyTitle(r.char))}</kbd>${r.n} 次</button>`).join(''):'还没有错键。可以点击上方键位，或先练常用符号。'}</div>
    <div class="summary"><h3>专项复练</h3><p id="pickInfo"></p></div>
    <div class="buttons"><button id="punct">常用符号</button><button class="primary" id="drillStart">开始复练</button></div>`,{switch:heatMap});
  dialog.className='large';
  let symbolsMode=false;
  const target=()=>symbolsMode?'(){}[]':Array.from(selected,k=>k.startsWith('num:')?k.slice(4):counts.get(k)?.char||keyChar(k)).join('');
  function show(){
    for(const b of $('popup').querySelectorAll('[data-key]'))b.setAttribute('aria-pressed',selected.has(b.dataset.key));
    const keys=[...target()].map(keyTitle);
    $('pickInfo').textContent=keys.length?'目标字符　'+keys.join('　')+'。先熟悉键位，再练含这些字符的代码。':'选择 1 至 5 个目标键。';
    $('drillStart').disabled=!keys.length;
    $('punct').classList.toggle('active',symbolsMode);
  }
  for(const b of $('popup').querySelectorAll('[data-key]'))b.onclick=()=>{
    symbolsMode=false;const k=b.dataset.key;
    if(selected.has(k))selected.delete(k);
    else if(selected.size<5)selected.add(k);
    else {$('pickInfo').textContent='最多选 5 个键，请先取消一个已选键。';return}
    show();
  };
  $('punct').onclick=()=>{symbolsMode=!symbolsMode;selected.clear();show()};
  $('drillStart').onclick=()=>{dialog.close();startDrill(target())};
  show();
}
function startDrill(targets){
  if(!targets||targets.length>6||![...targets].every(c=>printable(c.charCodeAt(0))))return;
  const bank=topics().flatMap(([,s])=>s.split('\n').map(l=>l.trim()));
  const lines=[];
  const chars=[...targets].filter(c=>c!=='\n'&&c!==' ');
  if(chars.length)lines.push(Array(3).fill(chars.join('')).join(' '));
  for(const c of targets){
    if(c==='\n'){lines.push('a','','b','','c');continue}
    const matches=bank.filter(l=>l.includes(c)&&!lines.includes(l)).sort((a,b)=>a.length-b.length);
    if(matches.length)lines.push(...matches.slice(0,2));
    else lines.push(c+'a'+c+' b'+c+' c'+c);
  }
  custom=null;drill={targets,text:lines.join('\n')};num=0;mode='free';reset();
}
function showRecords(){
  const dates=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-6);return day(d)});
  const buckets=dates.map(date=>records.filter(r=>day(r.date)===date).length);
  const peak=Math.max(1,...buckets),total=buckets.reduce((a,b)=>a+b,0);
  const chart=dates.map((date,i)=>`<div><b>${buckets[i]}</b><i style="height:${64*buckets[i]/peak}px"></i><small>${i===6?'今天':date.slice(5).replace('-','/')}</small></div>`).join('');
  const rows=records.slice(0,30).map((r,i)=>{
    const title=r.targets?'专项复练':r.item?r.title:library[r.lang][r.num+1][0];
    const missing=r.item&&!collection.some(q=>q.id===r.item&&q.rev===r.rev);
    return `<tr><td>${day(r.date).slice(5)}</td><td><span>${escapeText(title)}</span><small>${r.lang}${r.mode==='race'?' · 60 秒':''}</small></td><td>${r.wpm}</td><td>${r.acc}%</td><td>${missing?'—':action('play','重练',i)}</td></tr>`;
  }).join('');
  modal('练习记录',`<h3>最近 7 天完成 ${total} 次练习</h3>
    <div class="trend">${chart}</div>
    <p>${lang} · ${drill?'错键专项':custom?'自定义题':free()?'自由练习':'限时挑战'}　今日最佳 ${best(true)??'—'} WPM，本机最佳 ${best()??'—'} WPM</p>`+
    (records.length?`<table><thead><tr><th>日期</th><th>练习</th><th>WPM</th><th>准确率</th><th></th></tr></thead><tbody>${rows}</tbody></table><p class="hint">仅显示最近 30 次练习。已删除或更改的题目无法重练。</p>`:'<p>完成一轮练习后，可在这里查看速度和准确率。</p>')+
    (portable?'':'<p>当前浏览器无法保存记录。</p>'),{
      play:i=>{
        const r=records[i];lang=r.lang;
        if(r.targets){startDrill(r.targets);return}
        if(r.item){openSet(collection.find(t=>t.id===r.item),r.mode);return}
        custom=drill=null;num=r.num;mode=r.mode;reset();
      }
    });
}
