/* Nourish · Journal cards, food labels, meals, greeting and the Today view */
const gn=(L,x)=>{const g=L[x]&&L[x].gid;if(!g)return 1;let n=1;while(L[x+n]&&L[x+n].gid===g)n++;return n};
const tmS=ts=>new Date(ts).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const tmC=ts=>ts?`<span class="chp tmc">🕒 ${tmS(ts)}</span>`:'';
/* small food label: one emoji + a word or two, from the dish name first, then its macros */
const AIRF=/\b(air[ -]?fry|air[ -]?fried|air[ -]?frying|air[ -]?fryer)\b/i;
const FRIED=/\b(fried|fry|fries|frying|deep[- ]fry|tempura|battered)\b/i;
const FRIED_DISH=/\b(pakora|pakoda|samosa|bonda|kachori|poori|puri|bhatura|bhature)\b/i;
const OTHER_COOK=/\b(grill(?:ed)?|baked|roast(?:ed)?|steam(?:ed)?|boiled|poached)\b/i;
const SEAFOOD=/\b(fish|prawns?|shrimps?|salmon|tuna|sardines?|mackerel|seafood)\b/i;
const friedFood=n=>!AIRF.test(n)&&!/\bstir[ -]?fried\b/i.test(n)&&(FRIED.test(n)||(FRIED_DISH.test(n)&&!OTHER_COOK.test(n)));
function foodAdvice(name){const n=String(name||'');
 if(friedFood(n)){
  if(SEAFOOD.test(n))return 'Fish provides protein; frying can add oil and calories. Try grilled, baked or air-fried fish.';
  return 'Frying can add oil and calories. Try baking, grilling or air-frying with less oil.'}
 if(/\b(parotta|porotta|barotta|parota|lachha paratha|malabar paratha|maida|white bread)\b/i.test(n))return 'Refined flour generally has less fiber than whole grains; try whole-wheat roti or bread.';
 if(/\b(instant noodles|maggi|cup noodles)\b/i.test(n))return 'Instant noodles can be high in sodium; add vegetables and check the label.';
 if(/\b(cake|pastry|brownie|donut|doughnut|jalebi|ice cream|candy|soda|cola|soft drink)\b/i.test(n)&&!/\b(sugar[- ]free|zero sugar|unsweetened|diet)\b/i.test(n))return 'These can contain added sugar; check the label or enjoy a smaller portion.';
 return ''}
/* labels: one for how it was cooked, one for what it brings nutritionally (at most two per food) */
const FLB=[[AIRF,'🌿','Air-fried','var(--pr)'],
 [/\b(grill|grilled|tandoori|barbecued|bbq)\b/i,'🍢','Grilled','var(--pr)'],
 [/\b(baked)\b/i,'🍞','Baked','var(--pr)'],
 [/\b(roast|roasted)\b/i,'🔥','Roasted','var(--pr)'],
 [/\b(steamed|steam)\b/i,'♨️','Steamed','var(--pr)'],
 [/\b(boiled|poached)\b/i,'🥚','Boiled','var(--pr)']];
