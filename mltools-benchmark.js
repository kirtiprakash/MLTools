/* Deterministic, shared record partitions and teaching holdout state. */
(()=>{"use strict";const seed=2026;const memory=new Set();
function rng(s){let t=s>>>0;return()=>{t=(Math.imul(1664525,t)+1013904223)>>>0;return t/4294967296}}
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function partition(rows,label=r=>r.at(-1)){const labels=[...new Set(rows.map(label))].sort((a,b)=>a-b),r=rng(seed),tr=[],va=[],te=[];for(const c of labels){let a=shuffle(rows.filter(q=>label(q)===c),r),n=Math.floor(.6*a.length),m=Math.floor(.2*a.length);tr.push(...a.slice(0,n));va.push(...a.slice(n,n+m));te.push(...a.slice(n+m))}return [tr,va,te]}
function key(dataset){return dataset==="breast_cancer"?"mltools-public-holdout-seen-v1":"mltools-public-holdout-seen-"+dataset+"-v1"}
function seen(dataset="breast_cancer"){try{return memory.has(dataset)||localStorage.getItem(key(dataset))==="1"}catch(e){return memory.has(dataset)}}
function mark(dataset="breast_cancer"){memory.add(dataset);try{localStorage.setItem(key(dataset),"1")}catch(e){}}
window.MLBenchmark=Object.freeze({seed,rng,shuffle,partition,seen,mark});
})();