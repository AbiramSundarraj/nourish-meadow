const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S={profile:null,logs:{},weights:{}};
try{const r=localStorage.getItem('ct1');if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const persist=()=>{try{localStorage.setItem('ct1',JSON.stringify(S))}catch(e){console.error('Could not save Nourish data locally',e);const st=document.getElementById('st');if(st)st.textContent='Could not save locally. Free some device storage before closing the app.'}};
const save=()=>{S.updated=Date.now();persist();notify();clearTimeout(syncT);syncT=setTimeout(bkFlush,2500)};
let chOk=false;
const LK={on:localStorage.getItem('ct1lock')==='1',busy:false,hid:0,grace:0},LKMS=30000;
let AN=true;
function ensureNid(){const H=S.habits||[];let m=Math.max(0,...H.map(h=>h.nid||0));H.forEach(h=>{if(!h.nid)h.nid=++m})}
const hrem=h=>({n:h.rn===1?1:h.rn===2?2:0,t1:h.t1||'09:00',t2:h.t2||'20:00'});
const HQ={
water:["Hydrate now: one glass is a win.","Your body is mostly water. Top it up.","Sip, don't skip. Your water goal is waiting.","Small sips add up to a hydrated day.","Water first, then everything feels easier.","A full glass now, a clearer head later."],
move:["Lace up. Ten minutes beats none.","Your future self is built by today's movement.","Move a little now, feel it all day.","Every step counts. Start with one.","Strong body, strong streak. Let's go.","Don't think, just start moving."],
sleep:["Wind down now, tomorrow will thank you.","Good sleep is the best recovery plan.","Screens off, lights low. Sleep is a habit too.","Rest is part of progress.","An early night is a gift to tomorrow's you."],
learn:["Ten pages or ten minutes, just begin.","A little learning every day compounds fast.","Open the book. The rest follows.","Tiny daily practice beats occasional marathons.","Curiosity is a streak worth keeping."],
mind:["Pause. Breathe in, breathe out. Two minutes is enough.","A calm mind starts with one quiet minute.","Check in with yourself for a moment.","Stillness is a skill. Practise it today.","Breathe. You are doing better than you think."],
health:["A quick reminder to take care of yourself.","Small health habits protect your big plans.","Done in a minute, helps all day.","Consistency is what makes it work."],
eat:["Choose the meal your future self will thank.","One good plate sets the tone for the day.","Mindful bites, steady progress.","You decide what fuels you today.","Fresh, simple, good. Make the next meal count."],
gen:["Keep the streak alive, one tick at a time.","Small actions repeated daily change everything.","You showed up yesterday. Do it again today.","Progress beats perfection. Check it off.","Do it now, feel proud later.","Your streak is counting on you."]};
function hQuote(h){const n=(h.name||'').toLowerCase(),c=/water|drink|hydrat/.test(n)?'water':/walk|run|jog|gym|workout|exercis|yoga|step|cycl|swim|sport|stretch|train|cardio/.test(n)?'move':/sleep|bed|nap/.test(n)?'sleep':/read|study|learn|book|course|language|code|practi/.test(n)?'learn':/meditat|mindful|breath|journal|gratitude|pray/.test(n)?'mind':/vitamin|medic|pill|supplement|tablet/.test(n)?'health':/sugar|junk|diet|fruit|veg|salad|protein|cook|meal|eat|snack|fast/.test(n)?'eat':'gen',a=HQ[c];return a[Math.floor(Math.random()*a.length)]}
async function remSync(LN){const H=S.habits||[],list=[],now=Date.now();
 H.forEach(h=>{const r=hrem(h),em=hEmoji(h);for(let k=0;k<r.n;k++){const t=(k?r.t2:r.t1).split(':');
  for(let d=0;d<14;d++){const ds=shift(todayS,d);if(d===0&&hdone(h,ds))continue;if(ds<(h.start||'0000')||hlocked(h,ds)||!hsch(h,ds))continue;
   const at=new Date(ds+'T12:00:00');at.setHours(+t[0]||0,+t[1]||0,0,0);if(at.getTime()<=now+5000)continue;
   list.push({id:100000+h.nid*100+k*20+d,title:em+' '+h.name,body:hQuote(h),channelId:'habits',smallIcon:'ic_stat_cal',iconColor:'#7A6FD6',ongoing:true,autoCancel:true,schedule:{at,allowWhileIdle:true}})}}});
 const sig=JSON.stringify([todayS,H.map(h=>[h.id,h.name,h.rn,h.t1,h.t2,h.start,h.goal,hdays(h),hdone(h,todayS)?1:0])]);
 if(sig===localStorage.getItem('ct1rs2'))return;
 const old=JSON.parse(localStorage.getItem('ct1ri')||'[]');
 if(old.length)await LN.cancel({notifications:old.map(id=>({id}))});
 if(list.length)await LN.schedule({notifications:list});
 localStorage.setItem('ct1ri',JSON.stringify(list.map(x=>x.id)));localStorage.setItem('ct1rs2',sig)}
/* logging reminders, rescheduled every time the app opens or something is saved:
   7101 fires the morning after a whole day without opening the app (opening it pushes it forward again);
   7102 / 7103 nudge at 8 pm on a day with nothing logged (today, and tomorrow in case the app is not opened) */
const remOn=()=>{try{return localStorage.getItem('ct1rem')!=='0'}catch(e){return true}};
async function remindSync(LN){const on=remOn()&&!!S.profile,logged=d=>!!(S.logs[d]&&S.logs[d].length),sig=JSON.stringify([on,todayS,logged(todayS)]);
 if(sig===localStorage.getItem('ct1rsig'))return;
 await LN.cancel({notifications:[7101,7102,7103].map(id=>({id}))});const list=[],now=Date.now();
 const at=(d,h)=>{const t=new Date(d+'T12:00:00');t.setHours(h,0,0,0);return t},nb=(id,title,body,t)=>({id,title,body,channelId:'remind',smallIcon:'ic_stat_cal',iconColor:'#7A6FD6',autoCancel:true,schedule:{at:t,allowWhileIdle:true}});
 if(on){list.push(nb(7101,'👋 We missed you yesterday','You did not open Nourish yesterday. Take a minute to log today’s meals.',at(shift(todayS,2),10)));
  [[0,7102],[1,7103]].forEach(([k,id])=>{const d=shift(todayS,k),t=at(d,20);if(k===0&&logged(d)||t.getTime()<=now+60000)return;list.push(nb(id,'🍽️ Nothing logged today','You have not logged any food today. Add your meals to keep your goal streak going.',t))})}
 if(list.length)await LN.schedule({notifications:list});localStorage.setItem('ct1rsig',sig)}
/* Home-screen widget: the page owns the figures, the widget only paints them.
   Pushed on every save (notify runs there) and when the app opens. */
/* Two routes to the native side. The Capacitor plugin is registered before the
   WebView loads, so it is always reachable; the JavascriptInterface is a second
   chance in case the plugin is missing from an older build. */
function widgetPlugin(){const C=window.Capacitor;return(C&&C.Plugins&&C.Plugins.NourishWidget)||null}
async function widgetCall(method,legacy,...args){const P=widgetPlugin(),W=window.NourishWidget;
 if(P&&typeof P[method]==='function'){
  try{return await P[method](...args)}catch(e){console.warn('Nourish widget '+method+' failed via Capacitor',e);if(!W)throw e}}
 return W?legacy(W):null}
async function widgetPush(){if(!widgetPlugin()&&!window.NourishWidget)return;
 try{const T=targets(todayS),t=totals(todayS),
  o={d:todayS,cal:r0(t.cal),burn:r0(t.b),goal:T?r0(T.cal):0,n:(S.logs[todayS]||[]).length};
  await widgetCall('update',W=>W.update(JSON.stringify(o)),o)}catch(e){console.warn('Could not refresh the calorie widget',e)}}
const widgetStatus=()=>widgetCall('status',W=>({placed:W.count(),providers:W.providers?W.providers():-1,canPin:W.canPin()}));
const widgetPin=()=>widgetCall('pin',W=>({asked:W.canPin()&&W.pin()}));
let refreshWidgetSettings;
function widgetSettings(button,note){const manual='Long-press an empty spot on your home screen, choose Widgets, scroll to Nourish, then drag “Nourish calories” out.';
 let st=null,busy=false,pending=null,refreshId=0;
 const say=t=>{note.textContent=t};
 const refresh=async()=>{
  if(!button.isConnected||busy)return;
  const id=++refreshId;
  let status;
  try{status=await widgetStatus()}catch(e){
   console.warn('Could not check the calorie widget',e);
   if(button.isConnected&&id===refreshId){st=null;button.disabled=false;button.textContent='Retry';say('Could not check the calorie widget. Try again.')}
   return}
  if(!button.isConnected||id!==refreshId)return;
  st=status;
  const placed=st&&st.placed,missing=st&&st.providers===0;
  button.disabled=!st||missing;
  button.textContent=st&&!missing&&!st.canPin?'How to add':placed>0?'Add another':'Add';
  if(pending!==null&&placed>pending)pending=null;
  say(!st?(cap()?'This build of the app has no widget. Install the latest APK.':'The widget is part of the Android app.')
   :missing?'Android has not registered the calorie widget. Try updating or reinstalling Nourish.'
   :pending!==null?'Confirm the request in your launcher to add the widget.'
   :placed>0?(placed===1?'On your home screen':placed+' on your home screen')+' · tap it to open Nourish'
   :'Puts today’s calorie bar on your home screen')};
 button.disabled=true;
 button.onclick=async()=>{
  if(busy)return;
  if(!st){await refresh();return}
  if(!st.canPin){say(manual);return}
  busy=true;refreshId++;button.disabled=true;
  try{
   await widgetPush();
   const result=await widgetPin();
   if(!button.isConnected)return;
   pending=result&&result.asked?st.placed:null;
   if(pending!==null){
    say('Confirm the request in your launcher to add the widget.');
    setTimeout(refresh,2500);setTimeout(refresh,6000)
   }else say('The launcher did not accept the request. '+manual)
  }catch(e){console.warn('Could not request the calorie widget',e);pending=null;say('Could not request the widget. '+manual)}
  finally{busy=false;button.disabled=false}};
 refreshWidgetSettings=refresh;
 refresh()}
async function notify(){widgetPush();try{const C=window.Capacitor,LN=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins.LocalNotifications;if(!LN)return;
 let pm=await LN.checkPermissions();if(pm.display!=='granted')pm=await LN.requestPermissions();if(pm.display!=='granted')return;
 const NS=window.NourishStatus;
 if(!chOk){if(!NS)await LN.createChannel({id:'status2',name:'Daily status',description:'Pinned calorie and habit status',importance:2,visibility:1,vibration:false,lights:false});
  if(!localStorage.getItem('ct1ch2')){try{await LN.deleteChannel({id:'status'})}catch(e){}localStorage.setItem('ct1ch2','1')}
  await LN.createChannel({id:'habits',name:'Habit reminders',description:'Daily nudges for your habits',importance:4,visibility:1,vibration:true});
  await LN.createChannel({id:'remind',name:'Logging reminders',description:'A nudge when you have not opened the app or logged food',importance:4,visibility:1,vibration:true});chOk=true}
 try{await remindSync(LN)}catch(e){}
 if(NS){statusNative(NS,LN);await remSync(LN);return}
 const nots=[];
 if(S.profile){const T=targets(todayS),t=totals(todayS),left=T.cal+t.b-t.cal;
  nots.push({id:1,channelId:'status2',smallIcon:'ic_stat_cal',iconColor:'#7A6FD6',title:r0(Math.abs(left))+' kcal '+(left<0?'over':'left'),body:'Eaten '+r0(t.cal)+' · Burned '+r0(t.b)+' · P '+r0(t.p)+' C '+r0(t.c)+' F '+r0(t.f)+' Fi '+r0(t.fb)+' Su '+r0(t.su)+' g',ongoing:true,autoCancel:false})}
 ensureNid();const pins=(S.habits||[]).filter(h=>h.pin);
 pins.forEach(h=>{const st=hstat(h),v=hv(h,todayS),tg=h.target>1?h.target:1,done=hdone(h,todayS);
  nots.push({id:5000+h.nid,channelId:'status2',smallIcon:'ic_stat_cal',iconColor:'#7A6FD6',title:hEmoji(h)+' '+h.name+' · 🔥 '+st.n+'-day streak',body:(done?'✅ Done today':hsch(h,todayS)?'Today '+v+'/'+tg:'Not scheduled today')+' · '+(h.goal>0?st.tot+'/'+h.goal:st.tot)+' days'+(hinfo(h,st).end?' · ends '+fmt(hinfo(h,st).end):''),ongoing:true,autoCancel:false})});
 if(nots.length)await LN.schedule({notifications:nots});
 const keep=pins.map(h=>5000+h.nid),old=JSON.parse(localStorage.getItem('ct1pn')||'[]'),gone=old.filter(i=>!keep.includes(i));
 if(gone.length)await LN.cancel({notifications:gone.map(id=>({id}))});localStorage.setItem('ct1pn',JSON.stringify(keep));
 await remSync(LN)}catch(e){}}

/* one static foreground-service notification (no snooze button, no launcher dot): calories on top, pinned habits below */
async function statusNative(NS,LN){let title='',lines=[];
 if(S.profile){const T=targets(todayS),t=totals(todayS),left=T.cal+t.b-t.cal;title=r0(Math.abs(left))+' kcal '+(left<0?'over':'left');lines.push('Eaten '+r0(t.cal)+' · Burned '+r0(t.b)+' · P '+r0(t.p)+' C '+r0(t.c)+' F '+r0(t.f)+' Fi '+r0(t.fb)+' Su '+r0(t.su)+' g')}
 ensureNid();(S.habits||[]).filter(h=>h.pin).forEach(h=>{const st=hstat(h),v=hv(h,todayS),tg=h.target>1?h.target:1,done=hdone(h,todayS);lines.push(hEmoji(h)+' '+h.name+' · 🔥 '+st.n+'-day streak · '+(done?'✅ done today':v+'/'+tg+' today'))});
 try{if(title||lines.length)NS.show(title||'Nourish',lines.join('\n'));else NS.hide()}catch(e){}
 try{const old=JSON.parse(localStorage.getItem('ct1pn')||'[]');if(!localStorage.getItem('ct1fgs')||old.length){await LN.cancel({notifications:[1,...old].map(id=>({id}))});localStorage.setItem('ct1pn','[]');localStorage.setItem('ct1fgs','1')}}catch(e){}}
/* tapping a pinned notification must not make it vanish: post it again once the tap has been handled */
function notifListen(){const P=cap(),LN=P&&P.LocalNotifications;if(!LN||!LN.addListener)return;try{LN.addListener('localNotificationActionPerformed',()=>{[300,1500,4000].forEach(t=>setTimeout(notify,t))})}catch(e){}}
/* ---- theme: system / day / night ---- */
function themeMode(){try{const m=localStorage.getItem('ct1theme');return m==='light'||m==='dark'?m:'system'}catch(e){return'system'}}
function isDarkNow(){const m=themeMode();return m==='dark'||(m==='system'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)}
function applyTheme(barsOnly){const m=themeMode(),r=document.documentElement;if(m==='system')r.removeAttribute('data-theme');else r.setAttribute('data-theme',m);
 const dark=isDarkNow();
 const N=window.NourishTheme;if(!N)return;
 /* while the bottom menu is folded away (scrolling down), the system navigation bar takes the page colour */
 try{const bg=getComputedStyle(r).getPropertyValue('--bg').trim(),spl=!!document.querySelector('#sp:not(.out),#wl:not(.out)'),B=document.body,
   gone=!!B&&B.classList.contains('ibh')&&!B.classList.contains('kb');
  if(N.setBars&&/^#[0-9a-f]{6}$/i.test(bg)){const nv=spl||gone?bg:(dark?'#22202d':'#f2f1fc'),k=bg+nv+dark;if(!barsOnly||k!==applyTheme.k){applyTheme.k=k;N.setBars(bg,nv,dark)}}
  else if(N.setDark&&!barsOnly)N.setDark(dark)}catch(e){}}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(themeMode()==='system')applyTheme()})}catch(e){}
addEventListener('load',()=>applyTheme());
applyTheme();
/* ---- app lock (fingerprint / face / screen lock, whatever the phone has) ---- */
async function bioOK(){const P=cap(),B=P&&P.NativeBiometric;if(!B)return null;try{const r=await B.isAvailable({useFallback:true});return r&&r.isAvailable?B:false}catch(e){return false}}
async function authNow(why){LK.busy=true;try{const B=await bioOK();if(B===null)return'noplugin';if(B===false)return'none';
 try{await B.verifyIdentity({reason:why,title:'Nourish',subtitle:why,description:'Use your fingerprint, face or screen lock',useFallback:true,maxAttempts:5});return'ok'}catch(e){return'fail'}}finally{LK.busy=false;LK.hid=0}}
function lockUI(show,msg){const l=document.getElementById('lk');l.classList.toggle('show',show);if(msg)document.getElementById('lkt').textContent=msg}
async function unlock(){if(LK.busy)return;lockUI(true,'Unlocking…');const r=await authNow('Unlock Nourish');if(r==='fail')lockUI(true,'Locked. Tap Unlock to continue.');else lockUI(false)}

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
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmt=d=>d.slice(8,10)+'-'+MON[+d.slice(5,7)-1]+'-'+d.slice(2,4);
function strip(mini){const a=day<shift(todayS,-45)?day:shift(todayS,-45),z=day>shift(todayS,7)?day:shift(todayS,7);let h='';
 for(let d=a;d<=z;d=shift(d,1)){const dt=new Date(d+'T12:00:00');h+=`<button class="dy${d===day?' sel':''}${d===todayS?' td':''}" data-d="${d}"><span>${dt.toLocaleDateString('en-US',{weekday:'short'})}</span><b>${dt.getDate()}</b></button>`}
 return `<div class="stw"><button class="tb" id="ct">Today${calTab()?`<span class="ar${calOpen?' up':''}">▾</span>`:''}</button><div class="sw"><div class="strip">${h}</div></div></div>${mini||''}`}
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
 const f=c.querySelector('#e_n,#e_n0');if(f)setTimeout(()=>f.focus({preventScroll:true}),AN?220:0)}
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
 if(!AI||!AI.k){aiNotice('Saved locally. Turn on AI lookup in App settings to recalculate.');return}
 if(navigator.onLine===false){aiNotice('Saved locally. Recalculation will start when connected.');return}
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
  aiNotice(error?'Saved locally. AI recalculation failed ('+error+'); will retry.':left?'Saved locally. Recalculation pending.':'');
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
 const dsel=habitEmojiPicker(v)+`<label>Repeat on</label><div class="hwd" id="hwd">${WD.map((x,i)=>`<button type="button" class="${!D||D.includes(i)?'on':''}" data-wd="${i}" aria-label="${WDN[i]}">${x}</button>`).join('')}</div>`;
 return `<div class="card hc"><h2>${h?'Edit habit':'New habit'}</h2><div class="row" style="gap:8px;align-items:flex-end"><span class="hem" id="hem">${hEmoji(v.name)}</span><label style="flex:1">Habit<input id="hn" value="${esc(v.name)}"></label></div><div class="eg">${fld('Daily target (optional)','ht',v.target>1?v.target:'',1)}<label>Start date<input id="hdt" type="date" value="${v.start||todayS}"></label></div>${dsel}<div class="row sp hne"><div><b>No end date</b><div class="mu">Keep this habit going indefinitely</div></div><button type="button" class="tg${ne?' on':''}" id="hne" role="switch" aria-checked="${ne}" aria-label="No end date"><i></i></button></div><label id="hgw" class="${ne?'rdis':''}">Goal (scheduled days)<input id="hg" type="number" inputmode="decimal" step="any" value="${ne?30:esc(v.goal)}"></label><label>Reminders</label><div class="sxs rmn" id="hrns" role="radiogroup" aria-label="Reminders">${[[0,'🔕','No reminder'],[1,'🔔','Once a day'],[2,'⏰','Twice a day']].map(x=>`<button type="button" role="radio" aria-checked="${r.n===x[0]}" class="${r.n===x[0]?'on':''}" data-rn="${x[0]}"><span class="rne">${x[1]}</span><span>${x[2]}</span></button>`).join('')}</div><input type="hidden" id="hrn" value="${r.n}"><div class="eg"><label class="${r.n?'':'rdis'}" id="ht1w">First reminder<button type="button" class="tchip" data-tp="ht1" ${r.n?'':'disabled'}>${tchip(r.t1)}</button><input type="hidden" id="ht1" value="${r.t1}"></label><label id="ht2w" class="${r.n===2?'':'rdis'}">Second reminder<button type="button" class="tchip" data-tp="ht2" ${r.n===2?'':'disabled'}>${tchip(r.t2)}</button><input type="hidden" id="ht2" value="${r.t2}"></label></div><label>Note (optional)<textarea id="hnote" rows="3" maxlength="500" placeholder="Why this habit, rules, reminders…">${esc(v.note||'')}</textarea></label><div class="row" style="justify-content:flex-end;margin-top:10px;gap:8px"><button class="x" id="hx">Cancel</button><button class="sv" id="hs">${h?'Save':'Create'}</button></div></div>`}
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
function vHabits(){const H=S.habits||[];
 if(hd){const h0=H.find(x=>x.id===hd);if(h0)return vHabitDetail(h0);hd=null}
 const card=h=>{if(hf===h.id)return hform(h);
  const st0=h.start||'0000',v=hv(h,day),st=hstat(h),hi=hinfo(h,st),fin=hfin(h,st),pc=h.goal>0?Math.min(100,st.tot/h.goal*100):0,off=fin||day<st0||day>todayS||hlocked(h,day)||!hsch(h,day),
  eD=hdotEnd(h),sD0=shift(eD,-13),sD=h.start&&h.start>sD0?h.start:sD0,nd=eD<sD?0:Math.round((new Date(eD+'T12:00:00')-new Date(sD+'T12:00:00'))/864e5)+1,dots=Array.from({length:nd},(_,k)=>shift(sD,k)).map(d=>`<i class="hd${hdone(h,d)?' on':''}${!hsch(h,d)?' off':''}${d===day?' cur':''}"></i>`).join('');
  const ctl=h.target>1?`<div class="row" style="gap:6px"><button class="ic" data-hp="${h.id}:-1" style="font-size:18px" ${off?'disabled':''}>−</button><b>${v}/${h.target}</b><button class="ic" data-hp="${h.id}:1" style="font-size:18px" ${off?'disabled':''}>+</button></div>`:`<button class="ck${hdone(h,day)?' on':''}${tkId===h.id&&hdone(h,day)?' pk':''}" data-hc="${h.id}" aria-label="${hdone(h,day)?'Done':'Mark done'}" ${off?'disabled':''}>${CHK}</button>`;
  const ar=k=>hconf===h.id+':'+k?' arm':'';
  const l2=fin?`✅ Completed · ${st.tot} of ${h.goal} days done${hi.end?' · ended '+fmt(hi.end):''}`:`🔥 ${st.n}-day streak · ${h.goal>0?st.tot+'/'+h.goal+' days':st.tot+' day'+(st.tot===1?'':'s')+' done'}`;
  const l3=`${h.start?(h.start>todayS?'Starts ':'Since ')+fmt(h.start)+' · ':''}${fin?'':h.goal>0?(hi.rem<=0?'Goal reached 🎉':(hi.end&&todayS>hi.end?'Ended ':'Ends ')+fmt(hi.end))+' · ':'No end date · '}${hschTxt(h)}`;
  return `<div class="card hc${fin?' hfin':''}" data-hcard="${h.id}"><div class="row sp"><div><div class="row" style="gap:0"><span class="he">${hEmoji(h)}</span><b>${esc(h.name)}</b>${fin?'<span class="hbd">Completed</span>':''}</div><div class="mu">${l2}</div><div class="mu">${l3}</div></div>${ctl}</div>${h.goal>0?`<div class="bar" style="margin-top:10px"><i style="width:${pc}%;background:var(--ac);${bw('h'+h.id,pc)}"></i></div>`:''}<div class="row sp" style="margin-top:8px"><div class="hds">${dots}</div><div class="ib2"><button class="ic" data-he="${h.id}" aria-label="Edit">${EDI}</button><button class="ic pn${h.pin?' on':''}" data-hpin="${h.id}" aria-label="${h.pin?'Unpin':'Pin'} notification">${PNI}</button><button class="ic${ar('r')}" data-hr="${h.id}" aria-label="Reset progress">${RSI}</button><button class="ic rm${ar('d')}" data-hd="${h.id}" aria-label="Delete">${RMI}</button></div></div>${hconf&&hconf.indexOf(h.id+':')===0?`<div class="mu cfm" style="color:var(--rd);text-align:right;margin-top:4px">Tap again to ${hconf.slice(-1)==='r'?'reset progress':'delete'}</div>`:''}</div>`};
 /* only habits scheduled on the selected day; finished ones stay (greyed) on their scheduled days */
 const vis=H.filter(h=>hf===h.id||hsch(h,day)),act=vis.filter(h=>hf===h.id||!hfin(h)),done=vis.filter(h=>hf!==h.id&&hfin(h));
 const sh=(t,n)=>`<div class="hsec"><span>${t}</span><span>${n}</span></div>`;
 const tail=hf==='new'?hform(null):'';
 if(!H.length)return `<div class="mu emp" style="padding:14px 0">Create a habit, pick the days it repeats on and a goal in days (or no end date), then tick it off.</div>${tail}`;
 return `${sh('In progress',act.length)}${act.map(card).join('')||`<div class="mu hemp">${vis.length?'Everything scheduled today is finished.':'No habits scheduled for '+(day===todayS?'today':fmtL(day))+'.'}</div>`}${done.length?sh('Completed',done.length)+done.map(card).join(''):''}${tail}`}
/* ---- Health: a daily yes/no check-in (constipation, bloating, sleep...) and the patterns over the last 30 days ----
   S.health = {items:[{id,name,e,bad}], log:{'YYYY-MM-DD':{id:1|0}}}. bad=1: "yes" is a bad day (red), bad=0: "yes" is a good day (green) */