const SWEETRE=/\b(sweets?|cakes?|pastry|pastries|brownies?|cookies?|donuts?|doughnuts?|jalebi|gulab jamun|rasgulla|rasmalai|laddoos?|ladoos?|laddus?|halwa|kheer|payasam|barfi|burfi|mysore pak|chocolates?|candy|ice ?cream|kulfi|dessert|pudding|mithai|soda|cola|soft drinks?|milkshake)\b/i,
 SFREE=/\b(sugar[- ]?free|zero sugar|unsweetened|diet)\b/i,
 CAFRE=/\b(tea|chai|coffee|latte|cappuccino|espresso|americano|mocha)\b/i,
 HYDRE=/\b(water|coconut water|tender coconut|elaneer|buttermilk|chaas|nimbu pani|lemon water|jaljeera|electrolytes?|ors)\b/i,
 FRUITRE=/\b(fruits?|apples?|bananas?|mangoe?s?|oranges?|papayas?|grapes?|guavas?|pomegranates?|watermelons?|musk ?melons?|pineapples?|berries|strawberr(?:y|ies)|blueberr(?:y|ies)|kiwis?|pears?|chikoo|sapota|jackfruit|figs?|plums?|peach(?:es)?|lychees?)\b/i,
 VEGRE=/\b(salads?|vegetables?|veggies|mixed veg|sabzi|subzi|poriyal|thoran|spinach|palak|broccoli|cabbage|cauliflower|gobi|okra|bhindi|carrots?|cucumbers?|capsicum|mushrooms?|greens|keerai|avial|kootu|beetroot|bottle gourd|lauki|bitter gourd|karela|drumstick leaves|methi)\b/i,
 GRAINRE=/\b(oats|oatmeal|brown rice|millets?|ragi|jowar|bajra|quinoa|whole ?wheat|atta|dalia|daliya|multigrain|chapatis?|chapathis?|rotis?|phulkas?|barley|red rice)\b/i,
 DAIRYRE=/\b(milk|curd|yogh?urt|dahi|paneer|cheese|lassi|raita|skyr|kefir)\b/i;
function foodLabels(i){const n=String(i.name||'')+' '+String(i.qty||''),c=+i.cal||0,p=+i.p||0,cb=+i.c||0,f=+i.f||0,fb=+i.fb||0,g=+i.g||0,den=g>0&&c>0?c*100/g:0,ps=c>0?p*4/c:0,cs=c>0?cb*4/c:0,fs=c>0?f*9/c:0,out=[];
 if(friedFood(n))out.push(['🍳','Fried','var(--cb)']);else{const m=FLB.find(x=>x[0].test(n));if(m)out.push(m.slice(1))}
 const N=[[SWEETRE.test(n)&&!SFREE.test(n),'🍬','Sweet','var(--ft)'],
  [CAFRE.test(n),'☕','Caffeine','var(--mu)'],
  [HYDRE.test(n)&&(c<=60||(den>0&&den<=40)),'💧','Hydrating','var(--ac)'],
  [c>0&&((p>=8&&ps>=.3)||(p>=20&&ps>=.2)),'💪','High protein','var(--pr)'],
  [FRUITRE.test(n),'🍎','Fruit','var(--ft)'],
  [VEGRE.test(n),'🥦','Veggies','var(--fbc)'],
  [GRAINRE.test(n),'🌾','Whole grain','var(--cb)'],
  [fb>=4||(c>0&&fb>=2&&fb*100/c>=3),'🌱','High fiber','var(--fbc)'],
  [fs>=.5&&f>=12,'🥜','Higher fat','var(--cb)'],
  [den>=400&&c>=150,'🔥','Energy-dense','var(--rd)'],
  [DAIRYRE.test(n),'🥛','Dairy','var(--ac)'],
  [cs>=.65&&cb>=25,'🍚','Carb-rich','var(--cb)'],
  [c>0&&((den>0&&den<=60)||c<=40),'🪶','Low calorie','var(--pr)'],
  [c>=150&&ps>=.15&&ps<=.35&&fs>=.2&&fs<=.4&&cs>=.35&&cs<=.6,'⚖️','Balanced','var(--ac)']].find(x=>x[0]);
 if(N)out.push(N.slice(1));return out}
