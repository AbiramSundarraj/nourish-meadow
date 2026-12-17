/* Nourish · Meal plans, the all-plans sheet and search launchers */
function planStore(){if(!S.plans)S.plans={saved:[],days:{}};return S.plans}
/* A plan is a list of parts of the day. Older plans were one block of text, so they are
   parsed back into the same shape; `foods` stays in sync as plain text for backup and export. */
const PSLOT=[['Pre-workout','⚡'],['Breakfast','🌅'],['Lunch','🍛'],['Snacks','🍪'],['Dinner','🌙'],['Drinks','🥤'],['Midnight','🌃'],['Other','🍽️']];
const PSLABEL={Midnight:'Midnight / late night',Other:'Anytime (no set time)'};
const PSODD=s=>s==='Midnight';
const PSEMO=s=>(PSLOT.find(x=>x[0]===s)||[])[1]||'🍽️';
const PSX=/^\s*(pre[\s-]?workout|breakfast|brunch|lunch|snacks?|dinner|supper|drinks?|midnight|late[\s-]?night|anytime|other)\s*[:\-\u2013]\s*/i;
function pslotName(t){const k=String(t||'').toLowerCase().replace(/[\s-]/g,'');
 return k.startsWith('pre')?'Pre-workout':(k.startsWith('break')||k.startsWith('brunch'))?'Breakfast':k.startsWith('lunch')?'Lunch':k.startsWith('snack')?'Snacks':(k.startsWith('dinner')||k.startsWith('supper'))?'Dinner':k.startsWith('drink')?'Drinks':(k.startsWith('mid')||k.startsWith('late'))?'Midnight':'Other'}
function planItems(p){if(!p)return[];
 if(Array.isArray(p.items))return p.items.filter(i=>i&&String(i.text||'').trim());
 const out=[];
 String(p.foods||'').split('\n').forEach(line=>{const t=line.trim();if(!t)return;const m=t.match(PSX);
  if(m){const text=t.slice(m[0].length).trim();if(text)out.push({slot:pslotName(m[1]),text:text,cal:null})}
  else if(out.length)out[out.length-1].text+=', '+t;
  else out.push({slot:'Other',text:t,cal:null})});
 return out}
const planFoodsText=items=>items.filter(i=>String(i.text||'').trim()).map(i=>i.slot+': '+String(i.text).trim()).join('\n');
const planOrder=items=>items.slice().sort((a,b)=>PSLOT.findIndex(x=>x[0]===a.slot)-PSLOT.findIndex(x=>x[0]===b.slot));
function planCal(p){const it=planItems(p),t={cal:0,p:0,c:0,f:0,fb:0,su:0,miss:0,n:it.length};
 it.forEach(i=>{const v=+i.cal;if(Number.isFinite(v)&&v>0){t.cal+=v;t.p+=+i.p||0;t.c+=+i.c||0;t.f+=+i.f||0;t.fb+=+i.fb||0;t.su+=+i.su||0}else t.miss++});
 t.cal=Math.round(t.cal);t.known=t.n>0&&!t.miss;return t}
