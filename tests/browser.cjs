const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),pages=['intelligence','data-splitting','knn','linear-regression','logistic-regression','bayesian-learning','classification-evaluation','regularisation','decision-trees','ensemble-learning','svm','clustering','dimensionality-reduction','anomaly-detection','optimisation','reinforcement-learning'];
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json'};
const server=http.createServer((req,res)=>{let u=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let origin='http://127.0.0.1:'+server.address().port;const b=await chromium.launch({headless:true});try{
const page=await b.newPage({viewport:{width:1365,height:900}});await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());let errors=[];page.on('pageerror',e=>errors.push(e.message));




for (const width of [1365, 768, 390, 320]) {
  errors=[]; await page.setViewportSize({width,height:900});
  await page.goto(origin+'/about.html',{waitUntil:'domcontentloaded'});
  await page.locator('#ml-view-counts').waitFor({state:'visible',timeout:12000});
  await page.locator('#ml-flag-message').waitFor({state:'visible'});
  await page.locator('.ml-contributor img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
  const layout = await page.evaluate(() => {
    const bounds=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};
    const cards=[...document.querySelectorAll('.ml-contributor')];
    const grids=[...document.querySelectorAll('.ml-contributors,.about-grid')];
    return {cards:cards.map(bounds),portraits:cards.map(c=>bounds(c.querySelector('img'))),
      imagesLoaded:cards.every(c=>c.querySelector('img').naturalWidth>0),
      links:cards.map(c=>c.querySelectorAll('.ml-profile-links a').length),
      grids:grids.map(bounds),overflow:document.documentElement.scrollWidth-innerWidth,
      total:Number(document.getElementById('ml-view-total').textContent.replace(/,/g,'')),
      rowSum:[...document.querySelectorAll('#ml-lab-rows td')].reduce((s,e)=>s+(Number(e.textContent.replace(/,/g,''))||0),0)};
  });
  assert.equal(layout.cards.length,3);assert.deepEqual(layout.links,[4,3,3]);
  const raj=page.locator('.ml-contributor').filter({hasText:'Dr Raj Mani Shukla'});
  assert.deepEqual(await raj.locator('.ml-profile-links a').evaluateAll(links=>links.map(a=>a.href)),[
    'https://www.aru.ac.uk/people/raj-shukla',
    'https://www.linkedin.com/in/raj-mani-shukla-9819a972/',
    'https://rajmanishukla.pages.dev/'
  ]);
  assert.ok(layout.imagesLoaded,'About portrait loading');
  assert.ok(layout.portraits.every(r=>Math.abs(r.w-layout.portraits[0].w)<1),'Equal portrait sizes');
  assert.ok(layout.portraits.every(r=>Math.abs(r.w-r.h)<1),'Square portrait frames');
  assert.ok(layout.grids.every(r=>Math.abs(r.x-layout.grids[0].x)<2&&Math.abs(r.w-layout.grids[0].w)<2),'Common section grid');
  const [first,second,third]=layout.cards;
  assert.ok(layout.cards.every(r=>Math.abs(r.w-first.w)<2),'Equal contributor widths');
  if(width===1365){
    assert.ok(layout.cards.every(r=>Math.abs(r.y-first.y)<2&&Math.abs(r.h-first.h)<2),'Aligned desktop contributors');
  }else if(width===768){
    assert.ok(Math.abs(first.y-second.y)<2&&third.y>=first.y+first.h,'Two contributors above the third');
    assert.ok(Math.abs(third.x+third.w/2-(first.x+second.x+second.w)/2)<2,'Centred third contributor');
  }else{
    assert.ok(layout.cards.slice(1).every((r,i)=>r.y>=layout.cards[i].y+layout.cards[i].h),'Stacked mobile contributors');
  }
  assert.ok(layout.overflow<=2,'About overflow at '+width);
  assert.equal(layout.total,layout.rowSum,'Total includes every available row, not only visible rows');
  assert.equal(await page.locator('#ml-lab-rows tr:not([hidden])').count(),5);
  await page.locator('#ml-show-labs').click();
  assert.equal(await page.locator('#ml-show-labs').getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#ml-lab-rows tr[hidden]').count(),0);
  await page.locator('#ml-show-labs').click();
  assert.equal(await page.locator('#ml-lab-rows tr:not([hidden])').count(),5);
  assert.deepEqual(errors,[],'About page errors at '+width);
}
console.log('Passed About page card alignment, responsive layouts and visitor counter interactions.');

// Enter via the actual top links, including when the last view was the course.
for (const width of [1365, 390]) {
  errors=[];
  await page.setViewportSize({width,height:844});
  await page.goto(origin+'/index.html');
  const drawer=page.locator('#ml-sidebar'), local=drawer.locator('#mr-local');
  const open=async()=>{if(!await drawer.isVisible()) await page.locator('.ml-sidebar-toggle').click()};
  const close=async()=>{if(width<1100 && await drawer.isVisible()) await drawer.locator('.ml-sidebar-close').click()};
  const selectTab=async name=>{
    const tab=page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name,exact:true});
    await tab.click();
    await page.locator('header [data-header-tabs] [aria-current=page]').filter({hasText:name}).waitFor();
    await open();
    assert.equal(await drawer.locator('.ml-sidebar-heading:visible').textContent(),name);
    if(name!=='Curriculum'){
      assert.ok(await local.isVisible());
      assert.ok(await drawer.locator('.ml-sidebar-content').isHidden());
      assert.ok(await local.locator('a[href^="#"]').evaluateAll(links=>links.every(a=>document.getElementById(a.hash.slice(1)))),name+' section targets');
    }
  };
  const jump=async hash=>{
    await open();
    const link=local.locator('a[href="'+hash+'"]');
    await link.click();
    await page.waitForURL(url=>url.hash===hash);
    await local.locator('[aria-current][href="'+hash+'"]').waitFor({state:'attached'});
    if(width<1100)assert.ok(await drawer.isHidden());
  };
  await selectTab('Learning Atlas');
  await jump('#atlas-knowledge');
  assert.equal(await page.locator('#atlas-knowledge').getAttribute('aria-pressed'),'true');
  await page.locator('.atlas-select').selectOption('4');
  await page.locator('#atlas-metro').click();
  assert.equal(await local.locator('[aria-current]').getAttribute('href'),'#atlas-metro');
  assert.equal(await page.locator('.atlas-select').inputValue(),'4');
  await jump('#atlas-detail');
  await open();
  await drawer.getByRole('button',{name:'All laboratories'}).click();
  assert.ok(await drawer.locator('.ml-sidebar-content').isVisible());
  await close();
  await selectTab('Resources');
  await close();
  await selectTab('Stories');
  assert.equal(await local.locator('a[href^="#story-"].ml-path-item').count(),await page.locator('.story-card').count());
  await local.locator('[aria-controls="nav-era-modern"]').click();
  await jump('#story-28');
  await page.locator('#story-search').fill('Bernoulli');
  assert.deepEqual(await local.locator('a[href^="#story-"].ml-path-item:not([hidden])').evaluateAll(a=>a.map(e=>e.hash)),
    await page.locator('.story-card:not([hidden])').evaluateAll(a=>a.map(e=>'#'+e.id)));
  await page.locator('#story-clear').click();
  await selectTab('About');
  await jump('#contributors');
  await jump('#visitors');
  await page.goBack();
  await local.locator('a[href="#contributors"][aria-current]').waitFor({state:'attached'});
  await selectTab('Curriculum');
  assert.equal(await drawer.locator('.ml-sidebar-part').count(),9);
  await close();
  assert.deepEqual(errors,[],'Main navigation errors at '+width);
}
console.log('Passed header and sidebar navigation, Atlas modes, story filters and About section links.');

async function checkResourceNavigation(page,width){
  const tabs=page.locator('#ml-sidebar .ml-path-switch-button');
  if(width<1100)await page.locator('.ml-sidebar-toggle').click();
  const hub=await page.locator('main[data-resource=resources]').count();
  assert.deepEqual(await tabs.allTextContents(),[hub?'This page':'This lab','All laboratories']);
  await tabs.last().click();
  assert.ok(await page.locator('#ml-sidebar .ml-sidebar-content').isVisible());
  await tabs.first().click();
  assert.ok(await page.locator('#mr-local .ml-path-nav').isVisible());
  assert.equal(await page.locator('main details[open]').count(),0);
  if(width<1100)await page.locator('#ml-sidebar .ml-sidebar-close').click();
}
async function checkResourceFolds(page,slug){
  await page.locator('.mr-actions button:first-child,#ml-ref-expand').click();
  assert.equal(await page.locator('main details:not([open])').count(),0,slug);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth<=2),slug+' expanded width');
  await page.locator('.mr-actions button:last-child,#ml-ref-collapse').click();
  assert.equal(await page.locator('main details[open]').count(),0,slug);
}
const resourceChapters={'python-foundations':9,'linear-algebra':12,probability:12,'calculus-odes':9,
  'mathematical-optimisation':8,'information-theory':8,'discrete-mathematics':8};
