/* Nourish · App state, local storage and habit-reminder quotes */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S={profile:null,logs:{},weights:{}};
try{const r=localStorage.getItem('ct1');if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
let WIPED=false;
const persist=()=>{if(WIPED)return;try{localStorage.setItem('ct1',JSON.stringify(S))}catch(e){console.error('Could not save Nourish data locally',e);const st=document.getElementById('st');if(st)st.textContent='Could not save locally. Free some device storage before closing the app.'}};
const save=()=>{S.updated=Date.now();persist();notify();clearTimeout(syncT);syncT=setTimeout(bkFlush,2500)};
let chOk=false;
const LK={on:localStorage.getItem('ct1lock')!=='0',busy:false,hid:0,grace:0},LKMS=15000;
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
   list.push({id:100000+h.nid*100+k*20+d,title:em+' '+h.name,body:hQuote(h),channelId:'habits',smallIcon:'ic_stat_cal',iconColor:'#2e9d5b',ongoing:true,autoCancel:true,schedule:{at,allowWhileIdle:true}})}}});
 const sig=JSON.stringify([todayS,H.map(h=>[h.id,h.name,h.rn,h.t1,h.t2,h.start,h.goal,hdays(h),hdone(h,todayS)?1:0])]);
 if(sig===localStorage.getItem('ct1rs2'))return;
 const old=JSON.parse(localStorage.getItem('ct1ri')||'[]');
 if(old.length)await LN.cancel({notifications:old.map(id=>({id}))});
 if(list.length)await LN.schedule({notifications:list});
 localStorage.setItem('ct1ri',JSON.stringify(list.map(x=>x.id)));localStorage.setItem('ct1rs2',sig)}