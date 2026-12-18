const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=__dirname;
const repositoryBuild=fs.existsSync('src/atlas.html');
const source=fs.readFileSync(repositoryBuild?'src/atlas.html':'publish/index.html','utf8');
const latePeople=[...require('../late/biographies.cjs'),...require('../early/biographies.cjs'),...require('../to1789/biographies.cjs'),...require('../to1815/biographies.cjs'),...require('../to1848/biographies.cjs'),...require('../to1914/biographies.cjs'),...require('../to1918/biographies.cjs'),...require('../to1939/biographies.cjs'),...require('../to1945/biographies.cjs'),...require('../to1960/biographies.cjs'),...require('../to1991/biographies.cjs'),...require('../to2000/biographies.cjs'),...require('../to2010/biographies.cjs')];
const events=vm.runInNewContext(source.slice(source.indexOf('const EVENTS = {'),source.indexOf('function ceToAHApprox'))+';EVENTS');
const originalEmpires=vm.runInNewContext(source.slice(source.indexOf('const S ='),source.indexOf('function resampleRing'))+';EMPIRES');
const earlyFrontiers=require('../world/legacy-frontiers.cjs');
const stateCardReview=require('../world/state-card-review.cjs');
const empires=stateCardReview.apply(earlyFrontiers.prepare(originalEmpires));
const rows=JSON.parse(fs.readFileSync(root+'/messages.json','utf8'));
const readings=require('./period-readings.cjs');
const narrativeEdits=require('./narrative-edits.cjs');
rows.push(...Object.values(narrativeEdits));
rows.push(...earlyFrontiers.messages);
rows.push(...stateCardReview.messages);
rows.push(...require('../world/tang-suyab-chronology.cjs').messages);
const translatedEvents=JSON.parse(fs.readFileSync(root+'/events.json','utf8'));
const additionalDescriptions=JSON.parse(fs.readFileSync(root+'/event-descriptions.json','utf8'));
for(const [year,descriptions] of Object.entries(additionalDescriptions))translatedEvents[year]=[...translatedEvents[year].slice(0,2),...descriptions];
for(const [year,event] of Object.entries(events)){
 const entry=translatedEvents[year];assert(entry,'Missing event title '+year);
 rows.push([event.title,entry[0],entry[1]]);
 if(entry.length===4)rows.push([event.desc,entry[2],entry[3]]);
}
const remaining=JSON.parse(fs.readFileSync(root+'/remaining-base.json','utf8'));
for(const file of ['remaining-0.txt','remaining-1.txt','remaining-2.txt'])for(const line of fs.readFileSync(root+'/'+file,'utf8').trim().split(/\r?\n/)){const [i,en,ky]=line.split('|');assert(remaining[+i]&&en&&ky,line);rows.push([remaining[+i],en,ky]);}
rows.push(...JSON.parse(fs.readFileSync(root+'/supplement.json','utf8')));
const auditBase=JSON.parse(fs.readFileSync(root+'/audit-base.json','utf8'));
for(const [i,pair] of Object.entries(JSON.parse(fs.readFileSync(root+'/audit-translations.json','utf8'))))rows.push([auditBase[+i],...pair]);
for(const row of rows)row[2]=row[2].replaceAll('Енисей','Энесай').replaceAll('енисей','энесай');
const biographies=[...require('../biographies.cjs'),...latePeople.map(p=>[p.name[0],p.article,...p.text])];
const details=vm.runInNewContext(source.slice(source.indexOf('const STAR_DETAILS='),source.indexOf('const STAR_GROUP_HELP='))+';STAR_DETAILS');
const stars=vm.runInNewContext(source.slice(source.indexOf('const ISLAM_STARS = ['),source.indexOf('const STAR_DETAILS='))+';ISLAM_STARS');
for(const p of latePeople){stars.push({name:p.name[0],birth:p.birth,death:p.death,era:p.era,cat:'scholar',group:'Позднейшие ученые суннитской традиции',...(p.approxBirth?{birthApprox:true}:{})});rows.push(p.name);}
for(const [name,article,ru,en,ky] of biographies){
 assert(stars.some(p=>p.name===name),'Unknown biography '+name);
 assert(ru&&en&&ky&&article,'Incomplete biography '+name);
 const customSource=latePeople.find(p=>p.name[0]===name)?.source;
 const sourceText=customSource?.[0]||'TDV İslâm Ansiklopedisi, статья «'+article+'».';
 details[name]={...details[name],text:ru,source:sourceText};
 rows.push([ru,en,ky],customSource||[sourceText,'TDV İslâm Ansiklopedisi, article “'+article+'”.','TDV İslâm Ansiklopedisi, «'+article+'» макаласы.']);
}
for(const row of require('../biography-notes.cjs')){details[row[0]].note=row[1];rows.push(row.slice(1));}
assert.equal(new Set(biographies.map(r=>r[0])).size,biographies.length,'Duplicate biography');
assert.equal(Object.keys(details).length,stars.length);
for(const p of stars)assert(details[p.name]?.text&&details[p.name]?.source,'Missing biography '+p.name);
rows.push(...require('./border-messages.json'));
rows.push(...require('../support/messages.json'));
rows.push(...require('./history-messages.json')); 
rows.push(...require('./kyrgyz-messages.json'));
for(const [,heading,body] of readings)for(const row of [heading,body]){
 if(!rows.some(existing=>existing[0]===row[0]))rows.push(row);
}
rows.push(['Формирование государства','Formation of a state','Мамлекеттин калыптанышы']);
rows.push(['Географический ориентир','Geographical reference','Географиялык багыт'],['Османская столица','Ottoman capital','Осмон борбору']);
rows.push(...Object.entries(JSON.parse(fs.readFileSync(root+'/names.json','utf8'))).map(([ru,en])=>[ru,en,ru]));
rows.push(['Праведные халифы','Rashidun caliphs','Туура жолдогу халифтер'],['Осман I','Osman I','Осмон I'],['Звезды Ислама','Stars of Islam','Ислам жылдыздары']);
const empireTexts={...JSON.parse(fs.readFileSync(root+'/empires-1.json','utf8')),...JSON.parse(fs.readFileSync(root+'/empires-2.json','utf8'))};
for(const empire of originalEmpires){const d=empireTexts[empire.id];assert(d&&d.length===8,empire.id);['name','short','body','territories'].forEach((field,i)=>rows.push([...require('./kyrgyz-messages.json'),...require('./border-messages.json')].find(row=>row[0]===empire[field])||[empire[field],d[i*2],d[i*2+1]]));}
const {createChronographTranslator}=require('./core.js');createChronographTranslator(rows);
const originalSourceTranslator=createChronographTranslator(rows);
for(const e of empires){const old=originalEmpires.find(o=>o.id===e.id);if(!old){rows.push([e.source,e.source,e.source]);continue;}if(e.source!==old.source){const added=e.source.slice(old.source.length);rows.push([e.source,originalSourceTranslator(old.source,'en')+added,originalSourceTranslator(old.source,'ky')+added]);}}
rows.push(['Антарктида','Antarctica','Антарктида'],['Географический ориентир.','Geographic reference.','Географиялык багыт белгиси.']);
const islamRouteData=require('../world/islam-routes.cjs');
let html=require('../late/prepare.cjs')(source).replaceAll('CHRONOGRAPH 1.0 RC3.8','CHRONOGRAPH 1.41.0');
// Keep legacy regional controls synchronized with the optional history topic.
const kyrgyzPanelPattern=/function renderKyrgyzHistory\(y\)\{[\s\S]*?\n\}/;
assert(kyrgyzPanelPattern.test(html),'Missing Kyrgyz regional panel');
html=html.replace(kyrgyzPanelPattern,()=>fs.readFileSync(root+'/../world/kyrgyz-panel.js','utf8').replaceAll('\r\n','\n').trimEnd());
html=html.replace('function renderRoute(e){','const ISLAM_ROUTE_PATHS='+JSON.stringify(Object.fromEntries(islamRouteData.records.filter(r=>r.id==="atlas-"+r.year).map(r=>[r.year,r.points])))+';\nconst ISLAM_CAMPAIGN_ROUTES='+JSON.stringify(islamRouteData.records)+';\nfunction renderRoute(e){');
// Replace the archived inter-event narration in every view that uses activeEvent.
const activeStart=html.indexOf('function activeEvent(y){');
const previousStart=html.indexOf('  const keys=Object.keys(EVENTS)',activeStart);
const activeEnd=html.indexOf('\n}',previousStart);
assert(activeStart>=0&&previousStart>activeStart&&activeEnd>previousStart);
html=html.slice(0,activeStart)+'const NARRATIVE_EDITS='+JSON.stringify(narrativeEdits)+';\nconst PERIOD_READINGS='+JSON.stringify(readings.map(([from,title,body])=>[from,title[0],body[0]]))+';\n'+html.slice(activeStart,previousStart).replace('if(EVENTS[y]) return EVENTS[y];','if(EVENTS[y]){const e=EVENTS[y];return NARRATIVE_EDITS[e.desc]?{...e,desc:NARRATIVE_EDITS[e.desc][0]}:e;}')+
 '  const [,title,desc]=PERIOD_READINGS.filter(item=>item[0]<=y).at(-1);\n  return {ah:ceToAHApprox(y),title,desc,type:"Период",place:"",coord:null,zoom:2,world:worldStateForYear(y)};'+html.slice(activeEnd);
