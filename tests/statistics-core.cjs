const assert=require('node:assert/strict'),A=require('../ml-statistics-core.js');
const close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,a+' != '+b);
close(A.mean(A.population),4.5);
for(const n of [5,20,80,100])for(const bias of [0,2,4]){const s=A.sample(n,bias);assert.equal(s.length,n);assert.equal(new Set(s.map(x=>x.i)).size,n);assert.deepEqual(s,A.sample(n,bias));}
close(A.sampling(100,4).mean,4.5);
assert.ok(A.sampling(20,4).repeatedMean>A.sampling(20,0).repeatedMean+1);
close(A.outlier(6).median,4.5);close(A.outlier(50).mean,70/6);close(A.outlier(50).median,4.5);
close(A.variance([2,4,6]),4);
for(const n of [1,5,25,100]){const r=A.samplingMeans(n);assert.equal(r.means.length,1000);assert.ok(r.means.every(x=>x>0));close(r.theory,1/Math.sqrt(n));assert.ok(Math.abs(r.se/r.theory-1)<.12);}
const h=A.histogram([-2,0,1,2,3],0,2,2);assert.deepEqual(h.counts,[1,2]);assert.equal(h.outside,2);
for(const k of ['mean','median']){const b=A.bootstrap(k);assert.equal(b.first.length,8);assert.equal(b.estimates.length,1000);assert.ok(b.first.every(x=>A.bootstrapData.includes(x)));assert.ok(b.lo<=b.estimate&&b.estimate<=b.hi);assert.deepEqual(b,A.bootstrap(k));}
close(A.effect(50,0,0).p,1);close(A.effect(50,0,0).power,.05,1e-6);
assert.ok(A.effect(1000,.2,.2).power>A.effect(50,.2,.2).power);assert.ok(A.effect(1000,.2,.2).lo>0);assert.ok(A.effect(50,.2,.2).lo<0);
close(A.effect(100,.4,.3).power+A.effect(100,.4,.3).beta,1);
close(A.sf(1.96),.0249979,1e-6);close(A.pearson([1,2,3],[2,4,6]),1);assert.equal(A.pearson([1,1,1],[1,2,3]),null);
const a=A.iris([[1,0,0,0,0],[3,0,0,0,0],[5,0,0,0,1]],0,0,1);close(a.difference,3);
console.log('Statistics laboratory numerical checks passed.');