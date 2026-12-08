/* A small, deterministic binary SVM for the classroom datasets.
   All coordinates use comparable units. Each row is [x, y, class (+1 or -1)]. */
"use strict";
const SVM = (() => {
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1];
  const distance2 = (a,b) => (a[0]-b[0])**2+(a[1]-b[1])**2;
  const rbf = (a,b,gamma) => Math.exp(-gamma*distance2(a,b));
  function fit(rows, {kind="linear", C=1, degree=2, gamma=1}={}) {
    const kernel = kind==="linear" ? dot : kind==="rbf" ? (a,b) => rbf(a,b,gamma) :
      (a,b) => (1 + dot(a,b)/2)**degree;
    const n=rows.length, y=rows.map(p=>p[2]);
    const K=rows.map(a=>Float64Array.from(rows,b=>kernel(a,b)));
    const alpha=new Float64Array(n), raw=new Float64Array(n);
    // A two-variable dual update preserves sum(y_i * alpha_i) = 0.
    // The largest gap between feasible bias bounds determines the next pair.
    let bias=0, gap;
    for (let step=0;step<40000;step++) {
      let hi=-Infinity, lo=Infinity, i=-1, j=-1;
      for (let k=0;k<n;k++) {
        const b=y[k]-raw[k], a=alpha[k];
        if ((y[k]>0 ? a<C-1e-9 : a>1e-9) && b>hi) {hi=b;i=k;}
        if ((y[k]>0 ? a>1e-9 : a<C-1e-9) && b<lo) {lo=b;j=k;}
      }
      bias=(hi+lo)/2;
      gap=hi-lo;
      if (gap<1e-6) break;
      const curvature=K[i][i]+K[j][j]-2*K[i][j];
      const delta=Math.min(y[i]>0 ? C-alpha[i] : alpha[i],
        y[j]>0 ? alpha[j] : C-alpha[j], gap/Math.max(1e-14,curvature));
      alpha[i]+=y[i]*delta;
      alpha[j]-=y[j]*delta;
      for(let k=0;k<n;k++) raw[k]+=delta*(K[i][k]-K[j][k]);
    }
    const sv=rows.map((_,i)=>i).filter(i=>alpha[i]>1e-6);
    const w=[0,1].map(k=>sv.reduce((v,i)=>v+alpha[i]*y[i]*rows[i][k],0));
    const score = kind==="linear" ? p=>dot(w,p)+bias : p=>{
      let sum=bias;
      for (let k=0;k<sv.length;k++) {
        const i=sv[k]; sum+=alpha[i]*y[i]*kernel(rows[i],p);
      }
      return sum;
    };
    const predict=p=>score(p)>=0 ? 1 : -1;
    return {score,predict,sv,w,bias,gap,alpha,kernel};
  }

  const fruit=[
    [-2.92,1.42,1],[-2.40,0.55,1],[-1.96,1.72,1],[-1.56,0,1],
    [-1.17,1.03,1],[-.64,1.82,1],[-.25,.96,1],[.46,1.73,1],[.9,1.23,1],
    [-1.44,-1.85,-1],[-.86,-1.4,-1],[.12,-.72,-1],[.41,-1.76,-1],
    [1.1,-1.2,-1],[1.58,-.48,-1],[2.06,-1.72,-1],[2.42,.05,-1],[2.98,-.94,-1]
  ];
  // Fixed seeds let learners compare kernels on exactly the same observations.
  function sample(kind,n,seed) {
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const noise=()=>rand()+rand()+rand()-1.5;
    return Array.from({length:n},(_,i)=>{
      const label=i%2 ? -1 : 1;
      const theta=(Math.floor(i/2)+.6*rand())*2/n*Math.PI;
      if (kind==="rings") {
        const r=(label>0?.55:1.53)+.26*noise();
        return [r*Math.cos(2*theta),r*Math.sin(2*theta),label];
      }
      if (kind==="moons") {
        const x=(Math.cos(theta)-.5)*label+.21*noise();
        const y=(Math.sin(theta)-.26)*label+.21*noise();
        return [x*1.1,y*1.55,label];
      }
      if (kind==="islands") {
        const cluster=Math.floor(i/2)%3;
        const a=(cluster*2+(label>0?0:1))*Math.PI/3;
        return [1.22*Math.cos(a)+.53*noise(),1.22*Math.sin(a)+.53*noise(),label];
      }
      return [.88*noise(), label*.81+.51*noise(),label];
    });
  }
  return {fit,fruit,sample,rbf};
})();
