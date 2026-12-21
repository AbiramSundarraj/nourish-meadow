/* Nourish · Keyboard handling, toasts, swipe, dialogs and pop-ups (macro ideas, menus) */
let kbT=0;const isF=t=>t&&t.matches&&t.matches('input,textarea,select');
/* what to bring into view when the keyboard opens: the whole card if it fits comfortably in the space
   left above the keyboard, otherwise just the field (a tall form such as New habit would otherwise
   be centred by its middle, pushing its first field off the top of the screen) */
const kbBox=t=>{const c=t.closest('.item,.card'),vh=window.visualViewport?visualViewport.height:innerHeight;return c&&c.offsetHeight<vh*.55?c:t};
document.addEventListener('focusin',e=>{const t=e.target;if(!isF(t))return;clearTimeout(kbT);
 if(t.closest('.dlg')){document.body.classList.remove('kb','kbi');return}
 const bar=!!t.closest('#ib');document.body.classList.toggle('kbi',bar);if(bar)return;document.body.classList.add('kb');
 setTimeout(()=>{if(!t.isConnected||document.activeElement!==t||document.querySelector('.dlg'))return;try{kbBox(t).scrollIntoView({block:'center',behavior:AN?'smooth':'auto'})}catch(x){}},380)});
/* The nav returns only once the keyboard has fully closed, so it never shows at the lifted height. */
let kbW=innerWidth,kbH=innerHeight;
const kbFull=()=>{if(innerWidth!==kbW){kbW=innerWidth;kbH=innerHeight}kbH=Math.max(kbH,innerHeight);return innerHeight>kbH-100};
kbFull();
document.addEventListener('focusout',()=>{clearTimeout(kbT);kbT=setTimeout(()=>{if(!isF(document.activeElement)){const t0=Date.now(),done=()=>{if(isF(document.activeElement))return;if(kbFull()||Date.now()-t0>800)document.body.classList.remove('kb','kbi');else kbT=setTimeout(done,50)};done()}else if(document.activeElement.closest('#ib'))document.body.classList.remove('kb')},150)});
window.addEventListener('resize',()=>{const a=document.activeElement;if(document.body.classList.contains('kb')&&isF(a)&&!a.closest('#ib,.dlg')&&!document.querySelector('.dlg'))try{kbBox(a).scrollIntoView({block:'center'})}catch(x){}});
let delBusy=false;
function undoToast(msg,undo){let u=document.getElementById('ut');if(!u){u=document.createElement('div');u.id='ut';document.body.appendChild(u)}
 clearTimeout(undoToast.t);const ib=document.getElementById('ib'),top=ib&&ib.style.display!=='none'?ib.getBoundingClientRect().top:innerHeight-70;u.style.bottom=Math.max(70,innerHeight-top+6)+'px';
 u.innerHTML=`<span>${esc(msg)}</span><button type="button">Undo</button>`;u.classList.remove('msg');u.classList.add('show');
 u.querySelector('button').onclick=()=>{u.classList.remove('show');clearTimeout(undoToast.t);undo()};undoToast.t=setTimeout(()=>u.classList.remove('show'),5000)}
/* a short note that fades away by itself (no button) */
/* the calendar tip shows on the first 3 calendar opens of each day, counted over all windows */
function calTip(){try{const d=iso(new Date());let o=JSON.parse(localStorage.getItem('ct1caltip')||'{}');if(o.d!==d)o={d,n:0};if(o.n>=3)return;o.n++;localStorage.setItem('ct1caltip',JSON.stringify(o));tipToast('Tip: swipe down to open the calendar')}catch(e){}}
function tipToast(msg){let u=document.getElementById('ut');if(!u){u=document.createElement('div');u.id='ut';document.body.appendChild(u)}
 clearTimeout(undoToast.t);clearTimeout(tipToast.t);const ib=document.getElementById('ib'),top=ib&&ib.style.display!=='none'?ib.getBoundingClientRect().top:innerHeight-70;u.style.bottom=Math.max(70,innerHeight-top+6)+'px';
 u.innerHTML='<span>'+esc(msg)+'</span>';u.classList.add('msg','show');tipToast.t=setTimeout(()=>u.classList.remove('show'),2800)}
