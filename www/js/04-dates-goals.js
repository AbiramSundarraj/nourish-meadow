/* Nourish · Dates, weight history, targets, goal streak, macro bars and editor helpers */
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const shift=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
let todayS=iso(new Date());let day=todayS,tab=S.profile?'today':'profile';
const r0=n=>Math.round(n),r1=n=>Math.round(n*10)/10;

/* Body weight as it stood on a date. Without a date this is your latest weigh-in, as before.
   Dates before your first weigh-in use that first one, so a new weight never rewrites older days. */
function curW(d){const all=Object.keys(S.weights).sort().filter(x=>S.weights[x]>0);
 const k=d?all.filter(x=>x<=d):all;
 if(k.length)return S.weights[k[k.length-1]];
 return all.length?S.weights[all[0]]:(S.profile?S.profile.w:0)}
function bmi(d){const p=S.profile;if(!p)return null;const h=p.h/100;return curW(d)/(h*h)}
function bmiCat(b){return b<18.5?['Underweight','#4a90d9']:b<25?['Normal','#3fae6a']:b<30?['Overweight','#d9822b']:['Obese','#d2553f']}
function targets(d){const p=S.profile;if(!p)return null;const w=curW(d);
 const bmr=10*w+6.25*p.h-5*p.a+(p.sex==='m'?5:-161),tdee=bmr*p.act;
 const adj=p.goal==='lose'?-p.pace*1100:p.goal==='gain'?p.pace*1100:0;
 const cal=Math.max(p.sex==='m'?1500:1200,tdee+adj);
 const pr=w*(p.goal==='lose'?1.8:1.6),fat=cal*.25/9,carb=Math.max(0,(cal-pr*4-fat*9)/4);
 return{tdee,cal,pr,fat,carb,fb:Math.max(25,Math.round(cal/1000*14)),su:Math.round(cal*.05/4)}}
function totals(d){d=d||day;const t={cal:0,p:0,c:0,f:0,fb:0,su:0,b:0};((S.acts&&S.acts[d])||[]).forEach(a=>t.b+=a.cal);(S.logs[d]||[]).forEach(i=>{t.cal+=i.cal;t.p+=i.p;t.c+=i.c;t.f+=i.f;t.fb+=+i.fb||0;t.su+=+i.su||0});return t}

let mode='food';
const ACT={'table tennis':[4,'🏓'],'ping pong':[4,'🏓'],badminton:[5.5,'🏸'],cricket:[4.8,'🏏'],football:[7,'⚽'],soccer:[7,'⚽'],basketball:[6.5,'🏀'],tennis:[7.3,'🎾'],squash:[7.3,'🎾'],swimming:[6,'🏊'],running:[9.8,'🏃'],jogging:[7,'🏃'],walking:[3.5,'🚶'],cycling:[7.5,'🚴'],yoga:[2.5,'🧘'],gym:[5,'🏋️'],weights:[5,'🏋️'],strength:[5,'🏋️'],skipping:[11.8,'🪢'],volleyball:[4,'🏐'],hockey:[7.8,'🏑'],kabaddi:[7,'🤼'],'kho kho':[7,'🏃'],dance:[5,'💃'],zumba:[6.5,'💃'],hiking:[6,'🥾'],stairs:[8.8,'🪜'],hiit:[8,'⚡'],boxing:[7.8,'🥊'],skating:[7,'⛸️'],golf:[4.8,'⛳'],rowing:[7,'🚣'],aerobics:[6.5,'🤸'],pilates:[3,'🤸'],stretching:[2.3,'🧘'],carrom:[2,'🎯'],chess:[1.5,'♟️'],cleaning:[3.3,'🧹']};
Object.assign(ACT,{walk:[3.5,'🚶'],jog:[7,'🏃'],run:[9.8,'🏃'],swim:[6,'🏊'],cycle:[7.5,'🚴'],bike:[7.5,'🚴'],hike:[6,'🥾'],workout:[5,'🏋️'],lift:[5,'🏋️'],elliptical:[5,'🏃'],rope:[11.8,'🪢'],bowling:[3,'🎳'],'squash':[7.3,'🎾'],'martial arts':[7.8,'🥊'],karate:[7.8,'🥊'],gardening:[3.8,'🌱']});
const AK=Object.keys(ACT).sort((a,b)=>b.length-a.length);
let calOpen=false,calY=0,calMo=0,calDir=0;
const hasData=d=>(S.logs[d]&&S.logs[d].length)||(S.acts&&S.acts[d]&&S.acts[d].length)||S.weights[d];
function cal(fr){const first=new Date(calY,calMo,1),n=new Date(calY,calMo+1,0).getDate();let h='<i></i>'.repeat(first.getDay());
 for(let d=1;d<=n;d++){const k=iso(new Date(calY,calMo,d));h+=`<button class="cd${k===day?' sel':''}${k===todayS?' td':''}" data-d="${k}">${d}${hasData(k)?'<u></u>':''}</button>`}
 return `<div class="cal dpl${fr||''}"><div class="dph"><span>${fmtL(day)}</span><button type="button" class="pl cdt" data-today>Today</button></div><div class="row sp dpm"><button class="g" data-cm="-1" aria-label="Previous month">‹</button><span class="${calDir?'mv':''}" style="--hx:${calDir*30}px">${first.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</span><button class="g" data-cm="1" aria-label="Next month">›</button></div><div class="cw">${'SMTWTFS'.split('').map(x=>`<span>${x}</span>`).join('')}</div><div class="cg${calDir?' mv':''}" style="--hx:${calDir*30}px">${h}</div>${tab==='today'&&sub==='log'?goalPills(calY,calMo):''}<div class="calgb" aria-hidden="true"></div></div>${(calDir=0,'')}`}
