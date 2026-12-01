'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),G=require('./cartography-geometry.cjs'),F=require('./legacy-frontiers.cjs'),M=require('./military-core.js');
const html=fs.readFileSync('index.html','utf8');
function data(name){const key='const '+name+'=',a=html.indexOf(key)+key.length;assert(a>=key.length,name);return JSON.parse(html.slice(a,html.indexOf(';\n',a)));}
const c=data('WORLD_HISTORY'),l=data('LEGACY_CARTOGRAPHY'),es=data('EMPIRES');
const shape=(id,y)=>{const e=es.find(e=>e.id===id);return e&&e.from<=y&&y<=e.to?l.shapes[l.frames[id].filter(f=>f[0]<=y).at(-1)?.[1]]||[]:[];};
const controls=[
 ['earlyIslam',610,[39.83,21.42],false],['earlyIslam',621,[39.61,24.47],false],['earlyIslam',622,[39.61,24.47],true],['earlyIslam',629,[39.83,21.42],false],['earlyIslam',630,[39.83,21.42],true],
 ['earlyIslam',632,[39.61,24.47],false],['rashidun',632,[39.61,24.47],true],['rashidun',661,[36.3,33.51],false],['umayyad',661,[36.3,33.51],true],['umayyad',750,[36.3,33.51],false],['abbasid',750,[36.3,33.51],true],['fatimid',1171,[31.23,30],false],
 ['rashidun',632,[36.3,33.51],false],['rashidun',635,[36.3,33.51],true],['rashidun',636,[44.58,33.09],false],['rashidun',637,[44.58,33.09],true],['rashidun',637,[35.23,31.78],false],['rashidun',638,[35.23,31.78],true],
 ['rashidun',640,[31.23,30],false],['rashidun',641,[31.23,30],true],['rashidun',641,[29.92,31.2],false],['rashidun',642,[29.92,31.2],true],['rashidun',650,[62.18,37.66],false],['rashidun',651,[62.18,37.66],true],
 ['medievalByzantine',633,[35.23,31.78],true],['medievalByzantine',637,[35.23,31.78],true],['medievalByzantine',638,[35.23,31.78],false],['medievalByzantine',641,[29.92,31.2],true],['medievalByzantine',642,[29.92,31.2],false],['medievalByzantine',645,[29.92,31.2],true],['rashidun',645,[29.92,31.2],false],['medievalByzantine',646,[29.92,31.2],false],['rashidun',646,[29.92,31.2],true],
 ['umayyad',698,[10.32,36.85],true],['umayyad',698,[-5.8,35.76],false],['umayyad',708,[-5.8,35.76],true],['umayyad',717,[28.98,41.01],false],
 ['fatimid',969,[35.23,31.78],false],['fatimid',970,[35.23,31.78],true],['fatimid',1100,[35.23,31.78],false],
 ['ayyubid',1171,[31.23,30],true],['ayyubid',1171,[36.3,33.51],false],['ayyubid',1174,[36.3,33.51],true],['ayyubid',1186,[35.23,31.78],false],['ayyubid',1187,[35.23,31.78],true],['ayyubid',1230,[35.23,31.78],false],['ayyubid',1244,[35.23,31.78],true],
 ['jerusalemKingdom',1186,[35.23,31.78],true],['jerusalemKingdom',1187,[35.23,31.78],false],['jerusalemKingdom',1230,[35.23,31.78],true],['jerusalemKingdom',1244,[35.23,31.78],false],['jerusalemKingdom',1291,[35.08,32.93],false],['mamluk',1291,[35.08,32.93],true],
 ['zengidSyria',1171,[36.3,33.51],true],['zengidSyria',1174,[36.3,33.51],false]
];
for(const[id,y,p,want]of controls)assert.equal(G.covers(shape(id,y),p),want,`${id} ${y} ${p}`);
let disjoint=0;for(const [a,b,from,to]of [['rashidun','sasanian',633,650],['rashidun','medievalByzantine',634,660],['fatimid','jerusalemKingdom',1099,1170],['ayyubid','jerusalemKingdom',1171,1259],['mamluk','jerusalemKingdom',1250,1290]])for(let y=from;y<=to;y++){const overlap=F.I(shape(a,y),shape(b,y));assert(Math.abs(overlap.reduce((s,r)=>s+G.signed(r),0))<.00001,`${a}/${b}/${y}`);disjoint++;}
const records=c.events.filter(e=>e.islamicEra),by=new Map(c.events.map(e=>[e.id,e]));
for(const id of ['islam-heliopolis','islam-babylon','islam-alexandria'])assert.equal(by.get(id).region,'africa',id+' region');
assert.deepEqual(by.get('atlas-1258').sources,['islamBaghdad1258'],'Baghdad 1258 uses a chronicle covering that year');
assert.equal(records.filter(e=>e.inventory==='ibn-hisham-27').length,27);
assert.equal(records.filter(e=>e.personalExpedition).length,29);
assert.equal(by.get('atlas-629').personalExpedition,undefined);
assert.equal(by.get('atlas-628').militarySymbol,'agreement');assert.equal(by.get('islam-umrat-qada').militarySymbol,'pilgrimage');assert.equal(by.get('islam-taif').militarySymbol,'siege');assert.equal(by.get('tabuk-expedition-630').militarySymbol,'campaign');
for(const e of records){assert(e.sources.length&&e.sources.every(s=>c.sources[s]),e.id+' sources');for(const field of ['title','text'])assert.equal(e[field].filter(s=>typeof s==='string'&&s.length>3).length,3,e.id+' '+field);assert(M.style(e));assert(e.from<=e.year&&e.year<=e.to);assert(e.coord.every(Number.isFinite));}
const index=M.index(c.events);assert(index.get(624).some(e=>e.id==='atlas-624'));assert(index.get(628).some(e=>e.id==='islam-riqa'));assert(!index.get(627).some(e=>e.id==='islam-riqa'),'Alternative dates are not a continuous campaign');
const grouped=M.groups([by.get('atlas-627'),by.get('islam-qurayza')],p=>p);assert.equal(grouped.length,1);assert.equal(grouped[0].events.length,2);
assert.equal(M.groups([by.get('atlas-627'),by.get('islam-qurayza')],p=>p.map(x=>x*1000)).length,2,'Zoom separates nearby sites');
assert.match(es.find(e=>e.id==='ayyubid').keyframes.find(f=>f.year===1250).name,/Сирии/);
assert(html.includes('data-military-event'));assert(html.includes('world-military-group'));
console.log(JSON.stringify({pass:true,settlementControls:controls.length,datedOverlapChecks:disjoint,militaryRecords:records.length,personalExpeditions:29,ibnHishamInventory:27}));
