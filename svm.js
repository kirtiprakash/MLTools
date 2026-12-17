"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const list = selector => Array.from(document.querySelectorAll(selector));
  const num = id => Number($(id).value);
  const ink="#173849", green="#076b5e", grey="#526970";
  const half=Math.PI/2, tau=Math.PI*2, clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const power=id=>Number((10**(num(id)/10)).toPrecision(2));
  const pressed=(selector,key,value)=>list(selector).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset[key])===String(value)));
  const values = entries=>Object.entries(entries).forEach(([id,v])=>$(id).value=v);
  const print = entries=>Object.entries(entries).forEach(([id,v])=>$(id).textContent=v);
  function surface(id,w,h) {
    const canvas=$(id), dpr=Math.min(3,devicePixelRatio||1);
    const width=Math.max(1,Math.round(canvas.getBoundingClientRect().width*dpr));
    const height=Math.round(width*h/w);
    if(canvas.width!==width || canvas.height!==height) { canvas.width=width;canvas.height=height; }
    const ctx=canvas.getContext("2d");
    ctx.setTransform(width/w,0,0,height/h,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.lineCap="round";ctx.lineJoin="round";
    return ctx;
  }
  function line(g,x,y,xx,yy,color=ink,width=1.4,dash=[]) {
    g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);
    g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.setLineDash([]);
  }
  function label(g,text,x,y,size=15,col=grey,align="center",bold=false) {
    g.font=(bold?"bold ":"")+size+"px Arial, sans-serif";
    g.textAlign=align;g.textBaseline="middle";g.fillStyle=col;g.fillText(text,x,y);
  }
  function poly(g,pts,color,stroke,width=1) {
    g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    g.fillStyle=color;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
  }
  function circle(g,x,y,r,fill,stroke,width=1) {
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
  }
  function mark(g,x,y,type,r=8,ring=false) {
    if(ring)circle(g,x,y,r+5,"#ffffffb0",ink,2);
    if(type>0)circle(g,x,y,r,"#179782","#06584b",1.5);
    else {
      r*=1.13;
      poly(g,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],"#fa9459","#aa471c",1.5);
    }
  }
  function drag(id,callback) {
    const el=$(id);
    const at=e=>{const box=el.getBoundingClientRect();callback((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height,e.type);};
    el.onpointerdown=e=>{if(!e.isPrimary || e.button!==0)return;el.setPointerCapture(e.pointerId);at(e);};
    el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))at(e);};
  }
  // One shared scale on both axes keeps the distance to a tilted line meaningful.
  const X=x=>382+89*x, Y=y=>211-89*y;
  const norm=r=>Math.hypot(...r.w);
  const slope=r=>-r.w[0]/r.w[1], intercept=r=>-r.bias/r.w[1];
  function fruitPlot(id,rows,m,b,margin,sv,handle,star,wrong,homes=town,conflict=false) {
    const g=surface(id,720,456);
    const yAt=(x,off=0)=>Y((x-382)/89*m+b+off*Math.hypot(m,1));
    const left=65,right=701,top=12,bottom=410;
    const tiny=id.startsWith("limit-"),size=$(id).clientWidth<450?22:15;
    g.save();g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip();
    g.fillStyle=id==="margin-view"?"#fafbf9":"#fff4eb";g.fillRect(left,top,right-left,bottom-top);
    if(id!=="margin-view")poly(g,[[left,top],[right,top],[right,yAt(right)],[left,yAt(left)]],"#e7f5ef");
    for(let i=-3;i<=3;i++)line(g,X(i),top,X(i),bottom,"#163a3514",1);
    for(let i=-2;i<=2;i++)line(g,left,Y(i),right,Y(i),"#163a3514",1);
    if(id==="road-view"){
      const md=.16;
      poly(g,[[left,yAt(left,md)],[right,yAt(right,md)],[right,yAt(right,-md)],[left,yAt(left,-md)]],"#44606b");
      line(g,left,yAt(left),right,yAt(right),"#ffffff",2.1,[13,11]);
    }else if(margin>0){
      poly(g,[[left,yAt(left,margin)],[right,yAt(right,margin)],[right,yAt(right,-margin)],[left,yAt(left,-margin)]],id==="margin-view"?"#c7a64b29":"#ffe9aacc");
      for(const d of [-margin,margin])line(g,left,yAt(left,d),right,yAt(right,d),id==="margin-view"?"#a18546":"#9e741f",2,[7,7]);
    }
    if(id!=="road-view")line(g,left,yAt(left),right,yAt(right),id==="margin-view"?"#10254a":ink,3.6);
    if(id==="margin-view" && movement!=="base"){
      const i=movement==="near"?3:0;
      const [x,y]=SVM.fruit[i],[nx,ny]=rows[i];
      const dx=X(nx)-X(x),dy=Y(ny)-Y(y),len=Math.hypot(dx,dy);
      const vx=dx/len,vy=dy/len,ex=X(nx)-vx*18,ey=Y(ny)-vy*18;
      circle(g,X(x),Y(y),9,"#ffffffba","#749f95",2);
      line(g,X(x)+vx*11,Y(y)+vy*11,ex,ey,green,2);
      for(const dir of [-1,1])line(g,ex,ey,ex-7*vx+dir*5*vy,ey-7*vy-dir*5*vx,green,2);
    }
    rows.forEach(([x,y,t],i)=>{
      const px=X(x),py=Y(y);
      if(conflict && i===3)return;
      if(conflict && i===star) {
        // Two class labels at exactly the same location. Keep the common centre visible.
        circle(g,px,py,18,"#fff",ink,2);
        for(const side of [-1,1]){
          g.beginPath();g.arc(px,py,14,side<0?half:-half,side<0?3*half:half);g.fillStyle=side<0?"#138977":"#ed8549";g.fill();
        }
        circle(g,px,py,3,ink);
      }else if(i===star) {
        const pts=Array.from({length:10},(_,k)=>{const a=k*Math.PI/5-half,r=k%2?7:15;return[px+Math.cos(a)*r,py+Math.sin(a)*r];});
        if(sv.includes(i))circle(g,px,py,19,"#ffffffc9",ink,2);
        poly(g,pts,"#fb914c","#993c16",2);
      }else if(homes)house(g,px,py,t,tiny?13:11,sv.includes(i));
      else mark(g,px,py,t,tiny?11:9.2,sv.includes(i));
      if(wrong.includes(i)||(i===star && conflict && wrong.includes(3))){
        circle(g,px+14,py-14,9,"#a1213a","#fff",1.5);
        for(const sign of [1,-1])line(g,px+10,py-14-4*sign,px+18,py-14+4*sign,"white",2);
      }
    });
    if(handle){
      const x=X(-.51),y=yAt(x);
      circle(g,x,y,17,ink,"#fff",2.5);
      for(const dir of [-1,1]){
        line(g,x-5,y+dir*3,x,y+dir*8,"#fff",2);
        line(g,x+5,y+dir*3,x,y+dir*8,"#fff",2);
      }
    }
    g.restore();
    line(g,left,top,left,bottom,"#93a9a6");line(g,left,bottom,right,bottom,"#93a9a6");
    if(tiny)return;

    label(g,homes?"West":"Lighter",left,435,size,grey,"left");
    label(g,homes?"Across town →":"Weight →",383,435,size+1,ink,"center",true);
    label(g,homes?"East":"Heavier",right,435,size,grey,"right");
    g.save();g.translate(28,211);g.rotate(-half);label(g,homes?"North →":"Sweetness →",0,0,size+1,ink,"center",true);g.restore();
  }
  let movement="base",automatic=true,rows=SVM.fruit,optimal=SVM.fit(rows,{C:100});
  const original=optimal;
  function margin() {
    const angle=automatic?Math.atan(slope(optimal))*180/Math.PI:num("tilt");
    const m=automatic?slope(optimal):Math.tan(angle*Math.PI/180);
    const b=automatic?intercept(optimal):num("height")/100;
    const distances=rows.map(([x,y,t])=>t*(y-m*x-b)/Math.hypot(1,m));
    const wrong=distances.flatMap((v,i)=>v<=0?[i]:[]);
    const gap=2*Math.max(0,Math.min(...distances)),best=2/norm(optimal);
    const nearBest=gap/best>.993;
    let note;
    if(automatic){
      $("height").value=Math.round(b*100);$("tilt").value=angle.toFixed(1);
      note=movement==="far"?"The distant point moved. The same points still hold the edges, so the line stayed in place.":
        movement==="near"?"The point moved into the gap. The line shifted and the gap narrowed from "+(2/norm(original)).toFixed(2)+" to "+gap.toFixed(2)+" units.":
        "The rings mark "+optimal.sv.length+" support vectors. They touch the dashed edges and set the widest possible gap.";
    }else if(wrong.length){
      note="Crosses mark points on or beyond the centre line. Try changing the tilt before moving the line up or down.";
    }else if(nearBest)note="You found the widest gap to within 1%. Compare your line with the SVM and look for the points touching the edges.";
    else note="All "+rows.length+" are correct. Can you make the yellow strip wider? A wider gap leaves more room for small changes in the measurements.";
    print({"height-v":Math.abs(b)<.005?"Centred":Math.abs(b).toFixed(2)+(b>0?" up":" down"),"tilt-v":Number(angle.toFixed(1))+"°",
      sorted:(rows.length-wrong.length)+" / "+rows.length,gap:gap.toFixed(2),"margin-note":note,
      "margin-caption":automatic?"Dark rings show the support vectors. Try the point experiments below, or drag the line to try again.":"Drag the round handle to move the line. Use the tilt slider to change its angle.",
      "best":automatic?"Try your own line":"Show the widest margin →"});
    $("margin-math").textContent="For this dataset, the widest clear road is 2 ÷ "+norm(optimal).toFixed(3)+" ≈ "+best.toFixed(2)+" map units.";
    pressed("[data-move]","move",automatic?movement:"");
    fruitPlot("margin-view",rows,m,b,gap/2,automatic?optimal.sv:[],!automatic,-1,wrong);
    const labelRows=$("sv-support-rows");
    if(labelRows)labelRows.textContent=automatic?"Support rows in Chapter 6 · "+optimal.sv.map(i=>i+1).sort((a,b)=>a-b).join(", "):"Load the Chapter 6 fruit to find the support rows.";
  }
  function moveFruit(which,fit=true) {
    movement=which;automatic=fit;
    rows=SVM.fruit.map(p=>p.slice());
    if(which==="far")rows[0]=[-3.22,1.94,1];
    if(which==="near")rows[3][1]-=.65;
    optimal=SVM.fit(rows,{C:100});
    margin();
  }
  list("[data-move]").forEach(b=>b.onclick=()=>moveFruit(b.dataset.move));
  $("margin-reset").onclick=()=>{values({height:14,tilt:14});moveFruit("base",false);};
  $("best").onclick=()=>{automatic=!automatic;margin();};
  for(const id of ["height","tilt"])$(id).oninput=()=>{automatic=false;margin();};
  drag("margin-view",(x,y)=>{
    automatic=false;
    $("height").value=Math.round(100*((211-456*y)/89-Math.tan(num("tilt")*Math.PI/180)*(720*x-382)/89));
    margin();
  });

  // All panels share class colours and a single coordinate system.
  let town=true;
  const fmt=(v,d=2)=>Number(v.toFixed(d)).toString().replace("-","−");
  const paren=v=>v<0?"("+fmt(v)+")":fmt(v);
  const accent="#b54a19",gold="#a67b24",tealFill="#def2e9",peach="#ffe8d9";
  function house(g,x,y,t,r=11,ring=false) {
    if(ring)circle(g,x,y,r+5,"#ffffffd9",ink,2);
    g.save();g.translate(x,y);g.scale(r/12,r/12);
    const c=t>0?"#128975":"#f38c4e",bd=t>0?"#07564c":"#994115";
    poly(g,[[-10,10],[-10,-2],[0,-11],[10,-2],[10,10]],c,bd,1.45);
    if(t>0)g.fillStyle="#fff";else g.fillStyle="#6e3014";
    g.fillRect(-2.6,1,5.2,9);
    if(t<0){g.fillRect(4,-9,3,6)}
    g.restore();
  }
  function road(){
    const m=Math.tan(num("road-tilt")*Math.PI/180),b=num("road-height")/100;
    const wrong=SVM.fruit.flatMap(([x,y,t],i)=>t*(y-m*x-b)<=0?[i]:[]);
    fruitPlot("road-view",SVM.fruit,m,b,0,[],true,-1,wrong,true);
    print({"road-hit":(18-wrong.length)+" / 18","road-miss":wrong.length,"road-height-v":fmt(b),"road-tilt-v":num("road-tilt")+"°",
      "road-note":wrong.length?(m<=0?"Try an uphill road. Raise the right end, then move the centre line until the crosses disappear.":"Try nudging the road "+(b>.05?"down":"up")+". You can also change the tilt."):"All 18 are on the correct side. Try a small change. Can a different road work too?"});
  }
  $("road-height").oninput=$("road-tilt").oninput=road;
  drag("road-view",(x,y)=>{values({"road-height":Math.round(100*((211-456*y)/89-Math.tan(num("road-tilt")*Math.PI/180)*(720*x-382)/89))});road()});
  $("hint-road").onclick=()=>{values({"road-height":14,"road-tilt":14});road()};
  $("road-reset").onclick=()=>{values({"road-height":56,"road-tilt":-12});road()};
  function changeScene(useHomes){
    town=useHomes;
    pressed("[data-scene]","scene",town?"town":"fruit");
    for(const c of list(".posName")){if(c.closest("#road"))continue;c.textContent=town?"Teal homes":"Apples";c.previousElementSibling.className=town?"house teal":"apple"}
    for(const c of list(".negName")){if(c.closest("#road"))continue;c.textContent=town?"Orange homes":"Oranges";c.previousElementSibling.className=town?"house amber":"orange"}
    document.querySelector(".things").textContent=town?"homes":"fruit";
    document.querySelector('[data-move="far"]').textContent=town?"Move a distant home":"Move a distant apple";
    document.querySelector('[data-case="odd"]').textContent=town?"One unusual home":"One unusual orange";
    $("soft").querySelector("h2").textContent=town?"Should one unusual home move the road?":"Should one unusual orange move the line?";
  }
  for(const b of list("[data-scene]"))b.onclick=()=>{changeScene(b.dataset.scene==="town");draws[current]()};
  if($("chapter-fruit"))$("chapter-fruit").onclick=()=>{changeScene(false);moveFruit("base");};
  function arrow(g,x,y,u,v,color,width=3){
    const a=Math.atan2(v-y,u-x);line(g,x,y,u,v,color,width);
    poly(g,[[u,v],[u-13*Math.cos(a-.49),v-13*Math.sin(a-.49)],[u-13*Math.cos(a+.49),v-13*Math.sin(a+.49)]],color);
  }
  const presets={x:[1,0],y:[0,1],sum:[1,1],diff:[1,-1]};
  function vector(){
    const g=surface("vector-view",720,420),a=num("beta1"),b=num("beta2"),d=num("bias"),len=Math.hypot(a,b);
    const cx=368,cy=202,k=66;
    // Clip in score space so a perfectly vertical line needs no special case.
    g.save();g.beginPath();g.rect(53,12,630,371);g.clip();
    g.fillStyle=peach;g.fillRect(53,12,630,371);
    const cut=(s,t,color)=>{g.fillStyle=color;g.fillRect(s,-900,t-s,1800)};
    if(len){
      g.save();g.translate(cx,cy);g.rotate(-Math.atan2(b,a));
      const mid=-k*d/len,step=k/len;
      cut(mid,4000,tealFill);cut(mid-step,mid+step,"#ffedb8");
      for(const n of [-1,0,1])line(g,mid+n*step,-900,mid+n*step,900,n?gold:ink,n?2:3.5,n?[7,6]:[]);
      g.restore();
    }else{g.fillStyle=d===0?"#ecf1ef":d>0?tealFill:peach;g.fillRect(53,12,630,371)}
    for(let j=-4;j<=4;j++)line(g,cx+j*k,12,cx+j*k,383,"#26443d20",1);
    for(let j=-2;j<=2;j++)line(g,53,cy+j*k,683,cy+j*k,"#26443d20",1);
    for(const [x,y] of [[-3,1.6],[-2.6,-1.3],[1.8,2.2],[3,-1.4],[1.9,-.85],[-1.35,1.1],[-2,-2],[2.7,1.1]]){
      const s=a*x+b*y+d;
      if(Math.abs(s)<.00001)circle(g,cx+k*x,cy-k*y,9,"#fff",ink,2);
      else house(g,cx+k*x,cy-k*y,s>0?1:-1,12);
    }
    if(len){
      const lx=cx-a*d*k/(len*len),ly=cy+b*d*k/(len*len);
      const on=lx>=80&&lx<=648&&ly>39&&ly<359;
      const x=on?lx:cx,y=on?ly:cy;
      const sc=Math.min(50, (a>0?668-x:x-70)/(Math.abs(a)||.00001),(b>0?y-20:374-y)/(Math.abs(b)||.00001));
      const span=Math.max(24,sc*len);
      arrow(g,x,y,x+span*a/len,y-span*b/len,"#d75214",5);circle(g,x,y,5,ink,"white",1.5);
    }
    g.restore();label(g,"Across town →",cx,402,19,ink,"center",true);
    g.save();g.translate(22,cy);g.rotate(-half);label(g,"North →",0,0,19,ink,"center",true);g.restore();
    const name=!len?"No direction":!b?"Vertical":!a?"Horizontal":a*b>0?"Downhill diagonal":"Uphill diagonal";
    const note=!len?"Both weights are zero. Every home has the same score.":!b?"Only east–west position counts.":!a?"Only north–south position counts.":a*b>0?"Moving east and moving north change the score in the same direction.":"Moving east and moving north change the score in opposite directions.";
    print({"beta1-v":fmt(a),"beta2-v":fmt(b),"bias-v":fmt(d),"vec-width":len?fmt(2/len):"—","vec-len":fmt(len),
      "vec-note":name+". "+note,"vector-cap":!len?"No boundary separates these homes.":Math.abs(d)>4.77*Math.abs(a)+2.72*Math.abs(b)?"The centre line is outside the map. Bring b closer to zero.":"Colours show the predicted side. A hollow dot means a tie. Shift b to move the line without turning it.",
      "vec-formula":"Here f(x) = "+fmt(a)+" × across + "+paren(b)+" × up + "+paren(d)+". "+(len?"Width = 2 ÷ √("+paren(a)+"² + "+paren(b)+"²) ≈ "+fmt(2/len)+".":"With no direction, width is undefined.")});
    pressed("[data-vector]","vector",Object.keys(presets).find(key=>d===0&&presets[key][0]===a&&presets[key][1]===b));
  }
  function chooseVector(key){const [a,b]=presets[key];values({beta1:a,beta2:b,bias:0});vector()}
  for(const el of list("[data-vector]"))el.onclick=()=>chooseVector(el.dataset.vector);
  for(const id of ["beta1","beta2","bias"])$(id).oninput=vector;
  $("rotate-reset").onclick=()=>chooseVector("x");

  let scene="odd";
  function fitRoad(a,C){
    const r=SVM.fit(a,{C}),signed=a.map(p=>p[2]*r.score(p)),slacks=signed.map(v=>Math.max(0,1-v));
    const sum=slacks.reduce((x,y)=>x+y,0),width=2/norm(r);
    const wrong=a.flatMap((p,i)=>r.predict(p)!==p[2]?[i]:[]);
    return {r,width,sum,wrong,slacks,signed};
  }
  function soft(){
    const C=power("cost"),odd=scene==="odd",conflict=scene==="conflict";
    const a=scene==="clear"?SVM.fruit:[...SVM.fruit,odd?[-2.8,-.62,-1]:[...SVM.fruit[3].slice(0,2),-1]];
    const fit=fitRoad(a,C),{r,width,sum,wrong,slacks,signed}=fit;
    const inside=signed.filter(v=>Math.abs(v)<1-1e-5).length;
    const draw=(id,z)=>fruitPlot(id,a,slope(z.r),intercept(z.r),z.width/2,z.r.sv,false,scene==="clear"?-1:a.length-1,z.wrong,town,conflict);
    draw("soft-view",fit);
    const v=signed.at(-1),last=slacks.at(-1),star=town?"orange home":"orange";
    const note=odd?(v<0?"The star is on the wrong side. A wider road costs less here than correcting the error.":v<.99999?"Correct side, but still inside the road. A correct prediction can carry a penalty.":"The star has reached its own edge or moved beyond it. Its slack is zero."):
      conflict?"The split marker holds two opposite labels at exactly the same location. Any single prediction must miss one.":sum>.0001?"Even when all labels are correct, a wide road can cover some points.":"All points have reached their own edges or lie beyond them. The road still has width.";
    print({"soft-intro":odd?"The star is an unusual "+star+".":conflict?"Two examples share the same measurements but have opposite labels.":"These groups have room for a clear road.",
      "cost-v":C,mistakes:wrong.length+" / "+a.length,width:width.toFixed(2),"total-slack":sum.toFixed(2),
      "soft-caption":r.sv.length+" support vectors. "+inside+(inside===1?" point is":" points are")+" strictly inside the strip. "+(conflict?"The two-colour marker shows the overlapping pair.":"Rings identify the points that influence the fit."),
      "soft-note":note,hinge:odd?"Star’s slack = "+last.toFixed(2)+"   •   Penalty = "+(C*last).toFixed(2):conflict?"Slack of the pair = "+(slacks[3]+last).toFixed(2):"Points with a penalty: "+slacks.filter(t=>t>1e-5).length,
      "soft-why":conflict?"Try C = 10, then 100. Even an enormous cost cannot make one location receive two different predictions.":"Try C = 0.1, 1 and 10. Watch the count of errors and the sum of the shortfalls separately. When does each reach zero?",
      "soft-eq":"For C = "+C+", the cost is "+(norm(r)**2/2).toFixed(2)+" + "+(C*sum).toFixed(2)+" ≈ "+(norm(r)**2/2+C*sum).toFixed(2)+". Values are rounded."});
    // For the duplicate pair the hinge losses add to at least 2 at any common score.
    // For these three datasets C=100 attains that bound (or zero for separable data).
    for(const [i,c] of [0.1,10,100].entries()){
      const z=fitRoad(a,c);draw("limit-"+i,z);
      $("limit-cap-"+i).textContent="Width "+z.width.toFixed(2)+" · Slack "+z.sum.toFixed(2)+" · "+z.wrong.length+(z.wrong.length===1?" error":" errors");
    }
    $("limit-note").textContent=conflict?"At the limit, the conflicting pair still contributes at least 2 units of slack. Here the model reaches that minimum and the width stays positive.":"These labels can be separated. Once total slack reaches zero, the widest clear road wins. Raising C further leaves its width unchanged.";
    pressed("[data-case]","case",scene);pressed("[data-cost]","cost",num("cost"));
  }
  for(const b of list("[data-case]"))b.onclick=()=>{scene=b.dataset.case;soft()};
  $("cost").oninput=soft;
  for(const b of list("[data-cost]"))b.onclick=()=>{values({cost:b.dataset.cost});soft()};
  $("soft-reset").onclick=()=>{scene="odd";values({cost:-10});soft()};
  function slack(){
    const x=num("place"),C=power("slack-c"),h=Math.max(0,1-x),y=211-83*x;
    const g=surface("slack-view",690,420);
    for(const [yy,hh,c] of [[15,113,tealFill],[128,166,"#fff0c4"],[294,112,peach]]){g.fillStyle=c;g.fillRect(12,yy,666,hh)}
    for(const [v,n] of [[1,"Teal edge  +1"],[0,"Centre  0"],[-1,"Orange edge  −1"]]){
      const yy=211-83*v;line(g,12,yy,678,yy,v?gold:ink,v?2:3,v?[8,6]:[]);label(g,n,30,yy-20,20,ink,"left",true);
    }
    for(const xx of [90,224,510,600]){house(g,xx,63,1,14);house(g,xx,360,-1,14)}
    if(h>0){line(g,400,128,400,y,accent,4);for(const yy of [128,y])line(g,391,yy,409,yy,accent,3)}
    circle(g,350,y,26,"#ffffff",ink,2);house(g,350,y,1,19);
    label(g,"Slack "+fmt(h),425,Math.max(91,Math.min(328,y+4)),21,ink,"left",true);
    print({"place-v":fmt(x),"slack-c-v":C,xi:h.toFixed(2),"xi-cost":(C*h).toFixed(2),"slack-cap":"Move the circled home up or down. An orange bracket appears whenever the home falls short of its own edge.",
      "slack-note":x>=1?"Safe. There is no penalty, even at the edge.":x>0?"Correct, but inside the road. The SVM still charges for the shortfall.":x===0?"Right on the dividing line. Slack equals 1 and a tie rule decides the label.":"Wrong side. Slack is greater than 1, even beyond the orange edge.",
      "loss-sum":"0.50 + "+(C*h).toFixed(2)+" = "+(.5+C*h).toFixed(2),
      "loss-label":"Width cost + violation cost = total cost. Try changing C while the home stays still.",
      "hinge-eq":"ξ = max(0, 1 − "+paren(x)+") = "+fmt(h)+". Total cost = ½ × 1² + "+C+" × "+fmt(h)+" ≈ "+(.5+C*h).toFixed(2)+"."});
    const q=surface("hinge-curve",460,176),xp=t=>58+(t+2)*90,yp=h=>140-37*h;
    line(q,58,12,58,140);line(q,58,140,430,140);line(q,238,28,238,140,"#bac8c5",1,[4,5]);
    line(q,58,29,328,140,green,3);line(q,328,140,418,140,green,3);circle(q,xp(x),yp(h),7,accent,"#fff",1.5);
    for(const t of [-2,-1,0,1,2])label(q,fmt(t),xp(t),159,15);
    for(const t of [0,1,2,3])label(q,t,40,yp(t),14);
    label(q,"Slack",88,13,15,ink,"center",true);label(q,"Position →",360,94,15);
    pressed("[data-place]","place",x);
  }
  for(const id of ["place","slack-c"])$(id).oninput=slack;
  for(const b of list("[data-place]"))b.onclick=()=>{values({place:b.dataset.place});slack()};
  drag("slack-view",(_,y)=>{values({place:clamp((211-420*y)/83,-2,2)});slack()});
  $("slack-reset").onclick=()=>{values({place:.5,"slack-c":0});slack()};
  const street=Array.from({length:9},(_,i)=>[i-4,Math.abs(i-4)<=1?1:-1]);
  // The inner and outer samples are symmetric. Their closest heights determine
  // the two parallel planes and the maximum-margin midpoint at full lift.
  const townMap=[];
  for(const [r2,angle] of [[.48,10],[1.68,118],[3,42],[5,78],[6.6,174],[8.2,131],[9.2,41]]){
    for(const a of [angle,angle+180])townMap.push([Math.sqrt(r2)*Math.cos(a*Math.PI/180),Math.sqrt(r2)*Math.sin(a*Math.PI/180),r2<4?1:-1]);
  }
  function levels(set){const low=Math.max(...set.filter(p=>p[1]>0).map(p=>p[0])),high=Math.min(...set.filter(p=>p[1]<0).map(p=>p[0]));
    return [low,high,(low+high)/2]}
  const [low,high,mid]=levels(street.map(([x,t])=>[x*x,t])),cut=Math.sqrt(mid);
  const plane=levels(townMap.map(([x,y,t])=>[x*x+y*y,t]))[2];
  let liftKind="row",frame=0,turnStart,traceFrame=0,trace=1;
  const probeMark=(g,x,y,r=10)=>{circle(g,x,y,r,"#fff",ink,2.5);circle(g,x,y,r*.42,ink)};
  function drawRow(u){
    const a=surface("original",520,206),g=surface("lifted",520,350),xx=x=>260+x*54,x=num("home-x"),base=288;
    const Y=n=>base-u*14.7*n;
    if(u>0){
      a.fillStyle=peach;a.fillRect(16,66,488,55);a.fillStyle=tealFill;a.fillRect(xx(-cut),66,108*cut,55);
      for(const v of [-cut,cut]){
        line(a,xx(v),49,xx(v),133,ink,2,[6,4]);label(a,fmt(v),xx(v),30,17,ink,"center",true)}
      for(const [p,s] of [[-3,"Bus"],[0,"Walk"],[3,"Bus"]])label(a,s,xx(p),45,18,p?accent:green,"center",true);
    }else{
      const v=num("street-cut");line(a,xx(v),42,xx(v),133,accent,3,[6,4]);label(a,"One cut",clamp(xx(v),66,454),22,18,accent,"center",true);
    }
    line(a,16,93,504,93,"#66828a",2);
    for(const [v,t] of street){mark(a,xx(v),93,t,9);label(a,fmt(v),xx(v),146,17,ink)}
    label(a,"School",260,181,17,ink,"center",true);
    if(u)probeMark(a,xx(x),93,8);
    if(u>0){
      g.fillStyle="#ffedb4";g.fillRect(16,Y(high),488,Y(low)-Y(high));
      for(const l of [low,high])line(g,16,Y(l),504,Y(l),gold,1.6,[6,5]);
      for(const [v] of street)line(g,xx(v),base,xx(v),Y(v*v),"#90a9a4",1.4,[4,5]);
      line(g,16,Y(mid),504,Y(mid),ink,2.8);
      if(u>.65)label(g,"Height "+fmt(mid*u),260,Y(high)-27,18,ink,"center",true);
    }else label(g,"Lift each home by its position squared",260,117,19,green,"center",true);
    line(g,16,base,504,base,"#9eb2af",1.7);
    for(let i=-200;i<200;i++){const v=i/50;line(g,xx(v),Y(v*v),xx(v+.02),Y((v+.02)**2),"#779e98",2.2)}
    if(u){
      for(const v of [-cut,cut]){const y=Y(mid);line(g,xx(v),y,xx(v),y+(base+9-y)*trace,accent,2.2,[5,4]);circle(g,xx(v),y,4.5,accent,"white",1)}
    }
    for(const [v,t] of street)mark(g,xx(v),Y(v*v),t,7.8,u===1&&(v*v===low||v*v===high));
    if(u)probeMark(g,xx(x),Y(x*x),9);
    for(const v of [-4,-2,0,2,4])label(g,fmt(v),xx(v),310,16);
    label(g,"Position in blocks",260,335,16,ink,"center",true);
    if(u===1)for(const n of [16,9,4])label(g,n,xx(-Math.sqrt(n))-19,Y(n),16,ink,"right");
  }
  function drawTown(u){
    const a=surface("original",520,350),g=surface("lifted",520,350),az=num("azimuth")*Math.PI/180,co=Math.cos(az),si=Math.sin(az);
    const P=(x,y,z=0)=>[260+62*(x*co-y*si),240-25*(x*si+y*co)-z*16.3];
    const X=x=>260+47*x,Y=y=>175-47*y;
    circle(a,260,175,159,peach,"#d8e2de",1);
    if(u)circle(a,260,175,Math.sqrt(plane)*47,tealFill,ink,2.6);
    for(const p of townMap)mark(a,X(p[0]),Y(p[1]),p[2],8);
    circle(a,260,175,4,ink);label(a,"School",260,195,15,ink,"center",true);
    if(u){line(a,260,175,260,81,ink,1.5,[5,5]);label(a,"2 blocks",266,151,15,ink,"left",true)}
    const disc=(h,c,stroke)=>poly(g,Array.from({length:84},(_,i)=>P(3.3*Math.cos(i*tau/84),3.3*Math.sin(i*tau/84),h)),c,stroke,1.4);
    disc(0,"#e5edeb","#9eb7b1");
    for(let i=-3;i<=3;i++){const v=Math.sqrt(3.3**2-i*i);line(g,...P(i,v),...P(i,-v),"#ccd9d7");line(g,...P(v,i),...P(-v,i),"#ccd9d7")}
    const points=townMap.map(([x,y,t])=>[x,y,t,u*(x*x+y*y)]).sort(([x,y],[l,m])=>P(x,y)[1]-P(l,m)[1]);
    for(const [x,y,t,z] of points)line(g,...P(x,y),...P(x,y,z),"#89a19d",1.4,[4,3]);
    for(const [x,y,t,z] of points)if(t>0)mark(g,...P(x,y,z),t,8);
    if(u)disc(plane*u,"#6fbea749",green);
    for(const [x,y,t,z] of points)if(t<0)mark(g,...P(x,y,z),t,8);
    if(u){const [x,y]=P(3.3*co,-3.3*si,u*plane);line(g,x,y,x+19,y-19,green,2);label(g,"Plane",x+17,y-32,16,green,"center",true)}
    label(g,u?"Drag to rotate":"Lift the town to see a flat divider",260,u?334:66,18,ink,"center",true);
    if(u){const v=num("home-x");probeMark(a,X(v),175,9);probeMark(g,...P(v,0,v*v*u),9)}
  }
  function lift(announce=true){
    const range=liftKind==="row"?4:3; $("home-x").min=-range;$("home-x").max=range;
    const flat=liftKind==="row",v=num("home-x"),u=num("lift-level")/100,full=u===1;
    $("lift-pair").classList.toggle("town-map",!flat);
    $("rotate-tools").hidden=flat;$("cut-tools").hidden=!flat||!!u;
    $("probe-tools").hidden=!u;$("lift-actions").hidden=!flat;
    $("lifted").style.cursor=flat?"ew-resize":"grab";$("lifted").style.touchAction=flat?"pan-y":"none";
    $("original").style.touchAction="pan-y";
    if(flat)drawRow(u);else drawTown(u);
    const lim=flat?mid:plane,sq=v*v,result=Math.abs(sq-lim)<1e-6?"On the boundary":sq<lim?"Walk":"Bus";
    const l=num("street-cut"),split=street.map(([x,t])=>[x<l,t]);
    const minErrors=Math.min(...[1,-1].map(k=>split.filter(([left,t])=>t!==(left?k:-k)).length));
    print({"lift-level-v":Math.round(u*100)+"%","azimuth-v":num("azimuth")+"°","home-x-v":fmt(v)+" blocks","street-cut-v":fmt(l),
      "cut-result":"At least "+minErrors+" wrong with this cut. Can you get to zero?",
      "play-lift":frame?"Ⅱ Pause":full?"↻ Replay lift":"▶ Lift the points",
      "lift-prompt":flat?"Nine children live on one street. The middle three walk to school. The others ride the bus. Try a single cut, then lift the homes.":"Walkers live near the school in every direction. Can a straight line surround them? Lift the town and turn the view.",
      "original-title":flat?"On the street":"A town from above","lift-title":flat?"Position and height":"The same town in 3D",
      "original-caption":flat?(u?"The two cuts are about 1.58 blocks either side of school.":"School is at 0. Negative numbers mean blocks to the left."):(u?"The circle is two blocks from school in every direction.":"These homes surround the school."),
      "lifted-caption":flat?(full?"Rings mark the four homes that set the edges at 1 and 4.":"Each home keeps its original position as it rises."):(u?"Homes within walking distance sit below the sheet. Bus riders’ homes sit above it.":"All 14 homes start on the ground."),
      travel:"Height "+fmt(sq*u,3)+" • "+result+(full?"":" at this lift"),
      "lift-question":flat?"Why does one line give two cut-offs?":"Why does the divider look like a circle?",
      "lift-answer":flat?"Squaring makes both ends rise. At full height the nearest groups sit at 1 and 4. The widest road has its centre halfway between, at 2.5. Trace the two places where this line crosses the curve.":"Height is distance from school squared. At full lift the sheet sits at 4. Every point exactly 2 blocks away meets that sheet, forming a circle on the map.",
      "lift-maths":flat?"x becomes (x, x²). At full lift the boundary is x² = (1 + 4) ÷ 2 = 2.5, giving x ≈ ±1.58. The new home has x² = "+paren(v)+"² = "+fmt(sq,4)+".":"(x, y) becomes (x, y, x² + y²). At full lift the sheet at height 4 gives x² + y² = 4. The new home moves east or west along y = 0."});
    if(announce)$("lift-note").textContent=!u?(flat?"Can you put all walkers on one side of a single cut? Try dragging the dashed line.":"Predict which homes will rise higher. We use the distance from school multiplied by itself."):flat?"At full lift, homes at −3 and +3 both reach 9. Try moving the new home from 1.5 to 1.8 blocks. Where does the prediction change?":"Move the new home across the map. Compare its position against the circle and the flat sheet.";
    pressed("[data-lift]","lift",liftKind);pressed("[data-stage]","stage",num("lift-level"));
    $("lift").querySelector(".lift-legend .probe").parentElement.hidden=!u;
    const back=$("lift").querySelector(".way .back");
    back.href=flat?"#slack":"#trick";
    back.textContent=flat?"← Move a house":"← Kernel trick";
    $("lift").querySelector(".way .next").textContent=flat?"5. Discover the kernel trick →":"How far does each home’s influence reach? →";
    $("lift").querySelector(".way .next").href=flat?"#trick":"#similarity";
  }
  function stopLift(){cancelAnimationFrame(frame);cancelAnimationFrame(traceFrame);trace=1;frame=traceFrame=0}
  function resetLift(){stopLift();values({"lift-level":0,azimuth:-22,"home-x":1.5,"street-cut":-1.5});lift()}
  function centerLift(){
    if(innerWidth<801){const r=$("lift-pair").getBoundingClientRect();if(r.bottom>innerHeight-8||r.top<0)$("lift-pair").scrollIntoView({block:"center"})}
  }
  $("play-lift").onclick=()=>{
    if(frame){stopLift();lift();return}
    stopLift();if(num("lift-level")===100)$("lift-level").value=0;
    if(reduced.matches){$("lift-level").value=100;lift();centerLift();return}
    const start=performance.now(),from=num("lift-level");
    function tick(ms){const u=clamp(from+(ms-start)/24,0,100);$("lift-level").value=Math.round(u);frame=u<100?requestAnimationFrame(tick):0;lift(!frame);if(!frame)centerLift()}
    frame=requestAnimationFrame(tick);centerLift()
  };
  for(const id of ["lift-level","home-x","street-cut"])$(id).oninput=()=>{stopLift();lift()};
  $("azimuth").oninput=()=>lift(false);$("lift-reset").onclick=resetLift;
  for(const b of list("[data-lift]"))b.onclick=()=>{liftKind=b.dataset.lift;resetLift();if(location.hash==="#town"||liftKind==="circle")history.replaceState(null,"",liftKind==="circle"?"#town":"#lift")};
  for(const b of list("[data-stage]"))b.onclick=()=>{stopLift();$("lift-level").value=b.dataset.stage;lift();centerLift()};
  $("trace").onclick=()=>{stopLift();$("lift-level").value=100;const start=performance.now();
    function tick(ms){trace=reduced.matches?1:clamp((ms-start)/1100,0,1);lift();traceFrame=trace<1?requestAnimationFrame(tick):0}
    tick(start);centerLift()};
  function streetDrag(x){
    if(!num("lift-level")){if(liftKind==="row")$("street-cut").value=(520*x-260)/54}
    else $("home-x").value=(520*x-260)/(liftKind==="row"?54:47);
    lift(false);
  }
  drag("original",streetDrag);
  drag("lifted",(x,y,type)=>{if(liftKind==="row"){streetDrag(x);return}
    if(type==="pointerdown")turnStart=num("azimuth")-x*270;
    $("azimuth").value=((turnStart+x*270+540)%360)-180;lift(false)});
  function trick(){
    const a=num("home-a"),b=num("home-b"),m=a*b,score=m+m*m;
    const small=$("pair-map").clientWidth<500,W=small?520:1000;const g=surface("pair-map",W,105);
    const X=v=>W/2+(small?55:110)*v;
    line(g,12,48,W-12,48,"#789393",3);
    for(let i=-4;i<=4;i++){line(g,X(i),42,X(i),55);label(g,fmt(i),X(i),81,20,ink)}
    for(const [v,name,c] of [[a,"A",green],[b,"B",accent]]){
      const shift=a===b?(name==="A"?-18:18):0;
      line(g,X(v),48,X(v)+shift,31,c,2);circle(g,X(v)+shift,25,17,c);label(g,name,X(v)+shift,25,19,"white","center",true)}
    const table=pairs=>pairs.map(([name,val])=>'<div><span>'+name+'</span><b>'+val+'</b></div>').join("");
    print({"home-a-v":fmt(a),"home-b-v":fmt(b),"pair-note":"Both routes give "+fmt(score,4)+". This is a comparison score, not a travel prediction. Change either position and check again.",
      "pair-eq":"K("+fmt(a)+", "+fmt(b)+") = "+fmt(m)+" + "+paren(m)+"² = "+fmt(score,4)+"."});
    $("explicit-work").innerHTML=table([["Heights",paren(a)+"² = "+fmt(a*a)+" and "+paren(b)+"² = "+fmt(b*b)],["Positions",fmt(a)+" × "+paren(b)+" = "+fmt(m)],["Heights multiplied",fmt(a*a)+" × "+fmt(b*b)+" = "+fmt(m*m,4)],["Score",fmt(m)+" + "+fmt(m*m,4)+" = "+fmt(score,4)]]);
    $("shortcut-work").innerHTML=table([["Start with",fmt(a)+" and "+fmt(b)],["Multiply",fmt(a)+" × "+paren(b)+" = "+fmt(m)],["Square the result",paren(m)+"² = "+fmt(m*m,4)],["Score",fmt(m)+" + "+paren(m)+"² = "+fmt(score,4)]]);
  }
  for(const key of ["home-a","home-b"])$(key).oninput=trick;
  $("trick-reset").onclick=()=>{values({"home-a":2,"home-b":3});trick()};
  const homes=[[-1.55,.86,1],[-.88,1.18,1],[-.69,.07,1],[.67,1.07,1],[1.49,.58,1],
    [-1.62,-.85,-1],[-.75,-1.17,-1],[.17,-.64,-1],[1.1,-.54,-1],[1.62,-1.17,-1]];
  let influenceKind="homes",combined=false,field,fieldKey="",houseFit;
  homes.forEach(([x,y,t],i)=>$("source-house").add(new Option((t>0?"Teal":"Orange")+" home "+(i+1),i)));
  $("source-house").value=2;
  function influence(){
    const films=influenceKind==="film";
    $("influence-films").hidden=!films;$("influence-homes").hidden=films;
    pressed("[data-influence]","influence",influenceKind);
    $("influence-intro").textContent=films?"Drag a new film around the map. How do budget and audience rating affect its similarity to the three films?":"Nearby homes have higher similarity. Choose a home, move the white dot and try a larger gamma. Then combine the influences.";
    if(films){film();return}
    const gamma=power("house-gamma"),n=num("source-house"),p=[num("test-x"),num("test-y")],a=homes[n];
    const g=surface("influence-map",640,480),key=[gamma,n,combined].join();
    const X=x=>320+x*142,Y=y=>240-y*142;
    if(fieldKey!==key){
      fieldKey=key;houseFit=SVM.fit(homes,{kind:"rbf",C:2,gamma});
      field=document.createElement("canvas");field.width=640;field.height=480;
      const c=field.getContext("2d");
      c.fillStyle="#f0f5f3";c.fillRect(0,0,640,480);
      if(combined){
        const prev=[];const contour=new Path2D();
        for(let y=0;y<480;y+=2){let last;
          for(let x=0;x<640;x+=2){
            const v=houseFit.score([(x-320)/142,(240-y)/142]);
            c.fillStyle=v>=0?tealFill:peach;c.fillRect(x,y,3,3);
            if(v*prev[x]<0){const yy=y-2+2*prev[x]/(prev[x]-v);contour.moveTo(x-1.55,yy);contour.lineTo(x+1.55,yy)}
            if(v*last<0){const xx=x-2+2*last/(last-v);contour.moveTo(xx,y-1.55);contour.lineTo(xx,y+1.55)}
            last=v;prev[x]=v;
          }
        }
        c.lineWidth=2;c.lineCap="round";c.strokeStyle=ink;c.stroke(contour);
      }else{
        const radius=142*2.6/Math.sqrt(gamma),x=X(a[0]),y=Y(a[1]);
        const halo=c.createRadialGradient(x,y,0,x,y,radius);
        for(let i=0;i<=30;i++)halo.addColorStop(i/30,"rgba("+(a[2]>0?"4,142,118,":"240,130,55,")+.66*Math.exp(-6.76*(i/30)**2)+")");
        c.fillStyle=halo;c.fillRect(0,0,640,480);
        circle(c,x,y,142/Math.sqrt(gamma),"#ffffff00",a[2]>0?green:accent,1.6);
      }
    }
    g.drawImage(field,0,0);
    if(!combined)line(g,X(a[0]),Y(a[1]),X(p[0]),Y(p[1]),"#294852",2,[5,6]);
    homes.forEach(([x,y,t],i)=>{
      house(g,X(x),Y(y),t,14,combined?houseFit.sv.includes(i):i===n);
      label(g,i+1,X(x),Y(y)-25,16,ink,"center",true);
    });
    probeMark(g,X(p[0]),Y(p[1]),11);
    const m=houseFit,s=m.score(p),sim=m.kernel(a,p),val=m.sv.map(i=>m.alpha[i]*homes[i][2]*m.kernel(homes[i],p));
    const pos=val.reduce((z,x)=>z+Math.max(0,x),0),neg=pos-val.reduce((z,x)=>z+x,0);
    const distance=Math.hypot(p[0]-a[0],p[1]-a[1]);
    $("source-house").disabled=combined;
    $("influence-homes").querySelector("h3").textContent=combined?"The combined prediction":"Explore one influence";
    $("combine").setAttribute("aria-pressed",String(combined));
    const bar=(title,v,k,c)=>'<div class="matches"><span>'+title+'</span><span class="track"><i style="background:'+c+';width:'+Math.min(100,100*v/k)+'%"></i></span><b>'+fmt(v,3)+'</b></div>';
    const max=Math.max(1,pos,neg);
    $("impact-bars").innerHTML=combined?bar("Teal support",pos,max,green)+bar("Orange support",neg,max,accent)+'<p class="sub">Shift '+fmt(m.bias,3)+' · Final score '+fmt(s,3)+'</p>':bar("Similarity",sim,1,a[2]>0?green:accent)+'<p class="sub">Distance from home '+(n+1)+' = '+fmt(distance)+' map units.</p>';
    const simText=sim<.005?"less than 0.01":sim.toFixed(2);
    print({"test-x-v":fmt(p[0]),"test-y-v":fmt(p[1]),"house-gamma-v":gamma,
      "influence-cap":combined?"The dark boundary separates the predicted colours. Rings mark the "+m.sv.length+" homes with a say in the decision.":"The ring marks your reference. The halo fades with distance. Tap the map or use the sliders to move the white dot.",
      combine:combined?"← Return to one influence":"Combine all influences →",
      "influence-note":combined?"The new home is on the "+(s>=0?"teal":"orange")+" side. Move the dot across the line and watch the balance change.":"Similarity to home "+(n+1)+" is "+simText+". At the same location the score reaches 1.",
      "impact-title":combined?"How does the SVM decide?":"What does gamma change?",
      "impact-copy":combined?"Each support vector has a learned weight. Multiply that weight by its similarity to the new home. Add teal contributions, subtract orange contributions and add a small shift. Positive scores favour teal.":"Low gamma spreads influence further. High gamma limits it to nearby homes. This way of comparing distance is the radial basis function, or RBF, kernel.",
      "influence-eq":combined?"Score ≈ "+fmt(pos,3)+" − "+fmt(neg,3)+" + "+paren(m.bias)+" ≈ "+fmt(s,3)+".":"Here K ≈ exp(−"+gamma+" × "+fmt(distance,3)+"²) ≈ "+fmt(sim,4)+"."});
  }
  for(const id of ["source-house","house-gamma","test-x","test-y"])$(id).oninput=influence;
  for(const b of list("[data-influence]"))b.onclick=()=>{influenceKind=b.dataset.influence;influence()};
  $("combine").onclick=()=>{combined=!combined;influence()};
  drag("influence-map",(x,y)=>{values({"test-x":(x*640-320)/142,"test-y":(240-y*480)/142});influence()});
  $("influence-reset").onclick=()=>{
    if(influenceKind==="film"){resetFilm();return}
    combined=false;values({"test-x":.35,"test-y":.35,"source-house":2,"house-gamma":0});influence()
  };
  const references=[["Night Train",18,77],["Paper Birds",54,42],["Solar Tide",84,83]];
  const filmXY=(x,y)=>[63+5.6*x,356-3.06*y];
  $("match-bars").innerHTML=references.map(([name])=>'<div class="matches"><span>'+name+'</span><span class="track"><i></i></span><b></b></div>').join("");
  function film(){
    const g=surface("films",660,418),gamma=power("reach"),x=num("budget"),y=num("rating");
    const [px,py]=filmXY(x,y);
    // Equal normalisation in feature space. Correct the screen aspect ratio for the halo.
    g.save();g.translate(63,356);g.scale(5.6,-3.06);
    const halo=g.createRadialGradient(x,y,0,x,y,80/Math.sqrt(gamma));
    for(let i=0;i<=24;i++)halo.addColorStop(i/24,"rgba(0,139,116,"+.45*Math.exp(-4*(i/24)**2)+")");
    g.fillStyle="#f3f8f6";g.fillRect(0,0,100,100);g.fillStyle=halo;g.fillRect(0,0,100,100);g.restore();
    for(let t=0;t<=100;t+=20){
      const [xx,yy]=filmXY(t,t);
      line(g,xx,50,xx,356,"#28493e20");line(g,63,yy,623,yy,"#28493e20");
      label(g,t,xx,375,16);label(g,t/10,47,yy,16,grey,"right");
    }
    label(g,"Budget (£ million)",344,404,18,ink,"center",true);
    g.save();g.translate(17,203);g.rotate(-half);label(g,"Audience rating",0,0,17,ink,"center",true);g.restore();
    const scores=references.map(([name,a,b],i)=>{
      const [xx,yy]=filmXY(a,b),score=SVM.rbf([x/40,y/40],[a/40,b/40],gamma);
      line(g,xx,yy,px,py,"#597a71",1.5,[4,5]);
      circle(g,xx,yy,9,green,"#fff",2);
      const moveLabel=Math.abs(xx-px)<67 && Math.abs(yy-24-py)<25;
      label(g,name,xx,yy+(moveLabel?28:-24),18,ink,"center",true);
      const bar=$("match-bars").children[i];
      bar.querySelector("i").style.width=(score*100)+"%";
      bar.querySelector("b").textContent=score<.005?"<0.01":score.toFixed(2);
      return score;
    });
    circle(g,px,py,12,"#ff9b61",ink,2.5);circle(g,px,py,4,ink);

    const best=Math.max(...scores),closest=references[scores.indexOf(best)][0];
    print({"budget-v":"£"+x+"m","rating-v":(y/10).toFixed(1)+" / 10","reach-v":gamma,
      "film-note":closest+" is the closest match. "+(best<.1?"Even this score is low. Try a smaller gamma.":"Change gamma to see how much influence more distant films retain.")});
    const c=surface("bell",500,172);
    line(c,44,126,474,126,"#728782");line(c,44,126,44,18,"#728782");
    for(const t of [0,.5,1])label(c,t,34,126-t*105,14,grey,"right");
    for(const [gam,col] of [[1,"#8a9f9b"],[gamma,green]]){
      const sy=d=>126-105*Math.exp(-gam*(d/145)**2);
      for(let i=0;i<430;i+=2)line(c,44+i,sy(i),46+i,sy(i+2),col,col===green?3:1.8);
    }
    label(c,"Similarity",58,13,15,ink,"left",true);label(c,"Distance between films →",259,152,16,ink);
    $("curve-gamma").textContent="Green curve · gamma "+gamma;
  }
  drag("films",(x,y)=>{values({budget:Math.round((660*x-63)/5.6),rating:Math.round((356-418*y)/3.06)});film();});
  for(const id of ["reach","budget","rating"])$(id).oninput=film;
  const resetFilm=()=>{values({budget:43,rating:65,reach:0});film();};

  const configs=[
    ["linear","Linear","One straight cut. A useful first attempt."],
    ["poly","Polynomial","Combines measurements. A higher degree allows more bends."],
    ["rbf","RBF","Compares nearby points. Higher gamma shortens their reach."]
  ];
  const scale=2.08, pixel=v=>160+160*v/scale;
  let probe=[.15,.12],training,validation,models,cache="";
  $("comparison").innerHTML=configs.map(([kind,name,desc])=>
    '<div class="panel model"><h3>'+name+'</h3><p class="sub">'+desc+'</p>'+
    '<canvas role="img" tabindex="0" aria-label="'+name+' boundary. Click to test a point or use arrow keys." id="map-'+kind+'"></canvas>'+
    '<dl><div><dt>Training</dt><dd id="train-'+kind+'"></dd></div><div><dt>Validation</dt><dd id="check-'+kind+'"></dd></div>'+
    '<div><dt>Support vectors</dt><dd id="support-'+kind+'"></dd></div></dl><p class="guess" id="guess-'+kind+'"></p></div>'
  ).join("");

  // Sample each fitted score on a grid. Interpolate zero crossings for the boundary.
  function boundary(model) {
    const size=120, unit=320/size;
    const values=Array.from({length:size+1},(_,j)=>Float64Array.from({length:size+1},
      (_,i)=>model.score([scale*(2*i/size-1),scale*(1-2*j/size)])));
    const layer=document.createElement("canvas");layer.width=layer.height=640;
    const g=layer.getContext("2d");g.scale(2,2);
    const outline=new Path2D();
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const a=values[j][i],b=values[j][i+1],c=values[j+1][i+1],d=values[j+1][i];
      const score=(a+b+c+d)/4;
      g.fillStyle=score>=0?"#d9f0e8":"#ffe6d6";g.fillRect(i*unit,j*unit,unit+.6,unit+.6);
      const hits=[];
      if((a<0)!==(b<0))hits.push([i+a/(a-b),j]);
      if((b<0)!==(c<0))hits.push([i+1,j+b/(b-c)]);
      if((c<0)!==(d<0))hits.push([i+d/(d-c),j+1]);
      if((d<0)!==(a<0))hits.push([i,j+a/(a-d)]);
      if(hits.length===4 && (a<0)!==(score<0))hits.push(hits.shift());
      for(let k=0;k<hits.length;k+=2){
        outline.moveTo(unit*hits[k][0],unit*hits[k][1]);
        outline.lineTo(unit*hits[k+1][0],unit*hits[k+1][1]);
      }
    }
    g.strokeStyle=ink;g.lineWidth=1.9;g.lineCap="round";g.stroke(outline);
    return layer;
  }
  function refreshMaps() {
    for(const [i,m] of models.entries()){
      const k=configs[i][0],g=surface("map-"+k,320,320);
      g.drawImage(m.layer,0,0,320,320);
      if($("show-check").checked){
        g.globalAlpha=.47;
        for(const [x,y,t] of validation)mark(g,pixel(x),pixel(-y),t,2.5);
        g.globalAlpha=1;
      }
      training.forEach(([x,y,t],j)=>mark(g,pixel(x),pixel(-y),t,5.2,$("show-sv").checked && m.sv.includes(j)));
      const px=pixel(probe[0]),py=pixel(-probe[1]);
      circle(g,px,py,8,"white",ink,2);circle(g,px,py,3.4,ink);
      const guess=m.predict(probe)>0?"A":"B";
      $("guess-"+k).textContent="Your point → Group "+guess;
      $("guess-"+k).dataset.group=guess;
      $("map-"+k).setAttribute("aria-label",configs[i][1]+" boundary. New point in group "+guess+". Move it with arrow keys.");
    }
  }
  function kernelLab() {
    const pattern=$("pattern").value,C=power("all-c"),gamma=power("gamma"),degree=num("degree");
    const key=[pattern,C,gamma,degree].join("/");
    if(cache!==key){
      cache=key;
      training=SVM.sample(pattern,36,73);validation=SVM.sample(pattern,120,450);
      print({"all-c-v":C,"gamma-v":gamma,"degree-v":degree});
      models=configs.map(([kind])=>{
        const model=SVM.fit(training,{kind,C,gamma,degree});
        const hits=set=>set.filter(p=>model.predict(p)===p[2]).length;
        model.hits=hits(validation);model.layer=boundary(model);
        print({["train-"+kind]:hits(training)+" / 36",["check-"+kind]:model.hits+" / 120",["support-"+kind]:model.sv.length});
        return model;
      });
      const best=Math.max(...models.map(m=>m.hits));
      const leaders=configs.filter((_,i)=>models[i].hits===best).map(a=>a[1]);
      const note=leaders.length===3?"All three models tie":leaders.length===2?leaders.join(" and ")+" tie for first place":leaders[0]+" leads";
      const prompts={rings:"Can a straight line keep the inside separate from the outside?",moons:"Follow the gap between the crescents. Which line can bend around it?",islands:"Try raising gamma until the regions break into small islands. What happens on new points?",linear:"If two models do equally well, which rule would be easier to explain?"};
      $("compare-note").textContent=note+" on these validation points with "+best+" of 120 correct. "+prompts[pattern];
    }
    refreshMaps();
  }
  let renderRequest;
  for(const id of ["all-c","degree","gamma","pattern","show-check","show-sv"]){
    $(id).oninput=()=>{cancelAnimationFrame(renderRequest);renderRequest=requestAnimationFrame(kernelLab);};
  }
  for(const [k] of configs) {
    drag("map-"+k,(x,y)=>{probe=[clamp((x*2-1)*scale,-1.95,1.95),clamp((1-y*2)*scale,-1.95,1.95)];refreshMaps();});
    $("map-"+k).onkeydown=e=>{
      const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
      if(!moves[e.key])return;
      e.preventDefault();probe=probe.map((v,i)=>clamp(v+.1*moves[e.key][i],-1.95,1.95));refreshMaps();
    };
  }
  $("kernel-reset").onclick=()=>{
    values({pattern:"rings","all-c":3,gamma:0,degree:2});
    $("show-sv").checked=$("show-check").checked=false;probe=[.15,.12];kernelLab();
  };

  // The challenge uses the same observations, C and seed as Compare kernels.
  const practice=SVM.sample("moons",36,73),fresh=SVM.sample("moons",120,450);
  let mission=1,previousTry=null,trials=[];
  function challenge(){
    if(!trials.length){
      for(let j=-15;j<=20;j++){
        const gamma=Number((10**(j/10)).toPrecision(2)),r=SVM.fit(practice,{C:2,kind:"rbf",gamma});
        const hits=set=>set.filter(row=>row[2]===r.predict(row)).length;
        trials.push({gamma,r,train:hits(practice),check:hits(fresh)});
      }
    }
    const idx=num("trial-gamma")+15,z=trials[idx],g=surface("trial-view",320,320);
    if(!z.map)z.map=boundary(z.r);
    g.drawImage(z.map,0,0,320,320);
    if($("trial-check").checked)for(const [x,y,t] of fresh){
      g.globalAlpha=.55;mark(g,pixel(x),pixel(-y),t,2.4);g.globalAlpha=1;
      if(z.r.predict([x,y])!==t)circle(g,pixel(x),pixel(-y),4.8,"#ffffff00","#a11a38",1.2)
    }
    for(const [x,y,t] of practice)mark(g,pixel(x),pixel(-y),t,5.2);
    const pct=(n,k)=>Math.round(n*1000/k)/10;
    print({"trial-gamma-v":z.gamma,"trial-train":z.train+" / 36","trial-valid":z.check+" / 120",
      "trial-caption":$("trial-check").checked?"Large shapes are practice points. Small shapes are new. Red rings mark mistakes on new points.":"Only the 36 training examples are visible. The validation score still uses all 120 new examples.",
      "trial-feedback":pct(z.train,36)+"% on training and "+pct(z.check,120)+"% on validation. "+(z.train===36&&z.check<100?"Tiny regions fit the training set but leave many new points on the wrong side.":z.check>=118?"This boundary also works well on new examples.":"Try another reach. Keep the training data fixed."),
      "mission":mission===1?"1. Make the model overfit":mission===2?"2. Rescue the model":"Both challenges complete",
      "save-trial":mission===3?"Try again ↻":"Check my model →",
      "trial-history":previousTry?"Your first model at gamma "+previousTry.gamma+" scored "+previousTry.check+"/120. This fit gets "+z.check+"/120.":"As you move the slider, the vertical marker follows your model."});
    pressed("[data-trial]","trial",num("trial-gamma"));
    const c=surface("trial-curve",480,220),X=i=>45+410*i/35,Y=q=>175-155*q;
    for(const n of [0,.5,1]){line(c,45,Y(n),455,Y(n),"#c5d2d0");label(c,100*n+"%",39,Y(n),13,grey,"right")}
    for(const j of [0,5,15,20,25,35])label(c,trials[j].gamma,X(j),191,13);
    label(c,"Gamma →",254,210,14);
    line(c,X(idx),13,X(idx),175,ink,1.5);
    for(const [key,k,col,dash] of [["train",36,green,[]],["check",120,accent,[5,5]]]){
      c.beginPath();trials.forEach((row,i)=>c[i?"lineTo":"moveTo"](X(i),Y(row[key]/k)));c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=3;c.stroke();c.setLineDash([]);
      circle(c,X(idx),Y(z[key]/k),4.8,col,"#fff",1);
    }
  }
  function trialInput(){$("mission-note").textContent=mission===2?"Aim for 118 or more new points correct. Keep all 36 training points correct.":mission===3?"You recovered performance on fresh examples. Compare your other settings.":"";challenge()}
  for(const b of list("[data-trial]"))b.onclick=()=>{values({"trial-gamma":b.dataset.trial});trialInput()};
  $("trial-gamma").oninput=trialInput;$("trial-check").onchange=challenge;
  $("challenge-reset").onclick=()=>{mission=1;previousTry=null;values({"trial-gamma":0});$("trial-check").checked=true;trialInput()};
  $("save-trial").onclick=()=>{
    const z=trials[num("trial-gamma")+15],note=$("mission-note");
    if(mission===3){$("challenge-reset").click();return}
    if(mission===1){
      if(z.train===36&&z.check<100){previousTry=z;mission=2;note.textContent="You made it overfit. Now get at least 118 new points right while keeping all 36 training points correct."}
      else note.textContent="Aim for 36 training points but fewer than 100 new ones correct. Try a much larger gamma.";
    }else if(z.train===36&&z.check>=118){mission=3;note.textContent="You recovered "+(z.check-previousTry.check)+" correct predictions on new points with the same training data. Explain why a wider reach helped."}
    else note.textContent="Try a less local reach. Aim for 36/36 and at least 118/120.";
    challenge();
  };

  // Question, choices, answer, explanation, activity, optional diagram key.
  const questions=[
    ["Which road leaves the most room on both sides?",["Road A","Road B","Both leave the same room"],1,"B sits halfway between the two nearest rows. Both roads classify the homes correctly, but B has more clearance.","margin","roads"],
    ["The two ringed homes touch the edges. Which move could force a different road?",["Move the distant home farther away","Change the background colour","Move a ringed home into the strip"],2,"A support vector at an edge limits the width. Moving it in can change the best road.","margin","support"],
    ["Only the east–west position matters. Which road can you use?",["A vertical road","A horizontal road","A road that bends around each house"],0,"A vertical line separates left from right regardless of height.","rotate","orientation"],
    ["Where is the teal home?",["Safe, with no penalty","Correct side, with a penalty","Wrong side"],1,"It is above the centre but below the teal edge. The prediction is correct and the slack is 0.5.","slack","inside"],
    ["Two homes share exactly the same measurements but have opposite labels. What will a much larger C do?",["Guarantee two correct labels","Erase one home","Make violations more costly while a conflict remains"],2,"One location gets one prediction. Increasing the penalty cannot give it two different labels.","soft"],
    ["When a clear road is possible, what happens as C becomes very large?",["Slack can reach zero while the road keeps a positive width","The road must shrink to zero","All support vectors disappear"],0,"The widest road with no violations is the hard-margin solution.","soft"],
    ["A home is 2 blocks west of school. After squaring its position, how high is it?",["−4","4","2"],1,"Multiply −2 by −2 to get 4. Both ends of the street rise.","lift","row"],
    ["At height 2.5, how many places on the street change from one prediction to the other?",["One","None","Two"],2,"The line crosses the U-shaped curve twice, near −1.58 and +1.58.","lift","curve"],
    ["The two calculations give 42. What is 42?",["A comparison score for this pair","A 42% probability of walking","The number of support vectors"],0,"The kernel computes the same comparison as the explicit features. Several weighted comparisons contribute to a prediction.","trick"],
    ["Which change lets each RBF support vector influence more distant homes?",["Increase gamma","Decrease gamma","Increase the number of colours"],1,"A smaller gamma makes similarity fade more slowly with distance.","similarity"],
    ["Which model would you choose for another set of similar homes?",["A, because its training score is perfect","Both must work equally well","B, because it got more new cases right"],2,"Both scored 36/36 in training. B did better on examples kept out of fitting. Save a separate test set for the final check.","challenge","comparison"]
  ];
  function quizPicture(){
    const el=$("quiz-view"),key=questions[question]?.[5];el.hidden=!key;if(!key)return;
    const g=surface("quiz-view",640,174);
    const bg=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    let alt="";
    if(key==="roads"){
      for(const [cx,b,title] of [[158,56,"A"],[482,92,"B"]]){
        label(g,title,cx,14,18,ink,"center",true);
        for(const x of [-80,0,80]){house(g,cx+x,37,1,10);house(g,cx+x,147,-1,10)}
        line(g,cx-134,b,cx+134,b,ink,4);
      }alt="A lies close to the top row of houses. B sits midway between the rows.";
    }else if(key==="inside"||key==="support"){
      bg(18,44,604,86,"#ffecb5");line(g,18,87,622,87,ink,3);
      for(const y of [44,130])line(g,18,y,622,y,gold,2,[6,6]);
      if(key==="inside"){house(g,316,65,1,14,true);label(g,"Teal edge",30,29,17,green,"left",true);label(g,"Centre",30,103,17,ink,"left",true);alt="The teal house is halfway between the centre and its own edge."}
      else{house(g,118,17,1,11);house(g,240,44,1,12,true);house(g,410,130,-1,12,true);house(g,541,152,-1);alt="Two ringed houses touch opposite road edges. Other homes lie farther away."}
    }else if(key==="orientation"){
      for(const y of [33,83,133])for(const x of [85,195,445,555])house(g,x,y,x<300?1:-1,14);
      label(g,"West",27,84,16);label(g,"East",608,84,16);alt="All teal homes are west of all orange homes. Both groups have identical heights.";
    }else if(key==="row"||key==="curve"){
      const f=x=>key==="row"?85:143-7.8*x*x;
      line(g,36,143,604,143,grey);if(key==="curve"){line(g,36,f(Math.sqrt(mid)),604,f(Math.sqrt(mid)),ink,2.5);for(let i=-80;i<80;i++)line(g,320+3*i,f(i/20),323+3*i,f((i+1)/20),"#7a9690",2)}
      for(const [x,t] of street){mark(g,320+60*x,f(x),t,8);label(g,fmt(x),320+60*x,158,15)}
      if(key==="row")label(g,"This home",200,42,18,ink,"center",true);
      alt=key==="row"?"Nine homes from minus four to four. The selected home is at minus two.":"A U-shaped curve dips below a horizontal divider and rises above it on both sides.";
    }else{
      for(const [i,n] of [93,120].entries()){
        const y=10+83*i;label(g,i?"B":"A",32,y+33,22,ink,"center",true);
        for(const [j,v,k,c] of [[0,36,36,green],[1,n,120,accent]]){
          bg(72,y+34*j,293*v/k,22,c);label(g,(j?"Validation ":"Training ")+v+" / "+k,396,y+11+34*j,17,ink,"left",true)}
      }alt="Both get 36 of 36 training cases correct. A gets 93 of 120 validation cases and B gets 120.";
    }
    el.setAttribute("aria-label",alt);
  }
  let question=0,score=0;
  function quiz(){
    const done=question===questions.length;
    $("choices").replaceChildren();$("feedback").replaceChildren();$("advance").hidden=true;
    print({"q-number":done?"Complete":"Question "+(question+1)+" of "+questions.length,score:score+" correct",
      question:done?"You scored "+score+" out of "+questions.length+".":questions[question][0]});
    quizPicture();
    if(done){$("feedback").textContent=score===questions.length?"You solved every question. Can you explain why one line gave two cut-offs?":"Review the experiments, then try the questions again.";return;}
    const [,choices,answer,explanation,activity]=questions[question];
    choices.forEach((text,j)=>{
      const b=document.createElement("button");b.innerHTML="<b>"+"ABC"[j]+"</b>"+text;
      b.onclick=()=>{
        if(!$("advance").hidden)return;
        if(j===answer)score++;
        else b.className="wrong";
        [...$("choices").children].forEach((btn,i)=>{btn.disabled=true;if(i===answer)btn.className="right";});
        const link=document.createElement("a");link.href="#"+activity;link.textContent="Revisit the activity";
        $("feedback").append((j===answer?"Correct. ":"The answer is "+"ABC"[answer]+". ")+explanation+" ",link);
        $("advance").hidden=false;
        print({score:score+" correct",advance:question===questions.length-1?"See my result →":"Next question →"});
      };
      $("choices").append(b);
    });
  }
  $("advance").onclick=()=>{question++;quiz();$("question").focus();};
  $("restart").onclick=()=>{score=question=0;quiz();$("question").focus();};

  const tabs=list("#tabs a"),parts=list("#parts a"),lessons=list(".lesson"),visited=new Set();
  const draws={road,margin,rotate:vector,soft,slack,lift,trick,similarity:influence,kernels:kernelLab,challenge,quiz:quizPicture};
  let current="road";
  function show(focus){
    const hash=location.hash.slice(1);
    if(hash==="lesson"&&focus){$("lesson").focus();return}
    if(focus&&hash&&hash!=="town"&&!lessons.some(p=>p.id===hash)&&$(hash)){for(let e=$(hash);e;e=e.parentElement)if(e.tagName==="DETAILS")e.open=true;$(hash).scrollIntoView({block:"start"});return;}
    current=hash==="town"?"lift":lessons.some(p=>p.id===hash)?hash:"margin";
    stopLift();cancelAnimationFrame(renderRequest);
    lessons.forEach(p=>p.hidden=p.id!==current);
    const step=lessons.findIndex(p=>!p.hidden),part=+tabs[step].dataset.part;
    visited.add(step);
    parts.forEach((a,i)=>i===part?a.setAttribute("aria-current","step"):a.removeAttribute("aria-current"));
    tabs.forEach((a,i)=>{a.hidden=+a.dataset.part!==part;if(i===step)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
    $("part").textContent="Activity "+(step+1)+" of "+tabs.length;
    $("steps").innerHTML=tabs.map((_,i)=>'<i class="'+(i===step?"current":visited.has(i)?"passed":"")+'"></i>').join("");
    if(current==="lift"&&(hash==="town")!==(liftKind==="circle")){
      liftKind=hash==="town"?"circle":"row";resetLift()
    }else draws[current]();
    if(focus){$(current).querySelector("h2").focus({preventScroll:true});$(current).scrollIntoView({block:"start"})}
  }
  let resize;
  window.addEventListener("resize",()=>{cancelAnimationFrame(resize);resize=requestAnimationFrame(()=>{if($(current).getClientRects().length)draws[current]()})});
  window.addEventListener("hashchange",()=>show(true));
  changeScene(true);quiz();show(false);
})();
