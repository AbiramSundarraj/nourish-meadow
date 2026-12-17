/* Nourish · Splitting typed text into entries and adding them */
/* Combined nutrition remains supported when recalculating older joined entries. */
const mergeFoods=(L,seg)=>{const t=k=>L.reduce((a,x)=>a+(+x[k]||0),0),ai=L.every(x=>x.ai);
 return{name:seg.replace(/\s+/g,' ').replace(/\s*\+\s*/g,' plus ').trim().slice(0,60),key:L.map(x=>x.key).join('+'),qty:'',cal:t('cal'),p:t('p'),c:t('c'),f:t('f'),fb:t('fb'),su:L.every(x=>x.su!=null)?t('su'):undefined,g:t('g'),est:L.some(x=>x.est)?1:0,ai:ai?1:0,calv:L.every(x=>x.calv===CALV)?CALV:0,tip:ai?L.map(x=>x.tip).filter(Boolean).join(' ').slice(0,170):''}};
async function doSeg(seg){const o={fo:[],ac:[],miss:[],raw:[],used:false,aiErr:''},parts=seg.split(PLUS).map(x=>x.trim()).filter(Boolean),join=parts.length>1,lp=seg.toLowerCase().replace(/\s+/g,' ');
 const fin=L=>join&&L.length>1?[mergeFoods(L,seg)]:L;
 if(AI&&AI.k){
  if(navigator.onLine===false&&!findAct(lp)&&S.kb&&Object.keys(S.kb).length){const hit=[];for(const p of parts){const x=await lookup(p,1);if(!x||x.est)break;hit.push(x)}if(hit.length===parts.length){o.raw=hit;o.fo=fin(hit);o.used=true;return o}}
  if(navigator.onLine!==false)try{const r=await aiParse(seg);if(r&&(r.fo.length||r.ac.length)){await aiCheck(r.fo,seg);o.raw=r.fo;o.fo=r.ac.length?r.fo:fin(r.fo);o.ac=r.ac;o.used=true;return o}}catch(e){o.aiErr=String(e.message||e)}}
 const hit=[];
 for(const p of parts){const lq=p.toLowerCase().replace(/\s+/g,' '),k=findAct(lq);
  if(k){const d=parseDur(lq),mn=d||30,L=lvl(lq);o.ac.push({name:k,min:r0(mn),f:L[1],lvl:L[0],assumed:!d,cal:ACT[k][0]*L[1]*curW(day)*mn/60})}
  else{const r=await lookup(p);r?hit.push(r):o.miss.push(p)}}
 o.raw=hit;o.fo=fin(hit);return o}
/* every food is pinned in My foods on this phone: AI answers as verified, offline values as "to verify" so the AI cross-checks them later.
   The same food then always gives the same numbers. Returns how many foods were new to the app. */
function autoSave(L,refresh=false){let n=0;const kb=S.kb=S.kb||{};
 L.forEach(x=>{if(!x||!x.key||!(x.g>0)||!(x.cal>0))return;const ai=!!x.ai;if(!ai&&x.src==='db'&&!(AI&&AI.k))return;
  if(x.src==='est'&&!x.ug&&SEAFOOD.test(x.name)&&/\b(pieces?|pcs?)\b/i.test(x.qty||''))return;
  if(EGW.test(String(x.name||''))&&!/white/.test(x.key))x.key='egg white';else if(EGG.test(x.key)&&!EGW.test(String(x.name||''))&&/white/.test(x.key))x.key='egg';
  const hk=Object.prototype.hasOwnProperty.call(kb,x.key)?x.key:null;if(hk&&!ai){x.kbk=hk;return}
  const fresh=!known(x.key),k=hk||x.key,old=kb[k],sg=x.ug>0?x.ug:x.g,per=v=>Math.round(v*100/x.g*10)/10;
  kb[k]={n:old?old.n:String(x.name||x.key).slice(0,40),v:[per(x.cal),per(x.p),per(x.c),per(x.f),Math.round(sg),per(+x.fb||0),x.su!=null?per(+x.su):null],al:old?(old.al||[]):[],ok:ai?1:0,calv:ai&&x.calv===CALV?CALV:0,src:ai?'ai':x.src==='db'?'db':'est',tip:x.tip||'',t:Date.now()};
  x.kbk=k;if(fresh&&(ai||x.src==='est'||x.src==='usda'))n++});
 if(L.some(x=>x&&x.kbk&&kb[x.kbk]&&!kb[x.kbk].ok))setTimeout(kbVerify,0);
 persist();return n}
/* Review the original portion as well as nutrition density; generic offline values
   cannot validate restaurant product sizes. This is not a live source lookup. */
