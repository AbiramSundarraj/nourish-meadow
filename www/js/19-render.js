/* Nourish · Main render() and its event wiring */
/* swap a button's label with a short cross-fade (used by the two-tap confirm buttons) */
function armLabel(t,text,warn){if(!AN){t.textContent=text;t.style.color=warn?'var(--rd)':'';return}
 t.style.transition='opacity .22s ease,color .22s ease';t.style.opacity='0';
 setTimeout(()=>{if(!t.isConnected)return;t.textContent=text;t.style.color=warn?'var(--rd)':'';t.style.opacity='1'},220)}
/* the Today chip is one persistent button in the header. render() only flips its state, so it fades and scales in and out,
   and glides between its places when the tab changes, instead of being rebuilt (and replaying an entrance) on every render */
/* Daily check-in ring: render() rebuilds it, so sweep from the last drawn value to the new one */
let hkP=null,hkRaf=0;
function hkSync(){cancelAnimationFrame(hkRaf);const g=document.querySelector('.hkg');if(!g)return;
 const to=parseFloat(g.style.getPropertyValue('--p'))||0,from=hkP;
 if(from==null||from===to||!AN||matchMedia('(prefers-reduced-motion: reduce)').matches){hkP=to;return}
 const t0=performance.now(),step=now=>{const x=Math.max(0,Math.min(1,(now-t0)/500));hkP=from+(to-from)*(1-Math.pow(1-x,3));
  g.style.setProperty('--p',hkP+'%');if(x<1)hkRaf=requestAnimationFrame(step)};
 g.style.setProperty('--p',from+'%');hkRaf=requestAnimationFrame(step)}
function tdySync(want){const b=document.getElementById('tdy');if(!b)return;
 b.dataset.pos=document.body.classList.contains('calorie-log')?'log':'std';
 if(want){b.dataset.dir=day>todayS?'fut':'past';if(!b.classList.contains('show')){void b.offsetWidth;b.classList.add('show')}}
 else b.classList.remove('show');
 /* Habits and Health have a + in the title row: the chip sits to its left */
 b.style.right=b.style.top='';const a=want&&document.querySelector('#tt .hadd');
 if(a){const h=b.offsetParent.getBoundingClientRect(),p=a.getBoundingClientRect();
  b.style.right=(h.right-p.left+8)+'px';b.style.top=(p.top-h.top+(p.height-b.offsetHeight)/2)+'px'}}
