/* Nourish · Habits (schedule, streaks, reminders) and the daily Health check-in */
const HE=[['water|hydrat|glass','💧'],['alcohol|beer|wine|liquor','🍷'],['walk|steps|stroll','🚶'],['run|jog|sprint|marathon','🏃'],['cycl|bike|biking','🚴'],['swim','🏊'],['gym|workout|lift|weights|strength|exercise|train|push.?ups?|pull.?ups?|squats?|plank','🏋️'],['yoga|stretch|mobility|pilates','🧘'],['meditat|mindful|breath|calm','🧘'],['read|book|novel','📚'],['writ|journal|diary','✍️'],['sleep|bed|nap|rest','😴'],['wake|early|alarm|sunrise','🌅'],['guitar|piano|music|sing|instrument|drum|practice','🎵'],['study|learn|course|homework|revis|exam|lesson','🎓'],['code|coding|program|develop','💻'],['vitamin|supplement|medic|pill|meds|tablet','💊'],['fruit|apple|banana|orange|berry|berries','🍎'],['veg|salad|greens|spinach|broccoli','🥗'],['protein|chicken|egg|meat|fish','🍗'],['rice|carb|bread|roti','🍚'],['nut|avocado|almond','🥑'],['sugar|sweet|dessert|junk|soda|candy|chocolate','🍬'],['smok|cigar|vape|tobacco','🚭'],['brush|teeth|floss|dental','🪥'],['skin|face|sunscreen|moistur|serum','🧴'],['shower|bath|cold plunge','🚿'],['pray|prayer|church|temple|worship','🙏'],['cook|meal prep|homemade|kitchen','🍳'],['clean|tidy|laundry|dishes|chore|declutter','🧹'],['budget|save|saving|money|expense|invest','💰'],['call|family|friend|social|text|parents','📞'],['draw|paint|sketch|art|craft','🎨'],['plant|garden','🌱'],['screen|phone|scroll|instagram|doom','📵'],['posture','🧍'],['sun|outside|outdoor|nature|fresh air|hike|hiking','🌿'],['tea|coffee|caffeine','☕'],['fast|fasting','⏳'],['pet|dog|cat','🐾']].map(x=>[new RegExp('\\b('+x[0]+')','i'),x[1]]);
const GAMES=[['table tennis|ping[ -]?pong','🏓'],['badminton|shuttle','🏸'],['basketball','🏀'],['rugby|american football','🏈'],['football|soccer|futsal','⚽'],['cricket','🏏'],['tennis|pickleball|squash','🎾'],['volleyball','🏐'],['baseball|softball','⚾'],['golf','⛳'],['hockey','🏑'],['chess','♟️'],['carrom|billiards|snooker|play pool|pool game','🎱'],['bowling','🎳'],['boxing|martial arts|karate|judo|taekwondo','🥊'],['archery','🏹'],['video games?|gaming|esports?|playstation|xbox','🎮'],['games?|sport|kabaddi|kho[ -]?kho','🏅']].map(([n,e])=>[new RegExp('\\b(?:'+n+')\\b','i'),e]);
const hEmoji=n=>{if(n&&typeof n==='object')return n.emoji||hEmoji(n.name);n=String(n||'');const game=GAMES.find(([re])=>re.test(n));if(game)return game[1];const e=HE.find(x=>x[0].test(n));return e?e[1]:'🎯'};
function habitEmojiPicker(h){const selected=h&&h.emoji||'',icons=[...new Set([...GAMES.map(x=>x[1]),...HE.map(x=>x[1]),'🎯'])];
 return `<label>Emoji<select id="hemo"><option value="">Automatic</option>${[...new Set([selected,...icons])].filter(Boolean).map(e=>`<option value="${esc(e)}"${e===selected?' selected':''}>${e}</option>`).join('')}</select></label>`}
