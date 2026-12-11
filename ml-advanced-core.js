(function(root){'use strict';
const range=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((s,x)=>s+x,0),dot=(a,b)=>sum(a.map((x,i)=>x*b[i])),norm=a=>{const s=sum(a);return s?a.map(x=>x/s):a.map(()=>1/a.length)};
function rng(seed){return()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return(seed+.5)/4294967296}}
const gaussian=r=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r());
function chol(a){const L=a.map(row=>row.map(()=>0));for(let i=0;i<a.length;i++)for(let j=0;j<=i;j++){let s=a[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];L[i][j]=i===j?Math.sqrt(Math.max(s,1e-12)):s/L[j][j]}return L}
function lower(L,b){const v=[];for(let i=0;i<b.length;i++){let s=b[i];for(let j=0;j<i;j++)s-=L[i][j]*v[j];v.push(s/L[i][i])}return v}
function gp(obs,xs,l,noise,seed){const k=(x,y)=>Math.exp(-.5*((x-y)/l)**2);const L=chol(obs.map((p,i)=>obs.map((q,j)=>k(p[0],q[0])+(i===j?noise+1e-8:0))));const z=lower(L,obs.map(p=>p[1]));const v=xs.map(x=>lower(L,obs.map(p=>k(x,p[0]))));const mean=v.map(a=>dot(a,z));const cov=xs.map((x,i)=>xs.map((y,j)=>k(x,y)-dot(v[i],v[j])));const sd=cov.map((a,i)=>Math.sqrt(Math.max(0,a[i])));const C=chol(cov.map((a,i)=>a.map((x,j)=>x+(i===j?1e-8:0))));const r=rng(seed);const samples=range(3).map(()=>{const e=xs.map(()=>gaussian(r));return mean.map((m,i)=>m+dot(C[i],e))});return {mean,sd,samples}}
function data(){const r=rng(31);return range(48).map(i=>{const a=gaussian(r),b=gaussian(r),j=i<24?-1:1;return[j*1.1+.65*a,.55*j*a+.47*b]})}
function init(){return [{w:.5,m:[-.65,.65],c:[1,0,1]},{w:.5,m:[.65,-.65],c:[1,0,1]}]}
function expectation(data,model){let ll=0;const r=data.map(p=>{const z=model.map(c=>{const [a,b,d]=c.c,D=Math.max(a*d-b*b,1e-10),x=p[0]-c.m[0],y=p[1]-c.m[1];return Math.log(c.w)-.5*(Math.log(4*Math.PI*Math.PI*D)+(d*x*x-2*b*x*y+a*y*y)/D)});const m=Math.max(...z),q=z.map(x=>Math.exp(x-m));ll+=m+Math.log(sum(q));return norm(q)});return {r,ll}}
function maximisation(data,r){return range(2).map(k=>{const w=sum(r.map(a=>a[k]));const m=range(2).map(j=>sum(data.map((p,i)=>p[j]*r[i][k]))/w);const c=[[0,0],[0,1],[1,1]].map(([a,b])=>sum(data.map((p,i)=>r[i][k]*(p[a]-m[a])*(p[b]-m[b])))/w+(a===b?.001:0));return {w:w/data.length,m,c}})}
function ellipse(c){const[a,b,d]=c.c,delta=Math.hypot(a-d,2*b);return {angle:.5*Math.atan2(2*b,a-d)*180/Math.PI,rx:2*Math.sqrt(Math.max(0,(a+d+delta)/2)),ry:2*Math.sqrt(Math.max(0,(a+d-delta)/2))}}
function rank(edges,p,d){const n=p.length,q=Array(n).fill((1-d)/n);p.forEach((v,i)=>{const out=edges.filter(e=>e[0]===i).map(e=>e[1]);if(out.length)out.forEach(j=>q[j]+=d*v/out.length);else q.forEach((_,j)=>q[j]+=d*v/n)});return q}
function grass(pr,ps,e){const rows=[];for(let r=0;r<2;r++)for(let s=0;s<2;s++)for(let w=0;w<2;w++){const wet=[[.01,.8],[.9,.99]][r][s];const p=(r?pr:1-pr)*(s?ps:1-ps)*(w?wet:1-wet);if(e.every((x,i)=>x===-1||x===[r,s,w][i]))rows.push({state:[r,s,w],p})}const z=sum(rows.map(x=>x.p));return {z,post:range(3).map(i=>z?sum(rows.filter(x=>x.state[i]).map(x=>x.p))/z:null),rows}}
const rules=['A','B','NOT A','NOT B','A AND B','A OR B','A XOR B','0','1'];
function rule(n,a,b){return [a,b,1-a,1-b,a&b,a|b,a^b,0,1][rules.indexOf(n)]}
function mapping(a,b){return range(4).map(i=>2*rule(a,i>>1,i&1)+rule(b,i>>1,i&1))}
function cycle(map,i){const seen=[];while(!seen.includes(i)){seen.push(i);i=map[i]}return seen.slice(seen.indexOf(i))}
function perturb(p,map,f){const q=[0,0,0,0];p.forEach((v,i)=>{for(let j=0;j<4;j++){const x=map[i]^j,bits=(x>>1)+(x&1);q[j]+=v*f**bits*(1-f)**(2-bits)}});return q}
function hmm(obs,p,e){const A=[[p,1-p],[1-p,p]],B=[[e,1-e],[1-e,e]],f=[],b=[],v=[],back=[];for(let t=0;t<obs.length;t++){f.push(range(2).map(j=>B[j][obs[t]]*(t?sum(range(2).map(i=>f[t-1][i]*A[i][j])):.5)));v.push(range(2).map(j=>B[j][obs[t]]*(t?Math.max(v[t-1][0]*A[0][j],v[t-1][1]*A[1][j]):.5)));back.push(range(2).map(j=>!t||v[t-1][0]*A[0][j]>=v[t-1][1]*A[1][j]?0:1))}
b[obs.length-1]=[1,1];for(let t=obs.length-2;t>=0;t--)b[t]=range(2).map(i=>sum(range(2).map(j=>A[i][j]*B[j][obs[t+1]]*b[t+1][j])));
const path=Array(obs.length);path[path.length-1]=v[v.length-1][0]>=v[v.length-1][1]?0:1;for(let t=path.length-1;t>0;t--)path[t-1]=back[t][path[t]];return {f:f.map(norm),smooth:f.map((a,t)=>norm(a.map((x,i)=>x*b[t][i]))),v:v.map(norm),path,likelihood:sum(f[f.length-1])}}
function series(trend,noise){const r=rng(77);return range(48).map(i=>2+.03*trend*i+Math.sin(i*.55)+noise*gaussian(r))}
function forecast(a,method,alpha){let level=a[0];const p=[null];for(let t=1;t<a.length;t++){p.push(method==='Naive'?a[t-1]:method==='Moving average'?sum(a.slice(Math.max(0,t-4),t))/Math.min(t,4):level);level=alpha*a[t]+(1-alpha)*level}return p}
function oscillator(d,k){let x=1,v=0;return range(220).map(()=>{const out=[x,v];v+=.04*(-k*x-d*v);x+=.04*v;return out})}
function causal(c,e,et,ey,eff){const t=[.5-(et?c:0),.5+(et?c:0)],y=[.25,.25+(ey?.4:0)],tau=eff?e:0;const obs1=(t[0]*(y[0]+tau)+t[1]*(y[1]+tau))/(t[0]+t[1]),obs0=((1-t[0])*y[0]+(1-t[1])*y[1])/(2-t[0]-t[1]);const do0=sum(y)/2;return {t,y,tau,obs0,obs1,do0,do1:do0+tau}}
const api={range,sum,norm,rng,gaussian,gp,data,init,expectation,maximisation,ellipse,rank,grass,rules,mapping,cycle,perturb,hmm,series,forecast,oscillator,causal};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MLAdvanced=api;
})(globalThis);