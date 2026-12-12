/* Deterministic, beginner-friendly conceptual models for The Intelligence Laboratory. */
(function(root){'use strict';
const baseline=()=>[[18,0],[22,0],[26,1],[30,1]];
const predict=(temp,threshold)=>Number(temp>threshold);
function errors(examples,t){return examples.filter(([x,y])=>predict(x,t)!==y).length}
function trainFan(examples){if(!examples.length)return 25;return Array.from({length:26},(_,i)=>15+i).sort((a,b)=>errors(examples,a)-errors(examples,b)||Math.abs(a-25)-Math.abs(b-25)||a-b)[0]}
function record(examples,temp,label){return examples.filter(x=>x[0]!==temp).concat([[temp,label]]).sort((a,b)=>a[0]-b[0])}
const pictures=[Array.from({length:25},(_,i)=>Number(i%5===0||i>=20)),Array.from({length:25},(_,i)=>Number(i<5||i%5===2))];
const count=p=>p.reduce((a,b)=>a+b,0);
function shortcut(matching){const n=Math.round(Math.max(0,Math.min(100,matching))/10);const rows=[];for(let object=0;object<=1;object++)for(let i=0;i<10;i++)rows.push({object,grass:i<n?object:1-object});return {rows,background:rows.filter(r=>r.grass===r.object).length/rows.length,object:1}}
const roads=[['S','A',2],['A','G',2],['S','B',3],['B','G',3]];
function plan(closed){const blocked=closed==='all'?['AG','BG']:closed==='none'?[]:[closed];const available=roads.filter(([a,b])=>!blocked.includes(a+b));const dist={S:0,A:Infinity,B:Infinity,G:Infinity},prev={},unvisited=new Set(Object.keys(dist));while(unvisited.size){const n=[...unvisited].sort((a,b)=>dist[a]-dist[b])[0];if(!Number.isFinite(dist[n]))break;unvisited.delete(n);if(n==='G')break;for(const [a,b,c] of available)if(a===n&&dist[a]+c<dist[b]){dist[b]=dist[a]+c;prev[b]=a}}let path=[];if(Number.isFinite(dist.G)){let n='G';while(n){path.unshift(n);n=prev[n]}}return {path,cost:dist.G,blocked,roads}}
const api={baseline,predict,errors,trainFan,record,pictures,count,shortcut,plan};if(typeof module==='object'&&module.exports)module.exports=api;else root.MLIntelligenceCore=api;
})(globalThis);