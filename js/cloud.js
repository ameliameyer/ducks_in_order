/* Account-scoped persistence. Guest records remain untouched until explicitly imported. */
(()=>{
'use strict';
const native=window.localStorage,PROGRESS='ducks-in-order-progress-v4',NOTES='ducks-in-order-lesson-notes-v6',OLDNOTES='ducks-in-order-lesson-notes-v5',VOCAB='dio-vocabulary-v1',PROJECTS='ducks-in-order-projects-v8';
const known=k=>[PROGRESS,NOTES,OLDNOTES,VOCAB,PROJECTS].includes(k)||/^dio-(?:v10-assessment-|assessment-)/.test(k);
const obj=()=>Object.create(null),safeParse=(s,f)=>{try{return JSON.parse(s)??f}catch{return f}};
const keyOf=(k,id)=>encodeURIComponent(k+'|'+id);
const hash=s=>{let a=2166136261,b=5381;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b,33)^s.charCodeAt(i)}return (a>>>0).toString(36)+'-'+(b>>>0).toString(36)};
function flatten(k,raw){
 const out=obj(),put=(id,value)=>{out[keyOf(k,id)]={key:k,item:String(id),value}};
 if(raw==null)return out;
 if(k===PROGRESS){for(const [id,v] of Object.entries(safeParse(raw,{})))if(v&&typeof v==='object')put(id,v)}
 else if(k===NOTES){for(const [lesson,arr] of Object.entries(safeParse(raw,{})))if(Array.isArray(arr))for(const n of arr)if(n&&typeof n.text==='string'){const created=String(n.created||'');put(lesson+':'+hash(created+'|'+n.text),{lesson,text:n.text,created})}}
 else if(k===VOCAB||k===PROJECTS){const a=safeParse(raw,[]);if(Array.isArray(a))for(const v of a)if(v&&typeof v.id==='string')put(v.id,v)}
 else if(k!==OLDNOTES)put('value',String(raw));
 return out
}
function inflate(k,records){const a=Object.values(records).filter(r=>r.key===k);if(k===PROGRESS){const out=obj();for(const r of a)out[r.item]=r.value;return JSON.stringify(out)}if(k===NOTES){const out=obj();for(const r of a){const n=r.value;(out[n.lesson]??=[]).push({text:n.text,created:n.created})}for(const arr of Object.values(out))arr.sort((a,b)=>a.created.localeCompare(b.created));return JSON.stringify(out)}if(k===VOCAB||k===PROJECTS)return JSON.stringify(a.map(r=>r.value));return a.length?String(a[0].value):null}
let user=null,auth=null,db=null,F=null,A=null,onlineLoaded=false,flushing=false,cacheFailed=false,blocked=false,started=false,timer=0,state={records:obj(),pending:obj(),migration:false},cacheKey='',statusEl,action,importButton,retry;
const uid=()=>user?.uid;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const token=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random();
const pendingCount=()=>Object.keys(state.pending).length;
function say(text){if(statusEl)statusEl.textContent=text}
function indicator(){if(!user)return;if(blocked){say('Cloud sync unavailable. Your account data is protected; retry or reload.');return}if(cacheFailed){say('Browser cache full or unavailable. Keep this page open until cloud saving finishes.');return}if(pendingCount()){say(pendingCount()+' change(s) pending cloud save'+(navigator.onLine?'…':' · offline'));return}say(onlineLoaded?'Synced to Firebase':'Offline · showing saved browser copy')}
function store(){if(!user)return;try{native.setItem(cacheKey,JSON.stringify(state));cacheFailed=false}catch{cacheFailed=true}indicator()}
function loadCache(){try{const v=safeParse(native.getItem(cacheKey),null);if(v&&v.records&&v.pending)return {records:v.records,pending:v.pending,migration:!!v.migration}}catch{}return {records:obj(),pending:obj(),migration:false}}
function readGuest(){const records=obj();for(let i=0;i<native.length;i++){const k=native.key(i);if(known(k)&&k!==OLDNOTES)Object.assign(records,flatten(k,native.getItem(k)))}if(!Object.values(records).some(r=>r.key===NOTES)){const old=safeParse(native.getItem(OLDNOTES),{}),converted=obj();for(const [id,n] of Object.entries(old))if(n?.text)converted[id]=[{text:n.text,created:n.updated||'legacy'}];Object.assign(records,flatten(NOTES,JSON.stringify(converted)))}return records}
function applyLocal(k,raw){if(blocked)throw Error('Cloud storage is not ready. Retry sync first.');if(k===OLDNOTES)return;const before=flatten(k,inflate(k,state.records)),after=flatten(k,raw);
 for(const id of new Set([...Object.keys(before),...Object.keys(after)])){if(same(before[id],after[id]))continue;if(after[id])state.records[id]=after[id];else delete state.records[id];state.pending[id]=token()}
 store();schedule();
}
window.DIOStore={getItem(k){if(!known(k)||!user)return native.getItem(k);if(k===OLDNOTES)return null;return inflate(k,state.records)},setItem(k,v){if(!known(k)||!user){native.setItem(k,v);return}applyLocal(k,String(v))},get signedIn(){return !!user},get status(){return !user?'guest':blocked?'blocked':pendingCount()?'pending':onlineLoaded?'synced':'offline'}};
function timeout(p,ms=15000){let t;return Promise.race([p,new Promise((_,rej)=>{t=setTimeout(()=>rej(Error('Connection timed out')),ms)})]).finally(()=>clearTimeout(t))}
function collection(){return F.collection(db,'users',uid(),'learningRecords')}
function reference(id){return F.doc(collection(),id)}
async function pull(){
 const account=uid();const snap=await timeout(F.getDocsFromServer(collection()));if(uid()!==account)throw Error('Account changed');
 const remote=obj(),images=obj();snap.forEach(doc=>{const r=doc.data();if(r.part!==undefined){(images[r.parent]??=[])[r.part]=r.content;return}if(typeof r.key==='string'&&typeof r.item==='string'&&known(r.key)&&r.value!==undefined)remote[doc.id]={key:r.key,item:r.item,value:r.value,imageParts:r.imageParts||0}});
 for(const [id,r] of Object.entries(remote)){if(r.imageParts){const parts=images[id]||[];if(parts.length!==r.imageParts||Array.from({length:r.imageParts},(_,i)=>typeof parts[i]==='string').some(x=>!x))throw Error('Incomplete vocabulary image; reload to retry');r.value={...r.value,image:parts.join('')}}delete r.imageParts}
 for(const id of Object.keys(state.pending)){if(state.records[id])remote[id]=state.records[id];else delete remote[id]}
 state.records=remote;onlineLoaded=true;blocked=false;store();
}
function encodeRecord(id,r){const data={key:r.key,item:r.item,value:r.value,imageParts:0},parts=[];if(r.key===VOCAB&&r.value?.image){const image=r.value.image;data.value={...r.value,image:''};for(let i=0;i<image.length;i+=300000)parts.push(image.slice(i,i+300000));data.imageParts=parts.length}if(new TextEncoder().encode(JSON.stringify(data)).length>750000||parts.length>5)throw Error('Entry exceeds cloud size limit. Reduce its size.');return {data,parts}}
async function write(id,r){
 if(!r){await F.runTransaction(db,async tx=>{const ref=reference(id),old=await tx.get(ref),n=old.data()?.imageParts||0;for(let i=0;i<n;i++)tx.delete(reference(id+'~image~'+i));tx.delete(ref)});return}
 const {data,parts}=encodeRecord(id,r);
 await F.runTransaction(db,async tx=>{const ref=reference(id),old=await tx.get(ref),n=old.data()?.imageParts||0;tx.set(ref,{...data,updatedAt:F.serverTimestamp()});for(let i=0;i<parts.length;i++)tx.set(reference(id+'~image~'+i),{parent:id,part:i,content:parts[i]});for(let i=parts.length;i<n;i++)tx.delete(reference(id+'~image~'+i))});
}
function schedule(){clearTimeout(timer);timer=setTimeout(flush,900);indicator()}
async function flush(){if(!user||!onlineLoaded||blocked||flushing||!navigator.onLine)return;flushing=true;const account=uid();try{for(const id of Object.keys(state.pending)){if(uid()!==account)break;const version=state.pending[id],r=state.records[id];await timeout(write(id,r),20000);if(uid()!==account)break;if(state.pending[id]===version)delete state.pending[id];store()}indicator()}catch(e){say('Cloud save pending: '+(e.code||e.message)+'. Your changes are retained in this browser if space permits. Retry sync.')}finally{flushing=false;if(pendingCount()&&navigator.onLine&&uid()===account&&onlineLoaded&&!blocked) {clearTimeout(timer);timer=setTimeout(flush,15000)}}}
async function importGuest(){if(!user||!onlineLoaded||blocked){say('Connect to Firebase before importing existing browser data.');return}const guest=readGuest(),count=Object.keys(guest).length;if(!count){say('No existing browser records to import.');return}if(!confirm('Import '+count+' existing records from this browser into '+(user.email||'your account')+'? Existing cloud records will be kept.'))return;let n=0;for(const [id,r] of Object.entries(guest)){if(!state.records[id]&&!state.pending[id]){state.records[id]=r;state.pending[id]=token();n++}}state.migration=true;store();await flush();say(pendingCount()?'Imported locally; cloud save pending.':n+' records imported and synced.');location.reload()}
function ui(){const header=document.querySelector('.learning-hero');if(!header)return;const bar=document.createElement('div');bar.className='dio-cloud-bar';statusEl=document.createElement('span');statusEl.setAttribute('role','status');statusEl.textContent='Connecting to Firebase…';action=document.createElement('button');action.type='button';action.textContent='Sign in with Google';action.disabled=true;importButton=document.createElement('button');importButton.type='button';importButton.textContent='Import existing browser data';importButton.hidden=true;retry=document.createElement('button');retry.type='button';retry.textContent='Retry sync';retry.hidden=true;bar.append(statusEl,action,importButton,retry);header.after(bar);const style=document.createElement('style');style.textContent='.dio-cloud-bar{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:10px;padding:10px max(16px,calc((100vw - 1050px)/2));background:white;border-bottom:1px solid #e1e6ec;color:#455b75;font:600 .82rem Montserrat,sans-serif}.dio-cloud-bar span{flex:1;min-width:160px}.dio-cloud-bar button{font:inherit;color:#355674;background:#fff;border:1px solid #ccd4df;border-radius:7px;padding:8px 12px;cursor:pointer}.dio-cloud-bar button:disabled{opacity:.5}.dio-cloud-bar [hidden]{display:none!important}';document.head.append(style)}
async function init(){
 ui();try{
 const base='https://www.gstatic.com/firebasejs/13.4.0/';const [app,a,f]=await timeout(Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]),25000);
 A=a;F=f;const instance=app.initializeApp({apiKey:'AIzaSyC_AlATrBALKPbyLYap_M2rRf6-hQwxsl0',authDomain:'ducksinorder-b74e6.firebaseapp.com',projectId:'ducksinorder-b74e6',storageBucket:'ducksinorder-b74e6.firebasestorage.app',messagingSenderId:'512866348638',appId:'1:512866348638:web:065e4a2d423edfcf434ecf'});auth=A.getAuth(instance);db=F.getFirestore(instance);
 user=await timeout(new Promise((resolve,reject)=>{const off=A.onAuthStateChanged(auth,u=>{off();resolve(u)},reject)}));
 if(user){cacheKey='dio-cloud-cache-v1:'+uid();state=loadCache();try{await pull()}catch(e){blocked=!Object.keys(state.records).length&&!pendingCount();say('Could not load Firebase: '+(e.code||e.message)+'. '+(blocked?'Saving is paused.':'Using your account’s browser cache.'))}action.textContent='Sign out';importButton.hidden=!onlineLoaded||!Object.keys(readGuest()).length;retry.hidden=false;importButton.onclick=importGuest;retry.onclick=async()=>{try{await pull();await flush();if(!pendingCount())location.reload()}catch(e){say('Sync failed: '+(e.code||e.message))}};action.onclick=async()=>{await flush();if(pendingCount()||flushing){say('Finish syncing before signing out.');return}await A.signOut(auth);location.reload()};if(onlineLoaded){indicator();schedule();if(!state.migration&&!importButton.hidden)say('Signed in · import existing browser data to migrate your earlier work.');}}
 else{say('Guest mode · sign in to save across devices');action.onclick=async()=>{action.disabled=true;try{await A.signInWithPopup(auth,new A.GoogleAuthProvider());location.reload()}catch(e){say('Sign-in failed: '+(e.code||e.message));action.disabled=false}}}
 action.disabled=false;A.onAuthStateChanged(auth,u=>{if(started&&(u?.uid||null)!==(uid()||null))location.reload()});window.addEventListener('online',async()=>{if(user){try{if(!onlineLoaded){await pull();location.reload();return}await flush()}catch(e){say('Cloud connection unavailable. Retry sync.')}}});window.addEventListener('beforeunload',e=>{if(user&&pendingCount()&&cacheFailed){e.preventDefault();e.returnValue=''}});started=true;
 }catch(e){say('Firebase unavailable: '+(e.code||e.message)+'. Guest records are separate from your account. Reload to retry.');if(action)action.disabled=true}
}
window.DIOStore.ready=new Promise(resolve=>{document.addEventListener('DOMContentLoaded',()=>{init().finally(resolve)},{once:true})});
})();