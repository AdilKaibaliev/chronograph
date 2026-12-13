'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const policy=require('./kyrgyz-theme-policy.js');

for(const id of ['ky-1916-bedel','kyrgyz-witness-1120','1789-yenisei-kyrgyz-deportation',...['648','758','982','1154','1270','1295','820','840','847','860','1207','1218','1273','1293'].map(y=>'atlas-'+y)]){
 assert.equal(policy.detailEvent({id}),true,id);
 assert.equal(policy.eventVisible({id},false),false,id+' must be opt-in');
 assert.equal(policy.eventVisible({id},true),true,id+' must return with the topic');
}
// Relevance to Kyrgyzstan or inclusion in a lesson alone never hides a shared
// world event. Independence, Talas and the general incidents stay on the map.
for(const event of [
 {id:'1991-event-kyrgyz',kyrgyzHistory:true},
 {id:'atlas-751',lesson:'kyrgyz'},
 {id:'incident-kyrgyzstan-2005'},
 {id:'incident-kyrgyzstan-2010'},
 {id:'incident-kyrgyzstan-2020'},
 {id:'1991-event-ussr'},
 {id:'world-migration',kyrgyzHistory:true},
 null,{}
])assert.equal(policy.eventVisible(event,false),true,JSON.stringify(event));
for(const kind of ['community','culture','region']){
 const entry={id:'late-kyrgyz-tianshan',kyrgyzHistory:true,kind};
 assert.equal(policy.markerVisible(entry,false),false,kind);
 assert.equal(policy.markerVisible(entry,true),true,kind);
}
assert.equal(policy.markerVisible({id:'late-kyrgyz-tianshan',kyrgyzHistory:true,kind:'state'},false),true,'Political state marker remains on the world map');
assert.equal(policy.markerVisible({id:'other-community',kind:'community'},false),true);
assert.equal(policy.markerVisible(null,false),true);
assert.equal(policy.ancientVisible({id:'ky-gegun-modu',kyrgyz:true},false),false);
assert.equal(policy.ancientVisible({id:'ky-gegun-modu',kyrgyz:true},true),true);
assert.equal(policy.ancientVisible({id:'han'},false),true,'Ancient world annotations remain');

// Exercise the production map renderer: a selected reading record cannot leave
// a route behind after the theme closes, and country geometry stays present.
class Node {
 constructor(){this.children=[];this.dataset={};this.attributes={};this.classList={toggle:()=>{}};}
 setAttribute(key,value){this.attributes[key]=String(value);}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 addEventListener(){}
 querySelectorAll(selector){return this.children.filter(n=>selector.startsWith('.')&&(n.attributes.class||'').split(' ').includes(selector.slice(1)));}
 remove(){this.parent.children=this.parent.children.filter(n=>n!==this);}
 get firstChild(){return this.children[0];}
}
let enabled=false,territoryRenders=0;
const detailed={id:'ky-relocation',from:1916,to:1916,coord:[75,41],title:['Relocation'],route:[[75,41],[78,41]],routeStops:[[[75,41],['Departure']],[[78,41],['Arrival']]]};
const battle={id:'ky-local-battle',from:1916,to:1916,coord:[76,41],title:['Local battle'],military:true};
const shared={id:'incident-kyrgyzstan-2010',from:1916,to:1916,coord:[74,42],title:['Shared incident'],military:true};
const state={entry:{id:'late-kyrgyz-tianshan',name:['Kyrgyzstan'],kind:'state',kyrgyzHistory:true},phase:{period:['Now'],title:['State']},coord:[75,41]};
const community={entry:{id:'late-kyrgyz',name:['Kyrgyz community'],kind:'community',kyrgyzHistory:true},phase:{period:['Then'],title:['Community']},coord:[90,53]};
const records=[detailed,battle,shared];
const runtime=fs.readFileSync(path.join(__dirname,'runtime.js'),'utf8');
const context={
 ChronographKyrgyzTheme:policy,WORLD_HISTORY:{events:records},worldHistory:{at:()=>[community,state],record:id=>records.find(e=>e.id===id)},
 document:{body:{classList:{contains:name=>name==='kyrgyz-study-mode'&&enabled}},createElementNS:()=>new Node()},
 worldLayer:new Node(),svg:{namespaceURI:'http://www.w3.org/2000/svg'},year:1916,
 layerState:{places:true},worldState:{event:detailed.id,selected:''},
 renderWorldTerritories:()=>territoryRenders++,updateWorldMarkerScale:()=>{},project:c=>c,wl:r=>r[0],wt:x=>x,worldEventDate:e=>String(e.from),
 ChronographMilitary:{index:events=>new Map([[1916,events.filter(e=>e.military)]]),style:e=>e?.military?{label:['Battle'],path:'M0 0'}:null,type:()=> 'battle',groups:events=>events.map(e=>({events:[e]}))}
};
vm.createContext(context);
vm.runInContext(runtime.slice(runtime.indexOf('const militaryYears='),runtime.indexOf('function updateWorldMarkerScale(){')),context);
const count=cls=>context.worldLayer.querySelectorAll('.'+cls).length;
const places=()=>context.worldLayer.children.map(n=>n.dataset.worldPlace).filter(Boolean);
context.renderWorldMap();
assert.deepEqual(places(),['late-kyrgyz-tianshan'],'General atlas retains the state and suppresses community detail');
assert.equal(count('world-event-route'),0);assert.equal(count('world-comparison-place'),0);assert.equal(count('world-event-marker'),0);
enabled=true;context.renderWorldMap();
assert.deepEqual(places(),['late-kyrgyz','late-kyrgyz-tianshan']);
assert.equal(count('world-event-route'),1);assert.equal(count('world-comparison-place'),2);assert.equal(count('world-event-marker'),1);
enabled=false;context.renderWorldMap();
assert.equal(count('world-event-route'),0,'Closing theme must hide selected detail route');
assert.equal(territoryRenders,3,'Political geometry is rendered in both modes');
context.worldState.event=battle.id;
context.renderMilitaryMarkers({point:(x,y)=>[x,y]});
assert.equal(count('world-military-marker'),1,'Shared incident survives; selected local battle stays hidden');
enabled=true;context.renderMilitaryMarkers({point:(x,y)=>[x,y]});
assert.equal(count('world-military-marker'),2,'Local battles return when studying Kyrgyz history');
enabled=false;context.renderMilitaryMarkers({point:(x,y)=>[x,y]});
assert.equal(count('world-military-marker'),1,'Camera updates cannot restore hidden military details');
console.log('Kyrgyz theme policy and production map visibility: passed');

