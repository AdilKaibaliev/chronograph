const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const catalog=JSON.parse(fs.readFileSync('index.html','utf8').match(/const WORLD_HISTORY=([\s\S]*?);\n/)[1]);
const {createWorldHistory}=require('./core.js');
const ChronographMilitary=require('./military-core.js');

// Exercise the production renderers against a small SVG DOM. Geometry, layout and
// pointer hit testing are covered by the browser review; this test covers which
// dated features reach the DOM, independently of the selected reading region.
class SvgNode {
 constructor(name){
  this.nodeName=name;this.children=[];this.attributes={};this.dataset={};this.textContent='';
  this.style={setProperty:(name,value)=>{this.style[name]=String(value);}};
  this.classList={
   add:(...names)=>names.forEach(name=>this.classList.toggle(name,true)),
   contains:name=>(this.attributes.class||'').split(/\s+/).includes(name),
   toggle:(name,force)=>{
    const values=new Set((this.attributes.class||'').split(/\s+/).filter(Boolean));
    const enabled=force===undefined?!values.has(name):force;
    if(enabled)values.add(name);else values.delete(name);
    this.attributes.class=[...values].join(' ');return enabled;
   }
  };
 }
 setAttribute(name,value){
  this.attributes[name]=String(value);
  if(name.startsWith('data-'))this.dataset[name.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(value);
 }
 getAttribute(name){return this.attributes[name]??null;}
 append(...nodes){for(const n of nodes){n.parentNode=this;this.children.push(n);}}
 replaceChildren(...nodes){for(const n of this.children)n.parentNode=null;this.children=[];this.append(...nodes);}
 removeChild(n){
  const i=this.children.indexOf(n);assert(i>=0);
  this.children.splice(i,1);n.parentNode=null;return n;
 }
 insertBefore(n,ref){
  if(n.parentNode)n.parentNode.removeChild(n);
  const i=ref?this.children.indexOf(ref):this.children.length;assert(i>=0);
  this.children.splice(i,0,n);n.parentNode=this;return n;
 }
 get nextSibling(){return this.parentNode?.children[this.parentNode.children.indexOf(this)+1]||null;}
 addEventListener(){}
 get firstChild(){return this.children[0]||null;}
}

const runtime=fs.readFileSync(path.join(__dirname,'runtime.js'),'utf8');
const start=runtime.indexOf('function renderWorldMap(){');
const end=runtime.indexOf('function updateWorldMarkerScale(){',start);
assert(start>=0&&end>start,'Cannot locate the production map renderer');
const context={
 ChronographMilitary,ChronographKyrgyzTheme:require('./kyrgyz-theme-policy.js'),
 WORLD_HISTORY:catalog,worldHistory:createWorldHistory(catalog),EMPIRES:JSON.parse(fs.readFileSync('index.html','utf8').match(/const EMPIRES=([^\n]+);/)[1]),translate:s=>s,language:'ru',
 year:1299,worldState:{region:'arctic',area:'',selected:'',event:'',controlView:'recognised'},
 layerState:{empires:true,places:true},overlayOpacity:.5,
 empireLayer:{querySelectorAll:s=>s.includes('[data-empire-type=empire]')?[{getAttribute:()=> 'M0 0L10 0L10 10Z'}]:[]},
 worldDefs:new SvgNode('defs'),worldTerritoryLayer:new SvgNode('g'),worldTerritoryLabels:new SvgNode('g'),worldLayer:new SvgNode('g'),
 document:{body:{classList:{contains:()=>true}},createElementNS:(_,name)=>new SvgNode(name)},svg:{namespaceURI:'http://www.w3.org/2000/svg'},
 SVG_W:1440,SVG_H:720,TIMELINE_MAX:catalog.range?.max??1299,
 project:([x,y])=>[x,y],polygonPath:rings=>rings.map(ring=>'M'+ring.map(p=>p.join(' ')).join('L')+'Z').join(''),
 wl:row=>row[0],wt:key=>key,hideTooltip:()=>{},updateWorldMarkerScale:()=>{}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'border-evidence.js'),'utf8'),context);
