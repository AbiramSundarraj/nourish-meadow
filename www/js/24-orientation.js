/* Nourish · Portrait / landscape relayout */
/* ---- portrait <-> landscape: relayout once, and animate the swap ---- */
(function(){let last=innerWidth>innerHeight,t=null;
 function swap(){const now=innerWidth>innerHeight;if(now===last)return;last=now;
  document.body.classList.add('orot');
  const run=()=>{try{render(true)}catch(e){}
   if(AN&&document.body.animate&&!document.getElementById('tour')){const els=[document.querySelector('header'),document.getElementById('app'),document.querySelector('nav')].filter(Boolean);
    els.forEach((e,i)=>{try{e.animate([{opacity:.25,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:400,delay:i*45,easing:'cubic-bezier(.2,.84,.26,1)',fill:'backwards'})}catch(x){}})}
   setTimeout(()=>document.body.classList.remove('orot'),520)};
  requestAnimationFrame(run)}
 addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(swap,60)});
 const mq=matchMedia('(orientation:portrait)');
 if(mq.addEventListener)mq.addEventListener('change',()=>{clearTimeout(t);t=setTimeout(swap,60)})})();