const PNI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 3h6l-1 6 3 3v2H7v-2l3-3z"/></svg>';
let hf=false,hconf=null,wopen=false,hct=null;
function hArm(v){hconf=v;render();clearTimeout(hct);hct=setTimeout(()=>{if(hconf!==v)return;hconf=null;document.querySelectorAll('.ic.arm').forEach(b=>b.classList.remove('arm'));document.querySelectorAll('.cfm').forEach(e=>e.remove())},4500)}
/* habit schedule: h.days = weekdays it runs on (0 = Sunday), missing or empty = every day. h.goal = 0 means no end date */
const WD=['S','M','T','W','T','F','S'],WDN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const hdays=h=>Array.isArray(h.days)&&h.days.length&&h.days.length<7?h.days:null;
const hsch=(h,d)=>{const D=hdays(h);return !D||D.includes(new Date(d+'T12:00:00').getDay())};
const hschTxt=h=>{const D=hdays(h);if(!D)return'Every day';const s=[...D].sort();return s.join()==='1,2,3,4,5'?'Weekdays':s.join()==='0,6'?'Weekends':s.map(i=>WDN[i]).join(', ')};
const HEND=new Map();
/* last day of the habit: the day its goal-th scheduled day falls on. null = runs indefinitely */
function hend(h){if(!h.start||!(h.goal>0))return null;const k=h.start+'|'+h.goal+'|'+(hdays(h)||'');if(HEND.has(k))return HEND.get(k);
 let d=h.start,n=0,g=0;while(g<4000){if(hsch(h,d)&&++n>=h.goal)break;d=shift(d,1);g++}HEND.set(k,d);return d}
const hv=(h,d)=>(S.hlog&&S.hlog[d]&&S.hlog[d][h.id])||0,hlocked=(h,d)=>{const e=hend(h);return !!e&&d>e},hdone=(h,d)=>d>=(h.start||'0000')&&d<=todayS&&!hlocked(h,d)&&hsch(h,d)&&hv(h,d)>=h.target;
function hset(id,d,v){const h0=(S.habits||[]).find(x=>x.id===id);if(d>todayS||h0&&(d<(h0.start||'0000')||hlocked(h0,d)||!hsch(h0,d)))return;S.hlog=S.hlog||{};(S.hlog[d]=S.hlog[d]||{})[id]=Math.max(0,v);save();render()}
/* streak = scheduled days done in a row; days the habit is not scheduled on are skipped, today only counts once it is done */
function hstat(h){const st=h.start||'0000';let d=todayS,n=0,g=0;if(!hdone(h,d))d=shift(d,-1);
 while(d>=st&&g<3650){g++;if(!hsch(h,d)){d=shift(d,-1);continue}if(!hdone(h,d))break;n++;d=shift(d,-1)}return{n,tot:Object.keys(S.hlog||{}).filter(k=>hdone(h,k)).length}}
/* finished = it has an end date and the goal is reached or the last scheduled day has passed */
const hfin=(h,st)=>h.goal>0&&((st||hstat(h)).tot>=h.goal||(!!hend(h)&&todayS>hend(h)));
/* projected finish: the day you reach "goal" ticked days if you tick every scheduled day from now on */
function hinfo(h,st){if(!(h.goal>0))return{rem:null,end:null,last:null};const rem=h.goal-st.tot;let end=null;
 if(rem>0&&h.start)end=hend(h);else if(rem>0){const b=h.start&&h.start>todayS?h.start:todayS;end=shift(b,b===todayS&&hdone(h,todayS)?rem:rem-1)}
 const last=st.n===0?Object.keys(S.hlog||{}).filter(k=>k<=todayS&&hdone(h,k)).sort().pop():null;return{rem,end,last}}
