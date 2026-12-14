/* Both experiments use the original measurements in the chapter 10 table. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const data = Array.from(document.querySelectorAll('.la-source tbody tr'), r =>
    [Number(r.cells[1].textContent), Number(r.cells[2].textContent)]);
  if (!data.length) return;

  const sum = a => a.reduce((total, x) => total + x, 0);
  const mean = [0, 1].map(j => sum(data.map(r => r[j])) / data.length);
  const A = data.map(r => r.map((x, j) => x - mean[j]));
  const dot = (x, y) => x[0] * y[0] + x[1] * y[1];
  const total = sum(A.map(r => dot(r, r)));
  const direction = angle => {
    const t = angle * Math.PI / 180;
    return [Math.cos(t), Math.sin(t)];
  };
  const scores = v => A.map(r => dot(r, v));
  const squares = a => sum(a.map(x => x * x));
  const format = (n, d = 2) => (Math.abs(n) < 0.5 * 10 ** -d ? 0 : n)
    .toLocaleString('en-GB', {minimumFractionDigits:d, maximumFractionDigits:d})
    .replace('-', '−');
  const signed = n => (n > 0.005 ? '+' : '') + format(n);
  const pair = xy => '(' + xy.map(n => format(n, Math.abs(n - Math.round(n)) < 1e-8 ? 0 : 1)).join(', ') + ')';
  const set = (id, msg) => { byId(id).textContent = msg; };
  const blue = '#174a8b', red = '#b7151c', teal = '#176477', navy = '#10254a',
    grey = '#52647d', grid = '#e1e5eb', gold = '#916719';
  const line = (x, y, u, v, c = grid, w = 1, dash = '') =>
    `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
  const circle = (x, y, r, c, fill = c, w = 1.5) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
  const diamond = (x, y, size, c) =>
    `<path d="M${x} ${y-size}l${size} ${size} -${size} ${size} -${size} -${size}Z" fill="${c}" stroke="white"/>`;
  const label = (x, y, txt, col = grey, anchor = 'middle', size = 12) =>
    `<text x="${x}" y="${y}" fill="${col}" text-anchor="${anchor}" font-size="${size}">${txt}</text>`;
  function show(id, svg, description) {
    const el = byId(id);
    el.innerHTML = svg;
    el.setAttribute('aria-label', description);
  }

  // Equal horizontal and vertical scales preserve right angles and distances.
  const X = x => 196 + x * 5.6, Y = y => 156 - y * 5.6;
  function plane(centred) {
    let svg = '';
    for (let t = -20; t <= 20; t += 10) {
      const c = t === 0 ? '#9caec1' : grid;
      svg += line(X(t), Y(-25), X(t), Y(25), c)
        + line(X(-25), Y(t), X(25), Y(t), c)
        + label(X(t), 312, format(t + (centred ? 0 : mean[0]), 0))
        + label(48, Y(t) + 4, format(t + (centred ? 0 : mean[1]), 0), grey, 'end');
    }
    const height = centred ? 'Centred height' : 'Height';
    const span = centred ? 'Centred arm span' : 'Arm span';
    return svg + label(196, 335, height + ' (cm)', navy, 'middle', 13)
      + '<g transform="translate(15 156) rotate(-90)">'
      + label(0, 0, span + ' (cm)', navy, 'middle', 13) + '</g>';
  }
  function ruler(v) {
    const extent = 24 / Math.max(...v.map(Math.abs));
    const dx = extent * v[0], dy = extent * v[1];
    const x = X(dx), y = Y(dy);
    return line(X(-dx), Y(-dy), x, y, teal, 2.2)
      + `<path transform="translate(${x} ${y}) rotate(${-Math.atan2(v[1],v[0])*180/Math.PI})" d="M1 0L-9 -5L-9 5Z" fill="${teal}"/>`;
  }
  function projections(v, z, selected) {
    let paths = '', points = '', focus = '';
    A.forEach(([h,a], i) => {
      const x = X(h), y = Y(a), u = X(z[i]*v[0]), w = Y(z[i]*v[1]);
      if (i === selected) {
        focus = line(x,y,u,w,red,2,'4 2') + circle(x,y,5.8,red,'white',2.5)
          + diamond(u,w,5.3,red);
      } else {
        paths += line(x,y,u,w,'#849bb5',1.1,'3 2');
        points += circle(x,y,3.5,blue) + diamond(u,w,3.8,teal);
      }
    });
    return plane(true) + paths + ruler(v) + points + focus;
  }

  // Stack nearby dots but preserve their actual horizontal score coordinates.
  function strip(z, selected) {
    const sx = t => 180 + 6.35 * t;
    let svg = line(sx(-25),55,sx(25),55,grey);
    for (let t=-20; t<=20; t+=10) {
      svg += line(sx(t),55,sx(t),60,grey) + label(sx(t),74,format(t,0));
    }
    const ends = [];
    z.map((score,i) => ({score,i})).sort((a,b) => a.score-b.score).forEach(({score,i}) => {
      const x = sx(score);
      let level = 0;
      while (x - ends[level] < 10) level++;
      ends[level] = x;
      const y = 47 - 10 * level;
      svg += i === selected ? diamond(x,y,5.5,red) : circle(x,y,3.4,blue);
    });
    return svg + label(180,92,'Score on this ruler (cm)',navy,'middle',13);
  }
  const angleX = a => 56 + (a+90) * 1.55, sumY = t => 150 - t / 20;
  function spreadCurve() {
    let svg = label(56,18,'Sum of squared scores (cm²)',navy,'start',13);
    for (let t=0; t<=2400; t+=800) {
      svg += line(angleX(-90),sumY(t),angleX(90),sumY(t))
        + label(49,sumY(t)+4,format(t,0),grey,'end');
    }
    for (let a=-90; a<=90; a+=45) {
      svg += line(angleX(a),30,angleX(a),150) + label(angleX(a),167,format(a,0)+'°');
    }
    const pts = [];
    for (let a=-90; a<=90; a+=2) pts.push(angleX(a)+','+sumY(squares(scores(direction(a)))));
    return svg + `<polyline points="${pts.join(' ')}" stroke="${blue}" stroke-width="2.4" fill="none"/>`
      + label(196,188,'Ruler angle',navy,'middle',13);
  }
  const curve = spreadCurve();
  const angle = byId('pca-angle'), person = byId('pca-person');
  const presets = document.querySelectorAll('#pca-ruler [data-angle]');
  function project() {
    const a = Number(angle.value), i = Number(person.value) - 1;
    const v = direction(a), z = scores(v), ss = squares(z), prop = format(100*ss/total,1)+'%';
    const summary = `Person ${i+1} at ${pair(A[i])} cm scores ${signed(z[i])} cm.`;
    set('pca-degrees',format(a,0)+'°');
    angle.setAttribute('aria-valuetext',a+' degrees');
    presets.forEach(btn => btn.setAttribute('aria-pressed',String(Number(btn.dataset.angle)===a)));
    show('pca-points',projections(v,z,i),`Ruler at ${a} degrees. ${summary}`);
    show('pca-strip',strip(z,i),'Scores in cm, in person order. '+z.map(n => signed(n)).join(', '));
    const x = angleX(a), y = sumY(ss);
    show('pca-spread',curve+line(x,150,x,y,gold,1.8,'4 3')+circle(x,y,5,red,'white',2.5),
      `Peak of 2,364 at 45 degrees. At ${a} degrees the sum of squares is ${format(ss)} square centimetres.`);
    set('pca-score',signed(z[i])+' cm');
    set('pca-total',format(ss,Math.abs(ss-Math.round(ss)) < 1e-8 ? 0 : 2)+' cm²');
    set('pca-variance',format(ss/(A.length-1))+' cm²');
    set('pca-share',prop);
    const message = a === 45 ? 'This is the widest spread. Both weights are equal and positive.'
      : a === -45 ? 'This is the narrowest spread. Height and arm span have opposite weights.'
      : a === 0 ? 'Only height contributes. Turn towards 45° to include arm span.'
      : Math.abs(a) === 90 ? 'Only arm span contributes. Reversing the ruler reverses the signs of all scores.'
      : 'Try the 45° ruler to compare this spread with the maximum.';
    set('pca-text',summary+' The height and arm span weights are '+format(v[0],3)+' and '+format(v[1],3)+'. '+message);
  }
  angle.addEventListener('input',project);
  person.addEventListener('change',project);
  presets.forEach(btn => btn.addEventListener('click', () => {angle.value=btn.dataset.angle; project();}));
  byId('pca-reset').addEventListener('click', () => {angle.value='45'; person.value='9'; project();});

  // For this dataset the two feature directions are the two diagonals.
  const first = direction(45), second = direction(-45);
  const firstScores = scores(first), secondScores = scores(second);
  const who = byId('svd-person'), one = byId('svd-one'), two = byId('svd-two');
  let keepBoth = false;
  function rebuild() {
    const selected = Number(who.value)-1;
    const estimates = A.map((row,i) => row.map((_,j) =>
      firstScores[i]*first[j] + (keepBoth ? secondScores[i]*second[j] : 0)));
    let paths = '', marks = '', focus = '', error = 0;
    estimates.forEach(([h,a],i) => {
      const [x,y] = A[i];
      error += (h-x)**2 + (a-y)**2;
      const active = i === selected, colour = active ? red : blue;
      paths += line(X(x),Y(y),X(h),Y(a),active?red:'#849bb5',active?2:1.1,'4 3');
      const symbol = circle(X(x),Y(y),active?7:5,colour,'white',active?2.5:1.5)
        + diamond(X(h),Y(a),active?6:4.5,active?red:teal);
      if (active) focus = symbol;
      else marks += symbol;
    });
    const actual = data[selected], predicted = estimates[selected].map((x,j) => x+mean[j]);
    const summary = `Person ${selected+1} measures ${pair(actual)} cm. The estimate is ${pair(predicted)} cm.`;
    show('svd-plot',plane(false)+ruler(first)+paths+marks+focus,summary);
    one.setAttribute('aria-pressed',String(!keepBoth));
    two.setAttribute('aria-pressed',String(keepBoth));
    set('svd-real',pair(actual));
    set('svd-estimate',pair(predicted));
    set('svd-share',keepBoth?'100%':format(100*(1-error/total),1)+'%');
    set('svd-error',format(error,0)+' cm²');
    const gap = Math.abs(actual[0]-actual[1]);
    const message = keepBoth ? 'The PC2 score of '+signed(secondScores[selected])+' cm restores the '+gap+' cm difference. Each diamond now sits in its original circle.'
      : 'PC1 gives the same estimate for both measurements. It misses the '+gap+' cm difference between height and arm span.';
    set('svd-text',summary+' '+message);
  }
  who.addEventListener('change', rebuild);
  one.addEventListener('click', () => {keepBoth=false; rebuild();});
  two.addEventListener('click', () => {keepBoth=true; rebuild();});
  byId('svd-reset').addEventListener('click', () => {who.value='9'; keepBoth=false; rebuild();});
  project();
  rebuild();
  byId('pca-ruler').hidden = false;
  byId('svd-rebuild').hidden = false;
})();