/* ---- goal streak: a day counts when food was logged and calories stayed within the day's budget (goal + exercise) ---- */
function dayGoal(d){if(d>todayS)return'fu';if(!(S.logs[d]&&S.logs[d].length))return'';const T=targets(d);if(!T)return'';const t=totals(d);return t.cal<=T.cal+t.b?'ok':'ov'}
function goalStreak(){let d=todayS,n=0;if(dayGoal(d)!=='ok')d=shift(d,-1);while(dayGoal(d)==='ok'&&n<3650){n++;d=shift(d,-1)}return n}
function goalPills(y,m){if(!targets())return'';const nd=new Date(y,m+1,0).getDate(),cells=[];let ok=0,lg=0,best=0,run=0;
 for(let d=1;d<=nd;d++){const ds=iso(new Date(y,m,d,12)),g=dayGoal(ds);
  if(g==='ok'){ok++;run++;best=Math.max(best,run)}else if(g!=='fu')run=0;if(g==='ok'||g==='ov')lg++;
  cells.push(`<i class="g${g||'n'}${ds===todayS?' gt':''}" title="${fmt(ds)}"></i>`)}
 const cs=goalStreak(),ms=new Date(y,m,1).toLocaleDateString('en-US',{month:'long',year:'numeric'});
 return `<div class="gsv"><div class="gsh"><span>Under your calorie goal · ${ms}</span><b>${ok}<small> of ${lg} logged day${lg===1?'':'s'}</small></b></div><div class="gpr" aria-label="One box per day, filled means a day under goal"><span class="gpw" style="grid-template-columns:repeat(${nd},minmax(0,1fr))">${cells.join('')}</span></div><div class="hlg2 glg"><span><i class="gok"></i>Under goal</span><span><i class="gov"></i>Over</span><span><i></i>Not logged</span></div><div class="gsf"><span>🔥 ${cs}-day streak</span><span>Best this month · ${best}</span></div></div>`}
/* Put a freshly drawn strip exactly where the old one was, with no animation (a new strip starts at its left end), then
   move only if the open day is out of view, and only far enough to show it, so the marker never travels via the centre. */
function stripFit(old){const st=document.querySelector('header .strip');if(!st)return;
 const sel=st.querySelector('.dy.sel'),vw=st.clientWidth,max=Math.max(0,st.scrollWidth-vw),l=sel?sel.offsetLeft:0,w=sel?sel.offsetWidth:0;
 const clamp=x=>Math.max(0,Math.min(max,x)),base=old!=null?old:sel?clamp(l-(vw-w)/2):max;
 const to=!sel?base:l<base?clamp(l):l+w>base+vw?clamp(l+w-vw):base;
 st.style.scrollBehavior='auto';st.style.scrollSnapType='none';st.scrollLeft=base;
 requestAnimationFrame(()=>{st.scrollLeft=base;st.style.scrollSnapType='';
  if(to===base)return;if(st.scrollTo)st.scrollTo({left:to,behavior:AN?'smooth':'auto'});else st.scrollLeft=to})}
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtS=d=>+d.slice(8,10)+' '+MON[+d.slice(5,7)-1];
const fmt=d=>d.slice(8,10)+'-'+MON[+d.slice(5,7)-1]+'-'+d.slice(2,4);
/* The date strip is a native, momentum-scrolling row of days that ends on today at the right edge: no future days.
   It holds the last 90 days (more if the open day is older), shows seven at a time, and only a tap on a day changes
   the day, so scrolling never redraws anything. */
