const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,mode,...a]=process.argv,root=__dirname,ty={'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURI(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,'127.0.0.1',async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.waitForFunction('window.ready',null,{timeout:60000});
const mp=JSON.parse(fs.readFileSync(root+'/map.json')),tm=v=>{let i=0;while(i<mp.a.length-2&&v>=mp.a[i+1])i++;return mp.s[i]+(mp.s[i+1]-mp.s[i])*(v-mp.a[i])/(mp.a[i+1]-mp.a[i])};let L=mode=='test'?a.map(t=>[+t,`test/${t}.jpg`]):Array.from({length:1545},(_,i)=>[tm(i/30),`fr/${String(i).padStart(5,'0')}.jpg`]).filter(([,f],i)=>i%+a[1]==+a[0]&&(!a[2]||+f.slice(3,8)>=+a[2]));
fs.mkdirSync('test',{recursive:true});fs.mkdirSync('fr',{recursive:true});const s=Date.now();
for(const[t,f]of L){await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:f,type:'jpeg',quality:93})}
console.log(L.length,'frames',(Date.now()-s)/1000,'s');await b.close();srv.close()});
