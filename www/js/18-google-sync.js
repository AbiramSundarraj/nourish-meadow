/* Nourish · Google sign-in, backup, restore and delete backup */
const cap=()=>window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()?Capacitor.Plugins:null;
/* Paste your ANDROID OAuth client ID here once (see README) so nobody has to type it in the app */
const DEF_CID='738009441626-4hmr150h0l3jvgd527ihbljusi004h97.apps.googleusercontent.com';
/* Web-type OAuth client of the same Google Cloud project. Android's native account pop-up needs it as the
   "server client ID"; it is only an ID (no secret, no redirect). The Android client above is still used for the browser fallback. */
const WEB_CID='738009441626-iim77kkrd25ggiit90rn8g78ebu20jd6.apps.googleusercontent.com',DRIVE_SCOPE='https://www.googleapis.com/auth/drive.appdata';
let tok=null,syncT=null,syncMsg='',PKCE=null,GC=DEF_CID,GS=null,cloudChoice=null,cloudBusy=false;
try{GS=JSON.parse(localStorage.getItem('ct1g')||'null')}catch(e){}
const RURI='com.nourish.caltracker:/oauth2redirect',DR='https://www.googleapis.com/drive/v3/files',UP='https://www.googleapis.com/upload/drive/v3/files',FN='calorie-data.json',TOKU='https://oauth2.googleapis.com/token';
/* the status line fades out, swaps its words, and fades back in */
const fadeText=(e,msg)=>{if(!e||e.textContent===msg)return;if(!AN||!e.isConnected||!e.textContent){e.textContent=msg;return}
 clearTimeout(e._ft);e.style.transition='opacity .2s ease';e.style.opacity='0';
 e._ft=setTimeout(()=>{e.textContent=syncMsg;e.style.opacity='1'},200)};
const paintSync=()=>{['sy','obsy'].forEach(id=>fadeText(document.getElementById(id),syncMsg))};
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const form=o=>new URLSearchParams(o).toString();
/* Native Google sign-in: Android's own "Choose an account" pop-up, then Google's "allow Drive access" pop-up.
   silent=true re-uses the account already approved (no pop-up) to get a fresh one-hour access token. */
const nativeSL=()=>{const P=cap();return P&&P.SocialLogin||null};
let nlInit=false;
/* Sign-in progress and problems are written to a small log (App settings > Sign-in log), not onto the page. */
function glog(m){try{const a=JSON.parse(localStorage.getItem('ct1glog')||'[]');a.push({t:Date.now(),m:String(m).slice(0,300)});localStorage.setItem('ct1glog',JSON.stringify(a.slice(-40)))}catch(e){}}
const glogHtml=()=>{let a=[];try{a=JSON.parse(localStorage.getItem('ct1glog')||'[]')}catch(e){}
 return a.length?a.slice().reverse().map(x=>'<div class="glr"><span>'+new Date(x.t).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})+'</span>'+esc(x.m)+'</div>').join(''):'<div class="glr">Nothing yet.</div>'};
async function nativeLogin(silent){const SL=nativeSL();if(!SL)throw new Error('nonative');
 if(!nlInit){await SL.initialize({google:{webClientId:WEB_CID}});nlInit=true}
 const r=await SL.login({provider:'google',options:{scopes:[DRIVE_SCOPE],filterByAuthorizedAccounts:!!silent,autoSelectEnabled:!!silent}});
 const g=r&&r.result,t=g&&g.accessToken&&g.accessToken.token;if(!t)throw new Error('auth');
 return{token:t,email:g.profile&&g.profile.email||'',name:g.profile&&g.profile.name||'',pic:g.profile&&g.profile.imageUrl||''}}
/* A fresh access token with no pop-up at all: asks Android's authorization service (see scripts/social.py,
   NourishAuthPlugin) for the already-approved Drive access. It fails, rather than showing anything, if the
   user would have to approve again. */
async function nativeSilent(){const A=cap()&&cap().NourishAuth;if(!A)throw new Error('nosilent');
 const r=await A.token({email:(S.user&&S.user.email)||''});if(!r||!r.token)throw new Error('auth');return r.token}
