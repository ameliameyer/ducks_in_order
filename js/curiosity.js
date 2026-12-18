/* Independent notebooks using DIOStore's existing cloud-compatible per-record draft namespace. */
document.addEventListener('DOMContentLoaded',async()=>{
 'use strict';
 const root=document.getElementById('curiosity-app');
 if(window.particlesJS)try{particlesJS.load('particles-js','particles.json')}catch{}
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const link=(title,href,cls='curiosity-link')=>{const n=el('a',title,cls);n.href=href;return n};
 const button=(title,fn)=>{const b=el('button',title,'btn');b.type='button';b.onclick=fn;return b};
 const path=(a,t)=>'curiosity-topic.html?'+new URLSearchParams(t?{area:a.id,topic:t.id}:{area:a.id});
 const key=(a,t)=>'dio-assessment-curiosity-notebook-'+a.id+(t?':'+t.id:':area');
 const customKey=a=>'dio-assessment-curiosity-custom-'+a.id;
 const states=['Not started','Learning','Understood','Review again'];
 let store,phases,areas;
 const read=(k,fallback)=>{const raw=store.getItem(k);if(raw===null||raw===undefined)return fallback;try{return JSON.parse(raw)??fallback}catch{return fallback}};
 const record=(a,t)=>{const n=read(key(a,t),{});return {status:states.includes(n.status)?n.status:'Not started',questions:typeof n.questions==='string'?n.questions:'',notes:typeof n.notes==='string'?n.notes:'',examples:typeof n.examples==='string'?n.examples:'',resources:typeof n.resources==='string'?n.resources:''}};
 const topics=a=>[...a.topics,...(read(customKey(a),[]).filter(x=>x&&typeof x.title==='string'&&/^custom-[a-z0-9-]+$/.test(x.id)))];
 const completion=a=>{const ts=topics(a);return {total:ts.length,finished:ts.filter(t=>record(a,t).status==='Understood').length}};
 const progress=(count,total)=>{const bar=el('progress');bar.max=total||1;bar.value=count;bar.setAttribute('aria-label','Topics understood');return bar};
 function exportGuide(){
   const lines=['# Curiosity — My learning guide','Exported '+new Date().toLocaleDateString(),''];
   function write(a,t){const n=record(a,t);lines.push((t?'### ':'#### ')+(t?t.title:'Area notebook'),'','Status: '+n.status,'');for(const [label,value] of [['Questions',n.questions],['Notes / explanations',n.notes],['Examples / practice',n.examples],['Resources',n.resources]])if(value.trim())lines.push('**'+label+'**','',value,'')}
   for(const phase of phases){lines.push('# '+phase.name,'');for(const a of phase.areas){lines.push('## '+a.title,'',a.description,'');write(a);for(const t of topics(a))write(a,t)}}
   const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'})),a=link('Download guide',url);a.download='curiosity-learning-guide.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function hub(){
   const counts=areas.map(completion),total=counts.reduce((n,x)=>n+x.total,0),finished=counts.reduce((n,x)=>n+x.finished,0);
   const summary=el('section',undefined,'panel curiosity-front');summary.append(el('h3','My progress'),el('p',finished+' / '+total+' topics understood','curiosity-status'),progress(finished,total));
   const controls=el('div',undefined,'curiosity-actions');controls.append(button('Export my guide (.md)',exportGuide));summary.append(controls);
   const priority=el('details');priority.append(el('summary','Suggested learning order'));const list=el('ol');
   const order=[['understanding-data','types-of-analysis-descriptive-diagnostic-predictive-and-prescriptive'],['descriptive-statistics'],['distributions'],['visualization'],['eda'],['correlation'],['regression','simple-linear-regression'],['regression','multiple-linear-regression'],['probability'],['sampling'],['hypothesis-testing'],['experimentation'],['customer-product'],['forecasting'],['regression','logistic-regression'],['machine-learning'],['evaluation']];
   for(const [id,tid] of order){const a=areas.find(x=>x.id===id),t=tid?a.topics.find(x=>x.id===tid):null;const li=el('li');li.append(link(t?t.title:a.title,path(a,t)));list.append(li)}priority.append(list);summary.append(priority);root.append(summary);
   for(const phase of phases){const section=el('section');section.append(el('h2',phase.name));const grid=el('div',undefined,'tile-grid');for(const a of phase.areas){const c=completion(a),card=el('article',undefined,'tile curiosity-card');card.append(el('h3',a.title),el('p',a.description),el('p',c.finished+' / '+c.total+' understood','curiosity-muted'),progress(c.finished,c.total),link('Open '+a.title,path(a),'btn'));grid.append(card)}section.append(grid);root.append(section)}
 }
 let dirty=false;
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
 function notebook(a,t){
   const n=record(a,t),section=el('section',undefined,'panel');section.append(el('h3',t?'My learning notebook':'My area notebook'));
   const f=el('form'),statusLabel=el('label','Learning status');statusLabel.htmlFor='curiosity-status-select';const select=el('select');select.id=statusLabel.htmlFor;for(const s of states){const opt=el('option',s);opt.value=s;select.append(opt)}select.value=n.status;f.append(statusLabel,select);
   const inputs={};for(const [name,title,placeholder] of [['questions','My questions','What am I curious about? What do I still not understand?'],['notes','My notes and explanations','Explain the concept in my own words. When would I use it? How does it work? When could it mislead me?'],['examples','Examples and practice','Add a worked example, practice question, business application or your own experiment.'],['resources','Resources and references','Save links, useful articles, books or other material.']]){
     const lab=el('label',title,'curiosity-note-label');lab.htmlFor='curiosity-'+name;const input=el('textarea');input.id=lab.htmlFor;input.placeholder=placeholder;input.maxLength=50000;input.value=n[name];inputs[name]=input;f.append(lab,input)
   }
   const message=el('p','','curiosity-status');message.setAttribute('role','status');
   f.oninput=()=>{dirty=true;message.textContent='Unsaved changes'};
   const actions=el('div',undefined,'curiosity-actions'),save=el('button','Save notebook','btn');save.type='submit';
   const copy=button('Copy learning prompt',async()=>{const prompt='I am studying '+(t?t.title+' within '+a.title:a.title)+' in my Ducks In Order Curiosity guide. Help me understand the concept in plain English, when to use it, how it works, a visual or worked example, interpretation and common mistakes. Do not write an entire course; teach me step by step and let me ask questions.\n\nMy questions:\n'+inputs.questions.value;try{await navigator.clipboard.writeText(prompt);message.textContent=dirty?'Prompt copied · notebook changes unsaved.':'Prompt copied. Paste it into ChatGPT or your learning chat.'}catch{const field=el('textarea');field.value=prompt;field.setAttribute('aria-label','Copy learning prompt manually');actions.after(field);field.select();message.textContent='Clipboard unavailable; copy the selected prompt manually.'}});
   actions.append(save,copy);f.append(actions,message);
   f.onsubmit=e=>{e.preventDefault();const value={status:select.value};for(const [id,input] of Object.entries(inputs))value[id]=input.value;try{store.setItem(key(a,t),JSON.stringify(value));dirty=false;message.textContent=store.signedIn?(store.status==='synced'?'Saved to your account.':'Saved to account browser cache · Firebase sync status is shown above.'):'Saved in this browser. Sign in and import guest records to sync across devices.';if(!t)refreshAreaProgress(a)}catch(err){message.textContent='Could not save: '+err.message+' Keep this page open and retry.'}};
   const hints=el('details');hints.append(el('summary','Questions to guide my learning'),el('p','What is it? What problem does it solve? When should I use it? How does it work? What assumptions matter? How would I interpret it? When could it mislead me? How would I explain it to a stakeholder?'));section.append(hints,f);return section
 }
 function refreshAreaProgress(a){const target=document.getElementById('curiosity-area-progress');if(target){const c=completion(a);target.replaceChildren(el('p',c.finished+' / '+c.total+' topics understood','curiosity-status'),progress(c.finished,c.total))}}
 function areaPage(a){
   root.append(el('h2',a.title),el('p',a.description));const count=el('div');count.id='curiosity-area-progress';root.append(count);refreshAreaProgress(a);
   const section=el('section',undefined,'panel');section.append(el('h3','Learning topics'));const list=el('div',undefined,'curiosity-topics');
   function render(){list.replaceChildren();for(const t of topics(a)){const card=link(t.title,path(a,t),'curiosity-topic');card.append(el('span',record(a,t).status,'curiosity-done'));list.append(card)}refreshAreaProgress(a)}
   section.append(list);render();const add=el('form');const lab=el('label','Add a topic of my own');lab.htmlFor='custom-topic';const input=el('input');input.id='custom-topic';input.type='text';input.required=true;input.maxLength=150;input.placeholder='A new topic I want to investigate';const actions=el('div',undefined,'curiosity-actions'),submit=el('button','Add topic','btn');submit.type='submit';const status=el('p','','curiosity-status');status.setAttribute('role','status');actions.append(submit,status);add.append(lab,input,actions);add.onsubmit=e=>{e.preventDefault();const title=input.value.trim();if(!title)return;if(topics(a).some(t=>t.title.toLowerCase()===title.toLowerCase())){status.textContent='This topic already exists.';return}const id='custom-'+(crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));try{const current=read(customKey(a),[]);store.setItem(customKey(a),JSON.stringify([...current,{id,title}]));input.value='';status.textContent='Topic added.';render()}catch(err){status.textContent='Could not add: '+err.message}};section.append(add);root.append(section,notebook(a));const ix=areas.indexOf(a);const nav=el('nav',undefined,'curiosity-next');nav.setAttribute('aria-label','Learning areas');if(ix>0)nav.append(link('← '+areas[ix-1].title,path(areas[ix-1])));if(ix<areas.length-1)nav.append(link(areas[ix+1].title+' →',path(areas[ix+1])));root.append(nav)
 }
 function topicPage(a,t){
   root.append(link('← '+a.title,path(a)),el('h2',t.title),notebook(a,t));const ts=topics(a),ix=ts.findIndex(x=>x.id===t.id),nav=el('nav',undefined,'curiosity-next');nav.setAttribute('aria-label','Learning topics');if(ix>0)nav.append(link('← '+ts[ix-1].title,path(a,ts[ix-1])));if(ix<ts.length-1)nav.append(link(ts[ix+1].title+' →',path(a,ts[ix+1])));else nav.append(link('Back to '+a.title,path(a)));root.append(nav)
 }
 try{
   if(!window.DIOStore)throw Error('Account storage did not load. Refresh to try again.');
   store=window.DIOStore;
   const response=await fetch('data/curiosity.json?v=1');if(!response.ok)throw Error('Could not load the learning outline.');
   phases=await response.json();areas=phases.flatMap(p=>p.areas);
   await store.ready;root.replaceChildren();
   const params=new URLSearchParams(location.search),a=areas.find(x=>x.id===params.get('area'));
   if(location.pathname.endsWith('curiosity-topic.html')){
     if(!a)throw Error('This learning area was not found.');
     if(params.has('topic')){const t=topics(a).find(x=>x.id===params.get('topic'));if(!t)throw Error('This topic was not found.');document.title=t.title+' | Curiosity | Ducks In Order';topicPage(a,t)}
     else{document.title=a.title+' | Curiosity | Ducks In Order';areaPage(a)}
   }else hub()
 }catch(e){root.replaceChildren(el('p',e.message),link('Return to Curiosity','curiosity.html'))}
});
