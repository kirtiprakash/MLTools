(()=>{"use strict";const groups=[{"id":"part-I","title":"Foundations of machine learning","labs":[{"title":"The Intelligence Laboratory","url":"intelligence.html"},{"title":"Data, Validation & Experimental Design","url":"data-splitting.html"},{"title":"K-Nearest Neighbours","url":"knn.html"}]},{"id":"part-II","title":"Learning relationships","labs":[{"title":"Linear Regression","url":"linear-regression.html"},{"title":"Logistic Regression","url":"logistic-regression.html"},{"title":"Bayesian & Probabilistic Learning","url":"bayesian-learning.html"},{"title":"Classification Evaluation","url":"classification-evaluation.html"},{"title":"Generalisation & Regularisation","url":"regularisation.html"}]},{"id":"part-III","title":"Advanced supervised learning","labs":[{"title":"Decision Trees & Random Forests","url":"decision-trees.html"},{"title":"Ensemble Learning & Boosting","url":"ensemble-learning.html"},{"title":"Support Vector Machines & Kernels","url":"svm.html"},{"title":"Gaussian Processes","url":"gaussian-processes.html"}]},{"id":"part-IV","title":"Discovering hidden structure","labs":[{"title":"Unsupervised Clustering","url":"clustering.html"},{"title":"Probabilistic Clustering & EM","url":"probabilistic-clustering.html"},{"title":"Dimensionality Reduction","url":"dimensionality-reduction.html"},{"title":"Anomaly Detection","url":"anomaly-detection.html"},{"title":"Graph & Network Learning","url":"graph-learning.html"}]},{"id":"part-V","title":"Probabilistic, dynamic & causal learning","labs":[{"title":"Probabilistic Graphical Models","url":"probabilistic-graphical-models.html"},{"title":"Boolean & Probabilistic Networks","url":"probabilistic-networks.html"},{"title":"Hidden Markov Models & State-Space Learning","url":"hidden-markov-models.html"},{"title":"Time Series & Dynamical Systems","url":"time-series.html"},{"title":"Causal Inference & Counterfactual Learning","url":"causal-inference.html"}]},{"id":"part-VI","title":"Neural, relational & generative learning","labs":[{"title":"Artificial Neural Networks","url":"neural-networks.html"},{"title":"Convolutional & Spatial Learning","url":"convolutional-learning.html"},{"title":"Neural Sequential Learning","url":"neural-sequences.html"},{"title":"Attention & Transformers","url":"transformers.html"},{"title":"Representation & Self-Supervised Learning","url":"representation-learning.html"},{"title":"Knowledge Graphs & Graph Neural Networks","url":"knowledge-graphs.html"},{"title":"Generative Models","url":"generative-models.html"},{"title":"Transfer Learning & Foundation Models","url":"foundation-models.html"},{"title":"Large Language Models & Knowledge-Grounded AI","url":"knowledge-grounded-ai.html"},{"title":"Neural Dynamical Systems & Scientific Machine Learning","url":"neural-dynamics.html"}]},{"id":"part-VII","title":"Intelligent search & decision-making","labs":[{"title":"Optimisation & Intelligent Search","url":"optimisation.html"},{"title":"Active Learning & Bayesian Optimisation","url":"curriculum-roadmap.html#active-learning"},{"title":"Online & Continual Learning","url":"curriculum-roadmap.html#continual-learning"},{"title":"Reinforcement Learning","url":"reinforcement-learning.html"},{"title":"Planning, Control & Agentic AI","url":"curriculum-roadmap.html#planning-control"}]},{"id":"part-VIII","title":"Trustworthy & responsible learning","labs":[{"title":"Explainable AI & Model Interpretation","url":"curriculum-roadmap.html#explainable-ai"},{"title":"Robustness & Reliable AI","url":"curriculum-roadmap.html#robustness"},{"title":"Data Ethics & Privacy","url":"data-ethics-privacy.html"}]},{"id":"capstone","title":"Bring it all together","labs":[{"title":"The Machine Learning Research Laboratory","url":"model-comparison.html"}]}];if(document.documentElement.classList.contains('ml-embedded'))return;const here=location.pathname.split('/').pop()||'index.html';const home=here==='index.html';
window.MLToolsCurriculum=groups;
// Load the study tools only on the curriculum and published lab pages.
if(home||groups.some(group=>group.labs.some(l=>l.url===here))){
 const styles=document.createElement('link');styles.rel='stylesheet';styles.href='ml-learning.css?v=4';
 const learning=document.createElement('script');learning.src='ml-learning.js?v=5';
 document.head.append(styles,learning);
}
// A single country widget per top-level MLTools page. Keep embedded exercises,
// local previews and the test suites out of the hosted counters.
function addUsageCounters() {
  const footer = document.querySelector('body > footer');
  if (!footer || window.self !== window.top || location.hostname !== 'kirtiprakash.github.io' ||
      !location.pathname.startsWith('/MLTools/')) return;
  const lab = groups.some(part => part.labs.some(item => item.url === here));
  if (lab && !footer.querySelector('.ml-page-counter')) {
    const badge = document.createElement('div');
    badge.className = 'page-counter ml-page-counter';
    const img = document.createElement('img');
    img.alt = 'Page views for this lab';
    img.height = 20;
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => badge.replaceChildren('Page views temporarily unavailable');
    img.src = 'https://visitor-badge.laobi.icu/badge?page_id=kirtiprakash.MLTools.' +
      encodeURIComponent(here.slice(0, -5)) + '&left_text=Page%20views&left_color=071a3d&right_color=d71920';
    badge.append(img);
    footer.append(badge);
  }
  if (here === 'about.html' || footer.querySelector('.ml-country-counter')) return;
  const details = document.createElement('details');
  details.className = 'ml-country-counter';
  const summary = document.createElement('summary');
  summary.textContent = 'Visitor countries';
  summary.style.cssText = 'cursor:pointer;padding:8px 0';
  const link = document.createElement('a');
  link.href = 'about.html#visitors';
  const flags = document.createElement('img');
  flags.alt = 'View lab totals and visitor countries on the About page';
  flags.style.cssText = 'max-width:100%;height:auto;border-radius:8px';
  flags.referrerPolicy = 'no-referrer';
  flags.loading = 'eager';
  flags.onerror = () => link.replaceChildren('View MLTools statistics');
  flags.src = 'https://flagcounter.me/kRS';
  link.append(flags);
  details.append(summary, link);
  footer.append(details);
}
addUsageCounters();
// Keep course navigation context within this browser tab. A different tab remains independent.
const continuityKey='mltools.sidebar.continuity.v1';let continuity={};
try{const saved=JSON.parse(sessionStorage.getItem(continuityKey)||'{}');if(saved&&typeof saved==='object')continuity=saved}catch(_){}
const savedParts=new Set(Array.isArray(continuity.parts)?continuity.parts:[]);
const sidebar=document.createElement('aside');sidebar.id='ml-sidebar';sidebar.className='ml-sidebar';sidebar.setAttribute('aria-label','Course navigation');const menu=document.createElement('details');menu.className='ml-sidebar-menu';const summary=document.createElement('summary');summary.textContent='Course navigation';menu.append(summary);const content=document.createElement('div');content.className='ml-sidebar-content';const title=document.createElement('div');title.className='ml-sidebar-heading';title.textContent='Curriculum';content.append(title);function link(label,url,cls){const a=document.createElement('a');a.textContent=label;a.href=url;if(cls)a.className=cls;return a}function current(url){const u=url.split('#')[0];return u===here&&(!url.includes('#')||location.hash===('#'+url.split('#')[1]))}groups.forEach((g,i)=>{const details=document.createElement('details');details.className='ml-sidebar-part';details.dataset.part=g.id;const row=document.createElement('summary');const num=document.createElement('span');num.className='ml-sidebar-num';num.textContent=i===8?'C':g.id.replace('part-','');const name=document.createElement('span');name.textContent=g.title;row.append(num,name);details.append(row);const links=document.createElement('div');links.className='ml-sidebar-labs';const overview=link('Part overview','index.html#'+g.id,'ml-sidebar-overview');links.append(overview);g.labs.forEach(l=>{const a=link(l.title,l.url);if(current(l.url))a.setAttribute('aria-current','page');links.append(a)});details.append(links);content.append(details);const active=g.labs.some(l=>current(l.url))||(home&&location.hash==='#'+g.id)||(here==='curriculum-roadmap.html'&&g.labs.some(l=>l.url===here+location.hash));details.open=active||savedParts.has(g.id);if(active)details.classList.add('is-current');});const resources=document.createElement('div');resources.className='ml-sidebar-secondary';const label=document.createElement('div');label.className='ml-sidebar-heading';label.textContent='Explore';resources.append(label);[['Learning Atlas','atlas.html'],['Learning resources','resources.html'],['Classic ML Stories','ml-stories.html'],['About MLTools','about.html'],['Feedback','feedback.html']].forEach(([t,u])=>{const a=link(t,u);if(current(u))a.setAttribute('aria-current','page');resources.append(a)});if(!home)content.append(resources);menu.append(content);sidebar.append(menu);const header=document.querySelector('body > header');if(!header)return;document.body.insertBefore(sidebar,header);document.body.classList.add('ml-has-sidebar');const mq=matchMedia('(min-width:1100px)');const storageKey=home?'mltools.home.sidebar.collapsed':'mltools.sidebar.collapsed';
let desktopClosed=home;
try{const pref=localStorage.getItem(storageKey);if(pref!==null)desktopClosed=pref==='1'}catch(_){}let mobileOpen=false;const toggle=document.createElement('button');toggle.type='button';toggle.className='ml-sidebar-toggle';toggle.setAttribute('aria-controls','ml-sidebar');toggle.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg>';const topline=header.querySelector('.ml-topline');const brand=topline?.querySelector('a');if(topline)topline.insertBefore(toggle,brand||topline.firstChild);else header.prepend(toggle);function layout(){const open=mq.matches?!desktopClosed:mobileOpen;document.body.classList.toggle('ml-sidebar-collapsed',mq.matches&&!open);document.body.classList.toggle('ml-sidebar-mobile-open',!mq.matches&&open);menu.open=open;sidebar.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close course sidebar':'Open course sidebar');toggle.title=open?'Close sidebar':'Open sidebar';}function setOpen(open){if(!open)saveContinuity();if(mq.matches){desktopClosed=!open;try{localStorage.setItem(storageKey,desktopClosed?'1':'0')}catch(_){}}else mobileOpen=open;layout();if(open)restoreCourseScroll()}toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));const close=document.createElement('button');close.type='button';close.className='ml-sidebar-close';close.setAttribute('aria-label','Close course sidebar');close.title='Close sidebar';close.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16m7-11-3 3 3 3"/></svg>';close.addEventListener('click',()=>{setOpen(false);toggle.focus({preventScroll:true})});sidebar.insertBefore(close,menu);const backdrop=document.createElement('button');backdrop.type='button';backdrop.className='ml-sidebar-backdrop';backdrop.setAttribute('aria-label','Close course sidebar');backdrop.tabIndex=-1;backdrop.addEventListener('click',()=>{setOpen(false);toggle.focus({preventScroll:true})});document.body.insertBefore(backdrop,sidebar);
// Restore the scroll only when the curriculum is actually visible. Never overwrite its
// saved offset with that of a short, unrelated laboratory-local navigation tree.
let restoring=false,restoreFrame=0;
const courseVisible=()=>!sidebar.hidden&&!content.hidden&&menu.open;
function saveCourseScroll(){if(courseVisible()&&!restoring)continuity.scroll=Math.max(0,sidebar.scrollTop)}
function writeContinuity(){continuity.parts=[...content.querySelectorAll('.ml-sidebar-part[open]')].map(d=>d.dataset.part);try{sessionStorage.setItem(continuityKey,JSON.stringify(continuity))}catch(_){}}
function saveContinuity(){saveCourseScroll();writeContinuity()}
function restoreCourseScroll(){
 cancelAnimationFrame(restoreFrame);restoring=true;
 restoreFrame=requestAnimationFrame(()=>{
   if(courseVisible()){
     sidebar.scrollTop=Number.isFinite(continuity.scroll)?Math.max(0,continuity.scroll):0;
     const active=content.querySelector('.ml-sidebar-labs a[aria-current="page"]');
     if(active){const r=active.getBoundingClientRect(),s=sidebar.getBoundingClientRect();if(r.top<s.top+8)sidebar.scrollTop+=r.top-s.top-8;else if(r.bottom>s.bottom-8)sidebar.scrollTop+=r.bottom-s.bottom+8}
     continuity.scroll=sidebar.scrollTop;
   }
   restoring=false;
 });
}
window.MLToolsSidebarContinuity={
 get mode(){return continuity.mode==='course'?'course':'lab'},
 save:saveContinuity,restore:restoreCourseScroll,
 setMode(mode){continuity.mode=mode==='course'?'course':'lab';writeContinuity()}
};
sidebar.addEventListener('scroll',()=>{if(courseVisible()&&!restoring)saveContinuity()},{passive:true});
content.addEventListener('toggle',e=>{if(e.target.matches?.('.ml-sidebar-part'))saveContinuity()},true);
window.addEventListener('pagehide',saveContinuity);
layout();restoreCourseScroll();requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('ml-sidebar-ready')));
// Both media-query and viewport events may arrive asynchronously on rotation.
let desktopViewport=mq.matches;
function syncViewport(){if(desktopViewport===mq.matches)return;saveContinuity();desktopViewport=mq.matches;mobileOpen=false;layout();restoreCourseScroll()}
if(mq.addEventListener)mq.addEventListener('change',syncViewport);else mq.addListener(syncViewport);
window.addEventListener('resize',syncViewport,{passive:true});
window.visualViewport?.addEventListener('resize',syncViewport,{passive:true});menu.addEventListener('click',e=>{if(e.target.closest('summary')===summary)e.preventDefault()});sidebar.addEventListener('click',e=>{const a=e.target.closest('a');if(a){saveContinuity();if(!mq.matches)setOpen(false)}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'&&(!mq.matches||sidebar.contains(document.activeElement))){setOpen(false);toggle.focus({preventScroll:true})}});function sync(){if(!home)return;const id=location.hash.slice(1);if(!id)return;sidebar.querySelectorAll('.ml-sidebar-part').forEach(d=>{if(d.dataset.part===id){d.open=true;d.classList.add('is-current')}else d.classList.remove('is-current')})}window.addEventListener('hashchange',sync);sync();window.addEventListener('ml-pathway',e=>{const ids=e.detail||[];sidebar.querySelectorAll('.ml-sidebar-part').forEach(d=>d.classList.toggle('is-route',ids.includes(d.dataset.part.replace('part-',''))))})})();
 
/* Shared learning workspace: search, focus, context and sequential navigation. */
(()=>{"use strict";
const body=document.body,header=body.querySelector(':scope > header'),main=body.querySelector(':scope > main'),top=header?.querySelector('.ml-topline');if(document.documentElement.classList.contains('ml-embedded')||!header||!main||!top||document.getElementById('ml-workspace-tools'))return;
body.classList.add('ml-learning-workspace');
// The tab strip scrolls horizontally on narrow screens. Leave deep links and
// the document scroll position alone when revealing the selected tab.
const tabs = header.querySelector('[data-header-tabs]');
const selectedTab = tabs?.querySelector('a[aria-current="page"]');
if (selectedTab) {
  function revealTab() {
    if (tabs.scrollWidth <= tabs.clientWidth) return;
    const item = selectedTab.getBoundingClientRect(), strip = tabs.getBoundingClientRect();
    if (item.left < strip.left) tabs.scrollLeft += item.left - strip.left;
    else if (item.right > strip.right) tabs.scrollLeft += item.right - strip.right;
  }
  revealTab();
  window.addEventListener('pageshow', revealTab);
  window.addEventListener('resize', revealTab, {passive:true});
}
const path=location.pathname.split('/').pop()||'index.html';
const create=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const anchor=(text,href,cls)=>{const a=create('a',cls,text);a.href=href;return a};
const btn=(text,cls,label)=>{const b=create('button',cls,text);b.type='button';if(label)b.setAttribute('aria-label',label);return b};
const icons={search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',focus:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',contents:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>'};
function iconButton(key,text){const b=btn('', 'ml-workspace-button',text);b.title=text;b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg><span>'+text+'</span>';return b}
const tools=create('div','ml-workspace-tools');tools.id='ml-workspace-tools';const search=iconButton('search','Search'),focus=iconButton('focus','Focus');focus.id='ml-focus-toggle';tools.append(search,focus);top.append(tools);
const allLabs=[...document.querySelectorAll('#ml-sidebar .ml-sidebar-labs a:not(.ml-sidebar-overview)')].map(a=>({title:a.textContent,url:a.getAttribute('href'),group:a.closest('.ml-sidebar-part').querySelector('summary span:last-child').textContent}));
const resources=[['Learning Atlas','atlas.html','map roadmap connections'],['Learning resources','resources.html','mathematics foundations'],['Python','python-foundations.html','programming numpy'],['Linear algebra','linear-algebra.html','eigenvectors matrix vectors projections'],['Probability','probability.html','bayes uncertainty distributions'],['Calculus & ODEs','calculus-odes.html','derivative gradient differential equations'],['Statistics & inference','statistics-inference.html','sampling estimation'],['Mathematical optimisation','mathematical-optimisation.html','gradient descent loss'],['Information theory','information-theory.html','entropy information gain'],['Discrete mathematics','discrete-mathematics.html','graphs logic'],['Dataset library','datasets.html','public data'],['Mathematical notation','notation.html','symbols equations'],['Revision handbook','handbook.html','revision'],['Recommended reading','references.html','papers books'],['Stories','ml-stories.html','history'],['About','about.html','project']];
const aliases={'svm.html':'margin support vector kernel classification','dimensionality-reduction.html':'PCA eigenvectors projection variance','clustering.html':'k means hierarchical distance similarity','linear-regression.html':'least squares loss slope','logistic-regression.html':'sigmoid log odds classification','classification-evaluation.html':'ROC AUC precision recall F1 confusion matrix threshold','decision-trees.html':'entropy Gini information gain pruning','knn.html':'nearest neighbour distance similarity','reinforcement-learning.html':'reward agent policy Q learning','regularisation.html':'ridge lasso overfitting lambda','bayesian-learning.html':'conditional probability Bayes prior posterior','hidden-markov-models.html':'HMM state transition emission','causal-inference.html':'confounding counterfactual intervention','neural-dynamics.html':'neural ODE PINN scientific machine learning continuous dynamics state space residual physics','neural-networks.html':'ANN MLP perceptron ReLU sigmoid activation backpropagation XOR Adam','convolutional-learning.html':'CNN convolution kernel filters pooling segmentation residual ResNet','neural-sequences.html':'RNN LSTM GRU BPTT recurrent sequence memory','transformers.html':'attention QKV causal mask BERT GPT positional multihead','representation-learning.html':'autoencoder contrastive masked self supervised embeddings SimCLR','knowledge-graphs.html':'RDF OWL SPARQL SHACL ontology triples TransE GNN GCN GraphSAGE GAT RotatE DistMult','generative-models.html':'GAN VAE ELBO diffusion DDPM normalising flows latent sampling','foundation-models.html':'transfer fine tuning LoRA adapters pretraining linear probe','knowledge-grounded-ai.html':'LLM RAG GraphRAG retrieval grounded AI hallucinations token decoding'};
// Rank short names and problem descriptions alongside the formal catalogue titles.
const topics={
 'intelligence':'ai artificial intelligence beginner introduction first experiment rule fan basics automation machine learning',
 'data-splitting':'train test split validation leakage preprocessing missing values feature selection sampling normalisation',
 'knn':'knn k nearest neighbours nearest neighbour classification distance euclidean manhattan scaling similarity',
 'linear-regression':'ols least squares predict a number predict house prices slope intercept residuals rmse mse continuous prediction',
 'logistic-regression':'logit predict a class classify classification binary probability sigmoid log loss cross entropy',
 'classification-evaluation':'accuracy metrics confusion matrix precision recall specificity f1 f score threshold spam roc auc imbalanced classes false positives evaluate classification classifier',
 'regularisation':'regularisation l1 l2 penalty bias variance cross validation overfit overfitting',
 'decision-trees':'cart tree gini entropy pruning forest feature importance',
 'ensemble-learning':'random forest forests voting boosting bagging adaboost gradient boosting xgboost',
 'svm':'svm svc support vector machine machines kernels rbf c gamma margins classification',
 'gaussian-processes':'gp gaussian process regression covariance uncertainty kernels',
 'clustering':'kmeans k means k mean centroid dbscan hierarchical clustering dendrogram silhouette unsupervised find groups group similar data cluster',
 'probabilistic-clustering':'gmm em expectation maximisation gaussian mixtures soft clusters',
 'dimensionality-reduction':'pca principal component analysis reduce dimensions features eigenvectors projection tsne t sne umap visualise high dimensional data',
 'anomaly-detection':'detect outliers find unusual data fraud isolation forest anomaly anomalies',
 'graph-learning':'graph networks nodes links edges message passing gnn',
 'probabilistic-graphical-models':'pgm bayesian networks graphical model conditional independence',
 'probabilistic-networks':'boolean networks dynamic state transitions',
 'time-series':'forecasting trends forecast sequence time series arima dynamics',
 'causal-inference':'cause effect causality correlation confounders treatment',
 'neural-networks':'deep learning nn dl deep neural network learn weights gradients backprop',
 'convolutional-learning':'deep learning cnn images computer vision convolutional neural networks classify images',
 'neural-sequences':'deep learning rnn recurrent neural networks sequences',
 'transformers':'deep learning transformer attention nlp language models',
 'representation-learning':'deep learning encoding features embeddings',
 'knowledge-graphs':'semantic data knowledge graph reasoning ontology',
 'generative-models':'deep learning generative ai generate data images diffusion',
 'foundation-models':'deep learning llm large language model transfer learning',
 'knowledge-grounded-ai':'large language models llm retrieval augmented generation chatbots',
 'optimisation':'optimisation sgd gradient descent learning rate search genetic algorithms',
 'reinforcement-learning':'rl q learning rewards agent bandits policy learn actions',
 'data-ethics-privacy':'bias ethics fairness privacy explainability discrimination',
 'model-comparison':'compare algorithms models capstone research experiments notebook validation benchmark choose best model'
};
const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/k[ -]+nn\b/g,'knn').replace(/neighbor/g,'neighbour')
 .replace(/([a-z])iz(e|ation)/g,'$1is$2').replace(/k[\s-]*means\b/g,'kmeans')
 .replace(/[^a-z0-9]+/g,' ').trim();
const stop=new Set('i a an do does can should to and or for in of me how my is it the with want need what which find learn about lab labs show using use'.split(' '));
function rank(x,terms,query){
 const name=normalize(x.title),topic=normalize(x.keywords),group=normalize(x.group);
 let score=query&&name===query?100:0;
 if(query&&topic.startsWith(query+' '))score+=15;
 if(terms.includes('colab')&&x.url==='python-foundations.html')score+=20;
 if((query==='deep learning'||query==='dl')&&x.url==='neural-networks.html')score+=20;
 for(const term of terms){
   const value=[name,topic,group].reduce((best,s,i)=>{
     const words=s.split(' '),weight=[12,9,2][i];
     return Math.max(best,words.includes(term)?weight:term.length>1&&words.some(w=>w.startsWith(term))?weight/2:0);
   },0);
   if(!value)return -1;
   score+=value;
 }
 return score-(terms.length&&x.planned?1:0);
}
const catalog=[...allLabs.map(x=>({...x,planned:x.url.includes('#'),keywords:[topics[x.url.slice(0,-5)],aliases[x.url],x.url.includes('#')?'planned':'python colab notebook notebooks jupyter'].join(' ')})),
 ...resources.map(([title,url,keywords])=>({title,url,keywords:keywords+(title==='Python'?' colab notebooks jupyter getting started':''),group:'Learning resources & site pages'})),
 {title:'Experiment gallery',url:'intelligence.html#experiments',group:'The Intelligence Laboratory',keywords:'simulations animations motion'},
 {title:'Feedback & contributions',url:'feedback.html',group:'About MLTools',keywords:'contact report error contribute'}];
const dialog=create('dialog','ml-search-dialog');dialog.setAttribute('aria-label','Search MLTools');const form=create('div','ml-search-top');const field=create('input','ml-search-field');field.type='search';field.placeholder='Try KNN, accuracy or predict a number';field.setAttribute('aria-label','Search topics');const dismiss=btn('×','ml-search-dismiss','Close search');form.append(field,dismiss);const results=create('div','ml-search-results');const hint=create('p','ml-search-hint','Search topic names and selected concept keywords. ↑ ↓ to navigate · Enter to open · Esc to close');hint.setAttribute('role','status');dialog.append(form,results,hint);body.append(dialog);let matches=[],active=0;
function render(){
 const query=normalize(field.value),terms=query.split(' ').filter(t=>t&&!stop.has(t));
 matches=catalog.map(item=>({item,score:rank(item,terms,query)})).filter(m=>m.score>=0)
  .sort((a,b)=>b.score-a.score).map(m=>m.item);
 if(terms.some(t=>['colab','python','notebook','notebooks','jupyter'].includes(t))){
  matches=matches.map(x=>Object.hasOwn(topics,x.url.slice(0,-5))?{...x,url:x.url+'#ml-colab-fold',group:'Python & Colab · '+x.group}:x);
 }
 if(body.classList.contains('ml-home-course')){
  const guided=new Set([...document.querySelectorAll('#ml-sidebar .ml-sidebar-labs a[href$="?route=guided"]')].map(a=>a.getAttribute('href').split('?')[0]));
  matches=matches.map(x=>guided.has(x.url)?{...x,url:x.url+'?route=guided'}:x);
 }
 active=0;results.replaceChildren();
 matches.forEach((x,i)=>{const a=anchor('',x.url,'ml-search-result');a.append(create('strong','',x.title),create('small','',(x.planned?'Planned · ':'')+x.group));a.dataset.index=i;results.append(a)});
 if(!matches.length)results.append(create('p','ml-search-empty','No matches. Try a shorter term such as KNN, accuracy or PCA.'));
 hint.textContent=matches.length+' results · Use the arrow keys and Enter to open a topic. Esc closes search.';
 highlight()
}
function highlight(){[...results.querySelectorAll('a')].forEach((a,i)=>a.classList.toggle('is-active',i===active))}
function openSearch(){if(!dialog.open){dialog.showModal();field.value='';render();field.focus()}}
results.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close()});search.addEventListener('click',openSearch);dismiss.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});field.addEventListener('input',render);field.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return}if(!matches.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();active=(active+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;highlight();results.children[active]?.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();dialog.close();location.href=matches[active].url}});dialog.addEventListener('close',()=>search.focus({preventScroll:true}));document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
let wasOpen=false;const exit=btn('Exit focus mode','ml-focus-exit');body.append(exit);function setFocus(on){const toggle=top.querySelector('.ml-sidebar-toggle');if(on){wasOpen=toggle?.getAttribute('aria-expanded')==='true';if(wasOpen)toggle.click()}body.classList.toggle('ml-focus-mode',on);focus.setAttribute('aria-pressed',String(on));if(!on&&wasOpen&&toggle?.getAttribute('aria-expanded')!=='true')toggle.click();if(on)exit.focus({preventScroll:true});else (document.getElementById('learn-more')||focus).focus({preventScroll:true})}focus.setAttribute('aria-pressed','false');focus.onclick=()=>setFocus(!body.classList.contains('ml-focus-mode'));exit.onclick=()=>setFocus(false);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&body.classList.contains('ml-focus-mode'))setFocus(false)});
const bridges={
  "intelligence.html": "Intelligence requires evidence of learning: how can we separate observations used to learn from those used to judge a model?",
  "data-splitting.html": "With a fair evaluation protocol in place, begin with a simple predictor that learns by comparing nearby examples.",
  "knn.html": "Neighbourhoods predict locally; linear regression instead learns a global relationship between measurements and a numerical outcome.",
  "linear-regression.html": "A fitted line predicts a continuous quantity; a logistic transformation turns a score into a class probability.",
  "logistic-regression.html": "A probability model describes uncertainty in predictions; Bayesian learning shows how evidence can update uncertainty about unknown quantities.",
  "bayesian-learning.html": "Probabilistic predictions are useful only when evaluated appropriately, so distinguish probability scores from thresholded decisions.",
  "classification-evaluation.html": "Independent evaluation reveals when a model fits training data too closely; regularisation offers ways to control that complexity.",
  "regularisation.html": "Instead of constraining coefficients, decision trees control flexibility through the depth and structure of their learned questions.",
  "decision-trees.html": "One tree can be unstable; combining diverse trees or other predictors can reduce errors and improve generalisation.",
  "ensemble-learning.html": "Ensembles combine several decision rules; support vector machines seek a single boundary with a useful margin.",
  "svm.html": "Kernels describe similarities without explicitly expanding features; Gaussian processes use covariance kernels to model uncertain functions.",
  "gaussian-processes.html": "Probabilistic prediction models explain observed targets; clustering asks whether unlabelled observations have structure of their own.",
  "clustering.html": "Hard assignments choose one group for each observation; probabilistic clustering represents uncertainty through soft membership.",
  "probabilistic-clustering.html": "Mixture models describe hidden groups; dimensionality reduction asks which smaller set of coordinates can preserve important structure.",
  "dimensionality-reduction.html": "Representations and reconstruction errors can reveal observations that differ from a learned reference pattern.",
  "anomaly-detection.html": "An observation may be unusual because of its relationships rather than its individual measurements, motivating graph-based learning.",
  "graph-learning.html": "A graph describes connections; probabilistic graphical models use graph structure to represent dependencies among random variables.",
  "probabilistic-graphical-models.html": "Conditional dependencies describe a distribution; Boolean and probabilistic networks use logical rules to describe how system states evolve.",
  "probabilistic-networks.html": "State-transition rules describe changing systems; hidden Markov models infer states that are not directly observed.",
  "hidden-markov-models.html": "Latent-state models describe sequences; time-series methods broaden the study of forecasting and dynamical evolution.",
  "time-series.html": "Temporal order helps predict future outcomes, but it does not establish what would happen under an intervention.",
  "causal-inference.html": "Causal questions require explicit assumptions; neural networks provide flexible prediction functions, which still need separate causal evidence.",
  "neural-networks.html": "A dense neural layer combines inputs; convolution shares a learned local filter across spatial positions.",
  "convolutional-learning.html": "Spatial models exploit neighbouring pixels; recurrent models exploit ordered observations and carry information across time.",
  "neural-sequences.html": "Recurrent models carry information through a hidden state; attention lets positions combine relevant information more directly.",
  "transformers.html": "Contextual representations can be learned from the data themselves through masked prediction, reconstruction or contrastive objectives.",
  "representation-learning.html": "Learned vectors represent observations; knowledge graphs add explicit entities, relationships and relational learning.",
  "knowledge-graphs.html": "Relational models learn from structured facts; generative models learn distributions from which new observations can be sampled.",
  "generative-models.html": "A learned generative or predictive model may contain reusable features, enabling transfer rather than learning every task from scratch.",
  "foundation-models.html": "Pretrained models can generate useful responses; knowledge-grounded AI asks how to connect their claims to verifiable evidence.",
  "knowledge-grounded-ai.html": "Retrieval and model selection involve search under constraints; optimisation studies how to improve an objective systematically.",
  "optimisation.html": "Optimisation finds better candidate solutions; reinforcement learning extends this idea to actions whose consequences unfold over time.",
  "reinforcement-learning.html": "A policy may maximise its reward without serving the intended goal, making fairness, privacy and responsible oversight essential.",
  "data-ethics-privacy.html": "Responsible evaluation requires reproducible evidence, so bring the entire curriculum together in controlled scientific investigations.",
  "model-comparison.html": "Use your research findings to revisit the relevant laboratory, refine the hypothesis and design a stronger independent investigation."
};
const idx=allLabs.findIndex(l=>l.url.split('#')[0]===path&&(!l.url.includes('#')||l.url.endsWith(location.hash)&&location.hash));if(idx>=0){const item=allLabs[idx];const crumb=create('div','ml-workspace-breadcrumb');crumb.append(anchor('Curriculum','index.html'),create('span','',' / '),anchor(item.group,'index.html#'+document.querySelector('#ml-sidebar .ml-sidebar-labs a[href="'+item.url+'"]')?.closest('.ml-sidebar-part')?.dataset.part),create('span','',' / '),create('span','',item.title));main.prepend(crumb);const next=create('div','ml-workspace-next');const isPublished=Object.hasOwn(bridges,item.url);
if(isPublished){
 const published=allLabs.filter(l=>Object.hasOwn(bridges,l.url)),i=published.indexOf(item),previous=published[i-1],following=published[i+1];
 next.classList.add('ml-concept-bridge');next.id='ml-concept-bridge';next.setAttribute('aria-label','Continue learning');
 next.append(create('small','ml-bridge-kicker',following?'CONTINUE LEARNING':'RETURN TO THE CURRICULUM'),create('p','ml-bridge-text',bridges[item.url]));
 const links=create('div','ml-bridge-links');
 if(previous){const a=anchor('← '+previous.title,previous.url,'ml-bridge-prev');a.rel='prev';links.append(a)}
 if(following){const a=anchor(following.title+' →',following.url,'ml-bridge-next');a.rel='next';links.append(a)}else links.append(anchor('Explore the curriculum →','index.html','ml-bridge-next'));
 next.append(links);
}else{
 if(idx>0){const a=anchor('← '+allLabs[idx-1].title,allLabs[idx-1].url);a.rel='prev';next.append(a)}
 if(idx<allLabs.length-1){const a=anchor(allLabs[idx+1].title+' →',allLabs[idx+1].url);a.rel='next';next.append(a)}
}
main.append(next)}
const sectionLinks=[];const seen=new Set();for(const s of main.querySelectorAll('section[id]')){const h=s.querySelector('h2');if(!h||seen.has(s.id))continue;seen.add(s.id);sectionLinks.push({id:s.id,title:h.textContent.trim()})}
if(sectionLinks.length>=3&&path!=='index.html'){const contents=iconButton('contents','Contents');tools.append(contents);const panel=create('aside','ml-local-contents');panel.id='ml-local-contents';panel.hidden=true;panel.setAttribute('aria-label','On this page');const head=create('div','ml-local-head');head.append(create('strong','','On this page'));const close=btn('×','ml-search-dismiss','Close contents');head.append(close);panel.append(head);function setContents(on){panel.hidden=!on;contents.setAttribute('aria-expanded',String(on));if(on)close.focus();else contents.focus({preventScroll:true})}contents.setAttribute('aria-controls',panel.id);contents.setAttribute('aria-expanded','false');contents.onclick=()=>setContents(panel.hidden);close.onclick=()=>setContents(false);for(const x of sectionLinks){const a=anchor(x.title,'#'+x.id);a.addEventListener('click',e=>{const target=document.getElementById(x.id);if(!target)return;const guide=[...document.querySelectorAll('[data-ml-jump]')].find(b=>b.dataset.mlJump===x.id);const existing=[...document.querySelectorAll('#tabs a')].find(b=>b.getAttribute('href')==='#'+x.id);if(guide||existing){e.preventDefault();(guide||existing).click()}else if(target.hidden){return}else{let d=target.closest('details');if(d)d.open=true}setContents(false)});panel.append(a)}body.append(panel)}
})();

