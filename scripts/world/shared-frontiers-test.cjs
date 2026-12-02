'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
const html=fs.readFileSync('index.html','utf8'),c=JSON.parse(html.match(/const WORLD_HISTORY=([\s\S]*?);\n/)[1]),h=require('./core.js').createWorldHistory(c);
const at=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id),surface=m=>Math.abs(m.flat().reduce((n,r)=>n+G.signed(r),0));
let pairs=0,controls=0;const checked=new Set();
function disjoint(a,b,y){const A=at(a,y),B=at(b,y);if(!A||!B)return;const key=[A.geometryId,B.geometryId].sort().join('|');if(checked.has(key))return;checked.add(key);const area=surface(clip.intersection(G.multi(A.polygons),G.multi(B.polygons)));assert(area<.0001,`Shared frontier ${y} ${a}/${b}: ${area}`);pairs++;}
for(const [from,to,a,b]of [
 [1468,1502,'late-timurid','late-aqqoyunlu'],[1503,1506,'late-timurid','early-safavid'],[1507,1509,'early-shaybanid','early-safavid'],
 [1500,1506,'late-timurid','early-shaybanid'],[1503,1507,'early-safavid','late-aqqoyunlu'],
 [1846,1945,'1789-usa','1789-canada'],[1861,1864,'1789-usa','1914-confederacy'],[1821,1844,'1789-usa','1848-texas'],
 [1801,1945,'late-portugal','1789-spain'],[1866,1945,'late-france','1789-spain'],
 [1826,1945,'1815-norway','early-sweden'],[1826,1945,'1815-norway','1815-finland'],[1922,1945,'1815-norway','1939-ussr'],
 [1938,1945,'1815-paraguay','1815-upper-peru'],[1938,1945,'1815-paraguay','1789-rio-plata'],[1938,1945,'1815-upper-peru','1789-rio-plata'],
 [1919,1945,'1848-basotho','1914-south-africa'],[1636,1643,'late-mongol','1789-jurchen'],[1644,1690,'late-mongol','1789-qing'],
 [1876,1877,'1914-kashgar','1789-qing'],[1454,1546,'late-moscow','early-kazan'],[1547,1551,'early-russia','early-kazan'],
 [1918,1919,'1918-siberia','cartography-tuva'],[1918,1920,'1918-soviet-russia','1918-georgia']
])for(let y=from;y<=to;y++)disjoint(a,b,y);
for(const [id,y,p,want]of [
 ['early-safavid',1507,[50.88,34.64],true],['early-safavid',1507,[54.37,31.9],true],['early-safavid',1507,[59.61,36.3],false],
 ['early-shaybanid',1507,[62.2,34.35],true],['early-safavid',1510,[62.2,34.35],true],
 ['1789-usa',1862,[-77.44,37.54],false],['1914-confederacy',1862,[-77.44,37.54],true],['1789-usa',1862,[-77.04,38.91],true],
 ['1914-confederacy',1862,[-81.63,38.35],true],['1914-confederacy',1863,[-81.63,38.35],false],['1789-usa',1863,[-81.63,38.35],true],
 ['1789-usa',1867,[-150,64],true],['1789-usa',1866,[-150,64],false],['1789-canada',1920,[-56,49],false],
 ['1815-norway',1942,[10.75,59.91],true],['1815-finland',1942,[10.75,59.91],false],
 ['early-kazan',1551,[49.12,55.79],true],['early-russia',1551,[49.12,55.79],false],['early-russia',1552,[49.12,55.79],true],
 ['late-mongol',1650,[106.91,47.92],true],['late-mongol',1650,[111.65,40.82],false],
 ['1914-kashgar',1877,[79.92,37.12],true],['1914-kashgar',1877,[87.62,43.82],false],
 ['1848-basotho',1942,[27.48,-29.31],true],['1914-south-africa',1942,[27.48,-29.31],false]
]){assert.equal(Boolean(at(id,y)&&G.covers(at(id,y).polygons,p)),want,`Control ${id} ${y} ${p}`);controls++;}
// The eastern neutral zone is deliberately outside the reviewed Uqair section.
const uqair=G.union([[[39.2346,29],[43.7,29],[43.7,32.3],[39.2346,32.3]]]);
for(let y=1926;y<=1945;y++){
 const iraq=at('1939-iraq',y),saudi=at('1789-diriyah',y);
 assert(iraq&&saudi,'Uqair owners missing '+y);
 assert(surface(clip.intersection(G.multi(iraq.polygons),G.multi(saudi.polygons),G.multi(uqair)))<.0001,'Uqair western overlap '+y);
}
for(const r of c.cartography.frontierRelations){
 assert(c.sources[r.source],'Missing relationship source');
 for(let y=r.from;y<r.to;y++){const a=at(r.member,y),owner=at(r.owner,y);if(!a||!owner)continue;assert.equal(a.administrativeParent||a.overlord,r.owner,`Dated owner ${r.member} ${y}`);assert(a.from<=y&&y<a.to);assert(a.from>=r.from&&a.to<=r.to,'Relationship interval escaped');}
 assert(h.changes().includes(r.from));
}
assert.equal(at('1848-texas',1862).sovereign,'1914-confederacy');
assert.equal(at('1918-georgia',1921).relationship,'association');assert(!at('1918-georgia',1920).overlord);
assert.equal(at('late-hre',1866).cartographicOverlay,'association');assert(!at('late-hre',1867).cartographicOverlay);
assert.equal(at('1789-dzungar',1755).cartographicOverlay,'resistance');assert(!at('1789-dzungar',1754).cartographicOverlay);
for(const r of c.sharedFrontiers.frames)assert(c.sources[r.source],'Missing geometry source '+r.id);
// Splitting a long frame is allowed only to express a reviewed boundary date.
// Its narrative and original geographic record must remain independently
// recoverable; approved added source IDs do not excuse other silent changes.
const raw=require('./catalog.cjs'),byId=new Map(raw.areas.map(a=>[a.id,a]));
const approvedSources=new Set(c.sharedFrontiers.frames.map(f=>f.source));
assert.equal(c.mediterraneanReview.version,1);
approvedSources.add('maghrebDependence');
// The reviewed late-Yenisei regional outlines add archival geography citations
// only to these three continuing profiles; all original sources stay protected.
assert.deepEqual(c.areas.filter(a=>a.sources.includes('kyrgyzLateGeography')).map(a=>a.id),['late-kyrgyz-1368','late-kyrgyz-1454','late-kyrgyz-1601']);
assert(c.sources.kyrgyzLateGeography.title.includes('Бутанаев'));
approvedSources.add('kyrgyzLateGeography');
approvedSources.add('zuhab144');
approvedSources.add('ky-border-barak');approvedSources.add('ky-border-osm');
for(const id of Object.keys(require('./europe-central-review.cjs').sources))approvedSources.add(id);
for(const id of Object.keys(require('./frankish-outer-frontiers.cjs').sources))approvedSources.add(id);
for(const r of c.russiaEmpireReview?.records||[]){assert(c.sources[r.source],'Missing Russian treaty source');approvedSources.add(r.source);}
for(const r of c.tianShanReview?.records||[]){assert(['1789-kokand','1789-qing'].includes(r.entry)&&r.from>=1825&&r.to<=1867,'Unexpected Tian Shan revision');assert.equal(r.source,'kyrgyzKokandValleys');assert(c.sources[r.source]);approvedSources.add(r.source);}
// The December Kazakh review explicitly replaces the chronology and regional
// outlines, with all 562 years and documentary city controls checked by
// kazakh-review-test.cjs. Retain original ownership/color fields and date bounds.
assert.equal(c.kazakhReview.version,1);
for(const key of Object.keys(c.sources).filter(key=>key.startsWith('kazakh')))approvedSources.add(key);
for(const key of Object.keys(require('./soviet-review.cjs').sources))approvedSources.add(key);
// Keep the successor review narrowly dated. These overlays describe control
// within a recognised country; they are new records, not replacement states.
assert.equal(c.successorReview.version,1);
const successorControls={
 'successor-control-transnistria':[1992,2027,'1991-moldova','successorMoldova'],
 'successor-control-abkhazia':[2008,2027,'1918-georgia','successorGeorgia'],
 'successor-control-south-ossetia':[2008,2027,'1918-georgia','successorGeorgia'],
 'successor-control-crimea':[2014,2027,'1918-ukraine','successorUkraineWar'],
 'successor-control-donbas':[2015,2022,'1918-ukraine','successorUkraineWar'],
 'successor-control-karabakh-1994':[1994,2020,'1918-azerbaijan','successorKarabakh1994'],
 'successor-control-karabakh-2020':[2020,2023,'1918-azerbaijan','successorKarabakh2020']
};
assert.deepEqual([...c.successorControl.entries].sort(),Object.keys(successorControls).sort());
for(const [id,[from,to,parent,source]]of Object.entries(successorControls)){
 const rows=c.areas.filter(a=>a.entry===id);assert.equal(rows.length,1,'Unexpected control frames '+id);
 const a=rows[0];assert.deepEqual([a.from,a.to,a.recognisedSovereign],[from,to,parent]);
 assert.equal(a.kind,'influence');assert.equal(a.controlStatus,'effective');assert.equal(a.cartographicOverlay,'control');
 assert(!a.sovereign&&!a.overlord);assert.deepEqual(a.sources,[source,'successorGeometry']);
 for(const s of a.sources)assert(c.sources[s],'Missing control source '+s);
 assert.equal(c.entries.find(e=>e.id===id).kind,'region');
}
// Reconstruct the already-approved shared geometry independently. The 1939
// correction may remove the Lithuanian sector only; it may not change any
// other part of the USSR, BSSR or occupied eastern Poland.
const beforeVilnius=require('./shared-frontiers.cjs')(require('./frontier-review.cjs')(structuredClone(raw)));
const lithuania=c.areas.find(a=>a.entry==='1918-lithuania'&&a.from===1939&&a.to===1940);
const vilniusShape=c.cartography.shapes[c.cartography.areas[lithuania.id]];
const federationEntries=['1918-armenia','1918-azerbaijan','1918-georgia'];
// The 1.25 historical review intentionally changes these two profiles.
// Its dedicated test independently checks cities, dependency dates and shared
// geometry; every other original field and unrelated record stays protected.
for(const a of c.areas.filter(a=>a.from<2011&&!a.frontierAdded&&a.entry!=='kazakh-review-karakalpak-rsfsr')){
 if(Object.hasOwn(successorControls,a.entry))continue; // Fully checked above and by soviet-successors-test.
 const kazakh=a.entry==='early-kazakh'&&a.id.startsWith('early-kazakh-review-');
 const federation=federationEntries.includes(a.entry)&&/-federation-\d+$/.test(a.id);
 const originalId=(federation?a.id.replace(/-federation-\d+$/,''):a.id).replace(/(?:-r146-\d+)+$/,'').replace(/-china-\d+$/,'').replace(/-mongol-\d+$/,(suffix)=>['late-yuan','late-ming'].includes(a.entry)?'':suffix).replace(/(?:-soviet-\d+)+$/,'').replace(/-kazakh-review-\d+$/,'');
 const old=kazakh?raw.areas.find(r=>r.entry===a.entry&&r.from<=a.from&&a.from<r.to):byId.get(originalId==='zirid-1048'?'zirid-1014':originalId.replace(/(-\d+)(?:-tianshan-\d+)+$/,'$1').split('-edge-')[0].split('-breton-')[0].replace(/(-\d+)(?:-russia-\d+)+$/,'$1'));assert(old,'Unrecorded historical frame '+a.id);
 assert(a.from>=old.from&&a.to<=old.to,'Split extends original dates '+a.id);
 // 1.33 changes only these dated outer outlines; settlement controls and
 // annual adjacency checks live in frankish-outer-frontiers-test.cjs.
 const outerReviewed=(['late-france','late-england'].includes(a.entry)&&a.from<1532)||(a.entry==='late-hre'&&a.from<1806);
 const partitionYear=['1914-american-samoa','1914-western-samoa'].includes(a.entry)&&a.from===1899;
 const belizeName=a.entry==='1991-belize'&&a.from>=1961&&a.to<=1981;
 const reviewed=partitionYear||belizeName?['name','title','text']:a.entry==='zirid'?['color','text','points','polygons']:a.entry==='hammadid'||outerReviewed?['points','polygons']:[];
 const successorSources=[];
 // The regional 146 correction changes only these dated outlines. Its own
 // test checks annual ownership, neighbouring intersections and the 1824
 // transition independently; all unrelated fields below remain immutable.
 const regional146=(c.regionalReview146?.records||[]).filter(r=>r.representation==='areas'&&r.entry===a.entry&&r.from<=a.from&&a.to<=r.to);
 if(regional146.length){
  const windows={'early-florence':[1454,1860],'early-papal':[1454,1860],'early-johor':[1819,2027],'1848-singapore':[1819,2027],'1789-great-britain':[1819,1940]};
  const bounds=windows[a.entry];assert(bounds&&a.from>=bounds[0]&&a.to<=bounds[1],'Regional review escaped its dates '+a.id);
  const sourceEntries={review146Tuscany:['early-florence','early-papal'],review146Abruzzo:['early-papal'],review146Singapore:['early-johor','1848-singapore','1789-great-britain']};
  for(const r of regional146){assert(sourceEntries[r.source]?.includes(a.entry)&&a.sources.includes(r.source)&&c.sources[r.source],'Unregistered regional source '+a.id);successorSources.push(r.source);}
  reviewed.push('points','polygons');
  if(a.entry==='early-johor'&&a.from>=1824&&a.to<=1849)reviewed.push('name','title','text');
  if(a.entry==='early-johor'&&a.from>=1914&&a.to<=1940){assert(a.sources.includes('review146Johor'));successorSources.push('review146Johor');reviewed.push('text');}
 }
 const chinaFrame=c.chinaFrontierReview.frames.find(f=>f.id===a.id);
 if(chinaFrame){
  assert(['1789-qing','1789-taiwan-qing','japan'].includes(a.entry));
  assert.deepEqual([chinaFrame.entry,chinaFrame.from,chinaFrame.to],[a.entry,a.from,a.to]);
  assert(a.from>=1723&&a.sources.includes('chinaTaiwanFrontier'));
  const previous=c.cartography.shapes[chinaFrame.previousGeometry];assert(previous,'Missing pre-review geometry '+a.id);
  const taiwanWindow=G.union([[[119.5,21.8],[122.2,21.8],[122.2,25.7],[119.5,25.7]]]);
  const changed=clip.xor(G.multi(previous),G.multi(a.polygons));
  assert(surface(clip.difference(changed,G.multi(taiwanWindow)))<1e-7,'China revision escaped Taiwan '+a.id);
  reviewed.push('points','polygons','geometry','approx');successorSources.push('chinaTaiwanFrontier');
 }
 if(a.sources.includes('successorVilnius1939')){
  assert.deepEqual([a.from,a.to],[1939,1940],'Vilnius revision escaped its dated frame');
  assert(['1918-lithuania','1789-belarus-russia','1939-poland-east','1939-ussr'].includes(a.entry));
  successorSources.push('successorVilnius1939');assert(c.sources.successorVilnius1939);
  if(a.entry==='1918-lithuania')reviewed.push('text');
  else {
   const prior=beforeVilnius.areas.find(r=>r.entry===a.entry&&r.from<=1939&&1939<r.to);
   const shape=beforeVilnius.cartography.shapes[beforeVilnius.cartography.areas[prior.id]]||G.union(prior.polygons);
   const changed=clip.xor(G.multi(shape),G.multi(a.polygons));
   assert(surface(clip.difference(changed,G.multi(vilniusShape)))<1e-6,'Vilnius correction escaped its sector '+a.id);
   assert(surface(clip.intersection(G.multi(a.polygons),G.multi(vilniusShape)))<1e-6,'Lithuanian sector still overlaps '+a.id);
   reviewed.push('points','polygons');
  }
 }
 if(federation){
  assert([old.from,1922,1936].includes(a.from)&&[1922,1936,old.to].includes(a.to),'Unexpected federation split '+a.id);
  if(a.from===1922&&a.to===1936){
   assert(a.sources.includes('sovietFounding')&&c.sources.sovietFounding);
   successorSources.push('sovietFounding');reviewed.push('title','text');
  }
 }
 if(kazakh)reviewed.push('name','title','text','points','polygons','kind','approx','geometry','label');
 if(a.sovietReviewed){
  assert(c.sovietReview.records.some(r=>r.id===a.id&&r.entry===a.entry&&r.from===a.from&&r.to===a.to&&r.source===a.sovietReviewed),'Unregistered Soviet review '+a.id);
  assert(a.sources.includes(a.sovietReviewed));reviewed.push('points','polygons','approx');
 }
 const kazakhNeighbour=/-kazakh-review-\d+/.test(a.id)&&(['early-shaybanid','early-bukhara','1789-bukhara'].includes(a.entry)||a.entry==='1939-uzbek');
 if(kazakhNeighbour){
  assert(a.sources.includes(a.entry==='1939-uzbek'?'kazakh1930':'kazakhBregel'));
  reviewed.push('points','polygons');
 }
 if(a.borderReviewed){
  assert(['late-kyrgyz-tianshan','1939-uzbek'].includes(a.entry)&&a.from>=1991,'Unexpected border revision '+a.id);
  assert(a.sources.includes('ky-border-barak')&&a.sources.includes('ky-border-osm'));
  const exchange=require('./kyrgyz-barak-geography.json'),allowed=G.merge([exchange.historicalBoundaryContext,exchange.ceded,exchange.received]);
  const changed=clip.xor(G.multi(old.polygons),G.multi(a.polygons));
  assert(surface(clip.difference(changed,G.multi(allowed)))<1e-7,'Border revision escaped its documented sector '+a.id);
  assert.equal(a.approx,true);reviewed.push('points','polygons','approx');
 }
 // Documentary chronology revisions are restricted to these exact windows.
 // source-review-143-test independently checks annual city ownership and the
 // delivered narratives; geometry and every unrelated old field stay guarded.
 if((['late-france','late-england'].includes(a.entry)&&a.from>=1450&&a.to<=1453&&a.sources.includes('gasconRolls143'))||
    (a.entry==='1789-new-netherland'&&a.from>=1650&&a.to<=1664&&a.sources.includes('hartfordTreaty143')))reviewed.push('title','text');
 if(a.entry==='early-safavid'&&a.from>=1638&&a.to<=1722&&a.sources.includes('zuhab144'))reviewed.push('title','text');
 if(a.entry==='nanmadol'&&a.from>=1986){
  const federation=['Федеративные Штаты Микронезии','Federated States of Micronesia','Микронезия Федеративдик Штаттары'];
  assert.deepEqual(a.name,federation);assert.deepEqual(a.title,federation);
  reviewed.push('name','title');
 }
 for(const key of Object.keys(old).filter(k=>!['id','from','to','sources',...reviewed].includes(k)))assert.deepEqual(a[key],old[key],'Changed original field '+a.id+' '+key);
 for(const id of old.sources)if(!kazakh)assert(a.sources.includes(id),'Lost source '+a.id);
 for(const id of a.sources)assert(old.sources.includes(id)||approvedSources.has(id)||successorSources.includes(id)||
  (id==='qingWesternAdministration'&&((a.entry==='1789-qing'&&a.from>=1759&&a.from<1864)||(kazakh&&a.from>=1758&&a.to<=1822))),
  'Unreviewed source '+id+' in '+a.id);
}
const {legacyStateVisible}=require('./legacy-presentation.js');
for(const [id,y]of [['earlyIslam',632],['rashidun',661],['umayyad',750],['tang',907],['northernSong',1127],['nicaea',1261]]){assert(legacyStateVisible(id,y-1));assert(!legacyStateVisible(id,y));}
assert(html.includes('EMPIRES.filter(e=>legacyStateVisible(e.id,y))'),'Delivered succession filter missing');
assert(html.includes('p.dataset.empireType=emp.legacyContext?"context":emp.type'),'Early state mask metadata missing');
const runtime=fs.readFileSync('scripts/world/territory-runtime.js','utf8');assert(runtime.includes('renderWorldSupplementFills(sn,areas)'));assert(runtime.includes("'data-context-fills':'true'"));assert(runtime.includes("'data-dependent-fills':'true'"));assert(runtime.includes('worldContextFill'));assert(runtime.includes("Boolean(a.overlord)"));
console.log(JSON.stringify({pass:true,pairs,controls,reviewedFrames:c.sharedFrontiers.frames.length,relationships:c.cartography.frontierRelations.length,checks:'dated shared edges, cities, losing-side retreat, owner intervals, legacy successions, context and occupation rendering'}));