function applyPlan(id,d,replace=false){const P=planStore(),p=P.saved.find(x=>x.id===id);
 if(!p)throw new Error('Choose a saved plan first.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(new Date(d+'T12:00:00').getTime())||iso(new Date(d+'T12:00:00'))!==d)throw new Error('Choose a valid date.');
 if(P.days[d]&&!replace)throw new Error('This date already has a plan. Select Replace existing plan to continue.');
 P.days[d]={id:p.id,name:p.name,foods:p.foods,note:p.note||'',items:planItems(p).map(i=>Object.assign({},i)),cal:planCal(p).cal,followed:null};save()}
/* Apply one saved plan to many days. Dates that already hold a plan are kept unless replace is set. */
function planDaysDates(days,weeks){const out=[],set=new Set(days);
 for(let i=0;i<weeks*7;i++){const d=shift(todayS,i);if(set.has(new Date(d+'T12:00:00').getDay()))out.push(d)}
 return out}
function applyPlanDates(id,dates,replace=false){const P=planStore();
 if(!P.saved.some(x=>x.id===id))throw new Error('Choose a saved plan first.');
 const list=[...new Set(dates)].sort();
 if(!list.length)throw new Error('Choose at least one date or day.');
 const done=[],skip=[];
 list.forEach(d=>{if(P.days[d]&&!replace){skip.push(d);return}applyPlan(id,d,true);done.push(d)});
 return{done,skip}}
function planStatus(d,v){const p=planStore().days[d];
 if(!p)throw new Error('No plan is applied to this date.');
 if(d>todayS)throw new Error('Follow up once the planned day has started.');
 if(v!==true&&v!==false&&v!==null)throw new Error('Choose Yes or No.');
 p.followed=v;save()}
let PLOPEN=false;
const planMin=()=>!PLOPEN;
/* Each planned part of the day has an add button: it logs that meal under its own meal heading
   (Breakfast, Pre-workout...) whatever the time is now. The plan itself is never changed. */
const planKey=(d,i)=>d+'|'+i.slot+'|'+String(i.text).trim();
const planAdded=(d,i)=>(S.logs[d]||[]).some(e=>e.plk===planKey(d,i));
const PLI_ADD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
 PLI_OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
function planAddBtn(d,i,k){const done=planAdded(d,i),lb=PSLABEL[i.slot]||i.slot;
 return `<button type="button" class="pladd${done?' on':''}" data-plan-add="${d}:${k}" aria-label="${done?'Added to ':'Add to '}${esc(lb)}: ${esc(i.text)}"${done?' disabled':''}>${done?PLI_OK:PLI_ADD}</button>`}
async function planLog(d,i){const fo=[],raw=[],miss=[];
 for(const seg of entrySegments(String(i.text))){const r=await doSeg(seg);fo.push(...r.fo);raw.push(...r.raw);miss.push(...r.miss)}
 if(!fo.length)throw new Error('Could not recognise '+(miss.length?'“'+miss.join('”, “')+'”':'these foods')+'. Edit the plan and try simpler food names.');
 autoSave(raw);const ts=Date.now(),k=planKey(d,i);
 fo.forEach(x=>{x.ts=ts;x.plk=k;if(i.slot!=='Other')x.meal=i.slot;queueFood(x,navigator.onLine===false||!x.ai)});
 (S.logs[d]=S.logs[d]||[]).push(...fo);fo.forEach(x=>NEWW.add(x));save();flushAI();
 return{fo,miss}}
/* Inline editor for the plan on one day. The draft survives a redraw; the saved plan is not touched. */
let PEDIT=null;
function planEditOpen(b){const d=b.dataset.planEdit,x=planStore().days[d],box=b.closest('.plan-entry');if(!x||box.querySelector('.plef'))return;
 const items=planItems(x),was=sl=>items.filter(i=>i.slot===sl).map(i=>i.text).join(', ');
 if(!PEDIT||PEDIT.d!==d)PEDIT={d,vals:{}};
 const f=document.createElement('div');f.className='plef';
 f.innerHTML=PSLOT.map(([sl,e])=>`<label>${e} ${esc(PSLABEL[sl]||sl)}<textarea data-pe="${sl}" rows="1" maxlength="600" placeholder="${esc(PSPH[sl]||'')}">${esc(PEDIT.vals[sl]??was(sl))}</textarea></label>`).join('')+'<div class="plan-actions"><button type="button" class="sv" data-pesave>Save</button><button type="button" class="x" data-pecancel>Cancel</button></div><div class="mu" role="status"></div>';
 const hide=[...box.children].slice(1);hide.forEach(c=>c.hidden=true);box.appendChild(f);arrive(f);
 f.oninput=e=>{PEDIT.vals[e.target.dataset.pe]=e.target.value};
 f.querySelector('[data-pecancel]').onclick=()=>{PEDIT=null;f.remove();hide.forEach(c=>{c.hidden=false;arrive(c)})};
 const save_=f.querySelector('[data-pesave]'),msg=f.querySelector('[role=status]');
 save_.onclick=async()=>{const next=[];
  for(const t of f.querySelectorAll('[data-pe]')){const sl=t.dataset.pe,v=t.value.trim();if(!v)continue;
   if(v===was(sl))next.push(...items.filter(i=>i.slot===sl));else next.push({slot:sl,text:v,cal:null})}
  if(!next.length){msg.textContent='Add at least one food, or use Remove.';return}
  save_.disabled=true;msg.textContent='Working out calories…';
  for(const i of next){if(+i.cal>0)continue;
   try{const r=await calcFood(planQuery(i.text));if(r&&r.cal>0)Object.assign(i,{cal:Math.round(r.cal),p:+r.p||0,c:+r.c||0,f:+r.f||0,fb:+r.fb||0,su:+r.su||0});else i.nf=1}catch(e){i.nf=1}}
  const now=planStore().days[d];if(!now||!PEDIT||PEDIT.d!==d)return;
  Object.assign(now,{items:next,foods:planFoodsText(next),cal:planCal({items:next}).cal});PEDIT=null;save();render();arrive(document.querySelector('.plcd'))}}
function vDayPlan(){const P=planStore(),p=P.days[day];
 if(!p)return'';
 const row=d=>{const x=P.days[d],it=planOrder(planItems(x)),past=d<=todayS;
  const menu=it.length?`<div class="plan-menu">${it.map((i,k)=>`<div class="plrow${PSODD(i.slot)?' odd':''}"><span class="pse">${PSEMO(i.slot)}</span><div class="plrt"><b>${esc(PSLABEL[i.slot]||i.slot)}</b><span>${esc(i.text)}</span></div>${+i.cal>0?`<span class="plmk"><b>${r0(i.cal)}</b> kcal</span>`:''}${planAddBtn(d,i,k)}</div>`).join('')}</div>`:`<div class="plan-foods">${esc(x.foods||'')}</div>`;
  return `<div class="plan-entry${d===day?' plmain':''}"><div class="plent"><b>${esc(x.name)}</b><span>${fmtL(d)}</span></div>${menu}${x.note?`<div class="plnote">${esc(x.note)}</div>`:''}<div class="plfr">${past?`<span class="plfl">Followed?</span><span class="hyn good plfw" role="group" aria-label="Followed the plan" data-i="${x.followed===true?0:x.followed===false?1:-1}"><i class="hsl"></i><button type="button" class="${x.followed===true?'on y':''}" data-plan-answer="${d}:yes" aria-pressed="${x.followed===true}">Yes</button><button type="button" class="${x.followed===false?'on n':''}" data-plan-answer="${d}:no" aria-pressed="${x.followed===false}">No</button></span>`:'<span class="plfl">Upcoming</span>'}${d===day&&P.saved.length?`<button type="button" class="pl plapo" data-plan-apply="${esc(x.id||'')}">Apply to other days</button>`:''}</div><div class="plbar"><button type="button" data-plan-edit="${d}">Edit</button>${P.saved.length?`<button type="button" data-plan-replace="${d}">Replace plan</button>`:''}<button type="button" class="plrm" data-plan-remove="${d}" aria-label="Remove plan for ${d}">Remove</button></div></div>`};
 const mn=planMin(),pt=p?planCal(p):null;
 return `<div class="card plcd${mn?' min':''}"><button type="button" class="plhd" data-plan-min aria-expanded="${!mn}" aria-label="${mn?'Show':'Hide'} plan for the day"><span class="plic" aria-hidden="true">🍽️</span><span class="pltt"><b>Meal plan</b><small>${p?esc(p.name):'No plan for this day'}</small></span>${pt&&pt.cal>0?`<span class="pltot"><b>${r0(pt.cal)}</b> kcal</span>`:''}<i class="plch" aria-hidden="true"></i></button>
 <div class="plbw"><div class="plbi">${p?row(day):''}<div class="plft"><button type="button" data-plan-all>All plans</button><button type="button" data-plan-open>Manage plans</button></div></div></div></div>`}
/* "2 idli, 1 coffee" is several foods: the estimator takes them joined with + */
const planQuery=t=>String(t||'').replace(/\s*,\s*|\s+and\s+/gi,' + ').replace(/\s*\+\s*/g,' + ').trim();
let PFILL=0;
/* Older plans were saved as plain text with no calories. Work them out once, quietly, and keep them. */
async function planFill(objs){if(PFILL)return;
 const todo=[];
 objs.filter(Boolean).forEach(o=>{const it=planItems(o);o.items=it;
  it.forEach(i=>{if(!(+i.cal>0)&&!i.nf)todo.push(i)})});
 if(!todo.length)return;PFILL=1;
 try{for(const i of todo){
   try{const r=await calcFood(planQuery(i.text));
    if(r&&r.cal>0)Object.assign(i,{cal:Math.round(r.cal),p:+r.p||0,c:+r.c||0,f:+r.f||0,fb:+r.fb||0,su:+r.su||0});else i.nf=1}
   catch(e){i.nf=1}}
  objs.filter(Boolean).forEach(o=>{o.cal=planCal(o).cal;o.foods=planFoodsText(planItems(o))});
  save()}
 finally{PFILL=0}
 render()}
function bindPlans(){document.querySelectorAll('#planopen,[data-plan-open]').forEach(b=>b.onclick=()=>openPlan());
 document.querySelectorAll('[data-plan-all]').forEach(b=>b.onclick=()=>openPlanSheet());
 document.querySelectorAll('[data-plan-apply]').forEach(b=>b.onclick=()=>openPlanSheet({start:{id:b.dataset.planApply,apply:true}}));
 document.querySelectorAll('[data-plan-min]').forEach(b=>b.onclick=()=>{const c=b.closest('.plcd'),on=!c.classList.contains('min');c.classList.toggle('min',on);b.setAttribute('aria-expanded',!on);b.setAttribute('aria-label',(on?'Show':'Hide')+' meal plan');PLOPEN=!on});
 if(document.querySelector('[data-plan-open]')){const P=planStore();
  planFill([P.days[day]].concat(Object.keys(P.days).filter(d=>d<todayS&&P.days[d].followed==null).map(d=>P.days[d])).concat(P.saved))}
 document.querySelectorAll('[data-plan-add]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;
  const[d,k]=b.dataset.planAdd.split(':'),x=planStore().days[d],i=x&&planOrder(planItems(x))[+k];if(!i)return;
  b.disabled=true;b.classList.add('busy');
  try{const r=await planLog(d,i),lb=PSLABEL[i.slot]||i.slot;render();
   undoToast('Added to '+lb+(d===day?'':' on '+fmtL(d)),()=>{const L=S.logs[d]||[];r.fo.forEach(e=>{const n=L.indexOf(e);if(n>=0)L.splice(n,1)});save();render()});
   if(r.miss.length)aiNotice('Not recognised, so not added: '+r.miss.join(', '))}
  catch(err){b.disabled=false;b.classList.remove('busy');aiNotice(String(err.message||err))}});
 document.querySelectorAll('[data-plan-answer]').forEach(b=>b.onclick=()=>{const[d,v]=b.dataset.planAnswer.split(':'),x=planStore().days[d],val=v==='yes';planStatus(d,x.followed===val?null:val);
  const w=b.parentNode,a=x.followed;w.dataset.i=a===true?0:a===false?1:-1;
  w.querySelectorAll('button').forEach(t=>{const yes=t.dataset.planAnswer.endsWith(':yes'),on=a===yes;t.classList.toggle('on',on);t.classList.toggle('y',on&&yes);t.classList.toggle('n',on&&!yes);t.setAttribute('aria-pressed',on)})});
 document.querySelectorAll('[data-plan-edit]').forEach(b=>{b.onclick=()=>planEditOpen(b);if(PEDIT&&PEDIT.d===b.dataset.planEdit)planEditOpen(b)});
 document.querySelectorAll('[data-plan-replace]').forEach(b=>b.onclick=()=>{const d=b.dataset.planReplace;
  openPlanSheet({useLabel:'Use for '+fmtL(d),onPick:id=>{const P=planStore(),old=P.days[d];applyPlan(id,d,true);render();arrive(document.querySelector('.plcd'));
   undoToast('Plan replaced',()=>{P.days[d]=old;save();render()})}})});
 document.querySelectorAll('[data-plan-remove]').forEach(b=>b.onclick=()=>{const P=planStore(),d=b.dataset.planRemove,old=P.days[d];const card=b.closest('.plcd'),el=card.querySelectorAll('.plan-entry').length>1?b.closest('.plan-entry'):card;
  leave(el,()=>{delete P.days[d];save();render();undoToast('Plan removed',()=>{P.days[d]=old;save();render();arrive(document.querySelector('.plcd'))})})})}
const PDOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function planApplyHTML(k){
 return `<div class="plap" id="${k}"><div class="plaph">Apply this plan</div>
 <div class="plapm" role="group" aria-label="Apply by"><button type="button" class="pl on" data-apm="dates" aria-pressed="true">Specific dates</button><button type="button" class="pl" data-apm="days" aria-pressed="false">Days of the week</button></div>
 <div data-appane="dates"><label>Date<input type="date" id="${k}date" value="${day}"></label>
  <div class="plan-actions"><button type="button" class="pl" data-apadd>+ Add date</button></div>
  <div class="plchips" data-apchips></div></div>
 <div data-appane="days" hidden><div class="plapd" role="group" aria-label="Days of the week">${[1,2,3,4,5,6,0].map(n=>`<button type="button" class="pl" data-dow="${n}" aria-pressed="false">${PDOW[n]}</button>`).join('')}</div>
  <label>Repeat for<select data-apweeks>${[1,2,4,8,12].map(n=>`<option value="${n}">${n} week${n>1?'s':''}</option>`).join('')}</select></label></div>
 <div class="mu plapn" data-apsum></div>
 <label class="plapr"><input type="checkbox" data-aprep>Replace existing plan on these days</label>
 <div class="plan-actions"><button type="button" class="sv" data-apgo>Apply</button></div>
 <div class="mu m" data-apmsg role="status" aria-live="polite"></div></div>`}
