/* ---------- Version 1.2: Wissen, Anstellgut ansetzen, Reste-Rezepte, Was kann ich backen, Küchenmodus, Backup, Feedback, Widget ---------- */
const NAT=()=>plug('BrotZeitNative');
function sheet(label,html,onClick){const el=document.createElement('div');el.className='onb sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
 el.innerHTML=`<div class="wrap"><button class="skip" data-close>Schließen</button>${html}</div>`;document.body.appendChild(el);
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.close!=null){el.remove();return}if(onClick)onClick(b,el)});
 el.addEventListener('keydown',e=>{if(e.key==='Escape')el.remove()});return el}
function applyDelta(p,dl){Object.entries(dl).forEach(([k,v])=>{const c=CH.find(x=>x[0]===k);if(c)p.ch[k]=clamp(p.ch[k]+v,c[4],c[5])});
 if(dl.krume&&p.hyd)p.hyd=clamp(Math.round(p.hyd+dl.krume*.16),58,90);if(dl.saeure&&p.sp){p.sp=clamp(Math.round(p.sp+dl.saeure*.16),10,30);p.coldH=clamp(Math.round(p.coldH+dl.saeure*.12),6,48)}p.preset='';return p}

/* ===== Wissen: Glossar ===== */
const GLOSSAR=[
 ['Anstellgut','Dein Sauerteig-Starter: Mehl und Wasser, in dem wilde Hefen und Milchsäurebakterien leben. Er lässt das Brot aufgehen und gibt den Geschmack.'],
 ['Auffrischen (Füttern)','Anstellgut mit frischem Mehl und Wasser mischen. Ein paar Stunden später ist es aktiv und bereit zum Backen.'],
 ['Höhepunkt (Peak)','Der Moment, in dem das Anstellgut am höchsten aufgegangen ist, gewölbt und voller Blasen. Jetzt ist es am kräftigsten.'],
 ['Hydration','Wie viel Wasser im Verhältnis zum Mehl im Teig ist. 70 % heißt: 700 g Wasser auf 1000 g Mehl. Mehr Wasser macht den Teig weicher und die Krume offener, aber schwieriger zu formen.'],
 ['Bäckerprozente','Alle Zutaten werden als Prozent vom Mehl angegeben. Salz 2 % bedeutet 10 g Salz auf 500 g Mehl. So lassen sich Rezepte einfach vergrößern.'],
 ['Autolyse','Mehl und Wasser ruhen vor dem Mischen eine Weile. Der Teig wird dadurch dehnbarer und leichter zu verarbeiten.'],
 ['Dehnen & Falten','Ersetzt das Kneten: Teig an einer Seite hochziehen und über die Mitte legen, Schüssel drehen, wiederholen. Das baut Kraft im Teig auf.'],
 ['Stockgare','Die erste, lange Ruhezeit des ganzen Teigs nach dem Mischen. Hier entstehen Geschmack und die Lockerung.'],
 ['Vorformen','Den Teig grob zu einer Kugel schieben und kurz entspannen lassen, bevor er richtig geformt wird.'],
 ['Formen (Wirken)','Den Teig straff zu einer Kugel oder länglich formen, sodass die Oberfläche gespannt ist. Dann geht er hoch statt breit.'],
 ['Stückgare','Die zweite Ruhezeit, wenn der Teig schon geformt im Gärkorb liegt.'],
 ['Kalte Gare','Die Stückgare im Kühlschrank, meist über Nacht. Gibt mehr Aroma, macht den Zeitplan flexibel und das Einschneiden leichter.'],
 ['Gärkorb (Banneton)','Ein Korb, in dem der geformte Teig gehen kann und seine Form behält.'],
 ['Fingertest','Mit einem bemehlten Finger 1 cm in den Teig drücken. Füllt sich die Delle langsam und nicht ganz, ist er bereit. Springt sie sofort zurück: noch warten. Bleibt sie: Übergare.'],
 ['Übergare / Untergare','Übergare: zu lange gegangen, der Teig fällt zusammen und läuft breit. Untergare: zu kurz gegangen, das Brot ist dicht und reißt seitlich auf.'],
 ['Einschneiden','Ein Schnitt in die Oberfläche kurz vor dem Backen. Er bestimmt, wo das Brot aufreißt. Schräg und etwa 1 cm tief.'],
 ['Lame','Bäckermesser mit Rasierklinge zum Einschneiden.'],
 ['Schwaden (Dampf)','Feuchtigkeit im Ofen in den ersten Minuten. Die Kruste bleibt kurz weich, damit das Brot noch aufgehen kann. Im Gusseisentopf entsteht der Dampf von selbst.'],
 ['Ofentrieb','Das starke Aufgehen in den ersten 15 bis 20 Minuten im Ofen.'],
 ['Ohr','Die aufgestellte Kante am Schnitt. Ein Zeichen für guten Ofentrieb und gute Spannung.'],
 ['Krume','Das Innere des Brots. Offen heißt: große, unregelmäßige Löcher. Kompakt heißt: feine, gleichmäßige Poren.'],
 ['Kruste','Die Außenschicht des Brots.'],
 ['Kerntemperatur','Die Temperatur im Inneren des Brots. Bei 96 bis 98 °C ist es durchgebacken.'],
 ['Mehltype (550, 1050 …)','Die Zahl gibt an, wie viele Mineralstoffe im Mehl sind. Höhere Zahl: dunkler, kräftiger, braucht mehr Wasser. Vollkorn enthält das ganze Korn.'],
 ['Reismehl','Zum Bestäuben des Gärkorbs. Es klebt nicht am Teig.'],
 ['Hooch','Graue Flüssigkeit auf hungrigem Anstellgut. Abgießen oder unterrühren und dann füttern. Kein Grund zur Sorge.'],
 ['Quellstück','Saaten werden vorher in Wasser eingeweicht, damit sie dem Teig später kein Wasser entziehen.']];
