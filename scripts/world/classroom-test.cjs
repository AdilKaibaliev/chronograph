'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),C=require('./classroom-core.js');
require('./kyrgyz-focus-regression.cjs');
assert(C.validYear(-350000));assert(C.validYear(2026));for(const n of [0,2027,-350001,NaN,Infinity,1.5,'1703'])assert(!C.validYear(n));assert.equal(C.previousYear(1),-1);
assert(C.validView({scale:2,tx:-40,ty:0}));assert(C.validView({scale:120,tx:-120000,ty:-22000}));assert(!C.validView({scale:Infinity,tx:0,ty:0}));
const box=[0,0,10,10];assert(C.segmentInBox([-5,5],[15,5],box));assert(!C.segmentInBox([-5,11],[15,11],box));assert(C.segmentInBox([0,0],[0,0],box));
assert(C.inView({coord:[50,50],routes:[[[-5,5],[15,5]]]},box,p=>p));assert(!C.inView({coord:[50,50],route:[[30,40],[40,50]]},box,p=>p));assert(C.inView({mapPlaces:[[[2,2],['x','x','x']]]},box,p=>p));
const world={events:[{id:'w',year:1703,coord:[1,1]},{id:'future',year:1800,coord:[1,1]},{id:'registry',year:1703,referenceOnly:true,coord:[1,1]}]},ancient={records:[{id:'bce',from:-2,to:1,coord:[1,1]}]},study={lessons:[{id:'k',year:1703,from:1703,to:1703,eventId:'w',coord:[1,1]}]};
assert.deepEqual(C.candidates(world,ancient,study,1703).map(e=>e.id),['k']);assert.deepEqual(C.candidates(world,ancient,study,-1).map(e=>e.id),['bce']);assert.equal(C.candidates(world,ancient,study,1).length,0);assert.equal(C.candidates(world,ancient,study,1780,25)[0].id,'future');
const catalog={chapters:[{id:'lesson',guided:true,lessons:['a','b']}]};
const crossing={events:[-27,-26,-25,25,26,27].map(year=>({id:String(year),year}))};
assert.deepEqual(new Set(C.candidates(crossing,{records:[]},{lessons:[]},-1,25).map(e=>e.year)),new Set([-26,-25,25]),'BCE window must skip the nonexistent year zero');
assert.deepEqual(new Set(C.candidates(crossing,{records:[]},{lessons:[]},1,25).map(e=>e.year)),new Set([-25,25,26]));
// A branching journey must not be flattened into one invented itinerary.
const mapPlace=(x,y,name)=>[[x,y],[name,name,name]],branches={routes:[[[0,0],[1,1],[2,2]],[[0,0],[3,3]]],mapPlaces:[mapPlace(3,3,'D'),mapPlace(0,0,'A'),mapPlace(2,2,'C'),mapPlace(9,9,'reference')]};
const stops=C.routeStops(branches);assert.deepEqual(stops.groups.map(g=>g.map(s=>s.label[0])),[['A','C'],['A','D']]);assert.deepEqual(stops.places.map(p=>p.label[0]),['reference']);assert.deepEqual(stops.groups[0].map(s=>s.role),['departure','destination']);
const unnamed=C.routeStops({route:[[0,0],[1,1]],mapPlaces:[]});assert.equal(unnamed.groups[0][0].label,null);assert.equal(unnamed.groups[0][1].role,'destination');
assert.deepEqual(C.routeStops({mapPlaces:[mapPlace(9,9,'battle')]}).groups,[],'A battlefield is not a migration route');
const parallelWorld={sources:{s:{title:'Book'}},events:[
 {id:'k',year:1703,coord:[1,1],region:'eurasia',sources:['s']},
 {id:'no-source',year:1703,coord:[1,1],region:'africa',sources:['missing']},
 {id:'old',year:1702,coord:[1,1],region:'africa',sources:['s']},
 ...['eurasia','eurasia','africa','north'].map((region,i)=>({id:'p'+i,year:1703,coord:[i,1],region,sources:['s']}))]};
