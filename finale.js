/* Optional revision challenge in The Intelligence Laboratory. The split is fixed. Only the training rows enter the two learners.
   The original Model Evaluation score is a supplied baseline, not a probability fitted here. */
"use strict";
const Finale = (() => {
  const $ = id => document.getElementById(id);
  const week = [
    ["01","intelligence.html#rules","What are we predicting?","Use known labels to learn a rule for new cases."],
    ["02","data-splitting.html#playground","Which examples can we use?","Save separate messages for choosing and testing."],
    ["03","knn.html#choose-k","Which neighbours count?","Change K and check how the vote changes."],
    ["04","linear-regression.html#experiment","A number or a category?","Predict sales with a line. Spam needs a class decision."],
    ["07","regularisation.html#curves","Will the pattern hold up?","A perfect training score can hide mistakes on new data."],
    ["05","logistic-regression.html#threshold","When does a score become a flag?","A cut-off turns a score into a decision."],
    ["06","classification-evaluation.html#threshold-simulator","Which mistakes matter?","Revisit these nine scores, false alarms and missed spam."],
    ["09","svm.html#margin","Where does the divider go?","Find a boundary between groups using the margin."],
    ["11","dimensionality-reduction.html#projection","What can we leave out?","Reducing measurements can discard useful clues."]
  ];
  function courseMap(){
    return `<section class="course-map"><h2>How the topics connect</h2><p>Follow a question back to its lab. Your challenge stays here when you return in this tab.</p>
      <div class="week-grid">${[...week].sort((a,b)=>Number(a[0])-Number(b[0])).map(([n,url,q,why])=>`<a href="${url}"><small>${({ "01":"Intelligence","02":"Data & validation","03":"KNN","04":"Linear regression","05":"Logistic regression","06":"Model evaluation","07":"Generalisation","09":"SVM","11":"Dimensionality reduction" })[n]} →</small><strong>${q}</strong><span>${why}</span></a>`).join("")}</div></section>`;
  }
  const mail=(colour="#087e75")=>`<svg viewBox="0 0 32 26" aria-hidden="true"><rect x="1" y="2" width="30" height="22" rx="4" fill="${colour}"/><path d="M3 5L16 15 29 5" stroke="white" stroke-width="2" fill="none"/></svg>`;
  // Each row contains the original spam score, a second link-risk score and the true label.
  // Both scores are illustrative and use the same scale, from 0 to 100.
  const train=[
    [8,16,0],[14,29,0],[19,8,0],[22,48,0],[25,79,0],[29,35,0],[32,23,0],
    [37,52,0],[41,16,0],[48,39,0],[53,66,0],[64,24,0],[69,18,0],[86,34,0],
    [21,88,1],[35,90,1],[41,64,1],[46,54,1],[57,83,1],[62,68,1],[65,55,1],
    [70,90,1],[74,46,1],[79,75,1],[85,20,1],[89,62,1],[94,88,1]
  ];
  const links=[82,47,62,36,89,12,55,45,43];
  const validation=[...InboxExample.spam,...InboxExample.genuine].map((s,i)=>
    [s,links[i],Number(i<InboxExample.spam.length)]).sort((a,b)=>b[0]-a[0]);
  const test=[[88,71,1],[82,70,1],[79,28,0],[70,36,0],[62,83,1],[46,63,0],[37,79,1],[34,38,0],[18,15,0]];
  const svm=SVM.fit(train.map(([s,l,y])=>[s/100,l/100,y?1:-1]),{kind:"linear",C:2});
  const dec=x=>(x/100).toFixed(2);
  const pct=(n,d)=>d?Number((100*n/d).toFixed(1))+"%":"—";
  const plural=(n,word)=>n+" "+word+(n===1?"":"s");
  const modes=["score","knn","svm"];
  const defaults=()=>({stage:1,cost:"protect",model:"score",cut:50,k:3,practice:false,answer:null});
  const key="mltools-finale-v1";
  let s=defaults();
  try{
    const x=JSON.parse(sessionStorage.getItem(key));
    if(x && [1,2,3].includes(x.stage) && ["protect","catch"].includes(x.cost) &&
       modes.includes(x.model) && Number.isInteger(x.cut) && x.cut>=0 && x.cut<=100 &&
       [1,3,5,7].includes(x.k) && [null,0,1,2].includes(x.answer)){
      s={stage:x.stage,cost:x.cost,model:x.model,cut:x.cut,k:x.k,practice:!!x.practice,answer:x.answer};
    }
  }catch{}
  function save(){try{sessionStorage.setItem(key,JSON.stringify(s));}catch{}}
  const weights=()=>s.cost==="protect"?[3,1]:[1,3];
  const priority=()=>s.cost==="protect"?"Protect genuine mail":"Catch more spam";
  const settings=()=>({score:"Cut-off "+dec(s.cut),knn:"KNN · K = "+s.k,svm:"Linear SVM"});
  const convert=(row,model)=>{
    const [u,v]=row;
    if(model==="score")return +(u>=s.cut);
    if(model==="svm")return +(svm.predict([u/100,v/100])===1);
    const ordered=train.map(([x,y,t])=>({d:(u-x)**2+(v-y)**2,t})).sort((a,b)=>a.d-b.d);
    return +(ordered.slice(0,s.k).reduce((a,p)=>a+p.t,0)>s.k/2);
  };
  const cells={
    tn:["Delivered","Genuine email delivered"],fp:["False alarm","Genuine email flagged"],
    fn:["Missed","Spam delivered"],tp:["Caught","Spam flagged"]
  };
  function evaluate(rows,model=s.model){
    const [a,b]=weights(),r={tp:0,tn:0,fp:0,fn:0};
    r.items=rows.map(row=>{
      const flag=convert(row,model),real=row[2];
      const outcome=flag?(real?"tp":"fp"):(real?"fn":"tn");
      r[outcome]++;
      return {row,flag,outcome};
    });
    r.points=r.fp*a+r.fn*b;
    r.right=r.tp+r.tn;
    r.baseline=(r.tp+r.fn)*b;
    return r;
  }
  function stageHeader(number,title,prompt){
    return `<div class="case-title"><div><h2 tabindex="-1">${title}</h2><p>${prompt}</p></div>
     <ol class="route" aria-label="Spam Filter Challenge steps">${["Set a goal","Compare","Test & decide"].map((text,i)=>
       `<li ${i+1===number?'aria-current="step"':""} class="${i+1<number?"past":""}"><b>${i+1<number?"✓":i+1}</b>${text}</li>`).join("")}</ol></div>
     ${s.practice?'<p class="practice">Practice replay · You have already seen the test messages. Use a fresh sample for a new independent check.</p>':""}`;
  }
  const split=()=>`<div class="mail-split">
     <div><b>27 training</b><div>${mail("#0a8176").repeat(9)}</div><span>Learn from examples</span></div>
     <div><b>9 validation</b><div>${mail("#3865a0").repeat(3)}</div><span>Compare filters</span></div>
     <div><b>9 test</b><div>${mail("#8495a9").repeat(3)}</div><span>Keep sealed until the end</span></div>
   </div>`;
  function mount(contents){
    $("main").innerHTML=`<div class="finale">${contents}</div>`+courseMap();
  }
  function change(stage){
    s.stage=stage;save();render();
    $("main").querySelector("h2").focus({preventScroll:true});
    document.querySelector("nav").scrollIntoView({block:"start"});
  }
  function start(){
    mount(stageHeader(1,"Which mistake would you rather avoid?","Your student society needs a spam filter. A real invitation could disappear, or a scam could land in the inbox. Choose what matters most before you see the results.")+
     `<div class="case-grid">
      <div class="panel sample-mail">
       <div class="case-label">Training inbox</div><h3>What does the filter see?</h3>
       <p>Choose a message. Higher scores mean the text or its links look more suspicious.</p>
       <div class="messages">${["Our room has changed","Claim your free ticket","Last chance to register"].map((title,i)=>
         `<button data-email="${i}">${mail()}<span>${title}</span><small>${["09:05","09:18","09:43"][i]}</small></button>`).join("")}</div>
       <div id="clues" aria-live="polite"></div>
      </div>
      <div class="panel priorities"><div class="case-label">Your decision</div><h3>What should count more?</h3>
       <p>Each mistake costs points. A lower total is better.</p>
       <div role="group" aria-label="Choose a priority">
         <button data-cost="protect"><b>Protect genuine mail</b><span>3 points per false alarm · 1 per missed spam email</span></button>
         <button data-cost="catch"><b>Catch more spam</b><span>1 point per false alarm · 3 per missed spam email</span></button>
       </div>
       <p id="cost-note" aria-live="polite"></p>
       <button class="primary full" id="compare">Compare the filters →</button>
      </div>
     </div>
     <div class="panel split-note"><div class="between"><h3>45 invented emails, three separate jobs</h3><a href="data-splitting.html#playground">Data & validation →</a></div>
      ${split()}<p>Each envelope stands for three emails. Learning from examples labelled “spam” or “genuine” is called <b>supervised classification</b>.</p>
     </div>`);
    function illustrate(i){
      const [word,link,truth]=train[[0,25,13][i]];
      document.querySelectorAll("[data-email]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.email===i));
      $("clues").innerHTML=`<div class="meter-set">${[word,link].map((v,j)=>`<div><span>${j?"Link risk":"Spam score"}</span><i><em style="width:${v}%"></em></i><b>${dec(v)}</b></div>`).join("")}</div>
        <p><b>${truth?"Spam":"Genuine"}.</b> ${["A short update from a known organiser.","A prize offer leads to an unfamiliar site.","This real event reminder sounds urgent. Even a high score can mislead us."][i]}</p>`;
    }
    function toggle(cost){
      s.cost=cost;save();
      document.querySelectorAll("[data-cost]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.cost===cost));
      $("cost-note").textContent=cost==="protect"?"One hidden invitation costs as much as three spam emails in the inbox.":"One missed scam costs as much as three genuine messages wrongly flagged.";
    }
    document.querySelectorAll("[data-email]").forEach(b=>b.onclick=()=>illustrate(+b.dataset.email));
    document.querySelectorAll("[data-cost]").forEach(b=>b.onclick=()=>toggle(b.dataset.cost));
    $("compare").onclick=()=>change(2);
    illustrate(2);toggle(s.cost);
  }
  function matrix(r){
    const cell=k=>`<td class="${k==="fp"||k==="fn"?"bad":"good"}"><b>${r[k]}</b> ${cells[k][0]} <small>${k.toUpperCase()}</small></td>`;
    return `<table class="outcomes" aria-label="Confusion matrix, actual groups in rows and predictions in columns">
      <thead><tr><th scope="col">Actual ↓</th><th scope="col">Sent to inbox</th><th scope="col">Flagged</th></tr></thead>
      <tbody><tr><th scope="row">Genuine</th>${cell("tn")}${cell("fp")}</tr>
      <tr><th scope="row">Spam</th>${cell("fn")}${cell("tp")}</tr></tbody></table>`;
  }
  function breakdown(r){
    const [a,b]=weights();
    return `<div class="math-line"><b>${plural(r.points,"point")}</b><span>${plural(r.fp,"false alarm")} × ${a} + ${r.fn} missed × ${b}</span></div>`;
  }
  function messages(r){
    return `<details class="individual"><summary>Inspect all nine decisions</summary>
      <p>Both scores run from 0 to 1. A higher score suggests more risk. These invented scores describe how suspicious each message looks.</p>
      <table><thead><tr><th>Spam score</th><th>Link risk</th><th>True label</th><th>Result</th></tr></thead><tbody>
      ${r.items.map(({row:[a,b,y],outcome:k})=>`<tr><td>${dec(a)}</td><td>${dec(b)}</td><td>${y?"Spam":"Genuine"}</td><td class="${k==="fp"||k==="fn"?"bad":""}">${cells[k][0]}</td></tr>`).join("")}
      </tbody></table></details>`;
  }
  function compare(){
    mount(stageHeader(2,"Which filter fits your goal?","Compare the filters on the same nine validation emails. The first uses the spam score alone. KNN and the SVM also use link risk. Aim for the fewest mistake points.")+
     `<div class="case-grid comparison">
      <div class="panel candidates">
       <div class="between"><h3>${priority()}</h3><button class="linkbtn" id="back-goal">Change goal</button></div>
       <p>${weights()[0]} per false alarm · ${weights()[1]} per missed spam email</p>
       <div class="model-head"><span>Choose a filter</span><span>Training<br>correct</span><span>Validation<br>correct</span><span>Mistake<br>points</span></div>
       <div class="models" role="group" aria-label="Compare three filters">
        ${modes.map(id=>`<button data-model="${id}"></button>`).join("")}
       </div>
       <div class="setting" id="set-score">
        <div class="between"><label for="cut">Spam score cut-off</label><output id="cut-out" for="cut"></output></div>
        <input type="range" min="0" max="100" id="cut" value="${s.cut}">
        <div class="actions">${[25,50,80].map(v=>`<button data-cut="${v}">${dec(v)}</button>`).join("")}</div>
        <p>Flag any score at or above the cut-off. Try 0.50 and 0.80. Does the number correct tell the whole story?</p>
       </div>
       <div class="setting" id="set-knn"><b>Neighbours who vote</b>
        <div class="actions">${[1,3,5,7].map(k=>`<button data-k="${k}">${k}</button>`).join("")}</div>
        <p>K-nearest neighbours (KNN) counts the votes of similar training emails. At K = 1 each training email can vote for itself. How well does that work on new mail?</p>
       </div>
       <div class="setting" id="set-svm"><b>One straight boundary</b>
        <p>This support vector machine (SVM) fits a line using both scores. One side predicts spam, the other genuine mail. Its settings stay fixed for this comparison.</p>
        <a href="svm.html#margin">Revisit the margin →</a>
       </div>
      </div>
      <div class="panel verdict">
       <div class="case-label">Validation · 9 emails</div>
       <h3 id="model-name"></h3>
       <div id="outcome" aria-live="polite"></div>
       <button class="primary full" id="lock">Lock this choice &amp; open the test →</button>
       <p class="lock-note">Your choice stays fixed once you open the test.</p>
      </div>
     </div>
     <div id="message-table"></div>
     <details><summary>Where do the predictions come from?</summary>
       <p>The cut-off rule uses the nine scores and labels from the <a href="classification-evaluation.html#threshold-simulator">Model Evaluation threshold simulator</a>. We supply a second clue, link risk, to ask whether more information helps. A direct comparison here includes both the different rules and their different inputs.</p>
       <p>KNN and the linear SVM use both scores on the same scale. They learn from the same 27 training emails. KNN measures straight-line distance and breaks distance ties in training order. The SVM uses the SVM solver with C = 2. The cut-off rule uses only the original score and needs no training.</p>
       <p>These are small, invented examples. The costs reflect your choice. Treat the validation scores as a guide to choosing a filter. Reserve the test set for the final check.</p>
     </details>`);
    function refresh(){
      const results=modes.map(id=>evaluate(validation,id)),r=results[modes.indexOf(s.model)];
      const best=Math.min(...results.map(x=>x.points));
      const names=settings();
      document.querySelectorAll("[data-model]").forEach((button,i)=>{
        const id=button.dataset.model,t=evaluate(train,id);
        button.setAttribute("aria-pressed",s.model===id);
        button.innerHTML=`<b>${names[id]}</b><span>${t.right}/27</span><span>${results[i].right}/9</span><strong>${results[i].points}</strong>`;
        button.setAttribute("aria-label",`${names[id]}, ${t.right} of 27 correct in training, ${results[i].right} of 9 in validation, ${results[i].points} mistake points`);
        $("set-"+id).hidden=id!==s.model;
      });
      $("cut-out").textContent=dec(s.cut);
      $("cut").setAttribute("aria-valuetext",dec(s.cut));
      $("cut").value=s.cut;
      document.querySelectorAll("[data-cut]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.cut)===s.cut));
      document.querySelectorAll("[data-k]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.k)===s.k));
      $("model-name").textContent=names[s.model];
      const tip=r.points>best?`Another filter currently costs ${plural(best,"point")}. Could you improve your choice?`:
        results.filter(x=>x.points===best).length>1?"There’s a tie at these settings. Compare the two kinds of mistakes.":"This has the fewest mistake points at the current settings.";
      $("outcome").innerHTML=matrix(r)+breakdown(r)+`<p class="hint">${tip} Delivering everything would cost ${plural(r.baseline,"point")}.</p>`;
      const keep=$("message-table").querySelector("details")?.open;
      $("message-table").innerHTML=messages(r);
      $("message-table").querySelector("details").open=!!keep;
      save();
    }
    $("back-goal").onclick=()=>change(1);
    $("cut").oninput=e=>{s.cut=Number(e.target.value);refresh();};
    for(const attr of ["model","k","cut"]){
      document.querySelectorAll("[data-"+attr+"]").forEach(b=>b.onclick=()=>{
        s[attr]=attr==="model"?b.dataset.model:Number(b.dataset[attr]);refresh();
      });
    }
    $("lock").onclick=()=>change(3);
    refresh();
  }

  function result(){
    const r=evaluate(test),v=evaluate(validation),name=settings()[s.model];
    const gap=r.baseline-r.points;
    const diff=gap===0?"the same as":gap>0?"less than":"more than";
    const scoreText=gap===0?"Both choices have the same cost.":gap>0?
      `The filter saves ${plural(gap,"point")} on this sample.`:
      `The filter costs ${plural(-gap,"point")} more on this sample.`;
    const recommendation=gap>0?"Try the filter with human review. Check it on a larger, fresh inbox before automating decisions.":
      gap===0?"There is no clear saving here. Compare the two kinds of mistakes on more mail before choosing.":
      "Keep the current inbox rule for now. Review the mistakes, then test any revised filter on fresh emails.";
    const options=[
      "Switch it on for everyone. Nine examples prove it will work in every inbox.",
      `On these emails the filter costs ${diff} delivering everything. Check it on more unseen emails before drawing a wider conclusion.`,
      "Keep changing the filter until it gets these same nine test emails right."
    ];
    const max=Math.max(1,r.points,r.baseline,v.points);
    const bar=(text,val,cls)=>`<div class="cost-row"><span>${text}</span><i><em class="${cls}" style="width:${100*val/max}%"></em></i><b>${val}</b></div>`;
    mount(stageHeader(3,"Would you use this filter?",`You chose “${priority()}” and locked in ${name}. Here’s what happened on nine separate messages. Compare it with sending everything to the inbox.`)+
      `<div class="case-grid results"><div class="panel">
        <div class="case-label">Test · 9 emails</div><h3>${r.right} of 9 correct</h3>
        ${matrix(r)}${breakdown(r)}
        <div class="test-metrics">
          <div><b>${pct(r.tp,r.tp+r.fp)}</b><span>Precision</span><small>${r.tp+r.fp?`${r.tp} of ${r.tp+r.fp} flags were spam`:"No flags, so precision is undefined"}</small></div>
          <div><b>${pct(r.tp,r.tp+r.fn)}</b><span>Recall</span><small>${r.tp} of ${r.tp+r.fn} spam emails caught</small></div>
        </div></div>
        <div class="panel"><div class="case-label">Your comparison</div><h3>Mistake points · lower is better</h3>
          <div class="cost-bars">${bar("Validation",v.points,"validation")}</div>
          <div class="cost-bars on-test">${bar("Test · your filter",r.points,"chosen-filter")}${bar("Test · deliver all",r.baseline,"baseline")}</div>
          <p><b>${scoreText}</b> With no filter, all ${r.tp+r.fn} spam emails get through and no genuine mail is flagged.</p>
          <p class="insight">One message changes accuracy by about 11 percentage points in a sample this small. A new inbox could give a different result.</p>
        </div></div>
        ${messages(r)}
        <section class="panel final-question"><h3 tabindex="-1">What can you tell the society?</h3>
          <div class="answers">${options.map((t,i)=>`<button data-claim="${i}">${t}</button>`).join("")}</div>
          <div id="claim-note" aria-live="polite"></div>
        </section>
        <section class="panel decision" hidden id="report"><div class="case-label">Your final recommendation</div>
          <h3>${recommendation}</h3>
          <p>My priority was to ${priority().toLowerCase()}. I chose <b>${name}</b> on the validation set, where it scored ${v.points} points. On nine test emails, I counted <b>${plural(r.fp,"false alarm")}</b> and <b>${r.fn} missed spam</b>. That cost ${plural(r.points,"point")} compared with ${r.baseline} for delivering everything.</p>
          <p><b>Take this to the next problem.</b> Decide what a mistake costs before choosing a model. Compare alternatives on validation data, then check the chosen rule on fresh examples. Explain who could be affected if you get it wrong.</p>
          <div class="pager"><button id="print">Print my decision</button><a class="action primary" href="#quiz">Take the course quiz →</a></div>
        </section>
        <div class="pager"><a href="#gallery">Revisit the experiments →</a><button class="linkbtn" id="replay">Start a practice replay</button></div>`);
    function respond(choice){
      s.answer=choice;save();
      const correct=choice===1;
      document.querySelectorAll("[data-claim]").forEach(b=>{
        const thisOne=Number(b.dataset.claim)===choice;
        b.setAttribute("aria-pressed",thisOne);
        b.classList.toggle("right",thisOne&&correct);
        b.classList.toggle("wrong",thisOne&&!correct);
        b.disabled=correct;
      });
      $("claim-note").innerHTML=`<p class="${correct?"insight":"challenge"}">${correct?
        "<b>Exactly.</b> You compared both choices using the same emails and the same costs.":
        choice===0?"Nine messages can tell you about this sample. Can they represent every inbox? Try again.":
        "If you tune on these messages they become practice data. You would need a new test set. Try again."}</p>`;
      $("report").hidden=!correct;
    }
    document.querySelectorAll("[data-claim]").forEach(b=>b.onclick=()=>{
      respond(+b.dataset.claim);
      (s.answer===1?$("report"):$("claim-note")).scrollIntoView({block:"nearest"});
    });
    if(s.answer!==null)respond(s.answer);
    $("print").onclick=()=>window.print();
    $("replay").onclick=()=>{s={...defaults(),practice:true};change(1);};
  }
  function render(){
    if(s.stage===1)start();
    else if(s.stage===2)compare();
    else result();
  }
  return {render,week};
})();
