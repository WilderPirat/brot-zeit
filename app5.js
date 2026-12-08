/* ---------- Einstellungen ---------- */
function rSet(){const st=S.settings,v=$('#v-set');
 const lvTxt={anf:'Die App setzt Wasser, Salz und Anstellgut. Du stellst Charakter-Regler (mit Grenzen) und bis zu 4 Extras ein.',mit:'Dazu volle Regler, Mehle einzeln, Extras-Mengen und Autolyse.',pro:'Alles frei: Hydration, Salz, Anstellgut und Kühlschrankzeit.'};
 v.innerHTML=`<h2 style="margin:22px 0 4px">Einstellungen</h2>
 <section class="card"><h3>Deine Stufe</h3><div class="seg">${Object.entries(LV).map(([k,n])=>`<button data-lv="${k}" class="${st.level===k?'on':''}">${n}</button>`).join('')}</div><p class="mute">${lvTxt[st.level]}</p></section>
 <section class="card"><h3>Ofen</h3><div class="sl"><label for="ovMax">Höchsttemperatur</label><input type="range" id="ovMax" min="200" max="300" step="10" value="${st.ovenMax}"><output id="oOv">${st.ovenMax} °C</output></div>
 <div class="seg"><button data-om="ou" class="${st.ovenMode==='ou'?'on':''}">Ober-/Unterhitze</button><button data-om="umluft" class="${st.ovenMode==='umluft'?'on':''}">Nur Umluft</button></div></section>
 <section class="card"><h3>Ausrüstung</h3>${EQ.map(([k,n,d])=>`<label class="sw"><input type="checkbox" data-eq="${k}" ${st.eq[k]?'checked':''}><span></span><div>${n}<em>${d}</em></div></label>`).join('')}</section>
 <section class="card"><h3>Form & Anstellgut</h3><p class="mute">Brotform</p><div class="seg"><button data-form="rund" class="${st.form==='rund'?'on':''}">Rund</button><button data-form="oval" class="${st.form==='oval'?'on':''}">Länglich</button></div>
 <p class="mute">Anstellgut</p><div class="seg"><button data-sg="weizen" class="${st.starter==='weizen'?'on':''}">Weizen</button><button data-sg="roggen" class="${st.starter==='roggen'?'on':''}">Roggen</button></div>
 <label class="field">Übliche Raumtemperatur <span class="inl"><input type="number" id="roomSet" inputmode="numeric" min="15" max="30" value="${st.room}"> °C</span></label></section>
 <section class="card"><h3>Zurücksetzen</h3><p class="mute">Setzt Einstellungen und das aktuelle Rezept zurück. Gespeicherte Rezepte bleiben.</p><div class="row"><button class="btn" id="reset">Zurücksetzen</button></div></section>`}
$('#v-set').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const st=S.settings,d=b.dataset;
 if(d.lv){st.level=d.lv;if(d.lv==='pro'){const c=calc(S.params,{...st,level:'mit'});S.params.hyd=Math.round(c.rec*100);S.params.sp=c.recSp;S.params.coldH=c.recCold}}else if(d.om)st.ovenMode=d.om;else if(d.form)st.form=d.form;else if(d.sg)st.starter=d.sg;
 else if(b.id==='reset'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Wirklich zurücksetzen?';return}S.settings=defSettings();S.params=defParams()}else return;save();rSet();badge()});
$('#v-set').addEventListener('input',e=>{const el=e.target,st=S.settings;
 if(el.id==='ovMax'){st.ovenMax=+el.value;set('#oOv',el.value+' °C')}
 else if(el.dataset.eq)st.eq[el.dataset.eq]=el.checked;
 else if(el.id==='roomSet'){const v=+el.value;if(v>=15&&v<=30)st.room=v;else return}else return;save()});

/* ---------- Navigation ---------- */
const VIEWS={start:'#v-start',bake:'#v-bake',saved:'#v-saved',set:'#v-set'};let cur='start';
function badge(){$('#lvBadge').textContent='Stufe: '+LV[S.settings.level]}
function go(v){cur=v;Object.entries(VIEWS).forEach(([k,s])=>$(s).hidden=k!==v);$('#hero').hidden=v!=='start';
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===v));
 if(v==='start')rStart();else if(v==='bake')rBake();else if(v==='saved')rSaved();else rSet();
 $('#bakeDot').hidden=!S.active;try{localStorage.setItem(KEY+'.tab',v)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){go(b.dataset.go);scrollTo(0,0)}});
$('#lvBadge').addEventListener('click',()=>{go('set');scrollTo(0,0)});
badge();let first='start';try{first=localStorage.getItem(KEY+'.tab')||'start'}catch(e){}go(VIEWS[first]?first:'start');
