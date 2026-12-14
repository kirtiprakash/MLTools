/* Four views of one fixed dataset. The symmetric eigensolver is shared with the existing lab. */
(() => {
  'use strict';
  const $ = id => document.getElementById('dm-' + id);
  const rows = Array.from($('data').querySelectorAll('tbody tr'), tr =>
    [Number(tr.cells[1].textContent), Number(tr.cells[2].textContent)]);
  const {dot, mean, sum, eigen, pca, transpose} = Reduction;
  const n = rows.length, fit = pca(rows), data = fit.z;
  const pc = fit.scores, avg = transpose(rows).map(mean);
  const dist = ([x,y],[a,b]) => Math.hypot(x-a,y-b);
  const distances = data.map(a => data.map(b => dist(a,b)));
  const square = x => x*x;
  const D2 = distances.map(row => row.map(square));
  const directions = fit.axes.map(axis => axis.v);
  const length = x => Math.sqrt(dot(x,x));
  const range = (count, f) => Array.from({length:count},(_,i) => f(i));
  function centred(matrix) {
    const means = matrix.map(mean), grand = mean(means);
    return matrix.map((row,i) => row.map((x,j) => x - means[i] - means[j] + grand));
  }
  function orient(axis, index) {
    // Reflect the whole axis, including the dual coefficients, to make comparisons easier.
    const sign = dot(axis.v,pc.map(row => row[index])) < 0 ? -1 : 1;
    const vec = axis.v.map(x => x*sign), scale = Math.sqrt(axis.value);
    return {scores:vec.map(x => x*scale), dual:vec.map(x => x/scale)};
  }
  const gram = centred(D2).map(r => r.map(x => -x/2));
  const mds = transpose(eigen(gram).slice(0,2).map((a,k) => orient(a,k).scores));
  function kernel(kind,width) {
    const rbf = kind === 'rbf';
    const sim = (p,q) => rbf ? Math.exp(-square(dist(p,q)/width)/2) : dot(p,q);
    const K = data.map(p => data.map(q => sim(p,q)));
    const spectrum = eigen(centred(K)), first = spectrum[0];
    const {scores,dual} = orient(first,0);
    const means = K.map(mean), grand = mean(means);
    function score(p) {
      const comparisons = data.map(q => sim(p,q)), m = mean(comparisons);
      return dot(dual, comparisons.map((x,j) => x - m - means[j] + grand));
    }
    const share = first.value / sum(spectrum.map(a => Math.max(a.value,0)));
    return {K,scores,score,share,rbf};
  }
  // A two-dimensional ICA demonstration using population whitening and excess kurtosis.
  const scales = transpose(pc).map(col => length(col)/Math.sqrt(n));
  const white = pc.map(r => r.map((x,k) => x/scales[k]));
  function rotate(degrees) {
    const a = degrees*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
    const axes = [[c,s],[-s,c]];
    const points = white.map(p => axes.map(v => dot(p,v)));
    const cols = transpose(points);
    const kurt = cols.map(col => mean(col.map(x => x**4))-3);
    return {degrees,axes,points,kurt,contrast:dot(kurt,kurt),
      correlation:dot(cols[0],cols[1])/(length(cols[0])*length(cols[1]))};
  }
  const best = range(91,i => rotate(i-45)).reduce((a,b) => a.contrast >= b.contrast ? a : b);
  let first=8, second=7, components=1, dims=1, kind='rbf', currentKernel, cachedKey;
  const blue='#174a8b', teal='#176477', red='#b7151c', gold='#916719',
    grey='#52647d', grid='#e1e5eb', navy='#10254a';
  const fmt = (x,k=2) => (Math.abs(x)<.5*10**-k?0:x).toFixed(k).replace('-','−');
  const signed = x => (x>=.005?'+':'') + fmt(x);
  const pct = x => fmt(100*x,1)+'%';
  const pair = (r,k=2) => '('+r.map(x=>fmt(x,k)).join(', ')+')';
  const set = (id,t) => { $(id).textContent=t; };
  const summary = () => 'People '+(first+1)+' and '+(second+1);
  const line=(x,y,u,v,col=grid,w=1,dash='')=>
    `<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
  const txt=(x,y,t,col=grey,align='middle',size=12)=>
    `<text x="${x}" y="${y}" fill="${col}" font-size="${size}" text-anchor="${align}">${t}</text>`;
  const dotMark=(x,y,r,fill,stroke='white',w=1.1)=>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  function mark(x,y,i) {
    if (i===first) return dotMark(x,y,5.7,red,'white',1.6);
    if (i===second) return `<path d="M${x} ${y-7}l7 7 -7 7 -7 -7Z" fill="${teal}" stroke="white" stroke-width="1.5"/>`;
    return dotMark(x,y,3.8,blue);
  }
  function draw(id,svg,description) {
    const el=$(id);
    el.innerHTML=svg;
    el.setAttribute('aria-label',description);
  }
  // Use equal scales so that slopes and lengths are meaningful in both panels.
  function plane(xLabel,yLabel,{raw=false,step=10}={}) {
    const X=x=>193+x*4.7*10/step, Y=y=>131-y*4.7*10/step;
    let svg='';
    for(let i=-2;i<=2;i++) {
      const v=i*step, c=i===0?'#a1b3c4':grid;
      svg+=line(X(v),13,X(v),249,c)+line(75,Y(v),311,Y(v),c)
        +txt(X(v),266,fmt(v+(raw?avg[0]:0),0))
        +txt(67,Y(v)+4,fmt(v+(raw?avg[1]:0),0),grey,'end');
    }
    svg+=txt(193,288,xLabel,navy,'middle',13)
      +'<g transform="translate(21 131) rotate(-90)">'+txt(0,0,yLabel,navy,'middle',13)+'</g>';
    function points(P) {
      return [...P.keys()].sort((a,b)=>Number(a===first||a===second)-Number(b===first||b===second))
        .map(i=>mark(X(P[i][0]),Y(P[i][1]),i)).join('');
    }
    function join(P) {
      const [x,y]=P[first], [u,v]=P[second];
      return line(X(x),Y(y),X(u),Y(v),navy,1.8,'4 3');
    }
    return {X,Y,svg,points,join};
  }
  const rawPlane=plane('Height (cm)','Arm span (cm)',{raw:true});
  function oneAxis(P,caption) {
    const X=x=>180+6.5*x, a=X(P[first][0]), b=X(P[second][0]);
    let svg=txt(180,40,caption,navy,'middle',14)+line(X(-25),149,X(25),149,grey,1.5);
    for(let t=-20;t<=20;t+=10)svg+=line(X(t),145,X(t),157,grey)+txt(X(t),175,fmt(t,0));
    svg+=txt(180,197,'Position (cm)',navy);
    for(const i of [first,second]) {
      const x=X(P[i][0]), left=x===Math.min(a,b);
      const tx=left?Math.max(47,x-6):Math.min(313,x+6);
      svg+=line(x,112,x,143,grey,1,'3 2')
        +txt(tx,100,signed(P[i][0]),i===first?red:teal,left?'end':'start',12);
    }
    svg+=line(a,112,b,112,gold,2);
    P.forEach(([t],i)=>{svg+=mark(X(t),149,i);});
    return svg+txt(180,244,'Gap on the line',grey)+txt(180,269,fmt(Math.abs(P[first][0]-P[second][0]))+' cm',navy,'middle',18);
  }
  function pcaView() {
    const {X,Y,svg,points}=rawPlane, [u,v]=directions[0];
    const projection = pc.map(([t])=>[t*u,t*v]);
    const display = components===1?projection:data;
    let s=svg+line(X(-24),Y(-24),X(24),Y(24),teal,2);
    if(components===1) {
      data.forEach(([x,y],i)=>{
        const [a,b]=projection[i];
        s+=line(X(x),Y(y),X(a),Y(b),i===first?red:i===second?teal:grey,1.3,'3 2')
          +dotMark(X(a),Y(b),2.9,'white',teal);
      });
    } else s+=line(X(-24),Y(24),X(24),Y(-24),gold,1.7,'6 3');
    const rebuilt=display[first].map((x,k)=>x+avg[k]);
    draw('original',s+points(data),summary()+'. Height and arm span with '+components+' principal directions.');
    const map=plane('PC1 (cm)','PC2 (cm)');
    const gap=dist(display[first],display[second]);
    draw('scores',components===1?oneAxis(pc,'PC1 scores'):map.svg+map.join(pc)+map.points(pc),
      summary()+' are '+fmt(gap)+' cm apart in the retained coordinates.');
    set('pc-score',signed(pc[first][0])+' cm');
    set('pc-est',pair(rebuilt,0)+' cm');
    set('pc-var',components===1?pct(fit.axes[0].value/fit.total):'100%');
    set('pca-text',summary()+' start '+fmt(distances[first][second])+' cm apart. '+
      (components===1?'Their PC1 scores are '+signed(pc[first][0])+' and '+signed(pc[second][0])+' cm. The gap shrinks to '+fmt(gap)+' cm.':
       'PC2 adds scores of '+signed(pc[first][1])+' and '+signed(pc[second][1])+' cm. Both original measurements are recovered.'));
  }

  // March over triangles of an input grid, interpolating where a score crosses a level.
  function contourLines(model) {
    const {X,Y}=rawPlane, size=62;
    const pts=range(size+1,i=>range(size+1,j=>{
      const x=-25+50*i/size, y=-25+50*j/size;
      return [X(x),Y(y),model.score([x,y])];
    }));
    const extent=Math.max(...model.scores.map(Math.abs));
    let svg='';
    for(const fraction of [-.9,-.6,-.3,0,.3,.6,.9]) {
      const level=fraction*extent;
      let d='';
      function triangle(a,b,c) {
        const under=a[2]<level;
        if ((b[2]<level)===under && (c[2]<level)===under) return;
        let pen='M';
        function edge(p,q) {
          if ((p[2]<level)===(q[2]<level)) return;
          const ratio=(level-p[2])/(q[2]-p[2]);
          d+=pen+(p[0]+ratio*(q[0]-p[0])).toFixed(2)+' '+(p[1]+ratio*(q[1]-p[1])).toFixed(2);
          pen='L';
        }
        edge(a,b);edge(b,c);edge(c,a);
      }
      for(let i=0;i<size;i++)for(let j=0;j<size;j++){
        const a=pts[i][j], b=pts[i+1][j], c=pts[i+1][j+1], e=pts[i][j+1];
        triangle(a,b,c);triangle(a,c,e);
      }
      svg+=`<path d="${d}" stroke="${fraction===0?gold:teal}" stroke-width="${fraction===0?2:fraction<0?1:2.2}" fill="none" stroke-linecap="round" opacity="${fraction<0 ? .72 : 1}" />`;
    }
    return svg;
  }
  function heatmap(K) {
    const low=Math.min(...K.flat(),0), high=Math.max(...K.flat());
    const colour=v=>{
      const alpha=Math.abs(v/(v<0?low:high)), end=v<0?[177,86,34]:[23,74,139];
      return 'rgb('+end.map(c=>Math.round(247+(c-247)*alpha)).join(',')+')';
    };
    let svg='';
    K.forEach((row,i)=>{
      svg+=txt(82+i*18,18,i+1,second===i?teal:grey,'middle',11)
        +txt(64,39+i*18,i+1,first===i?red:grey,'end',11);
      row.forEach((v,j)=>{
        svg+=`<rect x="${73+j*18}" y="${26+i*18}" width="17.7" height="17.7" fill="${colour(v)}"/>`;
      });
    });
    svg+=`<rect x="${73+second*18}" y="${26+first*18}" width="18" height="18" stroke="${red}" stroke-width="2.6" fill="none"/>`;
    for(let i=0;i<=100;i++)svg+=`<rect x="${80+i*2}" y="255" width="2.1" height="9" fill="${colour(low+(high-low)*i/100)}"/>`;
    return svg+txt(80,282,fmt(low,0))+txt(280,282,fmt(high,0))+txt(180,283,low<0?'Dot product (cm²)':'RBF similarity',navy);
  }
  function kernelView() {
    const width=Number($('width').value),key=kind+width;
    if(cachedKey!==key){
      currentKernel=kernel(kind,width);
      currentKernel.lines=contourLines(currentKernel);
      cachedKey=key;
    }
    const {scores,K,share,lines,rbf}=currentKernel;
    $('width').disabled=!rbf;
    set('width-val',rbf?width+' cm':'RBF only');
    const info=summary()+' score '+fmt(scores[first],3)+' and '+fmt(scores[second],3);
    draw('contours',rawPlane.svg+lines+rawPlane.points(data),info+(rbf?' on a curved RBF score surface.':' on the linear PCA ruler.'));
    draw('similarity',heatmap(K),'Matrix entry for row '+(first+1)+' and column '+(second+1)+' is '+fmt(K[first][second],3));
    set('k-pair',rbf?fmt(K[first][second],3):fmt(K[first][second],0)+' cm²');
    set('k-score',rbf?fmt(scores[first],3):signed(scores[first])+' cm');
    set('k-share',pct(share));
    set('kernel-text',info+(rbf?'. At a width of '+width+' cm, a distance of '+fmt(distances[first][second])+' cm gives a similarity of '+fmt(K[first][second],3)+'. These scores describe similarity patterns and have no centimetre units.':
      ' cm. The dot product of the centred measurements recovers ordinary PCA. The lines of equal score are straight and parallel.'));
  }
  function icaView() {
    const rotation=rotate(Number($('angle').value)), {axes,points,kurt,contrast,correlation}=rotation;
    const whitePlane=plane('Whitened PC1','Whitened PC2',{step:1});
    const map=plane('Component 1','Component 2',{step:1});
    let arrows='';
    axes.forEach(([x,y],i)=>{
      const col=i===0?teal:gold,X=whitePlane.X(2.18*x),Y=whitePlane.Y(2.18*y);
      arrows+=line(193,131,X,Y,col,2,i?'5 3':'')+
        `<path transform="translate(${X} ${Y}) rotate(${-Math.atan2(y,x)*180/Math.PI})" d="M0 0L-9 -4L-9 4Z" fill="${col}"/>`+
        txt(whitePlane.X(2.41*x),whitePlane.Y(2.41*y)+4,i+1,col);
    });
    draw('white-plot',whitePlane.svg+arrows+whitePlane.points(white),summary()+' after whitening. '+pair(white[first])+' and '+pair(white[second])+'.');
    draw('rotation',map.svg+map.points(points),summary()+' after rotation. '+pair(points[first])+' and '+pair(points[second])+'.');
    set('angle-val',fmt(rotation.degrees,0)+'°');
    set('i-values',pair(points[first]));
    set('i-corr',fmt(correlation,3));
    set('i-contrast',fmt(contrast,3));
    set('ica-text',summary()+' are at '+pair(points[first])+' and '+pair(points[second])+'. The excess kurtoses are '+fmt(kurt[0])+' and '+fmt(kurt[1])+'. '+
      (rotation.degrees===best.degrees?'This is the largest score on our 1° grid. It cannot prove independence.':'Try another angle. The shape score changes while correlation stays at zero.'));
  }
  function mdsView() {
    const coords=mds.map(row=>row.slice(0,dims));
    const gaps=coords.map(a=>coords.map(b=>length(a.map((x,i)=>x-b[i]))));
    const residual=sum(gaps.map((r,i)=>sum(r.map((d,j)=>square(d-distances[i][j])))));
    const stress=Math.sqrt(residual/sum(D2.flat()));
    const m=plane('MDS coordinate 1 (cm)','MDS coordinate 2 (cm)');
    const start=fmt(distances[first][second]), end=fmt(gaps[first][second]);
    draw('pair',rawPlane.svg+rawPlane.join(data)+rawPlane.points(data),summary()+' start '+start+' cm apart.');
    draw('map',dims===1?oneAxis(mds,'First MDS coordinate'):m.svg+m.join(mds)+m.points(mds),
      summary()+' are '+end+' cm apart on this map.');
    set('m-before',start+' cm');
    set('m-after',end+' cm');
    set('m-stress',pct(stress));
    set('mds-text',summary()+' go from '+start+' cm apart to '+end+' cm apart. '+
      (dims===1?'A line cannot preserve every distance. The first MDS coordinate matches PC1 because the input distances are Euclidean.':
       'Both coordinates together recover every pairwise distance to rounding precision. Rotating or reflecting this map would preserve those distances.'));
  }
  function render() {
    first=Number($('first').value)-1;second=Number($('second').value)-1;
    for(const [key,index] of [['first',second],['second',first]]) {
      Array.from($(key).options).forEach((option,i)=>{option.disabled=i===index;});
    }
    $('data').querySelectorAll('tbody tr').forEach((r,i)=>r.dataset.mark=i===first?'first':i===second?'second':'');
    for(const [key,value] of [['pc',components],['kernel',kind],['dim',dims]]) {
      document.querySelectorAll('.dm-lab [data-dm-'+key+']').forEach(button=>{
        button.setAttribute('aria-pressed',String(button.getAttribute("data-dm-"+key)===String(value)));
      });
    }
    pcaView();kernelView();icaView();mdsView();
  }
  for(const key of ['first','second']) $(key).addEventListener('change',render);
  document.querySelectorAll('.dm-lab .dm-tools button[data-dm-pc], .dm-lab button[data-dm-kernel], .dm-lab button[data-dm-dim]').forEach(button=>{
    button.addEventListener('click',()=>{
      if(button.dataset.dmPc) components=Number(button.dataset.dmPc);
      if(button.dataset.dmKernel) kind=button.dataset.dmKernel;
      if(button.dataset.dmDim) dims=Number(button.dataset.dmDim);
      render();
    });
  });
  $('width').addEventListener('input',kernelView);
  $('angle').addEventListener('input',icaView);
  $('white').addEventListener('click',()=>{$('angle').value=0;icaView();});
  $('search').addEventListener('click',()=>{$('angle').value=best.degrees;icaView();});
  $('reset').addEventListener('click',()=>{
    $('first').value=9;$('second').value=8;
    $('angle').value=best.degrees;$('width').value=6;
    components=1;dims=1;kind='rbf';render();
  });
  // The four experiments follow the same people even across topic boundaries.
  const head = document.querySelector('.dm-head');
  const home = head.parentElement;
  document.addEventListener('mltools:activity', event => {
    const slot = event.detail.node?.querySelector('.dm-slot') || home;
    if (slot !== head.parentElement) slot.append(head);
  });
  render();
})();