let tkId=null;
const RSI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
const t12=t=>{const a=String(t||'09:00').split(':').map(Number),h=a[0]||0,m=a[1]||0;return((h%12)||12)+':'+String(m).padStart(2,'0')+' '+(h>=12?'PM':'AM')};
const CLK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const tchip=t=>CLK+'<b>'+t12(t)+'</b>';
const TPQ=[['Morning','08:00'],['Noon','12:00'],['Evening','18:00'],['Night','21:00']];
let TPid=null;
function tpBuild(){if(document.getElementById('tp'))return;const d=document.createElement('div');d.id='tp';
 d.innerHTML='<div class="tps"></div><div class="tpc"><div class="tph"><b id="tpt">Reminder time</b><span id="tpv"></span></div><div class="tpq" id="tpq"></div><div class="tpw"><div class="tpb"></div><div class="tcol" id="tc0"></div><div class="tcol" id="tc1"></div><div class="tcol" id="tc2"></div></div><div class="row" style="justify-content:flex-end;gap:8px"><button class="x" id="tpx">Cancel</button><button class="sv" id="tpo">Set time</button></div></div>';
 document.body.appendChild(d);
 const cols=[Array.from({length:12},(_,i)=>String(i+1)),Array.from({length:12},(_,i)=>String(i*5).padStart(2,'0')),['AM','PM']];
 cols.forEach((arr,c)=>{const el=document.getElementById('tc'+c);el.innerHTML=arr.map(x=>'<div class="ti">'+x+'</div>').join('');
  let tm=0;el.onscroll=()=>{clearTimeout(tm);tm=setTimeout(()=>{tpMark(c);tpPrev()},40);tpMark(c)};
  el.onclick=e=>{const it=e.target.closest('.ti');if(it)el.scrollTo({top:Array.prototype.indexOf.call(el.children,it)*44,behavior:AN?'smooth':'auto'})}});
 document.getElementById('tpq').innerHTML=TPQ.map(x=>'<button type="button" data-q="'+x[1]+'">'+x[0]+' · '+t12(x[1])+'</button>').join('');
 document.getElementById('tpq').onclick=e=>{const b=e.target.closest('[data-q]');if(b)tpSet(b.dataset.q,true)};
 d.querySelector('.tps').onclick=tpClose;document.getElementById('tpx').onclick=tpClose;
 document.getElementById('tpo').onclick=()=>{const v=tpVal();if(TPid){const i=document.getElementById(TPid),b=document.querySelector('[data-tp="'+TPid+'"]');if(i)i.value=v;if(b)b.innerHTML=tchip(v)}tpClose()}}
const tpIdx=c=>Math.round(document.getElementById('tc'+c).scrollTop/44);
function tpMark(c){const el=document.getElementById('tc'+c),i=tpIdx(c);Array.prototype.forEach.call(el.children,(e,k)=>e.classList.toggle('on',k===i))}
function tpVal(){const h=tpIdx(0)+1,m=tpIdx(1)*5,pm=tpIdx(2)===1;return String((h%12)+(pm?12:0)).padStart(2,'0')+':'+String(m).padStart(2,'0')}
function tpPrev(){const v=tpVal();document.getElementById('tpv').textContent=t12(v);document.querySelectorAll('#tpq [data-q]').forEach(b=>b.classList.toggle('on',b.dataset.q===v))}
function tpSet(v,smooth){const a=v.split(':').map(Number),h=a[0]||0,m=Math.round((a[1]||0)/5)%12,pos=[((h%12)||12)-1,m,h>=12?1:0];
 pos.forEach((p,c)=>{const el=document.getElementById('tc'+c);el.scrollTo({top:p*44,behavior:smooth&&AN?'smooth':'auto'});tpMark2(c,p)});setTimeout(tpPrev,smooth?260:0);document.getElementById('tpv').textContent=t12(v)}
