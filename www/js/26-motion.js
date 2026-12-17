/* Nourish · shared motion: things that are removed fold away, things that change fade in */
const moving=el=>el&&el.animate&&AN&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
function leave(el,then){if(!moving(el)){then();return}
 if(el.dataset.leaving)return;el.dataset.leaving='1';el.style.pointerEvents='none';el.style.overflow='hidden';el.style.minHeight='0';
 el.style.transition='padding .26s';['padding-top','padding-bottom'].forEach(p=>el.style.setProperty(p,'0','important'));
 el.animate([{height:el.offsetHeight+'px',opacity:1},{height:'0px',opacity:0,marginTop:'0px',marginBottom:'0px',transform:'scale(.96)'}],{duration:280,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
 setTimeout(then,280)}
function arrive(el){if(moving(el))el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)'})}
/* Android sets the keyboard's own speed. The app's jump to make room for it is what gets slowed here. */
let kbPrev=innerHeight;
addEventListener('resize',()=>{const d=kbPrev-innerHeight;kbPrev=innerHeight;if(d<120)return;
 const el=document.querySelector('.dlg:not(.out) .dlgb')||(document.body.classList.contains('kbi')&&document.getElementById('ib'));
 if(moving(el))el.animate([{translate:'0 '+Math.min(d,180)+'px'},{translate:'0 0'}],{duration:450,easing:'cubic-bezier(.25,.8,.3,1)'})});
