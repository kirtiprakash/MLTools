const assert=require("node:assert/strict"),{labs,softmax,conv2,xorTrain}=require("../ml-neural-core.js");
assert.equal(Object.keys(labs).length,9);assert.deepEqual(conv2([[1,2],[3,4]],[[1,1],[1,1]]),[[10]]);
assert.ok(Math.abs(softmax([0,0,-Infinity]).reduce((a,b)=>a+b,0)-1)<1e-9);
assert.equal(softmax([0,-Infinity])[1],0);
const start=xorTrain(0,.5,4),end=xorTrain(1200,.5,4);assert.ok(end.hist.at(-1)<start.hist[0]);assert.equal(end.p.length,4);
let count=0;
function finite(x){if(typeof x==="number")assert.ok(Number.isFinite(x));else if(Array.isArray(x))x.forEach(finite);else if(x&&typeof x==="object")Object.values(x).forEach(finite)}
for(const [name,specs] of Object.entries(labs)){for(const s of specs){const initial=Object.fromEntries(s.controls.map(c=>[c.key,c.value]));const scenarios=[initial,...s.controls.flatMap(c=>(c.choices||[c.min,c.max]).map(v=>({...initial,[c.key]:v})))];for(const p of scenarios){const r=s.run(p);assert.ok(r.text.length>0,name);assert.ok(!/NaN|Infinity/.test(r.text),name);assert.ok(r.blocks.length>0,name);finite(r);count++}}}
console.log("PASS Part VI: "+count+" numerical scenarios across "+Object.values(labs).flat().length+" interactive experiments.");
