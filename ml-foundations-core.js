/* Local deterministic teaching calculations for the foundational resources. */
(function(root){'use strict';
const seed=2026,range=n=>Array.from({length:n},(_,i)=>i);
function rng(initial=seed){let s=initial>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s+.5)/4294967296}}
function trace(n,w,b){const rows=range(n).map(x=>({x,product:w*x,y:w*x+b}));return {rows,ys:rows.map(r=>r.y)}}
function matrix(a,b,c,d){const transform=([x,y])=>[a*x+b*y,c*x+d*y];return {basis:[transform([1,0]),transform([0,1])],det:a*d-b*c,corners:[[0,0],[1,0],[1,1],[0,1]].map(transform),transform}}
function toss(n,p,s=seed){const r=rng(s),flips=range(n).map(()=>+(r()<p));let heads=0;const fractions=flips.map((v,i)=>{heads+=v;return heads/(i+1)});return {flips,fractions,heads,observed:heads/n}}
function tangent(x,h){const secant=2*x+h;return {x,h,y:x*x,yNext:(x+h)**2,secant,derivative:2*x}}
function descent(start,eta,n){let w=start;return range(n+1).map(()=>{const row={w,loss:(w-3)**2,slope:2*(w-3)};w-=eta*row.slope;return row})}
function entropy(p){return p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p)}
function crossEntropy(p,q){return -(p===0?0:p*Math.log2(q))-(p===1?0:(1-p)*Math.log2(1-q))}
function information(p,q){const h=entropy(p),ce=crossEntropy(p,q);return {h,ce,kl:Math.max(0,ce-h)}}
const graphEdges=[['A','B'],['A','C'],['B','D'],['C','D'],['C','E'],['D','F'],['E','F']];
function graph(block='none',start='A',goal='F'){const vertices=['A','B','C','D','E','F'],edges=graphEdges.filter(([a,b])=>block!==a+b&&!(block==='both-goal'&&b==='F')),neighbors=Object.fromEntries(vertices.map(v=>[v,[]]));edges.forEach(([a,b])=>{neighbors[a].push(b);neighbors[b].push(a)});const queue=[start],visited=[start],parent={};while(queue.length){const x=queue.shift();if(x===goal)break;for(const y of neighbors[x])if(!visited.includes(y)){visited.push(y);parent[y]=x;queue.push(y)}}let path=[];if(visited.includes(goal)){let x=goal;while(x!==undefined){path.unshift(x);if(x===start)break;x=parent[x]}}return {path,visited,edges,distance:path.length?path.length-1:null}}
const api={seed,rng,trace,matrix,toss,tangent,descent,entropy,crossEntropy,information,graph,graphEdges};if(typeof module==='object'&&module.exports)module.exports=api;else root.MLFoundations=api;
})(globalThis);