/* Nourish · Working out calories and macros for a food entry, AI recalculation queue */
/* work out calories + macros for one food entry: AI first (if on), offline estimate as backup */
const PLUS=/\s*(?:\+|\bplus\b)\s*/i;
const sumFoods=(L,txt,src)=>{const s=L.reduce((a,x)=>({cal:a.cal+x.cal,p:a.p+x.p,c:a.c+x.c,f:a.f+x.f,fb:a.fb+(+x.fb||0),su:a.su+(+x.su||0)}),{cal:0,p:0,c:0,f:0,fb:0,su:0});return Object.assign(s,L.length===1?L[0]:{name:txt,qty:'',key:'',g:0,ug:0},{src,calv:L.every(x=>x.calv===CALV)?CALV:0})};
async function calcFood(txt){const why={};
 if(AI&&AI.k){
  /* Checked saved values remain available offline; online requests review the portion. */
  if(navigator.onLine===false&&S.kb&&Object.keys(S.kb).length){const hit=[];for(const p of txt.split(PLUS).filter(Boolean)){const x=await lookup(p,1);if(!x||x.est)break;hit.push(x)}if(hit.length&&hit.length===txt.split(PLUS).filter(Boolean).length)return sumFoods(hit,txt,'ai')}
  if(navigator.onLine!==false)try{const r=await aiParse(txt);if(r&&r.fo.length){await aiCheck(r.fo,txt);autoSave(r.fo);const s=r.fo.reduce((a,x)=>({cal:a.cal+x.cal,p:a.p+x.p,c:a.c+x.c,f:a.f+x.f,fb:a.fb+(+x.fb||0),su:a.su+(+x.su||0)}),{cal:0,p:0,c:0,f:0,fb:0,su:0});if(s.cal>0)return Object.assign(s,r.fo.length===1?r.fo[0]:{name:txt,qty:'',key:'',g:0,ug:0},{src:'ai',calv:CALV,tip:r.fo.map(x=>x.tip).filter(Boolean).join(' ').slice(0,170)})}}catch(e){why.err=String(e.message||e)}}
 const ps=txt.split(PLUS).filter(Boolean);
 if(ps.length>1){const s={cal:0,p:0,c:0,f:0,fb:0,su:0};for(const x of ps){const r=await lookup(x);if(!r)return why.err?{err:why.err}:null;s.cal+=r.cal;s.p+=r.p;s.c+=r.c;s.f+=r.f;s.fb+=r.fb||0;s.su+=r.su||0}return Object.assign(s,{name:txt,qty:'',key:'',g:0,ug:0,src:'off',err:why.err})}
 const r=await lookup(txt);if(r)autoSave([r]);return r?Object.assign({},r,{src:'off',err:why.err}):(why.err?{err:why.err}:null)}
let edBusy=false;
function busyUI(on){const c=document.querySelector('.fc.editing');if(!c)return;c.classList.toggle('busy',on);c.querySelectorAll('input,button').forEach(e=>e.disabled=on);const sb=document.getElementById('e_s'),m=document.getElementById('e_msg');if(sb)sb.textContent=on?'Analysing…':'Save';if(m){m.style.color='var(--mu)';m.innerHTML=on?'<span class="an">Analysing<span class="dots"></span></span>':''}}
const cardEl=(k,x)=>document.querySelector('.fc[data-ck="'+k+'"][data-cx="'+x+'"]');
function closeCard(k,x,cb){const c=cardEl(k,x);if(!c){if(cb)cb();return}
 if(c.contains(document.activeElement)&&document.activeElement.blur)document.activeElement.blur();
 c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));c.classList.remove('editing','busy');
 setTimeout(()=>{if(!c.classList.contains('editing')){const e=c.querySelector('.ei');if(e)e.innerHTML=''}if(cb)cb()},AN?300:0)}
const foodEditText=it=>{const q=String(it.qty||'').trim(),name=String(it.name||'').trim();return q&&q.toLowerCase().includes(name.toLowerCase())?q:[q,name].filter(Boolean).join(' ')};
function edForm(k,x){const L=k==='f'?S.logs[day]:S.acts[day],it=L[x],n=k==='f'?gn(L,x):1;
 const mrow=k==='f'?`<label>Meal</label><div class="mpk">${MEALS.map(([m,e])=>`<button type="button" class="mpc${mealFor(it)===m?' on':''}" data-em="${m}"><span>${e}</span><small>${m}</small></button>`).join('')}</div>`:'';
 return k==='f'?edBox(mrow+(n>1?L.slice(x,x+n).map((y,j)=>`<div class="egr"><div class="eg food-edit">${fld('Food and amount','e_n'+j,foodEditText(y))}</div><button type="button" class="g edl" data-edel="${j}" aria-label="Delete ${esc(y.name)}">${RMI}</button></div>`).join(''):`<div class="eg food-edit">${fld('Food and amount','e_n',foodEditText(it))}</div>`),HF):edBox(`<div class="eg">${fld('Activity','e_n',it.name)}${fld('Minutes','e_mn',it.min,1)}</div>`,HA)}
