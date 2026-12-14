// Display the actual notebook results, including the unclipped reconstruction errors.
(() => {
  'use strict';
  const data = window.MLFacePatches;
  if (!data) return;
  const el = id => document.getElementById('fp-' + id);
  const set = (id, text) => { el(id).textContent = text; };
  const assets = 'images/face-patches/';
  const names = { down:'Downsampling', pca:'PCA', kernel:'Kernel PCA', ica:'ICA', mds:'Metric MDS', tsne:'t-SNE' };
  const links = {pca:'la-patches', kernel:'la-kernel-pca', ica:'la-ica', mds:'la-map-errors', tsne:'la-map-errors'};
  const choices = Array.from(document.querySelectorAll('[data-fp-k]'));
  const levels = choices.map(b => Number(b.dataset.fpK));
  const err = (name,k) => data.error[name][k].toFixed(2);
  const navy = '#10254a', blue = '#174a8b', grey = '#52647d';
  let k = 16;

  // Link the chart and the accessible data table to the same controls.
  function plot(name) {
    const x = i => 50 + i*94, y = value => 151 - value*3.65;
    const text = (x,y,label,colour=grey,anchor='middle') =>
      `<text x="${x}" y="${y}" fill="${colour}" text-anchor="${anchor}" font-size="12">${label}</text>`;
    let svg = '';
    for (const v of [0,10,20,30]) {
      svg += `<path stroke="#d4dce5" d="M39 ${y(v)}H347"/>`+text(32,y(v)+4,v+'%',grey,'end');
    }
    levels.forEach((value,i) => {
      if (value === k) svg += `<rect x="${x(i)-13}" y="31" width="26" height="122" fill="#c7a64b" opacity=".20"/>`;
      svg += text(x(i),169,value,value===k?navy:grey);
    });
    for (const key of ['down', name]) {
      const base = key==='down', colour=base?grey:blue, pos=base?46:213;
      const line=base?'stroke-dasharray="5 3"':'';
      const dot=(a,b)=>base?`<rect x="${a-4}" y="${b-4}" width="8" height="8" fill="${colour}"/>`
        :`<circle cx="${a}" cy="${b}" r="4.5" fill="${colour}" stroke="white" stroke-width=".8"/>`;
      svg += `<path d="M${pos-12} 14h24" stroke="${colour}" stroke-width="2" ${line}/>`+dot(pos,14)+text(pos+18,18,names[key],colour,'start');
      const values=levels.map((v,i)=>[x(i),y(data.error[key][v])]);
      svg += `<polyline points="${values.join(' ')}" stroke="${colour}" stroke-width="2.2" fill="none" ${line}/>`;
      for (const [a,b] of values) svg += dot(a,b);
    }
    el('plot').innerHTML=svg+text(192,193,'Values per patch',navy);
    el('plot').setAttribute('aria-label',`Relative pixel error at 64, 16, 4 and 1 values. ${names[name]} ${levels.map(v=>err(name,v)+'%').join(', ')}. See table for all methods.`);
    el('errors').innerHTML=Object.keys(names).map(key =>
      `<tr><th scope="row">${names[key]}</th>${levels.map(v =>
        `<td class="${v===k && [name,'down'].includes(key)?'fp-current':''}">${err(key,v)}</td>`).join('')}</tr>`
    ).join('');
  }

  function compare() {
    const name = el('method').value, size = Math.sqrt(k), label = names[name];
    for (const b of choices) b.setAttribute('aria-pressed',String(Number(b.dataset.fpK)===k));
    const file = name==='ica' && data.sameAsPCA?.includes(k) ? 'pca' : name;
    el('small').src = assets+'down-'+k+'.png';
    el('small').alt = `Portrait enlarged from a ${16*size} by ${16*size} pixel grid.`;
    el('model').src = assets+file+'-'+k+'.png';
    el('model').alt = `Portrait estimated from ${k} ${label} ${k===1?'coordinate':'coordinates'} per patch.`;
    set('name',label);
    set('down-cap',err('down',k)+'% pixel error');
    set('model-cap',err(name,k)+'% pixel error');
    set('count',`256 patches × ${k} ${k===1?'value':'values'} = ${(256*k).toLocaleString('en-GB')} numbers before model storage`);
    const ideas={
      pca: `PCA keeps ${k===1?'one pattern weight':k+' pattern weights'} per patch and retains ${data.variance[k].toFixed(2)}% of the variation between patches.`+
        (k===1?' Even one weight can produce shading when combined with the mean patch.':' Look at the edges of the eyes and hair.'),
      kernel:`Kernel PCA compares patches by similarity. With its own nonlinear inverse, the pixel error here changes from ${err(name,k)}% to ${data.inverse[k].toFixed(2)}%. The picture uses the common linear decoder.`,
      ica:'FastICA searches for independent signals inside the space kept by PCA. Changing axes within that space leaves the reconstructed pixels unchanged here.',
      mds:'Metric MDS starts from PCA and moves patches to preserve their pairwise distances. Its pixel error stays close to PCA in this example.',
      tsne:'t-SNE places similar patches together. Extra coordinates can increase pixel error. Its usual use is to explore neighbours in two or three dimensions.'
    };
    set('explain',`Downsampling keeps ${k===1?'one average': 'a '+size+' × '+size+' grid of averages'} per patch. `+ideas[name]);
    el('maths').href='linear-algebra.html#'+links[name];
    set('maths',`Explore the maths behind ${label} →`);
    plot(name);
  }
  for (const b of choices) b.addEventListener('click',()=>{k=Number(b.dataset.fpK);compare();});
  el('method').addEventListener('change',compare);
  el('reset').addEventListener('click',()=>{k=16;el('method').value='pca';compare();});

  function map(side,key,patch) {
    const m=data.maps[key], nearby=m.neighbours[patch];
    const position=i=>[128+224*m.points[i][0],128-224*m.points[i][1]];
    const marks=m.points.map((_,i)=>{
      const [x,y]=position(i), v=data.brightness[i]/255;
      const fill=`rgb(${Math.round(19+221*v)},${Math.round(48+150*v)},${Math.round(95+39*v)})`;
      return `<circle cx="${x}" cy="${y}" r="3.3" fill="${fill}" stroke="white" stroke-width=".4"/>`;
    });
    for (const i of nearby) {
      const [x,y]=position(i);
      marks.push(`<path d="M${x} ${y-5}l5 5 -5 5 -5 -5Z" stroke="#6e4911" stroke-width="1.1" fill="#ffd263"/>`);
    }
    const [x,y]=position(patch);
    marks.push(`<circle cx="${x}" cy="${y}" r="8" stroke="white" fill="none" stroke-width="4"/><circle cx="${x}" cy="${y}" r="8" fill="none" stroke="#b7151c" stroke-width="2.5"/>`);
    const kept=nearby.filter(n=>data.neighbours[patch].includes(n)).length;
    el(side).innerHTML=marks.join('');
    el(side).setAttribute('aria-label',`${names[key]} map. Patch ${patch+1} keeps ${kept} of its five original neighbours.`);
    set(side+'-cap',`Trustworthiness ${m.trust.toFixed(3)} · Distance error ${m.stress.toFixed(1)}%`);
    return kept;
  }

  function maps(){
    const key=el('map-method').value, patch=Number(el('spot').value);
    const row=Math.floor(patch/16), col=patch%16;
    el('marker').style.left=col*6.25+'%';
    el('marker').style.top=row*6.25+'%';
    set('position',`Patch ${patch+1} · Row ${row+1}, column ${col+1}`);
    set('left-name',names[key]);
    const left=map('left',key,patch), right=map('right','tsne',patch);
    set('map-note',`How many of patch ${patch+1}’s five closest neighbours stayed in its top five?`);
    set('map-result',`${names[key]} kept ${left} of 5 and t-SNE kept ${right} of 5. This count is for one patch. The measures under the maps summarise all 256 patches.`);
  }
  for (const id of ['spot','map-method']) el(id).addEventListener('change',maps);
  el('map-reset').addEventListener('click',()=>{el('map-method').value='mds';el('spot').value='137';maps();});
  compare();
  maps();
})();
