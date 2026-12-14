/* Statistics & Inference: deterministic teaching experiments, no external dependencies. */
(function(root){'use strict';
const SEED=2026, seq=n=>Array.from({length:n},(_,i)=>i);
function rng(seed=SEED){let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return (s+.5)/4294967296}}
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const variance=a=>{const m=mean(a);return a.length>1?a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1):0};
function quantile(a,p){const z=a.slice().sort((x,y)=>x-y),i=(z.length-1)*p,j=Math.floor(i);return z[j]+(z[Math.min(j+1,z.length-1)]-z[j])*(i-j)}
const median=a=>quantile(a,.5);
const population=seq(100).map(i=>i%10);
function sample(n,bias=0,seed=SEED){const r=rng(seed);return population.map((v,i)=>({i,v,key:-Math.log(r())/Math.exp(bias*v/9)})).sort((a,b)=>a.key-b.key||a.i-b.i).slice(0,n).map(({i,v})=>({i,v}))}
function sampling(n,bias,seed=SEED){const picked=sample(n,bias,seed);let r=rng(seed^0x9e3779b9);const rep=seq(100).map(()=>mean(sample(n,bias,Math.floor(r()*4294967296)).map(x=>x.v)));return {picked,mean:mean(picked.map(x=>x.v)),populationMean:mean(population),repeatedMean:mean(rep)}}
function outlier(x){const values=[2,3,4,5,6,x];return {values,mean:mean(values),median:median(values),sd:Math.sqrt(variance(values))}}
function samplingMeans(n,reps=1000,seed=SEED){const r=rng(seed),means=seq(reps).map(()=>{let sum=0;for(let i=0;i<n;i++)sum-=Math.log(r());return sum/n});return {means,z:means.map(x=>(x-1)*Math.sqrt(n)),mean:mean(means),se:Math.sqrt(variance(means)),theory:1/Math.sqrt(n)}}
function histogram(a,lo,hi,bins){const counts=seq(bins).map(()=>0);let outside=0;a.forEach(v=>{if(v<lo||v>hi){outside++;return}counts[Math.min(bins-1,Math.floor((v-lo)/(hi-lo)*bins))]++});return {counts,outside,lo,hi,bins}}
const bootstrapData=[2,4,6,8,10,12,14,18];
function bootstrap(stat='mean',seed=SEED,reps=1000){const r=rng(seed),f=stat==='median'?median:mean;let first=null;const estimates=seq(reps).map((_,i)=>{const draw=seq(bootstrapData.length).map(()=>bootstrapData[Math.floor(r()*bootstrapData.length)]);if(!i)first=draw;return f(draw)});return {first,estimate:f(bootstrapData),estimates,lo:quantile(estimates,.025),hi:quantile(estimates,.975),se:Math.sqrt(variance(estimates))}}
function sf(z){if(z<0)return 1-sf(-z);if(z===0)return .5;const t=1/(1+.2316419*z);return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))}
function effect(n,observed,truth){const se=Math.sqrt(2/n),critical=1.959963984540054,half=critical*se,p=Math.min(1,2*sf(Math.abs(observed/se))),power=Math.min(1,sf(critical-truth/se)+sf(critical+truth/se));return {se,lo:observed-half,hi:observed+half,p,power,beta:1-power,alpha:.05}}
function pearson(x,y){const mx=mean(x),my=mean(y),a=x.map(v=>v-mx),b=y.map(v=>v-my),den=Math.sqrt(a.reduce((s,v)=>s+v*v,0)*b.reduce((s,v)=>s+v*v,0));return den?a.reduce((s,v,i)=>s+v*b[i],0)/den:null}
function iris(rows,feature,a,b){const x=rows.filter(r=>r[4]===a).map(r=>r[feature]),y=rows.filter(r=>r[4]===b).map(r=>r[feature]);return {x,y,ma:mean(x),mb:mean(y),difference:mean(y)-mean(x)}}
const api={SEED,rng,mean,variance,median,quantile,population,sample,sampling,outlier,samplingMeans,histogram,bootstrapData,bootstrap,sf,effect,pearson,iris};if(typeof module==='object'&&module.exports)module.exports=api;else root.MLStatsLab=api;
})(globalThis);