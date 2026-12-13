/* Supervised investigation interface. Preserve the existing benchmark protocol and IDs. */
(()=>{
"use strict";
const C=window.MLCapstone,B=window.MLBenchmark;if(!C||!B)return;
const $=id=>document.getElementById(id),esc=v=>String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),fmt=C.fmt,pct=C.pct;
const controls=["cap-task","cap-size","cap-scale","cap-tuning","cap-components","cap-seed","cap-positive","cap-noise","cap-missing","cap-shift","cap-preset"];
const select=(e,options,selected)=>{e.innerHTML=options.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join("");if(options.some(a=>String(a[0])===String(selected)))e.value=selected};
let result=null,locked=false,busy=false,history=[],number=0,runId=null;
const clsFields=[["balanced","Balanced accuracy"],["accuracy","Accuracy"],["precision","Precision"],["recall","Recall"],["f1","F1"]];
const regFields=[["mae","MAE ↓"],["mse","MSE ↓"],["rmse","RMSE ↓"],["r2","R² ↑ (optional)"]];
const fields=task=>task==="classification"?clsFields:regFields;
function settings(){return {task:$("cap-task").value,fraction:Number($("cap-size").value),mode:$("cap-scale").value,tuned:$("cap-tuning").value==="tuned",models:[...$("cap-models").querySelectorAll('input:checked')].map(e=>e.value),parameters:Object.fromEntries([...$("cap-models").querySelectorAll("select")].map(e=>[e.dataset.key,Number(e.value)])),components:Number($("cap-components").value),seed:Number($("cap-seed").value),positiveFraction:$("cap-task").value==="classification"?Number($("cap-positive").value):1,noise:Number($("cap-noise").value),missing:Number($("cap-missing").value),shift:Number($("cap-shift").value)}}
const lower=k=>["mae","mse","rmse"].includes(k);
const value=(v,task)=>task==="classification"?pct(v):fmt(v);
function sorted(key){return [...result.models].sort((a,b)=>{let x=a.metrics[key],y=b.metrics[key];return !Number.isFinite(x)?!Number.isFinite(y)?0:1:!Number.isFinite(y)?-1:lower(key)?x-y:y-x})}
function renderModels(preserve=false){
 let previous=preserve?settings():null,task=$("cap-task").value;
 $("cap-models").replaceChildren();
 for(const spec of C.specs[task]){
  const row=document.createElement("div");row.className="research-model-row";
  const lab=document.createElement("label"),input=document.createElement("input");input.type="checkbox";input.value=spec.key;input.checked=!previous||previous.models.includes(spec.key);lab.append(input,document.createTextNode(spec.label));row.append(lab);
  if(spec.params.length>1){const s=document.createElement("select");s.dataset.key=spec.key;s.setAttribute("aria-label",spec.label+" parameter");select(s,spec.params.map(v=>[v,C.config(spec.key,v)]),previous?.parameters[spec.key]??spec.params[1]);row.append(s)}
  else {const span=document.createElement("small");span.textContent="Fixed baseline";row.append(span)}
  $("cap-models").append(row);
 }
 select($("cap-components"),(task==="classification"?[0,2,5,10]:[0,1,2]).map(v=>[v,v?"PCA · "+v+" components":"All input features"]),0);
 $("cap-positive").value="1";$("cap-positive-wrap").hidden=task!=="classification";
}
function setDisabled(){
 controls.forEach(id=>$(id).disabled=locked||busy);
 const tuned=$("cap-tuning").value==="tuned";
 $("cap-models").querySelectorAll("input,select").forEach(e=>e.disabled=locked||busy||e.tagName==="SELECT"&&(tuned||!e.closest(".research-model-row").querySelector("input").checked));
 $("cap-run").disabled=locked||busy||!settings().models.length;$("cap-reset").disabled=busy;$("cap-test").disabled=!result||locked||busy;$("cap-choice").disabled=locked||busy;
}
function protocol(){
 const s=settings(),d=C.setup(s.task,s.fraction,s.seed,s.positiveFraction),stressed=s.noise||s.missing||s.shift;
 $("cap-protocol").textContent=(s.task==="classification"?"Wisconsin breast cancer · 30 features · malignant is positive.":"Iris · predict petal length from three measurements.")+" Selected training "+d.train.length+"/"+d.total+" · validation "+d.validation.length+" · reserved test "+(s.task==="classification"?115:30)+". "+(s.components?"Median imputation, "+s.mode+" scaling and PCA are fitted within each training fold. ":"Median imputation and "+s.mode+" scaling are fitted within each training fold. ")+(s.tuned?"Three candidates × three training-only folds. ":"Fixed chosen settings. ")+(stressed?"Validation measurements are artificially perturbed; training and reserved test remain clean. ":"Validation and test inputs are clean. ")+(B.seen(d.dataset)?"A shared test score was previously viewed; further reveals are practice.":"No test reveal recorded in this browser.");
}
function invalidate(){if(locked||busy)return;result=null;$("cap-results").hidden=true;$("cap-status").textContent="Settings changed. Run the comparison on validation data.";protocol();setDisabled()}
function rows(headers,values,table){table.querySelector("thead").innerHTML="<tr>"+headers.map(h=>"<th>"+esc(h)+"</th>").join("")+"</tr>";table.querySelector("tbody").innerHTML=values.map((r,i)=>'<tr'+(table.id==="cap-table"&&i===0?' class="cap-best"':"")+'>'+r.map(v=>"<td>"+esc(v)+"</td>").join("")+"</tr>").join("")}
function render(){
 let key=$("cap-rank").value,m=sorted(key),f=fields(result.task);
 rows(["Model","Setting",...f.map(v=>v[1]),"Fit (ms)","Search (ms)","Predict (ms)"],m.map(x=>[x.label,x.setting,...f.map(([k])=>value(x.metrics[k],result.task)),fmt(x.fitMs,1),fmt(x.searchMs,1),fmt(x.predictMs,2)]),$("cap-table"));
 let finite=m.map(x=>x.metrics[key]).filter(Number.isFinite),lo=Math.min(0,...finite),hi=Math.max(...finite,1e-12);
 $("cap-bars").innerHTML=m.map((x,i)=>{let v=x.metrics[key],w=Number.isFinite(v)?Math.max(0,Math.min(100,100*(v-lo)/(hi-lo||1))):0;return '<div class="cap-bar'+(i===0?' cap-leading':'')+'"><span>'+esc(x.label)+'</span><span class="cap-bar-track"><i style="width:'+w+'%"></i></span><strong>'+value(v,result.task)+'</strong></div>'}).join("");
 let opts=m.map(x=>[x.key,x.label+" · "+x.setting]);select($("cap-choice"),opts,$("cap-choice").value);select($("cap-inspect-model"),opts,$("cap-inspect-model").value);explain();
}
function diagnostic(model){
 let host=$("cap-diagnostic");host.replaceChildren();
 const title=document.createElement("h4");title.textContent=model.label+" · validation diagnostics";host.append(title);
 if(result.task==="classification"){
 const z=model.metrics,t=document.createElement("table");t.className="research-confusion";
 t.innerHTML='<thead><tr><th>Actual / predicted</th><th>Benign</th><th>Malignant</th></tr></thead><tbody><tr><th>Benign</th><td class="research-good">'+z.tn+'</td><td class="research-error">'+z.fp+'</td></tr><tr><th>Malignant</th><td class="research-error">'+z.fn+'</td><td class="research-good">'+z.tp+'</td></tr></tbody>';host.append(t);
 const p=document.createElement("p");p.className="cap-small";p.textContent="Missed malignant examples: "+z.fn+"; false alerts: "+z.fp+". Educational benchmark only, not clinical advice.";host.append(p)
 }else{
 let y=result.data.validation.map(r=>r.y),p=model.pred,lo=Math.min(...y,...p),hi=Math.max(...y,...p),X=v=>55+(v-lo)/(hi-lo||1)*435,Y=v=>245-(v-lo)/(hi-lo||1)*205;
 const fig=document.createElement("figure");fig.className="research-plot";
 fig.innerHTML='<svg viewBox="0 0 520 290" role="img" aria-label="Actual versus predicted petal length; dashed diagonal denotes perfect agreement"><rect x="55" y="40" width="435" height="205" fill="#fafbf9" stroke="#d9dde4"/><path d="M55 245L490 40" fill="none" stroke="#a18546" stroke-width="2" stroke-dasharray="5 4"/>'+y.map((v,i)=>'<circle cx="'+X(v)+'" cy="'+Y(p[i])+'" r="4" fill="#1769aa" opacity=".8"><title>Record '+result.data.validation[i].id+': actual '+fmt(v,2)+', predicted '+fmt(p[i],2)+'</title></circle>').join("")+'<g fill="#526176" font-size="12"><text x="55" y="262">'+fmt(lo,1)+'</text><text x="490" y="262" text-anchor="end">'+fmt(hi,1)+'</text><text x="46" y="245" text-anchor="end">'+fmt(lo,1)+'</text><text x="46" y="43" text-anchor="end">'+fmt(hi,1)+'</text><text x="272" y="282" text-anchor="middle">Actual petal length (cm)</text><text x="15" y="145" transform="rotate(-90 15 145)" text-anchor="middle">Predicted (cm)</text></g></svg><figcaption>Points on the gold diagonal are exact predictions. Vertical deviations are errors.</figcaption>';host.append(fig)
 }
}
function explain(){
 if(!result)return;let model=result.models.find(x=>x.key===$("cap-inspect-model").value)||result.models[0],r=result.data.validation[Number($("cap-observation").value)||0],p=model.model.predict(r.x),target=v=>result.task==="classification"?C.nameClass(v):fmt(v,2)+" cm";
 $("cap-explanation").textContent="Record #"+r.id+" · model prediction: "+target(p)+" · known target: "+target(r.y)+".\n"+model.model.explain(r.x);diagnostic(model)
}
function historyDraw(){let s=settings(),h=history.filter(x=>x.task===s.task);$("cap-history").hidden=!h.length;if(!h.length)return;let f=s.task==="classification"?"balanced":"mae",spec=C.specs[s.task];rows(["Run","Training","Scaling","PCA","Seed",...spec.map(x=>x.label)],h.map(x=>["#"+x.number,x.n+" records",x.config.mode,x.config.components||"None",x.config.seed,...spec.map(m=>value(x.values[m.key],s.task))]),$("cap-history-table"))}
function emit(type,detail){window.dispatchEvent(new CustomEvent(type,{detail}))}
function record(r){
 const data={task:r.task,config:r.config,n:r.data.train.length,m:r.data.validation.length,trainIds:r.data.train.map(x=>x.id),validationIds:r.data.validation.map(x=>x.id),models:r.models.map(x=>({key:x.key,label:x.label,setting:x.setting,parameter:x.parameter,cv:x.cv,metrics:x.metrics,fitMs:x.fitMs,searchMs:x.searchMs,predictMs:x.predictMs,pred:x.pred})),hypothesis:$("cap-hypothesis").value,protocol:$("cap-protocol").textContent};
 runId="sup-"+Date.now()+"-"+number;emit("ml-research-run",{id:runId,data});
}
$("cap-task").addEventListener("change",()=>{renderModels();invalidate();historyDraw()});
controls.slice(1).filter(id=>id!=="cap-preset").forEach(id=>$(id).addEventListener("change",invalidate));
$("cap-models").addEventListener("change",invalidate);
$("cap-preset").addEventListener("change",()=>{
 const v=$("cap-preset").value;
 if(v==="custom")return;
 $("cap-size").value="1";$("cap-scale").value="standard";$("cap-tuning").value="fixed";$("cap-components").value="0";$("cap-positive").value="1";$("cap-noise").value="0";$("cap-missing").value="0";$("cap-shift").value="0";
 if(v==="scaling")$("cap-scale").value="raw";if(v==="small")$("cap-size").value=".25";if(v==="pca")$("cap-components").value="2";if(v==="noise")$("cap-noise").value=".5";if(v==="missing")$("cap-missing").value=".25";if(v==="shift")$("cap-shift").value="1";
 if(v==="imbalance"){if($("cap-task").value!=="classification"){$("cap-task").value="classification";renderModels()}$("cap-positive").value=".25"}
 invalidate()
});
$("cap-run").onclick=()=>{
 if(busy||locked||!settings().models.length)return;busy=true;result=null;$("cap-results").hidden=true;$("cap-status").textContent="Fitting selected models on training examples…";setDisabled();let s=settings();
 setTimeout(()=>{try{
 result=C.run(s);number++;let f=s.task==="classification"?"balanced":"mae";history.push({number,task:s.task,n:result.data.train.length,config:result.config,values:Object.fromEntries(result.models.map(x=>[x.key,x.metrics[f]]))});history=history.slice(-30);
 select($("cap-rank"),fields(s.task));select($("cap-observation"),result.data.validation.map((r,i)=>[String(i),"Record #"+r.id]));$("cap-choice").innerHTML="";$("cap-inspect-model").innerHTML="";$("cap-test-output").textContent="Test scores are not displayed before you lock a choice. The reserved test is clean, even if validation was stressed.";render();$("cap-results").hidden=false;
 $("cap-status").textContent="Validation comparison complete. "+result.data.train.length+" training records and "+result.data.validation.length+" identical validation records per model. "+(s.tuned?"Selection of settings used only training folds. ":"")+"Inspect the trade-offs, then justify your choice.";historyDraw();record(result);
 }catch(e){result=null;$("cap-status").textContent="Comparison could not run: "+e.message;console.error(e)}finally{busy=false;setDisabled()}},25)
};
$("cap-rank").onchange=render;$("cap-inspect-model").onchange=explain;$("cap-observation").onchange=explain;
$("cap-test").onclick=()=>{
 if(!result||locked||busy)return;let m=result.models.find(x=>x.key===$("cap-choice").value);if(!m)return;
 const seen=B.seen(result.data.dataset),test=result.data.test(),v=C.evaluate(test,m.model,result.task),f=fields(result.task);B.mark(result.data.dataset);locked=true;
 $("cap-test-output").textContent="Locked: "+m.label+" · "+m.setting+". "+(seen?"Reused teaching test (practice)":"Reserved test")+" · "+test.length+" clean records.\n"+f.map(([k,t])=>t+": "+value(v[k],result.task)).join(" · ")+(result.task==="classification"?"\nTP "+v.tp+" · TN "+v.tn+" · FP "+v.fp+" · FN "+v.fn:"")+"\nDo not tune using this score. Resetting does not restore independence.";emit("ml-research-test",{id:runId,test:{key:m.key,label:m.label,setting:m.setting,metrics:v,n:test.length,previouslyViewed:seen,clean:true}});protocol();setDisabled()
};
$("cap-reset").onclick=()=>{if(busy)return;locked=false;result=null;$("cap-results").hidden=true;$("cap-status").textContent="Ready for another validation experiment. Previously revealed test scores remain marked as practice.";protocol();setDisabled()};
$("cap-clear-history").onclick=()=>{history=[];historyDraw()};
$("cap-export-figure").onclick=()=>{
 if(!result)return;
 const key=$("cap-rank").value,models=sorted(key),f=fields(result.task).find(x=>x[0]===key)?.[1]||key,values=models.map(x=>x.metrics[key]).filter(Number.isFinite),lo=Math.min(0,...values),hi=Math.max(1e-9,...values),W=780,H=100+models.length*46,L=235,R=690,X=v=>L+(v-lo)/(hi-lo||1)*(R-L);
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Validation model comparison"><title>Validation model comparison</title><rect width="'+W+'" height="'+H+'" fill="white"/><g font-family="system-ui,sans-serif"><text x="20" y="26" font-size="16" font-weight="600" fill="#10254a">'+esc(f)+'</text><text x="20" y="48" font-size="12" fill="#526176">Public teaching benchmark · validation only</text><path d="M'+X(0)+' 63V'+(H-28)+'" stroke="#a18546" stroke-dasharray="4 3"/>';
 models.forEach((m,i)=>{const y=68+46*i,v=m.metrics[key];svg+='<text x="20" y="'+(y+17)+'" font-size="13" fill="#10254a">'+esc(m.label)+'</text>';if(Number.isFinite(v))svg+='<rect x="'+Math.min(X(0),X(v))+'" y="'+y+'" width="'+Math.abs(X(v)-X(0))+'" height="22" rx="3" fill="'+(i?"#1769aa":"#a18546")+'"/>';svg+='<text x="704" y="'+(y+17)+'" font-size="12" fill="#10254a">'+esc(value(v,result.task))+'</text>'});
 svg+='<text x="'+L+'" y="'+(H-8)+'" font-size="11" fill="#526176">'+esc(value(lo,result.task))+'</text><text x="'+R+'" y="'+(H-8)+'" text-anchor="end" font-size="11" fill="#526176">'+esc(value(hi,result.task))+'</text></g></svg>';
 const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"})),a=document.createElement("a");a.href=url;a.download="mltools-validation-comparison.svg";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
};

function applyConfig(s){
 if(busy)return false;
 locked=false;result=null;$("cap-results").hidden=true;
 const put=(id,v)=>{const e=$(id);const choice=[...e.options].find(o=>String(o.value)===String(v)||Number.isFinite(Number(v))&&Number(o.value)===Number(v));if(choice)e.value=choice.value};
 put("cap-task",s.task);renderModels();put("cap-preset","custom");put("cap-size",s.fraction);put("cap-scale",s.mode);put("cap-tuning",s.tuned?"tuned":"fixed");put("cap-components",s.components);put("cap-seed",s.seed);put("cap-positive",s.positiveFraction);put("cap-noise",s.noise);put("cap-missing",s.missing);put("cap-shift",s.shift);
 $("cap-models").querySelectorAll("input").forEach(e=>e.checked=(s.models||[]).includes(e.value));$("cap-models").querySelectorAll("select").forEach(e=>{const v=s.parameters?.[e.dataset.key];if([...e.options].some(o=>Number(o.value)===Number(v)))e.value=String(v)});
 invalidate();historyDraw();return true
}
renderModels();protocol();setDisabled();window.MLCapstoneUI={settings,getResult:()=>result,applyConfig};
})();