const resourcePages=Object.keys(resourceChapters);
for(const width of [1365,390]){
  await page.setViewportSize({width,height:900});
  errors=[];await page.goto(origin+'/resources.html',{waitUntil:'domcontentloaded'});
  await checkResourceNavigation(page,width);
  assert.equal(await page.locator('.resource-hub .foundation-card').count(),12);
  assert.equal(await page.locator('.foundation-card-visual svg').count(),8);
  assert.equal(await page.locator('.foundation-card-primary').count(),8);
  assert.deepEqual(await page.locator('#mr-local .ml-path-item').evaluateAll(a=>a.map(x=>x.href)),
    await page.locator('.foundation-card').evaluateAll(a=>a.map(x=>x.querySelector('a').href)));
  await checkResourceFolds(page,'resources');
  assert.deepEqual(errors,[],'Resources overview errors');
  for(const resource of ['datasets','notation','handbook','references']){
    errors=[];await page.goto(origin+'/'+resource+'.html');
    await checkResourceNavigation(page,width);
    await checkResourceFolds(page,resource);
    if(resource==='datasets'){
      await page.locator('#dataset-explorer > summary').click();
      await page.locator('.ml-dataset').selectOption('breast_cancer');
      assert.match(await page.locator('.ml-public-status').innerText(),/569 records/);
      await page.locator('#dataset-explorer > summary').click();
      await page.locator('#dataset-explorer > summary').click();
      assert.equal(await page.locator('.ml-dataset').inputValue(),'breast_cancer');
    }else if(resource==='references'){
      const input=page.locator('#ml-ref-search');
      await input.fill('Cortes');
      const matches=await page.locator('.ml-ref-group:not([hidden])').count();
      assert.ok(matches>0 && matches<9);
      assert.equal(await page.locator('#mr-local .ml-path-leaf:not([hidden])').count(),matches+1);
      await input.fill('');
      assert.equal(await page.locator('.ml-ref-group[open]').count(),0);
    }else if(resource==='handbook'){
      await page.locator('#resource-chapter-guide > summary').click();
      await page.locator('.toc a[href="#svm"]').click();
      assert.ok(await page.locator('#svm[open]').isVisible());
    }else{
      await page.locator('#common-symbols > summary').click();
      assert.ok(await page.locator('.ml-glossary').isVisible());
    }
    assert.deepEqual(errors,[],resource+' errors');
  }
  for(const resource of resourcePages){
    errors=[];await page.goto(origin+'/'+resource+'.html',{waitUntil:'domcontentloaded'});
    await checkResourceNavigation(page,width);
    assert.equal(await page.locator('#mr-local .ml-path-item').count(),resourceChapters[resource]);
    await checkResourceFolds(page,resource);
    if(width<1100)await page.locator('.ml-sidebar-toggle').click();
    await page.locator('#mr-local a[href="#foundation-experiment"]').click();
    assert.ok(await page.locator('#foundation-experiment[open]').isVisible());
    if(width<1100)assert.ok(await page.locator('#ml-sidebar').isHidden());
    await page.locator('#foundation-result .stat-metrics').waitFor();
    assert.equal(await page.locator('#ml-visual-opening svg').count(),1,resource);
    assert.equal(await page.locator('#foundation-quiz fieldset').count(),10,resource);
    assert.equal(await page.locator('#resource-chapter-guide').getAttribute('open'),null,resource);
    await page.locator('#resource-chapter-guide > summary').click();
    assert.notEqual(await page.locator('#resource-chapter-guide').getAttribute('open'),null);
    await page.locator('#resource-chapter-guide > summary').click();
    if(resource==='python-foundations'){await page.locator('#fd-n').fill('3');assert.match(await page.locator('#foundation-result').innerText(),/1, 3, 5/);}
    if(resource==='linear-algebra'){
      await page.locator('#fd-a').fill('0');
      assert.match(await page.locator('#foundation-result').innerText(),/not invertible/);
      await page.locator('#foundation-part-iii > summary').click();
      await page.locator('#lesson-10 > summary').click();
      const read = id => page.locator('#'+id).innerText();
      assert.equal(await read('pca-score'),'+9.90 cm');
      assert.equal(await read('pca-share'),'94.4%');
      await page.locator('#pca-angle').fill('0');
      assert.equal(await read('pca-total'),'1,252 cm²');
      await page.locator('[data-angle="-45"]').click();
      assert.equal(await read('pca-score'),'−7.07 cm');
      assert.equal(await read('pca-share'),'5.6%');
      await page.locator('#pca-reset').click();
      assert.equal(await read('pca-total'),'2,364 cm²');
      await page.locator('#lesson-11 > summary').click();
      assert.equal(await read('svd-estimate'),'(177, 177)');
      assert.equal(await read('svd-error'),'140 cm²');
      await page.locator('#svd-two').click();
      assert.equal(await read('svd-estimate'),await read('svd-real'));
      assert.equal(await read('svd-error'),'0 cm²');
      await page.locator('#svd-reset').click();
      assert.equal(await read('svd-share'),'94.4%');
      await page.locator('.mr-actions button:last-child').click();
      await page.locator('#resource-chapter-guide > summary').click();
      await page.locator('#resource-chapter-guide a[href="#lesson-11"]').click();
      assert.ok(await page.locator('#foundation-part-iii[open] #lesson-11[open]').isVisible());
      assert.equal(await page.locator('#mr-local [aria-current="location"]').getAttribute('href'),'#lesson-11');
    }
    if(resource==='probability'){await page.locator('#fd-p').fill('100');assert.match(await page.locator('#foundation-result').innerText(),/100 \/ 100/);}
    if(resource==='calculus-odes'){
      await page.locator('#fd-h').fill('0.05');
      assert.match(await page.locator('#foundation-result').innerText(),/2\.05/);
      await page.locator('#foundation-part-iii > summary').click();
      await page.locator('#chapter-8 > summary').click();
      const guide=page.locator('#chapter-8 #ode-classification');
      assert.equal(await guide.locator('.ode-branch').count(),4);
      assert.ok(await guide.locator('input[value="cooling"]').isChecked());
      for(const [value,answer] of [
        ['oscillation',/Second order · Linear · Autonomous · Boundary value/],
        ['input',/First order · Linear · Nonautonomous · Initial value/],
        ['growth',/First order · Nonlinear · Autonomous · Initial value/],
        ['cooling',/First order · Linear · Autonomous · Initial value/]
      ]){
        await guide.locator('input[value="'+value+'"]').check();
        assert.match(await guide.locator('.ode-answers p:visible strong').innerText(),answer);
      }
      await page.locator('#param').fill('100');
      assert.equal(await page.locator('#value').innerText(),'1.00');
      await page.locator('#reset').click();
      assert.equal(await page.locator('#value').innerText(),'0.20');
    }
    if(resource==='mathematical-optimisation'){await page.locator('#fd-rate').fill('0.5');assert.match(await page.locator('#foundation-result').innerText(),/0\.00/);}
    if(resource==='information-theory'){await page.locator('#fd-q').fill('50');assert.match(await page.locator('#foundation-result').innerText(),/0\.000/);}
    if(resource==='discrete-mathematics'){await page.locator('#fd-block').selectOption('both-goal');assert.match(await page.locator('#foundation-result').innerText(),/No route/);}
    assert.ok(await page.locator('#foundation-plot').evaluate(e=>e.children.length>0));
    await page.locator('#ml-check > summary').click();
    const q=page.locator('#foundation-quiz');await q.locator('button[type=submit]').click();assert.match(await page.locator('#foundation-score').innerText(),/Please answer all ten/);
    for(const f of await q.locator('fieldset').all()){const key=await f.getAttribute('data-answer');await f.locator('input[value="'+key+'"]').check()}
    await q.locator('button[type=submit]').click();assert.match(await page.locator('#foundation-score').innerText(),/10 \/ 10 correct/);
    await q.locator('button[type=reset]').click();assert.equal(await q.locator('input:checked').count(),0);
    assert.equal(await page.locator('#original-experiment').count(),1,resource);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth<=2),resource+' overflow '+width);
    assert.deepEqual(errors,[],resource+' page errors');
  }
}
for (const width of [1365,390]) {
  const errors=[];
  const page=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/dimensionality-reduction.html#height-pca');
  // Seven topic groups share a single sequence, preserving all existing deep links.
  const themes = page.locator('#ml-path-subnav-1 .ml-path-theme');
  assert.equal(await themes.count(),7);
  assert.deepEqual(await page.locator('.ml-path-topic-items').evaluateAll(a=>a.map(e=>e.childElementCount)),[3,5,4,4,4,5,5]);
  assert.equal(await themes.nth(1).getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#ml-path-select optgroup[label^="02"]').count(),7);
  const jump = id=>page.evaluate(id=>window.MLToolsLabPath.select(id),id);
  const units = await page.evaluate(()=>window.MLToolsLabPath.units.filter(u=>u.group===1));
  assert.equal(units.length,30);
  assert.equal(await page.locator('#ml-lab-at-a-glance .dp-reader > ol > li').count(),4);
  assert.equal(await page.locator('[data-path-label] > a.dp-lesson-page').count(),30);
  assert.equal(units[0].id,'projection');
  assert.equal(units.at(-1).id,'ml-limitations');
  for(const [i,u] of units.entries()){
    await jump(u.id);
    const view=await page.evaluate(()=>({
      unit:document.querySelector('#ml-path-select').value,
      visible:[...document.querySelectorAll('[data-path-label]')].filter(n=>n.getClientRects().length).map(n=>n.id),
      expanded:document.querySelectorAll('.ml-path-theme[aria-expanded=true]').length,
      active:document.querySelector('#ml-path-subnav-1 [aria-current=step]').textContent,
      overflow:document.documentElement.scrollWidth-innerWidth
    }));
    assert.equal(view.unit,u.id);
    assert.deepEqual(view.visible,[u.id]);
    assert.equal(view.expanded,1);
    assert.ok(view.active.includes('2.'+(i+1)+' '+u.label));
    assert.ok(view.overflow<=2,u.id+' page width at '+width);
  }
  await page.evaluate(()=>window.MLToolsLabPath.setReading(true));
  assert.equal(await page.locator('[data-path-label]:visible').count(),30);
  assert.equal(await page.locator('#dr-measurements #dm-first').count(),1);
  await page.evaluate(()=>window.MLToolsLabPath.setReading(false));
  if(width===1365){
    await themes.first().click();
    await page.locator('.ml-path-item[data-unit="plane"]').click();
  }else{
    await page.locator('#ml-path-select').selectOption('plane');
  }
  await page.locator('.ml-path-next').click();
  assert.equal(await page.locator('#ml-path-select').inputValue(),'dr-covariance');
  await page.locator('.ml-path-prev').click();
  assert.equal(await page.locator('#ml-path-select').inputValue(),'plane');
  await jump('dr-measurements');
  await page.locator('#dp-score').selectOption('span');
  await page.locator('#dp-near summary').click();
  assert.match(await page.locator('#dp-original-neighbours li').first().textContent(),/Person 8 · 6.00 cm/);
  assert.match(await page.locator('#dp-new-neighbours li').first().textContent(),/Person 11 · 1.00 cm/);
  await page.locator('#dp-score').selectOption('mean');
  assert.match(await page.locator('#dp-people-note').textContent(),/differ by 3 cm/);
  await page.locator('#dm-first').selectOption('2');
  await jump('height-comparison');
  assert.equal(await page.locator('#dm-first').inputValue(),'2');
  assert.equal(await page.locator('#dp-four a').count(),4);
  assert.equal(await page.locator('#dp-four svg').count(),4);
  await page.locator('#dm-reset').click();
  await jump('downsampling');
  await page.locator('#dp-budget').selectOption('1');
  assert.match(await page.locator('#dp-down-cap').textContent(),/17.96%/);
  await jump('image-denoising');
  assert.match(await page.locator('#dp-filtered-cap').textContent(),/25.04 dB · SSIM 0.587/);
  await page.locator('#dp-sigma').selectOption('50');
  await page.locator('#dp-rank').selectOption('144');
  assert.equal(await page.locator('#dp-filtered-cap').textContent(),await page.locator('#dp-noisy-cap').textContent());
  await page.evaluate(()=>document.querySelector('#dp-filtered').decode());
  await jump('dr-tsne');
  await page.locator('#dp-perplexity').selectOption('5');
  assert.match(await page.locator('#dp-tsne-right-cap').textContent(),/63.50%/);
  await jump('dr-umap');
  await page.locator('#dp-graph').selectOption('15/0.8');
  assert.ok(await page.locator('#dp-umap-right line').count()>100);
  await page.locator('#dp-edges').uncheck();
  assert.equal(await page.locator('#dp-umap-right line').count(),0);
  await jump('breast-cancer');
  assert.equal(await page.locator('#dp-bc-left circle').count(),569);
  await page.locator('#dp-labels').check();
  assert.equal(await page.locator('#dp-bc-left path').count(),212);
  assert.equal(await page.locator('#dp-results tbody tr').count(),7);
  await page.locator('.dp-gallery summary').click();
  await page.locator('#dp-all-6').waitFor();
  assert.equal(await page.locator('#dp-gallery svg').count(),7);
  assert.equal(await page.locator('#dp-gallery path').count(),7*212);
  await page.locator('.dp-gallery summary').click();
  await page.locator('#dp-left').selectOption('4');
  assert.match(await page.locator('#dp-bc-left-cap').textContent(),/19.09%/);
  assert.match(await page.locator('#dp-bc-right-cap').textContent(),/47.10%/);
  await jump('choose-method');
  await page.locator('#dp-goal').selectOption('2');
  await page.locator('#dp-answer a').click();
  assert.equal(await page.locator('#ml-path-select').inputValue(),'dr-ica');
  await jump('height-pca');

  const result = id => page.locator('#dm-'+id).textContent();
  const openMethod = id => page.locator('.dm-tabs:visible a[href="#height-'+id+'"]').click();
  assert.equal(await result('pc-score'),'+9.90 cm');
  assert.equal(await result('pc-est'),'(177, 177) cm');
  await page.locator('[data-dm-pc="2"]').click();
  assert.equal(await result('pc-est'),'(172, 182) cm');
  await openMethod('kernel');
  assert.equal(await result('k-pair'),'0.607');
  await page.locator('#dm-width').fill('12');
  assert.equal(await result('k-pair'),'0.882');
  await page.locator('#height-kernel [data-dm-kernel="linear"]').click();
  assert.equal(await result('k-share'),'94.4%');
  assert.equal(await result('k-score'),await result('pc-score'));
  await openMethod('ica');
  await page.locator('#dm-white').click();
  assert.equal(await result('i-contrast'),'2.049');
  await page.locator('#dm-search').click();
  assert.equal(await result('angle-val'),'−19°');
  assert.equal(await result('i-corr'),'0.000');
  await openMethod('mds');
  assert.equal(await result('m-after'),'4.24 cm');
  await page.locator('[data-dm-dim="2"]').click();
  assert.equal(await result('m-after'),'6.00 cm');
  assert.equal(await result('m-stress'),'0.0%');
  await page.locator('#dm-first').selectOption('2');
  assert.equal(await result('m-before'),await result('m-after'));
  await page.locator('#dm-reset').click();
  assert.equal(await result('m-after'),'4.24 cm');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth<=2));
  await page.locator('#height-mds a[href="linear-algebra.html#la-mds"]').click();
  await page.locator('#la-mds[open]').waitFor();
  await page.goto(origin+'/dimensionality-reduction.html#face-patches');
  assert.equal(await page.locator('#dr-svd').isVisible(),false);
  assert.equal(await page.locator('#fp-model-cap').textContent(),'5.21% pixel error');
  assert.equal(await page.locator('#fp-down-cap').textContent(),'8.04% pixel error');
  for(const method of ['pca','kernel','ica','mds','tsne']){
    await page.locator('#fp-method').selectOption(method);
    for(const k of [64,16,4,1]){
      await page.locator('[data-fp-k="'+k+'"]').click();
      await page.evaluate(()=>Promise.all(['fp-small','fp-model'].map(id=>document.getElementById(id).decode())));
      assert.equal(await page.locator('#fp-errors .fp-current').count(),2);
    }
  }
  await page.locator('#fp-reset').click();
  await page.locator('#fp-maths').click();
  await page.locator('#la-patches[open]').waitFor();
  await page.locator('#la-patches a[href$="#face-comparison"]').click();
  await page.locator('#face-comparison[open]').waitFor();
  await page.locator('#face-patches a[href="#face-maps"]').click();
  assert.match(await page.locator('#fp-map-result').textContent(),/Metric MDS kept 1 of 5 and t-SNE kept 4 of 5/);
  await page.locator('#fp-spot').selectOption('55');
  await page.locator('#fp-map-method').selectOption('ica');
  assert.match(await page.locator('#fp-map-note').textContent(),/patch 56/);
  assert.equal(await page.locator('#fp-left-name').textContent(),'ICA');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth<=2));
  await page.locator('#face-maps a[href$="#la-map-errors"]').click();
  await page.locator('#la-map-errors[open]').waitFor();
  await page.waitForLoadState('load');
  await page.waitForFunction(() => !document.activeViewTransition);
  assert.deepEqual(errors,[]);
  await page.close();
}
console.log('Passed height and arm span, face reconstructions, patch maps and derivation links.');
console.log('Passed foundations and resource overview desktop/mobile checks.');

