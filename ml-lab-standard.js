/* Common MLTools laboratory navigation and assessment. No experiment state is modified. */
(()=>{'use strict';
const body=document.body,main=body.querySelector(':scope > main');if(!main||!body.classList.contains('ml-standard-lab'))return;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const openAncestors=target=>{for(let p=target;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true};
const guide=document.querySelector('.ml-chapter-guide'),activity=[...document.querySelectorAll('details.ml-activities')],legacySVM=document.querySelector('.ml-svm-guide'),oldNav=document.querySelector('main > .pv-nav'),oldToc=main.querySelector('.pv-toc');
const shell=el('div','ml-lab-nav-shell');shell.setAttribute('aria-label','Laboratory navigation');
const bar=el('div','ml-lab-nav-heading');bar.append(el('span','','LABORATORY NAVIGATION'));const all=el('button','ml-lab-nav-toggle','Expand navigation');all.type='button';all.setAttribute('aria-expanded','false');bar.append(all);shell.append(bar);
const folds=el('div','ml-lab-nav-folds');shell.append(folds);
function makeFold(id,label){const d=el('details','ml-lab-nav-fold');d.id=id;d.append(el('summary','',label));folds.append(d);return d}
const chapter=makeFold('ml-chapter-fold','Chapter guide');
if(guide)chapter.append(guide);
else{
 const g=el('div','ml-chapter-guide');g.setAttribute('aria-label','Chapter learning sequence');
 const grid=el('div','ml-guide-grid ml-guide-links');
 const candidates=[...main.querySelectorAll(':scope > section[id]')].filter(s=>s.id!=='ml-visual-opening'&&s.querySelector('h2'));
 // Use actual on-page headings instead of inventing chapter destinations.
 candidates.forEach((s,i)=>{const a=el('a','');a.href='#'+s.id;a.append(el('span','',String(i+1).padStart(2,'0')),document.createTextNode(' '+s.querySelector('h2').textContent.trim()));grid.append(a)});
 if(!candidates.length){const a=el('a','','Return to curriculum');a.href='index.html';grid.append(a)}
 g.append(grid);chapter.append(g);
 // The original contents list duplicates the newly generated guide. Its links are retained in a compact supplementary panel.
 if(oldToc){const d=el('details','ml-lab-original-toc');d.append(el('summary','','Original chapter list'),oldToc);g.append(d)}
}
if(activity.length===1&&!oldNav){const a=activity[0];a.classList.add('ml-lab-nav-fold');a.id=a.id||'ml-activities-fold';a.open=false;const summary=a.querySelector(':scope > summary');if(summary)summary.textContent='Activities and resources';folds.append(a)}else if(activity.length||oldNav){const f=makeFold('ml-activities-fold','Activities and resources');activity.forEach(a=>{a.open=false;f.append(a)});if(oldNav)f.append(oldNav)}
if(legacySVM&&!legacySVM.querySelector('.ml-chapter-guide,.ml-activities,nav'))legacySVM.remove();
const quiz=document.querySelector('form[data-ml-quiz]');if(quiz){const link=el('a','ml-lab-quiz-link','Knowledge check · 10 questions');const target=quiz.closest('section[id]');link.href='#'+(target?.id||quiz.id);bar.append(link)}
main.before(shell);
const panels=[...folds.children];function sync(){const expanded=panels.every(d=>d.open);all.textContent=expanded?'Collapse navigation':'Expand navigation';all.setAttribute('aria-expanded',String(expanded))}
all.addEventListener('click',()=>{const on=!panels.every(d=>d.open);panels.forEach(d=>d.open=on);sync()});panels.forEach(d=>d.addEventListener('toggle',sync));sync();
// Opening every ancestor matters for deep links into optional nested material.
document.addEventListener('click',ev=>{const a=ev.target.closest?.('a[href^="#"],[data-ml-jump],[data-mlx-jump]');if(!a)return;const id=a.dataset.mlJump||a.dataset.mlxJump||a.getAttribute('href')?.slice(1);if(!id)return;const target=document.getElementById(id);if(target)openAncestors(target)},true);
function revealHash(){const id=location.hash.slice(1);if(!id)return;let target;try{target=document.getElementById(decodeURIComponent(id))}catch(_){return}if(target)openAncestors(target)}
window.addEventListener('hashchange',revealHash);revealHash();
if(!quiz)return;
const qs=[...quiz.querySelectorAll('.ml-quiz-question')],score=quiz.querySelector('.ml-quiz-score');if(qs.length!==10||!score)return;
const explanations=qs.map(q=>q.querySelector('.ml-quiz-feedback').textContent);
const clear=()=>qs.forEach((q,i)=>{q.classList.remove('is-correct','is-wrong');const f=q.querySelector('.ml-quiz-feedback');f.hidden=true;f.textContent=explanations[i];q.querySelectorAll('.ml-quiz-option').forEach(l=>l.classList.remove('is-answer','is-selected-wrong'))});
const count=()=>qs.filter(q=>q.querySelector('input:checked')).length;
quiz.addEventListener('change',()=>{clear();score.textContent=count()+' of 10 answered'});
quiz.addEventListener('submit',ev=>{ev.preventDefault();const n=count();if(n!==10){score.textContent='Please answer all ten questions ('+n+' answered).';const missing=qs.find(q=>!q.querySelector('input:checked'));missing.querySelector('input').focus();return}
let total=0;qs.forEach((q,i)=>{const picked=q.querySelector('input:checked'),correct=q.querySelector('input[value="'+q.dataset.answer+'"]'),ok=picked===correct,f=q.querySelector('.ml-quiz-feedback');q.classList.toggle('is-correct',ok);q.classList.toggle('is-wrong',!ok);correct.closest('label').classList.add('is-answer');if(!ok)picked.closest('label').classList.add('is-selected-wrong');f.textContent=(ok?'Correct. ':'Correct answer: '+correct.nextElementSibling.textContent+'. ')+explanations[i];f.hidden=false;if(ok)total++});score.textContent=total+' / 10 correct. '+(total===10?'Excellent!':'Review the explanations and try again.')});
quiz.addEventListener('reset',()=>{clear();score.textContent='0 of 10 answered'});
})();

/* Six-section laboratory workspace. Reuse original nodes; never rebuild controls or assessments.
   Run after the original page and shared laboratory initialisers have completed. */
(()=>{
'use strict';
const published=new Set(["intelligence","data-splitting","knn","linear-regression","logistic-regression","bayesian-learning","classification-evaluation","regularisation","decision-trees","ensemble-learning","svm","gaussian-processes","clustering","probabilistic-clustering","dimensionality-reduction","anomaly-detection","graph-learning","probabilistic-graphical-models","probabilistic-networks","hidden-markov-models","time-series","causal-inference","neural-networks","convolutional-learning","neural-sequences","transformers","representation-learning","knowledge-graphs","generative-models","foundation-models","knowledge-grounded-ai","neural-dynamics","optimisation","reinforcement-learning","data-ethics-privacy","model-comparison"]);
function setup(){
 const page=location.pathname.split('/').pop().replace(/\.html$/,'');
 if(!published.has(page)||document.getElementById('ml-six-folds'))return;
 const body=document.body,main=body.querySelector(':scope > main');
 if(!main)return;
 const E=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el};
 const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
 const openAncestors=target=>{for(let e=target;e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true};
 const oldShell=q('.ml-lab-nav-shell'),oldGuide=q('.ml-chapter-guide'),oldActivities=qa('details.ml-activities'),oldNav=qa('.pv-nav');
 const mainChildren=[...main.children],outside=[...body.children].filter(e=>e!==main&&e.matches('section,aside.ml-data-panel,.ml-chapter-support'));
 // Only include course content outside main, not workspace/search/sidebar infrastructure.
 const sources=[...mainChildren,...outside].filter(e=>!e.matches('.ml-workspace-breadcrumb,.ml-workspace-next,.ml-svm-kicker,.ml-svm-guide,.ml-chapter-guide,.ml-activities,nav,script,style,noscript'));
 const quiz=q('form[data-ml-quiz]');
 const quizSection=quiz?.closest('section')||quiz?.closest('.intel-revision');
 const originalIntro=q('#ml-visual-opening',main);
 const originalSummary=q('#summary-figure',main);
 const title=q('header h1')?.textContent?.trim()||document.title.split('|')[0].trim();
 // Use the lab heading for the main notebook. Shared companions have their own titles and reading order.
 const companions=new Map([
   ['SVM_Colab.ipynb','SVM Geometry · Finding the Widest Road'],
   ['notebooks/model-comparison.ipynb','Model Comparison & Selection'],
   ['notebooks/dimensionality-reduction-figures.ipynb','Illustrated tutorial · Figures 00–34'],
   ['notebooks/face-patches.ipynb','Image patches · Rebuild a portrait and compare maps'],
   ['notebooks/applied-practice.ipynb','Applied Practice · 16 Short Exercises'],
   ['notebooks/advanced-algorithm-extensions.ipynb','Advanced Algorithm Extensions']
 ]);
 const notebooks=new Map();
 for(const a of qa('a[href*=".ipynb"]')){
   const href=a.getAttribute('href');
   const match=href.match(/(?:^|\/)([^/?#]+\.ipynb)(?:[?#].*)?$/);
   if(!match)continue;
   const relative=href.match(/github\/kirtiprakash\/MLTools\/blob\/main\/([^?#]+\.ipynb)/)?.[1]||(!/^[a-z]+:/i.test(href)?href.replace(/^\.\//,'').split(/[?#]/)[0]:null);
   if(relative&&/^(?:notebooks\/)?[A-Za-z0-9_.-]+\.ipynb$/.test(relative)){
     // Preserve the suggested filename when a Colab link repeats a local download.
     notebooks.set(relative,a.download||notebooks.get(relative)||'');
   }
 }
 const groups=[
 ['ml-opening-fold','Introduction','What you will learn and why it matters.'],
 ['ml-summary-fold','Visual overview','The key idea in one visual overview.'],
 ['ml-interactive-fold','Interactive laboratory','Predict, change a control, observe and explain.'],
 ['ml-chapter-fold','Mathematics','The learning sequence, mathematical reasoning and further reading.'],
 ['ml-colab-fold','Python & Colab','Reproduce the examples with Python, or download a notebook.'],
 ['ml-quiz-fold','Knowledge check','Check understanding, receive feedback and try again.']
 ];
 const hub=E('div','ml-six-folds');hub.id='ml-six-folds';
 const toolbar=E('div','ml-six-toolbar'),kicker=E('span','ml-six-kicker','LABORATORY GUIDE');
 const actions=E('div','ml-six-actions'),expand=E('button','ml-six-action','Expand all'),collapse=E('button','ml-six-action','Collapse all');
 expand.type=collapse.type='button';actions.append(expand,collapse);toolbar.append(kicker,actions);hub.append(toolbar);
 const folds=[],panels=[];
 // The standard navigator is already bound to existing chapter buttons. Preserve those nodes.
 if(oldShell){for(const e of qa('[id]',oldShell))if(e.id==='ml-chapter-fold'||e.id==='ml-activities-fold')e.removeAttribute('id')}
 groups.forEach(([id,title,description],i)=>{
   const d=E('details','ml-six-fold');d.id=id;d.dataset.labSection=String(i+1);
   const summary=E('summary','ml-six-summary');
   const number=E('span','ml-six-number',String(i+1).padStart(2,'0'));
   const heading=E('span','ml-six-heading');heading.append(E('span','ml-six-title',title),E('span','ml-six-description',description));
   const chevron=E('span','ml-six-chevron');chevron.setAttribute('aria-hidden','true');
   summary.append(number,heading,chevron);const content=E('div','ml-six-content');
   d.append(summary,content);hub.append(d);folds.push(d);panels.push(content);
 });
 const [intro,visual,interactive,chapter,colab,assessment]=panels;
 const crumb=q(':scope > .ml-workspace-breadcrumb',main);
 if(crumb)crumb.after(hub);else main.prepend(hub);
 // Move overview graphics, without recreating nodes. Part VI already has richer static summary plates.
 if(originalIntro){
   if(!originalSummary){
     const fig=q('figure',originalIntro);
     if(fig){
       const s=E('section','ml-six-legacy-figure');s.id='summary-figure';
       s.append(E('h2','',q('h2',originalIntro)?.textContent||'The idea at a glance'),fig);
       visual.append(s);
     }
   }
   intro.append(originalIntro);
 }else{
   const s=E('section','ml-visual-opening');s.id='ml-visual-opening';
   if(page==='svm'){
     s.append(E('h2','','Discover the geometry of classification'),E('p','','Imagine planning a road between two groups of houses. A support vector machine chooses a decision boundary using the nearby examples, called support vectors. The margin measures the separation from that boundary. Explore how C and the kernel change the fitted model.'));
   }else{
     s.append(E('h2','',q('header h1')?.textContent||'Start here'),E('p','','Begin with the conceptual picture. Predict what will happen, change one setting in the visual laboratory, then explain the result. The mathematics and Python are optional on the first pass.'));
   }
   intro.append(s);
 }
 if(originalSummary)visual.append(originalSummary);
 // SVM has its own lesson navigator rather than the legacy generated opening SVG.
 if(!visual.children.length&&page==='svm'){
   const s=E('section','ml-six-legacy-figure');s.id='summary-figure';
   s.append(E('h2','','A wide margin between two groups'));
   const f=E('figure','');
   f.innerHTML='<svg viewBox="0 0 700 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="six-svm-title six-svm-desc"><title id="six-svm-title">A linear support vector machine with two separated classes</title><desc id="six-svm-desc">Two groups of points lie above and below a sloping decision boundary. Dashed parallel lines pass through the nearest points, the support vectors. A shaded band marks the margin.</desc><rect x="52" y="24" width="595" height="260" fill="#fafbf9"/><g stroke="#e2e6e9" stroke-width="1">'+Array.from({length:7},(_,i)=>'<path d="M'+(52+i*595/6)+' 24V284 M52 '+(24+i*260/6)+'H647"/>').join('')+'</g><path d="M52 24V284H647" fill="none" stroke="#64748b"/><polygon points="70,154 629,42 629,122 70,234" fill="#eadfc5" opacity=".65"/><path d="M70 194L629 82" stroke="#10254a" stroke-width="3"/><path d="M70 154L629 42M70 234L629 122" fill="none" stroke="#a18546" stroke-width="2" stroke-dasharray="7 5"/>'+[[125,92],[195,74],[245,102],[325,62],[410,54],[520,39],[340,99.9]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#1769aa" stroke="white" stroke-width="1.5"/>').join('')+[[132,264],[205,246],[270,257],[390,231],[475,211],[553,179],[350,178]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#bd7442" stroke="white" stroke-width="1.5"/>').join('')+'<circle cx="340" cy="99.9" r="12" fill="none" stroke="#10254a" stroke-width="2"/><circle cx="350" cy="178" r="12" fill="none" stroke="#10254a" stroke-width="2"/><path d="M572 53.4L587.4 130.2" stroke="#10254a" stroke-width="1.8"/><path d="M568 59L572 53.4L578 57M581 126L587.4 130.2L591 124" stroke="#10254a" fill="none" stroke-width="1.8"/><text x="607" y="95" fill="#10254a" font-size="13">Margin</text><text x="350" y="306" text-anchor="middle" fill="#526176" font-size="13">Feature 1</text><text x="23" y="154" transform="rotate(-90 23 154)" text-anchor="middle" fill="#526176" font-size="13">Feature 2</text><g font-size="12" fill="#526176"><circle cx="80" cy="331" r="5" fill="#1769aa"/><text x="91" y="335">Class A</text><circle cx="190" cy="331" r="5" fill="#bd7442"/><text x="201" y="335">Class B</text><path d="M304 331H327" stroke="#10254a" stroke-width="2.5"/><text x="335" y="335">Boundary</text><circle cx="468" cy="331" r="7" fill="none" stroke="#10254a" stroke-width="1.8"/><text x="480" y="335">Support vectors</text></g></svg><figcaption>Conceptual linear SVM: the gold band is the margin between the dashed supporting lines; circled points are support vectors. The illustration is not a fitted public-data model.</figcaption>';
   s.append(f);visual.append(s);
 }
 if(!visual.children.length){const s=E('section','ml-six-legacy-figure');s.id='summary-figure';s.append(E('h2','','Learning workflow'));const f=E('figure');f.innerHTML='<svg viewBox="0 0 600 140" role="img" aria-label="Observations pass through a model to a prediction and evaluation"><g font-size="15" text-anchor="middle" fill="#10254a"><rect x="15" y="35" width="150" height="65" rx="9" fill="#faf2df" stroke="#a18546"/><text x="90" y="73">Observations</text><path d="M165 67H218M212 61L218 67L212 73" fill="none" stroke="#526176" stroke-width="2"/><rect x="220" y="35" width="150" height="65" rx="9" fill="#edf3fa" stroke="#174a8b"/><text x="295" y="73">Model</text><path d="M370 67H423M417 61L423 67L417 73" fill="none" stroke="#526176" stroke-width="2"/><rect x="425" y="35" width="160" height="65" rx="9" fill="#e7f3ef" stroke="#087c69"/><text x="505" y="65">Prediction</text><text x="505" y="84">and evaluation</text></g></svg><figcaption>Conceptual learning workflow.</figcaption>';s.append(f);visual.append(s)}
 // Extract only known independent sections. Keep mixed interactive lessons intact so local controls,
 // derivations and their event handlers stay together; the chapter guide links into them.
 const chapterIds=new Set(['reading','historical-perspective','ml-limitations','ml-deeper','ml-original-review','math','mathematics','distance','choose-k','bias','cv','features','validation','paradigms','distributions','estimation','advanced','graphical','probabilistic','ev-framework','ev-metrics','ev-statistics','ad-benchmarks','bridge','eth-objectives','eth-oversight','limitations','dr-foundations']);
 // Each lab supplies one practical. Move it intact, including live code and its copy controls.
 const practical=q('section.ml-six-notebooks');
 if(practical)colab.append(practical);
 const reviewIds=new Set(['quiz','questions','practice','challenge','knowledge-check','ml-check']);
 const specificInteractive=new Set(['visual-laboratory','introductory-experiment','applied-practice','advanced-methods','ml-public','experiments','public-data','comparison','preprocessing','playground','cross-validation','leakage','lab','intel-further']);
 const quizBlocks=[];
 // Older labs embed mathematical reasoning in activity cards. These are the original
 // mathematics destinations, not new or duplicated lessons.
 const mathHomes={
   'intelligence':['optional-mathematics'],
   'data-splitting':['cross-validation'],
   'knn':['distance','choose-k'],
   'linear-regression':['math','optimization'],
   'logistic-regression':['odds','softmax'],
   'bayesian-learning':['conditional','paradigms','distributions','estimation'],
   'classification-evaluation':['ev-metrics','ev-probability-loss'],
   'regularisation':['math','bias'],
   'decision-trees':['gain','purity'],
   'ensemble-learning':['el-statistics','el-stacking'],
   'svm':['ml-deeper'],
   'clustering':['distance','cl-proximity'],
   'dimensionality-reduction':['dr-foundations'],
   'anomaly-detection':['ad-statistics','ad-probability'],
   'optimisation':['bridge'],
   'reinforcement-learning':['mathematics'],
   'data-ethics-privacy':['eth-conflict','eth-objectives'],
   'model-comparison':['mathematics']
 };
 const mathIds=new Set(mathHomes[page]||[]);
 function classify(e){
   if(e===originalIntro||e===originalSummary||e.parentElement===intro||e.parentElement===visual)return;
   if(e.matches('script,style,noscript,.ml-workspace-breadcrumb,.ml-workspace-next,.ml-svm-guide,.ml-activities,.ml-chapter-guide,nav,.ml-svm-kicker'))return;
   if(e.matches('.ml-chapter-support')&&!e.id){for(const child of [...e.children])classify(child);if(!e.children.length)e.remove();return}
   if(e===practical)return;
   if(e===quizSection||(quizSection&&e.contains(quizSection))||reviewIds.has(e.id)&&!((page==='svm'&&e.id==='challenge'))){
     // A large mixed container is not a quiz; only lift the actual assessment subsection.
     if(quizSection&&e.contains(quizSection)&&e!==quizSection&&!e.matches('.intel-revision')&&e.children.length>1){
       if(quizSection&&!assessment.contains(quizSection))assessment.append(quizSection);
       if(!e.textContent.trim()&&!e.querySelector('input,button,svg,canvas')){e.remove();return}
     }else{quizBlocks.push(e);return}
   }
   if(e.id==='next'||e.matches('.intel-next')){chapter.append(e);return}
   if(e.matches('.pv-chapter')||mathIds.has(e.id)||e.id==='math'||e.id==='mathematics'){chapter.append(e);return}
   if(specificInteractive.has(e.id)||e.matches('.lesson,.activity,.ml-advanced-lab,.mla,.mlx-extensions,.dr-group:not(#dr-foundations)')||e.querySelector('input[type="range"],canvas,select,button:not([data-ml-jump]):not(.ml-opening-jump),[data-advanced-lab],[data-applied],iframe')){
     interactive.append(e);return;
   }
   if(e.matches('.pv-chapter')||chapterIds.has(e.id)||/^chapter-/.test(e.id)){chapter.append(e);return}
   const heading=q('h2',e)?.textContent?.trim();
   if((e.id==='intuition'||e.id==='start'||e.id==='linear'||heading==='Start here')&&!e.querySelector('input,button,canvas,svg,select')){intro.append(e);return}
   chapter.append(e);
 }
 for(const e of sources)classify(e);
 // Preserve the original primary quiz first, with legacy revision questions following.
 if(quizSection&&!assessment.contains(quizSection)){
   const containing=quizBlocks.find(e=>e===quizSection||e.contains(quizSection));
   assessment.append(containing||quizSection);
 }
 for(const e of quizBlocks)if(!assessment.contains(e))assessment.append(e);
 if(oldGuide){chapter.prepend(oldGuide)}
 if(page==='svm'){
   const nav=oldActivities.find(e=>e.querySelector('#tabs'));
   if(nav){nav.open=true;interactive.prepend(nav)}
   const resume=E('p','ml-six-svm-resume');const a=E('a','','Open or resume the SVM activities');a.href='#margin';resume.append(a);interactive.prepend(resume);
   const revisit=E('p','');const b=E('a','','Open the original eleven-question activity quiz');b.href='#quiz';revisit.append(b);assessment.append(revisit);
 }
 for(const e of oldActivities)if(!interactive.contains(e)&&!chapter.contains(e)){e.open=false;chapter.append(e)}
 for(const nav of oldNav)if(nav.isConnected)chapter.append(nav);
 // Enhance the no-script links once, including additional notebooks linked from the experiments.
 const sourcesRow=practical&&q(':scope > .ml-notebook-sources',practical);
 if(sourcesRow&&notebooks.size){
   const instructions=E('p','ml-notebook-help','Run the cells in order in Colab, or download the notebook and open it in Jupyter.');
   const ul=E('ul','ml-six-notebook-list');
   const primary=[...notebooks.keys()].filter(file=>!companions.has(file));
   const extras=[...companions.keys()].filter(file=>notebooks.has(file));
   const syllabus=new Map(qa('a[data-notebook-title]',sourcesRow).map(a=>[a.getAttribute('href'),a.dataset.notebookTitle]));
   const order=new Set([...syllabus.keys(),...primary,...extras]);
   for(const file of order){
     const label=syllabus.get(file)||companions.get(file)||title;
     const li=E('li',''),name=E('span','',label);
     const links=E('span','ml-six-notebook-links');
     const a=E('a','','Open in Colab ↗');
     a.href='https://colab.research.google.com/github/kirtiprakash/MLTools/blob/main/'+file;
     a.setAttribute('aria-label','Open in Colab – '+label);
     const b=E('a','','Download .ipynb');
     b.href=file;b.download=notebooks.get(file);
     b.setAttribute('aria-label','Download .ipynb – '+label);
     links.append(a,b);li.append(name,links);ul.append(li)
   }
   if(extras.length)instructions.prepend('Start with the first notebook. ');
   sourcesRow.replaceWith(instructions,ul);
   for(const example of qa('.ml-python-example',practical)){
     const code=q('pre',example);
     if(!code)continue;
     // The CSV examples have their own handlers bound to the live experiment.
     let copy=q('button',example);
     if(!copy){
       copy=E('button','','Copy Python code');copy.type='button';
       copy.onclick=async()=>{
         try{await navigator.clipboard.writeText(code.textContent);copy.textContent='Copied'}
         catch{copy.textContent='Select the code below to copy it'}
         setTimeout(()=>{copy.textContent='Copy Python code'},2500)
       };
       code.before(copy)
     }
     copy.classList.add('ml-example-copy');
     copy.setAttribute('aria-live','polite');
   }
 }
 // A single roadmap will replace the visible legacy navigation. Keep the original
 // routing nodes mounted, out of the reading surface, for scripts such as the SVM router.
 const legacy=E('div','ml-roadmap-legacy');legacy.hidden=true;legacy.setAttribute('aria-hidden','true');
 const background=E('details','ml-roadmap-background');background.id='ml-helpful-background';
 background.append(E('summary','','Helpful background'));
 const bgBody=E('div','ml-roadmap-background-body'),bgList=E('ul','ml-roadmap-resource-list');
 bgBody.append(E('p','','Optional resources and related topics. You can start this laboratory without reading them first.'),bgList);
 background.append(bgBody);
 const guideNodes=[...new Set([oldGuide,...oldActivities,...oldNav].filter(Boolean))];
 const resources=new Set();
 for(const nav of guideNodes){
   for(const a of qa('a[href]',nav)){
     const href=a.getAttribute('href'),name=a.textContent.trim();
     if(!href||!name||href.startsWith('#')||/^index\.html(?:#|$)/.test(href)||/\.ipynb(?:[?#]|$)|colab\.research/.test(href))continue;
     if(resources.has(href))continue;resources.add(href);
     const li=E('li'),link=E('a','',name);link.href=href;li.append(link);bgList.append(li)
   }
 }
 // Original activity menus are navigators, not mathematical chapters. A menu that also
 // contains a substantive worked example keeps that example in the laboratory.
 for(const nav of guideNodes){
   if(!nav.isConnected)continue;
   if(nav.matches('details.ml-activities')){
     const extra=[...nav.children].filter(n=>!n.matches('summary,nav,.ml-local-nav,.ml-guide-grid')&&!n.matches('#tabs,#parts'));
     for(const node of extra)if(node.querySelector('p,pre,canvas,svg,input,form')||node.matches('p,pre,section,article'))chapter.append(node);
   }
   legacy.append(nav);
 }
 // The workspace navigation already lists the chapters.
 for(const toc of qa('.pv-toc',hub))toc.remove();
 for(const node of qa('.ml-six-svm-resume',interactive))node.remove();
 if(resources.size)intro.append(background);
 // The old chapter guide may contain the original mathematics jump. Use it if needed,
 // retaining the entire source teaching block and its bound controls.
 const mathJump=qa('[data-ml-jump]',legacy).find(b=>/mathematics|equations/i.test(b.textContent))?.dataset.mlJump;
 if(page==='intelligence'){
   const optional=q('#optional-mathematics');if(optional&&!chapter.contains(optional))chapter.append(optional);
 }
 // Further reading and onward navigation are supplementary: neither is a task or a chapter.
 const supplement=E('div','ml-roadmap-supplement');supplement.id='ml-lab-supplement';
 const further=E('details','ml-roadmap-extra');further.id='ml-further-reading';
 further.append(E('summary','','Further reading & limitations'));
 const furtherBody=E('div','ml-roadmap-extra-body');further.append(furtherBody);
 const onward=E('details','ml-roadmap-extra');onward.id='ml-continue-learning';
 onward.append(E('summary','','Continue learning'));
 const onwardBody=E('div','ml-roadmap-extra-body');onward.append(onwardBody);
 const refs=qa('#reading,#historical-perspective,#ml-original-review,#optional-history,#ml-limitations,#limitations,.ml-history',hub);
 for(const node of refs){
   if(!hub.contains(node)||node.closest('form[data-ml-quiz],[data-path-label]'))continue;
   // Limitations sections with live teaching controls are not merely references.
   if(node.matches('#ml-limitations,#limitations')&&node.querySelector('canvas,input[type=range],select,[data-beginner-lab],[data-applied],iframe'))continue;
   furtherBody.append(node)
 }
 for(const node of qa('#next,.intel-next',hub))if(hub.contains(node))onwardBody.append(node);
 for(const root of [...chapter.children,...interactive.children]){
   const h=q(':scope > h2',root);
   if(h&&/^(Where next\?|Continue learning|Bring learning and decision-making together)$/i.test(h.textContent.trim()))onwardBody.append(root);
 }
 const nextCourse=q(':scope > .ml-workspace-next',main);if(nextCourse){if(nextCourse.classList.contains('ml-concept-bridge'))nextCourse.hidden=true;else onwardBody.append(nextCourse)}
 const seenNext=new Set();for(const a of qa('a[href]',onwardBody)){const href=a.getAttribute('href');if(seenNext.has(href))a.remove();else seenNext.add(href)}
 if(furtherBody.children.length)supplement.append(further);
 if(onwardBody.children.length)supplement.append(onward);
 // Ensure older labs with interleaved mathematical reasoning keep a genuine teaching
 // block in Mathematics. Move the existing block, never clone its inputs or charts.
 if(![...chapter.children].some(n=>!n.matches('.ml-chapter-guide,.ml-activities,nav')&&(q('h2,h3,summary',n)||n.id))){
   const target=mathJump&&document.getElementById(mathJump);
   const root=target&&[...interactive.children].find(n=>n===target||n.contains(target));
   const candidate=root||[...interactive.children].find(n=>n.id==='ml-deeper'||n.querySelector('.ml-neural-equation,.ml-equation,.eq,.math,math,.ml-explain-equation'));
   if(candidate&&interactive.children.length>1)chapter.append(candidate);
 }
 // Only navigation elements are hidden; legacy ID-based routing remains operational.
 main.append(legacy);
 if(oldShell)oldShell.remove();

 // Consolidate the two orientation sections before registering progress-tracked activities.
 // Move the existing SVG, caption and introductory nodes; do not re-create experiment state.
 const overview=window.MLToolsGlance?.[page];
 const overviewBox=E('section','ml-glance');overviewBox.id='ml-lab-at-a-glance';
 overviewBox.setAttribute('aria-labelledby','ml-glance-heading');
 const heading=E('h2','','Lab at a glance');heading.id='ml-glance-heading';
 const primary=E('div','ml-glance-primary');
 primary.append(heading,E('p','ml-glance-idea',overview?.idea||'Explore the central idea, then test it in the visual laboratory.'));
 if(overview){
   const use=E('p','ml-glance-use');use.append(E('strong','','Where it is used: '),document.createTextNode(overview.uses));primary.append(use)
 }
 if(overview?.examples?.length){
   const examples=E('p','ml-glance-examples');
   for(const [id,label] of overview.examples){
     const a=E('a','',label);a.href='#'+id;examples.append(a)
   }
   if(overview.tutorial){
     const pdf=E('a','','Illustrated tutorial (PDF)');pdf.href=overview.tutorial;examples.append(pdf)
   }
   primary.append(examples);
   const guide=q('template#ml-tutorial-guide');
   if(guide)primary.append(guide.content.cloneNode(true))
 }
 overviewBox.append(primary);
 const originalMotivation=E('details','ml-glance-optional');originalMotivation.id='ml-glance-motivation';
 originalMotivation.append(E('summary','','Opening motivation and examples'));
 const motivationBody=E('div','ml-glance-optional-body');originalMotivation.append(motivationBody);
 const optionalBackground=[...intro.children].filter(n=>n.id==='ml-helpful-background');
 for(const n of [...intro.children])if(!optionalBackground.includes(n))motivationBody.append(n);
 const visualWrap=E('div','ml-glance-visual');visualWrap.id='ml-summary-fold';
 for(const n of [...visual.children])visualWrap.append(n);
 overviewBox.append(visualWrap);
 // The three-part anatomy uses "Learns / uses", not "learns" alone: some labs
 // evaluate models, execute symbolic rules, or retain examples without fitting parameters.
 if(overview){
   const anatomy=E('section','ml-glance-anatomy');anatomy.append(E('h3','','Model / method anatomy'));
   const grid=E('dl','ml-glance-anatomy-grid');
   const names=['Input','Learns / uses','Output'];
   overview.anatomy.forEach((v,i)=>{const c=E('div','ml-glance-anatomy-cell');c.dataset.kind=['input','method','output'][i];c.append(E('dt','',names[i]),E('dd','',v));grid.append(c)});
   anatomy.append(grid);overviewBox.append(anatomy);
   const outcomes=E('section','ml-glance-outcomes');outcomes.append(E('h3','','By the end, you should be able to'));
   const list=E('ul','ml-glance-outcome-list');
   overview.outcomes.forEach(v=>list.append(E('li','',v)));outcomes.append(list);overviewBox.append(outcomes);
   const mastery=E('section','ml-glance-mastery');
   mastery.append(E('small','','MASTERY CHECKPOINT'),E('h3','',overview.question));
   const answer=E('details','ml-glance-answer');answer.append(E('summary','','Reveal the reasoning'),E('p','',overview.answer));mastery.append(answer);overviewBox.append(mastery);
 }
 const optional=E('div','ml-glance-extras');
 function detail(title,body,id){const d=E('details','ml-glance-optional');if(id)d.id=id;d.append(E('summary','',title),body);optional.append(d);return d}
 if(motivationBody.children.length)optional.append(originalMotivation);
 for(const n of optionalBackground)optional.append(n);
 if(overview){
   const vocab=E('dl','ml-glance-vocabulary ml-glance-optional-body');
   overview.vocab.forEach(([term,definition])=>{const row=E('div','');row.append(E('dt','',term),E('dd','',definition));vocab.append(row)});
   detail('Essential vocabulary',vocab,'ml-glance-vocabulary');
   const related=E('div','ml-glance-connections ml-glance-optional-body');
   const special={'python-foundations':'Python foundations','linear-algebra':'Linear algebra','probability':'Probability','calculus-odes':'Calculus & ODEs','statistics-inference':'Statistics & inference','mathematical-optimisation':'Mathematical optimisation','information-theory':'Information theory','discrete-mathematics':'Discrete mathematics'};
   function labelFor(slug){
     const a=qa('#ml-sidebar a[href]').find(a=>a.getAttribute('href')===slug+'.html');
     return a?.textContent?.trim()||special[slug]||slug.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ')
   }
   for(const [label,items] of [['Builds on',overview.builds],['Prepares you for',overview.next]]){
     const column=E('div','');column.append(E('h4','',label));const ul=E('ul','ml-glance-links');
     items.forEach(slug=>{const li=E('li',''),a=E('a','',labelFor(slug));a.href=slug+'.html';li.append(a);ul.append(li)});
     if(!items.length)column.append(E('p','','Use this capstone to revisit earlier laboratories and compare methods.'));else column.append(ul);
     related.append(column)
   }
   detail('Conceptual connections',related,'ml-glance-connections');
 }
 const depths=E('dl','ml-glance-depths ml-glance-optional-body');
 for(const [name,description] of [
 ['Conceptual','Start with this overview, then explore experiments and the knowledge check.'],
 ['Mathematical','Add derivations, symbol guides and worked examples in Mathematics.'],
 ['Computational','Reproduce and extend the experiments in Python & Colab.']
 ]){const row=E('div','');row.append(E('dt','',name),E('dd','',description));depths.append(row)}
 detail('Suggested learning depth',depths,'ml-glance-depth');
 overviewBox.append(optional);
 const begin=E('button','ml-glance-begin','Begin experimenting →');begin.type='button';
 begin.onclick=()=>select(unitGroups[1][0],{navigate:true,scroll:true});overviewBox.append(begin);
 intro.append(overviewBox);
 // Retain the existing public fragment #ml-opening-fold. #ml-summary-fold now points
 // into the merged page, and #summary-figure is unchanged.
 folds[1].remove();folds.splice(1,1);panels.splice(1,1);groups.splice(1,1);
 groups[0]=['ml-opening-fold','Lab at a glance','Intuition, visual overview, outcomes and model anatomy.'];
 const firstTitle=q('.ml-six-title',folds[0]),firstDescription=q('.ml-six-description',folds[0]);
 firstTitle.textContent=groups[0][1];firstDescription.textContent=groups[0][2];
 folds.forEach((f,i)=>{f.dataset.labSection=String(i+1);q('.ml-six-number',f).textContent=String(i+1).padStart(2,'0')});
 // One adaptive sidebar, one visible learning activity. Original DOM nodes and bound handlers
 // remain mounted; navigation never clones a control, rebuilds a quiz or reloads a notebook.
 body.classList.add('ml-six-layout','ml-path-mode');
 toolbar.remove();
 const labels=groups.map(g=>g[1]),sidebar=q('#ml-sidebar'),course=q('.ml-sidebar-content',sidebar||document);
 const unitGroups=groups.map(()=>[]),allUnits=[],registered=new Set(),rootMap=new Map();
 const headingOf=node=>{
   const h=node.matches('details')?q(':scope > summary',node):q(':scope > h2,:scope > h3,:scope > .dr-group-title',node)||q('h2,h3',node);
   return h?.textContent?.trim().replace(/\s+/g,' ')||'';
 };
 function ensureId(node,g,n){
   if(node.id)return node.id;
   const prefix='ml-activity-'+(g===0?1:g+2)+'-';let id=prefix+n,k=1;while(document.getElementById(id)&&document.getElementById(id)!==node)id=prefix+n+'-'+(++k);node.id=id;return id
 }
 function register(g,root,node,label,whole=false){
   if(registered.has(node))return;
   const n=unitGroups[g].length+1,id=ensureId(node,g,n);
   const unit={g,root,node,id,theme:root.dataset.pathTheme,label:label||headingOf(node)||labels[g],whole,number:n};
   registered.add(node);unitGroups[g].push(unit);allUnits.push(unit);rootMap.set(node,unit);
 }
 // Split independent nested labs, not shared control/plot pairs. The parent introduction,
 // context, and controls outside the selected sub-lab stay visible.
 const nestedSelector=[
 '.ml-neural-experiment','.mla-lab','.r-lab','.intel-core-activity','.intel-activity',
 '.dr-group > section[id]','.dr-group > details','.mlx-extensions > section[id]',
 '#ml-public.ml-chapter-support > section[id]','#experiments > section[id]',
 '#intel-further > details[id]','#intel-further > section[id]'
 ].join(',');
 const helpers='.ml-six-chapter-index,.ml-chapter-guide,.ml-activities,nav,.ml-six-svm-resume';
 for(let g=0;g<panels.length;g++){
   const panel=panels[g],roots=[...panel.children];
   if(g===0||g===3){
     register(g,panel,panel,labels[g],true);continue;
   }
   for(const root of roots){
     if(root.matches(helpers))continue;
     // Explicit activities may contain supporting experiments with their own deep links.
     if(g===1&&root.dataset.pathTheme){
       for(const node of qa(':scope > [data-path-label]',root))register(g,root,node,node.dataset.pathLabel);
       continue;
     }
     // Keep a quiz form intact. A legacy SVM lesson is independently routed by its own script.
     const nested=g===1&&!root.matches('.lesson')?qa(nestedSelector,root).filter(n=>headingOf(n)):g===2&&root.matches('.dr-group')?qa(':scope > section[id],:scope > details',root).filter(n=>headingOf(n)):[];
     const independent=nested.filter(n=>!nested.some(p=>p!==n&&p.contains(n)));
     if(independent.length>=2){
       for(const n of independent)register(g,root,n,headingOf(n));
     }else{
       const name=headingOf(root);
       if(name||root.id)register(g,root,root,name||labels[g]);
     }
   }
   if(!unitGroups[g].length)register(g,panel,panel,labels[g],true);
 }
 unitGroups.forEach((units,g)=>units.forEach((u,i)=>u.number=i+1));
 allUnits.splice(0,allUnits.length,...unitGroups.flat());

 const local=E('div','ml-path-local');local.id='ml-path-local';local.setAttribute('aria-label','Laboratory activity navigation');
 const mode=E('div','ml-path-switch'),labMode=E('button','ml-path-switch-button','This lab'),courseMode=E('button','ml-path-switch-button','All laboratories');
 labMode.type=courseMode.type='button';mode.append(labMode,courseMode);
 const sideMenu=q('.ml-sidebar-menu',sidebar||document);
 if(course&&sideMenu){sideMenu.insertBefore(mode,course);course.after(local)}
 const back=E('a','ml-path-back','← Curriculum overview');back.href='index.html'+(q('.ml-sidebar-part.is-current',sidebar||document)?.dataset.part?'#'+q('.ml-sidebar-part.is-current',sidebar||document).dataset.part:'');
 local.append(back,E('div','ml-path-local-kicker','CURRENT LABORATORY'),E('div','ml-path-lab-title',title));

 const nav=E('nav','ml-path-nav');nav.setAttribute('aria-label','Five learning sections');local.append(nav);
 const navRows=[],navItems=new Map(),themes=new Map();
 function showTheme(root){
   for(const [key,{toggle,items}] of themes){
     toggle.setAttribute('aria-expanded',String(root===key));
     items.hidden=root!==key;
   }
 }
 function button(cls,text){const b=E('button',cls,text);b.type='button';return b}
 const storage='mltools.path.v1.'+page;
 let saved={};try{saved=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch(_){}
 const validIds=new Set(allUnits.map(u=>u.id));
 const previousCompleted=Array.isArray(saved.completed)?saved.completed.filter(x=>typeof x==='string'):[];
 // Reorganised topics can keep a former activity as a nested example.
 if(page==='dimensionality-reduction'){
   const replacements={'height-ica':'dr-ica','dr-mds':'height-mds','dr-statistical':'dr-ica',
     'advanced-methods':'mlx-lda','dr-learned':'dr-neural','applied-practice':'ml-public',
     'ml-activity-3-12':'ml-limitations'};
   const migrate=id=>Object.hasOwn(replacements,id)?replacements[id]:id;
   saved.last=migrate(saved.last);
   previousCompleted.forEach((id,i)=>{previousCompleted[i]=migrate(id)});
 }
 const completed=new Set(previousCompleted.filter(x=>validIds.has(x)));
 const firstUnitId=unitGroups[0][0].id;
 if(saved.layout!==5&&!(previousCompleted.includes(firstUnitId)&&previousCompleted.includes('ml-activity-2-1')))completed.delete(firstUnitId);
 if(saved.last==='ml-activity-2-1'||saved.last==='ml-learning-roadmap'||saved.last==='ml-chapter-index')saved.last=firstUnitId;
 let syncStudy=null,selected=null,reading=false,renderingHash=false,redrawFrame=0;
 function persist(){try{localStorage.setItem(storage,JSON.stringify({layout:5,last:selected?.id,completed:[...completed]}))}catch(_){}}
 function modeTo(which,remember=false){
   if(!course||!sidebar)return;
   const continuity=window.MLToolsSidebarContinuity;
   if(remember)continuity?.save();
   const isLab=which==='lab';
   sidebar.classList.toggle('ml-path-sidebar-lab',isLab);body.classList.toggle('ml-path-course-mode',!isLab);
   course.hidden=isLab;local.hidden=!isLab;
   labMode.setAttribute('aria-pressed',String(isLab));courseMode.setAttribute('aria-pressed',String(!isLab));
   const summary=q('.ml-sidebar-menu > summary',sidebar);if(summary)summary.textContent=isLab?'Laboratory navigation':'Course navigation';
   if(remember)continuity?.setMode(which);
   if(isLab)sidebar.scrollTop=0;else continuity?.restore();
 }
 labMode.onclick=()=>modeTo('lab',true);courseMode.onclick=()=>modeTo('course',true);modeTo(window.MLToolsSidebarContinuity?.mode||'lab');
 // A single activity is a direct destination, not an expandable group.
 for(let g=0;g<groups.length;g++){
   const row=E('div','ml-path-nav-group'),top=button('ml-path-group',''),units=unitGroups[g],single=units.length===1;
   top.dataset.group=String(g);
   top.append(E('span','ml-path-num',String(g+1).padStart(2,'0')),E('span','ml-path-group-label',labels[g]));
   top.onclick=()=>select(units[0],{navigate:true,scroll:true});
   if(single){
     top.classList.add('ml-path-leaf');top.dataset.unit=units[0].id;
     const tick=E('span','ml-path-leaf-check','✓');tick.setAttribute('aria-hidden','true');top.append(tick);
     navItems.set(units[0],top);
     row.append(top);nav.append(row);navRows.push({top,list:null});
     continue;
   }
   top.setAttribute('aria-expanded','false');top.append(E('span','ml-path-arrow',''));
   const list=E('div','ml-path-subnav');list.hidden=true;list.id='ml-path-subnav-'+g;top.setAttribute('aria-controls',list.id);
   for(const u of units){
     if(u.theme&&!themes.has(u.root)){
       const toggle=button('ml-path-theme',u.theme),items=E('div','ml-path-topic-items');
       items.id='ml-items-'+u.root.id;items.hidden=true;
       toggle.setAttribute('aria-controls',items.id);toggle.setAttribute('aria-expanded','false');
       toggle.onclick=()=>showTheme(items.hidden?u.root:null);
       themes.set(u.root,{toggle,items});list.append(toggle,items);
     }
     const b=button('ml-path-item','');b.dataset.unit=u.id;
     const check=E('span','ml-path-dot','');check.setAttribute('aria-hidden','true');
     b.append(check,E('span','ml-path-item-label',(g+1)+'.'+u.number+' '+u.label));b.onclick=()=>select(u,{navigate:true,scroll:true});(themes.get(u.root)?.items||list).append(b);navItems.set(u,b);
   }
   row.append(top,list);nav.append(row);navRows.push({top,list})
 }
 const progress=E('div','ml-path-progress');const progressLabel=E('p','ml-path-progress-label','');
 const bar=document.createElement('progress');bar.max=allUnits.length;bar.value=0;bar.setAttribute('aria-label','Activities marked complete');
 progress.append(E('small','','LEARNING PROGRESS'),bar,progressLabel);local.append(progress);
 // Sticky selector is available whenever a permanent sidebar is not available. Native optgroups
 // provide an accessible, scrollable list of the individual experiments and chapters on phones.
 const strip=E('div','ml-path-strip');strip.id='ml-path-strip';
 const stripRow=E('div','ml-path-strip-row'),where=E('div','ml-path-where');
 const groupLabel=E('span','ml-path-current-group'),activityLabel=E('span','ml-path-current-activity');
 where.append(groupLabel,activityLabel);
 const chooserWrap=E('div','ml-path-chooser'),label=E('label','ml-path-select-label','Go to activity'),chooser=E('select','ml-path-select');chooser.id='ml-path-select';label.htmlFor=chooser.id;
 for(let g=0;g<groups.length;g++){
   const units=unitGroups[g],heading=String(g+1).padStart(2,'0')+' · '+labels[g];
   if(units.length===1){const opt=E('option','',heading);opt.value=units[0].id;chooser.append(opt);continue}
   let optgroup;
   for(const u of units){
     const name=u.theme?String(g+1).padStart(2,'0')+' · '+u.theme:heading;
     if(!optgroup||name!==optgroup.label){
       optgroup=document.createElement('optgroup');optgroup.label=name;chooser.append(optgroup);
     }
     const opt=E('option','',(g+1)+'.'+u.number+' '+u.label);opt.value=u.id;optgroup.append(opt);
   }
 }
 chooserWrap.append(label,chooser);
 const readButton=button('ml-path-button ml-path-reading','Reading mode'),readHint=E('span','ml-path-reading-hint','');
 readButton.setAttribute('aria-pressed','false');
 const tools=E('div','ml-path-strip-tools');tools.append(readButton);stripRow.append(where,chooserWrap,tools);strip.append(stripRow,readHint);
 const marker=E('div','ml-path-location');marker.id='ml-path-location';marker.setAttribute('aria-live','polite');
 const controls=E('div','ml-path-controls');const prev=button('ml-path-button ml-path-prev','← Previous'),done=button('ml-path-button ml-path-complete','Mark complete'),next=button('ml-path-button ml-path-next','Next →');
 done.setAttribute('aria-pressed','false');controls.append(prev,done,next);
 hub.before(strip);hub.before(marker);hub.after(controls);
 // Contain wide tables and display equations without altering their semantics or scientific content.
 // Existing dedicated scroll areas are retained. Do not wrap MathML's internal tables.
 for(const element of qa('table,math[display="block"]',hub)){
   if(element.closest('table table')||element.closest('.ml-responsive-scroll'))continue;
   const parent=element.parentElement;if(!parent)continue;
   if(parent.matches('.scroll,.cap-scroll,.ml-table-scroll,.ml-summary-svg-wrap,.mlx-table-scroll,.pv-table-scroll,.math-eq,.eq,.equation,.formula,.ml-typeset,.pv-formula,.cl-formula,.bl-formula,.el-formula,.dr-formula,.ml-key-equation,.mini-eq,.math'))continue;
   if(['auto','scroll'].includes(getComputedStyle(parent).overflowX))continue;
   const wrap=E('div','ml-responsive-scroll');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',element.tagName.toLowerCase()==='table'?'Scrollable data table':'Scrollable equation');element.before(wrap);wrap.append(element);
 }
 // The sticky selector has different heights on phones, landscape and large text.
 function measureStrip(){document.body.style.setProperty('--ml-sticky-offset',Math.ceil(strip.getBoundingClientRect().height+12)+'px')}
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(measureStrip);observer.observe(strip)}
 measureStrip();
 for(const wrap of qa('.ml-summary-svg-wrap',hub)){wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Scrollable scientific diagram')}if(supplement.children.length)controls.after(supplement);if(nextCourse?.classList.contains('ml-concept-bridge'))(supplement.isConnected?supplement:controls).after(nextCourse);
 const allRoots=panels.map(p=>[...p.children]);
 const nestedNodes=allUnits.filter(u=>!u.whole&&u.node!==u.root);
 function clearMasks(){for(const roots of allRoots)for(const r of roots)r.classList.remove('ml-path-hidden');for(const u of nestedNodes)u.node.classList.remove('ml-path-hidden')}
 function redraw(){
   cancelAnimationFrame(redrawFrame);redrawFrame=requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 }
 function update(){
   const count=allUnits.filter(u=>completed.has(u.id)).length,groupsDone=unitGroups.filter(a=>a.every(u=>completed.has(u.id))).length;
   bar.value=count;progressLabel.textContent=groupsDone+' of '+groups.length+' sections complete · '+count+'/'+allUnits.length+' activities';

   for(let i=0;i<navRows.length;i++){
     const active=selected?.g===i&&!reading,row=navRows[i];row.top.classList.toggle('is-current',active);if(row.list){row.top.setAttribute('aria-expanded',String(active));row.list.hidden=!active;}
   }
   for(const [u,b] of navItems){const active=u===selected&&!reading,complete=completed.has(u.id);b.classList.toggle('is-current',active);b.classList.toggle('is-complete',complete);if(active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');if(b.classList.contains('ml-path-leaf'))b.setAttribute('aria-label',String(u.g+1).padStart(2,'0')+' '+labels[u.g]+(complete?', completed':''));}
   if(!selected)return;
   const i=allUnits.indexOf(selected),many=unitGroups[selected.g].length>1;
   chooser.value=selected.id;groupLabel.textContent=String(selected.g+1).padStart(2,'0')+' · '+labels[selected.g];
   if(selected.theme)groupLabel.textContent=String(selected.g+1).padStart(2,'0')+' · '+selected.theme;
   activityLabel.textContent=many?selected.label: title;
   marker.textContent=reading?'Reading mode · all five sections':labels[selected.g]+(many?' / '+selected.number+' of '+unitGroups[selected.g].length+' · '+selected.label:'')+' · '+groupsDone+'/'+groups.length+' sections complete';
   readButton.textContent=reading?'Focused mode':'Reading mode';readButton.setAttribute('aria-pressed',String(reading));
   readHint.textContent=reading?'All sections are visible for revision. Routed legacy activities keep their original controls.':'';
   prev.disabled=i<=0||reading;next.disabled=i>=allUnits.length-1||reading;
   done.disabled=reading;done.textContent=completed.has(selected.id)?'Completed ✓':'Mark complete';done.setAttribute('aria-pressed',String(completed.has(selected.id)));
   controls.hidden=reading;syncStudy?.();
   if(nextCourse?.classList.contains('ml-concept-bridge'))nextCourse.hidden=!(reading||selected.g===groups.length-1);
 }
 function mask(){
   clearMasks();
   for(let g=0;g<folds.length;g++){folds[g].open=true;folds[g].classList.toggle('ml-path-active',g===selected?.g)}
   if(themes.size){
     showTheme(reading?null:selected?.root);
     document.dispatchEvent(new CustomEvent('mltools:activity',{detail:{node:reading?null:selected?.node}}));
   }
   if(reading||!selected)return;
   if(!selected.whole){
     for(const r of allRoots[selected.g])if(r!==selected.root)r.classList.add('ml-path-hidden');
     for(const u of nestedNodes)if(u.root===selected.root&&u!==selected)u.node.classList.add('ml-path-hidden');
   }
   openAncestors(selected.node);
 }
 // Keep SVM's pre-existing routed lesson controller in charge of the lesson's hidden state.
 // It also redraws when given the actual lesson hash. The native quiz's state is untouched.
 function routeSVM(u){
   if(page!=='svm'||!u.node.matches('.lesson'))return;
   if(location.hash!=='#'+u.id)return;
   renderingHash=true;window.dispatchEvent(new HashChangeEvent('hashchange'));renderingHash=false;
 }
 let activityFade=null;
 function select(u,opts={}){
   if(!u)return;
   const changed=selected!==u||reading;
   reading=false;selected=u;body.classList.remove('ml-path-reading-mode');body.classList.add('ml-path-mode');
   if(opts.navigate){if(location.hash!=='#'+u.id){try{window.history.pushState(null,'','#'+encodeURIComponent(u.id))}catch(_){location.hash=encodeURIComponent(u.id)}}}
   mask();if(opts.navigate||opts.route)routeSVM(u);update();persist();redraw();
   activityFade?.cancel();activityFade=null;
   if(changed&&opts.navigate&&u.node.animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
     activityFade=u.node.animate([{opacity:.65},{opacity:1}],{duration:120,easing:'ease-out'});
   }
   if(opts.scroll&&body.classList.contains('ml-sidebar-mobile-open'))q('.ml-sidebar-toggle')?.click();
   if(opts.scroll)requestAnimationFrame(()=>{marker.scrollIntoView({block:'start',behavior:'auto'});const h=headingOf(u.node)?q('h2,h3',u.node):null;if(h){h.tabIndex=-1;h.focus({preventScroll:true})}});
 }
 function setReading(on){
   activityFade?.cancel();activityFade=null;
   reading=Boolean(on);body.classList.toggle('ml-path-reading-mode',on);body.classList.toggle('ml-path-mode',!on);mask();update();redraw()
 }
 readButton.onclick=()=>setReading(!reading);chooser.onchange=()=>select(allUnits.find(u=>u.id===chooser.value),{navigate:true,scroll:true});
 prev.onclick=()=>select(allUnits[allUnits.indexOf(selected)-1],{navigate:true,scroll:true});
 next.onclick=()=>select(allUnits[allUnits.indexOf(selected)+1],{navigate:true,scroll:true});
 done.onclick=()=>{if(completed.has(selected.id))completed.delete(selected.id);else completed.add(selected.id);persist();update()};
 // Existing links (including intra-lesson anchors and chapter-guide buttons) reveal the unit
 // containing their destination before native or legacy scroll/route handlers run.
 function byTarget(target){
   if(!target)return null;
   let best=null;
   for(const u of allUnits){if(u.node===target||u.node.contains(target)){if(!best||best.node.contains(u.node))best=u}}
   if(best)return best;
   const f=target.closest?.('.ml-six-fold'),g=folds.indexOf(f);
   if(g>=0){return unitGroups[g].find(u=>u.root===target||u.root.contains(target)||target.contains(u.node))||unitGroups[g][0]}
   return null
 }
 function targetFor(id){try{const key=decodeURIComponent(id);const aliases={'ml-chapter-index':'ml-lab-at-a-glance','ml-learning-roadmap':'ml-lab-at-a-glance','ml-activity-2-1':'ml-summary-fold'};return document.getElementById(aliases[key]||key)}catch(_){return null}}
 function reveal(id,scroll=false){
   if(!id)return;
   if(page==='svm'&&id==='town')id='lift';
   const target=targetFor(id);if(!target)return;
   const u=byTarget(target);
   if(u&&!reading)select(u,{navigate:false,route:false,scroll:false});
   openAncestors(target);
   if(scroll)requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'auto'}));
 }
 document.addEventListener('click',ev=>{
   const a=ev.target.closest?.('[data-ml-jump],[data-mlx-jump],[data-intel-open],a[href^="#"]');
   if(!a)return;
   if(a.matches('.skip')&&page==='dimensionality-reduction'){ev.preventDefault();select(unitGroups[1][0],{navigate:true,scroll:true});return}
   const id=a.dataset.mlJump||a.dataset.mlxJump||a.dataset.intelOpen||a.getAttribute('href')?.slice(1);if(id)reveal(id,false);
 },true);
 window.addEventListener('hashchange',()=>{if(!renderingHash)reveal(location.hash.slice(1),true)});
 window.addEventListener('popstate',()=>{if(!renderingHash){if(location.hash)reveal(location.hash.slice(1),false);else if(!reading)select(unitGroups[0][0],{})}});
 for(const b of qa('.ml-opening-jump',intro))b.onclick=()=>select(unitGroups[1][0],{navigate:true,scroll:true});
 // Expose a simple reading-mode toggle for print, accessibility and automated regression tests.
 window.MLToolsLabPath={setReading,select:id=>{const u=allUnits.find(x=>x.id===id);if(u)select(u,{navigate:true,scroll:false})},units:allUnits.map(u=>({id:u.id,group:u.g,label:u.label}))};
 // The previous "Contents" control opened a duplicate floating navigation tree. The adaptive
 // sidebar and sticky selector replace it; search and focus mode remain unchanged.
 const duplicate=q('#ml-local-contents');if(duplicate)duplicate.hidden=true;
 const duplicateToggle=q('#ml-workspace-tools [aria-controls="ml-local-contents"]');if(duplicateToggle)duplicateToggle.hidden=true;
 const hash=location.hash.slice(1),initial=byTarget(targetFor(page==='svm'&&hash==='town'?'lift':hash))||allUnits.find(u=>u.id===saved.last)||unitGroups[0][0];
 select(initial,{navigate:false,scroll:false,route:true});if(hash)reveal(hash,true);
 // Preserve the original workspace when optional study tools are unavailable.
 function connectStudy(){
   if(!window.MLToolsStudy||syncStudy)return;
   syncStudy=window.MLToolsStudy({page,units:allUnits,select,current:()=>selected,reading:()=>reading,marker,controls,next,prev,done,navItems,update});
 }
 if(window.MLToolsStudy)connectStudy();
 else window.addEventListener('ml-study-ready',connectStudy,{once:true});
 // Resume a saved SVM activity with its own router. Do not change model parameters.
 if(!hash&&page==='svm'&&initial.node.matches('.lesson')){window.history.replaceState(null,'','#'+initial.id);routeSVM(initial)}

}
if(document.readyState==='complete')setup();else document.addEventListener('DOMContentLoaded',setup,{once:true});
})();
