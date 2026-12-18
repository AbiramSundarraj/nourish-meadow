/* Nourish · Scroll reveal, bottom-bar spacing, calendar and day-swipe gestures */
/* scroll reveal: hide only what is below the fold at render time, reveal on entry via IntersectionObserver */
/* habit edit: the card grows/shrinks to its new height, and the form fields cascade in */
function morphCard(el,h0,cascade){if(!el||!AN||!el.animate)return;const h1=el.offsetHeight;
 el.classList.remove('rv');
 if(h0&&Math.abs(h1-h0)>3){el.style.overflow='hidden';const a=el.animate([{height:h0+'px'},{height:h1+'px'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'});a.onfinish=a.oncancel=()=>{el.style.overflow=''}}
 el.animate([{opacity:.4,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'});
 if(cascade)Array.from(el.children).forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,delay:90+i*55,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
 else{const d=el.querySelector('.bar i');if(d)d.animate([{width:'0%'},{width:getComputedStyle(d).width}],{duration:600,delay:120,easing:'cubic-bezier(.2,.7,.2,1)'})}}
/* the page ends right where the fixed bottom controls begin, so the last thing you can scroll to (the quote) sits just above them */
/* target weight editor: folds between nothing and its real height, timed like the calorie card */
function twFold(open,after){const e=document.getElementById('twe');if(!e)return;
 const snap=()=>{const c=getComputedStyle(e);return{height:e.offsetHeight+'px',maxHeight:e.offsetHeight+'px',marginTop:c.marginTop,paddingTop:c.paddingTop,paddingBottom:c.paddingBottom,opacity:c.opacity,visibility:'visible'}};
 const shut={height:'0px',maxHeight:'0px',marginTop:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0,visibility:'visible'};
 const from=e.classList.contains('open')||twFold.a?snap():shut;
 if(twFold.a){twFold.a.onfinish=null;twFold.a.cancel();twFold.a=null}
 if(open){fitWeight.off=false;fitWeight()}
 e.classList.toggle('open',open);
 const done=()=>{twFold.a=null;fitWeight.off=false;if(after)after();else padSync();
  if(open){const x=document.getElementById('twe');if(x)x.scrollIntoView({block:'nearest',behavior:'smooth'})}};
 if(!AN||!e.animate){done();return}
 const to=open?snap():shut;if(open)to.opacity=1;
 fitWeight.off=true;
 twFold.a=e.animate([from,to],{duration:660,easing:'cubic-bezier(.33,.86,.3,1)'});twFold.a.onfinish=done}
/* Weight tab and the Settings menu: shrink just enough to sit on one screen, then pin it so it cannot drift. A very
   short screen, or the open target editor, scrolls as usual. */
/* weight entry bars take only the room left beside the pills (calorie card) or the title (Weight tab) */
function fitEntryBars(open){try{const wt=document.querySelector('#gsk .wtop'),bp=wt&&wt.querySelector('.bmp');
 if(wt&&bp){wt.classList.toggle('cmp',!!open);const r=wt.getBoundingClientRect(),b=bp.getBoundingClientRect();wt.style.setProperty('--wrw-w',Math.max(112,Math.min(150,Math.round(r.right-b.right-6)))+'px')}
 const g=document.querySelector('.wpg'),t=g&&g.querySelector('.wpt');
 if(g&&t){const w=g.clientWidth-t.offsetWidth-12;g.style.setProperty('--wne-w',Math.max(116,Math.min(160,Math.round(w)))+'px')}}catch(e){}}
addEventListener('resize',fitEntryBars);
function fitWeight(){if(fitWeight.off||(wnOpen&&tab==='weight'))return;
 /* the keyboard is up (typing a weight): the screen is shorter, but the page must keep its size */
 if(document.body.classList.contains('kb')||isF(document.activeElement))return;const R=document.documentElement,a=document.getElementById('app'),nv=document.querySelector('nav');
 /* the calendar is opening or open: keep the page exactly as it is, un-zooming it here made it jump down */
 if(calOpen&&R.classList.contains('wfix'))return;
 R.classList.remove('wfix');if(!a)return;a.style.zoom='';a.classList.remove('wcmp','wcmp2');
 const pin=tab==='profile'&&!sec&&!!S.profile;
 if(!pin||calOpen||!nv||!a.lastElementChild)return;
 /* the page must end just above the menu on every screen: first tighten the spacing (Weight only), then scale the rest */
 const meas=()=>{scrollTo(0,0);const top=a.firstElementChild.getBoundingClientRect().top,need=a.lastElementChild.getBoundingClientRect().bottom-top;return{top,need,z:(nv.getBoundingClientRect().top-8-top)/need}};
 let m=meas();
 if(m.z<1&&tab==='weight'){a.classList.add('wcmp');m=meas()}
 if(m.z<.86&&tab==='weight'){a.classList.add('wcmp','wcmp2');m=meas()}
 let z=Math.max(.62,Math.min(1,m.z));
 if(z<1){a.style.zoom=z;const m2=meas();const bottom=a.lastElementChild.getBoundingClientRect().bottom,lim=nv.getBoundingClientRect().top-6;if(bottom>lim){z=Math.max(.62,z*(lim-m2.top)/(bottom-m2.top)*.995);a.style.zoom=z}}
 R.classList.add('wfix')}
addEventListener('resize',()=>{if(tab==='weight')gSync()});
/* Settings fills in some notes after it is drawn (widget status, sync message): refit once those have settled */
{let raf=0;const a=document.getElementById('app');if(a&&window.ResizeObserver)new ResizeObserver(()=>{if(tab!=='profile'||sec||fitWeight.off)return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const z=a.style.zoom,w=document.documentElement.classList.contains('wfix');fitWeight();if(a.style.zoom!==z||w!==document.documentElement.classList.contains('wfix'))padSync()})}).observe(a)}
function padSync(){fitWeight();const vis=e=>!!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;let top=innerHeight;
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
/* food input bar and bottom menu: crossing a small scroll distance folds or unfolds them in one timed transition,
   with the same timing as the calorie card, whatever the scroll speed. --ibp is 0 (shown) or 1 (away).
   body.ibh means "fully away": it drives pointer-events and the system navigation-bar colour, so it is set
   only once the move has finished. */
let ibReset=()=>{};
/* window.fUp: the finger last pushed the page onward. A fast flick can end with the page shortening or bouncing,
   which moves scrollY backwards on its own; that must not reopen the bars or the calorie card. */
{let py=0;addEventListener('touchstart',e=>{py=e.touches[0].clientY;window.fUp=false},{passive:true});
 addEventListener('touchmove',e=>{const y=e.touches[0].clientY;if(Math.abs(y-py)<4)return;window.fUp=y<py;py=y},{passive:true})}
{let rq=0,ly=scrollY,done=0,dir=0,moved=0,lt=0;const B=document.body,R=document.documentElement;
 const get=()=>parseFloat(R.style.getPropertyValue('--ibp'))||0;
 const hid=v=>{if(B.classList.contains('ibh')!==v)B.classList.toggle('ibh',v)};
 const go=to=>{if(get()===to&&(to===1||!B.classList.contains('ibh')))return;clearTimeout(done);R.style.setProperty('--ibp',to);navFade(to);
  if(to)done=setTimeout(()=>hid(true),660);else hid(false)};
 ibReset=()=>{moved=0;go(0)};
 const ibRun=()=>{rq=0;const y=scrollY,dy=y-ly;ly=y;
  const busy=B.classList.contains('touring')||B.classList.contains('kb')||(document.activeElement&&document.activeElement.id==='ft');
  if(busy||y<40||padSync.keep){ibReset();return}
  if(dy===0||(dy<0&&window.fUp))return;
  const now=Date.now();
  /* distance counts per direction, across short pauses, so a slow scroll adds up like a fast one */
  if((dy>0)!==(dir>0)||now-lt>1500)moved=0;dir=dy;lt=now;moved+=Math.abs(dy);
  if(moved>=12)go(dy>0?1:0)};
 addEventListener('scroll',()=>{if(!rq)rq=requestAnimationFrame(ibRun)},{passive:true});
 let was=false;new MutationObserver(()=>{const h=B.classList.contains('ibh')&&!B.classList.contains('kb');if(h!==was){was=h;applyTheme(true)}}).observe(B,{attributes:true,attributeFilter:['class']})}
/* swipe left = next day, swipe right = previous day (not on journal cards, which swipe to delete, or on charts and inputs) */
const calTab=()=>!(tab==='profile'||(tab==='today'&&sub==='trends')||(tab==='habits'&&hd));
function calMonth(n){const d=new Date(calY,calMo+n,1);calY=d.getFullYear();calMo=d.getMonth();calDir=n;render()}
function openCal(){if(calOpen||!calTab())return;calOpen=true;const d=new Date(day+'T12:00:00');calY=d.getFullYear();calMo=d.getMonth();render()}
function closeCalAnim(){if(!calOpen||closeCalAnim.b)return;const w=document.getElementById('calw');
 if(AN&&w&&w.firstChild){closeCalAnim.b=1;w.classList.add('out');setTimeout(()=>{closeCalAnim.b=0;w.classList.remove('out');calOpen=false;render()},270)}else{calOpen=false;render()}}
/* calendar open: a horizontal swipe anywhere on the screen (on the calendar, on its dimmed backdrop, over buttons and
   dates) changes the month, and a swipe up puts it away. The month changes as soon as the finger has clearly gone
   sideways, so it does not depend on the touch ending cleanly, and the page behind never scrolls instead. */
{let cx=0,cy=0,ct=0,on=false,done=false;
 document.addEventListener('touchstart',e=>{on=false;if(!calOpen||e.touches.length!==1||document.querySelector('.dlg,.plsh'))return;const t=e.target;
  if(t.closest&&t.closest('input,select,textarea'))return;on=true;done=false;cx=e.touches[0].clientX;cy=e.touches[0].clientY;ct=Date.now()},{passive:true});
 document.addEventListener('touchmove',e=>{if(!on||!calOpen||e.touches.length!==1)return;const t=e.touches[0],dx=t.clientX-cx,dy=t.clientY-cy;
  if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.2&&e.cancelable)e.preventDefault();
  if(!done&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4){done=true;calMonth(dx<0?1:-1)}},{passive:false});
 document.addEventListener('touchend',e=>{if(!on)return;on=false;if(done)return;const t=e.changedTouches[0],dx=t.clientX-cx,dy=t.clientY-cy;
  if(Date.now()-ct>700)return;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){calMonth(dx<0?1:-1);return}
  if(dy<-55)closeCalAnim()},{passive:true});
 document.addEventListener('touchcancel',()=>{on=false},{passive:true})}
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
  if(t.closest&&t.closest('#tour,#wsv,.tch,.hpc,input,textarea,select,.strip,#ib,nav,#hb,#msh,#hpop,#dp,#lt,.dlg,.plsh,#calw,.editing,#ut,header,#sp,#wl,#ob'))return;
  if(DP||ed||calOpen||isF(document.activeElement)||document.querySelector('.dlg,.plsh'))return;ok=true;pullTop=scrollY<=2;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now()},{passive:true});
 document.addEventListener('touchend',e=>{if(!ok)return;ok=false;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  /* pull down from the top of the Calorie page: open the calendar */
  if(calTab()&&pullTop&&scrollY<=2&&dy>80&&Math.abs(dx)<dy*.6){openCal();return}
  if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2||Date.now()-st>700)return;
  slideDay(dx<0?1:-1)},{passive:true})}
