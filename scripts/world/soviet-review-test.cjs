'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('./cartography-geometry.cjs'),F=require('./legacy-frontiers.cjs');
const html=fs.readFileSync('index.html','utf8'),c=JSON.parse(html.match(/const WORLD_HISTORY=([\s\S]*?);\n/)[1]),h=require('./core.js').createWorldHistory(c);
const a=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id),has=(id,y,p)=>G.covers(a(id,y)?.polygons||[],p);let controls=0;
function point(id,y,p,want=true){assert.equal(has(id,y,p),want,id+' '+y+' '+p);controls++;}
for(let y=1921;y<1939;y++){
 point('1789-belarus-russia',y,[27.56,53.9]);point('1815-warsaw',y,[27.56,53.9],false);
 point('1815-warsaw',y,[27.05,53.97]);point('1789-belarus-russia',y,[27.05,53.97],false);
 if(y>=1922){point('1939-ussr',y,[27.56,53.9]);point('1939-ussr',y,[27.05,53.97],false);}
 const overlap=F.I(a('1815-warsaw',y).polygons,a('1789-belarus-russia',y).polygons);assert(Math.abs(overlap.reduce((s,r)=>s+G.signed(r),0))<.00001,'Riga overlap '+y);
}
for(let y=1924;y<1946;y++){
 point('1939-uzbek',y,[69.63,40.28],y<1929);point('1939-tajik',y,[69.63,40.28],y>=1929);point('late-kyrgyz-tianshan',y,[69.63,40.28],false);
}
for(const y of [1921,1930,1946,1953,1954,1960,1990,1991,1992,2010,2011,2014,2022,2026]){
 point('1918-ukraine',y,[34.1,44.95],y>=1954);if(y>=1991)point('1991-russia',y,[34.1,44.95],false);else if(y>=1922)point('1939-ussr',y,[34.1,44.95]);
}
point('1991-moldova',1939,[28.83,47.01],false);
for(const y of [1940,1942,1944,1954,1990,1991,2026]){point('1991-moldova',y,[28.83,47.01]);assert.equal(a('1991-moldova',y).sovereign||null,y<1991?'1939-ussr':null);}
// Check the transition for every successor republic, not only the changed
// profiles. Earlier independence of the Baltic states is retained separately.
const capitals=[['1991-russia',[37.62,55.75]],['1918-ukraine',[30.52,50.45]],['1789-belarus-russia',[27.56,53.9]],['1991-moldova',[28.83,47.01]],['1918-estonia',[24.75,59.43]],['1918-latvia',[24.11,56.95]],['1918-lithuania',[25.28,54.69]],['1918-georgia',[44.8,41.72]],['1918-armenia',[44.51,40.18]],['1918-azerbaijan',[49.85,40.4]],['early-kazakh',[76.89,43.24]],['late-kyrgyz-tianshan',[74.6,42.87]],['1939-uzbek',[69.24,41.3]],['1939-tajik',[68.78,38.56]],['1939-turkmen',[58.38,37.96]]];
for(const[id,p]of capitals)for(const y of [1991,1992,2000,2010,2011,2026]){point(id,y,p);assert(!a(id,y).sovereign,'Republic still in USSR '+id+' '+y);}
for(const[id,p]of capitals.filter(r=>r[0]!=='1991-russia')){point(id,1990,p);assert.equal(a(id,1990).sovereign,'1939-ussr',id+' 1990');}
for(const y of [1919,1921,1938])for(const id of ['1918-estonia','1918-latvia','1918-lithuania'])assert(!a(id,y).sovereign,id+' premature Soviet incorporation');
for(const y of [1924,1929,1936,1940,1946,1954,1991,2026]){
 const rows=h.mapAreasAt(y).filter(a=>capitals.some(r=>r[0]===a.entry)&&a.entry!=='1991-russia');
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const overlap=F.I(rows[i].polygons,rows[j].polygons);assert(Math.abs(overlap.reduce((s,r)=>s+G.signed(r),0))<.00001,`Republic overlap ${y} ${rows[i].entry}/${rows[j].entry}`);}
}
for(const y of [1925,1946,1955,1956,1991]){point('early-kazakh',y,[69.77,41.56],y<1956);point('1939-uzbek',y,[69.77,41.56],y>=1956);}
for(const r of c.sovietReview.records){assert(c.sources[r.source]);assert(c.areas.some(a=>a.id===r.id));}
assert.equal(c.sovietReview.version,1);assert(c.events.some(e=>e.id==='soviet-review-crimea-1954'));assert(c.events.some(e=>e.id==='soviet-review-khujand-1929'));
console.log(JSON.stringify({pass:true,controls,successorRepublics:capitals.length,reviewedFrames:c.sovietReview.records.length}));