const foodLabel=i=>foodLabels(i)[0]||null;
const flH=i=>foodLabels(i).map(l=>`<span class="flb" style="--fl:${l[2]}">${l[0]} ${l[1]}</span>`).join('');
const chipsH=i=>`<div class="chs"><span class="chp"><i style="background:var(--pr)"></i>P <b>${r1(i.p)}</b></span><span class="chp"><i style="background:var(--cb)"></i>C <b>${r1(i.c)}</b></span><span class="chp"><i style="background:var(--ft)"></i>F <b>${r1(i.f)}</b></span>${i.fb!=null?`<span class="chp"><i style="background:var(--fbc)"></i>Fi <b>${r1(i.fb)}</b></span>`:''}${i.su!=null?`<span class="chp"><i style="background:var(--sgc)"></i>Su <b>${r1(i.su)}</b></span>`:''}${flH(i)}</div>`;
const kcalH=i=>`<div class="kcal-stack"><div class="kv"><b class="kc">${r0(i.cal)}</b><span class="mu">kcal</span></div><button type="button" class="x" data-rcf="${(S.logs[day]||[]).indexOf(i)}" aria-label="Reanalyze ${esc(i.name)}"${activeFood===i?' disabled':''}>${activeFood===i?'Analyzing…':'↻ Reanalyze'}</button></div>`;
const MEALS=[['Breakfast','🌅'],['Lunch','🍛'],['Snacks','🍪'],['Pre-workout','⚡'],['Dinner','🌙'],['Drinks','🥤'],['Midnight','🌃']],MORD={Earlier:0,Breakfast:1,Lunch:2,Snacks:3,'Pre-workout':4,Dinner:5,Drinks:6,Midnight:7};
/* Midnight collects anything eaten outside normal meal hours (23:00-04:00) or filed there by hand; it is flagged because eating that late is linked to poorer sleep and digestion. */
const ODDM='Midnight';
/* tea, coffee, milk, coconut water and other drinks go to Drinks unless you move them to a meal */
const DRK=/\b(tea|chai|coffee|latte|cappuccino|espresso|milk|milkshake|coconut water|tender coconut|elaneer|juice|buttermilk|lassi|smoothie|shake|soda|cola|lemonade|nimbu pani|horlicks|boost|bournvita|kombucha)\b/i;
const isDrink=i=>!!i&&DRK.test(String(i.name||''))&&!/\b(rice|cake|peda|halwa|biscuits?|bread|curry|powder)\b/i.test(String(i.name||''));
const mealFor=i=>(i&&i.meal)||(isDrink(i)?'Drinks':mealOf(i&&i.ts));
const mealOf=ts=>{if(!ts)return'Earlier';const h=new Date(ts).getHours();return h<4?ODDM:h<11?'Breakfast':h<16?'Lunch':h<19?'Snacks':h<23?'Dinner':ODDM};
function foodCards(){const L=S.logs[day]||[],cards=[];
 for(let x=0;x<L.length;){const n=gn(L,x),i=L[x];let h;
  if(n===1)h=cardH('f',i,x,`<div class="eb"><div class="en">${esc(i.name)} <span class="mu">${esc(i.qty)}</span>${i.ts?`<span class="tmi"> · ${tmS(i.ts)}</span>`:''}</div>${chipsH(i)}</div>${kcalH(i)}`,foodTip(i));
  else{const g=L.slice(x,x+n),t=g.reduce((a,y)=>({cal:a.cal+y.cal,p:a.p+y.p,c:a.c+y.c,f:a.f+y.f,fb:a.fb+(+y.fb||0),su:a.su+(+y.su||0),est:a.est||y.est}),{cal:0,p:0,c:0,f:0,fb:0,su:0,est:0});
   h=cardH('f',i,x,`<div class="gp">${g.map((y,j)=>`<div class="grw"><div class="eb"><div class="en">${esc(y.name)} <span class="mu">${esc(y.qty)}</span>${j===0&&y.ts?`<span class="tmi"> · ${tmS(y.ts)}</span>`:''}</div>${chipsH(y)}${foodTip(y)}</div>${kcalH(y)}</div>`).join('')}<div class="gtot"><span>Total · P ${r1(t.p)} · C ${r1(t.c)} · F ${r1(t.f)}${g.some(y=>y.fb!=null)?' · Fi '+r1(t.fb):''}${g.some(y=>y.su!=null)?' · Su '+r1(t.su):''}</span><span><b>${r0(t.cal)}</b> kcal</span></div></div>`,'')}
  cards.push({m:mealFor(i),x,o:cards.length,cal:L.slice(x,x+n).reduce((a,y)=>a+(+y.cal||0),0),h});x+=n}
 if(!L.some(y=>y.ts||y.meal))return cards.map(c=>c.h).join('');
 cards.sort((a,b)=>(MORD[a.m]-MORD[b.m])||(a.o-b.o));
 let out='';for(let k=0;k<cards.length;){let j=k,sum=0;while(j<cards.length&&cards[j].m===cards[k].m){sum+=cards[j].cal;j++}
  const me=(MEALS.find(x=>x[0]===cards[k].m)||[])[1]||'';
  const odd=cards[k].m===ODDM;
  out+=`<div class="mlh${odd?' mlu':''}"><span class="mlt">${me?`<span class="mle0">${me}</span>`:''}${cards[k].m}${odd?'<span class="unh" title="Eating in the small hours tends to disturb sleep and digestion">unhealthy hours</span>':''}</span><span class="mlk">${r0(sum)} kcal</span></div>`+cards.slice(k,j).map(c=>c.h).join('');k=j}
 return out}