const tkSave=t=>{if(GS){GS.tk=t;GS.te=Date.now()+55*60000;try{localStorage.setItem('ct1g',JSON.stringify(GS))}catch(e){}}};
const nativeOut=()=>{try{const SL=nativeSL();if(SL&&GS&&GS.nat)return SL.logout({provider:'google'}).catch(()=>{})}catch(e){}};
/* ui=true is for things the user just asked for (Restore, Delete backup): only then may the account chooser appear.
   Opening the app and background backups never show one. force=true skips the saved token. */
async function gRefresh(ui,force){if(GS&&GS.nat){
  if(!force&&GS.tk&&GS.te>Date.now()+120000){tok=GS.tk;return}
  try{tok=await nativeSilent();tkSave(tok);return}catch(e){}
  if(!ui)throw new Error('auth');
  let n;try{n=await nativeLogin(true)}catch(e){throw new Error('auth')}
  if(S.user&&n.email&&S.user.email&&n.email!==S.user.email)throw new Error('auth');if(S.user&&n.pic&&n.pic!==S.user.pic){S.user.pic=n.pic;persist()}tok=n.token;tkSave(tok);return}
 if(!GS||!GS.rt||!GC)throw new Error('auth');const r=await fetch(TOKU,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:form({client_id:GC,refresh_token:GS.rt,grant_type:'refresh_token'})}),j=await r.json();if(!j.access_token)throw new Error('auth');tok=j.access_token}
async function dfetch(u,o){let r=await fetch(u,Object.assign({headers:{Authorization:'Bearer '+tok}},o));
 if(r.status===401){await gRefresh(false,true);r=await fetch(u,Object.assign({},o,{headers:Object.assign({},(o&&o.headers)||{},{Authorization:'Bearer '+tok})}))}
 if(r.status===401)throw new Error('auth');if(!r.ok)throw new Error(r.status);return r}
async function findFile(){const r=await dfetch(DR+'?spaces=appDataFolder&fields=files(id)&orderBy=modifiedTime%20desc&q='+encodeURIComponent("name='"+FN+"' and trashed=false")),j=await r.json();return j.files&&j.files[0]?j.files[0].id:null}
const payload=()=>JSON.stringify({profile:S.profile,logs:S.logs,acts:S.acts||{},weights:S.weights,habits:S.habits||[],hlog:S.hlog||{},kb:S.kb||{},health:S.health||null,plans:S.plans||null,tourSeen:!!S.tourSeen,updated:S.updated||0});
function syncReady(){GS.ready=true;localStorage.setItem('ct1g',JSON.stringify(GS));persist()}
function restoreData(d){
 Object.assign(S,{profile:d.profile||null,logs:d.logs||{},acts:d.acts||{},weights:d.weights||{},habits:d.habits||[],hlog:d.hlog||{},kb:d.kb||{},health:d.health||null,plans:d.plans||null,tourSeen:!!(d.tourSeen||d.profile),updated:d.updated||Date.now()});
 S.bk=S.updated;persist();syncMsg='Restored from Google'}
async function readBackup(id){const d=await(await dfetch(DR+'/'+id+'?alt=media')).json();
 if(!d||typeof d!=='object'||Array.isArray(d)||!('logs' in d)||!('weights' in d))throw new Error('Invalid Google backup');
 return d}
async function gConnect(){if(cloudBusy)return;cloudBusy=true;clearTimeout(syncT);syncMsg='Checking Google backup…';render();
 try{const id=await findFile();if(id){const d=await readBackup(id);S.fid=id;restoreData(d);syncReady();if(OB)OB.s=0;notify();resumeAI()}
 else{delete S.fid;syncReady();syncMsg='No Google backup found. Start fresh.';if(OB)OB.s=0}}
 catch(e){syncMsg='Could not check Google backup: '+(e.message||e)+'. Try signing in again.'}
 finally{cloudBusy=false;obRender();render(true)}
 if(GS&&GS.ready&&!cloudChoice&&S.profile)await push()}
let pushing=false,pushAgain=false;
/* uploads whatever has changed since the last successful backup; retries until it gets through */
function bkFlush(){if(!GS||!GS.ready||cloudChoice||!S.profile||!((S.updated||0)>(S.bk||0)))return;
 if(tok){push();return}gRefresh().then(push).catch(e=>{if(e.message!=='auth'){clearTimeout(syncT);syncT=setTimeout(bkFlush,60000)}})}