for(const width of [1365,390]){
  errors=[];await page.setViewportSize({width,height:900});
  await page.goto(origin+'/statistics-inference.html',{waitUntil:'domcontentloaded'});
  await checkResourceNavigation(page,width);
  await checkResourceFolds(page,'statistics-inference');
  assert.equal(await page.locator('.mr-part').count(),4);
  assert.equal(await page.locator('.mr-chapter').count(),11);
  await page.locator('.mr-actions button:first-child').click();
  await page.locator('#sb-result .stat-metrics').waitFor();
  await page.locator('.stat-guide > summary').click();
  assert.equal(await page.locator('#stats-quiz fieldset').count(),10);
  assert.equal(await page.locator('.stat-guide').getAttribute('open'),null);
  await page.locator('.stat-guide > summary').click();
  assert.ok(await page.locator('.stat-guide').getAttribute('open')!==null);
  await page.locator('.stat-guide > summary').click();
  await page.locator('#sb-bias').fill('4');assert.match(await page.locator('#sb-result').innerText(),/preferential selection/);
  await page.locator('#ol-x').fill('50');assert.match(await page.locator('#ol-result').innerText(),/11\.67/);
  await page.locator('#clt-n').fill('100');assert.match(await page.locator('#clt-result').innerText(),/0\.100/);
  await page.locator('#bs-stat').selectOption('median');assert.match(await page.locator('#bs-result').innerText(),/Original median/);
  await page.locator('#pw-n').fill('1000');assert.match(await page.locator('#pw-result').innerText(),/excludes zero/);
  await page.locator('#ir-mode').selectOption('relation');assert.match(await page.locator('#ir-result').innerText(),/Pearson r/);
  assert.ok(await page.locator('#stat-method-chooser .stc-examples[open]').isVisible());
  await page.locator('#stc-scenarios button').first().click();assert.match(await page.locator('#stc-body h3').innerText(),/Welch/);
  await page.locator('#stc-reset').click();assert.match(await page.locator('#stc-body h3').innerText(),/What would you like to learn/);
  const sq=page.locator('#stats-quiz');
  for(const q of await sq.locator('fieldset').all()){const a=await q.getAttribute('data-answer');await q.locator('input[value="'+a+'"]').check()}
  await sq.locator('button[type=submit]').click();assert.match(await page.locator('#stats-score').innerText(),/10 \/ 10 correct/);
  await sq.locator('button[type=reset]').click();assert.equal(await sq.locator('input:checked').count(),0);
  assert.equal(await page.locator('#param').count(),1);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
  assert.ok(overflow<=2,'Statistics resource horizontal overflow at '+width+': '+overflow);
  assert.deepEqual(errors,[],'Statistics resource page errors');
}
console.log('Passed Statistics & Inference desktop/mobile interaction checks.');

