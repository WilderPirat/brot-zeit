/* Standardmengen der Katalog-Zutaten (wurden von den Art-Vorgaben überschrieben) */
CAT.forEach(([,a])=>a.forEach(([id,,,def])=>{ITEMS[id].def=def}));

function tips(st,c,p){const t=[],eq=st.eq;
 if(!eq.topf&&!eq.stein)t.push('Ohne Topf oder Stein wird das Brot flacher. Ein Gusseisentopf (4–5 l) bringt den größten Sprung.');
 if(eq.topf&&st.form==='oval')t.push('Länglich geformt: prüf, ob der Teigling in deinen Topf passt.');
 if(!eq.korb)t.push('Kein Gärkorb: Schüssel + Geschirrtuch + Reismehl funktioniert gut.');
 if(!eq.waage&&(c.by('gewuerz').length||c.by('aroma').length))t.push('Gewürze unter 2 g kann eine normale Waage kaum messen. Faustregel: 1 TL Zimt ≈ 2,5 g.');
 else if(!eq.waage)t.push('Salz auf 1 g genau abwiegen, 2 g zu viel schmeckt man.');
 if(st.ovenMode==='umluft')t.push('Umluft trocknet die Oberfläche: die Temperaturen sind schon 20 °C niedriger angesetzt.');
 if(c.rye>.3)t.push('Viel Roggen: Der Teig klebt, reißt beim Falten und die Krume wird dichter. Das ist normal.');
 if(c.hyd>=.78)t.push('Über 78 % Hydration ist der Teig sehr weich, Formen braucht Übung.');
 if(c.pctOf('gewuerz')>2)t.push('Viel Gewürz (vor allem Zimt) bremst den Sauerteig deutlich. Lieber etwas weniger nehmen oder mehr Zeit einplanen.');
 if(p.ch.saeure>70&&st.starter==='weizen')t.push('Für richtig sauer: ein Roggen-Anstellgut und lange Kühlschrankgare bringen am meisten.');
 if(st.room<20&&!st.eq.gaerbox)t.push(`Bei ${st.room} °C dauert alles länger. Tipp: Ofen aus, nur das Licht an, ergibt etwa 26 °C.`);
 return t}

const WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
const hm=ms=>{const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function day(ms){const a=new Date(ms),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);const dd=Math.round((a-b)/864e5);return dd===0?'heute':dd===1?'morgen':dd===-1?'gestern':WD[new Date(ms).getDay()]+' '+new Date(ms).getDate()+'.'}
const when=ms=>day(ms)+' '+hm(ms);
const dur=m=>{m=Math.round(m);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'')};
const startOf=(p,steps)=>{const tot=steps.reduce((a,s)=>a+s.dur,0)*6e4;return p.mode==='end'?new Date(p.end).getTime()-tot:Date.now()};
const word=(k,v)=>({krume:v<25?'kompakt':v<60?'ausgewogen':v<85?'offen':'sehr offen',saeure:v<25?'mild':v<55?'ausgewogen':v<80?'kräftig':'sauer',kruste:v<25?'hell':v<55?'goldbraun':v<80?'kräftig':'dunkel & rösch'}[k]||v+' %');

function rnd(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*clamp(t,0,1)).toString(16).padStart(2,'0')).join('')};
function drawLoaf(c,st,p){
 const r=rnd(11),cx=180,by=176,rx=st.form==='oval'?156:124,ry=clamp(104-(c.hyd-.64)*140,72,106)*(1-.2*c.rye);
 const crust=mix('#d39a55','#4a2410',p.ch.kruste/100*.85+(c.sweet?.1:0));
 let crumb=mix(mix('#f6e7c9','#b8895a',c.wg),'#8d6c52',c.rye*.7);crumb=mix(crumb,'#9a6a3c',c.pctOf('gewuerz')*.18);
 const hole=mix(crumb,'#3a2414',.28),ir=rx-8,iry=ry-8,open=.5+p.ch.krume/100*1.1;
 const pt=lim=>{let x,y,k=0;do{x=cx+(r()*2-1)*ir;y=by-r()*iry;k++}while(((x-cx)/ir)**2+((by-y)/iry)**2>lim&&k<20);return[x.toFixed(1),y.toFixed(1)]};
 let holes='';for(let i=0;i<34;i++){const[x,y]=pt(.78),s=(1.3+r()*(1.5+(c.hyd-.6)*55*open))*(1-.5*c.rye);holes+=`<ellipse cx="${x}" cy="${y}" rx="${(s*1.35).toFixed(1)}" ry="${s.toFixed(1)}" fill="${hole}"/>`}
 let seeds='';c.ex.filter(e=>!['gewuerz','suess','fett','nass'].includes(e.kind)).forEach(e=>{const n=e.kind==='aroma'?6:10;for(let i=0;i<n;i++){const[x,y]=pt(.8),big=e.kind==='nuss'||e.kind==='frucht'||e.kind==='schoko';
  seeds+=`<ellipse cx="${x}" cy="${y}" rx="${big?5:e.kind==='aroma'?4:3.2}" ry="${big?3.4:e.kind==='aroma'?1:1.9}" fill="${e.col}" transform="rotate(${Math.round(r()*180)} ${x} ${y})"/>`}});
 const dome=(a,b,y)=>`M${cx-a} ${y} C${cx-a} ${y-b*1.32} ${cx+a} ${y-b*1.32} ${cx+a} ${y} Q${cx} ${y+6} ${cx-a} ${y}Z`;
 $('#loaf').innerHTML=`<defs><radialGradient id="cg" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="${mix(crumb,'#ffffff',.25)}"/><stop offset="1" stop-color="${crumb}"/></radialGradient><linearGradient id="kg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(crust,'#000000',.15)}"/><stop offset="1" stop-color="${crust}"/></linearGradient></defs>
 <rect x="18" y="182" width="324" height="16" rx="8" fill="#b98250"/><rect x="18" y="182" width="324" height="4" rx="2" fill="#d9a873"/>
 <ellipse cx="${cx}" cy="184" rx="${rx+6}" ry="5" fill="#00000040"/>
 <path d="${dome(rx,ry,by)}" fill="url(#kg)"/><path d="${dome(ir,iry,by-3)}" fill="url(#cg)"/>${holes}${seeds}
 <path d="M${cx+rx*.18} ${by-ry*.98} q ${rx*.22} -6 ${rx*.34} ${ry*.08}" stroke="${mix(crust,'#f3d6a6',.45)}" stroke-width="4" fill="none" stroke-linecap="round"/>`}

