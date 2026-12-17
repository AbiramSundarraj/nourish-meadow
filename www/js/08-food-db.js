/* Nourish · Built-in food database, name parsing, My foods */
const DB={'kfc peri peri leg':[150,12,6.5,8.3,100],'peri peri leg':[150,12,6.5,8.3,100],'hot & crispy':[194,16,8,11,110],'hot and crispy':[194,16,8,11,110],'kfc chicken':[194,16,8,11,110],'egg white':[52,10.9,.7,.2,33],'egg yolk':[322,16,3.6,27,17],'whole egg':[143,12.6,.7,9.5,50],'boiled egg':[143,12.6,.7,9.5,50],'egg':[143,12.6,.7,9.5,50],'rasam rice':[110,2.5,22,1.2],'curd rice':[120,3.2,19,3.5],'lemon rice':[150,2.8,26,4],'sambar rice':[125,3.5,22,2.5],'rice':[130,2.7,28,.3],'idli':[130,4,26,.6,40],'dosa':[168,3.9,29,3.7,80],'chapati':[297,9.7,46,7.5,40],'roti':[297,9.7,46,7.5,40],'paratha':[326,7.5,45,13,80],'sambar':[50,2.5,7,1.5],'rasam':[25,1,4,.7],'dal':[116,7,20,.4],'curd':[61,3.5,4.7,3.3],'yogurt':[61,3.5,4.7,3.3],'paneer':[265,18,1.2,20],'chicken breast':[165,31,0,3.6],'chicken curry':[150,15,5,8],'fish curry':[130,14,4,6],'banana':[89,1.1,23,.3,118],'apple':[52,.3,14,.2,180],'milk':[61,3.2,4.8,3.3,200],'tea':[40,1.2,6.5,1.1,150],'chai':[40,1.2,6.5,1.1,150],'masala tea':[45,1.3,7,1.3,150],'green tea':[1,0,.2,0,200],'black tea':[1,0,.3,0,200],'coffee':[45,1.5,6.5,1.5,150],'filter coffee':[55,1.8,7.5,2,150],'black coffee':[2,.3,0,0,150],'coconut water':[19,.7,3.7,.2,250],'tender coconut':[19,.7,3.7,.2,250],'oats':[389,17,66,7],'oat':[389,17,66,7],'upma':[130,3,20,4],'poha':[130,2.5,25,2.5],'chickpea':[164,8.9,27,2.6],'sundal':[164,8.9,27,2.6],'peanut':[567,26,16,49],'almond':[579,21,22,50,1.2],'bread':[265,9,49,3.2,30],'oil':[884,0,0,100],'ghee':[900,0,0,100],'sugar':[387,0,100,0],'poori':[350,7,42,17,35],'puri':[350,7,42,17,35],'parotta':[320,7,45,13,100],'bhatura':[320,8,47,12,100],'naan':[290,9,50,5,90],'thepla':[320,9,43,12,40],'appam':[150,2.5,28,3,70],'puttu':[150,3,30,1.5,100],'idiyappam':[130,2.5,28,.8,60],'pongal':[150,4,22,5,200],'vada':[290,8,28,16,45],'uttapam':[170,5,26,5,100],'pesarattu':[160,7,24,4,80],'poriyal':[90,2.5,9,5,100],'avial':[105,3,9,7,150],'thoran':[95,3,8,6,100],'coconut chutney':[180,2,6,16,40],'chutney':[90,2,8,6,40],'rajma':[140,7,20,3,150],'chole':[160,8,22,5,150],'buttermilk':[25,1.3,2.5,1,200],'mango':[60,.8,15,.4,200],'orange':[47,.9,12,.1,130],'grapes':[69,.7,18,.2],'watermelon':[30,.6,7.6,.2],'papaya':[43,.5,11,.3],'guava':[68,2.6,14,1,100],'coconut':[354,3.3,15,33],'potato':[77,2,17,.1,150],'sweet potato':[86,1.6,20,.1,150]};
/* dietary fiber, g per 100 g, for the built-in foods (IFCT 2017 / USDA, cooked where relevant) */
const FBD={'kfc peri peri leg':0,'peri peri leg':0,'hot & crispy':.5,'hot and crispy':.5,'kfc chicken':.5,'egg white':0,'egg yolk':0,'whole egg':0,'boiled egg':0,'egg':0,'rasam rice':.8,'curd rice':.5,'lemon rice':1,'sambar rice':1.5,'rice':.4,'idli':1.5,'dosa':1.2,'chapati':3.9,'roti':3.9,'paratha':3,'sambar':2,'rasam':.5,'dal':3,'curd':0,'yogurt':0,'paneer':0,'chicken breast':0,'chicken curry':.8,'fish curry':.5,'banana':2.6,'apple':2.4,'milk':0,'tea':0,'chai':0,'masala tea':0,'green tea':0,'black tea':0,'coffee':0,'filter coffee':0,'black coffee':0,'coconut water':1.1,'tender coconut':1.1,'oats':10.6,'oat':10.6,'upma':1.5,'poha':1,'chickpea':7.6,'sundal':7.6,'peanut':8.5,'almond':12.5,'bread':2.7,'oil':0,'ghee':0,'sugar':0,'poori':2,'puri':2,'parotta':1.5,'bhatura':1.5,'naan':2.2,'thepla':4,'appam':.8,'puttu':2,'idiyappam':.7,'pongal':1.2,'vada':3,'uttapam':1.5,'pesarattu':3,'poriyal':3,'avial':3,'thoran':3,'coconut chutney':5,'chutney':3,'rajma':6.4,'chole':7.6,'buttermilk':0,'mango':1.6,'orange':2.4,'grapes':.9,'watermelon':.4,'papaya':1.7,'guava':5.4,'coconut':9,'potato':2.2,'sweet potato':3};
const K=Object.keys(DB).sort((a,b)=>b.length-a.length);
const U={kg:1000,g:1,gm:1,gms:1,gram:1,grams:1,ml:1,l:1000,cup:150,cups:150,katori:150,bowl:150,plate:250,glass:250,tbsp:15,tsp:5};