context.frontierGeometryReady=true;
vm.runInContext(fs.readFileSync(path.join(__dirname,'territory-runtime.js'),'utf8'),context,{filename:'territory-runtime.js'});
vm.runInContext(runtime.slice(start,end),context,{filename:'runtime.js:renderWorldMap'});

const expectedAreas=year=>context.worldHistory.mapAreasAt(year);
// The live globe observes reattachment, even of identical SVG nodes. Verify
// that a year change retains stable children and paints in cold-render order.
{
 const roots=[context.worldTerritoryLayer,context.worldTerritoryLabels,context.worldLayer];
 const signature=node=>[node.nodeName,node.attributes,node.textContent,node.children.map(signature)];
 const snapshot=()=>JSON.stringify([...roots,context.worldDefs].map(signature));
 context.year=1880;context.renderWorldMap();
 const coverage=context.worldDefs.children.find(n=>n.attributes.id==='worldPoliticalCoverage');
 for(const y of [1881,1882,1880]){
  const layers=[...roots,coverage],old=layers.map(n=>new Set(n.children));
  const mutations=layers.map(()=>new Set());
  for(const [i,layer] of layers.entries()){
   for(const op of ['append','replaceChildren','removeChild','insertBefore']){
    layer[op]=function(...args){
     if(op==='replaceChildren')this.children.forEach(n=>mutations[i].add(n));
     if(op==='append')args.forEach(n=>mutations[i].add(n));
     else mutations[i].add(args[0]);
     return SvgNode.prototype[op].apply(this,args);
    };
   }
  }
  context.year=y;context.renderWorldMap();
  for(const [i,layer] of layers.entries()){
   const stable=layer.children.filter(n=>old[i].has(n)&&!mutations[i].has(n));
   assert(stable.length>layer.children.length*.6,'Excessive replacements '+y+' layer '+i+' '+stable.length+'/'+layer.children.length);
   for(const op of ['append','replaceChildren','removeChild','insertBefore'])delete layer[op];
  }
  const warm=snapshot();
  layers.forEach(n=>n.replaceChildren());vm.runInContext('worldTerritoryNodes.clear()',context);
  context.renderWorldMap();
  assert(warm===snapshot(),'Changed SVG paint order or stale data for '+y);
 }
}
context.year=1950;context.renderWorldTerritories();let pathCompilations=0;const originalPath=context.polygonPath;context.polygonPath=p=>{pathCompilations++;return originalPath(p);};context.renderWorldTerritories();
assert(pathCompilations<=context.boundaryFrame(1950).zones.length+1,'A warm redraw recalculates political/provincial mask paths');context.polygonPath=originalPath;
// The same cached selected province must receive the CURRENT parent outline.
context.worldState.area='late-kyrgyz-tianshan';
for(const y of [1960,1991,1960]){
 context.year=y;context.renderWorldTerritories();
 const group=context.worldTerritoryLayer.children.find(g=>g.dataset.worldArea==='late-kyrgyz-tianshan');
 if(y===1960){
  assert.equal(group.getAttribute('clip-path'),'url(#province-boundary-1939-ussr)');
  const defs=context.worldDefs.children.find(g=>g.getAttribute('data-province-clips')==='true');
  assert.equal(defs.children.length,1,'Do not rebuild invisible province clips');
  assert.equal(defs.children[0].children[0].getAttribute('d'),context.polygonPath(context.worldHistory.mapAreasAt(y).find(a=>a.entry==='1939-ussr').polygons));
 }else assert.notEqual(group.getAttribute('clip-path'),'url(#province-boundary-1939-ussr)','Independent country retains old clip');
}
context.worldState.area='';
const expectedPlaces=year=>catalog.entries.filter(e=>e.phases.some(p=>year>=p.from&&year<p.to));
const sorted=values=>[...values].sort();
let renders=0;
function checkRender(year,region){
 context.year=year;context.worldState.region=region;
 context.renderWorldMap();renders++;
 const actual=context.worldTerritoryLayer.children.filter(g=>g.dataset.worldArea);
 const expected=expectedAreas(year).filter(a=>!(a.settlementMarkersOnly&&year<1919&&a.kind==='cultural'));
 const missing=new Set(catalog.provinceGaps?.frames.filter(f=>f[0]<=year).at(-1)?.[1]||[]);
 const owners=[...new Set(expected.filter(a=>missing.has(a.entry)&&a.sovereign&&!a.detachedProvince&&['polity','influence','settlement'].includes(a.kind)).map(a=>context.provinceDisplayOwner(a.sovereign,new Map(expected.map(p=>[p.entry,p])))))];
 const remainder=context.worldTerritoryLayer.children.find(g=>g.getAttribute('data-province-remainders')==='true');
 assert.deepEqual(sorted((remainder?.children||[]).filter(n=>n.nodeName==='use').map(n=>n.getAttribute('data-sovereign'))),sorted(owners),'Hidden provincial land '+year);
 if(remainder){assert.equal(remainder.getAttribute('mask'),'url(#worldProvinceUncovered)');for(const p of remainder.children.filter(n=>n.nodeName==='use'))assert.equal(p.getAttribute('mask'),'url(#province-remnant-mask-'+p.getAttribute('data-sovereign')+')');}
 assert.deepEqual(sorted(actual.map(g=>g.getAttribute('data-territory-frame'))),sorted(expected.map(a=>a.id)),`Lost or stale territorial frames: ${year}, ${region}`);
 assert.deepEqual(sorted(actual.map(g=>g.getAttribute('data-world-area'))),sorted(expected.map(a=>a.entry)),`Region selection hid territory: ${year}, ${region}`);
 assert.equal(new Set(actual.map(g=>g.getAttribute('data-world-area'))).size,actual.length,`Duplicate territory in ${year}`);
 for(const group of actual){
  const frame=expected.find(a=>a.id===group.getAttribute('data-territory-frame'));
  assert.equal(group.getAttribute('data-territory-kind'),frame.kind);
  assert(group.children[0].getAttribute('d'),'Territory has no SVG path');
  assert.equal(group.children[0].getAttribute('role'),'button');
  assert(group.children[0].getAttribute('aria-label').includes(frame.name[0]),'Missing territory name');
  if(group.classList.contains('contextual-fill')){
   assert(group.children[0].classList.contains('world-context-outline'),'Context keeps a competing fill');
   assert.equal(group.children.length,1,'Context duplicates the shared compositor');
  }
 }
 const occupation=expected.filter(a=>a.relationship==='occupation'||a.cartographicOverlay==='resistance'||a.controlStatus==='effective'),hatches=context.worldTerritoryLayer.children.filter(p=>p.getAttribute('data-occupation-coverage')==='true');
 assert.equal(hatches.length,occupation.length?1:0,'Occupation is missing or painted repeatedly');
 if(occupation.length)for(const a of occupation)assert(hatches[0].getAttribute('d').includes(context.polygonPath(a.polygons)),'Lost occupation territory '+a.entry);
 const dependent=context.worldTerritoryLayer.children.find(p=>p.getAttribute('data-dependent-fills')==='true');assert(dependent);assert.equal(dependent.getAttribute('mask'),'url(#worldDependencyOutside)');
 const labels=context.worldTerritoryLabels.children.filter(n=>n.nodeName==='text');
 assert.deepEqual(sorted(labels.map(n=>n.getAttribute('data-entry'))),sorted(expected.map(a=>a.entry)),`Lost territory labels: ${year}, ${region}`);
 const markers=context.worldLayer.children.filter(n=>n.dataset.worldPlace);
 assert.deepEqual(sorted(markers.map(n=>n.dataset.worldPlace)),sorted(expectedPlaces(year).map(e=>e.id)),`Region selection hid places: ${year}, ${region}`);
 return actual;
}