const HDEF=[['constip','Constipation','🚽',1],['bloat','Bloating','🎈',1],['acid','Acidity or heartburn','🔥',1],['head','Headache','🤕',1],['sleep','Slept well','😴',0],['energy','Felt energetic','⚡',0],['water','Drank enough water','💧',0]];
function hlth(){if(!S.health||!Array.isArray(S.health.items))S.health={items:HDEF.map(x=>({id:x[0],name:x[1],e:x[2],bad:x[3]})),log:(S.health&&S.health.log)||{}};S.health.log=S.health.log||{};return S.health}
let hEdit=false,hNewBad=1,hkRT=0;
const hAns=(d,id)=>{const r=(hlth().log[d]||{})[id];return r===1||r===0?r:null};
function vHealth(){const H=hlth(),it=H.items,fut=day>todayS,ans=it.filter(x=>hAns(day,x.id)!=null).length;
 const row=x=>{const a=hAns(day,x.id);return `<div class="hkr${a!=null?' ans':''}"><span class="hke">${x.e||'•'}</span><span class="hkn">${esc(x.name)}</span><span class="hyn${x.bad?' bad':' good'}" data-i="${a===1?0:a===0?1:-1}"><i class="hsl"></i><button type="button" class="${a===1?'on y':''}" data-hk="${x.id}:1" ${fut?'disabled':''}>Yes</button><button type="button" class="${a===0?'on n':''}" data-hk="${x.id}:0" ${fut?'disabled':''}>No</button></span><button type="button" class="ic hkm" data-hkm="${x.id}" aria-label="Options for ${esc(x.name)}">${DOTI}</button></div>`};
 const add=hEdit?`<div class="hka"><input id="hkin" maxlength="40" placeholder="Add something to track, e.g. Back pain"><div class="row sp" style="margin-top:8px"><span class="hyn tgl" data-i="${hNewBad?0:1}"><i class="hsl"></i><button type="button" class="${hNewBad?'on y':''}" data-hkb="1">Yes = bad day</button><button type="button" class="${hNewBad?'':'on y'}" data-hkb="0">Yes = good day</button></span><button class="sv" id="hkadd">Add</button></div></div>`:'';
 const N=30,days=Array.from({length:N},(_,k)=>shift(day>todayS?todayS:day,k-N+1));
 const pat=it.map(x=>{let y=0,n=0;const cells=days.map(d=>{const a=hAns(d,x.id);if(a===1)y++;else if(a===0)n++;return `<i class="${a===1?(x.bad?'pb':'pg'):a===0?'pn':''}${d===day?' pc':''}"></i>`}).join('');
  return `<div class="hkr-wrap">${row(x)}<div class="hpr"><div class="hpt"><div class="mu">${y+n?`Yes on <b>${y}</b> of ${y+n} days`:'No answers yet'}</div><div class="hpv"></div></div><div class="hpc" data-hp0="${x.id}">${cells}</div></div></div>`}).join('');
 return `<div class="card hkc"><div class="hh"><h2>Check-in & patterns</h2><button class="pl" id="hked">${hEdit?'Done':'+ Add'}</button></div><div class="mu hks">${fmtL(day)} · ${ans} of ${it.length} answered</div>${fut?'<div class="mu">You can check in once the day has started.</div>':''}<div class="mu" style="font-size:11.5px;margin-bottom:8px">30-day patterns · touch the squares to see a day.</div><div class="hlg2"><span><i class="pb"></i>Yes (bad)</span><span><i class="pg"></i>Yes (good)</span><span><i class="pn"></i>No</span><span><i></i>Not answered</span></div>${pat||'<div class="mu">Nothing to track yet. Tap + Add to add an item.</div>'}${add}</div>`}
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
  out+=`<div class="mlh${odd?' mlu':''}"><span class="mlt">${me?`<span class="mle0">${me}</span>`:''}${cards[k].m}${odd?'<span class="unh" title="Eating in the small hours tends to disturb sleep and digestion">unhealthy hours</span>':''}</span></div>`+cards.slice(k,j).map(c=>c.h).join('')+`<div class="mlf"><span>${cards[k].m} total</span><span><b>${r0(sum)}</b> kcal</span></div>`;k=j}
 return out}
const GT0=Date.now();let GMSG=null;
const GP={morning:['Good morning, {n}','Rise and shine, {n}','Ready for a great day, {n}?','Log your breakfast, {n}'],afternoon:['Good afternoon, {n}','Had your lunch, {n}?','Stay hydrated, {n}','Keep going strong, {n}'],evening:['Good evening, {n}','Dinner time, {n}?','How was your day, {n}?','Log your dinner, {n}'],late:['Good evening, {n}','Wind down well, {n}','Done for the day, {n}?'],night:['Good night, {n}','Rest well, {n}','Get some rest, {n}']};
function greetKey(h){return h>=5&&h<12?'morning':h>=12&&h<17?'afternoon':h>=17&&h<21?'evening':h>=21&&h<23?'late':'night'}
function greetMsg(){if(!GMSG){const g=GP[greetKey(new Date().getHours())];GMSG=g[Math.floor(Math.random()*g.length)]}const n=((S.profile&&S.profile.name)||'').trim().split(/\s+/)[0];return n?GMSG.replace('{n}','<b>'+esc(n)+'</b>'):GMSG.replace(/,? ?\{n\}/,'')}
function greetOn(){return false}
setTimeout(()=>{document.querySelectorAll('.hgt.gon').forEach(e=>{e.classList.remove('gon');const g=e.querySelector('.grt');if(g)g.remove()})},Math.max(0,3800-(Date.now()-GT0)));
function weightAvg(d,offset=0){if(d>todayS)return 0;const v=Array.from({length:5},(_,i)=>S.weights[shift(d,-i-offset)]).filter(w=>Number.isFinite(w)&&w>0);return v.length?v.reduce((a,b)=>a+b,0)/v.length:0}
const weightText=w=>Number(w).toFixed(2);
function vToday(){const T=targets(day);if(!T)return'';const t=totals(),budget=T.cal+t.b,left=budget-t.cal,p=S.profile;
 const goal={lose:'Weight loss',maintain:'Maintain',gain:'Weight gain'}[p.goal];
 const C=2*Math.PI*54,pc=Math.min(1,t.cal/budget),col=left<0?'var(--rd)':'var(--ac)';NV.r=C*(1-pc);const a5=weightAvg(day),p5=weightAvg(day,5);
 const fi=foodCards();
 const ai=((S.acts&&S.acts[day])||[]).map((a,x)=>cardH('a',a,x,`<div class="eb"><div class="en">${esc(a.name)}</div><div class="chs"><span class="chp"><b>${a.min}</b> min</span>${a.lvl?`<span class="chp">${a.lvl}</span>`:''}${a.assumed?'<span class="chp">assumed</span>':''}${tmC(a.ts)}</div></div><div class="kv"><b class="kc">−${r0(a.cal)}</b><span class="mu">kcal</span></div>`)).join('');
 const mm=[['🍗',t.p,T.pr,'var(--pr)'],['🍚',t.c,T.carb,'var(--cb)'],['🥑',t.f,T.fat,'var(--ft)'],['🥦',t.fb,T.fb,'var(--fbc)'],['🍬',t.su,T.su,'var(--sgc)']].map((x,i)=>{const w=Math.min(100,x[2]?x[1]/x[2]*100:0);return `<div><div class="mu">${x[0]} ${r0(x[1])}/${r0(x[2])}</div><div class="bar"><i style="width:${w}%;background:${x[3]};${bw('m'+i,w)}"></i></div></div>`}).join('');
 const mini=`<div class="mini"><div class="row sp"><b style="color:${col}">${r0(Math.abs(left))} kcal ${left<0?'over':'left'}</b><span class="mu">${r0(t.cal)} / ${r0(budget)}</span></div><div class="bar"><i style="width:${pc*100}%;background:${col};${bw('mk',pc*100)}"></i></div><div class="tri mm">${mm}</div></div>`;MINI=mini;{const C2=2*Math.PI*18;DOCK=`<div class="dkc" role="button" aria-label="Back to top"><div class="dkr"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--rt)" stroke-width="4"/><circle cx="22" cy="22" r="18" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C2}" stroke-dashoffset="${C2*(1-pc)}"/></svg></div><div class="dkb"><div class="row sp"><b style="color:${col}">${r0(Math.abs(left))} kcal ${left<0?'over':'left'}</b><span class="mu">${r0(t.cal)} / ${r0(budget)}</span></div><div class="tri mm">${mm}</div></div></div>`}
 return `${subTabs()}
<div class="gsk" id="gsk"><div class="card gcd">
 <div class="gtop"><div class="gti">
 <div class="wtop"><div class="hh" style="margin-bottom:12px"><h2 class="hgt${greetOn()?' gon':''}" style="--gd:${-(Date.now()-GT0)}ms">${greetOn()?'<span class="grt">'+greetMsg()+'</span>':''}<span class="wtx">${weightText(S.weights[day]||0)} kg · BMI ${r1(bmi())}<i class="dot" style="background:${bmiCat(bmi())[1]}"></i></span></h2><div class="wact"><button type="button" class="fsb" id="fso" aria-label="Search foods" title="Search or compare foods">${SRI}<span>Search</span></button><button type="button" class="fsb" id="planopen" aria-label="Plan foods">${EDI}<span>Plan</span></button><button class="pl" id="wpl">${wopen?'Cancel':'+ Weight'}</button></div></div><div class="wrw${wopen?' open':''}"><div class="wri"><div class="row" style="gap:8px;padding-bottom:12px"><input id="wq" type="number" inputmode="decimal" step="0.01" placeholder="Weight in kg" style="flex:1"><button class="sv" id="wqs">Save</button></div></div></div></div>
 <div class="hero2"><div class="ring"><svg viewBox="0 0 128 128"><circle cx="64" cy="64" r="54" fill="none" stroke="var(--ln)" stroke-width="9"/><circle class="rg" cx="64" cy="64" r="54" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pc)}" style="--c:${C};--f:${PV.r==null?C:PV.r}"/></svg><div><span class="big" style="color:${left<0?'var(--rd)':'var(--tx)'}">${r0(Math.abs(left))}</span><span class="mu">kcal ${left<0?'over':'left'}</span></div></div>
 <div class="hsum"><div><span class="mu">Daily goal</span><b>${r0(T.cal)}</b> kcal</div><div><span class="mu">Eaten</span><b>${r0(t.cal)}</b><span class="mu sep">·</span><span class="mu">Burned</span><b>${r0(t.b)}</b></div><div><span class="mu">5-day avg</span><b>${weightText(a5)} kg</b>${a5&&p5?`<span class="mu"> ${a5-p5>0?'+':''}${weightText(a5-p5)}</span>`:''}</div></div></div></div></div>
 <div class="gcl"><div class="gci"><b style="color:${col}">${r0(Math.abs(left))} kcal ${left<0?'over':'left'}</b><span class="mu">${r0(t.cal)} / ${r0(budget)} kcal</span></div></div>
 <div class="mq4">${mq('🍗 Protein',t.p,T.pr,'var(--pr)',0,1)}${mq('🍚 Carbs',t.c,T.carb,'var(--cb)',1,1)}${mq('🥑 Fat',t.f,T.fat,'var(--ft)',2,1)}${mq('🥦 Fiber',t.fb,T.fb,'var(--fbc)',3,0)}${mq('🍬 Sugar',t.su,T.su,'var(--sgc)',4,1)}</div></div></div><div id="gsn"></div>
 ${vDayPlan()}${fi||ai?`<div class="ents">${fi}${ai&&fi.includes('class="mlh"')?`<div class="mlh"><span>Exercise</span></div>`:''}${ai}</div><div class="swh">Double-tap an entry to edit or delete · swipe to change day</div>`:''}${aiFoot()}`}
function aiFoot(){return `<div class="mu" id="rcmsg" role="status" style="font-size:12px">${esc(aiMessage)}</div>${AI&&AI.k?'':'<button class="aih" data-goai>Turn on AI lookup in App settings to recalculate ›</button>'}`}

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
const FOOD_CAL_RULES='FOODS ONLY: For each food, use the upper end of a realistic calorie range for the exact entered portion, preparation, brand and market. Add calories_max to each food in the JSON: the upper-end kcal for that same portion (per 100 g when asked for per-100-g nutrition). Give protein, carbs, fat, fiber and sugar (always total sugars: natural plus added, never added sugar alone) for that upper-end recipe, so the macros agree with calories_max. Account for plausible oil, sugar and sauces without inventing extra ingredients, extra servings or an extreme recipe. If a reliable product label or a single known value applies, calories_max equals that value; do not inflate it. Apply this rule to every food, including independent reviews, never to exercise, minutes, MET or calories burned.\n';
/* Version of the food nutrition rules (2: upper-end calories, 3: adds sugar); food values from an older version are reanalyzed automatically. */
const CALV=3;
const KVP='You are an accurate Indian nutrition database. For each food name in the JSON list give values per 100 g of the dish as normally cooked (IFCT 2017 / USDA, include the usual oil, ghee, sugar or gravy), protein, carbs, fat, dietary fiber and total sugars (natural plus added) in grams, calories = 4 x protein + 4 x carbs + 9 x fat, and serving_g = grams of ONE typical piece or serving. Understand Indian and regional spellings. If an item is not a real food give calories 0. Reply with ONLY JSON: {"foods":[{"name":"<the input name exactly>","calories":0,"protein":0,"carbs":0,"fat":0,"fiber":0,"sugar":0,"serving_g":0}]}\n\nFoods: ';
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
  save();if(n&&!ed&&!edBusy)render();if(n)setTimeout(kbVerify,0)}catch(e){save();console.warn('Saved food verification failed',e);aiNotice('Saved locally. Food verification failed ('+String(e.message||e)+'); reconnect or recalculate to retry.')}
 kvB=0}