function swipeDel(card){const k=card.dataset.ck,x=+card.dataset.cx,d0=day,snap=JSON.stringify({l:S.logs[d0]||[],a:(S.acts&&S.acts[d0])||[]});
 const arr=k==='f'?S.logs[d0]:(S.acts&&S.acts[d0]);if(!arr||!arr[x])return;const n=k==='f'?gn(arr,x):1,nm=n>1?n+' items':arr[x].name;ed=null;
 delAnim(card,()=>{arr.splice(x,n);save();render();undoToast('Deleted '+nm,()=>{const o=JSON.parse(snap);S.logs[d0]=o.l;S.acts=S.acts||{};S.acts[d0]=o.a;save();render()})})}
/* cards stay still: a horizontal swipe anywhere changes the day; double-tap opens the editor (Delete lives there) */
function bindSwipe(){document.querySelectorAll('.ents .item.fc').forEach(card=>{
 card.onclick=e=>{if(card.classList.contains('editing')||e.target.closest('button,input,select,textarea,a'))return;const n=Date.now();if(n-(card._t||0)<350){card._t=0;openEd(card.dataset.ck,+card.dataset.cx)}else card._t=n}})}
function mshClose(){const w=document.getElementById('msh');if(!w)return;w.classList.remove('show');setTimeout(()=>w.remove(),AN?300:0)}
/* ideas pop-up for one macro: how far along you are, plus foods that fit the rest of today */
const MAC=[['Protein','🍗','pr','p'],['Carbs','🍚','carb','c'],['Fat','🥑','fat','f'],['Fiber','🥦','fb','fb'],['Sugar','🍬','su','su']];
function macroPop(i){const m=MAC[i],T=targets(day);if(!m||!T)return;mshClose();
 const t=totals(),goal=+T[m[2]]||0,v=+t[m[3]]||0,left=goal-v,over=i!==3&&left<0,pct=goal?Math.min(100,v/goal*100):0,budget=T.cal+t.b-t.cal;
 const col=['var(--pr)','var(--cb)','var(--ft)','var(--fbc)','var(--sgc)'][i];
 let msg,rows='';
 if(i===4)msg=over?'You are '+r0(-left)+' g over your added-sugar limit. Pick unsweetened options for the rest of the day.':'About '+r0(left)+' g of added sugar left today. Only added sugar counts here, not the natural sugar in fruit or milk.';
 else if(over)msg='You are '+r0(-left)+' g over your target for today. Keep the next meals light on this one.';
 else if(left<=0)msg='Target reached. Nice work.';
 else{msg='About '+r0(left)+' g to go. These fit what is left of today:';
  const seen=new Set(),c=[];K.forEach(k=>{const d=DB[k],nk=k.replace(/&/g,'and');if(seen.has(d)||seen.has(nk))return;seen.add(d);seen.add(nk);const sv=d[4]||100,f=sv/100,val=i===3?(FBD[k]||0)*f:d[i+1]*f,cal=d[0]*f;if(val>=1)c.push({k,val,cal,sv})});
  c.sort((a,b)=>b.val-a.val);
  const fit=c.filter(x=>budget<=0||x.cal<=budget),show=(fit.length?fit:c).slice(0,5);
  rows=show.map(x=>`<button type="button" class="x mps${budget>0&&x.cal>budget?' dim':''}" data-f="${esc(x.k)}"><span>${esc(x.k.replace(/^./,ch=>ch.toUpperCase()))}</span><small>${r0(x.val)} g ${m[0].toLowerCase()} · ${r0(x.cal)} kcal · ${r0(x.sv)} g</small></button>`).join('')}
 const w=document.createElement('div');w.id='msh';
 w.innerHTML=`<div class="dps"></div><div class="dpc mpp" role="dialog" aria-modal="true" aria-label="${m[0]}"><div class="mph"><span class="mpe">${m[1]}</span><div><b>${m[0]}</b><span class="mu">${r0(v)} of ${r0(goal)} g today</span></div><button type="button" class="x mpx" aria-label="Close">✕</button></div><div class="bar"><i style="width:${pct}%;background:${col}"></i></div><div class="mpm">${msg}</div>${rows}${i<4?`<div class="mptp">${MTIP[i]}</div>`:''}${rows?'<div class="mpf">Tap a food to put it in the input bar</div>':''}</div>`;
 document.body.appendChild(w);requestAnimationFrame(()=>w.classList.add('show'));
 w.querySelector('.dps').onclick=mshClose;w.querySelector('.mpx').onclick=mshClose;
 w.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{mshClose();const f=document.getElementById('ft');if(f){f.value=b.dataset.f;try{f.focus()}catch(e){}}})}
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
/* a plain confirm pop-up: Cancel or the red action button */
function confirmDlg(title,msg,ok,fn){if(document.querySelector('.dlg:not(.out)'))return;const m=document.createElement('div');m.className='dlg';
 m.innerHTML='<div class="dlgb" role="alertdialog" aria-modal="true"><h2>'+esc(title)+'</h2><div class="mu">'+esc(msg)+'</div><div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px"><button class="x" data-dc>Cancel</button><button class="sv dng" data-dok>'+esc(ok)+'</button></div></div>';
 const close=()=>closeDlg(m);m.onclick=e=>{if(e.target===m)close()};m.querySelector('[data-dc]').onclick=close;m.querySelector('[data-dok]').onclick=()=>{close();fn()};
 document.body.appendChild(m)}