// The reported URL selected Arctic in 1299: the map must still contain every
// active American and African feature, just as it retains the Eurasian layer.
const regions=['all',...catalog.regions.map(r=>r.id)];
for(const year of [610,800,999,1000,1049,1050,1100,1199,1200,1229,1230,1250,1269,1299,1300,1335,1368,1402,1428,1438,1453,1492,1517,1521,1526,1552,1572,1600,1601,1644,1648,1683,1701,1757,1763,1776,1788,1789]){
 for(const region of regions)checkRender(year,region);
}

// Repeated redraws over the entire supported span catch stale DOM left behind
// by ended frames, and premature areas or places from a later period.
for(let year=610;year<=(catalog.range?.max??1299);year++)checkRender(year,'arctic');
const idsAt=year=>new Set(checkRender(year,'arctic').map(g=>g.getAttribute('data-world-area')));
assert(idsAt(999).has('wari'));assert(!idsAt(1000).has('wari'));
assert(!idsAt(1229).has('mali'));assert(idsAt(1230).has('mali'));
for(const id of ['mali','cahokia','chimu'])assert(idsAt(1299).has(id),`Missing visible continent representative: ${id}`);

// A selection on another continent can highlight its territory without
// narrowing the map. Visibility switches must affect layers consistently.
context.worldState.area='mali';context.worldState.selected='mali';
const selected=checkRender(1299,'arctic').filter(g=>g.classList.contains('selected'));
assert.deepEqual(selected.map(g=>g.getAttribute('data-world-area')),['mali']);
context.layerState.empires=false;context.layerState.places=false;
checkRender(1299,'north');
assert(context.worldTerritoryLayer.classList.contains('hidden-layer'));
assert(context.worldTerritoryLabels.classList.contains('hidden-layer'));
assert(context.worldLayer.classList.contains('hidden-layer'));
context.layerState.empires=true;context.layerState.places=true;
checkRender(1299,'south');
assert(!context.worldTerritoryLayer.classList.contains('hidden-layer'));
assert(!context.worldTerritoryLabels.classList.contains('hidden-layer'));
assert(!context.worldLayer.classList.contains('hidden-layer'));

