/* Research laboratory: guided investigations, real computed plots, local research records. */
(()=>{
"use strict";
const R=window.MLResearch,C=window.MLCapstone,A=window.MLApplied;if(!R||!C||!A)return;
const $=id=>document.getElementById(id),E=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const fmt=(v,d=3)=>Number.isFinite(v)?Number(v).toFixed(d):"—",palette=["#1769aa","#087c69","#bd7442","#79649a","#a18546","#4f6479"];
const taskNames={classification:"Classification",regression:"Regression",sweep:"Controlled comparison",clustering:"Clustering",representation:"Dimensionality reduction",anomaly:"Anomaly detection",optimisation:"Optimisation"};
const NS="http://www.w3.org/2000/svg";
function S(tag,attrs={},txt){let e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(txt!==undefined)e.textContent=txt;return e}
function table(host,headers,rows){const wrap=E("div","cap-scroll"),t=E("table","research-table"),head=E("thead"),tr=E("tr");headers.forEach(h=>{let x=E("th","",h);x.scope="col";tr.append(x)});head.append(tr);t.append(head);const b=E("tbody");rows.forEach(r=>{const tr=E("tr");r.forEach(v=>tr.append(E("td","",String(v))));b.append(tr)});t.append(b);wrap.append(t);host.append(wrap)}
function graph(host,title,caption){const f=E("figure","research-plot"),svg=S("svg",{viewBox:"0 0 620 340",role:"img","aria-label":title,xmlns:NS});svg.append(S("title",{},title));f.append(svg,E("figcaption","",caption));host.append(f);return svg}
function axes(svg,xlab,ylab,lo,hi,xlabels){const L=64,T=25,W=528,H=250;const X=i=>L+i/Math.max(1,xlabels.length-1)*W,Y=v=>T+H-(v-lo)/(hi-lo||1)*H;svg.append(S("rect",{x:L,y:T,width:W,height:H,fill:"#fafbf9",stroke:"#d9dde4"}));
for(let i=0;i<=4;i++){let v=lo+(hi-lo)*i/4,y=Y(v);svg.append(S("path",{d:"M"+L+" "+y+"H"+(L+W),stroke:"#e2e6e9"}),S("text",{x:L-8,y:y+4,"text-anchor":"end",fill:"#526176","font-size":11},fmt(v,Math.abs(hi-lo)<2?2:1)))}
xlabels.forEach((v,i)=>svg.append(S("text",{x:X(i),y:292,"text-anchor":i===0?"start":i===xlabels.length-1?"end":"middle",fill:"#526176","font-size":11},v)));
svg.append(S("text",{x:L+W/2,y:325,"text-anchor":"middle",fill:"#526176","font-size":12},xlab),S("text",{x:15,y:T+H/2,transform:"rotate(-90 15 "+(T+H/2)+")","text-anchor":"middle",fill:"#526176","font-size":12},ylab));return {X,Y}}
function legend(host,labels){let l=E("div","research-legend");labels.forEach((name,i)=>{const item=E("span",""),swatch=E("i","");swatch.style.background=palette[i%palette.length];item.append(swatch,document.createTextNode(name));l.append(item)});host.append(l)}
function seriesPlot(host,series,xlabels,xlab,ylab,caption,{zero=false}={}){
 const data=series.flatMap(s=>s.points.flatMap(p=>[p.mean-(p.sd||0),p.mean+(p.sd||0)])),lo=zero?Math.min(0,...data):Math.min(...data),hi=Math.max(...data,lo+1e-6);
 const svg=graph(host,ylab+" by "+xlab,caption),{X,Y}=axes(svg,xlab,ylab,lo,hi,xlabels);
 series.forEach((s,j)=>{const color=palette[j%palette.length];svg.append(S("polyline",{points:s.points.map((p,i)=>X(i)+","+Y(p.mean)).join(" "),stroke:color,"stroke-width":2.2,fill:"none"}));s.points.forEach((p,i)=>{if(p.sd){let a=Y(p.mean-p.sd),b=Y(p.mean+p.sd);svg.append(S("path",{d:"M"+X(i)+" "+a+"V"+b+"M"+(X(i)-4)+" "+a+"H"+(X(i)+4)+"M"+(X(i)-4)+" "+b+"H"+(X(i)+4),stroke:color,"stroke-width":1.4,fill:"none"}))}const c=S("circle",{cx:X(i),cy:Y(p.mean),r:4,fill:color,stroke:"white"});c.append(S("title",{},s.label+": "+fmt(p.mean)+" (SD "+fmt(p.sd||0)+")"));svg.append(c)})});legend(host,series.map(s=>s.label));
}
function scatter(host,points,labels,centres,title,caption,limits=null,xname="PC1",yname="PC2"){
 const all=points.concat(centres||[]),minX=limits?.[0]??Math.min(...all.map(p=>p[0])),maxX=limits?.[1]??Math.max(...all.map(p=>p[0])),minY=limits?.[2]??Math.min(...all.map(p=>p[1])),maxY=limits?.[3]??Math.max(...all.map(p=>p[1]));
 const X=v=>65+(v-minX)/(maxX-minX||1)*520,Y=v=>270-(v-minY)/(maxY-minY||1)*235,svg=graph(host,title,caption);
 svg.append(S("rect",{x:65,y:35,width:520,height:235,fill:"#fafbf9",stroke:"#d9dde4"}));
 for(let i=0;i<=4;i++){let x=minX+(maxX-minX)*i/4,y=minY+(maxY-minY)*i/4;svg.append(S("path",{d:"M"+X(x)+" 35V270M65 "+Y(y)+"H585",stroke:"#e2e6e9"}),S("text",{x:X(x),y:288,"text-anchor":"middle",fill:"#526176","font-size":10},fmt(x,1)),S("text",{x:57,y:Y(y)+4,"text-anchor":"end",fill:"#526176","font-size":10},fmt(y,1)))}
 points.forEach((p,i)=>{let c=S("circle",{cx:X(p[0]),cy:Y(p[1]),r:4.7,fill:palette[(labels?.[i]||0)%palette.length],stroke:"white","stroke-width":1});c.append(S("title",{},"Validation point "+(i+1)+(labels?" · cluster "+(labels[i]+1):"")));svg.append(c)});
 (centres||[]).forEach((p,i)=>{const x=X(p[0]),y=Y(p[1]);svg.append(S("path",{d:"M"+(x-6)+" "+y+"H"+(x+6)+"M"+x+" "+(y-6)+"V"+(y+6),stroke:palette[i%palette.length],"stroke-width":3}))});
 svg.append(S("text",{x:325,y:321,"text-anchor":"middle",fill:"#526176","font-size":12},xname),S("text",{x:15,y:153,transform:"rotate(-90 15 153)","text-anchor":"middle",fill:"#526176","font-size":12},yname))
}
function renderClustering(host,r){table(host,["Method","Validation silhouette ↑","Mean squared centre distance ↓","Assigned counts"],r.models.map(m=>[m.label,fmt(m.silhouette),fmt(m.meanSquaredDistance),m.counts.join(" / ")]));const p=r.points.concat(...r.models.map(m=>m.centres)),lim=[Math.min(...p.map(x=>x[0])),Math.max(...p.map(x=>x[0])),Math.min(...p.map(x=>x[1])),Math.max(...p.map(x=>x[1]))];const grid=E("div","research-two");host.append(grid);for(const m of r.models){let pane=E("div","research-pane");pane.append(E("h4","",m.label));scatter(pane,r.points,m.labels,m.centres,m.label+" validation assignments","Common training-fitted 2D PCA view. Crosses are fitted centres; assignment and metrics use all four features.",lim);grid.append(pane)}}
function renderRepresentation(host,r){table(host,["Representation","Training variance retained","Validation MSE ↓"],r.models.map(m=>[m.label,fmt(m.retained*100,1)+"%",fmt(m.mse,4)]));const grid=E("div","research-two");host.append(grid);for(const m of r.models){let pane=E("div","research-pane");pane.append(E("h4","",m.label));scatter(pane,m.points,null,null,m.label+" projected validation data","Axes are method-specific. Compare reconstruction error in the same four-dimensional measurement space.",null,"Coordinate 1",r.config.k===1?"Zero (one coordinate)":"Coordinate 2");grid.append(pane)}}
function renderAnomaly(host,r){table(host,["Method","Injected anomaly AUC ↑","Precision at alert budget","Recall at alert budget","Alerts"],r.models.map(m=>[m.label,fmt(m.auc),fmt(m.metrics.precision),fmt(m.metrics.recall),m.metrics.tp+m.metrics.fp]));const grid=E("div","research-two");host.append(grid);for(const m of r.models){const pane=E("div","research-pane"),order=m.scores.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v||a.i-b.i),svg=graph(pane,m.label+" ranked anomaly scores","Orange: artificially perturbed record. Blue: unperturbed. Dashed line: alert budget. Score scales differ by method."),lo=0,hi=Math.max(...m.scores,1e-9),a=axes(svg,"Rank (highest score first)","Anomaly score",lo,hi,["1",String(Math.ceil(order.length/2)),String(order.length)]),X=i=>64+i/(order.length-1)*528;order.forEach((v,i)=>{const p=S("circle",{cx:X(i),cy:a.Y(v.v),r:4,fill:r.y[v.i]?"#bd7442":"#1769aa"});p.append(S("title",{},"Record #"+r.ids[v.i]+": "+fmt(v.v)));svg.append(p)});const cutoff=order.filter(v=>m.pred[v.i]).length-.5;svg.append(S("path",{d:"M"+X(cutoff)+" 25V275",stroke:"#a18546","stroke-width":1.6,"stroke-dasharray":"5 4"}));pane.prepend(E("h4","",m.label));grid.append(pane)}}
function renderOptimisation(host,r){
 table(host,["Search strategy","Objective evaluations","Best objective ↓","Best location"],r.models.map(m=>[m.label,m.evaluations,fmt(m.final,5),m.bestPoint.map(v=>fmt(v,2)).join(", ")]));
 const svg=graph(host,"Best objective versus objective evaluations","Every strategy includes the same starting point and uses exactly the selected budget. Lower is better."),hi=Math.max(...r.models.map(m=>m.best[0]),1e-9),a=axes(svg,"Objective evaluations","Best objective",0,hi,["1",String(Math.round(r.config.budget/2)),String(r.config.budget)]),X=i=>64+i/(r.config.budget-1)*528;
 r.models.forEach((m,i)=>svg.append(S("polyline",{points:m.best.map((v,j)=>X(j)+","+a.Y(v)).join(" "),stroke:palette[i],"stroke-width":2.5,fill:"none"})));legend(host,r.models.map(m=>m.label))
}
function renderSweep(host,r){
 const labels=r.config.values.map(v=>r.config.factor==="fraction"||r.config.factor==="positiveFraction"||r.config.factor==="missing"?fmt(Number(v)*100,0)+"%":String(v));
 table(host,["Model",...labels],r.series.map(m=>[m.label,...m.points.map(p=>fmt(p.mean)+(p.n>1?" ± "+fmt(p.sd):""))]));
 seriesPlot(host,r.series,labels,r.config.factor,r.metric==="balanced"?"Balanced accuracy":"MAE (cm)","Mean validation score; whiskers show population SD across the selected seeds, not confidence intervals. Validation records are reused across runs.",{zero:true});
}
const renderers={clustering:renderClustering,representation:renderRepresentation,anomaly:renderAnomaly,optimisation:renderOptimisation,sweep:renderSweep};
const sections={clustering:"research-clustering",representation:"research-representation",anomaly:"research-anomaly",optimisation:"research-optimisation",sweep:"research-sweeps"};
const key="mltools.research.journal.v1";let journal=[],serial=0;
try{const x=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(x))journal=x.filter(r=>r&&typeof r.id==="string"&&r.data&&taskNames[r.data.task]).slice(-30)}catch(_){}
function save(){try{localStorage.setItem(key,JSON.stringify(journal));$("research-storage").textContent="Saved in this browser · last "+journal.length+" runs (maximum 30)."}catch(_){$("research-storage").textContent="Browser storage is unavailable or full. Download your results before leaving."}}
const journalList=$("research-record"),compareA=$("research-reference"),compareB=$("research-compare");
function describe(r){return new Date(r.time).toLocaleString()+" · "+taskNames[r.data.task]+" · "+r.id.slice(-8)}
function options(el,selected,empty){el.replaceChildren();if(empty)el.append(E("option","",empty));if(empty)el.firstChild.value="";journal.slice().reverse().forEach(r=>{let o=E("option","",describe(r));o.value=r.id;el.append(o)});if([...el.options].some(o=>o.value===selected))el.value=selected}
function recordRows(d){
 if(d.task==="sweep")return d.series.flatMap(m=>m.points.map(p=>({model:m.label,factor:String(p.value),metric:d.metric,value:p.mean,sd:p.sd,repeats:p.n})));
 if(d.task==="clustering")return d.models.flatMap(m=>[{model:m.label,metric:"silhouette",value:m.silhouette},{model:m.label,metric:"meanSquaredDistance",value:m.meanSquaredDistance}]);
 if(d.task==="representation")return d.models.flatMap(m=>[{model:m.label,metric:"reconstructionMSE",value:m.mse},{model:m.label,metric:"trainingVarianceRetained",value:m.retained}]);
 if(d.task==="anomaly")return d.models.flatMap(m=>[{model:m.label,metric:"injectedAnomalyAUC",value:m.auc},{model:m.label,metric:"precision",value:m.metrics.precision},{model:m.label,metric:"recall",value:m.metrics.recall}]);
 if(d.task==="optimisation")return d.models.map(m=>({model:m.label,metric:"bestObjective",value:m.final,evaluations:m.evaluations}));
 return d.models.flatMap(m=>Object.entries(m.metrics).map(([metric,value])=>({model:m.label,setting:m.setting,metric,value})));
}
function current(){return journal.find(r=>r.id===journalList.value)}
function inspect(){
 const r=current(),host=$("research-record-detail");host.replaceChildren();
 $("research-notes").value=r?.conclusion||"";$("research-notes").disabled=!r;$("research-save-note").disabled=!r;$("research-delete").disabled=!r;$("research-restore").disabled=!r||r.data.task==="sweep";
 if(!r){host.append(E("p","","Run an investigation to create your first record."));return}
 host.append(E("h4","",taskNames[r.data.task]),E("p","","Hypothesis: "+(r.data.hypothesis||"Not recorded.")));
 const pre=E("pre","research-config",JSON.stringify(r.data.config,null,2));let detail=E("details",""),summary=E("summary","","Exact configuration");detail.append(summary,pre);host.append(detail);
 table(host,["Model","Factor / setting","Metric","Value"],recordRows(r.data).map(row=>[row.model,row.factor??row.setting??"—",row.metric,fmt(row.value,4)]));
 if(r.test){host.append(E("p","cap-note","Locked clean test: "+r.test.label+" · "+r.test.n+" records · "+(r.test.previouslyViewed?"practice, previously revealed":"first recorded reveal")+"; excluded from validation comparisons."));table(host,["Metric","Value"],Object.entries(r.test.metrics).map(([k,v])=>[k,fmt(v,4)]))}
}
function compare(){
 let a=journal.find(r=>r.id===compareA.value),b=journal.find(r=>r.id===compareB.value),host=$("research-comparison");host.replaceChildren();
 if(!a||!b){host.append(E("p","cap-small","Select two recorded runs to compare."));return}
 if(a.data.task!==b.data.task||a.data.task==="sweep"){host.append(E("p","cap-note","Compare two single runs of the same task. Controlled sweeps already contain their own comparison."));return}
 const changed=[...new Set([...Object.keys(a.data.config),...Object.keys(b.data.config)])].filter(k=>JSON.stringify(a.data.config[k])!==JSON.stringify(b.data.config[k]));
 host.append(E("p","cap-note",changed.length?"Changed settings: "+changed.join(", ")+". A difference is not necessarily attributable to one factor.":"Identical recorded configurations. Wall-clock timing may vary."));
 const l=recordRows(a.data),r=recordRows(b.data),out=[];for(const u of l){const v=r.find(w=>w.model===u.model&&w.metric===u.metric);if(v)out.push([u.model,u.metric,fmt(u.value,4),fmt(v.value,4),Number.isFinite(u.value)&&Number.isFinite(v.value)?fmt(v.value-u.value,4):"—"])}
 if(out.length)table(host,["Model","Metric","Reference A","Comparison B","B − A"],out);else host.append(E("p","","No matching model/metric pairs."));
}
function refresh(selected){
 options(journalList,selected||journalList.value);options(compareA,compareA.value,"Reference A");options(compareB,compareB.value,"Comparison B");inspect();compare();save();for(const id of ["research-export-json","research-export-csv","research-export-md"])$(id).disabled=!journal.length
}
function add(data,id){id=id||"run-"+Date.now()+"-"+(++serial);journal.push({id,time:Date.now(),data,conclusion:""});journal=journal.slice(-30);refresh(id)}
window.addEventListener("ml-research-run",e=>add(e.detail.data,e.detail.id));
window.addEventListener("ml-research-test",e=>{const r=journal.find(r=>r.id===e.detail.id);if(r){r.test=e.detail.test;refresh(r.id)}});
journalList.onchange=inspect;compareA.onchange=compare;compareB.onchange=compare;
$("research-save-note").onclick=()=>{const r=current();if(r){r.conclusion=$("research-notes").value;save();$("research-journal-status").textContent="Interpretation saved."}};
$("research-delete").onclick=()=>{const r=current();if(r){journal=journal.filter(x=>x.id!==r.id);refresh();$("research-journal-status").textContent="Selected record deleted."}};
function download(name,text,type){const u=URL.createObjectURL(new Blob([text],{type})),a=E("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function csv(v){let s=v==null?"":String(v);return '"'+s.replace(/"/g,'""')+'"'}
$("research-export-json").onclick=()=>download("mltools-research.json",JSON.stringify({schema:"mltools-research-v1",runs:journal},null,2),"application/json");
$("research-export-csv").onclick=()=>{let rows=[["Run","Task","Model","Setting / factor","Metric","Value","SD","Repeats"]];journal.forEach(r=>recordRows(r.data).forEach(x=>rows.push([r.id,r.data.task,x.model,x.setting??x.factor,x.metric,x.value,x.sd,x.repeats])));download("mltools-validation-results.csv",rows.map(r=>r.map(csv).join(",")).join("\n"),"text/csv;charset=utf-8")};
$("research-export-md").onclick=()=>{let text="# MLTools · Research laboratory\n\nPublic teaching benchmarks; these are not confidential holdouts. Validation scores and synthetic stress experiments are not clinical or deployment evidence.\n";for(const r of journal){text+="\n## "+taskNames[r.data.task]+" · "+r.id+"\n\nHypothesis: "+(r.data.hypothesis||"Not recorded")+"\n\nConfiguration:\n"+JSON.stringify(r.data.config,null,2)+"\n\n"+recordRows(r.data).map(x=>"- "+x.model+" · "+(x.setting??x.factor??"")+" · "+x.metric+": "+fmt(x.value,4)).join("\n")+"\n\nInterpretation: "+(r.conclusion||"Not recorded")+"\n";if(r.test)text+="\nLocked clean test (separate from selection; "+(r.test.previouslyViewed?"practice":"first recorded reveal")+"): "+r.test.label+" · "+JSON.stringify(r.test.metrics)+"\n"}download("mltools-practical-report.md",text,"text/markdown;charset=utf-8")};
$("research-restore").onclick=()=>{const r=current();if(!r)return;let d=r.data,c=d.config;if(d.task==="classification"||d.task==="regression"){if(window.MLCapstoneUI?.applyConfig?.(c)!==false){$("cap-hypothesis").value=d.hypothesis||"";window.MLToolsLabPath?.select("comparison")}return}
 const section=$(sections[d.task]);if(!section)return;for(const e of section.querySelectorAll("[data-research-setting]")){const v=c[e.dataset.researchSetting];if(v!==undefined&&[...e.options].some(o=>o.value===String(v)))e.value=String(v)}
 const h=section.querySelector("[data-research-hypothesis]");if(h)h.value=d.hypothesis||"";window.MLToolsLabPath?.select(section.id)
};
function cfg(section){return Object.fromEntries([...section.querySelectorAll("[data-research-setting]")].map(e=>[e.dataset.researchSetting,e.dataset.numeric==="1"?Number(e.value):e.value]))}
function renderRun(section,r,host){host.replaceChildren();host.append(E("p","cap-small",r.task==="optimisation"?"Common starting point: ("+r.initial.map(v=>fmt(v,2)).join(", ")+")":r.task==="sweep"?"Matched validation record IDs across all runs. Test records were not used.":"Iris: "+r.n+" training records; "+r.m+" validation records. No species labels used for fitting."));renderers[r.task](host,r);
 const figures=[...host.querySelectorAll("svg")];if(figures.length){let exp=E("div","cap-actions");figures.forEach((svg,i)=>{const b=E("button","","Download figure "+(i+1)+" (SVG)");b.type="button";b.onclick=()=>download(r.task+"-figure-"+(i+1)+".svg",new XMLSerializer().serializeToString(svg),"image/svg+xml");exp.append(b)});host.append(exp)}
}
const sweepValues={fraction:[.25,.5,.75,1],mode:["raw","standard","minmax"],components:[0,1,2],noise:[0,.25,.5,1],missing:[0,.1,.25],shift:[0,.5,1,2],positiveFraction:[.25,.5,1]};
function updateSweep(){const s=window.MLCapstoneUI?.settings();if(!s)return;$("research-sweep-design").textContent="Current supervised design: "+s.task+" · "+s.models.length+" models · "+(s.tuned?"tuned":"fixed")+" · seed "+s.seed+". A sweep changes exactly the selected factor; adjust other settings in the supervised investigation first."}
$("research-sweep-refresh").onclick=updateSweep;$("comparison").addEventListener("change",()=>setTimeout(updateSweep,0));
let worker=null;
for(const [task,id] of Object.entries(sections)){
 const section=$(id),btn=section.querySelector("[data-research-run]"),status=section.querySelector("[data-research-status]"),host=section.querySelector("[data-research-results]");
 btn.onclick=()=>{
  btn.disabled=true;status.textContent="Computing the investigation…";host.replaceChildren();
  const options=cfg(section),hypothesis=section.querySelector("[data-research-hypothesis]").value;
  const finish=r=>{r.hypothesis=hypothesis;renderRun(section,r,host);add(r);status.textContent="Investigation complete. Results recorded in the research notebook.";btn.disabled=false};
  const fail=e=>{status.textContent="Investigation could not run: "+(e?.message||String(e));btn.disabled=false};
  if(task==="sweep"){
   const s=window.MLCapstoneUI.settings(),factor=options.factor;if(!s.models.length){fail("Select at least one supervised model first.");return}if(factor==="positiveFraction"&&s.task!=="classification"){fail("Training class imbalance requires classification.");return}
   let values=factor==="components"&&s.task==="classification"?[0,2,5,10]:sweepValues[factor];updateSweep();
   try{worker?.terminate();worker=new Worker("ml-research-worker.js?v=1");worker.onmessage=e=>{if(e.data.error)fail(e.data.error);else finish(e.data.result);worker.terminate();worker=null};worker.onerror=e=>{fail(e);worker?.terminate();worker=null};worker.postMessage({config:s,options:{factor,values,repeats:options.repeats}})}catch(e){fail(e)}
  }else setTimeout(()=>{try{finish(R[task](options))}catch(e){fail(e)}},20)
 };
}
updateSweep();refresh();
})();