/* ---- first-launch setup ---- */
const PKA=[[1.2,'🪑','Sedentary','Desk job, little exercise'],[1.375,'🚶','Light','1–3 workouts a week'],[1.55,'🏃','Moderate','3–5 workouts a week'],[1.725,'🔥','Very active','6–7 workouts a week']],PKG=[['lose','📉','Lose','Burn fat'],['maintain','⚖️','Maintain','Hold steady'],['gain','📈','Gain','Build up']],PKP=[[.25,'🐢','Gentle','0.25 kg','275 kcal/day'],[.5,'🚶','Steady','0.5 kg','550 kcal/day'],[.75,'🐇','Fast','0.75 kg','825 kcal/day']];
const OBLOGO='<svg viewBox="0 0 1024 1024" aria-hidden="true"><defs><linearGradient id="nlg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b5cf6"/><stop offset=".55" stop-color="#8b79ff"/><stop offset="1" stop-color="#bf98ff"/></linearGradient><radialGradient id="nlh" cx=".25" cy=".12" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></radialGradient><linearGradient id="nll" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#22c7a6"/><stop offset="1" stop-color="#a6f7d2"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#nlg)"/><rect width="1024" height="1024" fill="url(#nlh)"/><g transform="translate(-64 67)"><path transform="translate(-16 0)" d="M300 744V352L660 744V352" fill="none" stroke="#fff" stroke-width="100" stroke-linecap="round" stroke-linejoin="round"/><path d="M676 318C660 178 760 96 902 104C908 246 816 334 676 318Z" fill="url(#nll)"/><path d="M694 300C758 236 820 182 880 128" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="16" stroke-linecap="round"/></g></svg>';
let OB=null;
const WELART={log:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#ece9fb"/><circle cx="244" cy="46" r="46" fill="#d9d2f7"/><circle cx="58" cy="38" r="7" fill="#b3a6ee"/><circle cx="88" cy="26" r="4" fill="#1fa99a"/><circle cx="286" cy="130" r="5" fill="#e3a248"/><rect x="34" y="64" width="196" height="40" rx="20" fill="#fff"/><rect x="50" y="80" width="84" height="8" rx="4" fill="#cfc8f0"/><circle cx="208" cy="84" r="13" fill="#7a6fd6"/><path d="M208 78.5v11M202.5 84h11" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><rect x="34" y="120" width="128" height="9" rx="4.5" fill="#d9d2f7"/><rect x="34" y="139" width="80" height="9" rx="4.5" fill="#e6e1fa"/></svg>`,trend:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#e2f4f0"/><circle cx="78" cy="42" r="34" fill="#c6eae3"/><circle cx="268" cy="38" r="6" fill="#7a6fd6"/><rect x="40" y="90" width="34" height="58" rx="9" fill="#9adfd3"/><rect x="90" y="56" width="34" height="92" rx="9" fill="#9adfd3"/><rect x="140" y="78" width="34" height="70" rx="9" fill="#1fa99a"/><rect x="190" y="32" width="34" height="116" rx="9" fill="#1fa99a"/><rect x="240" y="62" width="34" height="86" rx="9" fill="#9adfd3"/><rect x="34" y="150" width="252" height="6" rx="3" fill="#c6eae3"/></svg>`,habit:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#fdf0da"/><circle cx="258" cy="128" r="42" fill="#f8e1b6"/><rect x="36" y="44" width="22" height="22" rx="7" fill="#f2e0c3"/><rect x="64" y="44" width="22" height="22" rx="7" fill="#e3a248"/><rect x="92" y="44" width="22" height="22" rx="7" fill="#e3a248"/><rect x="120" y="44" width="22" height="22" rx="7" fill="#f2e0c3"/><rect x="148" y="44" width="22" height="22" rx="7" fill="#e3a248"/><rect x="36" y="72" width="22" height="22" rx="7" fill="#e3a248"/><rect x="64" y="72" width="22" height="22" rx="7" fill="#e3a248"/><rect x="92" y="72" width="22" height="22" rx="7" fill="#f2e0c3"/><rect x="120" y="72" width="22" height="22" rx="7" fill="#e3a248"/><rect x="148" y="72" width="22" height="22" rx="7" fill="#e3a248"/><rect x="36" y="100" width="22" height="22" rx="7" fill="#e3a248"/><rect x="64" y="100" width="22" height="22" rx="7" fill="#f2e0c3"/><rect x="92" y="100" width="22" height="22" rx="7" fill="#e3a248"/><rect x="120" y="100" width="22" height="22" rx="7" fill="#e3a248"/><rect x="148" y="100" width="22" height="22" rx="7" fill="#f2e0c3"/><circle cx="246" cy="52" r="28" fill="#e3a248"/><path d="M234 52.5l8.5 8.5L259 44" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,weight:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#fdeae6"/><circle cx="66" cy="44" r="30" fill="#f8d3cb"/><circle cx="276" cy="140" r="5" fill="#1fa99a"/><polygon points="36,146 36,120 80,104 124,112 168,86 212,92 256,66 288,56 288,146" fill="#f8d8d1"/><polyline points="36,120 80,104 124,112 168,86 212,92 256,66 288,56" fill="none" stroke="#e57c6c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="36" cy="120" r="4.5" fill="#e57c6c"/><circle cx="80" cy="104" r="4.5" fill="#e57c6c"/><circle cx="124" cy="112" r="4.5" fill="#e57c6c"/><circle cx="168" cy="86" r="4.5" fill="#e57c6c"/><circle cx="212" cy="92" r="4.5" fill="#e57c6c"/><circle cx="256" cy="66" r="4.5" fill="#e57c6c"/><circle cx="288" cy="56" r="4.5" fill="#e57c6c"/><rect x="34" y="152" width="254" height="6" rx="3" fill="#f3cfc8"/></svg>`,cloud:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#e2f4f0"/><circle cx="252" cy="48" r="38" fill="#c6eae3"/><path d="M104 118h114a26 26 0 0 0 2-51.8 38 38 0 0 0-72-8.6A28 28 0 0 0 104 118Z" fill="#fff"/><path d="M160 92v48M144 124l16 16 16-16" stroke="#1fa99a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="34" y="152" width="254" height="6" rx="3" fill="#c6eae3"/></svg>`};
const WELS=[['log','Just type what you ate','“2 idli and a coffee” — Nourish works out the numbers.'],['trend','See where the day went','Calories, protein, carbs, fat, fiber and sugar at a glance.'],['habit','Habits that stick','A quiet nudge, and a streak you can actually see.'],['weight','Your weight, week by week','A gentle line instead of a daily verdict.']];
const WELT=[['🍽️','Food journal','Grouped by meal'],['📈','Trends','30 days at a glance'],['✅','Habits','Build the routine'],['🫀','Health check-in','Spot your patterns']];
let welT=0;
/* Sex: two tap targets instead of a dropdown. The value lives in a hidden input with the old id, so saving works as before */
const SXI={m:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="14" r="5.5"/><path d="M14 10l6-6M15 4h5v5"/></svg>',f:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V21M9 18h6"/></svg>'};
const sexSel=(id,v)=>{v=v==='f'?'f':'m';return `<div class="sxs" role="radiogroup" aria-label="Sex">${[['m','Male'],['f','Female']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${v===k}" class="${v===k?'on':''}" data-sx="${id}" data-v="${k}">${SXI[k]}<span>${t}</span></button>`).join('')}</div><input type="hidden" id="${id}" value="${v}">`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sx]');if(!b)return;const h=document.getElementById(b.dataset.sx);if(!h)return;h.value=b.dataset.v;
 b.parentNode.querySelectorAll('[data-sx]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});h.dispatchEvent(new Event('change',{bubbles:true}))});
function obSync(){let ob=document.getElementById('ob');
 if(S.profile&&!cloudChoice){if(document.body.classList.contains('onb')){document.body.classList.remove('onb');if(ob)ob.remove();OB=null;tab='today';sec=null;PD=null;sub='log';scrollTo({top:0,behavior:'instant'});render(true)}return}
 document.body.classList.add('onb');
 if(!ob){ob=document.createElement('div');ob.id='ob';document.body.appendChild(ob)}
 if(!OB){OB={s:S.user&&GS&&GS.ready?0:-1,d:{name:'',sex:'m',a:'',h:'',w:'',tw:'',act:1.375,goal:'lose',pace:.5}};obRender()}
 else if(cloudChoice||OB.s===-1)obRender();
 const sy=ob.querySelector('#obsy');if(sy)sy.textContent=syncMsg||''}
/* welcome carousel: dots follow the swipe, and it advances on its own until touched */
function welBind(ob){const tr=ob.querySelector('#wels');if(!tr)return;
 const dots=[...ob.querySelectorAll('.wdt')],n=dots.length;let cur=0;
 const at=()=>tr.clientWidth?Math.round(tr.scrollLeft/tr.clientWidth):0;
 const paint=()=>{const i=Math.max(0,Math.min(n-1,at()));if(i===cur)return;cur=i;dots.forEach((x,j)=>x.classList.toggle('on',j===i))};
 const go=(i,sm)=>tr.scrollTo({left:i*tr.clientWidth,behavior:sm?'smooth':'auto'});
 tr.onscroll=paint;
 dots.forEach((x,j)=>x.onclick=()=>{clearInterval(welT);welT=0;go(j,AN)});
 if(!AN||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 welT=setInterval(()=>{if(!tr.isConnected){clearInterval(welT);welT=0;return}go((at()+1)%n,true)},4800);
 tr.addEventListener('pointerdown',()=>{clearInterval(welT);welT=0},{once:true})}
function obRender(){const ob=document.getElementById('ob');if(!ob||!OB)return;const d=OB.d,s=OB.s;
 clearInterval(welT);welT=0;
 if(cloudChoice||s===-1){
  const head='<div class="welh"><div><h1>Hey there</h1><p>Welcome to Nourish</p></div><span class="wela">'+OBLOGO+'</span></div>';
  const card=(a,t,su)=>'<div class="welt"><div class="weli">'+WELART[a]+'</div><b>'+t+'</b><span>'+su+'</span></div>';
  const body=cloudChoice
   ?head+'<div class="welc">'+card('cloud','Restore your Nourish backup?','Bring back your profile, food logs, weight, habits and plans from '+esc(S.user.email)+'. This replaces the data on this device.')+'</div>'
   :head+'<div class="welc"><div class="wels" id="wels">'+WELS.map(x=>card(x[0],x[1],x[2])).join('')+'</div></div>'
     +'<div class="weld">'+WELS.map((x,i)=>'<button type="button" class="wdt'+(i?'':' on')+'" data-wd="'+i+'" aria-label="Slide '+(i+1)+'"></button>').join('')+'</div>';
  const foot=cloudChoice?'':'<p class="welm">No account? <b>Your data stays on this device.</b></p>'
   +'<div class="welx">What Nourish does</div><div class="welg">'
   +WELT.map(x=>'<div class="welb"><span>'+x[0]+'</span><div><b>'+x[1]+'</b><small>'+x[2]+'</small></div></div>').join('')+'</div>';
  ob.innerHTML='<div class="obw wel">'+body
   +'<button type="button" class="gbtn" id="obg"><svg class="glg" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>'+(cloudChoice?'Restore backup':S.user?'Check for backup':'Sign in with Google')+'</span></button>'
   +'<button type="button" class="wlk" id="obskip">'+(cloudChoice?'Not now (keep backup unchanged)':'Continue offline')+'</button>'
   +'<div class="mu" id="obsy" role="status">'+esc(syncMsg)+'</div>'+foot+'</div>';
  ob.querySelector('#obg').disabled=cloudBusy;
  ob.querySelector('#obskip').disabled=cloudBusy;
  ob.querySelector('#obg').onclick=async()=>{if(cloudChoice){restoreData(cloudChoice);cloudChoice=null;syncReady();render(true);notify();resumeAI()}else if(S.user)await gConnect();else await gSignIn()};
  ob.querySelector('#obskip').onclick=async()=>{if(S.user)await gSignOut();if(OB){OB.s=0;obRender()}};
  welBind(ob);
  return}
 const dots='<div class="obd">'+[0,1,2].map(i=>'<i class="'+(i<=s?'on':'')+'"></i>').join('')+'</div>';let body='';
 if(s===0)body='<h1>Welcome to Nourish</h1><div class="mu">Let\u2019s set up your daily calorie target. It takes less than a minute.</div><label>What should we call you?</label><input id="obN" maxlength="30" autocomplete="given-name" placeholder="Your first name" value="'+esc(d.name)+'"><div class="mu" id="obsy" style="font-size:12px;margin-top:6px">'+esc(syncMsg)+'</div>';
 else if(s===1)body='<h1>About you</h1><div class="mu">Used only to work out your daily calories.</div><div class="grid"><div><label>Sex</label>'+sexSel('obS',d.sex)+'</div><div><label>Age</label><input id="obA" type="number" inputmode="numeric" value="'+esc(d.a)+'"></div><div><label>Height (cm)</label><input id="obH" type="number" inputmode="decimal" value="'+esc(d.h)+'"></div><div><label>Weight (kg)</label><input id="obW" type="number" inputmode="decimal" step="0.1" value="'+esc(d.w)+'"></div><div><label>Target weight (kg)</label><input id="obT" type="number" inputmode="decimal" step="0.1" value="'+esc(d.tw)+'"></div></div>';
 else body='<h1>Your goal</h1><div class="mu">You can change all of this later in Settings › Profile.</div><label>Activity level</label>'+pk('act',PKA,d.act)+'<label>Goal</label>'+pk('goal',PKG,d.goal,1)+'<label>Pace · kg per week</label>'+pk('pace',PKP,d.pace,1,d.goal==='maintain');
 ob.innerHTML='<div class="obw"><div class="obl">'+OBLOGO+'<span>Nourish</span></div>'+dots+'<div class="obs">'+body+'</div><div class="obe" id="obE"></div><div class="obf">'+(s>0?'<button type="button" class="x" id="obB">Back</button>':'<span></span>')+'<button type="button" id="obX">'+(s===2?'Start tracking':'Continue')+'</button></div></div>';
 const $=id=>ob.querySelector('#'+id),err=t=>{$('obE').textContent=t};
 ob.oninput=e=>{const m={obN:'name',obA:'a',obH:'h',obW:'w',obT:'tw'}[e.target.id];if(m){d[m]=e.target.value;err('')}};
 ob.onchange=e=>{if(e.target.id==='obS')d.sex=e.target.value};
 if($('obg'))$('obg').onclick=()=>{gSignIn()};
 if($('obB'))$('obB').onclick=()=>{OB.s--;obRender();ob.scrollTop=0};
 ob.querySelectorAll('[data-po]').forEach(b=>b.onclick=()=>b.closest('.pkw').classList.toggle('open'));
 ob.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.pk.split(':');d[k]=k==='goal'?v:+v;b.parentNode.querySelectorAll('.op').forEach(x=>x.classList.toggle('on',x===b));const w=b.closest('.pkw');w.querySelector('.ps').innerHTML=b.querySelector('.oe').outerHTML+b.querySelector('.ot').outerHTML;w.classList.remove('open');
  if(k==='goal'){const pg=ob.querySelector('[data-pg="pace"]');if(pg)pg.classList.toggle('dim',v==='maintain')}});
 $('obX').onclick=()=>{
  if(s===0&&!d.name.trim()){err('Please enter your name');$('obN').focus();return}
  if(s===1){const a=+d.a,h=+d.h,w=+d.w,t=+d.tw||0;
   if(!(a>=10&&a<=100))return err('Enter your age (10 to 100)');if(!(h>=100&&h<=250))return err('Enter your height in cm (100 to 250)');if(!(w>=20&&w<=400))return err('Enter your weight in kg');if(t&&!(t>=20&&t<=400))return err('Target weight looks off. Leave it empty to skip.')}
  if(s<2){OB.s++;obRender();ob.scrollTop=0;return}
  const p={name:d.name.trim().slice(0,30),sex:d.sex,a:+d.a,h:+d.h,w:+d.w,tw:+d.tw||0,act:d.act,goal:d.goal,pace:d.pace};
  S.profile=p;if(!Object.keys(S.weights).length)S.weights[todayS]=p.w;save();render(true);setTimeout(()=>tourMaybe(0),500)};
}
async function usda(q){try{const r=await fetch('https://api.nal.usda.gov/fdc/v1/foods/search?pageSize=1&dataType=Foundation,SR%20Legacy&api_key=DEMO_KEY&query='+encodeURIComponent(q));const j=await r.json(),f=j.foods&&j.foods[0];if(!f)return null;const ws=q.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>2).map(w=>w.replace(/(es|s)$/,'')),ds=String(f.description||'').toLowerCase();if(!ws.some(w=>ds.includes(w)))return null;const g=n=>{const x=f.foodNutrients.find(y=>y.nutrientNumber==n);return x?x.value:0};const pr=g(203),cb=g(205),ft=g(204),kc=g(208)||g(957)||g(958)||(4*pr+4*cb+9*ft);return kc>0?[kc,pr,cb,ft,0,g(291)]:null}catch(e){return null}}
const EST=[['pani puri|golgappa|puchka',[150,3,25,4],120,2],['pizza',[270,11,33,10],150,2.3],['burger',[260,13,26,12],200,1.5],['sandwich|wrap|roll|shawarma|frankie|kathi|taco|burrito|quesadilla',[220,10,26,8],200,2],['biryani|biriyani|briyani|pulao|fried rice|rice bowl|risotto|khichdi',[165,5,25,5],300,1],['noodle|pasta|hakka|spaghetti|macaroni|ramen|chowmein|chow mein',[160,5,26,4],300,1.5],['puri|chaat|bhel|sev\\b|pakora|pakoda|bajji|bhaji|samosa|vada|bonda|cutlet|tikki|kachori|papdi',[220,5,28,10],150,2.5],['soup|broth|shorba',[45,2,6,1.5],250,1],['salad|slaw',[80,3,8,4],200,2.5],['cake|pastry|brownie|donut|doughnut|muffin|cookie|biscuit|pie|tart',[380,5,50,18],100,1],['ice cream|kulfi|gelato|sundae',[210,4,25,11],100,0.5],['halwa|ladoo|laddu|jalebi|gulab|barfi|burfi|payasam|kheer|rasgulla|sweet|dessert|pudding',[330,5,50,12],100,1],['fries|chips|nugget|popcorn|wings|tenders|popper',[300,12,28,16],150,3],['shake|smoothie|lassi|frappe',[110,3,16,3.5],300,0.3],['juice|soda|cola|coffee|tea|latte|cappuccino|mocktail|lemonade',[50,1,11,.5],250,0.2],['naan|kulcha|bun|toast|bread|paratha|bhatura|pav',[280,9,50,5],90,2.5],['paneer|tofu',[260,13,6,20],180,0.5],['mutton|lamb|beef|pork|keema|kebab|kabab|ribs|steak',[230,18,4,16],200,0],['chicken|turkey|duck',[190,20,5,10],200,0.3],['fish|prawn|shrimp|crab|squid|seafood|salmon|tuna',[150,18,4,7],180,0],['curry|gravy|masala|korma|kurma|makhani|kadai|kadhai|dal|sabzi|stew|sambar',[140,6,8,9],250,2],['egg|omelet|omelette',[155,12,1,11],100,0]];
/* air frying adds almost no oil, so it must never pick up the deep-fried modifier */
const MOD=[['air[ -]?fry|air[ -]?fried|air[ -]?fryer',.95,.8,1],['fried|crispy|fries|fry|deep|tempura|battered|butter|creamy|cream|cheese|cheesy|loaded|stuffed|crunchy',1.25,1.4,1],['honey|glaze|glazed|sticky|sweet|sriracha|bbq|barbecue|teriyaki|manchurian|schezwan|sauce|chilli',1.12,1.1,1.25],['grill|grilled|steam|steamed|boiled|roast|roasted|tandoori|baked|light|tikka|poached',.85,.7,1]];
function estimate(n){const match=SEAFOOD.test(n)?n.replace(/\bfries\b/gi,'fry'):n;
 const e=EST.find(x=>new RegExp('\\b('+x[0]+')','i').test(match));if(!e)return null;const v=e[1].slice();const air=AIRF.test(n);
 MOD.forEach((m,mi)=>{if(air&&mi===1)return;if(new RegExp('\\b('+m[0]+')','i').test(n)){v[0]*=m[1];v[3]*=m[2];v[2]*=m[3]}});return[v[0],v[1],v[2],v[3],e[2],e[3]||0]}
const RAWRE=/\b(raw|uncooked|before (?:frying|fry|cooking|cook|grilling|grill|roasting|roast|baking|bake|air[ -]?frying)|pre[- ]?cook(?:ed|ing)?|raw weight|uncooked weight)\b/i;
const COOKL=/\b(chicken|mutton|lamb|beef|pork|turkey|duck|fish|prawns?|shrimps?|squid|meat|breast|thigh|drumstick|keema|mince|liver|paneer|tofu|eggs?)\b/i;
async function lookup(part,kbOnly){
 const q=pname(part),n=q.n,u=q.u,name=q.name,key=q.key;
 if(!name)return null;let est=0,d=null,kbk=null,src='db';
 const hk=kbPick(key),saved=hk&&S.kb[hk];
 /* Older offline estimates could save fish fries with the generic potato-fries values. */
 const wrongFries=saved&&saved.src==='est'&&!saved.ok&&SEAFOOD.test(name)&&/\bfries\b/i.test(name)&&
  [300,12,28,16,150].every((v,i)=>Math.abs(+saved.v[i]-v)<.01);
 if(hk&&!wrongFries){const e=saved;d=e.v.slice();if(d[5]==null){const dk=dbPick(hk);d[5]=dk&&FBD[dk]!=null?FBD[dk]:0}kbk=hk;est=e.ok?0:1;src='kb'}
 else if(kbOnly)return null;
 else{const k=dbPick(key),lv=pick.l;d=k?DB[k]:null;if(d)d=[d[0],d[1],d[2],d[3],d[4]||0,FBD[k]||0];if(d&&lv===3){est=1;src='est'}if(!d){d=estimate(name);if(d){est=1;src='est'}}if(!d){d=await usda(name);if(d)src='usda'}}
 if(!d)return null;
 /* A generic seafood serving is not a known weight for each individual piece. */
 const unknownPiece=src==='est'&&SEAFOOD.test(name)&&/^(pieces?|pcs?)$/.test(u);
 let g=unknownPiece?(d[4]||100):U[u]?n*U[u]:n*(d[4]||100);
 /* "150 g chicken breast before frying" is a raw weight: it cooks down to about 72% of it */
 if(RAWRE.test(part)&&COOKL.test(part))g*=.72;
 const f=g/100;
 return{est,name,key,src,kbk,ai:saved&&saved.ok?1:0,calv:src==='kb'&&saved.ok&&saved.calv===CALV?CALV:0,tip:saved&&saved.tip||'',g:Math.round(g),qty:U[u]?n+' '+(n>1&&/^(katori|bowl|plate|cup)$/.test(u)?u+'s':n>1&&u==='glass'?'glasses':u):u?n+' '+u:n+(d[4]?'':' serving'),ug:unknownPiece?0:d[4]||0,cal:d[0]*f,p:d[1]*f,c:d[2]*f,f:d[3]*f,fb:(+d[5]||0)*f,su:d[6]!=null?d[6]*f:undefined}}
let AI=(()=>{try{return JSON.parse(localStorage.getItem('ct1ai'))||null}catch(e){return null}})();
const AIP='You are an accurate nutrition and exercise database for an Indian user. Split the log into foods and exercise.\nFOODS: for each food, first decide the portion in grams (or ml) from the amount given. If no amount is given assume ONE typical serving. Typical Indian sizes: 1 bowl (small serving bowl) 150 g, 1 plate cooked rice 250 g, 1 idli 40 g, 1 dosa 90 g, 1 chapati/roti 40 g, 1 paratha 80 g, 1 cup tea or coffee with milk and sugar 150 ml, 1 egg 50 g, 1 slice bread 30 g, 1 samosa 80 g. Use IFCT 2017 / USDA values per 100 g for the dish as normally cooked (include the usual oil, ghee, butter, sugar or gravy). Scale to the portion, then give protein, carbs and fat in grams, and calories = 4 x protein + 4 x carbs + 9 x fat (rounded). Also give fiber, the dietary fiber in grams for the portion, and sugar, the total sugars (natural plus added) in grams for the portion. For chain restaurants (KFC, McDonalds, Dominos and similar) use the chain published nutrition for India, for example a KFC Peri Peri Leg Piece is about 150 kcal and 100 g per piece, and do not inflate it. For other restaurant food allow for the usual oil and sauce but stay realistic. Never judge a food by whether it is home made or from a hotel or restaurant: only by how healthy it is. If the user states a weight taken BEFORE cooking (for example "150 g chicken breast before frying", "raw", "uncooked"), treat it as the raw weight: meat, fish, paneer and eggs lose roughly a quarter of their weight when cooked, so give the values for the cooked portion that weight produces. AIR FRYING (air fried, air fryer) adds almost no oil, so never add deep-frying oil to it; grilled, tandoori, baked, steamed, boiled and roasted are likewise low in added oil. Give qty as the amount with grams, e.g. "2 idli (80 g)". The name is ONLY the dish as the user wrote it (spelling fixed, e.g. "Sambar"): never put the amount or a container or size word (bowl, cup, plate, glass, piece, serving, small, large) in name or key. In qty use only common words (bowl, cup, plate, glass, piece) and never regional container words like katori. Keep each dish the user typed as its own food; do not merge it with or swap it for another dish. "egg" or "eggs" (boiled, omelette, fried, scrambled) always means WHOLE eggs with the yolk, about 50 g and 72 kcal each; use egg white values only when the user writes "egg white" or "egg whites", and then use key "egg white".\nTIP: for each food also give tip, ONE short friendly practical suggestion of at most 25 words (1-2 lines) about this food, such as a smarter pairing, portion, swap or best time to eat it. Never just label it as high in carbs, fat or protein. Avoid labeling foods healthy or unhealthy. Explain any specific concern accurately and without assuming ingredients: frying can add oil and calories, refined grains generally have less fiber, and added sugar or sodium depends on the recipe. Acknowledge nutritional benefits where relevant, for example fish provides protein even when fried. Suggest a practical alternative without judging the person or where the food came from.\nEXERCISE: for each exercise give name, minutes (30 if missing) and met (Compendium of Physical Activities, adjusted for stated intensity).\nIf the log contains something that is not a real food, drink or exercise (random words, gibberish, a test message), do not invent an entry for it: leave it out, and return empty arrays if nothing valid remains.\nKEYS: for each food also give key (the generic lowercase singular dish name without quantity or brand, for example chapati, idli, masala dosa), g (total grams or ml of the portion you used) and unit_g (grams of ONE typical piece or serving of it). Understand Indian and regional spellings and names (chappathi = chapati, pori = poori, kothu parotta, puttu, appam, idiyappam).\nReply with ONLY JSON: {"foods":[{"name":"","key":"","qty":"","g":0,"unit_g":0,"calories":0,"protein":0,"carbs":0,"fat":0,"fiber":0,"sugar":0,"tip":""}],"exercise":[{"name":"","minutes":0,"met":0}]}\n\nLog: ';
async function aiRequest(url,options){if(navigator.onLine===false)throw new Error('Offline');
 const controller=new AbortController(),abort=()=>controller.abort(),timer=setTimeout(abort,30000);
 addEventListener('offline',abort,{once:true});
 try{const r=await fetch(url,{...options,signal:controller.signal});if(!r.ok)throw new Error(r.status);return await r.json()}
 finally{clearTimeout(timer);removeEventListener('offline',abort)}}
async function aiCall(prompt){let txt;
 if(AI.p==='claude'){const j=await aiRequest('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':AI.k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:AI.m,max_tokens:1500,temperature:0,messages:[{role:'user',content:prompt}]})});txt=j.content.map(c=>c.text||'').join('')}
 else{const j=await aiRequest('https://generativelanguage.googleapis.com/v1beta/models/'+AI.m+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':AI.k},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0}})});txt=j.candidates[0].content.parts.map(p=>p.text||'').join('')}
 const a=txt.indexOf('{'),z=txt.lastIndexOf('}');return JSON.parse(a>=0&&z>a?txt.slice(a,z+1):txt)}
/* Prefer the food's upper estimate, retaining the macro consistency check (4/4/9). */
const fixCal=(k,p,c,f,upper=0)=>{const m=4*p+4*c+9*f;k=Math.max(k,Number.isFinite(upper)?upper:0);return m>0&&(!(k>0)||Math.abs(k-m)/m>.2)?m:k};
const PORTION_RULES='Preserve restaurant/brand and product identity in both name and key; never replace branded chicken popcorn with plain corn. Keep container and size (including tub, bucket, small, medium, large) in qty. Match the entire requested product size, count and market, not per 100 g or a smaller serving. Use published nutrition only if known; otherwise give an estimate, never claim a live lookup. Tips must be food-specific, qualitative and without numbers, calorie budgets or generic balanced-meal reminders.\n';
async function aiParse(t){if(!AI||!AI.k)return null;const o=await aiCall(AIP+PORTION_RULES+FOOD_CAL_RULES+t),W=()=>curW(day);
 return{fo:(o.foods||[]).map(f=>{const p=Math.max(0,+f.protein||0),c=Math.max(0,+f.carbs||0),fa=Math.max(0,+f.fat||0);return{name:cleanName(f.name||'Food').slice(0,60),qty:bowlify(f.qty).slice(0,40),cal:fixCal(+f.calories||0,p,c,fa,+f.calories_max||0),p,c,f:fa,fb:Math.max(0,+f.fiber||0),su:Math.max(0,+f.sugar||0),est:1,ai:1,key:nk(cleanName(f.key||f.name||'')),g:+f.g>0?+f.g:(+((String(f.qty||'').match(/(\d+(?:\.\d+)?)\s*(?:g|ml)\b/i)||[])[1])||0),ug:+f.unit_g>0?+f.unit_g:0,tip:String(f.tip||'').replace(/\s+/g,' ').trim().slice(0,170),calv:CALV}}),
  ac:(o.exercise||[]).map(a=>{const mn=+a.minutes||30,met=Math.max(1,Math.min(20,+a.met||4));return{name:String(a.name||'activity').slice(0,40),min:r0(mn),f:1,lvl:'',met,cal:met*W()*mn/60}})}}
const NW={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,fifteen:15,twenty:20,thirty:30,forty:40,sixty:60};
function parseDur(t){if(/(an?|one) hour and a half/.test(t))return 90;if(/(?<!a )half (an )?hour\b/.test(t))return 30;if(/quarter (of )?(an? )?hour/.test(t))return 15;
 const m=t.match(/(\d+(?:\.\d+)?|\ban?\b|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|sixty)\s*(?:and a half\s*)?(hours?|hrs?|h|minutes?|mins?|min|m)\b/);
 if(!m)return null;const n=isNaN(m[1])?(NW[m[1]]||1):+m[1],hr=m[2][0]==='h';return n*(hr?60:1)+(/and a half/.test(m[0])&&hr?30:0)}
const ACTRE=AK.map(k=>[k,new RegExp('\\b'+k.replace(/ /g,'[ -]'))]);
const findAct=t=>{const e=ACTRE.find(x=>x[1].test(t));return e&&e[0]};
function lvl(t){if(/\b(light|easy|slow|casual|leisurely|relaxed|gentle)\b/.test(t))return['light',.8];if(/\b(intense|intensely|fast|vigorous|hard|competitive|heavy|aggressive)\b/.test(t))return['intense',1.3];if(/\b(medium|moderate|normal|regular|average)\b/.test(t))return['medium',1];return['',1]}
let kbT=0;const isF=t=>t&&t.matches&&t.matches('input,textarea,select');
document.addEventListener('focusin',e=>{const t=e.target;if(!isF(t))return;clearTimeout(kbT);
 if(t.closest('.dlg')){document.body.classList.remove('kb','kbi');return}
 const bar=!!t.closest('#ib');document.body.classList.toggle('kbi',bar);if(bar)return;document.body.classList.add('kb');
 setTimeout(()=>{if(!t.isConnected||document.activeElement!==t||document.querySelector('.dlg'))return;try{(t.closest('.item,.card')||t).scrollIntoView({block:'center',behavior:AN?'smooth':'auto'})}catch(x){}},380)});
/* The nav returns only once the keyboard has fully closed, so it never shows at the lifted height. */
let kbW=innerWidth,kbH=innerHeight;
const kbFull=()=>{if(innerWidth!==kbW){kbW=innerWidth;kbH=innerHeight}kbH=Math.max(kbH,innerHeight);return innerHeight>kbH-100};
kbFull();
document.addEventListener('focusout',()=>{clearTimeout(kbT);kbT=setTimeout(()=>{if(!isF(document.activeElement)){const t0=Date.now(),done=()=>{if(isF(document.activeElement))return;if(kbFull()||Date.now()-t0>800)document.body.classList.remove('kb','kbi');else kbT=setTimeout(done,50)};done()}else if(document.activeElement.closest('#ib'))document.body.classList.remove('kb')},150)});
window.addEventListener('resize',()=>{const a=document.activeElement;if(document.body.classList.contains('kb')&&isF(a)&&!a.closest('#ib,.dlg')&&!document.querySelector('.dlg'))try{(a.closest('.item,.card')||a).scrollIntoView({block:'center'})}catch(x){}});
let delBusy=false;
function undoToast(msg,undo){let u=document.getElementById('ut');if(!u){u=document.createElement('div');u.id='ut';document.body.appendChild(u)}
 clearTimeout(undoToast.t);const ib=document.getElementById('ib'),top=ib&&ib.style.display!=='none'?ib.getBoundingClientRect().top:innerHeight-70;u.style.bottom=Math.max(70,innerHeight-top+6)+'px';
 u.innerHTML=`<span>${esc(msg)}</span><button type="button">Undo</button>`;u.classList.add('show');
 u.querySelector('button').onclick=()=>{u.classList.remove('show');clearTimeout(undoToast.t);undo()};undoToast.t=setTimeout(()=>u.classList.remove('show'),5000)}
function swipeDel(card){const k=card.dataset.ck,x=+card.dataset.cx,d0=day,snap=JSON.stringify({l:S.logs[d0]||[],a:(S.acts&&S.acts[d0])||[]});
 const arr=k==='f'?S.logs[d0]:(S.acts&&S.acts[d0]);if(!arr||!arr[x])return;const n=k==='f'?gn(arr,x):1,nm=n>1?n+' items':arr[x].name;ed=null;
 delAnim(card,()=>{arr.splice(x,n);save();render();undoToast('Deleted '+nm,()=>{const o=JSON.parse(snap);S.logs[d0]=o.l;S.acts=S.acts||{};S.acts[d0]=o.a;save();render()})})}
/* cards stay still: a horizontal swipe anywhere changes the day; double-tap opens the editor (Delete lives there) */
function bindSwipe(){document.querySelectorAll('.ents .item.fc').forEach(card=>{
 card.onclick=e=>{if(card.classList.contains('editing')||e.target.closest('button,input,select,textarea,a'))return;const n=Date.now();if(n-(card._t||0)<350){card._t=0;openEd(card.dataset.ck,+card.dataset.cx)}else card._t=n}})}
function mshClose(){const w=document.getElementById('msh');if(!w)return;w.classList.remove('show');setTimeout(()=>w.remove(),AN?300:0)}
/* the ⋮ menu on a health check-in row */
const HASPOP=typeof HTMLElement!=='undefined'&&'showPopover' in HTMLElement.prototype,rmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function hMenuClose(){const w=document.getElementById('hpop');if(!w||w.classList.contains('out'))return;w.classList.add('out');
 if(w._anc)w._anc.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',w._od,true);document.removeEventListener('keydown',w._ok,true);
 const end=()=>{try{if(HASPOP)w.hidePopover()}catch(e){}w.remove()};
 if(!AN||!w.animate){end();return}
 w.animate(rmo()?[{opacity:1},{opacity:0}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px) scale(.92)'}],{duration:170,easing:'ease-in',fill:'forwards'});setTimeout(end,180)}
function hMenu(id,anchor){const H=hlth(),x=H.items.find(y=>y.id===id);if(!x)return;
 if(anchor._hmx&&Date.now()-anchor._hmx<450)return;
 const old=document.getElementById('hpop');if(old)old.remove();const w=document.createElement('div');w.id='hpop';if(HASPOP)w.popover='manual';w.setAttribute('role','dialog');w.setAttribute('aria-label','Options for '+x.name);w._anc=anchor;
 w.innerHTML=`<button type="button" class="msr" data-hm="rn">${EDI}Rename</button><button type="button" class="msr hmd" data-hm="del">${RMI}Delete</button><div class="hmy"><div class="mu">A “Yes” answer means</div><span class="hyn tgl" data-i="${x.bad?1:0}"><i class="hsl"></i><button type="button" class="${x.bad?'':'on y'}" data-hm="b0">Good day</button><button type="button" class="${x.bad?'on y':''}" data-hm="b1">Bad day</button></span></div>`;
 document.body.appendChild(w);try{if(HASPOP)w.showPopover()}catch(e){}anchor.setAttribute('aria-expanded','true');
 w._od=e=>{if(w.contains(e.target))return;if(anchor.contains(e.target))anchor._hmx=Date.now();hMenuClose()};
 w._ok=e=>{if(e.key==='Escape'){e.preventDefault();hMenuClose();anchor.focus()}};
 document.addEventListener('pointerdown',w._od,true);document.addEventListener('keydown',w._ok,true);
 const r=anchor.getBoundingClientRect(),p={width:w.offsetWidth,height:w.offsetHeight},vh=document.documentElement.clientHeight;
 w.style.left=Math.max(12,Math.min(r.right-p.width,innerWidth-p.width-12))+'px';w.style.top=Math.max(12,Math.min(r.bottom+6+p.height<=vh-12?r.bottom+6:r.top-p.height-6,vh-p.height-12))+'px';
 if(AN&&w.animate)w.animate(rmo()?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(-10px) scale(.9)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});
 w.querySelector('button').focus();
 w.querySelectorAll('[data-hm]').forEach(b=>b.onclick=()=>{const a=b.dataset.hm;
  hMenuClose();
  if(a==='b1'||a==='b0'){x.bad=a==='b1'?1:0;save();render();return}
  if(a==='rn')nameDlg('Rename',x.name,n=>{x.name=n;save();render()});
  else if(a==='del'){const snap=JSON.stringify(H),nm=x.name;H.items=H.items.filter(y=>y.id!==id);save();render();undoToast('Deleted '+nm,()=>{S.health=JSON.parse(snap);save();render()})}})}
/* popup motion runs through the Web Animations API so it also plays in older Android WebViews */
function popIn(m){m.classList.add('wa');if(!AN||!m.animate)return;const b=m.querySelector('.dlgb'),rm=rmo();
 m.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'});
 if(b)b.animate(rm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(40px) scale(.9)'},{opacity:1,transform:'translateY(-3px) scale(1.01)',offset:.7},{opacity:1,transform:'none'}],{duration:rm?200:420,easing:'cubic-bezier(.2,.8,.2,1)'})}
new MutationObserver(ms=>{document.documentElement.classList.toggle('dlg-open',!!document.querySelector('.dlg'));
 ms.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList.contains('dlg')&&!n.classList.contains('wa'))popIn(n)}))}).observe(document.body,{childList:true});
function closeDlg(m,done){if(m.classList.contains('out'))return;m.classList.add('out','wa');const finish=()=>{if(!m.isConnected)return;m.remove();if(done)done()};
 if(!AN||!m.animate){finish();return}const b=m.querySelector('.dlgb'),rm=rmo();
 m.animate([{opacity:1},{opacity:0}],{duration:230,easing:'ease-in',fill:'forwards'});
 if(b)b.animate(rm?[{opacity:1},{opacity:0}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(28px) scale(.92)'}],{duration:230,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
 setTimeout(finish,240)}
function nameDlg(title,val,fn){if(document.querySelector('.dlg:not(.out)'))return;const m=document.createElement('div');m.className='dlg hnd';
 m.innerHTML=`<div class="dlgb" role="dialog" aria-modal="true"><h2>${esc(title)}</h2><input id="ndi" maxlength="40" value="${esc(val)}" aria-label="Name"><div class="row" style="justify-content:flex-end"><button class="x" data-dc>Cancel</button><button class="sv" data-dok>Save</button></div></div>`;
 const i=m.querySelector('input'),close=()=>closeDlg(m),
  ok=()=>{const n=i.value.trim().slice(0,40);if(!n){i.focus({preventScroll:true});return}close();fn(n)};
 m.onclick=e=>{if(e.target===m)close()};m.querySelector('[data-dc]').onclick=close;m.querySelector('[data-dok]').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()};
 document.body.appendChild(m);i.focus({preventScroll:true});i.select()}
function delAnim(b,fn){const c=b.closest('.item');if(delBusy)return;if(!c||!AN||!c.animate){fn();return}delBusy=true;
 const cs=getComputedStyle(c);c.style.overflow='hidden';c.style.pointerEvents='none';
 const a=c.animate([{height:cs.height,opacity:1,transform:'none',marginBottom:cs.marginBottom,paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom},{height:'0px',opacity:0,transform:'translateX(-28px) scale(.96)',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px'}],{duration:320,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
 a.onfinish=()=>{delBusy=false;fn()};a.oncancel=()=>{delBusy=false}}
function addPh(t){const app=document.getElementById('app');let en=app.querySelector('.ents');if(!en){en=document.createElement('div');en.className='ents';app.appendChild(en)}
 const el=document.createElement('div');el.className='item ec fc ph';
 el.innerHTML='<div class="vi"><div class="ct"><div class="eb"><div class="en"><span class="an">Analysing<span class="dots"></span></span></div><div class="mu phq">'+esc(t)+'</div><div class="chs"><span class="sk" style="width:38px"></span><span class="sk" style="width:38px"></span><span class="sk" style="width:38px"></span></div></div><div class="kv"><span class="sk" style="width:46px;height:16px"></span></div></div></div>';
 const ref=en.querySelector('.fc[data-ck="a"]')||en.querySelector('.aih')||(en.querySelector('#rcd')&&en.querySelector('#rcd').parentElement);ref?en.insertBefore(el,ref):en.appendChild(el);
 if(AN&&el.animate)el.animate([{height:'0px',opacity:0,paddingTop:'0px',paddingBottom:'0px',marginBottom:'0px'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'});
 try{el.scrollIntoView({block:'center',behavior:AN?'smooth':'auto'})}catch(e){}return el}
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
 else if(miss.length){{const e=document.getElementById('st');e.textContent='"'+miss.join('", "')+'" is not a food or activity I recognise. Try a food name ("2 idli") or an activity with time ("walk 30 min").';e.classList.remove('err');void e.offsetWidth;e.classList.add('err');document.getElementById('ft').value=miss.join(', ')}}
 else if(ac.some(a=>a.assumed))document.getElementById('st').textContent='No duration given, assumed 30 min. Tap the pencil to change.'
 else if(nsv)document.getElementById('st').textContent='Saved '+nsv+' new food'+(nsv>1?'s':'')+' to My foods on this phone.'
 else if(!used&&fo.length&&!(AI&&AI.k)&&!offHint){offHint=1;document.getElementById('st').textContent='Offline estimate. Turn on AI lookup in App settings for accurate calories and macros.'}
 clearTimeout(stT);stT=setTimeout(()=>{const e=document.getElementById('st');if(e){e.textContent='';e.classList.remove('err')}},3000);
 if(offers.length){LQ.push(...offers.slice(0,4));setTimeout(kbAsk,AN?500:0)}flushAI()}
let offHint=0,stT=0;

function twInfo(v){const p=S.profile||{},cw=curW();if(!(v>20))return'';const d=cw-v,ad=Math.abs(d);if(ad<.05)return'You are at your target weight.';
 const dir=d>0?'lose':'gain',wk=Math.max(1,Math.ceil(ad/(p.pace||.5)));let t=weightText(ad)+' kg to '+dir;
 if(p.goal===dir)t+=' · about '+wk+' week'+(wk>1?'s':'')+' at '+p.pace+' kg/week (around '+fmt(shift(todayS,wk*7))+')';
 else t+=' · your goal is set to '+({lose:'Weight loss',maintain:'Maintain',gain:'Weight gain'})[p.goal]+', so your calories do not aim for this yet. Change it in Settings › Profile.';return t}
function vWeight(){const b=bmi(),c=b?bmiCat(b):null,p=S.profile||{},pos=b?Math.max(0,Math.min(100,(b-15)/25*100)):0,cw=curW(),ks=Object.keys(S.weights).sort(),sw=ks.length?S.weights[ks[0]]:cw,tw=p.tw;
 const pr=tw&&sw!==tw?Math.max(0,Math.min(100,(sw-cw)/(sw-tw)*100)):0,hm=(p.h||170)/100,lo=r1(18.5*hm*hm),hi=r1(24.9*hm*hm),mid=r1((lo+hi)/2),dv=tw||cw;
 const bm=b?`<div class="row sp"><div class="big">${r1(b)}</div><span class="pill" style="background:${c[1]}">${c[0]}</span></div><div class="gauge"><b style="left:calc(${pos}% - 2px)"></b></div><div class="row sp mu"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>`:'<div class="mu">Fill in your profile first.</div>';
 const kv=(l,v)=>`<div><div class="mu">${l}</div><div style="font-size:20px;font-weight:300">${v}</div></div>`;
return `<div class="card"><h2>BMI</h2>${bm}</div>
 <div class="card wgc"><h2>Weight goal</h2><div class="grid">${kv('Starting',weightText(sw)+' kg')}${kv('Current',weightText(cw)+' kg')}${kv('Target',tw?weightText(tw)+' kg':'–')}${kv('To go',tw?weightText(Math.abs(cw-tw))+' kg':'–')}</div><div class="mu m">5-day average · ${weightText(weightAvg(day))} kg</div>${tw?`<div class="bar" style="margin-top:10px"><i style="width:${pr}%;background:var(--ac);${bw('wg',pr)}"></i></div>`:''}
 <div class="tgs"><button class="st" data-st="-1">−1</button><button class="st" data-st="-0.5">−0.5</button><div class="tgv"><input id="tw" type="number" inputmode="decimal" step="0.01" value="${weightText(dv)}"><span>kg</span></div><button class="st" data-st="0.5">+0.5</button><button class="st" data-st="1">+1</button></div>
 <div class="wgf"><div class="chips"><button class="ch" data-tc="${lo}" title="Healthy minimum">${weightText(lo)} min</button><button class="ch" data-tc="${mid}" title="Middle of healthy range">${weightText(mid)} mid</button><button class="ch" data-tc="${hi}" title="Healthy maximum">${weightText(hi)} max</button></div><div class="wga">${tw?'<button class="x" id="twc">Clear</button>':''}<button class="sv" id="tws">Set</button></div></div>
 <div class="mu" id="twi">${twInfo(dv)}</div></div>
 <div class="card"><h2>Trend</h2>${chart()}</div>`}
let sec=S.profile?null:'profile';const SECN={profile:'Profile',prefs:'App settings'};
const SICO={profile:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/></svg>`,prefs:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>`,theme:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>`,backup:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 19h9.2a3.8 3.8 0 0 0 .5-7.6 5.5 5.5 0 0 0-10.5-1.3A3.9 3.9 0 0 0 7.5 19Z"/><path d="M12 16.5v-6M9.6 12.9 12 10.5l2.4 2.4"/></svg>`,restore:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M8.2 11.2 12 15l3.8-3.8"/><path d="M5 17.5v1A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5v-1"/></svg>`,signin:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14"/><path d="M10 16l4-4-4-4M14 12H4"/></svg>`,signout:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v8"/><path d="M17.5 6.8a7.5 7.5 0 1 1-11 0"/></svg>`};
const SCHV='<span class="sch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></span>';
/* one settings row: icon, label with its note, and a chevron unless something else sits on the right */
const srow=(at,icn,t,sub,rt,tag)=>{tag=tag||'button';return `<${tag} class="srow"${at}><span class="sic">${SICO[icn]}</span><span class="stx"><b>${t}</b>${sub?`<span>${esc(sub)}</span>`:''}</span>${rt===undefined?SCHV:rt}</${tag}>`};
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
let PD=null;
const CHV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const pk=(k,L,cur,v,dim)=>{const sel=L.find(x=>String(x[0])===String(cur))||L[0],inn=x=>`<span class="oe">${x[1]}</span><span class="ot"><b>${x[2]}</b><small>${x[3]}</small>${x[4]?`<small>${x[4]}</small>`:''}</span>`;
 return `<div class="pkw${dim?' dim':''}" data-pg="${k}"><button type="button" class="psum" data-po="${k}"><span class="ps">${inn(sel)}</span><span class="chv">${CHV}</span></button><div class="pkl"><div class="pki"><div class="opts${v?' c3':''}">${L.map(x=>`<button type="button" class="op${v?' v':''}${String(x[0])===String(cur)?' on':''}" data-pk="${k}:${x[0]}">${inn(x)}${v?'':`<span class="rk">${CHK}</span>`}</button>`).join('')}</div></div></div></div>`};