async function gotoExpanded(url,opts){const r=await page.goto(url,opts);await page.evaluate(()=>window.MLToolsLabPath?.setReading(true));return r}
const publishedLabs=["intelligence","data-splitting","knn","linear-regression","logistic-regression","bayesian-learning","classification-evaluation","regularisation","decision-trees","ensemble-learning","svm","gaussian-processes","clustering","probabilistic-clustering","dimensionality-reduction","anomaly-detection","graph-learning","probabilistic-graphical-models","probabilistic-networks","hidden-markov-models","time-series","causal-inference","neural-networks","convolutional-learning","neural-sequences","transformers","representation-learning","knowledge-graphs","generative-models","foundation-models","knowledge-grounded-ai","optimisation","reinforcement-learning","data-ethics-privacy","model-comparison"];
for(const p of publishedLabs){
 for(const width of [1365,390]){
   errors=[];await page.setViewportSize({width,height:900});
   await page.goto(origin+'/'+p+'.html',{waitUntil:'domcontentloaded'});
   const hub=page.locator('#ml-six-folds');await hub.waitFor();
   assert.equal(await hub.locator(':scope > details.ml-six-fold').count(),5,p+' five sections');
   const units=await page.evaluate(()=>window.MLToolsLabPath.units);
   assert.deepEqual([...new Set(units.map(u=>u.group))],[0,1,2,3,4],p+' group order');
   const navigation=await page.locator('.ml-path-nav-group').evaluateAll(rows=>rows.map(row=>{const b=row.querySelector('.ml-path-group');return {single:b.classList.contains('ml-path-leaf'),expanded:b.hasAttribute('aria-expanded'),controls:b.hasAttribute('aria-controls'),arrow:!!b.querySelector('.ml-path-arrow'),children:row.querySelectorAll('.ml-path-item').length,lists:row.querySelectorAll('.ml-path-subnav').length}}));
   assert.equal(navigation.length,5,p+' five sidebar groups');
   for(let g=0;g<5;g++){
      const count=units.filter(u=>u.group===g).length,r=navigation[g],single=count===1;
      assert.equal(r.single,single,p+' direct single-activity group '+g);
      assert.equal(r.expanded,!single,p+' disclosure semantics '+g);
      assert.equal(r.controls,!single,p+' disclosure controls '+g);
      assert.equal(r.arrow,!single,p+' chevron only for multi-activity groups '+g);
      assert.equal(r.children,single?0:count,p+' no redundant child '+g);
      assert.equal(r.lists,single?0:1,p+' no redundant list '+g);
   }
   assert.equal(await page.locator('#ml-path-select > option').count(),navigation.filter(r=>r.single).length,p+' mobile direct destinations');
   assert.equal(await page.locator('#ml-path-select > optgroup').count(),navigation.filter(r=>!r.single).length+(p==='dimensionality-reduction'?6:0),p+' mobile grouped destinations');

   assert.equal(await hub.locator(':scope > details:visible').count(),1,p+' single section');
   const glance=page.locator('#ml-lab-at-a-glance');assert.equal(await glance.count(),1,p+' one overview');
   assert.equal(await page.locator('#ml-learning-roadmap,.ml-path-roadmap,.ml-roadmap-side').count(),0,p+' no redundant roadmap');
   assert.equal(await glance.locator('.ml-glance-anatomy-cell').count(),3,p+' anatomy');
   assert.equal(await glance.locator('.ml-glance-outcome-list li').count(),4,p+' outcomes');
   assert.ok(await glance.locator('.ml-glance-vocabulary dt').count()>=4,p+' vocabulary');
   assert.equal(await glance.locator('.ml-glance-mastery').count(),1,p+' mastery question');
   assert.ok(await glance.locator('#summary-figure svg').count()>=1,p+' retained visual');
   if(p==='regularisation'){
     await page.evaluate(id=>window.MLToolsLabPath.select(id),units[0].id);
     const fit=glance.locator('#summary-figure.fit-comparison');
     assert.equal(await fit.locator('.fit-panel svg[role="img"]').count(),9,'nine matched fitting plots');
     assert.equal(await fit.locator('.fit-metric').count(),9,'all plots report a metric');
     const results=await fit.locator('[data-fit-row="regression"] .fit-metric').evaluateAll(rows=>rows.map(e=>[...e.querySelectorAll('strong')].map(x=>Number(x.textContent))));
     assert.equal(results[2][0],0,'interpolator fits training data');
     assert.ok(results[1][1]<results[0][1]&&results[1][1]<results[2][1],'quadratic has the lowest validation RMSE');
     const classes=await fit.locator('[data-fit-row="classification"] .fit-metric').evaluateAll(rows=>rows.map(e=>[...e.querySelectorAll('strong')].map(x=>parseInt(x.textContent,10))));
     assert.equal(classes[2][0],100,'1-NN fits its training data');
     assert.ok(classes[1][1]>classes[0][1]&&classes[1][1]>classes[2][1],'quadratic classifier has the highest validation accuracy');
     assert.equal(await fit.locator('.fit-validation-points:visible').count(),0);
     await fit.locator('#fit-show-validation').check();
     assert.equal(await fit.locator('.fit-validation-points:visible').count(),6);
     await fit.locator('#fit-show-validation').uncheck();
     const epoch=fit.locator('#fit-epoch');
     await epoch.fill('1');
     assert.equal(await fit.locator('#fit-epoch-value').textContent(),'1');
     const initial=await fit.locator('.fit-epoch-metric').allTextContents();
     await epoch.fill('100');
     assert.equal(await fit.locator('#fit-epoch-value').textContent(),'100');
     assert.notDeepEqual(await fit.locator('.fit-epoch-metric').allTextContents(),initial);
     await epoch.fill('60');
     assert.ok(await fit.locator('.fit-grid').evaluateAll(rows=>rows.every(e=>e.scrollWidth<=e.clientWidth+2)));
     if(width===390)assert.equal(await fit.locator('.fit-grid').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),1);
   }
   assert.ok((await glance.locator('.ml-glance-idea').textContent()).length>35,p+' central idea');
   assert.equal(await hub.locator('.ml-guide-grid:visible,.ml-six-chapter-index:visible,.ml-path-guide-root:visible').count(),0,p+' duplicate guides');
   const supplemental=await page.locator('#ml-lab-supplement [id]').evaluateAll(nodes=>nodes.map(n=>n.id));
   assert.ok(!units.some(u=>supplemental.includes(u.id)||['ml-chapter-index','ml-learning-roadmap'].includes(u.id)),p+' no orientation or reference tasks');
   assert.equal(await page.locator('#ml-path-select').isVisible(),width===390||await page.locator('#ml-sidebar').isHidden()||await page.locator('body').evaluate(e=>e.classList.contains('ml-path-course-mode')),p+' mobile / collapsed selector');
   for(let g=0;g<5;g++){
      const u=units.find(u=>u.group===g);
      if(width===390){await page.locator('#ml-path-select').selectOption(u.id)}
      else {await page.evaluate(id=>window.MLToolsLabPath.select(id),u.id)}
      assert.equal(await hub.locator(':scope > details:visible').count(),1,p+' section isolation');
      assert.equal(await hub.locator(':scope > details.ml-path-active').getAttribute('data-lab-section'),String(g+1),p+' active group');
   }
   assert.ok(await hub.locator('#ml-summary-fold svg').count()>=1,p+' summary');
   await page.evaluate(id=>window.MLToolsLabPath.select(id),units.find(u=>u.group===3).id);
   const practical=hub.locator('#ml-colab-fold .ml-six-content');
   assert.equal(await practical.locator(':scope > *').count(),1,p+' one Python practical');
   assert.deepEqual(await practical.locator('h2').allTextContents(),['Open or download a notebook'],p+' one notebook heading');
   assert.equal(await practical.locator('.ml-python-task > p').count(),1,p+' one notebook task');
   assert.equal(await practical.locator('.ml-notebook-sources,.tag,.mlx-kicker,.r-tag,.ml-visual-kicker').count(),0,p+' no legacy notebook headings or links');
   const downloads=await practical.locator('a[download]').evaluateAll(links=>links.map(a=>a.href));
   assert.equal(downloads.length,new Set(downloads).size,p+' no duplicate downloads');
   assert.equal(downloads.length,await practical.locator('.ml-six-notebook-list li').count(),p+' one download per notebook');
   assert.equal(await practical.locator('.ml-python-example[open]').count(),0,p+' examples initially collapsed');
   assert.equal(await practical.locator('.ml-python-example pre').count(),await practical.locator('.ml-python-example').count(),p+' one code block per example');
   assert.equal(await practical.locator('.ml-python-example .ml-example-copy').count(),await practical.locator('.ml-python-example').count(),p+' one copy control per example');
   assert.equal(await practical.locator('.ml-python-notes').count(),1,p+' practical notes');
   if(p==='data-splitting'||p==='knn'){
     const snippet=await practical.locator('#python-code').textContent();
     if(p==='knn')assert.match(snippet,/unknown = pd\.DataFrame\(\[\[[^\n]+\]\],/,p+' single-row query');
     else for(const part of ['val','test'])assert.ok(snippet.includes('round(accuracy_score(y_'+part+', pipeline.predict(X_'+part+')), 3)'),p+' scalar accuracy');
   }
   if(p==='linear-regression'){
     assert.equal(await practical.locator('.ml-python-example').count(),3);
     await practical.locator('details#python > summary').click();
     assert.ok(await practical.locator('#copy').isVisible()&&await practical.locator('#code').isVisible());
     await practical.locator('details#python > summary').click();
   }
   assert.ok(await hub.locator('#ml-colab-fold a[href*="colab.research.google.com/github/"]').count()>=1,p+' Colab');
   const notebooks=await hub.locator('.ml-six-notebook-list li').evaluateAll(rows=>rows.map(row=>{
     const link=row.querySelector('a[download]');
     return {label:row.firstElementChild.textContent,file:link.download||link.getAttribute('href').split('/').pop()};
   }));
   assert.ok(notebooks.length,p+' notebook list');
   if(p==='dimensionality-reduction'){
     assert.deepEqual(notebooks.slice(0,8).map(n=>n.file),['height-arm-span.ipynb','pca-svd-from-scratch.ipynb','method-lab.ipynb','dimensionality-reduction.ipynb','seven-digit-maps.ipynb','Breast_Cancer_Seven_Methods.ipynb','face-patches.ipynb','Image_Denoising_Lab.ipynb']);
   }else assert.equal(notebooks[0].label,(await page.locator('header h1').first().textContent()).trim(),p+' topic notebook first');
   assert.equal(new Set(notebooks.map(n=>n.label)).size,notebooks.length,p+' distinct notebook titles');
   for(const {label,file} of notebooks){
     assert.doesNotMatch(label+' '+file,/\bweek[ _-]*\d+/i,p+' topic names for notebooks and downloads');
   }
   assert.equal(await hub.locator('#ml-quiz-fold form[data-ml-quiz] fieldset').count(),10,p+' quiz');
   await page.evaluate(id=>window.MLToolsLabPath.select(id),units[0].id);
   assert.ok(await glance.isVisible(),p+' glance visible');
   await glance.locator('.ml-glance-begin').click();assert.equal(await hub.locator(':scope > details.ml-path-active').getAttribute('data-lab-section'),'2',p+' begin experimenting');
   assert.match(await page.locator('#ml-path-location').textContent(),/\/5 sections complete/,p+' progress denominator');
   await page.locator('.ml-path-reading').click();
   assert.equal(await hub.locator(':scope > details:visible').count(),5,p+' reading mode');
   await page.locator('.ml-path-reading').click();
   assert.equal(await hub.locator(':scope > details:visible').count(),1,p+' restore focused');
   const bounds=await hub.boundingBox();assert.ok(bounds.x>=-1&&bounds.x+bounds.width<=width+1,p+' width '+width);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.deepEqual(errors,[],p+' JS errors');
 }
 console.log('PASS adaptive lab workspace',p);
}


