/* ---------- Anstellgut, Backtagebuch, Zeitplan im Backtag, Teilen ---------- */
const plug=n=>isNative()&&Capacitor.Plugins?Capacitor.Plugins[n]:null;
const fmtDate=ms=>new Date(ms).toLocaleDateString('de-DE',{day:'numeric',month:'short'});

/* ===== Anstellgut ===== */
const STK=KEY+'.starter';
const RATIOS={'1:1:1':[1,5],'1:2:2':[2,7],'1:3:3':[3,9],'1:5:5':[5,12]};
let ST=null;try{ST=JSON.parse(localStorage.getItem(STK))}catch(e){}
ST={name:'Mein Anstellgut',mode:'room',ratio:'1:1:1',amount:60,remind:true,feeds:[],...(ST||{})};
const saveST=()=>{try{localStorage.setItem(STK,JSON.stringify(ST))}catch(e){}};
function tfNow(){const T=S.settings.eq.gaerbox?26:S.settings.room;return 2**((24-T)/8)}
function peakAt(f){return f.at+(RATIOS[f.ratio]||RATIOS['1:1:1'])[1]*tfNow()*36e5}
function stState(){const f=ST.feeds[0];if(!f)return{k:'none'};const now=Date.now();
 if(f.mode==='fridge')return now<f.at+7*864e5?{k:'fridge',due:f.at+7*864e5}:{k:'hungry',due:f.at+7*864e5};
 const pk=peakAt(f),start=f.at;if(now<pk)return{k:'rising',p:(now-start)/(pk-start),due:pk};if(now<pk+3*36e5)return{k:'peak',due:pk};return{k:'hungry',due:pk}}
