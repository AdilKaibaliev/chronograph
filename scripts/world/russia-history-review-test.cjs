'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
const html=fs.readFileSync('index.html','utf8'),c=JSON.parse(html.match(/const WORLD_HISTORY=([^\n]+);/)[1]),h=require('./core.js').createWorldHistory(c);
assert.equal(c.russiaHistoryReview?.version,1);
const at=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id),owns=(id,y,p)=>!!at(id,y)&&G.covers(at(id,y).polygons,p);
let controls=0,years=0;const seen=new Set();
const check=(id,y,p,want=true)=>{controls++;assert.equal(owns(id,y,p),want,id+' '+y+' '+p);};
const towns={tver:[35.91,56.86],pskov:[28.33,57.82],ryazan:[39.7,54.62],smolensk:[32.05,54.78],novgorod:[31.28,58.52],moscow:[37.62,55.75],vladimir:[40.4,56.13],nizhny:[44,56.33],yaroslavl:[39.88,57.63]};
function separate(a,b,y){const x=at(a,y),z=at(b,y);if(!x||!z)return;const key=x.geometryId+'|'+z.geometryId;if(seen.has(key))return;seen.add(key);const size=Math.abs(clip.intersection(G.multi(x.polygons),G.multi(z.polygons)).flat().reduce((s,r)=>s+G.signed(r),0));assert(size<1e-7,a+'/'+b+' '+y+' overlap '+size);}
for(let y=1263;y<1721;y++){
 years++;const id=y<1300?'russia-moscow-early':y<1547?'late-moscow':'early-russia';check(id,y,towns.moscow);
 for(const [name,date]of [['tver',1485],['pskov',1510],['ryazan',1521],['novgorod',1478],['vladimir',1363],['nizhny',1392],['yaroslavl',1463]])check(id,y,towns[name],y>=date&&!(name==='novgorod'&&y>=1611&&y<1617));
 check(id,y,towns.smolensk,y>=1514&&(y<1611||y>=1654));
 for(const other of ['russia-tver','russia-pskov','russia-ryazan','russia-smolensk','russia-vladimir','russia-nizhny','russia-yaroslavl','russia-rostov','late-novgorod','early-kazan'])separate(id,other,y);
}
for(let y=1132;y<1363;y++){years++;check('russia-vladimir',y,towns.vladimir);separate('russia-vladimir','russia-ryazan',y);separate('russia-vladimir','russia-tver',y);separate('russia-vladimir','russia-rostov',y);separate('russia-vladimir','russia-yaroslavl',y);}
for(const y of [1399,1403,1404,1513,1514,1568]){check('late-lithuania',y,towns.smolensk,y>=1404&&y<1514);check('russia-smolensk',y,towns.smolensk,y<1404);}
for(const y of [1569,1600,1610,1611,1618,1634,1653,1654,1666])check('early-commonwealth',y,towns.smolensk,y>=1611&&y<1654);
for(const y of [1600,1610,1611,1617,1699,1702,1703,1709,1710]){check('early-russia',y,[30.32,59.94],y<1611||y>=1703);check('early-sweden',y,[30.32,59.94],y>=1611&&y<1703);}
for(const y of [1611,1613,1616]){check('russia-novgorod-occupation',y,towns.novgorod);assert.equal(at('russia-novgorod-occupation',y).effectiveController,'early-sweden');}
for(const y of [1402,1403,1492,1493,1513,1514]){check('late-moscow',y,[34.3,55.21],y>=1493);check('late-lithuania',y,[34.3,55.21],y>=1403&&y<1493);}
for(const y of [1608,1609,1611,1612,1613,1616,1617,1618,1653,1654]){const occupied=(y>=1609&&y<1613)||y===1617;check('early-russia',y,[34.3,55.21],!occupied);check('russia-vyazma-occupation',y,[34.3,55.21],occupied);check('early-commonwealth',y,[34.3,55.21],false);}
for(let y=1617;y<1703;y++){check('early-russia',y,[29.85,58.74]);check('early-sweden',y,[29.85,58.74],false);check('early-sweden',y,[28.61,59.37]);check('early-russia',y,[28.61,59.37],false);separate('early-russia','early-sweden',y);}
check('russia-ladoga',753,[32.3,60]);assert(!at('russia-ladoga',752));
for(const y of [882,980,1054,1126,1131]){check('russia-rus',y,[30.52,50.45]);check('russia-rus',y,[131.9,43.1],false);check('russia-rus',y,[44.8,41.7],false);}
assert(!at('russia-rus',1132));check('russia-kyiv-land',1132,[30.52,50.45]);
assert.equal(at('russia-novgorod-north',1200).kind,'influence');
// Preserve well-sourced later transitions while changing the early chain.
for(const [id,y,p,want]of [
 ['1789-russian-empire',1857,[127.5,50.28],false],['1789-russian-empire',1858,[127.5,50.28],true],
 ['1789-russian-empire',1859,[131.89,43.12],false],['1789-russian-empire',1860,[131.89,43.12],true],
 // Interior of Baranof Island: the port coordinate lies on the generalised coast.
 ['1789-russian-empire',1866,[-134.95,57.05],true],['1789-russian-empire',1867,[-134.95,57.05],false],
 ['1789-russian-empire',1904,[142.74,46.96],true],['1789-russian-empire',1905,[142.74,46.96],false],
 ['1991-russia',1991,[30.52,50.45],false],['1991-russia',2026,[30.52,50.45],false]
])check(id,y,p,want);
// Union republics retain their own geometry and receive the union's colour
// through dated membership; testing only the parent ring would miss this.
for(const y of [1938,1940,1945,1990,1991,2026]){check('1918-latvia',y,[24.11,56.95]);assert.equal(at('1918-latvia',y).sovereign||null,y>=1940&&y<1991?'1939-ussr':null);}
for(let y=1721;y<=2026;y++){years++;const id=y<1918?'1789-russian-empire':y<1922?'1918-soviet-russia':y<1991?'1939-ussr':'1991-russia';check(id,y,towns.moscow);}
for(const id of c.russiaHistoryReview.added){const e=h.entry(id);assert(e&&e.phases.length);for(const p of e.phases){assert(p.from<p.to&&p.title.every(Boolean)&&p.text.every(Boolean));for(const s of p.sources)assert(c.sources[s]);}}
for(const y of [2011,2014,2022,2026]){const item=h.get('1991-russia',y);assert(item);assert(!item.phase.text.some(s=>/2008–2010|Историческая справка/.test(s)));assert(at('1991-russia',y).sources.includes('russia147Modern'));}
for(const y of [1301,1302,1303,1363,1392,1463,1474,1478,1485,1489,1493,1505,1510,1514,1521,1609,1611,1613,1617,1618,1654,2014,2022])assert(h.changes().includes(y),'Missing timeline transition '+y);
for(const source of c.russiaHistoryReview.sources){assert(c.sources[source]?.title);assert(!c.sources[source].urls);}
console.log(JSON.stringify({pass:true,years,placeChecks:controls,distinctNeighbourPairs:seen.size,scope:'Ladoga/Rus/principalities, dated Moscow growth, Smolensk control, imperial and Soviet transitions, modern chronology'}));
