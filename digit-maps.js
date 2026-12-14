/* Compare precomputed embeddings. Distances and neighbour ranks use the
   full-precision notebook results, before scaling coordinates for display. */
(() => {
  'use strict';
  const data = window.MLToolsDigitMaps;
  const lab = document.getElementById('seven-methods');
  if (!lab || !data) return;
  const el = id => lab.querySelector('#digit-' + id);
  const colours = ['#215b98', '#b43837', '#006b70', '#a56c13', '#7454a1', '#44762b'];
  const descriptions = {
    'PCA': 'Keeps the two perpendicular directions with most variation in pixel brightness.',
    'Centred SVD': 'Computes the PCA plane directly from the centred pixel table. The pairwise distances agree with PCA.',
    'ICA': 'Looks for statistically independent signals after whitening the leading two directions. The digits need not be independent mixtures.',
    'Kernel PCA': 'Keeps the two directions of greatest variation in a feature space defined by pixel similarities.',
    'Metric MDS': 'Moves points to reduce the squared gaps between original and displayed distances.',
    't-SNE': 'Tries to keep images with high neighbour probabilities together. Distances between groups can change substantially.',
    'UMAP': 'Arranges a weighted graph of nearby images. Its fitted model can also place new images on the map.'
  };
  const pct = x => (100*x).toFixed(1) + '%';
  const maps = data.maps;
  const left = el('left'), right = el('right'), select = el('id');
  for (const menu of [left,right]) {
    maps.forEach((m,i) => menu.add(new Option(m.name, String(i))));
  }
  data.labels.forEach((label,i) => select.add(new Option((i+1) + ' · digit ' + label, String(i))));
  colours.forEach((colour,i) => {
    const key = document.createElement('span');
    const mark = document.createElement('i');
    mark.style.setProperty('--digit-colour', colour);
    key.append(mark, String(i));
    el('key').append(key);
  });
  const tableRows = maps.map(m => {
    const row = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = m.name;
    row.append(th);
    for (const metric of [pct(m.overlap),m.trust.toFixed(3),pct(m.error),m.rho.toFixed(3)]) {
      row.insertCell().textContent = metric;
    }
    el('metrics').append(row);
    return row;
  });
  function renderMap(side, model, focus, originals) {
    const svg = el(side);
    const xs = model.xy.map(p => p[0]), ys = model.xy.map(p => p[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys);
    const w = Math.max(...xs)-x0, h = Math.max(...ys)-y0;
    const scale = Math.min(318/w,228/h);
    const points = document.createDocumentFragment();
    function dot(i,r,fill,stroke,thickness,opacity) {
      const node = document.createElementNS('http://www.w3.org/2000/svg','circle');
      const attrs = {cx:175+(xs[i]-x0-w/2)*scale, cy:130-(ys[i]-y0-h/2)*scale,
        r,fill,stroke,'stroke-width':thickness,opacity,'data-image':i};
      Object.entries(attrs).forEach(([key,value]) => node.setAttribute(key,value));
      const title = document.createElementNS(node.namespaceURI,'title');
      title.textContent = 'Image ' + (i+1) + ' · digit ' + data.labels[i];
      node.append(title);
      points.append(node);
    }
    data.labels.forEach((digit,i) => {
      if (i !== focus && !originals.has(i)) dot(i,2.65,colours[digit],'white',0.35,.80);
    });
    for (const i of originals) dot(i,4.1,colours[data.labels[i]],'#efac15',1.7,1);
    dot(focus,6.9,'white','#101c2b',2,1);
    dot(focus,4,colours[data.labels[focus]],'none',0,1);
    svg.replaceChildren(points);
    const count = model.near[focus].filter(i => originals.has(i)).length;
    el(side+'-name').textContent = model.name;
    el(side+'-caption').textContent = 'All images · ' + pct(model.overlap) + ' overlap · ' + pct(model.error) + ' distance error';
    svg.setAttribute('aria-label',model.name + ' shows all 300 digits. Image ' + (focus+1) + ' retains ' + count + ' of ten neighbours.');
    return count;
  }
  function render() {
    const focus = Number(select.value), a = maps[left.value], b = maps[right.value];
    const originals = new Set(data.nearest[focus]);
    const na = renderMap('l',a,focus,originals), nb = renderMap('r',b,focus,originals);
    const canvas = el('image');
    const ctx = canvas.getContext('2d');
    [...data.pixels[focus]].forEach((v,j) => {
      const level = Math.round(parseInt(v,17)*255/16);
      ctx.fillStyle = 'rgb(' + [level,level,level].join(',') + ')';
      ctx.fillRect(j%8,Math.floor(j/8),1,1);
    });
    canvas.setAttribute('aria-label','Handwritten digit ' + data.labels[focus]);
    el('heading').textContent = 'Image ' + (focus+1) + ' of 300 · handwritten ' + data.labels[focus];
    el('summary').textContent = a.name + ' keeps ' + na + ' of its ten closest neighbours. ' +
      (a===b ? 'Choose another method to compare.' : b.name + ' keeps ' + nb + ' of ten.');
    el('explain').textContent = a.name + ' — ' + descriptions[a.name];
    el('explain2').textContent = a===b ? '' : b.name + ' — ' + descriptions[b.name];
    tableRows.forEach((row,i) => row.classList.toggle('dg-chosen',maps[i]===a || maps[i]===b));
  }
  function reset() {
    left.value = '4';
    right.value = '5';
    select.value = '4';
    render();
  }
  for (const side of ['l','r']) el(side).addEventListener('click',evt => {
    const node = evt.target.closest('[data-image]');
    if (node) {
      select.value = node.dataset.image;
      render();
    }
  });
  for (const menu of [left,right,select]) menu.addEventListener('change',render);
  el('reset').addEventListener('click',reset);
  reset();
})();