async function aiCheck(L,text){if(!L.length)return;
 const checked=await aiParse('Independently review this original log. Check every food, especially brand, product size, container count, total portion weight and calories versus per-100-g values. Return the corrected foods in the same order, not generic substitutes. Original log: '+(text||L.map(foodEditText).join(' plus ')));
 if(!checked||checked.fo.length!==L.length||checked.fo.some(x=>![x.cal,x.g,x.p,x.c,x.f,x.fb].every(Number.isFinite)||!(x.cal>0)||!(x.g>0)))
  throw new Error('Food cross-check returned incomplete nutrition; try Reanalyze.');
 checked.fo.forEach((x,i)=>Object.assign(L[i],x))}
/* "220 g chicken breast 3 egg whites" has no comma or "and": an amount followed by another food starts a new item */
const QTYRE=/(?<![\w.\/])\d+(?:[.\/]\d+)?\s*(?:kg|gms?|grams?|g|ml|l|cups?|katoris?|bowls?|plates?|glass(?:es)?|tbsp|tsp|pcs?|pieces?|slices?|servings?|scoops?|mins?|minutes?|hrs?|hours?|km|steps?)?(?!\w)/gi;
const QFILL=new RegExp('^('+UW+'|of|a|an|the|and|with|x|raw|cooked|uncooked|half|big|before|after|kg|gms?|grams?|g|ml|l|tbsp|tsp|scoops?|mins?|minutes?|hrs?|hours?|km|steps?)$','i');
const hasFood=s=>s.toLowerCase().split(/[^a-z]+/).some(w=>w.length>1&&!QFILL.test(w));
function splitQty(seg){const qs=[...seg.matchAll(QTYRE)];if(qs.length<2)return[seg];
 const out=[];let st=0,hasQ=false;
 qs.forEach((m,k)=>{const p=m.index,end=k+1<qs.length?qs[k+1].index:seg.length,before=seg.slice(st,p),after=seg.slice(p+m[0].length,end);
  /* dish names such as chicken 65 contain a number: without an earlier amount it stays part of the name */
  if(hasFood(before)&&hasFood(after)&&(hasQ||!/^(65|555)$/.test(m[0].trim()))){out.push(before.trim());st=p;hasQ=false}
  hasQ=true});
 out.push(seg.slice(st).trim());return out.filter(Boolean)}
function entrySegments(t){const sport=findAct(t.toLowerCase()),sep=sport?/\s*(?:,|;|&|\band\b)\s*/i:/\s*(?:,|;|&|\band\b|\bwith\b)\s*/i;
 return t.split(sep).flatMap(s=>s.split(PLUS)).filter(Boolean).flatMap(splitQty)}
async function addEntry(){const st=document.getElementById('st'),t=document.getElementById('ft').value.trim();if(!t)return;
 const ph=addPh(t);document.getElementById('add').disabled=true;
 const fo=[],ac=[],miss=[],raw=[];
 let used=false,aiErr='';
 for(const seg of entrySegments(t)){const r=await doSeg(seg);fo.push(...r.fo);ac.push(...r.ac);miss.push(...r.miss);raw.push(...r.raw);used=used||r.used;aiErr=aiErr||r.aiErr}
 const nsv=autoSave(raw),offers=[];
 miss.forEach(m=>{const q=pname(m);if(q.name)offers.push({it:null,day,src:'user',key:q.key,name:q.name,part:m,g:0,ug:0,al:q.key})});
 {const ts=Date.now();fo.forEach(x=>{x.ts=ts;queueFood(x,navigator.onLine===false||!x.ai)});ac.forEach(x=>x.ts=ts)}
 if(fo.length)(S.logs[day]=S.logs[day]||[]).push(...fo);
 if(ac.length){S.acts=S.acts||{};(S.acts[day]=S.acts[day]||[]).push(...ac)}
 fo.forEach(x=>NEWW.add(x));ac.forEach(x=>NEWW.add(x));save();document.getElementById('ft').value='';document.getElementById('add').disabled=false;document.getElementById('st').textContent='';document.getElementById('st').classList.remove('err');render();
 if(aiErr)document.getElementById('st').textContent='AI lookup failed ('+aiErr+'), used the offline estimate';
 else if(miss.length){{const e=document.getElementById('st');e.textContent='"'+miss.join('", "')+'" is not a food or activity I recognise. Try a food name ("2 eggs") or an activity with time ("walk 30 min").';e.classList.remove('err');void e.offsetWidth;e.classList.add('err');document.getElementById('ft').value=miss.join(', ')}}
 else if(ac.some(a=>a.assumed))document.getElementById('st').textContent='No duration given, assumed 30 min. Tap the pencil to change.'
 else if(nsv)document.getElementById('st').textContent='Saved '+nsv+' new food'+(nsv>1?'s':'')+' to My foods on this phone.'
 clearTimeout(stT);stT=setTimeout(()=>{const e=document.getElementById('st');if(e){e.textContent='';e.classList.remove('err')}},3000);
 if(offers.length){LQ.push(...offers.slice(0,4));setTimeout(kbAsk,AN?500:0)}flushAI()}