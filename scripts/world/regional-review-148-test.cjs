'use strict';
const assert=require('node:assert/strict'),G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
function run(c){
 const h=require('./core.js').createWorldHistory(c),at=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id),owns=(id,y,p)=>!!at(id,y)&&G.covers(at(id,y).polygons,p);
 assert.equal(c.regionalReview148?.version,1);let checks=0;const pairs=new Set();
 // The exact-year hook uses the UI's translated event-kind dictionary. An
 // unknown kind otherwise aborts boot before the later controls initialise.
 const runtime=require('node:fs').readFileSync(require('node:path').join(__dirname,'runtime.js'),'utf8');
 const text=require('node:vm').runInNewContext(runtime.slice(runtime.indexOf('const worldText='),runtime.indexOf('const wl='))+'\nworldText');
 for(const e of c.events.filter(e=>e.from>=1300)){const key=e.kind==='culture'?'cultureEvents':e.kind;assert(text[key]?.length===3,'Untranslated event kind '+e.id+': '+e.kind);}
 for(const e of c.events.filter(e=>e.id.startsWith('review148-')))for(let language=0;language<3;language++)assert(e.text[language]&&e.text[language]!==e.title[language],'Event card needs an explanatory account: '+e.id+' language '+language);
 function control(id,y,p,want=true){checks++;assert.equal(owns(id,y,p),want,id+' '+y+' '+p);}
 function separate(id,other,y,window){const a=at(id,y),b=at(other,y);if(!a||!b)return;const key=a.geometryId+'|'+b.geometryId;if(pairs.has(key))return;pairs.add(key);let intersection=clip.intersection(G.multi(a.polygons),G.multi(b.polygons));if(window&&intersection.length)intersection=clip.intersection(intersection,G.multi(window));const area=Math.abs(intersection.flat().reduce((s,r)=>s+G.signed(r),0));assert(area<1e-7,key+' overlap '+area);}
 const reviewed=require('./regional-review-148.cjs'),localWindow=G.merge([reviewed.caen,reviewed.rouen,reviewed.paris,reviewed.calaisTown]);
 for(let y=1300;y<=1600;y++){
  for(const [p,from,to]of [[[1.1,49.44],1419,1449],[[-.37,49.18],1417,1450],[[2.35,48.86],1420,1436],[[1.86,50.95],1347,1558]]){
   const english=y>=from&&y<to;control('late-england',y,p,english);control('late-france',y,p,!english);
  }
  separate('late-england','late-france',y,localWindow);
 }
 for(let y=1204;y<=2026;y++){
  for(const [id,p]of [['review148-jersey',[-2.12,49.21]],['review148-guernsey',[-2.57,49.45]]]){
   control(id,y,p);for(const parent of ['late-france','late-england','1789-great-britain']){control(parent,y,p,false);separate(id,parent,y);}
   assert(!at(id,y).sovereign,'Crown dependency is not a UK province');
  }
 }
 for(const id of ['review148-jersey','review148-guernsey'])assert(!at(id,1203),'No separate Crown dependency before 1204');
 assert.equal(at('review148-jersey',1461).effectiveController,'late-france');assert.equal(at('review148-jersey',1468).effectiveController,undefined);
 assert.equal(at('review148-guernsey',1338).effectiveController,'late-france');assert.equal(at('review148-guernsey',1340).effectiveController,undefined);
 for(const id of ['review148-jersey','review148-guernsey']){assert.equal(at(id,1940).relationship,'occupation');assert.equal(at(id,1945).relationship,undefined);}
 for(let y=1810;y<=1848;y++){
  const occupied=y>=1817&&y<1829;control('review148-montevideo',y,[-56.16,-34.9],occupied);control('1815-banda-oriental',y,[-56.16,-34.9],!occupied);separate('review148-montevideo','1815-banda-oriental',y);
  control('1815-banda-oriental',y,[-58.4,-34.6],false); // Buenos Aires bank
 }
 assert.equal(at('review148-montevideo',1823).effectiveController,'late-portugal');
 assert(!at('review148-montevideo',1829));
 // Preserve adjacent places and earlier Gascony corrections.
 for(const y of [1417,1419,1420,1436,1449,1450])control('late-england',y,[.68,47.39],false); // Tours
 for(const [y,english]of [[1450,true],[1451,false],[1452,true],[1453,false]])control('late-england',y,[-.58,44.84],english);
 for(const y of [1204,1347,1417,1419,1436,1449,1461,1468,1558,1817,1824,1829,1940,1945])assert(h.changes().includes(y),'Missing transition '+y);
 for(const id of c.regionalReview148.added){const e=h.entry(id);assert(e&&e.phases.length);for(const p of e.phases){assert(p.from<p.to);assert.equal(p.name.length,3);assert.equal(p.title.length,3);assert.equal(p.text.length,3);assert(p.text.every(Boolean));for(const s of p.sources)assert(c.sources[s]);}}
 return {pass:true,placeChecks:checks,distinctNeighbourPairs:pairs.size,scope:'France/England dated local control; Jersey/Guernsey dependencies and occupations; Montevideo 1810–1829'};
}
if(require.main===module){const html=require('node:fs').readFileSync('index.html','utf8'),c=JSON.parse(html.match(/const WORLD_HISTORY=([^\n]+);/)[1]);console.log(JSON.stringify(run(c)));}
module.exports=run;