function tpMark2(c,i){Array.prototype.forEach.call(document.getElementById('tc'+c).children,(e,k)=>e.classList.toggle('on',k===i))}
function openTP(id){tpBuild();TPid=id;document.getElementById('tpt').textContent=id==='ht2'?'Second reminder':'First reminder';const d=document.getElementById('tp');d.getBoundingClientRect();d.classList.add('show');requestAnimationFrame(()=>tpSet(document.getElementById(id).value||'09:00',false))}
function tpClose(){const d=document.getElementById('tp');if(d)d.classList.remove('show');TPid=null}
function hform(h){const v=h||{name:'',target:0,start:todayS,goal:30},r=hrem(v),ne=!(v.goal>0),D=hdays(v);
 const dsel=`<label>Repeat on</label><div class="hwd" id="hwd">${WD.map((x,i)=>`<button type="button" class="${!D||D.includes(i)?'on':''}" data-wd="${i}" aria-label="${WDN[i]}">${x}</button>`).join('')}</div>`;
 return `<div class="card hc"><h2>${h?'Edit habit':'New habit'}</h2><div class="row" style="gap:8px;align-items:flex-end"><input class="hem" id="hemo" value="${esc(v.emoji||hEmoji(v.name))}" data-man="${v.emoji?1:0}" readonly inputmode="none" aria-label="Habit emoji. Tap to choose from all emojis" autocomplete="off" autocapitalize="off" spellcheck="false"><label style="flex:1">Habit<input id="hn" value="${esc(v.name)}"></label></div><div class="eg">${fld('Daily target (optional)','ht',v.target>1?v.target:'',1)}<label>Start date<input id="hdt" type="date" value="${v.start||todayS}"></label></div>${dsel}<div class="row sp hne"><div><b>No end date</b><div class="mu">Keep this habit going indefinitely</div></div><button type="button" class="tg${ne?' on':''}" id="hne" role="switch" aria-checked="${ne}" aria-label="No end date"><i></i></button></div><label id="hgw" class="${ne?'rdis':''}">Goal (scheduled days)<input id="hg" type="number" inputmode="decimal" step="any" value="${ne?30:esc(v.goal)}"></label><label>Reminders</label><div class="sxs rmn" id="hrns" role="radiogroup" aria-label="Reminders">${[[0,'🔕','No reminder'],[1,'🔔','Once a day'],[2,'⏰','Twice a day']].map(x=>`<button type="button" role="radio" aria-checked="${r.n===x[0]}" class="${r.n===x[0]?'on':''}" data-rn="${x[0]}"><span class="rne">${x[1]}</span><span>${x[2]}</span></button>`).join('')}</div><input type="hidden" id="hrn" value="${r.n}"><div class="eg"><label class="${r.n?'':'rdis'}" id="ht1w">First reminder<button type="button" class="tchip" data-tp="ht1" ${r.n?'':'disabled'}>${tchip(r.t1)}</button><input type="hidden" id="ht1" value="${r.t1}"></label><label id="ht2w" class="${r.n===2?'':'rdis'}">Second reminder<button type="button" class="tchip" data-tp="ht2" ${r.n===2?'':'disabled'}>${tchip(r.t2)}</button><input type="hidden" id="ht2" value="${r.t2}"></label></div><label>Note (optional)<textarea id="hnote" rows="3" maxlength="500" placeholder="Why this habit, rules, reminders…">${esc(v.note||'')}</textarea></label><div class="row" style="justify-content:flex-end;margin-top:10px;gap:8px"><button class="x" id="hx">Cancel</button><button class="sv" id="hs">${h?'Save':'Create'}</button></div></div>`}
let hd=null,hcY=0,hcM=0,hmDir=0;
/* the dot strip ends on the last day that has a result; looking at a future day never leaves a trailing empty dot */
function hdotEnd(h){let e=[day,todayS,hend(h)].filter(Boolean).reduce((a,b)=>a<b?a:b);const st=h.start||'0000';
 if(day>todayS){let g=0;while(e>st&&g++<400&&!hdone(h,e))e=shift(e,-1)}return e}
