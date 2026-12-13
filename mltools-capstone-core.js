/* Shared benchmark capstone. Fits never receive reserved test records. */
(()=>{"use strict";
const A=window.MLApplied,B=window.MLBenchmark;
const names={breast_cancer:["Mean","Standard error","Worst"].flatMap(p=>["radius","texture","perimeter","area","smoothness","compactness","concavity","concave points","symmetry","fractal dimension"].map(v=>p+" "+v)),iris:["Sepal length (cm)","Sepal width (cm)","Petal width (cm)"]};
const nameClass=y=>y===1?"malignant":"benign";
const fmt=(x,d=3)=>Number.isFinite(x)?Number(x).toFixed(d):"—";
const pct=x=>Number.isFinite(x)?fmt(x*100,1)+"%":"—";
function setup(task,fraction,seed=2026,positiveFraction=1){let dataset=task==="classification"?"breast_cancer":"iris",rows=window.TREE_DATA[dataset],parts=B.partition(rows);let convert=r=>({id:rows.indexOf(r)+1,x:task==="classification"?r.slice(0,30):[r[0],r[1],r[3]],y:task==="classification"?+(r[30]===0):r[2],group:r.at(-1)});let raw=parts[0].map(convert),tr=[];for(let c of [...new Set(raw.map(r=>r.group))].sort((a,b)=>a-b)){let a=A.shuffle(raw.filter(r=>r.group===c),A.rng(seed+c));tr.push(...a.slice(0,Math.max(3,Math.floor(a.length*fraction*(task==="classification"&&c===0?positiveFraction:1)))))}return {task,dataset,names:names[dataset],train:tr,validation:parts[1].map(convert),test:()=>parts[2].map(convert),total:parts[0].length,referenceSD:names[dataset].map((_,j)=>A.sd(raw.map(r=>r.x[j]))||1)}}
function linearBinary(X,y,lambda,hinge){let n=X.length,d=X[0].length,cols=Array.from({length:d},(_,j)=>X.map(x=>x[j])),w=Array(d).fill(0),scores=Array(n).fill(0),b=0,labels=y.map(v=>v?1:-1);const sig=z=>1/(1+Math.exp(-A.clip(z,-40,40)));let L=hinge?2:.25,curvature=cols.map(c=>L*A.mean(c.map(x=>x*x))+lambda),grad=(z,i)=>hinge?-2*labels[i]*Math.max(0,1-labels[i]*z):sig(z)-y[i];
// Cyclic coordinate updates use a conservative per-coordinate curvature bound.
// Finite 100-sweep teaching solver; feature scaling still changes the penalty geometry.
for(let pass=0;pass<100;pass++){let db=-A.mean(scores.map(grad))/L;b+=db;for(let i=0;i<n;i++)scores[i]+=db;for(let j=0;j<d;j++){let c=cols[j],g=A.sum(scores.map((z,i)=>grad(z,i)*c[i]))/n+lambda*w[j],dw=-g/Math.max(1e-12,curvature[j]);w[j]+=dw;for(let i=0;i<n;i++)scores[i]+=dw*c[i]}}
const score=x=>b+A.dot(w,x);return {w,b,score,predict:x=>+(score(x)>=0),prob:hinge?null:x=>sig(score(x))}}
const specs={
 classification:[{key:"majority",label:"Majority baseline",params:[null]},{key:"knn",label:"K-nearest neighbours",params:[1,5,11]},{key:"logistic",label:"Logistic regression",params:[.001,.01,.1]},{key:"tree",label:"Decision tree",params:[2,4,6]},{key:"forest",label:"Random forest",params:[2,4,6]},{key:"svm",label:"Linear SVM",params:[.001,.01,.1]}],
 regression:[{key:"mean",label:"Mean baseline",params:[null]},{key:"median",label:"Median baseline",params:[null]},{key:"knn",label:"K-nearest neighbours",params:[1,5,11]},{key:"linear",label:"Linear regression",params:[null]},{key:"tree",label:"Regression tree",params:[2,4,6]},{key:"forest",label:"Random forest regression",params:[2,4,6]}]
};
function config(key,p){if(p===null)return "Fixed";if(key==="knn")return "K = "+p;if(key==="tree"||key==="forest")return "Depth "+p+(key==="forest"?"; 15 trees":"");return "λ = "+p}
function fit(spec,p,records,task,mode,featureNames,{components=0,seed=2026}={}){
let med=featureNames.map((_,j)=>A.quantile(records.map(r=>r.x[j]).filter(Number.isFinite),.5)),impute=rows=>rows.map(r=>r.map((v,j)=>Number.isFinite(v)?v:med[j]));
let clean=impute(records.map(r=>r.x)),scaler=A.scale(clean,mode),X=scaler.transform(clean),projection=null;
if(components>0&&components<X[0].length){projection=A.pca(X,components);X=projection.transform(X);featureNames=Array.from({length:components},(_,i)=>"PC"+(i+1))}
let y=records.map(r=>r.y),reg=task==="regression",key=spec.key,m,explain;
let target=v=>reg?fmt(v,2)+" cm":nameClass(v);
if(["majority","mean","median"].includes(key)){let z=key==="majority"?+(A.mean(y)>=.5):key==="mean"?A.mean(y):A.quantile(y,.5);m={predict:()=>z};explain=()=>key==="majority"?"Ignores every measurement. The most common training label is "+target(z)+".":"Ignores every measurement. The training "+key+" is "+target(z)+"."}
else if(key==="knn"){let k=Math.min(p,X.length);m={predict:A.knn(X,y,k,false,reg)};explain=x=>{let near=A.neighbours(X,x,k);return "Uses "+k+" nearest training records in the selected measurement space: "+near.map(o=>"#"+records[o.i].id+" ("+target(y[o.i])+", distance "+fmt(o.d,2)+")").join("; ")+". "+(reg?"Average their numerical targets.":"Vote for the most frequent class; ties use the smaller class code.")}}
else if(key==="logistic"||key==="svm"||key==="linear"){if(key==="linear"){let f=A.regression(X,y);m={...f,b:f.w[0],w:f.w.slice(1)}}else m=linearBinary(X,y,p,key==="svm");explain=x=>{let terms=m.w.map((w,j)=>({name:featureNames[j],v:w*x[j]})).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,5);return "Starts at intercept "+fmt(m.b)+". Largest signed contributions to "+(reg?"the predicted number":"the decision score")+": "+terms.map(t=>t.name+" "+(t.v>=0?"+":"")+fmt(t.v)).join("; ")+". "+(key==="svm"?"A margin score is not a probability.":key==="logistic"?"The sigmoid maps the complete score to a probability.":"All contributions sum with the intercept to the prediction.")+" Contributions use the selected preprocessing units; they are not causal effects."}}
else if(key==="tree"){m=A.tree(X,y,{depth:p,reg});explain=x=>{let node=m.root,trace=[];while(node.l){let left=x[node.j]<=node.t;trace.push(featureNames[node.j]+" ≤ "+fmt(node.t,2)+"? "+(left?"yes":"no"));node=left?node.l:node.r}return (trace.length?trace.join(" → "):"No split")+ ". Leaf has "+node.n+" training records; "+(reg?"mean target "+target(node.p):"positive fraction "+pct(node.p))+". Thresholds use the chosen preprocessing units."}}
else if(key==="forest"){m=A.forest(X,y,{depth:p,n:15,maxFeatures:Math.max(1,Math.floor(Math.sqrt(X[0].length))),reg,seed});explain=x=>"Combines "+m.models.length+" trees. First five "+(reg?"numerical predictions":"positive-class leaf fractions")+": "+m.models.slice(0,5).map(t=>fmt(t.prob(x),3)).join(", ")+". All-tree average: "+fmt(m.prob(x),3)+". "+(reg?"The average is the prediction.":"Averaged leaf fractions are thresholded at 0.5; they are not necessarily calibrated.")}else throw Error("Unknown model");
const transform=x=>{let z=scaler.transform(impute([x]));return (projection?projection.transform(z):z)[0]};return {predict:x=>m.predict(transform(x)),explain:x=>explain(transform(x)),preprocess:transform}}
function evaluate(records,model,task){let y=records.map(r=>r.y),p=records.map(r=>model.predict(r.x));return task==="classification"?A.metrics(A.counts(y,p)):A.errors(y,p)}
function objective(m,task){return task==="classification"?m.balanced:-m.mae}
function folds(records,seed=2026){return A.stratFolds(records.map(r=>r.group),3,seed)}
// All transformations of evaluation data are synthetic, deterministic and use only
// the full training partition's reference SDs. They never modify the stored data.
function stressRows(rows,sd,{noise=0,missing=0,shift=0}={}){
return rows.map(r=>{const random=A.rng((2026+Math.imul(r.id,2654435761))>>>0);return {...r,x:r.x.map((v,j)=>{let u=Math.max(1e-12,random()),v2=random(),z=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v2),miss=random();return miss<missing?null:v+sd[j]*(noise*z+(j===0?shift:0))})}})
}
function run({task="classification",fraction=1,mode="standard",tuned=false,clock=()=>performance.now(),models=null,parameters={},components=0,seed=2026,positiveFraction=1,noise=0,missing=0,shift=0}={}){
if(!specs[task]||!["raw","standard","minmax"].includes(mode)||!Number.isFinite(fraction)||fraction<.25||fraction>1||!Number.isInteger(seed)||seed<0||seed>1e9)throw Error("Invalid experiment configuration");
if(![noise,missing,shift,positiveFraction].every(Number.isFinite)||noise<0||noise>2||missing<0||missing>.5||shift<0||shift>3||positiveFraction<.25||positiveFraction>1||!Number.isInteger(components)||components<0)throw Error("Invalid pipeline or stress settings");
if(task!=="classification"&&positiveFraction!==1)throw Error("Class imbalance applies to classification only");
let data=setup(task,fraction,seed,positiveFraction),fold=folds(data.train,seed),out=[],selected=specs[task].filter(s=>!models||models.includes(s.key));
if(!selected.length)throw Error("Select at least one model");
if(components>=data.names.length)components=0;
const stress={noise,missing,shift};data.validation=stressRows(data.validation,data.referenceSD,stress);
const opts={components,seed};
for(let spec of selected){
let start=clock(),p=spec.params[spec.params.length===3?1:0],cv=null,searchMs=0;
if(!tuned&&spec.params.length>1&&Object.hasOwn(parameters,spec.key)){
const q=Number(parameters[spec.key]);if(!spec.params.includes(q))throw Error("Unsupported setting for "+spec.label);p=q;
}
if(tuned&&spec.params.length>1){
let candidates=spec.params.map(q=>{let scores=fold.map(ids=>{let test=new Set(ids),tr=data.train.filter((_,i)=>!test.has(i)),va=ids.map(i=>data.train[i]);let f=fit(spec,q,tr,task,mode,data.names,opts);return objective(evaluate(va,f,task),task)});return {p:q,score:A.mean(scores),sd:A.sd(scores)}}).sort((a,b)=>b.score-a.score);
p=candidates[0].p;cv={...candidates[0],candidates};searchMs=clock()-start
}
let t0=clock(),m=fit(spec,p,data.train,task,mode,data.names,opts),fitMs=clock()-t0;let b=clock(),pred=data.validation.map(r=>m.predict(r.x)),predictMs=clock()-b;
let y=data.validation.map(r=>r.y),metrics=task==="classification"?A.metrics(A.counts(y,pred)):A.errors(y,pred);
out.push({key:spec.key,label:spec.label,parameter:p,setting:config(spec.key,p),cv,fitMs,searchMs,predictMs,metrics,pred,model:m})
}
return {data,models:out,task,fraction,mode,tuned,config:{task,fraction,mode,tuned,models:selected.map(x=>x.key),parameters:{...parameters},components,seed,positiveFraction,noise,missing,shift}}
}
window.MLCapstone={setup,run,fit,evaluate,specs,config,fmt,pct,nameClass,stressRows};
})();