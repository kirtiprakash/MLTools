"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const divide = (n, d) => d ? n / d : null;
  const pct = n => n === null ? "—" : (100 * n).toLocaleString("en-GB", {maximumFractionDigits: 1}) + "%";
  const total = c => c.tp + c.tn + c.fp + c.fn;
  const metrics = c => ({
    accuracy: divide(c.tp + c.tn, total(c)),
    precision: divide(c.tp, c.tp + c.fp),
    recall: divide(c.tp, c.tp + c.fn),
    f1: divide(2 * c.tp, 2 * c.tp + c.fp + c.fn),
    specificity: divide(c.tn, c.tn + c.fp)
  });
  const labels = {accuracy:"Accuracy", precision:"Precision", recall:"Recall", f1:"F1 score", specificity:"Specificity"};
  const denominators = {accuracy:["tn","fp","fn","tp"],precision:["tp","fp"],recall:["tp","fn"],f1:["tp","fp","fn"],specificity:["tn","fp"]};
  const cellNames = {tn:"True negative", fp:"False positive", fn:"False negative", tp:"True positive"};
  const cellVerb = {tn:"genuine emails correctly sent to the inbox", fp:"genuine emails wrongly flagged as spam (false alarms, or Type I errors)", fn:"spam emails left in the inbox (misses, or Type II errors)", tp:"spam emails correctly flagged"};
  let positives = 10, threshold = 50, metric = "precision", pickedCell = null;
  let countsAt = [], activePanel;
  const activities = all(".activity");
  const navLinks = all(".activity-nav a");

  // Make a reproducible teaching inbox. Sample each class at evenly spaced quantiles.
  // At 1% prevalence and cutoff 50 the example has 8 hits and 12 false alarms.
  function buildInbox() {
    const spamScores = [26,42,59,67,74,79,82,87,93,97];
    const pos = Array(100).fill(0), neg = Array(100).fill(0);
    const negatives = 1000 - positives;
    for (let i = 0; i < positives; i++) {
      const q = (i + 0.5) / positives;
      pos[spamScores[Math.floor(q * spamScores.length)]]++;
    }
    const genuineLowShare = 978 / 990;
    for (let i = 0; i < negatives; i++) {
      const q = (i + 0.5) / negatives;
      const score = q < genuineLowShare
        ? 1 + Math.floor(49 * Math.pow(q / genuineLowShare, 2.7))
        : 52 + Math.floor(44 * (q - genuineLowShare) / (1 - genuineLowShare));
      neg[score]++;
    }
    countsAt = Array(101);
    let tp = 0, fp = 0;
    for (let t = 100; t >= 0; t--) {
      tp += pos[t] || 0;
      fp += neg[t] || 0;
      countsAt[t] = {tp, fp, fn:positives - tp, tn:negatives - fp};
    }
    const ctx = $("inbox-map").getContext("2d");
    ctx.clearRect(0, 0, 500, 140);
    for (let i = 0; i < 1000; i++) {
      ctx.fillStyle = (i * 343 + 17) % 1000 < positives ? "#ffad83" : "#76aaa9";
      ctx.fillRect(i % 50 * 10 + 1, Math.floor(i / 50) * 7, 7, 4.6);
    }
    $("spam-count").textContent = positives;
    $("genuine-count").textContent = negatives;
  }
  function explainMetric(c) {
    switch (metric) {
      case "accuracy": return ["How many emails went to the right place?", "Count correct decisions in both classes, then divide by all emails.", c.tp + c.tn, total(c)];
      case "precision": return ["How many flagged emails really were spam?", "Open the flagged folder. The outlined cells contain every email in it.", c.tp, c.tp + c.fp];
      case "recall": return ["How much of the actual spam did we catch?", "Start with every spam email, including the ones left in the inbox. Recall is also called sensitivity.", c.tp, c.tp + c.fn];
      case "f1": return ["How well does the filter balance precision and recall?", "F1 is their harmonic mean. Its count formula gives each hit double weight and counts each error once.", 2 * c.tp, 2 * c.tp + c.fp + c.fn];
      case "specificity": return ["How many genuine emails got through?", "Start with every genuine email. Specificity counts the share delivered to the inbox.", c.tn, c.tn + c.fp];
    }
  }
  const metricButtons = Object.keys(labels).map(key => {
    const button = document.createElement("button");
    button.className = "metric-choice";
    button.type = "button";
    button.innerHTML = "<span>" + labels[key] + "</span><strong></strong>";
    button.addEventListener("click", () => {metric = key; pickedCell = null; renderInbox();});
    $("metric-choices").append(button);
    return [key, button];
  });
  const cells = all("[data-cell]");
  cells.forEach(button => button.addEventListener("click", () => {
    pickedCell = button.dataset.cell;
    renderInbox();
  }));
  function renderInbox() {
    const c = countsAt[threshold], values = metrics(c);
    for (const button of cells) {
      const key = button.dataset.cell;
      button.querySelector("strong").textContent = c[key];
      button.classList.toggle("counted", denominators[metric].includes(key));
      button.setAttribute("aria-pressed", key === pickedCell);
      button.setAttribute("aria-label", cellNames[key] + ", " + c[key] + " " + cellVerb[key]);
    }
    $("matrix-reading").textContent = pickedCell
      ? cellNames[pickedCell] + " · " + c[pickedCell] + " of 1,000 decisions. This cell counts " + cellVerb[pickedCell] + "."
      : "The filter caught " + c.tp + " of " + positives + " spam emails and wrongly flagged " + c.fp + " genuine emails.";
    for (const [key, button] of metricButtons) {
      button.querySelector("strong").textContent = pct(values[key]);
      button.setAttribute("aria-pressed", key === metric);
    }
    const [question, why, numerator, denominator] = explainMetric(c);
    $("metric-question").textContent = question;
    $("metric-why").textContent = denominator ? why : "There are no flagged emails to check. Precision is undefined when its denominator is zero.";
    $("metric-math").textContent = denominator ? numerator + " / " + denominator + " = " + pct(values[metric]) : "0 / 0 · undefined";
  }
  function setThreshold(value) {
    threshold = Number(value);
    for (const id of ["cutoff", "curve-cutoff"]) {
      $(id).value = threshold;
      $(id + "-value").textContent = threshold;
    }
    renderInbox();
    if (activePanel === "curves") renderCurve();
  }
  for (const id of ["cutoff", "curve-cutoff"]) $(id).addEventListener("input", event => setThreshold(event.target.value));
  $("share").addEventListener("change", event => {positives = Number(event.target.value); buildInbox(); setThreshold(threshold);});
  $("baseline").addEventListener("click", () => {metric = "accuracy"; pickedCell = null; setThreshold(100);});
  $("reset-inbox").addEventListener("click", () => {
    positives = 10; $("share").value = 10; metric = "precision"; pickedCell = null;
    buildInbox(); setThreshold(50);
  });

  // Use normal-deviate axes for DET. Approximate the standard normal CDF,
  // then invert it on the visible interval (0.1% to 99.9%) by bisection.
  function normalCDF(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.2316419 * z);
    const tail = Math.exp(-z*z/2) / Math.sqrt(2*Math.PI) * t *
      (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x < 0 ? tail : 1 - tail;
  }
  function detScale(p) {
    if (p <= .001) return 0;
    if (p >= .999) return 1;
    let lo = -3.0902323, hi = 3.0902323;
    for (let i=0; i<23; i++) {
      const mid = (lo+hi)/2;
      if (normalCDF(mid) < p) lo = mid; else hi = mid;
    }
    return ((lo+hi)/2 + 3.0902323) / 6.1804646;
  }
  function rocArea(points) {
    let area = 0;
    for (let i=1; i<points.length; i++) {
      const [x0,y0] = points[i-1], [x1,y1] = points[i];
      area += (x1-x0)*(y0+y1)/2;
    }
    return area;
  }
  function equalError(points) {
    for (let i=1; i<points.length; i++) {
      const [x0,y0] = points[i-1], [x1,y1] = points[i];
      const d0 = x0-y0, d1 = x1-y1;
      if (d0 === 0) return x0;
      if (d1 >= 0) return x0 + (-d0)/(d1-d0)*(x1-x0);
    }
    return null;
  }
  function curvePoint(c, kind) {
    const tpr = c.tp / positives, fpr = c.fp / (1000 - positives);
    if (kind === "pr") return [tpr, divide(c.tp, c.tp+c.fp)];
    if (kind === "det") return [fpr, c.fn / positives];
    return [fpr, tpr];
  }
  const curveConfig = {
    roc:{title:"Receiver operating characteristic (ROC)", x:"False positive rate", y:"True positive rate (recall)", guide:"Move towards the upper left to catch more spam while flagging fewer genuine emails.", ref:"Dashed line · random ranking"},
    pr:{title:"Precision–recall curve", x:"Recall", y:"Precision", guide:"Move towards the upper right to catch more spam while keeping the flagged folder accurate.", ref:"Dashed line · spam share"},
    det:{title:"Detection error trade-off (DET)", x:"False alarm rate", y:"Miss rate", guide:"Lower values on both axes mean fewer mistakes. The scale spreads out small error rates. Values below 0.1% or above 99.9% sit on the chart edges.", ref:"Dashed line · equal error rates"}
  };
  const f = n => Number(n.toFixed(2));
  function drawCurve(kind, points, selected, base) {
    const det = kind === "det", cfg = curveConfig[kind];
    const scale = det ? detScale : n => n;
    const x = n => f(78 + 414*scale(n)), y = n => f(276 - 251*scale(n));
    const ticks = det ? [.001,.01,.1,.5,.9,.99,.999] : [0,.25,.5,.75,1];
    let art = '<g font-family="Arial,sans-serif" font-size="12" fill="#4c615b">';
    for (const t of ticks) {
      const px = x(t), py = y(t);
      art += '<path stroke="#dce6e0" fill="none" d="M'+px+' 25V276 M78 '+py+'H492"/>';
      art += '<text x="'+px+'" y="296" text-anchor="middle">'+pct(t)+'</text><text text-anchor="end" x="69" y="'+(py+4)+'">'+pct(t)+'</text>';
    }
    const ref = kind === "pr" ? 'M78 '+y(base)+'H492' : 'M78 276L492 25';
    art += '<path d="'+ref+'" stroke="#7e8d88" stroke-width="2" stroke-dasharray="5 4" fill="none"/>';
    const path = points.map(([a,b],i)=>(i ? 'L' : 'M')+x(a)+' '+y(b)).join(' ');
    art += '<path d="'+path+'" stroke="#08695d" stroke-width="3.3" stroke-linejoin="round" fill="none"/>';
    if (selected[1] !== null) art += '<circle cx="'+x(selected[0])+'" cy="'+y(selected[1])+'" r="6.5" fill="#ff956c" stroke="#563322" stroke-width="2"/>';
    art += '<g fill="#233e38" font-size="14" font-weight="bold"><text x="285" y="327" text-anchor="middle">'+cfg.x+'</text><text transform="translate(18 151) rotate(-90)" text-anchor="middle">'+cfg.y+'</text></g></g>';
    $("chart-ink").innerHTML = art;
  }
  function renderCurve() {
    const kind = $("curve-type").value, cfg = curveConfig[kind];
    const points = countsAt.slice().reverse().map(c => curvePoint(c,kind));
    const selected = curvePoint(countsAt[threshold],kind), base = positives/1000;
    $("curve-title").textContent = cfg.title;
    $("curve-guide").textContent = cfg.guide;
    $("reference-key").textContent = cfg.ref;
    let stat, value, reason;
    if (kind === "roc") {
      stat = "Area under the ROC curve (AUC)"; value = rocArea(points).toFixed(3);
      reason = "The chance a random spam email outranks a random genuine one, with half credit for tied scores. Random ranking averages 0.5.";
    } else if (kind === "pr") {
      stat = "Random-ranking baseline"; value = pct(base);
      reason = "An independent random flag has the same chance of finding spam as drawing an email from this inbox.";
    } else {
      stat = "Equal error rate (EER)"; value = pct(equalError(points));
      reason = "The rate where the miss rate equals the false alarm rate, interpolated between adjacent cutoffs if needed.";
    }
    $("curve-stat-name").textContent = stat; $("curve-stat-value").textContent = value; $("curve-stat-why").textContent = reason;
    const defined = points.filter(p => p[1] !== null);
    drawCurve(kind, defined, selected, base);
    const read = selected[1] === null ? "No emails are flagged. Recall is 0% and precision is undefined, so this cutoff has no plotted point." :
      "At cutoff " + threshold + ", " + cfg.x.toLowerCase() + " is " + pct(selected[0]) + " and " + cfg.y.toLowerCase() + " is " + pct(selected[1]) + ".";
    $("curve-reading").textContent = read;
    $("chart-desc").textContent = cfg.title + ". " + read;
  }
  $("curve-type").addEventListener("change", renderCurve);

  const models = [
    {name:"Majority dummy",tn:407,fp:0,fn:43,tp:0},
    {name:"Stratified random dummy",tn:360,fp:47,fn:41,tp:2},
    {name:"Linear SVM",tn:402,fp:5,fn:5,tp:38},
    {name:"Logistic regression",tn:401,fp:6,fn:6,tp:37},
    {name:"Decision tree (depth 2)",tn:400,fp:7,fn:17,tp:26}
  ];
  models.forEach((m,i) => $("model").add(new Option(m.name, i)));
  $("model").value = 0;
  function renderModels() {
    const i = Number($("model").value), m = models[i];
    $("model-counts").innerHTML = [["tp","Positive cases caught"],["fn","Positive cases missed"],["fp","False alarms"],["tn","Correct negatives"]]
      .map(([key,name]) => '<div class="'+(key==="tp" || key==="tn" ? 'good':'bad')+'"><b>'+m[key]+'</b><span>'+name+'</span></div>').join('');
    $("model-reading").textContent = i === 0
      ? "The majority dummy gets 407 of 450 decisions right and misses all 43 positive cases."
      : m.name + " catches " + m.tp + " more positive cases than the majority dummy and raises " + m.fp + " additional false alarms.";
    $("model-rows").innerHTML = models.map((row,j) => {
      const v = metrics(row);
      return '<tr class="'+(i===j?'selected':'')+'"><th scope="row">'+row.name+'</th>'+["accuracy","precision","recall","f1"].map(k=>'<td>'+pct(v[k])+'</td>').join('')+'</tr>';
    }).join('');
  }
  $("model").addEventListener("change", renderModels);

  const audio = [[8,1,1],[2,15,3],[1,4,65]], sounds = ["Alarm","Dog bark","Background"];
  function audioCounts(i) {
    const tp = audio[i][i], fn = audio[i].reduce((a,b)=>a+b,0)-tp;
    const fp = audio.reduce((s,row)=>s+row[i],0)-tp;
    return {tp,fn,fp,tn:100-tp-fn-fp};
  }
  function renderSounds() {
    const k = Number($("sound").value), c = audioCounts(k), m = metrics(c);
    $("sound-label").textContent = sounds[k] + " · one class versus the rest";
    $("sound-scores").textContent = pct(m.precision) + " precision";
    $("sound-reading").textContent = c.tp+" of "+(c.tp+c.fp)+" predictions of this sound were correct. The system caught "+c.tp+" of "+(c.tp+c.fn)+" actual recordings of this sound ("+pct(m.recall)+" recall). F1 is "+pct(m.f1)+".";
    let html = '<table class="sound-table"><thead><tr><th scope="col">Actual ↓</th>'+sounds.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>';
    audio.forEach((row,i) => {
      html += '<tr><th scope="row">'+sounds[i]+'</th>';
      row.forEach((n,j) => {
        const type = i===k && j===k ? "hit": i===k ? "miss": j===k ? "alarm":"";
        const note = {hit:"TP",miss:"FN",alarm:"FP"}[type] || "";
        html += '<td class="'+type+'">'+n+'<i>'+note+'</i></td>';
      });
      html += '</tr>';
    });
    $("sound-matrix").innerHTML = html+'</tbody></table>';
    const macroF1 = sounds.reduce((s,_,i)=>s+metrics(audioCounts(i)).f1,0)/sounds.length;
    $("averages").textContent = "The diagonal contains 8 + 15 + 65 = 88 correct decisions, so accuracy is 88%. When each recording has exactly one class and all classes are included, micro-averaged precision, recall and F1 also equal 88%. Macro-F1 gives each sound equal weight by averaging its individual F1 score, yielding "+pct(macroF1)+".";
  }
  $("sound").addEventListener("change", renderSounds);

  const questions = [
    {q:"One email in 1,000 is spam. You let all 1,000 through. What is your recall for spam?", a:["0%","99.9%","100%"], correct:0, why:"You caught 0 of 1 spam emails. Your accuracy is 999 / 1,000, but your recall is 0 / 1."},
    {q:"Your filter flags 20 messages and 8 are spam. Which calculation gives precision?", a:["8 / 10 = 80%","8 / 20 = 40%","20 / 1,000 = 2%"], correct:1, why:"Start with all 20 flagged messages. Only 8 belong in the spam folder."},
    {q:"A classroom screening example aims to miss as few positive cases as possible. Which metric directly measures the share of actual cases found?", a:["Specificity","Precision","Recall"], correct:2, why:"Recall counts the positive cases found out of all actual positive cases. Each missed case reduces it."},
    {q:"In the lecture’s KNN example, TP = 18, FN = 1, FP = 1 and TN = 11. What is specificity?", a:["18 / 19 ≈ 94.7%","11 / 12 ≈ 91.7%","29 / 31 ≈ 93.5%"], correct:1, why:"There are 12 actual negatives. The model correctly identified 11 of them, so specificity = TN / (TN + FP) = 11 / 12."},
    {q:"You lower the cutoff on the same scored emails. What must be true?", a:["Precision must rise","ROC AUC must rise","Recall stays the same or rises"], correct:2, why:"Every previously flagged email is still flagged. Lowering the cutoff can catch additional spam. ROC AUC describes the entire score ranking and stays the same."}
  ];
  let question = 0, score = 0, answered = false;
  function renderQuiz() {
    answered = false;
    const done = question === questions.length;
    $("quiz-progress").textContent = done ? "Practice complete" : "Question "+(question+1)+" of "+questions.length;
    $("quiz-choices").replaceChildren(); $("quiz-feedback").textContent = "";
    $("next-question").hidden = done; $("next-question").disabled = true;
    $("next-question").textContent = question===questions.length-1 ? "See my result →" : "Next question →";
    $("quiz-question").textContent = done ? "You answered "+score+" of "+questions.length+" correctly." : questions[question].q;
    if (done) return;
    const item = questions[question];
    item.a.forEach((answer,j) => {
      const button = document.createElement("button");
      button.type = "button"; button.textContent = answer; button.setAttribute("aria-pressed","false");
      button.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        if (j===item.correct) score++;
        for (const choice of $("quiz-choices").children) choice.disabled = true;
        button.setAttribute("aria-pressed","true");
        $("quiz-feedback").textContent = (j===item.correct ? "Correct. " : "The answer is “"+item.a[item.correct]+"”. ") + item.why;
        $("next-question").disabled = false;
      });
      $("quiz-choices").append(button);
    });
  }
  $("next-question").addEventListener("click", () => {if (answered) {question++; renderQuiz(); $("quiz-question").focus();}});
  $("restart-quiz").addEventListener("click", () => {question=0; score=0; renderQuiz(); $("quiz-question").focus();});

  function showPanel(moveFocus) {
    const hash = location.hash.slice(1);
    activePanel = activities.some(s => s.id === hash) ? hash : "inbox";
    for (const s of activities) s.hidden = s.id !== activePanel;
    for (const link of navLinks) {
      if (link.hash === "#"+activePanel) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
    if (activePanel === "curves") renderCurve();
    if (moveFocus) {
      $(activePanel).querySelector("h2").focus({preventScroll:true});
      document.querySelector(".activity-nav").scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  buildInbox(); setThreshold(50); renderModels(); renderSounds(); renderQuiz(); showPanel(false);
  window.addEventListener("hashchange", () => showPanel(location.hash !== "#lab-content"));
})();
