// [AD=stitches|ear|ecg] node case.cjs test <sec>...   |   node case.cjs all <worker> <workers>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,mode,...a]=process.argv,root=__dirname,FPS=30,ty={'.js':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.jpg':'image/jpeg'};
const[PAGE,D,OUT]={ecg:['ecg.html',61,'../ad-ecg/fr'],case:['case.html',52.5,'../ad-case/fr'],ear:['ear.html',50.5,'../ad-ear/fr'],stitches:['stitches.html',60,'../ad-stitches/fr']}[process.env.AD||'case'];
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURI(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,'127.0.0.1',async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>['error','warning'].includes(m.type())&&!/ReadPixels|deprecated/.test(m.text())&&console.log(m.text().slice(0,900)));
await p.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}`);await p.waitForFunction('window.ready',null,{timeout:60000});
fs.mkdirSync(OUT,{recursive:true});
const L=mode=='test'?a.map(t=>[+t,`${OUT}/t${t}.jpg`]):Array.from({length:Math.round(D*FPS)},(_,i)=>[i/FPS,`${OUT}/${String(i).padStart(5,'0')}.jpg`]).filter(([,f],i)=>i%+a[1]==+a[0]&&!fs.existsSync(f));
const s=Date.now();for(const[t,f]of L){const u=await p.evaluate(t=>grab(t),t);fs.writeFileSync(f+'.tmp',Buffer.from(u.split(',')[1],'base64'));fs.renameSync(f+'.tmp',f)}
console.log(L.length,'frames',(Date.now()-s)/1000,'s');await b.close();srv.close()});