function vProfile(){const p=S.profile||{sex:'m',a:25,h:170,w:70,tw:65,act:1.375,goal:'lose',pace:.5};if(sec==='profile'&&!PD)PD={act:p.act,goal:p.goal,pace:p.pace};
 const o=(v,t,c)=>`<option value="${v}" ${String(c)===String(v)?'selected':''}>${t}</option>`;
 if(!sec){const gl={lose:'Weight loss',maintain:'Maintain',gain:'Weight gain'}[p.goal];
  const nm=((S.profile||{}).name||'').trim(),dk=isDarkNow();
  const ini=nm?nm.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase():'N';
  const detail=S.profile?gl+' · '+r1(curW())+' kg':'Set up your details';
  const acc=S.user
   ?srow(' id="bku" type="button"','backup','Back up now','Backs up automatically after every change','')
    +srow(' id="bkr" type="button"','restore','Restore','Replace this device’s data with your Google backup','')
    +srow(' id="gso" type="button"','signout','Log out',S.user.email,'')
   :srow(' id="gsi" type="button"','signin','Sign in with Google','Back up your data and restore it after a reinstall','');
  return `<div class="acch"><span class="acav">${esc(ini)}</span><span class="acnm"><b>${esc(nm||'Hey there')}</b><span>${S.user?esc(S.user.email):detail}</span></span></div>
<div class="slist">${srow(' data-sec="profile" type="button"','profile','Profile',detail)}${srow(' data-sec="prefs" type="button"','prefs','App settings','AI lookup '+(AI&&AI.k?'on':'off')+' · Lock '+(LK.on?'on':'off'))}${srow('','theme','Dark theme','',`<span class="sgv"><button type="button" class="tg${dk?' on':''}" id="tgD" role="switch" aria-checked="${dk}" aria-label="Dark theme"><i></i></button></span>`,'div')}${acc}</div>
<div class="mu" id="sy" role="status">${esc(syncMsg)}</div>
<div class="acft"><div id="ver">—</div><div class="acl">${OBLOGO}<span>Nourish</span></div></div>`}
 const back='';const kb0=S.kb||{},kks=Object.keys(kb0).sort();
 const C={
 profile:`<div class="card"><label style="margin-top:0">Your name</label><input id="pN" required maxlength="30" autocomplete="given-name" placeholder="Used in your daily greeting" value="${esc(p.name||'')}"><div class="grid">
 <div><label>Sex</label>${sexSel('pS',p.sex)}</div>
 <div><label>Age</label><input id="pA" type="number" value="${p.a}"></div>
 <div><label>Height (cm)</label><input id="pH" type="number" value="${p.h}"></div>
 <div><label>Weight (kg)</label><input id="pW" type="number" step="0.1" value="${p.w}"></div>
 <div><label>Target weight (kg)</label><input id="pT" type="number" step="0.1" value="${p.tw||''}"></div></div>
 <label>Activity level</label>${pk('act',[[1.2,'🪑','Sedentary','Desk job, little exercise'],[1.375,'🚶','Light','1–3 workouts a week'],[1.55,'🏃','Moderate','3–5 workouts a week'],[1.725,'🔥','Very active','6–7 workouts a week']],PD&&PD.act)}
 <label>Goal</label>${pk('goal',[['lose','📉','Lose','Burn fat'],['maintain','⚖️','Maintain','Hold steady'],['gain','📈','Gain','Build up']],PD&&PD.goal,1)}
 <label>Pace · kg per week<span id="pnm" style="text-transform:none;letter-spacing:0;display:${PD&&PD.goal==='maintain'?'inline':'none'}"> (not used when maintaining)</span></label>${pk('pace',[[.25,'🐢','Gentle','0.25 kg','275 kcal/day'],[.5,'🚶','Steady','0.5 kg','550 kcal/day'],[.75,'🐇','Fast','0.75 kg','825 kcal/day']],PD&&PD.pace,1,PD&&PD.goal==='maintain')}
 <div class="m"><button id="ps" style="width:100%">Save profile</button></div></div>`,
 prefs:`<div class="sgh">Appearance</div><div class="sgl"><div class="sgr col"><div class="sgt"><b>Theme</b><span>How the app looks</span></div><div class="thm" id="thm">${[['system','System','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4"/></svg>'],['light','Day','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>'],['dark','Night','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>']].map(x=>`<button type="button" data-th="${x[0]}" class="${themeMode()===x[0]?'on':''}">${x[2]}${x[1]}</button>`).join('')}</div></div></div><div class="sgh">General</div><div class="sgl"><div class="sgr"><div class="sgt"><b>App lock</b><span id="lkn">${cap()?'Ask for fingerprint, face or screen lock when the app opens':'App lock works inside the Android app'}</span></div><div class="sgv"><button class="tg${LK.on?' on':''}" id="tgL" role="switch" aria-checked="${LK.on}" aria-label="App lock"><i></i></button></div></div><div class="sgr"><div class="sgt"><b>Calorie widget</b><span id="wgn">Puts today’s calorie bar on your home screen</span></div><div class="sgv"><button class="sv" id="wga">Add</button></div></div></div><div class="sgh">AI lookup</div><div class="sgl"><div class="sgr col"><div class="sgt"><b>Provider</b><span>Used to read foods and sports you type. Off by default; the offline estimate is the fallback.</span></div><div class="sxs" id="aiPs" role="radiogroup" aria-label="Provider">${[['gemini','✨','Gemini'],['claude','🧠','Claude']].map(x=>`<button type="button" role="radio" aria-checked="${(AI?AI.p:'gemini')===x[0]}" class="${(AI?AI.p:'gemini')===x[0]?'on':''}" data-ap="${x[0]}"><span>${x[1]}</span><span>${x[2]}</span></button>`).join('')}</div><input type="hidden" id="aiP" value="${AI?AI.p:'gemini'}"></div><div class="sgr col"><div class="sgt"><b>Model</b></div><input id="aiM" class="sgf" value="${esc(AI?AI.m:'gemini-3.5-flash-lite')}"></div><div class="sgr col"><div class="sgt"><b>API key</b></div><input id="aiK" class="sgf" type="password" autocomplete="off" placeholder="${AI&&AI.k?'saved – paste a new key to replace':'Paste your key'}"><div class="row m" style="gap:8px"><button class="sv" id="ais">Save</button><button class="x" id="aic">Remove key</button></div></div></div><div class="sgn" id="aist">${AI&&AI.k?'AI is on. Foods and sports are read by the AI, with the offline logic as backup.':'Off. The offline logic is used.'}</div>`};
 if(sec==='prefs')return back+C.prefs;
 return back+C[sec]}

function countUp(el,from){if(!AN)return;const t=el.textContent,v=parseFloat(t);from=from||0;if(isNaN(v)||from===v)return;const d=(t.split('.')[1]||'').length,s0=performance.now();(function f(n){const k=Math.max(0,Math.min(1,(n-s0)/700)),e=1-Math.pow(1-k,3);el.textContent=k<1?(from+(v-from)*e).toFixed(d):t;if(k<1)requestAnimationFrame(f)})(s0)}
let PV={b:[0,0,0],r:null,big:{}},NV={},calWas=false,PB={},NB={},lastDay=day,slDir=0,subFrom=null;
const bw=(k,w)=>{NB[k]=w;return'--f:'+(PB[k]==null?0:PB[k])+'%'};
function areaLine(pts,bt,id){const l=pts.map(q=>q.join(',')).join(' ');return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ac);stop-opacity:.25"/><stop offset="1" style="stop-color:var(--ac);stop-opacity:0"/></linearGradient></defs><polygon class="fa" points="${pts[0][0]},${bt} ${l} ${pts[pts.length-1][0]},${bt}" fill="url(#${id})"/><polyline class="ln" pathLength="1" points="${l}" fill="none" stroke="var(--ac)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`}
const dots=pts=>pts.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="1.8" fill="var(--ac)"/>`).join('');
let wsel=null,WCH=null;
function chart(){const k=Object.keys(S.weights).sort().slice(-30);if(k.length<2){WCH=null;return'<div class="mu">Log at least two days to see a trend.</div>'}
 const v=k.map(x=>S.weights[x]),mn=Math.min(...v)-1,mx=Math.max(...v)+1,W=320,H=120;
 const pts=v.map((y,i)=>[8+i*(W-16)/(k.length-1),H-8-(y-mn)/(mx-mn)*(H-16)]);
 if(!k.includes(wsel))wsel=k[k.length-1];const si=k.indexOf(wsel),sp=pts[si];WCH={k,pts,W};
 return `<div class="wro"><span class="mu" id="wrd">${fmt(wsel)}</span><b id="wrv">${weightText(S.weights[wsel])} kg</b></div><svg id="wsv" viewBox="0 0 ${W} ${H}">${areaLine(pts,H-8,'wg1')}${dots(pts)}<circle id="wcg" cx="${sp[0]}" cy="${sp[1]}" r="8" fill="var(--ac)" opacity=".18"/><circle id="wcr" cx="${sp[0]}" cy="${sp[1]}" r="3.5" fill="var(--ac)" stroke="var(--bg)" stroke-width="1.5"/></svg><div class="row sp mu"><span>${fmt(k[0])}</span><span>Touch the graph to see a day</span><span>${fmt(k[k.length-1])}</span></div>`}
let gR=7,GD=null;
const gro=k=>`<div class="gro" data-gro="${k}">Touch the graph to see a day</div>`;
function chartReadout(el,html){if(el.innerHTML===html)return;el.getAnimations().forEach(a=>a.cancel());el.innerHTML=html;el.classList.add('on');
 if(AN&&!matchMedia('(prefers-reduced-motion:reduce)').matches)el.animate([{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:160,easing:'ease-out'})}
function graphScrub(el,n,locate,show,initial=n-1){let selected=initial,wheel=0;
 const select=i=>{selected=Math.max(0,Math.min(n-1,i));show(selected)};
 const at=e=>select(locate(e));
 el.onpointerdown=e=>{el._dn=1;if(el.setPointerCapture)el.setPointerCapture(e.pointerId);at(e)};
 el.onpointermove=e=>{if(el._dn||e.pointerType==='mouse')at(e)};
 el.onpointerup=e=>{if(el._dn)at(e);el._dn=0};
 el.onpointercancel=el.onlostpointercapture=()=>{el._dn=0};
 el.onwheel=e=>{const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;
  if(!dx||(!e.shiftKey&&Math.abs(dx)<=Math.abs(e.deltaY)))return;
  e.preventDefault();const delta=dx*(e.deltaMode===1?16:e.deltaMode===2?el.getBoundingClientRect().width:1);
  if(wheel&&Math.sign(wheel)!==Math.sign(delta))wheel=0;wheel+=delta;
  const steps=Math.trunc(wheel/24);if(steps){wheel-=steps*24;select(selected+steps)}};
}
/* touch or drag across a Trends graph or a Health pattern row to read that day's value */
function bindCharts(){const fN=v=>r0(v).toLocaleString('en-US'),dl=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'});
 const scrub=(el,n,show)=>graphScrub(el,n,e=>{const r=el.getBoundingClientRect();return Math.floor((e.clientX-r.left)/r.width*n)},show);
 if(GD)document.querySelectorAll('svg.tch[data-gk]').forEach(sv=>{const k=sv.dataset.gk,out=document.querySelector(`[data-gro="${k}"]`),G=GD,n=G.days.length;if(!out)return;
  let selected=-1;const show=i=>{if(i===selected)return;selected=i;const d=G.days[i],x=G.tt[i];let t='';
   const gc=G.gc&&G.gc[i]?G.gc[i]:G.tg,gf=G.gf&&G.gf[i]?G.gf[i]:G.fg;
   if(k==='cal')t=`<b>${fN(x.cal)} kcal</b> eaten${x.b>0?` · ${fN(x.b)} burned`:''}${gc?` · goal ${fN(gc+x.b)}`:''}`;
   else if(k==='mac')t=`Protein <b>${r0(x.p)} g</b> · Carbs <b>${r0(x.c)} g</b> · Fat <b>${r0(x.f)} g</b>`;
   else if(k==='fb')t=`<b>${r1(x.fb)} g</b> fiber${gf?` · goal ${r0(gf)} g`:''}`;
   else if(k==='su'){const gs=G.gs&&G.gs[i]?G.gs[i]:G.sl;t=`<b>${r1(x.su)} g</b> sugar${gs?` · limit ${r0(gs)} g`:''}`}
   else{const w=G.wv[i];t=w?`<b>${weightText(w.v)} kg</b>${w.l?'':' · last weigh-in'}`:'No weigh-in yet'}
   chartReadout(out,`<span>${dl(d)}</span><em>${t}</em>`);
   };
  /* the bars only span the plot area, so map from it rather than from the whole SVG */
  graphScrub(sv,n,e=>{const r=sv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*G.W;return Math.floor((x-G.L)/G.bw)},show);show(n-1)});
 document.querySelectorAll('.hpc[data-hp0]').forEach(el=>{const id=el.dataset.hp0,it=hlth().items.find(x=>x.id===id),out=el.parentNode.querySelector('.hpv');if(!it||!out)return;
  const cells=el.children,N=cells.length;let selected=-1;
  scrub(el,N,i=>{if(i===selected)return;selected=i;const d=shift(day>todayS?todayS:day,i-N+1),a=hAns(d,id);[...cells].forEach((c,j)=>c.classList.toggle('pk',j===i));
   chartReadout(out,`<span>${dl(d)}</span><em>${a===1?`<b class="${it.bad?'hpb':'hpg'}">Yes</b>`:a===0?'<b>No</b>':'Not answered'}</em>`)})})}
/* ---- Compare two foods: same nutrition lookup as logging, judged against the user's goal ---- */
let CMP={a:'',b:'',r:null,busy:false,err:''};
function cmpVerdict(A,B,goal){const pts=[0,0],why=[[],[]],nm=[A.name,B.name],win=(i,p,t)=>{pts[i]+=p;why[i].push(nm[i]+': '+t)};
 const per=(x,v)=>x.cal>0?v/x.cal*100:0,pd=[per(A,A.p),per(B,B.p)],fd=[per(A,A.fb||0),per(B,B.fb||0)],fs=[A.cal>0?A.f*9/A.cal:0,B.cal>0?B.f*9/B.cal:0];
 {const hi=pd[0]>=pd[1]?0:1,lo=1-hi;if(pd[hi]-pd[lo]>=1&&pd[hi]>=pd[lo]*1.15)win(hi,2,`more protein per calorie (${r1(pd[hi])} g vs ${r1(pd[lo])} g per 100 kcal)`)}
 {const hi=fd[0]>=fd[1]?0:1,lo=1-hi;if(fd[hi]-fd[lo]>=.5)win(hi,1,`more fiber per calorie (${r1(fd[hi])} g vs ${r1(fd[lo])} g per 100 kcal)`)}
 {const lo=A.cal<=B.cal?0:1,hi=1-lo,d=Math.abs(A.cal-B.cal);if(d>=Math.max(30,Math.max(A.cal,B.cal)*.1)){
  if(goal==='lose')win(lo,1,`${r0(d)} fewer kcal for the amount entered`);else if(goal==='gain')win(hi,1,`${r0(d)} more kcal for the amount entered, which helps you gain`)}}
 if(A.su!=null&&B.su!=null){const lo=A.su<=B.su?0:1,hi=1-lo,a=+[A.su,B.su][lo]||0,b=+[A.su,B.su][hi]||0;if(b-a>=5&&b>=a*1.25)win(lo,1,`less sugar (${r1(a)} g vs ${r1(b)} g)`)}
 if(goal!=='gain'){const lo=fs[0]<=fs[1]?0:1,hi=1-lo;if(fs[hi]-fs[lo]>=.12)win(lo,1,`less of its energy from fat (${r0(fs[lo]*100)}% vs ${r0(fs[hi]*100)}%)`)}
 {const ad=[foodAdvice(A.name),foodAdvice(B.name)];if(!!ad[0]!==!!ad[1]){const ok=ad[0]?1:0;pts[ok]++;why[ok].push(`${nm[1-ok]}: ${ad[1-ok]}`)}}
 if(pts[0]===pts[1])return{w:-1,why};return{w:pts[0]>pts[1]?0:1,why}}
function vCompare(){const R=CMP.r,goal=(S.profile&&S.profile.goal)||'maintain',gl={lose:'weight loss',maintain:'maintaining weight',gain:'weight gain'}[goal];let res='';
 if(R){const A=R[0],B=R[1],V=cmpVerdict(A,B,goal),cell=(v,o,u,hiGood)=>`<td class="${v===o?'':((v>o)===hiGood?'cmw':'')}">${u==='kcal'?r0(v):r1(v)}<small> ${u}</small></td>`;
  const rows=[['Calories','cal','kcal',goal==='gain'?true:goal==='lose'?false:null],['Protein','p','g',true],['Fiber','fb','g',true],['Sugar','su','g',false],['Carbs','c','g',null],['Fat','f','g',goal==='gain'?null:false]].map(([l,k,u,g])=>{const a=+A[k]||0,b=+B[k]||0;
   if(k==='su'&&(A.su==null||B.su==null))return `<tr><th>${l}</th><td>${A.su==null?'–':r1(a)+'<small> g</small>'}</td><td>${B.su==null?'–':r1(b)+'<small> g</small>'}</td></tr>`;
   return `<tr><th>${l}</th>${g==null?`<td>${r1(a)}<small> ${u}</small></td><td>${r1(b)}<small> ${u}</small></td>`:cell(a,b,u,g)+cell(b,a,u,g)}</tr>`}).join('');
  const wn=V.w<0?null:R[V.w],rs=V.w<0?[...V.why[0],...V.why[1]]:V.why[V.w];
  res=`<table class="cmt"><tr><th></th><th>${esc(A.name)}${A.g?`<small>${r0(A.g)} g</small>`:''}</th><th>${esc(B.name)}${B.g?`<small>${r0(B.g)} g</small>`:''}</th></tr>${rows}</table>
  <div class="cmv">${wn?`🏆 <b>${esc(wn.name)}</b> is the better fit for ${gl}`:`🤝 Both are similar choices for ${gl}`}</div>${rs.length?`<ul class="cmr">${rs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  <div class="mu cmn">Compared for the amounts you entered${A.src==='ai'||B.src==='ai'?'':', using offline estimates'}. Both can fit a balanced diet.</div>`}
 return `<div class="cmp"><div class="cmi"><input id="cpa" aria-label="First food" maxlength="60" placeholder="e.g. 100 g paneer" value="${esc(CMP.a)}"${CMP.busy?' disabled':''}><span class="cvs">vs</span><input id="cpb" aria-label="Second food" maxlength="60" placeholder="e.g. 100 g chicken breast" value="${esc(CMP.b)}"${CMP.busy?' disabled':''}></div>
 <div class="row sp" style="margin-top:8px"><span class="mu" id="cpm" style="font-size:12px">${esc(CMP.err)}</span><button class="sv" id="cpg"${CMP.busy?' disabled':''}>${CMP.busy?'Comparing…':'Compare'}</button></div>${res}</div>`}