function gSync(){document.body.dataset.tab=tab;padSync();
 /* re-renders (an AI result, a save) keep the bars where they are; a new tab, or a page too short or too
    close to the top to scroll them back, brings them back */
 if(gSync.t!==tab+'/'+sub||padSync.keep||scrollY<40){gSync.t=tab+'/'+sub;ibReset()}
 const m=document.getElementById('app');if(m)m.style.minHeight='';const hb=Math.round(document.querySelector('header').getBoundingClientRect().bottom);document.documentElement.style.setProperty('--hb',hb+'px');dockSync()}
{const _r=render;render=function(f){_r(f);gSync();obSync();if(document.getElementById('tour'))trResize()}}

/* date strip: the dates follow the finger inside the strip. Days before and after the visible seven are added while
   dragging so the row never shows a gap, and on release it settles on the nearest day (a quick flick can go further). */
{let sw=null,st=null,x0=0,y0=0,t0=0,lx=0,lt=0,vx=0,mode=0,step=0,maxN=0,minN=0,cells={},ex=[];
 const nd=n=>shift(day,n);
 const clean=()=>{ex.forEach(e=>e.remove());ex=[];cells={}};
 const build=()=>{const k=[...st.children].filter(c=>c.classList.contains('dy'));if(k.length<2)return false;
  step=k[1].offsetLeft-k[0].offsetLeft;const w=k[0].offsetWidth,h=k[0].offsetHeight;if(!(step>0))return false;
  k.forEach((c,i)=>cells[i-3]=c);
  for(let n=-9;n<=9;n++){if(cells[n]||n>maxN+1&&n>3)continue;const dt=new Date(nd(n)+'T12:00:00'),b=document.createElement('button');
   b.className='dy';b.tabIndex=-1;b.setAttribute('aria-hidden','true');b.style.cssText='position:absolute;top:0;left:'+(k[0].offsetLeft+(n+3)*step)+'px;width:'+w+'px!important;height:'+h+'px!important;pointer-events:none';
   b.innerHTML='<span>'+dt.toLocaleDateString('en-US',{weekday:'short'})+'</span><b>'+dt.getDate()+'</b>';if(nd(n)===todayS)b.classList.add('td');
   st.appendChild(b);ex.push(b);cells[n]=b}
  return true};
 const mv=(dx,anim)=>{st.style.transition=anim?'translate .2s cubic-bezier(.25,.8,.3,1)':'none';st.style.translate=dx+'px 0'};
 const mark=dx=>{const n=Math.max(minN,Math.min(maxN,Math.round(-dx/step)));for(const k in cells)cells[k].classList.toggle('sel',+k===n);return n};
 const ok=e=>{if(e.touches.length!==1||document.querySelector('.dlg,.plsh,#tour')||calOpen||document.body.classList.contains('touring'))return false;return true};
 document.addEventListener('touchstart',e=>{mode=0;sw=e.target.closest&&e.target.closest('header .sw');if(!sw||!ok(e)||swB){sw=null;return}
  st=sw.querySelector('.strip');if(!st)return;const t=e.touches[0];x0=lx=t.clientX;y0=t.clientY;t0=lt=Date.now();vx=0;
  maxN=Math.round((new Date(shift(todayS,7)+'T12:00:00')-new Date(day+'T12:00:00'))/864e5);minN=-9},{passive:true});
 document.addEventListener('touchmove',e=>{if(!sw||!st||e.touches.length!==1)return;const t=e.touches[0],dx=t.clientX-x0,dy=t.clientY-y0;
  if(!mode){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;if(Math.abs(dx)>Math.abs(dy)*1.1){clean();if(build())mode=1;else{sw=null;return}}else{sw=null;return}}
  if(e.cancelable)e.preventDefault();
  const now=Date.now();if(now>lt){vx=(t.clientX-lx)/(now-lt)*.6+vx*.4;lx=t.clientX;lt=now}
  /* the future stops a week after today, so pulling past it resists */
  let d=dx;const lim=-maxN*step;if(d<lim)d=lim+(d-lim)*.25;if(d>9*step)d=9*step;
  mv(d);mark(d)},{passive:false});
 const end=e=>{if(!sw||!st){sw=null;return}const s=st;sw=null;if(mode!==1){clean();return}mode=0;
  const t=e.changedTouches&&e.changedTouches[0],dx=(t?t.clientX:lx)-x0,fl=Math.abs(vx)>.45?vx*140:0;
  const n=Math.max(minN,Math.min(maxN,Math.round(-(dx+fl)/step)));
  if(n===0){mv(0,true);setTimeout(()=>{if(s.isConnected&&!sw)clean();s.style.translate='';s.style.transition=''},230);return}
  mv(-n*step,true);swB=true;s.style.transitionDuration='.16s';
  /* the strip keeps settling on screen while the new day is drawn straight away */
  const nday=nd(n);s.dataset.kept='1';
  requestAnimationFrame(()=>{window.stripSkip=true;window.stripKeep=s;day=nday;wopen=false;slDir=n>0?1:-1;render();setTimeout(()=>{swB=false},170)})};
 document.addEventListener('touchend',end,{passive:true});
 document.addEventListener('touchcancel',e=>{if(sw&&mode===1){end(e)}},{passive:true})}