/* ---- spelling variants + typos, so "chappathi", "chapathi" and "chapati" are the same food ---- */
const FZ=w=>w.toLowerCase().replace(/th/g,'t').replace(/dh/g,'d').replace(/kh/g,'k').replace(/ph/g,'f').replace(/w/g,'v').replace(/ee/g,'i').replace(/oo/g,'u').replace(/y$/,'i').replace(/(.)\1+/g,'$1');
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const WZ=t=>String(t).split(' ').filter(Boolean);
const weq=(a,b,l)=>{if(l===1)return a===b;const x=FZ(a),y=FZ(b);if(x===y)return true;return l===3&&a.length>=5&&b.length>=5&&x[0]===y[0]&&lev(x,y)<=(x.length>=8?2:1)};
function has(A,B,l){if(!B.length||B.length>A.length)return false;for(let i=0;i+B.length<=A.length;i++){let ok=1;for(let j=0;j<B.length;j++)if(!weq(A[i+j],B[j],l)){ok=0;break}if(ok)return true}return false}
function pick(key,terms){const A=WZ(key);for(const l of[1,2,3])for(const t of terms){if(l===1?(t.length>3?key.includes(t):(' '+key+' ').includes(' '+t+' ')):has(A,WZ(t),l)){pick.l=l;return t}}pick.l=0;return null}
const dbPick=key=>pick(key,K);
/* portion and container words are an amount, never part of the dish name ("1 katori sambar" = 1 katori of Sambar) */
const UW='katoris?|bowls?|plates?|glass(?:es)?|cups?|servings?|portions?|helpings?|pieces?|pcs?|slices?|small|medium|large';
const UNIT1=u=>u.replace(/^glasses$/,'glass').replace(/^(katori|bowl|plate|cup)s$/,'$1').replace(/^katori$/,'bowl');
/* "katori" is read, but always shown as the generic "bowl" */
const bowlify=t=>String(t||'').replace(/\bkatoris\b/gi,'bowls').replace(/\bkatori\b/gi,'bowl');
function pname(part){const m=part.match(/(\d+(?:\.\d+)?)\s*(kg|gms?|grams?|g|ml|l|cups?|katoris?|bowls?|plates?|glass(?:es)?|tbsp|tsp|pcs?|pieces?)?\b/i);
 let n=m?+m[1]:1,u=m&&m[2]?UNIT1(m[2].toLowerCase()):'',rest=part.replace(m?m[0]:'','');
 if(!u){const um=rest.match(/\b(katoris?|bowls?|plates?|glass(?:es)?|cups?)\b/i);if(um)u=UNIT1(um[1].toLowerCase())}
 if(/\bhalf\b/i.test(rest)){n*=.5;rest=rest.replace(/\bhalf\b/gi,' ')}
 const name=rest.replace(new RegExp('\\b('+UW+')\\b','gi'),' ').replace(/\b(of|a|an|the|some)\b/gi,'').replace(/\s+/g,' ').trim().toLowerCase().replace(/[()]/g,' ').replace(/\bchat\b/g,'chaat').replace(/\s+/g,' ').trim();
 return{n,u,name,key:name.replace(/s\b/g,'')}}
