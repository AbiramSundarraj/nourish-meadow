/* Nourish · Graphs and touch read-outs */
function countUp(el,from){if(!AN)return;const t=el.textContent,v=parseFloat(t);from=from||0;if(isNaN(v)||from===v)return;const d=(t.split('.')[1]||'').length,s0=performance.now();(function f(n){const k=Math.max(0,Math.min(1,(n-s0)/700)),e=1-Math.pow(1-k,3);el.textContent=k<1?(from+(v-from)*e).toFixed(d):t;if(k<1)requestAnimationFrame(f)})(s0)}
let PV={b:[0,0,0],r:null,big:{}},NV={},calWas=false,PB={},NB={},lastDay=day,slDir=0,subFrom=null;
const bw=(k,w)=>{NB[k]=w;return'--f:'+(PB[k]==null?0:PB[k])+'%'};
/* monotone cubic: a smooth curve that never overshoots the real values */
function smooth(p){const n=p.length;if(n<2)return'M'+p.join(' ');const s=p.slice(1).map((q,i)=>(q[1]-p[i][1])/((q[0]-p[i][0])||1)),m=p.map((_,i)=>!i?s[0]:i===n-1?s[n-2]:s[i-1]*s[i]<=0?0:2/(1/s[i-1]+1/s[i]));
 return'M'+p[0]+p.slice(1).map((q,i)=>{const h=(q[0]-p[i][0])/3;return'C'+[p[i][0]+h,p[i][1]+m[i]*h]+' '+[q[0]-h,q[1]-m[i+1]*h]+' '+q}).join('')}