await page.setViewportSize({width:1365,height:900});
await page.goto(origin+'/linear-regression.html',{waitUntil:'domcontentloaded'});
await page.locator('.ml-path-switch-button').filter({hasText:'All laboratories'}).click();
await page.locator('.ml-sidebar-part[data-part="part-II"]').evaluate(e=>e.open=true);
await page.locator('.ml-sidebar-part[data-part="part-III"]').evaluate(e=>e.open=true);
const courseLink=page.locator('#ml-sidebar .ml-sidebar-labs a[href="logistic-regression.html"]');
await courseLink.scrollIntoViewIfNeeded();
await page.waitForTimeout(50);
await Promise.all([page.waitForURL('**/logistic-regression.html'),courseLink.click()]);
await page.locator('#ml-path-local').waitFor({state:'attached'});
assert.equal(await page.locator('.ml-path-switch-button').filter({hasText:'All laboratories'}).getAttribute('aria-pressed'),'true');
assert.notEqual(await page.locator('.ml-sidebar-part[data-part="part-III"]').getAttribute('open'),null);
assert.equal(await page.locator('#ml-sidebar a[aria-current="page"]').getAttribute('href'),'logistic-regression.html');
await page.waitForFunction(()=>{const e=document.querySelector('#ml-sidebar a[aria-current="page"]');if(!e)return false;const r=e.getBoundingClientRect(),s=e.closest('#ml-sidebar').getBoundingClientRect();return r.top>=s.top-1&&r.bottom<=s.bottom+1});
assert.equal(await page.locator('#ml-concept-bridge').count(),1);
const last=await page.evaluate(()=>window.MLToolsLabPath.units.filter(u=>u.group===4)[0].id);
await page.evaluate(id=>window.MLToolsLabPath.select(id),last);
assert.ok(await page.locator('#ml-concept-bridge').isVisible());
assert.equal(await page.locator('#ml-concept-bridge a[rel="next"]').getAttribute('href'),'bayesian-learning.html');
assert.ok((await page.locator('.ml-bridge-text').innerText()).includes('evidence'));
await page.locator('.ml-path-switch-button').filter({hasText:'This lab'}).click();
await page.emulateMedia({reducedMotion:'reduce'});
await page.evaluate(()=>window.MLToolsLabPath.select(window.MLToolsLabPath.units[0].id));
assert.equal(await page.locator('#ml-six-folds').evaluate(e=>e.getAnimations({subtree:true}).length),0);
await page.emulateMedia({reducedMotion:'no-preference'});
await page.goto(origin+'/optimisation.html#ml-quiz-fold');
assert.equal(await page.locator('#ml-concept-bridge a[rel="next"]').getAttribute('href'),'reinforcement-learning.html');
await page.setViewportSize({width:390,height:844});
assert.ok(await page.locator('#ml-path-select').isVisible());
await page.locator('#ml-sidebar[hidden]').waitFor({state:'attached'});
assert.equal(await page.locator('.ml-sidebar-toggle').getAttribute('aria-expanded'),'false');
console.log('Passed page continuity: remembered sidebar mode and parts, visible current link, conceptual bridges, reduced motion and mobile drawer.');