function glossarHTML(q){q=(q||'').trim().toLowerCase();const l=GLOSSAR.filter(([t,d])=>!q||t.toLowerCase().includes(q)||d.toLowerCase().includes(q));
 return l.length?l.map(([t,d])=>`<div class="gl"><b>${t}</b><p>${d}</p></div>`).join(''):'<p class="mute">Nichts gefunden.</p>'}
function openGlossar(){const el=sheet('Glossar',`<h1>Glossar</h1><p class="lead">Die wichtigsten Begriffe rund ums Sauerteigbacken, einfach erklärt.</p><input type="search" id="glQ" placeholder="Begriff suchen" aria-label="Begriff suchen"><div id="glL">${glossarHTML('')}</div>`);
 el.querySelector('#glQ').addEventListener('input',e=>{el.querySelector('#glL').innerHTML=glossarHTML(e.target.value)})}

/* ===== Wissen: Erklärungen zu jedem Backschritt ===== */
const HOW=[
 ['Anstellgut auffrischen','Es ist bereit, wenn es sich etwa verdoppelt hat, oben gewölbt ist und voller Blasen steckt. Ein Gummiband am Glas zeigt dir, wie hoch es gestartet ist. Ist die Oberfläche schon eingefallen, war der Höhepunkt vorbei – dann trotzdem verwenden, aber die Gare kann länger dauern.'],
 ['Autolyse','Einfach Mehl und Wasser mit einem Löffel oder der Hand verrühren, bis nichts Trockenes mehr da ist. Nicht kneten. Abdecken und warten.'],
 ['Teig mischen','Kneifmethode: Mit nasser Hand den Teig zwischen Daumen und Fingern zusammendrücken und durchtrennen, dann falten. Ein paar Minuten, bis Salz und Anstellgut gleichmäßig verteilt sind. Der Teig darf noch rau aussehen.'],
 ['Dehnen & Falten','Hand nass machen, unter eine Seite des Teigs greifen, hochziehen, bis es leichten Widerstand gibt, und über die Mitte legen. Schüssel eine Vierteldrehung weiter, wiederholen, insgesamt vier Mal. Mit jeder Runde wird der Teig glatter und straffer.'],
 ['Stockgare','Am besten in einem durchsichtigen Gefäß mit Markierung. Fertig ist der Teig, wenn er um die Hälfte bis drei Viertel gewachsen ist, oben gewölbt ist, Blasen an Rand und Oberfläche zeigt und beim Rütteln wackelt. Bei kühler Küche kann das deutlich länger dauern – das ist normal.'],
 ['Vorformen','Teig vorsichtig aus der Schüssel auf die unbemehlte Fläche gleiten lassen. Mit dem Teigschaber von den Seiten unter den Teig schieben und ihn dabei rund ziehen. Nicht zu fest, er soll nur eine grobe Kugel werden.'],
 ['Formen','Oberfläche leicht bemehlen, Teig wenden. Rund: die Ränder zur Mitte falten, umdrehen und mit beiden Händen über die Fläche zu dir ziehen, bis die Oberfläche straff ist. Länglich: zu einem Rechteck ziehen, von oben eng aufrollen, Naht zukneifen. Die Spannung ist wichtiger als eine perfekte Form.'],
 ['Stückgare','Im Kühlschrank darfst du ihn einfach vergessen, bis der Ofen heiß ist. Bei Raumtemperatur mit dem Fingertest prüfen: Delle füllt sich langsam und nicht ganz.'],
 ['Ofen vorheizen','Lieber zu lange als zu kurz. Topf oder Stein müssen richtig durchgeheizt sein, sonst fehlt der Ofentrieb.'],
 ['Einschneiden','Zügig und mit Schwung, Klinge flach halten, etwa 1 cm tief. Lieber ein entschlossener Schnitt als mehrere zögerliche. Kalter Teig aus dem Kühlschrank lässt sich am besten schneiden. Vorsicht beim Topf: er ist extrem heiß, Ofenhandschuhe benutzen.'],
 ['Backen mit','Jetzt nicht öffnen. In dieser Phase geht das Brot am stärksten auf, Dampf hält die Kruste noch weich.'],
 ['Backen ohne','Jetzt bekommt das Brot Farbe. Wird es zu schnell dunkel, mit Alufolie abdecken. Zum Prüfen das Brot umdrehen und auf die Unterseite klopfen: klingt es hohl, ist es fertig.'],
 ['Ausbacken','Jetzt bekommt das Brot Farbe. Wird es zu schnell dunkel, mit Alufolie abdecken. Zum Prüfen das Brot umdrehen und auf die Unterseite klopfen: klingt es hohl, ist es fertig.'],
 ['Auskühlen','Schwer, aber wichtig: Das Brot gart beim Abkühlen weiter. Zu früh angeschnitten wird die Krume klebrig. Auf einem Gitter, damit die Unterseite nicht feucht wird.']];
