setInterval(()=>{tick(false);const a=S.active;if(a&&a.steps[a.idx]&&Date.now()%60000<1000)tick(true)},1000);
$('#v-bake').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=S.active;audio();
 if(b.id==='nextStep'){a.idx++;a.at=Date.now();document.title='Brot Zeit';save();rBake()}
 else if(b.id==='prevStep'){a.idx--;a.at=Date.now();save();rBake()}
 else if(b.id==='plus'){a.steps[a.idx].dur+=15;if(a.alerted===a.idx)a.alerted=-1;document.title='Brot Zeit';save();rBake()}
 else if(b.id==='stopBake'){if(b.dataset.sure){S.active=null;save();rBake()}else{b.dataset.sure=1;b.textContent='Wirklich abbrechen?'}}
 else if(b.id==='endBake'){S.active=null;document.title='Brot Zeit';save();rBake()}});

/* ---------- Gespeichert & Vorschläge ---------- */
const cu=(n,kind,pct,w=0)=>({n,kind,pct,w});
const SUG=[
 ['Klassiker','Klassisches Landbrot','Der Allrounder: mild, saftig, knusprig.',{vk:10,roggen:0,dinkel:0,krume:55,saeure:35,kruste:65},[]],
 ['Klassiker','Offenporiges Weißbrot','Große Löcher, dünne rösche Kruste. Braucht etwas Übung.',{vk:0,roggen:0,dinkel:0,krume:85,saeure:25,kruste:75},[]],
 ['Klassiker','Bauernbrot mit Kümmel','Kräftig, etwas säuerlich, mit klassischem Brotgewürz.',{vk:20,roggen:25,dinkel:0,krume:35,saeure:65,kruste:75},[['kuemmel',1.5]]],
 ['Klassiker','Dinkel-Landbrot','Nussig und leicht, Dinkelteig ist etwas weicher.',{vk:30,roggen:0,dinkel:100,krume:50,saeure:30,kruste:60},[]],
 ['Klassiker','Weizenmischbrot 80/20','Das typische deutsche Alltagsbrot.',{vk:10,roggen:20,dinkel:0,krume:40,saeure:50,kruste:65},[]],
 ['Klassiker','San-Francisco-Style','Richtig sauer, dunkle Kruste, lange kalte Gare.',{vk:5,roggen:0,dinkel:0,krume:70,saeure:90,kruste:90},[]],
 ['Klassiker','Pain de Campagne','Französisches Landbrot mit einem Hauch Roggen.',{vk:15,roggen:10,dinkel:0,krume:60,saeure:45,kruste:80},[]],
 ['Saaten & Vollkorn','Vollkorn-Kraftbrot','Dicht, saftig, mit Sonnenblumen und Leinsamen.',{vk:80,roggen:20,dinkel:0,krume:25,saeure:55,kruste:70},[['sonne',12],['lein',6]]],
 ['Saaten & Vollkorn','Fünfkornbrot','Fünf Saaten, viel Biss.',{vk:50,roggen:15,dinkel:20,krume:35,saeure:45,kruste:65},[['sonne',8],['lein',5],['sesam',4],['kuerbis',6],cu('Haferflocken','kern',6)]],
 ['Saaten & Vollkorn','Dinkel-Kürbiskern','Vollkorndinkel mit grünen Kernen.',{vk:80,roggen:0,dinkel:100,krume:35,saeure:35,kruste:60},[['kuerbis',15]]],
 ['Saaten & Vollkorn','Sonnenblumen-Roggen','Herzhaft-säuerlich, perfekt für Käse.',{vk:30,roggen:40,dinkel:0,krume:25,saeure:70,kruste:75},[['sonne',15]]],
 ['Saaten & Vollkorn','Sesam-Krustenbrot','Geröstetes Sesamaroma in jeder Scheibe.',{vk:20,roggen:0,dinkel:0,krume:55,saeure:35,kruste:80},[['sesam',8]]],
 ['Saaten & Vollkorn','Honig-Hafer','Weich, leicht süß, mit Haferflocken.',{vk:30,roggen:0,dinkel:0,krume:45,saeure:25,kruste:55},[['honig',6],cu('Haferflocken','kern',10)]],
 ['Herzhaft','Oliven-Rosmarin','Mediterran, schön zu Antipasti.',{vk:10,roggen:0,dinkel:0,krume:65,saeure:35,kruste:70},[['oliven',18],['rosmarin',1]]],
 ['Herzhaft','Käse-Zwiebel','Bergkäse und Röstzwiebeln, fast ein Snack für sich.',{vk:20,roggen:10,dinkel:0,krume:45,saeure:40,kruste:70},[['kaese',15],['zwiebel',8]]],
 ['Herzhaft','Tomate-Basilikum','Getrocknete Tomaten, Kräuter und etwas Olivenöl.',{vk:5,roggen:0,dinkel:0,krume:60,saeure:30,kruste:70},[['tomate',10],cu('Basilikum getrocknet','aroma',1),cu('Olivenöl','fett',4)]],
 ['Herzhaft','Senf-Bier-Brot','Würzig, malzig, mit dunkler Kruste.',{vk:25,roggen:20,dinkel:0,krume:40,saeure:55,kruste:80},[['senf',6],['bier',30]]],
 ['Herzhaft','Walnuss-Roggen','Klassiker zu Käse und Wein.',{vk:30,roggen:35,dinkel:0,krume:30,saeure:60,kruste:75},[['walnuss',18]]],
 ['Herzhaft','Knoblauch-Kräuter','Gerösteter Knoblauch und Thymian.',{vk:10,roggen:0,dinkel:0,krume:55,saeure:30,kruste:65},[cu('Knoblauch geröstet','aroma',2,.3),cu('Thymian','aroma',1)]],
 ['Herzhaft','Jalapeño-Cheddar','Scharf und käsig.',{vk:10,roggen:0,dinkel:0,krume:55,saeure:35,kruste:70},[cu('Jalapeños','frisch',8,.3),cu('Cheddar','frisch',18)]],
 ['Herzhaft','Kartoffel-Rosmarin','Kartoffelpüree macht die Krume extra saftig.',{vk:10,roggen:0,dinkel:0,krume:50,saeure:30,kruste:65},[cu('Kartoffelpüree','nass',20,.8),['rosmarin',1]]],
 ['Süß','Cranberry-Walnuss','Fruchtig-nussig, gut zum Frühstück.',{vk:20,roggen:0,dinkel:0,krume:50,saeure:30,kruste:60},[['cranberry',15],['walnuss',12]]],
 ['Süß','Schoko-Kirsch','Zartbitter und Sauerkirschen.',{vk:10,roggen:0,dinkel:0,krume:50,saeure:20,kruste:55},[['schoko',12],cu('Getrocknete Kirschen','frucht',12)]],
 ['Süß','Feige-Haselnuss','Herbstlich, passt zu Ziegenkäse.',{vk:30,roggen:0,dinkel:30,krume:45,saeure:35,kruste:65},[['feige',15],['hasel',12]]],
 ['Süß','Zimt-Rosinen','Fast wie Rosinenstuten, nur mit Sauerteig.',{vk:10,roggen:0,dinkel:0,krume:45,saeure:20,kruste:50},[['rosine',18],['zimt',1],['honig',4]]],
 ['Süß','Aprikose-Mandel','Sommerlich, leicht süß.',{vk:20,roggen:0,dinkel:30,krume:45,saeure:25,kruste:55},[['aprikose',14],['mandel',10]]],
 ['Weihnachten','Orangen-Lebkuchen-Brot','Lebkuchengewürz, Cranberries, Walnüsse, Orange.',{vk:20,roggen:0,dinkel:40,krume:40,saeure:20,kruste:45},[['lebkuchen',1.5],['cranberry',12],['walnuss',12],['orangenschale',1],['honig',5]]],
 ['Weihnachten','Stollen-Sauerteigbrot','Rosinen, Orangeat, Mandeln, Butter. Kein echter Stollen, aber nah dran.',{vk:0,roggen:0,dinkel:30,krume:30,saeure:15,kruste:40},[['rosine',20],['orangeat',8],['mandel',10],['butter',10],['zucker',6],cu('Zitronenschale (Abrieb)','aroma',1),['kardamom',.5]]],
 ['Weihnachten','Spekulatius-Brot','Zerbröselte Spekulatius und Zimt im Teig.',{vk:10,roggen:0,dinkel:0,krume:45,saeure:20,kruste:50},[cu('Spekulatius','schoko',10),['zimt',1],['butter',5]]],
 ['Weihnachten','Glühwein-Früchtebrot','Glühwein statt eines Teils vom Wasser, dazu Früchte und Nüsse.',{vk:40,roggen:20,dinkel:0,krume:30,saeure:30,kruste:60},[cu('Glühwein','nass',30,.9),['feige',10],['cranberry',10],['walnuss',10],['lebkuchen',1]]],
 ['Weihnachten','Marzipan-Mohn','Marzipanwürfel, Mohn und Orangenschale.',{vk:10,roggen:0,dinkel:30,krume:40,saeure:20,kruste:50},[cu('Marzipan','schoko',12),cu('Mohn','kern',6),['orangenschale',1]]],
 ['Weihnachten','Bratapfel-Brot','Getrocknete Äpfel, Rosinen, Zimt und Mandeln.',{vk:20,roggen:0,dinkel:20,krume:45,saeure:25,kruste:55},[cu('Getrocknete Äpfel','frucht',15),['rosine',8],['zimt',1],['mandel',8]]],
 ['Besonders','Schwarzbrot-Style','Dicht, dunkel, sauer. Erst am nächsten Tag anschneiden.',{vk:80,roggen:50,dinkel:0,krume:10,saeure:85,kruste:95},[cu('Zuckerrübensirup','suess',3,.25),['kuemmel',1]]],
 ['Besonders','Joghurt-Dinkel','Besonders weiche Krume und zarte Kruste.',{vk:20,roggen:0,dinkel:100,krume:45,saeure:20,kruste:30},[['joghurt',15]]],
 ['Besonders','Kürbisbrot','Orange Krume durch Kürbispüree, dazu Kürbiskerne.',{vk:10,roggen:0,dinkel:0,krume:50,saeure:25,kruste:55},[['kpuree',25],['kuerbis',10]]],
 ['Besonders','Kaffee-Roggen','Kaffee und Kakao geben Farbe und Röstaroma.',{vk:60,roggen:40,dinkel:0,krume:20,saeure:70,kruste:90},[cu('Kaffee','nass',20,.95),cu('Kakao','aroma',2)]]
].map(([cat,n,d,ch,ex],i)=>({id:'s'+i,cat,n,d,ch,ex:ex.map((x,j)=>Array.isArray(x)?{id:x[0],n:ITEMS[x[0]].n,kind:ITEMS[x[0]].k,pct:x[1]}:{id:'s'+i+'c'+j,...x})}));
const SCATS=['Alle',...new Set(SUG.map(s=>s.cat))];let scat='Alle';
function sugNote(s){const r=[];if(s.ex.length>4)r.push('mehr als 4 Extras');if(s.ch.roggen>30)r.push('viel Roggen');if(s.ch.krume>60)r.push('sehr offene Krume');return r}
function rSaved(){const v=$('#v-saved'),L=S.saved,anf=S.settings.level==='anf';
 let h=`<h2 style="margin:22px 0 4px">Gespeichert</h2>`;
 h+=L.length?L.map(r=>{const c=calc(fixP(r.params),S.settings);return`<div class="card saved"><h3 style="margin:0">${esc(r.name)}</h3><p class="mute">${new Date(r.date).toLocaleDateString('de-DE')} · ${Math.round(c.M)} g Mehl · ${Math.round(c.hyd*100)} %${c.ex.length?' · '+esc(c.ex.map(e=>e.n).join(', ')):''}</p>
 <div class="row"><button class="btn gold" data-open="${r.id}">Öffnen</button><button class="btn" data-del="${r.id}">Löschen</button></div></div>`}).join('')
 :`<p class="mute">Noch keine eigenen Rezepte. Im Schritt „Rezept“ auf „Speichern“ tippen.</p>`;
 const list=SUG.filter(s=>scat==='Alle'||s.cat===scat);
 h+=`<h2 style="margin:28px 0 4px">Vorschläge <span class="d">${SUG.length}</span></h2><div class="chips" style="margin:10px 0">${SCATS.map(c=>`<button class="chip${scat===c?' on':''}" data-scat="${c}">${c}</button>`).join('')}</div>`;
 h+=list.map(s=>{const nt=anf?sugNote(s):[];return`<div class="card saved"><div class="exh"><h3 style="margin:0;flex:1">${s.n}</h3><span class="d">${s.cat}</span></div><p>${s.d}</p>
 <p class="mute">${s.ex.length?s.ex.map(e=>e.n).join(', '):'Ohne Extras'} · Krume ${word('krume',s.ch.krume)} · Säure ${word('saeure',s.ch.saeure)}</p>
 ${nt.length?`<p class="mute">Als Anfänger leicht vereinfacht (${nt.join(', ')}). Volle Version ab Stufe Mittel.</p>`:''}
 <div class="row"><button class="btn gold" data-sug="${s.id}">Öffnen</button></div></div>`}).join('');
 h+=`<details class="card"><summary><b>Sichern & übertragen</b></summary><p class="mute">Deine eigenen Rezepte liegen nur in diesem Browser. Kopier sie als Text, um sie woanders einzufügen.</p>
 <div class="row"><button class="btn" id="cpy">Rezepte kopieren</button></div><label class="field">Rezepte einfügen<textarea id="imp" rows="3" placeholder="Kopierten Text hier einfügen"></textarea></label><div class="row"><button class="btn" id="doImp">Importieren</button></div><p class="mute toast" id="impMsg" aria-live="polite"></p></details>`;
 v.innerHTML=h}
