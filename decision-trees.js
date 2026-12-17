
"use strict";
const $=id=>document.getElementById(id), colors=["#237b9c","#db8c36","#7855a6"], names={iris:["setosa","versicolor","virginica"],breast_cancer:["malignant","benign"]}, features={iris:["sepal length","sepal width","petal length","petal width"],breast_cancer:["radius","texture","perimeter","area","smoothness","compactness","concavity","concave points","symmetry","fractal dimension"].flatMap(()=>[])};
features.breast_cancer=["mean","standard error","worst"].flatMap(prefix=>["radius","texture","perimeter","area","smoothness","compactness","concavity","concave points","symmetry","fractal dimension"].map(n=>prefix+" "+n));
const fmt=x=>Number(x).toFixed(3), pct=x=>(100*x).toFixed(1)+"%", stat=(k,v)=>'<div class="stat">'+k+'<b>'+v+'</b></div>', imp=(counts,m)=>{let n=counts.reduce((a,b)=>a+b,0);if(!n)return 0;let p=counts.map(x=>x/n);return m==="entropy"?-p.reduce((a,b)=>a+(b?b*Math.log2(b):0),0):m==="error"?1-Math.max(...p):1-p.reduce((a,b)=>a+b*b,0)};
function dots(a,b){return '<div class="dots">'+Array.from({length:a+b},(_,i)=>'<span class="dot '+(i>=a?'dt-orange':'')+'" style="background:'+colors[+(i>=a)]+'"></span>').join("")+'</div>'}
let game=0, gameHistory=[];const gameQ=["Is the petal length less than 2.5 cm?","Is the petal width less than 1.75 cm?"];
function gameDraw(){ $("question").textContent=game<2?gameQ[game]:"Illustrative prediction: "+["setosa","versicolor","virginica"][game-2];$("yes").disabled=$("no").disabled=game>=2;$("gamepath").textContent=gameHistory.join(" → ");}
function answer(v){gameHistory.push(gameQ[game]+" "+(v?"Yes":"No"));game=game===0?(v?2:1):(v?3:4);gameDraw()}
$("yes").onclick=()=>answer(true);$("no").onclick=()=>answer(false);$("restart").onclick=()=>{game=0;gameHistory=[];gameDraw()};gameDraw();
// Use a compact set of ticks and full-size type, including on phones.
function treeCanvas(c){
 const phone=window.innerWidth<610,w=phone?420:720,h=c.id==="boundary"?(phone?350:440):c.id==="regplot"?(phone?310:350):(phone?280:320);
 const g=c.getContext("2d");
 c.width=w*2;c.height=h*2;g.scale(2,2);
 return {w,h,g,L:phone?86:96,R:32,T:19,B:54};
}
function tickText(number){return String(Number(number.toPrecision(3)))}
function treeAxes(g,w,h,L,R,T,B,X,Y,xt,yt,xlabel,ylabel){
 g.save();g.fillStyle="#435a6a";g.font="13px Arial";g.textAlign="center";
 for(const v of xt)g.fillText(tickText(v),X(v),h-B+19);
 g.textAlign="right";
 for(const v of yt)g.fillText(tickText(v),L-8,Y(v)+4);
 g.textAlign="center";g.fillStyle="#17394c";g.font="bold 14px Arial";
 g.fillText(xlabel,(L+w-R)/2,h-11);
 g.translate(18,(T+h-B)/2);g.rotate(-Math.PI/2);g.fillText(ylabel,0,0,h-T-B-5);g.restore();
}
function chart(id,series,xmin,xmax,ymin,ymax,xlabel,ylabel,mark){
 const c=$(id),{g,w,h,L,R,T,B}=treeCanvas(c);
 const X=x=>L+(w-L-R)*(x-xmin)/(xmax-xmin||1),Y=y=>h-B-(h-T-B)*(y-ymin)/(ymax-ymin||1);
 const xt=id==="learning"?Array.from({length:10},(_,i)=>i):Array.from({length:5},(_,i)=>xmin+(xmax-xmin)*i/4);
 const yt=Array.from({length:5},(_,i)=>ymin+(ymax-ymin)*i/4);
 g.strokeStyle="#d9e1e5";
 for(const v of yt){g.beginPath();g.moveTo(L,Y(v));g.lineTo(w-R,Y(v));g.stroke()}
 treeAxes(g,w,h,L,R,T,B,X,Y,xt,yt,xlabel,ylabel);
 for(const [i,s] of series.entries()){
  g.strokeStyle=g.fillStyle=s.color;g.lineWidth=2.4;g.setLineDash(id==="learning"&&i===1?[7,4]:[]);
  if(s.dots){for(const [x,y]of s.points){g.beginPath();g.arc(X(x),Y(y),3.5,0,2*Math.PI);g.fill()}}
  else{g.beginPath();s.points.forEach(([x,y],j)=>j?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()}
 }
 g.setLineDash([]);
 if(mark!==undefined){g.strokeStyle="#b7151c";g.setLineDash([4,4]);g.beginPath();g.moveTo(X(mark),T);g.lineTo(X(mark),h-B);g.stroke();g.setLineDash([])}
}
function treeSymbol(g,x,y,k){
 const r=3.8;g.fillStyle=colors[k];g.beginPath();
 if(k===0)g.arc(x,y,r,0,Math.PI*2);
 else if(k===1){g.moveTo(x,y-r-1);g.lineTo(x+r+1,y);g.lineTo(x,y+r+1);g.lineTo(x-r-1,y)}
 else{g.moveTo(x,y-r-1);g.lineTo(x+r+1,y+r);g.lineTo(x-r-1,y+r)}
 g.closePath();g.fill();g.strokeStyle="white";g.lineWidth=.6;g.stroke();
}
function mixture(){let a=+$("mix").value,b=20-a;$("pnum").textContent=a+" / 20";$("balls").innerHTML=dots(a,b);$("impstats").innerHTML=["entropy","gini","error"].map(m=>stat(m,fmt(imp([a,b],m)))).join("");chart("curves",["entropy","gini","error"].map((m,i)=>({color:["#7855a6","#237b9c","#777"][i],points:Array.from({length:101},(_,j)=>[j/100,imp([j,100-j],m)])})),0,1,0,1,"Blue fraction","Impurity",a/20)}
$("mix").oninput=mixture;mixture();
function splitDemo(){let a=+$("bl").value,b=+$("ol").value,n=a+b;$("blv").textContent=a;$("olv").textContent=b;$("split").innerHTML='<div class="panel">Parent: 8 blue, 4 orange'+dots(8,4)+'</div><div class="flex"><div class="panel">Yes / left: '+n+' samples'+dots(a,b)+'</div><div class="panel">No / right: '+(12-n)+' samples'+dots(8-a,4-b)+'</div></div>';$("gainstats").innerHTML=["entropy","gini","error"].map(m=>{let before=imp([8,4],m),after=(n*imp([a,b],m)+(12-n)*imp([8-a,4-b],m))/12;return stat(m+" reduction",fmt(before-after)+"<span class='muted' style='display:block;font-size:13px'>"+fmt(before)+" → "+fmt(after)+"</span>")}).join("");const status=$("dt-counter-check"),invalid=n===0||n===12;
if(invalid)$("gainstats").innerHTML="";
if(status){
 status.dataset.invalid=String(invalid);
 status.textContent=invalid?"This is not a split. Move at least one counter into each child.":"Left "+n+"/12 · Right "+(12-n)+"/12 · Majority mistakes after splitting "+(Math.min(a,b)+Math.min(8-a,4-b))+" of 12 (four before).";
}}
$("bl").oninput=$("ol").oninput=splitDemo;$("perfect").onclick=()=>{$("bl").value=8;$("ol").value=0;splitDemo()};$("example").onclick=()=>{$("bl").value=2;$("ol").value=2;splitDemo()};splitDemo();
if($("dt-equal"))$("dt-equal").onclick=()=>{$("bl").value=4;$("ol").value=2;splitDemo()};
const midCut=(a,b)=>Number(((a+b)/2).toFixed(12));
const cutText=x=>String(Number(x.toFixed(9)));
function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function partition(rows,k){return window.MLBenchmark.partition(rows,r=>r.y)}
const data={};for(let key of Object.keys(TREE_DATA)){let rows=TREE_DATA[key].map((r,i)=>({x:r.slice(0,-1),y:r[r.length-1],id:i+1}));data[key]=partition(rows,names[key].length)}
function counts(rows,k){let a=Array(k).fill(0);rows.forEach(r=>a[r.y]++);return a}
function build(rows,fs,k,metric,depth,min,random){let cc=counts(rows,k),I=imp(cc,metric),node={n:rows.length,cc,I,p:cc.indexOf(Math.max(...cc))};if(!depth||rows.length<2*min||I<1e-12)return node;let best=null;let candidates=random?[fs[Math.floor(random()*fs.length)]]:fs;for(let f of candidates){let sorted=rows.slice().sort((a,b)=>a.x[f]-b.x[f]),l=Array(k).fill(0),r=cc.slice();for(let i=0;i<sorted.length-1;i++){let y=sorted[i].y;l[y]++;r[y]--;let nl=i+1,nr=sorted.length-nl;if(nl<min||nr<min||sorted[i].x[f]===sorted[i+1].x[f])continue;let gain=I-(nl*imp(l,metric)+nr*imp(r,metric))/rows.length;if(gain>1e-12&&(!best||gain>best.gain+1e-12))best={f,t:midCut(sorted[i].x[f],sorted[i+1].x[f]),gain}}}if(!best)return node;Object.assign(node,best);node.l=build(rows.filter(r=>r.x[node.f]<=node.t),fs,k,metric,depth-1,min,random);node.r=build(rows.filter(r=>r.x[node.f]>node.t),fs,k,metric,depth-1,min,random);return node}
function prune(n,alpha,N){if(!n.l)return {node:n,cost:n.n/N*n.I+alpha,leaves:1};let l=prune(n.l,alpha,N),r=prune(n.r,alpha,N),cost=n.n/N*n.I+alpha;if(cost<=l.cost+r.cost+1e-12&&alpha>0)return {node:{n:n.n,cc:n.cc,I:n.I,p:n.p},cost,leaves:1};return {node:{...n,l:l.node,r:r.node},cost:l.cost+r.cost,leaves:l.leaves+r.leaves}}
function leaf(n,x){while(n.l)n=x[n.f]<=n.t?n.l:n.r;return n}
const acc=(n,rows)=>rows.filter(r=>leaf(n,r.x).p===r.y).length/rows.length;
let key,train,val,test,fs,k,metric,depth,min,alpha,model,root,selected,allNodes=[];
function configure(){key=$("dataset").value;let options=features[key].map((s,i)=>'<option value="'+i+'">'+s+'</option>').join("");$("fx").innerHTML=$("fy").innerHTML=options;$("fx").value=key==="iris"?2:0;$("fy").value=key==="iris"?3:7;[train,val,test]=data[key];$("sample").innerHTML=val.map((r,i)=>'<option value="'+i+'">Record '+r.id+'</option>').join("");update()}
function params(){fs=[+$("fx").value,+$("fy").value];if(fs[0]===fs[1]){fs[1]=(fs[0]+1)%features[key].length;$("fy").value=fs[1]}k=names[key].length;metric=$("criterion").value;depth=+$("depth").value;min=+$("minleaf").value;alpha=+$("alpha").value/1000;$("dv").textContent=depth;$("mv").textContent=min;$("av").textContent=alpha.toFixed(3)}
function update(){params();root=build(train,fs,k,metric,depth,min);let p=prune(root,alpha,train.length);model=p.node;$("scores").innerHTML=stat("Training accuracy",pct(acc(model,train)))+stat("Validation accuracy",pct(acc(model,val)))+stat("Leaves",p.leaves);$("prunestats").innerHTML=stat("Leaves before pruning",prune(root,0,train.length).leaves)+stat("Leaves after pruning",p.leaves)+stat("Validation accuracy",pct(acc(model,val)));$("testresult").textContent=window.MLBenchmark.seen(key)?"Test score previously viewed; further comparisons are practice.":"Test score not yet revealed in this browser."; $("rootinfo").textContent="";$("forestout").textContent="Controls changed. Train ensemble again.";let points=[[],[]];for(let d=0;d<=9;d++){let n=prune(build(train,fs,k,metric,d,min),alpha,train.length).node;points[0].push([d,acc(n,train)]);points[1].push([d,acc(n,val)])}chart("learning",points.map((p,i)=>({points:p,color:colors[i]})),0,9,0,1,"Maximum depth","Accuracy",depth);trace()}
function trace(){selected=val[+$("sample").value||0];
const now=key==="iris"?"Iris flower ":"Wisconsin record ";
if($("dt-case"))$("dt-case").textContent=now+selected.id+" · "+features[key][fs[0]]+" "+cutText(selected.x[fs[0]])+" · "+features[key][fs[1]]+" "+cutText(selected.x[fs[1]])+(model.l?". First question — "+features[key][model.f]+" ≤ "+cutText(model.t)+"?":". This tree has one leaf.");
if($("dt-prune-status"))$("dt-prune-status").textContent=(key==="iris"?"Iris":"Wisconsin")+" · Depth "+depth+" · Minimum "+min+" · Alpha "+alpha.toFixed(3)+" · "+prune(root,0,train.length).leaves+" leaves before, "+prune(root,alpha,train.length).leaves+" after. Correct validation predictions "+Math.round(acc(model,val)*val.length)+" of "+val.length+".";
if($("dt-forest-status"))$("dt-forest-status").textContent=now+selected.id+" · "+features[key][fs[0]]+" and "+features[key][fs[1]]+" · Depth "+Math.max(1,depth)+" · Minimum "+min+". Trees in this exercise grow without post-pruning.";
$("forestout").textContent="Train the ensemble for this selection.";
let n=model,path=[],active=new Set();while(n.l){active.add(n);let yes=selected.x[n.f]<=n.t;path.push(features[key][n.f]+" = "+cutText(selected.x[n.f])+"; ≤ "+cutText(n.t)+"? "+(yes?"Yes":"No"));n=yes?n.l:n.r}active.add(n);$("prediction").innerHTML="<b>Prediction: "+names[key][n.p]+"</b> · Actual: "+names[key][selected.y]+"<br>"+(path.join("<br>")||"No questions: majority class at root.")+"<br>Leaf composition: "+n.cc.map((v,i)=>names[key][i]+" "+v+"/"+n.n).join(" · ");allNodes=[];function draw(n,d){let id=allNodes.push(n)-1;let title=n.l?features[key][n.f]+" ≤ "+cutText(n.t):"Predict "+names[key][n.p];let bar='<div class="bar">'+n.cc.map((v,i)=>'<span style="width:'+100*v/n.n+'%;background:'+colors[i]+'"></span>').join("")+'</div>';return '<div class="subtree"><button class="node '+(active.has(n)?"active":"")+'" data-node="'+id+'">'+title+'<br>n = '+n.n+bar+metric+' = '+fmt(n.I)+'</button>'+(n.l?(d<4?'<div class="children"><div class="branch"><small>YES ↓</small>'+draw(n.l,d+1)+'</div><div class="branch"><small>NO ↓</small>'+draw(n.r,d+1)+'</div></div>':'<p class="muted">More branches below</p>'):'')+'</div>'}
$("tree").innerHTML=draw(model,0);$("inspect").textContent="Select a node to inspect it."; $("tree").querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>{let n=allNodes[+b.dataset.node];$("inspect").textContent=n.cc.map((v,i)=>names[key][i]+": "+v).join(" · ")+" | "+(n.l?"Impurity reduction: "+fmt(n.gain):"Leaf prediction: "+names[key][n.p])});boundary()}
function boundary(){let c=$("boundary"),{g,w,h,L,R,T,B}=treeCanvas(c),lo=fs.map(f=>Math.min(...train.map(r=>r.x[f]))),hi=fs.map(f=>Math.max(...train.map(r=>r.x[f])));for(let i=0;i<2;i++){let pad=(hi[i]-lo[i])*.05||1;lo[i]-=pad;hi[i]+=pad}let X=x=>L+(w-L-R)*(x-lo[0])/(hi[0]-lo[0]),Y=y=>h-B-(h-B-T)*(y-lo[1])/(hi[1]-lo[1]);g.clearRect(0,0,w,h);function region(n,a,b,c,d){if(n.l){if(n.f===fs[0]){let t=Math.max(a,Math.min(b,n.t));region(n.l,a,t,c,d);region(n.r,t,b,c,d)}else{let t=Math.max(c,Math.min(d,n.t));region(n.l,a,b,c,t);region(n.r,a,b,t,d)}}else{g.fillStyle=colors[n.p]+"30";g.fillRect(X(a),Y(d),X(b)-X(a),Y(c)-Y(d));g.strokeStyle="#a8b1bf";g.strokeRect(X(a),Y(d),X(b)-X(a),Y(c)-Y(d))}}region(model,lo[0],hi[0],lo[1],hi[1]);for(const r of train)treeSymbol(g,X(r.x[fs[0]]),Y(r.x[fs[1]]),r.y);
 const ticks=[0,1].map(j=>Array.from({length:5},(_,i)=>lo[j]+(hi[j]-lo[j])*i/4));
 treeAxes(g,w,h,L,R,T,B,X,Y,ticks[0],ticks[1],features[key][fs[0]],features[key][fs[1]]);
 let x=X(selected.x[fs[0]]),y=Y(selected.x[fs[1]]);if(x>=L&&x<=w-R&&y>=T&&y<=h-B){g.strokeStyle="#111";g.lineWidth=3;g.beginPath();g.arc(x,y,8,0,7);g.stroke();g.lineWidth=1}$("legend").innerHTML=names[key].map((n,i)=>'<span style="color:'+colors[i]+'">'+["●","◆","▲"][i]+" "+n+'</span>').join(" &nbsp; ")+" · Black ring marks the selected validation record when it falls within the displayed range."}
