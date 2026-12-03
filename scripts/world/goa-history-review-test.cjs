'use strict';
const assert=require('node:assert/strict'),G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
function run(c){
 if(c.displayCartography){
  const land=c.displayCartography.land;
  assert(land&&G.covers(land,[73.8278,15.4989]),'Panaji must remain on the physical basemap');
  for(const p of [[73.72,15.48],[73.802,15.49],[73.822,15.416]])assert(!G.covers(land,p),'Sea and estuaries must remain water '+p);
 }
 const h=require('./core.js').createWorldHistory(c),a=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id),owns=(id,y,p)=>!!a(id,y)&&G.covers(a(id,y).polygons,p);
 let checks=0;const pairs=new Set,check=(id,y,p,want=true)=>{checks++;assert.equal(owns(id,y,p),want,id+' '+y+' '+p);};
 const goa='1960-goa',occ='review149-goa-occupation';
 for(let y=1510;y<1961;y++){
  check(goa,y,[73.911,15.5]);check(goa,y,[73.8278,15.4989]);
  assert.equal(a(goa,y).sovereign,'late-portugal','Goa is a Portuguese possession '+y);
  const old=y>=1543||y>=1520&&y<1524||y>=1532&&y<1536;
  for(const p of [[73.808,15.591],[73.958,15.283]])check(goa,y,p,old&&y!==1739);
  check(occ,y,[73.808,15.591],y===1739);
  check(goa,y,[74.009,15.403],y>=1763||y>=1520&&y<1524);
  check(goa,y,[74.05,15],y>=1764);
  check(goa,y,[74.136,15.532],y>=1781);
  check(goa,y,[73.796,15.719],y>=1788||y>=1754&&y<1759);
  // Coastal geography must not absorb nearby Karwar or Belgaum.
  check(goa,y,[74.125,14.81],false);check(goa,y,[74.5,15.85],false);
  for(const id of ['early-bijapur','early-mughal','1789-hyderabad','1939-india']){
   const n=a(id,y);if(!n)continue;check(id,y,[73.911,15.5],false);
   const g=a(goa,y),key=g.geometryId+'|'+n.geometryId;if(pairs.has(key))continue;pairs.add(key);
   const intersection=clip.intersection(G.multi(g.polygons),G.multi(n.polygons));
   assert(Math.abs(intersection.flat().reduce((s,r)=>s+G.signed(r),0))<1e-7,'Goa overlap '+key);
  }
 }
 for(const y of [1509,1961,1987,2026])assert(!a(goa,y),'Portuguese Goa outside control dates '+y);
 for(const y of [1961,1987,2026])for(const p of [[73.911,15.5],[73.808,15.591],[73.958,15.283],[74.05,15]])check('1939-india',y,p);
 assert.equal(a(occ,1739).relationship,'occupation');
 for(const [x,y]of [[73.773,15.492],[73.809,15.497],[74.001,15.309],[73.798,15.412]])check(goa,1739,[x,y]);
 for(const y of [1510,1520,1524,1532,1536,1543,1739,1740,1754,1759,1763,1764,1781,1788,1961])assert(h.changes().includes(y),'Missing transition '+y);
 for(const id of require('./goa-history-review.cjs').ids)for(const p of h.entry(id).phases){assert(p.from<p.to);assert.equal(p.text.length,3);assert(p.text.every(Boolean));for(const s of p.sources)assert(c.sources[s]);}
 return {pass:true,years:451,placeChecks:checks,distinctNeighbourPairs:pairs.size,scope:'Goa island/mainland transitions, colonial membership, retained forts, northern and southern acquisitions, Indian control from December 1961'};
}
if(require.main===module){const html=require('node:fs').readFileSync('index.html','utf8'),c=JSON.parse(html.match(/const WORLD_HISTORY=([^\n]+);/)[1]);console.log(JSON.stringify(run(c)));}
module.exports=run;