/* dish name only: strips amounts, grams and container words the AI may add ("1 Katori Sambar (150 g)" -> "Sambar") */
const cleanName=t=>{const o=String(t||'');let x=o.replace(/\([^)]*\)/g,' ').replace(/\b\d+(?:\.\d+)?\s*(?:g|gm|gms|grams?|ml|kg|l)\b/gi,' ').replace(/^\s*[\d.\/½¼¾]+\s*x?\s+/i,' ').replace(new RegExp('\\b('+UW+'|half)\\b','gi'),' ').replace(/^\s*of\b/i,' ').replace(/\s+/g,' ').trim();return x?x.charAt(0).toUpperCase()+x.slice(1):o||'Food'};
const nk=t=>pname(String(t||'')).key;
/* ---- My foods: foods the app has learned. S.kb[key]={n:name,v:[kcal,p,c,f per 100 g, grams per serving],al:[other spellings],ok:1 if AI-checked} ---- */
function kbPick(key){const kb=S.kb||{},tm={};Object.keys(kb).forEach(k=>{tm[k]=k;(kb[k].al||[]).forEach(a=>{if(!tm[a])tm[a]=k})});
 const ts=Object.keys(tm).sort((a,b)=>b.length-a.length),t=pick(key,ts),hk=t?tm[t]:null;if(hk&&!eggOK(key,hk+' '+(kb[hk].n||'')+' '+t))return null;return hk}
