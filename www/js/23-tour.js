/* Nourish · Guided tour */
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
 {tab:'today',sub:'log',sel:'#ib .sb',t:'Type food in plain words',b:'<em>145 g rice plus 60 g egg burji plus fish curry</em> becomes three entries, each with its own calories. Exercise goes in the same box — “walk 30 min” — and is added to your budget.'},
 {tab:'today',sub:'log',sel:'#gsk .wact',t:'Search, Plan and Weight',b:'<em>Search</em> looks up a food before you eat it, or compares two. <em>Plan</em> builds a named day you can apply to any date. <em>+ Weight</em> records a weigh-in without touching earlier days.'},
 {tab:'today',sub:'trends',sel:'.seg',t:'Trends',b:'The same tab, switched to graphs: calories against your goal, macros, fiber, sugar and weight over 7 or 30 days. Drag across any graph to read a single day.'},
 {tab:'habits',sel:'.hadd',t:'Habits and Health',b:'Habits keeps a streak and a month of squares for anything you do daily. The <em>Health</em> tab is a yes/no check-in on how you feel, with thirty days of history so patterns show up. Everything works offline — <em>Settings</em> has your profile, backup and the app settings.'},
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
/* the widget offer comes once the app is set up and quiet: after the profile exists, the welcome, lock screen and
   new-user tour are gone and nothing else is open. It is made once per install. */
function widgetPromptWhenReady(n){n=n||0;if(wgGet('ct1wgp')||n>400)return;
 const shown=e=>{if(!e||!e.getClientRects().length)return false;const c=getComputedStyle(e);
  return c.visibility!=='hidden'&&c.display!=='none'&&parseFloat(c.opacity||'1')>.05};
 const busy=!S.profile||!trSeen()||TR||document.body.classList.contains('touring')||document.hidden||
  ['#wl','#sp','#ob','#lk','#tour','.dlg','.plsh'].some(q=>shown(document.querySelector(q)));
 if(busy){setTimeout(()=>widgetPromptWhenReady(n+1),1500);return}
 widgetPromptMaybe().catch(()=>{})}
setTimeout(()=>widgetPromptWhenReady(0),2500);