await page.setViewportSize({width:1365,height:900});
await page.goto(origin+'/model-comparison.html#comparison',{waitUntil:'domcontentloaded'});
assert.equal(await page.locator('h1').innerText(),'The Machine Learning Research Laboratory');
await page.locator('#cap-models input').evaluateAll(nodes=>nodes.forEach(e=>{e.checked=['majority','knn','logistic'].includes(e.value);e.dispatchEvent(new Event('change',{bubbles:true}))}));
await page.locator('#cap-size').selectOption('.25');
await page.locator('#cap-components').selectOption('2');
await page.locator('#comparison .research-stress summary').click();
await page.locator('#cap-missing').selectOption('.25');
await page.locator('#cap-hypothesis').fill('Compare missing-input robustness.');
await page.locator('#cap-run').click();await page.locator('#cap-results').waitFor({state:'visible',timeout:30000});
assert.equal(await page.locator('#cap-table tbody tr').count(),3);
assert.ok((await page.locator('#cap-protocol').innerText()).includes('PCA'));
assert.ok((await page.locator('#cap-explanation').innerText()).includes('Record #'));
await page.evaluate(()=>window.MLToolsLabPath.select('research-sweeps'));
await page.locator('#research-sweeps [data-research-setting="factor"]').selectOption('fraction');
await page.locator('#research-sweeps [data-research-run]').click();
await page.locator('#research-sweeps [data-research-results] svg').first().waitFor({state:'visible',timeout:120000});
for(const id of ['research-clustering','research-representation','research-anomaly','research-optimisation']){
 await page.evaluate(id=>window.MLToolsLabPath.select(id),id);
 await page.locator('#'+id+' [data-research-run]').click();
 await page.locator('#'+id+' [data-research-results] svg').first().waitFor({state:'visible',timeout:30000});
 assert.match(await page.locator('#'+id+' [data-research-status]').innerText(),/complete/);
}
await page.evaluate(()=>window.MLToolsLabPath.select('research-notebook'));
await page.locator('#research-notes').fill('Compare the evidence and its limits.');
await page.locator('#research-save-note').click();
const journal=await page.evaluate(()=>JSON.parse(localStorage.getItem('mltools.research.journal.v1')));
assert.ok(journal.length>=6);assert.equal(journal.at(-1).conclusion,'Compare the evidence and its limits.');
assert.ok(journal.some(r=>r.data.task==='sweep'&&r.data.trials.length===4));
const download=page.waitForEvent('download');await page.locator('#research-export-json').click();assert.equal((await download).suggestedFilename(),'mltools-research.json');
await page.setViewportSize({width:390,height:844});assert.ok(await page.locator('#ml-path-select').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'research mobile overflow');
await page.goto(origin+'/model-comparison.html#research-notebook');assert.ok(await page.locator('#research-record option').count()>=6);
console.log('Passed research laboratory: supervised pipeline, worker sweep, four additional tasks, local journal and export.');