const howFor=t=>{const h=HOW.find(([k])=>t.startsWith(k));return h?h[1]:''};
const _rBake8=rBake;rBake=function(){_rBake8();const a=S.active;if(!a||a.idx>=a.steps.length)return;const s=a.steps[a.idx],h=howFor(s.title),card=$('#nowCard');
 if(h&&card){const t=card.querySelector('h2');if(t&&t.nextElementSibling)t.nextElementSibling.insertAdjacentHTML('afterend',`<details class="how"><summary>Wie geht das genau?</summary><p>${h}</p></details>`)}kitchenApply()};
const _rOut8=rOut;rOut=function(){_rOut8();const out=$('#out');if(!out)return;const steps=plan(S.params,S.settings,calc(S.params,S.settings));
 out.querySelectorAll('.tl.acc details').forEach((d,i)=>{const s=steps[i],h=s&&howFor(s.title);if(h&&!d.querySelector('.how2'))d.insertAdjacentHTML('beforeend',`<p class="how2"><b>So geht's:</b> ${h}</p>`)})};

/* ===== Wissen: Fehler-Doktor ===== */
const DOC=[
 ['Form',[
  ['Flach, läuft breit','Zu lange gegangen (Übergare), zu weicher Teig oder zu wenig Spannung beim Formen. Auch schwaches Anstellgut kann schuld sein.','Stockgare früher beenden, straffer formen, etwas weniger Wasser, Anstellgut am Höhepunkt verwenden.',{krume:-10}],
  ['Kaum aufgegangen, kein Ohr','Zu kurz oder zu lange gegangen, Ofen nicht heiß genug oder zu flach eingeschnitten.','Fingertest nutzen, Topf oder Stein mindestens 45 Minuten vorheizen, schräger und 1 cm tief einschneiden.',{}],
  ['Reißt seitlich auf','Meist zu kurz gegangen (Untergare) oder zu flach eingeschnitten.','Länger gehen lassen und tiefer einschneiden.',{}]]],
 ['Krume',[
  ['Große Löcher oben, dicht unten','Typisch für Untergare. Auch zu viel Mehl beim Formen kann Tunnel erzeugen.','Stockgare länger laufen lassen, wärmer stellen und beim Formen nur ganz wenig Mehl nehmen.',{}],
  ['Dicht und schwer','Zu kurz gegangen, Anstellgut zu schwach, zu wenig Wasser oder viel Vollkorn.','Mehr Zeit und Wärme geben, Anstellgut am Höhepunkt verwenden, etwas mehr Wasser.',{krume:10}],
  ['Klebrig und feucht','Zu kurz gebacken, zu früh angeschnitten oder viel Roggen.','Länger backen, auf Kerntemperatur 96 °C achten, mindestens 1 Stunde auskühlen lassen.',{krume:-10}]]],
 ['Kruste',[
  ['Zu dunkel oder unten verbrannt','Zu nah an der Unterhitze oder viel Zucker, Honig oder Früchte im Teig.','Ein leeres Blech unter den Topf schieben, Rost eine Stufe höher, etwas kühler backen.',{kruste:-15}],
  ['Blass','Zu kurz oder zu kühl gebacken, oder der Dampf blieb zu lange im Ofen.','Länger ausbacken, Deckel früher abnehmen, bis die Kruste richtig braun ist.',{kruste:15}],
  ['Zu hart und dick','Zu lange gebacken oder zu wenig Dampf am Anfang.','Kürzer backen und für Dampf sorgen (Topf oder Wasserschale).',{kruste:-10}]]],
 ['Geschmack',[
  ['Zu sauer','Viel Anstellgut, lange kalte Gare oder sehr reifes Anstellgut.','Weniger Anstellgut, kürzer in den Kühlschrank, Anstellgut jünger verwenden.',{saeure:-15}],
  ['Fad, kaum Geschmack','Salz vergessen oder zu wenig, sehr kurze Gare.','Salz 2 % prüfen, Übernacht-Gare im Kühlschrank nutzen.',{saeure:10}]]],
 ['Teig',[
  ['Zu nass zum Formen','Zu viel Wasser für das Mehl oder schon übergärt.','Weniger Wasser nehmen, mit nassen Händen und Teigschaber arbeiten, Stockgare im Blick behalten.',{krume:-10}],
  ['Geht gar nicht auf','Anstellgut nicht aktiv oder es ist zu kalt.','Anstellgut so lange füttern, bis es sich in 4 bis 6 Stunden verdoppelt. Teig an einen warmen Ort (ca. 26 °C) stellen.',{}]]],
 ['Anstellgut',[
  ['Blubbert nicht','Zu kalt, noch zu jung oder Mehl mit wenig Leben.','Warm stellen (24 bis 28 °C), mit Roggenvollkorn füttern, Geduld haben.',{}],
  ['Graue Flüssigkeit oben','Das Anstellgut ist hungrig (Hooch).','Abgießen oder unterrühren, dann füttern.',{}],
  ['Riecht nach Nagellack','Es ist hungrig.','Öfter füttern oder mehr Mehl im Verhältnis nehmen, z. B. 1:2:2.',{}],
  ['Schimmel (Flecken, flauschig)','Rosa, orange oder flauschige Stellen sind Schimmel.','Nicht retten, komplett wegwerfen und neu ansetzen. Gläser heiß ausspülen.',{}]]]];
