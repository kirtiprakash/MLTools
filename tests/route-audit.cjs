const {chromium}=require('playwright'), fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json'};
const labs=JSON.parse(fs.readFileSync('ml-sidebar.js','utf8').split('const groups=')[1].split(';if(document.documentElement')[0]).flatMap(g=>g.labs).map(l=>l.url).filter(u=>u.endsWith('.html'));
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)});
const src=fs.readFileSync('ml-learning.js','utf8');
const courses=JSON.parse(src.split('const courses=')[1].split(';\nconst labs=')[0].replace(/,\s*}/,'}'));
const engine=process.argv[2]||'chromium',shard=Number(process.argv[3]||0),shards=Number(process.argv[4]||1);
const mobile=engine==='webkit';
const failures=[];
async function check(browser,origin,file){
 const slug=file.slice(0,-5),[,,activities,,,total]=courses[slug];
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:900},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
 page.setDefaultTimeout(4200);
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const menu=page.locator('#learn-route'), prev=page.locator('.ml-path-prev'),next=page.locator('.ml-path-next');
 const activate=async n=>mobile?n.tap():n.click();
 const choose=async name=>{await menu.selectOption({value:name});assert.equal(await menu.inputValue(),name)};
 let stage='opening',checked=0;
 const row={slug,quick:false,guided:false,deep:false,extras:false,steps:0};
 try{
  await page.goto(origin+'/'+file);
  await menu.waitFor({state:'visible'});
  const units=await page.evaluate(()=>window.MLToolsLabPath.units);
  const ids=units.map(u=>u.id);
  const quiz=await page.evaluate(()=>window.MLToolsLabPath.units.find(x=>document.getElementById(x.id)?.contains(document.querySelector('form[data-ml-quiz]')))?.id);
  const intro=ids[0],maths=units.find(u=>u.group===2).id,python=units.find(u=>u.group===3).id;
  const guided=[intro,...activities,quiz];
  assert.equal(ids.length,total);
  assert.equal(await menu.inputValue(),'deep');
  assert.deepEqual(await menu.locator('option').allTextContents(),['Quick start · 5–10 min','Guided lab · '+(activities.length>=4?'35–40':'25–30')+' min','Deep dive · 60+ min']);
  assert.ok(quiz&&activities.length>0);
  const verify=async(mode,list,index)=>{
   const id=list[index],u=units.find(x=>x.id===id);
   assert.ok(u,'missing '+id);
   const s=await page.evaluate(id=>{
    const $=s=>document.querySelector(s);
    const shown=n=>!!n&&n.getClientRects().length>0&&getComputedStyle(n).visibility!=='hidden';
    const selected=document.getElementById(id);
    const active=$('.ml-six-fold.ml-path-active');
    return {route:$('#learn-route').value,activity:$('#ml-path-select').value,group:active.dataset.labSection,
     content:shown(selected)&&active.contains(selected),hint:$('.learn-tools>.learn-muted').textContent,
     routeShown:shown($('#learn-route')),isPrevDisabled:$('.ml-path-prev').disabled,isNextDisabled:$('.ml-path-next').disabled,
     intro:shown($('#ml-lab-at-a-glance')),prompt:shown($('.learn-reflect summary')),
     quiz:shown($('form[data-ml-quiz]'))&&document.querySelectorAll('form[data-ml-quiz] fieldset').length===10,
     python:shown($('#ml-colab-fold a[download]'))&&shown($('#ml-colab-fold a[href*="colab.research.google.com"]')),
     fit:document.documentElement.scrollWidth<=innerWidth+2};
   },id);
   assert.equal(s.route,mode);assert.equal(s.activity,id);
   assert.equal(s.group,String(u.group+1));
   assert.ok(s.content,'hidden selected content '+id);
   assert.ok(s.routeShown,'missing menu');
   assert.ok(s.hint.endsWith(' · '+(index+1)+' of '+list.length),'unexpected step label '+s.hint);
   assert.equal(s.isPrevDisabled,index===0);
   assert.equal(s.isNextDisabled,mode==='deep'&&index===list.length-1);
   if(id===intro)assert.ok(s.intro);
   if(u.group===1)assert.ok(s.prompt,'missing experiment prompt');
   if(id===quiz)assert.ok(s.quiz,'quiz missing');
   if(id===python)assert.ok(s.python,'Colab or download missing');
   assert.ok(s.fit,'horizontal overflow at '+id);
   checked++;
  };
  const quick=[intro,activities[0]];
  const revisit=async(mode,list,i)=>{
   await page.goto(origin+'/'+file);
   await menu.waitFor({state:'visible'});
   await verify(mode,list,i);
  };
  stage='quick';await choose('quick');await verify('quick',quick,0);
  await activate(next);await verify('quick',quick,1);
  assert.match(await next.textContent(),/Continue guided/);
  stage='quick resume';await revisit('quick',quick,1);
  await activate(prev);await verify('quick',quick,0);
  row.quick=true;
  stage='guided';await choose('guided');await verify('guided',guided,0);
  for(let i=1;i<guided.length;i++){
   stage='guided '+guided[i];await activate(next);await verify('guided',guided,i);
   if(i===1){stage='guided resume';await revisit('guided',guided,1)}
  }
  assert.match(await next.textContent(),/Explore maths/);
  await activate(prev);await verify('guided',guided,guided.length-2);
  await activate(next);await verify('guided',guided,guided.length-1);
  row.guided=true;
  stage='switch from quiz to quick';await choose('quick');await verify('quick',quick,1);
  await activate(prev);await verify('quick',quick,0);
  stage='deep';await choose('deep');await verify('deep',ids,0);
  for(let i=1;i<ids.length;i++){
   stage='deep '+ids[i];await activate(next);await verify('deep',ids,i);row.steps++;
   if(ids[i]===maths){stage='deep resume';await revisit('deep',ids,i)}
  }
  await activate(prev);await verify('deep',ids,ids.length-2);
  row.deep=true;
  stage='short to guided';await choose('quick');await verify('quick',quick,1);
  await activate(next);await verify('guided',guided,2);
  stage='guided to maths';
  for(let i=3;i<guided.length;i++)await activate(next);
  await verify('guided',guided,guided.length-1);await activate(next);await verify('deep',ids,ids.indexOf(maths));
  stage='off route and return';await choose('guided');await verify('guided',guided,1);
  if(mobile)await page.locator('#ml-path-select').selectOption(python);
  else await activate(page.locator('.ml-path-group[data-unit="'+python+'"]'));
  const back=page.getByRole('button',{name:'Return to route',exact:true});
  await back.waitFor({state:'visible'});await activate(back);await verify('guided',guided,1);
  row.extras=true;
  assert.deepEqual(errors,[]);
 }catch(e){
  row.error=stage+' | '+e.message.slice(0,340).replace(/\n/g,' ');row.js=errors.slice(0,2);failures.push(slug);
 }finally{
  row.checked=checked;console.log('ROUTECHECK '+JSON.stringify(row));await page.close();
 }
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await require('playwright')[engine].launch();
 try{for(const [i,file] of labs.entries())if(i%shards===shard)await check(browser,origin,file)}
 finally{await browser.close();server.close()}
 assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exit(1)});
