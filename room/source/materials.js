import * as T from 'three';
let seed=9611;
export const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
export function canvasMap(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 paint(el.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return tex;
}
export function walnut(){
 return canvasMap(2048,1024,(c,w,h)=>{
  const {sin,cos,exp,abs,sqrt}=Math,p=c.createImageData(w,h);
  for(let y=0;y<h;y++){
   let board=Math.floor(y/256),b=y%256;
   let tone= [0,-.065,.015,-.04][board];
   for(let x=0;x<w;x++){
    let u=x+board*827,v=y+board*53;
    let d= Math.hypot((u-906-board*630)*.28,b-127);
    let a=v+4*sin(.011*u+.018*v)+2*sin(.031*u+.045*v)+12*sin(.0043*u+.014*v)+27*cos(.0032*u+.0052*v)+exp(-d/38)*24*cos(.04*d);
    let g=.23*sin(a*.186+sin(.03*a))+.135*sin(.39*a)+.12*cos(.74*a)+.128*sin(1.28*a)+.08*sin(2.21*a+sin(.04*u))+.055*sin(.047*u+.21*a);
    let k=.99+tone+g*.42+(.5-rnd())*.162-.24*exp(-d/23);
    if(b===0)k*=.39;
    if(b===1)k*=1.11;
    let i=(y*w+x)*4;
    p.data[i]=174*k;p.data[i+1]=91*k*k;p.data[i+2]=51*k*k;p.data[i+3]=255;
   }
  }
  c.putImageData(p,0,0);
  for(let i=0;i<14600;i++){
   c.lineWidth=rnd()*1.5;c.strokeStyle=i%2?'#28080619':'#ffdd990f';
   let x=rnd()*w,y=rnd()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*33,y+.7*rnd());c.stroke();
  }
 })
}
export function display(screen){
 const w=1080,h=492;
 const wallpaper=canvasMap(w,h,c=>{
  const g=c.createLinearGradient(0,0,0,h);
  ['#171728','#47284f','#c64952','#fa8b53'].forEach((a,i)=>g.addColorStop(i/3,a));
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.shadowColor='#ff5338';c.shadowBlur=84;c.fillStyle='#ff6129';c.beginPath();c.arc(544,269,202,0,7);c.fill();c.shadowBlur=0;
  for(const [i,shade] of ['#85344d','#6d3252','#512a4e','#39203e','#211930','#13101d'].entries()){
   c.beginPath();c.moveTo(0,h);let noise=0;
   for(let x=0;x<=w;x++){
    noise=noise*.971+(rnd()-.5)*1.8;
    c.lineTo(x,248+43*i+noise+Math.sin(x*.006+i*6.7-1.7)*39+Math.sin(x*.01+i*1.7)*19+Math.sin(x*.04+i*2)*5);
   }
   c.lineTo(w,h);c.fillStyle=shade;c.fill();
  }
  for(let i=0;i<120;i++){let x=rnd()*w,y=rnd()*165;if(Math.abs(x-540)>218){c.fillStyle='#ffdabf88';c.fillRect(x,y,rnd()*2.2,1.6)}}
 }).image;
 const tex=canvasMap(w,h,()=>{}),ctx=tex.image.getContext('2d');
 screen.material.map=tex;screen.material.needsUpdate=true;
 let prev;
 document.fonts.ready.then(()=>prev='');
 return (time,date)=>{
  if(prev===time+date)return;
  prev=time+date;
  ctx.drawImage(wallpaper,0,0);
  ctx.fillStyle='#fff9ee';ctx.shadowColor='#2014205d';ctx.shadowBlur=12;ctx.textAlign='center';ctx.font='500 178px Manrope, sans-serif';ctx.fillText(time,540,241);
  ctx.font='500 33px "Microsoft YaHei",sans-serif';ctx.fillText(date,540,302,920);ctx.shadowBlur=0;
  ctx.fillStyle='#fff6e9';ctx.beginPath();ctx.roundRect(415,361,250,76,48);ctx.fill();
  ctx.fillStyle='#261914';ctx.font='bold 32px "Microsoft YaHei",sans-serif';ctx.fillText("进入桌面  →",540,411);
  tex.needsUpdate=true;
 }
}
export function plan(){
 return canvasMap(800,870,(c,w,h)=>{
  c.fillStyle='#164479';c.fillRect(0,0,w,h);
  const line=(...ps)=>{c.beginPath();for(const p of ps)c.lineTo(...p);c.stroke()};
  c.strokeStyle='#7196bd77';c.lineWidth=1.1;
  for(let i=0;i<900;i+=27){line([i,0],[i,h]);line([0,i],[w,i])}
  c.lineWidth=2;c.strokeStyle='#dbcdb9';c.strokeRect(31,32,738,804);
  c.fillStyle='#f5f4e3';c.font='bold 21px Inter,sans-serif';c.fillText('STILLROOM    /    HOUSE   07',55,79);
  c.font='18px monospace';c.fillText('1 : 200',655,79);line([31,104],[769,104]);
  const proj=(x,y,z)=>[445+x*43-z*30,577+x*12+z*16-y*45];
  function prism(x,y,z,W,H,D){
   for(let i of [0,H])line(proj(x,y+i,z),proj(x+W,y+i,z),proj(x+W,y+i,z+D),proj(x,y+i,z+D),proj(x,y+i,z));
   for(let i of [0,W])for(let j of [0,D])line(proj(x+i,y,z+j),proj(x+i,y+H,z+j))
  }
  prism(-4,0,-3,8,.23,6);
  for(let l of [0,3.32]){
   c.lineWidth=2.5;prism(-3.4,l+.23,-2.4,6.8,3.12,4.8);prism(-4,l+3.21,-3,8,.3,6);
   c.lineWidth=1.3;
   for(let i=-3.4;i<3.45;i+=.68)line(proj(i,l+.23,2.4),proj(i,l+3.21,2.4));
   for(let j=-2.4;j<2.45;j+=.36)line(proj(3.4,l+.23,j),proj(3.4,l+3.21,j));
   for(let i=-3;i<3;i+=.45)line(proj(-4,l+3.51,i),proj(4,l+3.51,i))
  }
  c.lineWidth=2;prism(-2.7,6.85,-1.8,2.6,1.2,3.7);
  for(let x of [-4,4])line(proj(x,-.5,3.6),proj(x,8.3,3.6));
  line([31,727],[769,727]);line([537,727],[537,836]);c.fillText('FIG. 01      /     AXONOMETRIC SECTION',55,790);c.fillText('S–24      REV. 3',570,790);
 })
}

