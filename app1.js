const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const set=(s,t)=>{const e=$(s);if(e)e.textContent=t};
const g=x=>Math.round(x)+' g';
const g1=x=>(Math.round(x*10)/10).toString().replace('.',',')+' g';

const FLOURS=[
 {id:'w550',n:'Weizen 550',a:0,wg:0,rye:0},{id:'w1050',n:'Weizen 1050',a:.04,wg:.4,rye:0},{id:'wvk',n:'Weizenvollkorn',a:.12,wg:1,rye:0},
 {id:'d630',n:'Dinkel 630',a:-.04,wg:0,rye:0},{id:'dvk',n:'Dinkelvollkorn',a:.06,wg:1,rye:0},
 {id:'r1150',n:'Roggen 1150',a:.10,wg:.6,rye:1},{id:'rvk',n:'Roggenvollkorn',a:.15,wg:1,rye:1}];
const KINDS={
 kern:{l:'Kerne & Saaten',soak:1,max:25,def:10,col:'#9b8a6a'},nuss:{l:'Nüsse',soak:0,max:30,def:12,col:'#8a5d34'},
 frucht:{l:'Trockenfrüchte',soak:.5,max:30,def:12,col:'#9a2f3a'},frisch:{l:'Herzhaft & feucht',soak:0,max:25,def:12,col:'#4d5a35'},
 schoko:{l:'Schokolade',soak:0,max:20,def:10,col:'#3a2116'},gewuerz:{l:'Gewürz',soak:0,max:3,def:1,col:'#8a4a1c'},
 aroma:{l:'Aroma (Schale, Kräuter)',soak:0,max:3,def:1,col:'#d98a1c'},suess:{l:'Süße (Honig, Zucker)',soak:0,max:12,def:5,col:'#d9a441',w:.17},
 fett:{l:'Fett (Butter, Öl)',soak:0,max:15,def:6,col:'#e8d27a',w:.16},
 nass:{l:'Flüssig & cremig (Senf, Joghurt …)',soak:0,max:40,def:5,col:'#c9a64a',w:.75}};
const CAT=[
 ['Kerne & Nüsse',[['sonne','Sonnenblumenkerne','kern',12],['lein','Leinsamen','kern',8,{soak:2.5,max:15}],['kuerbis','Kürbiskerne','kern',10,{soak:.5,col:'#4f6b35'}],['sesam','Sesam','kern',6,{col:'#d8c49a'}],['walnuss','Walnüsse','nuss',15],['hasel','Haselnüsse','nuss',12,{col:'#a4733f'}],['mandel','Mandeln','nuss',12,{col:'#c89a6a'}]]],
 ['Früchte',[['cranberry','Cranberries','frucht',12],['rosine','Rosinen','frucht',15,{col:'#4a2a20'}],['feige','Feigen','frucht',12,{col:'#6b4a3a'}],['aprikose','Aprikosen','frucht',12,{col:'#e08a2a'}],['orangeat','Orangeat','frucht',8,{soak:0,col:'#e8a03a'}]]],
 ['Herzhaft',[['oliven','Oliven','frisch',15,{col:'#3d3a2a'}],['tomate','Getrocknete Tomaten','frisch',8,{col:'#a8321f'}],['kaese','Bergkäse','frisch',15,{col:'#f0d07a'}],['zwiebel','Röstzwiebeln','frisch',8,{soak:.3,col:'#a86a2a'}],['rosmarin','Rosmarin','aroma',1,{col:'#4e6a45'}]]],
 ['Süß & Weihnachten',[['honig','Honig','suess',5],['zucker','Brauner Zucker','suess',4,{w:0,col:'#8a5a2a'}],['schoko','Zartbitterschokolade','schoko',10],['butter','Butter','fett',6],['orangenschale','Orangenschale (Abrieb)','aroma',1]]],
 ['Flüssig & cremig',[['senf','Senf','nass',5,{max:12}],['joghurt','Joghurt','nass',10,{w:.85,max:30}],['bier','Bier (statt Wasser)','nass',30,{w:.92,max:60,col:'#d9a441'}],['milch','Milch (statt Wasser)','nass',20,{w:.87,max:60,col:'#f2ead8'}],['kpuree','Kürbispüree','nass',20,{w:.9,col:'#e08a2a'}]]],
 ['Gewürze',[['zimt','Zimt','gewuerz',1],['lebkuchen','Lebkuchengewürz','gewuerz',1.5],['kardamom','Kardamom','gewuerz',.5,{col:'#6a6a3a'}],['anis','Anis oder Fenchel','gewuerz',1,{col:'#7a7050'}],['kuemmel','Brotgewürz / Kümmel','gewuerz',1.5,{col:'#5a4a30'}]]]];
