/* Optional, device-local learning tools for the existing MLTools workspace. */
(()=>{
'use strict';
const $=(sel,root=document)=>root.querySelector(sel);
const all=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
function el(tag,text,cls){
 const n=document.createElement(tag);
 if(text!=null)n.textContent=text;
 if(cls)n.className=cls;
 return n;
}
function button(text,fn,cls=''){
 const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;
}
function link(text,url,cls=''){
 const a=el('a',text,cls);a.href=url;return a;
}
function row(...nodes){
 const box=el('div',null,'learn-row');box.append(...nodes);return box;
}
function choice(label,entries){
 const select=el('select');select.setAttribute('aria-label',label);
 for(const [value,text] of entries)select.add(new Option(text,value));
 return select;
}
// Each row specifies level, suggested prior labs, guided activities, first prediction,
// number of experiment activities and total workspace activities.
const courses={
 "intelligence":["Beginner", [], ["automation", "feature-workflow", "rules", "generalisation", "shortcut-lab"], "At which temperature will the two fans disagree?", 19, 25],
 "data-splitting":["Beginner", ["intelligence"], ["preprocessing", "playground", "leakage"], "What might change if you fill missing values before splitting the data?", 6, 12],
 "knn":["Beginner", ["data-splitting"], ["lab", "ml-public", "applied-practice"], "Will the prediction change if you increase the number of neighbours?", 3, 10],
 "linear-regression":["Beginner", ["data-splitting"], ["experiment", "housing", "validation"], "Which points will move further from the line if you increase the slope?", 7, 15],
 "logistic-regression":["Beginner", ["linear-regression"], ["linear", "threshold", "boundary", "loss", "train"], "What will happen to the chance of passing as the input increases?", 14, 20],
 "bayesian-learning":["Intermediate", ["data-splitting"], ["intuition", "experiments", "prediction"], "What happens to the estimated chance of heads as you add more tosses?", 9, 17],
 "classification-evaluation":["Beginner", ["logistic-regression"], ["inbox", "threshold-simulator", "curves", "decision-cost"], "Will a stricter spam filter miss more unwanted messages or catch more genuine ones?", 16, 23],
 "regularisation":["Intermediate", ["linear-regression"], ["lab", "cv", "ml-public"], "How will a stronger penalty change the gap between training and validation errors?", 5, 13],
 "decision-trees":["Beginner", ["data-splitting"], ["game", "lab", "prune", "forest"], "Which first question would rule out the most possibilities?", 8, 15],
 "ensemble-learning":["Intermediate", ["decision-trees"], ["intuition", "el-voting", "el-adaboost", "forest-diagnostics"], "Do extra voters help when they all make the same mistakes?", 8, 15],
 "svm":["Intermediate", ["classification-evaluation"], ["road", "margin", "soft", "lift", "kernels"], "Where could you place the widest road between the groups?", 13, 18],
 "gaussian-processes":["Advanced", ["bayesian-learning", "linear-regression"], ["visual-laboratory", "introductory-experiment"], "Where will uncertainty shrink when you add one observation?", 2, 12],
 "clustering":["Beginner", ["knn"], ["cl-ambiguity", "cl-centroid", "cl-steps", "cl-linkage", "cl-neighbours"], "How many groups do you see, and what would make you change your mind?", 16, 21],
 "probabilistic-clustering":["Intermediate", ["clustering", "bayesian-learning"], ["visual-laboratory", "introductory-experiment"], "Which points are likely to belong partly to both groups?", 2, 12],
 "dimensionality-reduction":["Intermediate", ["linear-regression"], ["projection", "dr-measurements", "height-pca", "faces"], "Which viewing angle will keep the leaves furthest apart?", 10, 14],
 "anomaly-detection":["Intermediate", ["clustering"], ["ad-types", "ad-local", "ad-isolation", "ad-decisions"], "Could a point be unusual locally but ordinary overall?", 9, 15],
 "graph-learning":["Intermediate", ["knn"], ["visual-laboratory", "introductory-experiment"], "Which nodes will a new connection affect in one step?", 2, 12],
 "probabilistic-graphical-models":["Advanced", ["bayesian-learning", "graph-learning"], ["visual-laboratory", "introductory-experiment"], "How will observing one variable change your belief about another?", 2, 13],
 "probabilistic-networks":["Advanced", ["graph-learning"], ["visual-laboratory"], "Will the network settle on one state or repeat a cycle?", 1, 14],
 "hidden-markov-models":["Advanced", ["bayesian-learning"], ["visual-laboratory", "introductory-experiment"], "How will seeing an umbrella change your belief about rain?", 2, 13],
 "time-series":["Intermediate", ["linear-regression", "data-splitting"], ["visual-laboratory", "introductory-experiment"], "How quickly will a moving average respond to a sudden change?", 2, 13],
 "causal-inference":["Advanced", ["bayesian-learning", "data-splitting"], ["visual-laboratory", "introductory-experiment"], "Will observing an event and making it happen give the same result?", 2, 13],
 "neural-networks":["Beginner", ["logistic-regression"], ["experiment-1", "experiment-2"], "What will happen to the output if you reverse the sign of the weight?", 2, 12],
 "convolutional-learning":["Intermediate", ["neural-networks"], ["experiment-1", "experiment-2"], "Where will this filter respond most strongly?", 2, 12],
 "neural-sequences":["Intermediate", ["neural-networks"], ["experiment-1", "experiment-2"], "How long will a signal survive if a little is lost at each step?", 2, 12],
 "transformers":["Intermediate", ["neural-sequences"], ["experiment-1", "experiment-2"], "Which token will attract the most attention?", 2, 12],
 "representation-learning":["Intermediate", ["dimensionality-reduction", "neural-networks"], ["experiment-1", "experiment-2", "experiment-3"], "Which details will be lost during compression?", 3, 13],
 "knowledge-graphs":["Intermediate", ["graph-learning"], ["experiment-1", "experiment-2", "experiment-3"], "Which relationships can you infer from the stated facts?", 3, 18],
 "generative-models":["Advanced", ["neural-networks", "bayesian-learning"], ["experiment-1", "experiment-2", "experiment-3"], "How will a wider spread affect the overlap between samples?", 3, 14],
 "foundation-models":["Advanced", ["transformers"], ["experiment-1", "experiment-2"], "With very few examples, which training strategy will generalise best?", 2, 12],
 "knowledge-grounded-ai":["Advanced", ["transformers", "knowledge-graphs"], ["experiment-1", "experiment-2"], "Will a higher temperature make the next token easier to predict?", 2, 13],
 "optimisation":["Intermediate", ["linear-regression"], ["landscape", "annealing", "population", "compare"], "Could a larger step take the search past the minimum?", 11, 16],
 "reinforcement-learning":["Intermediate", ["intelligence"], ["intuition", "mlx-bandit", "rl-delay", "mlx-gridworld", "rl-update"], "Which first move might earn the greatest total reward?", 11, 16],
 "data-ethics-privacy":["Beginner", ["classification-evaluation"], ["experiments", "eth-labels", "eth-fairness", "eth-thresholds"], "Who might experience more errors if one group has fewer examples?", 9, 15],
 "model-comparison":["Advanced", ["data-splitting", "classification-evaluation"], ["comparison", "research-sweeps", "research-notebook"], "Which model do you expect to beat the baseline on unseen examples?", 6, 14],
};
const labs=Object.fromEntries(window.MLToolsCurriculum.flatMap(g=>g.labs).filter(l=>l.url.endsWith('.html')).map(l=>[l.url.slice(0,-5),l.title]));
const keys=Object.keys(labs);
const firstLab=courseURL('intelligence','quick');
const prefix='mltools.study.v1.', pathKey=k=>'mltools.path.v1.'+k, notesKey=prefix+'notebook';
function get(key,fallback={}){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
function put(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
const record=k=>get(prefix+k);
const amend=(k,changes)=>put(prefix+k,{...record(k),...changes});
function status(k){
 const progress=get(pathKey(k)),data=record(k);
 const completed=Array.isArray(progress.completed)?progress.completed.length:0;
 const total=data.total||courses[k][5];
 return {...data,last:progress.last,completed,total,finished:completed>=total};
}
const notes=()=>get(notesKey,[]);
const resume=(k,u)=>k+'.html'+(u?'#'+encodeURIComponent(u):'');
const estimate=k=>courses[k][2].length>=4?'35–40':'25–30';
// A taster opens directly at the experiment. Its overview remains one tap away.
function courseURL(slug,key){
 const fragment=key==='quick'?'#'+encodeURIComponent(courses[slug][2][0]):'';
 return slug+'.html?route='+key+fragment;
}
function bookmark(k){
 const b=button('',()=>{
  const on=!record(k).bookmark;
  if(!amend(k,{bookmark:on})){b.textContent='Storage unavailable';return}
  draw();
 });
 function draw(){
  const on=!!record(k).bookmark;
  b.className='learn-bookmark';b.textContent=on?'Bookmarked':'Bookmark';
  b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label','Bookmark '+labs[k]);
 }
 draw();return b;
}
const dialog=el('dialog',null,'learn-dialog learn-ui');
dialog.setAttribute('aria-labelledby','learn-title');
function show(title){
 const h=el('h2',title);h.id='learn-title';
 const close=button('Close',()=>dialog.close());
 const header=row(h,close);header.classList.add('learn-header');
 dialog.replaceChildren(header);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type}));
 const a=link(name,url);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function exportData(){
 const learning=Object.fromEntries(keys.map(k=>[k,{...record(k),path:get(pathKey(k))}]));
 download('MLTools-learning.json',JSON.stringify({version:1,learning,notebook:notes()},null,2),'application/json');
}
function clearData(){
 if(!confirm('Clear progress, bookmarks, quiz results and study notes on this browser? Separate research runs are kept.'))return;
 try{
  for(const k of keys){localStorage.removeItem(pathKey(k));localStorage.removeItem(prefix+k)}
  localStorage.removeItem(notesKey);
  location.replace('index.html');
 }catch{dialog.append(el('p','This browser has blocked storage access.'))}
}
function myLearning(view='Progress'){
 show('My learning');
 const tabs=row();tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Learning records');
 for(const tab of ['Progress','Bookmarks','Notebook','Revision']){
  const b=button(tab,()=>myLearning(tab));b.setAttribute('aria-pressed',String(tab===view));tabs.append(b);
 }
 const box=el('div',null,'learn-list');dialog.append(tabs,box);
 const recent=keys.filter(k=>status(k).last).sort((a,b)=>(record(b).time||0)-(record(a).time||0));
 if(view==='Progress'){
  box.append(el('p',recent.filter(k=>status(k).finished).length+' of '+keys.length+' labs complete · '+recent.length+' visited'));
  if(!recent.length)box.append(link('Start your first experiment',firstLab));
  for(const k of recent){
   const s=status(k);
   box.append(row(link(labs[k],resume(k,s.last)),el('small',s.completed+'/'+s.total+' completed'+(s.label?' · '+s.label:''))));
  }
 }else if(view==='Bookmarks'){
  for(const k of keys.filter(k=>record(k).bookmark)){
   box.append(row(link(labs[k],resume(k,status(k).last)),button('Remove',()=>{if(amend(k,{bookmark:false})){myLearning(view);refreshHome();window.dispatchEvent(new Event('ml-bookmarks'))}})));
  }
  if(!box.children.length)box.append(el('p','Choose Bookmark on a lab card or in a lab to keep it here.'));
 }else if(view==='Notebook')renderNotebook(box);
 else{
  for(const k of recent){
   const quiz=record(k).quiz;if(!quiz)continue;
   const part=el('section');
   part.append(el('h3',labs[k]+' · '+quiz.score+'/10'));
   if(!quiz.missed.length)part.append(el('p','All questions answered correctly.'));
   for(const q of quiz.missed){
    part.append(el('p',q.text),row(link('Review '+q.label,resume(k,q.activity)),link('Retry question '+q.number,k+'.html?review='+q.number+'#'+encodeURIComponent(quiz.unit))));
   }
   box.append(part);
  }
  if(!box.children.length)box.append(el('p','Finish a knowledge check to see your score, questions to revisit and suggested activities.'));
 }
 dialog.append(el('p','Saved in this browser only. Export before switching devices. Separate research runs stay in the Research Laboratory.','learn-muted'),
  row(button('Export learning data',exportData),button('Clear learning data',clearData,'learn-remove')));
}
const problems=[
 ['Predict a number','linear-regression decision-trees'],
 ['Predict a category','knn logistic-regression svm'],
 ['Evaluate a classifier','classification-evaluation data-splitting'],
 ['Discover groups in data','clustering probabilistic-clustering'],
 ['Reduce the number of features','dimensionality-reduction representation-learning'],
 ['Spot unusual observations','anomaly-detection'],
 ['Forecast future values','time-series hidden-markov-models'],
 ['Investigate cause and effect','causal-inference'],
 ['Generate new examples','generative-models knowledge-grounded-ai'],
 ['Compare models fairly','model-comparison regularisation']
];
// The homepage and every laboratory use the same route names and time estimates.
const depths={
 quick:['Discover','Quick start','Predict what will happen, then try one visual experiment. No coding needed.','For curious beginners','<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M10 7v6M7 10h6"/>'],
 guided:['Understand','Guided lab','Work through selected experiments, then check your understanding.','Step-by-step practice','<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1M15 10l4-1"/>'],
 deep:['Master','Deep dive','Explore the full lab, from experiments and theory to Python and the quiz.','Independent study','<path d="M3 3v17h18M6 16l5-6 4 3 6-9M16 4h5v5"/>']
};
function depthPicker(active,onChange,k){
 const group=el('div',null,'depth-options '+(k?'depth-tabs':'depth-cards'));
 group.setAttribute('role','group');group.setAttribute('aria-label','Choose your learning depth');
 const buttons=[];
 function show(key){
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.depth===key));
 }
 for(const [key,[verb,title,description,goal,icon]] of Object.entries(depths)){
  const time=key==='quick'?'5–10':key==='guided'?(k?estimate(k):'25–40'):'60+';
  const b=button('',()=>{show(key);onChange(key)},'depth-option');
  b.dataset.depth=key;
  const head=el('span',null,'depth-head');
  head.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icon+'</svg>';
  head.append(el('span',verb));
  b.append(head,el('span',title,'depth-title'),el('span',time+' min','depth-time'));
  if(!k)b.append(el('span',description,'depth-copy'),el('span',goal,'depth-goal'));
  buttons.push(b);group.append(b);
 }
 show(active);
 return {group,show};
}
let homeDepth,lastHomeVisit=0;
function refreshHome(){
 const start=$('#ml-start'),depthBox=$('#ml-depth');
 if(!start||!depthBox)return;
 const launch=$('a.learn-primary',start),intro=$('#ml-current-activity',start);
 const k=keys.filter(k=>status(k).last).sort((a,b)=>(record(b).time||0)-(record(a).time||0))[0];
 const saved=k&&status(k);
 const previous=Object.hasOwn(depths,saved?.route)?saved.route:'quick';
 const initial=saved?.time>lastHomeVisit?previous:homeDepth||previous;
 lastHomeVisit=saved?.time||0;
 const quickDone=slug=>get(pathKey(slug)).completed?.includes(courses[slug][2][0]);
 // Keep the first visit and returning visit mutually exclusive. Switching depth
 // still targets the same topic, without erasing the learner's saved position.
 function showLaunch(key){
  const slug=k||'intelligence',practice=courses[slug][2];
  const label=depths[key][1];
  const time=key==='quick'?'5–10':key==='guided'?estimate(slug):'60+';
  let title=labs[slug],detail=label+' · '+time+' min';
  let action=key==='quick'?'Try one experiment':'Start '+label.toLowerCase();
  let url=slug+'.html?route='+key+'#'+(key==='quick'?encodeURIComponent(practice[0]):'ml-activity-1-1');
  if(!k&&key==='quick'){
   title='Is an automatic fan intelligent?';
   detail=time+' min · No coding needed';
   action='Try your first experiment';
   url=firstLab;
  }else if(k&&key===previous){
   if(saved.finished){
    detail='Lab complete ✓';action='Revisit lab';
   }else if(key==='quick'&&quickDone(k)){
    detail='Quick start complete ✓';action='Continue to Guided lab';
    url=slug+'.html?route=guided#'+encodeURIComponent(practice[1]||practice[0]);
   }else{
    detail=label+(saved.label?' · '+saved.label:'');
    action='Continue learning';
    url=slug+'.html?route='+key+'#'+encodeURIComponent(saved.last);
   }
  }
  intro.replaceChildren(title,' ',el('span',detail));
  launch.textContent=action+' →';
  launch.setAttribute('href',url);
 }
 if(!$('#ml-my-learning')){
  const library=button('',()=>myLearning(),'ml-workspace-button');
  library.id='ml-my-learning';library.title='My learning';
  library.setAttribute('aria-label','My learning');library.setAttribute('aria-haspopup','dialog');
  library.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h14v18H6zM3 7h5M3 12h5M3 17h5M11 8h6M11 12h6"/></svg><span>My learning</span>';
  ($('#ml-workspace-tools')||$('.ml-topline')).prepend(library);
 }
 const finder=$('#ml-problem'),links=$('#ml-problem-links');
 const picker=choice('Find a lab by problem',[['','Find a lab by problem'],...problems.map(([goal,labs])=>[labs,goal])]);
 picker.value=$('select',finder)?.value||'';
 picker.onchange=()=>{
  links.replaceChildren();
  if(picker.value)for(const slug of picker.value.split(' '))links.append(link(labs[slug],courseURL(slug,homeDepth)));
 };
 finder.replaceChildren(picker);
 const cards=[];
 for(const a of all('.ml-uniform-card.ready a.ml-card-action')){
  const slug=a.pathname.split('/').pop().split('.')[0],data=courses[slug];if(!data)continue;
  const card=a.closest('article'),old=$('.learn-card',card),wasOpen=$('details',old||card)?.open;
  if(old)old.replaceWith(a);
  const [level,prior,,,experiments]=data,p=status(slug);
  const meta=el('div',null,'learn-card learn-ui'),time=el('small');
  const req=el('details');req.open=!!wasOpen;
  req.append(el('summary','Lab details'),el('small',experiments+' experiment'+(experiments===1?'':'s')+' in the full lab'));
  req.append(el('small',prior.length?'Suggested background':'No prior knowledge required'));
  for(const item of prior)req.append(link(labs[item],item+'.html'));
  const save=bookmark(slug);save.title='Bookmark this lab';
  a.before(meta);meta.append(time,save,row(req,a));
  const complete=p.last&&quickDone(slug);
  cards.push(key=>{
   const duration=key==='quick'?'5–10':key==='guided'?estimate(slug):'60+';
   time.textContent=level+' · '+depths[key][1]+' · '+duration+' min';
   const label=p.finished||key==='quick'&&complete?'Revisit':p.last&&p.route===key?'Continue':'Explore';
   a.firstChild.textContent=label+' ';a.setAttribute('aria-label',label+' '+labs[slug]);
   a.setAttribute('href',courseURL(slug,key));
   for(const link of all('a',req))link.setAttribute('href',courseURL(link.pathname.split('/').pop().slice(0,-5),key));
  });
 }
 function applyDepth(key){
  homeDepth=key;
  window.dispatchEvent(new CustomEvent('ml-learning-depth',{detail:key}));
  showLaunch(key);
  for(const updateCard of cards)updateCard(key);
  picker.onchange();
 }
 const depth=depthPicker(initial,applyDepth);
 depthBox.replaceChildren(depth.group);
 depthBox.closest('section').hidden=false;
 applyDepth(initial);
}
// Only numeric and choice controls are shareable. Text, uploads, quiz
// answers and personal records are never included in a classroom link.
function settings(u){
 if(u.g!==1)return [];
 return all('input[type=range],input[type=number],select,input[type=checkbox],input[type=radio]',u.node)
  .filter(n=>!n.closest('form[data-ml-quiz],.learn-ui,#research-notebook')&&!n.multiple);
}
const toggle=n=>n.type==='checkbox'||n.type==='radio';
const valueOf=n=>toggle(n)?Number(n.checked):n.tagName==='SELECT'?n.selectedIndex:n.valueAsNumber;
function takeSetup(u){
 const extra=window.MLToolsExperimentState?.[u.id]?.save();
 return [u.id,settings(u).map(valueOf),extra||null];
}
function restoreSetup(u,setup){
 if(!Array.isArray(setup)||setup[0]!==u.id||u.g!==1)return false;
 const [,data,extra]=setup;
 if(!Array.isArray(data)||data.length!==settings(u).length||data.length>150)return false;
 let complete=true;
 for(let i=0;i<data.length;i++){
  const v=data[i],n=settings(u)[i];
  if(!n||v==null||v===valueOf(n))continue;
  if(!Number.isFinite(v)){complete=false;continue}
  if(toggle(n)){
   if(v!==1&&v!==0){complete=false;continue}
   n.checked=!!v;
  }else if(n.tagName==='SELECT'){
   if(!Number.isInteger(v)||!n.options[v]||n.options[v].disabled){complete=false;continue}
   n.selectedIndex=v;
  }else{
   const min=n.min===''?-1000000:Number(n.min),max=n.max===''?1000000:Number(n.max);
   if(v<min||v>max||Math.abs(v)>1e9){complete=false;continue}
   n.value=String(v);
  }
  for(const event of ['input','change'])n.dispatchEvent(new Event(event,{bubbles:true}));
 }
 if(extra&&!window.MLToolsExperimentState?.[u.id]?.restore(extra))complete=false;
 return complete&&data.every((v,i)=>v==null||v===valueOf(settings(u)[i]));
}
function address(u,include=true){
 const url=new URL(location.href);url.search='';url.hash=u.id;
 const setup=takeSetup(u);
 if(include&&(setup[1].length||setup[2]))url.searchParams.set('setup',btoa(JSON.stringify(setup)));
 return url.href;
}
function names(u){
 return settings(u).map((n,i)=>{
  const label=n.labels?.[0]?.cloneNode(true);
  if(label)all('input,select,output,button,svg',label).forEach(c=>c.remove());
  const name=n.getAttribute('aria-label')||label?.textContent.trim().replace(/\s+/g,' ').slice(0,70)||n.id||'Control '+(i+1);
  const value=toggle(n)?(n.checked?'On':'Off'):n.selectedOptions?.[0]?.textContent||n.value;
  return name+' = '+value;
 });
}
let qrLoad;
async function renderQR(url,box){
 if(!qrLoad)qrLoad=new Promise((resolve,reject)=>{
  const js=el('script');js.src='vendor/qrcode.js';js.onload=resolve;js.onerror=reject;document.head.append(js);
 });
 try{
  await qrLoad;
  const qr=window.qrcode(0,'M');qr.addData(url);qr.make();
  const size=qr.getModuleCount(),canvas=el('canvas');
  canvas.setAttribute('aria-label','QR code for this activity');canvas.setAttribute('role','img');
  canvas.width=canvas.height=(size+8)*6;
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#071a3d';
  for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(qr.isDark(i,j))ctx.fillRect((j+4)*6,(i+4)*6,6,6);
  box.replaceChildren(canvas);
 }catch{qrLoad=null;box.textContent='QR unavailable. Use the link above.'}
}
function teach(){
 dialog.close();
 document.body.classList.add('learn-teaching');
 const exit=button('Exit teaching view',stop,'learn-exit');document.body.append(exit);
 $('#ml-six-folds').scrollIntoView({block:'start'});exit.focus({preventScroll:true});
 function stop(){
  document.body.classList.remove('learn-teaching');exit.remove();
  document.removeEventListener('keydown',escape);document.removeEventListener('fullscreenchange',changed);
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  $('#ml-path-location').scrollIntoView({block:'start'});
 }
 function escape(e){if(e.key==='Escape')stop()}
 function changed(){if(!document.fullscreenElement)stop()}
 document.addEventListener('keydown',escape);document.addEventListener('fullscreenchange',changed);
 document.documentElement.requestFullscreen?.().catch(()=>{});
}
function share(u){
 show('Share & teach');
 const url=address(u),field=el('input'),msg=el('small'),qr=el('div',null,'learn-qr');
 field.readOnly=true;field.type='text';field.value=url;field.setAttribute('aria-label','Activity link');field.onclick=()=>field.select();
 msg.setAttribute('role','status');
 const copy=button('Copy link',async()=>{
  try{await navigator.clipboard.writeText(url);msg.textContent='Copied.'}
  catch{field.select();msg.textContent='Select Copy in your browser.'}
 },'learn-primary');
 const reset=button('Reset experiment',()=>{
  if(confirm('Reload the original settings? Unsaved changes on this page will be lost.'))location.replace(address(u,false));
 });
 const has=url.includes('?setup=');
 dialog.append(el('h3',u.label),el('p',has?'Includes this activity’s settings, such as dataset and seed where available. Run the experiment after opening. Notes and quiz answers stay private.':'Opens this activity at its starting point. Your work stays private.'),field,row(copy,button('Teaching view',teach),...(u.g===1?[reset]:[])),msg,qr);
 if(has)dialog.append(el('small','Manual edits and animation steps may differ. Save a notebook entry to keep a result and its plot.'));
 renderQR(url,qr);
}
// Rasterise the current diagram locally. Never insert saved HTML into the notebook.
async function snapshot(u){
 try{
  const plot=all('canvas,svg',u.node).filter(n=>n.clientWidth>100&&n.clientHeight>60).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
  if(!plot)return '';
  let src=plot;
  if(plot.localName==='svg'){
   const clone=plot.cloneNode(true);clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
   clone.setAttribute('width',plot.clientWidth);clone.setAttribute('height',plot.clientHeight);
   all('image,foreignObject,script',clone).forEach(n=>n.remove());
   src=new Image();src.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));await src.decode();
  }
  const out=el('canvas'),scale=Math.min(700/plot.clientWidth,480/plot.clientHeight,2);
  out.width=plot.clientWidth*scale;out.height=plot.clientHeight*scale;
  const ctx=out.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,out.width,out.height);
  ctx.drawImage(src,0,0,out.width,out.height);return out.toDataURL('image/jpeg',.84);
 }catch{return ''}
}
function readout(u){
 const parts=all('output,[role=status],[aria-live=polite],.metric,.stat,.result,figcaption,tbody tr',u.node)
  .filter(n=>n.getClientRects().length&&!n.closest('.learn-ui,form[data-ml-quiz]'))
  .map(n=>n.innerText.trim().replace(/\s+/g,' ')).filter(Boolean);
 return [...new Set(parts)].join(' · ').slice(0,750);
}
const fields=['Prediction','Observation','Explanation','Reflection'];
function notebookEntry(note){
 const box=el('article',null,'learn-entry');
 box.append(el('h3',labs[note.lab]+' · '+note.label),el('small',new Date(note.time).toLocaleString()));
 for(const [label,body] of [['Question',note.question],...fields.map((k,i)=>[k,note.answers[i]]),['Settings',note.settings.join(' · ')],['Readout',note.result]]){
  if(body)box.append(el('strong',label),el('p',body));
 }
 if(/^data:image\/jpeg;base64,/.test(note.plot)){
  const img=el('img');img.src=note.plot;img.alt='Saved plot for '+note.label;box.append(img);
 }
 const url=new URL(note.url,location.href);
 if(url.origin===location.origin)box.append(link('Reopen experiment',url.href));
 return box;
}
function printNotebook(entries){
 const pages=el('div',null,'learn-paper');
 pages.append(el('h1','My MLTools notebook'),...entries.map(notebookEntry));
 document.body.append(pages);dialog.close();
 window.addEventListener('afterprint',()=>{pages.remove();myLearning('Notebook')},{once:true});
 window.print();
}
function renderNotebook(box){
 const entries=notes();
 if(!entries.length){box.append(el('p','Open “Predict and reflect” in any experiment, make a prediction and save your observations here.'));return}
 function markdown(){
  const clean=s=>String(s).replace(/[\\<>\x60*_[\]()!#]/g,'\\$&').replace(/\n/g,'\n> ');
  return entries.map(n=>['## '+clean(labs[n.lab]+' · '+n.label),n.time,clean(n.question),
   ...fields.map((k,i)=>'**'+k+'**  \n'+clean(n.answers[i])),'Settings  \n'+clean(n.settings.join(' · ')),clean(n.result),
   n.plot?'![Saved plot]('+n.plot+')':'','[Reopen experiment]('+n.url+')'].join('\n\n')).join('\n\n---\n\n');
 }
 box.append(row(button('Markdown',()=>download('MLTools-notebook.md',markdown(),'text/markdown')),
  button('JSON',()=>download('MLTools-notebook.json',JSON.stringify(entries,null,2),'application/json')),
  button('Print / PDF',()=>printNotebook(entries))));
 for(const note of entries){
  const entry=notebookEntry(note);
  entry.append(button('Delete entry',()=>{
   if(confirm('Delete this saved entry?')&&put(notesKey,notes().filter(n=>n.time!==note.time)))myLearning('Notebook');
  },'learn-remove'));box.append(entry);
 }
}
function reflection(k,u){
 const box=el('details',null,'learn-reflect learn-ui'),hint=el('summary','Predict and reflect');
 const question=u.id===courses[k][2][0]?courses[k][3]:
  u.label.endsWith('?')?u.label:'Change one setting in this activity. What do you expect to happen, and why?';
 box.append(hint,el('p',question));
 const prompts=['I expect…','What changed? Record a value or a pattern.','Why did it happen?','What would you try next?'];
 const inputs=fields.map((name,i)=>{
  const field=el('textarea');field.rows=2;field.maxLength=2500;field.placeholder=prompts[i];
  const label=el('label',name);label.append(field);box.append(label);
  if(i===0)box.append(button('Try the experiment',()=>{
   box.open=false;u.node.scrollIntoView({block:'start'});
  }));
  return field;
 });
 const msg=el('small');msg.setAttribute('role','status');
 const save=button('Save to notebook',async()=>{
  save.disabled=true;
  const note={lab:k,unit:u.id,label:u.label,time:new Date().toISOString(),question,
   answers:inputs.map(n=>n.value.trim()),settings:names(u),result:readout(u),url:address(u),plot:await snapshot(u)};
  let ok=put(notesKey,[note,...notes()]);
  if(!ok&&note.plot){note.plot='';ok=put(notesKey,[note,...notes()])}
  msg.textContent=ok?'Saved in this browser'+(note.plot?' with a plot.':' without a plot.'):'Could not save. Check storage or export and remove old entries.';
  save.disabled=false;
 },'learn-primary');
 box.append(row(save,button('Open notebook',()=>myLearning('Notebook'))),msg);
 return box;
}
// Recommend the most relevant activity within this lab. Distinctive terms
// in headings matter more than frequently repeated words in body text.
function revision(k,units,quiz){
 if(!quiz)return;
 const questions=all('.ml-quiz-question',quiz);
 const target=units.find(u=>u.node.contains(quiz))||units.find(u=>u.g===4);
 const review=Number(new URLSearchParams(location.search).get('review'));
 if(questions[review-1]&&location.hash==='#'+target.id){
  const question=questions[review-1];
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   for(let p=question;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
   question.tabIndex=-1;question.focus({preventScroll:true});question.scrollIntoView({block:'center'});
  }));
 }
 const report=el('div',null,'learn-ui learn-report');quiz.after(report);
 quiz.addEventListener('submit',()=>{
  if(!questions.length||questions.some(q=>!$('input:checked',q)))return;
  const words=s=>new Set(s.toLowerCase().match(/[a-z]{4,}/g)||[]);
  const topics=units.filter(u=>[1,2].includes(u.g)).map(u=>({u,title:words(u.label),body:words(u.node.textContent.slice(0,5000))}));
  const missed=[];
  questions.forEach((q,index)=>{
   if($('input:checked',q).value===q.dataset.answer)return;
   const text=$('legend',q)?.textContent.trim()||'Question '+(index+1);
   const terms=words(text+' '+($('.ml-quiz-feedback',q)?.textContent||''));
   let best=topics[0].u,max=0;
   for(const item of topics){
    let score=0;
    for(const t of terms){
     if(item.title.has(t))score+=4;
     if(item.body.has(t))score+=1/topics.filter(x=>x.body.has(t)).length;
    }
    if(score>max){max=score;best=item.u}
   }
   missed.push({number:index+1,text,activity:best.id,label:best.label});
  });
  const ok=amend(k,{quiz:{unit:target.id,score:questions.length-missed.length,missed}});
  report.replaceChildren(el('p',!ok?'This browser could not save your score.':missed.length?'Revisit the activities linked to the questions you missed.':'Your score is saved in My learning.'),button('View revision',()=>myLearning('Revision')));
 });
 quiz.addEventListener('reset',()=>report.replaceChildren());
}
// Keep course links consistent with the current choice without rewriting bookmarks,
// shared activity links, planned pages or links to specific subject material.
function routeLinks(key){
 if(!Object.hasOwn(depths,key))return;
 document.body.dataset.learningDepth=key;
 for(const a of all('#ml-sidebar .ml-sidebar-labs a,footer a,.ml-bridge-links a')){
  const href=a.getAttribute('href')||'';
  const slug=href.split('.html')[0];
  if(Object.hasOwn(courses,slug)&&(!href.includes('#')||href.includes('?route=')))a.setAttribute('href',courseURL(slug,key));
 }
}
window.addEventListener('ml-learning-depth',e=>routeLinks(e.detail));