function openDoctor(){const all=DOC.flatMap(([g,l])=>l.map(x=>[g,...x]));
 const list=()=>`<h1>Fehler-Doktor</h1><p class="lead">Was stimmt mit deinem Brot nicht? Tipp an, was passt.</p>${DOC.map(([g,l])=>`<p class="grpT">${g}</p><div class="chips">${l.map(x=>`<button class="chip" data-doc="${all.findIndex(a=>a[1]===x[0])}">${x[0]}</button>`).join('')}</div>`).join('')}`;
 const el=sheet('Fehler-Doktor',list(),(b,el)=>{const w=el.querySelector('.wrap');
  if(b.dataset.doc!=null){const d=all[+b.dataset.doc];w.innerHTML=`<button class="skip" data-close>Schließen</button><p class="mute">${d[0]}</p><h1>${d[1]}</h1><div class="card"><h3>Woran liegt's?</h3><p>${d[2]}</p></div><div class="card"><h3>So wird's besser</h3><p>${d[3]}</p></div>
   <div class="foot">${Object.keys(d[4]).length?`<button class="btn gold" data-docfix="${b.dataset.doc}">Rezept automatisch anpassen</button>`:''}<button class="btn" data-docback>Anderes Problem</button></div>`;el.scrollTop=0}
  else if(b.dataset.docback!=null){w.innerHTML=`<button class="skip" data-close>Schließen</button>`+list();el.scrollTop=0}
  else if(b.dataset.docfix!=null){const d=all[+b.dataset.docfix];applyDelta(S.params,d[4]);save();el.remove();sub='rezept';go('start');scrollTo(0,0)}})}

/* ===== Anstellgut ansetzen in 7 Tagen ===== */
const PROG=[
 ['Ansetzen','50 g Roggenvollkornmehl und 50 g Wasser (ca. 30 °C) in einem sauberen Glas glatt rühren. Deckel nur locker auflegen und an einen warmen Ort stellen (24 bis 28 °C).','Es passiert noch nichts. Das ist richtig so.'],
 ['Erstes Füttern','50 g Roggenvollkornmehl und 50 g Wasser dazugeben und verrühren.','Vielleicht ein paar erste Bläschen.'],
 ['Füttern','Alles bis auf 50 g wegnehmen (die Reste kannst du verbacken). Dann 50 g Mehl und 50 g Wasser dazu.','Es kann plötzlich stark blubbern und komisch riechen, nach Käse oder Nagellack. Das sind Bakterien, die bald verschwinden. Normal!'],
 ['Füttern','Wie gestern: 50 g behalten, 50 g Mehl und 50 g Wasser dazu.','Oft wird es jetzt ruhiger. Keine Sorge, das ist eine typische Phase.'],
 ['Füttern','Wie gestern: 50 g behalten, 50 g Mehl und 50 g Wasser dazu.','Der Geruch wird angenehm säuerlich, es kommen wieder mehr Blasen.'],
 ['Zweimal füttern','Morgens und abends: jeweils 50 g behalten, 50 g Mehl und 50 g Wasser dazu.','Es geht jetzt deutlich auf, vielleicht schon auf das Doppelte.'],
 ['Probe','Füttern wie gestern und den Füllstand mit einem Gummiband markieren.','Verdoppelt es sich innerhalb von 4 bis 6 Stunden, ist dein Anstellgut fertig. Wenn nicht: einfach 1 bis 3 Tage weiter wie an Tag 6 füttern.']];
