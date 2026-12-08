/* ---------- Version, Benachrichtigungen, Zurück-Taste, Einführung ---------- */
const VERSION='1.2.0';
const isNative=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const LN=()=>isNative()&&Capacitor.Plugins?Capacitor.Plugins.LocalNotifications:null;

/* Benachrichtigungen: nativ per LocalNotifications, im Browser per Notification-API */
function notifState(){if(LN())return'native';if(!('Notification' in window))return'none';return Notification.permission}
async function askNotif(){try{
 const ln=LN();if(ln){const r=await ln.requestPermissions();return r.display==='granted'}
 if('Notification' in window&&Notification.permission==='default')return(await Notification.requestPermission())==='granted';
 return'Notification' in window&&Notification.permission==='granted'}catch(e){return false}}
async function syncNotifs(){const ln=LN();if(!ln)return;try{
 const p=await ln.getPending();if(p.notifications.length)await ln.cancel({notifications:p.notifications.map(n=>({id:n.id}))});
 const a=S.active;if(!a||a.idx>=a.steps.length)return;const s=a.steps[a.idx],at=a.at+s.dur*6e4;
 if(!s.timer||!s.dur||at<=Date.now()+5e3)return;const nx=a.steps[a.idx+1];
 await ln.schedule({notifications:[{id:1,title:s.title+' ist fertig',body:nx?'Weiter mit: '+nx.title:'Dein Brot ist fertig!',schedule:{at:new Date(at),allowWhileIdle:true}}]})}catch(e){}}
function webNotify(){if(LN()||!('Notification' in window)||Notification.permission!=='granted'||!document.hidden)return;
 const a=S.active,s=a&&a.steps[a.idx];if(!s)return;const nx=a.steps[a.idx+1],body=nx?'Weiter mit: '+nx.title:'Dein Brot ist fertig!';
 try{navigator.serviceWorker&&navigator.serviceWorker.ready.then(r=>r.showNotification(s.title+' ist fertig',{body,icon:'icon.svg',tag:'brotzeit'})).catch(()=>{})}catch(e){}}
const _beep=beep;beep=function(){_beep();webNotify()};
sc.addEventListener('click',e=>{if(e.target.closest('#bakeBtn')){askNotif();syncNotifs()}});
$('#v-bake').addEventListener('click',e=>{if(e.target.closest('button'))syncNotifs()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick(true);syncNotifs()}});
syncNotifs();

/* Zurück-Taste und Wischgeste: Tabs und Rezept-Schritte landen im Verlauf */
const TABH={start:'rezept',bake:'backtag',saved:'gespeichert',set:'einstellungen'};
let popping=false;
const navHash=()=>'#'+TABH[cur]+(cur==='start'&&sub!=='basis'?'-'+sub:'');
function pushNav(){if(popping)return;const h=navHash();try{if(location.hash!==h)history.pushState({tab:cur,sub},'',h)}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('[data-go],[data-sub],[data-sug],[data-open],#lvBadge'))setTimeout(pushNav,0)});
addEventListener('popstate',e=>{const st=e.state||{};popping=true;if(st.sub)sub=st.sub;go(st.tab&&VIEWS[st.tab]?st.tab:'start');scrollTo(0,0);popping=false});
try{history.replaceState({tab:cur,sub},'',navHash())}catch(e){}

/* Einstellungen: Benachrichtigungen und Über */
const _rSet=rSet;rSet=function(){_rSet();const v=$('#v-set'),ns=notifState();
 const nTxt=ns==='native'?'Die App erinnert dich am Ende jedes Timers, auch wenn sie geschlossen ist.':ns==='granted'?'Erlaubt. Im Browser kommen Erinnerungen nur, solange die App im Hintergrund noch läuft.':ns==='denied'?'Blockiert. Du kannst sie in den Systemeinstellungen für diese App wieder erlauben.':ns==='none'?'Dieser Browser unterstützt keine Benachrichtigungen. Lass die App beim Backen offen.':'Damit du beim Backen keinen Schritt verpasst.';
 v.insertAdjacentHTML('beforeend',`<section class="card"><h3>Benachrichtigungen</h3><p class="mute">${nTxt}</p>${ns==='default'||ns==='native'?`<div class="row"><button class="btn" id="nAsk">${ns==='native'?'Berechtigung prüfen':'Erlauben'}</button></div>`:''}</section>
 <section class="card about"><h3>Über Brot Zeit</h3><p>Version ${VERSION}</p><p class="mute">Alle Rezepte und Einstellungen bleiben auf diesem Gerät. Es gibt kein Konto, keine Werbung und kein Tracking.</p>
 <p><a href="privacy.html">Datenschutzerklärung</a></p><div class="row"><button class="btn" id="onbAgain">Einführung noch mal zeigen</button></div></section>`)};