function areaLine(pts,bt,id,op){op=op||.25;const l=smooth(pts);return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ac);stop-opacity:${op}"/><stop offset="1" style="stop-color:var(--ac);stop-opacity:0"/></linearGradient></defs><path class="fa" d="${l}L${pts[pts.length-1][0]},${bt}L${pts[0][0]},${bt}Z" fill="url(#${id})"/><path class="ln" pathLength="1" d="${l}" fill="none" stroke="var(--ac)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`}
const dots=pts=>pts.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="1.8" fill="var(--ac)"/>`).join('');
let wsel=null,WCH=null;
function chart(){const k=Object.keys(S.weights).sort().slice(-30);if(k.length<2){WCH=null;return'<div class="mu">Log at least two days to see a trend.</div>'}
 const v=k.map(x=>S.weights[x]),mn=Math.min(...v)-1,mx=Math.max(...v)+1,W=320,H=190;
 const pts=v.map((y,i)=>[8+i*(W-16)/(k.length-1),H-8-(y-mn)/(mx-mn)*(H-16)]);
 if(!k.includes(wsel))wsel=k[k.length-1];const si=k.indexOf(wsel),sp=pts[si];WCH={k,pts,W};
 return `<div class="wro"><span class="mu" id="wrd">${fmtS(wsel)}</span><b id="wrv">${weightText(S.weights[wsel])} kg</b></div><svg id="wsv" viewBox="0 0 ${W} ${H}">${areaLine(pts,H-8,'wg1',.6)}${dots(pts)}<circle id="wcg" cx="${sp[0]}" cy="${sp[1]}" r="8" fill="var(--ac)" opacity=".18"/><circle id="wcr" cx="${sp[0]}" cy="${sp[1]}" r="3.5" fill="var(--ac)" stroke="var(--bg)" stroke-width="1.5"/></svg><div class="row sp mu"><span>${fmtS(k[0])}</span><span>Touch the graph to see a day</span><span>${fmtS(k[k.length-1])}</span></div>`}
let gR=7,GD=null;
const gro=k=>`<div class="gro" data-gro="${k}">Touch the graph to see a day</div>`;
function chartReadout(el,html){if(el.innerHTML===html)return;el.getAnimations().forEach(a=>a.cancel());el.innerHTML=html;el.classList.add('on');
 if(AN&&!matchMedia('(prefers-reduced-motion:reduce)').matches)el.animate([{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:160,easing:'ease-out'})}
function graphScrub(el,n,locate,show,initial=n-1){let selected=initial,wheel=0;
 const select=i=>{selected=Math.max(0,Math.min(n-1,i));show(selected)};
 const at=e=>select(locate(e));
 el.onpointerdown=e=>{el._dn=1;if(el.setPointerCapture)el.setPointerCapture(e.pointerId);at(e)};
 el.onpointermove=e=>{if(el._dn||e.pointerType==='mouse')at(e)};
 el.onpointerup=e=>{if(el._dn)at(e);el._dn=0};
 el.onpointercancel=el.onlostpointercapture=()=>{el._dn=0};
 el.onwheel=e=>{const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;
  if(!dx||(!e.shiftKey&&Math.abs(dx)<=Math.abs(e.deltaY)))return;
  e.preventDefault();const delta=dx*(e.deltaMode===1?16:e.deltaMode===2?el.getBoundingClientRect().width:1);
  if(wheel&&Math.sign(wheel)!==Math.sign(delta))wheel=0;wheel+=delta;
  const steps=Math.trunc(wheel/24);if(steps){wheel-=steps*24;select(selected+steps)}};
}
/* touch or drag across a Trends graph or a Health pattern row to read that day's value */
function bindCharts(){const fN=v=>r0(v).toLocaleString('en-US'),dl=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'});
 const scrub=(el,n,show)=>graphScrub(el,n,e=>{const r=el.getBoundingClientRect();return Math.floor((e.clientX-r.left)/r.width*n)},show);
 if(GD)document.querySelectorAll('svg.tch[data-gk]').forEach(sv=>{const k=sv.dataset.gk,out=document.querySelector(`[data-gro="${k}"]`),G=GD,n=G.days.length;if(!out)return;
  let selected=-1;const show=i=>{if(i===selected)return;selected=i;const d=G.days[i],x=G.tt[i];let t='';
   const gc=G.gc&&G.gc[i]?G.gc[i]:G.tg,gf=G.gf&&G.gf[i]?G.gf[i]:G.fg;
   if(k==='cal')t=`<b>${fN(x.cal)} kcal</b> eaten${x.b>0?` · ${fN(x.b)} burned`:''}${gc?` · goal ${fN(gc+x.b)}`:''}`;
   else if(k==='mac')t=`Protein <b>${r0(x.p)} g</b> · Carbs <b>${r0(x.c)} g</b> · Fat <b>${r0(x.f)} g</b>`;
   else if(k==='fb')t=`<b>${r1(x.fb)} g</b> fiber${gf?` · goal ${r0(gf)} g`:''}`;
   else if(k==='su'){const gs=G.gs&&G.gs[i]?G.gs[i]:G.sl;t=`<b>${r1(x.su)} g</b> sugar${gs?` · limit ${r0(gs)} g`:''}`}
   else{const w=G.wv[i];t=w?`<b>${weightText(w.v)} kg</b>${w.l?'':' · last weigh-in'}`:'No weigh-in yet'}
   chartReadout(out,`<span>${dl(d)}</span><em>${t}</em>`);
   };
  /* the bars only span the plot area, so map from it rather than from the whole SVG */
  graphScrub(sv,n,e=>{const r=sv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*G.W;return Math.floor((x-G.L)/G.bw)},show);show(n-1)});
 document.querySelectorAll('.hpc[data-hp0]').forEach(el=>{const id=el.dataset.hp0,it=hlth().items.find(x=>x.id===id),out=el.parentNode.querySelector('.hpv');if(!it||!out)return;
  const cells=el.children,N=cells.length;let selected=-1;
  scrub(el,N,i=>{if(i===selected)return;selected=i;const d=shift(day>todayS?todayS:day,i-N+1),a=hAns(d,id);[...cells].forEach((c,j)=>c.classList.toggle('pk',j===i));
   chartReadout(out,`<span>${dl(d)}</span><em>${a===1?`<b class="${it.bad?'hpb':'hpg'}">Yes</b>`:a===0?'<b>No</b>':'Not answered'}</em>`)})})}