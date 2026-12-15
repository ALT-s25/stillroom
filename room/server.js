(function serverModule(){
  'use strict';
  const client = n => n.type==='web'||n.type==='phone';
  const catalog = {
    web:'网页客户端',phone:'移动客户端',router:'负载均衡',gateway:'API 网关',
    api:'应用服务',worker:'后台任务',cache:'内存缓存',db:'关系数据库',queue:'消息队列',storage:'对象存储'
  };
  const names={web:'WEB',phone:'MOB',router:'LB',gateway:'GW',api:'API',worker:'JOB',cache:'RAM',db:'SQL',queue:'MQ',storage:'OBJ'};
  const num=n=>n.toLocaleString('en-US',{maximumFractionDigits:1}), rate=n=>n>0&&n<.1?'<0.1':num(n);
  const gid=(a,b)=>a+'-'+b;
  const fees={web:0,phone:0,router:128,gateway:190,api:216,worker:165,cache:98,db:460,queue:158,storage:95};
  function sample(){
    const layout=[[70,158],[70,440],[299,300],[525,158],[525,440],[765,38],[765,300],[765,561]];
    const nodes=[
      ['web',0,0],['phone',0,0],['router',5000,2],['api',900,13,'商品服务',2],
      ['api',900,13,'订单服务'],['cache',3200,1,'Redis 缓存'],['db',960,9,'订单数据库'],['queue',1500,4]
    ].map(([type,cap,delay,name,count=1],index)=>({id:index+1,type,cap,delay,name:name||catalog[type],count,x:layout[index][0],y:layout[index][1],fee:fees[type]}));
    const edges=[[1,3,1],[2,3,1],[3,4,7],[3,5,3],[4,6,8],[4,7,2],[5,7,5],[5,8,5]].map(([a,b,w])=>({a,b,w}));
    return {nodes,edges,title:'电商订单系统',traffic:2400};
  }
  // Accept the same bounded acyclic graphs as Blueprint; never mutate the original.
  function readGraph(data){
    const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
    const valid=(v,len)=>typeof v==='string'&&v.trim()&&v.length<=len;
    function guard(ok){if(!ok)throw Error('图纸格式不正确，请使用 Blueprint 导出的 JSON。')}
    guard(data&&valid(data.title,22)&&int(data.traffic,0,10000)&&Array.isArray(data.nodes)&&data.nodes.length<=40&&Array.isArray(data.edges)&&data.edges.length<=100);
    if(!data.nodes.length)throw Error('图纸为空，请先在 Blueprint 添加节点。');
    const map=new Map(),edges=[],set=new Set();
    for(const n of data.nodes){
      guard(n&&int(n.id,1,99999)&&!map.has(n.id)&&typeof n.type==='string'&&Object.hasOwn(catalog,n.type)&&valid(n.name,16)&&int(n.count,1,50)&&int(n.cap,client(n)?0:1,100000)&&int(n.delay,0,1000));
      const x=n.x??(map.size%6)*215,y=n.y??Math.floor(map.size/6)*230,fee=n.fee??fees[n.type];
      guard(int(x,-3000,3000)&&int(y,-3000,3000)&&int(fee,0,50000));
      map.set(n.id,{id:n.id,name:n.name,type:n.type,count:n.count,cap:n.cap,delay:n.delay,x,y,fee,offline:n.offline===true&&!client(n),label:names[n.type],from:[],to:[]});
    }
    for(const link of data.edges){
      guard(link&&map.has(link.a)&&map.has(link.b)&&!client(map.get(link.b))&&int(link.w,1,100));
      const {a,b,w}=link,id=gid(a,b);
      guard(!set.has(id));set.add(id);
      const e={id,a,b,w};map.get(a).to.push(e);map.get(b).from.push(e);edges.push(e);
    }
    const nodes=Array.from(map.values()),order=nodes.filter(n=>!n.from.length);
    const indeg=new Map(nodes.map(n=>[n.id,n.from.length]));
    for(const n of order)for(const e of n.to){
      const size=indeg.get(e.b)-1;indeg.set(e.b,size);
      if(!size)order.push(map.get(e.b))
    }
    guard(nodes.length===order.length);
    return {map,edges,nodes:order,clients:nodes.filter(client).length,title:data.title,traffic:data.traffic};
  }
  // Blueprint uses weighted fan-out, arrival-time averaging and a 2 ms transit cost per edge.
  function simulate(graph,qps,down,copies){
    const metrics=new Map(graph.nodes.map(n=>[n.id,{input:0,ms:0}]));
    const flows=new Map();
    let done=0,ms=0;
    for(const n of graph.nodes){
      const m=metrics.get(n.id),start=client(n);
      const count=copies.get(n.id)||n.count,cap=start?Infinity:n.cap*count,offline=down.has(n.id);
      if(start)m.input=qps/graph.clients;
      const load=m.input/cap,output=offline?0:Math.min(cap,m.input);
      const delay=start?0:n.delay/(1-Math.min(.95,load));
      const elapsed=m.input?m.ms/m.input+delay:0;
      Object.assign(m,{cap,load,output,delay,offline,count,lost:m.input-output});
      if(!n.to.length){
        if(!start){done+=output;ms+=output*elapsed}
        else m.lost=m.input;
      }
      const weight=n.to.reduce((s,e)=>s+e.w,0);
      for(const e of n.to){
        const f=output*e.w/weight,d=metrics.get(e.b);
        flows.set(e.id,f);d.input+=f;d.ms+=f*(elapsed+2);
      }
    }
    return {metrics,flows,done,miss:Math.max(0,qps-done),latency:done?ms/done:0};
  }
  // A trace picks one route through the chosen node without enumerating all possible paths.
  function representative(graph,model,pick){
    const path=[graph.map.get(pick)];
    const peak=edges=>edges.reduce((best,e)=> !best||model.flows.get(e.id)>model.flows.get(best.id)?e:best,null);
    while(path[0].from.length)path.unshift(graph.map.get(peak(path[0].from).a));
    while(path.at(-1).to.length)path.push(graph.map.get(peak(path.at(-1).to).b));
    return path;
  }

  // The immutable input document is stored independently of Blueprint's editable canvas.
  function documentOf(graph,traffic=graph.traffic,copies=new Map(),down=null){
    const nodes=Array.from(graph.map.values(),n=>{
      const {id,name,type,cap,delay,fee,x,y}=n;
      return {id,name,type,cap,delay,fee,x,y,count:copies.get(id)||n.count,...((down?down.has(id):n.offline)?{offline:true}:{})};
    });
    return {title:graph.title,traffic,nodes,edges:graph.edges.map(({a,b,w})=>({a,b,w}))};
  }
  const storagePrefix='lab.record.',format='stillroom.lab.1';
  function project(key){
    return JSON.parse(localStorage.getItem(key));
  }
  function parseRecord(v){
    if(v?.format!==format||typeof v.id!=='string'||!/^[a-z0-9-]{8,48}$/.test(v.id)||typeof v.title!=='string'||v.title.length>64||!Number.isSafeInteger(v.created))throw Error();
    const graph=readGraph(v.graph),params=v.params;
    if(!Number.isInteger(params.traffic)||params.traffic<0||params.traffic>10000||!Array.isArray(params.down)||!Array.isArray(params.copies)||!graph.map.has(params.selected))throw Error();
    const server=id=>graph.map.has(id)&&!client(graph.map.get(id));
    if(!params.down.every(server)||!params.copies.every(pair=>Array.isArray(pair)&&server(pair[0])&&Number.isInteger(pair[1])&&pair[1]>=1&&pair[1]<=50))throw Error();
    return {format,id:v.id,title:v.title,created:v.created,graph:documentOf(graph),params:{traffic:params.traffic,down:params.down,copies:params.copies,selected:params.selected,focusOnly:!!params.focusOnly}};
  }
  function records(){
    const list=[];
    try{
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);
        if(!key.startsWith('stillroom.'+storagePrefix))continue;
        try{
          const v=parseRecord(JSON.parse(localStorage.getItem(key)));
          if(key==='stillroom.'+storagePrefix+v.id)list.push(v);
        }catch{}
      }
    }catch{}
    return list.sort((a,b)=>b.created-a.created);
  }
  function download(name,text,type){
    const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');
    a.download=name.replace(/[\\/<>:"|?*]/g,'_');a.href=url;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  }
  function comparison(base,model,input,qps){
    const ms=m=>m.done?num(m.latency):'—';
    const delta=(a,b)=>a==null||b==null?'—':Math.abs(b-a)<.000001?'0':(b>a?'+':'−')+rate(Math.abs(b-a));
    return [
      ['入口',num(input),num(qps),delta(input,qps),'QPS'],
      ['完成吞吐',rate(base.done),rate(model.done),delta(base.done,model.done),'QPS'],
      ['缺口',rate(base.miss),rate(model.miss),delta(base.miss,model.miss),'QPS'],
      ['平均延迟',ms(base),ms(model),delta(base.done?base.latency:null,model.done?model.latency:null),'ms'],
    ];
  }
  let release=null,openedCopy='',returnCopy='';
  // The history entry belongs to this particular visit to Blueprint. Reloading
  // the iframe or the tab must stay on the same copy, never the primary drawing.
  window.addEventListener('message',e=>{
    if(location.hash!=='#blueprint'||e.data!=='stillroom.blueprint.ready'||e.source!==$('toolView').firstElementChild?.contentWindow)return;
    const id=window.history.state?.labCopy;
    if(!id)return;
    returnCopy=id;
    if(openedCopy===id){openedCopy='';return}
    const r=records().find(item=>item.id===id);
    if(!r)return;
    const plan=documentOf(readGraph(r.graph),r.params.traffic,new Map(r.params.copies),new Set(r.params.down));
    e.source.postMessage({kind:'stillroom.labcopy',id,plan,original:r.graph},'*');
  });
  window.addEventListener('hashchange',e=>{
    if(!e.oldURL.endsWith('#blueprint')||!returnCopy)return;
    const id=returnCopy;returnCopy=openedCopy='';
    if(!$('panel').open&&$('toolView').hidden)window.LabBook.open(id);
  });
  actions.server=()=>openServer();
  window.LabBook={open(id){
    const record=records().find(r=>r.id===String(id));
    if(!record){toast('此实验在当前浏览器中不可用');return false}
    openServer(record);return true;
  }};
  function openServer(initial){
    if(release)release();
    const panel=$('panel');
    const sources={demo:readGraph(sample())};
    let reason='';
    try{
      const data=project('bp.graph.1');
      if(data)sources.saved=readGraph(data)
    }catch{reason='本机图纸为空或无法读取，已载入示例。'}
    const source=sources.saved?'saved':'demo';
    const tools=(name,key)=>`<button id="sr-${key}" type="button" class="sr-icon" title="${name}" aria-label="${name}">${icon(key)}</button>`;
    modal('私人机房',`
      <section id="sr-visual">
        <canvas id="sr-canvas" aria-label="三维模拟机房。点设备查看负载，拖动旋转，滚轮或双指推近。"></canvas>
        <div id="sr-fallback" hidden>3D 视图暂不可用。仍可用节点列表调整负载和实例。</div>
        <div id="sr-sceneTop">
          <div class="sr-label"><span id="sr-fileTag"></span><strong id="sr-project"></strong></div>
          <div id="sr-cameras">${tools('拉近','plus')}${tools('拉远','minus')}${tools('回正视角','undo')}</div>
        </div>
        <div id="sr-sceneBottom">
          <div id="sr-cue"><span>拖动环视　滚轮缩放　点设备查看<em>　W / S 前后　A / D 横移</em></span><button id="sr-isolate" aria-pressed="false">只看选中路径</button></div>
          <div id="sr-path" aria-label="经过所选节点的主流量路径"></div>
        </div>
      </section>
      <section id="sr-controls" tabindex="0" aria-label="流量与节点">
        <section>
          <div class="sr-row"><strong>入口流量</strong><button id="sr-reset">${icon('undo')} 恢复图纸参数</button></div>
          <div class="sr-qps"><input type="number" id="sr-flow" value="0" aria-label="入口流量" min="0" max="10000" step="1"> <small>QPS</small>
            <div class="sr-levels">${[1,1.5,2].map(n=>`<button data-scale="${n}">${n}×</button>`).join('')}</div>
          </div>
          <input type="range" min="0" max="10000" id="sr-load" value="0" aria-label="调节入口请求量">
          <table id="sr-compare" aria-label="原图与当前方案对比">
            <thead><tr><th>指标</th><th>原图</th><th>当前</th><th>变化</th></tr></thead>
            <tbody id="sr-values"></tbody>
          </table>
          <p id="sr-tip"></p>
        </section>
        <section id="sr-selection"></section>
        <section id="sr-book">
          <div class="sr-row"><strong>实验记录</strong><button id="sr-desk">${icon('note')} 写入桌面报告</button></div>
          <div class="sr-entry"><input id="sr-title" type="text" maxlength="60" aria-label="实验名称"><button id="sr-save">保存实验</button></div>
          <div class="sr-out"><button id="sr-copy">在 Blueprint 编辑副本 ${icon('up')}</button>
          <button id="sr-md" title="导出 Markdown 报告" aria-label="导出 Markdown 报告">.md</button>
          <button id="sr-bundle" title="导出实验文件，可再次导入" aria-label="导出实验文件">.json</button></div>
          <p id="sr-status" role="status"></p>
        </section>
        <section id="sr-inventory">
          <div class="sr-row"><strong>节点负载</strong><span id="sr-summary"></span></div>
          <div id="sr-nodeList"></div>
        </section>
        <details id="sr-description"><summary>模拟方法与限制</summary>
          <p>入口平均分配请求，节点按连线权重分流。每跳耗时 2 ms，节点延迟为基础延迟除以剩余容量比例，剩余比例最低按 5% 计。完成量仅统计非入口终点，平均延迟按完成吞吐加权。</p>
          <p>路径按选中节点逐段取流量最大的上下游。每个模块代表一组同类实例。重启会中断约 3 秒，模型未计算重试、积压或自动切换。仅在本机试算，不会改写原图或连接真实主机。保存时处于重启中的节点会记为下线。</p>
        </details>
      </section>
    `,'server');
    const heading=panel.querySelector('.modalTop');
    heading.querySelector('h2').insertAdjacentHTML('beforebegin',`<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="7" rx="1"/><rect x="3" y="14" width="18" height="7" rx="1"/><path d="M6 6.5h2m2 0h2m-6 11h2m2 0h2M16 6.5h2m-2 11h2"/></svg>`);
    $('panelTitle').insertAdjacentHTML('afterend',`
      <span class="sr-tag">本地模拟</span>
      <div id="sr-tools">
        <select id="sr-records" aria-label="重新打开实验"></select>
        <select id="sr-source" aria-label="选择图纸">${sources.saved?'<option value="saved">本机图纸</option>':''}<option value="demo">示例图纸</option></select>
        <input hidden type="file" id="sr-json" accept=".json,application/json">
        <button id="sr-import" title="导入 Blueprint 图纸或机房实验 JSON">${icon('file')} 导入<span>文件</span></button>
        <button id="sr-open" title="打开 Blueprint 原工作区">Blueprint ${icon('up')}</button>
      </div>`);
    const message=document.createElement('div');message.hidden=true;message.id='sr-message';message.setAttribute('role','status');$('sr-visual').append(message);
    let picker=source,graph=sources[source],qps=graph.traffic,selected,model,focusOnly=false,view=null,closed=false,noticeTimer;
    const down=new Set(),copies=new Map(),timers=new Map();
    let history=records(),activeRecord=null,base,changed=false;
    const el=key=>$('sr-'+key);
    function notify(s){clearTimeout(noticeTimer);message.textContent=s;message.hidden=false;noticeTimer=setTimeout(()=>message.hidden=true,3200)}
    function cleanTimers(){for(const t of timers.values())clearTimeout(t);timers.clear()}
    function cleanup(){
      if(closed)return;
      closed=true;watch.disconnect();cleanTimers();clearTimeout(noticeTimer);
      panel.removeEventListener('close',cleanup);
      view?.dispose();view=null;release=null;
    }
    const watch=new MutationObserver(()=>{if(!panel.open||panel.dataset.page!=='server')cleanup()});
    watch.observe(panel,{attributes:true,attributeFilter:['open','data-page']});
    panel.addEventListener('close',cleanup);release=cleanup;

    function fillHistory(){
      const menu=el('records');
      menu.replaceChildren(new Option('历史实验 · '+history.length,''));
      for(const r of history){
        const date=new Date(r.created).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
        menu.add(new Option(r.title+' · '+date,r.id));
      }
      menu.disabled=!history.length;
    }
    function reset(record=null){
      cleanTimers();down.clear();copies.clear();focusOnly=false;
      activeRecord=record;
      for(const n of graph.nodes)if(n.offline)down.add(n.id);
      base=simulate(graph,graph.traffic,down,copies);
      qps=graph.traffic;
      if(record){
        down.clear();
        const p=record.params;
        qps=p.traffic;p.down.forEach(id=>down.add(id));p.copies.forEach(([id,n])=>copies.set(id,n));focusOnly=p.focusOnly;
      }
      model=simulate(graph,qps,down,copies);
      selected=record?.params.selected||critical()?.id||graph.nodes.find(n=>!client(n))?.id||graph.nodes[0].id;
      el('title').value=record?.title||'';
      el('fileTag').textContent={saved:'本机图纸',demo:'示例图纸',file:'导入图纸',record:'实验原图',fork:'编辑副本'}[picker]+'  /  '+graph.nodes.length+' 个节点';
      el('project').textContent=graph.title;
      el('nodeList').innerHTML=graph.nodes.map(n=>`<button type="button" class="sr-node" data-item="${n.id}"><span class="sr-code">${n.label}</span><span class="sr-name">${esc(n.name)}</span><i><b></b></i><span class="sr-stat"></span></button>`).join('');
      for(const b of panel.querySelectorAll('[data-scale]'))b.disabled=graph.traffic*Number(b.dataset.scale)>10000||!graph.traffic;
      view?.reset();render();
    }
    function critical(){
      return graph.nodes.slice().sort((a,b)=>{
        const x=model.metrics.get(a.id),y=model.metrics.get(b.id);
        return (y.lost-x.lost)||(y.load-x.load);
      }).find(n=>model.metrics.get(n.id).lost>1e-6||(!client(n)&&model.metrics.get(n.id).input>0));
    }
    function choose(id){
      selected=id;render();
      if(matchMedia('(max-width:760px)').matches)el('controls').scrollTop=el('selection').offsetTop;
      else el('controls').scrollTop=0;
    }
    function paintDetail(){
      const n=graph.map.get(selected),m=model.metrics.get(selected),busy=timers.has(n.id);
      const phase=busy?'重启中':m.offline?'已下线':m.load>1?'过载':m.input?'在线':'空闲';
      const avail=m.offline||client(n);
      el('selection').innerHTML=`
      <div class="sr-row"><strong>${esc(n.name)}</strong><span class="sr-state ${m.offline||m.load>1?'sr-warn':''}">${phase}</span></div>
      <div class="sr-sub">${catalog[n.type]} · #${n.id}${client(n)?'':' · '+num(n.cap)+' QPS / 实例'}</div>
      <dl class="sr-metric"><div><dt>流入 QPS</dt><dd>${rate(m.input)}</dd></div>
      <div><dt>${n.to.length?'转发':'完成'} QPS</dt><dd>${rate(client(n)&&!n.to.length?0:m.output)}</dd></div>
      <div><dt>节点延迟</dt><dd>${m.output&&!client(n)?num(m.delay)+' <small>ms</small>':'—'}</dd></div></dl>
      <div class="sr-actions">
      ${client(n)?'<span class="sr-sub">入口随总流量等分</span>':`<div class="sr-copies"><button data-op="remove" aria-label="减少实例" ${m.count<=1||avail?'disabled':''}>−</button><span>${m.count} 台</span><button data-op="add" aria-label="增加实例" ${m.count>=50||avail?'disabled':''}>+</button></div>
      <button data-op="switch" ${busy?'disabled':''}>${m.offline?'上线':'下线'}</button>
      <button data-op="restart" ${avail?'disabled':''}>重启</button>`}
      <button data-op="closeup" ${view?'':'hidden'}>近看</button></div>`;
    }
    function parameters(){
      return {traffic:qps,selected,focusOnly,down:[...down],copies:[...copies].filter(([id,count])=>graph.map.get(id).count!==count)};
    }
    function proposedTitle(){return graph.title+' · '+qps+' QPS'}
    function currentTitle(){return el('title').value.trim()||proposedTitle()}
    function status(){
      const p=parameters(),saved=activeRecord?.params;
      const ready=saved&&currentTitle()===activeRecord.title&&saved.traffic===p.traffic&&saved.selected===p.selected&&saved.focusOnly===p.focusOnly&&
        saved.down.length===p.down.length&&saved.down.every(id=>down.has(id))&&
        saved.copies.length===p.copies.length&&saved.copies.every(([id,count])=>copies.get(id)===count);
      changed=!ready;
      el('title').placeholder=proposedTitle();
      el('save').textContent=ready?'已保存':activeRecord?'另存实验':'保存实验';
      el('save').disabled=!!ready;
      el('status').textContent=ready?'已存入历史实验 · '+new Date(activeRecord.created).toLocaleString('zh-CN'):
        timers.size?'重启中的节点在记录中会保持离线。':'报告与副本会自动保存实验，原图保持不变。';
      el('copy').textContent=ready&&hasFork(activeRecord.id)?'继续编辑副本 ↗':'在 Blueprint 编辑副本 ↗';
    }
    function render(){
      model=simulate(graph,qps,down,copies);
      const path=representative(graph,model,selected);
      el('flow').value=qps;el('load').value=qps;
      el('load').style.setProperty('--pos',qps/100+'%');
      const fields=['traffic','success','drop','ms'];
      el('values').innerHTML=comparison(base,model,graph.traffic,qps).map(([label,a,b,d,unit],i)=>
        `<tr><th>${label} <small>${unit}</small></th><td>${esc(a)}</td><td id="sr-${fields[i]}">${esc(b)}</td><td>${esc(d)}</td></tr>`).join('');
      status();
      const limit=critical();
      el('tip').classList.toggle('sr-warn',model.miss>1e-6||!graph.clients);
      el('tip').textContent=!graph.clients?'缺少客户端，请在 Blueprint 添加入口。':!qps?'流量为零，向右拖动开始试算。':model.miss>1e-6&&limit?
        `${limit.name}${client(limit)?'未连接下游':down.has(limit.id)?'已下线':'过载'}，未完成 ${rate(model.metrics.get(limit.id).lost)} QPS。`:
        limit?`负载最高　${limit.name} · ${num(model.metrics.get(limit.id).load*100)}%`:'当前无活跃服务。';
      el('summary').textContent=(graph.nodes.length-down.size)+' / '+graph.nodes.length+' 在线';
      for(const b of panel.querySelectorAll('.sr-node')){
        const id=+b.dataset.item,n=graph.map.get(id),m=model.metrics.get(id);
        b.setAttribute('aria-pressed',String(selected===id));b.classList.toggle('sr-warn',m.offline||m.lost>1e-6);
        b.querySelector('b').style.width=(m.offline?0:client(n)?100/graph.clients:Math.min(100,100*m.load))+'%';
        b.querySelector('.sr-stat').textContent=timers.has(id)?'重启中':m.offline?'已下线':client(n)?'入口':num(100*m.load)+'%';
      }
      paintDetail();
      const p=el('path'),scroll=p.scrollLeft;
      p.innerHTML=path.map((n,i)=>{
        const healthy=model.metrics.get(n.id).output>0;
        const f=i?model.flows.get(gid(path[i-1].id,n.id)):null;
        return `${i?`<span title="${rate(f)} QPS" class="${!f?'sr-idle':''}">→</span>`:''}<button type="button" data-item="${n.id}" class="${down.has(n.id)?'sr-warn':!healthy?'sr-idle':''}" aria-pressed="${selected===n.id}">${esc(n.name)}</button>`;
      }).join('');
      const b=p.querySelector('[aria-pressed=true]');p.scrollLeft=scroll;
      if(b.offsetLeft<scroll||b.offsetLeft+b.offsetWidth>scroll+p.clientWidth)p.scrollLeft=b.offsetLeft-(p.clientWidth-b.offsetWidth)/2;
      el('isolate').setAttribute('aria-pressed',String(focusOnly));
      el('isolate').textContent=focusOnly?'显示全部路径':'只看选中路径';
      view?.update({model,selected,path:path.map(n=>n.id),focusOnly});
    }
    function load(value){
      if(!Number.isFinite(value))return;
      qps=Math.round(Math.max(0,Math.min(10000,value)));render();
    }
    function setup(record=null){
      view?.dispose();view=null;
      const canvas=document.createElement('canvas');
      canvas.id='sr-canvas';canvas.setAttribute('aria-label',el('canvas').getAttribute('aria-label'));el('canvas').replaceWith(canvas);
      try{view=window.rackView(canvas,{graph,onSelect:choose})}
      catch(e){console.warn('机房视图暂不可用',e)}
      el('fallback').hidden=!!view;el('cameras').hidden=!view;canvas.hidden=!view;el('cue').hidden=!view;
      el('controls').scrollTop=0;reset(record);
    }
    function loadDocument(kind,doc,label,record){
      if(!sources[kind])el('source').add(new Option(label,kind));
      graph=sources[kind]=readGraph(doc);picker=kind;el('source').value=kind;setup(record);
    }
    function hasFork(id){
      try{return !!project('bp.fork.'+id)}catch{return false}
    }
    function reopen(record){
      const old=el('source').querySelector('[value=fork]');
      old?.remove();delete sources.fork;
      if(hasFork(record.id)){
        try{
          sources.fork=readGraph(project('bp.fork.'+record.id));
          el('source').add(new Option('编辑副本','fork'));
        }catch{}
      }
      loadDocument('record',record.graph,'实验原图',record);
      notify('已恢复「'+record.title+'」'+(sources.fork?'，图纸菜单中可载入编辑副本。':''));
    }
    function snapshot(){
      if(!changed&&activeRecord)return activeRecord;
      const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11);
      return {format,id,created:Date.now(),title:currentTitle(),graph:documentOf(graph),params:parameters()};
    }
    function report(r){
      const clean=s=>String(s).replace(/[\r\n\t]/g,' ').replace(/[<>\[\]`*_#~]/g,v=>'＜＞［］｀＊＿＃～'['<>[]`*_#~'.indexOf(v)]);
      const rows=comparison(base,model,graph.traffic,qps);
      const path=representative(graph,model,selected).map(n=>clean(n.name)).join(' → ');
      const service=graph.nodes.filter(n=>!client(n));
      const cost=service.reduce((v,n)=>v+model.metrics.get(n.id).count*n.fee,0);
      const original=service.reduce((v,n)=>v+n.count*n.fee,0);
      const lines=['# '+clean(r.title),'','> 私人机房 · 本地模拟 · '+new Date(r.created).toLocaleString('zh-CN'),
        '','原图为「'+clean(graph.title)+'」，共 '+graph.nodes.length+' 个节点，'+graph.edges.length+' 条连接。','',
        '## 原图与当前方案','',...rows.map(([label,a,b,d,u])=>'- **'+label+'**　'+a+' → '+b+' '+u+'　变化 '+d),
        '- **预计月费**　¥'+num(original)+' → ¥'+num(cost)+'（含离线实例）','',
        '## 现场观察','',clean(el('tip').textContent),'','主流量路径　'+path,'',
        '## 节点配置','',...service.map(n=>{
          const m=model.metrics.get(n.id);
          return '- '+clean(n.name)+'　'+n.count+' → '+m.count+' 台，'+(n.offline?'离线':'在线')+' → '+(m.offline?'离线':'在线')+'，单台容量 '+num(n.cap)+' QPS，流入 '+rate(m.input)+' QPS，未完成 '+rate(m.lost)+' QPS';
        }),'','## 分流规则','',...graph.edges.map(e=>'- '+clean(graph.map.get(e.a).name)+' → '+clean(graph.map.get(e.b).name)+'，权重 '+e.w+'，流量 '+rate(model.flows.get(e.id))+' QPS'),
        '','## 方法与限制','','请求按权重分流，每跳耗时 2 ms。平均延迟仅按完成吞吐加权。试算未计入重试、排队和故障自动切换。','',
        '## 复盘','','- [ ] 解释主要瓶颈和吞吐变化','- [ ] 评估延迟、容量和月费的取舍','- [ ] 记录下一轮要验证的假设','',
        '实验编号　'+r.id,''];
      return lines.join('\n');
    }
    function persistRecord(){
      const r=snapshot();
      if(!changed)return r;
      if(!write(storagePrefix+r.id,r)){
        notify('本地空间不足，请导出实验 JSON 文件保留结果。');return null;
      }
      activeRecord=r;history=records();fillHistory();el('title').value=r.title;status();
      const detail='入口 '+num(qps)+' QPS，完成 '+rate(model.done)+' QPS，缺口 '+rate(model.miss)+' QPS。';
      try{window.MemoryHouse?.log('lab',r.title,{id:r.id,detail,report:report(r)})}catch{}
      return r;
    }
    el('records').onchange=e=>{
      const r=history.find(x=>x.id===e.target.value);
      e.target.value='';if(r)reopen(r);
    };
    el('title').oninput=status;
    el('save').onclick=()=>{if(persistRecord())notify('已保存。可从历史实验中重新打开。')};
    el('desk').onclick=()=>{
      const r=persistRecord();if(!r)return;
      if(!window.StudyDesk?.note)return notify('桌面暂不可用，请先导出 Markdown 报告。');
      const md=report(r);cleanup();window.StudyDesk.note(r.title+'.md',md,{labId:r.id});
    };
    el('md').onclick=()=>{const r=snapshot();download(r.title+'.md',report(r),'text/markdown;charset=utf-8')};
    el('bundle').onclick=()=>{
      const r=snapshot();download(r.title+'.lab.json',JSON.stringify({...r,report:report(r)},null,2),'application/json');
    };
    el('copy').onclick=()=>{
      const r=persistRecord();if(!r)return;
      const plan=documentOf(graph,qps,copies,down);
      openedCopy=r.id;
      cleanup();launchTool('blueprint',{kind:'stillroom.labcopy',id:r.id,plan,original:r.graph});
      try{window.history.replaceState({...window.history.state,labCopy:r.id},'')}catch{}
    };
    el('selection').onclick=e=>{
      const op=e.target.closest('button')?.dataset.op;
      if(!op)return;
      const id=selected,n=graph.map.get(id),m=model.metrics.get(id);
      if(op==='closeup')return view?.focus(id);
      if(client(n)||timers.has(id))return;
      if(op==='switch'){if(down.has(id))down.delete(id);else down.add(id)}
      if(op==='restart'){
        down.add(id);
        timers.set(id,setTimeout(()=>{if(!closed){down.delete(id);timers.delete(id);render()}},3000));
      }
      if(op==='remove'||op==='add')copies.set(id,Math.max(1,Math.min(50,m.count+(op==='remove'?-1:1))));
      render();
    };
    for(const parent of [el('nodeList'),el('path')])parent.onclick=e=>{const b=e.target.closest('[data-item]');if(b)choose(+b.dataset.item)};
    el('isolate').onclick=()=>{focusOnly=!focusOnly;render()};
    el('load').oninput=e=>load(+e.target.value);
    el('flow').onchange=e=>load(+e.target.value);
    el('flow').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
    for(const b of panel.querySelectorAll('[data-scale]'))b.onclick=()=>load(graph.traffic*Number(b.dataset.scale));
    el('reset').onclick=()=>reset();
    el('open').onclick=()=>{cleanup();launchTool('blueprint')};
    el('source').onchange=e=>{picker=e.target.value;graph=sources[picker];setup()};
    el('plus').onclick=()=>view?.zoom(.77);el('minus').onclick=()=>view?.zoom(1.3);
    el('undo').onclick=()=>view?.reset();
    el('import').onclick=()=>el('json').click();
    el('json').onchange=async e=>{
      const file=e.target.files[0];e.target.value='';if(!file)return;
      try{
        if(file.size>300000)throw Error();
        const doc=JSON.parse(await file.text());
        if(closed)return;
        if(doc.format===format){
          const r=parseRecord(doc);
          loadDocument('file',r.graph,'导入实验',r);
          activeRecord=null;status();notify('已导入实验，点击保存实验加入本机记录。');
        }else loadDocument('file',doc,'导入图纸');
      }catch{if(!closed)notify('无法读取。请选择机房实验或有节点、无环的 Blueprint JSON 图纸。')}
    };
    fillHistory();
    if(initial)reopen(initial);
    else {setup();if(reason)notify(reason)}
  };
})();
