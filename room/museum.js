'use strict';
(()=>{
const C=window.Collection,PI=Math.PI,TAU=2*PI,{sin,cos}=Math;
const rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
function dot(c,x,y,r,h){c.fillStyle=h;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function line(c,a,b,h,w=1){c.strokeStyle=h;c.lineWidth=w;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
function light(c,x,y,r,h){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h);g.addColorStop(1,h.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function sky(c,p,chart){
 const f=rng(508+p.index),h=p.hue;
 c.fillStyle='#0c101a';c.fillRect(-400,-400,800,800);
 light(c,0,-12,458,h+'36');light(c,-290,270,451,h+'22');
 for(let i=0;i<870;i++){c.globalAlpha=.12+f()*.65;dot(c,f()*800-400,f()*800-400,.3+f()**7*1.6,h)}
 c.globalAlpha=1;
 for(let r of [112,213,286,300]){c.strokeStyle=h+(r<285?'24':'60');c.lineWidth=.85;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
 for(let i=0;i<144;i++){
  const a=i/144*TAU,r=i%6===0?307:300;
  line(c,[289*cos(a),289*sin(a)],[r*cos(a),r*sin(a)],h+(i%6?'6b':'ca'),1.1);
 }
 c.font='15px Plex, monospace';c.textAlign='center';c.fillStyle=h;
 for(let i=0;i<4;i++){const a=i*PI/2;c.fillText((chart?['E','S','W','N']:['90','180','270','0'])[i],329*cos(a),329*sin(a)+5)}
}
function spiral(c,p,a,b,chart){
 const f=rng(89+p.index*315);
 c.save();c.rotate(-.32+b*.3);c.scale(1,.66+.18*sin(b));c.rotate(a*.28);c.globalCompositeOperation='lighter';
 light(c,0,0,163,p.hue+(chart?'35':'7d'));
 for(let i=0;i<(chart?1050:2450);i++){
   const d=(f()**.59)*276,t=d*.0155+TAU*(i%3)/3+(f()-.5)*(.35+f()*1.1);
   const x=cos(t)*d+(f()-.5)*33,y=sin(t)*d+(f()-.5)*33;
   c.globalAlpha=(.15+f()*.77)*(1-d/375)*(chart?.48:1);
   const h=f()<.2?'#ffcd88':p.hue;
   if(i%20===1)light(c,x,y,15,h+'8a');
   dot(c,x,y,f()*2.2+.22,h);
 }
 c.globalAlpha=1;light(c,0,0,48,'#fff7ddfa');c.restore()
}
function tree(c,p,a,b){
 const f=rng(775+p.index),leaves=[],branches=[];
 function grow(x,y,z,t,i,s){
  const u=t+f()*.19-.095,next=[x+s*cos(u),y+s*sin(u),z+s*(f()-.5)*1.3];
  branches.push([[x,y,z],next,i]);
  if(i<6){
   grow(...next,t+.19+f()*.46,i+1,s*(.73+f()*.14));
   grow(...next,t-.24-f()*.39,i+1,s*(.73+f()*.14));
   if(i===3)grow(...next,t+.15,i+1,s*.83)
  }
  if(i>3)leaves.push([...next,f()>.80?1:0]);
 }
 grow(0,215,0,-PI/2,0,98);
 const project=([x,y,z])=>[x*cos(a)+z*sin(a),y+(x*sin(a)-z*cos(a))*b*.54];
 c.lineCap='round';
 for(const [u,v,i] of branches){
  const [x0,y0]=project(u),[x,y]=project(v);
  c.strokeStyle=i%2?p.hue+'ab':'#e6cc98b0';c.lineWidth=1.1+((7-i)/7)**3*9;
  c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0*.7+x*.3,(y0+y)*.5,x,y);c.stroke();
 }
 for(const v of leaves){
  const [x,y]=project(v),s=f()*8+5;
  c.save();c.translate(x,y);c.rotate(f()*TAU);
  c.fillStyle=v[3]?'#f4b77a':p.hue;c.globalAlpha=v[3]?.92:.45+f()*.48;
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s,-.97*s,2*s,0);c.quadraticCurveTo(s,s,0,0);c.fill();c.restore();
  if(v[3]){light(c,x,y,14,'#ffd291a1');dot(c,x,y,2,'#ffecb8')}
 }
 for(let i=0;i<3;i++){c.lineWidth=1.5;c.strokeStyle='#e7c585';c.beginPath();c.ellipse(0,217+i*5,39+12*i,5.25+i,0,0,TAU);c.stroke()}
}
const worlds=new Map();
function canvas(n){const el=document.createElement('canvas');el.width=el.height=n;return el}
function planet(c,p,a,b){
 if(!worlds.has(p.id)){
  const paper=canvas(480),g=paper.getContext('2d'),f=rng(816);
  const image=g.createImageData(480,480),tone=p.hue.slice(1).match(/../g).map(a=>parseInt(a,16));
  for(let i=0;i<480*480;i++){
   const x=(i%480-240)/240,y=((i/480|0)-240)/240,r=x*x+y*y;
   if(r>=1)continue;
   const z=Math.sqrt(1-r),d=Math.hypot((x+.48)*.84,(y-.2)*2.1);
   const u=(y-.061*z+sin(x*14+y*7)*.006+sin(x*18+z*13)*.003+.013*cos(d*45+Math.atan2(y-.2,x+.48)*2)*Math.exp(-4*d))*300;
   const stripe=.79+.08*sin(.64*u)+.145*cos(.077*u)+.05*sin(u*2)+.17*sin(u*.32)+.03*cos(7*u)+f()*.085;
   const lit=Math.max(.08,Math.min(1,-x*.58-y*.47+z*.51+.22));
   for(let j=0;j<3;j++)image.data[i*4+j]=tone[j]*Math.pow(stripe,1+j*.42)*lit+Math.pow(1-z,3)*tone[j]*.44+[6,10,19][j];
   image.data[i*4+3]=255;
  }
  g.putImageData(image,0,0);worlds.set(p.id,paper);
 }
 c.save();c.rotate(-.315+.18*sin(a)+b*.23);
 function rings(front){
  for(let i=0;i<61;i++){
   const radius=202+i*1.55;
   if(i>40&&i<46||i>11&&i<16)continue;
   c.beginPath();c.ellipse(0,0,radius,radius*(.235+b*.13),0,front?0:PI,front?PI:TAU);
   c.strokeStyle=i%4?p.hue+'b5':'#fffadb';c.globalAlpha=.39+.35*sin(i*.27)**2;c.lineWidth=1.55;c.stroke();
  }
  c.globalAlpha=1;
 }
 light(c,-22,-73,240,p.hue+'6a');rings(false);c.drawImage(worlds.get(p.id),-153,-153,306,306);rings(true);
 const x=263*cos(a+.43),y=202*sin(a+.43);light(c,x,y,25,p.hue+'8a');dot(c,x,y,6,'#ffe7be');c.restore()
}
function nodes(c,p,a,b){
 const f=rng(513+p.index),points=[[0,0,0]],links=[];
 if(p.style==='spire'){
  for(let j=0;j<7;j++)for(let i=0;i<4;i++){
   const id=points.length;
   points.push([i%3===0?-153:153,32*(j-3),i<2?108:-108]);links.push([id,j*4+(i+1)%4+1]);if(j)links.push([id,id-4])
  }
 }else{
  for(let i=0;i<6;i++){
   const t=i/6*TAU,main=points.length;
   points.push([129*cos(t),121*sin(t),-15+93*cos(3*t)]);links.push([0,main]);if(i)links.push([main,main-4]);
   for(let j=0;j<3;j++){
    const u=t+(j-1)*.27,d=189+f()*65;links.push([main,points.length]);points.push([d*cos(u),d*sin(u),(f()-.5)*191])
   }
  }
  links.push([1,21])
 }
 b+=.315;
 const screen=points.map(([x,y,z])=>{const h=x*sin(a)+z*cos(a);return [x*cos(a)-z*sin(a),y*cos(b)-h*sin(b),y*sin(b)+h*cos(b)]});
 for(let i=0;i<links.length;i++){
  const [x,y]=links[i],u=screen[x],v=screen[y];
  line(c,u,v,p.hue+'96',1.45);
  const t=((a*2+i*.61)%1+1)%1;
  dot(c,u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,2.4,'#ffe6b7');
 }
 for(const [x,y,d] of screen){
  const r=6+3*cos(d*.076);
  light(c,x,y,r*5,p.hue+'73');dot(c,x,y,r+2,p.hue);dot(c,x,y,r,'#172632');dot(c,x,y,r*.57,'#ffe4b2')
 }
}
function paint(p,chart=false){
 const bg=canvas(800),g=bg.getContext('2d');g.translate(400,400);sky(g,p,chart);
 const artwork=chart?spiral:({tree,planet,spiral})[p.style]||nodes;
 return (ctx,a=.32,b=0)=>{
  ctx.save();ctx.scale(ctx.canvas.width/800,ctx.canvas.height/800);
  ctx.drawImage(bg,0,0);ctx.translate(400,400);
  artwork(ctx,p,a,b,chart);ctx.restore()
 }
}
C.plate=(ctx,i)=>{
 if(i===2){paint(C.projects[i])(ctx,.6);return}
 const p=C.projects[i];
 ctx.save();ctx.scale(ctx.canvas.width/800,ctx.canvas.height/800);ctx.translate(400,400);sky(ctx,p,false);
 light(ctx,-16,0,290,p.hue+'25');ctx.restore();
};
const panel=$('panel'),allP=C.projects;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let frame=0,controller,epoch=0;
function shutdown(){
 epoch++;cancelAnimationFrame(frame);controller?.abort();controller=null;
}
panel.addEventListener('close',()=>{if(!panel.open)shutdown()});
new MutationObserver(()=>{if(panel.dataset.page!=='museum')shutdown()}).observe(panel,{attributes:true,attributeFilter:['data-page']});
const option=(id,name,chosen)=>`<option value="${esc(id)}" ${chosen===id?'selected':''}>${esc(name)}</option>`;
function view(skyMode=false,selectedDate){
 shutdown();
 const stamp=epoch,p=C.selected,days=C.days,n=days.length;
 const live=()=>stamp===epoch&&panel.open&&panel.dataset.page==='museum';
 const cur=C.source;
 const prompt=skyMode?'拖动旋转 · 点击亮星看日期':'拖动旋转展品';
 const at=allP.find(a=>a.id===cur);
 const pick=allP.map(q=>option(q.id,q.title,skyMode?cur:p.id)).join('');
 const total=days.reduce((a,b)=>a+b.count,0);
 const graphMode=skyMode?'chart':'plate';
 let i=days.findIndex(d=>d.date===selectedDate);
 if(i<0)i=n-1;
 modal(skyMode?'提交星图':'GitHub 博物馆',`<section class="msLayout" data-mode="${graphMode}">
    <div class="msArtwork">
     <canvas id="msCanvas" width="800" height="800" aria-label="${skyMode?'活跃日星图':esc(p.title)+' 动态装置'}" tabindex="0"></canvas>
     <div class="msLegend">${prompt}</div><button id="msPlay" aria-label="切换转动"></button>
    </div>
    <div class="msInfo">
      <div class="msRail">
        <select id="msLibrary" aria-label="${skyMode?'统计范围':'展品索引'}">${skyMode?option('all','全部公开仓库',cur)+(C.imported?option('import','本地导入',cur):''):''}${pick}</select>
        <span>${skyMode?`${n} 天`:`${String(p.index+1).padStart(2,'0')} / ${allP.length}`}</span>
      </div>
      ${skyMode?`
        <section class="msMain msStats"><div id="msTotals"><b>${total.toLocaleString('zh-CN')}</b> 次提交</div>
         <small>${n>1?days[0].date+'　至　'+days[n-1].date:'记录集中在同一天'}</small>
         <div id="msDate" aria-live="polite"></div>
         <div class="msNav"><button id="msPrev" aria-label="前一个活跃日">${icon('back')}</button><input id="msRange" aria-label="选择活跃日" type="range" min="0" max="${n-1}" value="${i}" ${n===1?'disabled':''}><button id="msNext" aria-label="后一个活跃日">${icon('run')}</button></div>
        </section>
        <div class="msSources">${cur==='import'?'一颗亮星代表一个活跃日，日期仅保存在当前浏览器。':`${at?esc(at.id)+' · '+(at.fresh?'刷新于 '+at.fresh:'内置快照'):`ALT-s25 · ${allP.length} 个仓库，含主页`}<br>每个仓库默认分支最近 100 次提交以内，按 UTC 作者日期统计，含所有作者。`}</div>
        <div class="msLinks"><button id="msFile">导入日期</button>${at?'<button id="msReload">刷新此仓库</button>':cur==='import'?'<button id="msForget">清除日期</button>':'<select id="msSelect" aria-label="查看当天有提交的项目"></select>'}</div>
        <div class="msNotice" id="msNotice" role="status"></div>
      `:`
       <section class="msMain">
         <small class="msCode">${esc(p.lang||'GitHub')}　/　${esc(p.id)}</small>
         <h3>${esc(p.title)}</h3><p>${esc(p.copy)}</p>
         <div class="msLinks">${p.demo?`<a href="${p.demo}" target="_blank" rel="noopener noreferrer">在线体验 ${icon('up')}</a>`:''}
         <a href="${p.repo}" target="_blank" rel="noopener noreferrer">查看仓库 ${icon('up')}</a></div>
         <button id="msViewDates">${icon('bars')} ${p.dates.length} 次提交 · 查看星图 ${icon('run')}</button>
       </section>
       <div class="msNav msPieces"><button id="msPrev">${icon('back')} 上一件</button><button id="msNext">下一件 ${icon('run')}</button></div>
      `}
    </div>
   </section>
   <div class="msFooter"><button id="msMode">${icon(skyMode?'back':'stars')} ${skyMode?'回到展馆':'全部提交星图'}</button>
   ${skyMode?`<a href="https://alt-s25.github.io/git-galaxy/" target="_blank" rel="noopener noreferrer">GitGalaxy ${icon('up')}</a>`:`<a href="https://github.com/ALT-s25" target="_blank" rel="noopener noreferrer">ALT-s25 ${icon('up')}</a>`}</div>`,'museum');
 const el=$('msCanvas'),ctx=el.getContext('2d'),brush=paint(skyMode?allP[2]:p,skyMode);
 let a=p.style==='tree'?0:.39,b=0,auto=!reduced.matches,drag,dirty=true,last=0;
 const pts=[];
 function draw(){
  brush(ctx,a,b);
  if(!skyMode)return;
  ctx.save();ctx.translate(400,400);pts.length=0;
  const max=Math.min(n,256),active=Math.max(0,Math.min(n-max,i-128));
  for(let k=0;k<max;k++){
   const j=active+k,{count}=days[j],t=k*2.39996+a,r=max===1?145:89+181*Math.sqrt((k+.24)/max);
   const x=r*cos(t),y=r*sin(t)*(.81+.18*b);
   let size=clamp(3.2+Math.log2(count+1)*1.3,4,14);
   if(max>80)size*=.58;
   pts.push({x,y,j,size});
   const h=i===j?'#ffd18d':'#ccdeff';light(ctx,x,y,size*4,h+'c5');dot(ctx,x,y,size,h);dot(ctx,x,y,size*.48,'#fff9ec');
   if(i===j){
    ctx.strokeStyle=h;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,size+12,0,TAU);ctx.stroke()
   }
  }
  ctx.restore()
 }
 function animate(now){
   if(!live())return;
   if(now-last>50&&auto&&!drag&&!document.hidden){
    a+=Math.min(.11,(now-last)/1000)*(skyMode?.075:p.style==='tree'?.046:.155);dirty=true;last=now;
   }
   if(dirty){draw();dirty=false}
   frame=requestAnimationFrame(animate)
 }
 function play(value){
   auto=value;$('msPlay').innerHTML=icon(auto?'pause':'play');$('msPlay').setAttribute('aria-label',auto?'暂停转动':'开始转动')
 }
 play(auto);animate(performance.now());
 $('msPlay').onclick=()=>play(!auto);
 function current(){
   const data=days[i],projects=cur==='all'?allP.filter(q=>q.dates.includes(data.date)):[];
   if($('msSelect'))$('msSelect').innerHTML='<option value="" disabled selected>查看当日项目</option>'+projects.map(q=>option(q.id,q.title+' · '+q.dates.filter(date=>date===data.date).length+' 次')).join('');
   $('msDate').innerHTML=`<strong>${data.date}</strong><b>${data.count} 次</b><small>${projects.length?`${projects.length} 个仓库 · `:''}活跃日 ${i+1} / ${n}${n>256?'，图中显示附近 256 天':''}</small>`;
   $('msRange').value=i;$('msPrev').disabled=i===0;$('msNext').disabled=i===n-1;dirty=true;
 }
 function navigate(step){
   if(skyMode){i=clamp(i+step,0,n-1);current()}
   else {C.choose(allP[(p.index+step+allP.length)%allP.length].id);view()}
 }
 el.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a,b};el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{
   if(!drag)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   a=drag.a+dx*4/el.clientWidth;b=clamp(drag.b+dy*2/el.clientWidth,-.76,.76);
   dirty=true;
 };
 el.onpointercancel=()=>drag=null;
 el.onpointerup=e=>{
   if(drag&&skyMode&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7){
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)*800/r.width-400,y=(e.clientY-r.top)*800/r.height-400;
    let dist=31;
    for(const star of pts){const d=Math.hypot(x-star.x,y-star.y);if(d<dist){dist=d;i=star.j}}
    current();
   }
   drag=null
 };
 el.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();navigate(e.key==='ArrowRight'?1:-1)}
 };
 $('msMode').onclick=()=>{if(!skyMode)C.setSource('all');else if(at)C.choose(at.id);view(!skyMode)};
 $('msLibrary').onchange=e=>{if(skyMode)C.setSource(e.target.value);else C.choose(e.target.value);view(skyMode)};
 $('msPrev').onclick=()=>navigate(-1);$('msNext').onclick=()=>navigate(1);
 if(!skyMode){
  $('msViewDates').onclick=()=>{C.setSource(p.id);view(true)};return;
 }
 current();$('msRange').oninput=e=>{i=+e.target.value;current()};
 $('msFile').onclick=importDates;
 if($('msSelect'))$('msSelect').onchange=e=>{C.setSource(e.target.value);view(true,days[i].date)};
 if($('msForget'))$('msForget').onclick=()=>{
   const btn=$('msForget');btn.textContent='确认清除？';btn.onclick=()=>{C.discard();view(true)}
 };
 if($('msReload'))$('msReload').onclick=async()=>{
  const btn=$('msReload');btn.disabled=true;btn.textContent='刷新中…';
  const task=new AbortController();controller=task;
  const timer=setTimeout(()=>task.abort(),13000);
  try{
    const success=await C.refresh(at.id,task.signal);
    if(live()){view(true);$('msNotice').textContent=success?'已从 GitHub 更新日期。':'已更新，仅本次有效。'}
  }catch{
    if(live()){$('msNotice').textContent='暂时无法访问 GitHub，已保留原数据。';btn.disabled=false;btn.textContent='重试'}
  }finally{clearTimeout(timer)}
 }
}
function importDates(){
 shutdown();
 modal('导入提交日期',`<div class="msImport"><p>在自己的 Git 仓库中运行下方命令，将输出的日期粘贴到这里。每条日期代表一次提交。</p>
    <code>git log --format=%as -n 15000</code>
    <textarea id="msPaste" rows="6" placeholder="2026-03-19&#10;2026-03-19&#10;2026-03-15" maxlength="225000" aria-label="提交日期"></textarea>
    <p>只保存当前浏览器中的日期，最多 15,000 条。${C.imported?'导入后会替换上次的 '+C.imported+' 条日期。':''}</p>
    <div class="msNotice" id="msNotice" role="status"></div>
    <div class="msLinks"><button id="msCommit">绘制星图</button><button id="msCancel">取消</button></div></div>`,'museum');
 $('msCancel').onclick=()=>view(true);$('msCommit').onclick=()=>{try{C.replaceDates($('msPaste').value);view(true)}catch(e){$('msNotice').textContent=e.message}};
}
actions.museum=()=>view();actions.scope=()=>view(true);
allP.slice(0,4).forEach((p,i)=>{actions['exhibit'+i]=()=>{C.choose(p.id);view()}});
})();
