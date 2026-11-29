function createKyrgyzStudy(catalog){
 const records=new Map(catalog.lessons.map(e=>[e.id,e]));
 const chapters=new Map(catalog.chapters.map(e=>[e.id,e]));
 const list=(chapter='all',query='')=>{
  const q=query.trim().toLocaleLowerCase();
  return (chapters.get(chapter)||chapters.get('all')).lessons.map(id=>records.get(id)).filter(e=>e&&(!q||[e.year,e.from,e.to,...(e.periodLabel||[]),...e.title,...e.text,...e.mapPlaces.flatMap(p=>p[1])].join(' ').toLocaleLowerCase().includes(q)));
 };
 const neighbour=(chapter,id,delta,query='')=>{const items=list(chapter,query),i=items.findIndex(e=>e.id===id);return i<0?null:items[i+delta]||null;};
 const nearest=(chapter,year)=>list(chapter).slice().sort((a,b)=>Math.abs(a.year-year)-Math.abs(b.year-year)||a.year-b.year)[0]||null;
 const activeAt=(id,year)=>{const e=records.get(id);return !!e&&e.from<=year&&year<=e.to;};
 let cachedYear=null,cachedActive=[];
 const at=year=>{if(year!==cachedYear){cachedYear=year;cachedActive=catalog.lessons.filter(e=>e.from<=year&&year<=e.to).sort((a,b)=>Number(!!a.background)-Number(!!b.background)||(a.to-a.from)-(b.to-b.from));}return cachedActive;};
 const placesAt=year=>{const groups=new Map();for(const e of at(year))for(const [coord,label]of e.mapPlaces){const key=coord.join(',');let group=groups.get(key);if(!group){group={coord,label,lessons:[]};groups.set(key,group);}if(!group.lessons.some(x=>x.id===e.id))group.lessons.push(e);}return [...groups.values()];};
 return {list,neighbour,nearest,activeAt,at,placesAt,record:id=>records.get(id)||null,chapter:id=>chapters.get(id)||chapters.get('all')};
}
// A parallel reading always uses the selected year; phase endpoints are exclusive.
createKyrgyzStudy.contextAt=function(world,ancient,year){
 const local=e=>e.kyrgyz||e.kyrgyzHistory||/^(ky-|kyrgyz-)/.test(e.id)||(e.sources||[]).some(s=>/^kyrgyz-stage-/.test(s))||e.coord?.[0]>=69&&e.coord[0]<=81&&e.coord[1]>=39&&e.coord[1]<=44;
 const cite=(ids,book)=>[...new Set((ids||[]).map(id=>book[id]?.title).filter(Boolean))];
 const rows=[];
 if(year<610){
  for(const e of ancient.records)if(e.from<=year&&year<e.to&&!local(e)&&e.coord)rows.push({...e,contextType:'period',sources:cite(e.sources,ancient.sources)});
 }else{
  for(const e of world.events)if(e.year===year&&!local(e)&&e.coord)rows.push({...e,contextType:'event',sources:cite(e.sources,world.sources)});
  for(const e of world.entries)if(!local(e)){
   const p=e.phases.find(p=>p.from<=year&&year<p.to);
   if(p&&(p.coord||e.coord))rows.push({...p,id:'period-'+e.id,region:e.region,coord:p.coord||e.coord,placeTitle:e.name,title:p.title||e.name,contextType:'period',sources:cite(p.sources,world.sources)});
  }
 }
 const picked=[],regions=new Set();
 for(const e of rows)if(!regions.has(e.region)&&e.sources.length){picked.push(e);regions.add(e.region);if(picked.length===4)break;}
 for(const e of rows)if(picked.length<4&&!picked.includes(e)&&e.sources.length)picked.push(e);
 return picked;
};
if(typeof module!=='undefined')module.exports={createKyrgyzStudy};