await page.setViewportSize({width:1365,height:900});
await page.goto(origin+'/neural-networks.html#experiment-1');
await page.locator('#experiment-1').waitFor();assert.ok(!(await page.locator('#experiment-2').isVisible()));
const weight=page.locator('#experiment-1 input[type=range]').first();await weight.fill('2.5');const value=await weight.inputValue();
const units=await page.evaluate(()=>window.MLToolsLabPath.units.filter(u=>u.group===1));
assert.equal(units.length,2);
const annMath=await page.evaluate(()=>window.MLToolsLabPath.units.filter(u=>u.group===2));assert.equal(annMath.length,7,'ANN seven real mathematics chapters');assert.equal(annMath[0].id,'chapter-1');
await page.locator('.ml-path-next').click();assert.ok(await page.locator('#experiment-2').isVisible());assert.ok(!(await page.locator('#experiment-1').isVisible()));
await page.locator('.ml-path-prev').click();assert.equal(await weight.inputValue(),value);
await page.locator('.ml-path-complete').click();assert.equal(await page.locator('.ml-path-complete').getAttribute('aria-pressed'),'true');
await page.goto(origin+'/neural-networks.html');assert.ok(await page.locator('#experiment-1').isVisible());assert.equal(await page.locator('.ml-path-complete').getAttribute('aria-pressed'),'true');
console.log('Passed all 35 adaptive desktop/mobile workspaces, ANN state retention and local resume.');



for(const p of ["neural-networks","convolutional-learning","neural-sequences","transformers","representation-learning","knowledge-graphs","generative-models","foundation-models","knowledge-grounded-ai"]){
  for(const width of [1365,390]){
    await page.setViewportSize({width,height:900});
    await gotoExpanded(origin+'/'+p+'.html',{waitUntil:'domcontentloaded'});
    const fig=page.locator('#summary-figure');await fig.waitFor();
    assert.equal(await fig.locator('svg.ml-summary-svg').count(),p==='generative-models'?4:2,p+' summary panel count');
    assert.ok(await fig.locator('.ml-summary-legend').isVisible(),p+' legend');
    const layout=await fig.evaluate(el=>{
      const bounds=el.getBoundingClientRect(),panels=[...el.querySelectorAll('.ml-summary-panel')],bad=[];
      for(const svg of el.querySelectorAll('svg.ml-summary-svg')){
        const vb=svg.viewBox.baseVal;
        for(const text of svg.querySelectorAll('text')){const b=text.getBBox(),m=text.transform.baseVal.consolidate()?.matrix;
          const pts=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>m?[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]:[x,y]);
          if(pts.some(([x,y])=>x<-1||y<-1||x>vb.width+1||y>vb.height+1))bad.push(text.textContent);
        }
      }
      return {bad,overflow:bounds.left< -1||bounds.right>window.innerWidth+1,stacked:panels.length>1&&panels[1].getBoundingClientRect().top>panels[0].getBoundingClientRect().top};
    });
    assert.deepEqual(layout.bad,[],p+' text outside summary viewBox at '+width);
    assert.equal(layout.overflow,false,p+' summary section overflow at '+width);
    if(width===390)assert.equal(layout.stacked,true,p+' mobile panels should stack');
  }
}
await page.setViewportSize({width:1365,height:900});
console.log('Passed nine Part VI overview plates on desktop and mobile.');

