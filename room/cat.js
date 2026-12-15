// All observations are kept on this device. No daily tasks or required visits.
window.CatLife=(()=>{
  const memory=Object.assign({first:0,last:0,stay:false,place:''},read('orange',{}));
  let friend=null;
  const persist=()=>write('orange',memory);
  if(!memory.met){memory.met=memory.first||Date.now();persist()}
  function days(){
    const ordinal=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
    return 1+Math.max(0,(ordinal(new Date())-ordinal(new Date(memory.met)))/86400000);
  }
  const when=stamp=>new Date(stamp).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
  const say=()=>{
    const now=Date.now();
    const note=!memory.first?'橘子凑过来闻了闻你的手。':now-memory.last>18*3600e3?'听到熟悉的脚步，橘子抬起头。':
      now-memory.last<4200?'橘子把额头往你手心蹭了蹭。':'橘子眯起眼睛，轻轻打着呼噜。';
    if(!memory.first)memory.first=now;
    memory.last=now;persist();
    friend?.command('stroke');
    try{Radio.purr()}catch{}
    toast(note);
  };
  actions.cat=say;
  function invoke(id){
    dismiss();
    if(!friend||$('three').hidden)window.visitRoom?.('plan');
    if(!friend||$('three').hidden){toast('需要 3D 模式才能和橘子散步。');return}
    let m=friend.state();
    if(m.level!==1||(m.mode==='desk'&&id!=='nest'&&(id!=='stroke'||m.at!=='nest')))window.visitRoom('plan');
    if(id==='stroke'){say();return}
    if(id==='nest'&&m.at==='nest'&&!m.travel){say();return}
    friend.command(id);
    toast({play:'羽毛铃落在客厅里，橘子听到了。',bed:'橘子正往卧室走。',sofa:'橘子准备在沙发上打盹。',nest:'叫了声橘子，它准备回到书桌旁。'}[id]);
  }
  function follow(){
    dismiss();
    const m=friend?.state();
    if(!m||m.travel){window.visitRoom('plan');return}
    if(m.at==='nest'){window.visitRoom('desk');window.studioLens()?.pickView('cat');return}
    if(m.at==='sofa'){window.visitRoom({kind:'walk',target:m.position});return}
    const pose={bed:[-13.53,3.8,.076,.778],rug:[.32,6.69,-.17,1.26]}[m.at];
    if(!pose){window.visitRoom('plan');return}
    window.visitRoom({kind:'walk',x:pose[0],z:pose[1],yaw:pose[2],tilt:pose[3],zoom:.58});
  }
  function label(){
    const m=friend?.state();
    if(!m||$('three').hidden)return '窗边的小猫';
    if(m.playing)return '在客厅追羽毛铃';
    return m.travel?'去往'+m.want:'正在'+m.where+'休息';
  }
  function panel(){
    const seen=memory.last?'上一次摸摸它 · '+when(memory.last):'第一次见面，轻轻摸一摸它吧。';
    modal('橘子',`<div class="orangeProfile">
      <svg viewBox="0 0 124 98" aria-hidden="true">
        <ellipse cx="62" cy="85" rx="50" ry="5" fill="#171414"/>
        <path d="M22 56Q38 21 75 28Q110 33 110 63Q104 80 70 81L34 79Z" fill="#e69a54"/>
        <path d="M61 28q4 13 13 18l-3-18m9 2 9 18-1-15m7 4 7 15-1-10" fill="#ac582d"/>
        <path d="M99 62Q97 78 64 79" fill="none" stroke="#efae6e" stroke-width="12" stroke-linecap="round"/>
        <path d="M15 45 14 22 32 34Q45 30 55 37L74 26 71 50Q79 84 41 82Q1 80 15 45" fill="#f3a761"/>
        <path d="m18 41-1-12 10 8m32 3 11-8-3 13" fill="#a75136"/>
        <path d="M34 34q1 10 7 13l-1-14m5 0 4 13 3-10" fill="#ac582d"/>
        <path d="M13 63Q30 74 40 56Q51 72 71 64Q66 83 40 82Q17 81 13 63" fill="#ffdbad"/>
        <path d="M24 53q5 7 11 0m14 0q5 7 11 0M38 63q4 4 8 0" fill="none" stroke="#46271a" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M39 59h6l-3 3" fill="#863c33"/>
        <ellipse cx="31" cy="79" rx="10" ry="6" fill="#ffebce"/>
        <ellipse cx="51" cy="79" rx="10" ry="6" fill="#ffebce"/>
      </svg>
      <div><small id="orangeWhere">${label()}</small><span class="orangeDays">相伴的第 ${days()} 天</span><button id="orangeFind">看看它 ${icon('run')}</button></div>
     </div>
     <p class="orangeMemo">${seen}</p>
     <div class="orangeActs">${[['stroke','摸摸头'],['play','逗猫铃'],['nest','回书桌'],['sofa','去沙发'],['bed','去卧室']].map(([key,title])=>`<button data-orange="${key}">${title}</button>`).join('')}</div>
     <label class="orangeFree"><span>在公寓里自由走动</span><input type="checkbox" id="orangeFree" ${memory.stay?'':'checked'}></label>
     <small class="orangeDesc">切回书桌后，橘子会慢慢走回猫窝。关闭自由走动，它会留在休息的地方，等你叫它。</small>`,'orange');
    $('orangeFind').onclick=follow;
    all('[data-orange]').forEach(x=>x.onclick=()=>invoke(x.dataset.orange));
    $('orangeFree').onchange=e=>{memory.stay=!e.target.checked;persist()};
  }
  actions.companion=panel;
  return {
    connect(f){friend=f},
    resting:()=>!!memory.stay,
    arrived(name){memory.place=name;persist()},
    refresh(){if($('panel').open&&$('orangeWhere'))$('orangeWhere').textContent=label()},
    state:()=>friend?.state()
  };
})();
