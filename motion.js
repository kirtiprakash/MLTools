/* Interactive illustrations for The Intelligence Laboratory experiment gallery. Each experiment runs on small, made-up examples. */
"use strict";
(() => {
const $ = id => document.getElementById(id);
const teal="#087e75", gold="#dd8421", blue="#315f9d", red="#ba3449", ink="#102746",
      grey="#50687e", grid="#d3e0e8", mint="#dff3ef", sand="#fff0d8", pale="#e6effb";
const sum=a=>a.reduce((x,y)=>x+y,0), mean=a=>sum(a)/a.length;
const fmt=(v,d=1)=>Number(v.toFixed(d)).toString().replace("-","−");
const percent=n=>fmt(100*n,1)+"%";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const ln=(x,y,u,v,c=grid,w=1,d="")=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d||'none'}"/>`;
const dot=(x,y,r,c=teal,stroke="white",w=1,cls="")=>`<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const path=(points,c=blue,w=3,fill="none",d="")=>`<path d="M${points.map(p=>p.join(' ')).join(' L')}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="${fill}" stroke-dasharray="${d||'none'}"/>`;
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const label=(x,y,t,c=ink,size=19,anchor="middle",weight=500)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" dominant-baseline="middle">${t}</text>`;
const diamond=(x,y,r,c=gold)=>path([[x,y-r],[x+r,y],[x,y+r],[x-r,y],[x,y-r]],"white",1.1,c);
const ring=(x,y,r,c=ink)=>dot(x,y,r,"none",c,2.2);
const star=(x,y,r)=>path(Array.from({length:11},(_,i)=>{let a=i*Math.PI/5,q=i%2?r*.47:r;return [x+q*Math.sin(a),y-q*Math.cos(a)];}),"white",1.7,ink);
const curve=(f,n=80)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sig=z=>1/(1+Math.exp(-z));
const tag=(x,y,text,c=ink)=>rect(x-4.9*text.length-9,y-15,text.length*9.8+18,30,"white",6)+label(x,y,text,c,17,"middle",700);
const legend=(...items)=>items.map(([symbol,text])=>`<span><svg aria-hidden="true" viewBox="0 0 20 20">${symbol}</svg>${text}</span>`).join("");
const A=dot(10,10,7),B=diamond(10,10,9),L=ln(0,10,20,10,blue,3.3),R=ring(10,10,7),D=ln(0,10,20,10,grey,2,"5 3");
const nodes=(xs,ys,c)=>xs.map((x,i)=>ys[i].map(y=>dot(x,y,7.6,c[i],"white",1.5)).join("")).join("");
function links(xs,ys,col){
 let s="";
 for(let i=1;i<xs.length;i++)ys[i-1].forEach((y,k)=>ys[i].forEach((v,j)=>s+=ln(xs[i-1],y,xs[i],v,col(i,j,k),1.7)));
 return s;
}
const xs=[35,119,205,261],ys=[[32,75],[17,53,89],[28,78],[53]];
$("art").innerHTML=links(xs,ys,(i,j,k)=>j===k?"#f0b464":"#6398b9")+nodes(xs,ys,["#80ded0","#80ded0","#9cbaf1","#ffc56e"]).replaceAll('stroke="white"','stroke="#0e2f54"')+ring(261,53,14,"#ffc56e");
const lessons=[
 ["bayes","Naive Bayes","Which words give spam away?",bayes],
 ["perceptron","Perceptron","Teach a machine one mistake at a time.",perceptron],
 ["linear","Linear regression","Predict ice cream sales on a warm day.",linear],
 ["knn","K-nearest neighbours","Let nearby birds vote on a mystery bird.",knn],
 ["network","Neural networks","Can two switches light a lamp?",network],
 ["pca","Principal components","Turn two measurements into one.",pca],
 ["svm","Support vector machines","Find the widest gap between two fruits.",svm],
 ["descent","Gradient descent","Take a step downhill to reduce mistakes.",descent],
 ["logistic","Logistic regression","When does a chance become a yes?",logistic]
];
// Compact, original illustrations in the same reading order as the poster.
function thumbnail(i){
 const dots=[[34,80],[52,69],[74,89],[79,58],[105,78],[101,94],[135,70],[153,83],[188,88],[222,70],[50,44],[123,56],[158,64],[184,42],[201,26],[235,37],[252,18],[267,45],[234,58]];
 const axis=ln(17,9,17,106,"#afc4cf",1.2)+ln(17,106,286,106,"#afc4cf",1.2);
 const field=rect(18,9,266,96,sand,4)+path([[18,9],[18,105],[70,105],[228,9]],"none",0,mint);
 const marks=(test,pts=dots)=>pts.map(([x,y])=>test(x,y)?dot(x,y,4.9):diamond(x,y,6.4)).join("");
 switch(i){
 case 0:return [59,150,241].map((x,k)=>ln(150,29,x,82,"#80a0b8",2)+rect(x-37,71,74,33,[sand,mint,pale][k],10)+label(x,88,["prize","today","meeting"][k],ink,15,"middle",600)).join("")+rect(111,7,78,37,ink,18)+label(150,26,"Spam?",'white',16,"middle",700);
 case 1:return field+ln(70,105,228,9,blue,2.7)+marks((x,y)=>x+1.65*y<246,[[35,37],[58,65],[61,31],[87,51],[108,26],[131,51],[155,25],[46,86],[92,84],[122,92],[148,74],[173,55],[189,78],[209,64],[224,39],[248,24],[256,74],[265,52]])+axis;
 case 2:return axis+ln(20,96,279,18,blue,2.7)+series(16,k=>{let x=30+15*k,y=99-.295*x+Math.sin(k*3.6)*13;return ln(x,y,x,99-.295*x,"#d78c3a",1.8)+dot(x,y,4.9);})+dot(258,23,6,gold,"white",1.5,"pulse");
 case 3:return rect(18,9,266,96,mint,5)+path([[18,100],[82,94],[130,68],[151,72],[190,38],[206,33],[235,9],[284,9],[284,105],[18,105]],"none",0,sand)+marks(x=>x<151,[[34,55],[65,73],[58,23],[86,33],[115,48],[129,20],[149,32],[141,63],[105,83],[192,65],[200,78],[226,50],[253,74],[262,23],[243,39],[168,91],[222,92]])+ln(171,57,192,65,grey,1.4)+ln(171,57,141,63,grey,1.4)+ln(171,57,200,78,grey,1.4)+dot(171,57,36,"none",grey,1.5).replace("<circle",'<circle stroke-dasharray="4 3"')+star(171,57,10);
 case 4:{const xx=[54,154,245],yy=[[25,86],[13,56,99],[55]];return links(xx,yy,(i,j,k)=>(j+k)%2?blue:"#e29335")+nodes(xx,yy,[teal,blue,gold])+ring(245,55,13,gold);}
 case 5:return series(18,k=>{let x=37+12*k,y=99-x*.28+15*Math.sin(k*7.6),q=(y-99+.28*x)/1.0784;return ln(x,y,x-.28*q,y-q,"#96aaca",1.4)+dot(x,y,4.6);})+ln(23,92.56,275,22,blue,2.5)+ln(141,23,162,98,grey,1.6,"5 4")+label(269,11,"PC1",blue,13,"middle",700);
 case 6:{let p=[[40,42],[59,26],[74,57],[98,40],[115,22],[161,15],[39,83],[83,68],[154,90],[186,70],[215,55],[239,32],[230,86],[258,59],[255,93],[208,96]];return field+path([[38,105],[196,9],[260,9],[102,105]],"none",0,"#e5edf8")+ln(38,105,196,9,blue,1.5,"5 4")+ln(102,105,260,9,blue,1.5,"5 4")+ln(70,105,228,9,blue,2.6)+marks((x,y)=>x+1.65*y<243,p)+dot(141.4,42.2,5)+ring(141.4,42.2,9)+diamond(158.6,70.6,7)+ring(158.6,70.6,9);}
 case 7:{const pts=[.03,.22,.35,.42,.47,.5],f=t=>[18+264*t,98-327*(t-.5)**2];return axis+path(curve(f),blue,3)+path(pts.map(f),gold,2.6)+pts.map(t=>dot(...f(t),5.6,gold)).join("")+dot(150,98,6,teal,"white",1.3,"pulse");}
 case 8:return axis+ln(17,55,284,55,"#9cb1c1",1.4,"4 4")+path(curve(t=>[20+t*260,94-78*sig(13*(t-.5))]),blue,3)+series(9,k=>dot(31+13*k,94+Math.sin(k)*3,4.6)+diamond(169+13*k,16+Math.cos(k)*3,6))+dot(150,55,6,gold,"white",1.4,"pulse");
 }
}
const main=$("main"), tried=new Set();
try{for(const id of JSON.parse(localStorage.getItem("mltools-w12")||"[]"))if(lessons.some(l=>l[0]===id))tried.add(id);}catch{}
function progress(){
 $("count").textContent=tried.size+" of 9 tried";
 $("dots").innerHTML=lessons.map(([id])=>`<i class="${tried.has(id)?"done":""}"></i>`).join("");
 try{localStorage.setItem("mltools-w12",JSON.stringify([...tried]));}catch{}
}
// Relate the original nine pictures to the course while preserving their shared URLs.
const topicLinks=[
 ["Bayesian & Probabilistic Learning","bayesian-learning.html","Learn how class priors and word likelihoods combine into updated beliefs."],
 ["The Intelligence Laboratory · Single neuron","intelligence.html#neuron","Try the trainable two-switch perceptron and discover why XOR is different."],
 ["Linear Regression · Predict a number","linear-regression.html#experiment","Learn to predict numerical values from examples."],
 ["KNN · Neighbours","knn.html#choose-k","Use the same idea of nearby examples to predict a class or a number."],
 ["The Intelligence Laboratory · From neurons to networks","intelligence.html#network-slot","Compare the preconfigured switch network with an actual trainable shallow network."],
 ["Dimensionality Reduction · Fewer features","dimensionality-reduction.html#projection","A compact representation can keep variation but lose useful predictive clues."],
 ["SVM · Margins","svm.html#margin","Learn to choose a wide dividing gap between labelled examples."],
 ["Optimisation · Search for a better solution","optimisation.html#landscape","Extend gradient descent to a comparison of search strategies."],
 ["Logistic Regression · Probabilities","logistic-regression.html#threshold","Learn how a score becomes a probability and a threshold becomes a decision."]
];
function gallery(){
 main.innerHTML=`<div class="intro"><div><h2 tabindex="-1">Explore nine miniature experiments</h2><p>Pick a picture to preview one learning idea, then follow its link to the full tutorial. The visual tour is optional. Explore <a href="reinforcement-learning.html">Reinforcement Learning</a> for actions and rewards, and <a href="ensemble-learning.html">Ensemble Learning</a> for combining models.</p></div></div>
 <div class="tiles">${lessons.map(([id,name,prompt],i)=>`<a class="tile" href="#${id}"><div class="tile-top"><span class="number ${tried.has(id)?"done":""}" aria-label="${tried.has(id)?"Tried":"Experiment "+(i+1)}">${tried.has(id)?"✓":i+1}</span><h3>${name}</h3><span class="arrow" aria-hidden="true">→</span></div><p>${prompt}</p><svg aria-hidden="true" viewBox="0 0 300 115">${thumbnail(i)}</svg><span class="topic">${topicLinks[i][0]}</span></a>`).join("")}</div>
 <div class="info"><span>A tick means you changed something. These examples use invented data.</span>
 <button class="linkbtn" id="clear" ${tried.size?"":"hidden"}>Clear ticks</button><a href="#quiz" class="primary action">Take the revision quiz →</a></div>`;
 $("clear").onclick=()=>{tried.clear();progress();$("undo").hidden=false;$("clear").hidden=true;document.querySelectorAll(".tile .number").forEach((n,i)=>{n.textContent=i+1;n.classList.remove("done");n.setAttribute("aria-label","Experiment "+(i+1));});$("undo").focus();};
 const previous=[...tried];$("clear").insertAdjacentHTML("afterend",'<button id="undo" hidden class="linkbtn">Undo clear</button>');
 $("undo").onclick=()=>{previous.forEach(id=>tried.add(id));progress();gallery();$("clear").focus();};
}
let current=-1,timer,draw,coords;
function stop(){clearInterval(timer);timer=null;}
function touched(){if(current>=0&&!tried.has(lessons[current][0])){tried.add(lessons[current][0]);progress();}}
function frame({title,prompt,key,caption,controls,goal,explain,math}){
 let [,name]=lessons[current],next=lessons[current+1];
 main.innerHTML=`<div class="intro"><div><p class="kicker">${current+1} / 9 &nbsp; · &nbsp; ${name}</p><h2 tabindex="-1">${title}</h2><p>${prompt}</p></div><button class="reset" id="reset">↺ Reset</button></div>
 <div class="split"><figure class="panel picture"><div class="legend">${key}</div>
 <svg id="plot" viewBox="0 0 600 345" role="img"></svg><figcaption>${caption}</figcaption></figure>
 <aside class="panel"><div class="metric" role="status"><b id="value"></b><small id="meaning"></small></div>
 <div id="controls">${controls}</div><p class="hint" id="hint"></p><p class="challenge" id="goal" aria-live="polite"></p></aside></div>
 <div class="learn"><h3>What’s happening?</h3>${explain}<p><b>Course connection.</b> ${topicLinks[current][2]}</p><a href="${topicLinks[current][1]}">${topicLinks[current][0]} →</a></div>
 <details><summary>Show the maths behind the picture</summary>${math}<p id="working"></p></details>
 <div class="pager"><a href="#gallery">← All experiments</a><a class="primary action" href="#${next?next[0]:"quiz"}">${next?"Next · "+next[1]:"Take the quiz"} →</a></div>`;
 $("goal").dataset.prompt=goal;
 $("reset").onclick=()=>{stop();lessons[current][3]();$("reset").focus({preventScroll:true});};
 $("controls").addEventListener("input",e=>{if(e.target.type==="range"){touched();draw();}});
}
function show(svg,value,meaning,hint,win,success,working){
 $("plot").innerHTML=svg;
 $("plot").setAttribute("aria-label",value+" "+meaning+". "+hint);
 $("value").textContent=value;$("meaning").textContent=meaning;$("hint").textContent=hint;
 $("goal").classList.toggle("win",win);
 $("goal").innerHTML=win?"<b>✓ You did it.</b> "+success:"<b>Try this.</b> "+$("goal").dataset.prompt;
 $("working").innerHTML=working;
}
const slider=(id,title,min,max,step,v,a=min,b=max)=>`<div class="field"><div class="between"><label for="${id}">${title}</label><output id="${id}-val" for="${id}"></output></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><div class="between ends"><span>${a}</span><span>${b}</span></div></div>`;
const read=(id,format=fmt)=>{const v=Number($(id).value),text=format(v);$(id+"-val").textContent=text;$(id).setAttribute("aria-valuetext",text);return v;};
const btn=(id,text,primary=false)=>`<button id="${id}" class="${primary?'primary':''}">${text}</button>`;
const actions=(...buttons)=>'<div class="actions">'+buttons.join("")+'</div>';
const bind=(id,fn)=>{$(id).onclick=()=>{touched();fn();draw();};};
const pressed=(id,on)=>$(id).setAttribute("aria-pressed",String(on));
function drag(fn){
 const p=$("plot");p.classList.add("touch");
 const move=e=>{const v=new DOMPoint(e.clientX,e.clientY).matrixTransform(p.getScreenCTM().inverse());touched();fn(v.x,v.y);draw();};
 p.onpointerdown=e=>{if(e.button!==0)return;p.setPointerCapture(e.pointerId);move(e);};
 p.onpointermove=e=>{if(p.hasPointerCapture(e.pointerId))move(e);};
}
// Coordinates are in data units. A clip region keeps predictions inside the plot.
function chart(x0,x1,y0,y1,xt,yt,xTitle,yTitle,box=[69,26,575,282]){
 const [l,t,r,b]=box,X=x=>l+(r-l)*(x-x0)/(x1-x0),Y=y=>b-(b-t)*(y-y0)/(y1-y0);
 const back=`<defs><clipPath id="area"><rect x="${l}" y="${t}" width="${r-l}" height="${b-t}"/></clipPath></defs>`;
 const gridLines=xt.map(x=>ln(X(x),t,X(x),b)).join("")+yt.map(y=>ln(l,Y(y),r,Y(y))).join("");
 const labels=xt.map(x=>label(X(x),b+19,fmt(x),grey,17)).join("")+yt.map(y=>label(l-11,Y(y),fmt(y),grey,17,"end")).join("")+
 ln(l,b,r,b,grey,1.5)+ln(l,b,l,t,grey,1.5)+label((l+r)/2,330,xTitle,ink,18,"middle",600)+
 `<g transform="translate(${Math.max(15,l-58)} ${(b+t)/2}) rotate(-90)">${label(0,0,yTitle,ink,18,"middle",600)}</g>`;
 const render=(content,bg="")=>back+`<g clip-path="url(#area)">${bg+gridLines+content}</g>`+labels;
 coords={x:u=>x0+(u-l)*(x1-x0)/(r-l),y:v=>y0+(b-v)*(y1-y0)/(b-t)};
 return {X,Y,render};
}
const ticks=(a,b,d=1)=>Array.from({length:Math.round((b-a)/d)+1},(_,i)=>a+i*d);

function bayes(){
 const words=["prize","today","meeting"], spam=[.6,.4,.05], regular=[.05,.2,.5], on=[true,false,false];
 frame({title:"Does one word make an email spam?",prompt:"Imagine that 25 out of 100 emails are spam. Select words you’ve spotted in a new message. Watch the estimate change as the filter combines the clues.",
 key:legend([A,"Spam"],[B,"Ordinary mail"]),caption:"Each bar shows the filter’s estimate after one more clue. Start at the top and read down.",
 controls:'<div class="clue-title">Words you spotted</div><div class="actions clues">'+words.map((w,i)=>btn("w"+i,w)).join("")+"</div>"+actions(btn("empty","Remove all clues")),
 goal:"Keep “prize” selected. Find a second word that brings the spam estimate below 50%.",
 explain:"<p>“Prize” is common in the spam folder. “Meeting” is common in ordinary mail. When the filter sees both, their clues pull in opposite directions. An unselected word gives the filter no information here.</p><p><b>Naive Bayes</b> treats each clue as independent of the others within each folder. In real mail, words often travel together. Counting related clues separately can make an estimate too confident.</p>",
 math:'<p>Start with weights of 25 for spam and 75 for ordinary mail. Multiply each weight by the fraction of messages in that folder containing the selected word.</p><p>For spam and ordinary mail respectively, the fractions are 60% and 5% for “prize”, 40% and 20% for “today”, and 5% and 50% for “meeting”.</p><p class="formula">P(spam | clues) = spam weight ÷ (spam weight + ordinary weight)</p>'});
 words.forEach((_,i)=>bind("w"+i,()=>on[i]=!on[i]));bind("empty",()=>on.fill(false));
 draw=()=>{
  let s=25,r=75;
  const rows=[["Starting point",.25]];
  on.forEach((yes,i)=>{pressed("w"+i,yes);if(yes){s*=spam[i];r*=regular[i];rows.push(["+ “"+words[i]+"”",s/(s+r)]);}});
  $("empty").disabled=rows.length===1;
  let svg=rows.map(([name,p],i)=>{
   let y=172+(i-(rows.length-1)/2)*79;
   return label(22,y-20,name,ink,20,"start",700)+label(575,y-20,percent(p)+" spam",teal,19,"end",700)+rect(22,y,553,22,gold,5)+rect(22,y,553*p,22,teal,4)+ln(298.5,y-2,298.5,y+24,"white",2.2);
  }).join("");
  const p=s/(s+r);
  show(svg,percent(p),"estimated chance of spam",p>=.5?"The filter leans towards spam. Which word might change its mind?":"The filter leans towards ordinary mail. The starting estimate already favours this folder.",on[0]&&on[2]&&p<.5,"“Meeting” is ten times as common in ordinary mail here. It outweighs the clue from “prize”.",`With your clues, the two weights are ${fmt(s,5)} and ${fmt(r,5)}. The spam estimate is ${fmt(s,5)} ÷ ${fmt(s+r,5)} = <b>${percent(p)}</b>.`);
 };draw();
}
function perceptron(){
 const data=[[1,2,-1],[2,5,-1],[3,3,-1],[4,1,-1],[5,2,-1],[6,1,-1],[7,2,-1],[1,6,-1],[2,8,1],[4,7,1],[6,5,1],[5,8,1],[7,4,1],[8,5,1],[9,3,1],[8,8,1]];
 let a=1,b=-.45,c=0,steps=0;
 const score=(x,y)=>a*(x-5)/4+b*(y-5)/4+c;
 const errors=()=>data.filter(([x,y,z])=>(score(x,y)>=0?1:-1)!==z);
 function step(){const mistake=errors()[0];if(!mistake)return;const [x,y,z]=mistake;a+=.5*z*(x-5)/4;b+=.5*z*(y-5)/4;c+=.5*z;steps++;}
 frame({title:"Can the machine learn which fruit is ripe?",prompt:"In this example, ripe fruit tend to be sweeter and softer. A line separates the machine’s guesses. Teach it with one circled mistake and watch the line move.",
 key:legend([A,"Ripe"],[B,"Unripe"],[ring(10,10,7,red),"Wrong guess"],[L,"Dividing line"]),caption:"A green background predicts ripe. A peach background predicts unripe. Each symbol shows the actual answer.",
 controls:actions(btn("one","Learn from one mistake",true),btn("train","Finish training")),
 goal:"Keep correcting mistakes until all 16 fruit are on the right side. Watch the score after each step.",
 explain:"<p>A <b>perceptron</b> gives each measurement a weight, meaning how much it counts towards the decision. It adds the weighted measurements and an adjustable starting value. The line marks the point where the decision switches.</p><p>A correction helps with one fruit and can temporarily spoil other guesses. These examples can be split by a line. A single perceptron cannot perfectly separate every possible pattern.</p>",
 math:'<p>We rescale sweetness and softness by subtracting 5 and dividing by 4. Call these new values x and y. The machine predicts ripe when the score is zero or positive.</p><p class="formula">Score = a × x + b × y + c</p><p>On a mistake, add half of (x, y, 1) to (a, b, c) for a ripe fruit, or subtract half for an unripe fruit.</p>'});
 bind("one",step);bind("train",()=>{while(errors().length&&steps<100)step();});
 draw=()=>{
  const {X,Y,render}=chart(0,10,0,10,ticks(0,10,2),ticks(0,10,2),"Sweetness","Softness");
  const corners=[[0,0],[10,0],[10,10],[0,10]],region=[],cuts=[];
  corners.forEach((p,i)=>{const q=corners[(i+1)%4],u=score(...p),v=score(...q);
   if(u>=0)region.push([X(p[0]),Y(p[1])]);
   if((u>=0)!==(v>=0)){const h=u/(u-v),at=[X(p[0]+h*(q[0]-p[0])),Y(p[1]+h*(q[1]-p[1]))];region.push(at);cuts.push(at);}});
  const wrong=errors();$("one").disabled=$("train").disabled=!wrong.length;
  const bg=rect(0,0,600,345,sand)+(region.length?path(region,"none",0,mint):"");
  const svg=render((cuts.length?path(cuts):"")+data.map(p=>{let [x,y,z]=p;return (z===1?dot(X(x),Y(y),8):diamond(X(x),Y(y),10))+(wrong.includes(p)?ring(X(x),Y(y),14,red):"");}).join(""),bg);
  show(svg,(16-wrong.length)+" of 16","correct after "+steps+" correction"+(steps===1?"":"s"),wrong.length?`The next mistake has sweetness ${wrong[0][0]} and softness ${wrong[0][1]}. Its true label is ${wrong[0][2]===1?"ripe":"unripe"}.`:"Every training fruit is on the correct side. We need new fruit to test how well the rule travels.",!wrong.length,"You found a straight line that sorts this whole batch.",`Current weights are a = ${fmt(a,3)}, b = ${fmt(b,3)} and c = ${fmt(c,3)}.`);
 };draw();
}
function linear(){
 const data=[[12,13],[14,16],[16,18],[18,27],[20,26],[22,33],[24,35],[26,43],[28,41]];
 const avg=mean(data.map(d=>d[1])),slope=sum(data.map(([x,y])=>(x-20)*(y-avg)))/sum(data.map(([x])=>(x-20)**2));
 let auto=false;
 frame({title:"How many ice creams will we sell at 25°C?",prompt:"Each dot is a day at an ice cream stall. Move the line close to the dots. The shorter the orange gaps, the closer your guesses are to past sales.",
 key:legend([A,"Actual sales"],[L,"Your line"],[ln(10,1,10,19,gold,3),"Miss"],[B,"Prediction at 25°C"]),
 caption:"Read up from 25°C to the gold diamond, then across to the sales axis. The line can predict a value between whole numbers.",
 controls:slider("base","Sales at 20°C",20,36,.1,24)+slider("slope","Extra sales per degree",0,3.5,.05,.7,"0","3.5")+actions(btn("fit","Fit the best line",true)),
 goal:"Adjust both sliders to get the typical miss below 3 ice creams. Then compare with the best fit.",
 explain:"<p><b>Linear regression</b> predicts a number. Raising the line increases every prediction. Tilting it changes how much the prediction rises with each extra degree.</p><p>The best line here makes the total of the squared gaps as small as possible. Squaring gives large misses more influence. Other factors, such as rain, can still change sales.</p>",
 math:'<p class="formula">Sales = sales at 20°C + extra sales per degree × (temperature − 20)</p><p>For the typical miss, square every gap, average the nine results and take the square root. This is the root mean squared error (RMSE).</p>'});
 $("controls").addEventListener("input",()=>{auto=false;},true);
 bind("fit",()=>{auto=true;$("base").value=avg;$("slope").value=slope;});
 draw=()=>{
  let base=read("base"),m=read("slope",v=>fmt(v,2));
  if(auto){base=avg;m=slope;for(let [id,v] of [["base",base],["slope",m]]){$(id+"-val").textContent=fmt(v,2);$(id).setAttribute("aria-valuetext",fmt(v,2));}}
  const f=x=>base+m*(x-20),rmse=Math.sqrt(mean(data.map(([x,y])=>(y-f(x))**2)));
  const {X,Y,render}=chart(10,30,0,60,[10,15,20,25,30],ticks(0,60,10),"Temperature (°C)","Ice creams sold");
  const svg=render(ln(X(10),Y(f(10)),X(30),Y(f(30)),blue,3.6)+data.map(([x,y])=>ln(X(x),Y(y),X(x),Y(f(x)),gold,3)+dot(X(x),Y(y),7)).join("")+path([[X(25),Y(0)],[X(25),Y(f(25))],[X(10),Y(f(25))]],"#ac6614",2,"none","6 5")+diamond(X(25),Y(f(25)),11));
  show(svg,"≈ "+Math.round(f(25))+" ice creams","predicted sales at 25°C",`Typical miss across nine days is ${fmt(rmse,2)} ice creams. ${auto?"This is the best straight line for these days.":"Adjusting either slider changes the orange gaps."}`,rmse<3,"Your line is close to the dots. Some days still sell more than expected.",`At 25°C, the prediction is ${fmt(base,2)} + ${fmt(m,3)} × 5 ≈ <b>${fmt(f(25),2)}</b> ice creams. The fitted line uses unrounded values.`);
 };draw();
}
function knn(){
 const birds=[[1,2,1],[2,4,1],[2,7,1],[3,3,1],[3,6,1],[4,8,1],[4.5,5,1],[5.9,5,-1],[6.1,3,-1],[7,6,-1],[7,8,-1],[8,4,-1],[9,2,-1],[8.5,7,-1],[6.5,1,-1]];
 frame({title:"Which flock would the mystery bird join?",prompt:"The star is a new bird. Move it on the map and change how many neighbours vote. Each nearby bird gets one vote for its flock. The background shows the winning flock at each spot.",
 key:legend([A,"Flock A"],[B,"Flock B"],[star(10,10,10),"New bird"],[R,"Voters"]),
 caption:"Tap or drag the star, or use the two size sliders. Both measurements use the same 0 to 10 scale.",
 controls:slider("k","Neighbours who vote",1,9,2,3)+slider("wing","Wing length score",.5,9.5,.1,5)+slider("tail","Tail length score",.5,9.5,.1,5)+actions(btn("edge","Try a close call")),
 goal:"Choose “Try a close call”, then change the vote from 1 neighbour to 5. Can you switch flocks without moving the star?",
 explain:"<p><b>K-nearest neighbours</b> looks up the K closest examples. Here we measure straight-line distance. At K = 1, one bird decides. With more voters, a single unusual neighbour has less influence.</p><p>Very large groups can bring in distant birds that have little in common with the new one. The vote count only tells us about this group of birds.</p>",
 math:'<p class="formula">Distance = √[(difference in wing scores)² + (difference in tail scores)²]</p><p>Sort the birds from nearest to farthest. Count each flock in the first K. Equal distances are settled in the original data order.</p>'});
 $("plot").setAttribute("viewBox","97 0 400 345");
 $("plot").classList.add("birdmap");
 // Draw the majority vote on a fine square grid. Reuse the map while the star moves.
 const maps=new Map();
 function background(k){
  if(maps.has(k))return maps.get(k);
  let runs="";
  for(let row=0;row<136;row++){
   const v=10-(row+.5)*10/136;
   let start=-1;
   for(let col=0;col<=136;col++){
    const u=(col+.5)*10/136;
    let a=false;
    if(col<136){
     const ordered=birds.map(([x,y,z])=>[(x-u)**2+(y-v)**2,z]).sort((p,q)=>p[0]-q[0]);
     a=sum(ordered.slice(0,k).map(p=>p[1]))>0;
    }
    if(a&&start===-1)start=col;
    if(!a&&start!==-1){runs+='M'+(176+start*2)+' '+(12+row*2)+'h'+(col-start)*2+'v2H'+(176+start*2)+'Z';start=-1;}
   }
  }
  const image=rect(176,12,272,272,sand)+'<path fill="'+mint+'" d="'+runs+'"/>';
  maps.set(k,image);return image;
 }
 bind("edge",()=>{$("wing").value=5;$("tail").value=5;$("k").value=1;});
 drag((x,y)=>{$("wing").value=coords.x(x);$("tail").value=coords.y(y);});
 draw=()=>{
  let k=read("k"),u=read("wing"),v=read("tail");
  const close=n=>birds.map(([x,y,z])=>({x,y,z,d:Math.hypot(x-u,y-v)})).sort((a,b)=>a.d-b.d).slice(0,n);
  const voters=close(k),a=voters.filter(p=>p.z>0).length,winner=a>k/2?"A":"B";
  const {X,Y,render}=chart(0,10,0,10,ticks(0,10,2),ticks(0,10,2),"Wing length score","Tail length score",[176,12,448,284]);
  let map=voters.map(p=>ln(X(u),Y(v),X(p.x),Y(p.y),grey,1.6,"4 3")+ring(X(p.x),Y(p.y),11)).join("");
  map+=birds.map(([x,y,z])=>z===1?dot(X(x),Y(y),6.8):diamond(X(x),Y(y),9)).join("")+star(X(u),Y(v),13);
  const wins=k>1&&((voters[0].z>0)!==(a>k/2));
  show(render(map,background(k)),`Flock ${winner}`,`${a} votes for A · ${k-a} for B`,`The nearest bird belongs to flock ${voters[0].z>0?"A":"B"}. ${wins?"The wider vote reverses its choice.":"The group agrees with that closest bird."}`,wins,"The nearest bird is outvoted. Changing K alone can change the prediction.",`Distances to the ${k} selected bird${k===1?"":"s"}, in order, are ${voters.map(p=>fmt(p.d,2)).join(", ")}.`);
 };draw();
}

function network(){
 let a=1,b=1,hidden=true;const seen=new Set();
 frame({title:"Can a lamp spot two different switches?",prompt:"The lamp should light up when exactly one switch is on. Flip A and B. Follow the green wires to see how the middle layer solves the puzzle.",
 key:legend([A,"On signal"],[dot(10,10,7,"#9daebb"),"Off signal"],[ln(0,10,20,10,red,3),"Blocking signal"]),
 caption:"Read from left to right. A green wire helps the next circle turn on. A red wire holds it back. Pale wires carry a zero.",
 controls:'<div class="clue-title">Input switches</div>'+actions(btn("sa","A"),btn("sb","B"))+actions(btn("bypass","Bypass the middle layer"))+'<div class="clue-title">Switch pairs tested with the middle layer</div><div id="pairs" class="actions">'+["00","01","10","11"].map(p=>btn("pair"+p,p)).join("")+"</div>",
 goal:"With the middle layer in place, try all four pairs. A 1 means on and a 0 means off.",
 explain:"<p>A <b>neural network</b> connects small decision units in layers. One middle unit spots “A only” and the other spots “B only”. Either unit can light the lamp. Two simple tests together recognise a pattern called <b>exclusive OR</b>.</p><p>Bypass the middle layer and this single unit switches on whenever either input is on, including when both are on. One straight dividing line cannot separate the two matching pairs from the two different pairs. Here the connections are set by hand. Training a network usually means learning these weights from examples.</p>",
 math:'<p>Each circle turns on if its score reaches 0.5. A helping wire has weight +1 and a blocking wire has weight −1.</p><p class="formula">A only = step(A − B) &nbsp; · &nbsp; B only = step(B − A)</p><p>The lamp applies the same step to the sum of the middle outputs. Bypassing the middle uses A + B directly.</p>'});
 const record=()=>{if(hidden)seen.add(""+a+b);};
 bind("sa",()=>{a=1-a;record();});bind("sb",()=>{b=1-b;record();});
 bind("bypass",()=>{hidden=!hidden;record();});
 for(let p of ["00","01","10","11"])bind("pair"+p,()=>{a=+p[0];b=+p[1];record();});
 draw=()=>{
  const h1=+(a>b),h2=+(b>a),out=hidden?h1+h2:+!!(a+b),ok=out===+(a!==b);
  for(let [id,v,name] of [["sa",a,"A"],["sb",b,"B"]]){$(id).textContent=name+(v?" · On":" · Off");pressed(id,!!v);}
  $("bypass").textContent=hidden?"Bypass the middle layer":"Restore the middle layer";
  for(let p of ["00","01","10","11"]){$("pair"+p).textContent=(seen.has(p)?"✓ ":"")+p;pressed("pair"+p,p===""+a+b);}
  const connect=(x,y,u,v,on,neg=false)=>ln(x,y,u,v,on?(neg?red:teal):"#d8e2ea",on?4.5:2.5,on&&neg?"9 5":"");
  const unit=(x,y,state,title)=>dot(x,y,28,state?teal:"#eff3f7",state?teal:"#a9bdcc",2)+label(x,y,state,state?"white":grey,24,"middle",700)+label(x,y+47,title,ink,19,"middle",700);
  let s=label(71,25,"Inputs",grey,19)+label(291,25,hidden?"Middle layer":"Direct wires",grey,19)+label(517,25,"Output",grey,19);
  if(hidden)s+=connect(71,100,291,100,a)+connect(71,241,291,241,b)+connect(71,100,291,241,a,true)+connect(71,241,291,100,b,true)+connect(291,100,517,171,h1)+connect(291,241,517,171,h2)+unit(291,100,h1,"A only")+unit(291,241,h2,"B only");
  else s+=connect(71,100,517,171,a)+connect(71,241,517,171,b);
  s+=unit(71,100,a,"A")+unit(71,241,b,"B");
  if(out)s+=series(8,i=>{const x=Math.cos(i*Math.PI/4),y=Math.sin(i*Math.PI/4);return ln(517+46*x,167+46*y,517+57*x,167+57*y,gold,4);});
  s+=dot(517,167,34,out?"#ffd46e":"#edf2f6",out?"#b66d1d":"#95aabb",2.3)+rect(502,195,30,15,ink,5)+ln(507,217,527,217,ink,4)+label(517,166,out,ink,24,"middle",700)+label(517,250,out?"Lamp on":"Lamp off",ink,19,"middle",700);
  show(s,out?"Lamp on":"Lamp off",ok?"Matches the rule for this pair":"Wrong for this pair",hidden?`${seen.size} of 4 pairs tested. ${h1?"Only A is on. The upper unit recognises it.":h2?"Only B is on. The lower unit recognises it.":"The switches match. Both middle units stay off."}`:"Select 11. With both switches on, the direct wires light the lamp even though the switches match.",hidden&&seen.size===4,"The middle layer handles all four pairs. Try bypassing it with 11 selected.",hidden?`Middle outputs are ${h1} and ${h2}. Their sum is ${out}, so the lamp is ${out?"on":"off"}.`:`A + B = ${a+b}, so the direct unit is ${out?"on":"off"}.`);
 };draw();
}
function pca(){
 const result=Reduction.pca(Reduction.leaves),axis=result.axes[0].v;
 const best=Math.atan2(axis[1],axis[0])*180/Math.PI;
 frame({title:"Can one ruler describe a whole leaf?",prompt:"Each dot is a leaf with a length and a width. Rotate the blue ruler. Each dot casts a shadow onto it. Try to spread the shadows out along the ruler.",
 key:legend([A,"Leaf"],[L,"Ruler"],[ring(10,10,6,blue),"Shadow"],[D,"Detail lost"]),
 caption:"The ruler passes through the average leaf. Each dashed line shows how far the original leaf sits from its shadow.",
 controls:slider("angle","Ruler angle", -90,90,.1,-22,"−90°","90°")+actions(btn("flat","Horizontal"),btn("vertical","Vertical"),btn("best","Find the best angle with PCA",true)),
 goal:"Turn the ruler until it keeps at least 95% of the variation. Then compare your angle with PCA’s choice.",
 explain:"<p>Instead of writing down two measurements per leaf, we can write down its position on a ruler. This is a <b>projection</b>. Two leaves with the same shadow become indistinguishable on that ruler.</p><p><b>Principal component analysis (PCA)</b> finds the direction with the greatest spread of shadows. This direction is the first principal component, or PC1. The percentage describes spread retained across the whole group. It does not measure prediction accuracy.</p>",
 math:'<p>Subtract the average length and width from each pair. Call the resulting differences x and y. At angle θ the position on the ruler is s = x cos θ + y sin θ.</p><p class="formula">Variation kept = 100 × sum of s² ÷ sum of (x² + y²)</p><p>The direction of the best ruler is an eigenvector of the covariance matrix. That matrix records how the measurements vary together.</p>'});
 bind("flat",()=>$("angle").value=0);bind("vertical",()=>$("angle").value=90);bind("best",()=>$("angle").value=best);
 draw=()=>{
  const ang=read("angle",v=>fmt(v)+"°"),c=Math.cos(ang*Math.PI/180),s=Math.sin(ang*Math.PI/180);
  const X=x=>300+x*55,Y=y=>170-y*55;
  const scores=result.z.map(([x,y])=>x*c+y*s);
  const total=sum(result.z.map(([x,y])=>x*x+y*y)),part=sum(scores.map(x=>x*x)),ratio=part/total;
  let svg=rect(8,6,584,333,"#f5f9fc",10)+ln(20,170,580,170)+ln(300,15,300,326);
  const len=Math.min(4.94/Math.abs(c),2.76/Math.abs(s));
  svg+=ln(X(-len*c),Y(-len*s),X(len*c),Y(len*s),blue,3.5);
  // Both axes use the same scale, so projection lines meet the ruler at right angles.
  const points=result.z.map(([x,y],i)=>[X(x),Y(y),X(scores[i]*c),Y(scores[i]*s)]);
  svg+=points.map(([x,y,u,v])=>ln(x,y,u,v,grey,1.5,"5 5")).join("")+
   points.map(([x,y,u,v])=>dot(u,v,5,"white",blue,2.2)+dot(x,y,6)).join("");
  svg+=label(571,188,"Length",grey,17,"end")+label(311,24,"Width",grey,17,"start");
  show(svg,percent(ratio),"of the variation kept",`Each of the 14 leaves now has a single position. This ruler loses ${percent(1-ratio)} of their original spread.`,ratio>=.95,`The best direction is about ${fmt(best)}°. Notice how short the dashed lines become.`,`The sum of squared positions is ${fmt(part,2)}. The original total is ${fmt(total,2)}. Your ruler retains <b>${percent(ratio)}</b>.`);
 };draw();
}
function svm(){
 const data=[[1,2,-1],[2,5,-1],[3,3,-1],[7,3,1],[8,5,1],[9,1,1]];let extra=false;
 const fit=()=>SVM.fit(extra?[...data,[4,3,-1]]:data,{kind:"linear",C:10});
 frame({title:"Where is the widest clear path?",prompt:"Imagine walking between apples on the left and oranges on the right. Move the blue line. Your path needs the same amount of space on both sides.",
 key:legend([A,"Apple"],[B,"Orange"],[L,"Your divider"],[R,"Support vectors at best fit"]),
 caption:"The shaded strip stops at the first fruit on either side. Drag the divider or use the slider. The rings mark the two fruit that set the best gap.",
 controls:slider("divider","Divider position",1,9,.1,4)+actions(btn("add","Add an apple at 4"),btn("solve","Find the widest path",true)),
 goal:"Find the widest path, add the extra apple and find the new centre. Can you see which apple now sets the edge?",
 explain:"<p>A <b>support vector machine (SVM)</b> can separate two groups with a line. For these fruit, the best line sits halfway between the two closest opposing points. These points are the <b>support vectors</b>. Each edge of the widest strip touches one of them.</p><p>The strip is called the <b>margin</b>. Its full width here is twice the distance from the line to the nearest fruit. The two closest fruit have equal sweetness, so we only need to slide a vertical line.</p>",
 math:'<p class="formula">Best position = (rightmost apple + leftmost orange) ÷ 2</p><p>For a separating line, the full width is twice the smaller gap to the two groups. If a fruit is on the line or on the wrong side, we show zero clear width.</p>'});
 bind("add",()=>{extra=!extra;});bind("solve",()=>{const m=fit();$("divider").value=-m.bias/m.w[0];});
 drag(x=>$("divider").value=coords.x(x));
 draw=()=>{
  const x=read("divider"),left=extra?4:3,mid=(left+7)/2,gap=Math.max(0,Math.min(x-left,7-x)),optimal=Math.abs(x-mid)<.001;
  const rows=extra?[...data,[4,3,-1]]:data,sv=fit().sv;
  $("add").textContent=extra?"Remove the extra apple":"Add an apple at 4";pressed("add",extra);
  const {X,Y,render}=chart(0,10,0,6,ticks(0,10),ticks(0,6),"Weight score","Sweetness score",[83,13,533,283]);
  let svg=ln(X(x),Y(0),X(x),Y(6),blue,3.6);
  if(gap>0)for(let edge of [x-gap,x+gap])svg+=ln(X(edge),Y(0),X(edge),Y(6),blue,2,"6 5");
  svg+=rows.map(([u,v,z],i)=>(z<0?dot(X(u),Y(v),8):diamond(X(u),Y(v),10))+(sv.includes(i)?ring(X(u),Y(v),14):"")).join("");
  svg+=tag(X(x),Y(5.6),"x = "+fmt(x),blue);
  show(render(svg,rect(X(x-gap),Y(6),X(x+gap)-X(x-gap),270,pale)),fmt(2*gap)+" units","full width of your clear path",gap===0?"The divider touches a fruit or puts it on the wrong side. Move between the two rings.":optimal?"Both edges touch a fruit. The path is as wide as possible.":`Room on the left is ${fmt(x-left)} and on the right is ${fmt(7-x)}. Move towards the larger gap.`,optimal&&extra,"The new apple narrows the best path from 4 to 3 units. The centre shifts from 5 to 5.5.",`The closest opposing points are at ${left} and 7. Their midpoint is (${left} + 7) ÷ 2 = <b>${mid}</b>. The widest strip is ${7-left} units across.`);
 };draw();
}
function descent(){
 let history=[90],rate=.25;
 const loss=x=>(x-50)**2+32;
 frame({title:"How does a machine improve a guess?",prompt:"A bus journey took 42, 46, 50, 54 and 58 minutes on five days. Find one time to display on the timetable. The lower the dot sits in the bowl, the smaller the average squared mistake.",
 key:legend([L,"Error curve"],[dot(10,10,6,blue),"Past guesses"],[B,"Current guess"]),
 caption:"Follow the orange path from one guess to the next. The height is the error. The horizontal position is the suggested journey time.",
 controls:slider("rate","Step size",.05,2,.05,.25,"Small","Very large")+actions(btn("step","One step"),btn("run","Run steps"))+actions(btn("jump","Try a step that’s too large")),
 goal:"Get within one minute of the bottom of the bowl. Then try the largest step and see why the guess keeps bouncing.",
 explain:"<p><b>Gradient descent</b> is a way of improving a guess. The slope tells us which way the error rises, so we step the other way. A steep slope prompts a bigger move. The step size controls how much of that move we take.</p><p>A small step may take a long time. A step that is too large can jump over the best answer repeatedly. Even the best single time cannot match five different journeys.</p>",
 math:'<p class="formula">Mean squared error = (guess − 50)² + 32</p><p>For these five trips, the slope of the error is 2 × (guess − 50). The slider sets the fraction of the gap to travel, which is twice the learning rate for this error.</p><p class="formula">New guess = old guess − step size × (old guess − 50)</p>'});
 const step=()=>{let x=history.at(-1);history.push(x-rate*(x-50));};
 bind("step",()=>{stop();step();});
 bind("jump",()=>{stop();history=[90];$("rate").value=2;rate=2;step();step();});
 bind("run",()=>{
  if(timer){stop();return;}
  let n=0;
  timer=setInterval(()=>{step();if(++n>=20||Math.abs(history.at(-1)-50)<.05)stop();draw();},460);
 });
 draw=()=>{
  rate=read("rate",v=>fmt(v,2));
  const x=history.at(-1),close=Math.abs(x-50)<.05;
  if(close)stop();
  $("run").textContent=timer?"Pause":"Run steps";$("step").disabled=$("run").disabled=close;
  const {X,Y,render}=chart(0,100,0,2700,ticks(0,100,20),ticks(0,2500,500),"Journey time (minutes)","Mean squared error",[86,15,573,282]);
  let trail=history.slice(-50).map(v=>[X(v),Y(loss(v))]);
  let svg=path(curve(t=>[X(100*t),Y(loss(100*t))]),blue,3.5)+path(trail,gold,2.7)+trail.slice(0,-1).map(([u,v])=>dot(u,v,5,blue)).join("")+diamond(X(x),Y(loss(x)),11)+tag(X(x),Y(loss(x))-25,fmt(x)+" min");
  show(render(svg),fmt(x)+" min",`after ${history.length-1} step${history.length===2?"":"s"} · error ${fmt(loss(x),2)}`,close?"The guess has reached the bottom to within 0.05 minutes. Reset to try a different step size.":rate===2?"Each step jumps to the other side at the same height. Reduce the step size to make progress.":rate>1?"You cross the bottom with each move. Check whether the next dot is lower.":"Each move takes you part or all of the way towards the bottom.",Math.abs(x-50)<=1,"The best single guess is 50 minutes, the average of the five trips.",`With your current step size, the next guess would be ${fmt(x,2)} − ${fmt(rate,2)} × (${fmt(x,2)} − 50) ≈ <b>${fmt(x-rate*(x-50),2)} minutes</b>.`);
 };draw();
}
function logistic(){
 let anchor=null;
 frame({title:"When does a chance become a yes?",prompt:"A practice app estimates the chance of completing a puzzle. It recommends a harder puzzle when the chance reaches a cut-off. Move the practice time and then change only the cut-off.",
 key:legend([L,"Chance of success"],[B,"Your estimate"],[ln(0,10,20,10,red,2.5,"5 3"),"Cut-off"]),
 caption:"Read up from the practice time to the curve, then across to the percentage. The dashed red line is the cut-off for the recommendation.",
 controls:slider("hours","Practice time",0,10,.1,6,"0 hours","10 hours")+slider("threshold","Cut-off",5,95,1,50,"5%","95%")+actions(btn("low","Use 50%"),btn("high","Use 90%")),
 goal:"Change the recommendation by moving only the cut-off. Keep your practice time fixed.",
 explain:"<p><b>Logistic regression</b> can turn an input into a chance between 0% and 100%. The S-shaped curve describes how the estimate changes with practice time in this invented example.</p><p>A <b>threshold</b> turns that estimate into an action. Raising it makes the app more cautious. Changing it leaves the estimated chance untouched. This example describes an association and cannot guarantee a particular learner’s result.</p>",
 math:'<p class="formula">Chance = 1 ÷ (1 + e<sup>−(hours − 5)</sup>)</p><p>The number e is approximately 2.718. At 5 hours the exponent is zero, giving 1 ÷ (1 + 1) = 0.5, or 50%. We use the unrounded estimate for the decision.</p>'});
 bind("low",()=>$("threshold").value=50);bind("high",()=>$("threshold").value=90);
 draw=()=>{
  let h=read("hours",x=>fmt(x)+" h"),cut=read("threshold",x=>x+"%"),p=sig(h-5),yes=p*100>=cut;
  if(!anchor||anchor.h!==h)anchor={h,yes};
  const {X,Y,render}=chart(0,10,0,100,ticks(0,10),ticks(0,100,20),"Practice time (hours)","Estimated chance (%)");
  const svg=render(ln(X(0),Y(cut),X(10),Y(cut),red,2.7,"8 5")+path(curve(t=>[X(t*10),Y(sig(t*10-5)*100)]),blue,4)+path([[X(0),Y(100*p)],[X(h),Y(100*p)],[X(h),Y(0)]],teal,2.2,"none","5 4"),rect(X(0),Y(100),X(10)-X(0),Y(cut)-Y(100),mint))+diamond(X(h),Y(p*100),11)+tag(clamp(X(h),116,532),Y(p*100)+(p>.65?29:-29),percent(p),ink);
  show(svg,percent(p),"estimated chance of completing the puzzle",yes?`At or above the ${cut}% cut-off. The app recommends a harder puzzle.`:`Below the ${cut}% cut-off. The app recommends more practice.`,anchor.yes!==yes,"The decision changed while the chance stayed the same. The curve did not move.",`At ${fmt(h)} hours the chance is approximately <b>${percent(p)}</b>. Compare this with the ${cut}% cut-off.`);
 };draw();
}

const questions=[
 ["The word “prize” suggests spam. What can happen when “meeting” is spotted too?",["The message must be spam.","The spam estimate can fall.","The estimate must stay the same."],1,"“Meeting” was more common in ordinary mail. The filter combines both clues."],
 ["Why might a perceptron get fewer fruit right immediately after a correction?",["The line moves for all the fruit.","The fruit change sweetness.","The machine forgets the data."],0,"A correction for one fruit shifts a shared rule. Other fruit can land on the wrong side."],
 ["Which line best predicts past ice cream sales using squared errors?",["The steepest line.","The one that touches the hottest day.","The one with the smallest total squared gaps."],2,"Every day contributes a gap. Squaring those gaps gives large misses extra weight."],
 ["The closest bird is in flock A. Of the five closest birds, three are in B. What happens at K = 5?",["Flock A wins because it is nearest.","Flock B wins by three votes to two.","There is a tie."],1,"Each of the five neighbours gets one vote in this experiment."],
 ["A lamp should light when exactly one switch is on. What happens when both are on in our full network?",["The lamp stays off.","The lamp lights twice as brightly.","The top unit switches on."],0,"Neither “A only” nor “B only” is true. Both middle units send zero."],
 ["What does the first PCA ruler aim to keep?",["The most dots touching the ruler.","The largest average leaf.","The greatest spread of the shadows."],2,"PCA chooses the direction with the most variation. A wider spread helps distinguish positions."],
 ["The nearest apple is at 4 and the nearest orange at 7, with the same sweetness. Where is the widest path centred?",["4","5.5","7"],1,"The midpoint is 5.5. It leaves 1.5 units on each side."],
 ["A guess bounces between 90 and 10 minutes at the same error. What could help?",["Take a smaller step.","Take an even larger step.","Repeat that exact move forever."],0,"A smaller step lets the guess get closer to the bottom of the bowl."],
 ["The estimated chance stays at 73%. What happens if the cut-off rises from 50% to 90%?",["The chance rises to 90%.","The app still recommends a harder puzzle.","The recommendation switches to more practice."],2,"The estimate stays at 73%. It clears 50% but falls below 90%."]
];
const reviewLinks=lessons.map(([id,name])=>["#"+id,name]);
for(const [i,q,options,right,why] of [
 [1,"Which emails should stay sealed until you have chosen a filter?",["The training emails","The validation emails","The test emails"],2,"Training teaches the model. Validation helps you choose. Test emails give a final independent check."],
 [4,"A filter gets all 27 training emails right but only 6 of 9 validation emails right. What should you do?",["Compare its validation mistakes with other filters.","Choose it because training was perfect.","Tune it on the test set."],0,"A rule can remember the training examples. Validation tells you more about performance on new messages."],
 [6,"Two filters each get 6 of 9 emails right. A false alarm costs 3 points and a missed spam costs 1. Which costs less?",["Two false alarms and one miss","No false alarms and three misses","They cost the same."],1,"The first costs 2 × 3 + 1 = 7. The second costs 3 × 1 = 3. Equal accuracy can hide very different costs."]
]){
 questions.push([q,options,right,why]);
 const [number,href,title]=Finale.week[i];
 reviewLinks.push([href,({"01":"Intelligence","02":"Data & validation","03":"KNN","04":"Linear regression","05":"Logistic regression","06":"Model evaluation","07":"Generalisation","09":"SVM","11":"Dimensionality reduction"})[number]||title]);
}
let index=0,answers=[];
const quizKey="mltools-course-quiz-v2";
try{
 const saved=JSON.parse(sessionStorage.getItem(quizKey));
 if(saved&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<=questions.length&&
    Array.isArray(saved.answers)&&saved.answers.length>=saved.index&&saved.answers.length<=Math.min(saved.index+1,questions.length)&&
    saved.answers.every(i=>[0,1,2].includes(i))){
  index=saved.index;answers=saved.answers;
 }
}catch{}

function quiz(){
 try{sessionStorage.setItem(quizKey,JSON.stringify({index,answers}));}catch{}
 const score=answers.filter((v,i)=>questions[i][2]===v).length;
 main.innerHTML=`<div class="intro quizintro"><div><h2 tabindex="-1">Whole-course revision quiz</h2><p>Nine picture questions and three decisions about unseen data. Review a lab and return in this tab to continue.</p></div><button id="restart" class="reset">↺ Start again</button></div><div class="panel quiz" id="quizbox"></div>`;
 const refresh=()=>{quiz();$("quizbox").querySelector("h3").focus();};
 $("restart").onclick=()=>{index=0;answers=[];refresh();};
 if(index===questions.length){
  const review=reviewLinks.filter((l,i)=>answers[i]!==questions[i][2]);
  $("quizbox").innerHTML=`<h3 tabindex="-1">You scored ${score} out of ${questions.length}.</h3><p class="insight">${review.length?"Revisit the ideas you missed using the links below.":"You answered every question correctly. Can you explain why equal accuracy can hide different costs?"}</p><div class="answers">${review.map(l=>`<a href="${l[0]}">${l[1]} →</a>`).join("")}</div><div class="pager"><a href="#challenge" class="action primary">Return to the Spam Filter Challenge →</a>${btn("retry","Try again")}</div>`;
  $("retry").onclick=$("restart").onclick;return;
 }
 const [q,options,right,why]=questions[index];
 const [href,name]=reviewLinks[index],chosen=answers[index];
 $("quizbox").innerHTML=`<div class="between"><span>Question ${index+1} of ${questions.length}</span><span>${score} correct</span></div><h3 tabindex="-1">${q}</h3>
 <div class="answers">${options.map((t,i)=>`<button ${chosen===undefined?"":'disabled'} class="${chosen===undefined?'':i===right?'right':chosen===i?'wrong':''}">${String.fromCharCode(65+i)}. &nbsp;${t}</button>`).join("")}</div>
 <div id="feedback" tabindex="-1">${chosen===undefined?"":`<p class="insight"><b>${chosen===right?"Correct.":"The answer is "+String.fromCharCode(65+right)+"."}</b> ${why}</p>`}</div>
 <div class="pager"><a href="${href}">Review · ${name} →</a>${chosen===undefined?"":btn("advance",index===questions.length-1?"See results →":"Next question →",true)}</div>`;
 document.querySelectorAll(".answers button").forEach((button,i)=>button.onclick=()=>{answers[index]=i;quiz();$("feedback").focus();});
 if($("advance"))$("advance").onclick=()=>{index++;refresh();};
}
function route(first=false){
 stop();const slug=location.hash.slice(1);

 const prev=current;current=lessons.findIndex(l=>l[0]===slug);
 const pictures=current>=0||slug==="gallery"||!slug,isQuiz=slug==="quiz";
 document.querySelectorAll("nav a").forEach(a=>a.removeAttribute("aria-current"));
 $(pictures?"home":isQuiz?"quiz-link":"challenge-link").setAttribute("aria-current","page");
 $("progress").hidden=!pictures;
 const title=current>=0?lessons[current][1]:isQuiz?"Whole-course revision quiz":pictures?"Experiments":"Spam Filter Challenge";
 document.title=title+" · Experiment gallery | MLTools";
 if(current>=0)lessons[current][3]();
 else if(isQuiz)quiz();
 else if(pictures)gallery();
 else if(slug==="challenge")Finale.render();else gallery();
 if(!first){
  const tile=prev>=0&&slug==="gallery"?document.querySelectorAll(".tile")[prev]:null;
  const focus=tile||main.querySelector("h2");
  focus.focus({preventScroll:true});
  if(tile)tile.scrollIntoView({block:"nearest"});else window.scrollTo(0,innerWidth<901?document.querySelector("nav").offsetTop:0);
 }
}
document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();main.focus();main.scrollIntoView();});
window.addEventListener("hashchange",()=>route());
progress();route(true);
})();
