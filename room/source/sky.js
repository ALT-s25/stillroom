import * as T from 'three';
const names=['tokyo','neon','lake','snow'],pending=new Map(),cache=new Map();
window.loadStillSky=(name,url)=>pending.get(name)?.(url);
function fetchImage(name){
 const img=new Image();img.decoding='async';
 const ready=new Promise((done,fail)=>{
   img.onload=()=>done(img);img.onerror=fail;
   if(location.protocol!=='file:'){img.src='room/sky/'+name+'.png';return}
   const script=document.createElement('script');
   pending.set(name,url=>{img.src=url;pending.delete(name)});
   script.src='room/sky/'+name+'.local.js';script.async=true;
   script.onerror=()=>{pending.delete(name);script.remove();fail()};
   script.onload=()=>script.remove();
   document.head.append(script)
 });
 return ready;
}
export function getSky(index){
 const name=names[index]||'tokyo';
 if(!cache.has(name))cache.set(name,fetchImage(name));
 const placeholder=document.createElement('canvas');placeholder.width=8;placeholder.height=8;
 const ctx=placeholder.getContext('2d'),g=ctx.createLinearGradient(0,0,0,8);
 g.addColorStop(0,'#24304f');g.addColorStop(.55,'#cb8767');g.addColorStop(1,'#3a384a');ctx.fillStyle=g;ctx.fillRect(0,0,8,8);
 const texture=new T.Texture(placeholder);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
 cache.get(name).then(img=>{texture.dispose();texture.image=img;texture.needsUpdate=true}).catch(()=>{cache.delete(name);console.warn('窗景未能加载',name)});
 return texture;
}
