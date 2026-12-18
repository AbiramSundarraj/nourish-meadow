/* Nourish · Calorie card dock, lock screen and Android back button */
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
 let on=null,lastY=scrollY,openH=0,topH=0,shutH=0,foldH=0,stickyTop=0,journalInset=0,journalTop=0,measuredW=0,measuredH=0,docH=0,canFold=true;
 /* Keep the trigger in document coordinates so the journal's animated movement
    cannot immediately reverse the fold. */
 const R=document.documentElement;
 const measure=()=>{const was=c.classList.contains('fold'),wasPull=c.classList.contains('pull');
  measuredW=innerWidth;measuredH=innerHeight;
  /* The keyboard resizes Android WebViews, but must not resize the card behind a popup. */
  if(!document.querySelector('.dlg')&&!isF(document.activeElement))R.style.setProperty('--card-vh',innerHeight/100+'px');
  c.classList.add('gm');c.classList.remove('fold','pull','drv');c.querySelector('.gtop').style.removeProperty('height');R.classList.remove('cfold');
  docH=R.scrollHeight;R.style.setProperty('--doc-h',docH+'px');R.classList.add('cfold');
  /* the two halves at their natural size, so the max-height ceilings are exact */
  R.style.setProperty('--th',gt.offsetHeight+'px');R.style.setProperty('--clh',gl.offsetHeight+'px');
  openH=card.offsetHeight;topH=c.querySelector('.gtop').offsetHeight;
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
  canFold=journal?docH>innerHeight:docH-foldH-innerHeight>=trig+4;
  R.style.setProperty('--doc-h',(canFold?Math.ceil(trig+innerHeight+4):0)+'px')};
 const atJournal=y=>canFold&&(journal?journalTop-y+journalInset<=stickyTop+openH/2:y>64);
 const clipJournal=()=>{if(journal)journal.style.setProperty('--journal-clip',
  Math.max(0,c.getBoundingClientRect().bottom+(parseFloat(getComputedStyle(c).marginBottom)||0)-journal.getBoundingClientRect().top)+'px')};
 /* Both directions use the same timed CSS transition, independent of scroll speed. */
 /* The fold follows the scroll from the first pixel. Whole-pixel steps: what the card loses the spacer gains, so the list never jitters. */
 const top=c.querySelector('.gtop');
 let cur=0,raf=0,lt=performance.now();
 const paint=()=>{const touring=!!document.getElementById('tour'),
   tg=touring||!canFold?0:Math.min(foldH,Math.max(0,scrollY*1.5));
  if(touring||!canFold){cur=tg;lt=performance.now()}else{const n=performance.now();cur+=(tg-cur)*(1-Math.exp(-Math.min(64,n-lt)/95));lt=n}
  if(Math.abs(tg-cur)<.6)cur=tg;else if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()});
  const y=Math.round(cur),end=y>0&&y>=Math.round(foldH),mid=y>0&&!end;
  c.classList.toggle('fold',end);c.classList.toggle('drv',mid);
  if(mid)top.style.setProperty('height',(topH-y)+'px','important');else top.style.removeProperty('height');top.style.setProperty('--open',mid?Math.max(0,Math.min(1,1-(y/foldH-.4)/.35)):1);
  c.style.setProperty('--gh',(topH-y)+'px');c.style.setProperty('--fp',mid?Math.max(0,Math.min(1,(y/foldH-.5)/.3)):end?1:0);c.style.setProperty('--go',mid?Math.max(0,Math.min(1,1-(y/foldH-.1)/.35)):end?0:1);c.style.setProperty('--gl',mid?Math.max(0,Math.min(1,(y/foldH-.62)/.25)):end?1:0);
  /* corner radius follows the block's height, so while it shrinks the ends are always oval, never a box with straight sides */
  {const gh=topH-y,full=Math.max(26,gh/2),k=mid&&foldH>0?Math.min(1,y/(foldH*.4)):0;c.style.setProperty('--rm',(26+(full-26)*k)+'px')}
  sn.classList.toggle('on',y>0);sn.classList.add('pull');sn.style.height=y+'px';
  if(on!==null&&on!==end&&AN&&card.animate&&!touring)try{card.animate(end?[{transform:'scaleY(1)'},{transform:'scaleY(.965)',offset:.38},{transform:'scaleY(1.008)',offset:.7},{transform:'scaleY(1)'}]:[{transform:'scaleY(1)'},{transform:'scaleY(1.018)',offset:.4},{transform:'scaleY(1)'}],{duration:end?520:420,easing:'cubic-bezier(.3,.7,.3,1)'})}catch(e){}
  on=end;clipJournal()};
 c.onclick=e=>{if(c.classList.contains('fold')&&!e.target.closest('button,input'))scrollTo({top:0,behavior:'smooth'})};
 dockSync.f=paint;
 dockSync.r=()=>{if((document.querySelector('.dlg')&&innerWidth===measuredW)||(innerWidth===measuredW&&innerHeight===measuredH))return;measure();paint()};
 addEventListener('scroll',dockSync.f,{passive:true});addEventListener('resize',dockSync.r);
 window.__tick=paint;measure();on=null;paint();
 if(journal){dockSync.o=new ResizeObserver(clipJournal);dockSync.o.observe(card)}}
