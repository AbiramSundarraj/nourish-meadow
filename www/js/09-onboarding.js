/* Nourish · First-launch setup and the welcome carousel */
/* ---- first-launch setup ---- */
/* line icons (24x24, drawn in the accent colour) instead of system emoji */
const ico=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const ICO={
 sofa:ico('<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2"/><path d="M19 18v2"/>'),
 steps:ico('<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>'),
 pulse:ico('<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>'),
 flame:ico('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
 down:ico('<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>'),
 equal:ico('<path d="M5 9h14"/><path d="M5 15h14"/>'),
 up:ico('<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>'),
 leaf:ico('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>'),
 gauge:ico('<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>'),
 zap:ico('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>'),
 lock:ico('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
 nowifi:ico('<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>'),
 cloud:ico('<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>'),
 spark:ico('<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>')};
const PKA=[[1.2,ICO.sofa,'Sedentary','Desk job, little exercise'],[1.375,ICO.steps,'Light','1–3 workouts a week'],[1.55,ICO.pulse,'Moderate','3–5 workouts a week'],[1.725,ICO.flame,'Very active','6–7 workouts a week']],PKG=[['lose',ICO.down,'Lose','Burn fat'],['maintain',ICO.equal,'Maintain','Hold steady'],['gain',ICO.up,'Gain','Build up']],PKP=[[.25,ICO.leaf,'Gentle','0.25 kg','275 kcal/day'],[.5,ICO.gauge,'Steady','0.5 kg','550 kcal/day'],[.75,ICO.zap,'Fast','0.75 kg','825 kcal/day']];
const OBLOGO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" aria-hidden="true"><rect width="1024" height="1024" fill="#ffd23f"/><g transform="translate(512 512) scale(7.0) translate(-55 -62)"><path d="M55 6c22 0 42 30 42 62 0 24-16 44-42 44S13 92 13 68C13 36 33 6 55 6z" fill="#5fb04a"/><path d="M55 22c16 0 30 24 30 46 0 18-12 32-30 32S25 86 25 68c0-22 14-46 30-46z" fill="#f4e58f"/><circle cx="55" cy="78" r="15" fill="#b9733a"/><circle cx="46" cy="52" r="3.6" fill="#1b1a24"/><circle cx="64" cy="52" r="3.6" fill="#1b1a24"/><path d="M47 62q8 7 16 0" fill="none" stroke="#1b1a24" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="62" r="4" fill="#ffb39b"/><circle cx="72" cy="62" r="4" fill="#ffb39b"/></g></svg>';
const AVO='<svg viewBox="0 0 110 120" aria-hidden="true"><path d="M55 6c22 0 42 30 42 62 0 24-16 44-42 44S13 92 13 68C13 36 33 6 55 6z" fill="#5fb04a"/><path d="M55 22c16 0 30 24 30 46 0 18-12 32-30 32S25 86 25 68c0-22 14-46 30-46z" fill="#f4e58f"/><circle cx="55" cy="78" r="15" fill="#b9733a"/><circle cx="46" cy="52" r="3.6" fill="#1b1a24"/><circle cx="64" cy="52" r="3.6" fill="#1b1a24"/><path d="M47 62q8 7 16 0" fill="none" stroke="#1b1a24" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="62" r="4" fill="#ffb39b"/><circle cx="72" cy="62" r="4" fill="#ffb39b"/></svg>';
let welSeen=0;
let OB=null;
const WELART={health:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#fdeaea"/><circle cx="250" cy="48" r="42" fill="#f9d5d5"/><path d="M160 142s-58-34-58-76a32 32 0 0 1 58-19 32 32 0 0 1 58 19c0 42-58 76-58 76z" fill="#fff"/><path d="M112 88h26l12-20 18 38 13-18h27" fill="none" stroke="#e57c6c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,log:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#ece9fb"/><circle cx="244" cy="46" r="46" fill="#d9d2f7"/><circle cx="58" cy="38" r="7" fill="#5fb04a"/><circle cx="88" cy="26" r="4" fill="#1fa99a"/><circle cx="286" cy="130" r="5" fill="#e3a248"/><rect x="34" y="64" width="196" height="40" rx="20" fill="#fff"/><rect x="50" y="80" width="84" height="8" rx="4" fill="#cfc8f0"/><circle cx="208" cy="84" r="13" fill="#7a6fd6"/><path d="M208 78.5v11M202.5 84h11" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><rect x="34" y="120" width="128" height="9" rx="4.5" fill="#d9d2f7"/><rect x="34" y="139" width="80" height="9" rx="4.5" fill="#e6e1fa"/></svg>`,trend:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#e2f4f0"/><circle cx="78" cy="42" r="34" fill="#c6eae3"/><circle cx="268" cy="38" r="6" fill="#7a6fd6"/><rect x="40" y="90" width="34" height="58" rx="9" fill="#9adfd3"/><rect x="90" y="56" width="34" height="92" rx="9" fill="#9adfd3"/><rect x="140" y="78" width="34" height="70" rx="9" fill="#1fa99a"/><rect x="190" y="32" width="34" height="116" rx="9" fill="#1fa99a"/><rect x="240" y="62" width="34" height="86" rx="9" fill="#9adfd3"/><rect x="34" y="150" width="252" height="6" rx="3" fill="#c6eae3"/></svg>`,habit:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#fdf0da"/><circle cx="258" cy="128" r="42" fill="#f8e1b6"/><rect x="36" y="44" width="22" height="22" rx="7" fill="#f2e0c3"/><rect x="64" y="44" width="22" height="22" rx="7" fill="#e3a248"/><rect x="92" y="44" width="22" height="22" rx="7" fill="#e3a248"/><rect x="120" y="44" width="22" height="22" rx="7" fill="#f2e0c3"/><rect x="148" y="44" width="22" height="22" rx="7" fill="#e3a248"/><rect x="36" y="72" width="22" height="22" rx="7" fill="#e3a248"/><rect x="64" y="72" width="22" height="22" rx="7" fill="#e3a248"/><rect x="92" y="72" width="22" height="22" rx="7" fill="#f2e0c3"/><rect x="120" y="72" width="22" height="22" rx="7" fill="#e3a248"/><rect x="148" y="72" width="22" height="22" rx="7" fill="#e3a248"/><rect x="36" y="100" width="22" height="22" rx="7" fill="#e3a248"/><rect x="64" y="100" width="22" height="22" rx="7" fill="#f2e0c3"/><rect x="92" y="100" width="22" height="22" rx="7" fill="#e3a248"/><rect x="120" y="100" width="22" height="22" rx="7" fill="#e3a248"/><rect x="148" y="100" width="22" height="22" rx="7" fill="#f2e0c3"/><circle cx="246" cy="52" r="28" fill="#e3a248"/><path d="M234 52.5l8.5 8.5L259 44" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,weight:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#fdeae6"/><circle cx="66" cy="44" r="30" fill="#f8d3cb"/><circle cx="276" cy="140" r="5" fill="#1fa99a"/><polygon points="36,146 36,120 80,104 124,112 168,86 212,92 256,66 288,56 288,146" fill="#f8d8d1"/><polyline points="36,120 80,104 124,112 168,86 212,92 256,66 288,56" fill="none" stroke="#e57c6c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="36" cy="120" r="4.5" fill="#e57c6c"/><circle cx="80" cy="104" r="4.5" fill="#e57c6c"/><circle cx="124" cy="112" r="4.5" fill="#e57c6c"/><circle cx="168" cy="86" r="4.5" fill="#e57c6c"/><circle cx="212" cy="92" r="4.5" fill="#e57c6c"/><circle cx="256" cy="66" r="4.5" fill="#e57c6c"/><circle cx="288" cy="56" r="4.5" fill="#e57c6c"/><rect x="34" y="152" width="254" height="6" rx="3" fill="#f3cfc8"/></svg>`,cloud:`<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#e2f4f0"/><circle cx="252" cy="48" r="38" fill="#c6eae3"/><path d="M104 118h114a26 26 0 0 0 2-51.8 38 38 0 0 0-72-8.6A28 28 0 0 0 104 118Z" fill="#fff"/><path d="M160 92v48M144 124l16 16 16-16" stroke="#1fa99a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="34" y="152" width="254" height="6" rx="3" fill="#c6eae3"/></svg>`};
const WELS=[['log','Just type what you ate','“2 eggs and black coffee” — Nourish works out the numbers.'],['trend','See where the day went','Calories, protein, carbs, fat, fiber and sugar at a glance.'],['habit','Habits that stick','A quiet nudge, and a streak you can actually see.'],['weight','Your weight, week by week','A gentle line instead of a daily verdict.'],['health','Notice how you feel','A yes or no health check-in, so patterns show up over thirty days.']];
let welT=0;
/* Sex: two tap targets instead of a dropdown. The value lives in a hidden input with the old id, so saving works as before */
const SXI={m:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="14" r="5.5"/><path d="M14 10l6-6M15 4h5v5"/></svg>',f:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V21M9 18h6"/></svg>'};
const sexSel=(id,v)=>{v=v==='f'?'f':'m';return `<div class="sxs" role="radiogroup" aria-label="Sex">${[['m','Male'],['f','Female']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${v===k}" class="${v===k?'on':''}" data-sx="${id}" data-v="${k}">${SXI[k]}<span>${t}</span></button>`).join('')}</div><input type="hidden" id="${id}" value="${v}">`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sx]');if(!b)return;const h=document.getElementById(b.dataset.sx);if(!h)return;h.value=b.dataset.v;
 b.parentNode.querySelectorAll('[data-sx]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});h.dispatchEvent(new Event('change',{bubbles:true}))});
function obSync(){let ob=document.getElementById('ob');
 if(S.profile&&!cloudChoice){if(document.body.classList.contains('onb')){document.body.classList.remove('onb');if(ob)ob.remove();OB=null;tab='today';sec=null;PD=null;sub='log';scrollTo({top:0,behavior:'instant'});render(true);applyTheme()}return}
 document.body.classList.add('onb');
 if(!ob){ob=document.createElement('div');ob.id='ob';document.body.appendChild(ob)}
 if(!OB){OB={s:S.user&&GS&&GS.ready?0:-1,d:{name:'',sex:'m',a:'',h:'',w:'',tw:'',act:1.375,goal:'lose',pace:.5}};obRender()}
 else if(cloudChoice||OB.s===-1)obRender();
 const sy=ob.querySelector('#obsy');if(sy)fadeText(sy,syncMsg||'')}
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
/* first name from the Google account: its name if it has one, otherwise the start of the email address */
/* a first name filled in from the Google account is dropped with that account; one the person typed stays */
function obForgetGuess(){if(OB&&OB.d&&!OB.d.nameSet)OB.d.name=''}
function guessFirstName(u){if(!u)return'';let n=String(u.name||'').trim().split(/\s+/)[0]||'';
 if(!n){const m=String(u.email||'').split('@')[0].match(/^[A-Za-z\u00C0-\u024F]+/);n=m?m[0]:''}
 return n?(n[0].toUpperCase()+n.slice(1)).slice(0,30):''}
/* the yellow primary button is kept for a future 'Create account' (own sign-up); off for now so Google is the one real sign-in and skipping stays a quiet link */
const OB_CREATE=false;
function obRender(){obRender0();applyTheme()}
function obRender0(){const ob=document.getElementById('ob');if(!ob||!OB)return;const d=OB.d,s=OB.s;
 if(s===0&&!d.name&&!d.nameSet)d.name=guessFirstName(S.user);
 clearInterval(welT);welT=0;
 if(cloudChoice||s===-1){
  const key=(cloudChoice?'c':'w')+(S.user?1:0);
  const cur=ob.querySelector('.lg');
  if(cur&&cur.dataset.k===key){/* same screen: keep it (and its animation) as is */
   const g=ob.querySelector('#obg'),st=ob.querySelector('#obstart'),sk=ob.querySelector('#obskip');
   [g,st,sk].forEach(x=>{if(x)x.disabled=cloudBusy});return}
  const play=!welSeen&&AN&&!matchMedia('(prefers-reduced-motion:reduce)').matches;welSeen=1;
  const G='<svg class="glg" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const hero='<div class="lxh"><div class="lxbg"><i class="lxd lxd1"></i><i class="lxd lxd2"></i><i class="lxd lxd3"></i><i class="lxd lxd4"></i><i class="lxd lxd5"></i><i class="lxd lxd6"></i><i class="lxd lxd7"></i><i class="lxd lxd8"></i><i class="lxd lxd9"></i></div><div class="lxt">Nourish</div><div class="lxl"><div class="lxc">'+AVO+'</div></div><div class="lxh2">'+(cloudChoice?'<h2>Welcome back.</h2>':'<h2>Good food,<br>steady habits.</h2><p>Log meals in a sentence. Watch your week grow.</p>')+'</div></div>';
  const bottom=cloudChoice
   ?'<div class="lxb"><p>We found a Nourish backup for '+esc(S.user.email)+'. Restoring replaces the data on this device.</p>'
    +'<button type="button" class="wgo" id="obg">Restore backup</button>'
    +'<button type="button" class="wlk" id="obskip">Not now (keep backup unchanged)</button>'
    +'<div class="mu" id="obsy" role="status">'+esc(syncMsg)+'</div></div>'
   :'<div class="lxb">'
    +(OB_CREATE?'<button type="button" class="wgo" id="obstart">Create account</button>':'')
    +'<button type="button" class="gbtn" id="obg">'+G+'<span>'+(S.user?'Check for backup':'Sign in with Google')+'</span></button>'
    +'<button type="button" class="wlk" id="obskip">Continue without an account</button>'
    +'<div class="mu" id="obsy" role="status">'+esc(syncMsg)+'</div></div>';
  ob.innerHTML='<div class="obw wel lg'+(play?' play':'')+'" data-k="'+key+'">'+hero+bottom+'</div>';
  ['obg','obstart','obskip'].forEach(id=>{const x=ob.querySelector('#'+id);if(x)x.disabled=cloudBusy});
  ob.querySelector('#obg').onclick=async()=>{if(cloudChoice){restoreData(cloudChoice);cloudChoice=null;syncReady();render(true);notify();resumeAI()}else if(S.user)await gConnect();else await gSignIn()};
  const go=async()=>{if(S.user)await gSignOut();if(OB){obForgetGuess();OB.s=0;obRender()}};
  ob.querySelector('#obskip').onclick=go;
  const st=ob.querySelector('#obstart');if(st)st.onclick=go;
  return}
 const dots='<div class="obd">'+[0,1,2].map(i=>'<i class="'+(i<=s?'on':'')+'"></i>').join('')+'</div>';let body='';
 if(s===0)body='<h1>Welcome to Nourish</h1><div class="mu">Let\u2019s set up your daily calorie target. It takes less than a minute.</div><label>What should we call you?</label><input id="obN" maxlength="30" autocomplete="given-name" placeholder="Your first name" value="'+esc(d.name)+'"><div class="mu" id="obsy" style="font-size:12px;margin-top:6px">'+esc(syncMsg)+'</div>';
 else if(s===1)body='<h1>About you</h1><div class="mu">Used only to work out your daily calories.</div><div class="grid"><div><label>Sex</label>'+sexSel('obS',d.sex)+'</div><div><label>Age</label><input id="obA" type="number" inputmode="numeric" value="'+esc(d.a)+'"></div><div><label>Height (cm)</label><input id="obH" type="number" inputmode="decimal" value="'+esc(d.h)+'"></div><div><label>Weight (kg)</label><input id="obW" type="number" inputmode="decimal" step="0.1" value="'+esc(d.w)+'"></div><div><label>Target weight (kg)</label><input id="obT" type="number" inputmode="decimal" step="0.1" value="'+esc(d.tw)+'"></div></div>';
 else body='<h1>Your goal</h1><div class="mu">You can change all of this later in Settings › Profile.</div><label>Activity level</label>'+pk('act',PKA,d.act)+'<label>Goal</label>'+pk('goal',PKG,d.goal,1)+'<label>Pace · kg per week</label>'+pk('pace',PKP,d.pace,1,d.goal==='maintain');
 ob.innerHTML='<div class="obw"><div class="obl">'+OBLOGO+'<span>Nourish</span></div>'+dots+'<div class="obs">'+body+'</div><div class="obe" id="obE"></div><div class="obf">'+'<button type="button" class="x" id="obB">Back</button>'+'<button type="button" id="obX">'+(s===2?'Start tracking':'Continue')+'</button></div></div>';
 const $=id=>ob.querySelector('#'+id),err=t=>{$('obE').textContent=t};
 ob.oninput=e=>{const m={obN:'name',obA:'a',obH:'h',obW:'w',obT:'tw'}[e.target.id];if(m){d[m]=e.target.value;if(m==='name')d.nameSet=1;err('')}};
 ob.onchange=e=>{if(e.target.id==='obS')d.sex=e.target.value};
 if($('obg'))$('obg').onclick=()=>{gSignIn()};
 if($('obB'))$('obB').onclick=async()=>{if(OB.s===0&&S.user){await gSignOut();obForgetGuess()}OB.s--;obRender();ob.scrollTop=0};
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