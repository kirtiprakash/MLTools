// MLTools • companion experiments for the opening and closing chapters.
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const value = id => Number(el(id).value);
  const say = (id, text) => { el(id).textContent = text; };
  function change(ids, redraw) {
    for (const id of ids) el(id).addEventListener(el(id).tagName === 'SELECT' ? 'change' : 'input', redraw);
    redraw();
  }
  function bars(id, entries, max) {
    const box = el(id);
    box.replaceChildren();
    for (const [name, n, label] of entries) {
      const row = document.createElement('div');
      for (const part of [name, '', label ?? n]) {
        const item = document.createElement('span');
        if (part === '') {
          item.className = 'bk-track';
          const bar = document.createElement('span');
          bar.style.width = Math.min(100, 100 * n / max) + '%';
          item.append(bar);
        } else item.textContent = part;
        row.append(item);
      }
      box.append(row);
    }
  }
  if (el('bk-fan')) {
    const score = () => {
      const api = window.MLIntelligenceCore;
      const state = window.MLToolsExperimentState?.automation;
      if (!state || !api) return;
      const [examples, active, pending] = state.save();
      const all = Array.from({length: 26}, (_, i) => i+15);
      const best = api.trainFan(examples);
      const low = api.errors(examples,best);
      const winners = all.filter(t => api.errors(examples,t) === low);
      const view = new Set([22,23,24,25,26,active,best]);
      bars('bk-fan', all.filter(t => view.has(t)).map(t => [t+' °C',api.errors(examples,t)]), Math.max(1,examples.length));
      say('bk-fan-read', 'Best fit across 15–40 °C at '+winners.join(', ')+' °C. Minimum mistakes = '+low+
        '. The tie rule selects '+best+' °C. '+(pending ? 'Press Train to apply it. ':'')+'The learned fan is currently using '+active+' °C.');
    };
    const live = el('fan-feedback');
    if (live) new MutationObserver(score).observe(live,{childList:true,subtree:true,characterData:true});
    window.addEventListener('load',score);
    score();
    el('bk-flower').addEventListener('click', () => {
      for (const [id,n] of [['intro-labels','hide'],['intro-sample','19'],['intro-k','1']]) {
        el(id).value=n;
        el(id).dispatchEvent(new Event('change',{bubbles:true}));
      }
      el('intro-predict').focus();
    });
  }
  if (!el('bk-bonus')) return;
  change(['bk-bonus'], () => {
    const b = value('bk-bonus');
    say('bk-bonus-n',b);
    say('bk-xy','X first adds 2. Y then adds '+(1+b)+'.');
    say('bk-yx','Y first adds 1. X then adds '+(2+b)+'.');
    bars('bk-shares',[['X',2+b/2],['Y',1+b/2]],5);
    say('bk-explain','X gets (2 + '+(2+b)+') ÷ 2 = '+(2+b/2)+'. Y gets ('+(1+b)+' + 1) ÷ 2 = '+(1+b/2)+'. Together they account for all '+(3+b)+' points above zero.');
  });
  const tripErrors = [-4,-3,-2,-1,0,1,2,3,5,7];
  const calibration = [1,1,2,2,2,3,3,4,6];
  change(['bk-target','bk-delay'], () => {
    const target = value('bk-target'), delay = value('bk-delay');
    const rank = Math.ceil((calibration.length+1)*target/100);
    const q = calibration[rank-1];
    const count = offset => tripErrors.filter(gap => Math.abs(gap+offset)<=q).length;
    say('bk-delay-n',delay);
    say('bk-width','Rank '+rank+' of 9 gives ±'+q+' min. A 20-minute forecast becomes '+(20-q)+'–'+(20+q)+' minutes.');
    const marks = el('bk-trips');
    marks.replaceChildren();
    for(const gap of tripErrors) {
      const s = document.createElement('span');
      const inside = Math.abs(gap+delay) <= q;
      s.className = inside ? 'inside' : 'outside';
      s.textContent = (20+gap+delay)+' '+(inside ? 'in' : 'out');
      marks.append(s);
    }
    bars('bk-coverage',[['Original',count(0),count(0)+'/10'],['Changed',count(delay),count(delay)+'/10']],10);
    say('bk-stress-read','Observed coverage changes from '+10*count(0)+'% to '+10*count(delay)+'%. The target is '+target+'%. A systematic delay can break the assumption that the future resembles the calibration journeys.');
  });
  change(['bk-checks','eth-disparity'], () => {
    const d=value('eth-disparity'), a=value('bk-checks'), b=40-a;
    const ra=100-2*d, rb=100+2*d;
    const x=a*(20-d)/ra, y=b*(20+d)/rb;
    say('bk-checks-n',a);
    say('bk-piles','At redistribution '+d+', A has '+(20-d)+' wrong refusals out of '+ra+'. B has '+(20+d)+' out of '+rb+'.');
    bars('bk-discovery',[['A · '+a+' checks',x,x.toFixed(2)],['B · '+b+' checks',y,y.toFixed(2)]],12);
    say('bk-est','Expect about '+(x+y).toFixed(2)+' wrong refusals across 40 random checks. Sampling fractions are '+(100*a/ra).toFixed(1)+'% in A and '+(100*b/rb).toFixed(1)+'% in B.');
  });
  el('bk-prop').addEventListener('click', () => {
    el('bk-checks').value = Math.round(.2*(100-2*value('eth-disparity')));
    el('bk-checks').dispatchEvent(new Event('input',{bubbles:true}));
  });
})();