const GT0=Date.now();let GMSG=null;
const GP={morning:['Good morning, {n}','Rise and shine, {n}','Ready for a great day, {n}?','Log your breakfast, {n}'],afternoon:['Good afternoon, {n}','Had your lunch, {n}?','Stay hydrated, {n}','Keep going strong, {n}'],evening:['Good evening, {n}','Dinner time, {n}?','How was your day, {n}?','Log your dinner, {n}'],late:['Good evening, {n}','Wind down well, {n}','Done for the day, {n}?'],night:['Good night, {n}','Rest well, {n}','Get some rest, {n}']};
function greetKey(h){return h>=5&&h<12?'morning':h>=12&&h<17?'afternoon':h>=17&&h<21?'evening':h>=21&&h<23?'late':'night'}
function greetMsg(){if(!GMSG){const g=GP[greetKey(new Date().getHours())];GMSG=g[Math.floor(Math.random()*g.length)]}const n=((S.profile&&S.profile.name)||'').trim().split(/\s+/)[0];return n?GMSG.replace('{n}','<b>'+esc(n)+'</b>'):GMSG.replace(/,? ?\{n\}/,'')}
function greetOn(){return false}
setTimeout(()=>{document.querySelectorAll('.hgt.gon').forEach(e=>{e.classList.remove('gon');const g=e.querySelector('.grt');if(g)g.remove()})},Math.max(0,3800-(Date.now()-GT0)));
function weightAvg(d,offset=0){if(d>todayS)return 0;const v=Array.from({length:5},(_,i)=>S.weights[shift(d,-i-offset)]).filter(w=>Number.isFinite(w)&&w>0);return v.length?v.reduce((a,b)=>a+b,0)/v.length:0}
const weightText=w=>Number(w).toFixed(2);
/* calorie balance colour, by kcal left: above +400 the normal colour; +400 down to -100 a warning gradient that eases
   into yellow over the first 150 kcal and stays yellow; below -100 red */
/* kcal left: above +400 normal green; +400 to +250 blends to yellow; +250 to -100 solid yellow; below -100 red */
function balCol(left){const G='#8ee06b',Y='#ffd23f',R='#ff6b5a';
 if(left>400)return G;if(left<-100)return R;if(left<=250)return Y;
 return `color-mix(in srgb,${Y} ${Math.round((400-left)/150*100)}%,${G})`}