/* MLTools visual opening: one scientific idea before the detailed lesson. */
(()=>{'use strict';const main=document.querySelector('body > main'),page=location.pathname.split('/').pop();if(!main||page==='svm.html'||main.querySelector('.ml-visual-opening'))return;
const blue='#1769aa',orange='#bd7442',navy='#10254a',gold='#a18546',teal='#087c69',grey='#64748b',light='#e2e6e9';
const R=n=>Array.from({length:n},(_,i)=>i);let parts=[];const add=(tag,attrs,content='')=>{parts.push('<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'>'+content+'</'+tag+'>')};
const line=(x1,y1,x2,y2,stroke=grey,w=1.5,dash='')=>add('line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash});
const dot=(cx,cy,fill=blue,r=5,stroke='none')=>add('circle',{cx,cy,r,fill,stroke,'stroke-width':2});
const text=(x,y,t,fill=navy,size=12,anchor='middle')=>add('text',{x,y,fill,'font-size':size,'text-anchor':anchor},t);
const rect=(x,y,width,height,fill='#fff',stroke='none',rx=5)=>add('rect',{x,y,width,height,fill,stroke,rx});
const path=(d,stroke=navy,w=2,fill='none',dash='')=>add('path',{d,stroke,'stroke-width':w,fill,'stroke-dasharray':dash});
const poly=(p,col=navy,w=2,dash='')=>add('polyline',{points:p.map(v=>v.join(',')).join(' '),stroke:col,'stroke-width':w,fill:'none','stroke-dasharray':dash,'stroke-linejoin':'round'});
const ellipse=(cx,cy,rx,ry,col,angle=0)=>add('ellipse',{cx,cy,rx,ry,fill:col,'fill-opacity':.1,stroke:col,'stroke-width':1.8,transform:'rotate('+angle+' '+cx+' '+cy+')'});
const arrow=(x,y,u,v,col=grey,w=1.7)=>{line(x,y,u,v,col,w);const a=Math.atan2(v-y,u-x);path('M'+u+' '+v+' L'+(u-9*Math.cos(a-.45))+' '+(v-9*Math.sin(a-.45))+' L'+(u-9*Math.cos(a+.45))+' '+(v-9*Math.sin(a+.45))+'Z',col,1,col)};
const box=(x,y,w,h,t,col=blue)=>{rect(x,y,w,h,'#fff',col);text(x+w/2,y+h/2+4,t,col,13)};
const axes=(x=52,y=24,w=595,h=260,xlabel='Feature 1',ylabel='Feature 2')=>{rect(x,y,w,h,'#fafbf9');for(let i=0;i<=6;i++){line(x+i*w/6,y,x+i*w/6,y+h,light,1);line(x,y+i*h/6,x+w,y+i*h/6,light,1)}line(x,y+h,x+w,y+h,grey);line(x,y,x,y+h,grey);text(x+w/2,y+h+25,xlabel,grey);add('text',{x:x-28,y:y+h/2,fill:grey,'font-size':12,'text-anchor':'middle',transform:'rotate(-90 '+(x-28)+' '+(y+h/2)+')'},ylabel)};
const legend=(items,y=332)=>items.forEach(([label,col],i)=>{const x=60+i*190;dot(x,y-4,col,4);text(x+12,y,label,grey,11,'start')});
const scatter=(pts,col=blue)=>pts.forEach(p=>dot(p[0],p[1],col,5));
const cloud1=[[120,205],[154,176],[180,221],[210,185],[135,234],[236,212],[183,145]],cloud2=[[390,82],[435,120],[480,70],[520,130],[550,93],[474,160],[580,145]];
const graphNodes=[[130,80],[320,48],[530,100],[460,242],[180,240]];
const defs={
'intelligence.html':['Learn, predict, act','Intelligence connects observations, an internal model and decisions that generate new experience.','A learning loop: observe, learn, predict, act and receive feedback.',()=>{const labels=['Observe','Learn','Predict','Act'];labels.forEach((l,i)=>{box(35+i*165,110,130,62,l,i===3?teal:blue);if(i<3)arrow(165+i*165,141,195+i*165,141)});path('M595 172 V250 H100 V174',gold,2,'none','6 4');arrow(100,205,100,175,gold);text(350,272,'Feedback from experience',gold,14)}],
'data-splitting.html':['Learn from one set, test on another','Separate training, validation and test observations so that evaluation measures generalisation rather than memorisation.','A dataset split into training, validation and held-out test partitions.',()=>{text(350,38,'Available labelled observations',navy,15);for(let i=0;i<30;i++)rect(48+i*20,57,15,28,i<18?blue:i<24?gold:teal);const blocks=[[48,360,'Training · 60%',blue],[408,120,'Validation · 20%',gold],[528,120,'Test · 20%',teal]];blocks.forEach(([x,w,t,c])=>{arrow(x+w/2,90,x+w/2,125,c);rect(x,132,w-5,52,c);text(x+(w-5)/2,162,t,'#fff',12)});text(225,218,'Fit model parameters',blue);text(465,218,'Choose model',gold);text(585,218,'Evaluate once',teal);text(350,272,'Keep the final test data separate from model selection.',grey)}],
'knn.html':['Predict from nearby examples','A new observation receives a class from the labels of its nearest neighbours.','A query point surrounded by its nearest neighbours from two classes.',()=>{axes();scatter(cloud1);scatter(cloud2,orange);scatter([[265,160],[295,195],[310,123]],blue);scatter([[340,142],[362,190],[380,210]],orange);const q=[310,169],near=[[295,195],[340,142],[265,160],[310,123],[362,190]];add('circle',{cx:q[0],cy:q[1],r:57,fill:'#c7a64b','fill-opacity':.10,stroke:gold,'stroke-width':2,'stroke-dasharray':'5 4'});near.forEach(p=>line(...q,...p,gold,1.5));dot(...q,navy,8,'white');text(310,97,'k = 5',gold,13);legend([['Class A',blue],['Class B',orange],['Query',navy]])}],
'linear-regression.html':['Fit a relationship','Choose a line that makes the squared vertical prediction errors as small as possible.','A regression line and vertical residuals from observations.',()=>{axes(52,24,595,260,'Feature x','Target y');const pts=[[100,240],[160,214],[230,220],[290,150],[365,170],[440,100],[505,119],[575,53]];const f=x=>274-.36*x;line(52,f(52),647,f(647),navy,3);pts.forEach(([x,y])=>{line(x,y,x,f(x),orange,1.8,'4 3');dot(x,y,blue,6)});legend([['Observed values',blue],['Residuals',orange],['Fitted line',navy]])}],
'logistic-regression.html':['Turn a score into a probability','The sigmoid transforms a linear score into a probability between zero and one.','A sigmoid probability curve with a classification threshold.',()=>{axes(52,24,595,260,'Linear score z','Probability');const p=x=>1/(1+Math.exp(-x));poly(R(101).map(i=>{const z=-6+i*.12;return[52+i*5.95,284-260*p(z)]}),blue,3);line(52,154,647,154,gold,1.6,'5 4');line(349.5,24,349.5,284,gold,1.6,'5 4');text(90,142,'0.5',gold);text(350,42,'Decision threshold',gold);text(82,39,'1',grey);text(82,276,'0',grey);legend([['Predicted probability',blue],['Threshold',gold]])}],
'bayesian-learning.html':['Update a belief with evidence','Bayes’ rule combines a prior belief with the likelihood of new evidence to produce a posterior belief.','A prior distribution updated to a narrower posterior after observing evidence.',()=>{axes(52,24,595,260,'Possible parameter value','Relative density');const curve=(m,s,a)=>R(101).map(i=>{const x=i/100;return[52+595*x,284-a*Math.exp(-.5*((x-m)/s)**2)]});poly(curve(.37,.22,140),blue,3);poly(curve(.66,.11,215),teal,3);arrow(285,105,410,105,gold,2);text(350,88,'New evidence',gold);legend([['Prior',blue],['Posterior',teal]])}],
'classification-evaluation.html':['Separate predictions from outcomes','A decision threshold trades off missed positive cases against false alarms.','Two overlapping score distributions and a decision threshold.',()=>{axes(52,24,595,260,'Predicted score','Relative frequency');const curve=(m,s)=>R(101).map(i=>[52+595*i/100,284-205*Math.exp(-.5*((i/100-m)/s)**2)]);poly(curve(.34,.15),blue,3);poly(curve(.66,.15),orange,3);line(350,24,350,284,gold,2,'5 4');text(350,42,'Threshold',gold);text(195,65,'Actual negative',blue);text(510,65,'Actual positive',orange);legend([['Negative cases',blue],['Positive cases',orange],['Decision threshold',gold]])}],
'regularisation.html':['Control complexity to generalise','A model should capture the underlying pattern without chasing every fluctuation in the training data.','Simple, appropriately flexible and excessively flexible fitted curves.',()=>{const pts=[[25,120],[65,86],[105,104],[145,65],[185,79]];for(let j=0;j<3;j++){const x=18+j*230;rect(x,52,210,190,'#fafbf9');pts.forEach(([u,v])=>dot(x+u,52+v,blue,4));if(j===0)line(x+12,185,x+200,115,orange,2.4);if(j===1)path('M'+(x+12)+' 185 Q'+(x+100)+' 125 '+(x+200)+' 120',teal,2.8);if(j===2)path('M'+(x+12)+' 190 Q'+(x+35)+' 100 '+(x+65)+' 138 T'+(x+105)+' 156 T'+(x+145)+' 117 T'+(x+185)+' 131 L'+(x+200)+' 90',orange,2.5);text(x+105,32,['Underfit','Generalise','Overfit'][j],j===1?teal:navy,14)}text(350,290,'Regularisation discourages unnecessary complexity.',grey,13)}],
'decision-trees.html':['Split data into purer groups','A decision tree repeatedly asks feature-based questions until the resulting groups are useful for prediction.','A decision tree splits a mixed group into two purer groups.',()=>{box(260,25,180,54,'All observations');arrow(300,80,180,150);arrow(400,80,520,150);text(205,105,'Feature ≤ threshold',grey,11);text(495,105,'Feature > threshold',grey,11);box(70,155,220,55,'Mostly class A',blue);box(410,155,220,55,'Mostly class B',orange);R(8).forEach(i=>{dot(100+i*22,239,i===7?orange:blue,7);dot(440+i*22,239,i===0?blue:orange,7)});legend([['Class A',blue],['Class B',orange]])}],
'ensemble-learning.html':['Combine several models','An ensemble aggregates predictions from multiple learners to reduce error or improve robustness.','Three base learners contribute predictions to an aggregate vote.',()=>{['Tree 1','Tree 2','Tree 3'].forEach((t,i)=>{const x=65+i*225;box(x,40,120,42,t);arrow(x+60,82,x+60,137);box(x,142,120,42,i===1?'Class B':'Class A',i===1?orange:blue);arrow(x+60,184,350,244,grey)});box(250,248,200,48,'Majority vote: A',teal)}],
'gaussian-processes.html':['Predict a function with uncertainty','A Gaussian process gives a distribution over plausible functions, conditioned on observed data.','A posterior mean, uncertainty band, and observed points.',()=>{axes(52,24,595,260,'Input x','Function f(x)');const xs=R(101).map(i=>52+i*5.95),mean=x=>150+42*Math.sin(x*.011),sd=x=>18+35*Math.min(1,Math.min(...[155,350,545].map(v=>Math.abs(x-v)))/100);const p=xs.map(x=>[x,mean(x)-sd(x)]).concat(xs.slice().reverse().map(x=>[x,mean(x)+sd(x)]));add('polygon',{points:p.map(a=>a.join(',')).join(' '),fill:blue,'fill-opacity':.14});poly(xs.map(x=>[x,mean(x)]),navy,3);[155,350,545].forEach(x=>dot(x,mean(x),navy,6));legend([['Posterior mean',navy],['Uncertainty band',blue]])}],
'clustering.html':['Discover groups without labels','Clustering groups observations using similarities rather than known class labels.','Three spatial groups and their estimated centres.',()=>{axes();const g=[cloud1,cloud2,[[325,225],[345,246],[375,218],[400,253],[430,230],[365,195]]];g.forEach((a,i)=>{const x=a.reduce((s,p)=>s+p[0],0)/a.length,y=a.reduce((s,p)=>s+p[1],0)/a.length,col=[blue,orange,teal][i];ellipse(x,y,95,53,col);scatter(a,col);dot(x,y,navy,7,'white')});legend([['Cluster 1',blue],['Cluster 2',orange],['Cluster 3',teal]])}],
'probabilistic-clustering.html':['Membership can be uncertain','A Gaussian mixture assigns each point a probability of belonging to each component.','Two overlapping Gaussian covariance ellipses with ambiguous points between them.',()=>{axes();ellipse(260,163,145,71,blue,-23);ellipse(425,160,145,70,orange,22);scatter([[145,210],[190,185],[220,135],[260,190],[290,115],[215,213]],blue);scatter([[400,111],[435,180],[490,195],[530,133],[555,205],[472,127]],orange);[[325,153],[350,185],[370,132]].forEach(p=>dot(...p,'#8b7393',6));dot(260,163,navy,8,'white');dot(425,160,navy,8,'white');legend([['Component 1',blue],['Component 2',orange],['Uncertain membership','#8b7393']])}],
'dimensionality-reduction.html':['Keep the most informative direction','PCA projects data onto directions that preserve as much variance as possible.','An elongated point cloud projected orthogonally onto its leading principal component.',()=>{axes();const a=[-200,-150,-100,-55,0,45,100,155,200],err=[17,-24,28,-32,19,-14,24,-20,9];line(110,265,590,35,navy,3);a.forEach((t,i)=>{const x=350+t*.88,y=150-t*.47,u=x+err[i]*.47,v=y+err[i]*.88;line(u,v,x,y,gold,1.5,'4 3');dot(u,v,blue,5);dot(x,y,orange,3)});text(520,55,'PC1',navy,14);legend([['Original data',blue],['Projected data',orange],['Projection error',gold]])}],
'anomaly-detection.html':['Find observations that do not fit','An anomaly is unusual relative to an explicitly chosen model of normal structure.','A compact normal cluster and three isolated anomalies.',()=>{axes();ellipse(330,165,150,83,blue,-10);R(25).forEach(i=>{const a=i*2.4,r=20+Math.sqrt(i)*21;dot(330+Math.cos(a)*r,165+Math.sin(a)*r*.5,blue,4)});[[100,65],[575,230],[570,54]].forEach(p=>{dot(...p,orange,7);add('circle',{cx:p[0],cy:p[1],r:13,fill:'none',stroke:gold,'stroke-dasharray':'4 3'})});legend([['Normal observations',blue],['Potential anomalies',orange]])}],
'graph-learning.html':['Learn from connections','A graph model uses both node information and the relationships between nodes.','A directed graph where node size represents importance and arrows carry messages.',()=>{[[0,1],[0,4],[1,2],[2,3],[3,4],[4,2],[2,0]].forEach(([i,j])=>{const a=graphNodes[i],b=graphNodes[j],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);arrow(a[0]+20*dx/l,a[1]+20*dy/l,b[0]-28*dx/l,b[1]-28*dy/l,grey,2)});graphNodes.forEach((p,i)=>{dot(...p,i===2?orange:blue,i===2?27:20,'white');text(p[0],p[1]+4,'ABCDE'[i],'white',14)});text(350,312,'Messages travel along edges; node representations are updated.',grey)}],
'probabilistic-graphical-models.html':['Reason with connected uncertainties','Observing one variable changes beliefs about related variables through their joint distribution.','A Bayesian network of rain, sprinkler and wet grass.',()=>{arrow(160,90,315,205,blue,2);arrow(540,90,385,205,blue,2);[[160,65,'Rain'],[540,65,'Sprinkler'],[350,230,'Wet grass']].forEach(([x,y,t],i)=>{dot(x,y,i===2?gold:blue,34,'white');text(x,y+4,t,'white',12)});text(350,130,'Conditional probability',grey);text(350,292,'Observed evidence updates the probabilities of its possible causes.',grey)}],
'probabilistic-networks.html':['Rules generate state transitions','Local Boolean rules can create fixed points or cycles; random perturbations alter the state probabilities.','Four binary states arranged in a deterministic update cycle.',()=>{const p=[[170,70],[530,70],[530,235],[170,235]];for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);arrow(a[0]+32*dx/l,a[1]+32*dy/l,b[0]-34*dx/l,b[1]-34*dy/l,blue,2.5);dot(...a,'#eef4fa',30,blue);text(a[0],a[1]+5,['00','01','11','10'][i],navy,16)}text(350,145,'Cyclic attractor',gold,16);text(350,165,'Next A = B; next B = NOT A',grey,12);text(350,310,'One update changes both bits simultaneously.',grey)}],
'hidden-markov-models.html':['Infer what cannot be observed','A sequence of noisy observations provides evidence about a sequence of hidden states.','A two-state trellis with a highlighted most probable hidden path.',()=>{const x=i=>90+i*130,y=j=>100+j*125;for(let t=0;t<4;t++)for(let i=0;i<2;i++)for(let j=0;j<2;j++)line(x(t),y(i),x(t+1),y(j),'#b9c5d0',1.2);const p=[0,0,1,1,0];for(let t=0;t<4;t++)line(x(t),y(p[t]),x(t+1),y(p[t+1]),gold,4);for(let t=0;t<5;t++){text(x(t),34,['Umbrella','Umbrella','No umbrella','No umbrella','Umbrella'][t],grey,11);for(let j=0;j<2;j++){dot(x(t),y(j),j?orange:blue,21,'white');text(x(t),y(j)+4,j?'Sun':'Rain','white',11)}text(x(t),280,'t'+(t+1),grey)}legend([['Hidden-state path',gold]])}],
'time-series.html':['Predict the next observation','A forecast uses earlier observations to predict future values while preserving temporal order.','Observed time series followed by a future forecast and widening uncertainty.',()=>{axes(52,24,595,260,'Time','Value');const p=R(32).map(i=>[52+i*14,220-i*3+35*Math.sin(i*.48)]);poly(p,navy,2.8);const x=p[p.length-1][0],y=p[p.length-1][1];line(x,24,x,284,gold,1.7,'5 4');const f=R(12).map(i=>[x+i*(647-x)/11,y-i*3+22*Math.sin(i*.35)]);const band=f.map(([a,b],i)=>[a,b-4-i*4]).concat(f.slice().reverse().map(([a,b],i)=>[a,b+4+(11-i)*4]));add('polygon',{points:band.map(p=>p.join(',')).join(' '),fill:blue,'fill-opacity':.15});poly(f,blue,2.5,'5 4');text(x-10,42,'Last observation',gold,11,'end');legend([['Observed',navy],['Forecast',blue]])}],
'causal-inference.html':['Association is not intervention','A shared cause can create an association even when the treatment itself has little or no effect.','A confounder influences both treatment and outcome; intervention removes the incoming treatment edge.',()=>{box(275,24,150,48,'Confounder',gold);box(70,195,155,52,'Treatment',blue);box(475,195,155,52,'Outcome',teal);arrow(300,72,155,195,grey,2);arrow(400,72,550,195,grey,2);arrow(225,221,475,221,teal,3);text(350,207,'Causal effect',teal,12);text(350,304,'Intervention fixes treatment and removes its incoming arrow.',grey,12)}],
'optimisation.html':['Search for a better solution','Optimisation improves an objective by moving through the space of possible parameters.','Gradient descent steps down a convex loss curve.',()=>{axes(52,24,595,260,'Parameter value','Loss');const f=x=>260-.0018*(x-350)**2;poly(R(101).map(i=>{const x=52+i*5.95;return[x,f(x)]}),navy,3);const a=[90,170,230,275,310,335,350];for(let i=0;i<a.length;i++){dot(a[i],f(a[i]),i===a.length-1?teal:orange,5);if(i<a.length-1)arrow(a[i]+7,f(a[i])+5,a[i+1]-6,f(a[i+1])-5,orange,1.5)}text(350,243,'Minimum',teal,12);legend([['Loss surface',navy],['Search steps',orange]])}],
'reinforcement-learning.html':['Learn by acting and receiving rewards','An agent learns a policy through repeated interactions with an environment.','The agent-environment loop: action, next state and reward.',()=>{box(60,105,180,80,'Agent',blue);box(460,105,180,80,'Environment',teal);arrow(240,120,460,120,navy,2.5);text(350,104,'Action',navy);path('M550 185 V250 H150 V185',gold,2.5);arrow(150,215,150,185,gold,2.5);text(350,273,'Next state and reward',gold,14);text(150,150,'Agent',blue,13);text(550,150,'Environment',teal,13)}],
'data-ethics-privacy.html':['Make responsible decisions','A useful model must be evaluated for harms, privacy and fairness as well as predictive accuracy.','A conceptual decision framework balancing model performance, fairness and privacy.',()=>{const p=[[350,55,'Performance',blue],[150,230,'Fairness',teal],[550,230,'Privacy',orange]];p.forEach(([x,y,t,c])=>{line(x,y,350,162,grey,1.7);dot(x,y,c,42,'white');text(x,y+4,t,'white',12)});dot(350,162,gold,48,'white');text(350,158,'Responsible','white',12);text(350,174,'decision','white',12);text(350,310,'The appropriate trade-offs depend on the task and affected people.',grey,12)}],
'model-comparison.html':['Compare models under the same conditions','A fair comparison uses identical data splits, appropriate metrics and a held-out final evaluation.','Three candidate models are evaluated using the same validation data.',()=>{box(255,22,190,44,'Same training data');['Model A','Model B','Model C'].forEach((t,i)=>{const x=65+i*225;arrow(350,66,x+60,120,grey);box(x,124,120,44,t,[blue,orange,teal][i]);arrow(x+60,168,x+60,218,grey);box(x,222,120,40,'Same metric',[blue,orange,teal][i])});text(350,306,'Select on validation data; evaluate once on the held-out test set.',grey,12)}]
};
const d=defs[page];if(!d)return;d[3]();const section=document.createElement('section');section.id='ml-visual-opening';section.className='ml-visual-opening';const kicker=document.createElement('div');kicker.className='ml-visual-kicker';kicker.textContent='INTERACTIVE LABORATORY';const h=document.createElement('h2');h.textContent=d[0];const p=document.createElement('p');p.textContent=d[1];const fig=document.createElement('figure');fig.innerHTML='<svg viewBox="0 0 700 350" role="img" aria-labelledby="ml-opening-svg-title" xmlns="http://www.w3.org/2000/svg"><title id="ml-opening-svg-title">'+d[2]+'</title>'+parts.join('')+'</svg>';const caption=document.createElement('figcaption');caption.textContent='Conceptual illustration · '+d[2];fig.append(caption);section.append(kicker,h,p,fig);const jump=document.createElement('button');jump.type='button';jump.className='ml-opening-jump';jump.textContent='Continue to the laboratory ↓';jump.onclick=()=>{const target=section.nextElementSibling;if(target){target.scrollIntoView({block:'start',behavior:'auto'});const heading=target.querySelector('h2,h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}}};section.append(jump);const crumb=main.querySelector(':scope > .ml-workspace-breadcrumb');if(crumb)crumb.after(section);else main.prepend(section);document.body.classList.add('ml-has-visual-opening');
})();