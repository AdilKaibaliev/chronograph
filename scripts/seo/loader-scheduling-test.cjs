'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),z=require('node:zlib');
const tick=()=>new Promise(resolve=>setTimeout(resolve,2));
async function until(check,message){for(let i=0;i<250;i++){if(check())return;await tick();}assert.fail(message);}
function fixture(initialYear=610){
 const payloads=new Map(),calls=[],active=new Set(),timers=new Set(),nodes=[],errors=[];let maximum=0;
 function parts(name,value,count=1){const bytes=z.gzipSync(JSON.stringify(value)),width=Math.ceil(bytes.length/count),urls=[];for(let i=0;i<count;i++){const url=name+i;urls.push(url);payloads.set(url,bytes.subarray(i*width,Math.min(bytes.length,(i+1)*width)));}return urls;}
 const startup=parts('metadata',{format:'atlas-strings-v1',strings:[],data:{marker:'metadata-ready'}},5);
 const chunks=[
  {url:'base0',urls:parts('base',[[0,[[1,2]]]]),ids:[0],fallback:[],ranges:[[610,611]]},
  {url:'prev0',urls:parts('prev',[[1,[[4,5]]]]),ids:[1],fallback:[],ranges:[[900,1000]]},
  {url:'old0',urls:parts('old',[[1,Array.from({length:100},(_,i)=>[i,i+1])]],6),ids:[1],fallback:[],ranges:[[1000,1100]]},
  {url:'next0',urls:parts('next',[[1,[[6,7]]]]),ids:[1],fallback:[],ranges:[[1100,1200]]},
  {url:'new0',urls:parts('new',[[2,[[3,4]]]]),ids:[2],fallback:[],ranges:[[2000,2100]]},
  {url:'shared0',urls:parts('shared',[[3,[[5,6]]]]),ids:[3],fallback:[],ranges:[[1000,1100],[2000,2100]]}
 ];
 const body={dataset:{},setAttribute(){},removeAttribute(){},append(node){nodes.push(node);if(node.src)queueMicrotask(()=>node.onload());}};
 const context={window:{},document:{body,documentElement:{lang:'en'},getElementById(){return null;},createElement(){return {style:{},setAttribute(){},remove(){}};}},location:{search:'?lang=en&year='+initialYear},URLSearchParams,AbortController,Blob,Response,DecompressionStream,Date,console:{error(...value){errors.push(value);}},
  setTimeout(callback,ms){assert([45000,60000].includes(ms));const id=setTimeout(callback,ms);timers.add(id);return id;},clearTimeout(id){timers.delete(id);clearTimeout(id);},
  fetch(url,{signal}){return new Promise((resolve,reject)=>{const call={url,aborted:false,done:false};calls.push(call);active.add(call);maximum=Math.max(maximum,active.size);const finish=()=>{if(call.done)return false;call.done=true;active.delete(call);signal.removeEventListener('abort',abort);return true;};function abort(){if(finish()){call.aborted=true;reject(Object.assign(Error('Cancelled'),{name:'AbortError'}));}}call.complete=()=>{if(finish())resolve(new Response(payloads.get(url)));};signal.addEventListener('abort',abort,{once:true});if(signal.aborted)abort();});}
 };
 vm.runInNewContext(fs.readFileSync('scripts/seo/loader.js','utf8')+'('+JSON.stringify({count:4,chunks,startup,fallback:[]})+',[]);',context);
 return {context,body,calls,active,timers,errors,get maximum(){return maximum;},api:context.window.CHRONOGRAPH_LOADER,complete(test){for(const call of [...active])if(test(call.url))call.complete();}};
}
module.exports=async function testScheduling(){
 // Deep links start small base geometry and metadata before a large dated map.
 const boot=fixture(1000);await until(()=>boot.calls.length===4,'Initial fetch slots');
 assert.deepEqual(boot.calls.map(c=>c.url),['base0','metadata0','metadata1','metadata2']);
 for(let i=0;i<40&&!boot.context.window.CHRONOGRAPH_DATA;i++){boot.complete(url=>url==='base0'||url.startsWith('metadata'));await tick();}
 assert.equal(boot.context.window.CHRONOGRAPH_DATA.marker,'metadata-ready','Metadata decoding overlaps pending dated geometry');
 assert.notEqual(boot.body.dataset.atlasReady,'true','Never announce ready before selected geometry exists');
 for(let i=0;i<100&&boot.body.dataset.atlasReady!=='true';i++){boot.complete(()=>true);await tick();}
 await boot.api.ready;assert.equal(boot.body.dataset.atlasReady,'true');assert.equal(boot.timers.size,0);

 // Adjacent, confirmed steps should work in either direction. A single
 // jump, slider preview, or data-saving connection must not fetch extra maps.
 const steps=fixture(1004);
 for(let i=0;i<100&&steps.body.dataset.atlasReady!=='true';i++){steps.complete(()=>true);await tick();}
 await steps.api.ready;
 steps.api.preview(1001);steps.api.show(1003,()=>{});await tick();
 assert(!steps.calls.some(c=>c.url==='prev0'));
 steps.api.show(1002,()=>{});await until(()=>steps.calls.some(c=>c.url==='prev0'),'Reverse step near period edge');
 steps.complete(()=>true);await tick();
 steps.api.show(1097,()=>{});steps.api.show(1098,()=>{});await until(()=>steps.calls.some(c=>c.url==='next0'),'Forward manual step near period edge');
 steps.complete(()=>true);await tick();assert.equal(steps.timers.size,0);
 const warm=fixture(1000);
 for(let i=0;i<100&&warm.body.dataset.atlasReady!=='true';i++){warm.complete(()=>true);await tick();}
 await warm.api.ready;
 const {context}=warm;
 warm.api.show(1099,()=>{});await tick();
 assert(!warm.calls.some(c=>c.url==='next0'));
 context.document.getElementById=id=>id==='playBtn'?{getAttribute:()=> 'true'}:null;
 warm.api.preview(1099);await tick();
 assert(!warm.calls.some(c=>c.url==='next0'));
 context.window.navigator={connection:{saveData:true}};
 warm.api.preview(1099);warm.api.show(1099,()=>{});await tick();
 assert(!warm.calls.some(c=>c.url==='next0'));
 context.window.navigator.connection.saveData=false;
 warm.api.show(1099,()=>{});await until(()=>warm.calls.some(c=>c.url==='next0'),'Prefetch next band during playback');
 warm.complete(()=>true);await tick();
 const visible=[];warm.api.show(1100,y=>visible.push(y));
 await until(()=>visible.length===1,'Previously prefetched geometry is applied at its date');
 assert.deepEqual(visible,[1100]);assert.equal(warm.calls.filter(c=>c.url==='next0').length,1);
 assert.equal(warm.timers.size,0);

 // A selection abandons both active and queued requests of the previous year.
 const f=fixture();for(let i=0;i<100&&f.body.dataset.atlasReady!=='true';i++){f.complete(()=>true);await tick();}await f.api.ready;
 const rendered=[];f.api.show(1000,y=>rendered.push(y));await until(()=>f.calls.filter(c=>c.url.startsWith('old')).length===4,'Old date fills four slots');
 f.api.preview(2000);await tick();assert.equal(f.api.pendingYear,2000);assert(!f.calls.some(c=>c.url==='new0'),'Scrubbing previews must not start new downloads');assert.deepEqual(rendered,[]);
 f.api.show(2000,y=>rendered.push(y));await until(()=>f.calls.some(c=>c.url==='new0'),'Latest year must start without waiting for abandoned transfers');
 assert.equal(f.calls.filter(c=>c.url.startsWith('old')&&c.aborted).length,4);
 assert(!f.calls.some(c=>c.url==='old4'||c.url==='old5'),'Queued obsolete parts must never reach the network');
 assert(!f.calls.some(c=>c.url==='shared0'&&c.aborted),'Keep chunks shared by the old and new years');
 f.complete(()=>true);await until(()=>rendered.length===1,'Latest year renders');assert.deepEqual(rendered,[2000]);assert.equal(f.api.pendingYear,null);

 // Returning immediately to the cancelled year starts new work, not its rejected promise.
 f.api.show(1000,y=>rendered.push(y));for(let i=0;i<100&&!rendered.includes(1000);i++){f.complete(()=>true);await tick();}
 assert.deepEqual(rendered,[2000,1000]);assert.equal(f.calls.filter(c=>c.url==='shared0').length,1,'Shared completed geometry is reused');
 assert.equal(f.calls.filter(c=>c.url==='old4').length,1);assert.equal(f.calls.filter(c=>c.url==='old5').length,1);
 assert(f.maximum<=4,'Cancellation must preserve the network concurrency limit');assert.equal(f.timers.size,0);assert.equal(f.errors.length,0,'Obsolete requests must not surface as loading errors');
 const preview=fixture();for(let i=0;i<100&&preview.body.dataset.atlasReady!=='true';i++){preview.complete(()=>true);await tick();}await preview.api.ready;
 const stale=[];preview.api.show(1000,y=>stale.push(y));await until(()=>preview.calls.some(c=>c.url==='old0'),'Pending preview date');preview.api.preview(1001);
 for(let i=0;i<100;i++){preview.complete(()=>true);await tick();}
 assert.deepEqual(stale,[],'A completed old load must not reset the slider while a new year is being previewed');assert.equal(preview.api.pendingYear,1001);assert(preview.api.show(1001,()=>{}),'Shared preview geometry should already be cached');assert.equal(preview.timers.size,0);
 console.log(JSON.stringify({pass:true,checks:'metadata first, exact-date readiness, stale active and queued request cancellation, request-free preview, no stale render after preview, shared chunks, reselect cancelled date, bounded concurrency, cleared timers'}));
};
if(require.main===module)module.exports().catch(error=>{console.error(error);process.exitCode=1;});