/* days in a row with food logged; today only counts once something is logged, so it does not reset in the morning */
function logStreak(){const has=d=>((S.logs||{})[d]||[]).length>0;let d=has(todayS)?todayS:shift(todayS,-1),n=0;while(has(d)&&n<3650){n++;d=shift(d,-1)}return n}
/* streak, water and habit chips plus one tip, as in the Meadow design */
function mChips(t,T){const H=(S.habits||[]).filter(h=>hsch(h,day)),n=logStreak(),w=H.find(h=>/water/i.test(h.name)),c=[];
 /* chip: background, big emoji, number, label (the emoji changes with progress so the row feels alive) */
 c.push(['#ffe5bd',n>=30?'🏆':n>=7?'🚀':n>0?'🔥':'🌱',n,'day streak',n>0?'fire':'']);
 if(w){const g=hv(w,day),full=w.target>0&&g>=w.target;c.push(['#d3ebf2',full?'🌊':'💧',g+'/'+w.target,'glasses',full?'':'drop'])}
 if(H.length){const d=H.filter(h=>hdone(h,day)).length;c.push(['#c6e77a',d===H.length?'🎉':'🎯',d+'/'+H.length,'habits',d===H.length?'pop':''])}
 const HI=hlth().items;if(HI.length){const g=HI.filter(x=>hAns(day,x.id)===(x.bad?0:1)).length;c.push(['#f7d8e6',g===HI.length?'💖':'🩺',g+'/'+HI.length,'health good',g===HI.length?'pop':''])}
 return `<div class="mch">${c.map(x=>`<span style="background:${x[0]}"><i class="me ${x[4]}" aria-hidden="true">${x[1]}</i><em><b>${x[2]}</b><small>${x[3]}</small></em></span>`).join('')}</div>`}