$("dataset").onchange=configure;["criterion","fx","fy","depth","minleaf","alpha"].forEach(id=>$(id).oninput=update);$("sample").onchange=trace;$("grow").onclick=()=>{$("depth").value=Math.min(9,+$("depth").value+1);update()};$("best").onclick=()=>{let n=build(train,fs,k,metric,1,min);$("rootinfo").textContent=n.l?"Best root question: "+features[key][n.f]+" ≤ "+cutText(n.t)+"; impurity reduction "+fmt(n.gain):"No positive-gain split under these controls."};$("reset").onclick=()=>{$("criterion").value="gini";$("depth").value=2;$("minleaf").value=3;$("alpha").value=0;configure()};$("test").onclick=()=>{let reused=window.MLBenchmark.seen(key);window.MLBenchmark.mark(key);$("testresult").textContent=(reused?"Reused teaching test accuracy: ":"Held-out test accuracy: ")+pct(acc(model,test))+" ("+test.length+" observations). Further model choices require a fresh independent test."};configure();
function regBuild(rows,d){let mean=rows.reduce((a,r)=>a+r.x[2],0)/rows.length,loss=rows.reduce((a,r)=>a+(r.x[2]-mean)**2,0),n={mean};if(!d||rows.length<4)return n;let s=rows.slice().sort((a,b)=>a.x[0]-b.x[0]),best=loss;for(let i=2;i<=s.length-2;i++){if(s[i-1].x[0]===s[i].x[0])continue;let l=s.slice(0,i),r=s.slice(i),sse=q=>{let m=q.reduce((a,v)=>a+v.x[2],0)/q.length;return q.reduce((a,v)=>a+(v.x[2]-m)**2,0)};let v=sse(l)+sse(r);if(v<best-1e-10){best=v;n.t=midCut(s[i-1].x[0],s[i].x[0]);n.left=l;n.right=r}}if(n.left){n.l=regBuild(n.left,d-1);n.r=regBuild(n.right,d-1);delete n.left;delete n.right}return n}
function regPred(n,x){return n.l?regPred(x<=n.t?n.l:n.r,x):n.mean}
function reg(){let d=+$("rd").value;$("rdv").textContent=d;let [a,b]=data.iris,n=regBuild(a,d),rmse=q=>Math.sqrt(q.reduce((z,r)=>z+(r.x[2]-regPred(n,r.x[0]))**2,0)/q.length);if($("dt-reg-case")){
 const estimated=regPred(n,6.2);
 $("dt-reg-case").textContent="Sepal length 6.2 cm · Predicted petal length "+fmt(estimated)+" cm · Measured 4.3 cm · Absolute error "+fmt(Math.abs(4.3-estimated))+" cm.";
}let steps=[];function seg(n,l,r){if(n.l){seg(n.l,l,n.t);seg(n.r,n.t,r)}else steps.push([l,n.mean],[r,n.mean])}seg(n,4,8);chart("regplot",[{color:"#9eaabb",dots:true,points:a.map(r=>[r.x[0],r.x[2]])},{color:"#b7151c",points:steps}],4,8,0,8,"Sepal length (cm)","Petal length (cm)");$("regstats").innerHTML=stat("Training RMSE (cm)",fmt(rmse(a)))+stat("Validation RMSE (cm)",fmt(rmse(b)))}
$("rd").oninput=reg;reg();
$("nt").oninput=()=>$("ntv").textContent=$("nt").value;$("nt").oninput();$("forestgo").onclick=()=>{let N=+$("nt").value,rand=rng(91),sum=Array(k).fill(0),votes=[];for(let i=0;i<N;i++){let boot=Array.from({length:train.length},()=>train[Math.floor(rand()*train.length)]);let n=build(boot,fs,k,metric,Math.max(1,depth),min,$("random").checked?rand:null),l=leaf(n,selected.x);l.cc.forEach((v,j)=>sum[j]+=v/l.n/N);votes.push('<span class="node" style="border-color:'+colors[l.p]+'">Tree '+(i+1)+'<br>'+names[key][l.p]+'</span>')}let p=sum.indexOf(Math.max(...sum));$("forestout").innerHTML="<b>Ensemble prediction: "+names[key][p]+"</b><br>"+sum.map((v,i)=>names[key][i]+": "+pct(v)).join(" · ")+"<p>"+votes.join(" ")+"</p><small>Actual class: "+names[key][selected.y]+"</small>"};
const quiz=[["What is the first question called?",["Leaf","Root","Forest"],1,"The root is the starting node."],["Which binary group has maximum Gini impurity?",["All blue","50/50","90/10"],1,"Gini is 0.5 for a balanced binary group."],["What is the entropy of a pure node?",["0","0.5","1"],0,"There is no uncertainty."],["How do we combine child impurities?",["Simple average always","Weighted by sample count","Take the larger"],1,"Large children contribute more."],["Why can classification error miss useful splits?",["It is piecewise linear","It uses logarithms","It is always zero"],0,"A split may change class proportions without changing the majority error."],["What does increasing maximum depth usually allow?",["More questions","Fewer features","No prediction"],0,"More levels allow more detailed rules."],["What is post-pruning?",["Removing branches after growth","Scaling inputs","Adding observations"],0,"It simplifies an already grown tree."],["How should pruning strength be chosen?",["Training accuracy only","Validation data","Repeatedly inspect final test"],1,"Validation is for selection; test is for final assessment."],["What does a regression leaf predict?",["A class label","Mean target value","Feature count"],1,"The mean minimises squared error."],["What distinguishes a random forest from ordinary bagging?",["Random feature subsets at splits","One tree only","No resampling"],0,"Feature randomness encourages diversity."],["Which input is leakage for predicting diagnosis?",["Mean radius","Diagnosis itself","Mean texture"],1,"The label is unavailable at prediction time."],["Does feature importance prove causation?",["Yes","No"],1,"Predictive relationships are not causal evidence."]];
let answers={};$("questions").innerHTML=quiz.map((q,i)=>'<article style="margin:10px 0"><b>'+(i+1)+'. '+q[0]+'</b><div>'+q[1].map((a,j)=>'<button data-q="'+i+'" data-a="'+j+'">'+a+'</button>').join("")+'</div><p id="feedback'+i+'" aria-live="polite"></p></article>').join("");$("questions").querySelectorAll("button").forEach(b=>b.onclick=()=>{let i=+b.dataset.q,j=+b.dataset.a,q=quiz[i];answers[i]=j===q[2];$("feedback"+i).textContent=(answers[i]?"Correct. ":"Not quite. ")+q[3];$("qscore").textContent=Object.values(answers).filter(Boolean).length+" correct / "+quiz.length+" · "+Object.keys(answers).length+" attempted"});

