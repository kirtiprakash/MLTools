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
  function fruitPlot(id,rows,m,b,margin,sv,handle,star,wrong) {
    const g=surface(id,720,456);
    const yAt=(x,off=0)=>Y((x-382)/89*m+b+off*Math.hypot(m,1));
    const left=65,right=701,top=12,bottom=410;
    const size=$(id).clientWidth<450?19:15;
    g.save();g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip();
    g.fillStyle="#fff4eb";g.fillRect(left,top,right-left,bottom-top);
    poly(g,[[left,top],[right,top],[right,yAt(right)],[left,yAt(left)]],"#e7f5ef");
    for(let i=-3;i<=3;i++)line(g,X(i),top,X(i),bottom,"#163a3514",1);
    for(let i=-2;i<=2;i++)line(g,left,Y(i),right,Y(i),"#163a3514",1);
    if(margin>0){
      poly(g,[[left,yAt(left,margin)],[right,yAt(right,margin)],[right,yAt(right,-margin)],[left,yAt(left,-margin)]],"#ffe9aacc");
      for(const d of [-margin,margin])line(g,left,yAt(left,d),right,yAt(right,d),"#9e741f",2,[7,7]);
    }
    line(g,left,yAt(left),right,yAt(right),ink,3.6);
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
      if(i===star) {
        const pts=Array.from({length:10},(_,k)=>{const a=k*Math.PI/5-half,r=k%2?7:15;return[px+Math.cos(a)*r,py+Math.sin(a)*r];});
        if(sv.includes(i))circle(g,px,py,19,"#ffffffc9",ink,2);
        poly(g,pts,"#fb914c","#993c16",2);
      }else mark(g,px,py,t,9.2,sv.includes(i));
      if(wrong.includes(i)){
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
    label(g,"Lighter",left,435,size,grey,"left");
    label(g,"Weight →",383,435,size+1,ink,"center",true);
    label(g,"Heavier",right,435,size,grey,"right");
    g.save();g.translate(28,211);g.rotate(-half);label(g,"Sweetness →",0,0,size+1,ink,"center",true);g.restore();
  }
  let movement="base",automatic=false,rows=SVM.fruit,optimal=SVM.fit(rows,{C:100});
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
      note=movement==="far"?"The distant apple moved. The same points still hold the edges, so the line stayed in place.":
        movement==="near"?"The apple moved into the gap. The line shifted and the gap narrowed from "+(2/norm(original)).toFixed(2)+" to "+gap.toFixed(2)+" units.":
        "The rings mark "+optimal.sv.length+" support vectors. They touch the dashed edges and set the widest possible gap.";
    }else if(wrong.length){
      note="The crosses mark fruit on the line or on the wrong side. Try changing the tilt before moving the line up or down.";
    }else if(nearBest)note="You found the widest gap to within 1%. Compare your line with the SVM and look for the points touching the edges.";
    else note="All "+rows.length+" are correct. Can you make the yellow strip wider? A wider gap leaves more room for small changes in the measurements.";
    print({"height-v":Math.abs(b)<.005?"Centred":Math.abs(b).toFixed(2)+(b>0?" up":" down"),"tilt-v":Number(angle.toFixed(1))+"°",
      sorted:(rows.length-wrong.length)+" / "+rows.length,gap:gap.toFixed(2),"margin-note":note,
      "margin-caption":automatic?"Dark rings show the support vectors. Try the point experiments below, or drag the line to try again.":"Drag the round handle to move the line. Use the tilt slider to change its angle.",
      "best":automatic?"Try your own line":"Show the widest margin →"});
    pressed("[data-move]","move",automatic?movement:"");
    fruitPlot("margin-view",rows,m,b,gap/2,automatic?optimal.sv:[],!automatic,-1,wrong);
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

  function soft() {
    const C=power("cost"),special=$("outlier").checked;
    const a=special?[...SVM.fruit,[-2.8,-.62,-1]]:SVM.fruit;
    const r=SVM.fit(a,{C}),scores=a.map(p=>p[2]*r.score(p));
    const wrong=a.flatMap((p,i)=>r.predict(p)!==p[2]?[i]:[]);
    const inside=scores.filter(v=>Math.abs(v)<1-1e-5).length;
    const v=scores.at(-1);
    const note=special?(v<0?"The orange is on the apple side. The SVM accepts this mistake to keep a wider margin.":v<.99999?
      "The orange is on the correct side but inside the strip. It still carries a penalty.":"The orange has reached its own edge or gone beyond it. Its penalty is zero.") :
      "Without the unusual orange, a straight line can separate these groups. Turn it back on to compare the widths.";
    print({"cost-v":C,mistakes:wrong.length+" / "+a.length,width:(2/norm(r)).toFixed(2),
      "soft-caption":r.sv.length+" support vectors are circled. "+inside+(inside===1?" point lies":" points lie")+" strictly inside the margin. "+(special?"The star is the extra orange.":"The extra orange is hidden."),
      "soft-note":note,hinge:special?"For the unusual orange, y f(x) = "+v.toFixed(2)+". Its hinge loss is "+Math.max(0,1-v).toFixed(2)+".":"Switch on the extra orange to calculate its hinge loss."});
    pressed("[data-cost]","cost",num("cost"));
    fruitPlot("soft-view",a,slope(r),intercept(r),1/norm(r),r.sv,false,special?a.length-1:-1,wrong);
  }
  $("cost").oninput=soft;$("outlier").onchange=soft;
  list("[data-cost]").forEach(b=>b.onclick=()=>{$("cost").value=b.dataset.cost;soft();});
  $("soft-reset").onclick=()=>{$("outlier").checked=true;$("cost").value=-10;soft();};

  // A single explicit feature changes continuously as the learner lifts the points.
  const row=[-3,-2.53,-1.84,-.72,0,.72,1.84,2.53,3];
  const rings=[...Array.from({length:12},(_,i)=>[.88*Math.cos(i*tau/12),.88*Math.sin(i*tau/12),-1]),
    ...Array.from({length:6},(_,i)=>[.32*Math.cos(i*tau/6),.32*Math.sin(i*tau/6),1]),[0,0,1]];
  let liftKind="row",frame=0,turnStart;
  function drawRow(a,b,u) {
    const x=v=>260+71*v, h=v=>284-u*26*v*v;
    const cut=1.30;
    line(a,20,170,500,170,"#8da19d",2);
    if(u>0){
      a.fillStyle="#cfebe1";a.fillRect(x(-cut),123,x(cut)-x(-cut),94);
      for(const t of [-cut,cut])line(a,x(t),100,x(t),238,ink,2,[6,5]);
      label(a,"Middle group",260,82,18,green,"center",true);
    }
    for(const v of row)mark(a,x(v),170,Math.abs(v)<cut?1:-1,9);
    for(const [v,name] of [[-3,"Left"],[0,"0"],[3,"Right"]])label(a,name,x(v),255,17);
    label(a,"Position on the line",260,310,18,ink,"center",true);
    line(b,20,284,500,284,"#a2b4af",1.5);
    if(u>0){
      const level=h(cut);
      b.fillStyle="#ddf0e8";b.fillRect(20,level,480,284-level);
      line(b,20,level,500,level,ink,2.7,[7,5]);
      for(const v of row)line(b,x(v),284,x(v),h(v),"#93aaa1",1.25,[4,4]);
      if(u>.50)label(b,"New dividing line",260,level-20,17,ink,"center",true);
    }
    for(let j=-300;j<300;j+=2)line(b,x(j/100),h(j/100),x((j+2)/100),h((j+2)/100),"#89ab9f",2);
    for(const v of row)mark(b,x(v),h(v),Math.abs(v)<cut?1:-1,9);
    if(!u)label(b,"Press Lift to add height",260,137,21,green,"center",true);
    label(b,"Position stays the same",260,319,17,grey);
  }
  function drawRing(a,b,u) {
    const rad=num("rotate")*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad);
    const P=(x,y,z=0)=>[260+(x*co-y*si)*148,228+(x*si+y*co)*59-z*149];
    const floor=([x,y])=>[260+x*164,174+y*164];
    const boundary=Math.sqrt(1-.55);
    circle(a,260,174,164,"#fdf0e6","#d8e2de",1.5);
    if(u>0)circle(a,260,174,164*boundary,"#d9f0e7",ink,2.7);
    for(const pt of rings)mark(a,...floor(pt),pt[2],9);
    function disc(z,color,border) {
      poly(b,Array.from({length:64},(_,k)=>P(Math.cos(k*tau/64),Math.sin(k*tau/64),z)),color,border,1.4);
    }
    disc(0,"#e6edeb","#b2c6bf");
    for(let i=-3;i<=3;i++){
      const v=i/4,d=Math.sqrt(1-v*v);
      line(b,...P(v,-d),...P(v,d),"#ccdad5",1);
      line(b,...P(-d,v),...P(d,v),"#ccdad5",1);
    }
    const points=rings.map(([x,y,t])=>({x,y,t,z:u*(1-x*x-y*y)})).sort((v,w)=>P(v.x,v.y)[1]-P(w.x,w.y)[1]);
    for(const {x,y,z} of points)line(b,...P(x,y),...P(x,y,z),"#8aaba1",1.3,[4,4]);
    for(const {x,y,z,t} of points)if(t<0)mark(b,...P(x,y,z),t,9);
    if(u>0){
      disc(u*.55,"#85c9bb61",green);
      const [xx,yy]=P(co,-si,u*.55);
      line(b,xx,yy,xx+23,yy-16,green,1.4);
      label(b,"Plane",xx+26,yy-25,16,green,"center",true);
    }
    for(const {x,y,z,t} of points)if(t>0)mark(b,...P(x,y,z),t,9);
    label(b,u?"Drag to rotate the view":"Press Lift to add height",260,u?325:77,18,green,"center",true);
  }
  function lift(announce=true) {
    const isRow=liftKind==="row",u=num("lift-level")/100;
    const a=surface("original",520,351),b=surface("lifted",520,351);
    if(isRow)drawRow(a,b,u);else drawRing(a,b,u);
    $("lifted").style.cursor=isRow?"default":"grab";
    $("lifted").style.touchAction=isRow?"pan-y":"none";
    $("rotate-tools").hidden=isRow;
    pressed("[data-lift]","lift",liftKind);
    print({"lift-v":Math.round(u*100)+"%","rotate-v":num("rotate")+"°",
      "play-lift":frame?"Pause":u===1?"↻ Replay lift":"▶ Lift the points",
      "lift-prompt":isRow?"The circles sit between two sets of diamonds. Can a single cut on the number line separate them? Press Lift to raise the points. Those further from zero rise higher.":
        "The circles sit inside a ring of diamonds. Lift points near the centre higher than those at the edge. Rotate the result to look from the side.",
      "lift-title":isRow?"Add height to a row":"Add height to a flat pattern",
      "original-caption":isRow?(u?"The new rule gives two cutoffs on the original line.":"A single cut leaves diamonds on the same side as circles."):
        (u?"The flat divider becomes a circle in the original view.":"A straight line cannot enclose the middle group."),
      "lifted-caption":!u?"The same points start at the same height.":isRow?"The outer diamonds rise faster. A horizontal line separates the two groups.":"The circles rise above the transparent sheet. The diamonds stay below it.",
      "lift-maths":isRow?"Optional maths · Replace x with (x, x²). At full lift the line is at height 1.69, so it meets the curve at x = −1.3 and +1.3.":"Optional maths · At full lift add z = 1 − (x² + y²). The plane z = 0.55 gives the circle x² + y² = 0.45."});
    if(announce)$("lift-note").textContent=u===0?"The original measurements stay fixed throughout the experiment. Watch what changes when you give each point one extra measurement.":
      isRow?"A point at −3 and one at +3 both reach height 9 at full lift. Both are 3 steps from the centre. Multiply 3 by itself to get 9. This is called squaring.":"A flat dividing sheet is called a plane. Here the plane makes one simple decision based on height. Viewed from above, that decision gives a curved boundary.";
  }
  function pauseLift(){cancelAnimationFrame(frame);frame=0;}
  function resetLift(){pauseLift();values({"lift-level":0,rotate:-22});lift();}
  $("play-lift").onclick=()=>{
    if(frame){pauseLift();lift();return;}
    if(num("lift-level")===100)$("lift-level").value=0;
    if(reduced.matches){$("lift-level").value=100;lift();return;}
    const start=performance.now(),from=num("lift-level");
    function tick(now) {
      const u=clamp(from+(now-start)/22,0,100);
      $("lift-level").value=Math.round(u);
      frame=u<100?requestAnimationFrame(tick):0;
      lift(!frame);
    }
    frame=requestAnimationFrame(tick);
  };
  $("lift-level").oninput=()=>{pauseLift();lift();};
  $("rotate").oninput=()=>lift(false);
  $("lift-reset").onclick=resetLift;
  list("[data-lift]").forEach(b=>b.onclick=()=>{liftKind=b.dataset.lift;resetLift();});
  drag("lifted",(x,y,type)=>{
    if(liftKind!=="circle")return;
    if(type==="pointerdown")turnStart=num("rotate")-x*270;
    $("rotate").value=((turnStart+x*270+540)%360)-180;lift(false);
  });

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
  $("film-reset").onclick=()=>{values({budget:43,rating:65,reach:0});film();};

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

  const questions=[
    ["Two lines sort every fruit correctly. Which one does a hard-margin SVM prefer?",
      ["The line with the steepest slope","The line with the widest clear strip","The line passing through the most fruit"],1,
      "The nearest fruit should be as far from the divider as possible. This leaves space on both sides.","margin"],
    ["A distant apple moves even further away from a fitted hard-margin boundary. What happens if the same support vectors stay in place?",
      ["The line stays in place","The line must follow the apple","The gap must close"],0,
      "The points holding the edges have stayed put. Moving this apple further away adds no new restriction.","margin"],
    ["An unusual orange is on the wrong side. What does increasing C do?",
      ["Removes the orange","Guarantees a perfect result on new fruit","Makes margin violations more costly"],2,
      "A larger C gives each violation more weight. The model may accept a narrower margin to reduce the penalty.","soft"],
    ["Diamonds sit at both ends of a row, with circles near zero. Why can adding height help?",
      ["It moves every point to the same place","It raises both outer groups above the middle","It changes diamonds into circles"],1,
      "Squaring a distance gives the same height on the left and right. One horizontal divider can then separate the groups.","lift"],
    ["You want an RBF kernel to give high similarity only to very close films. What should you try?",
      ["Increase gamma","Decrease gamma","Change the titles"],0,
      "A larger gamma makes the similarity score fall faster as distance grows.","similarity"],
    ["One model sorts every training point correctly but makes more mistakes on validation data. What should you investigate?",
      ["Whether the validation points can be deleted","Whether the colours affect training","Whether the model has overfit the training examples"],2,
      "Compare models on new examples. A very flexible boundary can follow details that do not repeat.","kernels"]
  ];
  let question=0,score=0;
  function quiz(){
    const done=question===questions.length;
    $("choices").replaceChildren();$("feedback").replaceChildren();$("advance").hidden=true;
    print({"q-number":done?"Complete":"Question "+(question+1)+" of "+questions.length,score:score+" correct",
      question:done?"You scored "+score+" out of "+questions.length+".":questions[question][0]});
    if(done){$("feedback").textContent=score===questions.length?"You have completed all six questions. Try explaining the margin to a classmate.":"Review the experiments, then try the questions again.";return;}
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

  const tabs=list("#tabs a"),lessons=list(".lesson");
  const draws={margin,soft,lift,similarity:film,kernels:kernelLab,quiz:()=>{}};
  let current="margin";
  function show(focus) {
    const hash=location.hash.slice(1);
    if(hash==="lesson" && focus){$("lesson").focus();return;}
    current=lessons.some(p=>p.id===hash)?hash:"margin";
    pauseLift();
    lessons.forEach(p=>p.hidden=p.id!==current);
    const step=lessons.findIndex(p=>!p.hidden);
    tabs.forEach((a,i)=>{if(i===step)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
    $("part").textContent="Activity "+(step+1)+" of "+tabs.length;
    $("steps").innerHTML=tabs.map((_,i)=>'<i class="'+(i===step?"current":i<step?"passed":"")+'"></i>').join("");
    draws[current]();
    if(focus){
      $(current).querySelector("h2").focus({preventScroll:true});
      document.querySelector("nav").scrollIntoView({block:"start"});
    }
  }
  let resize;
  window.addEventListener("resize",()=>{cancelAnimationFrame(resize);resize=requestAnimationFrame(()=>draws[current]());});
  window.addEventListener("hashchange",()=>show(true));
  quiz();show(false);
})();
