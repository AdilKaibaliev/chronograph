'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),C=require('./classroom-core.js');
assert(C.validYear(-350000));assert(C.validYear(2026));for(const n of [0,2027,-350001,NaN,Infinity,1.5,'1703'])assert(!C.validYear(n));assert.equal(C.previousYear(1),-1);
assert(C.validView({scale:2,tx:-40,ty:0}));assert(C.validView({scale:120,tx:-120000,ty:-22000}));assert(!C.validView({scale:Infinity,tx:0,ty:0}));
const box=[0,0,10,10];assert(C.segmentInBox([-5,5],[15,5],box));assert(!C.segmentInBox([-5,11],[15,11],box));assert(C.segmentInBox([0,0],[0,0],box));
assert(C.inView({coord:[50,50],routes:[[[-5,5],[15,5]]]},box,p=>p));assert(!C.inView({coord:[50,50],route:[[30,40],[40,50]]},box,p=>p));assert(C.inView({mapPlaces:[[[2,2],['x','x','x']]]},box,p=>p));
const world={events:[{id:'w',year:1703,coord:[1,1]},{id:'future',year:1800,coord:[1,1]},{id:'registry',year:1703,referenceOnly:true,coord:[1,1]}]},ancient={records:[{id:'bce',from:-2,to:1,coord:[1,1]}]},study={lessons:[{id:'k',year:1703,from:1703,to:1703,eventId:'w',coord:[1,1]}]};
assert.deepEqual(C.candidates(world,ancient,study,1703).map(e=>e.id),['k']);assert.deepEqual(C.candidates(world,ancient,study,-1).map(e=>e.id),['bce']);assert.equal(C.candidates(world,ancient,study,1).length,0);assert.equal(C.candidates(world,ancient,study,1780,25)[0].id,'future');
const catalog={chapters:[{id:'lesson',guided:true,lessons:['a','b']}]};
const progress=C.progress({activeLesson:'lesson',lessons:{lesson:{step:99,completed:['a','a','evil'],answers:{a:'x'.repeat(8000),evil:'ignore'}}}},catalog);assert.equal(progress.activeLesson,'lesson');assert.deepEqual(progress.lessons.lesson.completed,['a']);assert.equal(progress.lessons.lesson.step,1);assert.equal(progress.lessons.lesson.answers.a.length,6000);assert(!('evil'in progress.lessons.lesson.answers));
assert.deepEqual(C.changed({a:'1',b:'2'},{a:'1',b:'3',c:'4'}),['b','c']);assert.notEqual(C.fingerprint('shape1'),C.fingerprint('shape2'));
const html=fs.readFileSync('index.html','utf8'),read=name=>JSON.parse(html.match(new RegExp('const '+name+'=([^\\n]+);'))[1]);
const actual=read('KYRGYZ_STUDY'),w=read('WORLD_HISTORY'),a=read('ANCIENT_PREVIEW'),chapters=actual.chapters.filter(c=>c.guided||c.id==='migration-atlas');assert(chapters.length>=5);
for(const c of chapters){assert(c.lessons.length);for(const id of c.lessons)assert(actual.lessons.some(e=>e.id===id));}
for(const y of [-201,-1,1,609,610,1293,1703,1916,1987,2026]){
 const rows=C.candidates(w,a,actual,y);assert(rows.every(e=>e.from<=y&&e.to>=y));assert.equal(new Set(rows.map(e=>e.eventId||e.id)).size,rows.length);assert(rows.every(e=>e.title?.length===3));
}
const runtime=fs.readFileSync('scripts/world/classroom-runtime.js','utf8');assert(runtime.includes('event.origin!==origin'));assert(runtime.includes('event.source!==frame.contentWindow'));assert(runtime.includes('frame?.remove()'));assert(runtime.includes('localStorage.setItem'));assert(!runtime.includes('innerHTML'));
console.log(JSON.stringify({pass:true,checks:'BCE chronology, viewport crossings, sourced records, deduplication, bounded lesson persistence, route steps, comparison geometry and same-origin bridge'}));