const ITEMS={};CAT.forEach(([,a])=>a.forEach(([id,n,k,def,o])=>ITEMS[id]={id,n,k,def,...KINDS[k],...(o||{}),l:KINDS[k].l}));
const info=e=>({...KINDS[e.kind]||KINDS.frisch,...(ITEMS[e.id]||{}),...(e.w!=null?{w:e.w}:{}),n:e.n,l:(KINDS[e.kind]||KINDS.frisch).l});
const GUESS=[[/senf|mostrich/,'nass',.75],[/joghurt|quark|skyr|buttermilch|sahne|schmand/,'nass',.85],[/milch/,'nass',.87],[/bier|saft|wein|kaffee|tee\b|brühe/,'nass',.92],[/püree|puree|mus\b|pesto|tomatenmark|ketchup/,'nass',.8],[/\böl|olivenöl/,'fett',0],[/butter|margarine|schmalz/,'fett',.16],[/honig|sirup|melasse|rübenkraut/,'suess',.2],[/zucker/,'suess',0],[/zimt|gewürz|pfeffer|paprika|kardamom|anis|kümmel|koriander|muskat|nelke|chili|curry|fenchel|ingwer/,'gewuerz',0],[/schale|abrieb|kräuter|thymian|rosmarin|oregano|knoblauch|basilikum/,'aroma',0],[/nuss|nüsse|mandel|pistazie|cashew|pekan|macadamia/,'nuss',0],[/kern|saat|samen|sesam|chia|hanf|flocken/,'kern',0],[/rosine|cranberr|feige|dattel|aprikose|pflaume|kirsch|beere|frucht|ingwer kand/,'frucht',0],[/schoko|kakao|marzipan|spekulatius|keks|nougat/,'schoko',0],[/käse|olive|zwiebel|speck|tomate|jalape|schinken/,'frisch',0]];
const guess=n=>{const s=String(n).toLowerCase();const m=GUESS.find(([r])=>r.test(s));return m?{kind:m[1],w:m[2]}:{kind:'frisch',w:0}};
const WET=[[0,'trocken'],[.3,'etwas feucht'],[.75,'cremig'],[.92,'flüssig']];
const CH=[
 ['vk','Vollkorn','hell & fein','kräftig & nussig',0,100,5],['roggen','Roggen','ohne','viel Roggen',0,50,5],['dinkel','Dinkel statt Weizen','Weizen','Dinkel',0,100,10],
 ['krume','Krume','kompakt','offen & saftig',0,100,5],['saeure','Säure','mild','kräftig sauer',0,100,5],['kruste','Kruste','hell & weich','dunkel & rösch',0,100,5]];
const PRESETS=[
 {id:'hell',n:'Helles Landbrot',ch:{vk:10,roggen:0,dinkel:0,krume:55,saeure:30,kruste:60}},
 {id:'bauern',n:'Bauernbrot',ch:{vk:20,roggen:25,dinkel:0,krume:35,saeure:65,kruste:75},ex:[['kuemmel',1.5]]},
 {id:'dinkel',n:'Dinkelbrot',ch:{vk:30,roggen:0,dinkel:100,krume:45,saeure:30,kruste:55}},
 {id:'vollkorn',n:'Kräftiges Vollkorn',ch:{vk:70,roggen:20,dinkel:0,krume:25,saeure:55,kruste:70},ex:[['sonne',12]]},
 {id:'weihnacht',n:'Weihnachtsbrot',ch:{vk:20,roggen:0,dinkel:40,krume:40,saeure:20,kruste:45},ex:[['lebkuchen',1.5],['cranberry',12],['walnuss',12],['orangenschale',1],['honig',5]]}];