/* large system fonts: drop the Search label, then wrap the buttons, so nothing overlaps the weight text */
function fitHdr(){const h=document.querySelector('.wtop .hh');if(!h)return;const g=h.querySelector('.hgt');h.classList.remove('tight','wrap');
 const cramped=()=>h.scrollWidth>h.clientWidth+1||(g&&g.scrollWidth>g.clientWidth+1);
 if(cramped())h.classList.add('tight');if(cramped())h.classList.add('wrap')}
addEventListener('resize',fitHdr);
let FS={m:'s',q:'',r:null,busy:false,err:''};
function vSearch(){const R=FS.r;let res='';
 if(R){const ad=foodAdvice(R.name),mac=[['Protein',R.p],['Carbs',R.c],['Fat',R.f],['Fiber',R.fb]].concat(R.su!=null?[['Sugar',R.su]]:[]);
  res=`<div class="fsr" tabindex="-1"><div class="fsh"><b>${esc(R.name)}</b>${R.g?`<small>${r0(R.g)} g</small>`:''}</div><div class="fsk"><b>${r0(R.cal)}</b> kcal</div>
  <div class="fsn">${mac.map(([l,v])=>`<div><b>${r1(+v||0)}<small> g</small></b><span>${l}</span></div>`).join('')}</div>${ad?`<div class="fsa">${esc(ad)}</div>`:''}
  <div class="mu cmn">${R.src==='ai'?'Estimate':'Offline estimate'} for the amount entered.</div><button type="button" class="x fsc" id="fsc">${CMPI}Compare with another food</button></div>`}
 return `<div class="fsi"><input id="fsq" aria-label="Food and amount" maxlength="60" placeholder="e.g. 150 g grilled fish" value="${esc(FS.q)}"${FS.busy?' disabled':''}><button class="sv" id="fsg"${FS.busy?' disabled':''}>${FS.busy?'Searching…':'Search'}</button></div>${FS.err?`<div class="mu fse">${esc(FS.err)}</div>`:''}${res}`}
function fsPaint(fx){const m=document.querySelector('#fsdlg:not(.out)');if(!m)return;const c=m.querySelector('[data-fsbody]'),t=m.querySelector('.fmt'),cm=FS.m==='c';
 t.dataset.i=cm?1:0;t.querySelectorAll('button').forEach(b=>{const on=b.dataset.fm===FS.m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 m.querySelector('h2').textContent=cm?'Compare foods':'Food search';
 const h0=c.offsetHeight;c.innerHTML=cm?vCompare():vSearch();
 if(cm){c.querySelector('#cpg').onclick=runCompare;['cpa','cpb'].forEach(id=>{const i=c.querySelector('#'+id);i.oninput=()=>{CMP[id.slice(-1)]=i.value};i.onkeydown=e=>{if(e.key==='Enter')runCompare()}})}
 else{const i=c.querySelector('#fsq');c.querySelector('#fsg').onclick=runSearch;i.oninput=()=>{FS.q=i.value};i.onkeydown=e=>{if(e.key==='Enter')runSearch()};
  const k=c.querySelector('#fsc');if(k)k.onclick=()=>{CMP.a=FS.q;CMP.b='';CMP.r=null;CMP.err='';FS.m='c';fsPaint('l');const b=document.getElementById('cpb');if(b)b.focus({preventScroll:true})}}
 if(!fx||!AN||!c.animate)return;const rm=rmo(),h1=c.offsetHeight;
 if(fx==='l'||fx==='rr'){const d=fx==='l'?-1:1;
  if(!rm&&h0!==h1)c.animate([{height:h0+'px'},{height:h1+'px'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});
  [...c.children].forEach(e=>e.animate(rm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:`translateX(${d*-28}px)`},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'}))}
 else{const r=c.querySelectorAll('.fsr,.cmt,.cmv,.cmr,.cmn,.fse');
  if(!rm&&h0!==h1)c.animate([{height:h0+'px'},{height:h1+'px'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
  r.forEach((e,i)=>e.animate(rm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:340,delay:i*50,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}}
function paintCompare(fx){if(FS.m==='c')fsPaint(fx)}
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
function planStatus(d,v){const p=planStore().days[d];
 if(!p)throw new Error('No plan is applied to this date.');
 if(d>todayS)throw new Error('Follow up once the planned day has started.');
 if(v!==true&&v!==false&&v!==null)throw new Error('Choose Yes or No.');
 p.followed=v;save()}
function vDayPlan(){const P=planStore(),p=P.days[day],pending=Object.keys(P.days).filter(d=>d<todayS&&P.days[d].followed==null).sort();
 if(!p&&!pending.length)return'';
 const row=d=>{const x=P.days[d],t=planCal(x),it=planOrder(planItems(x));
  const menu=it.length?`<div class="plan-menu">${it.map(i=>`<div class="plrow${PSODD(i.slot)?' odd':''}"><span class="pse">${PSEMO(i.slot)}</span><div class="plrt"><b>${esc(PSLABEL[i.slot]||i.slot)}</b><span>${esc(i.text)}</span></div><span class="plrc">${+i.cal>0?`<b>${r0(i.cal)}</b> kcal`:'–'}</span></div>`).join('')}</div>`:`<div class="plan-foods">${esc(x.foods||'')}</div>`;
  return `<div class="plan-entry"><div class="row sp"><b>${esc(x.name)}</b><span class="plan-kcal${t.known?'':' est'}">${t.cal>0?r0(t.cal)+' kcal'+(t.miss?' +':''):(t.n?'working out…':'no foods')}</span><button type="button" class="x" data-plan-remove="${d}" aria-label="Remove plan for ${d}">Remove</button></div><div class="mu" style="font-size:11.5px;margin:-4px 0 2px">${fmtL(d)}</div>${menu}${x.note?`<div class="mu">${esc(x.note)}</div>`:''}<div class="plan-state">${d>todayS?'Planned foods only; not included in eaten calories.':'Did you follow this day’s plan?'}</div>${d<=todayS?`<div class="plan-actions"><button type="button" class="pl${x.followed===true?' on':''}" data-plan-answer="${d}:yes" aria-pressed="${x.followed===true}">Yes, followed</button><button type="button" class="pl${x.followed===false?' on':''}" data-plan-answer="${d}:no" aria-pressed="${x.followed===false}">Not followed</button></div>`:''}</div>`};
 return `<div class="card"><div class="hh"><h2>Plan for the day</h2><button class="pl" data-plan-all>Show all plans</button><button class="pl" data-plan-open>Manage</button></div><div class="mu">Plans stay separate from your food log.</div>${p?row(day):''}${pending.filter(d=>d!==day).length?`<details><summary class="mu">Follow up on ${pending.filter(d=>d!==day).length} previous day(s)</summary>${pending.filter(d=>d!==day).map(row).join('')}</details>`:''}</div>`}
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
 if(document.querySelector('[data-plan-open]')){const P=planStore();
  planFill([P.days[day]].concat(Object.keys(P.days).filter(d=>d<todayS&&P.days[d].followed==null).map(d=>P.days[d])).concat(P.saved))}
 document.querySelectorAll('[data-plan-answer]').forEach(b=>b.onclick=()=>{const[d,v]=b.dataset.planAnswer.split(':');planStatus(d,v==='yes');render()});
 document.querySelectorAll('[data-plan-remove]').forEach(b=>b.onclick=()=>{const P=planStore(),d=b.dataset.planRemove,old=P.days[d];delete P.days[d];save();render();undoToast('Plan removed',()=>{P.days[d]=old;save();render()})})}
const PSPH={'Pre-workout':'e.g. 1 banana, black coffee','Breakfast':'e.g. 2 idli, 1 filter coffee','Lunch':'e.g. 145 g rice, 60 g egg burji','Snacks':'e.g. 1 banana, 10 almonds','Dinner':'e.g. 2 chapati, 100 g dal','Drinks':'e.g. 2 glasses buttermilk','Midnight':'e.g. 2 biscuits, 1 cup milk','Other':'Anything with no fixed time'};
/* The all-plans sheet slides in from the right; opening a plan slides its menu in on top. */
function openPlanSheet(opts){opts=opts||{};if(document.getElementById('plsh'))return;
 const P=planStore(),m=document.createElement('div');m.id='plsh';m.className='plsh';
 const back=document.activeElement;
 m.innerHTML=`<div class="plshs"></div><aside class="plshp" role="dialog" aria-modal="true" aria-labelledby="plshT" tabindex="-1"><div class="plshh"><button type="button" class="plshb" data-back hidden aria-label="Back to all plans">‹</button><h2 id="plshT">All plans</h2><button type="button" class="x" data-close aria-label="Close all plans">Close</button></div><div class="plshc" id="plshC"></div></aside>`;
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
 const list=(dir)=>{view='list';TT.textContent='All plans';BK.hidden=true;
  const rows=P.saved.map(pl=>{const t=planCal(pl),it=planOrder(planItems(pl));
   return `<button type="button" class="plcard" data-pid="${esc(pl.id)}"><div class="plct"><b>${esc(pl.name)}</b><span class="plan-kcal${t.known?'':' est'}">${t.cal>0?r0(t.cal)+' kcal':'no calories yet'}</span></div><div class="plchips">${it.length?it.map(i=>`<span class="plchip${PSODD(i.slot)?' odd':''}">${PSEMO(i.slot)} ${esc(i.slot)}</span>`).join(''):'<span class="plchip">empty</span>'}</div><div class="plmeta">${it.length} ${it.length===1?'part of the day':'parts of the day'}${pl.note?' · '+esc(pl.note):''}</div></button>`}).join('');
  page(P.saved.length?rows:'<div class="plempty">No saved plans yet.<br>Tap <b>+ New plan</b> to make one.</div>',dir||-1);
  C.querySelectorAll('[data-pid]').forEach(b=>b.onclick=()=>detail(b.dataset.pid))};
 const detail=id=>{const pl=P.saved.find(x=>x.id===id);if(!pl)return list(-1);
  view='detail';TT.textContent=pl.name;BK.hidden=false;
  const t=planCal(pl),it=planOrder(planItems(pl));
  const menu=it.length?it.map(i=>`<div class="plrow${PSODD(i.slot)?' odd':''}"><span class="pse">${PSEMO(i.slot)}</span><div class="plrt"><b>${esc(PSLABEL[i.slot]||i.slot)}</b><span>${esc(i.text)}</span></div><span class="plrc">${+i.cal>0?`<b>${r0(i.cal)}</b> kcal`:'–'}</span></div>`).join(''):'<div class="plempty">This plan has no foods yet.</div>';
  page(`<div class="pldh"><b>${esc(pl.name)}</b><span class="plan-kcal${t.known?'':' est'}">${t.cal>0?r0(t.cal)+' kcal':'no calories yet'}</span></div>
   <div class="mu" style="font-size:12px">${it.length} ${it.length===1?'part of the day':'parts of the day'} planned.${t.miss?' '+t.miss+' still to be worked out.':''}</div>
   ${t.known?`<div class="plsum"><div><span class="mu">Protein</span><b>${r0(t.p)}g</b></div><div><span class="mu">Carbs</span><b>${r0(t.c)}g</b></div><div><span class="mu">Fat</span><b>${r0(t.f)}g</b></div><div><span class="mu">Fiber</span><b>${r0(t.fb)}g</b></div><div><span class="mu">Sugar</span><b>${r0(t.su)}g</b></div></div>`:''}
   <div class="plan-menu">${menu}</div>
   ${pl.note?`<div class="plnote">${esc(pl.note)}</div>`:''}
   <div class="plan-actions"><button type="button" class="sv" data-use>${opts.onPick?'Load this plan':'Open in the plan editor'}</button></div>`,1);
  const u=C.querySelector('[data-use]');if(u)u.onclick=()=>pick(id)};
 BK.onclick=()=>list(-1);
 m.querySelector('[data-close]').onclick=close;
 m.querySelector('.plshs').onclick=close;
 m.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();if(view==='detail')list(-1);else close()}
  else if(e.key==='Tab'){const a=[...m.querySelectorAll('button:not([hidden]):not(:disabled),input,textarea')].filter(x=>x.getClientRects().length),first=a[0],last=a[a.length-1];
   if(!a.length)return;
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 list(-1);
 if(AN)requestAnimationFrame(()=>m.classList.add('open'));else m.classList.add('open');
 return m}

function openPlan(presetId){if(document.querySelector('.dlg:not(.out)'))return;const P=planStore(),m=document.createElement('div');m.id='plandlg';m.className='dlg';
 m.innerHTML=`<div class="dlgb" role="dialog" aria-modal="true" aria-labelledby="plantitle"><div class="row sp"><h2 id="plantitle">Plan for the day</h2><button type="button" class="x" data-dc aria-label="Close plan">Close</button></div><div class="mu">Fill in only the parts of the day you want to plan. Calories are worked out when you save. Planned foods do not count as eaten.</div><div class="plan-actions"><button type="button" class="pl" id="planview"></button><button type="button" class="pl" id="plannew">+ New plan</button></div><label>Plan name<input id="planname" maxlength="60" placeholder="e.g. Monday"></label><div class="pslots" id="planslots">${PSLOT.map(([sl,e])=>`<div class="pslot${PSODD(sl)?' odd':''}" data-pw="${sl}"><div class="pslh"><span class="pse">${e}</span><span class="psn">${esc(PSLABEL[sl]||sl)}</span><span class="psc" data-psc="${sl}"></span></div><textarea data-ps="${sl}" rows="1" maxlength="600" placeholder="${esc(PSPH[sl]||'')}"></textarea></div>`).join('')}</div><div class="plan-total"><span class="mu">Planned total</span><span id="plantot">—</span></div><label>Preparation notes (optional)<textarea id="plannote" rows="2" maxlength="1000" placeholder="What to prepare ahead"></textarea></label><div class="plan-actions"><button type="button" class="sv" id="plansave">Save plan</button><button type="button" class="x" id="plandelete">Delete saved plan</button></div><label>Apply to date<input type="date" id="plandate" value="${day}"></label><label style="display:flex;align-items:center;gap:8px;letter-spacing:0;text-transform:none;font-size:12px"><input type="checkbox" id="planreplace" style="appearance:auto;width:auto">Replace existing plan on this date</label><div class="plan-actions"><button type="button" class="sv" id="planapply">Apply</button></div><div class="mu m" id="planmsg" role="status" aria-live="polite"></div></div>`;
 document.body.appendChild(m);const $=id=>m.querySelector('#'+id),close=()=>closeDlg(m,()=>{const b=document.getElementById('planopen');if(b)b.focus({preventScroll:true})});
 const message=(text,error=false)=>{$('planmsg').textContent=text;$('planmsg').style.color=error?'var(--rd)':'var(--ac)'};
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
  $('plantot').innerHTML=n?(cal>0?`<b>${r0(cal)}</b> kcal${miss?` <span class="mu">+ ${miss} to work out</span>`:''}`:'<span class="mu">worked out when you save</span>'):'—'};
 const load=()=>{const p=P.saved.find(x=>x.id===cur),it=p?planItems(p):[];
  Object.keys(calc).forEach(k=>delete calc[k]);
  boxes().forEach(t=>{const got=it.filter(i=>i.slot===t.dataset.ps);t.value=got.map(i=>i.text).join(', ');grow(t);
   if(got.length===1&&+got[0].cal>0)calc[t.dataset.ps]={text:t.value,cal:+got[0].cal,p:+got[0].p||0,c:+got[0].c||0,f:+got[0].f||0,fb:+got[0].fb||0,su:+got[0].su||0}});
  $('planname').value=p?p.name:'';$('plannote').value=p?p.note||'':'';
  $('plandelete').disabled=!p;delete $('plandelete').dataset.confirm;$('plandelete').textContent='Delete saved plan';paintTot()};
 const options=id=>{cur=id||'';$('planview').textContent=`Show all plans (${P.saved.length})`;load()};
 boxes().forEach(t=>{t.oninput=()=>{grow(t);paintTot()}});
 options(presetId&&P.saved.some(x=>x.id===presetId)?presetId:'');
 $('planview').onclick=()=>openPlanSheet({onPick:id=>{options(id);message('Loaded '+(P.saved.find(x=>x.id===id)||{}).name+'.')}});
 $('plannew').onclick=()=>{options('');message('');$('planname').focus({preventScroll:true})};
 const dirty=()=>{const p=P.saved.find(x=>x.id===cur);if(!p)return true;
  const a=planFoodsText(planOrder(planItems(p))),b=planFoodsText(planOrder(readItems()));
  return p.name!==$('planname').value.trim()||a!==b||(p.note||'')!==$('plannote').value.trim()};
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
  const id=p0?p0.id:P.saved[P.saved.length-1].id;save();options(id);
  message(t.cal>0?`Plan saved · ${r0(t.cal)} kcal${t.miss?` (${t.miss} could not be worked out)`:''}. Choose a date and tap Apply.`:'Plan saved. Calories could not be worked out for these foods.')};
 $('plandelete').onclick=()=>{const id=cur,p=P.saved.find(x=>x.id===id);if(!p)return;
  if($('plandelete').dataset.confirm!==id){$('plandelete').dataset.confirm=id;$('plandelete').textContent='Confirm delete';message('Tap Confirm delete to remove this saved plan. Applied days will stay unchanged.');return}
  P.saved=P.saved.filter(x=>x.id!==id);save();options('');message('Saved plan deleted. Applied days are unchanged.')};
 $('planapply').onclick=()=>{if(busy){message('Wait for the calories to finish.',true);return}
  if(dirty()){message('Save your plan changes before applying.',true);return}
  try{const d=$('plandate').value;applyPlan(cur,d,$('planreplace').checked);$('planreplace').checked=false;render();message('Applied to '+fmtL(d)+'. Log eaten food separately; follow up on the planned day.')}
  catch(e){message(e.message,true)}};
 m.querySelector('[data-dc]').onclick=close;m.onclick=e=>{if(e.target===m)close()};
 m.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();if(document.getElementById('plsh'))return;if(DP)dpClose();else close()}else if(e.key==='Tab'){if(document.getElementById('plsh'))return;const a=[...m.querySelectorAll('button:not(:disabled),input,select,textarea')].filter(x=>x.getClientRects().length),first=a[0],last=a[a.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 enhanceDates(m);$('planname').focus({preventScroll:true})}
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
function vGraphs(){const days=[];for(let i=gR-1;i>=0;i--)days.push(shift(todayS,-i));
 /* each day keeps the goal it had, so a new weigh-in does not rewrite the past */
 const TD=days.map(d=>targets(d)),T=TD[TD.length-1];
 const tt=days.map(d=>totals(d)),n=days.length,W=320,H=140,L=32,R=8,bw=(W-L-R)/n,base=H-18,ph=H-36,bx=i=>L+i*bw+bw/2,bwid=Math.min(18,bw*.55);
 const axis=days.map((d,i)=>`<text x="${bx(i)}" y="${H-4}" text-anchor="middle" font-size="8" fill="var(--mu)"${d===todayS?' font-weight="700"':''}>${gR===7?new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'narrow'}):(i%5===0?+d.slice(8):'')}</text>`).join('');
 const grid=(mx,f)=>[0,.5,1].map(k=>{const y=base-k*ph;return `<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="var(--ln)" stroke-width=".6"/>${k?`<text x="${L-5}" y="${y+3}" text-anchor="end" font-size="7.5" fill="var(--mu)">${f(mx*k)}</text>`:''}`}).join('');
 const defs=`<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ac2)"/><stop offset="1" style="stop-color:var(--ac)"/></linearGradient><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ft)"/><stop offset="1" style="stop-color:var(--rd)"/></linearGradient></defs>`;
 const GC=days.map((d,i)=>TD[i]?TD[i].cal:0),tg=T?T.cal:0;
 const mx=Math.max(Math.ceil(Math.max(...GC.map(v=>v*1.15),...tt.map(x=>x.cal),1)/500)*500,500);let cb='';
 tt.forEach((x,i)=>{const h=x.cal/mx*ph;if(h>0){cb+=`<rect class="gb" x="${bx(i)-bwid/2}" y="${base-h}" width="${bwid}" height="${h}" rx="${Math.min(5,bwid/2)}" fill="${x.cal>GC[i]+x.b?'var(--rd)':'var(--ac)'}" opacity="${days[i]===todayS?1:.8}"/>`;if(gR===7)cb+=`<text x="${bx(i)}" y="${base-h-3}" text-anchor="middle" font-size="7.5" fill="var(--mu)">${r0(x.cal)}</text>`}});
 const step=(vals,max)=>vals.map((v,i)=>`M${(L+i*bw).toFixed(1)} ${(base-v/max*ph).toFixed(1)}H${(L+(i+1)*bw).toFixed(1)}`).join('');
 const gp=step(GC,mx);
 const ty=base-tg/mx*ph,gt='goal '+r0(tg),gw=gt.length*4.3+12,calSvg=`<svg class="tch" data-gk="cal" viewBox="0 0 ${W} ${H}">${defs}${grid(mx,v=>r0(v))}${cb}<path d="${gp}" fill="none" stroke="var(--cd)" stroke-width="2.4" opacity=".9"/><path d="${gp}" fill="none" stroke="var(--ac)" stroke-width=".9" stroke-dasharray="3 3"/><rect x="${W-R-gw}" y="${ty-14}" width="${gw}" height="11" rx="5.5" fill="var(--cd)" stroke="var(--ac)" stroke-width=".7"/><text x="${W-R-gw/2}" y="${ty-6.2}" text-anchor="middle" font-size="7.5" font-weight="600" fill="var(--ac)">${gt}</text>${axis}</svg>`;
 const m2=Math.max(Math.ceil(Math.max(...tt.map(x=>x.p+x.c+x.f),1)/50)*50,50);let mb='';
 tt.forEach((x,i)=>{let y=base;[[x.p,'var(--pr)'],[x.c,'var(--cb)'],[x.f,'var(--ft)']].forEach(([v,c])=>{const h=v/m2*ph;if(h>1){y-=h;mb+=`<rect class="gb" x="${bx(i)-bwid/2}" y="${y}" width="${bwid}" height="${h-1}" rx="2" fill="${c}"/>`}})});
 const macSvg=`<svg class="tch" data-gk="mac" viewBox="0 0 ${W} ${H}">${grid(m2,v=>r0(v)+'g')}${mb}${axis}</svg>`;
 const FG=days.map((d,i)=>TD[i]?TD[i].fb:25),fg=T?T.fb:25;
 const m3=Math.max(Math.ceil(Math.max(...FG.map(v=>v*1.2),...tt.map(x=>x.fb))/10)*10,10);let fbb='';
 tt.forEach((x,i)=>{const h=x.fb/m3*ph;if(h>0){fbb+=`<rect class="gb" x="${bx(i)-bwid/2}" y="${base-h}" width="${bwid}" height="${h}" rx="${Math.min(5,bwid/2)}" fill="var(--fbc)" opacity="${x.fb>=FG[i]?1:.55}"/>`;if(gR===7)fbb+=`<text x="${bx(i)}" y="${base-h-3}" text-anchor="middle" font-size="7.5" fill="var(--mu)">${r0(x.fb)}</text>`}});
 const fy=base-fg/m3*ph,ft='goal '+r0(fg)+' g',fw=ft.length*4.3+12,fbSvg=`<svg class="tch" data-gk="fb" viewBox="0 0 ${W} ${H}">${grid(m3,v=>r0(v)+'g')}${fbb}<path d="${step(FG,m3)}" fill="none" stroke="var(--fbc)" stroke-width=".9" stroke-dasharray="3 3"/><rect x="${W-R-fw}" y="${fy-14}" width="${fw}" height="11" rx="5.5" fill="var(--cd)" stroke="var(--fbc)" stroke-width=".7"/><text x="${W-R-fw/2}" y="${fy-6.2}" text-anchor="middle" font-size="7.5" font-weight="600" fill="var(--fbc)">${ft}</text>${axis}</svg>`;
 const SG=days.map((d,i)=>TD[i]?TD[i].su:25),sgl=T?T.su:25;
 const m4=Math.max(Math.ceil(Math.max(...SG.map(v=>v*1.2),...tt.map(x=>x.su))/10)*10,10);let sub='';
 tt.forEach((x,i)=>{const h=x.su/m4*ph;if(h>0){sub+=`<rect class="gb" x="${bx(i)-bwid/2}" y="${base-h}" width="${bwid}" height="${h}" rx="${Math.min(5,bwid/2)}" fill="${x.su>SG[i]?'var(--rd)':'var(--sgc)'}"/>`;if(gR===7)sub+=`<text x="${bx(i)}" y="${base-h-3}" text-anchor="middle" font-size="7.5" fill="var(--mu)">${r0(x.su)}</text>`}});
 const sy=base-sgl/m4*ph,st='limit '+r0(sgl)+' g',sw=st.length*4.3+12,suSvg=`<svg class="tch" data-gk="su" viewBox="0 0 ${W} ${H}">${grid(m4,v=>r0(v)+'g')}${sub}<path d="${step(SG,m4)}" fill="none" stroke="var(--sgc)" stroke-width=".9" stroke-dasharray="3 3"/><rect x="${W-R-sw}" y="${sy-14}" width="${sw}" height="11" rx="5.5" fill="var(--cd)" stroke="var(--sgc)" stroke-width=".7"/><text x="${W-R-sw/2}" y="${sy-6.2}" text-anchor="middle" font-size="7.5" font-weight="600" fill="var(--sgc)">${st}</text>${axis}</svg>`;
 const wk=Object.keys(S.weights).sort().filter(k=>k>=days[0]&&k<=todayS),tw=S.profile&&S.profile.tw;let wl='<div class="mu">Log weight on at least two days to see a trend.</div>',dw='–';
 const pre=Object.keys(S.weights).sort().filter(k=>k<days[0]).pop(),cs=[];{let last=pre?S.weights[pre]:null;days.forEach((d,i)=>{if(S.weights[d])last=S.weights[d];if(last!=null)cs.push({i,v:last,l:!!S.weights[d]})})}
 if(wk.length&&cs.length>1){const v=cs.map(c=>c.v),a=Math.min(...v,tw||1e9)-.5,b=Math.max(...v,tw||0)+.5,y=w=>base-(w-a)/(b-a)*ph,xy=cs.map(c=>[bx(c.i),y(c.v)]),lp=xy[xy.length-1],zl=days.map((d,i)=>S.weights[d]?'':`<text x="${bx(i)}" y="${base-4}" text-anchor="middle" font-size="7.5" fill="var(--mu)" opacity=".9">0</text>`).join('');
  wl=`<svg class="tch" data-gk="wt" viewBox="0 0 ${W} ${H}">${grid(1,()=>'')}${tw?`<line x1="${L}" x2="${W-R}" y1="${y(tw)}" y2="${y(tw)}" stroke="var(--cb)" stroke-width=".9" stroke-dasharray="3 3"/>${(()=>{const t='target '+tw,w=t.length*4.3+12;return `<rect x="${W-R-w}" y="${y(tw)-14}" width="${w}" height="11" rx="5.5" fill="var(--cd)" stroke="var(--cb)" stroke-width=".7"/><text x="${W-R-w/2}" y="${y(tw)-6.2}" text-anchor="middle" font-size="7.5" font-weight="600" fill="var(--cb)">${t}</text>`})()}`:''}${areaLine(xy,base,'wg2')}${dots(xy.filter((_,j)=>cs[j].l))}${zl}<text x="${lp[0]}" y="${lp[1]-6}" text-anchor="middle" font-size="8" fill="var(--tx)">${r1(v[v.length-1])}</text>${axis}</svg>`;
  const df=v[v.length-1]-v[0];dw=(df>0?'+':'')+r1(df)+' kg'}
 GD={days,tt,L,bw,base,H,W,tg,fg:T?fg:0,gc:GC,gf:FG,gs:SG,sl:T?sgl:0,wv:days.map((_,i)=>cs.find(c=>c.i===i)||null)};
 const ed=tt.filter(x=>x.cal>0),avg=ed.length?r0(ed.reduce((s,x)=>s+x.cal,0)/ed.length):0,avb=r0(tt.reduce((s,x)=>s+x.b,0)/n);
 const tl=(l,v)=>`<div class="tile"><div class="mu">${l}</div><b>${v}</b></div>`,ch=(t,r)=>`<div class="row sp"><h2>${t}</h2><span class="mu" style="font-size:11px">${r}</span></div>`;
 const lg=[['Protein','var(--pr)'],['Carbs','var(--cb)'],['Fat','var(--ft)']].map(x=>`<span><span class="dot" style="background:${x[1]}"></span>${x[0]}</span>`).join('');
 const li=tt.map((x,i)=>i).filter(i=>tt[i].cal>0),lg2=li.map(i=>tt[i]),ph2=li.filter(i=>TD[i]&&tt[i].p>=TD[i].pr*.9).length,fh2=li.filter(i=>TD[i]&&tt[i].fb>=TD[i].fb).length,ov=li.filter(i=>tt[i].cal>GC[i]+tt[i].b).length,fmtN=v=>r0(v).toLocaleString('en-US');
 const wsum=!lg2.length?`No food logged in the last ${n} days.`:`You logged food on <b>${lg2.length} of ${n}</b> days and averaged <b>${fmtN(avg)} kcal</b>${T?` against a ${fmtN(tg)} kcal goal`:''}. ${T?`Protein goal reached on <b>${ph2} of ${lg2.length}</b> days, fiber goal on <b>${fh2} of ${lg2.length}</b>. `:''}${ov?`<b>${ov}</b> ${ov>1?'days':'day'} over budget. `:'No days over budget. '}${dw!=='–'?`Weight <b>${dw}</b>.`:''}`;
 return `<div class="seg"><button data-r="7" class="${gR===7?'on':''}">7 days</button><button data-r="30" class="${gR===30?'on':''}">30 days</button></div>
 <div class="card wsum"><h2>Last ${n} days</h2><p>${wsum}</p></div>
 <div class="tri tl3" style="margin:8px 0 4px">${tl('Avg eaten',avg+' kcal')}${tl('Avg burned',avb+' kcal')}${tl('Weight',dw)}</div>
 <div class="card">${ch('Calories','red = over budget')}${gro('cal')}${calSvg}</div>
 <div class="card">${ch('Macros','grams per day')}${gro('mac')}${macSvg}<div class="row mu" style="gap:14px;margin-top:4px;font-size:11px">${lg}</div></div>
 <div class="card">${ch('Fiber','grams per day · solid = goal reached')}${gro('fb')}${fbSvg}</div>
 <div class="card">${ch('Sugar','grams per day · red = over limit')}${gro('su')}${suSvg}</div>
 <div class="card">${ch('Weight',tw?'target '+tw+' kg':'')}${wl.startsWith('<svg')?gro('wt'):''}${wl}</div>`}

const cap=()=>window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()?Capacitor.Plugins:null;
/* Paste your ANDROID OAuth client ID here once (see README) so nobody has to type it in the app */
const DEF_CID='738009441626-4hmr150h0l3jvgd527ihbljusi004h97.apps.googleusercontent.com';
let tok=null,syncT=null,syncMsg='',PKCE=null,GC=DEF_CID,GS=null,cloudChoice=null,cloudBusy=false;
try{GS=JSON.parse(localStorage.getItem('ct1g')||'null')}catch(e){}
const RURI='com.nourish.caltracker:/oauth2redirect',DR='https://www.googleapis.com/drive/v3/files',UP='https://www.googleapis.com/upload/drive/v3/files',FN='calorie-data.json',TOKU='https://oauth2.googleapis.com/token';
const paintSync=()=>{['sy','obsy'].forEach(id=>{const e=document.getElementById(id);if(e)e.textContent=syncMsg})};
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const form=o=>new URLSearchParams(o).toString();
async function gRefresh(){if(!GS||!GS.rt||!GC)throw new Error('auth');const r=await fetch(TOKU,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:form({client_id:GC,refresh_token:GS.rt,grant_type:'refresh_token'})}),j=await r.json();if(!j.access_token)throw new Error('auth');tok=j.access_token}
async function dfetch(u,o){let r=await fetch(u,Object.assign({headers:{Authorization:'Bearer '+tok}},o));
 if(r.status===401){await gRefresh();r=await fetch(u,Object.assign({},o,{headers:Object.assign({},(o&&o.headers)||{},{Authorization:'Bearer '+tok})}))}
 if(r.status===401)throw new Error('auth');if(!r.ok)throw new Error(r.status);return r}
async function findFile(){const r=await dfetch(DR+'?spaces=appDataFolder&fields=files(id)&orderBy=modifiedTime%20desc&q='+encodeURIComponent("name='"+FN+"' and trashed=false")),j=await r.json();return j.files&&j.files[0]?j.files[0].id:null}
const payload=()=>JSON.stringify({profile:S.profile,logs:S.logs,acts:S.acts||{},weights:S.weights,habits:S.habits||[],hlog:S.hlog||{},kb:S.kb||{},health:S.health||null,plans:S.plans||null,tourSeen:!!S.tourSeen,updated:S.updated||0});
function syncReady(){GS.ready=true;localStorage.setItem('ct1g',JSON.stringify(GS));persist()}
function restoreData(d){
 Object.assign(S,{profile:d.profile||null,logs:d.logs||{},acts:d.acts||{},weights:d.weights||{},habits:d.habits||[],hlog:d.hlog||{},kb:d.kb||{},health:d.health||null,plans:d.plans||null,tourSeen:!!(d.tourSeen||d.profile),updated:d.updated||Date.now()});
 S.bk=S.updated;persist();syncMsg='Restored from Google'}
async function readBackup(id){const d=await(await dfetch(DR+'/'+id+'?alt=media')).json();
 if(!d||typeof d!=='object'||Array.isArray(d)||!('logs' in d)||!('weights' in d))throw new Error('Invalid Google backup');
 return d}
async function gConnect(){if(cloudBusy)return;cloudBusy=true;clearTimeout(syncT);syncMsg='Checking Google backup…';render();
 try{const id=await findFile();if(id){const d=await readBackup(id);S.fid=id;cloudChoice=d;syncMsg='Backup found. Choose Restore to continue.'}
 else{delete S.fid;syncReady();syncMsg='No Google backup found. Start fresh.';if(OB)OB.s=0}}
 catch(e){syncMsg='Could not check Google backup: '+(e.message||e)+'. Try signing in again.'}
 finally{cloudBusy=false;obRender();render(true)}
 if(GS&&GS.ready&&!cloudChoice&&S.profile)await push()}
let pushing=false,pushAgain=false;
/* uploads whatever has changed since the last successful backup; retries until it gets through */
function bkFlush(){if(!GS||!GS.ready||cloudChoice||!S.profile||!((S.updated||0)>(S.bk||0)))return;
 if(tok){push();return}gRefresh().then(push).catch(e=>{if(e.message!=='auth'){clearTimeout(syncT);syncT=setTimeout(bkFlush,60000)}})}
async function push(){if(!tok||!GS||!GS.ready||cloudBusy||cloudChoice||!S.profile)return;if(pushing){pushAgain=true;return}
 pushing=true;clearTimeout(syncT);const v=S.updated||0;try{
 if(!S.fid)S.fid=await findFile();
 if(S.fid)await dfetch(UP+'/'+S.fid+'?uploadType=media',{method:'PATCH',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:payload()});
 else{const bd='ctb',body='--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+JSON.stringify({name:FN,parents:['appDataFolder']})+'\r\n--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+payload()+'\r\n--'+bd+'--';
  const r=await dfetch(UP+'?uploadType=multipart&fields=id',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'multipart/related; boundary='+bd},body});S.fid=(await r.json()).id}
 S.bk=Math.max(S.bk||0,v);syncMsg='Backed up '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
 catch(e){if(e.message==='auth')syncMsg='Sign in again to back up';else{syncMsg=navigator.onLine===false?'Offline \u00b7 will back up when connected':'Backup failed, will retry';syncT=setTimeout(bkFlush,60000)}}
 finally{pushing=false}
 persist();paintSync();if(pushAgain){pushAgain=false;clearTimeout(syncT);syncT=setTimeout(bkFlush,300)}}
async function pull(force){clearTimeout(syncT);if(!GS||!GS.ready){await gConnect();return false}
 try{const id=S.fid||await findFile();if(id){S.fid=id;const d=await readBackup(id);
 if(force||(d.updated||0)>(S.updated||0)){restoreData(d);notify();resumeAI();return true}}
 else if(force){syncMsg='No Google backup found';return false}
 if(!force)await push()}catch(e){syncMsg='Restore failed: '+(e.message||e)}return false}
async function gSignIn(){const P=cap();if(!P||!P.Browser||!P.App){syncMsg='Sign-in works in the Android app';paintSync();return}
 if(!GC){syncMsg='Google sign-in is not set up yet. Add the Android client ID (see README).';paintSync();return}
 try{const ver=b64u(crypto.getRandomValues(new Uint8Array(32))),ch=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ver))),st=b64u(crypto.getRandomValues(new Uint8Array(12)));
  localStorage.setItem('ct1p',JSON.stringify({ver,st}));
  const u='https://accounts.google.com/o/oauth2/v2/auth?'+form({client_id:GC,redirect_uri:RURI,response_type:'code',scope:'openid email profile https://www.googleapis.com/auth/drive.appdata',code_challenge:ch,code_challenge_method:'S256',state:st,access_type:'offline',prompt:'consent'});
  syncMsg='Opening Google…';paintSync();LK.grace=Date.now()+300000;await P.Browser.open({url:u})}catch(e){syncMsg='Could not start sign-in';paintSync()}}
function gListen(){const P=cap();if(!P||!P.App)return;P.App.addListener('appUrlOpen',async ev=>{
 if(!ev.url||ev.url.indexOf(RURI.split(':')[0]+':')!==0)return;try{P.Browser.close()}catch(e){}
 const q=new URLSearchParams(ev.url.split('?')[1]||''),pk=JSON.parse(localStorage.getItem('ct1p')||'null');
 if(q.get('error')||!pk||q.get('state')!==pk.st){syncMsg=q.get('error')==='access_denied'?'Google blocked sign-in. In Google Cloud, add your email as a test user or publish the app (see README).':'Sign-in was cancelled';render();return}
 try{clearTimeout(syncT);if(GS){GS.ready=false;localStorage.setItem('ct1g',JSON.stringify(GS))}syncMsg='Signing in…';render();
  const r=await fetch(TOKU,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:form({code:q.get('code'),client_id:GC,code_verifier:pk.ver,redirect_uri:RURI,grant_type:'authorization_code'})}),j=await r.json();
  if(!j.access_token)throw new Error(j.error_description||j.error||r.status);
  const ui=await(await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+j.access_token}})).json();
  const rt=j.refresh_token||(S.user&&S.user.email===ui.email&&GS&&GS.rt);if(!rt)throw new Error('Google did not grant offline access. Please sign in again.');
  tok=j.access_token;delete S.fid;S.user={email:ui.email,name:ui.name};GS={rt,ready:false};localStorage.setItem('ct1g',JSON.stringify(GS));persist();
  await gConnect()}catch(e){syncMsg='Sign-in failed: '+(e.message||e);render()}})}
