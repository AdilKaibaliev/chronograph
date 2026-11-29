'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {createKyrgyzStudy}=require('./kyrgyz-study-core.js');
const html=fs.readFileSync('index.html','utf8');
const read=name=>{const prefix='const '+name+'=',at=html.indexOf(prefix);assert(at>=0,name);const start=at+prefix.length;return JSON.parse(html.slice(start,html.indexOf(';\n',start)));};
const world=read('WORLD_HISTORY'),ancient=read('ANCIENT_PREVIEW'),catalog=read('KYRGYZ_STUDY'),course=createKyrgyzStudy(catalog);
const guided=catalog.chapters.filter(c=>c.guided);assert.equal(guided.length,3);
for(const c of guided){
 assert.equal(c.lessons.length,c.prompts.length);assert(c.minutes>=10&&c.minutes<=20);
 for(const [i,id]of c.lessons.entries()){const e=course.record(id);assert(e,id);assert(e.sources.length);assert(c.prompts[i].length===3&&c.prompts[i].every(s=>s.trim()));if(i)assert(course.record(c.lessons[i-1]).year<=e.year,'Ordered lesson '+c.id);}
}
// Include BCE and both sides of the ancient/world junction. Never borrow a
// nearby event to populate a year without an exact entry.
for(const year of [-350000,-3100,-201,609,610,840,1120,1299,1300,1840,1855,1862,1916,1917,1920,1978,1979,1982,1987,2026]){
 const items=createKyrgyzStudy.contextAt(world,ancient,year);assert(items.length<=4);
 assert.equal(new Set(items.map(e=>e.id)).size,items.length);
 for(const e of items){assert(e.sources.length,'Source '+e.id);assert(e.coord.length===2);assert(!e.kyrgyz&&!e.kyrgyzHistory);if(e.contextType==='event')assert.equal(e.year,year);else assert(e.from<=year&&year<e.to,'Wrong period '+e.id+' at '+year);}
}
const fixture={sources:{s:{title:'A verified book'}},entries:[{id:'place',region:'r',name:['place'],coord:[0,0],phases:[{from:100,to:102,title:['period'],text:['text'],sources:['s']}]}],events:[{id:'past',region:'r',year:99,coord:[0,0],sources:['s']}]};
const old={sources:{s:{title:'A verified book'}},records:[{id:'old',region:'r',from:-200,to:-100,coord:[0,0],sources:['s']}]};
assert.equal(createKyrgyzStudy.contextAt(fixture,old,-100).length,0,'Exclusive BCE endpoint');
assert.equal(createKyrgyzStudy.contextAt(fixture,old,-101)[0].id,'old');
fixture.entries[0].phases[0].from=700;fixture.entries[0].phases[0].to=702;fixture.events[0].year=699;
assert.equal(createKyrgyzStudy.contextAt(fixture,old,700)[0].id,'period-place');assert.equal(createKyrgyzStudy.contextAt(fixture,old,702).length,0,'No nearby substitution');
const context1916=createKyrgyzStudy.contextAt(world,ancient,1916);assert(new Set(context1916.map(e=>e.region)).size>=3,'Global regional diversity');assert(!context1916.some(e=>/urkun/.test(e.id)));
assert(course.record('witness-1916').sources.some(s=>s.includes('С. 46–49')),'Specific bibliography locator');
assert.equal(course.record('witness-1120').mapPlaces.length,0,'No invented meeting point for al-Marwazi');
const copy=require('../seo/content.cjs');for(const c of Object.values(copy)){assert(/350[ ,]?000/.test(c.range));assert(!c.intro.includes('610–2026'));}
console.log(JSON.stringify({pass:true,guided:guided.map(c=>[c.id,c.lessons.length]),checks:'same-year world comparison, BCE and period endpoints, regional diversity, ordered guided readings, sources and chronology'}));