function bindEd(){const s=document.getElementById('e_s');if(!s)return;s.onclick=saveEdit;document.getElementById('e_x').onclick=()=>{if(edBusy)return;const e=ed;ed=null;if(e)closeCard(e.k,e.i)};
 document.querySelectorAll('.ei input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')saveEdit()});
 {const dl=document.getElementById('e_d');if(dl)dl.onclick=()=>{if(edBusy||!ed)return;const c=cardEl(ed.k,ed.i);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(c)swipeDel(c)}}
 document.querySelectorAll('.ei [data-edel]').forEach(b=>b.onclick=()=>{if(edBusy||!ed||ed.k!=='f')return;const e=ed,arr=S.logs[e.d],x=e.i+ +b.dataset.edel,it=arr&&arr[x];if(!it)return;
  const snap=JSON.stringify(arr),g=it.gid;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();ed=null;arr.splice(x,1);
  if(g){const rest=arr.filter(y=>y.gid===g);if(rest.length===1)delete rest[0].gid}save();render();undoToast('Deleted '+it.name,()=>{S.logs[e.d]=JSON.parse(snap);save();render()})});
 document.querySelectorAll('.ei [data-em]').forEach(b=>b.onclick=()=>{if(!ed)return;ed.meal=b.dataset.em;b.parentNode.querySelectorAll('[data-em]').forEach(x=>x.classList.toggle('on',x===b))})}
function openEd(k,x){if(edBusy)return;const prev=ed;if(prev&&!(prev.k===k&&prev.i===x&&prev.d===day))closeCard(prev.k,prev.i);
 ed={k,i:x,d:day};const c=cardEl(k,x);if(!c){render();return}
 const e=c.querySelector('.ei');if(!c.classList.contains('editing')){e.innerHTML=edForm(k,x);bindEd();void c.offsetWidth;c.classList.add('editing')}
 /* the editor opens without focusing the field, so the keyboard stays down until the field is tapped */
 if(document.activeElement&&document.activeElement!==document.body&&document.activeElement.blur)document.activeElement.blur()}
async function saveEdit(){if(edBusy||!ed)return;const e0=ed,g=id=>document.getElementById(id).value,n=id=>Math.max(0,+g(id)||0);
 const arr0=e0.k==='f'?S.logs[e0.d]:S.acts[e0.d];
 const done=notice=>{if(ed===e0)ed=null;const t=arr0[e0.i];if(t)NEWW.add(t);save();closeCard(e0.k,e0.i,()=>{render();if(notice){const st=document.getElementById('st');if(st)st.textContent=notice}flushAI()})};
 if(e0.k==='f'){const arr=S.logs[e0.d],n=gn(arr,e0.i),its=arr.slice(e0.i,e0.i+n),ch=[];
  for(let j=0;j<its.length;j++){const it=its[j],sf=n>1?j:'',text=g('e_n'+sf).trim().slice(0,100);
   if(!text){const m=document.getElementById('e_msg');m.style.color='var(--rd)';m.textContent='Enter a food and amount.';return}
   if(text!==foodEditText(it))ch.push({it,text})}
  if(!ch.length){if(e0.meal)its.forEach(y=>y.meal=e0.meal);return done()}
  edBusy=true;busyUI(true);
  const rs=[];for(const c of ch){let r=null;try{r=await calcFood(c.text)}catch(x){r={err:String(x.message||x)}}rs.push(r)}
  edBusy=false;if(its.some(y=>!arr.includes(y)))return;
  if(rs.some(r=>!r||r.err&&!r.cal)){if(ed===e0&&document.getElementById('e_msg')){busyUI(false);const m=document.getElementById('e_msg'),r=rs.find(r=>!r||r.err&&!r.cal);m.style.color='var(--rd)';m.textContent='Could not calculate'+(r&&r.err?' ('+r.err+')':'')+'. Try again.'}return}
  if(e0.meal)its.forEach(y=>y.meal=e0.meal);
  ch.forEach((c,j)=>{const r=rs[j];Object.assign(c.it,{name:r.name,qty:r.qty,key:r.key,g:r.g,ug:r.ug,kbk:r.kbk||null,cal:r.cal,p:r.p,c:r.c,f:r.f,fb:r.fb||0,su:r.su,est:1,ai:r.src==='ai'?1:0,calv:r.calv===CALV?CALV:0,tip:r.src==='ai'?(r.tip||''):''});queueFood(c.it,navigator.onLine===false||!c.it.ai)});
  const failed=rs.find(r=>r.err);return done(failed?'AI lookup failed ('+failed.err+'); used an offline estimate.':'')}
 const arr=S.acts[e0.d],it=arr[e0.i],nm=g('e_n').trim().slice(0,40)||it.name,mn=n('e_mn')>0?n('e_mn'):it.min,nl=nm.toLowerCase(),oldL=String(it.name).toLowerCase();
 let met=null;const k=ACT[nl]?nl:findAct(nl);
 if(k)met=ACT[k][0]*(nl===oldL?(it.f||1):1);
 else if(nl===oldL)met=it.met||(it.min>0?it.cal/(curW(day)*it.min/60):4);
 else if(AI&&AI.k){edBusy=true;busyUI(true);try{const r=await aiParse(nm+' '+mn+' minutes');if(r&&r.ac[0])met=r.ac[0].met}catch(x){}edBusy=false;if(!arr.includes(it))return}
 if(met==null)met=it.met||4;
 if(nl!==oldL){it.f=1;it.lvl=''}
 Object.assign(it,{name:nm,min:r0(mn),met:r1(met),cal:met*curW(day)*mn/60,assumed:false});done()}