function qtText(){const d=new Date(),n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),ti=['today','weight','habits','profile'].indexOf(tab)+1,k=(n+ti*11+(tab==='today'&&sub==='trends'?5:0))%QUOTES.length;return'\u201c'+QUOTES[k]+'\u201d'}
function render(f){if(!isF(document.activeElement))document.body.classList.remove('kb','kbi');document.body.classList.toggle('na',!f);document.body.classList.toggle('nomo',!AN);
 document.body.classList.toggle('calorie-log',tab==='today'&&sub==='log');
 document.body.classList.toggle('habit-edit',tab==='habits'&&!!hf);
 document.body.classList.toggle('set-root',tab==='profile'&&!sec);
 const oS=document.querySelector('.strip'),oSL=oS?oS.scrollLeft:null;/* the strip is a native scroller: its position survives the redraw */
 if(tab==='profile')calOpen=false;
 const $=id=>document.getElementById(id),q=s=>document.querySelectorAll(s);
 {const e=$('qt');if(e){e.textContent=tab==='profile'?'':qtText();e.style.display=tab==='profile'?'none':''}}
 const hdo=tab==='habits'&&hd&&(S.habits||[]).find(x=>x.id===hd);const nd=tab==='profile'||(tab==='today'&&sub==='trends')||!!hdo;if(nd)calOpen=false;$('tt').innerHTML=hdo?'<button type="button" class="bk" data-hback aria-label="Back to Habits"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></svg></button><span class="ttl">Habits</span>':nd?(tab==='profile'&&sec&&S.profile?'<button type="button" class="bk" data-back aria-label="Back to Settings"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></svg></button>':'')+'<span class="ttl">'+(tab==='profile'?(sec?SECN[sec]:'Settings'):'Trends')+'</span>':'';
 q('nav [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));{const lt=$('lt'),hd0=document.querySelector('header');lt.hidden=tab!=='today';$('fso').hidden=$('planopen').hidden=tab!=='today'||sub!=='log';hd0.classList.toggle('hlt',tab==='today');lt.dataset.i=sub==='trends'?1:0;lt.querySelectorAll('button').forEach(b=>{const on=b.dataset.u===sub;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)})}$('ib').style.display=tab==='today'&&sub==='log'?'':'none';$('hb').style.display=tab==='habits'&&hf!=='new'&&!hd?'':'none';
 {const fr=calOpen&&!calWas?' fresh':'';$('calw').innerHTML=calOpen?'<div class="cs'+fr+'" id="cs"></div>'+cal(fr):'';calWas=calOpen}
 document.documentElement.classList.toggle('calo',calOpen);
 const a=$('app');a.innerHTML=({today:sub==='trends'?vTrends:vToday,weight:vWeight,habits:vHabits,health:vHealth,profile:vProfile}[tab])();NEWW=new WeakSet();
 if(tab==='profile'&&!S.profile&&!S.user){a.insertAdjacentHTML('afterbegin','<div class="card"><h2>Welcome back?</h2><div class="mu" style="font-size:12px;margin-bottom:8px">Sign in with Google to restore your data, or fill in your details below.</div><button class="gbtn" id="gsi2" type="button"><svg class="glg" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Sign in with Google</span></button><div class="mu" id="sy" style="margin-top:8px;font-size:12px">'+esc(syncMsg)+'</div></div>');$('gsi2').onclick=gSignIn}
 {const dd=day===lastDay?0:(day>lastDay?1:-1),sk=tab==='profile'?(sec||''):null,sdd=sk!==null&&lastSk!==null&&sk!==lastSk?(sk===''?-1:1):0,sd=slDir||dd||sdd;lastDay=day;lastSk=sk;slDir=0;a.onanimationend=e=>{if(e.target===a)a.classList.remove('sl')};if(sd&&AN){a.style.setProperty('--dx',sd*28+'px');a.classList.remove('sl');void a.offsetWidth;a.classList.add('sl')}}
 if(!nd){$('tt').innerHTML=strip('');stripFit(oSL)}
 {const t=(tab==='health'||tab==='habits'&&!hd&&!hf)&&document.querySelector('#tt .mttl');if(t){t.classList.add('htt');t.insertAdjacentHTML('beforeend','<button type="button" class="hadd" aria-label="'+(tab==='health'?'Add something to track':'New habit')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>');t.lastChild.onclick=tab==='health'?()=>{hEdit=!hEdit;render();if(hEdit&&$('hkin')){$('hkin').scrollIntoView({block:'center'});$('hkin').focus({preventScroll:true})}}:()=>$('hnew').click()}}
 tdySync(!nd&&day!==todayS);
 hkSync();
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
  if(calOpen){closeCal();return}calOpen=true;const d=new Date(day+'T12:00:00');calY=d.getFullYear();calMo=d.getMonth();render();calTip()};
 q('[data-u]').forEach(b=>b.onclick=()=>{if(sub===b.dataset.u)return;subFrom=sub;sub=b.dataset.u;slDir=sub==='trends'?1:-1;scrollTo({top:0,behavior:'instant'});render(true)});
 const wsave=(id,fn)=>{const v=parseFloat($(id).value);if(v>20&&v<400){fn(Math.round(v*100)/100);save();render()}};
 if($('wpl'))$('wpl').onclick=()=>{fitEntryBars(!wopen);wopen=!wopen;const w=document.querySelector('.wrw');if(!w){render();if(wopen&&$('wq'))$('wq').focus();return}
  w.classList.toggle('open',wopen);$('wpl').textContent=wopen?'Cancel':'+ Weight';setTimeout(()=>{if(typeof dockSync==='function')dockSync()},480);if(wopen)setTimeout(()=>{if($('wq'))$('wq').focus({preventScroll:true})},AN?300:0);else if($('wq'))$('wq').blur()};
 if($('wqs'))$('wqs').onclick=()=>{const v=parseFloat($('wq').value);if(!(v>20&&v<400))return;S.weights[day]=Math.round(v*100)/100;wopen=false;save();const w=document.querySelector('.wrw');if(w)w.classList.remove('open');if($('wq'))$('wq').blur();setTimeout(()=>{setTimeout(()=>{const k=document.querySelector('.wtx');if(k&&k.animate)k.animate([{scale:1},{scale:1.12,background:'#ffd23f',color:'#1b1a24'},{scale:1}],{duration:600,easing:'ease-out'})},60);if(goalReached()){tab='weight';scrollTo({top:0});render(true)}else render()},AN?460:0)};
 if(tab==='today'&&sub==='log'){
  $('add').onclick=addEntry;$('ft').onkeydown=e=>{if(e.key==='Enter')addEntry()};
  bindSwipe();
  q('[data-mq]').forEach(b=>b.onclick=e=>{e.stopPropagation();macroPop(+b.dataset.mq)});
  q('[data-ef]').forEach(b=>b.onclick=()=>openEd('f',+b.dataset.ef));
  q('[data-ea]').forEach(b=>b.onclick=()=>openEd('a',+b.dataset.ea));
  q('[data-del]').forEach(b=>b.onclick=()=>{ed=null;delAnim(b,()=>{S.logs[day].splice(+b.dataset.del,gn(S.logs[day],+b.dataset.del));save();render()})});
  q('[data-da]').forEach(b=>b.onclick=()=>{ed=null;delAnim(b,()=>{S.acts[day].splice(+b.dataset.da,1);save();render()})});
  bindEd();
  q('[data-rcf]').forEach(b=>b.onclick=()=>recalcDay(+b.dataset.rcf));
  q('[data-goai]').forEach(b=>b.onclick=()=>{tab='profile';sec='ai';PD=null;calOpen=false;scrollTo({top:0,behavior:'instant'});render(true)});}
 if(tab==='weight'){
  $('wadd').onclick=()=>{fitEntryBars(!wnOpen);wnOpen=!wnOpen;$('wne').classList.toggle('open',wnOpen);$('wadd').textContent=wnOpen?'Cancel':'+ Weight';$('wadd').setAttribute('aria-expanded',wnOpen);if(wnOpen)setTimeout(()=>{if($('wnq'))$('wnq').focus({preventScroll:true})},AN?300:0);else if($('wnq'))$('wnq').blur()};
  $('wnsv').onclick=()=>{const v=parseFloat($('wnq').value);if(!(v>20&&v<400))return;S.weights[day]=Math.round(v*100)/100;wnOpen=false;save();render()};
  $('wnq').onkeydown=e=>{if(e.key==='Enter')$('wnsv').click()};
  $('wnx').onclick=()=>$('wadd').click();
  const twu=v=>{v=Math.max(20,Math.min(300,Math.round(v*100)/100));$('tw').value=weightText(v);$('twi').textContent=twInfo(v)};
  q('[data-st]').forEach(b=>b.onclick=()=>twu((+$('tw').value||curW())+ +b.dataset.st));
  q('[data-tc]').forEach(b=>b.onclick=()=>twu(+b.dataset.tc));
  $('tw').oninput=()=>{$('twi').textContent=twInfo(+$('tw').value)};
  $('twp').onclick=()=>{twOpen=!twOpen;twFold(twOpen);$('twp').setAttribute('aria-expanded',twOpen);const t=S.profile&&S.profile.tw;$('twp').textContent=twOpen?'Close':t?'Edit':'Set target';};
  $('tws').onclick=()=>{const v=parseFloat($('tw').value);if(!S.profile||!(v>20&&v<400))return;S.profile.tw=Math.round(v*100)/100;S.profile.twDir=twDirOf(S.profile.tw);delete S.profile.twDone;twOpen=false;save();$('tw').blur();twFold(false,render)};
  q('[data-ng]').forEach(b=>b.onclick=()=>leave(b.closest('.grc'),()=>{const p=S.profile,g=b.dataset.ng;p.goal=g;
   if(g==='maintain')p.twDone=p.tw;else{p.tw=0;delete p.twDir;delete p.twDone;twOpen=true}save();render();arrive(document.querySelector('.wxc'))}));
  if($('twc'))$('twc').onclick=()=>{if(S.profile){S.profile.tw=0;save();render()}};
  const sv=$('wsv');if(sv&&WCH){const sel=i=>{if(wsel===WCH.k[i])return;wsel=WCH.k[i];const pt=WCH.pts[i];['wcr','wcg'].forEach(id=>{$(id).setAttribute('cx',pt[0]);$(id).setAttribute('cy',pt[1])});chartReadout($('wrd').parentNode,`<span class="mu" id="wrd">${fmtS(wsel)}</span><b id="wrv">${weightText(S.weights[wsel])} kg</b>`)};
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
  if($('hn')){const E=$('hemo');const preview=()=>{if(E.dataset.man!=='1')E.value=hEmoji($('hn').value)};$('hn').oninput=preview;E.onclick=()=>openEmoji(E,()=>hEmoji($('hn').value));E.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();E.click()}};$('hrns').onclick=e=>{const b=e.target.closest('[data-rn]');if(!b)return;const v=b.dataset.rn,on1=v!=='0',on2=v==='2';$('hrn').value=v;
   $('hrns').querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
   $('ht1w').classList.toggle('rdis',!on1);$('ht2w').classList.toggle('rdis',!on2);document.querySelector('[data-tp=\"ht1\"]').disabled=!on1;document.querySelector('[data-tp=\"ht2\"]').disabled=!on2};q('[data-tp]').forEach(b=>b.onclick=()=>openTP(b.dataset.tp))}
  const hclr=id=>Object.keys(S.hlog||{}).forEach(d=>{if(S.hlog[d])delete S.hlog[d][id]});
  const askDlg=(t,msg,ok,fn)=>{if(document.querySelector('.dlg:not(.out)'))return;hconf=null;
   const m=document.createElement('div');m.className='dlg';m.innerHTML='<div class="dlgb" role="alertdialog" aria-modal="true"><h2>'+t+'</h2><div class="mu">'+msg+'</div><div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px"><button class="x" data-dc>Cancel</button><button class="sv dng" data-dok>'+ok+'</button></div></div>';
   const close=()=>closeDlg(m);m.onclick=e=>{if(e.target===m)close()};m.querySelector('[data-dc]').onclick=close;m.querySelector('[data-dok]').onclick=()=>{close();fn()};document.body.appendChild(m)};
  q('[data-hr]').forEach(b=>b.onclick=()=>{const id=b.dataset.hr,h=S.habits.find(x=>x.id===id);if(!h)return;askDlg('Reset progress?','All ticks for \u201c'+esc(h.name)+'\u201d will be cleared and it will restart from today.','Reset',()=>{hclr(id);h.start=todayS;save();render()})});
  q('[data-hd]').forEach(b=>b.onclick=()=>{const id=b.dataset.hd,h=S.habits.find(x=>x.id===id);if(!h)return;askDlg('Delete habit?','\u201c'+esc(h.name)+'\u201d and all its progress will be permanently deleted.','Delete',()=>leave(b.closest('.card'),()=>{S.habits=S.habits.filter(x=>x.id!==id);hclr(id);save();render()}))});
  if($('hnew'))$('hnew').onclick=()=>{hf='new';hconf=null;render();const n=$('hn'),f=n&&n.closest('.card');
   if(n){try{n.focus({preventScroll:true})}catch(e){}setTimeout(()=>{try{n.focus({preventScroll:true})}catch(e){}},AN?340:40)}
   morphCard(f,1,true)};if($('hx'))$('hx').onclick=()=>{const f=$('hx').closest('.card'),h0=f?f.offsetHeight:0,id=hf;if(id==='new'&&f&&AN&&f.animate){f.style.overflow='hidden';f.style.pointerEvents='none';const a=f.animate([{height:h0+'px',opacity:1,transform:'none'},{height:'0px',opacity:0,transform:'translateY(14px) scale(.96)',paddingTop:'0px',paddingBottom:'0px'}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});a.onfinish=()=>{hf=false;render()};return}hf=false;render();morphCard(id&&id!=='new'?document.querySelector('[data-hcard="'+id+'"]'):null,h0,false)};
  q('[data-wd]').forEach(b=>b.onclick=()=>{b.classList.toggle('on');if(!document.querySelector('[data-wd].on'))b.classList.add('on')});
  if($('hne'))$('hne').onclick=()=>{const on=!$('hne').classList.contains('on');$('hne').classList.toggle('on',on);$('hne').setAttribute('aria-checked',on);$('hgw').classList.toggle('rdis',on)};
  if($('hs'))$('hs').onclick=()=>{const n=$('hn').value.trim();if(!n)return;const wd=[...document.querySelectorAll('[data-wd].on')].map(b=>+b.dataset.wd);
   const o={name:n.slice(0,40),target:Math.max(1,+$('ht').value||1),start:$('hdt').value||todayS,goal:$('hne').classList.contains('on')?0:Math.max(1,+$('hg').value||30),days:wd.length&&wd.length<7?wd:null,note:($('hnote').value||'').trim().slice(0,500),rn:+$('hrn').value,t1:$('ht1').value||'09:00',t2:$('ht2').value||'20:00'};
   o.emoji=$('hemo').dataset.man==='1'?$('hemo').value:'';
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
  q('[data-kd]').forEach(b=>b.onclick=()=>{if(b.dataset.arm){leave(b.parentNode,()=>{delete S.kb[b.dataset.kd];save();render()});return}b.dataset.arm='1';b.textContent='Tap to confirm';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='Delete'}},2500)});
  q('[data-po]').forEach(b=>b.onclick=()=>b.closest('.pkw').classList.toggle('open'));
  q('[data-pk]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.pk.split(':');PD[k]=k==='goal'?v:+v;b.parentNode.style.setProperty('--i',[...b.parentNode.querySelectorAll('.op')].indexOf(b));b.parentNode.querySelectorAll('.op').forEach(x=>x.classList.toggle('on',x===b));{const w=b.closest('.pkw');w.querySelector('.ps').innerHTML=b.querySelector('.oe').outerHTML+b.querySelector('.ot').outerHTML;/* let the highlight slide to the new option before the list folds away */setTimeout(()=>w.classList.remove('open'),AN?300:0)}
   if(k==='goal'){const pg=document.querySelector('[data-pg="pace"]');if(pg)pg.classList.toggle('dim',v==='maintain');const nm=document.getElementById('pnm');if(nm)nm.style.display=v==='maintain'?'inline':'none'}});
  if($('ps'))$('ps').onclick=()=>{const p={name:($('pN').value||'').trim().slice(0,30),sex:$('pS').value,a:+$('pA').value,h:+$('pH').value,w:+$('pW').value,tw:+$('pT').value||0,act:PD.act,goal:PD.goal,pace:PD.pace};
   if(!p.name){const n=$('pN');n.style.borderBottomColor='var(--rd)';n.placeholder='Please enter your name';n.focus();n.oninput=()=>{n.style.borderBottomColor=''};return}
   if(!(p.a>0&&p.h>0&&p.w>0))return;PD=null;{const o=S.profile;if(o&&o.tw===p.tw){p.twDir=o.twDir;p.twDone=o.twDone}else if(p.tw)p.twDir=twDirOf(p.tw)}S.profile=p;if(!Object.keys(S.weights).length)S.weights[todayS]=p.w;save();sec=null;tab='profile';scrollTo({top:0,behavior:'instant'});render(true)};
  if($('thm'))$('thm').onclick=e=>{const b=e.target.closest('[data-th]');if(!b)return;try{localStorage.setItem('ct1theme',b.dataset.th)}catch(x){}document.documentElement.classList.add('thx');setTimeout(()=>document.documentElement.classList.remove('thx'),500);applyTheme();$('thm').style.setProperty('--i',['system','light','dark'].indexOf(b.dataset.th));$('thm').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
  if($('tgD'))$('tgD').onclick=()=>{const on=!isDarkNow();try{localStorage.setItem('ct1theme',on?'dark':'light')}catch(e){}
   document.documentElement.classList.add('thx');setTimeout(()=>document.documentElement.classList.remove('thx'),500);
   applyTheme();const b=$('tgD');if(b){b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}};
  q('details[data-dd]').forEach(d=>d.ontoggle=()=>{DD[d.dataset.dd]=d.open});
  if($('wga'))widgetSettings($('wga'),$('wgn'),$('wgd'));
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
   if(cap()&&cap().App&&cap().App.getInfo)cap().App.getInfo().then(v=>{if($('ver'))$('ver').textContent='Version '+v.version+' \u00b7 '+v.build}).catch(()=>{if($('ver'))$('ver').textContent='Version unavailable'})}
  if($('gsi'))$('gsi').onclick=gSignIn;if($('gso'))$('gso').onclick=logoutDlg;
  const toMain=(s,ms)=>setTimeout(()=>{if(tab==='profile'&&sec===s){PD=null;sec=null;scrollTo({top:0,behavior:'instant'});render(true)}},ms);
  if($('bkd'))$('bkd').onclick=()=>{const b=$('bkd');if(b.disabled)return;
   warnDlg('Delete backup?','There is no way to recover it once deleted. Data on this phone stays, and a new backup is made after your next change while signed in.','Delete',async()=>{
   b.disabled=true;syncMsg='Deleting backup\u2026';paintSync();
   try{if(!tok)await gRefresh(true);await delBackup()}catch(e){syncMsg=e.message==='auth'?'Sign in again':'Can\u2019t reach Google'}
   render(true)})};
  if($('bkr'))$('bkr').onclick=async()=>{const b=$('bkr'),t=b.querySelector('b');if(b.disabled)return;
   if(!b.dataset.arm){b.dataset.arm='1';armLabel(t,'Tap again to restore',true);setTimeout(()=>{if(b.isConnected&&!b.disabled){b.dataset.arm='';armLabel(t,'Restore',false)}},3000);return}
   b.disabled=true;syncMsg='Restoring\u2026';paintSync();
   try{if(!tok)await gRefresh(true);const ok=await pull(true);if(ok)syncMsg='Restored from Google'}catch(e){syncMsg=e.message==='auth'?'Sign in again to restore':'Can\u2019t reach Google'}
   render(true)};
  if($('aiPs'))$('aiPs').onclick=e=>{const b=e.target.closest('[data-ap]');if(!b)return;$('aiP').value=b.dataset.ap;$('aiPs').querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)})};
  if($('ais')){$('ais').onclick=()=>{const k=$('aiK').value.trim()||(AI&&AI.k)||'';if(!k){$('aist').textContent='Paste your API key first';return}AI={p:$('aiP').value,m:$('aiM').value.trim(),k};try{localStorage.setItem('ct1ai',JSON.stringify(AI))}catch(e){}resumeAI();if(navigator.onLine===false){$('aist').textContent='Saved. Pending changes will recalculate when connected.';return}$('aist').textContent='Testing…';aiParse('1 banana').then(r=>{const out=$('aist');if(out)out.textContent=r&&r.fo.length?'Works: '+r.fo[0].name+' '+r0(r.fo[0].cal)+' kcal':'Saved';toMain('ai',1400)}).catch(e=>{const out=$('aist');if(out)out.textContent='Saved, but the test failed ('+(e.message||e)+'). Check the key and model name.'})};$('aic').onclick=()=>{AI=null;try{localStorage.removeItem('ct1ai')}catch(e){}render()};}
 }
}
document.querySelectorAll('nav [data-t]').forEach(b=>b.onclick=()=>{if(b.dataset.t==='profile'&&tab==='profile'&&sec&&S.profile){sec=null;PD=null;scrollTo({top:0,behavior:'instant'});render(true);return}if(tab===b.dataset.t&&scrollY>4&&!calOpen){scrollTo({top:0,behavior:'smooth'});return}tab=b.dataset.t;hd=null;calOpen=false;scrollTo({top:0,behavior:'instant'});render(true)});
document.getElementById('add').onclick=addEntry;document.getElementById('ft').onkeydown=e=>{if(e.key==='Enter')addEntry()};