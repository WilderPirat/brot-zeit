function rStart(){norm();if(!SUBS.some(s=>s[0]===sub))sub='basis';
 $('#startCtl').innerHTML=`<div class="subs" role="tablist">${SUBS.map(([k,l],i)=>`<button role="tab" aria-selected="${sub===k}" data-sub="${k}" class="${sub===k?'on':''}"><i>${i+1}</i>${l}</button>`).join('')}</div>${pane()}`;
 rExRes();rOut()}
function rOut(){const st=S.settings,p=S.params,c=calc(p,st),steps=plan(p,st,c);
 const start=startOf(p,steps),ts=[];let t=start;steps.forEach(s=>{ts.push(t);t+=s.dur*6e4});const end=t;
 CH.forEach(([k])=>set('#oc_'+k,word(k,p.ch[k])));
 FLOURS.forEach(f=>set('#o_'+f.id,Math.round(c.sh[f.id]*100)+' %'));
 set('#mixTxt',c.flours.map(f=>Math.round(f.pct*100)+' % '+f.n).join(' · '));
 set('#oHyd',p.hyd+' %');set('#oSalt',nf((+p.salt).toFixed(1))+' %');set('#oSp',p.sp+' %');set('#oColdH',p.coldH+' h');
 c.ex.forEach(e=>{const o=document.querySelector(`[data-exo="${CSS.escape(e.id)}"]`);if(o)o.textContent=nf(e.pct)+' % · '+(e.g<10?g1(e.g):g(e.g))+(e.liq>=1?` · bringt ${g(e.liq)} Wasser mit`:'')});
 set('#zeitSum',`Start ${when(start)} · fertig ${when(end)} · gesamt ${dur((end-start)/6e4)}`);
 drawLoaf(c,st,p);set('#hD',g(c.D));set('#hH',Math.round(c.hyd*100)+' %');set('#hE',(p.mode==='end'?'':day(end)+' ')+hm(end));
 const out=$('#out');if(!out)return;
 const late=p.mode==='end'&&start<Date.now()-6e4,wetEx=c.ex.filter(e=>e.liq>=1);
 let h=`<section class="card"><div class="sheetHead"><input id="nameIn" type="text" maxlength="40" placeholder="Name, z. B. Sonntagsbrot" value="${esc(p.name)}" aria-label="Name des Rezepts"></div>
 <div class="row"><button class="btn" id="saveBtn">Speichern</button><button class="btn gold" id="bakeBtn">Backtag starten</button></div><p class="mute toast" id="saveMsg" aria-live="polite"></p>
 <table class="ing"><tbody><tr class="grp"><td colspan="2">Anstellgut auffrischen</td></tr>
 <tr><td>Anstellgut</td><td>${g(c.refresh)}</td></tr><tr><td>${st.starter==='roggen'?'Roggenmehl 1150':'Weizenmehl 550'}</td><td>${g(c.refresh)}</td></tr><tr><td>Wasser</td><td>${g(c.refresh)}</td></tr>
 <tr class="grp"><td colspan="2">Hauptteig</td></tr>${c.flours.map(f=>`<tr><td>${f.n}</td><td>${g(f.g)}</td></tr>`).join('')}
 <tr><td>Wasser${wetEx.length?`<small class="note">schon ${g(c.ex.reduce((a,e)=>a+e.liq,0))} weniger wegen ${esc(wetEx.map(e=>e.n).join(', '))}</small>`:''}</td><td>${g(c.water)}</td></tr><tr><td>Anstellgut, aufgefrischt</td><td>${g(c.Sg)}</td></tr><tr><td>Salz</td><td>${g1(c.saltG)}</td></tr>
 ${c.ex.length?`<tr class="grp"><td colspan="2">Extras</td></tr>${c.ex.map(e=>`<tr><td>${esc(e.n)}</td><td>${e.g<10?g1(e.g):g(e.g)}</td></tr>`).join('')}${c.soakW?`<tr><td>Wasser zum Einweichen</td><td>${g(c.soakW)}</td></tr>`:''}`:''}</tbody></table>
 ${c.over?'<p class="warn">Die feuchten Extras bringen mehr Wasser mit, als der Teig braucht. Weniger davon nehmen, sonst wird er zu weich.</p>':''}
 <p class="mute">Teig ${g(c.D)} · Hydration ${Math.round(c.hyd*100)} % · Salz ${nf((c.salt*100).toFixed(1))} % · Anstellgut ${Math.round(c.sp*100)} %</p></section>
 <section class="card"><h3>Ablauf</h3><p class="mute">Start ${when(start)} · fertig ${when(end)} · gesamt ${dur((end-start)/6e4)}</p>${late?`<p class="warn">Dafür hättest du ${when(start)} anfangen müssen. Wähl unter „Zeitplan“ einen späteren Zeitpunkt.</p>`:''}
 <ol class="tl acc">${steps.map((s,i)=>`<li><details><summary><time>${hm(ts[i])}<small>${day(ts[i])}</small></time><span><b>${s.title}</b> <span class="d">${s.dur?dur(s.dur):''}</span></span></summary><p>${esc(s.txt)}</p></details></li>`).join('')}</ol><p class="mute">Tipp auf einen Schritt für Details.</p></section>`;
 const tp=tips(st,c,p);if(tp.length)h+=`<details class="card"><summary><b>Hinweise (${tp.length})</b></summary><ul class="tips">${tp.map(x=>`<li>${x}</li>`).join('')}</ul></details>`;
 out.innerHTML=h}
