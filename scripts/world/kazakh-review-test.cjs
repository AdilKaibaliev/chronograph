'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('./cartography-geometry.cjs');
const html=fs.readFileSync('index.html','utf8'),key='const WORLD_HISTORY=',start=html.indexOf(key)+key.length;
const c=JSON.parse(html.slice(start,html.indexOf(';\n',start))),h=require('./core.js').createWorldHistory(c),id='early-kazakh';
const area=y=>h.mapAreasAt(y).find(a=>a.entry===id),phase=y=>h.get(id,y).phase;
const has=(year,point)=>G.covers(area(year).polygons,point);
let years=0;
for(let y=1465;y<=2026;y++){
 assert.equal(c.areas.filter(a=>a.entry===id&&a.from<=y&&y<a.to).length,1,'One dated Kazakh area '+y);
 const a=area(y);assert(a?.polygons.length,'Empty area '+y);G.multi(a.polygons);
 assert(phase(y).sources.every(s=>c.sources[s]),'Missing bibliography '+y);
 assert(phase(y).title.every(t=>t&&t.length>3));years++;
}
assert.equal(area(1464),undefined);
assert(has(1465,[73.8,43.5]),'Founding region at Chu');
assert(!has(1465,[68.27,43.3]),'Do not backdate Syr Darya expansion');
assert(has(1515,[53,48]),'Qasym expansion to the Ural region');
assert(!has(1530,[53,48]),'Do not hold Qasym’s western maximum through the crisis');
assert(has(1600,[69.24,41.3]),'Tashkent settlement after the 1598 campaign');
assert(!has(1724,[69.24,41.3]),'Tashkent after the Dzungar invasion');
assert.notEqual(area(1731).sovereign,'1789-russian-empire','1731 oath is not universal direct administration');
for(const y of [1920,1923]){
 assert(has(y,[55.1,51.77]),'Orenburg in the autonomy '+y);
 assert(has(y,[55,50.9]),'No artificial enclave south of Orenburg '+y);
 assert(has(y,[80.25,50.41]),'Semipalatinsk included by the founding decree '+y);
 assert(has(y,[63.63,53.22]),'Kustanai included by the founding decree '+y);
 assert(!has(y,[76.89,43.24]),'Almaty remains in Turkestan before delimitation '+y);
 assert(!has(y,[65.5,44.85]),'Ak-Mechet remains in Turkestan before delimitation '+y);
}
assert(has(1924,[76.89,43.24]));assert(has(1924,[65.5,44.85]));
assert(has(1924,[55.1,51.77]));assert(!has(1925,[55.1,51.77]));
assert(has(1925,[59.6,42.46]));assert(!has(1930,[59.6,42.46]));
for(const y of [1925,1930,1935])assert(!h.mapAreasAt(y).some(a=>a.entry==='1939-uzbek'&&G.covers(a.polygons,[59.6,42.46])),'No premature Uzbek administration '+y);
assert(h.mapAreasAt(1931).some(a=>a.entry==='kazakh-review-karakalpak-rsfsr'&&G.covers(a.polygons,[59.6,42.46])));
assert.equal(h.get('kazakh-review-karakalpak-rsfsr',1931).entry.kind,'state');
assert(h.mapAreasAt(1936).some(a=>a.entry==='1939-uzbek'&&G.covers(a.polygons,[59.6,42.46])));
for(const y of [1598,1600])assert(!h.mapAreasAt(y).some(a=>['early-shaybanid','early-bukhara'].includes(a.entry)&&G.covers(a.polygons,[69.24,41.3])),'Tashkent belongs to Kazakh rulers '+y);
assert.deepEqual(h.get(id,1928).coord,[65.5,44.85]);assert.deepEqual(h.get(id,1929).coord,[76.89,43.24]);assert.deepEqual(h.get(id,1936).coord,[76.89,43.24]);
assert(G.covers(area(1465).polygons,area(1465).label),'Founding label stays in Chu region');
for(const y of [1936,1942,1946,1961,1991,2026])for(const pt of [[80.25,50.41],[76.89,43.24],[63.63,53.22],[51.92,47.12]])assert(has(y,pt),'Missing Kazakh region '+y+' '+pt);
for(const y of [1922,1936,1989])assert.equal(area(y).sovereign,'1939-ussr');
assert(!area(1991).sovereign);assert(!area(2026).sovereign);
assert.match(phase(1991).text[0],/16 декабря 1991/);
assert.match(phase(2020).title[0],/Нур-Султан/);assert.match(phase(2026).title[0],/Астана/);
const founding=c.events.find(e=>e.id==='early-kazakh-1465');assert.equal(founding.to,1466);assert(founding.approx);
for(const e of c.events.filter(e=>e.id.startsWith('kazakh-review-'))){assert(e.sources.every(s=>c.sources[s]));assert(e.coord.length===2);assert(e.text.every(t=>t.length>20));}
console.log(JSON.stringify({pass:true,years,frames:c.kazakhReview.frames.length,events:c.events.filter(e=>e.id.startsWith('kazakh-review-')).length,checks:'dated continuity, Chu origin, Qasym expansion and contraction, Tashkent, Orenburg, Syr Darya and Jetysu, Karakalpak autonomy, Soviet membership, independence, capitals, three languages'}));
