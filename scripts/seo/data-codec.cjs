'use strict';
const rings=require('./ring-codec.cjs');
// Repeated prose is shared on the wire only. Decoding restores the complete
// catalogue, including every language, without introducing mutable aliases.
function encode(data){
 const counts=new Map(),listCounts=new Map(),columns=new Map();
 // Recurring titles, dates and source lists are often shorter than the
 // individual prose threshold. Only flat, immutable string values qualify.
 const textList=v=>Array.isArray(v)&&v.length>=2&&v.length<16&&v.every(s=>typeof s==='string');
 function count(v){
  if(typeof v==='string'&&v.length>=48)counts.set(v,(counts.get(v)||0)+1);
  else if(v&&typeof v==='object'){
   if(textList(v)){
    const key=JSON.stringify(v);if(key.length>28)listCounts.set(key,(listCounts.get(key)||0)+1);
    // Column order in the parallel translations is stable. Grouping prose by
    // language lets gzip reuse words without changing any translation or ID.
    if(v.length===3)for(let i=0;i<3;i++)if(v[i].length>=48&&!columns.has(v[i]))columns.set(v[i],i);
   }
   for(const x of Object.values(v))count(x);
  }
 }
 count(data);const strings=[...counts].filter(([s,n])=>n>1||columns.has(s)&&s.length>=100).map(([s])=>s);
 strings.sort((a,b)=>(columns.get(a)??3)-(columns.get(b)??3));
 const ids=new Map(strings.map((s,i)=>[s,i]));
 const keys=[...listCounts].filter(([,n])=>n>1).map(([k])=>k),listIds=new Map(keys.map((key,i)=>[key,i]));
 function pack(v){
  if(typeof v==='string'&&ids.has(v))return {$atlasString:ids.get(v)};
  if(Array.isArray(v)){
   if(textList(v)){const id=listIds.get(JSON.stringify(v));if(id!==undefined)return {$atlasList:id};}
   return v.map(pack);
  }
  if(v&&typeof v==='object'){
   if(Object.hasOwn(v,'$atlasString')||Object.hasOwn(v,'$atlasList'))throw Error('Reserved data key');
   return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,pack(x)]));
  }
  return v;
 }
 const bundle={format:'atlas-strings-v1',strings,lists:keys.map(k=>JSON.parse(k).map(pack)),data:pack(data)};
 const cart=bundle.data.WORLD_HISTORY?.displayCartography;
 if(cart?.land){bundle.coast=rings.coastline(cart.land);cart.land=null;}
 return bundle;
}
function decode(bundle){
 if(bundle.format!=='atlas-strings-v1')return bundle;
 function unpack(v){
  if(!v||typeof v!=='object')return v;
  if(Number.isInteger(v.$atlasString)){const s=bundle.strings[v.$atlasString];if(typeof s!=='string')throw Error('Invalid string reference');return s;}
  if(Number.isInteger(v.$atlasList))return bundle.lists[v.$atlasList].slice();
  for(const k of Object.keys(v))v[k]=unpack(v[k]);return v;
 }
 if(bundle.lists)unpack(bundle.lists);
 const data=unpack(bundle.data);
 if(bundle.coast)data.WORLD_HISTORY.displayCartography.land=rings.expand(bundle.coast);
 return data;
}
module.exports={encode,decode};
