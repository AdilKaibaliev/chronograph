'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),G=require('./cartography-geometry.cjs'),F=require('./legacy-frontiers.cjs');
const text=fs.readFileSync('index.html','utf8'),c=JSON.parse(text.match(/const WORLD_HISTORY=([\s\S]*?);\n/)[1]);
if(process.argv.includes('--source-fixture')){delete c.displayCartography;require('./soviet-successors.cjs')(c);}
assert.equal(c.successorReview?.version,1);const h=require('./core.js').createWorldHistory(c),a=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id),has=(id,y,p)=>G.covers(a(id,y)?.polygons||[],p);
const countries=[['1991-russia',[37.62,55.75]],['1918-ukraine',[30.52,50.45]],['1789-belarus-russia',[27.56,53.9]],['1991-moldova',[28.83,47.01]],['1918-estonia',[24.75,59.43]],['1918-latvia',[24.11,56.95]],['1918-lithuania',[25.28,54.69]],['1918-georgia',[44.8,41.72]],['1918-armenia',[44.51,40.18]],['1918-azerbaijan',[49.85,40.4]],['early-kazakh',[76.89,43.24]],['late-kyrgyz-tianshan',[74.6,42.87]],['1939-uzbek',[69.24,41.3]],['1939-tajik',[68.78,38.56]],['1939-turkmen',[58.38,37.96]]];
let controls=0,pairs=0;
for(let y=1917;y<1946;y++){
 const rows=h.mapAreasAt(y).filter(a=>countries.some(r=>r[0]===a.entry)&&a.kind==='polity'&&a.entry!=='1991-russia');
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const overlap=F.I(rows[i].polygons,rows[j].polygons);assert(Math.abs(overlap.reduce((s,r)=>s+G.signed(r),0))<.00001,`Pre-1946 republic overlap ${y} ${rows[i].entry}/${rows[j].entry}`);pairs++;}
}
for(let y=1946;y<=2026;y++){
 for(const[id,p]of countries){if(id==='1991-russia'&&y<1991)continue;assert(has(id,y,p),'Missing capital '+id+' '+y);controls++;if(y>=1991)assert(!a(id,y).sovereign,'Soviet membership after dissolution '+id+' '+y);}
 // Ordinary administrative polygons must meet rather than overlap. The
 // independently typed control overlays deliberately lie inside sovereign areas.
 const rows=h.mapAreasAt(y).filter(a=>countries.some(r=>r[0]===a.entry)&&(y>=1991||a.entry!=='1991-russia'));
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const overlap=F.I(rows[i].polygons,rows[j].polygons);assert(Math.abs(overlap.reduce((s,r)=>s+G.signed(r),0))<.00001,`Republic overlap ${y} ${rows[i].entry}/${rows[j].entry}`);pairs++;}
}
const check=(id,y,p,want=true)=>{assert.equal(has(id,y,p),want,id+' '+y+' '+p);controls++;};
for(const y of [1991,2007,2008,2014,2020,2023,2026]){check('1918-georgia',y,[41.02,43]);check('1918-georgia',y,[43.97,42.23]);check('1991-russia',y,[43.97,42.23],false);check('1918-azerbaijan',y,[46.75,39.82]);check('1918-armenia',y,[46.75,39.82],false);check('1991-moldova',y,[29.64,46.84]);}
check('successor-control-abkhazia',2007,[41.02,43],false);check('successor-control-abkhazia',2008,[41.02,43]);check('successor-control-south-ossetia',2008,[43.97,42.23]);check('successor-control-south-ossetia',2008,[44.11,41.99],false);
check('successor-control-crimea',2013,[34.1,44.95],false);check('successor-control-crimea',2014,[34.1,44.95]);check('1918-ukraine',2026,[34.1,44.95]);check('1991-russia',2026,[34.1,44.95],false);
check('successor-control-donbas',2014,[37.8,48],false);check('successor-control-donbas',2015,[37.8,48]);check('successor-control-donbas',2022,[37.8,48],false);
check('successor-control-karabakh-1994',2019,[46.75,39.76]);check('successor-control-karabakh-1994',2020,[46.75,39.76],false);
for(const y of [2020,2021,2022]){check('successor-control-karabakh-2020',y,[46.75,39.82]);check('successor-control-karabakh-2020',y,[46.75,39.76],false);check('successor-control-karabakh-2020',y,[46.9,39.52],false);check('successor-control-karabakh-2020',y,[47,39.8]);}
check('successor-control-karabakh-2020',2023,[46.75,39.82],false);
check('1918-lithuania',1939,[26,55]);check('1789-belarus-russia',1939,[26,55],false);check('1939-ussr',1939,[26,55],false);
for(const id of c.successorControl.entries)for(const raw of c.areas.filter(a=>a.entry===id)){
 const area=a(id,raw.from),parent=a(area.recognisedSovereign,raw.from);assert(parent&&!area.sovereign&&!area.overlord);assert.equal(area.cartographicOverlay,'control');assert(area.statusLabel.every(s=>s.length));
 const outside=G.difference(area.polygons,parent.polygons);assert(Math.abs(outside.reduce((s,r)=>s+G.signed(r),0))<.00001,'Control outside legal parent '+id);for(const r of area.polygons)for(const p of r)assert(p.every(Number.isFinite));
}
for(const id of c.successorReview.eventIds){const e=c.events.find(e=>e.id===id);assert(e&&e.title.length===3&&e.text.length===3);assert(e.sources.every(id=>c.sources[id]));assert(e.coord.length===2&&e.coord.every(Number.isFinite));assert(require('./military-core.js').style(e));}
assert.deepEqual(c.events.find(e=>e.id==='successor-armenia-peace').coord,[-77.04,38.9]);
assert.equal(h.record('2010-event-georgia-war').id,'successor-georgia-2008','Preserve previously shared event URLs');
for(const [old,id]of [['1939-event-ussr','successor-union'],['2000-event-tajik-peace','successor-tajik-peace']]){assert.equal(h.record(old).id,id);assert(!c.events.some(e=>e.id===old),'No duplicate event '+old);}
for(const id of ['1918-armenia','1918-azerbaijan','1918-georgia']){assert(h.get(id,1930).phase.title[0].includes('Закавказская'));assert(!h.get(id,1936).phase.title[0].includes('Закавказская'));assert(a(id,1930).text[0].includes('1922–1936'));}
for(const id of ['1918-armenia','1918-azerbaijan'])for(const y of [2019,2020,2023,2025,2026])assert(!h.get(id,y).phase.historicalContext);
const renderer=fs.readFileSync('scripts/world/territory-runtime.js','utf8');assert(renderer.includes("a.controlStatus==='effective'"));assert(renderer.includes('data-recognised-sovereign'));
console.log(JSON.stringify({pass:true,republics:countries.length,annualYears:110,controls,pairChecks:pairs,newEvents:c.successorReview.eventIds.length,datedControlAreas:c.successorControl.entries.length}));