function vHabitDetail(h){const st=hstat(h),hi=hinfo(h,st),fin=hfin(h,st),s0=h.start||'0000',pc=h.goal>0?Math.min(100,st.tot/h.goal*100):0,first=new Date(hcY,hcM,1),n=new Date(hcY,hcM+1,0).getDate(),ms=first.toLocaleDateString('en-US',{month:'long',year:'numeric'});
 let c='<i></i>'.repeat(first.getDay());
 for(let d=1;d<=n;d++){const ds=iso(new Date(hcY,hcM,d,12)),sc=hsch(h,ds),dn=hdone(h,ds),pt=!dn&&sc&&ds>=s0&&ds<=todayS&&!hlocked(h,ds)&&hv(h,ds)>0,ms=!dn&&!pt&&sc&&ds>=s0&&ds<todayS&&!hlocked(h,ds),iw=!dn&&!pt&&!ms&&sc&&ds>=s0&&!hlocked(h,ds);
  c+=`<span class="hcd${dn?' dn':''}${pt?' pt':''}${ms?' ms':''}${iw?' iw':''}${ds<s0||hlocked(h,ds)||!sc?' off':''}${ds===todayS?' td':''}${ds===s0?' st':''}" style="--i:${d}">${d}</span>`}
 const tl=(l,v)=>`<div class="tile"><div class="mu">${l}</div><b>${v}</b></div>`;
 return `<div class="card hc${fin?' hfin':''}"><div class="row dh" style="gap:0"><span class="he">${hEmoji(h)}</span><b>${esc(h.name)}</b>${fin?'<span class="hbd">Completed</span>':''}</div>
 <div class="tri tl3" style="margin:12px 0 4px">${tl(fin?'Days done':'Current streak',fin?'✅ '+st.tot:'🔥 '+st.n)}${tl(h.goal>0?'Days done':'Total done',h.goal>0?st.tot+'/'+h.goal:st.tot)}${tl(fin?'Success':'Left',fin?Math.round(st.tot/h.goal*100)+'%':h.goal>0?Math.max(0,hi.rem):'∞')}</div>
 ${h.goal>0?`<div class="bar" style="margin-top:10px"><i style="width:${pc}%;background:var(--ac)"></i></div>`:''}
 <div class="mu" style="margin-top:8px">${h.start?(h.start>todayS?'Starts ':'Since ')+fmt(h.start):''}${!(h.goal>0)?' · No end date':hi.rem<=0?' · Goal reached 🎉':hi.end?(todayS>hi.end?' · Ended ':' · Ends ')+fmt(hi.end):''} · ${hschTxt(h)}</div>${h.note?`<div class="hnote"><div class="mu">Note</div><div class="hnt">${esc(h.note)}</div></div>`:''}</div>
 <div class="hcal"><div class="row sp"><button class="g" data-hcm="-1">‹</button><b class="${hmDir?'mv':''}" style="--hx:${hmDir*28}px">${ms}</b><button class="g" data-hcm="1">›</button></div>
 <div class="hcg${hmDir?' mv':''}" style="--hx:${hmDir*28}px">${'SMTWTFS'.split('').map(x=>`<span class="w">${x}</span>`).join('')}${c}</div>
 <div class="hlg"><span><b class="sq" style="background:var(--ac)"></b>Done</span>${h.target>1?'<span><b class="sq" style="background:color-mix(in srgb,var(--ac) 30%,transparent)"></b>Partly</span>':''}<span><b class="sq" style="background:color-mix(in srgb,var(--rd) 16%,transparent)"></b>Missed</span><span><b class="sq" style="background:color-mix(in srgb,var(--ac) 10%,transparent)"></b>Upcoming</span><span><b class="dt"></b>Today</span><span><b class="sq rg"></b>Start</span></div></div>${(hmDir=0,'')}`}
/* a day counts when every habit scheduled on it is ticked; days with nothing scheduled are skipped */
function hweek(H){const on=d=>H.filter(h=>d>=(h.start||'0000')&&!hlocked(h,d)&&hsch(h,d)),all=d=>{const L=on(d);return L.length>0&&L.every(h=>hdone(h,d))};
 const first=H.map(h=>h.start||todayS).sort()[0];let d=all(todayS)?todayS:shift(todayS,-1),n=0,g=0;
 while(d>=first&&g++<3650){if(on(d).length){if(!all(d))break;n++}d=shift(d,-1)}
 const mon=shift(day,-((new Date(day+'T12:00:00').getDay()+6)%7));
 const cells=Array.from({length:7},(_,i)=>{const x=shift(mon,i),ok=all(x);return `<div class="hwk${ok?' on':''}${x===todayS?' td':''}"><i aria-label="${WDN[(i+1)%7]}: ${ok?'all done':'not done'}">${ok?CHK:''}</i>${WD[(i+1)%7]}</div>`}).join('');
 return `<div class="card hc hwc"><div class="row sp"><b>${mon<=todayS&&todayS<=shift(mon,6)?'This week':'Week of '+fmt(mon)}</b>${n?`<span class="hwn">${n} day${n===1?'':'s'} in a row</span>`:''}</div><div class="hwr">${cells}</div></div>`}