function openRecipe(np){const old=S.params;S.params=fixP({...np,flour:np.flour??old.flour,mode:old.mode,end:old.end,cold:np.cold??old.cold,autolyse:np.autolyse??old.autolyse});
 if(S.settings.level==='pro'&&!np.hyd){const c=calc(S.params,{...S.settings,level:'mit'});S.params.hyd=Math.round(c.rec*100);S.params.sp=c.recSp;S.params.coldH=c.recCold}
 save();sub='rezept';try{localStorage.setItem(KEY+'.sub',sub)}catch(e){}go('start');scrollTo(0,0)}
$('#v-saved').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.scat){scat=b.dataset.scat;rSaved()}
 else if(b.dataset.sug){const s=SUG.find(x=>x.id===b.dataset.sug);if(s)openRecipe({name:s.n,preset:'',mixMode:'char',ch:{...s.ch},extras:JSON.parse(JSON.stringify(s.ex))})}
 else if(b.dataset.open){const r=S.saved.find(x=>String(x.id)===b.dataset.open);if(r)openRecipe(JSON.parse(JSON.stringify(r.params)))}
 else if(b.dataset.del){if(b.dataset.sure){S.saved=S.saved.filter(x=>String(x.id)!==b.dataset.del);save();rSaved()}else{b.dataset.sure=1;b.textContent='Wirklich löschen?'}}
 else if(b.id==='cpy'){navigator.clipboard.writeText(JSON.stringify(S.saved)).then(()=>set('#impMsg','Kopiert.'),()=>set('#impMsg','Kopieren ging nicht.'))}
 else if(b.id==='doImp'){try{const arr=JSON.parse($('#imp').value);if(!Array.isArray(arr))throw 0;let n=0;arr.forEach(r=>{if(r&&r.params&&!S.saved.some(x=>x.id===r.id)){S.saved.push({id:r.id||Date.now()+n,name:String(r.name||'Sauerteigbrot').slice(0,40),date:+r.date||Date.now(),params:r.params});n++}});save();rSaved();set('#impMsg',n+' Rezepte importiert.')}catch(x){set('#impMsg','Das war kein gültiger Rezept-Text.')}}});