document.getElementById('lku').onclick=unlock;
/* the phone's login prompt opens by itself only after 5 s on the lock screen; the button works at once */
function lkAuto(){lockUI(true);clearTimeout(lkAuto.t);lkAuto.t=setTimeout(()=>{const l=document.getElementById('lk');if(!document.hidden&&l&&l.classList.contains('show'))unlock()},5000)}
window.addEventListener('focus',()=>{if(refreshWidgetSettings)refreshWidgetSettings()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){lockNudge().then(f=>{if(!f)widgetNudge()});bkFlush();if(LK.on&&cap()&&S.profile&&!LK.busy&&!document.getElementById('lk').classList.contains('show')){LK.hid=Date.now();lockUI(true)}return}
 applyTheme();
 const n=iso(new Date());if(n!==todayS){if(day===todayS)day=n;todayS=n;render()}
 if(refreshWidgetSettings)refreshWidgetSettings();
 if(LK.busy)return;
 /* back within 15 s: lift the cover. A screen that was already locked has no LK.hid, so it stays locked. */
 if(LK.hid){const away=Date.now()-LK.hid;LK.hid=0;if((away>=0&&away<LKMS)||Date.now()<=LK.grace)lockUI(false);else lkAuto()}
 notify();setTimeout(notify,1500);resumeAI()});
/* cold start: show the lock screen with its button, and ask for the fingerprint as soon as it has painted */
if(LK.on&&cap()&&S.profile){lockUI(true);lkAuto()}
async function lockNudge(){try{if(LK.on||localStorage.getItem('ct1lkn')||!S.profile||Date.now()<LK.grace)return;const LN=cap()&&cap().LocalNotifications;if(!LN)return;localStorage.setItem('ct1lkn','1');await LN.schedule({notifications:[{id:7001,title:'🔒 Protect your data',body:'App lock is off. Turn it on in Settings › App settings.',channelId:'habits',smallIcon:'ic_stat_cal',iconColor:'#2e9d5b',schedule:{at:new Date(Date.now()+2500)}}]});return true}catch(e){return false}}
/* one-time reminder, like the app-lock one: the widget keeps today's calories on the home screen */
async function widgetNudge(){try{if(localStorage.getItem('ct1wgn')||!S.profile||Date.now()<LK.grace)return;const LN=cap()&&cap().LocalNotifications;if(!LN)return;
 const st=await widgetStatus();if(!st||st.providers===0||st.placed>0){if(st&&st.placed>0)localStorage.setItem('ct1wgn','1');return}
 localStorage.setItem('ct1wgn','1');await LN.schedule({notifications:[{id:7002,title:'📊 Stay on track',body:'Add the calorie widget to your home screen to see what is left today. Settings › App settings › Calorie widget.',channelId:'habits',smallIcon:'ic_stat_cal',iconColor:'#2e9d5b',schedule:{at:new Date(Date.now()+2500)}}]})}catch(e){}}
function backListen(){const P=cap();if(!P||!P.App)return;
 P.App.addListener('backButton',()=>{
  if(document.getElementById('tour')){if(TR.i>0)trGo(TR.i-1);else trEnd();return}
  if(DP){dpClose();return}
  {const ps=document.getElementById('plsh');if(ps&&!ps.classList.contains('out')){if(ps._back)ps._back();return}}
  if(document.querySelector('#hpop:not(.out)')){hMenuClose();return}
  {const dg=document.querySelector('.dlg:not(.out) [data-dc]');if(dg){dg.click();return}}
  if(document.getElementById('msh')){mshClose();return}
  const lk=document.getElementById('lk');if(lk&&lk.classList.contains('show')){if(P.App.minimizeApp)P.App.minimizeApp();return}
  if(document.body.classList.contains('onb')){if(OB&&OB.s>=0){OB.s--;obRender();return}if(P.App.minimizeApp)P.App.minimizeApp();return}
  if(calOpen){calOpen=false;render();return}
  if(ed){ed=null;render();return}
  if(hd){hd=null;slDir=-1;render(true);return}
  if(hf){hf=false;render();return}
  if(wopen){wopen=false;render();return}
  if(tab==='profile'&&sec&&S.profile){sec=null;PD=null;scrollTo({top:0,behavior:'instant'});render(true);return}
  if(tab==='today'&&sub==='trends'){subFrom=sub;sub='log';slDir=-1;scrollTo({top:0,behavior:'instant'});render(true);return}
  if(tab!=='today'&&S.profile){tab='today';scrollTo({top:0,behavior:'instant'});render(true);return}
  if(day!==todayS){day=todayS;render();return}
  exitDlg(()=>P.App.exitApp())})}