function progDay(){return Math.min(PROG.length-1,Math.floor((Date.now()-ST.prog.start)/864e5))}
function progHTML(){if(!ST.prog){return ST.feeds.length?'':`<section class="card progStart"><h3>Noch kein Anstellgut?</h3><p>In 7 Tagen setzt du dein eigenes an. Du brauchst nur Roggenvollkornmehl, Wasser und ein Glas. Die App sagt dir jeden Tag, was zu tun ist.</p><div class="row"><button class="btn gold" id="progGo">Anstellgut ansetzen</button></div></section>`}
 const d=progDay(),done=ST.prog.done||[];
 return`<section class="card prog"><p class="mute">Anstellgut ansetzen · Tag ${d+1} von 7</p><h3>${PROG[d][0]}</h3><p>${PROG[d][1]}</p><div class="notice"><b>Was du sehen wirst:</b> ${PROG[d][2]}</div>
 <div class="row">${done.includes(d)?'<p class="mute">Für heute erledigt ✓ Morgen geht es weiter.</p>':`<button class="btn gold" id="progDone">Heute erledigt</button>`}</div>
 <details class="sub"><summary>Alle 7 Tage</summary><ol class="tl">${PROG.map((x,i)=>`<li class="${i===d?'cur':i<d?'past':''}"><time>Tag ${i+1}${done.includes(i)?' ✓':''}</time><div><b>${x[0]}</b><p>${x[1]}</p></div></li>`).join('')}</ol></details>
 ${d===PROG.length-1&&done.includes(d)?'<div class="row"><button class="btn gold" id="progFin">Mein Anstellgut ist fertig</button></div>':''}
 <div class="row"><button class="link" id="progStop">Programm abbrechen</button></div></section>`}
const _rStarter8=rStarter;rStarter=function(){_rStarter8();const v=$('#v-starter'),h=v.querySelector('h2');
 if(ST.prog){[...v.querySelectorAll('section')].forEach(s=>{if(!s.querySelector('#stName'))s.remove()})}
 if(h)h.insertAdjacentHTML('afterend',progHTML());v.insertAdjacentHTML('beforeend',restHTML())};
$('#v-starter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='progGo'){ST.prog={start:new Date().setHours(0,0,0,0),done:[]};saveST();askNotif();rStarter();syncNotifs()}
 else if(b.id==='progDone'){(ST.prog.done=ST.prog.done||[]).push(progDay());saveST();rStarter();syncNotifs()}
 else if(b.id==='progFin'){delete ST.prog;ST.ratio='1:1:1';ST.mode='room';saveST();logFeed('Selbst angesetzt');rStarter()}
 else if(b.id==='progStop'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Wirklich abbrechen?';return}delete ST.prog;saveST();rStarter();syncNotifs()}
 else if(b.dataset.rest!=null)openRest(+b.dataset.rest)});

/* ===== Rezepte für Anstellgut-Reste ===== */
const REST=[
 ['Pancakes','ca. 8 Stück · 15 min',[['Anstellgut-Reste',150],['Weizenmehl 550',120],['Milch oder Pflanzendrink',200],['Ei (1 Stück)',55],['Zucker',20],['Butter oder Öl, geschmolzen',20],['Natron',4],['Salz',2]],['Alle Zutaten außer Natron glatt rühren.','Natron unterrühren, der Teig wird luftig. 5 Minuten stehen lassen.','In einer Pfanne mit wenig Fett bei mittlerer Hitze kleine Pancakes backen, wenden, sobald sich oben Blasen zeigen.']],
 ['Knäckebrot-Cracker','1 Blech · 40 min',[['Anstellgut-Reste',150],['Dinkel- oder Vollkornmehl',100],['Olivenöl',30],['Saaten (Sesam, Leinsamen …)',20],['Salz',3]],['Ofen auf 180 °C Umluft vorheizen.','Alles zu einem festen Teig verkneten.','Zwischen zwei Lagen Backpapier sehr dünn ausrollen, mit einem Messer in Stücke ritzen.','20 bis 25 Minuten backen, bis die Ränder goldbraun sind. Auf dem Blech auskühlen lassen, dann werden sie knusprig.']],
 ['Pizzateig','2 Pizzen · über Nacht',[['Anstellgut-Reste',100],['Weizenmehl 550 oder Tipo 00',300],['Wasser',190],['Salz',8],['Olivenöl',10]],['Alles 5 Minuten kneten, bis der Teig glatt ist.','Abgedeckt 2 Stunden bei Raumtemperatur, dann über Nacht in den Kühlschrank.','In 2 Kugeln teilen, 1 bis 2 Stunden akklimatisieren lassen, dünn ausziehen, belegen und so heiß wie möglich backen (250 °C, ca. 10 min).']],
 ['Waffeln','ca. 6 Waffeln · 20 min',[['Anstellgut-Reste',200],['Weizenmehl 550',100],['Milch oder Pflanzendrink',150],['Ei (1 Stück)',55],['Butter, geschmolzen',40],['Zucker',30],['Natron',3],['Salz',1]],['Alle Zutaten außer Natron verrühren.','Natron unterrühren, 5 Minuten ruhen lassen.','Im heißen, gefetteten Waffeleisen goldbraun backen.']],
 ['Fladenbrot aus der Pfanne','4 Fladen · 30 min',[['Anstellgut-Reste',150],['Weizenmehl 550',150],['Wasser oder Joghurt',70],['Olivenöl',10],['Salz',3],['Natron',1]],['Alles zu einem weichen Teig verkneten, 15 Minuten ruhen lassen.','In 4 Stücke teilen und dünn ausrollen.','In einer heißen Pfanne ohne Fett von jeder Seite 1 bis 2 Minuten backen, bis Blasen und braune Flecken entstehen.']]];
