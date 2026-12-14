
const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const room=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'..');
const files=['tokyo','neon','lake','snow'].map(n=>'data:image/png;base64,'+fs.readFileSync(path.join(room,'sky',n+'.png')).toString('base64'));
fs.writeFileSync(path.join(room,'skies.js'),'window.SKIES='+JSON.stringify(files)+';');
esbuild.buildSync({nodePaths: require.resolve.paths("three"),entryPoints:[path.join(__dirname,'scene.js')],bundle:true,minify:true,format:'iife',outfile:path.join(room,'scene.bundle.js')});

