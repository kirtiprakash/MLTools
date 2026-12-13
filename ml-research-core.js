/* MLTools research engine: task-specific investigations using local public data.
   All operations are deterministic apart from measured wall-clock time. */
(()=>{
"use strict";
const A=window.MLApplied,B=window.MLBenchmark,C=window.MLCapstone;if(!A||!B||!C)return;
const avg=A.mean,dist=A.dist,sd=A.sd,fmt=C.fmt;
function iris(mode="standard"){
 const rows=window.TREE_DATA.iris,parts=B.partition(rows),train=parts[0].map(r=>r.slice(0,4)),validation=parts[1].map(r=>r.slice(0,4)),scaler=A.scale(train,mode);
 return {X:scaler.transform(train),V:scaler.transform(validation),n:train.length,m:validation.length,ids:parts[1].map(r=>rows.indexOf(r)+1)};
}
function silhouette(X,y){
 const classes=[...new Set(y)];if(classes.length<2||classes.length>=X.length)return null;
 return avg(X.map((x,i)=>{const own=X.filter((_,j)=>i!==j&&y[j]===y[i]);if(!own.length)return 0;const a=avg(own.map(p=>dist(x,p))),b=Math.min(...classes.filter(c=>c!==y[i]).map(c=>avg(X.filter((_,j)=>y[j]===c).map(p=>dist(x,p)))));return (b-a)/(Math.max(a,b)||1)}));
}
function agglomerative(X,k){
 let groups=X.map((_,i)=>[i]);const D=X.map(x=>X.map(y=>dist(x,y)));
 while(groups.length>k){let best=Infinity,a=0,b=1;for(let i=0;i<groups.length;i++)for(let j=0;j<i;j++){let d=0;for(const u of groups[i])for(const v of groups[j])d+=D[u][v];d/=groups[i].length*groups[j].length;if(d<best){best=d;a=j;b=i}}groups[a]=groups[a].concat(groups[b]);groups.splice(b,1)}
 const centres=groups.map(g=>X[0].map((_,j)=>avg(g.map(i=>X[i][j]))));
 return {centres,predict:x=>{const d=centres.map(c=>dist(c,x));return d.indexOf(Math.min(...d))}};
}
function clustering({k=3,mode="standard",seed=2026}={}){
 if(![2,3,4,5].includes(k))throw Error("Choose 2–5 clusters");
 const d=iris(mode),pca=A.pca(d.X,2),points=pca.transform(d.V);
 const models=[["K-means",A.kmeans(d.X,k,seed)],["Average linkage + nearest centroid",agglomerative(d.X,k)]];
 return {task:"clustering",config:{k,mode,seed},metric:"Validation silhouette (higher is better)",n:d.n,m:d.m,points,models:models.map(([label,m])=>{const labels=d.V.map(m.predict),counts=Array.from({length:k},(_,j)=>labels.filter(v=>v===j).length);return {label,labels,counts,silhouette:silhouette(d.V,labels),meanSquaredDistance:avg(d.V.map((x,i)=>dist(x,m.centres[labels[i]])**2)),centres:pca.transform(m.centres)}})};
}
function representation({k=2,mode="standard",seed=2026}={}){
 if(![1,2,3].includes(k))throw Error("Choose 1–3 dimensions");
 const d=iris(mode),p=A.pca(d.X,k),mu=d.X[0].map((_,j)=>avg(d.X.map(x=>x[j])));
 const orth=[];let r=A.rng(seed);
 while(orth.length<k){let v=mu.map(()=>r()*2-1);for(const u of orth){const t=A.dot(u,v);v=v.map((z,j)=>z-t*u[j])}let norm=Math.hypot(...v);if(norm>1e-9)orth.push(v.map(z=>z/norm))}
 const axes=Array.from({length:k},(_,i)=>mu.map((_,j)=>+(i===j)));
 function model(label,basis){
 const transform=x=>basis.map(v=>A.dot(v,x.map((z,j)=>z-mu[j])));
 const points=d.V.map(transform),recon=points.map(z=>mu.map((m,j)=>m+basis.reduce((s,u,i)=>s+u[j]*z[i],0)));
 const err=d.V.map((x,i)=>dist(x,recon[i])**2/x.length);
 const total=A.sum(d.X.map(x=>dist(x,mu)**2));
 const retained=A.sum(d.X.map(x=>A.sum(transform(x).map(v=>v*v))))/(total||1);
 return {label,mse:avg(err),retained,points:points.map(z=>[z[0],z[1]??0])};
 }
 return {task:"representation",config:{k,mode,seed},metric:"Validation reconstruction MSE (lower is better)",n:d.n,m:d.m,models:[model("PCA",p.vs),model("First measured features",axes),model("Random orthogonal projection",orth)]};
}
function anomaly({severity=3,alerts=20,seed=2026}={}){
 const d=iris("standard"),random=A.rng(seed),injected=new Set(A.shuffle(d.V.map((_,i)=>i),random).slice(0,Math.floor(d.V.length/5)));
 const V=d.V.map((x,i)=>x.map((v,j)=>j===0&&injected.has(i)?v+severity:v)),y=V.map((_,i)=>+injected.has(i));
 const med=d.X[0].map((_,j)=>A.quantile(d.X.map(x=>x[j]),.5)),mad=med.map((m,j)=>1.4826*A.quantile(d.X.map(x=>Math.abs(x[j]-m)),.5)||1);
 const p=A.pca(d.X,2);
 const models=[["5-neighbour distance",V.map(x=>avg(A.neighbours(d.X,x,5).map(n=>n.d)))],["Maximum robust z-score",V.map(x=>Math.max(...x.map((v,j)=>Math.abs(v-med[j])/mad[j])))],["PCA reconstruction error",V.map(x=>{const z=p.transform([x])[0],q=p.m.map((m,j)=>m+p.vs.reduce((s,v,i)=>s+v[j]*z[i],0));return dist(x,q)**2})]];
 return {task:"anomaly",config:{severity,alerts,seed},metric:"AUC for detecting artificial perturbations",n:d.n,m:d.m,ids:d.ids,y,models:models.map(([label,scores])=>{let order=scores.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v||a.i-b.i),flagged=new Set(order.slice(0,Math.max(1,Math.round(V.length*alerts/100))).map(a=>a.i));let pred=y.map((_,i)=>+flagged.has(i));return {label,scores,auc:A.auc(y,scores),metrics:A.metrics(A.counts(y,pred)),pred}})};
}
function optimisation({objective="rastrigin",budget=80,seed=2026}={}){
 if(!["rastrigin","quadratic"].includes(objective)||!Number.isInteger(budget)||budget<10||budget>200)throw Error("Invalid objective/budget");
 const f=objective==="quadratic"?p=>p[0]**2+p[1]**2:p=>20+p.reduce((s,x)=>s+x*x-10*Math.cos(2*Math.PI*x),0);
 const start=A.rng(seed),initial=[start()*10-5,start()*10-5],clip=x=>A.clip(x,-5.12,5.12);
 const methods=["Random search","Hill climbing","Simulated annealing"];
 const models=methods.map((label,m)=>{const rng=A.rng(seed+100+m),points=[[...initial]],values=[f(initial)],best=[values[0]];let current=[...initial],v=values[0],bestPoint=[...initial];
 for(let t=1;t<budget;t++){
 let q=m===0?[rng()*10.24-5.12,rng()*10.24-5.12]:current.map(x=>clip(x+(rng()*2-1)*.7)),z=f(q);
 if(m===0||z<v||(m===2&&rng()<Math.exp(Math.min(0,(v-z)/Math.max(.03,3*(1-t/budget)))))){current=q;v=z}
 points.push(q);values.push(z);if(z<best.at(-1))bestPoint=q;best.push(Math.min(best.at(-1),z))
 }return {label,points,values,best,bestPoint,final:best.at(-1),evaluations:values.length}
 });
 return {task:"optimisation",config:{objective,budget,seed},metric:"Best objective (lower is better)",initial,models};
}
function sweep(config,{factor="fraction",values=[.25,.5,.75,1],repeats=1}={}){
 if(!["fraction","mode","components","noise","missing","shift","positiveFraction"].includes(factor)||values.length>5||![1,3].includes(repeats))throw Error("Invalid comparison design");
 const trials=[];for(const value of values)for(let i=0;i<repeats;i++){const seed=(config.seed??2026)+i*9973;const r=C.run({...config,[factor]:value,seed});
 trials.push({value,seed,config:r.config,n:r.data.train.length,m:r.data.validation.length,models:r.models.map(m=>({key:m.key,label:m.label,setting:m.setting,parameter:m.parameter,metrics:m.metrics,fitMs:m.fitMs,predictMs:m.predictMs,searchMs:m.searchMs}))})}
 const metric=config.task==="classification"?"balanced":"mae";
 const series=C.specs[config.task].filter(m=>!config.models||config.models.includes(m.key)).map(m=>({key:m.key,label:m.label,points:values.map(value=>{const a=trials.filter(t=>t.value===value).map(t=>t.models.find(n=>n.key===m.key).metrics[metric]);return {value,mean:avg(a),sd:sd(a),n:a.length}})}));
 return {task:"sweep",config:{...config,factor,values,repeats},metric,series,trials};
}
window.MLResearch={iris,clustering,representation,anomaly,optimisation,sweep,silhouette,agglomerative};
})();