/* o.id(): the saved plan to apply. o.gate(): optional, returns a message when applying is not allowed yet. */
function planApplyBind(root,k,o){
 const q=s=>root.querySelector('#'+k+' '+s),qa=s=>[...root.querySelectorAll('#'+k+' '+s)];
 let mode='dates';const picked=[],dows=new Set();
 const msg=(t,err)=>{const e=q('[data-apmsg]');e.textContent=t;e.style.color=err?'var(--rd)':'var(--ac)';e.classList.remove('plpop');void e.offsetWidth;if(t)e.classList.add('plpop')};
 const dates=()=>{if(mode==='days')return planDaysDates([...dows],+q('[data-apweeks]').value);
  if(picked.length)return picked.slice();const h=document.getElementById(k+'date');return h&&h.value?[h.value]:[]};
 const paint=()=>{q('[data-apchips]').innerHTML=picked.map(d=>`<span class="plchip">${esc(fmtL(d))}<button type="button" data-aprm="${d}" aria-label="Remove ${d}">×</button></span>`).join('');
  qa('[data-aprm]').forEach(b=>b.onclick=()=>leave(b.parentNode,()=>{const n=picked.indexOf(b.dataset.aprm);if(n>=0)picked.splice(n,1);paint()}));
  const n=dates().length;
  q('[data-apsum]').textContent=mode==='days'?(dows.size?`${n} day${n===1?'':'s'}, repeating from today.`:'Pick one or more days.'):(picked.length?`${n} date${n===1?'':'s'} chosen.`:'Applies to the date shown. Tap + Add date to choose several.')};
 qa('[data-apm]').forEach(b=>b.onclick=()=>{mode=b.dataset.apm;
  qa('[data-apm]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
  qa('[data-appane]').forEach(x=>x.hidden=x.dataset.appane!==mode);msg('');paint()});
 qa('[data-dow]').forEach(b=>b.onclick=()=>{const n=+b.dataset.dow,on=!dows.has(n);on?dows.add(n):dows.delete(n);
  b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);msg('');paint()});
 q('[data-apweeks]').onchange=paint;
 q('[data-apadd]').onclick=()=>{const h=document.getElementById(k+'date'),v=h&&h.value;if(!v)return;
  if(picked.includes(v)){msg('That date is already in the list.',true);return}
  picked.push(v);picked.sort();msg('');paint()};
 q('[data-apgo]').onclick=()=>{const bad=o.gate&&o.gate();if(bad){msg(bad,true);return}
  try{const r=applyPlanDates(o.id(),dates(),q('[data-aprep]').checked),n=r.done.length,s=r.skip.length;
   q('[data-aprep]').checked=false;render();
   if(!n){msg(s===1?'That date already has a plan. Tick Replace to overwrite it.':`All ${s} days already have a plan. Tick Replace to overwrite them.`,true);return}
   msg((n===1?'Applied to '+fmtL(r.done[0]):`Applied to ${n} days, ${fmtL(r.done[0])} to ${fmtL(r.done[n-1])}`)+'.'
    +(s?` ${s} already had a plan and ${s===1?'was':'were'} kept; tick Replace to overwrite.`:'')+' Log eaten food separately.')}
  catch(e){msg(e.message,true)}};
 paint()}
