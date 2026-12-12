/* Exact finite-state teaching models. Sources: Pal et al. (2005), Kobayashi & Hiraishi (2017). */
(function(root){'use strict';
const R=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((s,v)=>s+v,0),bits=(i,n=2)=>i.toString(2).padStart(n,'0'),pop=i=>bits(i,3).split('').filter(x=>x==='1').length;
const maps=[[1,3,0,2],[0,0,0,0]];
function multiply(p,P){return R(P[0].length).map(j=>sum(p.map((v,i)=>v*P[i][j])))}
function instant(p){return R(4).map(i=>{const row=R(4).map(()=>0);row[maps[0][i]]+=p;row[maps[1][i]]+=1-p;return row})}
// Pal et al.: apply the CURRENT network if no gene is perturbed; otherwise flip the original bits.
// With two contexts, a switch selects the other context for the NEXT update.
function context(q,p){return R(8).map(i=>{const c=i>>2,x=i&3,row=R(8).map(()=>0);for(let mask=0;mask<4;mask++){const h=pop(mask),w=p**h*(1-p)**(2-h),y=mask?x^mask:maps[c][x];row[4*c+y]+=w*(1-q);row[4*(1-c)+y]+=w*q}return row})}
function trajectory(P,start,n){let p=R(P.length).map(i=>+(i===start));const history=[p];for(let t=0;t<n;t++){p=multiply(p,P);history.push(p)}return history}
const ops={'AND':(a,b)=>a&b,'OR':(a,b)=>a|b,'XOR':(a,b)=>a^b,'Copy A':a=>a,'NOT B':(a,b)=>1-b};
function influence(name){const f=ops[name];return R(2).map(j=>sum(R(4).map(i=>{const a=i>>1,b=i&1;return +(f(a,b)!==f(j===0?1-a:a,j===1?1-b:b))}))/4)}
// Example 2 and Example 5 from Kobayashi & Hiraishi. The node rule choices are independent conditional on the old state.
function threeRow(i,u,example=2){const a=i>>2,b=(i>>1)&1,c=i&1;const r1=example===2?[c&u,1-c]:[c&(1-u),(1-c)&(1-u)];const r2=a&(1-c),r3=[a&(1-b),example===2?b&u:b|u];const row=R(8).map(()=>0);R(2).forEach(j=>R(2).forEach(k=>row[4*r1[j]+2*r2+r3[k]]+=[.8,.2][j]*[.7,.3][k]));return row}
function control(schedule,price=1,start=7){let p=R(8).map(i=>+(i===start));let cost=0;const h=[p];const on=a=>sum(a.filter((_,i)=>i&1));for(const u of schedule){cost+=on(p)+price*u;p=multiply(p,R(8).map(i=>threeRow(i,u,5)));h.push(p)}cost+=on(p);return {cost,history:h,terminal:on(p)}}
const api={R,sum,bits,multiply,instant,context,trajectory,influence,threeRow,control,ops};if(typeof module==='object'&&module.exports)module.exports=api;else root.MLPBN=api;
})(globalThis);