async function push(){if(!tok||!GS||!GS.ready||cloudBusy||cloudChoice||!S.profile)return;if(pushing){pushAgain=true;return}
 pushing=true;clearTimeout(syncT);const v=S.updated||0;syncMsg='Backing up\u2026';paintSync();try{
 if(!S.fid)S.fid=await findFile();
 if(S.fid)await dfetch(UP+'/'+S.fid+'?uploadType=media',{method:'PATCH',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:payload()});
 else{const bd='ctb',body='--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+JSON.stringify({name:FN,parents:['appDataFolder']})+'\r\n--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+payload()+'\r\n--'+bd+'--';
  const r=await dfetch(UP+'?uploadType=multipart&fields=id',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'multipart/related; boundary='+bd},body});S.fid=(await r.json()).id}
 S.bk=Math.max(S.bk||0,v);syncMsg='Backed up '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
 catch(e){if(e.message==='auth')syncMsg='Sign in again to back up';else{syncMsg=navigator.onLine===false?'Offline \u00b7 backup waiting':'Backup failed, will retry';syncT=setTimeout(bkFlush,60000)}}
 finally{pushing=false}
 persist();paintSync();if(pushAgain){pushAgain=false;clearTimeout(syncT);syncT=setTimeout(bkFlush,300)}}
async function pull(force){clearTimeout(syncT);if(!GS||!GS.ready){await gConnect();return false}
 try{const id=S.fid||await findFile();if(id){S.fid=id;const d=await readBackup(id);
 if(force||(d.updated||0)>(S.updated||0)){restoreData(d);notify();resumeAI();return true}}
 else if(force){syncMsg='No Google backup found';return false}
 if(!force)await push()}catch(e){syncMsg='Restore failed: '+(e.message||e)}return false}
async function delBackup(){clearTimeout(syncT);let id=S.fid||await findFile();
 while(id){await dfetch(DR+'/'+id,{method:'DELETE'});delete S.fid;id=await findFile()}
 delete S.fid;S.bk=S.updated||0;persist();syncMsg='Backup deleted'}
async function gSignIn(){const P=cap();glog('Sign-in started');
 if(P&&!nativeSL())glog('The account pop-up is not part of this installed app. Install the newest APK, then try again.');
 if(P&&nativeSL()&&WEB_CID){
  try{LK.grace=Date.now()+120000;
   const n=await nativeLogin(false);setTimeout(()=>{LK.grace=0},3000);
   clearTimeout(syncT);if(GS){GS.ready=false}glog('Account chosen, signing in');render();
   tok=n.token;delete S.fid;S.user={email:n.email,name:n.name,pic:n.pic};GS={nat:1,ready:false,tk:n.token,te:Date.now()+55*60000};localStorage.setItem('ct1g',JSON.stringify(GS));persist();
   await gConnect();return}
  catch(e){const m=String(e&&e.message||e);
   if(/cancel|dismiss|abort/i.test(m)){glog('Sign-in was cancelled');render();return}
   glog(/modifying the main activity/i.test(m)
    ?'This installed app was built without the sign-in patch (scripts/social.py did not run). Rebuild with the latest build.yml and install that APK. Using the browser for now.'
    :'The account pop-up could not open ('+m.replace(/^Google Sign-In failed:\s*/,'').slice(0,160)+'). Using the browser instead.');
   console.warn('Native Google sign-in failed, using the browser instead:',m);glog('Opening Google in the browser')}}
if(!P||!P.Browser||!P.App){glog('Sign-in works in the Android app');return}
 if(!GC){glog('Google sign-in is not set up yet. Add the Android client ID (see README).');return}
 try{const ver=b64u(crypto.getRandomValues(new Uint8Array(32))),ch=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ver))),st=b64u(crypto.getRandomValues(new Uint8Array(12)));
  localStorage.setItem('ct1p',JSON.stringify({ver,st}));
  const u='https://accounts.google.com/o/oauth2/v2/auth?'+form({client_id:GC,redirect_uri:RURI,response_type:'code',scope:'openid email profile https://www.googleapis.com/auth/drive.appdata',code_challenge:ch,code_challenge_method:'S256',state:st,access_type:'offline',prompt:'consent'});
  glog('Opening Google');LK.grace=Date.now()+120000;await P.Browser.open({url:u})}catch(e){glog('Could not start sign-in')}}