function strip(mini){const dn=Math.round((new Date(todayS+'T12:00:00')-new Date(day+'T12:00:00'))/864e5),back=Math.max(90,dn+6);let h='';
 for(let n=back;n>=0;n--){const d=shift(todayS,-n),dt=new Date(d+'T12:00:00');h+=`<button class="dy${d===day?' sel':''}${d===todayS?' td':''}" data-d="${d}"><span>${dt.toLocaleDateString('en-US',{weekday:'short'})}</span><b>${dt.getDate()}</b></button>`}
 let hi='';if(tab==='today'){const n=((S.profile&&S.profile.name)||(S.user&&S.user.name)||'').trim().split(/\s+/)[0]||'there';hi=`<div class="mhi${day!==todayS&&!mini?' wt':''}"><span class="mav">${esc(n[0].toUpperCase())}</span><div><b>Hi, ${esc(n)}</b><small>${new Date(day+'T12:00:00').toLocaleDateString('en-GB',{weekday:day!==todayS&&!mini?undefined:'long',day:'numeric',month:'short'})}</small></div></div>`}
 if(tab==='weight'||tab==='habits'||tab==='health')hi=`<div class="mttl">${tab==='weight'?'Weight':tab==='habits'?'Habits':'Health'}</div>`;
 return `${hi}<div class="stw"><button class="tb" id="ct">Today${calTab()?`<span class="ar${calOpen?' up':''}">▾</span>`:''}</button><div class="sw"><div class="strip">${h}</div></div></div>${mini||''}`}
const mcol=r=>r>1?'var(--g3)':r>=.8?'var(--g2)':'var(--g1)';
/* fiber is a minimum to reach (more is good), so it never turns red */
const fbRow=(v,m)=>{const w=Math.min(100,m?v/m*100:0);return `<div><div class="row sp mu"><span>🥦 Fiber</span><span><b style="color:var(--tx);font-weight:500">${r0(v)}</b>/${r0(m)}g</span></div><div class="bar"><i style="width:${w}%;background:var(--fbc);${bw('fb',w)}"></i></div></div>`};
/* compact macro column: name, bar, amount. cap=1 turns the amount red when over the target (not for fiber, where more is better) */
/* one short tip per macro, shown under it on the calorie card and in its ideas pop-up */
const MTIP=['Builds and repairs muscle','Your main source of energy','Carries vitamins A, D, E and K','Keeps digestion regular'];
function mq(l,v,m,c,i,cap){const r=m?v/m:0,w=Math.min(100,r*100);(NV.b=NV.b||[])[i]=w;return `<div class="mq" data-mq="${i}" role="button" aria-label="${l.replace(/^\S+ /,'')}: ideas to reach your goal"><div class="mql">${l}</div><div class="bar"><i style="width:${w}%;background:${c};--f:${(PV.b&&PV.b[i])||0}%"></i></div><div class="mqv"><b style="color:${cap&&r>1?'var(--g3)':'var(--tx)'}">${r0(v)}</b>/${r0(m)}g</div></div>`}
function mac(l,v,m,c,i){const r=m?v/m:0,w=Math.min(100,r*100);(NV.b=NV.b||[])[i]=w;return `<div><div class="row sp mu"><span>${l}</span><span><b style="color:${r>1?'var(--g3)':'var(--tx)'};font-weight:500">${r0(v)}</b>/${r0(m)}g</span></div><div class="bar"><i style="width:${w}%;background:${c};--f:${PV.b[i]||0}%"></i></div></div>`}
let ed=null;
const EDI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>',DOTI='<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>',RMI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
const SRI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',CMPI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4"/></svg>';
const ic=(a,x)=>`<button class="ic" data-${a[0]}="${x}" aria-label="Edit">${EDI}</button><button class="ic rm" data-${a[1]}="${x}" aria-label="Remove">${RMI}</button>`;
const fld=(l,id,v,t)=>`<label>${l}<input id="${id}" ${t?'type="number" inputmode="decimal" step="any"':''} value="${esc(v)}"></label>`;
const isEd=(k,x)=>ed&&ed.k===k&&ed.d===day&&ed.i===x;
const edBox=(b,hint)=>`${b}<div class="edh">${hint}</div><div class="edm" id="e_msg"></div><div class="row eac"><button type="button" class="g edd" id="e_d">${RMI}Delete</button><span style="flex:1"></span><button class="g" id="e_x" style="font-size:14px">Cancel</button><button id="e_s">Save</button></div>`;
const HF='Edit the food and amount together, then tap Save to recalculate calories and macros.',HA='Calories are recalculated from the activity and minutes.';