assert.deepEqual(C.parallel(parallelWorld,{lessons:[{id:'k'}]},1703).map(e=>e.id),['p0','p2','p3']);
assert.equal(C.parallel(parallelWorld,{lessons:[]},1704).length,0);
const context=[{id:'period-context',from:1700,to:1710,contextTo:1709,contextType:'period',coord:[2,3],region:'africa',sources:['Period source']}];
assert.equal(C.parallel(parallelWorld,{lessons:[]},1704,3,context)[0].sourceTitles[0],'Period source');
assert.equal(C.parallel(parallelWorld,{lessons:[]},1710,3,context).length,0,'Do not keep an expired historical period');
const progress=C.progress({activeLesson:'lesson',lessons:{lesson:{step:99,completed:['a','a','evil'],answers:{a:'x'.repeat(8000),evil:'ignore'}}}},catalog);assert.equal(progress.activeLesson,'lesson');assert.deepEqual(progress.lessons.lesson.completed,['a']);assert.equal(progress.lessons.lesson.step,1);assert.equal(progress.lessons.lesson.answers.a.length,6000);assert(!('evil'in progress.lessons.lesson.answers));
assert.deepEqual(C.changed({a:'1',b:'2'},{a:'1',b:'3',c:'4'}),['b','c']);assert.notEqual(C.fingerprint('shape1'),C.fingerprint('shape2'));
const html=fs.readFileSync('index.html','utf8'),read=name=>JSON.parse(html.match(new RegExp('const '+name+'=([^\\n]+);'))[1]);
const actual=read('KYRGYZ_STUDY'),w=read('WORLD_HISTORY'),a=read('ANCIENT_PREVIEW'),chapters=actual.chapters.filter(c=>c.guided||c.id==='migration-atlas');assert(chapters.length>=5);
const newer=id=>actual.lessons.find(e=>e.id===id);
assert.equal(newer('ky-study-ormon-ili-1852').date,'1852-04-04');assert(!newer('ky-study-ormon-ili-1852').route,'Do not invent Ormon’s departure camp');
assert.equal(newer('ky-study-uzun-agach-1860').date,'1860-11-02');assert.equal(newer('ky-study-uzun-agach-1860').route.length,5);assert(newer('ky-study-uzun-agach-1860').geographyNote[0].includes('Канаат-шаха'));
assert.equal(newer('ky-study-tailak-qing-1825').from,1825);assert(!newer('ky-study-tailak-qing-1825').date,'No invented Gregorian day from the lunar month');
const turkestan=newer('ky-study-turkestan-before1517');assert.equal(turkestan.from,1514);assert.equal(turkestan.to,1517);assert(turkestan.approx);assert(!turkestan.date&&!turkestan.route,'No precise date or army itinerary for the Turkestan battle');
assert(turkestan.text[0].includes('Абдаллах'));assert(!turkestan.text[0].includes('Убайдулл'));
assert.deepEqual(newer('witness-1522').route,[[75.99,39.47],[75.76,42.21]]);assert.deepEqual(w.events.find(e=>e.id==='kyrgyz-witness-1522').route,newer('witness-1522').route);
assert(!newer('ky-study-khoton-arrival-1746').route,'Do not invent a precise location for Shorobe');
const charysh=newer('ky-study-khoton-charysh-1747');assert.deepEqual(charysh.route.at(-1),[83.2,52]);assert.equal(charysh.year,1747);assert(charysh.regional);
const exile=newer('ky-study-isabekov-exile-1929');assert.deepEqual(exile.route,[[77.2,42.4],[55.1,51.77]]);assert.equal(exile.from,1929);assert.equal(exile.to,1929);
const courseModel=require('./kyrgyz-study-core.js').createKyrgyzStudy(actual),captivity=newer('ky-school-muhammad-captivity');assert(courseModel.routesAt(captivity,1517).length===1);assert.equal(courseModel.routesAt(captivity,1518).length,0,'Do not replay the captive’s transfer throughout imprisonment');
const contextFor=y=>require('./kyrgyz-study-core.js').createKyrgyzStudy.contextCandidates(w,a,y,{localEventIds:actual.lessons.flatMap(e=>[e.id,e.eventId]).filter(Boolean)});
for(const chapter of chapters)for(const id of chapter.lessons){const episode=newer(id),parallel=C.parallel(w,actual,episode.year,3,contextFor(episode.year));assert(parallel.length,'Missing parallel world context '+id);assert(parallel.every(e=>e.sourceTitles.length&&(e.from??e.year)<=episode.year&&episode.year<=e.contextTo),'Unsourced or anachronistic parallel context '+id);}
for(const e of [turkestan,charysh,exile,newer('ky-study-khoton-arrival-1746')]){const event=w.events.find(x=>x.id===e.id);assert(event,'Episode missing from world chronology '+e.id);assert.deepEqual(event.route,e.route);}
for(const c of chapters){assert(c.lessons.length);for(const id of c.lessons)assert(actual.lessons.some(e=>e.id===id));}
for(const c of actual.chapters.filter(c=>c.guided)){
 assert.equal(c.prompts.length,c.lessons.length);assert(c.prompts.every(p=>p.length===3&&p.every(Boolean)));
 let previous=-Infinity;for(const id of c.lessons){const e=actual.lessons.find(e=>e.id===id);assert(e.year>=previous,'Learning route out of chronological order: '+c.id);previous=e.year;assert(e.sources.length);if(['lesson-eastward','lesson-conflicts'].includes(c.id))assert(e.mapPlaces.length,'Missing mapped stop '+id);for(const other of C.parallel(w,actual,e.year)){assert((other.from??other.year)<=e.year&&(other.to??other.year)>=e.year);assert(!actual.lessons.some(k=>k.id===other.id||k.eventId===other.id));}}
}
for(const y of [-201,-1,1,609,610,1293,1703,1916,1987,2026]){
 const rows=C.candidates(w,a,actual,y);assert(rows.every(e=>e.from<=y&&e.to>=y));assert.equal(new Set(rows.map(e=>e.eventId||e.id)).size,rows.length);assert(rows.every(e=>e.title?.length===3));
}
const runtime=fs.readFileSync('scripts/world/classroom-runtime.js','utf8');assert(runtime.includes('event.origin!==origin'));assert(runtime.includes('event.source!==frame.contentWindow'));assert(runtime.includes('frame?.remove()'));assert(runtime.includes('localStorage.setItem'));assert(!runtime.includes('innerHTML'));
// Evaluate the final dictionary, including later additions, to catch overwritten UI labels.
const dictionaryCode=runtime.slice(runtime.indexOf('const words='),runtime.indexOf('const t=')).trim();
const words=require('node:vm').runInNewContext(dictionaryCode+';words');
assert.deepEqual(Array.from(words.singleMap),['Одна карта','One map','Бир карта']);
assert.deepEqual(Array.from(words.stop),['Промежуточный пункт','Intermediate place','Аралык жер']);
console.log(JSON.stringify({pass:true,checks:'BCE chronology, viewport crossings, sourced records, deduplication, bounded lesson persistence, route steps, comparison geometry and same-origin bridge'}));
