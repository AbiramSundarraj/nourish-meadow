/* Nourish · Food search and compare */
/* ---- Compare two foods: same nutrition lookup as logging, judged against the user's goal ---- */
let CMP={a:'',b:'',r:null,busy:false,err:''};
function cmpVerdict(A,B,goal){const pts=[0,0],why=[[],[]],nm=[A.name,B.name],win=(i,p,t)=>{pts[i]+=p;why[i].push(nm[i]+': '+t)};
 const per=(x,v)=>x.cal>0?v/x.cal*100:0,pd=[per(A,A.p),per(B,B.p)],fd=[per(A,A.fb||0),per(B,B.fb||0)],fs=[A.cal>0?A.f*9/A.cal:0,B.cal>0?B.f*9/B.cal:0];
 {const hi=pd[0]>=pd[1]?0:1,lo=1-hi;if(pd[hi]-pd[lo]>=1&&pd[hi]>=pd[lo]*1.15)win(hi,2,`more protein per calorie (${r1(pd[hi])} g vs ${r1(pd[lo])} g per 100 kcal)`)}
 {const hi=fd[0]>=fd[1]?0:1,lo=1-hi;if(fd[hi]-fd[lo]>=.5)win(hi,1,`more fiber per calorie (${r1(fd[hi])} g vs ${r1(fd[lo])} g per 100 kcal)`)}
 {const lo=A.cal<=B.cal?0:1,hi=1-lo,d=Math.abs(A.cal-B.cal);if(d>=Math.max(30,Math.max(A.cal,B.cal)*.1)){
  if(goal==='lose')win(lo,1,`${r0(d)} fewer kcal for the amount entered`);else if(goal==='gain')win(hi,1,`${r0(d)} more kcal for the amount entered, which helps you gain`)}}
 if(A.su!=null&&B.su!=null){const lo=A.su<=B.su?0:1,hi=1-lo,a=+[A.su,B.su][lo]||0,b=+[A.su,B.su][hi]||0;if(b-a>=5&&b>=a*1.25)win(lo,1,`less sugar (${r1(a)} g vs ${r1(b)} g)`)}
 if(goal!=='gain'){const lo=fs[0]<=fs[1]?0:1,hi=1-lo;if(fs[hi]-fs[lo]>=.12)win(lo,1,`less of its energy from fat (${r0(fs[lo]*100)}% vs ${r0(fs[hi]*100)}%)`)}
 {const ad=[foodAdvice(A.name),foodAdvice(B.name)];if(!!ad[0]!==!!ad[1]){const ok=ad[0]?1:0;pts[ok]++;why[ok].push(`${nm[1-ok]}: ${ad[1-ok]}`)}}
 if(pts[0]===pts[1])return{w:-1,why};return{w:pts[0]>pts[1]?0:1,why}}
