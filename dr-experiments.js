/* Experiments use the same measured outputs as the companion notebooks.
   Only diagram coordinates are scaled for display. */
(() => {
  'use strict';
  const data = window.DRExperiments, digits = window.MLToolsDigitMaps;
  const el = key => document.getElementById('dp-' + key);
  const dm = key => document.getElementById('dm-' + key);
  const text = (id, message) => { el(id).textContent = message; };
  const navy = '#183957', teal = '#087872', orange = '#b74528';
  const colours = ['#215b98', '#b43837', '#006b70', '#a56c13', '#7454a1', '#44762b'];
  const line = (x,y,u,v,c='#d7e0e7',w=1) =>
    '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'"/>';
  const label = (x,y,s,anchor='middle',c=navy) =>
    '<text x="'+x+'" y="'+y+'" font-size="12" fill="'+c+'" text-anchor="'+anchor+'">'+s+'</text>';
  const point = (x,y,r,c,mark='circle') => {
    const shape = mark==='triangle' ? '<path d="M'+x+' '+(y-r*1.25)+'l'+r+' '+(2*r)+'h-'+(2*r)+'z"' :
      mark==='diamond' ? '<path d="M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'z"' :
      '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"';
    return shape+' fill="'+c+'" stroke="white" stroke-width=".55"/>';
  };
  function watch(keys, draw) {
    for (const key of keys) el(key).addEventListener('change',draw);
    draw();
  }

  // Use actual measurements and the current settings of all four methods.
  const people = Array.from(dm('data').querySelectorAll('tbody tr'), r =>
    [Number(r.cells[1].textContent),Number(r.cells[2].textContent)]);
  const fit = Reduction.pca(people);
  const sigma = Math.hypot(...fit.scores.map(row=>row[0]));
  text('lambda',fit.axes[0].value.toFixed(2)+' cm²');
  text('singular',sigma.toFixed(3)+'² / 11 ≈ '+(sigma*sigma/11).toFixed(2)+' cm²');
  // Exclude the selected person. Keep the source row order for exact ties.
  function nearestRows(table, ref, list) {
    const ranked=table.map((row,i)=>({
      i, distance:Math.hypot(...row.map((v,j)=>v-table[ref][j]))
    })).filter(r=>r.i!==ref).sort((u,v)=>u.distance-v.distance||u.i-v.i).slice(0,3);
    el(list).replaceChildren(...ranked.map(({i,distance})=>{
      const item=document.createElement('li');
      item.textContent='Person '+(i+1)+' · '+distance.toFixed(2)+' cm';
      return item;
    }));
    return ranked.map(r=>r.i);
  }
  function peopleView() {
    const a = Number(dm('first').value)-1, b = Number(dm('second').value)-1;
    const method = el('score').value;
    const scores = people.map(([h,s])=>method==='height'?h:method==='span'?s:(h+s)/2);
    const x = n => 56+6.7*(n-150), y = n => 216-4.6*(n-150);
    let raw = label(55,17,'Arm span (cm)','start')+label(190,253,'Height (cm)');
    let strip = label(55,17,'Summary (cm)','start')+line(56,125,324,125,navy);
    for(let tick=150;tick<=190;tick+=10){
      raw+=line(x(tick),32,x(tick),216)+line(56,y(tick),324,y(tick))+
        label(x(tick),233,tick)+label(48,y(tick)+4,tick,'end');
      strip+=line(x(tick),119,x(tick),131,navy)+label(x(tick),151,tick);
    }
    people.forEach(([h,s],i)=>{
      if(i!==a&&i!==b){
        raw+=point(x(h),y(s),4.5,'#8698a8');
        strip+=point(x(scores[i]),125,4.5,'#8698a8');
      }
    });
    for(const [i,c,mark,level] of [[b,'#176477','diamond',192],[a,'#b7151c','circle',62]]){
      const [h,s]=people[i], sx=x(scores[i]);
      raw+=point(x(h),y(s),6.5,c,mark);
      strip+=line(sx,125,sx,level+(i===a?7:-13),c)+point(sx,125,i===a?5:9,c,mark)
        +label(Math.min(290,Math.max(70,sx)),level,'Person '+(i+1)+' · '+scores[i]+' cm','middle',c);
    }
    el('raw').innerHTML=raw;
    el('scores').innerHTML=strip;
    text('raw-cap','Person '+(a+1)+' (red circle) and person '+(b+1)+' (blue diamond).');
    text('scores-cap',method==='mean'?'Add height and span, then divide by two.':'Only '+(method==='span'?'arm span':'height')+' is used.');
    const full=nearestRows(people,a,'original-neighbours');
    const reduced=nearestRows(scores.map(v=>[v]),a,'new-neighbours');
    const kept=full.filter(i=>reduced.includes(i)).length;
    text('neighbour-change','Person '+(a+1)+' keeps '+kept+' of the same three neighbours. Ties are ordered by person number.');
    const gap=Math.abs(scores[a]-scores[b]);
    text('people-note','The two points start '+dm('m-before').textContent+' apart. Their summaries differ by '+gap+' cm. '+
      (gap===0?'They land on the same mark. Try another summary.':'The summary distinguishes these two people. Can it recover both measurements?'));
    const value = id=>dm(id).textContent;
    const cards = [
      ['pca','PCA','First score for person '+(a+1),value('pc-score'),'Variance kept · '+value('pc-var')],
      ['kernel','Kernel PCA','Similarity of this pair',value('k-pair'),'First component share · '+value('k-share')],
      ['ica','ICA','Rotated scores for person '+(a+1),value('i-values'),'Whitened axes rotated by '+value('angle-val')],
      ['mds','Classical MDS','Distance on the map',value('m-after'),'Original distance · '+value('m-before')]
    ];
    el('four').innerHTML=cards.map(([key,name,goal,v,note])=>
      '<div><a href="#height-'+key+'">'+name+' →</a><p>'+goal+'</p><strong>'+v+'</strong><p>'+note+'</p></div>').join('');
    // Mirror only the diagrams. The controls and numerical calculations remain shared.
    ['scores','contours','rotation','map'].forEach((id,i)=>{
      const diagram=dm(id).cloneNode(true);
      diagram.removeAttribute('id');
      el('four').children[i].querySelector('a').after(diagram);
    });
    text('four-note','Follow people '+(a+1)+' and '+(b+1)+' in PCA and MDS. Keep one coordinate in both. How far apart are the two marks? Now compare the curved kernel contours with the rotated ICA axes.');
  }
  watch(['score'],peopleView);
  for(const key of ['first','second']) dm(key).addEventListener('change',peopleView);
  for(const key of ['angle','width']) dm(key).addEventListener('input',peopleView);
  document.querySelectorAll('.dm-lab button').forEach(btn=>btn.addEventListener('click',peopleView));

  watch(['budget'],()=>{
    const k=Number(el('budget').value), side=Math.sqrt(k), err=window.MLFacePatches.error;
    for(const [id,name] of [['down','down'],['pc','pca']]){
      el(id).src='images/face-patches/'+name+'-'+k+'.png';
      text(id+'-cap',err[name][k].toFixed(2)+'% relative pixel error');
    }
    text('budget-note','Each patch uses '+side+' × '+side+' grid values or '+k+' PCA score'+(k>1?'s':'')+
      '. Here PCA reduces relative pixel error by '+(err.down[k]-err.pca[k]).toFixed(2)+' percentage points.');
  });
  watch(['sigma','rank'],()=>{
    const strength=el('sigma').value, rows=data.noise[strength];
    const active=rows.findIndex(row=>row[0]===Number(el('rank').value));
    const [k,psnr,ssim,rmse]=rows[active];
    const describe=row=>row[1].toFixed(2)+' dB · SSIM '+row[2].toFixed(3);
    for(const [id,i] of [['noisy',rows.length-1],['filtered',active]]){
      const img=el(id);
      img.src='images/dr-noise-'+strength+'.png';
      img.style.transform='translateX('+(-100*i/rows.length)+'%)';
      text(id+'-cap',describe(rows[i]));
    }
    text('clean-cap','Target for scoring only');
    const x=i=>38+i*49;
    let plot='';
    for(const [col,title,lo,hi,base] of [[1,'PSNR (dB)',14,32,104],[2,'SSIM',0,1,226]]){
      const y=v=>base-(v-lo)*75/(hi-lo);
      plot+=label(38,base-86,title,'start')+line(x(active),base-75,x(active),base,'#c7a64b',2);
      for(const v of [lo,(lo+hi)/2,hi])plot+=line(38,y(v),332,y(v))+label(30,y(v)+4,v,'end');
      rows.forEach((row,i)=>{
        if(i)plot+=line(x(i-1),y(rows[i-1][col]),x(i),y(row[col]),teal,2);
        plot+=point(x(i),y(row[col]),i===active?5:3.5,i===active?orange:teal);
        if(col===2)plot+=label(x(i),244,row[0]);
      });
    }
    el('noise-plot').innerHTML=plot+label(185,259,'Components per patch');
    text('noise-note','With '+k+' components, the root mean squared error is '+rmse.toFixed(2)+' grey levels. '+
      (k===144?'All components together reproduce the noisy input.':'PSNR is '+psnr.toFixed(2)+' dB and SSIM is '+ssim.toFixed(3)+'. Try another count and compare with the noisy input.'));
  });

  // Use the same scale on both axes. Preserve aspect ratio across screen widths.
  function plot(key,run,labels,focus=-1,edges=false,kind='digit') {
    const xx=run.xy.map(p=>p[0]), yy=run.xy.map(p=>p[1]);
    const mid=a=>(Math.max(...a)+Math.min(...a))/2;
    const range=a=>Math.max(...a)-Math.min(...a);
    const scale=Math.min(330/range(xx),234/range(yy));
    const cx=mid(xx),cy=mid(yy);
    const xy=run.xy.map(([x,y])=>[+(180+(x-cx)*scale).toFixed(2),+(130-(y-cy)*scale).toFixed(2)]);
    let back='',front='';
    if(edges)for(const [i,j,w] of run.edges)back+=line(...xy[i],...xy[j],'#abbac7',w);
    labels.forEach((label,i)=>{
      const on=focus===-1||focus===label;
      if(!on){back+=point(...xy[i],2.5,'#dce3e9');return;}
      if(kind==='digit')front+=point(...xy[i],3.4,colours[label]);
      else if(kind==='blind')front+=point(...xy[i],2.7,navy);
      else front+=point(...xy[i],label===1?2.8:3.2,label===1?teal:orange,label===1?'circle':'triangle');
    });
    el(key).innerHTML=back+'<g opacity=".84">'+front+'</g>';
    text(key+'-cap',run.overlap.toFixed(2)+'% neighbour overlap · '+run.error.toFixed(2)+'% distance error');
  }
  for(const key of ['tsne','umap']){
    const ts=key==='tsne', select=ts?'perplexity':'graph';
    const pca=digits.maps[0], base={xy:pca.xy,overlap:pca.overlap*100,error:pca.error*100};
    el(key+'-legend').innerHTML=colours.map((c,i)=>'<span style="color:'+c+'">● '+i+'</span>').join('');
    watch([select,key+'-focus',...(ts?[]:['edges'])],()=>{
      const chosen=el(select).value, run=data.digits[chosen], focus=Number(el(key+'-focus').value);
      plot(key+'-left',base,digits.labels,focus);
      plot(key+'-right',run,digits.labels,focus,!ts&&el('edges').checked);
      const title=ts?'t-SNE · perplexity '+chosen:'UMAP · '+chosen.split('/').join(' neighbours · min. distance ');
      text(key+'-right-name',title);
      text(key+'-note','Across all images, '+(ts?'t-SNE':'UMAP')+' keeps '+(run.overlap/10).toFixed(2)+
        ' of the ten nearest neighbours on average. PCA keeps '+(base.overlap/10).toFixed(2)+'. Highlighting a digit changes only the display.');
    });
  }

  const {maps,labels}=data.cancer;
  // Draw the full comparison on demand so the default pair remains lightweight.
  const gallery=el('gallery'), disclosure=gallery.closest('details');
  function allMaps(){
    if(!disclosure.open)return;
    if(!gallery.children.length)gallery.innerHTML=maps.map((m,i)=>
      '<figure><h3>'+m.name+'</h3><svg role="img" aria-label="'+m.name+' map of 569 samples" viewBox="0 0 360 260" id="dp-all-'+i+'"></svg><figcaption id="dp-all-'+i+'-cap"></figcaption></figure>').join('');
    maps.forEach((m,i)=>plot('all-'+i,m,labels,-1,false,el('labels').checked?'labelled':'blind'));
  }
  disclosure.addEventListener('toggle',allMaps);
  el('labels').addEventListener('change',allMaps);
  watch(['left','right','labels'],()=>{
    const left=maps[Number(el('left').value)], right=maps[Number(el('right').value)];
    const reveal=el('labels').checked;
    el('diagnoses').innerHTML=reveal?'<span style="color:'+teal+'">● Benign (357)</span><span style="color:'+orange+'">▲ Malignant (212)</span>':'All 569 samples · labels hidden';
    for(const [id,m] of [['bc-left',left],['bc-right',right]]){
      plot(id,m,labels,-1,false,reveal?'labelled':'blind');
      text(id+'-name',m.name);
    }
    const compare=(key,bigger,message)=>{
      const diff=left[key]-right[key];
      return diff===0?'Both have the same '+message+'.':(diff*bigger>0?left:right).name+' has '+(bigger>0?'higher ':'lower ')+message+'.';
    };
    text('cancer-note',left===right?'Both panels show the same fit. Choose another method to compare.':
      compare('overlap',1,'neighbour overlap')+' '+compare('error',-1,'distance error')+
      ' These scores use the same samples whether labels are visible or hidden.');
    const metric=n=>'<span class="dp-meter" style="--score:'+n+'%">'+n.toFixed(2)+'%</span>';
    el('results').innerHTML='<table><thead><tr><th>Method</th><th>Overlap ↑</th><th>Error ↓</th></tr></thead><tbody>'+
      maps.map(m=>'<tr'+(m===left||m===right?' class="dp-highlight"':'')+'><th scope="row">'+m.name+'</th><td>'+metric(m.overlap)+'</td><td>'+metric(m.error)+'</td></tr>').join('')+'</tbody></table>';
  });

  const suggestions=[
    ['face-patches','PCA or truncated SVD','Keep a few strong patterns, then decode the scores back to pixels.','Compare reconstruction error at equal budgets. Include the cost of the decoder.'],
    ['image-denoising','PCA with noise-aware shrinkage','Suppress directions dominated by noise. Some faint details also have low variance.','Compare PSNR and SSIM with the noisy input and non-local means on held-out clean references.'],
    ['dr-ica','ICA','Use mixtures of independent signals when a linear mixing model is plausible.','Try simulated mixtures. Check recovery after allowing for sign, ordering and scale.'],
    ['height-kernel','Kernel PCA','A kernel compares points by similarity and can reveal curved patterns.','Vary the kernel width and check whether the representation helps on held-out examples.'],
    ['height-mds','MDS','Build a map from pairwise dissimilarities. Classical MDS recovers Euclidean geometry when enough coordinates are available.','Check distance error or stress. Inspect the pairs with the largest errors.'],
    ['seven-methods','t-SNE or UMAP','Make a map of local relationships. Try more than one neighbourhood size.','Measure neighbour overlap, repeat with other seeds and treat apparent gaps cautiously.'],
    ['isomap','Isomap','Approximate distance along a surface using a graph of short steps.','Look for disconnected regions and shortcuts between folds as you vary the number of neighbours.'],
    ['mlx-lda','Linear discriminant analysis (LDA)','Use training labels to find directions that distinguish known classes.','Use held-out labels to assess prediction. Compare with an unsupervised PCA baseline.'],
    ['dr-nmf','Non-negative matrix factorisation (NMF)','Represent a non-negative signal as a sum of non-negative parts.','Compare errors across ranks and check if the parts are stable across runs.']
  ];
  watch(['goal'],()=>{
    const [id,method,why,test]=suggestions[Number(el('goal').value)];
    el('answer').innerHTML='<h3>'+method+'</h3><p>'+why+'</p><p><strong>How to check</strong> · '+test+'</p><a href="#'+id+'">Try this experiment →</a>';
  });
})();
