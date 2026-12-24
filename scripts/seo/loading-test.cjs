'use strict';
const fs=require('node:fs'),vm=require('node:vm'),z=require('node:zlib'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const codec=require('./data-codec.cjs'),catalogue=require('./catalogue.cjs'),m=JSON.parse(fs.readFileSync('verification-seo-build.json')),readBundle=urls=>JSON.parse(z.gunzipSync(Buffer.concat(urls.map(u=>fs.readFileSync('public'+u))))),decode=urls=>require('./ring-codec.cjs').expand(readBundle(urls));
assert.equal(m.geometry.catalogue,'parallel-v1');
assert.equal(m.geometry.startup.length,4);
const startup=codec.decode(catalogue.assemble(m.geometry.startup.map(url=>readBundle([url]))));
const archive={window:{}};
vm.createContext(archive);
for(const src of m.geometry.fallback)vm.runInContext(fs.readFileSync('public'+src,'utf8'),archive);
const live=catalogue.forReader(archive.window.CHRONOGRAPH_DATA,m.runtimes.map(s=>fs.readFileSync('public'+s,'utf8')).join('\n'));
assert.equal(JSON.stringify(startup),JSON.stringify(live),'Every live field must match the archived atlas before geometry activation');
assert(!startup.WORLD_HISTORY.frontierReview&&startup.WORLD_HISTORY.boundaryEvidence,'Keep the boundary evidence and omit the build log');
assert(m.geometry.startup.reduce((total,u)=>total+fs.statSync('public'+u).size,0)<2850000,'Compressed catalogue budget');
const html=fs.readFileSync('index.html','utf8'),prefix='const WORLD_HISTORY=',i=html.indexOf(prefix)+prefix.length,full=JSON.parse(html.slice(i,html.indexOf(';\n',i))),core=require('../world/core.js');
const original=core.createWorldHistory(full),size=urls=>[...new Set(urls)].reduce((n,u)=>n+m.assets.find(a=>a.url===u).bytes,0),digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const readConstant=key=>{const start=html.indexOf('const '+key+'=')+('const '+key+'=').length;return JSON.parse(html.slice(start,html.indexOf(';\n',start)));};
const originalAncient=readConstant('ANCIENT_BOUNDARIES'),originalContinuity=readConstant('ANCIENT_CONTINUITY'),originalLegacy=readConstant('LEGACY_CARTOGRAPHY'),empires=readConstant('EMPIRES');
const text=['Общая шкала истории','Shared timeline','Жалпы убакыт шкаласы','x'.repeat(58)];
const sample=codec.encode({a:text,b:text,c:text.slice()});
assert.equal(sample.lists.length,1,'Store repeated translations once');
const copy=codec.decode(JSON.parse(JSON.stringify(sample)));
assert.deepEqual(copy.a,text);copy.a[0]='changed';assert.deepEqual(copy.b,text,'Translations must be independent after unpacking');
function hydrate(v,arrays){if(!v||typeof v!=='object')return v;if(Number.isInteger(v.$atlasGeometry))return arrays[v.$atlasGeometry];for(const k of Object.keys(v))v[k]=hydrate(v[k],arrays);return v;}
const arrays=Array.from({length:m.geometry.count},()=>[]),data=hydrate(startup,arrays),years=Array.from({length:2026-610+1},(_,i)=>610+i);
let band='',lazy,shapeHashes=new WeakMap(),coldBands=0;const originalHashes=new WeakMap(),verifiedBundles=new Set();
const shapeHash=(shape,cache)=>{if(!shape)return null;if(!cache.has(shape))cache.set(shape,digest(shape));return cache.get(shape);};
for(const y of years){const bundles=m.geometry.chunks.filter(c=>c.ranges.some(r=>r[0]<=y&&y<r[1])),key=bundles.map(b=>b.url).join('|');
 if(key!==band){
  // A prior century's cached coordinates must not hide missing chunk ranges.
  // Each loading band starts with empty geometry, exactly like a direct link.
  for(const a of arrays)a.length=0;shapeHashes=new WeakMap();lazy=core.createWorldHistory(data.WORLD_HISTORY);band=key;coldBands++;
  for(const b of bundles){const rows=decode(b.urls);if(!verifiedBundles.has(b.url)){const fallback=b.fallback.flatMap(p=>JSON.parse(fs.readFileSync('public'+p)));assert.equal(digest(rows),digest(fallback),'Older-browser fallback');verifiedBundles.add(b.url);}for(const [id,value]of rows)arrays[id].push(...value);}
 }
 const geometry=(h,cache)=>h.mapAreasAt(y).map(a=>[a.id,shapeHash(a.polygons,cache),shapeHash(a.mongolUnion,cache),a.label,a.from,a.to]);
 assert.deepEqual(geometry(lazy,shapeHashes),geometry(original,originalHashes),'Changed geometry at '+y);
}
// Check early political maps and the 609/610 join from a cold cache as well.
const earlyYears=[...new Set([-350000,-7000,...[...originalAncient.records,...originalAncient.cartographicSeams,...originalContinuity.bridges,...originalContinuity.supplement.records].flatMap(r=>[r.from,r.to,r.to+1])])].filter(y=>y!==0&&y<=2026).sort((a,b)=>a-b);
const allChecks=[...new Set([...earlyYears,...years])].sort((a,b)=>a-b);let loadedBand='';
for(const y of allChecks){
 const bundles=m.geometry.chunks.filter(c=>c.ranges.some(r=>r[0]<=y&&y<r[1])),key=bundles.map(b=>b.url).join('|');
 if(key!==loadedBand){for(const a of arrays)a.length=0;for(const b of bundles){const rows=decode(b.urls);if(!verifiedBundles.has(b.url)){assert.equal(digest(rows),digest(b.fallback.flatMap(p=>JSON.parse(fs.readFileSync('public'+p)))));verifiedBundles.add(b.url);}for(const [id,value]of rows)arrays[id].push(...value);}loadedBand=key;}
 const active=records=>records.filter(r=>r.from<=y&&y<=r.to);
 for(const [expected,actual]of [[originalAncient.records,data.ANCIENT_BOUNDARIES.records],[originalAncient.cartographicSeams,data.ANCIENT_BOUNDARIES.cartographicSeams],[originalContinuity.bridges,data.ANCIENT_CONTINUITY.bridges],[originalContinuity.supplement.records,data.ANCIENT_CONTINUITY.supplement.records],[originalContinuity.frontiers,data.ANCIENT_CONTINUITY.frontiers]])assert.equal(digest(active(actual)),digest(active(expected)),'Ancient/continuity geometry at '+y);
 if(y>=610&&y<1300)for(const e of empires.filter(e=>e.from<=y&&y<=e.to)){const f=originalLegacy.frames[e.id]?.filter(f=>f[0]<=y).at(-1);if(f)assert.equal(digest(data.LEGACY_CARTOGRAPHY.shapes[f[1]]),digest(originalLegacy.shapes[f[1]]),'Legacy geometry '+e.id+' at '+y);}
}
const sizes=allChecks.map(y=>({year:y,bytes:size([...m.startupAssets,...m.geometry.chunks.filter(c=>c.ids.length&&c.ranges.some(r=>r[0]<=y&&y<r[1])).flatMap(c=>c.urls)])}));assert(size(m.startupAssets)<5100000,'Startup metadata regressed');assert(sizes.every(s=>s.bytes<12000000),'Startup budget');
const publicHtml=fs.readFileSync('public/index.html','utf8');for(const src of m.runtimes)assert(publicHtml.includes('<link rel="preload" as="script" href="'+src+'">'),'Runtime discovered only after all geometry downloads');
const introQueue=publicHtml.match(/<template id="atlasPreloads">([\s\S]+?)<\/template>/)?.[1];
assert(introQueue,'Missing first-frame preload queue');
for(const src of m.geometry.startup)assert(introQueue.includes('<link rel="preload" as="fetch" crossorigin="anonymous" href="'+src+'">'),'Discover metadata with the document without competing with the Earth');
for(const src of [...m.geometry.startup,...m.runtimes])assert(!publicHtml.replace(introQueue,'').includes(src),'Heavy preload bypasses the first frame');
assert(publicHtml.indexOf('earth-blue-marble.')<publicHtml.indexOf('atlasPreloads'));
async function checkFirstTexture(trigger,legacy=false){
 let ready,deadline,released=false,attached=0,removed=0,requests=0,skipped=0;
 const firstTexture=new Promise(resolve=>{ready=resolve;});
 const template={content:{querySelectorAll(q){assert.equal(q,'link[as="fetch"]');return [{remove(){skipped++;}}];}},remove(){removed++;}};
 const document={documentElement:{lang:'ru'},head:{append(fragment){assert.equal(fragment,template.content);assert(released);attached++;}},
  body:{dataset:{},setAttribute(){},removeAttribute(){},append(node){if(node.src)queueMicrotask(()=>node.onload());}},
  createElement(){return {style:{},setAttribute(){}};},getElementById(id){return id==='atlasPreloads'?template:null;}};
 const context={window:{CHRONOGRAPH_SPLASH:{firstTexture},CHRONOGRAPH_DATA:{}},document,location:{search:'?lang=ru'},Date,console,URLSearchParams,AbortController,Blob,Response,DecompressionStream:legacy?undefined:DecompressionStream,
  setTimeout(fn,ms){if(ms===300){deadline=fn;return 1;}return setTimeout(fn,ms);},clearTimeout(id){if(id===1)deadline=null;else clearTimeout(id);},
  async fetch(){requests++;return new Response(z.gzipSync('{}'));}};
 vm.runInNewContext(fs.readFileSync('scripts/seo/loader.js','utf8')+'({count:0,chunks:[],startup:["data"],fallback:["legacy"]},[]);',context);
 await Promise.resolve();assert.equal(requests,0);assert.equal(attached,0);
 released=true;if(trigger==='slow')deadline();else ready();
 await context.window.CHRONOGRAPH_LOADER.ready;
 assert.equal(document.body.dataset.atlasReady,'true');assert.equal(attached,1);assert.equal(removed,1);assert.equal(skipped,Number(legacy));
 assert.equal(requests,legacy?0:1);assert.equal(deadline,null);
}
assert(publicHtml.includes('body:not([data-atlas-ready="true"]) .app{visibility:hidden;pointer-events:none}'),'Never flash the embedded 624 snapshot before the requested date');
assert(publicHtml.includes('body[data-atlas-ready="true"] #atlasBootScreen:not([data-splash]){display:none}'),'Hide only the static fallback on readiness, leaving the skippable intro in control');
assert(!publicHtml.includes('body[data-atlas-ready="true"] #atlasBootScreen{display:none}'),'Fast loading must not cut the intro short');
async function loaderTest(legacy=false,bootFailure='',initialYear=610){
 if(!bootFailure&&initialYear===610){await checkFirstTexture('ready',legacy);await checkFirstTexture('slow',legacy);}
 const timers=new Set(),nodes=[],calls=[],failures=new Map(),errors=[];let activeRequests=0,maxRequests=0,runtimeFails=bootFailure==='runtime'?1:0;
 if(bootFailure==='startup')failures.set(m.geometry.startup[0],2);
 const body={dataset:{},append(n){nodes.push(n);if(n.src){if(runtimeFails&&n.src===m.runtimes[1]){runtimeFails--;Promise.resolve().then(()=>n.onerror());return;}if(legacy&&n.src.includes('atlas-data-'))vm.runInContext(fs.readFileSync('public'+n.src,'utf8'),ctx);Promise.resolve().then(()=>n.onload());}},setAttribute(){},removeAttribute(){}},context={window:{},document:{body,getElementById(){return null;},documentElement:{lang:'ru'},createElement(){return {style:{},setAttribute(){},remove(){}};}},location:{search:'?year='+initialYear,reload(){throw Error('Retry must not reload the page');}},URLSearchParams,AbortController,Blob,Response,DecompressionStream:legacy?undefined:DecompressionStream,console:{error(...v){errors.push(v);}},Date,setTimeout(fn,ms){assert([45000,60000].includes(ms));const id=setTimeout(fn,ms);timers.add(id);return id;},clearTimeout(id){timers.delete(id);clearTimeout(id);}};
 // Deliberately provide no AbortSignal.timeout, as in older DS-capable browsers.
 context.fetch=async (url,options)=>{assert(options?.signal instanceof AbortSignal,'Every data request needs cancellation');calls.push(url);activeRequests++;maxRequests=Math.max(maxRequests,activeRequests);try{await new Promise(r=>setTimeout(r,2));if(failures.get(url)>0){failures.set(url,failures.get(url)-1);return new Response('',{status:503});}return new Response(fs.readFileSync('public'+url));}finally{activeRequests--;}};
 const ctx=vm.createContext(context);vm.runInContext(fs.readFileSync('public'+m.startupAssets.find(u=>u.startsWith('/assets/atlas-loader.')),'utf8'),ctx);const api=context.window.CHRONOGRAPH_LOADER;await api.ready;
 const status=nodes.find(n=>n.id==='atlasLoadStatus');
 if(bootFailure){assert.notEqual(body.dataset.atlasReady,'true');assert(!status.disabled&&!status.hidden,'Startup failure offers Retry');await status.onclick();if(!legacy)for(const u of m.geometry.startup.slice(bootFailure==='startup'?1:0))assert.equal(calls.filter(x=>x===u).length,1,'Successful startup part re-downloaded');assert.equal(nodes.filter(n=>n.src===m.runtimes[0]).length,1,'Successful runtime executed twice');assert.equal(errors.length,1);}
 assert.equal(body.dataset.atlasReady,'true');
 assert.equal(api.initialYear,initialYear);assert.equal(api.starting,false);
 assert.equal(digest(context.window.CHRONOGRAPH_DATA.CHRONOGRAPH_MESSAGES),digest(readConstant('CHRONOGRAPH_MESSAGES')),'All languages restored');
 assert.equal(digest(context.window.CHRONOGRAPH_DATA.WORLD_HISTORY.entries),digest(full.entries),'Preserve multilingual titles, dates and source lists');
 const world=context.window.CHRONOGRAPH_DATA.WORLD_HISTORY;
 assert.equal(digest(world.displayCartography.labels),digest(full.displayCartography.labels),'All territory labels');
 assert.equal(digest(world.displayCartography.areas),digest(full.displayCartography.areas),'All display shape IDs');
 assert.equal(digest(world.cartography.areas),digest(full.cartography.areas),'All raw shape IDs and aliases');
 assert.equal(digest(world.displayCartography.land),digest(full.displayCartography.land),'Every coastline coordinate');
 for(const c of m.geometry.chunks.filter(c=>!c.ids.length))assert(!calls.includes(c.url),'Do not fetch empty ancient overlays');
 assert(api.show(-350000,()=>assert.fail('No deferred work for empty overlays')),'The opening period can render immediately');
 const activeAncient=context.window.CHRONOGRAPH_DATA.ANCIENT_BOUNDARIES.records.filter(r=>r.from<=initialYear&&initialYear<=r.to);assert.equal(digest(activeAncient),digest(originalAncient.records.filter(r=>r.from<=initialYear&&initialYear<=r.to)),'Direct ancient link');
 const required=m.geometry.chunks.filter(c=>c.ids.length&&c.ranges.some(([lo,hi])=>lo<=initialYear&&initialYear<hi)).flatMap(c=>legacy?c.fallback:c.urls);
 assert.deepEqual([...new Set(calls.filter(u=>u.includes('/map-')))].sort(),required.slice().sort(),'Only the requested geometry may be downloaded on entry');
 if(!legacy&&required.length)assert(calls.indexOf(required[0])<calls.indexOf(m.geometry.startup.at(-1)),'Map waits for the metadata waterfall');
 const transient=m.geometry.chunks.find(c=>c.ranges[0][0]===1700),transientUrl=legacy?transient.fallback[0]:transient.urls[0];failures.set(transientUrl,1);const recovered=[];api.show(1700,y=>recovered.push(y));for(let n=0;n<200&&!recovered.length;n++)await new Promise(r=>setTimeout(r,10));assert.deepEqual(recovered,[1700],'Transient failure should recover without a click');assert.equal(calls.filter(u=>u===transientUrl).length,2);
 const translated=[];api.show(1910,y=>translated.push(y));assert.equal(api.pendingYear,1910);api.show(api.pendingYear??610,y=>translated.push(y));for(let n=0;n<200&&!translated.length;n++)await new Promise(r=>setTimeout(r,10));assert.deepEqual(translated,[1910],'Language change lost a pending year');assert.equal(api.pendingYear,null);
 const seen=[];api.show(1910,y=>seen.push(y));api.show(2026,y=>seen.push(y));for(let n=0;n<200&&!seen.length;n++)await new Promise(r=>setTimeout(r,10));assert.deepEqual(seen,[2026],'An older request replaced the chosen year');assert.equal(api.pendingYear,null);
 const count=calls.length;assert(api.show(2026,()=>{}));assert.equal(calls.length,count,'Cached year fetched again');
 const b=m.geometry.chunks.find(c=>c.ranges[0][0]===1850);failures.set(legacy?b.fallback[0]:b.urls[0],2);api.show(1850,y=>seen.push(y));for(let n=0;n<200&&status.disabled;n++)await new Promise(r=>setTimeout(r,10));assert(!status.disabled&&!status.hidden,'Persistent failure must provide retry');status.onclick();for(let n=0;n<200&&!seen.includes(1850);n++)await new Promise(r=>setTimeout(r,10));assert(seen.includes(1850));assert(status.hidden);
 assert.equal(timers.size,0,'Completed requests leave timeout timers running');
 assert(maxRequests<=4,'Too many concurrent network requests');
}
(async()=>{await require('./loader-locale-test.cjs')();await require('./loader-scheduling-test.cjs')();await require('./loader-runtime-test.cjs')();await loaderTest();await loaderTest(true);await loaderTest(false,'startup');await loaderTest(false,'runtime');await loaderTest(false,'',-500);await loaderTest(false,'',-350000);console.log(JSON.stringify({pass:true,geometryYears:years.length,ancientDates:earlyYears.length,coldBands,startupBytes:size(m.startupAssets),largestSelectedYear:Math.max(...sizes.map(s=>s.bytes)),checks:'lossless annual, ancient and legacy geometry, 609/610 continuity, all languages, nonblocking regional locale, gzip and fallback, early metadata, latest-year cancellation, bounded concurrency, transient recovery, resumable startup and runtime retry, no duplicate runtime, cleared timers, first Earth priority, direct initial year'}));})().catch(e=>{console.error(e);process.exitCode=1;});
