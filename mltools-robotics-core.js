/* Beginner RL numerical demonstrations. All environments are invented for teaching. */
(()=>{"use strict";
const avg=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length),sum=a=>a.reduce((s,v)=>s+v,0),clip=(x,a,b)=>Math.max(a,Math.min(b,x)),arrows=["↑","→","↓","←"],moves=[[-1,0],[0,1],[1,0],[0,-1]],start=0,goal=24,walls=[6,11,16],wet=[1,2,3,4,9,14,19];
function rng(seed=42){let s=seed>>>0;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
function step(s,a,slip=0,random=()=>.5){let intended=a;if(s===goal)return {s,a,actual:a,next:s,done:true,reward:0,blocked:false,slipped:false};if(wet.includes(s)&&random()<slip)a=(a+(random()<.5?1:3))%4;let [dy,dx]=moves[a],x=s%5+dx,y=Math.floor(s/5)+dy,n=y*5+x,blocked=x<0||x>4||y<0||y>4||walls.includes(n);if(blocked)n=s;return {s,a:intended,actual:a,next:n,done:n===goal,reward:n===goal?10:blocked?-2:-1,blocked,slipped:a!==intended}}
function greedy(q){return q.indexOf(Math.max(...q))}
function select(q,e,random){return random()<e?Math.floor(random()*4):greedy(q)}
function discounted(rewards,gamma){return sum(rewards.map((v,i)=>v*gamma**i))}
function qUpdate(q,r,next,alpha,gamma,done=false){let target=r+(done?0:gamma*next);return {target,updated:q+alpha*(target-q),error:target-q}}
function potential(s){return -(Math.abs(4-s%5)+Math.abs(4-Math.floor(s/5)))}
function train({episodes=200,seed=42,method="q",reward="normal",slip=0,randomise=false,alpha=.25,eps=.25,gamma=.95,maxSteps=80}={}){
let Q=Array.from({length:25},()=>[0,0,0,0]),random=rng(seed),history=[],steps=0;
for(let i=0;i<episodes;i++){let s=start,a=select(Q[s],eps,random),score=0,ok=false,real=0,episodeSlip=randomise?random()*.8:slip,t=0;
for(;t<maxSteps;t++){let e=step(s,a,episodeSlip,random),z=e.next,b=select(Q[z],eps,random),r=reward==="normal"?e.reward:reward==="sparse"?(e.done?10:0):(e.done?10:0)+2*(gamma*potential(z)-potential(s));let nv=method==="sarsa"?Q[z][b]:Math.max(...Q[z]);Q[s][a]=qUpdate(Q[s][a],r,nv,alpha,gamma,e.done).updated;score+=r;real+=e.reward;steps++;s=z;if(e.done){ok=true;t++;break}a=method==="sarsa"?b:select(Q[s],eps,random)}
history.push({success:ok?1:0,steps:t,reward:score,real})}
return {Q,history,steps,policy:Q.map(greedy)}
}
function evaluate(policy,{slip=0,episodes=100,seed=10000,maxSteps=80}={}){let random=rng(seed),history=[];for(let i=0;i<episodes;i++){let s=start,path=[s],blocks=0,ok=false,score=0,t=0;for(;t<maxSteps;t++){let e=step(s,policy[s],slip,random);blocks+=+e.blocked;score+=e.reward;s=e.next;path.push(s);if(e.done){ok=true;t++;break}}history.push({success:+ok,steps:t,blocks,score,path})}return {success:avg(history.map(e=>e.success)),steps:avg(history.map(e=>e.steps)),blocks:avg(history.map(e=>e.blocks)),score:avg(history.map(e=>e.score)),path:history[0].path}}
function rewardComparison(episodes,seed=42){let settings=["sparse","shaped"],runs=settings.map(reward=>train({episodes,seed,reward,eps:.3}));return runs.map((r,i)=>({name:settings[i],...r,eval:evaluate(r.policy,{episodes:50,seed:1000})}))}
function transfer(episodes,seed=42,slip=.45){let a=train({episodes,seed,slip:0}),b=train({episodes,seed,randomise:true});return [{name:"Fixed dry simulator",...a,eval:evaluate(a.policy,{slip,seed:1900})},{name:"Varied slippery simulator",...b,eval:evaluate(b.policy,{slip,seed:1900})}]}
function policyProb(logits){let m=Math.max(...logits),p=logits.map(x=>Math.exp(x-m)),z=sum(p);return p.map(x=>x/z)}
// One-state episodic actor–critic. Reward is observed only after choosing an action.
function actorBatch(state,n,alpha=.15,criticRate=.15){let s=state,probs=[.2,.5,.8];for(let i=0;i<n;i++){let p=policyProb(s.logits),u=s.random(),a=0;while(a<p.length-1&&(u-=p[a])>0)a++;let reward=+(s.random()<probs[a]),err=reward-s.value;s.value+=criticRate*err;s.logits=s.logits.map((v,j)=>v+alpha*err*((a===j?1:0)-p[j]));s.n++;s.rewards+=reward;s.count[a]++;s.last={a,reward,err};}return s}
function newActor(seed=42){return {logits:[0,0,0],value:0,n:0,rewards:0,count:[0,0,0],random:rng(seed),last:null}}
const api={avg,sum,clip,rng,step,greedy,discounted,qUpdate,train,evaluate,rewardComparison,transfer,policyProb,actorBatch,newActor,start,goal,walls,wet,arrows};
if(typeof module!=="undefined"&&module.exports)module.exports=api;if(typeof window!=="undefined")window.MLRobot=api;
})();