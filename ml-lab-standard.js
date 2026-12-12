/* Common MLTools laboratory navigation and assessment. No experiment state is modified. */
(()=>{'use strict';
const body=document.body,main=body.querySelector(':scope > main');if(!main||!body.classList.contains('ml-standard-lab'))return;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const openAncestors=target=>{for(let p=target;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true};
const guide=document.querySelector('.ml-chapter-guide'),activity=[...document.querySelectorAll('details.ml-activities')],legacySVM=document.querySelector('.ml-svm-guide'),oldNav=document.querySelector('main > .pv-nav'),oldToc=main.querySelector('.pv-toc');
const shell=el('div','ml-lab-nav-shell');shell.setAttribute('aria-label','Laboratory navigation');
const bar=el('div','ml-lab-nav-heading');bar.append(el('span','','LABORATORY NAVIGATION'));const all=el('button','ml-lab-nav-toggle','Expand navigation');all.type='button';all.setAttribute('aria-expanded','false');bar.append(all);shell.append(bar);
const folds=el('div','ml-lab-nav-folds');shell.append(folds);
function makeFold(id,label){const d=el('details','ml-lab-nav-fold');d.id=id;d.append(el('summary','',label));folds.append(d);return d}
const chapter=makeFold('ml-chapter-fold','Chapter guide');
if(guide)chapter.append(guide);
else{
 const g=el('div','ml-chapter-guide');g.setAttribute('aria-label','Chapter learning sequence');
 const grid=el('div','ml-guide-grid ml-guide-links');
 const candidates=[...main.querySelectorAll(':scope > section[id]')].filter(s=>s.id!=='ml-visual-opening'&&s.querySelector('h2'));
 // Use actual on-page headings instead of inventing chapter destinations.
 candidates.forEach((s,i)=>{const a=el('a','');a.href='#'+s.id;a.append(el('span','',String(i+1).padStart(2,'0')),document.createTextNode(' '+s.querySelector('h2').textContent.trim()));grid.append(a)});
 if(!candidates.length){const a=el('a','','Return to curriculum');a.href='index.html';grid.append(a)}
 g.append(grid);chapter.append(g);
 // The original contents list duplicates the newly generated guide. Its links are retained in a compact supplementary panel.
 if(oldToc){const d=el('details','ml-lab-original-toc');d.append(el('summary','','Original chapter list'),oldToc);g.append(d)}
}
if(activity.length===1&&!oldNav){const a=activity[0];a.classList.add('ml-lab-nav-fold');a.id=a.id||'ml-activities-fold';a.open=false;const summary=a.querySelector(':scope > summary');if(summary)summary.textContent='Activities and resources';folds.append(a)}else if(activity.length||oldNav){const f=makeFold('ml-activities-fold','Activities and resources');activity.forEach(a=>{a.open=false;f.append(a)});if(oldNav)f.append(oldNav)}
if(legacySVM&&!legacySVM.querySelector('.ml-chapter-guide,.ml-activities,nav'))legacySVM.remove();
const quiz=document.querySelector('form[data-ml-quiz]');if(quiz){const link=el('a','ml-lab-quiz-link','Knowledge check · 10 questions');const target=quiz.closest('section[id]');link.href='#'+(target?.id||quiz.id);bar.append(link)}
main.before(shell);
const panels=[...folds.children];function sync(){const expanded=panels.every(d=>d.open);all.textContent=expanded?'Collapse navigation':'Expand navigation';all.setAttribute('aria-expanded',String(expanded))}
all.addEventListener('click',()=>{const on=!panels.every(d=>d.open);panels.forEach(d=>d.open=on);sync()});panels.forEach(d=>d.addEventListener('toggle',sync));sync();
// Opening every ancestor matters for deep links into optional nested material.
document.addEventListener('click',ev=>{const a=ev.target.closest?.('a[href^="#"],[data-ml-jump],[data-mlx-jump]');if(!a)return;const id=a.dataset.mlJump||a.dataset.mlxJump||a.getAttribute('href')?.slice(1);if(!id)return;const target=document.getElementById(id);if(target)openAncestors(target)},true);
function revealHash(){const id=location.hash.slice(1);if(!id)return;let target;try{target=document.getElementById(decodeURIComponent(id))}catch(_){return}if(target)openAncestors(target)}
window.addEventListener('hashchange',revealHash);revealHash();
if(!quiz)return;
const qs=[...quiz.querySelectorAll('.ml-quiz-question')],score=quiz.querySelector('.ml-quiz-score');if(qs.length!==10||!score)return;
const explanations=qs.map(q=>q.querySelector('.ml-quiz-feedback').textContent);
const clear=()=>qs.forEach((q,i)=>{q.classList.remove('is-correct','is-wrong');const f=q.querySelector('.ml-quiz-feedback');f.hidden=true;f.textContent=explanations[i];q.querySelectorAll('.ml-quiz-option').forEach(l=>l.classList.remove('is-answer','is-selected-wrong'))});
const count=()=>qs.filter(q=>q.querySelector('input:checked')).length;
quiz.addEventListener('change',()=>{clear();score.textContent=count()+' of 10 answered'});
quiz.addEventListener('submit',ev=>{ev.preventDefault();const n=count();if(n!==10){score.textContent='Please answer all ten questions ('+n+' answered).';const missing=qs.find(q=>!q.querySelector('input:checked'));missing.querySelector('input').focus();return}
let total=0;qs.forEach((q,i)=>{const picked=q.querySelector('input:checked'),correct=q.querySelector('input[value="'+q.dataset.answer+'"]'),ok=picked===correct,f=q.querySelector('.ml-quiz-feedback');q.classList.toggle('is-correct',ok);q.classList.toggle('is-wrong',!ok);correct.closest('label').classList.add('is-answer');if(!ok)picked.closest('label').classList.add('is-selected-wrong');f.textContent=(ok?'Correct. ':'Correct answer: '+correct.nextElementSibling.textContent+'. ')+explanations[i];f.hidden=false;if(ok)total++});score.textContent=total+' / 10 correct. '+(total===10?'Excellent!':'Review the explanations and try again.')});
quiz.addEventListener('reset',()=>{clear();score.textContent='0 of 10 answered'});
})();