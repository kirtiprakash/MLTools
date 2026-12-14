const assert=require('node:assert/strict'),A=require('../ml-stat-chooser-core.js');
const visited=new Set(),leaves=new Set();let count=0;
function walk(id,stack=[]){if(id.startsWith('r:')){const k=id.slice(2);assert.ok(A.methods[k],k);leaves.add(k);count++;return}assert.ok(A.questions[id],id);assert.ok(!stack.includes(id),'cycle '+id);visited.add(id);for(const o of A.questions[id][1])walk(o.to,[...stack,id]);}
walk('goal');assert.equal(visited.size,Object.keys(A.questions).length);assert.equal(leaves.size,Object.keys(A.methods).length);assert.equal(leaves.size,26);assert.equal(count,63);
const expect=['r:welch','r:paired','r:fisher','r:pearson','r:multi'];A.scenarios.forEach((s,i)=>assert.equal(A.follow(s[2]),expect[i]));
assert.equal(A.follow(['Compare groups','Categorical','Same units measured twice','Two (binary)']),'r:mcnemar');
assert.equal(A.follow(['Compare groups','Numerical or ordered','Three or more','Repeated conditions','Ranked response']),'r:friedman');
assert.equal(A.follow(['Compare groups','Numerical or ordered','Three or more','Independent groups','Averages','Different or uncertain spreads']),'r:welchAnova');
assert.equal(A.follow(['Find a relationship','Repeated or clustered']),'r:complex');
assert.deepEqual(A.expected([[2,8],[1,9]]),[[1.5,8.5],[1.5,8.5]]);assert.equal(A.expected([[0,0],[0,0]]),null);
assert.deepEqual(A.expected([[10,10],[10,10]]),[[10,10],[10,10]]);
console.log('Statistical method chooser: 26 reachable recommendations, 63 valid paths and expected-count calculations passed.');