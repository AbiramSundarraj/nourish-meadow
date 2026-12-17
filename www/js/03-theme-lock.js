/* Nourish · Theme (system / day / night) and app lock */
/* ---- theme: system / day / night ---- */
function themeMode(){try{const m=localStorage.getItem('ct1theme');return m==='light'||m==='dark'?m:'system'}catch(e){return'system'}}
function isDarkNow(){const m=themeMode();return m==='dark'||(m==='system'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)}
function applyTheme(barsOnly){const m=themeMode(),r=document.documentElement;if(m==='system')r.removeAttribute('data-theme');else r.setAttribute('data-theme',m);
 const dark=isDarkNow();
 const N=window.NourishTheme;if(!N)return;
 /* while the bottom menu is folded away (scrolling down), the system navigation bar takes the page colour */
 try{const bg=getComputedStyle(r).getPropertyValue('--bg').trim(),spl=!!document.querySelector('#sp:not(.out),#wl:not(.out),#ob,#lk.show'),B=document.body,
   gone=!!B&&B.classList.contains('ibh')&&!B.classList.contains('kb');
  if(N.setBars&&/^#[0-9a-f]{6}$/i.test(bg)){const nv=spl||gone?bg:(dark?'#17301f':'#ffffff'),lg=!!document.querySelector('#ob .obw.lg'),st=lg?'#12513a':bg,k=st+nv+dark+lg;if((!barsOnly||k!==applyTheme.k)&&!(barsOnly&&navFade.on)){applyTheme.k=k;navFade.c=nv;
   /* login screen: the status bar takes the hero's green and gets light icons; older builds without setBarsX still get the colour */
   if(N.setBarsX)N.setBarsX(st,nv,dark,lg||dark);else N.setBars(st,nv,dark)}}
  else if(N.setDark&&!barsOnly)N.setDark(dark)}catch(e){}}
/* the menu folds away over about half a second; the system navigation bar fades to the page colour (or back) in step with it from the very first frame,
   instead of jumping once the fold has finished */
function navFade(to){const N=window.NourishTheme;if(!N||!N.setBars)return;
 const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();if(!/^#[0-9a-f]{6}$/i.test(bg))return;
 if(document.querySelector('#sp:not(.out),#wl:not(.out),#ob,#lk.show'))return;
 const dark=isDarkNow(),tab=dark?'#17301f':'#ffffff',h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),A=h(navFade.c||(to?tab:bg)),Z=h(to?bg:tab),t0=performance.now(),D=360;
 cancelAnimationFrame(navFade.q);navFade.on=1;
 const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3),c='#'+A.map((a,i)=>Math.round(a+(Z[i]-a)*e).toString(16).padStart(2,'0')).join('');
  navFade.c=c;try{N.setBars(bg,c,dark)}catch(x){}if(k<1)navFade.q=requestAnimationFrame(step);else navFade.on=0};
 navFade.q=requestAnimationFrame(step)}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(themeMode()==='system')applyTheme()})}catch(e){}
addEventListener('load',()=>applyTheme());
applyTheme();
/* the bottom bar follows any full-screen screen (welcome / sign-in / setup, startup, lock) as it appears or leaves */
try{let bq=0;new MutationObserver(()=>{if(bq)return;bq=requestAnimationFrame(()=>{bq=0;applyTheme(true)})}).observe(document.body,{childList:true,attributes:true,attributeFilter:['class'],subtree:true})}catch(e){}
const TAGLINES=['Eat mindful. Live nourished.','Small bites, big changes.','Know your plate, know yourself.','Good food, steady habits.','Nourish today, thrive tomorrow.','Listen to your body.','Progress, one meal at a time.'];
/* one line per app launch, never the same as the launch before */
const TAGLINE=(()=>{let last=-1;try{last=parseInt(localStorage.getItem('nrtag'),10)}catch(e){}
 const n=TAGLINES.length;let i=Math.floor(Math.random()*n);if(i===last)i=(i+1)%n;
 try{localStorage.setItem('nrtag',i)}catch(e){}return TAGLINES[i]})();
/* ---- app lock (fingerprint / face / screen lock, whatever the phone has) ---- */
async function bioOK(){const P=cap(),B=P&&P.NativeBiometric;if(!B)return null;try{const r=await B.isAvailable({useFallback:true});return r&&r.isAvailable?B:false}catch(e){return false}}
async function authNow(why){LK.busy=true;try{const B=await bioOK();if(B===null)return'noplugin';if(B===false)return'none';
 try{await B.verifyIdentity({reason:why,title:'Nourish',subtitle:why,description:'Use your fingerprint, face or screen lock',useFallback:true,maxAttempts:5});return'ok'}catch(e){return'fail'}}finally{LK.busy=false;LK.hid=0}}
/* the lock screen: app name, who is signed in (picture or initials), and one button that starts the phone's own
   fingerprint / face / screen-lock prompt. It also opens by itself at startup. */
function lkFill(){const nm=((S.profile||{}).name||(S.user||{}).name||'').trim(),u=S.user||{};
 const ini=nm?nm.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase():'N';
 const av=document.getElementById('lkav');
 if(av){av.innerHTML=u.pic?'<img alt="" referrerpolicy="no-referrer" src="'+esc(u.pic)+'">':esc(ini);
  const im=av.querySelector('img');if(im)im.onerror=()=>{av.textContent=ini}}
 const nn=document.getElementById('lknm');if(nn)nn.textContent=nm||'Welcome back';const hi=document.getElementById('lkhi');if(hi)hi.style.display=nm?'':'none';
 const em=document.getElementById('lkem');if(em)em.textContent=u.email||'';
 const l=document.getElementById('lkl');if(l&&!l.firstChild)l.innerHTML='<i>'+(typeof OBLOGO==='string'?OBLOGO:'')+'</i><span class="spn" aria-label="Nourish">Nourish</span><div class="tgl">'+TAGLINE+'</div>'}
function lockUI(show,msg){const l=document.getElementById('lk');if(show){lkFill();
 /* a confirm pop-up (Log out, Delete backup, ...) must not outlive the lock: it sits above the cover and would show on unlock */
 document.querySelectorAll('.dlg').forEach(d=>{d.remove()});}l.classList.toggle('show',show);document.getElementById('lkt').textContent=msg||'';applyTheme()}
async function unlock(){if(LK.busy)return;const r=await authNow('Log in to Nourish');if(r==='fail')lockUI(true,'Could not verify it is you. Try again.');else lockUI(false)}
