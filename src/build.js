/* node build.js <dossier de sortie> : assemble et compresse l'appli (nécessite esbuild) */
const fs=require('fs'),path=require('path'),es=require('esbuild'),D=__dirname,O=path.resolve(process.argv[2]||'dist');fs.mkdirSync(O,{recursive:true});
const html=fs.readFileSync(D+'/index.html','utf8'),R=f=>fs.readFileSync(path.join(D,f),'utf8'),min=(c,l,o={})=>es.transformSync(c,{loader:l,minify:true,target:l==='css'?['safari15.4','chrome108']:'es2021',legalComments:'none',charset:'utf8',...o}).code;
const V=R('app.js').match(/const BUILD='([^']+)'/)[1];
const js=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
fs.writeFileSync(O+'/jeux.js',min('(()=>{'+js.map(R).join('\n')+'})()','js'));
fs.writeFileSync(O+'/qrcode.js',min(R('qrcode.js'),'js'));
fs.writeFileSync(O+'/sw.js',min(R('sw.js').replace(/jeux-v[^']*/,'jeux-v'+V),'js'));
let h=html.replace(/<script src="[^"]+"><\/script>/g,'').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+min(R('style.css'),'css').trim()+'</style><script defer src="jeux.js?v='+V+'"></script>').replace(/\n\s*/g,'');
fs.writeFileSync(O+'/index.html',h);for(const f of['peerjs.min.js','manifest.json','icon.png','noms.json'])fs.copyFileSync(D+'/'+f,O+'/'+f);
