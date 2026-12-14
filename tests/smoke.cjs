const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
for(const p of fs.readdirSync(root).filter(p=>p.endsWith('.js')))new vm.Script(read(p),{filename:p});
const ctx={window:{},performance:{now:()=>0},localStorage:{getItem:()=>null,setItem:()=>{}}};vm.createContext(ctx);
for(const p of ['mltools-applied-core.js','mltools-benchmark.js','decision-tree-data.js','mltools-extension-core.js'])vm.runInContext(read(p),ctx,{filename:p});
const A=ctx.window.MLApplied,M=ctx.window.MLX;
function close(a,b,t=1e-7){assert.ok(Math.abs(a-b)<t, a+' != '+b)}
assert.equal(A.metrics({tp:0,fp:0,tn:7,fn:3}).precision,null);
close(A.metrics({tp:26,tn:400,fp:7,fn:17},2).fbeta,130/205);
close(A.metrics({tp:26,tn:400,fp:7,fn:17}).specificity,400/407);
assert.ok(A.errors([1,2,3],[9,9,9]).r2<0);
close(A.knn([[1],[1],[2]],[3,5,9],3,true,true)([1]),4);
close(A.regression([[0],[1],[2]],[1,3,5]).predict([3]),7);
close(A.ari([0,0,1,1],[2,2,7,7]),1);
assert.equal(A.pareto([[1,3],[2,2],[3,3]]).length,2);
assert.equal(A.valueIteration().V[24],0);
let B=M.data();assert.equal(B.X.length,341);assert.equal(B.V.length,113);
let t=A.tree(B.X,B.y,{depth:4}),f=A.forest(B.X,B.y,{n:5,depth:3,maxFeatures:5});
close(A.sum(t.importance),1);assert.ok(f.oob.some(x=>x!==null));assert.ok(f.prob(B.V[0])>=0&&f.prob(B.V[0])<=1);
let p=A.pca(B.X,5);assert.ok(p.explained.every(Number.isFinite));assert.ok(A.sum(p.explained)<=1+1e-6);
let I=M.data('iris');assert.ok(Number.isFinite(A.mds(I.X).stress));
let pages=['intelligence','data-splitting','knn','linear-regression','logistic-regression','bayesian-learning','classification-evaluation','regularisation','decision-trees','ensemble-learning','svm','clustering','dimensionality-reduction','anomaly-detection','optimisation','reinforcement-learning'];
for(const p of pages){let h=read(p+'.html');assert.ok(p==='clustering'?h.includes('id="cl-steps-plot"'):p==='dimensionality-reduction'?h.includes('id="dr-components"'):h.includes('data-applied='),p);assert.ok(h.includes('ml-chapter-guide'),p);assert.ok(h.includes('algorithm-summary'),p);assert.equal((h.match(/visitor-badge\.laobi\.icu/g)||[]).length,1,p);const qs=[...h.matchAll(/<fieldset class="[^"]*\bml-quiz-question\b[^"]*" data-answer="(\d+)">([\s\S]*?)<\/fieldset>/g)];assert.equal(qs.length,10,p);qs.forEach(q=>{assert.ok(q[2].includes('value="'+q[1]+'"'),p);assert.ok(q[2].includes('ml-quiz-feedback'),p)});assert.ok(!/\b(?:ARU|CJLU|Michigan|Anglia Ruskin)\b/i.test(h),p);for(const m of h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(m[1],{filename:p});}
console.log('Passed numerical, JavaScript syntax, 16 chapter, quiz and counter checks.');

vm.runInContext(read('mltools-capstone-core.js'),ctx,{filename:'mltools-capstone-core.js'});
const C=ctx.window.MLCapstone;
for(const task of ['classification','regression']){const r=C.run({task,fraction:.25,mode:'standard',tuned:true,clock:()=>0});assert.equal(r.models.length,6);assert.ok(r.models.every(m=>m.pred.every(Number.isFinite)));assert.ok(r.models.every(m=>Number.isFinite(m.metrics[task==='classification'?'balanced':'mae'])));assert.ok(r.models.every(m=>typeof m.model.explain(r.data.validation[0].x)==='string'));assert.equal(r.data.validation.length,task==='classification'?113:30);assert.equal(r.data.test().length,task==='classification'?115:30);}
const cap=read('model-comparison.html');assert.equal((cap.match(/visitor-badge\.laobi\.icu/g)||[]).length,1);assert.equal((cap.match(/class="ml-quiz-question"/g)||[]).length,10);assert.ok(!read('mltools-public-data.js').includes('const box=document.createElement("section");box.className="ml-comparison"'));console.log('Passed capstone numerical checks.');

const intro=read('intelligence.html');for(const id of ['start','representation','learning','neuron-network','generalisation','mathematics','ml-public','experiments','advanced-intelligence','ml-check'])assert.ok(intro.includes('id="'+id+'"'),id);assert.ok(intro.includes('data-src="experiments.html#gallery"'));assert.ok(read('intelligence-experiments.js').includes('practice=makeFruit(stream(\'generalisation\'),80)'));assert.ok(!/reviewLinks\.push\(\[href,"Week "/.test(read('motion.js')));for(const id of ['automation','representation-loss','reasoning','shortcut-lab','planning-lab','action','agency-core-slot','uncertainty-core-slot','benchmark-core-slot'])assert.ok(intro.includes('id="'+id+'"'),id);require('./intelligence-core.cjs');console.log('Passed Intelligence Laboratory structural and conceptual-model checks.');

vm.runInContext(read('mltools-robotics-core.js'),ctx,{filename:'mltools-robotics-core.js'});const R=ctx.window.MLRobot;assert.ok(Math.abs(R.discounted([0,0,10],.9)-8.1)<1e-9);assert.equal(R.qUpdate(2,1,5,.25,1).updated,3);assert.equal(R.qUpdate(2,10,99,.25,.9,true).target,10);assert.equal(R.step(0,0).blocked,true);assert.equal(R.step(23,1).done,true);assert.ok(R.transfer(300,42,.45).every(r=>r.eval.success>=0&&r.eval.success<=1&&Number.isFinite(r.eval.steps)));assert.ok(R.rewardComparison(100).every(r=>r.history.length===100));assert.ok(R.policyProb(R.actorBatch(R.newActor(),500).logits)[2]>.5);const rl=read('reinforcement-learning.html');for(const m of rl.matchAll(/data-ml-jump="([^"]+)"/g))assert.ok(rl.includes('id="'+m[1]+'"'));assert.ok(!rl.includes('Supervised breast-cancer notebook comparisons'));console.log('Passed RL numerical and chapter checks.');

const bibliography=read('references.html'),homepage=read('index.html');assert.equal((bibliography.match(/<li class="ml-ref-entry">/g)||[]).length,135);assert.equal((bibliography.match(/>DOI: /g)||[]).length,95);assert.equal((bibliography.match(/visitor-badge\.laobi\.icu/g)||[]).length,1);assert.ok(read('resources.html').includes('href="references.html"'));assert.ok(!homepage.includes('class="ml-ref-entry"'));assert.ok(!homepage.includes('mltools-references.js'));console.log('Passed standalone bibliography checks.');

require("./neural-labs.cjs");


const summaryLabs=["neural-networks","convolutional-learning","neural-sequences","transformers","representation-learning","knowledge-graphs","generative-models","foundation-models","knowledge-grounded-ai"];
for(const slug of summaryLabs){
  const html=read(slug+'.html'),open=html.indexOf('<section id="ml-visual-opening"'),start=html.indexOf('<section id="summary-figure"'),end=html.indexOf('<section id="visual-laboratory"');
  assert.ok(open>=0&&start>open&&end>start,slug+' summary placement');
  const block=html.slice(start,end),svgs=[...block.matchAll(/<svg\b[\s\S]*?<\/svg>/g)];
  assert.equal(svgs.length,slug==='generative-models'?4:2,slug+' summary panels');
  assert.ok(block.includes('class="ml-summary-legend"')&&block.includes('<figcaption>')&&block.includes('Predict before you experiment'),slug);
  const ids=[...block.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,slug+' duplicate IDs');
  for(const match of block.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(match[1]),slug+' missing marker');
  for(const svg of svgs){assert.ok(svg[0].includes('<title id=')&&svg[0].includes('<desc id=')&&svg[0].includes('role="img"'),slug+' accessible SVG');assert.ok(!/NaN|Infinity/.test(svg[0]),slug+' nonfinite SVG coordinates')}
}
console.log('Passed nine Part VI static summary plates, accessible SVGs and marker references.');

for(const p of ["intelligence","data-splitting","knn","linear-regression","logistic-regression","bayesian-learning","classification-evaluation","regularisation","decision-trees","ensemble-learning","svm","gaussian-processes","clustering","probabilistic-clustering","dimensionality-reduction","anomaly-detection","graph-learning","probabilistic-graphical-models","probabilistic-networks","hidden-markov-models","time-series","causal-inference","neural-networks","convolutional-learning","neural-sequences","transformers","representation-learning","knowledge-graphs","generative-models","foundation-models","knowledge-grounded-ai","optimisation","reinforcement-learning","data-ethics-privacy","model-comparison"]){const html=read(p+'.html');assert.ok(html.includes('ml-lab-standard.js?v=10')&&html.includes('ml-lab-standard.css?v=8'),p+' five-section assets');}
console.log('All 35 published laboratories load the shared layout.');

assert.ok(read('ml-lab-standard.js').includes('window.MLToolsLabPath')&&read('ml-lab-standard.js').includes('ml-path-select'));console.log('Adaptive lab workspace assets present.');

const glanceData=require('../ml-lab-glance.js');assert.equal(Object.keys(glanceData).length,35);
for(const [slug,d] of Object.entries(glanceData)){assert.equal(d.anatomy.length,3,slug);assert.equal(d.outcomes.length,4,slug);assert.ok(d.vocab.length>=4&&d.question&&d.answer&&d.idea&&d.uses,slug);const html=read(slug+'.html');assert.ok(/ml-lab-glance\.js\?v=[12]/.test(html),slug);for(const link of [...d.builds,...d.next])assert.ok(read(link+'.html').includes('<html'),slug+' relation '+link)}
assert.ok(read('ml-lab-standard.js').includes("overviewBox.id='ml-lab-at-a-glance'")&&!read('ml-lab-standard.js').includes("roadmap.id='ml-learning-roadmap'"));
console.log('35 topic-specific Lab at a glance records and five-section workspace assets present.');

vm.runInContext(read('ml-research-core.js'),ctx,{filename:'ml-research-core.js'});
const Research=ctx.window.MLResearch;
for(const task of ['classification','regression']){
 const conf={task,fraction:.25,models:task==='classification'?['knn','logistic']:['knn','linear'],components:2,missing:.25,noise:.5,shift:1,seed:2027,clock:()=>0};
 const q=C.run(conf),q2=C.run(conf);
 assert.equal(q.models.length,2);assert.ok(q.models.every(m=>m.pred.every(Number.isFinite)));
 assert.equal(JSON.stringify(q.models.map(m=>m.pred)),JSON.stringify(q2.models.map(m=>m.pred)));
 assert.ok(q.data.validation.some(r=>r.x.includes(null)));assert.ok(q.data.test().every(r=>r.x.every(Number.isFinite)));
 const tr=new Set(q.data.train.map(r=>r.id));assert.ok(q.data.validation.every(r=>!tr.has(r.id)));assert.ok(q.data.test().every(r=>!tr.has(r.id)));
}
const cl=Research.clustering({k:3});assert.equal(cl.models.length,2);assert.ok(cl.models.every(m=>m.labels.length===30&&Number.isFinite(m.silhouette)));
const rep=Research.representation({k:2});assert.equal(rep.models.length,3);assert.ok(rep.models.every(m=>Number.isFinite(m.mse)&&m.retained>=0&&m.retained<=1+1e-6));
const anomaly=Research.anomaly();assert.equal(anomaly.y.filter(Boolean).length,6);assert.ok(anomaly.models.every(m=>m.auc>=0&&m.auc<=1));
const opt=Research.optimisation({budget:40});assert.ok(opt.models.every(m=>m.evaluations===40&&m.best.every((v,i)=>!i||v<=m.best[i-1])));
const sweep=Research.sweep({task:'regression',models:['mean','linear'],seed:2026},{factor:'fraction',values:[.25,.5],repeats:3});
assert.equal(sweep.trials.length,6);assert.ok(sweep.series.every(s=>s.points.every(p=>p.n===3&&Number.isFinite(p.mean)&&Number.isFinite(p.sd))));
assert.ok(read('model-comparison.html').includes('The Machine Learning Research Laboratory'));
console.log('Passed research engine numerical, deterministic, partition separation and equal-budget tests.');

const continuitySource=read('ml-sidebar.js');
const bridgeData=JSON.parse(continuitySource.slice(continuitySource.indexOf('const bridges=')+14,continuitySource.indexOf(';\nconst idx=allLabs.findIndex')));
assert.equal(Object.keys(bridgeData).length,35);assert.equal(new Set(Object.values(bridgeData)).size,35);
for(const [url,bridge] of Object.entries(bridgeData)){assert.ok(bridge.length>60,url);const html=read(url);assert.ok(html.includes('ml-sidebar.js?v=8')&&html.includes('ml-sidebar.css?v=8')&&html.includes('ml-lab-standard.js?v=10'),url+' continuity assets')}
assert.ok(read('ml-sidebar.css').includes('@view-transition{navigation:auto}')&&read('ml-sidebar.css').includes('@view-transition{navigation:none}'));
console.log('Passed all 35 conceptual bridge and shared transition asset checks.');

assert.ok(read('ml-lab-standard.js').includes("top.classList.add('ml-path-leaf')"));console.log('Single-activity navigation uses direct destinations.');

require('./stat-chooser.cjs');

require('./statistics-core.cjs');

require('./foundations-core.cjs');
const foundationContent=require('../ml-foundations-content.js');
for(const [p,bank] of Object.entries(foundationContent.questions)){
 const html=read(p+'.html');
 assert.equal(bank.length,10,p);
 assert.ok(html.includes('id="ml-visual-opening"')&&html.includes('id="foundation-experiment"')&&html.includes('id="resource-chapter-guide"')&&html.includes('id="original-experiment"'),p);
 const qs=[...html.matchAll(/<fieldset class="ml-quiz-question" data-answer="(\d+)">([\s\S]*?)<\/fieldset>/g)];
 assert.equal(qs.length,10,p);
 assert.ok(qs.every(q=>q[2].includes('value="'+q[1]+'"')&&q[2].includes('ml-quiz-feedback')),p);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,p+' duplicate IDs');
 for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),p+' missing '+m[1]);
 for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(m[1],{filename:p});
 const nb=JSON.parse(read(p+'.ipynb'));assert.equal(nb.cells[1].cell_type,'code',p);
 assert.ok(nb.cells.some(c=>c.id==='foundation-opening-code'),p);
}
const hub=read('resources.html');assert.equal((hub.match(/class="foundation-card"/g)||[]).length,12);assert.equal((hub.match(/class="foundation-card-visual"/g)||[]).length,8);assert.ok(hub.includes('id="references" href="references.html"'));
console.log('Passed eight foundation resource structure, notebook and quiz checks.');