// The chapter examples reuse the live controls and the same fitted models.
function chapterCase(dataset,id,d,minRows,fee,swap=false){
 $("dataset").value=dataset;
 $("criterion").value="gini";
 $("depth").value=d;
 $("minleaf").value=minRows;
 $("alpha").value=fee;
 configure();
 if(swap){$("fx").value=3;$("fy").value=2;}
 $("sample").value=String(Math.max(0,val.findIndex(r=>r.id===id)));
 update();
}
const actions={
 "dt-flower":()=>chapterCase("iris",98,2,3,0),
 "dt-swap":()=>chapterCase("iris",98,2,3,0,true),
 "dt-record":()=>chapterCase("breast_cancer",380,2,3,0),
 "dt-deep":()=>chapterCase("breast_cancer",380,9,1,0),
 "dt-cut":()=>chapterCase("breast_cancer",380,9,1,5),
 "dt-reg":()=>{$("rd").value=2;reg();},
 "dt-seven":()=>{chapterCase("iris",98,2,3,0);$("nt").value=7;$("ntv").textContent="7";$("random").checked=true;$("forestgo").click();}
};
for(const [id,fn] of Object.entries(actions))if($(id))$(id).addEventListener("click",fn);
for(const id of ["nt","random"])$(id).addEventListener("input",()=>{$("forestout").textContent="Controls changed. Train the ensemble again.";});

window.matchMedia("(max-width:609px)").addEventListener("change",()=>{
  const saved=$("forestout").innerHTML;
  mixture();reg();update();
  $("forestout").innerHTML=saved;
});