// Cached SVG must preserve identity for unchanged areas and replace dated or
// translated features; reused labels still reflect current selection.
context.worldState.area='';context.worldState.selected='';
const findArea=(rows,id)=>rows.find(n=>n.dataset.worldArea===id);
const nodes1900=checkRender(1900,'all'),germany1900=findArea(nodes1900,'late-hre');
const nodes1901=checkRender(1901,'all');assert.strictEqual(findArea(nodes1901,'late-hre'),germany1900,'Unchanged geometry rebuilt');
assert.notStrictEqual(findArea(nodes1900,'1914-australian-colonies'),findArea(nodes1901,'1914-australian-colonies'),'Federation did not replace the colonial frame');
context.worldState.area='late-hre';const selectedGermany=findArea(checkRender(1901,'all'),'late-hre');assert.notStrictEqual(selectedGermany,germany1900);assert(selectedGermany.classList.contains('selected'));
context.wl=row=>row[1];context.renderWorldMap();assert(findArea(context.worldTerritoryLayer.children,'late-hre').children[0].getAttribute('aria-label').includes('German Empire'));
context.wl=row=>row[2];context.renderWorldMap();assert(findArea(context.worldTerritoryLayer.children,'late-hre').children[0].getAttribute('aria-label').includes('Герман империясы'));
assert(vm.runInContext('worldTerritoryNodes.size<=768',context),'SVG retention is unbounded');