function vToday(){const T=targets(day);if(!T)return'';const t=totals(),budget=T.cal+t.b,left=budget-t.cal,p=S.profile;
 const goal={lose:'Weight loss',maintain:'Maintain',gain:'Weight gain'}[p.goal];
 const C=2*Math.PI*54,pc=Math.min(1,t.cal/budget),col=t.cal?balCol(left):'#fff';NV.r=C*(1-pc);const a5=weightAvg(day),p5=weightAvg(day,5);
 const fi=foodCards();
 const ai=((S.acts&&S.acts[day])||[]).map((a,x)=>cardH('a',a,x,`<div class="eb"><div class="en">${esc(a.name)}</div><div class="chs"><span class="chp"><b>${a.min}</b> min</span>${a.lvl?`<span class="chp">${a.lvl}</span>`:''}${a.assumed?'<span class="chp">assumed</span>':''}${tmC(a.ts)}</div></div><div class="kv"><b class="kc">−${r0(a.cal)}</b><span class="mu">kcal</span></div>`)).join('');
 const mm=[['🍗',t.p,T.pr,'var(--pr)'],['🍚',t.c,T.carb,'var(--cb)'],['🥑',t.f,T.fat,'var(--ft)'],['🥦',t.fb,T.fb,'var(--fbc)'],['🍬',t.su,T.su,'var(--sgc)']].map((x,i)=>{const w=Math.min(100,x[2]?x[1]/x[2]*100:0);return `<div><div class="mu">${x[0]} ${r0(x[1])}/${r0(x[2])}</div><div class="bar"><i style="width:${w}%;background:${x[3]};${bw('m'+i,w)}"></i></div></div>`}).join('');
 const mini=`<div class="mini"><div class="row sp"><b style="color:${col}">${r0(Math.abs(left))} kcal ${left<0?'over':'left'}</b><span class="mu">${r0(t.cal)} / ${r0(budget)}</span></div><div class="bar"><i style="width:${pc*100}%;background:${col};${bw('mk',pc*100)}"></i></div><div class="tri mm">${mm}</div></div>`;MINI=mini;{const C2=2*Math.PI*18;DOCK=`<div class="dkc" role="button" aria-label="Back to top"><div class="dkr"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--rt)" stroke-width="4"/><circle cx="22" cy="22" r="18" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C2}" stroke-dashoffset="${C2*(1-pc)}"/></svg></div><div class="dkb"><div class="row sp"><b style="color:${col}">${r0(Math.abs(left))} kcal ${left<0?'over':'left'}</b><span class="mu">${r0(t.cal)} / ${r0(budget)}</span></div><div class="tri mm">${mm}</div></div></div>`}
 return `${subTabs()}
<div class="gsk" id="gsk"><div class="card gcd">
 <div class="gtop"><div class="gti">
 <div class="wtop${wopen?' cmp':''}"><div class="hh" style="margin-bottom:12px"><h2 class="hgt${greetOn()?' gon':''}" style="--gd:${-(Date.now()-GT0)}ms">${greetOn()?'<span class="grt">'+greetMsg()+'</span>':''}<span class="wtx">${weightText(S.weights[day]||0)} kg</span></h2><span class="bmp">${a5?`<span>avg ${weightText(a5)}</span><i class="sep"></i>`:''}<span>BMI ${r1(bmi())}</span><i class="dot" style="background:${bmiCat(bmi())[1]}"></i></span><div class="wact"><button class="pl" id="wpl">${wopen?'Cancel':'+ Weight'}</button></div></div><div class="wrw${wopen?' open':''}"><div class="wri"><div class="row" style="gap:8px;padding-bottom:12px"><button type="button" class="wcx" aria-label="Cancel" onclick="document.getElementById('wpl').click()">✕</button><input id="wq" type="number" inputmode="decimal" step="0.01" placeholder="kg" aria-label="Weight in kg"><button class="sv" id="wqs">Save</button></div></div></div></div>
 <div class="hero2"><div class="ring"><svg viewBox="5 5 118 118" style="--glow:${col}${t.cal?'':';--rt:rgba(255,255,255,.35)'}"><circle cx="64" cy="64" r="54" fill="none" stroke="var(--ln)" stroke-width="9"/><circle class="rg" cx="64" cy="64" r="54" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pc)}" style="--c:${C};--f:${PV.r==null?C:PV.r}"/></svg><div><span class="big" style="color:${col}">${r0(Math.abs(left))}</span><span class="mu" style="color:${col}">kcal ${left<0?'over':'left'}</span></div></div>
 <div class="hsum"><div><span class="mu">Daily goal</span><b>${r0(T.cal)}</b></div><div><span class="mu">Eaten</span><b>${r0(t.cal)}</b></div><div><span class="mu">Burned</span><b>${r0(t.b)}</b></div><div><span class="mu">5-day avg</span><b>${weightText(a5)} kg</b>${a5&&p5?`<span class="mu"> ${a5-p5>0?'+':''}${weightText(a5-p5)}</span>`:''}</div></div></div></div></div>
 <div class="gcl"><div class="gci"><b style="color:${col}">${r0(Math.abs(left))} kcal ${left<0?'over':'left'}</b><span class="mu" style="color:${col}">${r0(t.cal)} / ${r0(budget)} kcal</span></div></div>
 <div class="mq4">${mq('🍗 Protein',t.p,T.pr,'var(--pr)',0,1)}${mq('🍚 Carbs',t.c,T.carb,'var(--cb)',1,1)}${mq('🥑 Fat',t.f,T.fat,'var(--ft)',2,1)}${mq('🥦 Fiber',t.fb,T.fb,'var(--fbc)',3,0)}${mq('🍬 Sugar',t.su,T.su,'var(--sgc)',4,1)}</div></div></div><div id="gsn"></div>${mChips(t,T)}
 ${vDayPlan()}${fi||ai?`<div class="ents">${fi}${ai&&fi.includes('class="mlh"')?`<div class="mlh"><span>Exercise</span></div>`:''}${ai}</div><div class="swh">Double-tap an entry to edit or delete · swipe to change day</div>`:''}${aiFoot()}`}
function aiFoot(){return `<div class="mu" id="rcmsg" role="status" style="font-size:12px">${esc(aiMessage)}</div>`}