function vHabits(){const H=S.habits||[];
 if(hd){const h0=H.find(x=>x.id===hd);if(h0)return vHabitDetail(h0);hd=null}
 const card=h=>{if(hf===h.id)return hform(h);
  const st0=h.start||'0000',v=hv(h,day),st=hstat(h),hi=hinfo(h,st),fin=hfin(h,st),pc=h.goal>0?Math.min(100,st.tot/h.goal*100):0,off=fin||day<st0||day>todayS||hlocked(h,day)||!hsch(h,day),
  eD=hdotEnd(h),sD0=shift(eD,-8),sD=h.start&&h.start>sD0?h.start:sD0,dots=Array.from({length:9},(_,k)=>shift(sD,k)).map(d=>`<i class="hd${hdone(h,d)?' on':''}${!hsch(h,d)?' off':''}${d===day?' cur':''}"></i>`).join('');
  const ctl=h.target>1?`<div class="row" style="gap:6px"><button class="ic" data-hp="${h.id}:-1" style="font-size:18px" ${off?'disabled':''}>−</button><b>${v}/${h.target}</b><button class="ic" data-hp="${h.id}:1" style="font-size:18px" ${off?'disabled':''}>+</button></div>`:`<button class="ck${hdone(h,day)?' on':''}${tkId===h.id?(hdone(h,day)?' pk':' upk'):''}" data-hc="${h.id}" aria-label="${hdone(h,day)?'Done':'Mark done'}" ${off?'disabled':''}>${CHK}</button>`;
  const meta=fin?`${st.tot}/${h.goal} days done${hi.end?' · ended '+fmt(hi.end):''}`:`${h.start>todayS?'Starts '+fmt(h.start):st.n+'-day streak'} · ${h.goal>0?st.tot+'/'+h.goal+' days':st.tot+' done'} · ${hschTxt(h)}`;
  return `<div class="card hc${fin?' hfin':''}" data-hcard="${h.id}"><div class="row sp hct"><span class="he">${hEmoji(h)}</span><div class="hci"><div><b>${esc(h.name)}</b>${fin?'<span class="hbd">Completed</span>':''}</div><div class="mu">${meta}</div></div>${ctl}</div>${h.goal>0?`<div class="bar"><i style="width:${pc}%;background:var(--ac);${bw('h'+h.id,pc)}"></i></div>`:''}<div class="row sp hcf"><div class="hds">${dots}</div><div class="ib2"><button class="ic" data-he="${h.id}" aria-label="Edit">${EDI}</button><button class="ic pn${h.pin?' on':''}" data-hpin="${h.id}" aria-label="${h.pin?'Unpin':'Pin'} notification">${PNI}</button><button class="ic" data-hr="${h.id}" aria-label="Reset progress">${RSI}</button><button class="ic rm" data-hd="${h.id}" aria-label="Delete">${RMI}</button></div></div></div>`};
 /* only habits scheduled on the selected day; finished ones stay (greyed) on their scheduled days */
 const vis=H.filter(h=>hf===h.id||hsch(h,day)),act=vis.filter(h=>hf===h.id||!hfin(h)),done=vis.filter(h=>hf!==h.id&&hfin(h));
 const sh=(t,n)=>`<div class="hsec"><span>${t}</span><span>${n}</span></div>`;
 const tail=hf==='new'?hform(null):'';
 if(!H.length)return `<div class="mu emp" style="padding:14px 0">Create a habit, pick the days it repeats on and a goal in days (or no end date), then tick it off.</div>${tail}`;
 const wk=hweek(H);
 return `${sh('In progress',act.length)}${act.map(card).join('')||`<div class="mu hemp">${vis.length?'Everything scheduled today is finished.':'No habits scheduled for '+(day===todayS?'today':fmtL(day))+'.'}</div>`}${done.length?sh('Completed',done.length)+done.map(card).join(''):''}${tail}${hf?'':wk}`}
/* ---- Health: a daily yes/no check-in (constipation, bloating, sleep...) and the patterns over the last 30 days ----
   S.health = {items:[{id,name,e,bad}], log:{'YYYY-MM-DD':{id:1|0}}}. bad=1: "yes" is a bad day (red), bad=0: "yes" is a good day (green) */
const HDEF=[['bloat','Bloating','🎈',1],['acid','Acidity or heartburn','🔥',1],['water','Drank enough water','💧',0]];
/* starter items from earlier versions: removed once, also from restored backups. Items the user added have other ids. */
const HOLD=['constip','head','sleep','energy'];
function hlth(){if(!S.health||!Array.isArray(S.health.items))S.health={items:HDEF.map(x=>({id:x[0],name:x[1],e:x[2],bad:x[3]})),log:(S.health&&S.health.log)||{},v:2};
 if(S.health.v!==2){S.health.items=S.health.items.filter(x=>!HOLD.includes(x.id));S.health.v=2}
 S.health.log=S.health.log||{};return S.health}
