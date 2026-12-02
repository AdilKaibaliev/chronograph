'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
const html=fs.readFileSync('index.html','utf8');
const data=n=>JSON.parse(html.match(new RegExp('const '+n+'=([^\\n]+);'))[1]);
const c=data('WORLD_HISTORY'),l=data('LEGACY_CARTOGRAPHY'),em=data('EMPIRES'),h=require('./core.js').createWorldHistory(c);
const ids=['mongol','chagatai','goldenHorde','ilkhanate','yuan'];
function legacy(id,y){const e=em.find(e=>e.id===id);if(e&&(y<e.from||y>e.to))return[];const f=l.frames[id]?.filter(f=>f[0]<=y).at(-1);return f?l.shapes[f[1]]:[];}
const area=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id);
const controls=[
 ['mongolRealm',1206,[106.9,47.9],true],['mongolRealm',1214,[116.4,39.9],false],['mongolRealm',1215,[116.4,39.9],true],
 ['mongolRealm',1217,[112.55,37.87],false],['jinChina',1217,[112.55,37.87],true],['mongolRealm',1218,[112.55,37.87],true],
 ['mongolRealm',1217,[75.99,39.47],false],['mongolRealm',1218,[75.99,39.47],true],
 ['mongolRealm',1219,[66.97,39.65],false],['mongolRealm',1220,[66.97,39.65],true],['mongolRealm',1220,[64.43,39.77],true],
 ['mongolRealm',1220,[59.16,42.32],false],['mongolRealm',1221,[59.16,42.32],true],
 ['mongolRealm',1221,[65,50],false],['mongolRealm',1242,[65,50],true],
 ['mongolRealm',1226,[106.27,38.47],false],['mongolRealm',1227,[106.27,38.47],true],
 ['mongolRealm',1232,[114.35,34.8],false],['mongolRealm',1233,[114.35,34.8],true],
 ['mongolRealm',1235,[43.57,40.51],false],['mongolRealm',1236,[43.57,40.51],true],
 ['mongolRealm',1235,[49.05,54.97],false],['mongolRealm',1236,[49.05,54.97],true],
 ['mongolRealm',1252,[100.2,25.6],false],['mongolRealm',1253,[100.2,25.6],true],
 ['mongolRealm',1257,[44.36,33.31],false],['mongolRealm',1258,[44.36,33.31],true],
 ['chagatai',1260,[66.9,36.76],true],['ilkhanate',1260,[66.9,36.76],false],
 ['mongolRealm',1272,[112.14,32.04],false],['mongolRealm',1273,[112.14,32.04],true],['southernSong',1273,[112.14,32.04],false],
 ['mongolRealm',1274,[118.8,32.06],false],['mongolRealm',1275,[118.8,32.06],true],
 ['mongolRealm',1275,[120.15,30.27],false],['mongolRealm',1276,[120.15,30.27],true],
 ['mongolRealm',1275,[113.27,23.13],false],['mongolRealm',1276,[113.27,23.13],true],['mongolRealm',1277,[113.27,23.13],false],['mongolRealm',1278,[113.27,23.13],true],['mongolRealm',1279,[113.27,23.13],true]
];
for(const [id,y,p,want]of controls)assert.equal(G.covers(legacy(id,y),p),want,id+' '+y+' '+p);
for(const [from,point]of [[1218,[112.55,37.87]],[1220,[64.43,39.77]],[1233,[114.35,34.8]],[1236,[43.57,40.51]],[1236,[49.05,54.97]],[1273,[112.14,32.04]]])for(let y=from;y<=1299;y++)assert(G.covers(legacy('mongolRealm',y),point),'Conquered centre disappeared '+y+' '+point);
for(let y=1220;y<=1299;y++)assert(G.covers(legacy('mongolRealm',y),[66.9,36.76]),'Balkh disappeared '+y);
for(let y=1300;y<1347;y++)assert(G.covers(area('late-chagatai',y).polygons,[66.9,36.76]),'Chaghadaid Balkh missing '+y);
const surface=m=>m.reduce((n,p)=>n+Math.abs(G.signed(p[0]))-p.slice(1).reduce((n,r)=>n+Math.abs(G.signed(r)),0),0);
const seen=new Set();let pairs=0;
function disjoint(a,b,key){if(!a.length||!b.length||seen.has(key))return;seen.add(key);pairs++;assert(surface(clip.intersection(G.multi(a),G.multi(b)))<1e-6,'Overlapping Mongol owners: '+key);}
for(let y=1206;y<=1299;y++)for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
 const a=legacy(ids[i],y),b=legacy(ids[j],y);disjoint(a,b,ids[i]+'/'+ids[j]+'/'+l.shapes.indexOf(a)+'/'+l.shapes.indexOf(b));
}
for(let y=1300;y<=1371;y++){
 const areas=h.mapAreasAt(y).filter(a=>['late-yuan','late-ilkhan','late-chagatai','late-jochi','late-ming',...c.mongolReview.added].includes(a.entry));
 for(let i=0;i<areas.length;i++)for(let j=i+1;j<areas.length;j++)disjoint(areas[i].polygons,areas[j].polygons,areas[i].id+'/'+areas[j].id);
}
for(const [id,y,p,want]of [
 ['late-yuan',1355,[118.8,32.06],true],['late-yuan',1356,[118.8,32.06],false],['mongol-review-zhu',1356,[118.8,32.06],true],
 ['late-yuan',1356,[106.55,29.56],true],['late-yuan',1357,[106.55,29.56],false],['mongol-review-xia',1357,[106.55,29.56],true],
 ['mongol-review-han',1360,[115.85,28.68],true],['mongol-review-han',1361,[115.85,28.68],false],['mongol-review-zhu',1361,[115.85,28.68],true],
 ['mongol-review-han',1363,[114.3,30.55],true],['mongol-review-zhu',1364,[114.3,30.55],true],
 ['mongol-review-zhang',1366,[120.58,31.3],true],['mongol-review-zhu',1367,[120.58,31.3],true],
 ['late-ming',1370,[106.55,29.56],false],['mongol-review-xia',1370,[106.55,29.56],true],['late-ming',1371,[106.55,29.56],true]
 ])assert.equal(Boolean(area(id,y)&&G.covers(area(id,y).polygons,p)),want,id+' '+y+' '+p);
