'use strict';
const fs=require('node:fs'),vm=require('node:vm'),z=require('node:zlib'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const m=JSON.parse(fs.readFileSync('verification-seo-build.json')),decode=urls=>JSON.parse(z.gunzipSync(Buffer.concat(urls.map(u=>fs.readFileSync('public'+u))))),startup=decode(m.geometry.startup);
const html=fs.readFileSync('index.html','utf8'),prefix='const WORLD_HISTORY=',i=html.indexOf(prefix)+prefix.length,full=JSON.parse(html.slice(i,html.indexOf(';\n',i))),core=require('../world/core.js');
const original=core.createWorldHistory(full),size=urls=>[...new Set(urls)].reduce((n,u)=>n+m.assets.find(a=>a.url===u).bytes,0),digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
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
const sizes=years.map(y=>({year:y,bytes:size([...m.startupAssets,...m.geometry.chunks.filter(c=>c.ranges.some(r=>r[0]<=y&&y<r[1])||c.ranges.some(r=>r[0]<=610&&610<r[1])).flatMap(c=>c.urls)])}));assert(size(m.startupAssets)<10000000);assert(sizes.every(s=>s.bytes<18000000),'Startup budget');
const publicHtml=fs.readFileSync('public/index.html','utf8');for(const src of m.runtimes)assert(publicHtml.includes('<link rel="preload" as="script" href="'+src+'">'),'Runtime discovered only after all geometry downloads');
assert(publicHtml.includes('body:not([data-atlas-ready="true"]) .app{visibility:hidden;pointer-events:none}'),'Never flash the embedded 624 snapshot before the requested date');
assert(publicHtml.includes('body[data-atlas-ready="true"] #atlasBootScreen{display:none}'));
async function loaderTest(legacy=false,bootFailure=''){
 const timers=new Set(),nodes=[],calls=[],failures=new Map(),errors=[];let activeRequests=0,maxRequests=0,runtimeFails=bootFailure==='runtime'?1:0;
 if(bootFailure==='startup')failures.set(m.geometry.startup[0],2);
 const body={dataset:{},append(n){nodes.push(n);if(n.src){if(runtimeFails&&n.src===m.runtimes[1]){runtimeFails--;Promise.resolve().then(()=>n.onerror());return;}if(legacy&&n.src.includes('atlas-data-'))vm.runInContext(fs.readFileSync('public'+n.src,'utf8'),ctx);Promise.resolve().then(()=>n.onload());}},setAttribute(){},removeAttribute(){}},context={window:{},document:{body,documentElement:{lang:'ru'},createElement(){return {style:{},setAttribute(){},remove(){}};}},location:{search:'?year=610',reload(){throw Error('Retry must not reload the page');}},URLSearchParams,AbortController,Blob,Response,DecompressionStream:legacy?undefined:DecompressionStream,console:{error(...v){errors.push(v);}},Date,setTimeout(fn,ms){assert([45000,60000].includes(ms));const id=setTimeout(fn,ms);timers.add(id);return id;},clearTimeout(id){timers.delete(id);clearTimeout(id);}};
 // Deliberately provide no AbortSignal.timeout, as in older DS-capable browsers.
 context.fetch=async (url,options)=>{assert(options?.signal instanceof AbortSignal,'Every data request needs cancellation');calls.push(url);activeRequests++;maxRequests=Math.max(maxRequests,activeRequests);try{await new Promise(r=>setTimeout(r,2));if(failures.get(url)>0){failures.set(url,failures.get(url)-1);return new Response('',{status:503});}return new Response(fs.readFileSync('public'+url));}finally{activeRequests--;}};
 const ctx=vm.createContext(context);vm.runInContext(fs.readFileSync('scripts/seo/loader.js','utf8')+'('+JSON.stringify(m.geometry)+','+JSON.stringify(m.runtimes)+');',ctx);const api=context.window.CHRONOGRAPH_LOADER;await api.ready;
 const status=nodes.find(n=>n.id==='atlasLoadStatus');
 if(bootFailure){assert.notEqual(body.dataset.atlasReady,'true');assert(!status.disabled&&!status.hidden,'Startup failure offers Retry');await status.onclick();if(!legacy)for(const u of m.geometry.startup.slice(bootFailure==='startup'?1:0))assert.equal(calls.filter(x=>x===u).length,1,'Successful startup part re-downloaded');assert.equal(nodes.filter(n=>n.src===m.runtimes[0]).length,1,'Successful runtime executed twice');assert.equal(errors.length,1);}
 assert.equal(body.dataset.atlasReady,'true');
 const transient=m.geometry.chunks.find(c=>c.ranges[0][0]===1700),transientUrl=legacy?transient.fallback[0]:transient.urls[0];failures.set(transientUrl,1);const recovered=[];api.show(1700,y=>recovered.push(y));for(let n=0;n<200&&!recovered.length;n++)await new Promise(r=>setTimeout(r,10));assert.deepEqual(recovered,[1700],'Transient failure should recover without a click');assert.equal(calls.filter(u=>u===transientUrl).length,2);
 const translated=[];api.show(1910,y=>translated.push(y));assert.equal(api.pendingYear,1910);api.show(api.pendingYear??610,y=>translated.push(y));for(let n=0;n<200&&!translated.length;n++)await new Promise(r=>setTimeout(r,10));assert.deepEqual(translated,[1910],'Language change lost a pending year');assert.equal(api.pendingYear,null);
 const seen=[];api.show(1910,y=>seen.push(y));api.show(2026,y=>seen.push(y));for(let n=0;n<200&&!seen.length;n++)await new Promise(r=>setTimeout(r,10));assert.deepEqual(seen,[2026],'An older request replaced the chosen year');assert.equal(api.pendingYear,null);
 const count=calls.length;assert(api.show(2026,()=>{}));assert.equal(calls.length,count,'Cached year fetched again');
 const b=m.geometry.chunks.find(c=>c.ranges[0][0]===1850);failures.set(legacy?b.fallback[0]:b.urls[0],2);api.show(1850,y=>seen.push(y));for(let n=0;n<200&&status.disabled;n++)await new Promise(r=>setTimeout(r,10));assert(!status.disabled&&!status.hidden,'Persistent failure must provide retry');status.onclick();for(let n=0;n<200&&!seen.includes(1850);n++)await new Promise(r=>setTimeout(r,10));assert(seen.includes(1850));assert(status.hidden);
 assert.equal(timers.size,0,'Completed requests leave timeout timers running');
 assert(maxRequests<=4,'Too many concurrent network requests');
}
(async()=>{await loaderTest();await loaderTest(true);await loaderTest(false,'startup');await loaderTest(false,'runtime');console.log(JSON.stringify({pass:true,geometryYears:years.length,coldBands,startupBytes:size(m.startupAssets),largestSelectedYear:Math.max(...sizes.map(s=>s.bytes)),checks:'lossless annual geometry with cold-start bands, dates, gzip and fallback, latest request wins, bounded concurrency, transient recovery, resumable startup and runtime retry, no duplicate runtime, cleared timers'}));})().catch(e=>{console.error(e);process.exitCode=1;});
