
'use strict';
// The exercises share ordinary note, code and checklist windows. Only the
// interactive figure inside the problem note needs its own renderer.
const Workshops=(()=>{
 const courses=[
  {key:'rank',title:'PageRank 研读',subject:'图算法',intro:'入度相同，排名也会相同吗？',name:'rank.py',
   note:'链接为 A → B、C，B → C，C → A。初始分数均为 1/3，每次以 0.85 的概率沿边行走，余下概率均匀跳转。观察 A 和 B 的差距。',
   code:`a = b = c = 1 / 3
d = 0.85
p = (1 - d) / 3

for step in range(20):
    a, b, c = (
        p + d * c,
        p + d * a / 2,
        p + d * (a / 2 + b)
    )
    print(step + 1, a, b, c)`,
   tasks:['先预测 A、B 的次序，再迭代三轮','到 PaperSpace 阅读「转移矩阵」','框选一个公式，制成复习卡','用键盘图标练习同步更新代码'],
   journal:'第 1 轮，A =        B =        C =\n\n第 20 轮的排名是……\n\n我会这样解释 A 与 B 的差距……'},
  {key:'load',title:'服务扩容实验',subject:'系统设计',intro:'流量翻倍，应该先扩哪一层？',name:'capacity.py',
   note:'所有请求依次经过网关、服务和数据库。每个网关实例可处理 6,000 QPS，服务实例 1,200 QPS，数据库实例 4,000 QPS。目标负载不超过 80%。',
   code:`from math import ceil

qps = 4800
limit = 0.8
caps = [6000, 1200, 4000]
counts = [1, 3, 1]

for cap, n in zip(caps, counts):
    need = ceil(qps / (cap * limit))
    print(max(0, need - n))`,
   tasks:['把流量从 2,400 调到 4,800 QPS','算出三层分别要补几个实例','在自己的架构上测试 2 倍流量','记录首个瓶颈与扩容后的月费'],
   journal:'串行模型的新增实例数\n网关　　　服务　　　数据库\n\n我的 Blueprint 架构\n瓶颈　　　新增月费\n\n哪一条分流规则改变了结果？'},
  {key:'bound',title:'二分边界训练',subject:'编程练习',intro:'有重复元素时，如何找到第一个 6？',name:'lower_bound.py',
   note:'在非递减数组里寻找第一个不小于 6 的元素。区间采用左闭右开 [lo, hi)，橙色标出这轮的 mid。每次先猜边界，再点「下一步」。',
   code:`def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

print(lower_bound([1, 3, 6, 6, 6, 8, 9], 6))`,
   tasks:['手算每轮的 lo、hi、mid','点代码窗口的键盘开始练习','在错键热图中做一次专项复练','检查空数组、全相同和越界情况'],
   journal:'循环保持的条件是……\n\n如果把 < 改成 <=，结果会变成……\n\n今天容易打错的符号……'}
 ];
 const fmt=n=>n.toLocaleString('en-US');
 const text=(x,y,s,c='#e8e7de',size=13)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="${c}">${s}</text>`;
 const mint='#99d7c8',orange='#ffb079',pale='#f1eadd',line='#50585e';
 function graph(i,tag){
  let a=1/3,b=a,c=a;
  for(let j=0;j<i;j++)[a,b,c]=[.05+.85*c,.05+.425*a,.05+.85*(a/2+b)];
  const parts=[[76,70,a],[202,33,b],[322,70,c]];
  const edges=['M102 61L174 40','M227 41L294 61','M103 72L292 72','M300 88Q199 133 100 88'];
  return `<defs><marker id="${tag}" viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#a0b4b6"/></marker></defs>
   ${edges.map(d=>`<path d="${d}" stroke="#84969b" stroke-width="1.6" fill="none" marker-end="url(#${tag})"/>`).join('')}
   ${parts.map(([x,y,v],j)=>`<circle cx="${x}" cy="${y}" r="${11+v*28}" stroke="${[orange,mint,'#a5c6ff'][j]}" stroke-width="1.4" fill="${[orange,mint,'#a5c6ff'][j]}27"/>`+text(x,y,'ABC'[j],pale,16)+text(j===1?x:x+(j-1)*49,j===1?88:y,v.toFixed(3),[orange,mint,'#a5c6ff'][j],12)).join('')}`;
 }
 function servers(n){
  const demand=2400+n*600;
  return [6000,3600,4000].map((cap,j)=>{
    const y=20+j*42,r=demand/cap,color=r>1?'#f78e79':r>.8?orange:mint;
    return text(41,y+1,['网关 ×1','服务 ×3','数据库 ×1'][j],pale,12)+
    `<rect x="90" y="${y-6}" width="235" height="12" rx="4" fill="#394148"/><rect x="90" y="${y-6}" width="${235*r/1.5}" height="12" rx="4" fill="${color}"/><path d="M215 ${y-10}v20" stroke="#e6ecec" stroke-width="1.25" stroke-dasharray="2 2"/>`+
    text(360,y+1,Math.round(r*100)+'%',color);
  }).join('')
 }
 function range(n){
  const vals=[1,3,6,6,6,8,9];
  let l=0,h=vals.length;
  for(let j=0;j<n&&l<h;j++){
    const m=Math.floor((l+h)/2);
    if(vals[m]<6)l=m+1;else h=m;
  }
  const m=Math.floor((l+h)/2);
  return vals.map((v,j)=>{
   const x=49+j*50,c=j===m?(l===h?mint:orange):j>=l&&j<h?pale:line;
   return text(x,22,j,'#969fa9',12)+`<rect x="${x-20}" y="41" width="40" height="41" rx="8" stroke="${c}" fill="${c}1e"/>`+text(x,62,v,c,18);
  }).join('')+text(198,107,l===h?'lo = hi = '+l+'   ·   返回下标 '+l:`lo = ${l}   ·   mid = ${m}   ·   hi = ${h}`,l===h?mint:pale);
 }
 const chart=(key,n,tag)=>`<svg viewBox="0 0 400 126" role="img" aria-label="${key==='rank'?'节点得分':key==='bound'?'二分区间':'各层请求负载'}">${key==='rank'?graph(n,tag):key==='bound'?range(n):servers(n)}</svg>`;
 function gallery(select){
  modal('计算机练习桌面',`<p class="muted">选一个主题，新建带有图示、练习代码和清单的工作区。</p>
    <div class="lessonChoices">${courses.map((p,i)=>`<button data-lesson="${i}"><div>${chart(p.key,1,'sampleRank')}</div><span><small>${p.subject}</small><b>${p.title}</b><em>${p.intro}</em></span>${icon('plus')}</button>`).join('')}</div>`,'studies');
  all('[data-lesson]').forEach(el=>el.onclick=()=>select(courses[+el.dataset.lesson]))
 }
 function build(board,plan,item){
   const a=item('note',0,0,plan.intro,{lesson:plan.key,w:484,h:386,text:plan.note});
   const c=item('code',540,0,plan.name,{w:455,h:386,text:plan.code});
   const d=item('todo',0,444,'练习清单',{w:484,h:270,tasks:plan.tasks.map(text=>({text,done:false}))});
   const e=item('note',540,444,'实验记录',{w:455,h:270,text:plan.journal});
   a.pair=c.id;
   board.items=[a,c,d,e];board.edges=[[a.id,c.id],[a.id,d.id],[d.id,e.id],[c.id,e.id]];
   if(innerWidth<660){
    let y=0;
    for(const t of board.items){
     t.x=0;t.y=y;t.w=365;t.h+=42;y+=t.h+55;
    }
   }
 }
 function decorate(c,el,body,paired){
   const key=c.lesson;if(!courses.some(p=>p.key===key))return;
   el.classList.add('workshop');
   const figure=document.createElement('div');body.prepend(figure);
   figure.className='studyFigure';
   let i=0;
   const paint=()=>{
    const rank=key==='rank',load=key==='load',end=rank?20:load?4:3;
    const status=rank?`第 ${i} 轮`:load?`${fmt(2400+600*i)} QPS`:`第 ${i} 步`;
    const next=i===end?'重置':rank?'再迭代':load?'+600':'下一步';
    figure.innerHTML=`${chart(key,i,'rank'+c.id)}<div><small>${status}</small><button data-step>${next}</button><button data-open-study>${rank?'阅读原文':load?'压力实验':'代码练习'} ${icon('up')}</button></div>`;
    figure.querySelector('[data-step]').onclick=()=>{i=(i+1)%(end+1);paint()};
    figure.querySelector('[data-open-study]').onclick=()=>{
      if(rank)launchTool('papers',{kind:'stillroom.rank'});
      else if(load)launchTool('blueprint',{kind:'stillroom.lab'});
      else {
        const sample=courses.find(p=>p.key===key);
        const attached=paired();
        launchTool('typora',{kind:'stillroom.code',title:attached?.title||sample.name,text:attached?.text||sample.code})
      }
    };
   };paint();
 }
 return {gallery,build,decorate};
})();

