'use strict';
require('./closeup-test.cjs');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const renderer=fs.readFileSync(path.join(__dirname,'renderer.js'),'utf8'),c={};vm.runInNewContext(renderer,c);
const {actionOwner}=c.ChronographGlobe._geometry,root={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../assets/globe/d3-geo-3.1.1-array-3.2.4.min.js'),'utf8'),c);
const {readPath,inverseClipShape}=c.ChronographGlobe._geometry;
const inverseMask=inverseClipShape(readPath('M-1440 -720H2880V1440H-1440ZM844 252.617L849.810 251.422L845.200 250.560Z'));
assert.equal(inverseMask.type,'GeometryCollection');assert.equal(inverseMask.geometries[0].type,'Sphere');
assert.equal(inverseClipShape(readPath('M840 250L850 250L850 260L840 260Z')),null,'Ordinary local clipping polygons must retain their exact geometry');
const projection=c.d3.geoOrthographic().rotate([-40,-30]).translate([400,300]).scale(250),geoPath=c.d3.geoPath(projection);
const maskPath=geoPath(inverseMask),bounds=geoPath.bounds(inverseMask);
assert(bounds[0][0]<151&&bounds[1][0]>649&&bounds[0][1]<51&&bounds[1][1]>549,'Subtraction masks must cover the full visible globe, not a spuriously wrapped latitude strip');
assert(!/NaN/.test(maskPath));
const maskParts=readPath(maskPath,p=>p);
function inside(r,p){let hit=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
function maskContains(p){return maskParts.filter(r=>inside(r.points,projection(p))).length%2===1;}
assert(maskContains([45,33]),'An unrelated disputed frontier must not erase Abbasid Iraq or disable its hit area');
const cutCenter=[(844+849.810+845.200)/3/4-180,85-(252.617+251.422+250.560)/3*175/720];
assert(!maskContains(cutCenter),'The actual disputed patch remains subtracted');
const territory={matches:s=>s.includes('[role="button"]'),parentElement:root},child={matches:()=>false,parentElement:territory};
assert.equal(actionOwner(child,root),territory);assert.equal(actionOwner(root,root),null);
assert.equal(actionOwner({matches:()=>false,parentElement:root},root),null,'Decorative geography cannot steal a country click');
for(const opacity of ['0','0.95']){
 const original={localName:'path',closest:()=>null,hasAttribute:()=>false,dataset:{dependencyKind:'campaign'},classList:{contains:n=>n==='empire-dependency'}};
 const clone={style:{}};
 c.ChronographGlobe._geometry.styleTerritoryPaint(original,clone,{stroke:'#997844',strokeOpacity:opacity});
 assert.equal(Boolean(clone.style.strokeDasharray),opacity!=='0','Show the campaign dashes only when the underlying layer is visible');
 assert.equal(clone.style.fillOpacity,undefined);
}
// Execute real style transfer: hidden-source pointer-events must not disable
// the visible territory, or the referenced geometry of an SVG use instance.
const styleCode=renderer.slice(renderer.indexOf('function sourceStyle('),renderer.indexOf('function cloneTree('));
for(const [interactive,definition,expected] of [[true,false,'visiblePainted'],[false,false,'none'],[false,true,'inherit']]){
 const values={},original={style:{},dataset:{},classList:{contains:()=>false},matches:s=>interactive&&s.includes('[role="button"]'),closest:()=>null,parentElement:root},clone={localName:'path',style:{setProperty(k,v){values[k]=v;}}};
 vm.runInNewContext(styleCode+'\nsourceStyle(original,clone,false,definition);',{original,clone,definition,source:root,actionOwner,styleTerritoryPaint:c.ChronographGlobe._geometry.styleTerritoryPaint,usesGlobeLabelLayout:c.ChronographGlobe._geometry.usesGlobeLabelLayout,getComputedStyle:()=>({getPropertyValue:()=> 'none'}),STYLE_PROPERTIES:['pointer-events'],copyCustomProperties(){},rewrite:v=>v,preserveDefinitionPaint(){}});
 assert.equal(values['pointer-events'],expected);
}
const activateCode=renderer.slice(renderer.indexOf('function activate('),renderer.indexOf('function pointerDown('));
for(const keyboard of [true,false]){
 const received=[],node={onkeydown:keyboard?()=>{}:null,closest(){return this;},dispatchEvent:e=>received.push(e)};
 const Event=class{constructor(type,init){this.type=type;Object.assign(this,init);}};
 let pauses=0;
 vm.runInNewContext(activateCode+'\nactivate(node,{clientX:100,clientY:200});activate(null,{});activate({isConnected:false},{});',{node,MouseEvent:Event,KeyboardEvent:Event,options:{onActivate(){pauses++;}}});
 assert.equal(pauses,1,'Only a current interactive feature pauses playback');
 assert.equal(received.length,1);assert.equal(received[0].type,keyboard?'keydown':'click');
 assert.equal(received[0][keyboard?'key':'detail'],keyboard?'Enter':0,'Reuse keyboard activation for pan-aware source controls; plain country click handlers still work');
}
const upCode=renderer.slice(renderer.indexOf('function pointerUp('),renderer.indexOf("overlay.addEventListener('pointerdown'"));
// Run the actual gesture listeners with the adapter supplied by the build.
// A stop/restart on release would lose a tick and reset the playback interval.
{
 const mount=fs.readFileSync(path.join(__dirname,'integrate.cjs'),'utf8').match(/const globeAdapter=.*;/)[0];
 const gestures=renderer.slice(renderer.indexOf('function activate('),renderer.indexOf('const observer = new MutationObserver(mutations',renderer.indexOf('function pointerDown(')));
 const events={},timers=[],overlay={style:{},addEventListener:(name,cb)=>{events[name]=cb;},setPointerCapture(){},hasPointerCapture:()=>false};
 let pauses=0,saves=0;
 const ctx={overlay,window:{ChronographGlobe:{mount:options=>options}},svg:{},viewport:{},SVG_W:1440,SVG_H:720,LAT_MIN:-90,LAT_MAX:85,playing:true,year:839,
  stopPlay(){pauses++;ctx.playing=false;},queueLocationSave(){saves++;},state:{lon:92,lat:50,zoom:2},pointer:null,terrain:null,wheeling:false,radius:300,baseRadius:()=>150,
  originalTarget:()=>territory,clearHover(){},showHover(){},writeCamera(){},requestDraw(){},norm:v=>v,clamp:(v,min,max)=>Math.max(min,Math.min(max,v)),
  setTimeout:f=>timers.push(f),clearTimeout(){},suppressClick:false};
 vm.runInNewContext(mount+'\nconst options=globeAdapter;\n'+gestures,ctx);
 const point=(x,id)=>({button:0,pointerId:id,pointerType:id===1?'mouse':'touch',clientX:x,clientY:42,preventDefault(){}});
 for(const id of [1,2]){
  const start=ctx.state.lon;
  events.pointerdown(point(10,id));assert(ctx.playing);
  events.pointermove(point(55,id));assert(ctx.playing);ctx.year++;
  events.pointermove(point(94,id));events.pointerup(point(94,id));assert(ctx.playing);
  assert.notEqual(start,ctx.state.lon);
 }
 events.wheel({deltaY:-150,preventDefault(){}});assert(ctx.playing);assert(ctx.state.zoom>2);
 timers.forEach(f=>f());assert.equal(pauses,0);assert.equal(saves,3);assert.equal(ctx.year,841);
 ctx.playing=false;events.pointerdown(point(10,1));events.pointermove(point(55,1));events.pointercancel(point(55,1));assert(!ctx.playing);
}
for(const [moved,type,expected] of [[false,'pointerup',1],[true,'pointerup',0],[false,'pointercancel',0]]){
 let opened=0;
 vm.runInNewContext(upCode+'\npointerUp({pointerId:1,type});',{pointer:{id:1,moved,original:territory},overlay:{style:{},hasPointerCapture:()=>false},suppressClick:false,setTimeout:fn=>fn(),activate(){opened++;},writeCamera(){},scheduleRebuild(){},options:{},requestDraw(){},type});
 assert.equal(opened,expected,'Dragging/cancellation must never open a country history');
}
// The browser reproducer showed that setting an expando on an SVG leaves all
// hidden territories in Tab order. Isolation must live on a real HTML parent.
const isolateCode=renderer.slice(renderer.indexOf('function isolateSource('),renderer.indexOf('function mount('));
let inserted=null,restored=null,activeFlag=false;
const guard={style:{},classList:{toggle(name,active){assert.equal(name,'globe-active');activeFlag=active;}},append(node){node.parentNode=this;},replaceWith(node){restored=node;},remove(){restored='removed';}};
const svgSource={before(node){inserted=node;}};
const isolationContext={document:{createElement(tag){assert.equal(tag,'div');return guard;}},source:svgSource};
vm.runInNewContext(isolateCode+'\napi=isolateSource(source);',isolationContext);
assert.equal(inserted,guard);assert.equal(guard.style.display,'contents');assert.equal(svgSource.parentNode,guard);
isolationContext.api.set(true);assert.equal(guard.inert,true);assert.equal(activeFlag,true);assert(!Object.hasOwn(svgSource,'inert'));
isolationContext.api.set(false);assert.equal(guard.inert,false);assert.equal(activeFlag,false,'Flat-map layout and keyboard access are restored together');
isolationContext.api.set(true,false);assert.equal(guard.inert,true);assert.equal(activeFlag,false,'An illustration can disable flat-map input without changing its projection semantics');
isolationContext.api.restore();assert.equal(restored,svgSource,'Teardown unwraps the authoritative SVG instead of deleting it');
const focusCode=renderer.slice(renderer.indexOf('function updateSpatialFocus('),renderer.indexOf('function mount('));
const focusAttributes=new Map([['tabindex','0']]),focusTarget={getAttribute:k=>focusAttributes.has(k)?focusAttributes.get(k):null,hasAttribute:k=>focusAttributes.has(k),setAttribute:(k,v)=>focusAttributes.set(k,v),removeAttribute:k=>focusAttributes.delete(k),contains:n=>n===focusTarget};
let focusReturns=0;const focusRoot={focus(options){assert.equal(options.preventScroll,true);focusReturns++;}},focusContext={document:{activeElement:focusTarget}};
vm.runInNewContext(focusCode,focusContext);
focusContext.updateSpatialFocus(new Map([[focusTarget,false]]),focusRoot);
assert.equal(focusAttributes.get('tabindex'),'-1');assert.equal(focusAttributes.get('aria-hidden'),'true');assert.equal(focusReturns,1,'Moving a focused territory beyond the horizon returns focus to the globe');
focusContext.document.activeElement=focusRoot;
focusContext.updateSpatialFocus(new Map([[focusTarget,true]]),focusRoot);
assert.equal(focusAttributes.get('tabindex'),'0');assert(!focusAttributes.has('aria-hidden'),'Rotating back restores the territory without losing its original accessibility state');
focusContext.updateSpatialFocus(new Map([[focusTarget,true]]),focusRoot);assert.equal(focusReturns,1,'Ordinary redraws do not steal focus');
const presentationCode=renderer.slice(renderer.indexOf('let illustrationPresentation;'),renderer.indexOf('const presentationObserver ='));
let future=true;
const sceneIsolation=[],sceneContext={host:{dataset:{futureView:'illustration'}},document:{body:{classList:{contains(){return future;}}}},stage:{style:{}},switcher:{style:{}},state:{mode:'globe'},sourceIsolation:{set(...args){sceneIsolation.push(args);}}};
vm.runInNewContext(presentationCode,sceneContext);
assert.equal(sceneContext.syncPresentation(),true);assert.equal(sceneContext.stage.inert,true,'The globe behind an illustration cannot receive hidden keyboard focus');
assert.equal(sceneContext.switcher.hidden,true);assert.equal(sceneContext.switcher.style.display,'none','The projection button cannot overlap the illustration seek bar');
assert.equal(sceneContext.syncPresentation(),false,'Unrelated body-class writes do not rebuild the globe');
sceneContext.state.mode='flat';assert.equal(sceneContext.syncPresentation(),false);assert.deepEqual(sceneIsolation.at(-1),[true,false],'Switching projection while the illustration is open cannot expose hidden controls');
future=false;assert.equal(sceneContext.syncPresentation(),true);assert.equal(sceneContext.stage.inert,false);assert.equal(sceneContext.stage.style.opacity,'1');
assert.equal(sceneContext.switcher.hidden,false);assert.equal(sceneContext.switcher.style.display,'');
assert.deepEqual(sceneIsolation.at(-1),[false,false],'Returning to a visible flat map restores keyboard interaction');
assert.equal(sceneContext.syncPresentation(),false);
console.log('PASS hidden-source keyboard isolation, flat-map restoration and illustration focus isolation without redundant rebuilds');
const tc={setTimeout,clearTimeout,AbortController,Date,console};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'terrain.js'),'utf8'),tc);const {plan,create}=tc.ChronographTerrain;
const view={width:1000,height:600,radius:4000,lon:75,lat:42,zoom:15,dpr:2};
assert.equal(plan({...view,zoom:1.45}),null,'Startup does not request detail imagery');
for(const lon of [-180,-179,0,75,179,180])for(const lat of [-88,-42,0,42,88])for(const edge of [4,6]){
 const p=plan({...view,lon,lat},edge);if(!p){assert(edge===4&&Math.abs(lat)===88,'Only a full-longitude polar view may fall back to the base image under the mobile texture budget');continue;}assert(p.width<=edge*512&&p.height<=edge*512);
 assert(p.tiles.length<=edge*edge);assert.equal(new Set(p.tiles.map(t=>t.key)).size,p.tiles.length);
 for(const t of p.tiles){const[z,y,x]=t.key.split('/').map(Number);assert(x>=0&&x<360/(288/2**z));assert(y>=0&&y<180/(288/2**z));}
 assert(p.bounds[1]>=-90&&p.bounds[1]+p.bounds[3]<=90);
}
const close=plan(view);assert(close.z>=5,'Regional zoom uses substantially more detail than a 2048px world image');
// Match the virtual canvases and panel insets of the panorama at 1280x720
// and 390x844. The maximum zoom should resolve a finer level in Bishkek.
for(const [layout,edge,level] of [
 [{width:1382,height:796,insetX:174,insetY:76,radius:302,dpr:1},6,7],
 [{width:489,height:952,insetX:105,insetY:108,radius:127.5,dpr:2},4,6]
]){
 const frame={...layout,lon:74.6,lat:42.87,zoom:1};
 assert.equal(plan(frame,edge,8),null,'No requests at globe overview');
 assert(plan({...frame,zoom:2,radius:2*layout.radius},edge,8),'Resolve detail at the second zoom step');
 const near={...frame,zoom:26,radius:26*layout.radius};
 const p=plan(near,edge,8);
 assert.equal(p.z,level);assert(p.z>plan({...near,insetX:0,insetY:0},edge).z);
 assert(p.tiles.length<=edge**2);assert(Math.max(p.width,p.height)<=4096);
 const [w,s,dx,dy]=p.bounds;
 assert(w<frame.lon&&frame.lon<w+dx&&s<frame.lat&&frame.lat<s+dy);
 const limited=plan(near,Math.min(edge,4),4);
 assert(limited&&limited.width<=2048&&limited.height<=2048&&limited.tiles.length<=16);
}
assert.equal(plan({...view,zoom:2,radius:150,dpr:2},4,8),null,'Skip detail if the base image already has sufficient resolution');
const span=288/2**close.z,center=[(view.lon-close.bounds[0])/span*512,(close.bounds[1]+close.bounds[3]-view.lat)/span*512];
const distance=t=>Math.hypot(t.x+256-center[0],t.y+256-center[1]);
for(let i=1;i<close.tiles.length;i++)assert(distance(close.tiles[i-1])<=distance(close.tiles[i])+1e-8,'The viewed center loads before the edges');
async function recoveryChecks(){
 let now=0,serial=0;const timers=new Map();
 const clock={AbortController,Date:{now:()=>now},setTimeout(fn,delay){const id=++serial;timers.set(id,{fn,at:now+delay});return id;},clearTimeout(id){timers.delete(id);}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'terrain.js'),'utf8'),clock);
 async function flush(){for(let i=0;i<40;i++)await Promise.resolve();}
 async function advance(ms){const until=now+ms;for(let guard=0;guard<1000;guard++){await flush();const due=[...timers].filter(([,t])=>t.at<=until).sort((a,b)=>a[1].at-b[1].at)[0];if(!due){now=until;await flush();return;}now=due[1].at;timers.delete(due[0]);due[1].fn();}throw Error('Unbounded imagery retry loop');}
 const attempts=new Map(),firstCenter=new Set(close.tiles.slice(0,4).map(t=>t.url));let inflight=0,peak=0,lastPaint=null;
 const recovering=clock.ChronographTerrain.create({fetch:async url=>{inflight++;peak=Math.max(peak,inflight);const count=(attempts.get(url)||0)+1;attempts.set(url,count);await Promise.resolve();inflight--;if(firstCenter.has(url)&&count===1)throw Error('transient timeout');return{ok:true,blob:async()=>({})};},decode:async()=>({close(){}}),createCanvas:()=>({getContext:()=>({drawImage(){}})}),upload(canvas,bounds,stats){lastPaint=stats;}});
 recovering.update(view);await advance(2000);
 assert.equal(lastPaint.tiles,close.tiles.length,'Failed center tiles recover without another camera movement');assert(peak<=4);
 for(const [url,count]of attempts)assert.equal(count,firstCenter.has(url)?2:1,'Only failed tiles are retried');
 recovering.destroy();assert.equal(timers.size,0,'Recovery timers are cleared on teardown');
 const offlineAttempts=new Map();const offline=clock.ChronographTerrain.create({fetch:async url=>{offlineAttempts.set(url,(offlineAttempts.get(url)||0)+1);throw Error('offline');},upload(){throw Error('No offline image to paint');}});
 offline.update(view);await advance(120000);assert.equal(offlineAttempts.size,close.tiles.length);assert([...offlineAttempts.values()].every(n=>n===3),'Offline retries stop after three attempts per visible tile');assert.equal(timers.size,0,'No endless retry or timeout remains');offline.destroy();
 const abandoned=new Map();const navigating=clock.ChronographTerrain.create({fetch:async url=>{abandoned.set(url,(abandoned.get(url)||0)+1);throw Error('offline');},upload(){}});
 navigating.update(view);await advance(400);navigating.pause();await advance(5000);assert([...abandoned.values()].every(n=>n===1),'Dragging pauses automatic retries');
 navigating.update({...view,lon:-75,lat:-42});await advance(5000);for(const t of close.tiles)assert.equal(abandoned.get(t.url),1,'An abandoned region is not retried');navigating.destroy();assert.equal(timers.size,0);
}
async function run(){
 await recoveryChecks();
 let requested=0,inflight=0,maxInflight=0,uploads=0,closed=0,drawn=0,canvases=0;
 const tiles=create({maxEdge:4,fetch:async()=>{requested++;inflight++;maxInflight=Math.max(maxInflight,inflight);await new Promise(r=>setTimeout(r,5));inflight--;return{ok:true,blob:async()=>({})};},decode:async()=>({close(){closed++;}}),createCanvas:()=>{canvases++;return{getContext:()=>({drawImage(){drawn++;}})};},upload(){uploads++;}});
 tiles.update({...view,zoom:1.45});await new Promise(r=>setTimeout(r,270));assert.equal(requested,0);
 tiles.update(view);tiles.update({...view,lon:76});tiles.update({...view,lon:77});await new Promise(r=>setTimeout(r,500));
 assert(requested>0&&uploads>0&&drawn>0);assert(maxInflight<=4);const count=requested;
 tiles.update({...view,lon:77,year:751});await new Promise(r=>setTimeout(r,280));assert.equal(requested,count,'Year changes do not reload physical terrain');
 const completedUploads=uploads;
 tiles.pause();tiles.update({...view,lon:77});await new Promise(r=>setTimeout(r,350));assert.equal(requested,count,'A click or resumed camera reuses cached tiles');assert.equal(uploads,completedUploads,'An unchanged view does not upload the same texture again');assert.equal(canvases,1,'Reuse a single bounded staging bitmap');
 tiles.destroy();assert(closed>0);assert.equal(tiles.stats().cached,0);
 let errors=0,painted=0;
 const fallback=create({fetch:async()=>{errors++;throw Error('offline');},upload(){painted++;}});fallback.update(view);await new Promise(r=>setTimeout(r,400));assert(errors>0);assert.equal(painted,0,'Unavailable imagery leaves the base texture intact');fallback.destroy();
 const pending=[];let obsolete=0;
 const moving=create({fetch:(url,{signal})=>new Promise((resolve,reject)=>{pending.push(url);signal.addEventListener('abort',()=>{obsolete++;reject(Error('cancelled'));},{once:true});}),upload(){throw Error('Unfinished tiles must not paint');}});
 moving.update(view);await new Promise(r=>setTimeout(r,270));assert.equal(pending.length,4);
 moving.update({...view,lon:-75,lat:-42});await new Promise(r=>setTimeout(r,270));assert.equal(obsolete,4,'Abandoned tiles release the four download slots');assert.equal(pending.length,8,'The new visible region starts without waiting for old timeouts');moving.destroy();
 console.log('PASS globe territory activation, drag cancellation, NASA detail bounds, concurrency, cache, automatic bounded recovery and offline fallback');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