const PSPH={'Pre-workout':'e.g. 1 banana, black coffee','Breakfast':'e.g. 2 eggs, black coffee','Lunch':'e.g. 145 g rice, 60 g egg burji','Snacks':'e.g. 1 banana, 10 almonds','Dinner':'e.g. 2 chapati, 100 g dal','Drinks':'e.g. 2 glasses buttermilk','Midnight':'e.g. 2 biscuits, 1 cup milk','Other':'Anything with no fixed time'};
/* The all-plans sheet slides in from the right; opening a plan slides its menu in on top. */
function openPlanSheet(opts){opts=opts||{};if(document.getElementById('plsh'))return;
 const P=planStore(),m=document.createElement('div');m.id='plsh';m.className='plsh';
 const back=document.activeElement;
 m.innerHTML=`<div class="plshs"></div><aside class="plshp" role="dialog" aria-modal="true" aria-labelledby="plshT" tabindex="-1"><div class="plshh"><button type="button" class="plshb" data-back aria-label="Back">‹</button><h2 id="plshT">All plans</h2></div><div class="plshc" id="plshC"></div></aside>`;
 document.body.appendChild(m);
 const C=m.querySelector('#plshC'),TT=m.querySelector('#plshT'),BK=m.querySelector('[data-back]');
 let view='list';
 const close=()=>{if(m.classList.contains('out'))return;m.classList.remove('open');m.classList.add('out');
  const go=()=>{if(m.isConnected)m.remove();if(back&&back.isConnected&&back.focus)back.focus({preventScroll:true})};
  if(AN)setTimeout(go,340);else go()};
 const panel=m.querySelector('.plshp');
 const page=(html,dir)=>{C.innerHTML=`<div class="plshv" style="--px:${dir<0?-26:26}px">${html}</div>`;C.scrollTop=0;
  panel.focus({preventScroll:true})};
 const pick=id=>{close();if(opts.onPick)setTimeout(()=>opts.onPick(id),AN?200:0);else setTimeout(()=>openPlan(id),AN?340:0)};
 const list=(dir)=>{view='list';TT.textContent='All plans';
  const rows=P.saved.map(pl=>{const t=planCal(pl),it=planOrder(planItems(pl));
   return `<div class="plcw"><button type="button" class="plcard" data-pid="${esc(pl.id)}"><div class="plct"><b>${esc(pl.name)}</b><span class="plan-kcal${t.known?'':' est'}">${t.cal>0?r0(t.cal)+' kcal':'no calories yet'}</span></div>${pl.note?`<div class="plmeta">${esc(pl.note)}</div>`:''}</button>${opts.onPick?'':`<div class="plcwa"><button type="button" class="pl" data-papply="${esc(pl.id)}">Apply</button></div>`}</div>`}).join('');
  page(P.saved.length?rows:'<div class="plempty">No saved plans yet.<br>Tap <b>+ New plan</b> to make one.</div>',dir||-1);
  C.querySelectorAll('[data-pid]').forEach(b=>b.onclick=()=>detail(b.dataset.pid));
  C.querySelectorAll('[data-papply]').forEach(b=>b.onclick=()=>detail(b.dataset.papply,true))};
 const detail=(id,toApply)=>{const pl=P.saved.find(x=>x.id===id);if(!pl)return list(-1);
  view='detail';TT.textContent=pl.name;
  const t=planCal(pl),it=planOrder(planItems(pl));
  const menu=it.length?it.map(i=>`<div class="plrow${PSODD(i.slot)?' odd':''}"><span class="pse">${PSEMO(i.slot)}</span><div class="plrt"><b>${esc(PSLABEL[i.slot]||i.slot)}</b><span>${esc(i.text)}</span></div><span class="plrc">${+i.cal>0?`<b>${r0(i.cal)}</b> kcal`:'–'}</span></div>`).join(''):'<div class="plempty">This plan has no foods yet.</div>';
  page(`<div class="pldh"><b>${esc(pl.name)}</b><span class="plan-kcal${t.known?'':' est'}">${t.cal>0?r0(t.cal)+' kcal':'no calories yet'}</span></div>
   ${t.miss?`<div class="mu" style="font-size:12px">${t.miss} still to be worked out.</div>`:''}
   ${t.known?`<div class="plsum"><div><span class="mu">Protein</span><b>${r0(t.p)}g</b></div><div><span class="mu">Carbs</span><b>${r0(t.c)}g</b></div><div><span class="mu">Fat</span><b>${r0(t.f)}g</b></div><div><span class="mu">Fiber</span><b>${r0(t.fb)}g</b></div><div><span class="mu">Sugar</span><b>${r0(t.su)}g</b></div></div>`:''}
   <div class="plan-menu">${menu}</div>
   <label class="plprep">Preparation notes<textarea data-prep rows="3" maxlength="1000" placeholder="What to prepare ahead">${esc(pl.note||'')}</textarea></label>
   <div class="plan-actions"><button type="button" class="sv" data-use>${opts.onPick?esc(opts.useLabel||'Load this plan'):'Open in the plan editor'}</button></div>${opts.onPick?'':planApplyHTML('plad')}`,1);
  if(!opts.onPick){enhanceDates(C);planApplyBind(C,'plad',{id:()=>id})}
  if(toApply){const a=C.querySelector('#plad');if(a)setTimeout(()=>{a.scrollIntoView({block:'start',behavior:AN?'smooth':'auto'});a.classList.add('plflash')},AN?260:0)}
  const nt=C.querySelector('[data-prep]');nt.onchange=()=>{const old=pl.note||'',ed=document.getElementById('plannote');pl.note=nt.value.trim();if(ed&&ed.value.trim()===old&&document.getElementById('planname').value.trim()===pl.name)ed.value=pl.note;save()};
  const u=C.querySelector('[data-use]');if(u)u.onclick=()=>pick(id)};
 const goBack=()=>{if(m.classList.contains('out'))return;if(view==='detail')list(-1);else close()};
 m._back=goBack;BK.onclick=goBack;
 m.querySelector('.plshs').onclick=close;
 m.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();if(view==='detail')list(-1);else close()}
  else if(e.key==='Tab'){const a=[...m.querySelectorAll('button:not([hidden]):not(:disabled),input,textarea')].filter(x=>x.getClientRects().length),first=a[0],last=a[a.length-1];
   if(!a.length)return;
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 if(opts.start&&P.saved.some(x=>x.id===opts.start.id))detail(opts.start.id,!!opts.start.apply);else list(-1);
 if(AN)requestAnimationFrame(()=>m.classList.add('open'));else m.classList.add('open');
 return m}