async function gSignOut(){clearTimeout(syncT);tok=null;GS=null;cloudChoice=null;delete S.user;delete S.fid;localStorage.removeItem('ct1g');persist();syncMsg='';render()}
async function gResume(){if(!S.user||!GS)return;try{await gRefresh();if(!GS.ready)await gConnect();else if(await pull())render(true);else paintSync()}catch(e){if(e.message==='auth')syncMsg='Sign in again to back up';else{syncMsg='Offline \u00b7 will back up when connected';clearTimeout(syncT);syncT=setTimeout(gResume,60000)}paintSync()}}
const QUOTES=["Small steps every day add up to big change.", "You do not need to be perfect, just consistent.", "Progress, not perfection.", "Today is a good day to take care of your future self.", "One healthy choice at a time.", "Discipline is choosing what you want most over what you want now.", "Your body keeps the score of every good decision.", "Start where you are. Use what you have. Do what you can.", "A slow day on the plan still beats a day off the plan.", "Strong habits make strong people.", "You are one meal, one walk, one choice away from a better day.", "Fall off the plan? Begin again at the next meal.", "Motivation gets you started, habits keep you going.", "Every log you make is a vote for the person you want to be.", "Be patient with yourself. Change takes time.", "Fuel your body like you respect it.", "The best project you will ever work on is you.", "Consistency beats intensity.", "Make today count, even if only a little.", "Healthy is not a diet, it is a way of living.", "Show up for yourself today.", "Little by little, a little becomes a lot.", "Your future self will thank you for today.", "Hard days build strong people.", "Eat well, move often, rest enough, repeat.", "The streak is built one tick at a time.", "Do something today that your future self will be proud of.", "Do not wish for it. Work for it.", "Energy flows where intention goes.", "Celebrate small wins, they are the big ones in disguise.", "You are stronger than your cravings.", "Done is better than perfect.", "A year from now you will wish you had started today.", "Treat your body like it is the only place you have to live.", "Keep going. You are closer than you think.", "Good habits are the quiet engine of a good life."];
function qtText(){const d=new Date(),n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),ti=['today','weight','habits','profile'].indexOf(tab)+1,k=(n+ti*11+(tab==='today'&&sub==='trends'?5:0))%QUOTES.length;return'\u201c'+QUOTES[k]+'\u201d'}
function render(f){if(!isF(document.activeElement))document.body.classList.remove('kb','kbi');document.body.classList.toggle('na',!f);document.body.classList.toggle('nomo',!AN);
 document.body.classList.toggle('calorie-log',tab==='today'&&sub==='log');
 document.body.classList.toggle('habit-edit',tab==='habits'&&!!hf);
 const oS=document.querySelector('.strip');let oD=null;if(oS){const mid=oS.scrollLeft+oS.clientWidth/2;let best=1e9;oS.querySelectorAll('.dy').forEach(b=>{const dd=Math.abs(b.offsetLeft+b.offsetWidth/2-mid);if(dd<best){best=dd;oD=b.dataset.d}})}
 if(tab==='profile')calOpen=false;
 const $=id=>document.getElementById(id),q=s=>document.querySelectorAll(s);
 {const e=$('qt');if(e)e.textContent=qtText()}
 const hdo=tab==='habits'&&hd&&(S.habits||[]).find(x=>x.id===hd);const nd=tab==='profile'||(tab==='today'&&sub==='trends')||!!hdo;if(nd)calOpen=false;$('tt').innerHTML=hdo?'<button type="button" class="bk" data-hback aria-label="Back to Habits"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></svg></button><span class="ttl">Habits</span>':nd?(tab==='profile'&&sec&&S.profile?'<button type="button" class="bk" data-back aria-label="Back to Settings"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></svg></button>':'')+'<span class="ttl">'+(tab==='profile'?(sec?SECN[sec]:'Settings'):'Trends')+'</span>':'';
 q('nav [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));{const lt=$('lt'),hd0=document.querySelector('header');lt.hidden=tab!=='today';hd0.classList.toggle('hlt',tab==='today');lt.dataset.i=sub==='trends'?1:0;lt.querySelectorAll('button').forEach(b=>{const on=b.dataset.u===sub;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)})}$('ib').style.display=tab==='today'&&sub==='log'?'':'none';$('hb').style.display=tab==='habits'&&hf!=='new'&&!hd?'':'none';
 {const fr=calOpen&&!calWas?' fresh':'';$('calw').innerHTML=calOpen?'<div class="cs'+fr+'" id="cs"></div>'+cal(fr):'';calWas=calOpen}
 document.documentElement.classList.toggle('calo',calOpen);
 const a=$('app');a.innerHTML=({today:sub==='trends'?vTrends:vToday,weight:vWeight,habits:vHabits,health:vHealth,profile:vProfile}[tab])();NEWW=new WeakSet();
 if(tab==='profile'&&!S.profile&&!S.user){a.insertAdjacentHTML('afterbegin','<div class="card"><h2>Welcome back?</h2><div class="mu" style="font-size:12px;margin-bottom:8px">Sign in with Google to restore your data, or fill in your details below.</div><button class="gbtn" id="gsi2" type="button"><svg class="glg" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Sign in with Google</span></button><div class="mu" id="sy" style="margin-top:8px;font-size:12px">'+esc(syncMsg)+'</div></div>');$('gsi2').onclick=gSignIn}
 {const dd=day===lastDay?0:(day>lastDay?1:-1),sd=slDir||dd;lastDay=day;slDir=0;a.onanimationend=e=>{if(e.target===a)a.classList.remove('sl')};if(sd&&AN){a.style.setProperty('--dx',sd*28+'px');a.classList.remove('sl');void a.offsetWidth;a.classList.add('sl')}}
 if(!nd)$('tt').innerHTML=strip('');
 {const sr=document.querySelector('.strip'),sl=sr&&sr.querySelector('.sel');if(sl){const tg=sl.offsetLeft-(sr.clientWidth-sl.offsetWidth)/2,ob=oD&&AN&&oD!==day?sr.querySelector('.dy[data-d="'+oD+'"]'):null;
  if(ob){sr.scrollLeft=ob.offsetLeft-(sr.clientWidth-ob.offsetWidth)/2;requestAnimationFrame(()=>sr.scrollTo({left:tg,behavior:'smooth'}))}else sr.scrollLeft=tg}}
 {const bg=a.querySelector('.big'),tv=bg?parseFloat(bg.textContent):0;if(bg)countUp(bg,f?0:(PV.big[tab]||0));PV.big[tab]=tv;if(NV.b){PV.r=NV.r;PV.b=NV.b;NV.b=null}Object.assign(PB,NB);NB={};tkId=null}
 q('[data-s]').forEach(b=>b.onclick=()=>{day=shift(day,+b.dataset.s);render()});
 q('[data-d]').forEach(b=>b.onclick=()=>{day=b.dataset.d;calOpen=false;render()});
 q('[data-r]').forEach(b=>b.onclick=()=>{gR=+b.dataset.r;render(true)});
 bindCharts();
 if($('fso')){$('fso').onclick=()=>openSearch();fitHdr()}
 bindPlans();
 q('[data-cm]').forEach(b=>b.onclick=()=>calMonth(+b.dataset.cm));
 const closeCal=()=>closeCalAnim();
 /* tapping the dimmed page puts the calendar away, as does a swipe up */
 {const cs=$('cs');if(cs)cs.onclick=closeCal}
 q('[data-today]').forEach(b=>b.onclick=()=>{day=todayS;calOpen=false;render()});
 if($('ct'))$('ct').onclick=()=>{if(!calTab()){if(day!==todayS){day=todayS;render()}return}
  if(calOpen){closeCal();return}calOpen=true;const d=new Date(day+'T12:00:00');calY=d.getFullYear();calMo=d.getMonth();render()};
 q('[data-u]').forEach(b=>b.onclick=()=>{if(sub===b.dataset.u)return;subFrom=sub;sub=b.dataset.u;slDir=sub==='trends'?1:-1;scrollTo({top:0,behavior:'instant'});render(true)});
 const wsave=(id,fn)=>{const v=parseFloat($(id).value);if(v>20&&v<400){fn(Math.round(v*100)/100);save();render()}};
 if($('wpl'))$('wpl').onclick=()=>{wopen=!wopen;const w=document.querySelector('.wrw');if(!w){render();if(wopen&&$('wq'))$('wq').focus();return}
  w.classList.toggle('open',wopen);$('wpl').textContent=wopen?'Cancel':'+ Weight';if(wopen)setTimeout(()=>{if($('wq'))$('wq').focus({preventScroll:true})},AN?300:0);else if($('wq'))$('wq').blur()};
 if($('wqs'))$('wqs').onclick=()=>{const v=parseFloat($('wq').value);if(!(v>20&&v<400))return;S.weights[day]=Math.round(v*100)/100;wopen=false;save();const w=document.querySelector('.wrw');if(w)w.classList.remove('open');if($('wq'))$('wq').blur();setTimeout(render,AN?280:0)};
 if(tab==='today'&&sub==='log'){
  $('add').onclick=addEntry;$('ft').onkeydown=e=>{if(e.key==='Enter')addEntry()};
  {const rf=$('rf'),R=recentFoods();rf.innerHTML=R.map((r,i)=>`<button type="button" class="rfb" data-rf="${i}">${esc(r.name)}${r.qty?` <span>${esc(r.qty)}</span>`:''}</button>`).join('');rf.hidden=!R.length;
   q('[data-rf]').forEach(b=>b.onclick=()=>{const r=R[+b.dataset.rf];if(!r||!r.it||$('add').disabled)return;
    /* repeat exactly what was logged before: same amount and nutrition, no new lookup */
    const c=JSON.parse(JSON.stringify(r.it));delete c.gid;delete c.meal;delete c.tip;c.ts=Date.now();(S.logs[day]=S.logs[day]||[]).push(c);NEWW.add(c);save();render();
    const st=$('st');if(st){st.classList.remove('err');st.textContent='Added '+c.name+(c.qty?' · '+c.qty:'')+' · '+r0(c.cal)+' kcal';clearTimeout(stT);stT=setTimeout(()=>{st.textContent=''},2500)}})}
  bindSwipe();
  q('[data-mq]').forEach(b=>b.onclick=e=>{e.stopPropagation();macroPop(+b.dataset.mq)});
  q('[data-ef]').forEach(b=>b.onclick=()=>openEd('f',+b.dataset.ef));
  q('[data-ea]').forEach(b=>b.onclick=()=>openEd('a',+b.dataset.ea));
  q('[data-del]').forEach(b=>b.onclick=()=>{ed=null;delAnim(b,()=>{S.logs[day].splice(+b.dataset.del,gn(S.logs[day],+b.dataset.del));save();render()})});
  q('[data-da]').forEach(b=>b.onclick=()=>{ed=null;delAnim(b,()=>{S.acts[day].splice(+b.dataset.da,1);save();render()})});
  bindEd();
  q('[data-rcf]').forEach(b=>b.onclick=()=>recalcDay(+b.dataset.rcf));
  q('[data-goai]').forEach(b=>b.onclick=()=>{tab='profile';sec='prefs';PD=null;calOpen=false;scrollTo({top:0,behavior:'instant'});render(true)});}
 if(tab==='weight'){
  const twu=v=>{v=Math.max(20,Math.min(300,Math.round(v*100)/100));$('tw').value=weightText(v);$('twi').textContent=twInfo(v)};
  q('[data-st]').forEach(b=>b.onclick=()=>twu((+$('tw').value||curW())+ +b.dataset.st));
  q('[data-tc]').forEach(b=>b.onclick=()=>twu(+b.dataset.tc));
  $('tw').oninput=()=>{$('twi').textContent=twInfo(+$('tw').value)};
  $('tws').onclick=()=>{if(S.profile)wsave('tw',v=>S.profile.tw=v)};
  if($('twc'))$('twc').onclick=()=>{if(S.profile){S.profile.tw=0;save();render()}};
  const sv=$('wsv');if(sv&&WCH){const sel=i=>{if(wsel===WCH.k[i])return;wsel=WCH.k[i];const pt=WCH.pts[i];['wcr','wcg'].forEach(id=>{$(id).setAttribute('cx',pt[0]);$(id).setAttribute('cy',pt[1])});chartReadout($('wrd').parentNode,`<span class="mu" id="wrd">${fmt(wsel)}</span><b id="wrv">${weightText(S.weights[wsel])} kg</b>`)};
   const locate=e=>{const r=sv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*WCH.W;let bi=0,bd=1e9;WCH.pts.forEach((pt,i)=>{const d=Math.abs(pt[0]-x);if(d<bd){bd=d;bi=i}});return bi};
   graphScrub(sv,WCH.k.length,locate,sel,WCH.k.indexOf(wsel));
  }}
 if(tab==='habits'){
  q('[data-hcard]').forEach(c=>c.onclick=e=>{if(e.target.closest('button,input,select,label,.cfm'))return;const h=S.habits.find(x=>x.id===c.dataset.hcard);if(!h||hf)return;hd=h.id;const d=new Date(day+'T12:00:00');hcY=d.getFullYear();hcM=d.getMonth();scrollTo({top:0,behavior:'instant'});slDir=1;render(true)});
  q('[data-hback]').forEach(b=>b.onclick=()=>{hd=null;slDir=-1;render(true)});
  q('[data-hcm]').forEach(b=>b.onclick=()=>{const d=new Date(hcY,hcM+ +b.dataset.hcm,1);hcY=d.getFullYear();hcM=d.getMonth();hmDir=+b.dataset.hcm;render()});
  q('[data-hc]').forEach(b=>b.onclick=()=>{const h=S.habits.find(x=>x.id===b.dataset.hc);if(day<(h.start||'0000')||day>todayS||hlocked(h,day)||!hsch(h,day))return;tkId=h.id;hset(h.id,day,hdone(h,day)?0:h.target)});
  q('[data-hp]').forEach(b=>b.onclick=()=>{const[i,dl]=b.dataset.hp.split(':'),h=S.habits.find(x=>x.id===i);hset(i,day,hv(h,day)+ +dl)});
  q('[data-he]').forEach(b=>b.onclick=()=>{const c=b.closest('.card'),h0=c?c.offsetHeight:0;hf=b.dataset.he;hconf=null;render();const n=$('hn');morphCard(n&&n.closest('.card'),h0,true)});
  q('[data-hpin]').forEach(b=>b.onclick=()=>{const h=S.habits.find(x=>x.id===b.dataset.hpin);h.pin=!h.pin;save();render()});
  if($('hn')){const preview=()=>{$('hem').textContent=$('hemo').value||hEmoji($('hn').value)};preview();$('hn').oninput=preview;$('hemo').onchange=preview;$('hrns').onclick=e=>{const b=e.target.closest('[data-rn]');if(!b)return;const v=b.dataset.rn,on1=v!=='0',on2=v==='2';$('hrn').value=v;
   $('hrns').querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
   $('ht1w').classList.toggle('rdis',!on1);$('ht2w').classList.toggle('rdis',!on2);document.querySelector('[data-tp=\"ht1\"]').disabled=!on1;document.querySelector('[data-tp=\"ht2\"]').disabled=!on2};q('[data-tp]').forEach(b=>b.onclick=()=>openTP(b.dataset.tp))}
  const hclr=id=>Object.keys(S.hlog||{}).forEach(d=>{if(S.hlog[d])delete S.hlog[d][id]});
  const askDlg=(t,msg,ok,fn)=>{if(document.querySelector('.dlg:not(.out)'))return;hconf=null;
   const m=document.createElement('div');m.className='dlg';m.innerHTML='<div class="dlgb" role="alertdialog" aria-modal="true"><h2>'+t+'</h2><div class="mu">'+msg+'</div><div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px"><button class="x" data-dc>Cancel</button><button class="sv dng" data-dok>'+ok+'</button></div></div>';
   const close=()=>closeDlg(m);m.onclick=e=>{if(e.target===m)close()};m.querySelector('[data-dc]').onclick=close;m.querySelector('[data-dok]').onclick=()=>{close();fn()};document.body.appendChild(m)};
  q('[data-hr]').forEach(b=>b.onclick=()=>{const id=b.dataset.hr,h=S.habits.find(x=>x.id===id);if(!h)return;askDlg('Reset progress?','All ticks for \u201c'+esc(h.name)+'\u201d will be cleared and it will restart from today.','Reset',()=>{hclr(id);h.start=todayS;save();render()})});
  q('[data-hd]').forEach(b=>b.onclick=()=>{const id=b.dataset.hd,h=S.habits.find(x=>x.id===id);if(!h)return;askDlg('Delete habit?','\u201c'+esc(h.name)+'\u201d and all its progress will be permanently deleted.','Delete',()=>{S.habits=S.habits.filter(x=>x.id!==id);hclr(id);save();render()})});
  if($('hnew'))$('hnew').onclick=()=>{hf='new';hconf=null;render();const n=$('hn'),f=n&&n.closest('.card');
   if(n){try{n.focus({preventScroll:true})}catch(e){}setTimeout(()=>{try{n.focus({preventScroll:true})}catch(e){}},AN?340:40)}
   scrollTo({top:document.body.scrollHeight,behavior:AN?'smooth':'auto'});morphCard(f,1,true)};if($('hx'))$('hx').onclick=()=>{const f=$('hx').closest('.card'),h0=f?f.offsetHeight:0,id=hf;if(id==='new'&&f&&AN&&f.animate){f.style.overflow='hidden';f.style.pointerEvents='none';const a=f.animate([{height:h0+'px',opacity:1,transform:'none'},{height:'0px',opacity:0,transform:'translateY(14px) scale(.96)',paddingTop:'0px',paddingBottom:'0px'}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});a.onfinish=()=>{hf=false;render()};return}hf=false;render();morphCard(id&&id!=='new'?document.querySelector('[data-hcard="'+id+'"]'):null,h0,false)};
  q('[data-wd]').forEach(b=>b.onclick=()=>{b.classList.toggle('on');if(!document.querySelector('[data-wd].on'))b.classList.add('on')});
  if($('hne'))$('hne').onclick=()=>{const on=!$('hne').classList.contains('on');$('hne').classList.toggle('on',on);$('hne').setAttribute('aria-checked',on);$('hgw').classList.toggle('rdis',on)};
  if($('hs'))$('hs').onclick=()=>{const n=$('hn').value.trim();if(!n)return;const wd=[...document.querySelectorAll('[data-wd].on')].map(b=>+b.dataset.wd);
   const o={name:n.slice(0,40),target:Math.max(1,+$('ht').value||1),start:$('hdt').value||todayS,goal:$('hne').classList.contains('on')?0:Math.max(1,+$('hg').value||30),days:wd.length&&wd.length<7?wd:null,note:($('hnote').value||'').trim().slice(0,500),rn:+$('hrn').value,t1:$('ht1').value||'09:00',t2:$('ht2').value||'20:00'};
   o.emoji=$('hemo').value;
   if(hf==='new'){(S.habits=S.habits||[]).push(Object.assign({id:Date.now().toString(36)},o));ensureNid()}else Object.assign(S.habits.find(x=>x.id===hf),o);const nw=hf==='new';hf=false;save();render();if(nw){const cs=document.querySelectorAll('[data-hcard]');morphCard(cs[cs.length-1],1,false)}}}
 if(tab==='health'){
  q('[data-hk]').forEach(b=>b.onclick=()=>{if(day>todayS)return;const[id,v]=b.dataset.hk.split(':'),H=hlth(),L=H.log[day]=H.log[day]||{};if(L[id]===+v)delete L[id];else L[id]=+v;if(!Object.keys(L).length)delete H.log[day];save();
   const w=b.parentNode,a=hAns(day,id);w.dataset.i=a===1?0:a===0?1:-1;
   w.querySelectorAll('[data-hk]').forEach(x=>{const k=+x.dataset.hk.split(':')[1],on=a===k;x.classList.toggle('on',on);x.classList.toggle('y',on&&k===1);x.classList.toggle('n',on&&k===0)});
   clearTimeout(hkRT);hkRT=setTimeout(()=>render(),430)});
  if($('hked'))$('hked').onclick=()=>{hEdit=!hEdit;render();if(hEdit&&$('hkin'))$('hkin').focus({preventScroll:true})};
  q('[data-hkb]').forEach(b=>b.onclick=()=>{hNewBad=+b.dataset.hkb;const w=b.parentNode;w.dataset.i=hNewBad?0:1;w.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.classList.toggle('y',x===b)})});
  const hkAdd=()=>{const i=$('hkin'),n=(i&&i.value||'').trim().slice(0,40);if(!n)return;const H=hlth();H.items.push({id:'u'+Date.now().toString(36),name:n,e:hEmoji(n)==='🎯'?'📝':hEmoji(n),bad:hNewBad});save();render();if($('hkin'))$('hkin').focus({preventScroll:true})};
  if($('hkadd'))$('hkadd').onclick=hkAdd;if($('hkin'))$('hkin').onkeydown=e=>{if(e.key==='Enter')hkAdd()};
  q('[data-hkm]').forEach(b=>{b.setAttribute('aria-haspopup','dialog');b.onclick=()=>hMenu(b.dataset.hkm,b)});
 }
 if(tab==='profile'){
  q('[data-sec]').forEach(b=>b.onclick=()=>{PD=null;sec=b.dataset.sec;scrollTo({top:0,behavior:'instant'});render(true)});
  q('[data-back]').forEach(b=>b.onclick=()=>{PD=null;sec=null;scrollTo({top:0,behavior:'instant'});render(true)});
  q('[data-kd]').forEach(b=>b.onclick=()=>{if(b.dataset.arm){delete S.kb[b.dataset.kd];save();render();return}b.dataset.arm='1';b.textContent='Tap to confirm';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='Delete'}},2500)});
  q('[data-po]').forEach(b=>b.onclick=()=>b.closest('.pkw').classList.toggle('open'));
  q('[data-pk]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.pk.split(':');PD[k]=k==='goal'?v:+v;b.parentNode.querySelectorAll('.op').forEach(x=>x.classList.toggle('on',x===b));{const w=b.closest('.pkw');w.querySelector('.ps').innerHTML=b.querySelector('.oe').outerHTML+b.querySelector('.ot').outerHTML;w.classList.remove('open')}
   if(k==='goal'){const pg=document.querySelector('[data-pg="pace"]');if(pg)pg.classList.toggle('dim',v==='maintain');const nm=document.getElementById('pnm');if(nm)nm.style.display=v==='maintain'?'inline':'none'}});
  if($('ps'))$('ps').onclick=()=>{const p={name:($('pN').value||'').trim().slice(0,30),sex:$('pS').value,a:+$('pA').value,h:+$('pH').value,w:+$('pW').value,tw:+$('pT').value||0,act:PD.act,goal:PD.goal,pace:PD.pace};
   if(!p.name){const n=$('pN');n.style.borderBottomColor='var(--rd)';n.placeholder='Please enter your name';n.focus();n.oninput=()=>{n.style.borderBottomColor=''};return}
   if(!(p.a>0&&p.h>0&&p.w>0))return;PD=null;S.profile=p;if(!Object.keys(S.weights).length)S.weights[todayS]=p.w;save();sec=null;tab='profile';scrollTo({top:0,behavior:'instant'});render(true)};
  if($('thm'))$('thm').onclick=e=>{const b=e.target.closest('[data-th]');if(!b)return;try{localStorage.setItem('ct1theme',b.dataset.th)}catch(x){}document.documentElement.classList.add('thx');setTimeout(()=>document.documentElement.classList.remove('thx'),500);applyTheme();$('thm').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
  if($('tgD'))$('tgD').onclick=()=>{const on=!isDarkNow();try{localStorage.setItem('ct1theme',on?'dark':'light')}catch(e){}
   document.documentElement.classList.add('thx');setTimeout(()=>document.documentElement.classList.remove('thx'),500);
   applyTheme();const b=$('tgD');if(b){b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}};
  if($('wga'))widgetSettings($('wga'),$('wgn'));
  if($('tgL'))$('tgL').onclick=async()=>{const on=!LK.on,n=$('lkn');
   if(on){const B=await bioOK();if(!B){n.textContent=cap()?'Set up a fingerprint, face or screen lock in your phone settings first.':'App lock works inside the Android app.';return}
    n.textContent='Confirm it is you to turn on app lock…';const r=await authNow('Confirm to turn on app lock');
    if(r!=='ok'){n.textContent=r==='fail'?'Could not verify it is you, so app lock stays off.':'Set up a fingerprint, face or screen lock in your phone settings first.';return}
    n.textContent='App lock is on. Verified with your phone unlock.'}
   else if(cap()){n.textContent='Confirm it is you to turn off app lock…';const r=await authNow('Confirm to turn off app lock');
    if(r==='fail'){n.textContent='Could not verify it is you, so app lock stays on.';return}
    n.textContent='App lock is off.'}
   LK.on=on;localStorage.setItem('ct1lock',on?'1':'0');$('tgL').classList.toggle('on',on)};
  if($('ver')){$('ver').textContent=cap()?'Reading version\u2026':'Running in a browser';
   if(cap()&&cap().App&&cap().App.getInfo)cap().App.getInfo().then(v=>{if($('ver'))$('ver').textContent='Version '+v.version+' \u00b7 build '+v.build}).catch(()=>{if($('ver'))$('ver').textContent='Version unavailable'})}
  if($('gsi'))$('gsi').onclick=gSignIn;if($('gso'))$('gso').onclick=gSignOut;
  const toMain=(s,ms)=>setTimeout(()=>{if(tab==='profile'&&sec===s){PD=null;sec=null;scrollTo({top:0,behavior:'instant'});render(true)}},ms);
  if($('bku'))$('bku').onclick=async()=>{const b=$('bku');if(b.disabled)return;b.disabled=true;
   try{if(GS&&!GS.ready){await gConnect();return}syncMsg='Backing up\u2026';paintSync();if(!tok)await gRefresh();await push()}
   catch(e){syncMsg=e.message==='auth'?'Sign in again to back up':'Offline \u00b7 will back up when connected'}finally{b.disabled=false;paintSync()}};
  if($('bkr'))$('bkr').onclick=async()=>{const b=$('bkr'),t=b.querySelector('b');if(b.disabled)return;
   if(!b.dataset.arm){b.dataset.arm='1';t.textContent='Tap again to restore';t.style.color='var(--rd)';setTimeout(()=>{if(b.isConnected&&!b.disabled){b.dataset.arm='';t.textContent='Restore';t.style.color=''}},3000);return}
   b.disabled=true;syncMsg='Restoring\u2026';paintSync();
   try{if(!tok)await gRefresh();const ok=await pull(true);if(ok)syncMsg='Restored from Google'}catch(e){syncMsg=e.message==='auth'?'Sign in again to restore':'Could not reach Google. Check your connection.'}
   render(true)};
  if($('aiPs'))$('aiPs').onclick=e=>{const b=e.target.closest('[data-ap]');if(!b)return;$('aiP').value=b.dataset.ap;$('aiPs').querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)})};
  if($('ais')){$('ais').onclick=()=>{const k=$('aiK').value.trim()||(AI&&AI.k)||'';if(!k){$('aist').textContent='Paste your API key first';return}AI={p:$('aiP').value,m:$('aiM').value.trim(),k};try{localStorage.setItem('ct1ai',JSON.stringify(AI))}catch(e){}resumeAI();if(navigator.onLine===false){$('aist').textContent='Saved. Pending changes will recalculate when connected.';return}$('aist').textContent='Testing…';aiParse('1 banana').then(r=>{const out=$('aist');if(out)out.textContent=r&&r.fo.length?'Works: '+r.fo[0].name+' '+r0(r.fo[0].cal)+' kcal':'Saved';toMain('ai',1400)}).catch(e=>{const out=$('aist');if(out)out.textContent='Saved, but the test failed ('+(e.message||e)+'). Check the key and model name.'})};$('aic').onclick=()=>{AI=null;try{localStorage.removeItem('ct1ai')}catch(e){}render()};}
 }
}
document.querySelectorAll('nav [data-t]').forEach(b=>b.onclick=()=>{if(b.dataset.t==='profile'&&tab==='profile'&&sec&&S.profile){sec=null;PD=null;scrollTo({top:0,behavior:'instant'});render(true);return}if(tab===b.dataset.t&&scrollY>4&&!calOpen){scrollTo({top:0,behavior:'smooth'});return}tab=b.dataset.t;hd=null;calOpen=false;scrollTo({top:0,behavior:'instant'});render(true)});
document.getElementById('add').onclick=addEntry;document.getElementById('ft').onkeydown=e=>{if(e.key==='Enter')addEntry()};
let dkIO=null,DOCK='';
/* Calorie card on scroll: the journal pushes it shut bottom-up. Scrolling back
   slides the lower section down, drawing the top half open from its top edge. */
