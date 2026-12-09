/* Shared public-data explorer: original public records, no uploads or external data requests. */
(()=>{"use strict";
const host=document.querySelector(".ml-public-data");if(!host)return;
const records=window.TREE_DATA;
const fields={iris:["Sepal length (cm)","Sepal width (cm)","Petal length (cm)","Petal width (cm)"],breast_cancer:["Mean","Standard error of","Worst"].flatMap(p=>["radius","texture","perimeter","area","smoothness","compactness","concavity","concave points","symmetry","fractal dimension"].map(f=>p+" "+f))};
const names={iris:["setosa","versicolor","virginica"],breast_cancer:["malignant","benign"]};
const colors=["#1577ad","#d97706","#188267"];
const el=q=>host.querySelector(q),ds=el(".ml-dataset"),x=el(".ml-x"),y=el(".ml-y"),reveal=el(".ml-labels"),plot=el(".ml-public-plot"),status=el(".ml-public-status"),key=el(".ml-public-key");
if(!records||!Array.isArray(records.iris)||!Array.isArray(records.breast_cancer)){status.textContent="The bundled dataset could not be loaded. Use the public source links below.";return;}
function configure(){let f=fields[ds.value];for(let e of [x,y]){e.replaceChildren(...f.map((s,i)=>new Option(s,i)))}x.value=ds.value==="iris"?2:0;y.value=ds.value==="iris"?3:1;render()}
function render(){let k=ds.value,rows=records[k],a=+x.value,b=+y.value,f=fields[k],xs=rows.map(r=>r[a]),ys=rows.map(r=>r[b]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys);
let X=v=>65+(v-loX)/(hiX-loX||1)*575,Y=v=>260-(v-loY)/(hiY-loY||1)*220;
const n=v=>Number(v.toPrecision(3)),counts=names[k].map((_,i)=>rows.filter(r=>r.at(-1)===i).length);
let grid="";for(let i=0;i<=4;i++){let px=65+i*575/4,py=260-i*220/4;grid+='<path d="M'+px+' 40 V260 M65 '+py+' H640" stroke="#dce4ec" fill="none"/><text x="'+px+'" y="279" text-anchor="middle" font-size="11">'+n(loX+i*(hiX-loX)/4)+'</text><text x="57" y="'+(py+4)+'" text-anchor="end" font-size="11">'+n(loY+i*(hiY-loY)/4)+'</text>';}
plot.innerHTML='<g fill="#53657a" font-family="system-ui,sans-serif">'+grid+'</g><path d="M65 40 V260 H640" stroke="#71839a" fill="none"/>'+rows.map(r=>'<circle cx="'+X(r[a])+'" cy="'+Y(r[b])+'" r="'+(rows.length>200?2.7:4)+'" fill="'+(reveal.checked?colors[r.at(-1)]:"#74869b")+'" opacity=".68"><title>'+f[a]+': '+r[a]+'; '+f[b]+': '+r[b]+(reveal.checked?'; known label: '+names[k][r.at(-1)]:"")+'</title></circle>').join("")+'<g font-family="system-ui,sans-serif" fill="#182d43" font-size="13"><text x="352" y="307" text-anchor="middle">'+f[a]+'</text><text x="13" y="150" transform="rotate(-90 13 150)" text-anchor="middle">'+f[b]+'</text></g>';
key.replaceChildren();if(reveal.checked)names[k].forEach((v,i)=>{let span=document.createElement("span"),dot=document.createElement("i");dot.style.background=colors[i];span.append(dot,document.createTextNode(v+" ("+counts[i]+")"));key.append(span)});
status.textContent=rows.length+" records · "+f.length+" measured features · "+(reveal.checked?"Original labels shown; these are not model predictions.":"Original labels hidden; only measurements are shown.")+(a===b?" Both axes use the same feature.":"");
}
ds.addEventListener("change",configure);x.addEventListener("change",render);y.addEventListener("change",render);reveal.addEventListener("change",render);
el(".ml-download").addEventListener("click",()=>{let k=ds.value,rows=records[k],csv=[fields[k].concat("known_label").join(","),...rows.map(r=>r.slice(0,-1).concat(names[k][r.at(-1)]).join(","))].join("\n"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download=k+".csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
configure();
})();