let hEdit=false,hNewBad=1,hkRT=0;
const hAns=(d,id)=>{const r=(hlth().log[d]||{})[id];return r===1||r===0?r:null};
function vHealth(){const H=hlth(),it=H.items,fut=day>todayS,ans=it.filter(x=>hAns(day,x.id)!=null).length;
 const row=x=>{const a=hAns(day,x.id);return `<div class="hkr${a!=null?' ans':''}"><span class="hke">${x.e||'•'}</span><span class="hkn">${esc(x.name)}</span><span class="hyn${x.bad?' bad':' good'}" data-i="${a===1?0:a===0?1:-1}"><i class="hsl"></i><button type="button" class="${a===1?'on y':''}" data-hk="${x.id}:1" ${fut?'disabled':''}>Yes</button><button type="button" class="${a===0?'on n':''}" data-hk="${x.id}:0" ${fut?'disabled':''}>No</button></span><button type="button" class="ic hkm" data-hkm="${x.id}" aria-label="Options for ${esc(x.name)}">${DOTI}</button></div>`};
 const add=hEdit?`<div class="hka"><input id="hkin" maxlength="40" placeholder="Add something to track, e.g. Headache"><div class="row sp" style="margin-top:8px"><span class="hyn tgl" data-i="${hNewBad?0:1}"><i class="hsl"></i><button type="button" class="${hNewBad?'on y':''}" data-hkb="1">Yes = bad day</button><button type="button" class="${hNewBad?'':'on y'}" data-hkb="0">Yes = good day</button></span><button class="sv" id="hkadd">Add</button></div></div>`:'';
 const N=30,days=Array.from({length:N},(_,k)=>shift(day>todayS?todayS:day,k-N+1));
 const pat=it.map(x=>{let y=0,n=0;const cells=days.map(d=>{const a=hAns(d,x.id);if(a===1)y++;else if(a===0)n++;return `<i class="${a===1?(x.bad?'pb':'pg'):a===0?'pn':''}${d===day?' pc':''}"></i>`}).join('');
  return `<div class="card hkw">${row(x)}<div class="hpr"><div class="hpc" data-hp0="${x.id}">${cells}</div><div class="hpv">${y+n?`Yes on <b>${y}</b> of ${y+n} days`:'No answers yet'}</div></div></div>`}).join('');
 const left=it.length-ans,msg=!it.length?'Add something to track.':fut?'Opens once the day has started.':!left?'All answered. Nice rhythm!':left===1?'One more to go. Nice rhythm!':left+' to go.';
 return `<div class="hkh"><div class="hkg" style="--p:${it.length?ans/it.length*100:0}%"><b>${ans}/${it.length}</b></div><div><h2>Daily check-in</h2><div>${msg}</div></div></div><div class="hsec">Check-in and patterns</div>${pat}${add?`<div class="card hkw">${add}</div>`:''}`}
const wchip=()=>`<div class="wc"><span>⚖ ${r1(curW(day))} kg · BMI ${r1(bmi(day))} ${bmiCat(bmi(day))[0]}</span>${wopen?`<span class="row" style="gap:6px"><input id="wq" type="number" inputmode="decimal" step="0.1" placeholder="kg"><button class="sv" id="wqs">Save</button><button class="pl" id="wpl">Cancel</button></span>`:`<button class="pl" id="wpl">+ Weight</button>`}</div>`;
let sub='log',MINI='';
function subTabs(){const i=sub==='log'?0:1,fr=subFrom==null?i:(subFrom==='log'?0:1),mv=subFrom!=null&&fr!==i&&AN;subFrom=null;
 return''}