function mount({page:k,units,select,current,reading,marker,controls,next,prev,done,navItems,update}){
 const data=courses[k];if(!data)return;
 const first=units[0],practice=data[2].map(id=>units.find(u=>u.id===id)).filter(Boolean);
 const quiz=$('form[data-ml-quiz]');
 const check=units.find(u=>u.node.contains(quiz))||units.find(u=>u.g===4);
 if(!practice.length||!check)return;
 const routes={quick:[first,practice[0]],guided:[first,...practice,check],deep:units};
 const startURL=new URL(location.href);
 const explicit=Object.hasOwn(routes,startURL.searchParams.get('route'));
 const requested=explicit?startURL.searchParams.get('route'):record(k).route;
 let active=Object.hasOwn(routes,requested)?requested:(current()===first?'quick':'deep');
 let compare=!requested&&current()===first;
 const route=()=>routes[active];
 const steps=()=>route().includes(current())?route():units;
 const go=u=>select(u,{navigate:true,scroll:true});
 if(explicit){
  startURL.searchParams.delete('route');window.history.replaceState(window.history.state,'',startURL);
  // Hash links are scrolled by the activity router. Do not race its scroll with a second one.
  if(!startURL.hash){
   if(!route().includes(current()))select(first,{navigate:false});
   requestAnimationFrame(()=>marker.scrollIntoView({block:'start',behavior:'instant'}));
  }
 }

 // Reuse the native activity list and the existing reading/focus controllers.
 const strip=$('#ml-path-strip'),bar=$('.ml-path-strip-row',strip);
 const activities=$('.ml-path-chooser',bar),read=$('.ml-path-reading',bar);
 const focus=$('#ml-focus-toggle');
 const level=button('',null,'learn-level'),mode=el('span',null,'learn-mode');
 const position=el('span',null,'learn-position');position.setAttribute('role','status');
 level.append(mode,position);
 const more=button('',null,'learn-more');more.id='learn-more';
 more.setAttribute('aria-label','Laboratory tools');more.title='Laboratory tools';
 more.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cy="12" cx="5" r="2"/><circle cy="12" cx="12" r="2"/><circle cy="12" cx="19" r="2"/></svg>';
 const menu=el('div',null,'learn-menu');menu.id='learn-tools-menu';
 const chooser=el('div',null,'learn-depth-panel');chooser.id='learn-depth-panel';
 const exitReading=button('Exit reading',()=>read.click(),'learn-read-exit');
 const triggerPairs=[[level,chooser],[more,menu]];
 function closePanels(restore=false){
  for(const [b,panel] of triggerPairs){
   if(restore&&!panel.hidden)b.focus({preventScroll:true});
   b.setAttribute('aria-expanded','false');panel.hidden=true;
  }
 }
 for(const [b,panel] of triggerPairs){
  b.setAttribute('aria-controls',panel.id);
  b.onclick=()=>{
   const open=panel.hidden;closePanels();
   if(open){
    panel.hidden=false;b.setAttribute('aria-expanded','true');
    ($('button[aria-pressed=true]',panel)||$('button:not([hidden])',panel))?.focus({preventScroll:true});
   }
  };
 }
 closePanels();
 document.addEventListener('pointerdown',e=>{
  if(!triggerPairs.some(([b,p])=>b.contains(e.target)||p.contains(e.target)))closePanels();
 });
 strip.addEventListener('focusout',e=>{
  if(e.relatedTarget&&!triggerPairs.some(([b,p])=>b.contains(e.relatedTarget)||p.contains(e.relatedTarget)))closePanels();
 });
 strip.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&triggerPairs.some(([,p])=>!p.hidden)){
   e.preventDefault();e.stopPropagation();closePanels(true);
  }
 });
 const depth=depthPicker(active,key=>{
  active=key;compare=false;closePanels();
  if(!route().includes(current()))go(route()[1]);else update();
  level.focus({preventScroll:true});
 },k);
 depth.group.id='learn-route';
 chooser.append(depth.group);
 const panels=new Map(),notesSlot=el('div',null,'learn-tools learn-ui');
 controls.before(notesSlot);
 const reflect=button('Predict and reflect',()=>{
  const panel=panels.get(current());if(!panel)return;
  panel.open=true;panel.scrollIntoView({block:'start'});$('textarea',panel).focus({preventScroll:true});
 });
 menu.append(read);
 if(focus)menu.append(button('Focus mode',()=>focus.click(),'learn-focus'));
 menu.append(reflect,button('My learning',()=>myLearning()),button('Share & teach',()=>share(current())),
  link('Report an error','feedback.html'));
 menu.addEventListener('click',e=>{if(e.target.closest('button,a'))closePanels(true)},true);
 const saved=bookmark(k);saved.title='Bookmark this lab';
 window.addEventListener('ml-bookmarks',()=>$('.learn-bookmark',bar)?.replaceWith(bookmark(k)));
 $('.ml-path-select-label',activities).textContent='Activities';
 bar.replaceChildren(level,exitReading,activities,saved,more);
 strip.classList.add('learn-bar','learn-ui');
 strip.append(chooser,menu);
 document.body.classList.add('learn-ready');
 marker.setAttribute('aria-hidden','true');
 const message=el('div',null,'learn-message');message.setAttribute('role','status');
 const resumeRoute=button('Return to route',()=>go(route()[1]));
 const notice=row(message,resumeRoute);notice.classList.add('learn-ui','learn-notice');marker.after(notice);
 // Defer the background paragraph on the first taster. Reuse the original
 // node and return it to its place for reading and longer routes.
 const context=k==='intelligence'&&$('#automation > p');
 const background=el('details',null,'learn-background');
 background.append(el('summary','Background'));
 function showContextAsDisclosure(compact){
  if(!context)return;
  if(compact&&!background.isConnected){context.before(background);background.append(context)}
  else if(!compact&&background.isConnected)background.replaceWith(context);
 }

 // Completing a taster is independent of completing the entire laboratory.
 const finish=el('div',null,'learn-ui learn-finish');finish.hidden=true;
 const congrats=el('strong','✓ Quick start complete');congrats.tabIndex=-1;
 const continueGuided=()=>{active='guided';go(routes.guided[2])};
 const another=keys[(keys.indexOf(k)+1)%keys.length];
 const tryNext=link('Try another experiment',courseURL(another,'quick'));
 tryNext.title=labs[another];
 finish.append(congrats,el('p',labs[k]+' · '+practice[0].label),
  row(button('Continue to Guided lab →',continueGuided,'learn-primary learn-continue'),tryNext,link('Return to curriculum','index.html#curriculum')));
 controls.after(finish);
 done.addEventListener('click',()=>{
  if(!finish.hidden){
   congrats.focus({preventScroll:true});finish.scrollIntoView({block:'nearest'});
  }
 });
 let now;
 function sync(){
  const u=current();if(!u)return;
  const index=route().indexOf(u),focused=!reading(),quick=active==='quick',trial=quick&&u===practice[0];
  const complete=done.getAttribute('aria-pressed')==='true';
  if(now!==u){message.textContent='';closePanels()}
  if(u!==first)compare=false;
  now=u;
  if(document.body.dataset.learningDepth!==active)routeLinks(active);
  showContextAsDisclosure(focused&&trial);
  reflect.hidden=!focused||u.g!==1;
  notesSlot.hidden=reflect.hidden;
  finish.hidden=!focused||!trial||!complete;
  resumeRoute.hidden=!focused||index>=0;
  level.hidden=!focused;exitReading.hidden=focused;
  strip.classList.toggle('learn-compare',compare&&focused);
  strip.dataset.depth=active;
  if(!focused){closePanels();return}
  depth.show(active);
  mode.replaceChildren(el('span',depths[active][0]+' · ','learn-verb'),document.createTextNode(depths[active][1]));
  position.textContent=index<0?'Extra activity':quick?(u===first?'Overview':'Experiment 1 of 1'):'Activity '+(index+1)+' of '+route().length;
  for(const [unit,item] of navItems)item.classList.toggle('learn-optional',!route().includes(unit));
  const seq=steps(),i=seq.indexOf(u);
  prev.disabled=i<=0;
  prev.textContent=trial?'← Overview':'← Previous';
  next.disabled=i===seq.length-1&&seq===units;
  next.hidden=!finish.hidden;
  controls.classList.toggle('learn-trial',trial);
  controls.classList.toggle('learn-finished',!finish.hidden);
  next.textContent=u===first?'Begin experimenting →':i<seq.length-1?'Next →':seq===routes.quick?'Continue guided lab':seq===routes.guided?'Explore maths & Python':'Next →';
  if(trial)done.textContent=complete?'Undo completion':'Finish Quick start';
  if(!reflect.hidden){
   if(!panels.has(u))panels.set(u,reflection(k,u));
   if(notesSlot.firstChild!==panels.get(u))notesSlot.replaceChildren(panels.get(u));
  }else notesSlot.replaceChildren();
  if(!amend(k,{time:Date.now(),route:active,label:u.label,total:units.length}))message.textContent='Browser storage is unavailable. Progress will last for this visit only.';
 }
 next.onclick=()=>{
  const list=steps(),i=list.indexOf(current());
  if(list[i+1])go(list[i+1]);
  else if(list===routes.quick)continueGuided();
  else if(list===routes.guided){active='deep';go(units.find(u=>u.g===2))}
 };
 prev.onclick=()=>{const list=steps();go(list[list.indexOf(current())-1])};
 const cap=$('#research-notebook');
 if(cap){
  const access=row(button('Open my lab notebook',()=>myLearning('Notebook')),el('small','Review saved experiments from every lab.'));
  access.classList.add('learn-ui');$('h2,h3',cap)?.after(access);
 }
 revision(k,units,quiz);
 sync();
 const url=new URL(location.href),payload=url.searchParams.get('setup');
 if(payload){
  let ok=false;
  try{if(payload.length<16000)ok=restoreSetup(current(),JSON.parse(atob(payload)))}catch{}
  message.textContent=ok?'Shared settings loaded.':'Some shared settings could not be restored. Check the controls before running.';
  url.searchParams.delete('setup');window.history.replaceState(window.history.state,'',url);
 }
 return sync;
}
document.body.append(dialog);
if($('#ml-start')){
 refreshHome();window.addEventListener('pageshow',refreshHome);
 window.addEventListener('storage',refreshHome);
}else{
 window.MLToolsStudy=mount;
 window.dispatchEvent(new Event('ml-study-ready'));
}
})();
