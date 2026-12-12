const assert=require('node:assert/strict'),A=require('../intelligence-core.js');
assert.equal(A.trainFan(A.baseline()),25);
const taught=A.record(A.baseline(),24,1);assert.equal(A.trainFan(taught),23);assert.equal(A.errors(taught,A.trainFan(taught)),0);
assert.equal(A.record(taught,24,0).filter(p=>p[0]===24).length,1);
assert.equal(A.predict(25,25),0);assert.equal(A.predict(26,25),1);
assert.deepEqual(A.pictures.map(A.count),[9,9]);assert.notDeepEqual(A.pictures[0],A.pictures[1]);
for(let p=0;p<=100;p+=10){const r=A.shortcut(p);assert.equal(r.rows.length,20);assert.equal(r.rows.filter(x=>x.object===1).length,10);assert.equal(r.background,p/100);assert.equal(r.object,1)}
assert.deepEqual(A.plan('none').path,['S','A','G']);assert.equal(A.plan('none').cost,4);assert.deepEqual(A.plan('AG').path,['S','B','G']);assert.equal(A.plan('AB').cost,6);assert.equal(A.plan('BG').cost,4);assert.equal(A.plan('all').path.length,0);
console.log('Passed Intelligence conceptual experiments (threshold fitting, equal-count images, shortcut classification and shortest-path planning).');