function vTrends(){return subTabs()+vGraphs()}
let NEWW=new WeakSet();
function recentFoods(){const m=new Map();for(let i=0;i<60;i++){const d=shift(todayS,-i);(S.logs[d]||[]).forEach(it=>{const k=String(it.name||'').toLowerCase().trim();if(!k)return;const o=m.get(k);if(o)o.n++;else m.set(k,{n:1,name:it.name,qty:it.qty||'',i,it})})}
 return[...m.values()].sort((a,b)=>b.n-a.n||a.i-b.i).slice(0,5)}
function foodTip(i){const c=+i.cal||0;if(c<=0)return'';const T=targets(day);if(!T)return'';
 const L=S.logs[day]||[],tt=totals(),bud=T.cal+tt.b,ix=L.indexOf(i),before=L.slice(0,ix<0?L.length:ix).reduce((a,y)=>a+(+y.cal||0),0),pc=(v,m)=>m?Math.round(v/m*100):0,
 tip=(col,txt)=>`<span class="tip"><i style="background:${col}"></i>${txt}</span>`,p=+i.p||0,cb=+i.c||0,f=+i.f||0,goal=S.profile.goal;
 {const advice=foodAdvice((i.name||'')+' '+(i.qty||''));if(advice)return tip('var(--cb)',advice)}
 if(i.ai&&i.tip&&!/\d|budget|kcal|calories left|balanced meals/i.test(i.tip))return tip('var(--ac)',esc(i.tip));
 if(tt.cal>bud||before>bud){
  const n=String(i.name||'');
  if(p>=8&&p*4/c>=.3)return tip('var(--pr)','Pair this with crunchy vegetables for a contrast in texture.');
  if((+i.fb||0)>=4)return tip('var(--fbc)','A fiber-rich choice; take your time and enjoy it with water.');
  if(/\b(rice|bread|pasta|noodles?|roti)\b/i.test(n))return tip('var(--cb)','Try adding lentils or beans to make this dish more satisfying.');
  if(FRUITRE.test(n))return tip('var(--ft)','Enjoy the whole fruit rather than juicing it to keep its fiber.');
  if(f>=12)return tip('var(--ft)','Try a lemon or herb dressing alongside this for a fresh contrast.');
  return tip('var(--ac)','Pause between bites and notice the flavours and how satisfied you feel.')}
 const pp=pc(p,T.pr),cp=pc(cb,T.carb),fp=pc(f,T.fat),cal=pc(c,T.cal);
 if(pp>=25)return tip('var(--pr)','This brings protein to your meal; add colourful vegetables for variety.');
 const fbp=pc(+i.fb||0,T.fb);if(fbp>=20&&(+i.fb||0)>=4)return tip('var(--fbc)','Fiber helps make this satisfying; enjoy it with enough water.');
 if(fp>=35)return tip('var(--ft)','Try herbs, spices or lemon for extra flavour without a rich sauce.');
 if(cp>=35)return tip('var(--cb)','Pair this with beans, eggs or tofu for a more satisfying meal.');
 if(L.length>2&&L.every(y=>y===i||(+y.cal||0)<c)&&cal>=20)return tip('var(--ac)','Take a pause as you eat and let your appetite guide when to stop.');
 if(p>=8&&p*4/c>=.3)return tip('var(--pr)','A protein-rich base that works well with vegetables and whole grains.');
 if(c<80)return tip('var(--mu)','Enjoy this as a light addition; check in with your hunger afterwards.');
 const left=bud-tt.cal;
 if(left<=bud*.2)return tip('var(--cb)',goal==='gain'?'If you are still hungry, try a snack you enjoy with milk or yogurt.':'If hunger returns, a warm vegetable soup can be a comforting choice.');
 return tip('var(--ac)','Experiment with herbs or a new vegetable to bring variety to this meal.')}
const cardH=(k,it,x,top,tip)=>{const on=isEd(k,x);return `<div class="item ec fc${on?' editing':''}${NEWW.has(it)?' newc':''}" data-ck="${k}" data-cx="${x}"><div class="vw"><div class="vi"><div class="ct">${top}</div><div class="tr">${tip||''}<div class="cact">${ic(k==='f'?['ef','del']:['ea','da'],x)}</div></div></div></div><div class="ew"><div class="ei">${on?edForm(k,x):''}</div></div></div>`};

/* ---- one entry = one card. Foods typed together ("250g rice plus rasam with 2 egg whites") share a gid and show as separate rows in the same card ---- */