function openPlan(presetId){if(document.querySelector('.dlg:not(.out)'))return;const P=planStore(),m=document.createElement('div');m.id='plandlg';m.className='dlg';
 m.innerHTML=`<div class="dlgb" role="dialog" aria-modal="true" aria-labelledby="plantitle"><div class="row sp"><h2 id="plantitle">Meal plan</h2><button type="button" class="x" data-dc aria-label="Close plan">Close</button></div><div class="mu">Fill in only the parts of the day you want to plan. Calories appear as you type. Planned foods do not count as eaten.</div><div class="plan-actions"><button type="button" class="pl" id="planview"></button><button type="button" class="pl" id="plannew">+ New plan</button></div><label>Plan name<input id="planname" maxlength="60" placeholder="e.g. Monday"></label><div class="pslots" id="planslots">${PSLOT.map(([sl,e],i)=>`<div class="pslot${PSODD(sl)?' odd':''}" data-pw="${sl}" style="--i:${i}"><div class="pslh"><span class="pse">${e}</span><span class="psn">${esc(PSLABEL[sl]||sl)}</span><span class="psc" data-psc="${sl}"></span></div><textarea data-ps="${sl}" rows="1" maxlength="600" placeholder="${esc(PSPH[sl]||'')}"></textarea></div>`).join('')}</div><div class="plan-total"><span class="mu">Planned total</span><span id="plantot">—</span></div><div class="plan-actions"><button type="button" class="pl" id="planrecalc">↻ Recalculate</button></div><label>Preparation notes (optional)<textarea id="plannote" rows="2" maxlength="1000" placeholder="What to prepare ahead"></textarea></label><div class="plan-actions"><button type="button" class="sv" id="plansave">Save plan</button><button type="button" class="x" id="plandelete">Delete saved plan</button></div>${planApplyHTML('plaed')}<div class="mu m" id="planmsg" role="status" aria-live="polite"></div></div>`;
 document.body.appendChild(m);const $=id=>m.querySelector('#'+id),close=()=>closeDlg(m,()=>{const b=document.getElementById('planopen');if(b)b.focus({preventScroll:true})});
 const message=(text,error=false)=>{const e=$('planmsg');e.textContent=text;e.style.color=error?'var(--rd)':'var(--ac)';e.classList.remove('plpop');void e.offsetWidth;if(text)e.classList.add('plpop')};
 const flash=()=>{const e=$('planslots');e.classList.remove('plclr');void e.offsetWidth;e.classList.add('plclr')};
 let cur='',busy=false;
 const calc={};
 const boxes=()=>[...m.querySelectorAll('[data-ps]')];
 const readItems=()=>boxes().map(t=>({slot:t.dataset.ps,text:t.value.trim()})).filter(i=>i.text);
 const grow=t=>{t.style.height='auto';t.style.height=Math.min(140,Math.max(34,t.scrollHeight))+'px'};
 const paintTot=()=>{let cal=0,miss=0,n=0;
  boxes().forEach(t=>{const sl=t.dataset.ps,v=t.value.trim(),c=calc[sl],lbl=m.querySelector(`[data-psc="${sl}"]`);
   t.closest('.pslot').classList.toggle('has',!!v);
   if(!v){lbl.textContent='';return}
   n++;
   if(c&&c.text===v&&+c.cal>0){cal+=+c.cal;lbl.textContent=r0(c.cal)+' kcal'}else{miss++;lbl.textContent=''}});
  $('plantot').innerHTML=n?(cal>0?`<b>${r0(cal)}</b> kcal${miss?` <span class="mu">+ ${miss} to work out</span>`:''}`:'<span class="mu">working out as you type…</span>'):'—'};
 const load=()=>{const p=P.saved.find(x=>x.id===cur),it=p?planItems(p):[];
  Object.keys(calc).forEach(k=>delete calc[k]);
  boxes().forEach(t=>{const got=it.filter(i=>i.slot===t.dataset.ps);t.value=got.map(i=>i.text).join(', ');grow(t);
   if(got.length===1&&+got[0].cal>0)calc[t.dataset.ps]={text:t.value,cal:+got[0].cal,p:+got[0].p||0,c:+got[0].c||0,f:+got[0].f||0,fb:+got[0].fb||0,su:+got[0].su||0}});
  $('planname').value=p?p.name:'';$('plannote').value=p?p.note||'':'';
  $('plandelete').disabled=!p;delete $('plandelete').dataset.confirm;$('plandelete').textContent='Delete saved plan';paintTot()};
 const options=id=>{cur=id||'';$('planview').textContent=`Show all plans (${P.saved.length})`;load()};
 const liveT={};
 const live=t=>{const sl=t.dataset.ps,v=t.value.trim();clearTimeout(liveT[sl]);if(!v)return;const c=calc[sl];if(c&&c.text===v&&+c.cal>0)return;
  liveT[sl]=setTimeout(async()=>{try{const r=await calcFood(planQuery(v));
   if(m.isConnected&&t.value.trim()===v&&r&&r.cal>0){calc[sl]={text:v,cal:Math.round(r.cal),p:+r.p||0,c:+r.c||0,f:+r.f||0,fb:+r.fb||0,su:+r.su||0};paintTot()}}catch(e){}},700)};
 boxes().forEach(t=>{t.oninput=()=>{grow(t);paintTot();live(t)}});
 options(presetId&&P.saved.some(x=>x.id===presetId)?presetId:'');
 $('planview').onclick=()=>openPlanSheet({onPick:id=>{options(id);message('Loaded '+(P.saved.find(x=>x.id===id)||{}).name+'.')}});
 $('plannew').onclick=()=>{options('');flash();message('');$('planname').focus({preventScroll:true})};
 const dirty=()=>{const p=P.saved.find(x=>x.id===cur);if(!p)return true;
  const a=planFoodsText(planOrder(planItems(p))),b=planFoodsText(planOrder(readItems()));
  return p.name!==$('planname').value.trim()||a!==b||(p.note||'')!==$('plannote').value.trim()};
 /* work every filled part of the day out again, ignoring the figures already shown */
 $('planrecalc').onclick=async()=>{if(busy)return;const items=readItems();
  if(!items.length){message('Add some foods first.',true);return}
  busy=true;const b=$('planrecalc'),sv=$('plansave');b.disabled=true;sv.disabled=true;b.classList.add('spin');b.textContent='↻ Recalculating…';
  Object.keys(calc).forEach(k=>delete calc[k]);paintTot();let bad=0;
  for(const it of items){message('Working out '+(PSLABEL[it.slot]||it.slot).toLowerCase()+'…');
   try{const r=await calcFood(planQuery(it.text));
    if(r&&r.cal>0)calc[it.slot]={text:it.text,cal:Math.round(r.cal),p:+r.p||0,c:+r.c||0,f:+r.f||0,fb:+r.fb||0,su:+r.su||0};else bad++}
   catch(e){bad++}
   if(!m.isConnected)return;paintTot()}
  busy=false;b.disabled=false;sv.disabled=false;b.classList.remove('spin');b.textContent='↻ Recalculate';
  message(bad?`Recalculated, but ${bad} could not be worked out.`:'Recalculated. Save the plan to keep the new figures.',!!bad)};
 $('plansave').onclick=async()=>{if(busy)return;
  const name=$('planname').value.trim(),items=readItems(),note=$('plannote').value.trim();
  if(!name||!items.length){message('Enter a plan name and at least one food before saving.',true);return}
  const p0=P.saved.find(x=>x.id===cur);
  if(P.saved.some(x=>x!==p0&&x.name.toLowerCase()===name.toLowerCase())){message('Another plan already uses that name.',true);return}
  busy=true;$('plansave').disabled=true;$('plansave').textContent='Working out…';
  for(const it of items){const c=calc[it.slot];
   if(c&&c.text===it.text&&+c.cal>0){Object.assign(it,{cal:c.cal,p:c.p,c:c.c,f:c.f,fb:c.fb,su:c.su});continue}
   message('Working out calories for '+(PSLABEL[it.slot]||it.slot).toLowerCase()+'…');
   try{const r=await calcFood(planQuery(it.text));
    if(r&&r.cal>0)Object.assign(it,{cal:Math.round(r.cal),p:+r.p||0,c:+r.c||0,f:+r.f||0,fb:+r.fb||0,su:+r.su||0});else it.cal=null}
   catch(e){it.cal=null}
   calc[it.slot]={text:it.text,cal:it.cal,p:it.p,c:it.c,f:it.f,fb:it.fb,su:it.su};paintTot()}
  busy=false;$('plansave').disabled=false;$('plansave').textContent='Save plan';
  const t=planCal({items}),rec={name,note,items,foods:planFoodsText(items),cal:t.cal};
  if(p0)Object.assign(p0,rec);else P.saved.push(Object.assign({id:crypto.randomUUID()},rec));
  const id=p0?p0.id:P.saved[P.saved.length-1].id;save();
  const kc=t.cal>0?` · ${r0(t.cal)} kcal${t.miss?` (${t.miss} could not be worked out)`:''}`:'';
  if(p0){options(id);message(t.cal>0?`Plan saved${kc}. Choose a date and tap Apply.`:'Plan saved. Calories could not be worked out for these foods.')}
  else{/* a new plan is created and the form is cleared, ready for the next one */
   options('');flash();message(`Plan created${kc}. Find it under Show all plans.`)}};
 $('plandelete').onclick=()=>{const id=cur,p=P.saved.find(x=>x.id===id);if(!p)return;
  if($('plandelete').dataset.confirm!==id){$('plandelete').dataset.confirm=id;$('plandelete').textContent='Confirm delete';message('Tap Confirm delete to remove this saved plan. Applied days will stay unchanged.');return}
  P.saved=P.saved.filter(x=>x.id!==id);save();options('');message('Saved plan deleted. Applied days are unchanged.')};
 planApplyBind(m,'plaed',{id:()=>cur,gate:()=>busy?'Wait for the calories to finish.':dirty()?'Save your plan changes before applying.':''});
 m.querySelector('[data-dc]').onclick=close;m.onclick=e=>{if(e.target===m)close()};
 m.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();if(document.getElementById('plsh'))return;if(DP)dpClose();else close()}else if(e.key==='Tab'){if(document.getElementById('plsh'))return;const a=[...m.querySelectorAll('button:not(:disabled),input,select,textarea')].filter(x=>x.getClientRects().length),first=a[0],last=a[a.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 enhanceDates(m);m.querySelector('.dlgb').setAttribute('tabindex','-1');m.querySelector('.dlgb').focus({preventScroll:true})}
function openSearch(mode){if(document.querySelector('.dlg:not(.out),#fsdlg'))return;if(mode)FS.m=mode;const m=document.createElement('div');m.id='fsdlg';m.className='dlg';
 m.innerHTML=`<div class="dlgb" role="dialog" aria-modal="true" aria-labelledby="fstitle" tabindex="-1"><div class="row sp"><h2 id="fstitle">Food search</h2><button type="button" class="x" data-dc aria-label="Close search">✕</button></div><span class="hyn fmt" data-i="0" role="group" aria-label="Mode"><i class="hsl"></i><button type="button" data-fm="s">Search</button><button type="button" data-fm="c">Compare</button></span><div data-fsbody aria-live="polite"></div></div>`;
 const close=()=>closeDlg(m,()=>{const b=document.getElementById('fso');if(b&&!document.querySelector('.dlg:not(.out)'))b.focus({preventScroll:true})});
 m.onclick=e=>{if(e.target===m)close()};m.querySelector('[data-dc]').onclick=close;
 m.querySelectorAll('[data-fm]').forEach(b=>b.onclick=()=>{if(FS.m===b.dataset.fm)return;FS.m=b.dataset.fm;fsPaint(FS.m==='c'?'l':'rr');const i=m.querySelector(FS.m==='c'?(CMP.a?'#cpb':'#cpa'):'#fsq');if(i&&!i.disabled)i.focus({preventScroll:true})});
 m.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Tab'){const a=[...m.querySelectorAll('button:not(:disabled),input:not(:disabled)')],first=a[0],last=a[a.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus({preventScroll:true})}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus({preventScroll:true})}}};
 document.body.appendChild(m);fsPaint();const busy=FS.m==='c'?CMP.busy:FS.busy,f=m.querySelector(busy?'.dlgb':FS.m==='c'?'#cpa':'#fsq');if(f)f.focus({preventScroll:true})}
async function runSearch(){if(FS.busy)return;const q=(document.getElementById('fsq').value||'').trim();FS.q=q;
 if(!q){FS.err='Enter a food to search.';fsPaint('x');document.getElementById('fsq').focus({preventScroll:true});return}
 FS.busy=true;FS.err='';FS.r=null;fsPaint();{const d=document.querySelector('#fsdlg .dlgb');if(d)d.focus({preventScroll:true})}
 try{const r=await calcFood(q);if(!r||!(r.cal>0))FS.err=`Could not find “${q}”. Try a simpler food name.`;else FS.r=Object.assign({},r,{name:cleanName(r.name&&r.name!==q?r.name:pname(q).name||q)})}
 catch(e){FS.err='Could not search right now.'}
 FS.busy=false;if(FS.m==='s'){fsPaint('x');const i=document.querySelector('#fsdlg:not(.out) '+(FS.r?'.fsr':'#fsq'));if(i)i.focus({preventScroll:true})}}
async function runCompare(){if(CMP.busy)return;const a=(document.getElementById('cpa').value||'').trim(),b=(document.getElementById('cpb').value||'').trim();CMP.a=a;CMP.b=b;
 if(!a||!b){CMP.err='Enter two foods to compare.';paintCompare();document.getElementById(a?'cpb':'cpa').focus({preventScroll:true});return}
 CMP.busy=true;CMP.err='';CMP.r=null;paintCompare();{const d=document.querySelector('#fsdlg .dlgb');if(d)d.focus({preventScroll:true})}
 try{const r=await Promise.all([a,b].map(calcFood)),bad=[a,b].filter((_,i)=>!r[i]||!(r[i].cal>0));
  if(bad.length)CMP.err='Could not find '+bad.map(x=>'“'+x+'”').join(' or ')+'. Try a simpler food name.';
  else CMP.r=r.map((x,i)=>Object.assign({},x,{name:cleanName(x.name&&x.name!==[a,b][i]?x.name:pname([a,b][i]).name||[a,b][i])}))}
 catch(e){CMP.err='Could not compare right now.'}
 CMP.busy=false;paintCompare('x')}