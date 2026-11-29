'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const modern=require('./kyrgyz-modern.cjs'),{createKyrgyzStudy}=require('./kyrgyz-study-core.js');
const html=fs.readFileSync('index.html','utf8');
const read=name=>{const prefix='const '+name+'=',at=html.indexOf(prefix);assert(at>=0,name);const start=at+prefix.length;return JSON.parse(html.slice(start,html.indexOf(';\n',start)));};
const world=read('WORLD_HISTORY'),catalog=read('KYRGYZ_STUDY'),course=createKyrgyzStudy(catalog);
assert.equal(catalog.reviewedThrough,'2026-11-29');
const dated=course.list('modern-kyrgyzstan');
assert.equal(dated[0].id,'ky-school-independence');
assert.equal(dated.at(-1).id,'ky-modern-november-2026');
assert(dated.some(e=>e.id==='ky-school-batken-conflict'));
for(const e of modern.events){
 const record=course.record(e.replaces||e.id),published=world.events.find(x=>x.id===e.id);
 assert(record&&published,'Modern event on both common and study timelines: '+e.id);
 assert.deepEqual(published,e,'Published event matches the reviewed source record');
 assert.equal(record.eventId,published.id);
 assert.deepEqual(record.mapPlaces,published.mapPlaces);
 for(const date of [record.date,record.endDate]){assert(/^\d{4}-\d{2}-\d{2}$/.test(date));assert.equal(new Date(date).toISOString().slice(0,10),date);assert(date<=modern.reviewedThrough,'No future event presented as completed');}
 assert(e.date<=e.endDate);assert.equal(e.from,+e.date.slice(0,4));assert.equal(e.to,+e.endDate.slice(0,4));
 assert(e.sources.every(id=>world.sources[id]?.title));
 assert(e.mapPlaces.length,'Every located record has a marker');
 assert(!e.polygons&&!e.territory&&!e.route,'Political events cannot invent occupied provinces or travel routes');
 const symbol=createKyrgyzStudy.eventStyle(e.eventSymbol);assert(symbol?.path&&symbol.label.length===3);
 for(const lang of ['ru','en','ky'])assert(createKyrgyzStudy.eventDate(e,lang));
 assert(!course.activeAt(record.id,e.year-1)&&!course.activeAt(record.id,e.year+1),'No permanent clash markers');
}
const ids2010=dated.filter(e=>e.year===2010).map(e=>e.id);
assert.deepEqual(ids2010,['ky-modern-talas-2010','ky-school-april-2010','ky-modern-south-may-2010','ky-school-june-2010','ky-modern-jalal-june-2010','ky-modern-referendum-2010']);
assert.equal(course.record('ky-school-april-2010').date,'2010-04-07');
assert.equal(course.record('ky-school-april-2010').endDate,'2010-04-08');
assert.deepEqual(course.record('ky-modern-south-may-2010').mapPlaces.map(p=>p[0]),[[70.82,40.06],[72.8,40.53],[73,40.93]]);
assert.deepEqual(course.record('ky-modern-aksai-2022').mapPlaces[0][0],[70.52261,39.87736]);
assert.equal(course.record('ky-modern-aksai-2022').date,'2022-09-16');
assert.equal(course.record('ky-modern-aksai-2022').endDate,'2022-09-16');
assert.equal(course.record('ky-modern-resignation-2020').date,'2020-10-15');
assert.equal(course.record('ky-modern-students-2024').kind,'politics','Mob violence is not an interstate war');
assert.equal(course.record('ky-modern-border-2022').kind,'war');
assert.equal(course.record('ky-modern-tajik-border-2025').date,'2025-03-13');
assert.equal(course.record('ky-modern-khujand-2025').date,'2025-03-31');
assert(course.record('ky-modern-november-2026').snapshot);
assert(course.record('ky-modern-november-2026').text[0].includes('ещё не состоялось'));
const capital=course.placesAt(2010).find(p=>p.coord.join(',')==='74.603,42.875');
assert.equal(capital.lessons[0].id,'ky-school-april-2010','Capital click opens the first dated event, not a generic background');
assert.equal(createKyrgyzStudy.eventDate(course.record('ky-modern-resignation-2020'),'ky'),'2020-жылдын 15-октябры');
assert.equal(createKyrgyzStudy.eventDate(course.record('ky-modern-resignation-2020'),'en'),'15 October 2020');
const country=world.entries.find(e=>e.id==='late-kyrgyz-tianshan');
const modernAreas=world.areas.filter(a=>a.entry===country.id&&a.from>=2011);
assert.deepEqual(modernAreas.map(a=>[a.from,a.to]),[[2011,2020],[2020,2021],[2021,2024],[2024,2025],[2025,2026],[2026,2027]]);
for(const area of modernAreas){
 const sameBorder=modernAreas.find(a=>(a.from>=2024)===(area.from>=2024));
 assert.deepEqual(area.polygons,sameBorder.polygons,'Only the documented 2024 exchange changes this boundary, not constitutional change');
 assert(world.cartography.shapes[world.cartography.areas[area.id]]?.length,'Political period needs a compiled sovereign outline: '+area.id);
 assert(world.displayCartography.shapes[world.displayCartography.areas[area.id]]?.length,'Political period needs a coastal outline: '+area.id);
 assert(world.cartography.outlinePolicy.frames.some(f=>f[0]===area.id),'Political period is covered by the shared outline policy');
}
for(let y=2011;y<=2026;y++){
 const phases=country.phases.filter(p=>p.from<=y&&y<p.to),areas=modernAreas.filter(a=>a.from<=y&&y<a.to);
 assert.equal(phases.length,1);assert.equal(areas.length,1);assert.deepEqual(phases[0].text,areas[0].text);
 assert(!phases[0].historicalContext);assert(!phases[0].text.join(' ').includes('2010–2010'));
}
assert(country.phases.find(p=>p.from===2021).text[0].includes('11 апреля'));
assert(country.phases.find(p=>p.from===2026).text[0].includes('29 ноября 2026'));
// Repeated assembly must neither duplicate the modern periods nor alter shapes.
const copy=structuredClone(world),before=JSON.stringify(copy.entries);modern.applyWorld(copy);
assert.equal(JSON.stringify(copy.entries),before);
assert.equal(copy.events.length,world.events.length,'Repeated assembly is idempotent');
console.log('Modern Kyrgyzstan: dated events, actors, map locations, 2026 cutoff, chronological navigation and unchanged sovereign geometries verified.');
