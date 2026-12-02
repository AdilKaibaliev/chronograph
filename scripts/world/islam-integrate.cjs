'use strict';
const prophetic=require('./islam-campaigns.cjs'),caliphs=require('./caliphate-events.cjs'),additions=require('./caliphate-additions.cjs');
const aliases={'islam-hudaybiyya':'atlas-628','islam-mecca':'atlas-630','islam-karbala':'atlas-680','islam-baghdad-1258':'atlas-1258'};
module.exports=c=>{
 Object.assign(c.sources,prophetic.sources,caliphs.sources,additions.sources);
 for(const record of [...prophetic.events,...caliphs.events,...additions.events]){
  const id=record.replaces||aliases[record.id]||record.id,existing=c.events.find(e=>e.id===id),e={...structuredClone(record),id};
  delete e.replaces;
  if(existing)Object.assign(existing,e);else c.events.push(e);
 }
 const marked={
  'atlas-751':['abbasid','battle'],'atlas-1071':['seljuk','battle'],'atlas-1260':['mamluk','battle'],
  'late-bursa-1326':['ottoman','siege'],'late-ankara-1402':['ottoman','battle'],
  'early-chaldiran-1514':['ottoman','battle'],'early-baghdad-1534':['ottoman','capture'],
  'early-marjdabiq-1516':['ottoman','battle'],'early-tunis-1574':['ottoman','siege']
  ,'late-constantinople-1453':['ottoman','siege'],'early-mohacs-1526':['ottoman','battle'],'early-cairo-1517':['ottoman','battle'],'1789-vienna':['ottoman','siege']
 };
 for(const [id,[islamicEra,militarySymbol]]of Object.entries(marked)){const e=c.events.find(e=>e.id===id);if(e)Object.assign(e,{islamicEra,militarySymbol});}
 // The annual interface keeps one event with alternative dates, rather than
 // inventing three separate campaigns or a four-year continuous war.
 c.islamicCampaigns={version:1,personalInventory:'Ibn Hisham: 27',personalCount:29,events:c.events.filter(e=>e.islamicEra).map(e=>e.id)};
 return require('./islam-routes.cjs').apply(c);
};