const LV={anf:'Anfänger',mit:'Mittel',pro:'Profi'};
const EQ=[
 ['topf','Gusseisentopf / Dutch Oven','Bester Ofentrieb, kein Schwaden nötig'],
 ['stein','Backstein oder Backstahl','Speichert Hitze für offenes Backen'],
 ['korb','Gärkorb (Banneton)','Sonst: Schüssel mit Geschirrtuch'],
 ['lame','Bäckermesser (Lame)','Sonst: Rasierklinge oder scharfes Messer'],
 ['waage','Feinwaage (0,1 g)','Für Salz und Gewürze auf das Gramm genau'],
 ['thermo','Kernthermometer','Garpunkt bei 96–98 °C'],
 ['gaerbox','Gärbox / konstant 26 °C','Macht Gärzeiten planbar'],
 ['dampf','Ofen mit Dampffunktion','Ersetzt die Wasserschale'],
 ['fridge','Platz im Kühlschrank','Für Übernacht-Gare']];

const KEY='brotzeit.v1';
const localInput=d=>{const z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`};
const defEnd=()=>{const d=new Date();d.setDate(d.getDate()+1);d.setHours(12,0,0,0);return localInput(d)};
const defCh=()=>({...PRESETS[0].ch});
const defParams=()=>({name:'',flour:500,preset:'hell',ch:defCh(),mixMode:'char',mix:{w550:90,wvk:10},hyd:72,salt:2,sp:17,extras:[],cold:true,coldH:12,autolyse:true,mode:'now',end:defEnd()});
const defSettings=()=>({level:'anf',ovenMax:250,ovenMode:'ou',form:'rund',room:22,starter:'weizen',eq:{topf:true,korb:true,fridge:true}});
function fixP(p){p={...defParams(),...(p||{})};p.ch={...defCh(),...(p.ch||{})};
 if(!Array.isArray(p.extras))p.extras=Object.entries(p.extras||{}).map(([id,pct])=>ITEMS[id]?{id,n:ITEMS[id].n,kind:ITEMS[id].k,pct:+pct||ITEMS[id].def}:null).filter(Boolean);
 p.extras=p.extras.filter(e=>e&&e.n&&KINDS[e.kind]).map(e=>{const o={id:String(e.id),n:String(e.n).slice(0,30),kind:e.kind,pct:+e.pct||KINDS[e.kind].def};
  if(!ITEMS[o.id]){const gs=guess(o.n);if(e.w==null&&o.kind==='frisch'&&gs.kind!=='frisch')o.kind=gs.kind;o.w=e.w!=null?+e.w:gs.w}return o});
 if(p.texture&&!(p.ch&&p.ch._m)){delete p.texture}return p}
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 const ds=defSettings();if(!d)return{settings:ds,params:defParams(),saved:[],active:null};
 return{settings:{...ds,...d.settings,eq:{...ds.eq,...((d.settings||{}).eq)}},params:fixP(d.params),saved:Array.isArray(d.saved)?d.saved:[],active:d.active||null}}
let S=load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

function charMix(ch){const r=ch.roggen/100,w=ch.vk/100,s=ch.dinkel/100,rest=1-r;
 return{r1150:r*(1-w)*100,rvk:r*w*100,w550:rest*(1-s)*(1-w)*100,wvk:rest*(1-s)*w*100,d630:rest*s*(1-w)*100,dvk:rest*s*w*100}}
function capCh(p,lv){if(lv==='anf'){p.ch.roggen=Math.min(p.ch.roggen,30);p.ch.krume=Math.min(p.ch.krume,60)}}
function calc(p,st){
 const lv=st.level,ch=p.ch,mx=p.mixMode==='custom'&&lv!=='anf'?p.mix:charMix(ch);let sum=0;FLOURS.forEach(f=>sum+=Math.max(0,+mx[f.id]||0));
 const sh={};FLOURS.forEach(f=>sh[f.id]=sum?Math.max(0,+mx[f.id]||0)/sum:0);if(!sum)sh.w550=1;
 let adj=0,wg=0,rye=0;FLOURS.forEach(f=>{adj+=sh[f.id]*f.a;wg+=sh[f.id]*f.wg;rye+=sh[f.id]*f.rye});
 const kr=lv==='anf'?Math.min(ch.krume,60):ch.krume;
 let rec=.62+kr*.0016+adj;if(lv==='anf')rec=Math.min(rec,.75);rec=Math.round(rec*100)/100;
 const recSp=Math.round(12+ch.saeure*.16),recCold=Math.round(8+ch.saeure*.12);
 const hyd=lv==='pro'?p.hyd/100:rec,sp=(lv==='pro'?p.sp:recSp)/100,salt=(lv==='pro'?+p.salt:2)/100;
 const M=clamp(+p.flour||500,150,3000),Sg=M*sp,dough=M-Sg/2;
 const flours=FLOURS.filter(f=>sh[f.id]>.004).map(f=>({n:f.n,g:dough*sh[f.id],pct:sh[f.id]}));
 const ex=p.extras.map(e=>{const i=info(e),pc=lv==='anf'?(ITEMS[e.id]?ITEMS[e.id].def:i.def):clamp(e.pct,.5,i.max),gg=M*pc/100;return{...i,id:e.id,kind:e.kind,pct:pc,g:gg,soakG:gg*(i.soak||0),liq:gg*(i.w||0)}});
 const by=k=>ex.filter(e=>e.kind===k),pctOf=k=>by(k).reduce((a,e)=>a+e.pct,0);
 const soakW=ex.reduce((a,e)=>a+e.soakG,0),liq=ex.reduce((a,e)=>a+e.liq,0),saltG=M*salt;
 const slow=1+Math.min(.4,.12*pctOf('gewuerz'))+.03*pctOf('suess')+.02*pctOf('fett');
 const sweet=pctOf('suess')>=3||by('frucht').length>0||by('schoko').length>0;
 const D=M+M*hyd+saltG+ex.reduce((a,e)=>a+e.g,0)+soakW-liq;
 return{sh,hyd,rec,recSp,recCold,wg,rye,M,Sg,flours,water:Math.max(0,M*hyd-Sg/2-liq),over:liq>M*hyd-Sg/2,saltG,ex,by,pctOf,soakW,slow,sweet,D,refresh:Math.ceil((Sg+15)/3),sp,salt}}
function oven(st,p,c){const um=st.ovenMode==='umluft',T1=Math.min(st.ovenMax,250)-(um?20:0)-(c&&c.sweet?10:0),k=p?p.ch.kruste:60;
 return{um,T1,T2:Math.max(190,Math.round((T1-30+k*.2)/5)*5)}}

function plan(p,st,c){
 const eq=st.eq,lv=st.level,T=eq.gaerbox?26:st.room,tf=2**((24-T)/8),steps=[],names=a=>a.map(e=>e.n).join(', ');
 const add=(title,dur,txt,timer=true)=>steps.push({title,dur:Math.max(0,Math.round(dur)),txt,timer});
 let t0=`${g(c.refresh)} Anstellgut + ${g(c.refresh)} ${st.starter==='roggen'?'Roggenmehl':'Weizenmehl'} + ${g(c.refresh)} Wasser (ca. 28 °C) mischen. Bereit, wenn es sich etwa verdoppelt hat und oben gewölbt ist. Den Rest zurück in den Kühlschrank.`;
 const kern=c.by('kern').filter(e=>e.soakG),fr=c.by('frucht').filter(e=>e.soakG),nuss=c.by('nuss');
 if(kern.length)t0+=` Quellstück ansetzen: ${names(kern)} mit ${g(kern.reduce((a,e)=>a+e.soakG,0))} kochendem Wasser übergießen, abdecken.`;
 if(fr.length)t0+=` ${names(fr)} mit ${g(fr.reduce((a,e)=>a+e.soakG,0))} warmem Wasser, Tee oder Orangensaft einweichen. Was nicht aufgesogen wird, kommt mit in den Teig.`;
 if(nuss.length)t0+=` ${names(nuss)} in der Pfanne anrösten, grob hacken, abkühlen lassen.`;
 if(c.by('schoko').length)t0+=` Schokolade grob hacken und kühl stellen.`;
 if(c.by('fett').length)t0+=` ${names(c.by('fett'))} rausstellen, damit sie weich wird.`;
 add('Anstellgut auffrischen',clamp(300*tf,180,720),t0);
 const sp=[...c.by('gewuerz'),...c.by('aroma')],fl=c.flours.map(f=>g(f.g)+' '+f.n).join(', ')+(sp.length?', '+sp.map(e=>g1(e.g)+' '+e.n).join(', '):'');
 const sw=[...c.by('suess'),...c.by('nass')],swT=sw.length?` ${sw.map(e=>g(e.g)+' '+e.n).join(' und ')} vorher mit dem Wasser verrühren.`:'';
 const ft=c.by('fett'),ftT=ft.length?` Danach ${ft.map(e=>g(e.g)+' '+e.n).join(', ')} in kleinen Stücken einkneten, bis sie ganz verschwunden ist.`:'';
 if(lv!=='anf'&&p.autolyse&&c.rye<=.3){
  add('Autolyse',45,`${fl} mit ${g(c.water-30)} Wasser verrühren, bis kein trockenes Mehl mehr zu sehen ist.${swT} Abdecken, 30 g Wasser zurückhalten.`);
  add('Teig mischen',15,`${g(c.Sg)} Anstellgut, ${g1(c.saltG)} Salz und die restlichen 30 g Wasser einarbeiten: mit nasser Hand kneifen und falten, bis alles verbunden ist.${ftT}`);
 }else add('Teig mischen',15,`${fl}, ${g(c.water)} Wasser und ${g(c.Sg)} Anstellgut verrühren, dann ${g1(c.saltG)} Salz einarbeiten.${swT} ${c.rye>.3?'Roggenteig klebt, mit nassem Teigschaber arbeiten.':'Mit nasser Hand kneifen und falten, bis der Teig verbunden ist.'}${ftT}`);
 const bulk=clamp(270*tf*Math.sqrt(20/(c.sp*100))*(1-.25*c.rye)*c.slow,150,780),n=c.rye>.3?2:(lv==='anf'?3:4);
 const late=c.ex.filter(e=>['kern','nuss','frucht','frisch','schoko'].includes(e.kind));
 for(let i=1;i<=n;i++){let t=c.rye>.3?'Teig mit nasser Hand vom Rand zur Mitte schieben, nicht dehnen.':'Mit nasser Hand eine Seite hochziehen und über die Mitte legen, Schüssel vierteln und viermal wiederholen. Abdecken.';
  if(i===1&&late.length)t+=` Dabei ${names(late)}${c.soakW?' samt Einweichflüssigkeit':''} einarbeiten: Teig flach ziehen, Zutaten verteilen, einrollen.`;
  add(`Dehnen & Falten ${i}/${n}`,30,t)}
 add('Stockgare',Math.max(30,bulk-n*30),`Abgedeckt ruhen lassen${eq.gaerbox?' (Gärbox 26 °C)':` (bei ca. ${T} °C)`}. Fertig, wenn der Teig um 50–75 % gewachsen ist, Blasen am Rand zeigt und beim Rütteln wackelt.${c.slow>1.08?' Gewürze, Zucker oder Fett bremsen die Gare, daher etwas länger.':''} Die Zeit ist ein Richtwert, der Teig entscheidet.`);
 add('Vorformen & entspannen',25,'Teig auf die unbemehlte Arbeitsfläche kippen und mit dem Teigschaber zu einer Kugel schieben. 20 Minuten offen ruhen lassen.');
 add('Formen',5,`Oberfläche leicht bemehlen, umdrehen und straff ${st.form==='oval'?'länglich (Batard)':'rund'} formen. ${eq.korb?'Mit der Naht nach oben in den mit Reismehl bemehlten Gärkorb legen.':'Ersatz-Gärkorb: Schüssel mit Geschirrtuch auslegen, kräftig mit Reis- oder Roggenmehl bestäuben, Teig mit der Naht nach oben hinein.'}`,false);
 const P=(eq.topf||eq.stein)?60:40,cold=p.cold&&eq.fridge;
 const proof=cold?(lv==='pro'?p.coldH:c.recCold)*60:clamp(bulk*.4,60,180);
 add(cold?'Stückgare im Kühlschrank':'Stückgare',Math.max(0,proof-P),cold?'Korb in eine Tüte, ab in den Kühlschrank. Je länger, desto kräftiger und saurer wird das Aroma.':'Abgedeckt gehen lassen. Fingertest: Eine Delle füllt sich langsam und nicht ganz zurück, dann ist er fertig.');
 const o=oven(st,p,c),f=(st.ovenMax<240?1+(240-st.ovenMax)*.012:1)*(.88+p.ch.kruste*.0024);
 const p1=eq.topf?20:15,p2=clamp(Math.round((22+(c.D-900)/100*2.5)*f+(eq.topf?0:5)),12,50);
 const steam=eq.dampf?'Dampffunktion bereit machen.':'Eine Metallschale ganz unten mit aufheizen (für den Schwaden).';
 const pre=eq.topf?`Gusseisentopf mit Deckel im unteren Drittel mit vorheizen: ${o.T1} °C${o.um?' Umluft':' Ober-/Unterhitze'}.`
  :eq.stein?`Backstein/-stahl im unteren Drittel auf ${o.T1} °C vorheizen. ${steam}`:`Ein Backblech umgedreht in der Mitte mit vorheizen, ${o.T1} °C. ${steam}`;
 add('Ofen vorheizen',P,pre+(cold?' Der Teig bleibt so lange im Kühlschrank.':' Der Teig geht währenddessen weiter.'));
 const score=eq.lame?'Mit dem Lame flach (ca. 30°) und 1 cm tief einschneiden.':'Mit Rasierklinge oder sehr scharfem Messer zügig 1 cm tief einschneiden.';
 add('Einschneiden & einschießen',3,eq.topf?`Teig auf Backpapier stürzen. ${score} Mit dem Papier in den heißen Topf heben, Deckel drauf.`
  :`Teig auf Backpapier stürzen. ${score} Auf ${eq.stein?'den heißen Stein':'das heiße Blech'} ziehen, ${eq.dampf?'Dampf an.':'150 g kochendes Wasser in die Schale gießen, Tür sofort zu.'}`,false);
 add(eq.topf?'Backen mit Deckel':'Backen mit Dampf',p1,`${o.T1} °C. Nicht öffnen, jetzt passiert der Ofentrieb.`);
 add(eq.topf?'Backen ohne Deckel':'Ausbacken',p2,`${eq.topf?'Deckel abnehmen':'Tür kurz öffnen, Dampf ablassen'}, auf ${o.T2} °C runter. ${p.ch.kruste>70?'Backen, bis die Kruste richtig dunkel ist.':p.ch.kruste<35?'Backen, bis die Kruste goldbraun ist.':'Backen, bis die Kruste kräftig braun ist.'} ${eq.thermo?'Fertig bei 96–98 °C Kerntemperatur.':'Fertig, wenn die Unterseite beim Klopfen hohl klingt.'}${c.sweet?' Früchte und Zucker bräunen schneller: wird es zu dunkel, mit Alufolie abdecken.':''}${st.ovenMax<240?` Dein Ofen schafft max. ${st.ovenMax} °C, darum etwas länger.`:''}`);
 add('Auskühlen',c.rye>.3?240:60,c.rye>.3?'Auf einem Gitter auskühlen. Mit viel Roggen muss die Krume ruhen, am besten erst am nächsten Tag anschneiden.':'Auf einem Gitter mindestens 1 Stunde auskühlen lassen, sonst ist die Krume noch klebrig.');
 return steps}
