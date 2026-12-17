/* Nourish · Native side: logging reminders, home-screen widget, pinned notification */
/* logging reminders, rescheduled every time the app opens or something is saved:
   7101 fires the morning after a whole day without opening the app (opening it pushes it forward again);
   7102 / 7103 nudge at 8 pm on a day with nothing logged (today, and tomorrow in case the app is not opened) */
const remOn=()=>{try{return localStorage.getItem('ct1rem')!=='0'}catch(e){return true}};
async function remindSync(LN){const on=remOn()&&!!S.profile,logged=d=>!!(S.logs[d]&&S.logs[d].length),sig=JSON.stringify([on,todayS,logged(todayS)]);
 if(sig===localStorage.getItem('ct1rsig'))return;
 await LN.cancel({notifications:[7101,7102,7103].map(id=>({id}))});const list=[],now=Date.now();
 const at=(d,h)=>{const t=new Date(d+'T12:00:00');t.setHours(h,0,0,0);return t},nb=(id,title,body,t)=>({id,title,body,channelId:'remind',smallIcon:'ic_stat_cal',iconColor:'#2e9d5b',autoCancel:true,schedule:{at:t,allowWhileIdle:true}});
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
  o={d:todayS,cal:r0(t.cal),burn:r0(t.b),goal:T?r0(T.cal):0,n:(S.logs[todayS]||[]).length,p:r0(t.p),c:r0(t.c),f:r0(t.f),gp:T?r0(T.pr):0,gc:T?r0(T.carb):0,gf:T?r0(T.fat):0,fb:r0(t.fb||0),gfb:T?r0(T.fb):0,su:r0(t.su||0),gsu:T?r0(T.su):0,wt:Math.round((weightAvg(todayS)||0)*10)/10,cw:Math.round((curW(todayS)||0)*10)/10,bmi:Math.round((bmi(todayS)||0)*10)/10};
  if(typeof goalStreak==='function'){o.st=goalStreak();o.ok=dayGoal(todayS)==='ok'?1:0}
  await widgetCall('update',W=>W.update(JSON.stringify(o)),o)}catch(e){console.warn('Could not refresh the calorie widget',e)}}
const widgetStatus=()=>widgetCall('status',W=>({placed:W.count(),providers:W.providers?W.providers():-1,canPin:W.canPin()}));
const widgetPin=()=>widgetCall('pin',W=>({asked:W.canPin()&&W.pin()}));
/* First run: offer to put the calorie widget on the home screen.
   ct1wgp = the offer has been made once. ct1wgr = remind in Settings until the widget is placed (cleared when it is). */
const wgGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const wgSet=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}};
const widgetRemind=()=>wgGet('ct1wgr')==='1';
/* "Add widget": hand over today's figures, then ask the launcher to place it. Android shows its own confirmation. */
async function widgetAccept(){
 try{await widgetPush();const r=await widgetPin();return !!(r&&r.asked)}
 catch(e){console.warn('Could not request the calorie widget',e);return false}}
async function widgetPromptMaybe(){
 if(wgGet('ct1wgp')||!S.profile)return false;
 let st;try{st=await Promise.race([widgetStatus(),new Promise((_,no)=>setTimeout(()=>no(new Error('timed out')),4000))])}catch(e){return false}
 if(!st||st.providers===0)return false;
 if(st.placed>0){wgSet('ct1wgp','1');return false}
 if(!st.canPin)return false;
 /* asked once, whatever happens next; the Settings reminder stands until the widget is really on the home screen */
 wgSet('ct1wgp','1');wgSet('ct1wgr','1');
 return widgetDlg(widgetAccept,()=>{})}