function vCompare(){const R=CMP.r,goal=(S.profile&&S.profile.goal)||'maintain',gl={lose:'weight loss',maintain:'maintaining weight',gain:'weight gain'}[goal];let res='';
 if(R){const A=R[0],B=R[1],V=cmpVerdict(A,B,goal),cell=(v,o,u,hiGood)=>`<td class="${v===o?'':((v>o)===hiGood?'cmw':'')}">${u==='kcal'?r0(v):r1(v)}<small> ${u}</small></td>`;
  const rows=[['Calories','cal','kcal',goal==='gain'?true:goal==='lose'?false:null],['Protein','p','g',true],['Fiber','fb','g',true],['Sugar','su','g',false],['Carbs','c','g',null],['Fat','f','g',goal==='gain'?null:false]].map(([l,k,u,g])=>{const a=+A[k]||0,b=+B[k]||0;
   if(k==='su'&&(A.su==null||B.su==null))return `<tr><th>${l}</th><td>${A.su==null?'–':r1(a)+'<small> g</small>'}</td><td>${B.su==null?'–':r1(b)+'<small> g</small>'}</td></tr>`;
   return `<tr><th>${l}</th>${g==null?`<td>${r1(a)}<small> ${u}</small></td><td>${r1(b)}<small> ${u}</small></td>`:cell(a,b,u,g)+cell(b,a,u,g)}</tr>`}).join('');
  const wn=V.w<0?null:R[V.w],rs=V.w<0?[...V.why[0],...V.why[1]]:V.why[V.w];
  res=`<table class="cmt"><tr><th></th><th>${esc(A.name)}${A.g?`<small>${r0(A.g)} g</small>`:''}</th><th>${esc(B.name)}${B.g?`<small>${r0(B.g)} g</small>`:''}</th></tr>${rows}</table>
  <div class="cmv">${wn?`🏆 <b>${esc(wn.name)}</b> is the better fit for ${gl}`:`🤝 Both are similar choices for ${gl}`}</div>${rs.length?`<ul class="cmr">${rs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  <div class="mu cmn">Compared for the amounts you entered${A.src==='ai'||B.src==='ai'?'':', using offline estimates'}. Both can fit a balanced diet.</div>`}
 return `<div class="cmp"><div class="cmi"><input id="cpa" aria-label="First food" maxlength="60" placeholder="e.g. 100 g paneer" value="${esc(CMP.a)}"${CMP.busy?' disabled':''}><span class="cvs">vs</span><input id="cpb" aria-label="Second food" maxlength="60" placeholder="e.g. 100 g chicken" value="${esc(CMP.b)}"${CMP.busy?' disabled':''}></div>
 <div class="row sp" style="margin-top:8px"><span class="mu" id="cpm" style="font-size:12px">${esc(CMP.err)}</span><button class="sv" id="cpg"${CMP.busy?' disabled':''}>${CMP.busy?'Comparing…':'Compare'}</button></div>${res}</div>`}
/* large system fonts: drop the Search label, then wrap the buttons, so nothing overlaps the weight text */
function fitHdr(){const h=document.querySelector('.wtop .hh');if(!h)return;const g=h.querySelector('.hgt');h.classList.remove('tight','wrap');
 const cramped=()=>h.scrollWidth>h.clientWidth+1||(g&&g.scrollWidth>g.clientWidth+1);
 if(cramped())h.classList.add('tight');if(cramped())h.classList.add('wrap')}
addEventListener('resize',fitHdr);
let FS={m:'s',q:'',r:null,busy:false,err:''};
function vSearch(){const R=FS.r;let res='';
 if(R){const ad=foodAdvice(R.name),mac=[['Protein',R.p],['Carbs',R.c],['Fat',R.f],['Fiber',R.fb]].concat(R.su!=null?[['Sugar',R.su]]:[]);
  const AB={Protein:'P',Carbs:'C',Fat:'F',Fiber:'Fi',Sugar:'Su'};
  res=`<div class="fsr" tabindex="-1"><div class="fsh"><div class="fsw"><b>${esc(R.name)}</b>${R.g?`<small>${r0(R.g)} g</small>`:''}</div><div class="fsk"><b>${r0(R.cal)}</b><span>kcal</span></div></div>
  <div class="fsn">${mac.map(([l,v])=>`<div title="${l}" aria-label="${l} ${r1(+v||0)} g"><b>${AB[l]} ${r0(+v||0)}</b></div>`).join('')}</div>${ad?`<div class="fsa">${esc(ad)}</div>`:''}
  <div class="mu cmn">${R.src==='ai'?'Estimate':'Offline estimate'} for the amount entered.</div><button type="button" class="x fsc" id="fsc">${CMPI}Compare with another food</button></div>`}
 return `<div class="fsi"><input id="fsq" aria-label="Food and amount" maxlength="60" placeholder="e.g. 150 g grilled fish" value="${esc(FS.q)}"${FS.busy?' disabled':''}><button class="sv" id="fsg"${FS.busy?' disabled':''}>${FS.busy?'Searching…':'Search'}</button></div>${FS.err?`<div class="mu fse">${esc(FS.err)}</div>`:''}${res}`}
function fsPaint(fx){const m=document.querySelector('#fsdlg:not(.out)');if(!m)return;const c=m.querySelector('[data-fsbody]'),t=m.querySelector('.fmt'),cm=FS.m==='c';
 t.dataset.i=cm?1:0;t.querySelectorAll('button').forEach(b=>{const on=b.dataset.fm===FS.m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 m.querySelector('h2').textContent=cm?'Compare foods':'Food search';
 const h0=c.offsetHeight;c.innerHTML=cm?vCompare():vSearch();
 if(cm){c.querySelector('#cpg').onclick=runCompare;['cpa','cpb'].forEach(id=>{const i=c.querySelector('#'+id);i.oninput=()=>{CMP[id.slice(-1)]=i.value};i.onkeydown=e=>{if(e.key==='Enter')runCompare()}})}
 else{const i=c.querySelector('#fsq');c.querySelector('#fsg').onclick=runSearch;i.oninput=()=>{FS.q=i.value};i.onkeydown=e=>{if(e.key==='Enter')runSearch()};
  const k=c.querySelector('#fsc');if(k)k.onclick=()=>{CMP.a=FS.q;CMP.b='';CMP.r=null;CMP.err='';FS.m='c';fsPaint('l');const b=document.getElementById('cpb');if(b)b.focus({preventScroll:true})}}
 if(!fx||!AN||!c.animate)return;const rm=rmo(),h1=c.offsetHeight;
 if(fx==='l'||fx==='rr'){const d=fx==='l'?-1:1;
  if(!rm&&h0!==h1)c.animate([{height:h0+'px'},{height:h1+'px'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});
  [...c.children].forEach(e=>e.animate(rm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:`translateX(${d*-28}px)`},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'}))}
 else{const r=c.querySelectorAll('.fsr,.cmt,.cmv,.cmr,.cmn,.fse');
  if(!rm&&h0!==h1)c.animate([{height:h0+'px'},{height:h1+'px'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
  r.forEach((e,i)=>e.animate(rm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:340,delay:i*50,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}}
function paintCompare(fx){if(FS.m==='c')fsPaint(fx)}