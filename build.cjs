// Run with Node 18+ from this folder. No npm packages needed.
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8'), write=(p,s)=>fs.writeFileSync(path.join(__dirname,p),s);
const names=fs.readdirSync(path.join(__dirname,'art')).filter(s=>s.endsWith('.webp'));
function imageScript(embed){
  const imgs={};
  for(let f of names){
    imgs[path.basename(f,'.webp')]=embed?'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'art',f)).toString('base64'):'art/'+f;
  }
  return 'const atlas='+read('atlas.json')+',images='+JSON.stringify(imgs)+';';
}
write('images.js',imageScript(false));
const chunks=['sound','game','enemies','paint','effects','menus','hud','controls'];
let page=read('index.html');
const soundtrackPath='audio/pink-colored-magic.mp3';
const soundtrack=fs.readFileSync(path.join(__dirname,soundtrackPath)).toString('base64');
page=page.replace('src="'+soundtrackPath+'"','src="data:audio/mpeg;base64,'+soundtrack+'"');
let html=page.replace(/<script src="images.js"><\/script>[\s\S]*?<script src="controls.js"><\/script>/,()=>'<script>\n'+imageScript(true)+'\n</script>\n'+chunks.map(f=>'<script>\n'+read(f+'.js')+'\n</script>').join('\n'));
const target=process.argv[2]||'Magical Melee.html';
write(target,html);
console.log('Built',target,Buffer.byteLength(html));