// Same-year theme changes must invalidate the world marker cache.
{const runtime=require('node:fs').readFileSync(require('node:path').join(__dirname,'runtime.js'),'utf8');const expression=runtime.match(/const mapKey=(.+);/)[1];let enabled=false;const context={snapshot:1916,year:1916,lesson:null,worldState:{area:'',selected:'',event:''},layerState:{empires:true,places:true},overlayOpacity:.5,showMongolUluses:false,document:{body:{classList:{contains:()=>enabled}}}};const key=()=>require('node:vm').runInNewContext(expression,context);const plain=key();enabled=true;assert.notEqual(key(),plain,'Topic toggle reuses stale world markers');enabled=false;assert.equal(key(),plain);}

// Explicitly choosing a dedicated reading event activates its map annotations.
// Activation can clear an old selection, so it must precede assigning the event.
{
 let openings=0;const rendered=[];
 Object.assign(context,{Event,SVG_W:1440,SVG_H:720,stopPlay:()=>{},worldShowLocations:()=>{},switchPanel:()=>{},animateCamera:()=>{},focusLonLat:()=>{},queueLocationSave:()=>{},$:()=>({scrollTop:0,focus:()=>{}}),renderYear:()=>rendered.push({enabled,event:context.worldState.event})});
 context.document.dispatchEvent=event=>{assert.equal(event.type,'kyrgyz-open-theme');openings++;enabled=true;context.worldState.event='';};
 vm.runInContext(runtime.slice(runtime.indexOf('function worldChooseEvent(id){'),runtime.indexOf("let worldControlsKey=''")),context);
 enabled=false;context.worldState.event='';context.worldChooseEvent(detailed.id);
 assert.equal(openings,1);assert.equal(context.worldState.event,detailed.id);assert.deepEqual(rendered.at(-1),{enabled:true,event:detailed.id});
 context.worldChooseEvent(battle.id);assert.equal(openings,1,'Choosing another detail in an open topic must not reopen/reset it');
 enabled=false;context.worldState.event='';context.worldChooseEvent(shared.id);
 assert.equal(openings,1,'Shared world event must not activate the optional topic');assert.equal(enabled,false);assert.equal(context.worldState.event,shared.id);
 context.worldChooseEvent('missing-event');assert.equal(openings,1,'Invalid event cannot activate a topic');
}
console.log('Explicit event selection: topic activation and shared events passed');