function dockSync(){const c=document.getElementById('gsk'),d=document.getElementById('dock');
 removeEventListener('scroll',dockSync.f,{passive:true});removeEventListener('resize',dockSync.r);
 if(dockSync.o){dockSync.o.disconnect();dockSync.o=null}
 if(d){d.classList.remove('show');d.innerHTML=''}
 document.documentElement.classList.remove('cfold');
 if(!c||tab!=='today'||sub!=='log')return;
 const card=c.querySelector('.gcd'),sn=document.getElementById('gsn'),gt=c.querySelector('.gti'),gl=c.querySelector('.gci'),journal=c.parentElement.querySelector('.ents');
 if(!card||!sn||!gt||!gl)return;
 let on=null,lastY=scrollY,openH=0,shutH=0,foldH=0,stickyTop=0,journalInset=0,journalTop=0,measuredW=0,measuredH=0,docH=0,canFold=true;
 /* Keep the trigger in document coordinates so the journal's animated movement
    cannot immediately reverse the fold. */
 const R=document.documentElement;
 const measure=()=>{const was=c.classList.contains('fold'),wasPull=c.classList.contains('pull');
  measuredW=innerWidth;measuredH=innerHeight;
  /* The keyboard resizes Android WebViews, but must not resize the card behind a popup. */
  if(!document.querySelector('.dlg')&&!isF(document.activeElement))R.style.setProperty('--card-vh',innerHeight/100+'px');
  c.classList.add('gm');c.classList.remove('fold','pull');R.classList.remove('cfold');
  docH=R.scrollHeight;R.style.setProperty('--doc-h',docH+'px');R.classList.add('cfold');
  /* the two halves at their natural size, so the max-height ceilings are exact */
  R.style.setProperty('--th',gt.offsetHeight+'px');R.style.setProperty('--clh',gl.offsetHeight+'px');
  openH=card.offsetHeight;
  if(journal)journalTop=journal.getBoundingClientRect().top+scrollY;
  c.classList.add('fold');shutH=card.offsetHeight;
  /* Put the real state back and FLUSH IT while .gm still has transitions off. Without
     this read the last committed style is the collapsed one, so re-enabling
     transitions starts a 0 -> full animation: the card would animate itself open on
     every single render. */
  c.classList.toggle('fold',was);c.classList.toggle('pull',wasPull);void card.offsetHeight;
  c.classList.remove('gm');
  /* --fh lives on the root because the spacer is the card's sibling, not its child */
  foldH=Math.max(0,openH-shutH);
  R.style.setProperty('--fh',foldH+'px');
  /* Match the card's resting position so it does not shift when it becomes sticky. */
  stickyTop=document.querySelector('header').getBoundingClientRect().bottom+
   (parseFloat(getComputedStyle(c.parentElement).paddingTop)||0);
  if(journal)journalInset=(parseFloat(getComputedStyle(journal).paddingTop)||0)+
   (parseFloat(getComputedStyle(journal,'::before').paddingTop)||0);
  c.style.top=stickyTop+'px';
  /* Fold only when the page, once folded, is still long enough to stay past the trigger.
     Then no slack has to be added below the content (which showed up as empty space at the
     end of the journal); a short page simply keeps the card open. */
  const trig=journal?journalTop+journalInset-stickyTop-openH/2:64;
  canFold=docH-foldH-innerHeight>=trig+4;
  R.style.setProperty('--doc-h',(canFold?Math.ceil(trig+innerHeight+4):0)+'px')};
 const atJournal=y=>canFold&&(journal?journalTop-y+journalInset<=stickyTop+openH/2:y>64);
 const clipJournal=()=>{if(journal)journal.style.setProperty('--journal-clip',
  Math.max(0,c.getBoundingClientRect().bottom+(parseFloat(getComputedStyle(c).marginBottom)||0)-journal.getBoundingClientRect().top)+'px')};
 /* Both directions use the same timed CSS transition, independent of scroll speed. */
 const paint=()=>{const y=scrollY,up=y<lastY,down=y>lastY,touring=!!document.getElementById('tour');
  if(on===null||touring){on=touring?false:atJournal(y);c.classList.add('gm');sn.classList.add('settled');
   c.classList.toggle('fold',on);sn.classList.toggle('on',on);void card.offsetHeight;
   c.classList.remove('gm');sn.classList.remove('settled')}
  else if(on&&up&&!atJournal(y)){on=false;c.classList.remove('settled','fold');sn.classList.remove('settled','on')}
  else if(!on&&down&&atJournal(y)){on=true;c.classList.remove('settled');sn.classList.remove('settled');c.classList.add('fold');sn.classList.add('on')}
  lastY=y;clipJournal()};
 c.onclick=e=>{if(c.classList.contains('fold')&&!e.target.closest('button,input'))scrollTo({top:0,behavior:'smooth'})};
 dockSync.f=paint;
 dockSync.r=()=>{if((document.querySelector('.dlg')&&innerWidth===measuredW)||(innerWidth===measuredW&&innerHeight===measuredH))return;measure();paint()};
 addEventListener('scroll',dockSync.f,{passive:true});addEventListener('resize',dockSync.r);
 window.__tick=paint;measure();on=null;paint();
 if(journal){dockSync.o=new ResizeObserver(clipJournal);dockSync.o.observe(card)}}
document.getElementById('lku').onclick=unlock;
window.addEventListener('focus',()=>{if(refreshWidgetSettings)refreshWidgetSettings()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){lockNudge();bkFlush();if(LK.on&&cap()&&!LK.busy){LK.hid=Date.now();lockUI(true)}return}
 applyTheme();
 const n=iso(new Date());if(n!==todayS){if(day===todayS)day=n;todayS=n;render()}
 if(refreshWidgetSettings)refreshWidgetSettings();
 if(LK.busy)return;
 if(LK.on&&cap()&&LK.hid&&Date.now()-LK.hid>LKMS&&Date.now()>LK.grace){LK.hid=0;lockUI(true,'Locked');unlock()}else if(LK.hid){LK.hid=0;lockUI(false)}
 notify();setTimeout(notify,1500);resumeAI()});
if(LK.on&&cap()){lockUI(true,'Locked');unlock()}
async function lockNudge(){try{if(LK.on||localStorage.getItem('ct1lkn')||!S.profile||Date.now()<LK.grace)return;const LN=cap()&&cap().LocalNotifications;if(!LN)return;localStorage.setItem('ct1lkn','1');await LN.schedule({notifications:[{id:7001,title:'🔒 Protect your data',body:'App lock is off. Turn it on in Settings › App settings.',channelId:'habits',smallIcon:'ic_stat_cal',iconColor:'#7A6FD6',schedule:{at:new Date(Date.now()+2500)}}]})}catch(e){}}
function backListen(){const P=cap();if(!P||!P.App)return;
 P.App.addListener('backButton',()=>{
  if(document.getElementById('tour')){if(TR.i>0)trGo(TR.i-1);else trEnd();return}
  if(DP){dpClose();return}
  if(document.querySelector('#hpop:not(.out)')){hMenuClose();return}
  {const dg=document.querySelector('.dlg:not(.out) [data-dc]');if(dg){dg.click();return}}
  if(document.getElementById('msh')){mshClose();return}
  const lk=document.getElementById('lk');if(lk&&lk.classList.contains('show')){if(P.App.minimizeApp)P.App.minimizeApp();return}
  if(document.body.classList.contains('onb')){if(OB&&OB.s>0){OB.s--;obRender();return}if(P.App.minimizeApp)P.App.minimizeApp();return}
  if(calOpen){calOpen=false;render();return}
  if(ed){ed=null;render();return}
  if(hd){hd=null;slDir=-1;render(true);return}
  if(hf){hf=false;render();return}
  if(wopen){wopen=false;render();return}
  if(tab==='profile'&&sec&&S.profile){sec=null;PD=null;scrollTo({top:0,behavior:'instant'});render(true);return}
  if(tab==='today'&&sub==='trends'){subFrom=sub;sub='log';slDir=-1;scrollTo({top:0,behavior:'instant'});render(true);return}
  if(tab!=='today'&&S.profile){tab='today';scrollTo({top:0,behavior:'instant'});render(true);return}
  if(day!==todayS){day=todayS;render();return}
  P.App.exitApp()})}

