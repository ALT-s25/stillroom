'use strict';
window.Collection=(()=>{
 // Public repositories owned by ALT-s25 (forks excluded). GitHub default branches, first 100 author dates in UTC per project.
 const snapshot=[["stillroom","JavaScript","2026-12-14",1,["2026-12-14","2026-12-14"]],
["ProjectLens","JavaScript","2026-12-14",0,["2026-12-14"]],
["devnest","HTML","2026-12-14",0,["2026-12-14"]],
["stock-command-lab","Java","2026-12-13",0,["2026-12-13","2026-12-13"]],
["port-pilot","Python","2026-12-13",0,["2026-12-13","2026-12-13","2026-12-13"]],
["env-doctor","Python","2026-12-13",0,["2026-12-13","2026-12-13","2026-12-13"]],
["readme-craft","Python","2026-12-13",0,["2026-12-13","2026-12-13","2026-12-13"]],
["repo-lens","Python","2026-12-13",0,["2026-12-13","2026-12-13","2026-12-13"]],
["git-galaxy","HTML","2026-12-13",1,["2026-12-13","2026-12-13","2026-12-13","2026-12-13"]],
["prompt-shelf","HTML","2026-12-13",0,["2026-12-13","2026-12-13","2026-12-13"]],
["drop-kit","HTML","2026-12-13",1,["2026-12-13","2026-12-13","2026-12-13"]],
["tidal-archive","JavaScript","2026-12-13",1,["2026-12-13"]],
["ALT-s25",null,"2026-12-14",0,["2026-12-14","2026-12-13","2026-12-12","2026-12-12","2026-12-12","2026-12-12","2026-12-12","2026-12-12","2026-10-14","2026-10-14","2026-10-14","2026-10-14"]],
["zhixu-showcase",null,"2026-12-12",1,["2026-12-12","2026-12-12","2026-12-12","2026-12-12","2026-12-12"]]];
 const pieces=[
  ['zhixu-showcase','知序','一段课堂笔记长出几条思路。沿着代码和生活类比追问同一个问题，在分岔处回到原文。公开演示使用示例对话。','tree','#afd49c'],
  ['tidal-archive','潮汐档案','把五个虚构星球做成一部可以转动的旅行手记。跟着探测器穿过云层，在昼夜交界处寻找金色星环。','planet','#f2c08a'],
  ['git-galaxy','GitGalaxy','把一次次敲下提交命令的日子编进星图。打开观星台，查看项目快照，或换成自己的提交日期。','spiral','#abc9fe'],
  ['ProjectLens','ProjectLens','从一条请求出发，沿着处理函数和文件依赖读懂陌生项目。运行本地服务后，可以逐步查看请求路径。','network','#8ed8ca'],
  ['stillroom','Stillroom','这间屋子的源码也在馆内。布置书桌、听一张唱片，或者在自己的画布上整理笔记和项目。','spire','#eebb91'],
  ['devnest','DevNest','把不同版本的开发环境、正在使用的端口和项目终端收在一个 Windows 工作台里。','network','#9dbffe'],
  ['stock-command-lab','股海','沿历史记录研究查找与排序算法，观察一次搜索如何穿过关系图中的节点。','spiral','#efab97'],
  ['prompt-shelf','PromptShelf','把反复用到的问题存成模板，在本地填入几个变量，预览这一次要发出的完整问题。','tree','#c0bbe5'],
  ['repo-lens','RepoLens','读取 Python 语法树，把散落在不同文件里的模块引用画成一张依赖图。','network','#efc282'],
  ['drop-kit','DropKit','把 JSON、Base64 和图片处理放到一个轻量工具箱内，浏览器在本地处理文件。','planet','#c8bbe9'],
  ['env-doctor','EnvDoctor','沿着 PATH 寻找重复或失效的目录，并把常用开发工具的版本整理成可读报告。','tree','#93c4e0'],
  ['readme-craft','ReadmeCraft','读取项目结构，在本地整理介绍、安装方式与文件清单，生成一份 README 初稿。','spire','#a9ce9d'],
  ['port-pilot','PortPilot','在 Windows 上按照端口查找正在监听的地址、进程名和进程号。','network','#e9a596'],
  ['ALT-s25','个人主页','蓝调天台和雨夜工作室。这里收藏了房间最初的两幅风景，也记录着它的主人正在做的事。','spiral','#dabd88']
 ];
 const projects=pieces.map(([id,title,copy,style,hue],index)=>{
   const [,lang,updated,web,dates]=snapshot.find(row=>row[0]===id);
   return {id,title,copy,style,hue,index,lang,updated,dates,repo:'https://github.com/ALT-s25/'+id,
    demo:web?'https://alt-s25.github.io/'+id+'/':null};
 });
 function counts(dates){
  const tally=new Map();
  for(const date of dates)tally.set(date,(tally.get(date)||0)+1);
  return [...tally].sort(([a],[b])=>a.localeCompare(b)).map(([date,count])=>({date,count}));
 }
 const isDay=s=>typeof s==='string'&&/^[1-9]\d{3}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 const local=read('collection.dates',null),updates=read('collection.updates',{});
 for(const p of projects){
   const u=updates?.[p.id];
   if(u&&Array.isArray(u.dates)&&u.dates.length>0&&u.dates.length<=100&&u.dates.every(isDay)&&isDay(u.date)){
     p.fresh=u.date;p.dates=u.dates;
   }
 }
 let imported=Array.isArray(local)&&local.length<=15000&&local.every(isDay)?local:[];
 let selection=projects.find(p=>p.id===read('collection.selected',''))||projects[0];
 let source=read('collection.source','all');
 if(!(source==='import'&&imported.length)&&!projects.some(p=>p.id===source))source='all';
 let days=[];
 function resetDates(){
    days=counts(source==='import'?imported:projects.filter(p=>source==='all'||p.id===source).flatMap(p=>p.dates));
 }
 resetDates();
 function choose(id){
   const p=projects.find(p=>p.id===id);if(!p)return;
   selection=p;write('collection.selected',p.id);
 }
 function setSource(id){
   if(id==='all'||(id==='import'&&imported.length)||projects.some(p=>p.id===id)){
    source=id;write('collection.source',source);resetDates()
   }
 }
 function replaceDates(raw){
   const lines=raw.trim().split(/\s+/).filter(Boolean);
   if(lines.length>15000)throw Error('最多可导入 15,000 条日期。请分批选择。');
   if(!lines.length||!lines.every(isDay))throw Error('请只粘贴有效的年月日，如 2026-03-19。每个日期代表一次提交。');
   if(!write('collection.dates',lines))throw Error('浏览器无法保存日期，请检查存储空间。');
   imported=lines;setSource('import');
 }
 function discard(){imported=[];write('collection.dates',[]);setSource('all')}
 async function refresh(id,signal){
   const p=projects.find(p=>p.id===id);if(!p)throw Error();
   const response=await fetch('https://api.github.com/repos/ALT-s25/'+encodeURIComponent(id)+'/commits?per_page=100',{signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'});
   if(!response.ok)throw Error();
   const records=await response.json();
   if(!Array.isArray(records)||records.length>100)throw Error();
   const dates=records.map(r=>r?.commit?.author?.date?.slice(0,10));
   if(!dates.length||!dates.every(isDay))throw Error();
   const date=new Date().toISOString().slice(0,10);
   const saved=write('collection.updates',{...read('collection.updates',{}),[id]:{date,dates}});
   p.dates=dates;p.fresh=date;resetDates();return saved;
 }
 return {projects,choose,setSource,replaceDates,discard,refresh,get selected(){return selection},get source(){return source},get days(){return days},get imported(){return imported.length},state:()=>({exhibit:selection.id,stars:days.length})};
})();