/* "egg" / "eggs" = whole egg. Egg whites only when the words "egg white" are typed */
const EGW=/\begg\s*whites?\b|\bwhites?\s+of\b/i,EGG=/\beggs?\b/i;
const eggOK=(q,hit)=>!EGG.test(q)&&!EGG.test(hit)?true:EGW.test(q)===EGW.test(hit);
function known(key){const t=dbPick(key);return(!!t&&pick.l<3&&WZ(key).length<=WZ(t).length)||!!kbPick(key)}
function kbSum(){const kb=S.kb||{},n=Object.keys(kb).length,u=Object.keys(kb).filter(k=>!kb[k].ok).length;return n?n+' saved'+(u?' · '+u+' to verify':''):'None yet'}
let LQ=[],LBusy=false;
function kbAsk(){if(LBusy)return;if(document.querySelector('.dlg:not(.out)')){setTimeout(kbAsk,700);return}
 const o=LQ.shift();if(!o)return;LBusy=true;
 const ai=AI&&AI.k,sg0=o.ug>0?o.ug:(o.g>0?o.g:100),sc=o.it&&o.g>0?sg0/o.g:1,fv=x=>o.it?r1(x*sc):'';
 const m=document.createElement('div');m.className='dlg';
 m.innerHTML='<div class="dlgb kbb" role="dialog" aria-modal="true"><h2>'+(o.it?'Save to My foods?':'New food')+'</h2><div class="mu" style="font-size:12px">'+(o.it?(o.src==='ai'?'The AI worked this out. Check the numbers, then save so the app remembers this food.':'This is a rough estimate. Check the numbers, then save so the app remembers this food.'):'I do not know this food yet. Add its nutrition for one serving if you know it.')+'</div>'
 +'<label>Food name</label><input id="kn" maxlength="40" value="'+esc(o.name||'')+'"><div class="grid"><div><label>Serving (g)</label><input id="ks" type="number" inputmode="decimal" value="'+r0(sg0)+'"></div><div><label>Calories</label><input id="kk" type="number" inputmode="decimal" value="'+(o.it?r0(o.it.cal*sc):'')+'"></div><div><label>Protein (g)</label><input id="kp" type="number" inputmode="decimal" value="'+fv(o.it&&o.it.p)+'"></div><div><label>Carbs (g)</label><input id="kh" type="number" inputmode="decimal" value="'+fv(o.it&&o.it.c)+'"></div><div><label>Fat (g)</label><input id="kf" type="number" inputmode="decimal" value="'+fv(o.it&&o.it.f)+'"></div><div><label>Fiber (g)</label><input id="kfb" type="number" inputmode="decimal" value="'+fv(o.it&&(+o.it.fb||0))+'"></div><div><label>Sugar (g)</label><input id="ksu" type="number" inputmode="decimal" value="'+(o.it&&o.it.su!=null?fv(+o.it.su):'')+'"></div></div>'
 +'<div class="mu" style="font-size:12px;margin-top:10px">'+(ai?'Saved foods are cross-checked with the AI.':'AI lookup is off, so this will be saved as unverified and checked once AI lookup is on.')+'</div>'
 +'<div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px"><button class="x" data-dc>Not now</button><button class="sv" data-dok>Save</button></div></div>';
 const close=()=>closeDlg(m);
 const next=()=>{LBusy=false;setTimeout(kbAsk,AN?260:0)};
 m.onclick=e=>{if(e.target===m){close();next()}};
 m.querySelector('[data-dc]').onclick=()=>{close();next()};
 document.body.appendChild(m);setTimeout(()=>{const f=m.querySelector(o.it?'#kk':'#kk');if(f&&!o.it)f.focus({preventScroll:true})},60);
 m.querySelector('[data-dok]').onclick=async()=>{
  const g=id=>m.querySelector('#'+id).value,n=id=>Math.max(0,+g(id)||0);
  const name=g('kn').trim().slice(0,40),sg=n('ks');let cal=n('kk');const p=n('kp'),c=n('kh'),f=n('kf'),fbv=n('kfb'),suv=g('ksu').trim()===''?null:n('ksu');
  if(!(cal>0)&&(p+c+f)>0)cal=Math.round(4*p+4*c+9*f);
  const bad=id=>{const e=m.querySelector('#'+id);e.style.borderBottomColor='var(--rd)';e.focus({preventScroll:true})};
  if(!name)return bad('kn');if(!(sg>0))return bad('ks');if(!(cal>0))return bad('kk');
  const orig=o.it?[o.it.cal,o.it.p,o.it.c,o.it.f].map(x=>x*sc):null;
  const edited=!o.it||[cal,p,c,f].some((v,i)=>Math.abs(v-orig[i])>Math.max(1,.04*v));
  const verified=o.src==='ai'&&!edited,key=nk(name),per=v=>Math.round(v*100/sg*10)/10,kb=S.kb=S.kb||{},old=kb[key],al=new Set((old&&old.al)||[]);
  if(o.al&&o.al!==key)al.add(o.al);if(o.key&&o.key!==key)al.add(o.key);
  kb[key]={n:name,v:[per(cal),per(p),per(c),per(f),sg,per(fbv),suv==null?null:per(suv)],al:[...al],ok:verified?1:0,src:verified?'ai':'user',t:Date.now()};
  close();
  if(o.it){const arr=S.logs[o.day]||[];if(arr.includes(o.it)){const w=(o.it.g>0?o.it.g:sg)/100,v=kb[key].v;Object.assign(o.it,{cal:v[0]*w,p:v[1]*w,c:v[2]*w,f:v[3]*w,fb:(+v[5]||0)*w,su:v[6]!=null?v[6]*w:undefined,kbk:key})}}
  else if(o.part){const r=await lookup(o.part,1);if(r){(S.logs[o.day]=S.logs[o.day]||[]).push(r);NEWW.add(r)}
   const ft=document.getElementById('ft'),stt=document.getElementById('st');if(ft)ft.value=ft.value.split(', ').filter(x=>x!==o.part).join(', ');if(stt){stt.textContent='';stt.classList.remove('err')}}
  save();render();if(!verified)kbVerify();next()}};
