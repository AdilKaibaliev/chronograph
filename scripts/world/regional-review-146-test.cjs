'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
const html=fs.readFileSync('index.html','utf8'),c=JSON.parse(html.match(/const WORLD_HISTORY=([^\n]+);/)[1]),h=require('./core.js').createWorldHistory(c);
assert(c.regionalReview146,'Regional review missing from built atlas');
const at=(id,y)=>h.mapAreasAt(y).filter(a=>a.entry===id),rings=(id,y)=>G.merge(at(id,y).map(a=>a.polygons));
const owns=(id,y,p)=>G.covers(rings(id,y),p);
const surface=m=>m.reduce((s,p)=>s+Math.abs(G.signed(p[0]))-p.slice(1).reduce((s,r)=>s+Math.abs(G.signed(r)),0),0);
let years=0,controls=0;
const seen=new Set();
function separate(a,b,y){const x=rings(a,y),z=rings(b,y),key=JSON.stringify([a,b,x,z]);if(!x.length||!z.length||seen.has(key))return;seen.add(key);assert(surface(clip.intersection(G.multi(x),G.multi(z)))<1e-7,a+'/'+b+' overlap '+y);}
function owner(id,y,p,want=true){controls++;assert.equal(owns(id,y,p),want,id+' '+y+' '+p);}
for(let y=1454;y<1860;y++){
 years++;separate('early-florence','early-papal',y);separate('early-naples','early-papal',y);
 for(const p of [[11.88,43.46],[11.985,43.275],[12.144,43.571]]){owner('early-florence',y,p);owner('early-papal',y,p,false);}
 for(const p of [[12.238,43.457],[12.39,43.11]]){owner('early-papal',y,p);owner('early-florence',y,p,false);}
 owner('early-naples',y,[13.95,42.39]);owner('early-papal',y,[13.95,42.39],false);
}
for(let y=1819;y<=2026;y++){
 years++;separate('early-johor','1848-singapore',y);
 owner('early-johor',y,[103.68,1.44]);owner('1848-singapore',y,[103.68,1.44],false);
 owner('early-johor',y,[103.75,1.48]);owner('1848-singapore',y,[103.75,1.48],false);
 owner('1848-singapore',y,[103.85,1.29]);owner('early-johor',y,[103.85,1.29],false);
 if(y<1940){separate('early-johor','1789-great-britain',y);owner('1789-great-britain',y,[103.68,1.44],false);owner('1789-great-britain',y,[103.85,1.29]);}
 if(y<1824){owner('early-johor',y,[103.81,1.4]);owner('1848-singapore',y,[103.81,1.4],false);}
 else{owner('1848-singapore',y,[103.81,1.4]);owner('early-johor',y,[103.81,1.4],false);}
}
owner('early-johor',1818,[103.85,1.29]);assert.equal(at('1848-singapore',1818).length,0);
const johor=h.entry('early-johor');
const phaseAt=y=>johor.phases.find(p=>p.from<=y&&y<p.to);
assert.equal(phaseAt(1823).to,1824);assert.equal(phaseAt(1824).from,1824);assert.equal(phaseAt(1824).to,1849);
assert.deepEqual(phaseAt(1824).name,['Джохор','Johor','Жохор']);
assert(phaseAt(1824).text[1].includes('1824')&&phaseAt(1824).text[1].includes('local government'));
assert(phaseAt(1824).sources.includes('review146Singapore'));
assert(phaseAt(1914).text[1].includes('General Adviser')&&phaseAt(1914).sources.includes('review146Johor'));
for(const y of [1823,1824,1848,1855,1914,1940,1963,1965,2026])assert.equal(johor.phases.filter(p=>p.from<=y&&y<p.to).length,1,'Johor phase continuity '+y);
for(const p of johor.phases.filter(p=>p.from>=1824&&p.to<=1940)){assert(p.title.every(Boolean)&&p.text.every(Boolean));assert(p.sources.every(s=>c.sources[s]));}
for(const s of c.regionalReview146.sources){assert(c.sources[s]?.title);assert(!c.sources[s].urls,'Published bibliography must remain plain titles');}
// Direct-owner relationships must still change at independence and federation.
assert.equal(at('1848-singapore',1963)[0].kind,'settlement');assert.equal(at('1848-singapore',1965)[0].kind,'polity');
console.log(JSON.stringify({pass:true,years,placeChecks:controls,distinctBorderPairs:seen.size,scope:'Tuscan towns, Abruzzo overlap, Johor/Singapore 1819–2026, island/post transition, mainland continuity'}));
