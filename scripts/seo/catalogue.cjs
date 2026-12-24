'use strict';
const assert=require('node:assert/strict'),z=require('node:zlib');
const codec=require('./data-codec.cjs');

// Internal review logs are retained in the source and lossless archive.
// Search, comparisons, boundary evidence, dated data and citations stay live.
function forReader(data,runtime){
 const world={...data.WORLD_HISTORY,cartography:{...data.WORLD_HISTORY.cartography}};
 const archive={};
 for(const k in world){
  if(!/(?:Review\d*|Decisions)$/.test(k)&&k!=='sharedFrontiers')continue;
  assert(!new RegExp('\\b'+k+'\\b').test(runtime),'Live property cannot be archived: '+k);
  archive[k]=world[k];delete world[k];
 }
 assert(!/\boutlinePolicy\b/.test(runtime),'Live cartographic policy');
 const {outlinePolicy}=world.cartography;
 delete world.cartography.outlinePolicy;
 assert.deepStrictEqual({...world,...archive,cartography:{...world.cartography,outlinePolicy}}, {...data.WORLD_HISTORY,cartography:{...data.WORLD_HISTORY.cartography}});
 return {...data,WORLD_HISTORY:world};
}

// These three lookups repeat thousands of the same area names. Store their
// insertion order as indices and reconstruct the original keys on arrival.
function compact(world){
 const ids=new Map([...world.areas,...world.outlines].map((a,i)=>[a.id,i]));
 function indexed(map){
  const keys=[],values=[];
  for(const [key,value]of Object.entries(map)){
   // A few historic aliases have no current area row. Keep their name.
   keys.push(ids.get(key)??key);values.push(value);
  }
  return [keys,values];
 }
 const display=world.displayCartography;
 world.cartography.areas=indexed(world.cartography.areas);
 display.areas=indexed(display.areas);
 display.labels=indexed(display.labels);
}

// Also embedded verbatim in the browser. The payloads are independently
// decompressible so the first response can be parsed while others download.
function assemble([strings,metadata,records,geo]){
 const {lists,data}=metadata,{coast,world}=geo;
 if(!Array.isArray(strings)||!Array.isArray(lists)||!world||!records?.areas)throw Error('Invalid atlas catalogue');
 Object.assign(world,records);
 const rows=world.areas.concat(world.outlines);
 function keyed([keys,values]){
  const result={};
  for(let i=0;i<keys.length;i++){
   const key=keys[i];result[typeof key==='string'?key:rows[key].id]=values[i];
  }
  return result;
 }
 const display=world.displayCartography;
 world.cartography.areas=keyed(world.cartography.areas);
 display.areas=keyed(display.areas);
 display.labels=keyed(display.labels);
 data.WORLD_HISTORY=world;
 return {format:'atlas-strings-v1',strings,lists,data,coast};
}

function encode(raw,runtime){
 const input=forReader(raw,runtime);
 const {strings,lists,data,coast}=codec.encode(input),world=data.WORLD_HISTORY;
 compact(world);
 const records={};
 for(const k of ['entries','events','areas','outlines']){records[k]=world[k];world[k]=null;}
 data.WORLD_HISTORY=null;
 const buffers=[strings,{lists,data},records,{coast,world}].map(part=>z.gzipSync(JSON.stringify(part),{level:9}));
 const restored=codec.decode(assemble(buffers.map(b=>JSON.parse(z.gunzipSync(b)))));
 assert.equal(JSON.stringify(restored),JSON.stringify(input),'Multilingual live catalogue round trip');
 return buffers;
}
module.exports={encode,assemble,forReader};