for(const y of [1242,1258,1279,1299])for(const p of [[19,47],[139.7,35.7],[105.84,21.03],[31.24,30.04],[100,65]])assert(!G.covers(legacy('mongolRealm',y),p),'Expedition painted as annexation '+y+' '+p);
assert.deepEqual(area('late-yuan',1300).mongolUnion,legacy('mongolRealm',1299),'1299/1300 seam');
for(const y of [1300,1335,1353]){const t=area('mongol-review-tibet',y);assert(t&&t.kind==='influence'&&t.overlord==='late-yuan');assert.deepEqual(t.sovereignName,h.entry('late-yuan').name,'Dependency card needs the translated parent name');assert(t.dependencyOutline);assert(G.covers(t.polygons,[91.13,29.65]),'Lhasa dependency missing '+y);}
for(const y of [1354,1358,1368,1371,1454,1601,1719]){const t=area('mongol-review-tibet',y);assert(t&&t.kind==='cultural'&&!t.overlord,'Ended Sakya-Yuan relationship persists '+y);}
assert(!area('mongol-review-tibet',1720),'Regional continuation must end at the existing 1720 profile');
assert(area('late-yuan',1335).mongolUnion,'Surviving uluses lost grouped view in 1335');
assert(!area('late-ilkhan',1335),'Ilkhanate persisted beyond its end');
for(const id of c.mongolReview.added){const e=h.entry(id);assert(e);for(const p of e.phases){assert(p.title.every(Boolean)&&p.text.every(Boolean));assert(p.sources.every(s=>c.sources[s]));}}
for(const r of c.mongolReview.records){assert(['late-yuan','late-ming'].includes(r.entry));assert(r.from>=1300&&r.to<=1382);}
assert(html.includes('areas.some(a=>a.mongolUnion)'),'Grouped view must follow dated geometry');
console.log(JSON.stringify({pass:true,period:[1206,1371],cityControls:controls.length+16,uniqueBorderPairs:pairs,checks:'dated expansion, no ulus overlaps, Balkh continuity, 1299/1300 seam, late Yuan control, three languages, no annexation of raid destinations'}));