function restHTML(){return`<section class="card"><h3>Was tun mit den Resten?</h3><p class="mute">Beim Füttern bleibt Anstellgut übrig. Statt es wegzuwerfen:</p><div class="chips">${REST.map((r,i)=>`<button class="chip" data-rest="${i}">${r[0]}</button>`).join('')}</div></section>`}
function openRest(i){const r=REST[i];sheet(r[0],`<p class="mute">${r[1]}</p><h1>${r[0]}</h1><table class="ing"><tbody>${r[2].map(([n,gr])=>`<tr><td>${n}</td><td>${g(gr)}</td></tr>`).join('')}</tbody></table><ol class="steps">${r[3].map(s=>`<li>${s}</li>`).join('')}</ol><p class="mute">Anstellgut-Reste dürfen ruhig ein paar Tage alt sein. Je älter, desto saurer schmeckt es.</p>`)}

/* ===== Was kann ich backen? ===== */
let WK={flour:1000,starter:50,types:['weizen']};try{WK={...WK,...JSON.parse(localStorage.getItem(KEY+'.wk'))}}catch(e){}
const WTYPES=[['weizen','Weizenmehl hell'],['vollkorn','Vollkornmehl'],['dinkel','Dinkelmehl'],['roggen','Roggenmehl']];
function needsOf(s){const n=[],ch=s.ch;if(ch.roggen>0)n.push('roggen');if(ch.dinkel>0)n.push('dinkel');if(ch.dinkel<100&&ch.roggen<100)n.push('weizen');if(ch.vk>=30)n.push('vollkorn');return n}
const wkM=()=>{let M=1000;while(M>300&&M+10>WK.flour)M-=50;return M};
function whatCan(){if(WK.flour<310)return'<p class="mute">Für ein Brot brauchst du mindestens etwa 310 g Mehl.</p>';
 const M=wkM(),need=Math.ceil(M*.2+15),list=SUG.filter(s=>needsOf(s).every(n=>WK.types.includes(n)));
 const r=Object.keys(RATIOS).find(k=>WK.starter*(1+2*RATIOS[k][0])>=need);
 const st=!r?`Dein Anstellgut reicht noch nicht: Füttere es erst einmal 1:2:2, dann hast du genug.`:r==='1:1:1'?'Dein Anstellgut reicht locker.':`Dein Anstellgut reicht, wenn du es ${r} fütterst.`;
 return`<p><b>Du kannst ein Brot mit ${M} g Mehl backen.</b> ${st}</p>
  ${list.length?`<div class="wkList">${list.slice(0,8).map(s=>`<button class="wkItem" data-wk="${s.id}"><b>${s.n}</b><span>${s.d}</span></button>`).join('')}</div>${list.length>8?`<p class="mute">und ${list.length-8} weitere unten bei den Vorschlägen.</p>`:''}`:'<p class="mute">Mit diesen Mehlen passt kein Vorschlag. Wähl eine weitere Mehlsorte oder bau unter „Planen“ dein eigenes Brot.</p>'}`}
function whatCanHTML(){return`<section class="card" id="whatCan"><h3>Was kann ich damit backen?</h3><p class="mute">Sag, was du da hast. Die App schlägt passende Brote vor.</p>
 <label class="field">Mehl insgesamt <span class="inl"><input type="number" id="wkF" inputmode="numeric" min="0" max="10000" step="50" value="${WK.flour}"> g</span></label>
 <label class="field">Anstellgut <span class="inl"><input type="number" id="wkS" inputmode="numeric" min="0" max="2000" step="5" value="${WK.starter}"> g</span></label>
 <div class="chips">${WTYPES.map(([k,n])=>`<button class="chip${WK.types.includes(k)?' on':''}" data-wkt="${k}">${n}</button>`).join('')}</div><div id="wkOut">${whatCan()}</div></section>`}
const saveWK=()=>{try{localStorage.setItem(KEY+'.wk',JSON.stringify(WK))}catch(e){}};
const _rSaved8=rSaved;rSaved=function(){_rSaved8();const v=$('#v-saved'),h=v.querySelector('h2');if(h)h.textContent='Meine Rezepte';
 const sugH=[...v.querySelectorAll('h2')].find(x=>x.textContent.startsWith('Vorschläge'));if(sugH)sugH.insertAdjacentHTML('beforebegin',whatCanHTML())};
$('#v-saved').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.wkt){const k=b.dataset.wkt;WK.types=WK.types.includes(k)?WK.types.filter(x=>x!==k):[...WK.types,k];saveWK();b.classList.toggle('on');$('#wkOut').innerHTML=whatCan()}
 else if(b.dataset.wk){const s=SUG.find(x=>x.id===b.dataset.wk);if(!s)return;openRecipe({name:s.n,preset:'',mixMode:'char',ch:{...s.ch},extras:JSON.parse(JSON.stringify(s.ex)),flour:wkM()})}});