function gListen(){const P=cap();if(!P||!P.App)return;P.App.addListener('appUrlOpen',async ev=>{
 if(!ev.url||ev.url.indexOf(RURI.split(':')[0]+':')!==0)return;try{P.Browser.close()}catch(e){}
 const q=new URLSearchParams(ev.url.split('?')[1]||''),pk=JSON.parse(localStorage.getItem('ct1p')||'null');
 if(q.get('error')||!pk||q.get('state')!==pk.st){glog(q.get('error')==='access_denied'?'Google blocked sign-in. In Google Cloud, add your email as a test user or publish the app (see README).':'Sign-in was cancelled');render();return}
 try{clearTimeout(syncT);if(GS){GS.ready=false;localStorage.setItem('ct1g',JSON.stringify(GS))}glog('Signing in');render();
  const r=await fetch(TOKU,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:form({code:q.get('code'),client_id:GC,code_verifier:pk.ver,redirect_uri:RURI,grant_type:'authorization_code'})}),j=await r.json();
  if(!j.access_token)throw new Error(j.error_description||j.error||r.status);
  const ui=await(await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+j.access_token}})).json();
  const rt=j.refresh_token||(S.user&&S.user.email===ui.email&&GS&&GS.rt);if(!rt)throw new Error('Google did not grant offline access. Please sign in again.');
  tok=j.access_token;delete S.fid;S.user={email:ui.email,name:ui.name,pic:ui.picture||''};GS={rt,ready:false};localStorage.setItem('ct1g',JSON.stringify(GS));persist();
  await gConnect()}catch(e){glog('Sign-in failed: '+(e.message||e));render()}})}
/* Log out and erase everything this app keeps on the phone (the Google backup in Drive is left alone). */
async function logoutAndWipe(){WIPED=true;clearTimeout(syncT);try{await Promise.race([nativeOut(),new Promise(r=>setTimeout(r,1000))])}catch(e){}tok=null;GS=null;cloudChoice=null;
 S={profile:null,logs:{},weights:{}};
 try{await Promise.race([notify(),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 try{localStorage.clear();sessionStorage.clear()}catch(e){}
 location.reload()}
async function gSignOut(){clearTimeout(syncT);nativeOut();tok=null;GS=null;cloudChoice=null;delete S.user;delete S.fid;localStorage.removeItem('ct1g');persist();syncMsg='';render()}
async function gResume(){if(!S.user||!GS)return;try{await gRefresh();if(!GS.ready)await gConnect();else if(await pull())render(true);else paintSync()}catch(e){if(e.message==='auth')syncMsg='Sign in again to back up';else{syncMsg='Offline \u00b7 backup waiting';clearTimeout(syncT);syncT=setTimeout(gResume,60000)}paintSync()}}
const QUOTES=["Small steps every day add up to big change.", "You do not need to be perfect, just consistent.", "Progress, not perfection.", "Today is a good day to take care of your future self.", "One healthy choice at a time.", "Discipline is choosing what you want most over what you want now.", "Your body keeps the score of every good decision.", "Start where you are. Use what you have. Do what you can.", "A slow day on the plan still beats a day off the plan.", "Strong habits make strong people.", "You are one meal, one walk, one choice away from a better day.", "Fall off the plan? Begin again at the next meal.", "Motivation gets you started, habits keep you going.", "Every log you make is a vote for the person you want to be.", "Be patient with yourself. Change takes time.", "Fuel your body like you respect it.", "The best project you will ever work on is you.", "Consistency beats intensity.", "Make today count, even if only a little.", "Healthy is not a diet, it is a way of living.", "Show up for yourself today.", "Little by little, a little becomes a lot.", "Your future self will thank you for today.", "Hard days build strong people.", "Eat well, move often, rest enough, repeat.", "The streak is built one tick at a time.", "Do something today that your future self will be proud of.", "Do not wish for it. Work for it.", "Energy flows where intention goes.", "Celebrate small wins, they are the big ones in disguise.", "You are stronger than your cravings.", "Done is better than perfect.", "A year from now you will wish you had started today.", "Treat your body like it is the only place you have to live.", "Keep going. You are closer than you think.", "Good habits are the quiet engine of a good life."];