const lv=()=>S.settings.level;
function addEx(o){const p=S.params;if(p.extras.length>=maxEx()){set('#exMsg',`Maximal ${maxEx()} Extras${lv()==='anf'?' auf Stufe Anfänger':''}. Erst eins entfernen.`);return false}p.extras.push(o);p.preset='';return true}

const sc=$('#startCtl');
sc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=S.params,d=b.dataset;
 if(d.sub){sub=d.sub;try{localStorage.setItem(KEY+'.sub',sub)}catch(x){}rStart();const tb=$('.subs');if(tb&&tb.getBoundingClientRect().top<0)tb.scrollIntoView();return}
 if(d.flour){p.flour=+d.flour;save();rStart()}
 else if(d.preset){const x=PRESETS.find(q=>q.id===d.preset);p.preset=x.id;p.ch={...x.ch};p.mixMode='char';capCh(p,lv());
  if(x.ex)p.extras=x.ex.slice(0,maxEx()).map(([id,pc])=>({id,n:ITEMS[id].n,kind:ITEMS[id].k,pct:pc}));
  if(lv()==='pro'){const c=calc(p,S.settings);p.hyd=Math.round(c.rec*100);p.sp=c.recSp;p.coldH=c.recCold}save();rStart()}
 else if(d.mode){p.mode=d.mode;if(d.mode==='end'&&new Date(p.end).getTime()<Date.now())p.end=defEnd();save();rStart()}
 else if(d.cat){const i=p.extras.findIndex(x=>x.id===d.cat);if(i>=0)p.extras.splice(i,1);else{const it=ITEMS[d.cat];if(!addEx({id:it.id,n:it.n,kind:it.k,pct:it.def}))return}save();rStart()}
 else if(d.rm){p.extras=p.extras.filter(x=>x.id!==d.rm);save();rStart()}
 else if(b.id==='cuAdd'){const n=exQ.trim().slice(0,30);if(!n)return;const gs=guess(n);if(!addEx({id:'c'+Date.now(),n,kind:gs.kind,w:gs.w,pct:KINDS[gs.kind].def}))return;exQ='';save();rStart()}
 else if(b.id==='saveBtn'){S.saved.unshift({id:Date.now(),name:p.name||'Sauerteigbrot',date:Date.now(),params:JSON.parse(JSON.stringify(p))});save();set('#saveMsg','Gespeichert unter „Gespeichert“.')}
 else if(b.id==='bakeBtn')startBake()});
sc.addEventListener('input',e=>{const el=e.target,p=S.params,d=el.dataset;
 if(d.ch){p.ch[d.ch]=+el.value;p.preset='';if(['vk','roggen','dinkel'].includes(d.ch))p.mixMode='char';
  if(lv()==='pro'){const c=calc(p,S.settings);if(d.ch==='krume'||['vk','roggen','dinkel'].includes(d.ch))p.hyd=Math.round(c.rec*100);if(d.ch==='saeure'){p.sp=c.recSp;p.coldH=c.recCold}}}
 else if(d.mix){if(p.mixMode!=='custom'){const m=charMix(p.ch);p.mix={};FLOURS.forEach(f=>p.mix[f.id]=Math.round(m[f.id]/5)*5)}p.mix[d.mix]=+el.value;p.mixMode='custom';p.preset=''}
 else if(d.k)p[d.k]=+el.value;
 else if(d.exr){const x=p.extras.find(q=>q.id===d.exr);if(x)x.pct=+el.value}
 else if(el.id==='exQ'){exQ=el.value;rExRes();return}
 else if(el.id==='flourIn'){const v=+el.value;if(v>=150&&v<=3000)p.flour=v;else return}
 else if(el.id==='endIn'){if(el.value)p.end=el.value;else return}
 else if(el.id==='roomIn'){const v=+el.value;if(v>=15&&v<=30)S.settings.room=v;else return}
 else if(el.id==='nameIn'){p.name=el.value;save();return}
 else return;save();rOut()});
sc.addEventListener('change',e=>{const el=e.target,p=S.params,d=el.dataset;
 if(d.ck||d.cw){const x=p.extras.find(q=>q.id===(d.ck||d.cw));if(!x)return;if(d.ck){x.kind=el.value;x.pct=Math.min(x.pct,KINDS[x.kind].max)}else x.w=+el.value;save();rStart()}
 else if(el.id==='coldIn'){p.cold=el.checked;save();rStart()}
 else if(el.id==='autoIn'){p.autolyse=el.checked;save();rOut()}
 else if(d.mix||d.ch||d.k||el.id==='flourIn'){const y=scrollY;rStart();scrollTo(0,y)}});
