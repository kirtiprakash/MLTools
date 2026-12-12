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
const published=new Set(["intelligence","data-splitting","knn","linear-regression","logistic-regression","bayesian-learning","classification-evaluation","regularisation","decision-trees","ensemble-learning","svm","gaussian-processes","clustering","probabilistic-clustering","dimensionality-reduction","anomaly-detection","graph-learning","probabilistic-graphical-models","probabilistic-networks","hidden-markov-models","time-series","causal-inference","neural-networks","convolutional-learning","neural-sequences","transformers","representation-learning","knowledge-graphs","generative-models","foundation-models","knowledge-grounded-ai","optimisation","reinforcement-learning","data-ethics-privacy","model-comparison"]);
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
 const notebooks=new Map();
 for(const a of qa('a[href*=".ipynb"]')){
   const href=a.getAttribute('href');
   const match=href.match(/(?:^|\/)([^/?#]+\.ipynb)(?:[?#].*)?$/);
   if(!match)continue;
   const relative=href.match(/github\/kirtiprakash\/MLTools\/blob\/main\/([^?#]+\.ipynb)/)?.[1]||(!/^[a-z]+:/i.test(href)?href.replace(/^\.\//,'').split(/[?#]/)[0]:null);
   if(relative&&/^(?:notebooks\/)?[A-Za-z0-9_.-]+\.ipynb$/.test(relative))notebooks.set(relative,relative);
 }
 const groups=[
 ['ml-opening-fold','Opening intro','What you will learn and why it matters.'],
 ['ml-summary-fold','Summary figure','The key idea in one visual overview.'],
 ['ml-interactive-fold','Interactive visual laboratory','Predict, change a control, observe and explain.'],
 ['ml-chapter-fold','Chapter guide / equations','The learning sequence, mathematical reasoning and further reading.'],
 ['ml-colab-fold','Colab','Reproduce the examples with Python, or download a notebook.'],
 ['ml-quiz-fold','Quiz','Check understanding, receive feedback and try again.']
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
 const pythonIds=new Set(['python','ml-python','colab-practical','logistic-python','reproducible']);
 const reviewIds=new Set(['quiz','questions','practice','challenge','knowledge-check','ml-check']);
 const specificInteractive=new Set(['visual-laboratory','introductory-experiment','applied-practice','advanced-methods','ml-public','experiments','public-data','comparison','preprocessing','playground','cross-validation','leakage','lab','intel-further']);
 const quizBlocks=[];
 function classify(e){
   if(e===originalIntro||e===originalSummary||e.parentElement===intro||e.parentElement===visual)return;
   if(e.matches('script,style,noscript,.ml-workspace-breadcrumb,.ml-workspace-next,.ml-svm-guide,.ml-activities,.ml-chapter-guide,nav,.ml-svm-kicker'))return;
   if(e.matches('.ml-chapter-support')&&!e.id){for(const child of [...e.children])classify(child);if(!e.children.length)e.remove();return}
   if(e.id==='optional-python'){colab.append(e);return}
   if(e===quizSection||(quizSection&&e.contains(quizSection))||reviewIds.has(e.id)&&!((page==='svm'&&e.id==='challenge'))){
     // A large mixed container is not a quiz; only lift the actual assessment subsection.
     if(quizSection&&e.contains(quizSection)&&e!==quizSection&&!e.matches('.intel-revision')&&e.children.length>1){
       if(quizSection&&!assessment.contains(quizSection))assessment.append(quizSection);
       if(!e.textContent.trim()&&!e.querySelector('input,button,svg,canvas')){e.remove();return}
     }else{quizBlocks.push(e);return}
   }
   if(pythonIds.has(e.id)){colab.append(e);return}
   if(e.id==='next'||e.matches('.intel-next')){chapter.append(e);return}
   if(specificInteractive.has(e.id)||e.matches('.lesson,.activity,.ml-advanced-lab,.mla,.mlx-extensions,.dr-group:not(#dr-foundations)')||e.querySelector('input[type="range"],canvas,select,button:not([data-ml-jump]):not(.ml-opening-jump),[data-advanced-lab],[data-applied],iframe')){
     interactive.append(e);return;
   }
   if(e.matches('.pv-chapter')||chapterIds.has(e.id)||/^chapter-/.test(e.id)){chapter.append(e);return}
   const heading=q('h2',e)?.textContent?.trim();
   if((e.id==='intuition'||e.id==='start'||e.id==='linear'||heading==='Start here')&&!e.querySelector('input,button,canvas,svg,select')){intro.append(e);return}
   chapter.append(e);
 }
 for(const e of sources)classify(e);
 // Intelligence's optional notebook was inside a mixed block; move that existing details only.
 const intelPython=q('#optional-python');if(intelPython&&!colab.contains(intelPython))colab.append(intelPython);
 for(const id of pythonIds){const e=document.getElementById(id);if(e&&!colab.contains(e)&&(!quizSection||!e.contains(quizSection)))colab.append(e)}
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
 // Provide one clear resource shelf for the actual notebooks; existing full Python sections are retained.
 if(notebooks.size){
   const shelf=E('section','ml-six-notebooks');shelf.append(E('h2','','Open or download a notebook'),E('p','','In Colab, run the cells in order. If Colab is unavailable, download the notebook and use Jupyter locally.'));
   const ul=E('ul','ml-six-notebook-list');
   for(const file of notebooks.keys()){
     const li=E('li','');const name=E('span','',file.split('/').pop().replace(/\.ipynb$/,'').replace(/-/g,' '));
     const links=E('span','ml-six-notebook-links');const a=E('a','','Open in Colab ↗');a.href='https://colab.research.google.com/github/kirtiprakash/MLTools/blob/main/'+file;
     const b=E('a','','Download .ipynb');b.href=file;b.download='';links.append(a,b);li.append(name,links);ul.append(li)
   }shelf.append(ul);colab.prepend(shelf)
 }
 // Build a cross-section guide from original headings. Do not copy derivations or interactive controls.
 const links=E('section','ml-six-chapter-index');links.append(E('h2','','Chapter sequence'),E('p','','Read in order or jump directly to a topic. Equations and worked examples tied to an experiment remain beside it.'));
 const list=E('div','ml-six-chapter-links'),seen=new Set();
 for(const s of qa('section[id],.dr-group[id]',hub)){
   if(s.matches('#ml-visual-opening,#summary-figure,#next,#reading,#colab-practical,#ml-check,#knowledge-check,#quiz,#ml-python,#python,#logistic-python,#reproducible,#optional-python')||colab.contains(s)||assessment.contains(s)||visual.contains(s)||intro.contains(s)||s.hidden&&page!=='svm')continue;
   if(seen.has(s.id))continue;const h=q('h2',s)||q('h3',s);if(!h)continue;seen.add(s.id);
   const a=E('a','',h.textContent.trim());a.href='#'+s.id;list.append(a)
 }links.append(list);chapter.prepend(links);
 // Original navigator contains no other course content after the move.
 if(oldShell)oldShell.remove();
 // Generated older opening button previously assumed the next direct sibling was an experiment.
 for(const b of qa('.ml-opening-jump',intro)){b.onclick=()=>{folds[2].open=true;folds[2].scrollIntoView({block:'start'});folds[2].querySelector('summary').focus({preventScroll:true})}}
 body.classList.add('ml-six-layout');
 function redraw(){requestAnimationFrame(()=>{window.dispatchEvent(new Event('resize'))})}
 const sync=()=>{expand.disabled=folds.every(f=>f.open);collapse.disabled=folds.every(f=>!f.open)};
 for(const f of folds){
   f.open=false;
   f.addEventListener('toggle',()=>{sync();if(f.open)redraw()})
 }
 expand.onclick=()=>{folds.forEach(f=>f.open=true);sync();redraw()};
 collapse.onclick=()=>{folds.forEach(f=>f.open=false);sync();hub.scrollIntoView({block:'start'})};
 sync();
 // Hash navigation and existing chapter buttons open *all* ancestors, including nested optional sections.
 function reveal(id,scroll=false){
   if(!id)return;let target;try{target=document.getElementById(decodeURIComponent(id))}catch(_){return}
   if(!target)return;openAncestors(target);redraw();
   if(scroll)requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'auto'}));
 }
 document.addEventListener('click',ev=>{
   const a=ev.target.closest?.('[data-ml-jump],[data-mlx-jump],[data-intel-open],a[href^="#"]');
   if(!a)return;const id=a.dataset.mlJump||a.dataset.mlxJump||a.dataset.intelOpen||a.getAttribute('href')?.slice(1);
   if(id)reveal(id,false);
 },true);
 window.addEventListener('hashchange',()=>reveal(location.hash.slice(1),true));
 if(location.hash)reveal(location.hash.slice(1),true);
}
if(document.readyState==='complete')setup();else document.addEventListener('DOMContentLoaded',setup,{once:true});
})();