/* ---------- Start ---------- */
function norm(){const p=S.params,lv=S.settings.level;capCh(p,lv);if(lv==='anf'&&p.extras.length>4)p.extras=p.extras.slice(0,4);if(!S.settings.eq.fridge)p.cold=false}
const maxEx=()=>S.settings.level==='anf'?4:8;
const SUBS=[['basis','Basis'],['extras','Extras'],['zeit','Zeitplan'],['rezept','Rezept']];
let sub='basis',exQ='';try{sub=localStorage.getItem(KEY+'.sub')||'basis'}catch(e){}
const nf=v=>String(v).replace('.',',');
function exRow(e,lv){const i=info(e),step=i.max<=3?.5:1,cu=!ITEMS[e.id],id=esc(e.id);
 return`<div class="exr"><div class="exh"><b>${esc(e.n)}</b>${cu?'':`<span class="d">${esc(i.l)}</span>`}<button class="x" data-rm="${id}" aria-label="${esc(e.n)} entfernen">×</button></div>
 ${cu?`<div class="cust two"><select data-ck="${id}" aria-label="Art">${Object.entries(KINDS).map(([k,v])=>`<option value="${k}"${e.kind===k?' selected':''}>${v.l}</option>`).join('')}</select><select data-cw="${id}" aria-label="Feuchtigkeit">${WET.map(([w,l])=>`<option value="${w}"${Math.abs((e.w||0)-w)<.05?' selected':''}>${l}</option>`).join('')}${WET.some(([w])=>Math.abs((e.w||0)-w)<.05)?'':`<option value="${e.w}" selected>${Math.round(e.w*100)} % Wasser</option>`}</select></div>`:''}
 ${lv!=='anf'?`<div class="sl"><label for="e_${id}">Menge (% vom Mehl)</label><input type="range" id="e_${id}" data-exr="${id}" min="${step}" max="${i.max}" step="${step}" value="${e.pct}"><output data-exo="${id}"></output></div>`:`<p class="mute" data-exo="${id}"></p>`}</div>`}
function rExRes(){const p=S.params,q=exQ.trim().toLowerCase(),box=$('#exRes');if(!box)return;
 const chip=([id,n])=>`<button class="chip${p.extras.some(e=>e.id===id)?' on':''}" data-cat="${id}">${n}</button>`;
 if(!q){box.innerHTML=CAT.map(([gn,a])=>`<details class="grp"><summary>${gn} <span class="d">${a.length}</span></summary><div class="chips">${a.map(chip).join('')}</div></details>`).join('');return}
 const hits=[];CAT.forEach(([,a])=>a.forEach(x=>{if(x[1].toLowerCase().includes(q))hits.push(x)}));
 const exact=hits.some(x=>x[1].toLowerCase()===q),gs=guess(q),wl=(WET.find(([w])=>Math.abs(w-gs.w)<.05)||[0,''])[1];
 box.innerHTML=(hits.length?`<div class="chips">${hits.map(chip).join('')}</div>`:'')+(exact?'':`<button class="btn add" id="cuAdd">„${esc(exQ.trim().slice(0,30))}“ als eigene Zutat<small>erkannt als ${esc(KINDS[gs.kind].l)}${gs.w?', '+wl:''}. Kannst du danach ändern.</small></button>`)}
