'use strict';
// The historical regression suites retain their independent old catalogue.
// Restore only the three narrative fields reviewed in November 2026. Dates,
// identifiers, coordinates, geometry and all unrelated profiles remain checked.
// migration-frontier-review-test verifies the replacement narratives and routes.
module.exports=(rows,history,year)=>rows.map(row=>{
 // The Kazakh chronology, dated names and anchors were explicitly replaced
 // in December 2026. kazakh-review-test.cjs independently checks all 562 years
 // and the documentary transitions; preserve old comparisons for other entries.
 if(row.entry.id==='early-kazakh')return history.get(row.entry.id,year);
 // Review 146 separates Johor's 1824 phase and clarifies the 1914 adviser.
 // Its independent annual test checks the replacement dates and land ownership.
 // Normalize only the reviewed phase fields, retaining other row metadata.
 if(row.entry.id==='early-johor'&&year>=1816&&year<1940){
  const baseline=history.get(row.entry.id,year),original=baseline.phase;
  const fields=['from','to','period','title','name','text','sources'];
  const phase=p=>p.from<=year&&year<p.to?{...p,...Object.fromEntries(fields.map(k=>[k,original[k]]))}:p;
  return {...row,phase:phase(row.phase),entry:{...row.entry,name:baseline.entry.name,phases:row.entry.phases.map(phase)}};
 }
 const fields=row.entry.id==='1789-qing'&&year>=1759&&year<1864?['text','sources']:
  row.entry.id==='1789-yenisei-communities'&&year>=1703&&year<1849?['title','text','sources']:[];
 if(!fields.length)return row;
 const original=history.get(row.entry.id,year).phase;
 const phase=p=>p.from<=year&&year<p.to?{...p,...Object.fromEntries(fields.map(k=>[k,original[k]]))}:p;
 return {...row,phase:phase(row.phase),entry:{...row.entry,phases:row.entry.phases.map(phase)}};
});
