'use strict';
// Detailed topic annotations are opt-in; ordinary political geography and the
// shared world event catalogue remain available in the general atlas.
const ChronographKyrgyzTheme=(()=>{
 const dedicatedEvents=new Set([
  '1789-yenisei-kyrgyz-deportation',
  'atlas-648','atlas-758','atlas-982','atlas-1154','atlas-1270','atlas-1295',
  'atlas-820','atlas-840','atlas-847','atlas-860',
  'atlas-1207','atlas-1218','atlas-1273','atlas-1293'
 ]);
 function detailEvent(event){
  const id=typeof event==='string'?event:event?.id;
  return typeof id==='string'&&(id.startsWith('ky-')||id.startsWith('kyrgyz-witness-')||dedicatedEvents.has(id));
 }
 function detailMarker(entry){return !!entry?.kyrgyzHistory&&entry.kind!=='state';}
 function eventVisible(event,enabled){return !!enabled||!detailEvent(event);}
 function markerVisible(entry,enabled){return !!enabled||!detailMarker(entry);}
 function ancientVisible(record,enabled){return !!enabled||!record?.kyrgyz;}
 return Object.freeze({detailEvent,detailMarker,eventVisible,markerVisible,ancientVisible});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ChronographKyrgyzTheme;
