const assert=require('node:assert/strict'),A=require('../ml-foundations-core.js');
const close=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<t,a+' != '+b);
assert.deepEqual(A.trace(4,2,1).ys,[1,3,5,7]);
assert.deepEqual(A.trace(3,-2,4).ys,[4,2,0]);
let m=A.matrix(2,1,0,3);assert.deepEqual(m.basis,[[2,0],[1,3]]);close(m.det,6);assert.deepEqual(m.transform([1,2]),[4,6]);close(A.matrix(1,2,2,4).det,0);
for(const n of [10,100,500])for(const p of [0,.5,1]){const t=A.toss(n,p);assert.equal(t.flips.length,n);assert.deepEqual(t,A.toss(n,p));close(t.observed,t.heads/n);if(p===0||p===1)close(t.observed,p);}
for(const x of [-2,0,2])for(const h of [.1,1,2]){const r=A.tangent(x,h);close(r.secant,((x+h)**2-x*x)/h);close(r.derivative,2*x)}
assert.equal(A.descent(0,.5,3)[1].w,3);assert.ok(A.descent(0,.1,5).at(-1).loss<9);close(A.descent(0,1,4).at(-1).loss,9);assert.ok(A.descent(0,1.1,5).at(-1).loss>9);
close(A.entropy(0),0);close(A.entropy(1),0);close(A.entropy(.5),1);for(const p of [.1,.5,.9]){close(A.information(p,p).kl,0);assert.ok(A.information(p,.99).kl>=0)}assert.ok(!Number.isFinite(A.crossEntropy(.5,0)));
assert.deepEqual(A.graph().path,['A','B','D','F']);assert.equal(A.graph('DF').distance,3);assert.equal(A.graph('both-goal').distance,null);assert.deepEqual(A.graph('none','C','C').path,['C']);
console.log('Foundations: seven topic models passed.');