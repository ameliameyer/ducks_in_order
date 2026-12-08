document.addEventListener('DOMContentLoaded',async()=>{
 await window.DIOStore.ready;
 const root=document.getElementById('assessments');
 const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const read=(key,fallback='')=>{try{return window.DIOStore.getItem(key)??fallback}catch{return fallback}};
 const save=(key,value,status)=>{try{window.DIOStore.setItem(key,value);return true}catch{if(status)status.textContent='Could not save: browser storage unavailable.';return false}};
 function draft(key,status){const area=el('textarea',undefined,'practice-area');area.rows=9;area.value=read(key);area.setAttribute('aria-label','Your assessment answer');area.addEventListener('input',()=>{if(save(key,area.value,status))status.textContent='Draft saved.'});return area}
 function reference(solution){const wrap=el('div'),button=el('button','Reveal reference approach','btn'),answer=el('pre',solution);button.type='button';answer.style.whiteSpace='pre-wrap';answer.hidden=true;button.setAttribute('aria-expanded','false');button.onclick=()=>{answer.hidden=!answer.hidden;button.textContent=answer.hidden?'Reveal reference approach':'Hide reference approach';button.setAttribute('aria-expanded',String(!answer.hidden))};wrap.append(button,answer);return wrap}
 try{
 const response=await fetch('data/cumulative-assessments.json?v=21');if(!response.ok)throw Error('Unable to load assessments');const items=await response.json();
 items.forEach((a,i)=>{
 const card=el('article',undefined,'panel');card.style.minWidth='min(100%,320px)';card.append(el('h3',a.title),el('p',a.scenario),el('p',a.task));
 if(!Array.isArray(a.sections)){const status=el('p','Draft saves as you type.','small-muted');card.append(draft('dio-v10-assessment-'+i,status),status,reference(a.solution));root.append(card);return}
 card.style.gridColumn='1 / -1';
 const base='dio-assessment-'+a.id;const dataset=el('details');dataset.append(el('summary',a.datasetLabel||'Shared SQL Server practice dataset'),el('pre',a.dataset));dataset.lastChild.style.whiteSpace='pre-wrap';
 const copy=el('button',a.copyLabel||'Copy dataset SQL','btn');copy.type='button';const copyStatus=el('p','','small-muted');copy.onclick=async()=>{try{await navigator.clipboard.writeText(a.dataset);copyStatus.textContent='Dataset copied.'}catch{copyStatus.textContent='Clipboard unavailable. Select and copy the dataset code manually.'}};dataset.append(copy,copyStatus);card.append(dataset);
 const total=a.sections.reduce((n,s)=>n+s.points,0),summary=el('p','','small-muted');summary.setAttribute('aria-live','polite');card.append(summary);const scores=[];
 function refresh(){const scored=scores.filter(s=>s.value!=='');const points=scored.reduce((n,s)=>n+Number(s.value),0);summary.textContent='Self-assessment: '+points+'/'+total+' points · '+scored.length+'/'+scores.length+' criteria scored. This is not automated grading.'}
 a.sections.forEach((s,j)=>{
 const box=el('section',undefined,'lesson-block');box.append(el('h3',(j+1)+'. '+s.title+' ('+s.points+' points)'),el('p',s.task));const status=el('p','Draft saves as you type.','small-muted');box.append(draft(base+'-draft-'+j,status),status,reference(s.solution));
 const rubric=el('details');rubric.append(el('summary','Self-scoring rubric'));s.rubric.forEach(([label,max],k)=>{const row=el('div'),lab=el('label',label+' (0–'+max+' points) '),input=el('select');input.append(el('option','Not scored'));input.options[0].value='';for(let p=0;p<=max;p++){const opt=el('option',String(p));opt.value=String(p);input.append(opt)}const key=base+'-rubric-'+j+'-'+k;input.value=read(key);if(input.selectedIndex<0)input.value='';input.onchange=()=>{save(key,input.value,status);refresh()};scores.push(input);lab.append(input);row.append(lab);rubric.append(row)});box.append(rubric);card.append(box)
 });refresh();root.append(card)
 });
 }catch(e){root.textContent=e.message}
});