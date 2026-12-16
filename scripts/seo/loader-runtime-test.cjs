'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),z=require('node:zlib');
module.exports=async function testRuntimeTimeout(){
 const timers=new Map(),nodes=[],errors=[];let timerId=0,stall=true;
 const body={dataset:{},setAttribute(){},removeAttribute(){},append(node){nodes.push(node);if(node.src&&!(node.src==='runtime-main'&&stall))queueMicrotask(()=>node.onload?.());}};
 const context={window:{},document:{body,documentElement:{lang:'en'},getElementById(){return null;},createElement(){return {style:{},setAttribute(){},remove(){this.removed=true;}};}},location:{search:'?lang=en&year=610'},URLSearchParams,AbortController,Blob,Response,DecompressionStream,Date,console:{error(...args){errors.push(args);}},
  setTimeout(fn,ms){assert.equal(ms,45000);const id=++timerId;timers.set(id,fn);return id;},clearTimeout(id){timers.delete(id);},
  async fetch(){return new Response(z.gzipSync(JSON.stringify({format:'atlas-strings-v1',strings:[],data:{}})));}
 };
 vm.runInNewContext(fs.readFileSync('scripts/seo/loader.js','utf8')+'({count:0,chunks:[],startup:["metadata"],fallback:[]},["runtime-vendor","runtime-main"]);',context);
 for(let i=0;i<250&&!nodes.some(n=>n.src==='runtime-main');i++)await new Promise(resolve=>setTimeout(resolve,2));
 const failed=nodes.find(n=>n.src==='runtime-main');assert(failed,'Runtime download began');assert.equal(timers.size,1,'Only the stalled script deadline remains');
 const lateOnload=failed.onload;[...timers.values()][0]();await context.window.CHRONOGRAPH_LOADER.ready;
 const status=nodes.find(n=>n.id==='atlasLoadStatus');assert(failed.removed,'Timed-out script is removed');assert.equal(failed.onload,null);assert.equal(failed.onerror,null);assert.equal(timers.size,0);
 assert.notEqual(body.dataset.atlasReady,'true');assert(!status.disabled&&!status.hidden,'Timeout offers a working Retry instead of an indefinite splash');
 lateOnload();assert.notEqual(body.dataset.atlasReady,'true','Late callbacks cannot mark failed initialization as ready');
 stall=false;await status.onclick();assert.equal(body.dataset.atlasReady,'true');assert.equal(nodes.filter(n=>n.src==='runtime-vendor').length,1,'Already executed dependency is not repeated');assert.equal(nodes.filter(n=>n.src==='runtime-main').length,2,'Retry reloads only the failed script');assert.equal(errors.length,1);assert.equal(timers.size,0);
 console.log(JSON.stringify({pass:true,checks:'bounded runtime download, removed failed script, timeout retry, late callback ignored, no duplicate successful dependency, cleared timers'}));
};
if(require.main===module)module.exports().catch(error=>{console.error(error);process.exitCode=1;});
