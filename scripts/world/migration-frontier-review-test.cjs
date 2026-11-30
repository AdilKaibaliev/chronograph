'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),G=require('./cartography-geometry.cjs');
const html=fs.readFileSync('index.html','utf8');
const read=name=>JSON.parse(html.match(new RegExp('const '+name+'=([^\\n]+);'))[1]);
const world=read('WORLD_HISTORY'),study=read('KYRGYZ_STUDY'),legacy=read('LEGACY_CARTOGRAPHY');
const h=require('./core.js').createWorldHistory(world),course=require('./kyrgyz-study-core.js').createKyrgyzStudy(study);
const controls={Bishkek:[74.6,42.87],Naryn:[75.99,41.43],Kochkor:[75.76,42.21],Osh:[72.8,40.53],Talas:[72.24,42.52],Almaty:[76.89,43.24],Charyn:[78.9,43.55]};
let checks=0;
for(let year=1759;year<1864;year++){
 const q=h.mapAreasAt(year).find(a=>a.entry==='1789-qing');assert(q);
 for(const [name,p]of Object.entries(controls)){assert(!G.covers(q.polygons,p),'Tribute rendered as Qing administration: '+name+' '+year);checks++;}
 for(const [name,p]of Object.entries({Ili:[81.32,43.92],Kashgar:[75.99,39.47],Urumqi:[87.62,43.82],Beijing:[116.4,39.9]})){assert(G.covers(q.polygons,p),'Lost Qing administration: '+name+' '+year);checks++;}
}
// Test every available early and medieval Chinese frame at Central Asian
// settlements. Tang dependencies are a different layer from direct fill.
const ancient=require('../ancient/load-boundaries.cjs');let ancientFrames=0,legacyFrames=0;
for(const r of ancient.records.filter(r=>['shang','zhou-west','qin','han','western-jin','northern-wei','northern-zhou','sui'].includes(r.id))){
 for(const [name,p]of Object.entries(controls))assert(!r.geometry.some(poly=>G.inside(poly[0],p)&&!poly.slice(1).some(hole=>G.inside(hole,p))),r.id+' '+r.from+' '+name);ancientFrames++;
}
for(const id of ['tang','sui','northernSong','southernSong','liao','jinChina','fiveDynasties','tenKingdoms','yuan'])for(const [year,index]of legacy.frames[id]||[]){
 for(const [name,p]of Object.entries(controls))assert(!G.covers(legacy.shapes[index],p),id+' '+year+' '+name);legacyFrames++;
}
for(const a of world.areas.filter(a=>['late-ming','late-yuan'].includes(a.entry)||a.entry==='1789-qing'&&(a.from<1759||a.from>=1864)))for(const [name,p]of Object.entries(controls))assert(!G.covers(world.cartography.shapes[world.cartography.areas[a.id]],p),a.entry+' '+a.from+' '+name);
const bg=course.record('state-1789-yenisei-communities-1790');assert(bg.text[0].includes('Эмиль'));assert.deepEqual(bg.relatedLessons,['witness-1703']);assert(!bg.route&&!bg.routes,'1703 must not run throughout 1790–1815');
assert(bg.mapPlaces[0][1][0].includes('Минусинская котловина'),'The map pin must name a place, not repeat the episode title');
const returning=course.record('state-late-kyrgyz-tianshan-1917');assert.deepEqual(returning.relatedLessons,['ky-school-return-1917']);assert(returning.text[0].includes('Синьцзяна в Прииссыккулье и Нарынский край'));
for(const p of world.entries.find(e=>e.id==='1789-yenisei-communities').phases.filter(p=>p.from>=1703&&p.from<1849)){assert(p.text[0].includes('Минусинской котловины в Джунгарию'));assert(p.text[0].includes('Эмиль'));assert(p.sources.includes('kyrgyz-witness-1703'));}
for(const p of world.entries.find(e=>e.id==='1789-qing').phases.filter(p=>p.from>=1759&&p.from<1864)){assert(p.text[0].includes('не означали прямого управления'));assert(p.sources.includes('qingWesternAdministration'));}
const removal=course.record('witness-1703');assert.deepEqual(removal.route.at(-1),[83.89,46.64]);assert(!course.activeAt(removal.id,1809));assert.equal(removal.to,1703);
for(const y of [1733,1757]){const lesson=course.record('witness-'+y),event=world.events.find(e=>e.id==='kyrgyz-witness-'+y);assert.deepEqual(event.routes,lesson.routes,'Shared migration branches '+y);assert.deepEqual(event.mapPlaces,lesson.mapPlaces);assert.equal(course.routesAt(lesson,y-1).length,0);assert.equal(course.routesAt(lesson,y+1).length,0);}
const transfer1733=course.record('witness-1733');assert.deepEqual(transfer1733.routes.map(r=>r.at(-1)),[[123.92,47.35],[125.23,49.17],[127.5,49.97]]);assert.deepEqual(transfer1733.routes[1][0],transfer1733.route.at(-1));
const transfer1757=course.record('witness-1757');assert.deepEqual(transfer1757.route[0],[96.84,47.74]);assert.deepEqual(transfer1757.routes[1][0],transfer1757.routes[0].at(-1));assert(transfer1757.text[0].includes('Улиастая'));
assert(course.record('witness-1987').text.every(text=>text.includes('1987–1988')));
for(const [id,destinations]of [['witness-1508',[[86.57,42.06],[89.2,42.95]]],['witness-1757',[[119.75,49.2],[123.5,48]]],['ky-study-turkey-temporary-1982',[[43.5,38.7],[38.31,38.35]]],['witness-1987',[[43.284,39.193],[43.284,39.193]]]]){
 const e=course.record(id);assert.deepEqual(e.routes.map(r=>r.at(-1)),destinations,id);for(const route of e.routes)for(const point of [route[0],route.at(-1)])assert(e.mapPlaces.some(([p])=>p.join(',')===point.join(',')),'Unnamed endpoint '+id);
}
assert(!course.record('witness-1704').route,'A request for guides is not proof of a completed return');
assert(!course.record('witness-1327').route,'Do not turn a proposed destination into a certain itinerary');
assert(!course.record('ky-school-early-tianshan-question').route,'Do not invent a continuous early migration trail');
const dungan=course.record('ky-school-dungan-arrivals'),ili=course.record('ky-study-ili-resettlement-1881');
assert.equal(dungan.from,1877);assert.equal(dungan.to,1878);assert.deepEqual(dungan.route[1],[75.39,40.55]);assert.deepEqual(dungan.route.at(-1),[75.3,42.84]);assert.equal(ili.from,1881);assert.equal(ili.to,1884);assert(!course.activeAt(ili.id,1877));
for(const id of ['pueblo-migration','1848-event-cherokee','1848-event-muscogee','1918-event-urkun']){const e=world.events.find(e=>e.id===id);assert(e.route.length>=2&&e.mapPlaces.length>=2,id);assert(e.sources.every(id=>world.sources[id]));}
const musk=world.events.find(e=>e.id==='1848-event-muscogee');assert.equal(musk.from,1836);assert.equal(musk.to,1837);
assert.equal(world.events.find(e=>e.id==='1848-event-cherokee').to,1839);
assert.equal(world.events.find(e=>e.id==='arctic-review-relocation-1955').routes.length,3);
assert.equal(world.events.find(e=>e.id==='atlas-622').mapPlaces.length,2);
const tang=read('EMPIRES').find(e=>e.id==='tang');assert(tang.keyframes.find(f=>f.year===692).body.includes('Суяб'));assert(!tang.keyframes.find(f=>f.year===692).body.includes('Бэйтин'));assert(tang.keyframes.find(f=>f.year===719).body.includes('Карашар заменяет Суяб'));assert(tang.source.includes('Journal of the Royal Asiatic Society'));
assert.deepEqual(ili.coord,[81.32,43.92]);
const temporary=course.record('ky-study-turkey-temporary-1982');assert(course.activeAt(temporary.id,1987),'Preserve the residence period');assert.equal(course.routesAt(temporary,1982).length,2);assert.equal(course.routesAt(temporary,1987).length,0,'Do not replay an earlier relocation while residence continues');
console.log(JSON.stringify({pass:true,qingYears:105,checks,ancientFrames,legacyFrames,migrationLessons:study.lessons.filter(e=>e.kind==='migration').length}));
