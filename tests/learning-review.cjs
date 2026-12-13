const {chromium}=require('playwright'), fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json'};
const labs=JSON.parse(fs.readFileSync('ml-sidebar.js','utf8').split('const groups=')[1].split(';if(document.documentElement')[0]).flatMap(g=>g.labs).map(l=>l.url).filter(u=>u.endsWith('.html'));
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)});
(async()=>{
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,b=await chromium.launch();
try{
const page=await b.newPage({reducedMotion:'reduce',isMobile:true,hasTouch:true,viewport:{width:1365,height:900}});
await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());page.on('pageerror',e=>console.log('pageerr',page.url(),e.message.slice(0,110)));
for(const [width,files] of [[320,['decision-trees','experiments','atlas','notation','knn','graph-learning','linear-regression','mathematical-optimisation','reinforcement-learning','index','intelligence','model-comparison']], [390,['decision-trees','graph-learning','knn']],[768,['probability','dimensionality-reduction','atlas','discrete-mathematics','curriculum-roadmap']], [844,['decision-trees']], [1120,['decision-trees','atlas']]]){
 await page.setViewportSize({width,height:760});
 for (const name of files){
  await page.goto(origin+'/'+name+'.html',{waitUntil:'load'});
  await page.evaluate(()=>{window.MLToolsLabPath?.setReading(true);if(location.pathname.endsWith('index.html'))document.querySelector('#expand-parts')?.click()});
  await page.waitForTimeout(150);
  if(await page.evaluate(()=>document.documentElement.scrollWidth)<=width+2)continue; const out=await page.evaluate(()=>{
   let found=[];for(const n of document.querySelectorAll('body *')){
    if(n.getBoundingClientRect().right<=innerWidth+2)continue;
    let path=[],contained=false;
    for(let e=n;e&&e!==document.body;e=e.parentElement){
     if(e!==n&&['hidden','clip','auto','scroll'].includes(getComputedStyle(e).overflowX)){contained=true;break}
     path.push(e.localName+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.split(' ')[0]:''))
    }
    if((!contained||document.title.includes('Graph'))&&found.length<7)found.push(path.slice(0,6).join(' '));
   }
   return [document.documentElement.scrollWidth,found]});
  if(out)console.log('CAUSE',name,await page.evaluate(()=>{
    const p=document.documentElement;
    const prev=p.scrollWidth;
    const find=n=>{
     for(let e of n.children){
      const css=e.style?.cssText;if(css===undefined||e.tagName==='SCRIPT')continue;
      e.style.setProperty('display','none','important');let size=p.scrollWidth;e.style.cssText=css;
      if(size<prev)return e.localName+'.'+e.className+'#'+e.id+' '+find(e);
     }
     return n.outerHTML.slice(0,130);
    };
    return find(document.body);
  }));
  if(out)console.log('OVERFLOW',name,width,JSON.stringify(out));
 }
}
await page.goto(origin+'/clustering.html#cl-neighbours');
await page.selectOption('#cl-db-point',{value:'13'});console.log('DBSCAN',await page.locator('#cl-neighbours-out').textContent());
for(const query of ['k-NN','SVM','K-means','neighbors','deep learning','accuracy','Colab','predict a number','how do I predict house prices','PCA','ROC','SVC','random forest']){
 await page.goto(origin+'/index.html');await page.locator('.ml-workspace-button[aria-label="Search"]').click();await page.locator('.ml-search-field').fill(query);console.log('SEARCH',query,(await page.locator('.ml-search-result strong').allTextContents()).slice(0,3).join('|'));
}
}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
