'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),G=require('./cartography-geometry.cjs');
const html=fs.readFileSync('index.html','utf8'),read=name=>JSON.parse(html.match(new RegExp('const '+name+'=([^\\n]+);'))[1]);
const c=read('WORLD_HISTORY'),ancient=read('ANCIENT_PREVIEW'),route=read('CHINA_HISTORY'),legacy=read('EMPIRES'),h=require('./core.js').createWorldHistory(c);
assert.equal(route.range[1],2026);assert.equal(route.range[0],-40000);assert(route.stops.length>=90);
for(const id of ['china-tianyuan-human','china-xianrendong-pottery'])assert(ancient.records.some(r=>r.id===id&&r.approx&&r.sources.length));
for(const id of ['china-reform-1978','china-shenzhen-1980','china-wto-2001','china-belt-2013','china-wuhan-2020','china-statistics-2026'])assert(route.stops.some(r=>r.event===id));
for(const id of ['1789-qing','1789-taiwan-qing'])assert(!c.entries.find(e=>e.id===id).phases.find(p=>p.from<=2026&&2026<p.to).text[0].includes('Историческая справка за'));
assert.equal(new Set(route.stops.map(r=>r.id)).size,route.stops.length);
let controls=0;
for(const r of route.stops){
 assert(r.year!==0&&r.year>=-350000&&r.year<=2026);
 assert.equal(r.title.length,3);assert(r.title.every(t=>t.length>1));
 if(r.record)assert(ancient.records.some(a=>a.id===r.record&&a.from<=r.year&&r.year<a.to));
 if(r.entry)assert(h.mapAreasAt(r.year).some(a=>a.entry===r.entry));
 if(r.empire)assert(legacy.some(e=>e.id===r.empire&&e.from<=r.year&&r.year<=e.to));
 if(r.event)assert(c.events.some(e=>e.id===r.event&&e.year===r.year));
 controls++;
}
for(const e of c.events.filter(e=>e.topic==='china')){assert(e.sources.length&&e.sources.every(s=>c.sources[s]?.title));assert(e.coord.length===2);}
for(const id of c.chinaReview.retiredCentroidEvents)assert(!c.events.some(e=>e.id===id),'Unreviewed country-centroid event '+id);
const at=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id),has=(id,y,point)=>G.covers(at(id,y)?.polygons||[],point);
for(const y of [1723,1759,1800,1810,1842,1875,1894]){
 for(const point of [[120.54,24.07],[120.97,24.8],[121.5,25.03]]){assert(has('1789-qing',y,point),'Missing northern Qing town '+y+'/'+point);controls++;}
 assert(!has('1789-qing',y,[121.4,23.65]),'Mountain societies converted to Qing counties '+y);controls++;
}
for(const y of [1809,1810,1811]){assert.equal(has('1789-qing',y,[121.75,24.75]),y>=1810,'Yilan frontier '+y);controls++;}
for(const [y,point,want]of [[1949,[109.7,19.2],false],[1950,[109.7,19.2],true],[1912,[91.13,29.65],false],[1950,[91.13,29.65],false],[1951,[91.13,29.65],true],[2026,[121.56,25.03],false],[2026,[87.62,43.82],true],[2026,[106.91,47.92],false],[1800,[74.6,42.87],false]]){assert.equal(has('1789-qing',y,point),want,'China control '+y+'/'+point);controls++;}
// Every annual record resolves to a nonempty, dated feature. This structural
// sweep complements, rather than substitutes for, the sourced control points.
let annual=0;for(let y=1300;y<=2026;y++)for(const a of h.mapAreasAt(y).filter(a=>['late-yuan','late-ming','1789-jurchen','1789-qing','1789-taiwan-qing','cartography-tibet','1914-xinjiang'].includes(a.entry))){assert(a.from<=y&&y<a.to&&a.polygons.length);assert(a.sources.every(s=>c.sources[s]));annual++;}
assert.match(html,/id='chinaHistoryBtn'/);assert.match(html,/chronograph:china-ancient/);
console.log(JSON.stringify({pass:true,stops:route.stops.length,controls,annualChinaFrames:annual,newEvents:c.chinaReview.events.length}));