// Selecting another account replaces every old route/landmark, in each locale.
for(const lang of [0,1,2])for(const y of [863,885,950,1291,1293,1295,800,1265,988,843,1760,1050,1758,1154,1755,984,1504,1508,1510,1514,1517,1522,1526,1527,1703,1733,1765,1983,2023,1307,1327,1518,1650]){
 context.wl=row=>row[lang];context.year=y;context.worldState.event=y===1703?'1789-yenisei-kyrgyz-deportation':'kyrgyz-witness-'+y;context.renderWorldMap();
 const event=context.worldHistory.record(context.worldState.event);
 const landmarks=context.worldLayer.children.filter(n=>n.classList.contains('world-comparison-place'));
 assert.deepEqual(landmarks.map(n=>n.children[0].children[1].textContent),event.mapPlaces.map(p=>p[1][lang]));
 assert.equal(context.worldLayer.children.filter(n=>n.classList.contains('world-event-route')).length,(event.routes||[event.route]).filter(r=>r?.length>1).length);
}
context.worldState.event='';context.renderWorldMap();
assert(!context.worldLayer.children.some(n=>n.classList.contains('world-comparison-place')||n.classList.contains('world-event-route')),'Old geography leaked into another selection');
for(const year of [1982,1987]){context.year=year;context.worldState.event='ky-study-turkey-temporary-1982';context.renderWorldMap();assert.equal(context.worldLayer.children.filter(n=>n.classList.contains('world-event-route')).length,year===1982?2:0,'Residence interval replayed the arrival movement');}
context.worldState.event='';
const cameraContext={ChronographKyrgyzTheme:context.ChronographKyrgyzTheme,document:{body:{classList:{contains:()=>true}}},WORLD_HISTORY:catalog,worldHistory:createWorldHistory(catalog),worldState:{region:'all'},year:1758,
 stopPlay(){},worldShowLocations(){},switchPanel(){},renderYear(y){cameraContext.year=y;},queueLocationSave(){},
 $:()=>({scrollTop:0,focus(){}}),project:([lon,lat])=>[(lon+180)*4,(90-lat)*4],SVG_W:1440,SVG_H:720,
 animateCamera:t=>{cameraContext.camera=t;},focusLonLat:()=>{throw Error('Named geography lost its camera bounds');}};
vm.createContext(cameraContext);vm.runInContext(runtime.slice(runtime.indexOf('function worldChooseEvent('),runtime.indexOf("let worldControlsKey=")),cameraContext);
for(const y of [863,885,950,1291,1293,800,843,984,988,1050,1154,1265,1295,1504,1508,1510,1514,1517,1522,1526,1527,1703,1733,1755,1758,1760,1765,1983,2023,1307,1327,1518,1650]){
 const id=y===1703?'1789-yenisei-kyrgyz-deportation':'kyrgyz-witness-'+y;
 cameraContext.worldChooseEvent(id);
 const e=cameraContext.worldHistory.record(id),cam=cameraContext.camera;
 if(e.mapPlaces.length===1)assert(cam.scale<=7,'Single regional landmark zoomed beyond regional context');
 for(const [coord] of e.mapPlaces){const [x,z]=cameraContext.project(coord);assert(x*cam.scale+cam.tx>0&&x*cam.scale+cam.tx<1440&&z*cam.scale+cam.ty>0&&z*cam.scale+cam.ty<720,'Named endpoint outside camera');}
}
// The 1508 source names Karashahr and Turfan as destinations without ordering
// them. The card's location list must not invent an onward journey to Turfan.
const cardContext={worldHistory:context.worldHistory,worldState:{event:'kyrgyz-witness-1508'},worldEventDetail:new SvgNode('section'),
 ChronographMilitary,
 we:(tag,cls,value)=>{const n=new SvgNode(tag);n.setAttribute('class',cls);n.textContent=value;return n;},
 wt:k=>k,worldEventDate:e=>String(e.year),worldRecords:()=>[],appendWorldSources(){},renderWorldComparison(){}};