let refreshWidgetSettings;
function widgetSettings(button,note,added){const manual='Long-press an empty spot on your home screen, choose Widgets, scroll to Nourish, then drag “Nourish calories” out.';
 let st=null,busy=false,pending=null,refreshId=0;
 const say=t=>{note.textContent=t};
 const refresh=async()=>{
  if(!button.isConnected||busy)return;
  const id=++refreshId;
  let status;
  try{status=await Promise.race([widgetStatus(),new Promise((_,no)=>setTimeout(()=>no(new Error('timed out')),4000))])}catch(e){
   console.warn('Could not check the calorie widget',e);
   if(button.isConnected&&id===refreshId){st=null;button.disabled=false;button.textContent='Retry';say('Could not check the calorie widget. Try again.')}
   return}
  if(!button.isConnected||id!==refreshId)return;
  st=status;
  const placed=st&&st.placed,missing=st&&st.providers===0;
  /* once the widget is on the home screen the button goes away and a plain "Widget Added" takes its place */
  const done=!!(st&&!missing&&placed>0);
  if(done)wgSet('ct1wgr',null);
  const rem=!!(st&&!missing&&!done&&widgetRemind()),row=button.closest&&button.closest('.sgr');
  if(row)row.classList.toggle('wrem',rem);
  button.hidden=done;if(added)added.hidden=!done;
  button.disabled=!st||missing;
  button.textContent=st&&!missing&&!st.canPin?'How to add':'Add';
  if(pending!==null&&placed>pending)pending=null;
  say(!st?(cap()?'This build of the app has no widget. Install the latest APK.':'The widget is part of the Android app.')
   :missing?'Android has not registered the calorie widget. Try updating or reinstalling Nourish.'
   :pending!==null?'Confirm the request in your launcher to add the widget.'
   :rem?'Add the calorie widget to see what is left today right on your home screen.'
   :'')};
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
  nots.push({id:1,channelId:'status2',smallIcon:'ic_stat_cal',iconColor:'#2e9d5b',title:r0(Math.abs(left))+' kcal '+(left<0?'over':'left'),body:'Eaten '+r0(t.cal)+' · Burned '+r0(t.b)+' kcal',ongoing:true,autoCancel:false})}
 ensureNid();const pins=(S.habits||[]).filter(h=>h.pin);
 pins.forEach(h=>{const st=hstat(h),v=hv(h,todayS),tg=h.target>1?h.target:1,done=hdone(h,todayS);
  nots.push({id:5000+h.nid,channelId:'status2',smallIcon:'ic_stat_cal',iconColor:'#2e9d5b',title:hEmoji(h)+' '+h.name+' · 🔥 '+st.n+'-day streak',body:(done?'✅ Done today':hsch(h,todayS)?'Today '+v+'/'+tg:'Not scheduled today')+' · '+(h.goal>0?st.tot+'/'+h.goal:st.tot)+' days'+(hinfo(h,st).end?' · ends '+fmt(hinfo(h,st).end):''),ongoing:true,autoCancel:false})});
 if(nots.length)await LN.schedule({notifications:nots});
 const keep=pins.map(h=>5000+h.nid),old=JSON.parse(localStorage.getItem('ct1pn')||'[]'),gone=old.filter(i=>!keep.includes(i));
 if(gone.length)await LN.cancel({notifications:gone.map(id=>({id}))});localStorage.setItem('ct1pn',JSON.stringify(keep));
 await remSync(LN)}catch(e){}}

/* one static foreground-service notification (no snooze button, no launcher dot): calories on top, pinned habits below */
async function statusNative(NS,LN){let title='',lines=[];
 if(S.profile){const T=targets(todayS),t=totals(todayS),left=T.cal+t.b-t.cal;title=r0(Math.abs(left))+' kcal '+(left<0?'over':'left');lines.push('Eaten '+r0(t.cal)+' · Burned '+r0(t.b)+' kcal')}
 ensureNid();(S.habits||[]).filter(h=>h.pin).forEach(h=>{const st=hstat(h),v=hv(h,todayS),tg=h.target>1?h.target:1,done=hdone(h,todayS);lines.push(hEmoji(h)+' '+h.name+' · 🔥 '+st.n+'-day streak · '+(done?'✅ done today':v+'/'+tg+' today'))});
 try{if(title||lines.length)NS.show(title||'Nourish',lines.join('\n'));else NS.hide()}catch(e){}
 try{const old=JSON.parse(localStorage.getItem('ct1pn')||'[]');if(!localStorage.getItem('ct1fgs')||old.length){await LN.cancel({notifications:[1,...old].map(id=>({id}))});localStorage.setItem('ct1pn','[]');localStorage.setItem('ct1fgs','1')}}catch(e){}}
/* tapping a pinned notification must not make it vanish: post it again once the tap has been handled */
function notifListen(){const P=cap(),LN=P&&P.LocalNotifications;if(!LN||!LN.addListener)return;try{LN.addListener('localNotificationActionPerformed',()=>{[300,1500,4000].forEach(t=>setTimeout(notify,t))})}catch(e){}}