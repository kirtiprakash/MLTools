const {chromium}=require('playwright'), fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json'};
const labs=JSON.parse(fs.readFileSync('ml-sidebar.js','utf8').split('const groups=')[1].split(';if(document.documentElement')[0]).flatMap(g=>g.labs).map(l=>l.url).filter(u=>u.endsWith('.html'));
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)});
(async()=>{
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,b=await chromium.launch();
try{
const page=await b.newPage({reducedMotion:'reduce',viewport:{width:1365,height:900}});
await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());page.on('pageerror',e=>console.log('pageerr',page.url(),e.message.slice(0,110)));
const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.setDefaultTimeout(6500);
const go=async file=>{await page.goto(origin+'/'+file,{waitUntil:'load'});};
const byText=(group,name)=>page.locator(group).getByText(name,{exact:true});
const click=async(group,name)=>byText(group,name).first().click();
const btn=async name=>page.getByRole('button',{name,exact:true}).first().click();
const value=async(sel,num)=>page.locator(sel).evaluate((n,v)=>{n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))},num);
const share=async()=>{
 await btn('Share & teach');
 const link=await page.locator('.learn-dialog input').inputValue();
 await page.locator('.learn-qr canvas').waitFor({state:'visible'});
 await btn('Close');return link;
};
await go('index.html');
assert.equal(await page.locator('.ml-part-fold[open]').count(),0);
assert.equal(await page.locator('.learn-card').count(),labs.length);
await page.locator('.ml-track').first().click();
assert.equal(await page.locator('.ml-part-fold[open]').count(),0);
assert.equal(await page.locator('[id^=part-]:visible').count(),4);
await page.locator('#clear-route').click();
await page.locator('#capstone summary').first().click();
assert.equal(await page.locator('.ml-part-fold[open]').count(),1);
await page.locator('#ml-start select').selectOption({label:'Predict a number'});
assert.ok(await page.locator('#ml-start a[href="linear-regression.html"]').isVisible());
for(const [q,url] of Object.entries({'KNN':'knn','k-NN':'knn','neighbors':'knn','svm':'svm','k-means':'clustering','kmeans':'clustering','deep learning':'neural-networks','ROC':'classification-evaluation','accuracy':'classification-evaluation','Colab':'python-foundations','how do I predict house prices':'linear-regression'})){
 await page.keyboard.press('Control+k');await page.locator('.ml-search-field').fill(q);
 assert.equal(await page.locator('.ml-search-result').first().getAttribute('href'),url+'.html',q);
 await page.keyboard.press('Escape');await page.locator('.ml-search-dialog').waitFor({state:'hidden'});
}
await page.keyboard.press('Control+k');await page.locator('.ml-search-field').fill('KNN Colab');
assert.equal(await page.locator('.ml-search-result').first().getAttribute('href'),'knn.html#ml-colab-fold');
await page.keyboard.press('Escape');
console.log('Passed curriculum, pathways and search');
await page.locator('#ml-start a.learn-primary').click();
await page.waitForSelector('#learn-route');
await value('#fan-temp','31');await page.locator('#fan-off').click();await page.locator('#fan-train').click();
await page.locator('.learn-bookmark').click();
await page.locator('.learn-reflect summary').click();
await page.locator('.learn-reflect textarea').first().fill('PRIVATE PREDICTION');
await btn('Save to notebook');await page.locator('.learn-reflect [role=status]').waitFor({state:'visible'});
assert.ok(await page.evaluate(()=>!!JSON.parse(localStorage.getItem('mltools.study.v1.notebook'))[0].plot));
const fan=await share();assert.ok(!Buffer.from(new URL(fan).searchParams.get('setup'),'base64').toString().includes('PRIVATE'));
await page.goto(fan);assert.equal(await page.inputValue('#fan-temp'),'31');
assert.equal(await page.locator('.learn-tools > [role=status]').textContent(),'Shared settings loaded.');
await btn('My learning');await btn('Bookmarks');assert.equal(await page.locator('.learn-list a').count(),1);
await btn('Notebook');assert.ok((await page.locator('.learn-list').innerText()).includes('PRIVATE PREDICTION'));
for(const format of ['Markdown','JSON']){
 const [download]=await Promise.all([page.waitForEvent('download'),btn(format)]);assert.ok((await download.path()));
}
await btn('Close');
await go('knn.html#lab');await page.locator('#example').selectOption('study');await value('#k','7');
const knn=await share();await page.goto(knn);
assert.equal(await page.inputValue('#k'),'7');assert.equal(await page.inputValue('#example'),'study');
await go('linear-regression.html#experiment');await value('#slope',6);await page.locator('#outlier').click();
const regression=await share();await page.goto(regression);assert.equal(Number(await page.inputValue('#slope')),6);
await btn('Share & teach');await btn('Teaching view');assert.ok(await page.locator('.learn-exit').isVisible());await btn('Exit teaching view');
await go('classification-evaluation.html#ml-check');
await page.evaluate(()=>{const f=document.querySelector('form[data-ml-quiz]');
 for(const q of f.querySelectorAll('.ml-quiz-question'))q.querySelector('input:not([value="'+q.dataset.answer+'"])').checked=true;
 f.requestSubmit()});
await btn('View revision');assert.equal(await page.locator('.learn-list a[href*="review="]').count(),10);
await page.locator('.learn-list a[href*="review="]').first().click();
await page.waitForFunction(()=>document.activeElement.classList.contains('ml-quiz-question'));
await go('index.html');assert.ok((await page.locator('#ml-start a.learn-primary').getAttribute('href')).startsWith('classification-evaluation.html'));
await btn('My learning');page.once('dialog',d=>d.accept());await btn('Clear learning data');await page.waitForSelector('#ml-start a.learn-primary[href="intelligence.html?route=quick#automation"]');
console.log('Passed classroom sharing, notebook, exports, bookmarks, revision and clearing');
await page.setViewportSize({width:390,height:844});
for(const lab of labs){
 await go(lab);
 const result=await page.evaluate(()=>{
  const picker=document.getElementById('learn-route'),next=document.querySelector('.ml-path-next'),select=document.getElementById('ml-path-select');
  const choose=val=>{picker.value=val;picker.dispatchEvent(new Event('change'))};
  choose('quick');next.click();
  const prediction=!!document.querySelector('.learn-reflect');
  next.click();let count=0;
  while(!next.textContent.includes('maths')&&count++<12)next.click();
  const quiz=document.querySelector('form[data-ml-quiz]');
  const visible=!!quiz?.getClientRects().length;
  next.click();const maths=window.MLToolsLabPath.units.find(u=>u.id===select.value)?.group===2;
  return {prediction,visible,maths,deep:picker.value==='deep'};
 });
 assert.deepEqual(result,{prediction:true,visible:true,maths:true,deep:true},lab+' routes');
}
assert.deepEqual(errors,[]);
console.log('Passed three routes for all '+labs.length+' published labs');
}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