$('#v-saved').addEventListener('input',e=>{const t=e.target;if(t.id==='wkF'||t.id==='wkS'){const v=Math.max(0,+t.value||0);if(t.id==='wkF')WK.flour=v;else WK.starter=v;saveWK();const o=$('#wkOut');if(o)o.innerHTML=whatCan()}});

/* ===== Küchenmodus: Bildschirm an, große Schrift ===== */
if(S.settings.awake==null)S.settings.awake=true;
let wl=null;
async function setAwake(on){try{const n=NAT();if(n)await n.keepAwake({on})}catch(e){}
 try{if(on&&!wl&&navigator.wakeLock){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}else if(!on&&wl){await wl.release();wl=null}}catch(e){wl=null}}
function kitchenApply(){const a=S.active,on=cur==='bake'&&a&&a.idx<a.steps.length;const v=$('#v-bake');v.classList.toggle('big',!!(on&&S.settings.bigText));
 setAwake(!!(on&&S.settings.awake));const card=$('#nowCard');
 if(on&&card&&!card.querySelector('#bigTgl'))card.insertAdjacentHTML('beforeend',`<button class="link light" id="bigTgl">${S.settings.bigText?'Normale Schrift':'Große Schrift'}</button>`)}
const _go8=go;go=function(v){_go8(v);if(v!=='bake')setAwake(false)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cur==='bake')kitchenApply()});
$('#v-bake').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='bigTgl'){S.settings.bigText=!S.settings.bigText;save();rBake()}
 else if(['endBake','stopBake'].includes(b.id))setTimeout(kitchenApply,0)});

