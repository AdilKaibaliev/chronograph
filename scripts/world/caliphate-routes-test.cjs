'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=require('./islam-routes.cjs'),G=require('./cartography-geometry.cjs'),F=require('./legacy-frontiers.cjs'),land=require('./land-coasts.json');
const src=fs.readFileSync('src/atlas.html','utf8'),html=fs.readFileSync('index.html','utf8');
const data=n=>{const k='const '+n+'=',a=html.indexOf(k)+k.length;assert(a>=k.length,n);return JSON.parse(html.slice(a,html.indexOf(';\n',a)));};
const world=data('WORLD_HISTORY'),legacy=data('LEGACY_CARTOGRAPHY'),empires=data('EMPIRES');
const shape=(id,y)=>{const e=empires.find(e=>e.id===id);return e&&y>=e.from&&y<=e.to?legacy.shapes[legacy.frames[id].filter(f=>f[0]<=y).at(-1)[1]]:[];};
let samples=0;
for(const r of R.records){
 const e=world.events.find(e=>e.id===r.id);assert(e,r.id);assert.deepEqual(e.route,r.points,r.id);assert.equal(e.routeAccuracy,'reconstructed-corridor');assert(e.sources.includes(r.source));
 assert.deepEqual(r.points[0],R.places[r.stops[0]][0]);assert.deepEqual(r.points.at(-1),R.places[r.stops.at(-1)][0]);
 for(let j=1;j<r.points.length;j++)for(let k=0;k<=8;k++){const p=r.points[j].map((v,i)=>r.points[j-1][i]+(v-r.points[j-1][i])*k/8);assert(G.covers(land,p),'Land route crosses sea: '+r.id+' '+p);samples++;}
}
assert.deepEqual(R.records.find(r=>r.id==='tabuk-expedition-630').stops,['medina','wadi','hijr','tabuk']);
assert.equal(world.events.find(e=>e.id==='tabuk-expedition-630').hijriYear,9);
// Selecting Tabuk must not retain the conquest of Mecca's 8 AH badge.
const runtime=fs.readFileSync('scripts/world/runtime.js','utf8'),nodes={'panel-compare':{hidden:false},mapAh:{},timelineAh:{}};
const caption={year:630,language:'ru',worldState:{event:'tabuk-expedition-630',region:'all'},worldHistory:{record:id=>world.events.find(e=>e.id===id)},WORLD_HISTORY:world,$:id=>nodes[id],document:{body:{classList:{contains:()=>false}}},activeEvent:()=>({ah:'8 г. х.',title:'Мекка'}),translate:s=>s,worldEventDate:e=>e.year+' CE',wt:()=>'',wl:r=>r[caption.language==='en'?1:caption.language==='ky'?2:0]};
vm.createContext(caption);vm.runInContext(runtime.slice(runtime.indexOf('function updateWorldCaption(){'),runtime.indexOf('function appendWorldSources(')),caption);
for(const [lang,want]of [['ru','9 г. х.'],['en','9 AH'],['ky','9 х. ж.']]){caption.language=lang;caption.updateWorldCaption();assert.equal(nodes.timelineAh.textContent,want);assert(nodes.mapAh.textContent.startsWith(want+' · '));}
caption.worldState.event='atlas-630';caption.updateWorldCaption();assert.equal(nodes.timelineAh.textContent,'630 CE','Do not borrow another event’s Hijri date');
caption.worldState.event='';caption.updateWorldCaption();assert.equal(nodes.timelineAh.textContent,'8 г. х.','Closing the event restores the underlying chronology');
const functions=src.slice(src.indexOf('function campaignPath'),src.indexOf('function drawCampaign'));
const routeFunction=src.slice(src.indexOf('function curvedPath'),src.indexOf('function getShiftText'));
const context={project:p=>p,linePath:p=>p.map((v,i)=>(i?'L':'M')+v.join(' ')).join(' ')};vm.createContext(context);vm.runInContext(functions,context);
const path=vm.runInContext('campaignPath([[39.85,21.38],[39.61,24.47]])',context);assert(!/[QC]/.test(path));assert(!routeFunction.includes('curvedPath(e.route'));
const controls=[
 ['abbasid',820,[58.8,36.21],true],['abbasid',821,[58.8,36.21],false],['tahiridKhorasan',820,[58.8,36.21],false],['tahiridKhorasan',821,[58.8,36.21],true],
 ['abbasid',821,[51.68,32.65],true],['tahiridKhorasan',821,[51.68,32.65],false],['tahiridKhorasan',821,[62.18,37.66],true],['tahiridKhorasan',821,[62.2,34.35],true],
 ['tahiridKhorasan',872,[58.8,36.21],true],['tahiridKhorasan',873,[58.8,36.21],false],['khorasanSuccessors',873,[58.8,36.21],true],['khorasanSuccessors',899,[58.8,36.21],true],['khorasanSuccessors',900,[58.8,36.21],false],['samanid',900,[58.8,36.21],true],
 ['abbasid',1092,[44.37,33.34],false],['greatSeljuk',1092,[44.37,33.34],true],['greatSeljuk',1092,[51.68,32.65],true],
 ['umayyad',739,[-5.8,35.76],true],['umayyad',740,[-5.8,35.76],false],['umayyad',740,[10.1,35.7],true],['umayyad',742,[10.1,35.7],true],
 ['abbasid',751,[71.37,42.9],false],['tang',751,[71.37,42.9],false],
 ['earlyIslam',631,[39.83,21.42],true],['earlyIslam',631,[44.21,15.35],false],['rashidun',632,[39.61,24.47],true],['rashidun',632,[46.47,24.88],false],['rashidun',633,[46.47,24.88],true]
];
for(const[id,y,p,want]of controls)assert.equal(G.covers(shape(id,y),p),want,[id,y,p].join('/'));
for(const[id,y,p]of [['earlyIslam',631,[44.21,15.35]],['rashidun',632,[46.47,24.88]]])assert(G.covers(legacy.shapes[legacy.frames[id+'Dependencies'].filter(f=>f[0]<=y).at(-1)[1]],p));
for(const[id,y]of [['earlyIslam',631],['rashidun',632]])assert.equal(empires.find(e=>e.id===id).keyframes.filter(f=>f.year<=y).at(-1).dependencyKind,'allegiance');
assert(src.includes("dep.setAttribute('data-dependency-kind',emp.dependencyKind)"),'Pass allegiance presentation to the SVG compositor');
let edges=0;for(const [a,b,start,end]of [['abbasid','tahiridKhorasan',821,873],['samanid','tahiridKhorasan',821,873],['samanid','khorasanSuccessors',873,900]])for(let y=start;y<end;y++){assert(Math.abs(F.I(shape(a,y),shape(b,y)).reduce((s,r)=>s+G.signed(r),0))<.00001,a+'/'+b+'/'+y);edges++;}
const added=require('./caliphate-additions.cjs');for(const e of added.events){const w=world.events.find(v=>v.id===e.id);assert(w&&w.sources.every(id=>world.sources[id]));assert(w.militarySymbol);}
assert.deepEqual(world.events.find(e=>e.id==='islam-buwayb').dateAlternatives,[634,635]);
console.log(JSON.stringify({pass:true,routes:R.records.length,landSamples:samples,controls:controls.length,datedSharedEdges:edges,newMilitaryEvents:added.events.length}));
