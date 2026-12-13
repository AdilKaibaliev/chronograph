'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),z=require('node:zlib');
module.exports=async function testLocaleLoading(){
 for(const mode of ['regional','unavailable','explicit','saved']){
  const handlers=new Map(),timers=new Set(),body={dataset:{},setAttribute(){},removeAttribute(){},append(n){if(n.src)queueMicrotask(()=>n.onload());}};
  let waited=false,requests=0;
  const context={window:{},document:{body,documentElement:{lang:'en'},getElementById(){return {addEventListener(t,fn){handlers.set(t,fn);},removeEventListener(t){handlers.delete(t);}};},createElement(){return {style:{},setAttribute(){},remove(){}};}},location:{search:mode==='explicit'?'?lang=ru':''},localStorage:{getItem(){return mode==='saved'?'ky':null;}},URLSearchParams,AbortController,Blob,Response,DecompressionStream,Date,console,
   setTimeout(fn,ms){assert([2000,45000,60000].includes(ms));if(ms===2000)waited=true;const id=setTimeout(fn,ms===2000?20:ms);timers.add(id);return id;},clearTimeout(id){timers.delete(id);clearTimeout(id);},
   async fetch(){requests++;if(mode==='regional'){context.window.chronographRegionalLanguage='ky';handlers.get('load')?.();}return new Response(z.gzipSync(JSON.stringify({format:'atlas-strings-v1',strings:[],data:{}})));}};
  vm.runInNewContext(fs.readFileSync('scripts/seo/loader.js','utf8')+'('+JSON.stringify({count:0,chunks:[],startup:['metadata'],fallback:[]})+',["runtime"]);',context);
  await context.window.CHRONOGRAPH_LOADER.ready;
  assert.equal(body.dataset.atlasReady,'true',mode);assert.equal(requests,1);assert.equal(timers.size,0,mode+' timer leak');assert.equal(handlers.size,0);
  assert.equal(waited,['regional','unavailable'].includes(mode),'Explicit language must not wait for geolocation');
  if(mode==='regional')assert.equal(context.window.chronographRegionalLanguage,'ky');
 }
};