/* leaving the app: Exit is the highlighted, focused choice */
function exitDlg(go){if(document.querySelector('.dlg:not(.out)'))return;const m=document.createElement('div');m.className='dlg';
 m.innerHTML='<div class="dlgb" role="alertdialog" aria-modal="true" aria-labelledby="exT" aria-describedby="exM"><h2 id="exT">Exit Nourish?</h2><p class="exm" id="exM">Do you want to exit the app?</p><div class="lgr"><button type="button" class="exc" data-dc>Cancel</button><button type="button" class="exo" data-dok>Exit</button></div></div>';
 const close=()=>closeDlg(m);m.onclick=e=>{if(e.target===m)close()};m.querySelector('[data-dc]').onclick=close;m.querySelector('[data-dok]').onclick=()=>{close();go()};
 document.body.appendChild(m);m.querySelector('[data-dok]').focus({preventScroll:true})}
/* log-out confirmation: Cancel is the focused, purple choice; Log out turns red under the finger, then wipes the device */
function logoutDlg(){if(document.querySelector('.dlg:not(.out)'))return;const m=document.createElement('div');m.className='dlg';
 m.innerHTML='<div class="dlgb" role="alertdialog" aria-modal="true" aria-labelledby="lgt"><h2 id="lgt">Log out?</h2><div class="lgw"><b>Warning</b>All Nourish data on this phone is erased as soon as you log out: your profile, food log, weight, habits, plans, saved foods and settings. Your Google backup is not deleted, so signing in again restores it.</div><div class="lgr"><button type="button" class="lgc" data-dc>Cancel</button><button type="button" class="lgo" data-dok>Log out</button></div></div>';
 const close=()=>closeDlg(m),ok=m.querySelector('[data-dok]');let t0=0,busy=false;
 m.onclick=e=>{if(e.target===m&&!busy)close()};m.querySelector('[data-dc]').onclick=()=>{if(!busy)close()};
 ok.onpointerdown=()=>{if(busy)return;t0=Date.now();ok.classList.add('arm')};
 ok.onpointercancel=()=>{if(!busy)ok.classList.remove('arm')};
 ok.onclick=()=>{if(busy)return;busy=true;ok.classList.add('arm');m.querySelector('[data-dc]').disabled=true;
  const wait=Math.max(0,(AN?380:0)-(t0?Date.now()-t0:0));ok.textContent='Logging out\u2026';setTimeout(logoutAndWipe,wait)};
 document.body.appendChild(m);m.querySelector('[data-dc]').focus({preventScroll:true})}
