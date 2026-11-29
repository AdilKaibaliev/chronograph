'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
const html=fs.readFileSync('index.html','utf8'),read=n=>JSON.parse(html.match(new RegExp('const '+n+'=([^\\n]+);'))[1]);
const world=read('WORLD_HISTORY'),study=read('KYRGYZ_STUDY'),territories=read('KYRGYZ_TERRITORIES'),history=require('./core.js').createWorldHistory(world),data=require('./kyrgyz-border-treaties.cjs'),geo=require('./kyrgyz-barak-geography.json');
const local=(id,y)=>history.mapAreasAt(y).find(a=>a.entry===id).polygons;
const kg='late-kyrgyz-tianshan',uz='1939-uzbek',area=r=>r.reduce((s,r)=>s+G.signed(r),0),intersection=(a,b)=>clip.intersection(G.multi(a),G.multi(b)).flat();
const points={barak:[72.766,40.67],received:[72.7835,40.653],uzbekContext:[72.766,40.69]};
for(const y of [1991,1999,2008,2011,2020,2021,2023,2024,2025,2026]){
 const kyrgyz=local(kg,y),uzbek=local(uz,y);
 assert.equal(G.covers(kyrgyz,points.barak),y<2024,'Barak ownership '+y);
 assert.equal(G.covers(uzbek,points.barak),y>=2024,'Uzbek side '+y);
 assert.equal(G.covers(kyrgyz,points.received),y>=2024,'Received parcel '+y);
 assert.equal(G.covers(uzbek,points.received),y<2024,'Both sides must change '+y);
 assert(!G.covers(kyrgyz,points.uzbekContext),'The exclave must not connect through Uzbek land '+y);
 assert(G.covers(uzbek,points.uzbekContext));
 const r=territories.records.find(r=>r.origin===kg&&r.from<=y&&y<r.to);
 assert.equal(G.covers(territories.shapes[r.shape],points.barak),y<2024,'Interactive territory must match the world fill');
 assert(Math.abs(area(intersection(kyrgyz,uzbek)))<1e-7,'No overlapping national fills '+y);
}
const lost=G.difference(local(kg,2023),local(kg,2024)),gained=G.difference(local(kg,2024),local(kg,2023));
assert(Math.abs(area(lost)-area(geo.ceded))<1e-7,'Only Barak is ceded in 2024');
assert(Math.abs(area(gained)-area(geo.received))<1e-7,'Only documented adjacent parcels are received');
const combinedBefore=G.merge([local(kg,2023),local(uz,2023)]),combinedAfter=G.merge([local(kg,2024),local(uz,2024)]);
assert(Math.abs(area(G.difference(combinedBefore,combinedAfter)))<1e-7);assert(Math.abs(area(G.difference(combinedAfter,combinedBefore)))<1e-7);
const km=r=>area(r)*12364*Math.cos(40.67*Math.PI/180);
assert(Math.abs(km(lost)-2.08)<.02&&Math.abs(km(gained)-2.08)<.02,'Geometry agrees with the independently published 208 ha');
const course=require('./kyrgyz-study-core.js').createKyrgyzStudy(study);
assert.equal(course.list('border-treaties').length,data.events.length);
const dates=course.list('border-treaties').map(e=>e.date);assert.deepEqual(dates,[...dates].sort(),'Treaty chapter follows the dates, not alphabetical event IDs');
for(const e of data.events){const r=course.record(e.id);assert(r&&world.events.some(x=>x.id===e.id));assert.equal(r.date,e.date);assert(r.sources.length);assert(r.title.length===3&&r.text.length===3);assert(!r.route);for(const b of r.borderComparison||[])assert(course.record(b.id));}
assert.equal(course.record('ky-border-karkyra-2008').date,'2008-08-05');
assert.equal(course.record('ky-border-barak-2024').endDate,'2024-04-15');
assert.equal(course.record('ky-border-tajik-ratification-2025').date,'2025-03-31');
assert(!course.record('ky-border-china-ratification-2002').text[0].includes('вступило в силу'),'Ratification is not silently substituted for entry into force');
assert(html.includes('data.borderComparison')||html.includes('e.borderComparison'));
console.log(JSON.stringify({pass:true,events:data.events.length,barakCededKm2:km(lost),barakReceivedKm2:km(gained),yearsChecked:10,coverage:world.kyrgyzBorderReview.coverage}));
