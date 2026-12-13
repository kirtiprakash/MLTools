const {chromium}=require('playwright'), fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json'};
const labs=JSON.parse(fs.readFileSync('ml-sidebar.js','utf8').split('const groups=')[1].split(';if(document.documentElement')[0]).flatMap(g=>g.labs).map(l=>l.url).filter(u=>u.endsWith('.html'));
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)});
(async()=>{
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,b=await chromium.launch();
try{
const page=await b.newPage({viewport:{width:1365,height:900}});
await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());page.on('pageerror',e=>console.log('pageerr',page.url(),e.message.slice(0,110)));
for (const lab of labs){
 await page.goto(origin+'/'+lab,{waitUntil:'load'});
 const units=await page.evaluate(()=>window.MLToolsLabPath.units.map(u=>{
 const e=document.getElementById(u.id);
 const c=[...e.querySelectorAll('select,input:not([type=radio]),button')];
 return [u.id,u.group,u.label.slice(0,80),c.slice(0,30).map(n=>(n.id||n.dataset.action||n.name||n.textContent.trim().slice(0,10))+(n.type==='button'?'*':'')),e.querySelectorAll('svg,canvas').length]}));
 console.log('UNITS '+JSON.stringify([lab,units]));
}
}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