/* a warning to confirm before something that cannot be undone */
function warnDlg(title,msg,ok,fn){if(document.querySelector('.dlg:not(.out)'))return;const m=document.createElement('div');m.className='dlg';
 m.innerHTML='<div class="dlgb" role="alertdialog" aria-modal="true"><h2>'+title+'</h2><div class="mu">'+msg+'</div><div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px"><button type="button" class="x" data-dc>Cancel</button><button type="button" class="sv dng" data-dok>'+ok+'</button></div></div>';
 const close=()=>closeDlg(m);m.onclick=e=>{if(e.target===m)close()};m.querySelector('[data-dc]').onclick=close;m.querySelector('[data-dok]').onclick=()=>{close();fn()};document.body.appendChild(m)}
/* a short note at the bottom that goes away by itself */
function noteToast(msg){let u=document.getElementById('ut');if(!u){u=document.createElement('div');u.id='ut';document.body.appendChild(u)}
 clearTimeout(undoToast.t);u.style.bottom='70px';u.textContent=msg;u.setAttribute('role','status');u.classList.add('msg','show');undoToast.t=setTimeout(()=>u.classList.remove('show'),4000)}
/* a picture of the 4x2 widget on a home screen, filled with today's figures (dashes if they are not ready) */
function widgetPreview(){let T=null,t={};try{T=targets(todayS);t=totals(todayS)||{}}catch(e){}
 const left=T?Math.round(T.cal+(t.b||0)-(t.cal||0)):null,state=left===null||left>400?'':left<-100?' red':' yellow',pct=T&&T.cal?Math.min(100,Math.max(0,(t.cal||0)/(T.cal+(t.b||0))*100)):0;
 const G=T||{},rows=[['Protein',t.p,G.pr,'var(--pr)'],['Carbs',t.c,G.carb,'var(--cb)'],['Fat',t.f,G.fat,'var(--ft)'],['Fiber',t.fb,G.fb,'var(--fbc)'],['Sugar',t.su,G.su,'#d9579a']].map(x=>{const v=Math.round(+x[1]||0),g=Math.round(+x[2]||0),w=g?Math.min(100,v/g*100):0;return '<div class="wpm"><span><i style="background:'+x[3]+'"></i>'+x[0]+'</span><b>'+v+(g?' / '+g:'')+' g</b></div><div class="wpv"><u style="width:'+w+'%;background:'+x[3]+'"></u></div>'}).join('');
 const apps='<div class="wpa"><i></i><i></i><i></i><i></i></div>';
 return '<div class="wph" aria-hidden="true"><div class="wpw'+state+'"><div class="wpt"><em>'+(state===' red'?'Over your goal':state?'Near your goal':'On track')+'</em><span>Today</span></div><div class="wpg"><div class="wpl"><div class="wpr" style="--p:'+pct+'%"><b>'+(left===null?'--':Math.abs(left).toLocaleString('en-US'))+'</b><span>kcal '+(left<0?'over':'left')+'</span></div><div class="wpadd">+ Add</div></div><div class="wpx">'+rows+'</div></div></div>'+apps+'</div>'}
/* first-run offer to add the home-screen widget; Not now (or back, or a tap outside) declines */
function widgetDlg(accept,decline){if(document.querySelector('.dlg:not(.out)'))return false;const m=document.createElement('div');m.className='dlg wgs wa';
 m.innerHTML='<div class="dlgb wgp" role="dialog" aria-modal="true" aria-labelledby="wgt"><i class="wgh" aria-hidden="true"></i><h2 id="wgt">Add the calorie widget</h2><p class="wgx">This is how it looks on your home screen. Android will ask you to confirm.</p>'+widgetPreview()+'<div class="row wgb"><button type="button" class="x" data-dc>Not now</button><button type="button" class="sv" data-dok>Add widget</button></div></div>';
 const close=done=>closeDlg(m,done),no=()=>{close(()=>noteToast('You can add the widget later in Settings.'));decline()};
 m.onclick=e=>{if(e.target===m)no()};
 m.querySelector('[data-dc]').onclick=no;
 m.querySelector('[data-dok]').onclick=()=>{close();accept()};
 document.body.appendChild(m);const sh=m.querySelector('.dlgb');if(AN&&sh.animate)sh.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});m.querySelector('[data-dok]').focus({preventScroll:true});return true}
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