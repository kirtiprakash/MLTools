"use strict";
(() => {
 const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
 const val=id=>Number($(id).value), set=(id,s)=>$(id).textContent=s;
 const {pca,dot,mean,sum,leaves,trail}=Reduction;
 const ink="#102746",muted="#50677b",teal="#087f72",pale="#dcebe9",blue="#295c98",gold="#df8217",orange="#ab4b12";
 const rad=Math.PI/180,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pct=x=>(100*x).toFixed(1)+"%";
 const degrees=v=>Math.atan2(v[1],v[0])/rad;
 const axis=a=>((a+270)%180)-90;
 const dir=a=>[Math.cos(rad*a),Math.sin(rad*a)];
 const add=([x,y],[u,v],s=1)=>[x+s*u,y+s*v];
 const line=([x,y],[u,v],c=ink,w=1.5,d="")=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+d+'"/>';
 const circ=([x,y],r,c,edge="none",w=1.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
 const label=([x,y],s,c=muted,size=16,anchor="middle",bold=false)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="'+anchor+'" dominant-baseline="middle" font-weight="'+(bold?700:400)+'">'+s+'</text>';
 const path=(a,c,w=2,fill="none")=>'<polyline points="'+a.map(p=>p.join(",")).join(" ")+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 function arrow(a,b,c,w=3,r=12){
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),v=[Math.cos(angle),Math.sin(angle)],u=[-v[1],v[0]];
   const h=add(b,v,-r);
   return line(a,h,c,w)+path([add(h,u,r*.45),b,add(h,u,-r*.45),add(h,u,r*.45)],c,1,c);
 }
 function bind(id,fn){
   const svg=$(id);
   const run=e=>{
     const rect=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;
     fn([(e.clientX-rect.left)*vb.width/rect.width,(e.clientY-rect.top)*vb.height/rect.height],e.type);
   };
   svg.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;svg.setPointerCapture(e.pointerId);run(e);};
   svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))run(e);};
 }
 function nearest(a,p){
   const d=a.map(([x,y])=>Math.hypot(x-p[0],y-p[1]));
   return d.indexOf(Math.min(...d));
 }
 function press(key,value){
   all("[data-"+key+"]").forEach(b=>b.setAttribute("aria-pressed",String(value)===b.dataset[key]));
 }
 function bars(id,model){
   $(id).innerHTML=model.axes.map(({value},i)=>{
     const t=value/model.total;
     return '<div class="bar"><span>PC'+(i+1)+'</span><em><i style="width:'+pct(t)+';background:'+ [teal,blue,gold][i]+'"></i></em><b>'+pct(t)+'</b></div>';
   }).join("");
 }
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let frame=0;
 function stop(){cancelAnimationFrame(frame);frame=0;}
 function animate(id,to,draw,ms){
   stop();
   const from=val(id),began=performance.now();
   function tick(now){
     const u=reduced.matches?1:clamp((now-began)/ms,0,1);
     $(id).value=from+(to-from)*u*u*(3-2*u);
     frame=u<1?requestAnimationFrame(tick):0;
     draw();
   }
   frame=requestAnimationFrame(tick);
 }
 const base=pca(leaves),best=degrees(base.axes[0].v);
 const middle=[345,157],scale=44;
 const loc=([x,y])=>[middle[0]+scale*x,middle[1]-scale*y];
 const positions=base.z.map(loc),mX=mean(leaves.map(r=>r[0])),mY=mean(leaves.map(r=>r[1]));
 const toPoint=(v,s)=>loc([v[0]*s,v[1]*s]);
 $("leaf").innerHTML=leaves.map((_,i)=>'<option value="'+i+'">Leaf '+(i+1)+'</option>').join("");
 $("leaf").value=8;
 const twig=(p,selected)=>{
   const c=selected?"#fabb4d":"#128a79",stroke=selected?"#9f5109":"#03594f";
   return '<g transform="translate('+p.join(" ")+') rotate(-35) scale('+(selected?1.25:1)+')"><path d="M-12 0 Q-1 -14 12 0 Q0 14 -12 0Z" fill="'+c+'" stroke="'+stroke+'" stroke-width="1.5"/>'+line([-13,0],[6,0],"#ffffffcc",1.4)+'</g>';
 };
 // An orthogonal projection onto a line through the sample mean.
 function project(){
   const angle=val("angle"),v=dir(angle),i=val("leaf"),s=base.z.map(p=>dot(p,v));
   const kept=sum(s.map(x=>x*x))/(leaves.length-1)/base.total;
   let art='<defs><clipPath id="plot-clip"><rect x="57" y="6" width="610" height="299" rx="6"/></clipPath></defs>';
   for(let x=2;x<=14;x+=2){
     const xx=loc([x-mX,0])[0];if(xx>660)continue;
     art+=line([xx,8],[xx,304],"#e6edf0",1)+label([xx,321],x,muted,15);
   }
   for(let y=1;y<=7;y++){
     const yy=loc([0,y-mY])[1];art+=line([57,yy],[665,yy],"#e6edf0",1)+label([44,yy],y,muted,15,"end");
   }
   art+=line([57,8],[57,304],"#93acb6")+line([57,304],[666,304],"#93acb6");
   art+=label([356,343],"Length (cm)",ink,16,"middle",true)+'<g transform="translate(14 157) rotate(-90)">'+label([0,0],"Width (cm)",ink,16,"middle",true)+'</g>';
   art+='<g clip-path="url(#plot-clip)">';
   art+=line(toPoint(v,-11),toPoint(v,11),"#daebfc",16)+line(toPoint(v,-11),toPoint(v,11),blue,2.8);
   for(let j=-30;j<=30;j++){
     const xy=toPoint(v,j/4),orth=[v[1],v[0]];
     art+=line(add(xy,orth,-5),add(xy,orth,j%4?0:5),blue,1);
   }
   for(const j of [...positions.keys()].filter(j=>j!==i).concat(i)){
     const q=toPoint(v,s[j]);art+=line(positions[j],q,j===i?orange:"#78949f",j===i?2.8:1.4,"4 5");
     art+=circ(q,j===i?6:4.1,j===i?"#ffc464":"white",j===i?orange:blue,2);
   }
   art+=circ(middle,4,ink,"#fff");
   positions.forEach((p,j)=>{if(i!==j)art+=twig(p,false);});art+=twig(positions[i],true);
   const knob=toPoint(v,Math.min(5.2,2.93/Math.abs(v[1])));
   art+=circ(knob,13,blue,"white",2)+label([knob[0],knob[1]+1],"↻","white",19,"middle",true)+'</g>';
   art+=line([8,361],[670,361],"#dce5e9",1)+label([10,382],"Shadows on one ruler",ink,17,"start",true);
   art+=label([666,382],"Score from the centre",muted,15,"end");
   art+=line([40,409],[640,409],blue,2);
   for(const t of [-4,-2,0,2,4]){
     art+=line([340+t*73,403],[340+t*73,415],blue,1.3)+label([340+t*73,429],t>0?"+"+t:t,muted,14);
   }
   s.forEach((x,j)=>{if(i!==j)art+=circ([340+x*73,409],5.3,teal,"white",1.2);});
   art+=circ([340+s[i]*73,409],7.3,"#ffb546",orange,2);
   $("leaf-chart").innerHTML=art;
   set("retained",pct(kept));set("angle-out",Number(angle.toFixed(1))+"°");
   $("gauge").innerHTML=circ([40,40],31,"none","#e5edf0",9)+'<circle cx="40" cy="40" r="31" fill="none" stroke="'+teal+'" stroke-width="9" transform="rotate(-90 40 40)" stroke-dasharray="'+kept*62*Math.PI+' 200" stroke-linecap="round"/>'+label([40,41],"2 → 1",ink,16,"middle",true);
   $("leaf-score").innerHTML=leaves[i][0].toFixed(1)+" cm long × "+leaves[i][1].toFixed(1)+" cm wide<br>One number on this ruler &nbsp; <b>"+s[i].toFixed(2)+"</b>";
   set("p-note",Math.abs(angle-best)<.06?"This is PC1, the direction PCA chooses. The shadows spread out most here. Try the width-only view to see what changes.":kept>.9695?"You reached 97% after rounding. Use PCA to see the best angle.":kept>.8?"The shadows are spreading out. Can you keep a little more variation?":"Some shadows land close together. Try turning the ruler towards the line of leaves.");
 }
 let movingLeaf=false;
 bind("leaf-chart",([x,y],type)=>{
   stop();
   if(type==="pointerdown"){
     const i=nearest(positions,[x,y]);
     movingLeaf=Math.hypot(positions[i][0]-x,positions[i][1]-y)<16||y>358;
     if(movingLeaf){
       if(y>358){const v=dir(val("angle"));$("leaf").value=nearest(base.z.map(p=>[340+73*dot(p,v),409]),[x,y]);}
       else $("leaf").value=i;
       project();return;
     }
   }
   if(movingLeaf)return;
   $("angle").value=axis(degrees([x-middle[0],middle[1]-y]));project();
 });
 $("angle").oninput=()=>{stop();project();};$("leaf").onchange=project;
 $("best").onclick=()=>animate("angle",best,project,650);
 $("length").onclick=()=>animate("angle",0,project,400);
 $("width").onclick=()=>animate("angle",90,project,400);
 $("p-reset").onclick=()=>{stop();$("angle").value=-18;$("leaf").value=8;project();};
 $("hero-art").innerHTML=line([6,91],[232,13],"#86d6c6",2)+base.z.map(([x,y],i)=>{
   const p=[119+30*x,51-15*y+(i%2?12:-15)],v=[.9453,-.3263],q=add([119,52],v,dot([p[0]-119,p[1]-52],v));
   return line(p,q,"#8cb7cd",1,"2 3")+circ(q,2.2,"#bce6db")+circ(p,4.1,i===8?"#ffd076":"#76cdbf");
 }).join("");

 const data={leaf:base,down:pca(leaves.map(([x,y])=>[x,8-y])),round:pca(Array.from({length:20},(_,i)=>dir(i*18).map(x=>x*2.8)))};
 let choice=null;
 function directions(){
   const pattern=$("pattern").value,r=data[pattern],ang=choice===null?val("arrow"):axis(degrees(r.axes[choice].v));
   const v=dir(ang),w=r.cov.map(a=>dot(a,v)),dev=Math.abs(axis(degrees(w)-ang));
   const O=[320,192],map=([x,y])=>[O[0]+60*x,O[1]-60*y];
   let html="";
   for(const a of r.axes){
     const d=[a.v[0],-a.v[1]];
     if(pattern!=="round"){
       html+=line(add(O,d,-191),add(O,d,191),"#89aaa7",2,"5 6");
     }
   }
   r.z.forEach(p=>html+=circ(map(p),7.7,"#b6e3d7","#5ba899",1.5));
   const vec=dir(degrees(w));
   html+=arrow(O,add(O,[v[0],-v[1]],159),blue,7,17);
   html+=arrow(O,add(O,[vec[0],-vec[1]],120),gold,4.6,15)+circ(O,5,ink);
   $("eigen-chart").innerHTML=html;
   set("arrow-out",Number(ang.toFixed(1))+"°");set("turn",dev.toFixed(1)+"°");
   press("pc",choice);bars("eigen-bars",r);
   set("d-note",pattern==="round"?"Every angle keeps 50% of the variation. Try rotating the arrow and watch the turn stay at zero.":dev<.05?"The arrows line up. You found an eigenvector. Compare the percentages for PC1 and PC2.":"The arrow changed direction. Try PC1, then PC2. Do both arrows stay on the same line?");
 }
 $("arrow").oninput=()=>{choice=null;directions();};
 $("pattern").onchange=()=>{choice=null;$("arrow").value=-12;directions();};
 all("[data-pc]").forEach(b=>b.onclick=()=>{choice=+b.dataset.pc;$("arrow").value=axis(degrees(data[$("pattern").value].axes[choice].v));directions();});
 bind("eigen-chart",([x,y])=>{choice=null;$("arrow").value=axis(degrees([x-320,192-y]));directions();});
 $("d-reset").onclick=()=>{$("pattern").value="leaf";$("pattern").onchange();};

 // Coordinates expressed in the principal axes. Rotation affects the camera only.
 const space=pca(Reduction.cloud),highlight=space.scores.findIndex(p=>p[2]>.72);
 let origin;
 function plane(){
   const a=val("rotation")*rad,co=Math.cos(a),si=Math.sin(a),u=val("flatten")/100;
   const P=(x,y,z=0)=>[250+51*(co*x-si*y),174+22*(si*x+co*y)-47*z];
   const dot3=(p,i)=>circ(p,i===highlight?8.3:5.4,i===highlight?"#ffba4e":teal,i===highlight?orange:"white",1.5);
   let html="",flat="";
   const order=space.scores.map((p,i)=>({p,i})).sort((a,b)=>P(...a.p.slice(0,2))[1]-P(...b.p.slice(0,2))[1]);
   const points=upper=>order.filter(({p})=>(p[2]>=0)===upper).map(({p:[x,y,z],i})=>line(P(x,y),P(x,y,z*(1-u)),i===highlight?orange:"#7396a0",1.8,"4 4")+dot3(P(x,y,z*(1-u)),i)).join("");
   html+=points(false);
   html+=path([P(-4,-1.75),P(-4,1.75),P(4,1.75),P(4,-1.75),P(-4,-1.75)],"#8bb6b5",1.4,"#a4dacf65");
   for(let j=-4;j<=4;j++)html+=line(P(j,-1.75),P(j,1.75),"#95bdb9",.8);
   for(let j=-3;j<=3;j++)html+=line(P(-4,j*.5),P(4,j*.5),"#95bdb9",.8);
   html+=arrow(P(-4,0),P(4.18,0),blue,2)+arrow(P(0,-1.75),P(0,2.1),teal,2);
   html+=arrow(P(0,0,-1.35),P(0,0,2.71),ink,1.6,10);
   html+=label(P(0,0,3.1),"PC3",ink,16,"middle",true);
   html+=label(P(4.45,0),"PC1",blue,16,"middle",true)+label(P(0,2.52),"PC2",teal,16,"middle",true);
   html+=points(true);
   const grid=(x,y)=>[250+54*x,168-54*y];
   for(let j=-4;j<=4;j++)flat+=line(grid(j,-2.4),grid(j,2.4),"#dce7e8");
   for(let j=-2;j<=2;j++)flat+=line(grid(-4,j),grid(4,j),"#dce7e8");
   flat+=arrow(grid(-4,0),grid(4.15,0),blue,2)+arrow(grid(0,-2.42),grid(0,2.52),teal,2);
   flat+=label([458,191],"PC1",blue,16,"middle",true)+label([250,18],"PC2",teal,16,"middle",true);
   space.scores.forEach(([x,y],i)=>flat+=dot3(grid(x,y),i));
   $("cloud").innerHTML=html;$("flat").innerHTML=flat;
   set("rotation-out",val("rotation")+"°");set("flatten-out",val("flatten")+"%");
   set("play",frame?"Pause":u===1?"↻ Replay flattening":"Flatten the cloud →");
   bars("cloud-bars",space);
   set("space-note","The flat map keeps "+pct(1-space.axes[2].value/space.total)+" of the original variation. "+(u===1?"All dots are now on the sheet. Their PC3 heights have gone.":"The gold parcel is "+(space.scores[highlight][2]*(1-u)).toFixed(2)+" units above the sheet in the 3D view."));
 }
 $("rotation").oninput=plane;
 $("flatten").oninput=()=>{stop();plane();};
 bind("cloud",([x],type)=>{if(type==="pointerdown")origin=val("rotation")-x*.55;$("rotation").value=((origin+.55*x+540)%360)-180;plane();});
 $("play").onclick=()=>{
   if(frame){stop();plane();return;}
   if(val("flatten")===100)$("flatten").value=0;
   animate("flatten",100,plane,2000*(1-val("flatten")/100));
 };
 $("space-reset").onclick=()=>{stop();$("rotation").value=22;$("flatten").value=0;plane();};

 // Synthetic monochrome image data, drawn locally. No camera, uploads or libraries.
 function face(index){
   const canvas=document.createElement("canvas");canvas.width=canvas.height=48;
   const g=canvas.getContext("2d"),i=index%6,j=Math.floor(index/6);
   g.fillStyle="#fff";g.fillRect(0,0,48,48);g.strokeStyle=g.fillStyle="#000";
   g.lineWidth=1.9;g.lineCap="round";
   const oval=(x,y,w,h,fill=false)=>{
     g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);if(fill)g.fill();else g.stroke();
   };
   oval(24,24,17.6+(j%3)*1.35,20.5);
   for(const sign of [-1,1]){
     const at=24+sign*(7+(j%3)*.8);
     const height=1.4+((j+i)%3)*.89;
     oval(at,20,1.55,height,true);
     const tilt=(j-2.5)*.63;
     g.beginPath();g.moveTo(at-3*sign,13.3+tilt);g.lineTo(at+3*sign,13.3-tilt);g.stroke();
   }
   if(i===5)oval(24,32.8,3.5,4.6);
   else{
     g.beginPath();g.moveTo(15.5,32.5+(i-2)*.85);
     g.quadraticCurveTo(24,32.5+(2-i)*4.8,32.5,32.5+(i-2)*.85);g.stroke();
   }
   const rgba=g.getImageData(0,0,48,48).data;
   return Array.from({length:48*48},(_,p)=>1-rgba[4*p]/255);
 }
 function paint(id,pixels){
   const g=$(id).getContext("2d"),image=g.createImageData(48,48);
   pixels.forEach((x,i)=>{
     const v=clamp(x,0,1);
     image.data[4*i]=238-222*v;image.data[4*i+1]=246-201*v;
     image.data[4*i+2]=246-177*v;image.data[4*i+3]=255;
   });
   g.putImageData(image,0,0);
 }
 let faces,model,curve;
 function portraits(){
   if(!model){
     faces=Array.from({length:36},(_,i)=>face(i));
     model=Reduction.imagePCA(faces);
     let t=0;curve=[0,...model.axes.map(a=>(t+=Math.max(0,a.value))/model.total)];
     $("portrait").innerHTML=faces.map((_,i)=>'<option value="'+i+'">'+["Big smile","Small smile","Straight mouth","Slight frown","Deep frown","Surprised"][i%6]+" · "+(i+1)+'</option>').join("");
     $("portrait").value=12;
   }
   const i=val("portrait"),k=val("amount"),result=model.rebuild(i,k);
   const error=mean(result.map((x,j)=>Math.abs(x-faces[i][j])));
   paint("target",faces[i]);paint("average",model.avg);paint("rebuilt",result);
   set("face-cap",k+" component"+(k===1?"":"s"));set("amount-out",k+" / 35");press("num",k);
   set("percent",pct(curve[k]));set("face-error",pct(error));
   set("face-note",k===0?"No personal details remain. Switch faces and watch the reconstruction stay the same.":k===35?"All 35 components reproduce this example. Try keeping only enough to recognise the expression.":"Try adding a few more patterns. Can you tell whether the eyebrows or mouth change first? A lower error means the rebuilt pixels are closer to the original ones.");
   const at=(x,y)=>[58+14.8*x,148-134*y];
   let art="";
   for(let j of [0,.25,.5,.75,1]){
     art+=line(at(0,j),at(35,j),"#dce6ed")+label([48,at(0,j)[1]],Math.round(100*j)+"%",muted,14,"end");
   }
   for(let j of [0,5,10,15,20,25,30,35])art+=label([at(j,0)[0],169],j,muted,15);
   const coords=curve.map((y,x)=>at(x,y));
   art+=path([at(0,0),...coords,at(35,0)],"none",0,"#ddf2ec")+path(coords,teal,3);
   art+=line(at(k,0),at(k,curve[k]),orange,2,"4 4")+circ(coords[k],6.2,"#ffb74a",orange,1.8);
   $("curve").innerHTML=art;
 }
 $("amount").oninput=portraits;$("portrait").onchange=portraits;
 all("[data-num]").forEach(b=>b.onclick=()=>{$("amount").value=b.dataset.num;portraits();});
 $("ninety").onclick=()=>{$("amount").value=curve.findIndex(x=>x>=.9);portraits();};
 $("face-reset").onclick=()=>{$("portrait").value=12;$("amount").value=3;portraits();};

 const trackPoints=trail.map(([x,y])=>[300+120*x,135-120*y]);
 const straight=pca(trail).scores.map(r=>r[0]),cache={};
 const colour=i=>"hsl("+(220-i*5.7)+",65%,39%)";
 function walk(){
   const k=val("neighbours"),selected=val("stop")-1;
   const model=cache[k]??(cache[k]=Reduction.isomap(trail,k));
   const shortcuts=model.edges.filter(([i,j])=>Math.abs(i-j)>17).length;
   let html=circ([300,135],104,"#e2f2f7");
   html+=label([300,134],"Lake","#50859e",18,"middle",true);
   for(const [i,j] of model.edges){
     const crossing=Math.abs(i-j)>17;
     html+=line(trackPoints[i],trackPoints[j],crossing?"#c33340":"#8eafb6",crossing?2.3:1.5,crossing?"4 4":"");
   }
   const dots=pts=>pts.map((p,i)=>circ(p,5.9,colour(i),"white",1.1)).join("")+
     circ(pts[selected],9.7,"none",ink,2.4)+circ(pts[selected],5.6,colour(selected),"white");
   html+=dots(trackPoints);
   html+=label(add(trackPoints[0],[-23,2]),"A",ink,18,"middle",true)+label(add(trackPoints[34],[-23,-2]),"B",ink,18,"middle",true);
   html+=label([456,92],"Stop "+(selected+1),ink,18,"start",true)+label([456,122],shortcuts?"Shortcut":"Local links",shortcuts?"#ab2634":teal,16,"start",true);
   if(shortcuts)html+=label([456,147],"across the gap","#ab2634",15,"start");
   for(const [name,vals,y] of [["PCA",straight,318],["Isomap",model.scores,394]]){
     const lo=Math.min(...vals),hi=Math.max(...vals);
     const pts=vals.map(v=>[37+555*(v-lo)/(hi-lo),y]);
     html+=label([28,y-25],name,ink,17,"start",true)+line([37,y],[592,y],"#cbdce0",2)+dots(pts);
     for(const i of [0,34])html+=label([pts[i][0],y+21],i===0?"A":"B",ink,15,"middle",true);
   }
   $("path-chart").innerHTML=html;press("k",k);
   set("stop-out",(selected+1)+" of 35");set("n-out",k);
   set("distance",model.graph[0][34].toFixed(2)+" units");
   set("path-note",shortcuts?"Red links jump the gap. The walk from A to B suddenly looks short. Switch back to two neighbours to recover the order.":"Follow the colours on the Isomap row. They run from A to B in order. Try eight neighbours and watch for a shortcut.");
 }
 $("stop").oninput=$("neighbours").oninput=walk;
 all("[data-k]").forEach(b=>b.onclick=()=>{$("neighbours").value=b.dataset.k;walk();});
 $("path-reset").onclick=()=>{$("stop").value=4;$("neighbours").value=2;walk();};
 bind("path-chart",(p,type)=>{
   if(type!=="pointerdown")return;
   let pts=trackPoints;
   if(p[1]>275){
     const v=p[1]>356?cache[val("neighbours")].scores:straight;
     const lo=Math.min(...v),hi=Math.max(...v);
     pts=v.map(x=>[37+555*(x-lo)/(hi-lo),0]);
   }
   $("stop").value=nearest(pts,p)+1;walk();
 });

 const quiz=[
  ["A leaf has a length and a width. What does projecting it onto one ruler give you?",["The name of its species","One position on the ruler","A copy of both original measurements"],1,"The position is a single score. The distance away from the ruler is lost.","projection"],
  ["Which ruler does PCA choose first?",["The one where the shadows spread out most around their average","The one with the most dots touching its centre","The one closest to horizontal"],0,"PC1 keeps the most variation. It can point in any direction.","projection"],
  ["After the data stretch, an arrow gets longer but stays on the same line. What have you found?",["A missing measurement","A mistaken prediction","An eigenvector"],2,"An eigenvector stays on the same line. Its eigenvalue describes the scaling.","directions"],
  ["A 3D cloud becomes a flat map on PC1 and PC2. What disappears?",["The positions on the sheet","How far above or below the sheet each dot sits","The number of parcels"],1,"Each parcel keeps its map position. Its signed height along PC3 is lost.","plane"],
  ["What do you get if you rebuild a drawing with zero components?",["The average face","A perfect copy","A random drawing"],0,"The reconstruction begins at the average. Each extra score adds detail.","faces"],
  ["What can go wrong when Isomap connects too many nearby stops?",["Every stop must disappear","The trail must become longer","It can add a shortcut across the gap"],2,"Nearby stops on the map can be far apart along the trail. A shortcut changes the route distances.","isomap"]
 ];
 let question=0,score=0;
 function ask(){
   $("advance").hidden=true;$("answers").replaceChildren();$("feedback").replaceChildren();
   set("score",score+" correct");
   if(question===quiz.length){
     set("number","Complete");set("question","You scored "+score+" out of "+quiz.length+".");
     set("feedback","Try explaining why two different leaves can have the same shadow. Then show a classmate an angle that separates them.");return;
   }
   const [title,options,key,why,target]=quiz[question];
   set("number","Question "+(question+1)+" of "+quiz.length);set("question",title);
   options.forEach((opt,i)=>{
     const btn=document.createElement("button");btn.textContent="ABC"[i]+"   ·   "+opt;
     btn.onclick=()=>{
       if(!$("advance").hidden)return;
       if(i===key)score++;else btn.className="wrong";
       all("#answers button").forEach((b,j)=>{b.disabled=true;if(j===key)b.className="right";});
       set("feedback",(i===key?"Correct. ":"The answer is "+"ABC"[key]+". ")+why+" ");
       const back=document.createElement("a");back.href="#"+target;back.textContent="Revisit the experiment";$("feedback").append(back);
       set("score",score+" correct");$("advance").hidden=false;set("advance",question===5?"See my result →":"Next question →");
     };
     $("answers").append(btn);
   });
 }
 $("advance").onclick=()=>{question++;ask();$("question").focus();};
 $("restart").onclick=()=>{question=score=0;ask();$("question").focus();};
 const draw={projection:project,directions,plane,faces:portraits,isomap:walk,check:()=>{}};
 function show(clicked){
   stop();
   const hash=location.hash.slice(1);
   if(clicked&&hash==="lab"){$("lab").focus();return;}
   if(clicked&&hash&&!Object.hasOwn(draw,hash)&&document.getElementById(hash))return;
   const id=Object.hasOwn(draw,hash)?hash:"projection";
   all("main section").forEach(s=>s.hidden=s.id!==id);
   all("#tabs a").forEach(a=>{
     if(a.hash==="#"+id)a.setAttribute("aria-current","page");
     else a.removeAttribute("aria-current");
   });
   draw[id]();
   if(clicked){
     $(id).querySelector("h2").focus({preventScroll:true});
     document.querySelector("nav").scrollIntoView({block:"start"});
   }
 }
 window.addEventListener("hashchange",()=>show(true));
 ask();show(false);
})();
