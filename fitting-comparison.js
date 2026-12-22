/* Matched synthetic examples for the generalisation overview. */
(() => {
  'use strict';
  const root = document.getElementById('summary-figure');
  if (!root || !root.classList.contains('fit-comparison')) return;
  const blue = '#174a8b', red = '#b7151c', gold = '#916719', grey = '#52647d';
  const grid = '#e1e5eb', ink = '#10254a';
  const range = (n, fn) => Array.from({length:n}, (_,i) => fn(i));
  const mean = a => a.reduce((s,v) => s+v, 0)/a.length;
  const rng = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0)+.5)/4294967296;
  const normal = r => Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r());
  const clip = (v,min,max) => Math.max(min,Math.min(max,v));
  const f = v => Number(v.toFixed(3));
  const names = ['Underfitting','Good fit','Overfitting'];
  const colours = ['#916719','#176477','#b7151c'];
  const W = 300, H = 208, L = 38, R = 287, T = 17, B = 166;
  const chartW = R-L;
  const point = (x,y,r,c,stroke='white',sw=1) => '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const line = (p,stroke,width=2,extra='') => '<polyline points="'+p.map(q=>q.map(f).join(',')).join(' ')+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const text = (x,y,value,anchor='middle',size=13,fill=grey) => '<text x="'+f(x)+'" y="'+f(y)+'" text-anchor="'+anchor+'" font-size="'+size+'" fill="'+fill+'">'+value+'</text>';
  function axes(x0,x1,y0,y1,xlabel,ylabel,xticks,yticks,bottom=B) {
    const height=bottom-T;
    const x = v => L + chartW*(v-x0)/(x1-x0);
    const y = v => bottom - height*(v-y0)/(y1-y0);
    let svg = '<rect x="'+L+'" y="'+T+'" width="'+chartW+'" height="'+height+'" fill="#fff"/>';
    for (const v of xticks) svg += '<path d="M'+f(x(v))+' '+T+'V'+bottom+'" stroke="'+grid+'"/>'+text(x(v),bottom+16,v);
    for (const v of yticks) svg += '<path d="M'+L+' '+f(y(v))+'H'+R+'" stroke="'+grid+'"/>'+text(L-5,y(v)+4,v,'end');
    const labels = '<path d="M'+L+' '+T+'V'+bottom+'H'+R+'" fill="none" stroke="'+grey+'"/>'+text((L+R)/2,bottom+35,xlabel,'middle',14)+text(L,12,ylabel,'start',13);
    return {x,y,svg,labels,bottom,height};
  }
  function card(row,i,model,description,metric,plot,aria,viewHeight=H) {
    const host = root.querySelector('[data-fit-row="'+row+'"][data-fit-index="'+i+'"]');
    const title = row+'-'+i+'-title';
    host.innerHTML = '<h4 style="color:'+colours[i]+'">'+names[i]+'</h4><p class="fit-model">'+model+'</p>'+
      '<svg viewBox="0 0 '+W+' '+viewHeight+'" role="img" aria-labelledby="'+title+'"><title id="'+title+'">'+aria+'</title>'+plot+'</svg>'+
      '<p class="fit-metric">'+metric+'</p><p class="fit-description">'+description+'</p>';
  }

  // Least-squares polynomial regression on a common sample; the flexible model
  // interpolates adjacent training points exactly (a piecewise-linear spline).
  const truth = x => .28+1.25*x*x;
  const rTrain = rng(84), rVal = rng(106);
  const regressionTrain = range(17,i => { const x=-1+2*i/16; return [x,truth(x)+.18*normal(rTrain)]; });
  const regressionVal = range(36,() => { const x=2*rVal()-1;return [x,truth(x)+.18*normal(rVal)]; });
  function polynomial(data,degree) {
    const n = degree+1;
    const a = range(n,i=>[...range(n,j=>mean(data.map(p=>p[0]**(i+j)))),mean(data.map(p=>p[1]*p[0]**i))]);
    for(let i=0;i<n;i++){
      let pivot=i;
      for(let j=i+1;j<n;j++)if(Math.abs(a[j][i])>Math.abs(a[pivot][i]))pivot=j;
      [a[i],a[pivot]]=[a[pivot],a[i]];
      const d=a[i][i];for(let j=i;j<=n;j++)a[i][j]/=d;
      for(let k=0;k<n;k++)if(k!==i){
        const z=a[k][i];for(let j=i;j<=n;j++)a[k][j]-=z*a[i][j];
      }
    }
    return x=>a.reduce((s,row,i)=>s+row[n]*x**i,0);
  }
  function interpolate(x) {
    const i=clip(Math.floor((x+1)*8),0,regressionTrain.length-2);
    const [a,ya]=regressionTrain[i], [b,yb]=regressionTrain[i+1];
    return ya+(yb-ya)*(x-a)/(b-a);
  }
  const rmse = (data,predict) => Math.sqrt(mean(data.map(([x,y])=>(predict(x)-y)**2)));
  const models = [polynomial(regressionTrain,1),polynomial(regressionTrain,2),interpolate];
  const rScale = axes(-1,1,-.3,2.1,'Input x','Output y',[-1,0,1],[0,1,2]);
  const regSample = (data,validation) => data.map(([x,y])=>point(rScale.x(x),rScale.y(y),validation?3:3.6,validation?'white':red,validation?gold:'white',validation?1.5:1)).join('');
  const regNames = ['Linear least squares','Quadratic least squares','Interpolating spline'];
  const regDescriptions = ['A line cannot represent the curved relationship.','The quadratic follows the underlying trend without chasing individual deviations.','The spline fits every training observation, including its noise.'];
  models.forEach((predict,i)=>{
    const {x,y,svg,labels,height}=rScale;
    const path=range(121,j=>{const v=-1+2*j/120;return [x(v),y(predict(v))];});
    const truePath=range(121,j=>{const v=-1+2*j/120;return [x(v),y(truth(v))];});
    const tr=rmse(regressionTrain,predict),val=rmse(regressionVal,predict);
    const id='fit-reg-clip-'+i;
    const plot=svg+'<defs><clipPath id="'+id+'"><rect x="'+L+'" y="'+T+'" width="'+chartW+'" height="'+height+'"/></clipPath></defs>'+
      '<g clip-path="url(#'+id+')">'+line(truePath,grey,1.5,'stroke-dasharray="5 4"')+
      line(path,blue,2.6)+regSample(regressionTrain,false)+'<g class="fit-validation-points">'+regSample(regressionVal,true)+'</g></g>'+labels;
    card('regression',i,regNames[i],regDescriptions[i],
      'RMSE: <strong>'+tr.toFixed(2)+'</strong> train · <strong>'+val.toFixed(2)+'</strong> validation',plot,
      names[i]+' regression. '+regNames[i]+'. Training RMSE '+tr.toFixed(2)+', validation RMSE '+val.toFixed(2)+'.');
  });

  // Fixed train/validation sets from a nonlinear class rule with independent
  // label flips. Fit logistic classifiers by batch gradient descent, and 1-NN.
  function classData(n,seed) {
    const random=rng(seed);
    return range(n,()=>{
      const x=2*random()-1,y=2*random()-1;
      const label=+(x>-.30+1.04*y*y);
      return [x,y,random()<.09?1-label:label];
    });
  }
  const classTrain=classData(105,113), classVal=classData(160,911);
  function logistic(data,quadratic) {
    const features=(x,y)=>quadratic?[1,x,y,y*y]:[1,x,y];
    const weights=features(0,0).map(()=>0);
    const rows=data.map(([x,y,label])=>[features(x,y),label]);
    const prob=v=>1/(1+Math.exp(-v));
    for(let k=0;k<1800;k++){
      const g=weights.map(()=>0);
      for(const [z,label] of rows){
        const error=prob(z.reduce((s,v,j)=>s+v*weights[j],0))-label;
        for(let j=0;j<weights.length;j++)g[j]+=error*z[j];
      }
      for(let j=0;j<weights.length;j++)weights[j]-=.55*g[j]/data.length;
    }
    const predict=(x,y)=>+(features(x,y).reduce((s,v,j)=>s+v*weights[j],0)>=0);
    predict.boundary=y=>-(weights[0]+weights[2]*y+(quadratic?weights[3]*y*y:0))/weights[1];
    predict.positiveRight=weights[1]>0;
    return predict;
  }
  function nearest(x,y) {
    let best=Infinity,label=0;
    for(const [a,b,c] of classTrain){
      const d=(x-a)**2+(y-b)**2;
      if(d<best){best=d;label=c;}
    }
    return label;
  }
  const classifiers=[logistic(classTrain,false),logistic(classTrain,true),nearest];
  // Equal x/y scales preserve distances in the 1-NN decision map.
  const cScale=axes(-1,1,-1,1,'Feature 1','Feature 2',[-1,0,1],[-1,0,1],T+chartW);
  const cNames=['Linear logistic classifier','Quadratic logistic classifier','1-nearest neighbour'];
  const cDescriptions=['One straight boundary misses the nonlinear structure.','A curved boundary captures the main separation despite label noise.','Local regions follow individual labels, including occasional noisy labels.'];
  const accuracy=(data,predict)=>Math.round(100*mean(data.map(([x,y,z])=>+(predict(x,y)===z))));
  function classMarks(data,validation) {
    return data.map(([x,y,z])=>{
      const cx=cScale.x(x), cy=cScale.y(y), c=z?red:blue;
      const fill=validation?'white':c, size=validation?3.25:3;
      return z?'<rect x="'+f(cx-size)+'" y="'+f(cy-size)+'" width="'+2*size+'" height="'+2*size+'" fill="'+fill+'" stroke="'+c+'" stroke-width="1.2"/>':
        point(cx,cy,size,fill,validation?c:'white',validation?1.5:.65);
    }).join('');
  }
  classifiers.forEach((predict,i)=>{
    const {x,y,svg,labels,bottom,height}=cScale,nx=70,ny=70,dx=chartW/nx,dy=height/ny;
    let region='',edge='';
    if(predict.boundary){
      // The two logistic models have an explicit boundary x(y).
      const points=range(101,j=>{const v=1-2*j/100;return [f(x(predict.boundary(v))),f(y(v))];});
      edge='M'+points.map(p=>p.join(' ')).join('L');
      const side=predict.positiveRight?R:L;
      region=edge+'L'+side+' '+bottom+'V'+T+'Z';
    }else{
      // Approximate the 1-NN regions and their edges on the same prediction grid.
      const cells=range(ny,j=>range(nx,k=>predict(-1+2*(k+.5)/nx,1-2*(j+.5)/ny)));
      for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){
        const a=L+k*dx,b=T+j*dy;
        if(cells[j][k])region+='M'+f(a)+' '+f(b)+'h'+f(dx+.04)+'v'+f(dy+.04)+'h-'+f(dx+.04)+'Z';
        if(k>0&&cells[j][k]!==cells[j][k-1])edge+='M'+f(a)+' '+f(b)+'v'+f(dy);
        if(j>0&&cells[j][k]!==cells[j-1][k])edge+='M'+f(a)+' '+f(b)+'h'+f(dx);
      }
    }
    const tr=accuracy(classTrain,predict),val=accuracy(classVal,predict),id='fit-class-clip-'+i;
    const plot=svg+'<defs><clipPath id="'+id+'"><rect x="'+L+'" y="'+T+'" width="'+chartW+'" height="'+height+'"/></clipPath></defs>'+
      '<g clip-path="url(#'+id+')"><rect x="'+L+'" y="'+T+'" width="'+chartW+'" height="'+height+'" fill="#eaf1fa"/>'+
      '<path d="'+region+'" fill="#fbe9e7"/><path d="'+edge+'" fill="none" stroke="'+ink+'" stroke-width="1.65"/>'+
      classMarks(classTrain,false)+'<g class="fit-validation-points">'+classMarks(classVal,true)+'</g></g>'+labels;
    card('classification',i,cNames[i],cDescriptions[i],
      'Accuracy: <strong>'+tr+'%</strong> train · <strong>'+val+'%</strong> validation',plot,
      names[i]+' classification. '+cNames[i]+'. Training accuracy '+tr+'%, validation accuracy '+val+'%.',bottom+42);
  });

  // Illustrative loss trajectories, not claims about a trained neural network.
  // An epoch slider samples these exact curves on common axes.
  const curves=[
    {train:t=>.64+.34*Math.exp(-t/12),val:t=>.69+.31*Math.exp(-t/12)},
    {train:t=>.12+.86*Math.exp(-t/19),val:t=>.20+.80*Math.exp(-t/21)},
    {train:t=>.035+.945*Math.exp(-t/17),val:t=>.25+.75*Math.exp(-t/14)+.000095*Math.max(0,t-32)**2}
  ];
  const eScale=axes(1,100,0,1,'Epoch','Loss',[1,50,100],[0,.5,1]);
  const eNames=['Limited capacity','Appropriate capacity / training','Continued training'];
  const eDescriptions=['Both losses remain high: the model has not captured enough structure.','Both losses fall and remain relatively close.','Training loss falls while validation loss eventually rises.'];
  const minEpoch=range(100,i=>i+1).reduce((a,b)=>curves[2].val(a)<curves[2].val(b)?a:b);
  curves.forEach((curve,i)=>{
    const {x,y,svg,labels}=eScale;
    const series=key=>range(100,j=>[x(j+1),y(curve[key](j+1))]);
    const mark=i===2?'<path d="M'+f(x(minEpoch))+' '+T+'V'+B+'" stroke="'+gold+'" stroke-width="1.5" stroke-dasharray="3 4"/>'+text(x(minEpoch)+4,T+13,'min val.','start',12,gold):'';
    const plot=svg+mark+line(series('train'),blue,2.5)+line(series('val'),red,2.5,'stroke-dasharray="6 3"')+labels+
      '<g aria-hidden="true"><line class="fit-epoch-guide" y1="'+T+'" y2="'+B+'" stroke="'+grey+'" stroke-width="1.2"/>'+
      '<circle class="fit-epoch-training" r="3.5" fill="'+blue+'" stroke="white"/><circle class="fit-epoch-validation" r="3.5" fill="'+red+'" stroke="white"/></g>';
    card('learning',i,eNames[i],eDescriptions[i],'<span class="fit-epoch-metric"></span>',plot,
      names[i]+' example learning curves. '+eDescriptions[i]+' Schematic loss versus epochs.');
  });
  const check=document.getElementById('fit-show-validation'),epoch=document.getElementById('fit-epoch'),epochOut=document.getElementById('fit-epoch-value');
  function showValidation(){root.classList.toggle('fit-show-validation',check.checked);}
  function showEpoch(){
    const t=Number(epoch.value);
    epochOut.value=String(t);
    root.querySelectorAll('[data-fit-row="learning"]').forEach((host,i)=>{
      const {x,y}=eScale,curve=curves[i],tr=curve.train(t),va=curve.val(t);
      const guide=host.querySelector('.fit-epoch-guide');
      guide.setAttribute('x1',f(x(t)));guide.setAttribute('x2',f(x(t)));
      for(const [selector,value] of [['.fit-epoch-training',tr],['.fit-epoch-validation',va]]){
        const marker=host.querySelector(selector);
        marker.setAttribute('cx',f(x(t)));marker.setAttribute('cy',f(y(value)));
      }
      host.querySelector('.fit-epoch-metric').textContent='Loss: '+tr.toFixed(2)+' train · '+va.toFixed(2)+' validation';
    });
  }
  check.addEventListener('change',showValidation);epoch.addEventListener('input',showEpoch);
  showValidation();showEpoch();
})();