/* cross-check unverified foods with the AI once it is available (key on, phone online), then update the library and the logs that used them */
const FOOD_CAL_RULES='FOODS ONLY: For each food, use the upper end of a realistic calorie range for the exact entered portion, preparation, brand and market. Add calories_max to each food in the JSON: the upper-end kcal for that same portion (per 100 g when asked for per-100-g nutrition). Give protein, carbs, fat, fiber and sugar (ADDED sugar only: sugar, honey, syrup or jaggery added in cooking or sweetened products; never count natural sugars in fruit, vegetables, milk or grains, so plain milk, curd, fruit, rice and dal are 0) for that upper-end recipe, so the macros agree with calories_max. Account for plausible oil, sugar and sauces without inventing extra ingredients, extra servings or an extreme recipe. If a reliable product label or a single known value applies, calories_max equals that value; do not inflate it. Apply this rule to every food, including independent reviews, never to exercise, minutes, MET or calories burned.\n';
/* Version of the food nutrition rules (2: upper-end calories, 3: adds sugar, 4: added sugar only); food values from an older version are reanalyzed automatically. */
const CALV=4;
const KVP='You are an accurate Indian nutrition database. For each food name in the JSON list give values per 100 g of the dish as normally cooked (IFCT 2017 / USDA, include the usual oil, ghee, sugar or gravy), protein, carbs, fat, dietary fiber and ADDED sugar only (sugar, honey, jaggery or syrup added to the dish; exclude natural sugars in fruit, milk, curd and grains) in grams, calories = 4 x protein + 4 x carbs + 9 x fat, and serving_g = grams of ONE typical piece or serving. Understand Indian and regional spellings. If an item is not a real food give calories 0. Reply with ONLY JSON: {"foods":[{"name":"<the input name exactly>","calories":0,"protein":0,"carbs":0,"fat":0,"fiber":0,"sugar":0,"serving_g":0}]}\n\nFoods: ';
let kvB=0;
async function kbVerify(force=false){if(kvB||recalcBusy||!AI||!AI.k||navigator.onLine===false)return;const kb=S.kb||{},now=Date.now();
 const ks=Object.keys(kb).filter(k=>(!kb[k].ok||kb[k].calv!==CALV)&&(force||now-(kb[k].vt||0)>216e5)).slice(0,8);if(!ks.length)return;kvB=1;ks.forEach(k=>kb[k].vt=now);
 const entries=ks.map(k=>kb[k]);
 try{const o=await aiCall(KVP+FOOD_CAL_RULES+JSON.stringify(ks.map(k=>kb[k].n))),L=Array.isArray(o.foods)?o.foods:[];let n=0;
  ks.forEach((k,i)=>{const e=entries[i];if(kb[k]!==e)return;const f=L.find(x=>x&&String(x.name||'').toLowerCase()===e.n.toLowerCase())||(L.length===ks.length?L[i]:null);if(!f)return;
   const p=Math.max(0,+f.protein||0),c=Math.max(0,+f.carbs||0),fa=Math.max(0,+f.fat||0),cal=fixCal(+f.calories||0,p,c,fa,+f.calories_max||0),sg=+f.serving_g>0?+f.serving_g:e.v[4];
   if(!(cal>0&&cal<950))return;
   e.v=[Math.round(cal*10)/10,Math.round(p*10)/10,Math.round(c*10)/10,Math.round(fa*10)/10,sg,Math.round(Math.max(0,+f.fiber||0)*10)/10,Math.round(Math.max(0,+f.sugar||0)*10)/10];e.ok=1;e.calv=CALV;e.src='ai';e.t=Date.now();delete e.vt;n++;
   Object.keys(S.logs).forEach(d=>(S.logs[d]||[]).forEach(it=>{if(it.kbk===k&&it.g>0&&!it.pendingAI){const w=it.g/100;Object.assign(it,{cal:e.v[0]*w,p:e.v[1]*w,c:e.v[2]*w,f:e.v[3]*w,fb:(+e.v[5]||0)*w,su:e.v[6]!=null?e.v[6]*w:undefined,calv:CALV})}}))});
  save();if(n&&!ed&&!edBusy)render();if(n)setTimeout(kbVerify,0)}catch(e){save();console.warn('Saved food verification failed',e);aiNotice('Food verification failed; will retry.')}
 kvB=0}