
const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const room=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'..');
// Use the PNG directly on static hosts. Local WebGL cannot sample file://
// images on all browsers, so provide one lazily requested script per view.
for(const name of ['tokyo','neon','lake','snow']){
 const b64=fs.readFileSync(path.join(room,'sky',name+'.png')).toString('base64');
 fs.writeFileSync(path.join(room,'sky',name+'.local.js'),'window.loadStillSky("'+name+'","data:image/png;base64,'+b64+'");');
}
fs.writeFileSync(path.join(room,'skies.js'),'// Sky resources now load individually from room/sky. See source/sky.js.\n');
esbuild.buildSync({nodePaths: require.resolve.paths("three"),entryPoints:[path.join(__dirname,'scene.js')],bundle:true,minify:true,format:'iife',outfile:path.join(room,'scene.bundle.js')});