// Part VI: ensure all published browser simulations, inputs, quizzes and notebook links work.
for(const p of ["neural-networks","convolutional-learning","neural-sequences","transformers","representation-learning","knowledge-graphs","generative-models","foundation-models","knowledge-grounded-ai"]){errors=[];await gotoExpanded(origin+'/'+p+'.html',{waitUntil:'domcontentloaded'});await page.locator('.ml-neural-experiment').first().waitFor();const ex=page.locator('.ml-neural-experiment');assert.ok(await ex.count()>=2,p+' experiments');for(const lab of await ex.all()){assert.ok((await lab.locator('.ml-neural-status').innerText()).length>10,p);assert.ok(!(await lab.locator('.ml-neural-status').innerText()).includes('could not initialise'),p);for(const range of await lab.locator('input[type="range"]').all()){await range.fill(await range.getAttribute('min'));assert.ok(!(await lab.locator('.ml-neural-status').innerText()).includes('could not initialise'),p);await range.fill(await range.getAttribute('max'));assert.ok(!(await lab.locator('.ml-neural-status').innerText()).includes('could not initialise'),p)}for(const select of await lab.locator('select').all()){const options=await select.locator('option').allTextContents();for(const label of options){await select.selectOption({label});assert.ok(!(await lab.locator('.ml-neural-status').innerText()).includes('could not initialise'),p)}}await lab.locator('.ml-neural-reset').click();assert.ok(await lab.locator('.ml-neural-figure').count()>=1,p)}assert.equal(await page.locator('.ml-quiz-question').count(),10,p);for(const field of await page.locator('.ml-quiz-question').all()){await field.locator('input[value="'+await field.getAttribute('data-answer')+'"]').check()}await page.locator('#knowledge-check button[type="submit"]').click();assert.match(await page.locator('#ml-quiz-score').innerText(),/10\s*(?:\/|of|out of)\s*10/i,p);assert.equal(await page.locator('a[download][href="notebooks/'+p+'.ipynb"]').count()>=1,true,p);assert.equal((await page.request.get(origin+'/notebooks/'+p+'.ipynb')).status(),200,p);assert.deepEqual(errors,[],p)}
console.log('Passed nine Part VI browser laboratories, quizzes and notebook-link checks.');
for(const p of pages){errors=[];await gotoExpanded(origin+'/'+p+'.html',{waitUntil:'domcontentloaded'});const lab=p==='clustering'?'#cl-steps-plot polygon':p==='dimensionality-reduction'?'#dr-components-out':'#applied-practice .mla-lab';await page.locator(lab).first().waitFor({state:'attached',timeout:20000});assert.ok(await page.locator(lab).count(),p);assert.ok(await page.locator('form[data-ml-quiz] fieldset').count()===10,p);let s=await page.locator('#applied-practice').innerText();assert.ok(!s.includes('Experiment could not initialise'),p);assert.ok(!/NaN|Infinity/.test(s),p+' nonfinite display');assert.deepEqual(errors,[],p);console.log('PASS',p)}
await gotoExpanded(origin+'/intelligence.html');await page.locator('#rules').waitFor();await page.locator('#fan-temp').fill('24');await page.locator('#fan-on').click();await page.locator('#fan-train').click();assert.match(await page.locator('#fan-feedback').innerText(),/Trained/);await page.locator('#representation-count').click();assert.match(await page.locator('#representation-feedback').innerText(),/9 dark pixels/);await page.locator('#shortcut-match').fill('0');assert.match(await page.locator('#shortcut-feedback').innerText(),/0%/);await page.locator('#plan-closed').selectOption('all');assert.match(await page.locator('#plan-feedback').innerText(),/No route/);assert.equal(await page.locator('#agency-core-slot #agency').count(),1);assert.equal(await page.locator('#uncertainty-core-slot #uncertainty').count(),1);const iq=page.locator('#intel-core-quiz');const fields=iq.locator('fieldset');assert.equal(await fields.count(),10);await iq.locator('button[type=submit]').click();assert.match(await page.locator('#intel-quiz-score').innerText(),/Please answer all ten/);for(let i=0;i<10;i++){const q=fields.nth(i),answer=await q.getAttribute('data-answer');await q.locator('input[value="'+answer+'"]').check()}await iq.locator('button[type=submit]').click();assert.match(await page.locator('#intel-quiz-score').innerText(),/10 \/ 10 correct/);assert.equal(await iq.locator('.is-correct').count(),10);await iq.locator('button[type=reset]').click();assert.match(await page.locator('#intel-quiz-score').innerText(),/0 of 10 answered/);assert.equal(await iq.locator('input:checked').count(),0);assert.equal(await page.locator('#experiments').getAttribute('open'),null);assert.equal(await page.locator('#advanced-intelligence').getAttribute('open'),null);assert.equal(await page.locator('#network-slot #small-network').count(),1);assert.ok((await page.locator('#ruleout').innerText()).includes('Test not yet shown'));await page.locator('#validate').click();assert.ok((await page.locator('#ruleout').innerText()).includes('Validation (20)'));await page.locator('#reveal').click();assert.ok(await page.locator('#threshold').isDisabled());await page.locator('#experiment-settings details summary').click();await page.locator('#reset').click();assert.ok(!(await page.locator('#threshold').isDisabled()));assert.ok((await page.locator('#ruleout').innerText()).includes('already viewed'));await page.locator('#optional-public > summary').click();await page.locator('#intro-predict').click();assert.ok((await page.locator('#intro-result').innerText()).includes('Predicted species'));await page.locator('#intro-reveal').click();assert.ok((await page.locator('#intro-result').innerText()).includes('Known species'));await page.locator('#optional-neural > summary').click();await page.locator('#nn-train').click();assert.ok((await page.locator('#small-network .mla-result').innerText()).includes('Correct training predictions'));await page.locator('#experiments > summary').click();await page.frameLocator('#ml-experiment-frame').locator('.tile').first().waitFor({state:'visible',timeout:20000});assert.equal(await page.frameLocator('#ml-experiment-frame').locator('.tile').count(),9);await gotoExpanded(origin+'/intelligence.html?experiment=quiz#experiments');await page.frameLocator('#ml-experiment-frame').locator('#main h2').first().waitFor({state:'visible',timeout:20000});await gotoExpanded(origin+'/knn.html');await page.locator('#kr-k').fill('9');assert.ok((await page.locator('#knn-regression .mla-result').innerText()).includes('Validation MAE'));
await gotoExpanded(origin+'/clustering.html',{waitUntil:'domcontentloaded'});
for(const id of ['cl-ambiguity','cl-proximity','cl-centroid','cl-steps','cl-fail','cl-six','cl-linkage','cl-neighbours','cl-compare','cl-silhouette','cl-synthetic-eval']){await page.locator('#'+id+'-plot > *').first().waitFor({state:'attached'});assert.ok((await page.locator('#'+id+'-out').innerText()).length>0,id)}
await page.locator('#cl-reset').click();
let first=page.locator('#cl-steps-plot [data-centre="0"]');await first.scrollIntoViewIfNeeded();let c=await first.boundingBox();let before=await first.getAttribute('cx');await page.mouse.move(c.x+c.width/2,c.y+c.height/2);await page.mouse.down();await page.mouse.move(c.x+c.width/2+20,c.y+c.height/2+10,{steps:4});await page.mouse.up();assert.notEqual(await first.getAttribute('cx'),before,'centre drag');
await page.locator('#cl-next').click();assert.ok((await page.locator('#cl-steps-out').innerText()).includes('Assigned'));await page.locator('#cl-next').click();assert.ok((await page.locator('#cl-steps-out').innerText()).includes('moved'));await page.locator('#cl-run').click();assert.ok((await page.locator('#cl-steps-out').innerText()).includes('Converged'));await page.locator('#cl-starts').click();assert.equal(await page.locator('#cl-starts-plot rect').count(),20);
for(const mode of ['single','complete','average','ward']){await page.locator('#cl-hlink').selectOption(mode);for(let k=1;k<=6;k++){await page.locator('#cl-cut').fill(String(k));assert.ok((await page.locator('#cl-six-out').innerText()).startsWith(k+' groups'))}}
await page.locator('#cl-db-mode').selectOption('clusters');await page.locator('#cl-db-point').selectOption({value:'13'});assert.ok((await page.locator('#cl-neighbours-out').innerText()).includes('Selected point 14'));
await page.locator('#cl-eval-shape').selectOption('uniform');assert.equal(await page.locator('#cl-eval-table tbody tr').count(),7);
await page.locator('#dataset').selectOption('cancer');await page.locator('#evaluate').click();assert.equal(await page.locator('#cl-public-metrics tbody tr').count(),7);await page.locator('#dataset').selectOption('iris');assert.equal(await page.locator('#cl-public-metrics tbody tr').count(),0);
await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'clustering mobile overflow');await page.setViewportSize({width:1365,height:900});assert.deepEqual(errors,[],'clustering interaction errors');console.log('PASS clustering targeted controls, pointer drag, hierarchy and mobile layout');
await gotoExpanded(origin+'/reinforcement-learning.html');assert.equal(await page.locator('#ml-lab-at-a-glance').count(),1);assert.equal(await page.locator('#ml-check form[data-ml-quiz] fieldset').count(),10);assert.ok((await page.locator('#r-shape-out').innerText()).includes('Same episode count'));assert.ok((await page.locator('#r-transfer-out').innerText()).includes('Frozen policies'));await page.locator('[data-r-action="1"]').click();assert.ok((await page.locator('#r-manual-out').innerText()).includes('steps 1'));await page.locator('#r-actor-run').click();assert.ok((await page.locator('#r-actor-out').innerText()).includes('Trials 50'));await page.locator('#r-evidence-answer').selectOption('0');await page.locator('#r-evidence-check').click();assert.ok((await page.locator('#r-evidence-out').innerText()).includes('Correct.'));await page.locator('#r-slip').fill('80');assert.ok((await page.locator('#r-transfer-out').innerText()).includes('80%'));await page.locator('#r-terminal').selectOption('1');assert.ok((await page.locator('#r-update-out').innerText()).includes('no future'));await gotoExpanded(origin+'/ensemble-learning.html');await page.locator('#rf-go').click();assert.ok((await page.locator('#forest-diagnostics .mla-result').innerText()).includes('OOB coverage'));
await page.setViewportSize({width:390,height:844});
await gotoExpanded(origin+'/index.html');
assert.equal(await page.locator('.ml-part:not(#beyond) .ready').count(),35);
assert.equal(await page.locator('#capstone a[href="model-comparison.html"]').count(),1);
assert.equal(await page.locator('.ml-ref-entry').count(),0);
await gotoExpanded(origin+'/resources.html');
assert.equal(await page.locator('a#references').getAttribute('href'),'references.html');
await page.locator('#reference-library > summary').click();
await page.locator('a#references').click();
await page.waitForURL('**/references.html');
assert.equal(await page.locator('#references .ml-ref-entry').count(),135);
await page.locator('#ml-ref-search').fill('Tang');
assert.equal(await page.locator('#references .ml-ref-entry:not([hidden])').count(),1);
await page.locator('#ml-ref-search').fill('');
assert.ok(await page.locator('#ml-ref-collapse').isDisabled());
await page.locator('#ml-ref-expand').click();
await page.locator('#ml-ref-collapse').click();
assert.equal(await page.locator('#references .ml-ref-group[open]').count(),0);
await page.locator('#ml-ref-expand').click();
assert.equal(await page.locator('#references .ml-ref-group[open]').count(),9);
await gotoExpanded(origin+'/index.html#references');
await page.waitForURL('**/references.html');
await page.setViewportSize({width:1365,height:900});await gotoExpanded(origin+'/model-comparison.html');assert.equal(await page.locator('#ml-lab-at-a-glance').count(),1);assert.equal(await page.locator('.ml-guide-grid:visible').count(),0);await page.evaluate(()=>window.MLToolsLabPath.select('comparison'));await page.locator('#comparison').waitFor({state:'visible'});await page.locator('#cap-run').click();await page.locator('#cap-results').waitFor({state:'visible',timeout:30000});assert.equal(await page.locator('#cap-table tbody tr').count(),6);assert.ok((await page.locator('#cap-explanation').innerText()).includes('Record #'));await page.locator('#cap-test').click();assert.ok((await page.locator('#cap-test-output').innerText()).includes('Locked:'));assert.ok(await page.locator('#cap-run').isDisabled());await page.locator('#cap-reset').click();await page.locator('#cap-task').selectOption('regression');await page.locator('#cap-size').selectOption('.5');await page.locator('#cap-run').click();await page.locator('#cap-results').waitFor({state:'visible',timeout:30000});assert.equal(await page.locator('#cap-table tbody tr').count(),6);assert.ok((await page.locator('#cap-table').innerText()).includes('MAE'));console.log('Passed browser smoke, capstone and mobile homepage checks.');
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
