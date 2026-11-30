'use strict';
const ChronographClassroom={
 validYear(value){return Number.isInteger(value)&&value!==0&&value>=-350000&&value<=2026;},
 previousYear(value){return value===1?-1:Math.max(-350000,value-1);},
 validView(v){return v&&Number.isFinite(v.scale)&&v.scale>=.5&&v.scale<=2048&&Number.isFinite(v.tx)&&Number.isFinite(v.ty)&&Math.abs(v.tx)<=4000000&&Math.abs(v.ty)<=4000000;},
 // Liang–Barsky clipping includes journeys crossing the view even when both
 // endpoints lie outside it. Coordinates are projected before this test.
 segmentInBox(a,b,box){
  const dx=b[0]-a[0],dy=b[1]-a[1],p=[-dx,dx,-dy,dy],q=[a[0]-box[0],box[2]-a[0],a[1]-box[1],box[3]-a[1]];let lo=0,hi=1;
  for(let i=0;i<4;i++){if(p[i]===0){if(q[i]<0)return false;}else{const t=q[i]/p[i];if(p[i]<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>hi)return false;}}return true;
 },
 inView(e,box,project){
  const inside=p=>{const [x,y]=project(p);return x>=box[0]&&x<=box[2]&&y>=box[1]&&y<=box[3];};
  const places=(e.mapPlaces||[]).map(p=>p[0]);if(e.coord)places.push(e.coord);if(places.some(inside))return true;
  return (e.routes||[e.route]).filter(Boolean).some(route=>route.some((p,i)=>i&&this.segmentInBox(project(route[i-1]),project(p),box)));
 },
 candidates(world,ancient,study,year,span=0){
  const ordinal=y=>y<0?y+1:y,centre=ordinal(year);
  const out=[],seen=new Set(),add=(e,source,exclusive=false)=>{
   const from=e.from??e.year,to=exclusive?(e.to===1?-1:e.to-1):(e.to??e.year??from);
   if(!Number.isFinite(from)||!Number.isFinite(to)||ordinal(from)>centre+span||ordinal(to)<centre-span)return;
   const key=e.eventId||e.id;if(seen.has(key))return;seen.add(key);
   out.push({...e,from,to,source,sourceKey:source+':'+e.id});
  };
  for(const e of study.lessons)if(!e.background)add(e,'kyrgyz');
  for(const e of world.events)if(!e.referenceOnly)add(e,'world');
  for(const e of ancient.records)add(e,'ancient',true);
  return out.sort((a,b)=>(a.from===a.to?0:1)-(b.from===b.to?0:1)||Math.abs(ordinal(a.from)-centre)-Math.abs(ordinal(b.from)-centre)||a.from-b.from||a.id.localeCompare(b.id));
 },
 routeStops(e){
  const named=e.mapPlaces||[],used=new Set();
  const same=(a,b)=>Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6;
  const routes=(e.routes||[e.route]).filter(r=>Array.isArray(r)&&r.length>1);
  const groups=routes.map(route=>route.flatMap((coord,i)=>{
   const index=named.findIndex(p=>same(p[0],coord)),endpoint=i===0||i===route.length-1;
   if(index<0&&!endpoint)return [];if(index>=0)used.add(index);
   return [{coord,label:index>=0?named[index][1]:null,role:i===0?'departure':i===route.length-1?'destination':'stop'}];
  }));
  const places=named.flatMap(([coord,label],index)=>used.has(index)?[]:[{coord,label,role:'place'}]);
  return {groups,places};
 },
 parallel(world,study,year,limit=3,contexts=[]){
  const local=new Set(study.lessons.flatMap(e=>[e.id,e.eventId]).filter(Boolean));
  const rows=world.events.filter(e=>!local.has(e.id)&&!e.referenceOnly&&e.coord&&e.sources?.some(id=>world.sources[id]?.title)&&(e.from??e.year)<=year&&(e.to??e.year)>=year).map(e=>({...e,sourceTitles:e.sources.map(id=>world.sources[id]?.title).filter(Boolean),contextType:e.approx||e.from!==undefined&&e.from!==e.to?'interval':'event',contextTo:e.to??e.year}));
  rows.sort((a,b)=>Math.abs(a.year-year)-Math.abs(b.year-year)||a.id.localeCompare(b.id));
  // A quiet year still has contemporary societies. Keep their full period label
  // rather than presenting an older event as if it happened in the selected year.
  for(const e of contexts)if(!e.referenceOnly&&!local.has(e.id)&&e.coord&&e.sources?.length&&!rows.some(r=>r.id===e.id)&&(e.from??e.year)<=year&&(e.contextTo??e.to??e.year)>=year)rows.push({...e,sourceTitles:e.sources});
  const selected=[],regions=new Set();
  for(const e of rows)if(!regions.has(e.region)){selected.push(e);regions.add(e.region);if(selected.length===limit)return selected;}
  for(const e of rows)if(!selected.includes(e)){selected.push(e);if(selected.length===limit)break;}
  return selected;
 },
 progress(raw,catalog){
  const result={version:1,lessons:{}};if(!raw||typeof raw!=='object')return result;
  if(catalog.chapters.some(c=>(c.guided||c.id==='migration-atlas')&&c.id===raw.activeLesson))result.activeLesson=raw.activeLesson;
  for(const chapter of catalog.chapters.filter(c=>c.guided||c.id==='migration-atlas')){
   const saved=raw.lessons?.[chapter.id];if(!saved||typeof saved!=='object')continue;
   const answers={},completed=[];for(const id of chapter.lessons){if(typeof saved.answers?.[id]==='string')answers[id]=saved.answers[id].slice(0,6000);if(Array.isArray(saved.completed)&&saved.completed.includes(id))completed.push(id);}
   result.lessons[chapter.id]={step:Math.max(0,Math.min(chapter.lessons.length-1,Number.isInteger(saved.step)?saved.step:0)),answers,completed};
  }return result;
 },
 fingerprint(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);},
 changed(a,b){return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k]);}
};
if(typeof module!=='undefined')module.exports=ChronographClassroom;
