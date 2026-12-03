'use strict';
const assert=require('node:assert/strict'),G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
function run(c){
 const h=require('./core.js').createWorldHistory(c),at=(id,y)=>h.mapAreasAt(y).find(a=>a.entry===id);let checks=0;const seen=new Set;
 function check(id,y,p,want=true){checks++;assert.equal(!!at(id,y)&&G.covers(at(id,y).polygons,p),want,id+' '+y+' '+p);}
 const b=[20.46,44.81],t=[21.23,45.75],rh=[28,36.2],ed=[26.55,41.68],gal=[26.55,40.45],ist=[28.97,41.01];
 for(let y=1427;y<=1867;y++){
  const ott=y>=1521&&y<1688||y>=1690&&y<1717||y>=1739&&y<1789||y>=1791&&y<1806||y>=1813&&y<1830;
  check('late-ottoman',y,b,ott);
  if(y>=1830){check('late-ottoman',y,[20.453,44.821],y<1867);check('1914-serbia',y,b,y>=1849);}
 }
 for(let y=1454;y<1918;y++)check('late-ottoman',y,t,y>=1552&&y<1716);
 for(let y=1310;y<1947;y++)check('late-ottoman',y,rh,y>=1522&&y<1912);
 for(const y of [1947,1960,1974,2011,2026])check('1848-greece',y,rh);
 for(const y of [1353,1354,1365,1366,1367,1376,1377,1453,1917,1918,1919,1920,1921,1922,1923,2026]){
  check('late-ottoman',y,gal,y>=1354&&y<1366||y>=1377&&y<1918);
  if(y>=1922)check('1939-turkey',y,gal);
 }
 for(const [y,owner]of [[1300,'ott150-cyprus'],[1426,'ott150-cyprus'],[1489,'early-venice'],[1569,'early-venice'],[1570,'late-ottoman'],[1571,'late-ottoman']]){check(owner,y,[33.36,35.17]);check('mamluk-late',y,[33.36,35.17],false);}
 check('late-ottoman',1570,[33.94,35.12],false);check('early-venice',1570,[33.94,35.12]);check('late-ottoman',1571,[33.94,35.12]);check('late-ottoman',1878,[33.36,35.17],false);
 for(const [p,from]of [[[24.02,35.50],1645],[[24.48,35.36],1646],[[25.13,35.34],1669]])for(const y of [1644,1645,1646,1648,1668,1669,1897,1898])check('late-ottoman',y,p,y>=from&&y<1898);
 for(const y of [1878,1879,1885,1898,1908,1912,1913,1918,1919,1920,1921,1922]){check('1914-bulgaria',y,ed,false);check('late-ottoman',y,ed,y>=1879&&y<1920);}
 check('1848-greece',1912,[22.94,40.64]);check('late-ottoman',1912,[22.94,40.64],false);
 for(const y of [1918,1919,1920,1921,1922]){check('ott150-istanbul-occupation',y,ist);check('late-ottoman',y,ist,false);check('1939-turkey',y,ist,false);}
 check('1939-turkey',1923,ist);check('1939-turkey',2026,ist);assert(!h.get('late-ottoman',1922));assert(h.get('1939-turkey',1922));
 for(const [y,ott]of [[1456,true],[1458,true],[1687,false],[1688,true],[1821,false],[1822,false],[1826,true],[1827,true],[1832,true],[1833,false]])check('late-ottoman',y,[23.73,37.98],ott);
 for(const [y,ott]of [[1456,false],[1458,true],[1821,true],[1822,false],[1826,false],[1827,true],[1832,true],[1833,false]])check('late-ottoman',y,[23.727,37.972],ott);
 for(const y of [1424,1430,1918,1919,1921,1922])check('late-ottoman',y,[27.14,38.42],y<1919);
 check('1848-greece',1919,[27.14,38.42]);check('1939-turkey',1922,[27.14,38.42]);
 for(const y of [1917,1918]){check('ott150-baghdad',y,[44.36,33.31]);check('late-ottoman',y,[44.36,33.31],false);}
 for(const y of [1911,1912,1918]){check('1914-italy',y,[13.19,32.89]);check('late-ottoman',y,[13.19,32.89],false);}
 // Check actual years, not a sparse sequence of the empire's own outline
 // changes: provincial transfers can fall between those dates.
 for(const [y,owner]of [[1533,'hafsid'],[1534,'early-ottoman-tunis'],[1535,'hafsid'],[1568,'hafsid'],[1569,'early-ottoman-tunis'],[1572,'early-ottoman-tunis'],[1573,'hafsid'],[1574,'early-ottoman-tunis']])check(owner,y,[10.18,36.8]);
 for(const [y,owner]of [[1515,null],[1530,null],[1550,null],[1551,'late-ottoman'],[1834,'late-ottoman']]){const a=at('early-tripoli',y);check('early-tripoli',y,[13.19,32.89]);assert.equal(a.overlord||null,owner,'Tripoli provincial status '+y);}
 // Preserve already reviewed acquisitions and losses outside the new windows.
 for(const [y,p,want]of [[1325,[29.06,40.19],false],[1326,[29.06,40.19],true],[1330,[29.72,40.43],false],[1331,[29.72,40.43],true],[1534,[44.36,33.31],true],[1624,[44.36,33.31],false],[1638,[44.36,33.31],true],[1540,[19.04,47.50],false],[1541,[19.04,47.50],true],[1686,[19.04,47.50],false]])check('late-ottoman',y,p,want);
 const rivals=['late-rum','early-austria','early-hungary','early-venice','early-safavid','1914-bulgaria','1848-greece','1939-turkey'];
 const reviewed=G.merge(Object.values(require('./ottoman-history-review.cjs').shapes));
 for(const y of h.changes().filter(y=>y>=1300&&y<=1923)){
  const a=at('late-ottoman',y);if(!a)continue;
  for(const id of rivals){const n=at(id,y);if(!n||n.sovereign===a.entry||n.overlord===a.entry)continue;const key=a.geometryId+'|'+n.geometryId;if(seen.has(key))continue;seen.add(key);
   const rings=clip.intersection(G.multi(a.polygons),G.multi(n.polygons),G.multi(reviewed)).flat();const area=Math.abs(rings.reduce((s,r)=>s+G.signed(r),0));assert(area<1e-7,'Reviewed Ottoman overlap '+y+' '+id+' '+area);
  }
 }
 for(const id of c.ottomanReview150.added)for(const p of h.entry(id).phases){assert(p.from<p.to);assert.equal(p.text.length,3);assert(p.text.every(Boolean));for(const s of p.sources)assert(c.sources[s]);}
 for(const id of c.ottomanReview150.events){const e=h.record(id);assert(e&&e.coord.length===2);assert(e.title.every(Boolean)&&e.text.every(Boolean));}
 assert.equal(h.entry('ott150-tripoli').region,'africa');
 for(let y=1919;y<=1945;y++)assert.equal(at('early-transylvania',y).kind,'cultural','Preserve the reviewed interwar regional category '+y);
 for(const id of ['ott150-sultanate','ott150-belgrade-keys'])assert.equal(h.record(id).kind,'politics','Peaceful political transfer is not a battle');
 return {pass:true,placeChecks:checks,neighbourPairs:seen.size,events:c.ottomanReview150.events.length,scope:'Bithynia regression; Gallipoli, Belgrade, Temesvar, Rhodes, Cyprus, Crete, Edirne, Thessaloniki, Athens, Smyrna, Baghdad, Tripoli and the end of the sultanate'};
}
if(require.main===module){const html=require('node:fs').readFileSync('index.html','utf8');console.log(JSON.stringify(run(JSON.parse(html.match(/const WORLD_HISTORY=([^\n]+);/)[1]))));}
module.exports=run;
