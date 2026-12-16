/* Linear Regression only. Shared MLTools navigation and holdout logic stay unchanged. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const pdf = 'tutorials/linear-regression.pdf';
  const notebooks = ["first-line", "five-houses", "optimisation", "diagnostics", "multiple", "validation", "wisconsin", "calibration"];
  const glance = window.MLToolsGlance?.['linear-regression'];
  if (glance) {
    glance.idea = 'If a 100 m² house sells for £290,000 and your line predicted £250,000, should you move the line? Use five sales to find out.';
    glance.examples = [['housing','Five houses'],['lr-detector','Microscope calibration'],['ml-python','Python notebooks']];
    glance.tutorial = pdf;
  }
  const anchor = (href, label) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (!href.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  };
  // The sidebar builds the public-data and notebook panels at DOMContentLoaded.
  function connect() {
    const refs = [
      ['experiment',7,1,'Free drawing uses its own points.', '#housing','Use the five book sales'],
      ['housing',14,2,'','', '',35,4],['features',50,5,'Compare ways to express an input.'],
      ['validation',54,6,'Use validation to choose a curve.'],
      ['ml-public',62,7,'Choose a feature before reading the test result on page 66.'],
      ['applied-practice',45,5,'', '#lr-detector','Try calibration'],
      ['advanced-methods',61,6,'Choose a method from the pattern of errors.'],
      ['model',7,1,'The book calls the starting value a and the slope b.'],
      ['math',17,2,'Follow the five-row calculation.','#housing','Back to the sales'],
      ['optimization',27,3,'Step sizes depend on units and the loss formula.'],
      ['ml-deeper',32,3,'', '', '',40,4],['ml-python',4,1,'The eight numbered notebooks follow the book. The extra notebooks use separate examples.'],
      ['ml-check',34,3,'Check a four-point calculation.'],['quiz',76,4,'Extra questions and worked answers.']
    ];
    for (const [id, pg, nb, note, hash, label, pg2, nb2] of refs) {
      const host = byId(id);
      if (!host) continue;
      const heading = host.querySelector(id === 'ml-public' ? 'details > summary' : 'h2');
      const row = document.createElement('div');
      row.className = 'lrt-ref';
      if (note) {const t = document.createElement('span'); t.textContent = note; row.append(t);}
      const pair = (p,n) => {
        const link = 'https://colab.research.google.com/github/kirtiprakash/MLTools/blob/main/notebooks/lr-'+notebooks[n-1]+'.ipynb';
        row.append(anchor(pdf+'#page='+p, 'Book p. '+p), anchor(link,'Practical 0'+n+' ↗'));
      };
      pair(pg,nb);
      if (pg2) pair(pg2,nb2);
      if (hash) row.append(anchor(hash,label));
      if (heading) heading.after(row);
      else host.prepend(row);
    }
    if (byId('ml-tutorial-guide') && !document.querySelector('.lrt-guide')) {
      document.querySelector('.ml-glance-primary')?.append(byId('ml-tutorial-guide').content.cloneNode(true));
    }
  }
  const x = [50,75,100,125,150];
  const sum = v => v.reduce((a,b)=>a+b,0);
  const mean = a => sum(a)/a.length;
  const fmt = n => Number(n.toFixed(3)).toLocaleString('en-GB',{maximumFractionDigits:3});
  const money = n => '£'+Math.round(n*1000).toLocaleString('en-GB');
  function fit(x,y) {
    const mx = mean(x), my = mean(y);
    const joint = sum(x.map((v,i)=>(v-mx)*(y[i]-my)));
    const spread = sum(x.map(v=>(v-mx)**2));
    const slope = joint/spread;
    return {a:my-slope*mx, b:slope, mx, my, joint, spread};
  }
  const intercept=byId('hpIntercept'), slope=byId('hpSlope'), sale=byId('hpOutlier');
  const buttons = [...document.querySelectorAll('#lr-guide [data-stage]')];
  const sales = () => [160,180,+sale.value,280,340];
  const withoutC = v => v.filter((_,i)=>i!==2);
  let stage = 1, update=false;
  function stageLine(s) {
    stage=s;
    const y=sales(), all=fit(x,y);
    const model=[{a:all.my,b:0},{a:50,b:2},all,all,fit(withoutC(x),withoutC(y))][s];
    update=true;
    intercept.value=String(Math.round(model.a)); slope.value=model.b.toFixed(2);
    slope.dispatchEvent(new Event('input',{bubbles:true}));
    update=false; explain();
  }
  function explain() {
    const a=+intercept.value,b=+slope.value,y=sales(),f=fit(x,y);
    const prediction = t => a+b*t;
    const sse=sum(x.map((v,i)=>(y[i]-prediction(v))**2)), total=sum(y.map(v=>(v-f.my)**2));
    const q=+byId('lr-area').value;
    const texts=[
      '<strong>One guess for every house.</strong> Add the five prices and divide by 5. The mean is '+money(f.my)+'. A slope of zero draws a flat line. Which houses does it overprice?',
      '<strong>Read the gap at C.</strong> Start at 50 and add 2 per m². At 100 m² the guess is £250,000. The signed miss is '+fmt(y[2])+' − 250 = '+fmt(y[2]-250)+' (£k). Will it shrink after fitting?',
      '<strong>Fit all five sales.</strong> Centre each row on ('+fmt(f.mx)+', '+fmt(f.my)+'). Divide the sum of cross-products by the sum of squared area differences. The slope is '+fmt(f.joint)+' ÷ '+fmt(f.spread)+' = '+fmt(f.b)+'. The start is '+fmt(f.my)+' − 100 × '+fmt(f.b)+' = '+fmt(f.a)+'. At C the gap is '+fmt(y[2]-prediction(100))+' (£k).',
      '<strong>Predict a new price.</strong> '+fmt(a)+' + '+fmt(b)+' × '+q+' gives '+money(prediction(q))+'. '+(q<50||q>150?'Beyond the observed 50–150 m² range. Treat this as extrapolation.':'Inside the observed range. A single sale can still differ from this estimate.'),
      '<strong>Fit A, B, D and E only.</strong> The four-house line predicts '+money(prediction(100))+' at C. Reveal its sale of '+money(y[2])+'. The hidden miss is '+fmt(y[2]-prediction(100))+' (£k), compared with '+fmt(y[2]-f.my)+' when C helps fit the line. Change C’s price and watch which guess stays fixed.'
    ];
    for(const btn of buttons)btn.setAttribute('aria-pressed',String(+btn.dataset.stage===stage));
    byId('lr-forecast').hidden=stage!==3;
    byId('lr-work').hidden=stage!==2;
    if(stage===2){
      const table=byId('lr-products');
      table.replaceChildren();
      function row(name,values) {
        const tr=table.insertRow();
        const th=document.createElement('th');
        th.scope='row'; th.textContent=name; tr.append(th);
        values.forEach(v=>tr.insertCell().textContent=fmt(v));
      }
      x.forEach((v,i)=>{
        const u=v-f.mx, w=y[i]-f.my;
        row('ABCDE'[i],[u,w,u*w,u*u]);
      });
      row('Sum',[0,0,f.joint,f.spread]);
    }
    byId('lr-size').textContent=q+' m²';
    byId('lr-result').innerHTML=texts[stage] || '<strong>Your line.</strong> Compare the gaps. At 100 m² you predict '+money(prediction(100))+'. Choose Fit to calculate the best line for the current five prices.';
    byId('lr-rule').textContent='Prediction (£k) = '+fmt(a)+' + '+fmt(b)+' × area (m²)    ·    All five rows     SSE '+fmt(sse)+'    ·    R² '+(1-sse/total).toFixed(3);
    byId('lr-scope').hidden=stage!==4;
  }
  const scope=document.createElement('p');
  scope.id='lr-scope'; scope.textContent='C was left out of fitting. The table and summary scores below still describe all five rows. Only C gives a held-out error in this round.';
  byId('lr-rule').after(scope);
  buttons.forEach(b=>b.addEventListener('click',()=>stageLine(+b.dataset.stage)));
  byId('hpFit').addEventListener('click',()=>{stage=2;explain()});
  byId('hpReset').addEventListener('click',()=>{stage=1;byId('lr-area').value='110';explain()});
  byId('lr-area').addEventListener('input',explain);
  for(const el of [intercept,slope])el.addEventListener('input',()=>{if(!update){stage=-1;explain()}});
  sale.addEventListener('input',()=>{if(stage===0)stageLine(0);else{if(stage===2||stage===3)stage=-1;explain()}});
  explain();
  // The 44 readings in practical 08, in order of increasing reference level.
  const counts=[10.572379544715782,12.433028310368895,8.586612570721682,14.51238907819565,21.148930533670786,19.474314526605145,19.438491209257684,20.546903662001863,27.518211456032187,27.593364049906217,29.296122076016403,28.926469370392788,35.88456971585847,35.846142186265446,36.28964938079816,34.89476688986597,43.2732495236187,44.98686832437155,43.76513097234645,41.526032883781895,51.140898304660226,53.18191888952837,51.5818910102501,51.732280941574615,61.15530593070823,63.28429854884779,58.71626039063708,62.42677226418137,65.78597700438826,68.31495972093268,65.8948468648777,70.43262473210754,71.50106139409286,72.04789021237912,68.4060403218001,71.23219904587252,69.0657760063069,69.1767064399265,70.91176674291772,71.57809271044367,70.36795638772968,68.86962321818092,68.51353026241058,72.59977064648542];
  const levels=counts.map((_,i)=>Math.floor(i/4));
  const {a,b}=fit(levels.slice(0,28),counts.slice(0,28));
  const slider=byId('lr-count');
  function draw() {
    const c=+slider.value, estimate=(c-a)/b, inside=estimate>=0&&estimate<=6;
    const X=v=>43+36*v,Y=v=>229-2.32*v;
    const make=(tag,attrs,t='')=>{
      const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
      el.textContent=t;
      svg.append(el);
    };
    const svg=byId('lr-chart');
    svg.replaceChildren();
    make('rect',{x:X(0),y:Y(90),width:216,height:208.8,fill:'#e2f3f1'});
    for(let k=0;k<=80;k+=20){
      make('path',{d:'M43 '+Y(k)+'H409',stroke:'#c2ccd2'});
      make('text',{x:34,y:Y(k)+4,'text-anchor':'end'},k);
    }
    for(let k=0;k<=10;k+=2)make('text',{x:X(k),y:246,'text-anchor':'middle'},k);
    make('text',{x:43,y:14},'Counts');
    make('text',{x:225,y:265,'text-anchor':'middle'},'Reference level');
    make('line',{x1:X(0),y1:Y(a),x2:X(6),y2:Y(a+b*6),stroke:'#00675f','stroke-width':2.5});
    counts.forEach((v,i)=>make('circle',{cx:X(levels[i]),cy:Y(v),r:2.8,fill:'#1b3950',opacity:.72}));
    make('path',{d:'M43 '+Y(c)+'H'+(inside?X(estimate)+'V229':409),stroke:'#b34022','stroke-dasharray':'5 3',fill:'none','stroke-width':2});
    if(inside)make('circle',{cx:X(estimate),cy:Y(c),fill:'#b34022',r:5});
    byId('lr-display').textContent=c+' counts';
    byId('lr-inverse').textContent=inside?'Estimated level '+estimate.toFixed(3)+'. Subtract '+fmt(a)+' from the reading and divide by '+fmt(b)+'.':
      'Outside the fitted span ('+a.toFixed(1)+'–'+(a+6*b).toFixed(1)+' counts). '+(c>=65?'Near saturation several inputs can give similar readings.':'Check the reference range before reporting a level.');
  }
  slider.addEventListener('input',draw);
  document.querySelectorAll('#lr-detector [data-count]').forEach(btn=>btn.onclick=()=>{slider.value=btn.dataset.count;draw()});
  draw();
  function followHash(){
    if(location.hash==='#lr-held')stageLine(4);
    if(location.hash==='#lr-detector')byId('lr-detector').open=true;
  }
  window.addEventListener('DOMContentLoaded',()=>{connect();followHash()},{once:true});
  window.addEventListener('hashchange',followHash);
})();