function jar(level){const h=clamp(level,.25,1),top=150-h*110;return`<svg viewBox="0 0 120 170" class="jar" aria-hidden="true"><rect x="22" y="8" width="76" height="14" rx="4" fill="#b98250"/><path d="M18 26h84v122a14 14 0 0 1-14 14H32a14 14 0 0 1-14-14z" style="fill:var(--card)" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 ${top}h78v${150-top}a11 11 0 0 1-11 11H32a11 11 0 0 1-11-11z" fill="#f1dfb8"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${32+i*11+(i%2)*4}" cy="${top+12+(i%3)*14}" r="${2.2+(i%2)}" fill="#d6bb88"/>`).join('')}<path d="M21 ${top}q19 -7 39 0t39 0" fill="none" stroke="#e2c891" stroke-width="3"/></svg>`}
function feedCalc(){const r=RATIOS[ST.ratio][0],tot=clamp(+ST.amount||60,15,1000),b=tot/(1+2*r);return{starter:Math.round(b),flour:Math.round(b*r),water:Math.round(b*r)}}
function rStarter(){const v=$('#v-starter'),s=stState(),f=ST.feeds[0],c=feedCalc(),need=Math.ceil(calc(S.params,S.settings).Sg+15);
 const lvl=s.k==='rising'?.3+.7*s.p:s.k==='peak'?1:s.k==='hungry'?.55:s.k==='fridge'?.35:.3;
 const head={none:['Noch nicht gefüttert','Trag ein, wann du dein Anstellgut zuletzt gefüttert hast.'],rising:['Es arbeitet',`Höhepunkt ca. ${when(s.due)} – noch ${dur((s.due-Date.now())/6e4)}.`],peak:['Bereit zum Backen','Jetzt ist es aktiv. Verwenden oder für später in den Kühlschrank stellen.'],hungry:['Hungrig',s.due&&ST.feeds[0].mode==='fridge'?'Die Woche im Kühlschrank ist um. Zeit zum Füttern.':'Der Höhepunkt ist vorbei. Füttern, bevor du es wieder brauchst.'],fridge:['Im Kühlschrank',`Nächstes Füttern fällig ${when(s.due)}.`]}[s.k];
 v.innerHTML=`<h2 style="margin:22px 0 4px">Anstellgut</h2>
 <section class="card stHero"><div class="stJar">${jar(lvl)}</div><div><p class="mute">${esc(ST.name)}</p><h3 style="margin:2px 0 4px">${head[0]}</h3><p>${head[1]}</p>${f?`<p class="mute">Zuletzt gefüttert ${when(f.at)} · ${f.ratio}</p>`:''}</div></section>
 <section class="card"><h3>Füttern</h3><p class="mute">Verhältnis Anstellgut : Mehl : Wasser</p><div class="seg">${Object.keys(RATIOS).map(r=>`<button data-sr="${r}" class="${ST.ratio===r?'on':''}">${r}<small>${dur(RATIOS[r][1]*tfNow()*60)}</small></button>`).join('')}</div>
 <label class="field">So viel Anstellgut brauche ich danach <span class="inl"><input type="number" id="stAmt" inputmode="numeric" min="15" max="1000" value="${ST.amount}"> g</span></label>
 <button class="link" id="stNeed">Für dein aktuelles Rezept: ${need} g übernehmen</button>
 <table class="ing"><tbody><tr><td>Anstellgut (alt)</td><td id="sc1">${g(c.starter)}</td></tr><tr><td>Mehl</td><td id="sc2">${g(c.flour)}</td></tr><tr><td>Wasser (ca. 28 °C)</td><td id="sc3">${g(c.water)}</td></tr></tbody></table>
 <div class="seg" style="margin-top:12px"><button data-sm="room" class="${ST.mode==='room'?'on':''}">Bleibt draußen<small>bis zum Höhepunkt</small></button><button data-sm="fridge" class="${ST.mode==='fridge'?'on':''}">Kommt in den Kühlschrank<small>wöchentlich füttern</small></button></div>
 <div class="row"><button class="btn gold" id="stFeed">Jetzt gefüttert</button></div><p class="mute toast" id="stMsg" aria-live="polite"></p></section>
 <section class="card"><h3>Erinnerung</h3><label class="sw"><input type="checkbox" id="stRem" ${ST.remind?'checked':''}><span></span><div>Erinnern, wenn es bereit ist oder gefüttert werden muss<em>${notifState()==='native'?'Kommt auch bei geschlossener App.':'Im Browser nur, solange die App läuft. Zuverlässig in der installierten App.'}</em></div></label>
 <label class="field">Name <input type="text" id="stName" maxlength="30" value="${esc(ST.name)}"></label></section>
 ${ST.feeds.length?`<section class="card"><h3>Verlauf</h3><ol class="tl">${ST.feeds.slice(0,8).map(x=>`<li><time>${hm(x.at)}<small>${fmtDate(x.at)}</small></time><div><b>${x.ratio}</b> <span class="d">${x.mode==='fridge'?'Kühlschrank':'draußen'}${x.note?' · '+esc(x.note):''}</span></div></li>`).join('')}</ol></section>`:''}`}
function logFeed(note,ratio){ST.feeds.unshift({at:Date.now(),ratio:ratio||ST.ratio,mode:ratio?'room':ST.mode,note:note||''});ST.feeds=ST.feeds.slice(0,30);saveST();syncNotifs()}
$('#v-starter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.sr){ST.ratio=d.sr;saveST();rStarter()}else if(d.sm){ST.mode=d.sm;saveST();rStarter()}
 else if(b.id==='stNeed'){ST.amount=Math.ceil(calc(S.params,S.settings).Sg+15);saveST();rStarter()}
 else if(b.id==='stFeed'){logFeed();if(ST.remind)askNotif();rStarter();set('#stMsg','Eingetragen.')}});
$('#v-starter').addEventListener('input',e=>{const t=e.target;
 if(t.id==='stAmt'){const v=+t.value;if(v>=15&&v<=1000){ST.amount=v;saveST();const c=feedCalc();set('#sc1',g(c.starter));set('#sc2',g(c.flour));set('#sc3',g(c.water))}}
 else if(t.id==='stName'){ST.name=t.value.slice(0,30)||'Mein Anstellgut';saveST()}
 else if(t.id==='stRem'){ST.remind=t.checked;saveST();if(t.checked)askNotif();syncNotifs()}});

/* ===== Backtagebuch ===== */
const JK=KEY+'.journal';
let JR=[];try{JR=JSON.parse(localStorage.getItem(JK))||[]}catch(e){}
const saveJR=()=>{try{localStorage.setItem(JK,JSON.stringify(JR))}catch(e){}};
const TAGS=[['flach','Zu flach',{krume:-10},'Oft zu lange gegangen oder zu weich: Stockgare früher beenden und straffer formen.'],['dicht','Zu dicht',{krume:10},'Mehr Wasser und eine etwas längere Stockgare lockern die Krume.'],['nass','Krume klebrig',{krume:-10},'Weniger Wasser, länger backen und vollständig auskühlen lassen.'],['sauer','Zu sauer',{saeure:-15},'Weniger Anstellgut und kürzer in den Kühlschrank.'],['mild','Zu mild',{saeure:15},'Mehr Anstellgut und länger kalt gehen lassen.'],['dunkel','Kruste zu dunkel',{kruste:-15},'Etwas kühler oder kürzer ausbacken.'],['hell','Kruste zu hell',{kruste:15},'Länger ausbacken, bis die Kruste richtig braun ist.'],['perfekt','Perfekt',{},'Genau so wieder backen.']];
const idb=()=>new Promise((res,rej)=>{try{const r=indexedDB.open('brotzeit',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
async function ph(mode,id,blob){const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('photos',mode==='get'?'readonly':'readwrite'),os=t.objectStore('photos');const q=mode==='get'?os.get(id):mode==='put'?os.put(blob,id):os.delete(id);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
async function shrink(file){const url=URL.createObjectURL(file);try{const im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=url});const k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',.8))}finally{URL.revokeObjectURL(url)}}
const stars=n=>'★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n);
function journalEditor(pre){const e={id:'j'+Date.now(),at:Date.now(),name:pre.name||'Sauerteigbrot',params:pre.params,rating:0,tags:[],notes:'',photo:false};let blob=null;
 const el=document.createElement('div');el.className='onb sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Backtagebuch-Eintrag');document.body.appendChild(el);
 const r=()=>{el.innerHTML=`<div class="wrap"><button class="skip" data-jx>Abbrechen</button><h1>Wie ist es geworden?</h1>
  <label class="field">Brot <input type="text" id="jN" maxlength="40" value="${esc(e.name)}"></label>
  <div class="starRow" role="radiogroup" aria-label="Bewertung">${[1,2,3,4,5].map(i=>`<button data-js="${i}" role="radio" aria-checked="${e.rating===i}" aria-label="${i} von 5" class="${i<=e.rating?'on':''}">★</button>`).join('')}</div>
  <p class="mute">Was war los? (hilft beim nächsten Mal)</p><div class="chips">${TAGS.map(([k,l])=>`<button class="chip${e.tags.includes(k)?' on':''}" data-jt="${k}">${l}</button>`).join('')}</div>
  <label class="field">Notiz <textarea id="jT" rows="3" maxlength="500" placeholder="z. B. Ofentrieb super, Boden etwas blass">${esc(e.notes)}</textarea></label>
  <label class="photoPick">${blob?'<img id="jP" alt="Foto vom Brot">':'<span>＋ Foto hinzufügen</span>'}<input type="file" id="jF" accept="image/*"></label>
  <div class="foot"><button class="btn gold" data-jsave>Speichern</button></div></div>`;if(blob){const u=URL.createObjectURL(blob),i=el.querySelector('#jP');i.src=u;i.onload=()=>URL.revokeObjectURL(u)}};
 el.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.jx!=null)el.remove();else if(d.js){e.rating=+d.js;r()}else if(d.jt){e.tags=e.tags.includes(d.jt)?e.tags.filter(x=>x!==d.jt):[...e.tags.filter(x=>d.jt==='perfekt'?false:x!=='perfekt'),d.jt];r()}
  else if(d.jsave!=null){b.disabled=true;if(blob){try{await ph('put',e.id,blob);e.photo=true}catch(x){}}JR.unshift(e);saveJR();el.remove();go('saved');setTimeout(()=>{const j=$('#journal');if(j)j.scrollIntoView()},50)}});
 el.addEventListener('input',ev=>{const t=ev.target;if(t.id==='jN')e.name=t.value;else if(t.id==='jT')e.notes=t.value});
 el.addEventListener('change',async ev=>{if(ev.target.id==='jF'&&ev.target.files[0]){try{blob=await shrink(ev.target.files[0])}catch(x){blob=null}r()}});
 r()}
function journalHTML(){return`<section id="journal"><h2 style="margin:28px 0 4px">Backtagebuch <span class="d">${JR.length}</span></h2>
 <div class="row" style="margin-top:6px"><button class="btn" id="jNew">Brot eintragen</button></div>
 ${JR.length?JR.map(e=>{const tips=TAGS.filter(t=>e.tags.includes(t[0])&&t[0]!=='perfekt');return`<div class="card jEntry">${e.photo?`<img class="jImg" data-jimg="${esc(e.id)}" alt="Foto: ${esc(e.name)}">`:''}<div class="exh"><h3 style="margin:0;flex:1">${esc(e.name)}</h3><span class="d">${fmtDate(e.at)}</span></div>
  ${e.rating?`<p class="stars" aria-label="${e.rating} von 5 Sternen">${stars(e.rating)}</p>`:''}${e.tags.length?`<p class="mute">${e.tags.map(k=>(TAGS.find(t=>t[0]===k)||[,''])[1]).join(' · ')}</p>`:''}${e.notes?`<p>${esc(e.notes)}</p>`:''}
  ${tips.length?`<div class="notice"><b>Nächstes Mal:</b> ${tips.map(t=>t[3]).join(' ')}</div>`:''}
  <div class="row">${e.params?`<button class="btn gold" data-jagain="${esc(e.id)}">${tips.length?'Angepasst nochmal backen':'Nochmal backen'}</button>`:''}<button class="btn" data-jdel="${esc(e.id)}">Löschen</button></div></div>`}).join(''):'<p class="mute">Nach jedem Backtag kannst du hier Foto, Bewertung und Notizen festhalten.</p>'}</section>`}
async function loadThumbs(){for(const img of document.querySelectorAll('[data-jimg]')){try{const b=await ph('get',img.dataset.jimg);if(b){const u=URL.createObjectURL(b);img.src=u;img.onload=()=>URL.revokeObjectURL(u)}else img.remove()}catch(x){img.remove()}}}
const _rSaved=rSaved;rSaved=function(){_rSaved();const v=$('#v-saved'),h2=v.querySelectorAll('h2')[1];if(h2)h2.insertAdjacentHTML('beforebegin',journalHTML());else v.insertAdjacentHTML('beforeend',journalHTML());loadThumbs()};
$('#v-saved').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id==='jNew')journalEditor({name:S.params.name||'Sauerteigbrot',params:JSON.parse(JSON.stringify(S.params))});
 else if(d.jdel){if(!d.sure){b.dataset.sure=1;b.textContent='Wirklich löschen?';return}JR=JR.filter(x=>x.id!==d.jdel);saveJR();try{await ph('del',d.jdel)}catch(x){}rSaved()}
 else if(d.jagain){const j=JR.find(x=>x.id===d.jagain);if(!j||!j.params)return;const p=fixP(JSON.parse(JSON.stringify(j.params)));const dl={};
  TAGS.filter(t=>j.tags.includes(t[0])).forEach(t=>Object.entries(t[2]).forEach(([k,v])=>dl[k]=(dl[k]||0)+v));
  Object.entries(dl).forEach(([k,v])=>{const c=CH.find(x=>x[0]===k);p.ch[k]=clamp(p.ch[k]+v,c[4],c[5])});
  if(dl.krume&&p.hyd)p.hyd=clamp(Math.round(p.hyd+dl.krume*.16),58,90);if(dl.saeure&&p.sp){p.sp=clamp(Math.round(p.sp+dl.saeure*.16),10,30);p.coldH=clamp(Math.round(p.coldH+dl.saeure*.12),6,48)}
  p.name=j.name;p.preset='';openRecipe(p)}});

/* ===== Backtag: Prognose, Zeit anpassen, Tagebuch ===== */
function bakeEta(a){const s=a.steps[a.idx];let t=a.at+Math.max(s.dur*6e4,Date.now()-a.at);a.steps.slice(a.idx+1).forEach(x=>t+=x.dur*6e4);return t}
function etaHTML(a){const t=bakeEta(a);let diff='';if(a.planEnd){const m=Math.round((t-a.planEnd)/6e4);diff=Math.abs(m)<5?' · im Plan':m>0?` · ${dur(m)} später als geplant`:` · ${dur(-m)} früher als geplant`}return`Brot fertig ca. <b>${hm(t)}</b> ${day(t)}${diff}`}
const _startBake=startBake;startBake=function(){const p=S.params,c=calc(p,S.settings),tot=plan(p,S.settings,c).reduce((x,s)=>x+s.dur,0)*6e4;
 _startBake();if(!S.active)return;S.active.params=JSON.parse(JSON.stringify(p));S.active.planEnd=p.mode==='end'?new Date(p.end).getTime():Date.now()+tot;save();logFeed('Backtag','1:1:1');if(cur==='bake')rBake()};
const _rBake=rBake;rBake=function(){_rBake();const a=S.active,v=$('#v-bake');if(!a)return;
 if(a.idx>=a.steps.length){const row=v.querySelector('.row');if(row)row.insertAdjacentHTML('afterbegin','<button class="btn" id="jFromBake">Ins Backtagebuch</button>');return}
 const s=a.steps[a.idx],card=$('#nowCard');if(card)card.insertAdjacentHTML('afterbegin',`<p class="eta" id="eta">${etaHTML(a)}</p>`);
 const plus=$('#plus');if(plus&&s.dur>15)plus.insertAdjacentHTML('beforebegin','<button class="btn" id="minus">−15 min</button>')};
const _tick=tick;tick=function(full){_tick(full);const a=S.active,el=$('#eta');if(el&&a&&a.idx<a.steps.length)el.innerHTML=etaHTML(a)};
$('#v-bake').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=S.active;
 if(b.id==='minus'&&a){const s=a.steps[a.idx];s.dur=Math.max(1,s.dur-15);if(a.alerted===a.idx&&s.dur*6e4>Date.now()-a.at)a.alerted=-1;save();rBake();syncNotifs()}
 else if(b.id==='jFromBake'&&a){journalEditor({name:a.name,params:a.params||JSON.parse(JSON.stringify(S.params))})}});

/* ===== Rezept teilen ===== */
const SHARE_BASE='https://wilderpirat.github.io/brot-zeit/';
const b64e=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
function packRecipe(p){const o={v:1,n:p.name||'',f:p.flour,c:CH.map(([k])=>p.ch[k]),x:p.extras.map(e=>ITEMS[e.id]?[e.id,e.pct]:[e.n,e.pct,e.kind,e.w||0])};if(p.mixMode==='custom')o.m=p.mix;return b64e(JSON.stringify(o))}
function unpackRecipe(s){const o=JSON.parse(b64d(s));if(!o||o.v!==1||!Array.isArray(o.c))throw 0;const ch={};CH.forEach(([k,,,,mn,mx],i)=>ch[k]=clamp(+o.c[i]||0,mn,mx));
 const extras=(Array.isArray(o.x)?o.x:[]).slice(0,8).map((x,i)=>ITEMS[x[0]]?{id:x[0],n:ITEMS[x[0]].n,kind:ITEMS[x[0]].k,pct:+x[1]||ITEMS[x[0]].def}:KINDS[x[2]]?{id:'c'+Date.now()+i,n:String(x[0]).slice(0,30),kind:x[2],pct:+x[1]||KINDS[x[2]].def,w:clamp(+x[3]||0,0,1)}:null).filter(Boolean);
 const p={name:String(o.n||'').slice(0,40),flour:clamp(+o.f||500,150,3000),ch,extras,preset:'',mixMode:'char'};
 if(o.m&&typeof o.m==='object'){p.mixMode='custom';p.mix={};FLOURS.forEach(f=>p.mix[f.id]=clamp(+o.m[f.id]||0,0,100))}return p}
async function shareRecipe(){const p=S.params,url=SHARE_BASE+'?r='+packRecipe(p),title=(p.name||'Sauerteigbrot')+' – Brot Zeit',text='Mein Sauerteig-Rezept aus Brot Zeit: '+(p.name||'Sauerteigbrot');
 try{const sp=plug('Share');if(sp){await sp.share({title,text,url});return}if(navigator.share){await navigator.share({title,text,url});return}}catch(e){if(e&&(e.name==='AbortError'||/cancel/i.test(e.message||'')))return}
 try{await navigator.clipboard.writeText(url);set('#saveMsg','Link kopiert. Du kannst ihn jetzt einfügen und verschicken.')}catch(e){set('#saveMsg','Teilen ging hier nicht. Link: '+url)}}
const _rOut=rOut;rOut=function(){_rOut();const row=$('#out .row');if(row&&!$('#shareBtn'))row.insertAdjacentHTML('beforeend','<button class="btn" id="shareBtn">Teilen</button>')};
sc.addEventListener('click',e=>{if(e.target.closest('#shareBtn'))shareRecipe()});
(()=>{let r=null;try{r=new URLSearchParams(location.search).get('r')}catch(e){}if(!r)return;
 const clean=()=>{try{history.replaceState(history.state,'',location.pathname+location.hash)}catch(e){}};
 let p;try{p=unpackRecipe(r)}catch(e){clean();return}
 const el=document.createElement('div');el.className='shareIn';el.setAttribute('role','dialog');el.setAttribute('aria-label','Geteiltes Rezept');
 el.innerHTML=`<p class="mute">Jemand hat dir ein Rezept geschickt</p><h3>${esc(p.name||'Sauerteigbrot')}</h3><p class="mute">${p.flour} g Mehl${p.extras.length?' · '+esc(p.extras.map(e=>e.n).join(', ')):''}</p><div class="row"><button class="btn" data-si="no">Ignorieren</button><button class="btn gold" data-si="yes">Öffnen</button></div>`;
 document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-si]');if(!b)return;el.remove();clean();if(b.dataset.si==='yes'){const o=$('.onb');if(o){try{localStorage.setItem(ONB,'1')}catch(x){}o.remove()}openRecipe({...p,flour:p.flour})}})})();

/* ===== Navigation: neuer Tab ===== */
VIEWS.starter='#v-starter';TABH.starter='anstellgut';
const _go=go;go=function(v){_go(v);if(v==='starter')rStarter()};
if(cur==='starter')rStarter();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cur==='starter')rStarter()});
setInterval(()=>{if(cur==='starter'&&!document.hidden&&!document.activeElement?.matches?.('input'))rStarter()},60000);

/* Live-Timer auf dem Sperrbildschirm: nur in der iOS-App mit Widget-Erweiterung (siehe native/ios-live-activity) */
async function syncLive(){const la=plug('LiveActivity');if(!la)return;try{const a=S.active;
 if(!a||a.idx>=a.steps.length){await la.end();return}const s=a.steps[a.idx],end=a.at+s.dur*6e4;
 if(!s.timer||!s.dur||end<=Date.now()){await la.end();return}const nx=a.steps[a.idx+1];
 await la.start({title:s.title,next:nx?nx.title:'',name:a.name,endsAt:end,step:a.idx+1,count:a.steps.length})}catch(e){}}

/* Erinnerungen fürs Anstellgut (id 2), zusätzlich zu den Backtag-Timern */
const _sync=syncNotifs;syncNotifs=async function(){await _sync();syncLive();const ln=LN();if(!ln||!ST.remind)return;const f=ST.feeds[0];if(!f)return;
 const at=f.mode==='fridge'?f.at+7*864e5:peakAt(f);if(at<=Date.now()+6e4)return;
 try{await ln.schedule({notifications:[{id:2,title:f.mode==='fridge'?'Anstellgut füttern':'Anstellgut ist bereit',body:f.mode==='fridge'?'Eine Woche im Kühlschrank ist um.':'Jetzt ist es auf dem Höhepunkt – Zeit zum Backen oder Kaltstellen.',schedule:{at:new Date(at),allowWhileIdle:true}}]})}catch(e){}};
syncNotifs();
