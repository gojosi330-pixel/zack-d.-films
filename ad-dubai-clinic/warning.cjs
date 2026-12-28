// node render.cjs test <sec>...   |   node render.cjs all <worker> <workers>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,mode,...a]=process.argv,root=__dirname,FPS=24,OUT=path.join(root,'../ad-warning-inside/fr/'),ty={'.js':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURI(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,'127.0.0.1',async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>['error','warning'].includes(m.type())&&!/ReadPixels|deprecated/.test(m.text())&&console.log(m.text().slice(0,900)));
await p.goto(`http://127.0.0.1:${srv.address().port}/warning.html`);await p.waitForFunction('window.ready',null,{timeout:60000});
// node warning.cjs test <sec>...  |  node warning.cjs all <worker> <workers>      (sec >= 52.75 -> end card)
const CUT=52.75,one=async(t,f)=>{const e=t>=CUT,u=await p.evaluate(([t,e])=>e?grabEnd(t-52.75):grabO(t),[t,e]);fs.writeFileSync(f+(e?'.jpg':'.png'),Buffer.from(u.split(',')[1],'base64'))};
const s=Date.now();let n=0;if(mode=='test')for(const t of a)await one(+t,OUT+'t'+t);else{fs.mkdirSync(OUT+'ov',{recursive:true});for(let i=0;i<60*FPS;i++)if(i%+a[1]==+a[0]){const f=OUT+'ov/'+String(i).padStart(4,'0');if(fs.existsSync(f+'.png')||fs.existsSync(f+'.jpg'))continue;await one(i/FPS,f);n++}}
console.log(n,(Date.now()-s)/1000,'s');await b.close();srv.close()});