$('#v-set').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='nAsk'){await askNotif();rSet()}else if(b.id==='onbAgain')onboard()});

/* Einführung beim ersten Start */
const ONB=KEY+'.onb';
function onboard(){let i=0;const st=S.settings;const el=document.createElement('div');el.className='onb';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Einführung');document.body.appendChild(el);
 const EQS=EQ.filter(([k])=>['topf','stein','korb','lame','thermo','fridge'].includes(k));
 const pages=[
  ()=>`<h1>Willkommen bei Brot Zeit</h1><p class="lead">Du sagst, was für ein Brot du willst. Die App rechnet die Grammzahlen, plant die Zeiten und begleitet dich mit Timern durch den Backtag.</p><div class="hero2"><svg viewBox="0 0 360 210" aria-hidden="true">${$('#loaf').innerHTML}</svg></div><p class="mute">Drei kurze Fragen, damit die Rezepte zu deiner Küche passen.</p>`,
  ()=>`<h1>Wie viel Erfahrung hast du?</h1><p class="lead">Das kannst du jederzeit unter „Mehr“ ändern.</p><div class="pick">${[['anf','Anfänger','Die App setzt Wasser, Salz und Anstellgut für dich.'],['mit','Ein paar Brote gebacken','Eigener Mehlmix, offene Krume, Autolyse.'],['pro','Profi','Hydration, Salz, Anstellgut und Kühlschrankzeit frei.']].map(([k,n,d])=>`<button data-olv="${k}" class="${st.level===k?'on':''}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`,
  ()=>`<h1>Was hast du in der Küche?</h1><p class="lead">Danach richtet sich, wie gebacken wird.</p>${EQS.map(([k,n,d])=>`<label class="sw"><input type="checkbox" data-oeq="${k}" ${st.eq[k]?'checked':''}><span></span><div>${n}<em>${d}</em></div></label>`).join('')}
   <div class="sl"><label for="oOvMax">Ofen schafft maximal</label><input type="range" id="oOvMax" min="200" max="300" step="10" value="${st.ovenMax}"><output id="oOvO">${st.ovenMax} °C</output></div>
   <label class="sw"><input type="checkbox" id="oUm" ${st.ovenMode==='umluft'?'checked':''}><span></span><div>Mein Ofen hat nur Umluft</div></label>`,
  ()=>`<h1>Alles bereit</h1><p class="lead">Unter „Rezepte“ warten 36 Ideen, vom Landbrot bis zum Weihnachtsbrot. Noch kein Anstellgut? Unter „Anstellgut“ setzt du in 7 Tagen eins an.</p><div class="hero2"><svg viewBox="0 0 360 210" aria-hidden="true">${$('#loaf').innerHTML}</svg></div>
   <p class="mute">Tipp: Erlaube Benachrichtigungen, wenn du einen Backtag startest. Dann erinnert dich die App an jeden Schritt.</p>`];
 const render=()=>{const last=i===pages.length-1;el.innerHTML=`<div class="wrap">${i<pages.length-1?'<button class="skip" data-oskip>Überspringen</button>':'<div style="height:44px"></div>'}<div class="dots">${pages.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>${pages[i]()}
  <div class="foot">${i&&!last?'<button class="btn" data-oback>Zurück</button>':''}${last?'<button class="btn" data-ofin="saved">Ideen ansehen</button><button class="btn gold" data-ofin="start">Eigenes Brot</button>':'<button class="btn gold" data-onext>Weiter</button>'}</div></div>`;el.scrollTop=0};
 const close=to=>{try{localStorage.setItem(ONB,'1')}catch(e){}save();badge();el.remove();sub='basis';go(to||'start');scrollTo(0,0);pushNav()};
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.olv){st.level=d.olv;if(d.olv==='pro'){const c=calc(S.params,{...st,level:'mit'});S.params.hyd=Math.round(c.rec*100);S.params.sp=c.recSp;S.params.coldH=c.recCold}save();render()}
  else if(d.onext!=null){i++;render()}else if(d.oback!=null){i--;render()}else if(d.oskip!=null)close('start');else if(d.ofin)close(d.ofin)});
 el.addEventListener('input',e=>{const t=e.target;if(t.dataset.oeq)st.eq[t.dataset.oeq]=t.checked;else if(t.id==='oOvMax'){st.ovenMax=+t.value;set('#oOvO',t.value+' °C')}else if(t.id==='oUm')st.ovenMode=t.checked?'umluft':'ou';save()});
 el.addEventListener('keydown',e=>{if(e.key==='Escape')close('start')});
 render()}
let seen=null;try{seen=localStorage.getItem(ONB)}catch(e){}
if(!seen&&!S.saved.length)onboard();
