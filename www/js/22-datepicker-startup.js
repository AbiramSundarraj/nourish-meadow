/* Nourish · Date picker, data migrations and app start */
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
 /* with app lock on, the lock screen is the startup screen (same logo, picture and name), so there is only one */
 if(S.profile){
   const d=mk('sp','<div class="lg gp"><div class="lxbg"><i class="lxd lxd1"></i><i class="lxd lxd2"></i><i class="lxd lxd3"></i><i class="lxd lxd4"></i><i class="lxd lxd5"></i><i class="lxd lxd6"></i><i class="lxd lxd7"></i><i class="lxd lxd8"></i><i class="lxd lxd9"></i></div><div class="lxt">Nourish</div><div class="spu"></div></div><div class="tgl">'+TAGLINE+'</div><div class="spt">'+greetMsg()+'</div><div class="spb"><i></i><i></i><i></i></div>');
   {const u=S.user||{},nm=(S.profile.name||u.name||'').trim(),box=d.querySelector('.spu'),
    ini=nm?nm.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase():'N';
    box.innerHTML='<div class="spav">'+esc(ini)+'</div>'+(nm?'<b>'+esc(nm)+'</b>':'');
    const im=box.querySelector('img');if(im)im.onerror=()=>{im.parentNode.textContent=ini}}
   const go=()=>{applyTheme();setTimeout(()=>fade(d,330),3170)};
   /* with app lock on it waits under the lock screen, then plays from the start once you authenticate */
   if(LK.on&&cap())window.spGo=()=>{window.spGo=null;document.body.appendChild(d);go()};else go()}
})();

/* the widgets' "Add" button opens nourish://log */
(function(){const P=cap(),A=P&&P.App;if(!A)return;
 const go=u=>{if(!u||u.indexOf('nourish://log')!==0||!S.profile)return;
  ['nav [data-t="today"]','#lt [data-u="log"]'].forEach(s=>{const b=document.querySelector(s);if(b)b.click()});
  setTimeout(()=>{const i=document.getElementById('ft');if(i)i.focus()},400)};
 A.addListener('appUrlOpen',e=>go(e&&e.url));
 if(A.getLaunchUrl)A.getLaunchUrl().then(r=>go(r&&r.url)).catch(()=>{})})();