html=html.replace("$('shiftText').innerHTML=getShiftText(y);","$('shiftText').textContent='';")
 .replace("getShiftText(y).replace(/<[^>]+>/g,'')","e.title");
html=html.replace('</style>','.shift-card:has(#shiftText:empty),#eventPlace:empty{display:none}</style>').replace('`\${e.place} · \${e.ah}`','[e.place,e.ah].filter(Boolean).join(" · ")');
html=html.replace('Все ${groups.reduce((n,g)=>n+g.items.length,0)} современников из подборки','Современники в подборке · ${groups.reduce((n,g)=>n+g.items.length,0)}');
html=html.replace(/const EMPIRES=\[[^\n]+;/,'const EMPIRES='+JSON.stringify(empires).replaceAll('<','\\u003c')+';');
html=html.slice(0,html.indexOf('const ISLAM_STARS = ['))+'const ISLAM_STARS = '+JSON.stringify(stars).replaceAll('<','\\u003c')+';\n'+html.slice(html.indexOf('const STAR_DETAILS='));
rows.push(['610–2026 · выберите год или исторический рубеж','610–2026 · choose a year or historical milestone','610–2026 · жылды же тарыхый окуяны тандаңыз']);
rows.push(['Государства и общества мира','States and societies of the world','Дүйнөнүн мамлекеттери жана коомдору'],['610–2010 · выберите год или исторический рубеж','610–2010 · choose a year or historical milestone','610–2010 · жылды же тарыхый окуяны тандаңыз']);
const oldMethod='«Хронография» синхронизирует исламскую историю с политической историей Евразии 610–2010 годов. Современные границы используются только как географический ориентир. Исторические области не следует понимать как современные юридически демаркированные границы.';
const newMethod=['«Хронограф» показывает историю мира 610–2026 годов. Современные границы служат географическими ориентирами. Исторические контуры отображают приблизительные владения, области влияния и расселения для указанного периода.','Chronograph presents world history from 610 to 2026. Modern borders serve as geographical references. Historical outlines represent approximate domains, spheres of influence and settlement for the stated period.','«Хронограф» 610–2026-жылдардагы дүйнө тарыхын көрсөтөт. Азыркы чек аралар географиялык багыт берет. Тарыхый контурлар көрсөтүлгөн мезгилдеги болжолдуу ээликтерди, таасир жана конуш аймактарын чагылдырат.'];
html=html.replace(oldMethod,newMethod[0]);rows.push(newMethod);
html=html.replaceAll('610–2010 · выберите год или исторический рубеж','610–2026 · выберите год или исторический рубеж');
// Extend the existing geographic projection to the South Pole; all layers use project().
html=html.replace('LAT_MIN=-60','LAT_MIN=-90').replace('LAT_MIN = -60','LAT_MIN = -90');
html=html.replace("if(f.properties.name==='Antarctica') return;",'');
html=html.replace('next=clamp(old*factor,.75,9)','next=clamp(old*factor,.75,2048)');
html=html.replace('scale: 1.7, tx: -946, ty: -244','scale: 1.7, tx: -946, ty: -140.45714285714286');
html=html.replace("const note=f.properties.name==='Kyrgyzstan'?","const note=f.properties.name==='Antarctica'?'Географический ориентир.':f.properties.name==='Kyrgyzstan'?");
html=html.replace('<html lang="ru">','<html lang="en">').replace(/<title>.*?<\/title>/,'<title>Chronograph — Historical Atlas</title>');
html=html.slice(0,html.indexOf('const STAR_DETAILS='))+'const STAR_DETAILS='+JSON.stringify(details).replaceAll('<','\\u003c')+';\n'+html.slice(html.indexOf('const STAR_GROUP_HELP='));
html=html.replace("$('compareWorld').textContent=(e.world||[]).map(w=>`${w[1]}: ${w[2]}`).join(' ')","$('compareWorld').innerHTML=(e.world||[]).map(w=>`<span>${w[1]}</span>: <span>${w[2]}</span>`).join(' ')");
html=html.replace("getShiftText(y).replace(/<[^>]+>/g,'')","getShiftText(y)");
html=html.replace('${frameCaption(emp,year)} Прямая власть, дань и политическое влияние показаны разными типами слоёв.','<span>${frameCaption(emp,year)}</span> <span>Прямая власть, дань и политическое влияние показаны разными типами слоёв.</span>');
html=html.replace('<div class="top-actions">','<div class="top-actions"><select id="languageSelect" aria-label="Язык сайта"><option value="en" lang="en" selected>English</option><option value="ru" lang="ru">Русский</option><option value="ky" lang="ky">Кыргызча</option></select>');
html=html.replace('</style>',`\n#languageSelect{font:inherit;color:#eadbc1;background:#252218;border:1px solid #675b40;border-radius:8px;max-width:112px;padding:6px}#languageSelect:focus-visible{outline:2px solid #dfbe79}#translationNotice{flex:none;margin:0;padding:5px 12px;font-size:10px;line-height:1.3;color:#e3c994;background:#302a1e}html[lang=en] .brand-sub,html[lang=ky] .brand-sub{font-size:9px}@media(max-width:700px){.top-actions{gap:3px}#languageSelect{max-width:87px;padding:4px;font-size:10px}.top-actions .btn{font-size:9px;padding:5px 7px}#translationNotice{font-size:9px;padding:3px 10px}}\n</style>`);
const core=fs.readFileSync(root+'/core.js','utf8').replace("if(typeof module!=='undefined')module.exports={createChronographTranslator};",'');
html=html.replace('// Init\n',core+'\nconst CHRONOGRAPH_MESSAGES='+JSON.stringify(rows).replaceAll('<','\\u003c')+';\nlet worldHistoryHook=null,worldMapBefore=null,worldMapAfter=null;\n// Init\n');
html=html.replace('function renderYear(y){','function renderYear(y){\n  if(worldMapBefore)worldMapBefore(Number(y));');
html=html.replace('  if(layerState.autoCamera && playing && e.coord)', '  if(worldHistoryHook)worldHistoryHook();\n  if(worldMapAfter)worldMapAfter();\n  if(layerState.autoCamera && playing && e.coord)');
html=html.replace("for(const node of pulseLayer.querySelectorAll('circle'))node.setAttribute","for(const node of pulseLayer.querySelectorAll('circle'))if(!node.closest('.year-event-accent'))node.setAttribute");
const ending=html.lastIndexOf('})();');assert(ending>0);
const future=require('../future/catalog.cjs');
const illustrations=require('../future/illustrations.cjs');
assert.deepEqual(Object.keys(illustrations).sort(),future.events.map(e=>e.id).sort(),'Every future card needs an explicit illustration');
const futureRuntime=fs.readFileSync(root+'/../future/runtime.js','utf8').replace('// ILLUSTRATIONS_RUNTIME',fs.readFileSync(root+'/../future/illustration-runtime.js','utf8'));
console.time('Build: historical catalogue');
const worldCatalog=require('../world/published-catalog.cjs');
console.timeEnd('Build: historical catalogue');
// Snapshot before delivery adds events or edits shared nested arrays.
if(process.env.CHRONOGRAPH_RELEASE_CACHE==='1')require('../release-catalog-cache.cjs').save(require('node:path').resolve(root,'../..'),{
 'scripts/world/catalog.cjs':require('../world/catalog.cjs'),
 'scripts/world/published-catalog.cjs':worldCatalog
});
global.gc?.();
const expansionCatalog=require('../expansion/catalog.cjs');
const expansionPublic={...expansionCatalog,sources:Object.fromEntries(Object.entries(expansionCatalog.sources).map(([id,s])=>[id,{title:s.title}]))};
const expansionRuntime=fs.readFileSync(root+'/../expansion/core.js','utf8').replace("if(typeof module!=='undefined')module.exports={expansionSnapshot,expansionSegments,expansionRoutesAt};",'')+'\nconst EXPANSION_CATALOG='+JSON.stringify(expansionPublic).replaceAll('<','\\u003c')+';\n'+fs.readFileSync(root+'/../expansion/runtime.js','utf8');
const incidentData=require('../incidents/integrate.cjs');
console.time('Build: coastal geography');
const worldData={...worldCatalog,range:{...worldCatalog.range,max:incidentData.timelineMax},displayCartography:require('../world/coastal-display.cjs')(worldCatalog),sources:Object.fromEntries(Object.entries(worldCatalog.sources).map(([id,s])=>[id,{title:s.title}]))};
console.timeEnd('Build: coastal geography');
console.time('Build: early political geography');
const legacyCartography=require('../world/cartography-legacy.cjs')(empires);
console.timeEnd('Build: early political geography');
global.gc?.();
require('../world/kyrgyz-frontiers.cjs').patch(worldData);
console.time('Build: boundary composition');
worldData.boundaryEvidence=require('../world/border-evidence.cjs')(worldData,empires,legacyCartography);
console.timeEnd('Build: boundary composition');
global.gc?.();
worldData.provinceGaps=require('../world/province-gaps.cjs')(worldData);
const worldTranslate=createChronographTranslator(rows);
const worldTextRow=text=>[text,worldTranslate(text,'en'),worldTranslate(text,'ky')];
worldData.events=[...worldData.events,...Object.entries(events).filter(([,e])=>e.coord).map(([y,e])=>({id:'atlas-'+y,from:+y,to:+y,year:+y,approx:false,region:['1171','1250'].includes(y)?'africa':'eurasia',kind:/Битва|Оборона|Поход|Экспансия/.test(e.type)?'war':/Дипломатия/.test(e.type)?'diplomacy':/Миграция/.test(e.type)?'migration':'politics',coord:e.coord,title:worldTextRow(e.title),text:worldTextRow(e.desc),sources:[],base:true}))];
Object.assign(worldData.sources,incidentData.sources);
const witnessData=require('../world/kyrgyz-witnesses.json');
require('../world/migration-review.cjs').witnesses(witnessData);
const kyrgyzStages=JSON.parse(source.match(/const KYRGYZ_STAGES=([^\n]+);/)[1]);
worldData.sources.earlySira={title:'Ibn Hishām. Al-Sīra al-nabawiyya. Ibn Isḥāq, The Life of Muhammad, trans. A. Guillaume.'};
worldData.sources.periodReadings={title:'Hugh Kennedy. The Prophet and the Age of the Caliphates. TDV İslâm Ansiklopedisi. Ebü’l-Fütûh el-Mûsevî.'};
worldData.sources.tabuk630={title:'TDV İslâm Ansiklopedisi. Tebük Gazvesi.'};
worldData.sources.pilgrimage631={title:'TDV İslâm Ansiklopedisi. Ebû Bekir.'};
worldData.sources.hudud982={title:'Ḥudūd al-ʿĀlam. The Regions of the World, trans. V. Minorsky. Section on the country of the Qirghiz.'};
worldData.sources.idrisi1154={title:'Al-Idrīsī. Nuzhat al-mushtāq fī ikhtirāq al-āfāq.'};
for(const y of [610,619,622,624,625,626,627,628,629,630,631,982,1154]){
 const event=worldData.events.find(e=>e.id==='atlas-'+y);
 event.sources=[y===631?'pilgrimage631':y===982?'hudud982':y===1154?'idrisi1154':'earlySira'];
}
worldData.events.push({id:'tabuk-expedition-630',from:630,to:630,year:630,region:'eurasia',kind:'war',approx:false,coord:[36.555,28.3838],
 title:['Поход на Табук','Expedition to Tabuk','Табук жортуулу'],text:['Осенью 630 года Пророк Мухаммад ﷺ возглавил поход из Медины к Табуку. В декабре войско вернулось в Медину.','In autumn 630 the Prophet Muhammad ﷺ led an expedition from Medina to Tabuk. The army returned to Medina in December.','630-жылдын күзүндө Мухаммад пайгамбар ﷺ Мединадан Табукка жортуулду жетектеген. Декабрда аскер Мединага кайткан.'],sources:['tabuk630']});
for(const stage of kyrgyzStages){
 const event=worldData.events.find(e=>e.id==='atlas-'+stage.year&&e.title[0]===stage.title);
 if(!event||!stage.source)continue;
 const key='kyrgyz-stage-'+stage.year;
 worldData.sources[key]={title:stage.source};event.sources=[key];
}
for(const [years,title] of require('../world/early-event-sources.cjs')){
 const key='early-reading-'+years[0];worldData.sources[key]={title};
 for(const y of years){const event=worldData.events.find(e=>e.id==='atlas-'+y);assert(event,'Missing early event '+y);event.sources.push(key);}
}
worldData.eventRegions={'late-timur-damascus':['eurasia'],'early-marjdabiq-1516':['eurasia']};
for(const note of witnessData.filter(n=>n.place&&!n.background)){
 const key='kyrgyz-witness-'+note.from;worldData.sources[key]={title:note.source};
 if(note.replacesEvent){
  assert(worldData.events.some(e=>e.id===note.replacesEvent),'Missing event to enrich: '+note.replacesEvent);
  worldData.events=worldData.events.filter(e=>e.id!==note.replacesEvent);
 }
 const existing=worldData.events.find(e=>e.id==='atlas-'+note.from&&e.sources.some(id=>id.startsWith('kyrgyz-stage-')));
 if(existing){
  existing.sources.push(key);
  if(existing.coord?.every((v,i)=>v===note.place[i]))continue;
 }
 worldData.events.push({id:note.replacesEvent||key,year:note.from,from:note.periodFrom??note.from,to:note.to,approx:(note.periodFrom??note.from)!==note.to,region:'eurasia',
  ...(note.periodLabel?{periodLabel:note.periodLabel}:{}),
  kind:note.kind||(note.from===950?'culture':'diplomacy'),coord:note.place,title:note.title,text:note.text,sources:[key],
  ...(note.route?{route:note.route}:{}),
  ...(note.routes?{routes:note.routes}:{}),
  ...(note.places?{mapPlaces:note.places}:{}),
  ...(note.mapScale?{mapScale:note.mapScale}:{}),
  ...(note.geographyNote?{geographyNote:note.geographyNote}:{})});
}
// Source review: the Talas label centres a region, not an identified battlefield.
worldData.sources.primaryTalas={title:'Сыма Гуан. Цзы чжи тун цзянь (資治通鑑), цзюань 216, Тяньбао 10 (751). Географическое сопоставление: TDV İslâm Ansiklopedisi, Talas Savaşı.'};
const talasEvent=worldData.events.find(e=>e.id==='atlas-751');
Object.assign(talasEvent,{kind:'war',regional:true,placeAccuracy:'regional',mapPlaces:[[[71.4,42.8],['Таласская долина · район Тараза и Атлаха','Talas Valley · Taraz–Atlakh area','Талас өрөөнү · Тараз жана Атлах аймагы']]],geographyNote:['Район сражения; точное поле боя не установлено.','Battle region; the exact battlefield has not been established.','Салгылаш болгон аймак; так майдан аныкталган эмес.']});
talasEvent.sources.push('primaryTalas');
for(const event of worldData.events.filter(e=>e.base)){
 assert(event.sources.length&&event.sources.every(id=>worldData.sources[id]),'Missing reference for '+event.id);
 if([800,900,950,1000,1100,1200].includes(event.year)||/(?:^|[\s·])(?:около|ок\.)\s*\d|традиционная точка/i.test(event.title[0]))event.approx=true;
}
const kyrgyzStudyData=require('../world/kyrgyz-study-data.cjs');
Object.assign(worldData.sources,kyrgyzStudyData.sources);
worldData.events=[...incidentData.events.filter(e=>!e.referenceOnly),...worldData.events,...kyrgyzStudyData.events,...incidentData.events.filter(e=>e.referenceOnly)];
require('../world/islam-integrate.cjs')(worldData);
require('../world/classroom-world.cjs').applyWorld(worldData);
require('../world/china-history.cjs').applyWorld(worldData);
require('../world/kyrgyz-modern.cjs').applyWorld(worldData);
require('../world/kyrgyz-border-treaties.cjs').applyWorld(worldData);
require('../world/migration-review.cjs').world(worldData);
islamRouteData.apply(worldData);
worldData.sources=Object.fromEntries(Object.entries(worldData.sources).map(([id,s])=>[id,{title:s.title}]));
html=html.replace('TIMELINE_MAX=2010;','TIMELINE_MAX=2026;').replaceAll('max="2010"','max="2026"').replace('1789,2010];','1789,2026];');
const worldRuntime=fs.readFileSync(root+'/../world/kyrgyz-theme-policy.js','utf8')+'\n'+fs.readFileSync(root+'/../world/military-core.js','utf8').replace("if(typeof module!=='undefined')module.exports=ChronographMilitary;",'')+'\n'+fs.readFileSync(root+'/../world/core.js','utf8').replace("if(typeof module!=='undefined')module.exports={createWorldHistory};",'')+'\nconst WORLD_HISTORY='+JSON.stringify(worldData).replaceAll('<','\\u003c')+';\n'+fs.readFileSync(root+'/../world/border-evidence.js','utf8')+'\n'+fs.readFileSync(root+'/../world/runtime.js','utf8').replace('// TERRITORIES_RUNTIME',fs.readFileSync(root+'/../world/territory-runtime.js','utf8'))+'\n'+fs.readFileSync(root+'/../late/runtime.js','utf8')+'\n'+fs.readFileSync(root+'/../world/map-transition.js','utf8');
const incidentCatalog=require('../incidents/catalog.cjs');
const incidentRegistry=require('../incidents/registry.json');
const incidentPublic={...incidentCatalog,sources:Object.fromEntries(Object.entries(incidentCatalog.sources).map(([id,s])=>[id,{title:s.title}]))};
const incidentRegistryPublic={...incidentRegistry,provenance:{...incidentRegistry.provenance,source:undefined}};
const incidentRuntime=fs.readFileSync(root+'/../incidents/core.js','utf8').replace("if(typeof module!=='undefined')module.exports={incidentRecords,incidentGroups,incidentStep};",'')+'\nconst INCIDENT_CATALOG='+JSON.stringify(incidentPublic).replaceAll('<','\\u003c')+';\nconst INCIDENT_REGISTRY='+JSON.stringify(incidentRegistryPublic).replaceAll('<','\\u003c')+';\n'+fs.readFileSync(root+'/../incidents/runtime.js','utf8');
html=html.slice(0,ending)+'let futureLocationHook=null,worldLocationHook=null,incidentsLocationHook=null;\n'+fs.readFileSync(root+'/runtime.js','utf8')+'\n'+worldRuntime+'\nconst FUTURE_CATALOG='+JSON.stringify(future).replaceAll('<','\\u003c')+';\nconst FUTURE_ILLUSTRATIONS='+JSON.stringify(illustrations).replaceAll('<','\\u003c')+';\n'+fs.readFileSync(root+'/../future/illustration-art.js','utf8')+'\n'+futureRuntime+'\n'+fs.readFileSync(root+'/../support/runtime.js','utf8')+'\n'+expansionRuntime+'\n'+incidentRuntime+'\nconst KYRGYZ_WITNESSES='+JSON.stringify(witnessData)+';\n'+fs.readFileSync(root+'/../world/kyrgyz-parallel.js','utf8')+'\n'+html.slice(ending);
html=html.replace('p.dataset.empire=emp.id;', 'p.dataset.empire=emp.id;p.dataset.empireType=emp.legacyContext?"context":emp.type;if(emp.legacyContext){p.setAttribute("fill-opacity","0");p.setAttribute("stroke-dasharray","4 3");}');
// SVG-level pointer capture otherwise retargets a polity click to the map.
// Reuse the existing drag/click distinction and keyboard support for all
// early territories, including Mongol dependencies, not only Kyrgyz profiles.
html=html.replace(" if(!['yeniseiKyrgyz','kyrgyzKhaganate','kyrgyzMongol'].includes(emp.id))return;",'');
// Keep the visible card on the same political history across the two legacy
// profile IDs. Reset on leaving the sequence instead of showing an old date.
html=html.replace('function renderEmpires(y){',`function renderEmpires(y){
  if(selectedEmpire==='yeniseiKyrgyz'||selectedEmpire==='kyrgyzKhaganate'){
    if(y>=610&&y<=1206)selectedEmpire=y>=840&&y<924?'kyrgyzKhaganate':'yeniseiKyrgyz';
    else{selectedEmpire=null;$('selectedCard').classList.add('hidden');$('selectionEmpty').hidden=false;}
  }`);
html=html.replace(/if\(emp.id==='kyrgyzKhaganate'&&y>=840&&y<924\)return '[^']+';/,"if(emp.id==='kyrgyzKhaganate'&&y>=840&&y<924)return frameFor(emp,y).reachTitle;")
 .replace('function kyrgyzHistoryForYear(y){return KYRGYZ_STAGES.filter(s=>s.year<=y).at(-1)||KYRGYZ_STAGES[0];}',`function kyrgyzHistoryForYear(y){
  const stage=KYRGYZ_STAGES.filter(s=>s.year<=y).at(-1)||KYRGYZ_STAGES[0];
  if(y<840||y>=924)return stage;
  const kh=EMPIRE_BY_ID.kyrgyzKhaganate,f=frameFor(kh,y);
  if(!f||stage.year>=f.year)return stage;
  return {year:f.year,title:f.reachTitle,text:f.body,source:f.source,view:kh.focus,focus:kh.id,facts:[],route:null};
 }`)
 .replace('Расцвет IX века · реконструкция</strong>','Кыргызский каганат</strong>')
 .replaceAll('Военно-политический охват · IX век</span>',require('../world/kyrgyz-chronology.cjs').legend+'</span>')
 .replace("  $('kyrgyzScope').hidden=y<840",`  if(y>=840&&y<924)$('kyrgyzScope').querySelector('strong').textContent=frameFor(EMPIRE_BY_ID.kyrgyzKhaganate,y).reachTitle;
  $('kyrgyzScope').hidden=y<840`);
html=html.replace("dep.addEventListener('click',()=>selectEmpire('mongolRealm'));","bindKyrgyzPointer(dep,emp);dep.addEventListener('click',()=>selectEmpire('mongolRealm'));");
// 'fuzzy' describes the precision of a political outline. It must not turn
// the Buyid emirates or the Holy Roman Empire into a population category.
html=html.replace("'fuzzy':'Область расселения / влияния'","'fuzzy':'Политическое образование'");
html=html.replace('function empireStatesForYear(y){return EMPIRES.flatMap',fs.readFileSync(root+'/../world/legacy-presentation.js','utf8')+'\nfunction empireStatesForYear(y){return EMPIRES.filter(e=>legacyStateVisible(e.id,y)).flatMap');
html=html.replace('function morphPolys', 'const LEGACY_CARTOGRAPHY='+JSON.stringify(legacyCartography)+';\nfunction empireCartographicPolys(id,y,fallback){const f=LEGACY_CARTOGRAPHY.frames[id]?.filter(f=>f[0]<=y).at(-1);return f?LEGACY_CARTOGRAPHY.shapes[f[1]]:fallback;}\nfunction morphPolys');
html=html.replace("p.setAttribute('d',polygonPath(f.polys))", "p.setAttribute('d',polygonPath(empireCartographicPolys(emp.id,y,f.polys)));clipPoliticalPath(p,emp.id,y)");
html=html.replaceAll("polygonPath(emp.dependentPolys)","polygonPath(empireCartographicPolys(emp.id==='mongolRealm'?'mongolDependencies':emp.id+'Dependencies',y,emp.dependentPolys))");
html=html.replaceAll("polygonPath(emp.corePolys)","polygonPath(empireCartographicPolys(emp.id+'Core',y,emp.corePolys))");
// Modern borders are a requested reference overlay; the land remains visible
// when the reference is off, so today's states cannot divide historical empires.
html=html.replace("countryLayer.classList.toggle('hidden-layer',!layerState.countries)","countryLayer.classList.toggle('modern-reference',layerState.countries)");
html=html.replace('</style>',fs.readFileSync(root+'/../world/style.css','utf8')+'\n</style>');
html=html.replace('</style>',fs.readFileSync(root+'/../world/kyrgyz-style.css','utf8')+'\n</style>');
html=html.replace('</style>',fs.readFileSync(root+'/../expansion/style.css','utf8')+'\n</style>');
html=html.replace('</style>','\n.late-world-item{display:block;width:100%;color:inherit;text-align:left;font:inherit;background:transparent;cursor:pointer}.late-world-item:focus-visible{outline:2px solid #ddbc78;outline-offset:2px}.late-region h4{margin:14px 0 4px;color:#d9bd82;font:12px Georgia,serif}\n</style>');
html=html.replace('if(layerState.autoCamera && playing && e.coord)',"if(layerState.autoCamera && playing && e.coord && (!document.body.classList.contains('world-comparison') || worldState.region==='eurasia'))");
html=html.replace('</style>',fs.readFileSync(root+'/../future/style.css','utf8')+'\n'+fs.readFileSync(root+'/../future/illustration-style.css','utf8')+'\n'+fs.readFileSync(root+'/../support/style.css','utf8')+'\n</style>');
html=html.replace('</style>',fs.readFileSync(root+'/../incidents/style.css','utf8')+'\n</style>');
html=html.replace('function animateCamera(target, duration=700){','let cameraAnimationVersion=0;\nfunction animateCamera(target, duration=700){\n  const cameraVersion=++cameraAnimationVersion;');
html=html.replace('function frame(now){','function frame(now){\n    if(cameraVersion!==cameraAnimationVersion)return;');
html=html.replace("if(e.defaultPrevented || $('modal').classList.contains('show') || e.target.closest('input,button,a,summary", "if(document.body.classList.contains('future-mode') || e.defaultPrevented || $('modal').classList.contains('show') || e.target.closest('input,select,button,a,summary");
for(const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script[1]);
assert(html.includes('const CHRONOGRAPH_MESSAGES='));assert(!/<a(?=\s|>)|\bhref=|window\.open\(/.test(html.replace(/<link rel="icon"[^>]*>/g,'').replace(/<a class="contact-email" href="mailto:lfc@legacyfidelity\.com\?subject=Chronograph">lfc@legacyfidelity\.com<\/a>/g,'')));
html=html.replace('</head>','<meta name="chronograph-version" content="1.41.0">\n</head>');
const parallelStyle='#kyrgyzParallel{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 6px;background:transparent;border:0;color:#dfcca3;cursor:pointer;text-align:left;font:inherit;font-size:12px}#kyrgyzParallel:hover,#kyrgyzParallel:focus-visible{color:#fff;text-decoration:underline}.future-mode #kyrgyzParallel{display:none}.modal-box select{max-width:100%}.kyrgyz-period-nav{display:flex;gap:.5rem;flex-wrap:wrap;margin:.5rem 0}';
html=html.replace('</style>',parallelStyle+'</style>');
html=require('../ancient/integrate.cjs')(html);
const ancientStart=html.indexOf('const ANCIENT_PREVIEW=')+'const ANCIENT_PREVIEW='.length;
const ancientForStudy=JSON.parse(html.slice(ancientStart,html.indexOf(';\n',ancientStart)));
const kyrgyzStudy=require('../world/kyrgyz-study-catalog.cjs')(worldData,witnessData,kyrgyzStages,ancientForStudy,worldTextRow);
const studyRuntime=fs.readFileSync(root+'/../world/kyrgyz-study-core.js','utf8').replace("if(typeof module!=='undefined')module.exports={createKyrgyzStudy};",'')+'\nconst KYRGYZ_STUDY='+JSON.stringify(kyrgyzStudy).replaceAll('<','\\u003c')+';\n'+fs.readFileSync(root+'/../world/kyrgyz-study-runtime.js','utf8')+'\n'+fs.readFileSync(root+'/../world/kyrgyz-geography-runtime.js','utf8');
const kyrgyzFrontiers=require('../world/kyrgyz-frontiers.cjs');
const kyrgyzTerritories=require('../world/kyrgyz-territories.cjs')(worldData,empires,kyrgyzFrontiers,ancientForStudy,kyrgyzStudy,worldTextRow);
const territoryRuntime=fs.readFileSync(root+'/../world/kyrgyz-territories-core.js','utf8').replace("if(typeof module!=='undefined')module.exports={createKyrgyzTerritories};",'')+'\nconst KYRGYZ_TERRITORIES='+JSON.stringify(kyrgyzTerritories).replaceAll('<','\\u003c')+';\n'+fs.readFileSync(root+'/../world/kyrgyz-territories-runtime.js','utf8');
const frontierRuntime='const KYRGYZ_FRONTIERS='+JSON.stringify({version:kyrgyzFrontiers.version,sources:kyrgyzFrontiers.sources,records:kyrgyzFrontiers.records}).replaceAll('<','\\u003c')+';\n'+fs.readFileSync(root+'/../world/kyrgyz-frontiers-runtime.js','utf8');
const studyEnd=html.lastIndexOf('})();');html=html.slice(0,studyEnd)+'\n'+studyRuntime+'\n'+fs.readFileSync(root+'/../world/kyrgyz-movement-runtime.js','utf8')+'\n'+frontierRuntime+'\n'+territoryRuntime+'\n'+html.slice(studyEnd);
const classroomRuntime=fs.readFileSync(root+'/../world/classroom-core.js','utf8').replace("if(typeof module!=='undefined')module.exports=ChronographClassroom;",'')+'\n'+fs.readFileSync(root+'/../world/classroom-runtime.js','utf8');
const classroomEnd=html.lastIndexOf('})();');html=html.slice(0,classroomEnd)+'\n'+classroomRuntime+'\n'+html.slice(classroomEnd);
const chinaHistory=require('../world/china-history.cjs').trail(worldData,ancientForStudy);
const chinaEnd=html.lastIndexOf('})();');html=html.slice(0,chinaEnd)+'\nconst CHINA_HISTORY='+JSON.stringify(chinaHistory).replaceAll('<','\\u003c')+';\n'+fs.readFileSync(root+'/../world/china-history-runtime.js','utf8')+'\n'+html.slice(chinaEnd);
html=html.replace('</style>',fs.readFileSync(root+'/../world/china-history-style.css','utf8')+'\n</style>');
html=html.replace('</style>',fs.readFileSync(root+'/../world/classroom-style.css','utf8')+'\n</style>');
html=html.replace('</style>',fs.readFileSync(root+'/../world/kyrgyz-study-style.css','utf8')+'\n</style>');
html=html.replace('</style>',fs.readFileSync(root+'/../world/kyrgyz-frontiers-style.css','utf8')+'\n</style>');
html=html.replace('</style>',fs.readFileSync(root+'/../world/kyrgyz-territories-style.css','utf8')+'\n</style>');
html=require('../globe/integrate.cjs')(html);
for(const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script[1]);
fs.writeFileSync(repositoryBuild?'index.html':'outputs/chronograph_1_1.html',html);
fs.writeFileSync(root+'/compiled-messages.json',JSON.stringify(rows,null,2));
console.log(JSON.stringify({messages:rows.length,eventTitles:Object.keys(translatedEvents).length,eventDescriptions:Object.values(translatedEvents).filter(x=>x.length===4).length,bytes:Buffer.byteLength(html)}));