sc.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='exQ'){const b=$('#cuAdd');if(b)b.click()}});

/* ---------- Backtag ---------- */
let ac=null;
function audio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function beep(){try{navigator.vibrate&&navigator.vibrate([300,150,300,150,300])}catch(e){}if(!ac)return;try{[0,.35,.7].forEach(t=>{const o=ac.createOscillator(),gn=ac.createGain();o.frequency.value=880;gn.gain.setValueAtTime(.0001,ac.currentTime+t);gn.gain.exponentialRampToValueAtTime(.3,ac.currentTime+t+.02);gn.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t+.25);o.connect(gn).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.3)})}catch(e){}}
function startBake(){audio();const p=S.params,c=calc(p,S.settings);S.active={name:p.name||'Sauerteigbrot',steps:plan(p,S.settings,c),idx:0,at:Date.now(),alerted:-1};save();go('bake')}
function rBake(){const v=$('#v-bake'),a=S.active;$('#bakeDot').hidden=!a;
 if(!a){v.innerHTML=`<div class="card empty"><h2>Noch kein Backtag</h2><p class="mute">Stell auf „Rezept“ dein Brot zusammen und tipp auf „Backtag starten“. Dann führt dich die App Schritt für Schritt mit Timern durch.</p><div class="row"><button class="btn gold" data-go="start">Zum Rezept</button></div></div>`;return}
 if(a.idx>=a.steps.length){v.innerHTML=`<div class="card now empty"><h2>Fertig gebacken</h2><p class="mute">${esc(a.name)} ist durch. Guten Appetit!</p><div class="row"><button class="btn gold" id="endBake">Backtag beenden</button></div></div>`;return}
 const s=a.steps[a.idx];
 v.innerHTML=`<p class="mute" style="margin-top:16px">${esc(a.name)} · Schritt ${a.idx+1} von ${a.steps.length}</p>
 <div class="card now" id="nowCard"><h2>${esc(s.title)}</h2><p>${esc(s.txt)}</p>
 ${s.timer&&s.dur?`<div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="#ffffff22" stroke-width="7"/><circle id="arc" cx="50" cy="50" r="45" fill="none" stroke="var(--gold)" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100"/></svg><div><b id="cd">–</b><small id="cdEnd"></small></div></div>`:'<p class="mute">Kein Timer, tipp auf „Erledigt“, sobald du so weit bist.</p>'}
 <div class="row">${a.idx?'<button class="btn" id="prevStep">Zurück</button>':''}${s.timer&&s.dur?'<button class="btn" id="plus">+15 min</button>':''}<button class="btn gold" id="nextStep">${a.idx===a.steps.length-1?'Fertig':'Erledigt, weiter'}</button></div>
 <p class="mute">Lass die App offen, dann piept und vibriert sie, wenn die Zeit um ist.</p></div>
 <section class="card"><h3>Weiterer Ablauf</h3><ol class="tl" id="bakeTl"></ol><div class="row"><button class="btn" id="stopBake">Backtag abbrechen</button></div><p class="mute toast" id="stopMsg"></p></section>`;
 tick(true)}
function tick(full){const a=S.active;if(!a||a.idx>=a.steps.length||$('#v-bake').hidden)return;const s=a.steps[a.idx],rem=s.dur*6e4-(Date.now()-a.at);
 const cd=$('#cd');if(cd){const r=Math.max(0,rem),hh=Math.floor(r/36e5),mm=Math.floor(r%36e5/6e4),ss=Math.floor(r%6e4/1e3);
  cd.textContent=rem<=0?'Zeit um':(hh?hh+':'+String(mm).padStart(2,'0')+' h':String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0'));
  set('#cdEnd',rem>0?'bis '+hm(a.at+s.dur*6e4):'');$('#arc').setAttribute('stroke-dasharray',`${(100*Math.max(0,rem)/(s.dur*6e4)).toFixed(2)} 100`);
  $('#nowCard').classList.toggle('due',rem<=0)}
 if(s.timer&&s.dur&&rem<=0&&a.alerted!==a.idx){a.alerted=a.idx;save();beep();document.title='Zeit um · Brot Zeit'}
 if(full){let t=a.at+Math.max(s.dur*6e4,Date.now()-a.at);const tl=$('#bakeTl');
  tl.innerHTML=a.steps.slice(a.idx+1).map(x=>{const st=t;t+=x.dur*6e4;return`<li><time>${hm(st)}<small>${day(st)}</small></time><div><b>${x.title}</b> <span class="d">${x.dur?dur(x.dur):''}</span></div></li>`}).join('')||'<li><div></div><p class="mute">Das war der letzte Schritt.</p></li>'}}