/* scroll reveal: hide only what is below the fold at render time, reveal on entry via IntersectionObserver */
/* habit edit: the card grows/shrinks to its new height, and the form fields cascade in */
function morphCard(el,h0,cascade){if(!el||!AN||!el.animate)return;const h1=el.offsetHeight;
 el.classList.remove('rv');
 if(h0&&Math.abs(h1-h0)>3){el.style.overflow='hidden';const a=el.animate([{height:h0+'px'},{height:h1+'px'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'});a.onfinish=a.oncancel=()=>{el.style.overflow=''}}
 el.animate([{opacity:.4,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'});
 if(cascade)Array.from(el.children).forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,delay:90+i*55,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
 else{const d=el.querySelector('.bar i');if(d)d.animate([{width:'0%'},{width:getComputedStyle(d).width}],{duration:600,delay:120,easing:'cubic-bezier(.2,.7,.2,1)'})}}
/* the page ends right where the fixed bottom controls begin, so the last thing you can scroll to (the quote) sits just above them */
function padSync(){const vis=e=>!!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;let top=innerHeight;
 /* resting position: ignore the slide-away offset of the bottom controls, even mid-animation */
 const ty=e=>{const t=getComputedStyle(e).transform;return t&&t!=='none'?new DOMMatrix(t).m42:0},rt=(e,box=e)=>e.getBoundingClientRect().top-ty(box);
 const ib=document.getElementById('ib');if(vis(ib))[...ib.children].forEach(c=>{if(!c.hidden&&c.offsetHeight&&getComputedStyle(c).display!=='none'){top=Math.min(top,rt(c,ib))}});
 const hbe=document.getElementById('hb'),hb=document.querySelector('#hb button');if(vis(hbe)&&hb)top=Math.min(top,rt(hb,hbe));
 const nv=document.querySelector('nav'),nt=vis(nv)?rt(nv):innerHeight;top=Math.min(top,nt);
 document.documentElement.style.setProperty('--dkh',Math.max(0,Math.ceil(innerHeight-top))+16+'px');
 let pb=Math.max(0,Math.round(innerHeight-top+10));const hide=vis(nv)||(vis(ib)&&tab==='today')||vis(document.getElementById('hb'));
 if(hide){const a=document.getElementById('app');let bot=0;if(a)[...a.children].forEach(c=>{const r=c.getBoundingClientRect();if(r.height)bot=Math.max(bot,r.bottom+scrollY)});
  /* the menu slides away together with the bars, so the page ends just above the screen edge */
  const small=16;if(bot+small-innerHeight>110)pb=small}
 /* too short to end at the screen edge: the bars stay put, so no empty space opens where they were */
 padSync.keep=pb>16;
 document.documentElement.style.setProperty('--pb',pb+'px')}
addEventListener('resize',()=>{if(!document.body.classList.contains('kb'))padSync()});
/* food input bar and bottom menu: slide away together while scrolling down, comes back after a clear scroll up or at the top */
{let ly=scrollY,acc=0,rq=0;const B=document.body;
 /* direction is measured over a whole gesture (acc), so fling bounces and tiny reversals do not flip it */
 const ibRun=()=>{rq=0;const y=scrollY,dy=y-ly;ly=y;
  const busy=B.classList.contains('touring')||B.classList.contains('kb')||(document.activeElement&&document.activeElement.id==='ft');
  if(busy||y<40||padSync.keep){acc=0;B.classList.remove('ibh');return}
  if(dy===0)return;if((dy>0)!==(acc>0))acc=0;acc+=dy;
  if(acc>24)B.classList.add('ibh');else if(acc<-48)B.classList.remove('ibh')};
 addEventListener('scroll',()=>{if(!rq)rq=requestAnimationFrame(ibRun)},{passive:true});
 let was=false;new MutationObserver(()=>{const h=B.classList.contains('ibh')&&!B.classList.contains('kb');if(h!==was){was=h;applyTheme(true)}}).observe(B,{attributes:true,attributeFilter:['class']})}
/* swipe left = next day, swipe right = previous day (not on journal cards, which swipe to delete, or on charts and inputs) */
const calTab=()=>!(tab==='profile'||(tab==='today'&&sub==='trends')||(tab==='habits'&&hd));
function calMonth(n){const d=new Date(calY,calMo+n,1);calY=d.getFullYear();calMo=d.getMonth();calDir=n;render()}
function openCal(){if(calOpen||!calTab())return;calOpen=true;const d=new Date(day+'T12:00:00');calY=d.getFullYear();calMo=d.getMonth();render()}
function closeCalAnim(){if(!calOpen||closeCalAnim.b)return;const w=document.getElementById('calw');
 if(AN&&w&&w.firstChild){closeCalAnim.b=1;w.classList.add('out');setTimeout(()=>{closeCalAnim.b=0;w.classList.remove('out');calOpen=false;render()},270)}else{calOpen=false;render()}}
/* push the open calendar back up to put it away, the same gesture that pulled it down */
{let cx=0,cy=0,ct=0,on=false;
 document.addEventListener('touchstart',e=>{on=false;if(!calOpen||e.touches.length!==1)return;const t=e.target;
  if(t.closest&&t.closest('button,input,select'))return;on=true;cx=e.touches[0].clientX;cy=e.touches[0].clientY;ct=Date.now()},{passive:true});
 document.addEventListener('touchend',e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-cx,dy=t.clientY-cy;
  if(Date.now()-ct>700)return;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){calMonth(dx<0?1:-1);return}
  if(dy<-55)closeCalAnim()},{passive:true})}
let swB=false;
function slideDay(dir){const a=document.getElementById('app'),nd=shift(day,dir);
 if(nd>shift(todayS,7))return;
 const go=()=>{day=nd;wopen=false;slDir=dir;render()};
 if(!AN||!a.animate||swB)return go();
 swB=true;const an=a.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translate3d('+(-dir*40)+'px,0,0)'}],{duration:160,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
 const fin=()=>{swB=false;try{an.cancel()}catch(e){}go()};an.onfinish=fin;an.oncancel=()=>{swB=false};setTimeout(()=>{if(swB)fin()},320)}
{let sx=0,sy=0,st=0,ok=false,pullTop=false;
 document.addEventListener('touchstart',e=>{ok=false;if(e.touches.length!==1)return;const t=e.target;
  if(!((tab==='today'&&sub==='log')||tab==='weight'||tab==='health'||(tab==='habits'&&!hd&&!hf)))return;
  if(t.closest&&t.closest('#tour,#wsv,.tch,.hpc,input,textarea,select,.strip,#ib,nav,#hb,#msh,#hpop,#dp,#lt,.dlg,#calw,.editing,#ut,header,#sp,#wl,#ob'))return;
  if(DP||ed||calOpen||isF(document.activeElement))return;ok=true;pullTop=scrollY<=2;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now()},{passive:true});
 document.addEventListener('touchend',e=>{if(!ok)return;ok=false;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  /* pull down from the top of the Calorie page: open the calendar */
  if(calTab()&&pullTop&&scrollY<=2&&dy>80&&Math.abs(dx)<dy*.6){openCal();return}
  if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2||Date.now()-st>700)return;
  slideDay(dx<0?1:-1)},{passive:true})}
function gSync(){document.body.dataset.tab=tab;document.body.classList.remove('ibh');padSync();const m=document.getElementById('app');if(m)m.style.minHeight='';const hb=Math.round(document.querySelector('header').getBoundingClientRect().bottom);document.documentElement.style.setProperty('--hb',hb+'px');dockSync()}
{const _r=render;render=function(f){_r(f);gSync();obSync();if(document.getElementById('tour'))trResize()}}
/* ---- date picker sheet: replaces every native <input type=date> with a chip that opens the app's own calendar ---- */
const CALI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
const fmtL=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
function enhanceDates(root){(root||document).querySelectorAll('input[type=date]').forEach(inp=>{const v=inp.value||todayS,lb=inp.closest('label');
 const h=document.createElement('input');h.type='hidden';h.id=inp.id;h.value=v;if(inp.min)h.dataset.min=inp.min;if(inp.max)h.dataset.max=inp.max;h.dataset.title=lb?(lb.firstChild&&lb.firstChild.nodeType===3?lb.firstChild.textContent.trim():'Pick a date'):'Pick a date';
 const b=document.createElement('button');b.type='button';b.className='tchip dpb';b.dataset.dp=inp.id;b.innerHTML=CALI+'<b>'+fmtL(v)+'</b>';inp.replaceWith(h,b)})}
let DP=null;
function dpOpen(id){const h=document.getElementById(id);if(!h)return;const v=h.value||todayS;DP={id,v,y:+v.slice(0,4),m:+v.slice(5,7)-1,min:h.dataset.min||'',max:h.dataset.max||''};
 let w=document.getElementById('dp');if(!w){w=document.createElement('div');w.id='dp';document.body.appendChild(w)}
 w.innerHTML=`<div class="dps"></div><div class="dpc" role="dialog" aria-modal="true" aria-label="${esc(h.dataset.title||'Pick a date')}"><div class="dph"><b>${esc(h.dataset.title||'Pick a date')}</b><span id="dpv"></span></div><div id="dpg"></div><div class="dpf"><button type="button" class="x" id="dpt">Today</button><span style="flex:1"></span><button type="button" class="x" id="dpx">Cancel</button><button type="button" class="sv" id="dpo">Done</button></div></div>`;
 dpPaint();requestAnimationFrame(()=>w.classList.add('show'));
 w.querySelector('.dps').onclick=dpClose;w.querySelector('#dpx').onclick=dpClose;
 w.querySelector('#dpt').onclick=()=>{DP.v=todayS;DP.y=+todayS.slice(0,4);DP.m=+todayS.slice(5,7)-1;dpPaint()};
 w.querySelector('#dpo').onclick=()=>{const h2=document.getElementById(DP.id);if(h2){h2.value=DP.v;const b=document.querySelector(`[data-dp="${DP.id}"] b`);if(b)b.textContent=fmtL(DP.v);h2.dispatchEvent(new Event('change',{bubbles:true}))}dpClose()}}
function dpPaint(){const g=document.getElementById('dpg');if(!g||!DP)return;const first=new Date(DP.y,DP.m,1),n=new Date(DP.y,DP.m+1,0).getDate();let c='<i></i>'.repeat(first.getDay());
 for(let d=1;d<=n;d++){const k=iso(new Date(DP.y,DP.m,d,12)),off=(DP.min&&k<DP.min)||(DP.max&&k>DP.max);c+=`<button type="button" class="cd${k===DP.v?' sel':''}${k===todayS?' td':''}" data-k="${k}"${off?' disabled':''}>${d}</button>`}
 g.innerHTML=`<div class="row sp dpm"><button type="button" class="g" data-mv="-1" aria-label="Previous month">‹</button><span>${first.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</span><button type="button" class="g" data-mv="1" aria-label="Next month">›</button></div><div class="cw">${'SMTWTFS'.split('').map(x=>`<span>${x}</span>`).join('')}</div><div class="cg">${c}</div>`;
 document.getElementById('dpv').textContent=fmtL(DP.v);
 g.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{DP.v=b.dataset.k;dpPaint()});
 g.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{DP.m+=+b.dataset.mv;if(DP.m<0){DP.m=11;DP.y--}if(DP.m>11){DP.m=0;DP.y++}dpPaint()})}
function dpClose(){const w=document.getElementById('dp');DP=null;if(!w)return;w.classList.remove('show');setTimeout(()=>{if(!DP)w.remove()},AN?300:0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dp]');if(b){e.preventDefault();dpOpen(b.dataset.dp)}});
{const _r2=render;render=function(f){_r2(f);enhanceDates()}}
(function(){if(S.nm2)return;try{Object.keys(S.logs||{}).forEach(d=>(S.logs[d]||[]).forEach(it=>{if(it&&it.qty)it.qty=bowlify(it.qty)}));S.nm2=1;persist()}catch(e){}})();
(function(){if(S.nm1)return;try{const UWR=/\b(katori|bowl|cup|plate|glass|serving|portion|piece|slice)s?\b/i,kb=S.kb||{},ren={};
 Object.keys(kb).forEach(k=>{const e=kb[k];if(!UWR.test(k+' '+(e.n||'')))return;const nk2=nk(cleanName(e.n||k));if(!nk2||nk2===k)return;delete kb[k];e.n=cleanName(e.n||k);ren[k]=nk2;
  if(kb[nk2]){const t=kb[nk2];t.al=[...new Set([...(t.al||[]),...(e.al||[]),k])]}else{e.al=[...new Set([...(e.al||[]),k])];kb[nk2]=e}});
 Object.keys(S.logs||{}).forEach(d=>(S.logs[d]||[]).forEach(it=>{if(!it)return;if(it.name&&UWR.test(it.name))it.name=cleanName(it.name);if(it.kbk&&ren[it.kbk])it.kbk=ren[it.kbk];if(it.key&&UWR.test(it.key))it.key=nk(cleanName(it.key))}));
 S.nm1=1;persist()}catch(e){}})();
/* My foods saved before the egg fix: an egg-white entry stored under the plain "egg" key made "2 eggs" log as egg whites. Move it to "egg white". */
(function(){if(S.nm3)return;try{const kb=S.kb||{};Object.keys(kb).forEach(k=>{const e=kb[k],wh=EGW.test(String(e.n||''));
  if(EGG.test(k)&&!/white/.test(k)&&wh){delete kb[k];e.al=(e.al||[]).filter(a=>/white/.test(a)||!EGG.test(a));if(!kb['egg white'])kb['egg white']=e}
  else if(e.al)e.al=e.al.filter(a=>!EGG.test(a)||(/white/.test(a)===(wh||/white/.test(k))))});S.nm3=1;persist()}catch(e){}})();
gListen();backListen();notifListen();render(true);notify();gResume();resumeAI();addEventListener('online',resumeAI);addEventListener('online',()=>{if(S.user&&GS&&!tok)gResume();else bkFlush()});
/* First launch uses sign-in/setup; returning users get the greeting. */
(function(){
 const logo=OBLOGO;
 const mk=(id,html)=>{const d=document.createElement('div');d.id=id;d.innerHTML=html;document.body.appendChild(d);return d};
 const fade=(d,ms)=>{d.classList.add('out');applyTheme();setTimeout(()=>d.remove(),ms||380)};
 if(S.profile){
   const d=mk('sp','<div class="wlg">'+logo+'</div><div class="spt">'+greetMsg()+'</div><div class="spb"><i></i><i></i><i></i></div>');
   applyTheme();setTimeout(()=>fade(d,330),3170)}
})();

/* =====================================================================
   Guided tour. Runs once after the profile is set up, and can be replayed
   from Profile. Each step may switch tab first, then lights up one element
   and explains it. A step whose element is not on screen (an empty journal,
   no quick-add chips yet) still shows, centred, so nothing goes unexplained.
   ===================================================================== */
const TOUR=[
 {t:'Welcome to Nourish',b:'A quick run through the things worth knowing. Under a minute, and you can leave at any point.'},
 {tab:'today',sub:'log',sel:'nav',t:'Five tabs',b:'<em>Calorie</em> for food and exercise, <em>Weight</em> for your trend and BMI, <em>Habits</em> for daily streaks, <em>Health</em> for how you feel, <em>Settings</em> for your profile and backup.'},
 {tab:'today',sub:'log',sel:'#gsk .gcd',t:'Your day in one card',b:'What is left, what you ate, what you burned, and the four macro bars. The figure counts down from <em>goal + exercise − eaten</em>, worked out from your weight on that day. Tap a macro bar for foods that would close the gap.'},
 {tab:'today',sub:'log',sel:'#ib .sb',t:'Type food in plain words',b:'<em>145 g rice plus 60 g egg burji plus fish curry</em> becomes three entries, each with its own calories. Exercise goes in the same box — “table tennis 45 min” — and is added to your budget.'},
 {tab:'today',sub:'log',sel:'.ents .item',t:'Your meals',b:'Entries group into meals, each with its own total. Double-tap an entry to edit or delete it, and swipe left or right anywhere to change day.'},
 {tab:'today',sub:'log',sel:'#gsk .wact',t:'Search, Plan and Weight',b:'<em>Search</em> looks up a food before you eat it, or compares two. <em>Plan</em> builds a named day you can apply to any date. <em>+ Weight</em> records a weigh-in without touching earlier days.'},
 {tab:'today',sub:'trends',sel:'.seg',t:'Trends',b:'The same tab, switched to graphs: calories against your goal, macros, fiber, sugar and weight over 7 or 30 days. Drag across any graph to read a single day.'},
 {tab:'habits',sel:'#hnew',t:'Habits and Health',b:'Habits keeps a streak and a month of squares for anything you do daily. The <em>Health</em> tab is a yes/no check-in on how you feel, with thirty days of history so patterns show up. Everything works offline — <em>Settings</em> has your profile, backup and the app settings.'},
];
let TR=null;
const trSeen=()=>{try{return !!S.tourSeen||localStorage.getItem('ct1tour')==='1'}catch(e){return true}};
const trMark=()=>{S.tourSeen=true;save();try{localStorage.setItem('ct1tour','1')}catch(e){}};
const trWait=ms=>new Promise(r=>setTimeout(r,ms));
function trPlace(el){if(!TR)return;const o=TR.o,c=TR.c,sp=TR.sp;
 const v=window.visualViewport,rs=getComputedStyle(document.documentElement);
 const leftEdge=(v?v.offsetLeft:0)+(parseFloat(rs.paddingLeft)||0)+10,
  rightEdge=(v?v.offsetLeft+v.width:innerWidth)-(parseFloat(rs.paddingRight)||0)-10,
  topEdge=(v?v.offsetTop:0)+(parseFloat(rs.paddingTop)||0)+10,
  bottomEdge=(v?v.offsetTop+v.height:innerHeight)-(parseFloat(rs.paddingBottom)||0)-10;
 c.style.maxHeight=Math.max(0,bottomEdge-topEdge)+'px';
 c.style.maxWidth=Math.max(0,rightEdge-leftEdge)+'px';
 c.style.transform='none';
 const vis=el&&el.getClientRects().length&&(()=>{const b=el.getBoundingClientRect();
  return b.width>=24&&b.height>=16&&b.bottom>topEdge&&b.top<bottomEdge&&b.right>leftEdge&&b.left<rightEdge})();
 const ch=c.offsetHeight,cw=c.offsetWidth,gap=12;
 let top=(topEdge+bottomEdge-ch)/2,left=(leftEdge+rightEdge-cw)/2;
 o.classList.toggle('nos',!vis);
 if(!vis){
  sp.style.left=(leftEdge+rightEdge)/2+'px';sp.style.top=(topEdge+bottomEdge)/2+'px';
  sp.style.width='0px';sp.style.height='0px';
 }else{
 /* the cutout borrows the element's own corner radius, so the highlight hugs it */
 try{const br=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;
  sp.style.setProperty('--trr',Math.min(26,Math.max(10,br+6))+'px')}catch(e){}
 const r=el.getBoundingClientRect(),pad=6;
 const sl=Math.max(leftEdge-4,r.left-pad),sr=Math.min(rightEdge+4,r.right+pad);
 const stp=Math.max(topEdge-4,r.top-pad),sbt=Math.min(bottomEdge+4,r.bottom+pad);
 sp.style.left=sl+'px';sp.style.top=stp+'px';
 sp.style.width=Math.max(0,sr-sl)+'px';sp.style.height=Math.max(0,sbt-stp)+'px';
 const below=sbt+gap+ch<=bottomEdge,above=stp-gap-ch>=topEdge;
 if(!below&&!above){
  /* a short screen, usually landscape: put the card beside what it is pointing at */
  const rr=rightEdge-sr-gap,lr=sl-gap-leftEdge;
  if(Math.max(rr,lr)>=cw){left=rr>=cw?sr+gap:sl-gap-cw;top=stp+(sbt-stp)/2-ch/2}
  else{left=sl+(sr-sl)/2-cw/2;top=bottomEdge-ch}}
 else{top=below?sbt+gap:stp-gap-ch;left=sl+(sr-sl)/2-cw/2}
 }
 top=Math.max(topEdge,Math.min(bottomEdge-ch,top));
 left=Math.max(leftEdge,Math.min(rightEdge-cw,left));
 c.style.left=left+'px';c.style.top=top+'px'}
async function trGo(i){if(!TR)return;
 if(i<0)i=0;
 if(i>=TOUR.length)return trEnd();
 const tr=TR,step=++tr.step,active=()=>TR===tr&&tr.step===step;
 tr.i=i;const st=TOUR[i];
 tr.c.querySelectorAll('button').forEach(b=>b.disabled=true);
 if(st.tab&&(tab!==st.tab||(st.sub&&sub!==st.sub)||sec||hd)){
  tab=st.tab;if(st.sub)sub=st.sub;sec=null;PD=null;hd=null;hf=null;calOpen=false;wopen=false;
  scrollTo({top:0,behavior:'instant'});render(true);await trWait(AN?330:10)}
 if(!active())return;
 let el=st.sel?document.querySelector(st.sel):null;
 if(el&&el.getClientRects().length&&el.scrollIntoView){
  const r=el.getBoundingClientRect();
  if(!el.closest('nav,#ib,#hb')&&(r.top<70||r.bottom>innerHeight-150)){
   el.scrollIntoView({block:'center',behavior:'instant'});await trWait(AN?360:20)}}
 if(!active())return;
 const last=i===TOUR.length-1;
 TR.c.innerHTML=`<div class="trn"><span>${i+1} of ${TOUR.length}</span><i><b style="width:${Math.round((i+1)/TOUR.length*100)}%"></b></i></div>`+
  `<div class="trt"><h3>${st.t}</h3><p>${st.b}</p></div>`+
  `<div class="trb"><button type="button" class="trk" data-tr="end">${last?'':'Skip tour'}</button><span style="flex:1"></span>`+
  `${i?'<button type="button" class="trp" data-tr="prev">Back</button>':''}`+
  `<button type="button" class="trx" data-tr="${last?'end':'next'}">${last?'Finish':'Next'}</button></div>`;
 TR.c.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{
  const a=b.dataset.tr;if(a==='next')trGo(TR.i+1);else if(a==='prev')trGo(TR.i-1);else trEnd()});
 /* let the browser lay the new card out before anything is measured */
 await new Promise(r=>requestAnimationFrame(()=>r()));
 if(!active())return;
 el=st.sel?document.querySelector(st.sel):null;
 trPlace(el);
 TR.c.querySelector('.trt').scrollTop=0;
 /* one pulse per step: re-trigger the animation now the cutout is in place */
 try{const sp=TR.sp;sp.style.animation='none';void sp.offsetWidth;sp.style.animation=''}catch(e){}
 const nx=TR.c.querySelector('.trx');if(nx)nx.focus({preventScroll:true})}
function trEnd(){if(!TR)return;const o=TR.o;TR=null;trMark();
 removeEventListener('resize',trResize);removeEventListener('scroll',trResize);
 if(window.visualViewport){visualViewport.removeEventListener('resize',trResize);visualViewport.removeEventListener('scroll',trResize)}
 document.body.classList.remove('touring');o.remove();
 tab='today';sub='log';sec=null;hd=null;scrollTo({top:0,behavior:'instant'});render(true)}
function trResize(){if(!TR||TR.frame)return;const tr=TR;
 tr.frame=requestAnimationFrame(()=>{tr.frame=null;if(TR!==tr)return;
  const st=TOUR[tr.i];trPlace(st.sel?document.querySelector(st.sel):null)})}
function tourStart(){if(TR||document.getElementById('tour'))return;
 if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
 document.body.classList.add('touring');document.body.classList.remove('ibh','kb','kbi');
 scrollTo({top:0,behavior:'instant'});
 const o=document.createElement('div');o.id='tour';
 o.innerHTML='<div class="trs"></div><div class="trc" role="dialog" aria-modal="true" aria-live="polite"></div>';
 document.body.appendChild(o);
 TR={o,sp:o.querySelector('.trs'),c:o.querySelector('.trc'),i:0,step:0};
 const hold=e=>{if(!e.target.closest('.trt'))e.preventDefault()};
 o.addEventListener('touchmove',hold,{passive:false});o.addEventListener('wheel',hold,{passive:false});
 o.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();trEnd()}
  else if(e.key==='ArrowRight'){e.preventDefault();trGo(TR.i+1)}
  else if(e.key==='ArrowLeft'){e.preventDefault();trGo(TR.i-1)}
  else if(e.key==='Tab'){const a=[...o.querySelectorAll('button')].filter(x=>x.getClientRects().length);
   if(!a.length)return;const f=a[0],l=a[a.length-1];
   if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus()}
   else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus()}}};
 addEventListener('resize',trResize);addEventListener('scroll',trResize,{passive:true});
 if(window.visualViewport){visualViewport.addEventListener('resize',trResize);visualViewport.addEventListener('scroll',trResize)}
 trGo(0)}
/* first run: wait until the welcome, onboarding and lock screens are out of the way */
function tourMaybe(n){if(TR||trSeen()||!S.profile)return;
 /* the lock screen and the greeting are always in the DOM; they fade rather than unmount */
 const shown=e=>{if(!e||!e.getClientRects().length)return false;const c=getComputedStyle(e);
  return c.visibility!=='hidden'&&c.display!=='none'&&parseFloat(c.opacity||'1')>.05};
 const busy=['#wl','#sp','#ob','#lk','.dlg','.plsh'].some(q=>shown(document.querySelector(q)));
 if(busy)return (n||0)<40?setTimeout(()=>tourMaybe((n||0)+1),500):undefined;
 tourStart()}
setTimeout(()=>tourMaybe(0),1200);

/* ---- portrait <-> landscape: relayout once, and animate the swap ---- */
(function(){let last=innerWidth>innerHeight,t=null;
 function swap(){const now=innerWidth>innerHeight;if(now===last)return;last=now;
  document.body.classList.add('orot');
  const run=()=>{try{render(true)}catch(e){}
   if(AN&&document.body.animate&&!document.getElementById('tour')){const els=[document.querySelector('header'),document.getElementById('app'),document.querySelector('nav')].filter(Boolean);
    els.forEach((e,i)=>{try{e.animate([{opacity:.25,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:400,delay:i*45,easing:'cubic-bezier(.2,.84,.26,1)',fill:'backwards'})}catch(x){}})}
   setTimeout(()=>document.body.classList.remove('orot'),520)};
  requestAnimationFrame(run)}
 addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(swap,60)});
 const mq=matchMedia('(orientation:portrait)');
 if(mq.addEventListener)mq.addEventListener('change',()=>{clearTimeout(t);t=setTimeout(swap,60)})})();