vm.createContext(cardContext);vm.runInContext(runtime.slice(runtime.indexOf('function renderWorldEvent(){'),runtime.indexOf('function appendWorldLearning(')),cardContext);
for(let lang=0;lang<3;lang++){
 cardContext.wl=row=>row[lang];cardContext.renderWorldEvent();
 const texts=cardContext.worldEventDetail.children.map(n=>n.textContent);
 assert(texts.includes(['Чарын–Чилик · Чалыш · Карашар · Турфан','Charyn–Chilik · Chalish · Karashahr · Turfan','Чарын–Чилик · Чалыш · Карашаар · Турпан'][lang]),'Independent destinations became a sequential route');
 const onward=['Карашар → Турфан','Karashahr → Turfan','Карашаар → Турпан'][lang];
 assert(!texts.some(t=>t?.includes(onward)),'Independent destinations became consecutive stops');
 const branches=cardContext.worldHistory.record('kyrgyz-witness-1508').routes;
 assert.deepEqual(branches.map(r=>r[0]),[[78.9,43.55],[78.9,43.55]],'Both branches depart from Charyn–Chilik');
 assert.deepEqual(branches.map(r=>r.at(-1)),[[86.57,42.06],[89.2,42.95]],'Keep both independently attested destinations');
}
// Effective-control areas stay on top of the selected recognised state so
// their transparent hit surface remains reachable by pointer and keyboard.
context.wl=row=>row[0];
for(const [y,id,parent]of [[1995,'successor-control-transnistria','1991-moldova'],[2008,'successor-control-abkhazia','1918-georgia'],[2014,'successor-control-crimea','1918-ukraine'],[2021,'successor-control-karabakh-2020','1918-azerbaijan']]){
 context.worldState.area=parent;context.worldState.selected=parent;context.worldState.event='';
 const rows=checkRender(y,'all'),node=findArea(rows,id);
 assert(node?.classList.contains('effective-control'),'Missing typed control layer '+id);
 assert(rows.indexOf(node)>rows.indexOf(findArea(rows,parent)),'Control area hidden behind selected country '+id);
 assert.equal(node.dataset.recognisedSovereign,parent);
 assert.equal(node.children[0].getAttribute('role'),'button');assert(node.children[0].onpointerup&&node.children[0].onkeydown);
 assert(context.worldTerritoryLayer.children.some(n=>n.getAttribute('data-occupation-coverage')==='true'));
}
// The default uses control fills; the legal outline is an optional reference.
context.worldState.controlView='effective';context.worldState.area='';
for(const y of [2014,2026,2013,2026]){
 context.year=y;context.renderWorldTerritories();
 const nodes=context.worldTerritoryLayer.children,crimea=nodes.find(g=>g.dataset.worldArea==='successor-control-crimea');
 if(y>=2014){
  assert.equal(crimea.dataset.effectiveFill,'true');
  assert.equal(crimea.children[0].getAttribute('fill'),context.worldHistory.mapAreasAt(y).find(a=>a.entry==='1991-russia').color);
  assert.match(nodes.find(g=>g.dataset.worldArea==='1918-ukraine').getAttribute('mask'),/^url\(#worldControlCutout/);
  const defs=context.worldDefs.children.find(g=>g.getAttribute('data-control-defs')==='true');
  assert(defs.children.some(g=>g.getAttribute('id')==='worldEffectiveCoverage'));
 }else assert(!crimea,'Future control visible in 2013');
}
context.worldState.recognisedOutline=true;context.renderWorldTerritories();assert(context.worldTerritoryLayer.children.some(g=>g.getAttribute('data-recognised-reference')==='true'));
context.worldState.controlView='recognised';context.renderWorldTerritories();assert(!context.worldTerritoryLayer.children.some(g=>g.dataset.effectiveFill==='true'));
console.log(JSON.stringify({status:'PASS',renderers:3,renders,regions:regions.length,years:(catalog.range?.max??1299)-609,territoriesIn1299:expectedAreas(1299).length,placesIn1299:expectedPlaces(1299).length,kyrgyzGeographyChecks:99,independentDestinationCards:3,effectiveControlChecks:6}));
