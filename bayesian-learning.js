(()=>{
"use strict";
const $=id=>document.getElementById(id),N=id=>Number($(id).value),V=id=>$(id).value, A=(n,f)=>Array.from({length:n},(_,i)=>f(i)), fmt=(x,n=3)=>Number.isFinite(x)?x.toFixed(n):"undefined",pct=x=>Number.isFinite(x)?(100*x).toFixed(1)+"%":"undefined",sum=a=>a.reduce((s,v)=>s+v,0),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const navy="#102a56",red="#d71920",gold="#b68a26",teal="#087d83",grey="#738397";
function rng(seed){let t=seed>>>0;return()=>{t=(Math.imul(1664525,t)+1013904223)>>>0;return t/4294967296}}
function normal(r){return Math.sqrt(-2*Math.log(Math.max(r(),1e-12)))*Math.cos(2*Math.PI*r())}
function text(x,y,s,anchor="start",color=navy){return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="12" fill="'+color+'">'+s+'</text>'}
function line(x1,y1,x2,y2,c=grey,dash=""){return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+c+'" fill="none" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>'}
function circle(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
function plot(id,curves,opts={}){
 const all=curves.flatMap(c=>c.data),x0=opts.x0??Math.min(...all.map(p=>p[0])),x1=opts.x1??Math.max(...all.map(p=>p[0])),y0=opts.y0??Math.min(0,...all.map(p=>p[1])),y1=opts.y1??Math.max(...all.map(p=>p[1]))*1.08;
 const x=v=>52+550*(v-x0)/(x1-x0||1),y=v=>232-192*(v-y0)/(y1-y0||1);
 let s='<defs><clipPath id="'+id+'-clip"><rect x="52" y="40" width="550" height="192"/></clipPath></defs>';
 for(let i=0;i<=4;i++){let t=x0+(x1-x0)*i/4,u=y0+(y1-y0)*i/4;s+=line(x(t),40,x(t),232,"#e3e8ef")+text(x(t),248,fmt(t,2),"middle")+line(52,y(u),602,y(u),"#e3e8ef")+text(45,y(u)+4,fmt(u,2),"end")}
 s+=line(52,40,52,232,navy)+line(52,232,602,232,navy);
 s+='<g clip-path="url(#'+id+'-clip)">';
 for(let band of opts.bands||[]){let p=band.upper.concat([...band.lower].reverse());s+='<polygon points="'+p.map(q=>x(q[0])+','+y(q[1])).join(" ")+'" fill="'+band.color+'" opacity="'+(band.opacity??.2)+'"/>'}
 for(let c of curves){if(c.type==="bar"){let w=Math.min(35,500/c.data.length);s+=c.data.map(p=>'<rect x="'+(x(p[0])-w/2)+'" y="'+y(p[1])+'" width="'+w+'" height="'+Math.max(0,y(0)-y(p[1]))+'" fill="'+c.color+'"/>').join("")}else if(c.type==="dots"){s+=c.data.map(p=>circle(x(p[0]),y(p[1]),3,c.color)).join("")}else{s+='<polyline points="'+c.data.map(p=>x(p[0])+','+y(p[1])).join(" ")+'" fill="none" stroke="'+c.color+'" stroke-width="2.4" '+(c.dash?'stroke-dasharray="5 4"':'')+'/>'}}
 s+='</g>'+text(327,272,opts.xlabel||"Value","middle");let pos=55;
 for(let c of curves.filter(c=>c.label)){s+=line(pos,15,pos+18,15,c.color,c.dash?"5 4":"")+text(pos+23,19,c.label);pos+=Math.max(100,c.label.length*7+32)}
 $(id).innerHTML=s;
}
function bind(ids,fn){let update=()=>{for(let id of ids){let v=$(id+"-v");if(v)v.textContent=$(id).value}fn()};for(let id of ids)$(id).addEventListener("input",update);update()}
function bayes(p,s,f,positive=true){let a=p*(positive?s:1-s),b=(1-p)*(positive?f:1-f);return a+b>0?a/(a+b):NaN}
function coin(){let p=N("bl-coin-p")/100,n=N("bl-coin-n"),r=rng(N("bl-seed")||42),k=0,vals=A(n,i=>{k+=+(r()<p);return [i+1,k/(i+1)]});plot("bl-coin",[{data:vals,color:navy,label:"Observed proportion"},{data:[[1,p],[n,p]],color:gold,label:"True bias",dash:true}],{x0:1,x1:n,y0:0,y1:1,xlabel:"Toss number"});$("bl-coin-out").textContent=k+" heads in "+n+" tosses; observed proportion "+pct(k/n)+", true bias "+pct(p)+"."}
function evidence(){let p=N("bx-prior")/100,s=N("bx-hit")/100,f=N("bx-false")/100;let branches=[[p*s,"Class + signal",red],[p*(1-s),"Class + no signal",gold],[(1-p)*f,"Other + signal",teal],[(1-p)*(1-f),"Other + no signal",grey]];let z=text(18,22,"Population: 1,000 expected observations");
 z+=line(65,140,215,75)+line(65,140,215,205)+circle(65,140,5,navy)+text(220,70,"Class "+pct(p))+text(220,200,"Other "+pct(1-p));
 branches.forEach(([v,label,c],i)=>{let yy=38+i*64,sy=i<2?75:205;z+=line(350,sy,425,yy,c)+circle(425,yy,4,c)+text(437,yy+4,label)+text(620,yy+22,fmt(1000*v,1),"end",c)});
 $("bl-tree").innerHTML=z;
 $("bl-tree-out").textContent="P(class | signal) = "+pct(bayes(p,s,f))+"; P(class | no signal) = "+pct(bayes(p,s,f,false))+". Counts are expected values, not sampled individuals.";
 let n=N("bl-repeat"),dup=V("bl-depend")==="duplicate",q=p,values=[[0,p]];for(let i=1;i<=n;i++){if(!dup||i===1)q=bayes(q,s,f);values.push([i,q])}
 // A conditionally independent repeat cannot be impossible after a possible first positive given at least one class.
 plot("bl-seq",[{data:values.filter(v=>Number.isFinite(v[1])),color:navy,label:"Posterior"}],{x0:0,x1:n,y0:0,y1:1,xlabel:"Positive clues seen"});
 $("bl-seq-out").textContent="After "+n+" clues: "+pct(q)+". "+(dup?"Exact duplicate: only the first clue is new information.":"Conditional independence is assumed; real correlated clues need a joint model.");
}
function betaDensity(a,b){let x=A(401,i=>i/400),logs=x.map(p=>{let q=clamp(p,1e-12,1-1e-12);return (a-1)*Math.log(q)+(b-1)*Math.log(1-q)}),m=Math.max(...logs),v=logs.map(l=>Math.exp(l-m)),z=(sum(v)-(v[0]+v.at(-1))/2)/400;return x.map((p,i)=>[p,v[i]/z])}
function quantile(d,q){let a=0;for(let i=1;i<d.length;i++){let dx=d[i][0]-d[i-1][0],w=dx*(d[i][1]+d[i-1][1])/2;if(a+w>=q)return d[i-1][0]+dx*(q-a)/(w||1);a+=w}return 1}
function betaLab(){let h=N("bl-heads"),t=N("bl-tails"),n=h+t,[a,b]=V("bl-prior").split(",").map(Number),aa=a+h,bb=b+t,post=betaDensity(aa,bb),curves=[{data:betaDensity(a,b),color:grey,label:"Prior"},{data:betaDensity(h+1,t+1),color:gold,label:"Scaled likelihood",dash:true},{data:post,color:navy,label:"Posterior"}];
 let mle=n?h/n:NaN,mode=aa===1&&bb===1?NaN:aa===1?0:bb===1?1:(aa-1)/(aa+bb-2),lo=quantile(post,.025),hi=quantile(post,.975),wilson="undefined (no observations)";
 if(n){let z=1.95996398454,c=(mle+z*z/(2*n))/(1+z*z/n),w=z*Math.sqrt(mle*(1-mle)/n+z*z/(4*n*n))/(1+z*z/n);wilson="["+fmt(Math.max(0,c-w))+", "+fmt(Math.min(1,c+w))+"]"}
 plot("bl-beta",curves,{x0:0,x1:1,y0:0,xlabel:"Unknown probability of heads"});
 $("bl-beta-out").textContent="MLE "+fmt(mle)+" · MAP "+(Number.isNaN(mode)?"not unique":fmt(mode))+" · posterior Beta("+aa+", "+bb+") · mean / next-head probability "+fmt(aa/(aa+bb))+".\n95% Wilson confidence interval "+wilson+"; approximate 95% equal-tailed credible interval ["+fmt(lo)+", "+fmt(hi)+"].";
}
function choose(n,k){let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v}
function distribution(){let p=N("bl-param")/100,k=V("bl-dist"),data,label,opts={y0:0};if(k==="normal"){let m=4*(p-.5);data=A(201,i=>{let x=-5+i*.05;return [x,Math.exp(-.5*(x-m)**2)/Math.sqrt(2*Math.PI)]});label="Gaussian mean "+fmt(m,1)+", SD 1";opts={...opts,x0:-5,x1:5};}else if(k==="beta"){let a=1+10*p,b=1+10*(1-p);data=betaDensity(a,b);label="Beta("+fmt(a,1)+", "+fmt(b,1)+")";opts={...opts,x0:0,x1:1};}else if(k==="poisson"){let l=.5+9.5*p;data=A(31,i=>{let v=Math.exp(-l);for(let j=1;j<=i;j++)v*=l/j;return [i,v]});label="Poisson rate "+fmt(l,2)+" (shown through count 30)";opts={...opts,x0:-.5,x1:30.5};}else{let n=k==="bernoulli"?1:10;data=A(n+1,i=>[i,choose(n,i)*p**i*(1-p)**(n-i)]);label=(k==="multi"?"Multinomial marginal: count of A":k==="bernoulli"?"Bernoulli":"Binomial (n=10)")+", p="+fmt(p,2);opts={...opts,x0:-.5,x1:n+.5}}
 plot("bl-dist-chart",[{data,color:navy,type:["normal","beta"].includes(k)?"line":"bar"}],{...opts,xlabel:["normal","beta"].includes(k)?"Continuous value (density)":"Count or outcome (probability mass)"});
 $("bl-dist-out").textContent=label+".";
}
function inv2(a,b,d){let z=a*d-b*b;return [d/z,-b/z,a/z]}
function regression(){let n=N("bl-reg-n"),tau=N("bl-reg-prior")/10,sigma=N("bl-reg-noise")/10,r=rng(42),pts=A(n,i=>{let x=-2+4*r();return [x,.4+1.1*x+sigma*normal(r)]}),s2=sigma*sigma,t2=tau*tau,S=inv2(n/s2+1/t2,sum(pts.map(p=>p[0]))/s2,sum(pts.map(p=>p[0]**2))/s2+1/t2),u=sum(pts.map(p=>p[1]))/s2,v=sum(pts.map(p=>p[0]*p[1]))/s2,m=[S[0]*u+S[1]*v,S[1]*u+S[2]*v];
 let g=A(121,i=>-3+i*.05),mean=g.map(x=>[x,m[0]+m[1]*x]),sd=g.map(x=>Math.sqrt(Math.max(0,S[0]+2*x*S[1]+x*x*S[2]))),band=(pred,color,opacity)=>({upper:mean.map(([x,y],i)=>[x,y+1.96*Math.sqrt(sd[i]**2+(pred?s2:0))]),lower:mean.map(([x,y],i)=>[x,y-1.96*Math.sqrt(sd[i]**2+(pred?s2:0))]),color,opacity}),bands=[band(true,teal,.15),band(false,navy,.24)];
 let all=pts.concat(bands[0].upper,bands[0].lower);plot("bl-reg",[{data:mean,color:navy,label:"Posterior mean"},{data:pts,color:gold,type:"dots",label:"Data"}],{x0:-3,x1:3,y0:Math.min(...all.map(p=>p[1]))-.1,y1:Math.max(...all.map(p=>p[1]))+.1,bands,xlabel:"Input x"});
 $("bl-reg-out").textContent="Posterior intercept "+fmt(m[0])+", slope "+fmt(m[1])+"; slope SD "+fmt(Math.sqrt(S[2]))+". Pale band: pointwise 95% predictive interval; inner band: pointwise 95% credible interval for mean response.";
}
function spam(){let counts=["offer","meeting","prize","report"].map(k=>N("bl-"+k)),p=N("bl-spam")/100,a=N("bl-smooth")/10,classes=[[6,0,7,0],[0,6,0,7]],scores=classes.map((c,i)=>Math.log(i?1-p:p)+sum(c.map((v,j)=>counts[j]===0?0:counts[j]*Math.log((v+a)/(13+4*a))))),m=Math.max(...scores),q=Number.isFinite(m)?Math.exp(scores[0]-m)/sum(scores.map(v=>Math.exp(v-m))):NaN;$("bl-spam-out").textContent="Message: "+counts.join(" / ")+" · P(spam | words) = "+pct(q)+". "+(Number.isFinite(q)?(q>=.5?"Spam":"Genuine")+" at a 0.5 threshold.":"Both classes assign zero likelihood: increase smoothing or change the model.") }
function ellipse(){let kind=V("bl-ellipse"),means=[[-1,-.5],[1,.5]],cov=kind==="nb"?[[.9,0,.35],[.5,0,1.1]]:kind==="lda"?[[.7,.28,.8],[.7,.28,.8]]:[[.9,.45,.35],[.5,-.35,1.1]],sx=x=>320+75*x,sy=y=>140-45*y,score=(p,i)=>{let [a,b,d]=cov[i],z=inv2(a,b,d),x=p[0]-means[i][0],y=p[1]-means[i][1];return -.5*(Math.log(a*d-b*b)+z[0]*x*x+2*z[1]*x*y+z[2]*y*y)};
 let s="";for(let i=0;i<64;i++)for(let j=0;j<28;j++){let x=(i*10+5-320)/75,y=(140-j*10-5)/45;s+='<rect x="'+i*10+'" y="'+j*10+'" width="10" height="10" fill="'+(score([x,y],0)>score([x,y],1)?"#dce8f3":"#f7e5df")+'"/>'}
 for(let i=0;i<2;i++){let [a,b,d]=cov[i],l=Math.sqrt(a),m=b/l,n=Math.sqrt(d-m*m),p=A(101,k=>{let t=k*2*Math.PI/100;return [sx(means[i][0]+2*l*Math.cos(t)),sy(means[i][1]+2*(m*Math.cos(t)+n*Math.sin(t)))]});s+='<polyline points="'+p.map(q=>q.join(",")).join(" ")+'" fill="none" stroke="'+(i?red:navy)+'" stroke-width="3"/>'+circle(sx(means[i][0]),sy(means[i][1]),5,i?red:navy)}
 $("bl-ellipse-chart").innerHTML=s+text(12,18,"Blue and red: class means and 2-SD ellipses");
}
function hmm(){let p=N("bl-persist")/100,obs=V("bl-observations").split("").map(Number),A0=[[p,1-p],[1-p,p]],E=[[.85,.15],[.2,.8]],f=[.5,.5],values=[],lp=[Math.log(.5),Math.log(.5)],back=[];
 obs.forEach((o,i)=>{if(i){f=[f[0]*p+f[1]*(1-p),f[0]*(1-p)+f[1]*p];let z=[0,1].map(k=>[lp[0]+Math.log(A0[0][k]),lp[1]+Math.log(A0[1][k])]);back.push(z.map(v=>+(v[1]>v[0])));lp=z.map((v,k)=>Math.max(...v)+Math.log(E[k][o]))}else lp=lp.map((v,k)=>v+Math.log(E[k][o]));f=f.map((v,k)=>v*E[k][o]);let z=sum(f);f=f.map(v=>v/z);values.push([i+1,f[1]])});
 let path=[+(lp[1]>lp[0])];for(let i=back.length-1;i>=0;i--)path.unshift(back[i][path[0]]);
 plot("bl-hmm",[{data:values,color:navy,label:"Filtered rain probability"}],{x0:1,x1:obs.length,y0:0,y1:1,xlabel:"Day"});
 $("bl-hmm-out").textContent="Observed umbrellas: "+obs.join(" ")+" · Viterbi path: "+path.map(v=>v?"rain":"dry").join(" → ")+".";
}
function solve(A,b){let n=b.length,M=A.map((row,i)=>row.concat(b[i]));for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(M[i][k])>Math.abs(M[p][k]))p=i;[M[k],M[p]]=[M[p],M[k]];let d=M[k][k];for(let j=k;j<=n;j++)M[k][j]/=d;for(let i=0;i<n;i++)if(i!==k){let q=M[i][k];for(let j=k;j<=n;j++)M[i][j]-=q*M[k][j]}}return M.map(r=>r[n])}
function gp(){let l=N("bl-gp-length")/10,s=N("bl-gp-noise")/10,X=[-2,-.7,.6,2],Y=[-.8,.1,.8,.2],k=(a,b)=>Math.exp(-.5*((a-b)/l)**2),K=X.map((a,i)=>X.map((b,j)=>k(a,b)+(i===j?s*s:0))),a=solve(K,Y),g=A(151,i=>-3+i*.04),m=[],u=[],d=[];for(let x of g){let q=X.map(v=>k(x,v)),v=solve(K,q),mean=sum(q.map((z,i)=>z*a[i])),sd=Math.sqrt(Math.max(0,1-sum(q.map((z,i)=>z*v[i]))));m.push([x,mean]);u.push([x,mean+1.96*sd]);d.push([x,mean-1.96*sd])}let pts=X.map((x,i)=>[x,Y[i]]);plot("bl-gp",[{data:m,color:navy,label:"Posterior mean"},{data:pts,color:gold,type:"dots",label:"Data"}],{x0:-3,x1:3,y0:Math.min(...d.map(p=>p[1]))-.1,y1:Math.max(...u.map(p=>p[1]))+.1,bands:[{upper:u,lower:d,color:teal,opacity:.2}],xlabel:"Input x"});$("bl-gp-out").textContent="Length scale "+fmt(l,1)+", observation noise SD "+fmt(s,1)+". Band: conditional pointwise 95% interval for latent function."}
function init(){bind(["bl-coin-p","bl-coin-n","bl-seed"],coin);bind(["bx-prior","bx-hit","bx-false","bl-repeat","bl-depend"],evidence);bind(["bl-heads","bl-tails","bl-prior"],betaLab);bind(["bl-dist","bl-param"],distribution);bind(["bl-reg-n","bl-reg-prior","bl-reg-noise"],regression);bind(["bl-offer","bl-meeting","bl-prize","bl-report","bl-spam","bl-smooth"],spam);bind(["bl-ellipse"],ellipse);bind(["bl-persist","bl-observations"],hmm);bind(["bl-gp-length","bl-gp-noise"],gp)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();