let recalcBusy=false,aiRetry=0,aiMessage='',aiWake=false,activeFood=null;
function queueFood(it,pending=true,force=false){it.aiRev=(it.aiRev||0)+1;
 if(pending){it.pendingAI=1;if(force)it.forceAI=1}else{delete it.pendingAI;delete it.forceAI}}
function aiNotice(msg){aiMessage=msg;const out=document.getElementById('rcmsg');if(out)out.textContent=msg;
 document.querySelectorAll('[data-rcf]').forEach(b=>{const busy=(S.logs[day]||[])[+b.dataset.rcf]===activeFood;b.disabled=busy;b.textContent=busy?'Analyzing…':'↻ Reanalyze'})}
function pendingFoods(){return Object.entries(S.logs).flatMap(([d,L])=>L.filter(it=>it.pendingAI).map(it=>({d,it})))}
/* Pending flags live with the locally saved entries, so retries survive restarts. */
async function flushAI(){clearTimeout(aiRetry);if(recalcBusy)return;
 if(!pendingFoods().length)return;
 if(!AI||!AI.k){aiNotice('');return}
 if(navigator.onLine===false){aiNotice('');return}
 if(edBusy||ed){aiRetry=setTimeout(flushAI,500);return}
 recalcBusy=true;aiWake=false;aiNotice('Recalculating saved changes…');let updated=0,error='';const attempted=new Set();
 try{
  while(navigator.onLine!==false&&!edBusy&&!ed){
   const next=pendingFoods().find(x=>!attempted.has(x.it));if(!next)break;attempted.add(next.it);
   const {d,it}=next,text=foodEditText(it),rev=it.aiRev;activeFood=it;aiNotice('Reanalyzing '+it.name+'…');
   const current=()=>S.logs[d]&&S.logs[d].includes(it)&&it.pendingAI&&it.aiRev===rev&&foodEditText(it)===text;
   try{let r;
   if(it.forceAI){const parsed=await aiParse(text);if(!parsed||!parsed.fo.length)throw new Error('No nutrition returned for '+it.name);
    await aiCheck(parsed.fo,text);if(!current())continue;autoSave(parsed.fo,true);r=sumFoods(parsed.fo,text,'ai');r.tip=parsed.fo.map(x=>x.tip).filter(Boolean).join(' ').slice(0,170)}
   else r=await calcFood(text);
   if(!current())continue;
   if(!r||r.src!=='ai'||!(r.cal>0))throw new Error(r&&r.err||'Could not verify '+it.name);
   Object.assign(it,{cal:r.cal,p:r.p,c:r.c,f:r.f,fb:r.fb||0,su:r.su,g:r.g,ug:r.ug,kbk:r.kbk||null,ai:1,est:0,tip:r.tip||'',calv:r.calv===CALV?CALV:0});
   delete it.pendingAI;delete it.forceAI;updated++;save();
   }catch(e){error=String(e.message||e);console.warn('AI recalculation is pending:',error)}
  }
 }catch(e){error=String(e.message||e);console.warn('AI recalculation is pending:',error)}
 finally{recalcBusy=false;activeFood=null;
  const left=pendingFoods().length;
  aiNotice(error?'AI recalculation failed ('+error+'); will retry.':'');
  if(updated&&!ed&&!edBusy)render();
  if(left&&navigator.onLine!==false)aiRetry=setTimeout(flushAI,aiWake?0:error?30000:500);
 }}
function recalcDay(index){const foods=S.logs[day]||[],L=Number.isInteger(index)?foods.slice(index,index+1):foods;
 if(!L.length){aiNotice('Add a food first.');return}
 L.forEach(it=>{if(it!==activeFood)queueFood(it,true,true)});save();flushAI()}
async function resumeAI(){let changed=false;if(recalcBusy)aiWake=true;
 Object.values(S.logs).forEach(L=>L.forEach(it=>{if(it.pendingAI)return;if(!it.ai){queueFood(it);changed=true}
  else if(it.calv!==CALV){queueFood(it,true,true);changed=true}}));
 if(changed)persist();await flushAI();await kbVerify(true)}