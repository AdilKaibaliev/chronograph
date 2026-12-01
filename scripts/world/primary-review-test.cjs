'use strict';
// Check the delivered data, including every later override, not just base rows.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../../index.html'),'utf8');
function data(name){const key='const '+name+'=',start=html.indexOf(key);assert(start>=0,name);const a=start+key.length;return JSON.parse(html.slice(a,html.indexOf(';\n',a)));}
const c=data('WORLD_HISTORY'),h=require('./core.js').createWorldHistory(c),G=require('./cartography-geometry.cjs');
const phase=(id,y)=>h.get(id,y)?.phase,area=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id);
const owner=(id,y)=>{const a=area(id,y);return a?.administrativeParent||a?.overlord||a?.sovereign||null;};
const event=id=>{const e=c.events.find(e=>e.id===id);assert(e,id);assert(e.sources.length&&e.sources.every(s=>c.sources[s]),id+' bibliography');return e;};
assert.match(phase('early-cebu',1898).name[0],/смена власти/);
assert(!/американ/.test(phase('early-cebu',1898).name[0]));
assert.equal(owner('early-cebu',1898),null,'No American ownership of Cebu in 1898');
assert.equal(owner('early-cebu',1899),'1789-usa');
assert.equal(owner('early-manila',1898),'1789-usa','Keep Manila’s distinct occupation date');
assert.match(phase('1914-cuba',1898).text[0],/частичной/);
assert.match(phase('1914-cuba',1899).text[0],/1 января 1899/);
for(const y of [1898,1899,1901,1902,1906,1909]){assert(area('1914-cuba',y));assert.notEqual(owner('1914-cuba',y),'1789-usa','Occupation is not annexation');}
assert.match(phase('1991-guinea-bissau',1973).text[0],/24 сентября 1973/);
assert.match(phase('1991-guinea-bissau',1974).text[0],/10 сентября 1974/);
assert.notEqual(owner('1991-guinea-bissau',1973),'early-portugal');
assert.equal(event('1991-event-guinea-bissau-declaration').year,1973);
assert.equal(event('1991-event-guinea-bissau').year,1974);
assert.match(event('1991-event-guinea-bissau').title[0],/признаёт/);
assert.equal(event('early-timbuktu-1468').year,1469,'Stable event ID retains corrected date');
assert(!G.covers(area('gao',1468).polygons,[-3.006,16.773]));
assert(G.covers(area('gao',1469).polygons,[-3.006,16.773]));
assert.match(phase('timbuktu-late',1468).title[0],/перед завоеванием/);
for(const id of ['gao','timbuktu-late'])assert(phase(id,1469).sources.includes('primarySudan'));
const talas=event('atlas-751');assert.deepEqual(talas.coord,[71.4,42.8]);assert.equal(talas.placeAccuracy,'regional');assert(talas.regional);assert(talas.sources.includes('primaryTalas'));
assert(talas.mapPlaces[0][1].every(s=>s.length>10));assert(talas.geographyNote.every(s=>s.length>10));
// The previously reviewed Samoa boundary years must survive this correction.
for(const [id,colonial]of [['1914-american-samoa','1789-usa'],['1914-western-samoa','late-hre']]){assert.equal(owner(id,1899),null);assert.equal(owner(id,1900),colonial);}
assert.equal(owner('1914-puerto-rico',1898),'1789-usa');
const ancient=data('ANCIENT_PREVIEW'),babylon=ancient.records.find(r=>r.id==='babylon-cyrus'),alexander=ancient.records.find(r=>r.id==='alexander-conquests');
assert.equal(babylon.from,-539);assert(babylon.sources.includes('nabonidusChronicle'));assert.match(babylon.text[0],/Угбару/);assert.match(babylon.text[0],/позднее/);
assert(alexander.sources.includes('alexanderPrimary'));assert(!alexander.sources.includes('parthia'));assert.equal(alexander.to,-323);
const kuk=ancient.records.find(r=>r.id==='kuk-drainage');assert.equal(kuk.from,-2400);assert(kuk.approx);assert.deepEqual(kuk.onsetWindow,[-2400,-2030]);assert(kuk.dateLabel.every(t=>t.includes('2400')&&t.includes('2030')));
const tajik=event('ky-border-tajik-ratification-2025');assert.match(tajik.title[0],/обмен ратификационными грамотами/);assert.equal(tajik.year,2025);assert(tajik.text[0].includes('31 марта'));
const school=require('./kyrgyz-school-data.cjs'),manap=school.events.find(e=>e.id==='ky-school-manap-biy');
assert(manap.approx);assert.equal(manap.from,1601);assert.equal(manap.to,1650);assert.match(manap.text[0],/поздней санжыре/);assert(!manap.route,'No unsourced campaign route');
const witness=require('./kyrgyz-witnesses.json').find(e=>e.from===648);assert.match(witness.text[0],/Цзянькунь-фу/);assert.match(witness.text[0],/самому правителю/);
console.log('Primary-source review: dated sovereignty, occupations, declarations, regional anchors and bibliographic scope passed.');