/* ===== Mehr: Wissen, Backup, Feedback ===== */
const FEEDBACK_URL='https://github.com/WilderPirat/brot-zeit/issues/new';
function backupData(){const data={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(KEY))data[k]=localStorage.getItem(k)}}catch(e){}return{app:'brotzeit',v:1,at:Date.now(),data}}
function restoreData(o,stamp){if(!o||o.app!=='brotzeit'||typeof o.data!=='object')throw new Error('bad');Object.entries(o.data).forEach(([k,v])=>{if(k.startsWith(KEY)&&typeof v==='string')localStorage.setItem(k,v)});try{localStorage.setItem(KEY+'.syncAt',String(stamp||o.at||Date.now()))}catch(e){}}
async function exportBackup(){const json=JSON.stringify(backupData()),name='brot-zeit-backup-'+localInput(new Date()).slice(0,10)+'.json';
 try{const fs=plug('Filesystem'),sh=plug('Share');if(fs&&sh){const r=await fs.writeFile({path:name,data:json,directory:'CACHE',encoding:'utf8'});await sh.share({title:'Brot Zeit Backup',files:[r.uri]});set('#bkMsg','Tipp: „In Dateien sichern“ → iCloud Drive wählen.');return}}catch(e){if(/cancel/i.test(e&&e.message||''))return}
 try{const f=new File([json],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Brot Zeit Backup'});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();set('#bkMsg','Backup gespeichert. Auf dem iPhone landet es unter Dateien → Downloads, von dort kannst du es nach iCloud Drive verschieben.')}catch(e){set('#bkMsg','Speichern ging hier nicht.')}}
let cloudReady=false;
async function cloudPush(){const n=NAT();if(!n||!cloudReady)return;try{const b=backupData(),json=JSON.stringify(b);if(json===cloudPush.last)return;await n.cloudSave({json,at:b.at});cloudPush.last=json;localStorage.setItem(KEY+'.syncAt',String(b.at))}catch(e){}}
async function cloudCheck(){const n=NAT();if(!n)return;try{const r=await n.cloudLoad();if(!r||!r.json){cloudReady=true;return}const o=JSON.parse(r.json),mine=+(localStorage.getItem(KEY+'.syncAt')||0);
 if(o.at>mine+6e4){const el=document.createElement('div');el.className='shareIn';el.style.zIndex=30;el.setAttribute('role','dialog');el.innerHTML=`<p class="mute">iCloud</p><h3>Sicherung in iCloud gefunden</h3><p class="mute">Von ${when(o.at)}. Übernehmen? Deine Daten auf diesem Gerät werden dabei ersetzt.</p><div class="row"><button class="btn" data-cl="no">Nein</button><button class="btn gold" data-cl="yes">Übernehmen</button></div>`;
  document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-cl]');if(!b)return;el.remove();if(b.dataset.cl==='yes'){restoreData(o);location.reload()}else{try{localStorage.setItem(KEY+'.syncAt',String(o.at))}catch(x){}cloudReady=true;cloudPush()}})}else cloudReady=true}catch(e){cloudReady=true}}
const _rSet8=rSet;rSet=function(){_rSet8();const v=$('#v-set'),h=v.querySelector('h2');
 if(h){h.textContent='Mehr';h.insertAdjacentHTML('afterend',`<section class="card"><h3>Wissen</h3><p class="mute">Alles, was du als Einsteiger wissen musst.</p><div class="row"><button class="btn gold" id="openDoc">Fehler-Doktor</button><button class="btn" id="openGl">Glossar</button></div></section><h2 style="margin:26px 0 4px">Einstellungen</h2>`)}
 const ab=v.querySelector('.about');const extra=`<section class="card"><h3>Beim Backtag</h3><label class="sw"><input type="checkbox" id="awakeIn" ${S.settings.awake?'checked':''}><span></span><div>Bildschirm bleibt an<em>Damit du mit Teig an den Händen nicht entsperren musst</em></div></label><label class="sw"><input type="checkbox" id="bigIn" ${S.settings.bigText?'checked':''}><span></span><div>Große Schrift<em>Gut lesbar aus der Entfernung</em></div></label></section>
 <section class="card"><h3>Sichern</h3><p class="mute">${NAT()?'Deine Daten werden automatisch in iCloud gesichert, wenn die App in deinem Apple-Account iCloud nutzen darf. Zusätzlich kannst du eine Datei sichern.':'Rezepte, Tagebuch und Anstellgut liegen nur auf diesem Gerät. Sichere sie ab und zu als Datei, z. B. in iCloud Drive.'} Fotos aus dem Tagebuch sind nicht in der Datei.</p>
 <div class="row"><button class="btn" id="bkOut">Backup sichern</button><label class="btn fileBtn">Backup laden<input type="file" id="bkIn" accept="application/json,.json"></label></div><p class="mute toast" id="bkMsg" aria-live="polite"></p></section>
 <section class="card"><h3>Feedback</h3><p class="mute">Fehler gefunden oder eine Idee? Sag Bescheid, statt eine schlechte Bewertung zu schreiben. 😉</p><p><a href="${FEEDBACK_URL}?body=${encodeURIComponent(`\n\n---\nBrot Zeit ${VERSION} · ${isNative()?'App':'Web'}`)}" target="_blank" rel="noopener">Feedback geben</a></p><p class="mute">Öffnet GitHub, dafür brauchst du dort einen kostenlosen Account.</p></section>`;
 if(ab)ab.insertAdjacentHTML('beforebegin',extra);else v.insertAdjacentHTML('beforeend',extra)};
$('#v-set').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='openDoc')openDoctor();else if(b.id==='openGl')openGlossar();else if(b.id==='bkOut')exportBackup()});
$('#v-set').addEventListener('change',async e=>{const t=e.target;
 if(t.id==='awakeIn'){S.settings.awake=t.checked;save()}else if(t.id==='bigIn'){S.settings.bigText=t.checked;save()}
 else if(t.id==='bkIn'&&t.files[0]){try{const o=JSON.parse(await t.files[0].text());if(!o||o.app!=='brotzeit')throw 0;const n=Object.keys(o.data||{}).length;
  set('#bkMsg',`Backup vom ${new Date(o.at).toLocaleDateString('de-DE')} geladen (${n} Bereiche). Die App startet neu.`);restoreData(o,Date.now());setTimeout(()=>location.reload(),900)}catch(x){set('#bkMsg','Das ist keine Brot-Zeit-Sicherung.')}t.value=''}});

/* ===== Home-Widget (nur iOS-App, siehe native/README.md) ===== */
async function updateWidget(){const n=NAT();if(!n)return;const f=ST.feeds[0],a=S.active;
 const data={starter:f?{name:ST.name,fedAt:f.at,peakAt:f.mode==='fridge'?f.at+7*864e5:peakAt(f),mode:f.mode}:null,
  bake:a&&a.idx<a.steps.length?{name:a.name,title:a.steps[a.idx].title,endsAt:a.steps[a.idx].timer&&a.steps[a.idx].dur?a.at+a.steps[a.idx].dur*6e4:0,step:a.idx+1,count:a.steps.length}:null,
  prog:ST.prog?{day:progDay()+1}:null};
 try{await n.setWidgetData({json:JSON.stringify(data)})}catch(e){}}

/* Erinnerung fürs Ansetz-Programm (id 3), Widget, iCloud */
const _sync8=syncNotifs;syncNotifs=async function(){await _sync8();updateWidget();const ln=LN();if(!ln||!ST.prog)return;
 const d=progDay();if(d>=PROG.length-1)return;const at=ST.prog.start+(d+1)*864e5+9*36e5;if(at<=Date.now())return;
 try{await ln.schedule({notifications:[{id:3,title:'Anstellgut: Tag '+(d+2),body:PROG[d+1][0]+' – tipp für die Anleitung.',schedule:{at:new Date(at),allowWhileIdle:true}}]})}catch(e){}};
syncNotifs();cloudCheck();
setInterval(cloudPush,60000);document.addEventListener('visibilitychange',()=>{if(document.hidden){cloudPush();updateWidget()}});
