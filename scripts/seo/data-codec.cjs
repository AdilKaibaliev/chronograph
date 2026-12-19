'use strict';
const rings=require('./ring-codec.cjs');
// Repeated prose is shared on the wire only. Decoding restores the complete
// catalogue, including every language, without introducing mutable aliases.
function encode(data){
 const counts=new Map();
 function count(v){if(typeof v==='string'&&v.length>=48)counts.set(v,(counts.get(v)||0)+1);else if(v&&typeof v==='object')for(const x of Object.values(v))count(x);}
 count(data);const strings=[...counts].filter(([,n])=>n>1).map(([s])=>s),ids=new Map(strings.map((s,i)=>[s,i]));
 function pack(v){if(typeof v==='string'&&ids.has(v))return {$atlasString:ids.get(v)};if(Array.isArray(v))return v.map(pack);if(v&&typeof v==='object'){if(Object.hasOwn(v,'$atlasString'))throw Error('Reserved data key');return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,pack(x)]));}return v;}
 const bundle={format:'atlas-strings-v1',strings,data:pack(data)};
 const cart=bundle.data.WORLD_HISTORY?.displayCartography;
 if(cart?.land){bundle.coast=rings.coastline(cart.land);cart.land=null;}
 return bundle;
}
function decode(bundle){
 if(bundle.format!=='atlas-strings-v1')return bundle;
 function unpack(v){if(!v||typeof v!=='object')return v;if(Number.isInteger(v.$atlasString)){const s=bundle.strings[v.$atlasString];if(typeof s!=='string')throw Error('Invalid string reference');return s;}for(const k of Object.keys(v))v[k]=unpack(v[k]);return v;}
 const data=unpack(bundle.data);
 if(bundle.coast)data.WORLD_HISTORY.displayCartography.land=rings.expand(bundle.coast);
 return data;
}
module.exports={encode,decode};