function pane(){const st=S.settings,p=S.params,lv=st.level;let h='';
 const next=(id,l)=>`<div class="row"><button class="btn gold" data-sub="${id}">Weiter: ${l}</button></div>`;
 if(sub==='basis'){
  h+=`<section class="card"><h3>Mehlmenge</h3><div class="chips">${[300,500,750,1000].map(v=>`<button class="chip${+p.flour===v?' on':''}" data-flour="${v}">${v} g</button>`).join('')}<label class="num">eigene <input id="flourIn" type="number" inputmode="numeric" min="150" max="3000" step="10" value="${p.flour}"> g</label></div></section>`;
  h+=`<section class="card"><h3>Charakter</h3><div class="chips">${PRESETS.map(x=>`<button class="chip${p.preset===x.id?' on':''}" data-preset="${x.id}">${x.n}</button>`).join('')}</div>`;
  h+=CH.map(([k,n,lo,hi,mn,mxv,step])=>{const cap=lv==='anf'&&(k==='roggen'?30:k==='krume'?60:0);const custom=p.mixMode==='custom'&&lv!=='anf'&&['vk','roggen','dinkel'].includes(k);
   return`<div class="sl ch${custom?' dim':''}"><label for="c_${k}">${n}</label><input type="range" id="c_${k}" data-ch="${k}" min="${mn}" max="${cap||mxv}" step="${step}" value="${p.ch[k]}"><output id="oc_${k}"></output><div class="ends"><span>${lo}</span><span>${hi}</span></div></div>`}).join('');
  h+=`<p class="mute" id="mixTxt"></p>`;
  if(lv!=='anf')h+=`<details class="sub"${p.mixMode==='custom'?' open':''}><summary>Mehle einzeln einstellen</summary>${FLOURS.map(f=>`<div class="sl"><label for="m_${f.id}">${f.n}</label><input type="range" id="m_${f.id}" data-mix="${f.id}" min="0" max="100" step="5" value="${p.mixMode==='custom'?(p.mix[f.id]||0):Math.round(charMix(p.ch)[f.id]/5)*5}"><output id="o_${f.id}"></output></div>`).join('')}<p class="mute">${p.mixMode==='custom'?'Eigene Mischung aktiv. Vollkorn, Roggen oder Dinkel oben bewegen schaltet zurück.':'Die Regler sind relativ, die Prozente rechnet die App.'}</p></details>`;
  if(lv==='pro')h+=`<details class="sub"><summary>Feineinstellung</summary><div class="sl"><label for="hyd">Hydration</label><input type="range" id="hyd" data-k="hyd" min="58" max="90" step="1" value="${p.hyd}"><output id="oHyd"></output></div>
  <div class="sl"><label for="salt">Salz</label><input type="range" id="salt" data-k="salt" min="1.5" max="2.5" step="0.1" value="${p.salt}"><output id="oSalt"></output></div>
  <div class="sl"><label for="sp">Anstellgut</label><input type="range" id="sp" data-k="sp" min="10" max="30" step="1" value="${p.sp}"><output id="oSp"></output></div><p class="mute">Krume und Säure setzen diese Werte neu, hier justierst du nach.</p></details>`;
  h+=`</section>${next('extras','Extras')}`}
 else if(sub==='extras'){
  h+=`<section class="card"><h3>Deine Extras <span class="d">${p.extras.length}/${maxEx()}</span></h3>${p.extras.length?p.extras.map(e=>exRow(e,lv)).join(''):'<p class="mute">Noch keine Extras.</p>'}<p class="mute toast" id="exMsg" aria-live="polite"></p></section>
  <section class="card"><h3>Hinzufügen</h3><input id="exQ" type="search" maxlength="30" placeholder="Zutat suchen oder eigene eingeben" value="${esc(exQ)}" aria-label="Zutat suchen"><div id="exRes"></div></section>${next('zeit','Zeitplan')}`}
 else if(sub==='zeit'){
  h+=`<section class="card"><h3>Zeitplan</h3><div class="seg"><button data-mode="now" class="${p.mode==='now'?'on':''}">Jetzt starten</button><button data-mode="end" class="${p.mode==='end'?'on':''}">Fertig um …</button></div>
  ${p.mode==='end'?`<label class="field">Brot fertig gebacken am<input type="datetime-local" id="endIn" value="${esc(p.end)}"></label>`:''}
  <label class="sw"><input type="checkbox" id="coldIn" ${p.cold?'checked':''} ${st.eq.fridge?'':'disabled'}><span></span><div>Übernacht-Gare im Kühlschrank<em>${st.eq.fridge?'Flexibler im Zeitplan, kräftigeres Aroma':'In den Einstellungen „Platz im Kühlschrank“ aktivieren'}</em></div></label>
  ${lv==='pro'&&p.cold?`<div class="sl"><label for="coldH">Zeit im Kühlschrank</label><input type="range" id="coldH" data-k="coldH" min="6" max="48" step="1" value="${p.coldH}"><output id="oColdH"></output></div>`:''}
  ${lv!=='anf'?`<label class="sw"><input type="checkbox" id="autoIn" ${p.autolyse?'checked':''}><span></span><div>Autolyse<em>Mehl und Wasser 45 min vorquellen lassen</em></div></label>`:''}
  <label class="field">Raumtemperatur <span class="inl"><input type="number" id="roomIn" inputmode="numeric" min="15" max="30" value="${st.room}"> °C</span></label><p class="mute" id="zeitSum"></p></section>${next('rezept','Rezept ansehen')}`}
 else h+=`<div id="out"></div>`;
 return h}
