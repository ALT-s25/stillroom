export function archiveWall(k,rear,level,x,y,z){
 const {T,group,tag,box,ball,mesh,oak,brass,canvasMap,updated}=k;
 const wall=tag(group(rear,x,y,z),'memories');
 const study=level===2,wide=study?5.45:5.03,high=study?3.24:3.94;
 const W=1216,H=Math.round(W*high/wide);
 const types={note:'笔记',read:'阅读',room:'房间',photo:'相册',practice:'练习',project:'作品',lab:'实验',focus:'专注',code:'代码',design:'设计',life:'生活'};
 const base=study?'#142d35':'#472b29',accent=study?'#99decd':'#ffcd92';
 const map=canvasMap(W,H,()=>{}),c=map.image.getContext('2d');
 wall.userData.live=true;
 wall.visible=false;
 box(wall,oak,0,0,0,wide+.09,high+.09,.096,.042);
 box(wall,brass,0,-high/2,.106,wide+.16,.062,.237,.022);
 mesh(wall,new T.MeshBasicMaterial({map}),0,0,.051,new T.PlaneGeometry(wide,high));
 for(let i of [-1,1])for(let j of [-1,1])ball(wall,brass,i*(wide*.5-.047),j*(high*.5-.05),.053,.034,.034,.023);
 let last,previous;
 const text=(s,x,y,size,color,limit,face='sans-serif')=>{
  c.fillStyle=color;c.font=`${size}px ${face}`;
  let value=String(s||'').replace(/\s+/g,' ').trim();
  if(c.measureText(value).width>limit){
   const letters=Array.from(value).slice(0,60);
   while(letters.length&&c.measureText(letters.join('')+'…').width>limit)letters.pop();
   value=letters.join('')+'…'
  }
  c.fillText(value,x,y)
 };
 function render(items,photo){
  const lead=items[0],l=53,t=132,w=566,h=H-195;
  c.fillStyle=base;c.fillRect(0,0,W,H);
  for(let j=0;j<32;j++){c.fillStyle='#f5dfc507';c.fillRect(0,j*31,W,1)}
  text(study?'Research Journal':'Room Diary',56,85,57,'#fff1d3',700,'Georgia');
  text('最近足迹     /     '+lead.day,767,78,28,accent,432,'monospace');
  c.fillStyle='#f9e5bc47';c.fillRect(49,106,W-98,2);
  c.save();c.translate(l+w/2,t+h/2);c.rotate(study?-.015:.023);c.translate(-w/2,-h/2);
  c.fillStyle='#0003';c.fillRect(8,14,w,h);
  c.fillStyle='#f2e5cb';c.fillRect(0,0,w,h);
  const sw=w-38,sh=h-135;
  c.save();c.translate(19,19);c.beginPath();c.rect(0,0,sw,sh);c.clip();
  if(photo){
   const scale=Math.max(sw/photo.naturalWidth,sh/photo.naturalHeight);
   const dw=photo.naturalWidth*scale,dh=photo.naturalHeight*scale;
   c.drawImage(photo,(sw-dw)/2,(sh-dh)/2,dw,dh)
  }else{
   const grad=c.createLinearGradient(0,0,0,sh);
   grad.addColorStop(0,study?'#1c4251':'#71515b');grad.addColorStop(1,study?'#acdace':'#ed9776');
   c.fillStyle=grad;c.fillRect(0,0,sw,sh);
   const phase=(Number(lead.at)||0)%360;
   c.fillStyle='#ffebbd';c.beginPath();c.arc(sw*.63,sh*.38,sw*.131,0,Math.PI*2);c.fill();
   for(let n=0;n<7;n++){
    c.beginPath();c.moveTo(0,sh);c.fillStyle='rgba(17,23,42,.37)';
    for(let u=0;u<=sw;u++)c.lineTo(u,sh*(.51+n*.068+.086*Math.sin(phase+n+u*.014)+.022*Math.cos(phase+u*.033)));
    c.lineTo(sw,sh);c.fill()
   }
  }
  c.restore();
  text(lead.title||types[lead.type],23,h-62,35,'#40291e',w-40);
  text(lead.day+'    /    '+(types[lead.type]||'记录'),24,h-21,25,'#765d49',w-44,'monospace');
  c.restore();
  const step=h/4;
  for(let i=0;i<4;i++){
   const item=items[i+1],Y=t+step*i;
   c.fillStyle='#f8e7c437';c.fillRect(676,Y+step-9,476,1);
   if(!item)continue;
   text((item.day||'')+'    /    '+(types[item.type]||'记录'),682,Y+step*.34,25,accent,454,'monospace');
   text(item.title||types[item.type],682,Y+step*.71,34,'#fff4d9',465)
  }
  if(items.length===1)text('足迹会在这里慢慢积累。',678,t+step*.63,30,'#f2ddbd',480);
  map.needsUpdate=true
 }
 function update(){
  const memory=window.MemoryHouse;
  if(!memory||last===memory.summary&&previous)return;
  last=memory.summary;
  const items=(memory.recent||[]).slice(0,5);
  const featured=items.findIndex(item=>item.type==='room'&&item.image?.startsWith('data:image/jpeg;base64,'));
  if(!study&&featured>0)items.unshift(items.splice(featured,1)[0]);
  previous=items;wall.visible=!!items.length;
  if(!items.length)return;
  render(items,null);
  const lead=items[0];
  if(lead.type==='room'&&lead.image?.startsWith('data:image/jpeg;base64,')){
   const image=new Image();
   image.onload=()=>{if(previous===items&&image.naturalWidth)render(items,image)};
   image.src=lead.image
  }
 }
 update();updated.push(update)
}
