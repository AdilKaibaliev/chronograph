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
 const routesAt=(e,year)=>year>=(e.movementFrom??e.from)&&year<=(e.movementTo??e.to)?(e.routes||[e.route]).filter(r=>r?.length>1):[];
 let cachedYear=null,cachedActive=[];
 const at=year=>{if(year!==cachedYear){cachedYear=year;cachedActive=catalog.lessons.filter(e=>e.from<=year&&year<=e.to).sort((a,b)=>Number(!!a.background)-Number(!!b.background)||Number(!!b.modernHistory)-Number(!!a.modernHistory)||(a.modernHistory&&b.modernHistory?a.date.localeCompare(b.date):0)||(a.to-a.from)-(b.to-b.from));}return cachedActive;};
 const placesAt=year=>{const groups=new Map();for(const e of at(year))for(const [coord,label]of e.mapPlaces){const key=coord.join(',');let group=groups.get(key);if(!group){group={coord,label,lessons:[]};groups.set(key,group);}if(!group.lessons.some(x=>x.id===e.id))group.lessons.push(e);}return [...groups.values()];};
 return {list,neighbour,nearest,activeAt,routesAt,at,placesAt,record:id=>records.get(id)||null,chapter:id=>chapters.get(id)||chapters.get('all')};
}
// The selected year is shared by every card. Events use inclusive intervals;
// state phases and ancient records use exclusive endpoints, including across BCE.
createKyrgyzStudy.contextCandidates=function(world,ancient,year,options={}){
 const places={sican:['Ламбайеке','Lambayeque','Ламбайеке'],dongola:['Старая Донгола','Old Dongola','Эски Донгола'],taino:['Большие Антильские острова','Greater Antilles','Чоң Антиль аралдары']};
 const localIds=new Set(options.localEventIds||[]);
 const local=e=>e.kyrgyz||e.kyrgyzHistory||e.place?.[1]==='Kyrgyzstan'||localIds.has(e.id)||/(^|-)(ky|kyrgyz|kyrgyzstan|pishpek)(-|$)/.test(e.id)||e.id==='1918-event-urkun'||e.id==='1914-event-pishpek'||(e.sources||[]).some(s=>/kyrgyz/i.test(s));
 const cite=(ids,book)=>[...new Set((ids||[]).map(id=>book[id]?.title).filter(Boolean))];
 const rows=[];
 if(year<610){
  for(const e of ancient.records)if(e.from<=year&&year<e.to&&!local(e)&&e.coord)rows.push({...e,contextType:'period',contextTo:e.to===1?-1:e.to-1,sources:cite(e.sources,ancient.sources)});
 }else{
  for(const e of world.events){
   const from=e.from??e.year,to=e.to??e.year??from;
   if(from<=year&&year<=to&&!local(e)&&e.coord){
    const interval=e.approx||from!==to;
    rows.push({...e,year:e.year??from,from,to,contextType:interval?'interval':'event',contextTo:to,sources:cite(e.sources,world.sources)});
   }
  }
  for(const e of world.entries)if(!local(e)){
   const p=e.phases.find(p=>p.from<=year&&year<p.to);
   if(p&&(p.coord||e.coord))rows.push({...p,id:'period-'+e.id,region:e.region,coord:p.coord||e.coord,placeTitle:places[e.id],title:p.title||e.name,contextType:'period',contextTo:p.to===1?-1:p.to-1,sources:cite(p.sources,world.sources)});
  }
 }
 const eligible=rows.filter(e=>e.sources.length&&(!options.region||options.region==='all'||e.region===options.region));
 // Prefer dated events to inherited regional background. Country-centroid
 // registry records remain available, but never displace located accounts.
 const rank=e=>e.contextType==='period'?3:e.referenceOnly?2:e.contextType==='interval'?1:0;
 eligible.sort((a,b)=>rank(a)-rank(b)||(b.classroomPriority||0)-(a.classroomPriority||0));
 const ordered=[],ids=new Set();
 for(const level of [0,1,2,3]){
  const group=eligible.filter(e=>rank(e)===level),regions=new Set();
  for(const e of group)if(!regions.has(e.region)&&!ids.has(e.id)){ordered.push(e);ids.add(e.id);regions.add(e.region);}
  for(const e of group)if(!ids.has(e.id)){ordered.push(e);ids.add(e.id);}
 }
 return ordered;
};
createKyrgyzStudy.contextAt=(world,ancient,year,options={})=>createKyrgyzStudy.contextCandidates(world,ancient,year,options).slice(0,options.limit??4);
// Chromium builds do not all ship Kyrgyz Intl month names. Keep dates in the
// selected language, independent of the browser's installed locale data.
createKyrgyzStudy.fullDate=function(iso,language){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||''))return null;
 const [y,m,d]=iso.split('-').map(Number);
 if(m<1||m>12||d<1||d>31)return null;
 const months={ru:['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],en:['January','February','March','April','May','June','July','August','September','October','November','December'],ky:['январы','февралы','марты','апрели','майы','июну','июлу','августу','сентябры','октябры','ноябры','декабры']};
 const month=(months[language]||months.en)[m-1];
 return language==='ky'?y+'-жылдын '+d+'-'+month:language==='ru'?d+' '+month+' '+y+' года':d+' '+month+' '+y;
};
createKyrgyzStudy.eventDate=function(e,language){
 if(e.periodLabel)return e.periodLabel[{ru:0,en:1,ky:2}[language]??1];
 const start=this.fullDate(e.date,language);if(!start)return null;
 const end=e.endDate!==e.date&&this.fullDate(e.endDate,language);
 return start+(end?' — '+end:'');
};
// Small fixed-size SVG symbols. Neither their circles nor their colour encode
// a territorial claim; dates and participants live in the linked event record.
createKyrgyzStudy.eventStyles={
 protest:{label:['Протест','Protest','Нааразылык'],color:'#765125',path:'M-6-2L-2-2L5-6V5L-2 1H-6ZM-3 1L-1 6H1L0 2M7-3L9-4M7 2L9 3'},
 clash:{label:['Столкновение','Clash','Кагылышуу'],color:'#9b3b30',path:'M-6-6L4 4M6-6L-4 4M-6-6L-5-2M-6-6L-2-5M6-6L5-2M6-6L2-5M1 5L5 1M-1 5L-5 1M4 4L7 7M-4 4L-7 7'},
 control:{label:['Власть и контроль','Authority and control','Бийлик жана көзөмөл'],color:'#7b482d',path:'M-4 7V-7M-4-6H6L4-2L6 2H-4'},
 vote:{label:['Выборы и референдумы','Elections and referendums','Шайлоо жана референдум'],color:'#315c7b',path:'M-6-1H-3M3-1H6V7H-6V-1M-3 2H3M-3-6L-1-4L3-8M-4-8H4V0H-4Z'},
 treaty:{label:['Соглашение','Agreement','Келишим'],color:'#2c6759',path:'M-6-7H3L6-4V7H-6ZM2-7V-3H6M-3 0H3M-3 3L-1 5L3 1'},
 constitution:{label:['Закон и Конституция','Law and Constitution','Мыйзам жана Конституция'],color:'#615178',path:'M-6-7H3L6-4V7H-6ZM2-7V-3H6M-3-1H2M-3 2H3M-3 5H1'}
};
createKyrgyzStudy.eventStyle=type=>createKyrgyzStudy.eventStyles[type]||null;
// Semantic, language-independent glyphs also cover older source episodes.
Object.assign(createKyrgyzStudy.eventStyles,{
 migration:{label:['Переселение','Migration','Көчүү'],color:'#8a6029',path:'M-8 5H-3V-4H7M3-8L7-4L3 0'},
 community:{label:['Кыргызская община','Kyrgyz community','Кыргыз жамааты'],color:'#665848',path:'M-2-5A2 2 0 1 0 2-5A2 2 0 1 0 -2-5M-4 7V2Q0-2 4 2V7ZM-8-3A1.5 1.5 0 1 0 -5-3A1.5 1.5 0 1 0 -8-3M5-3A1.5 1.5 0 1 0 8-3A1.5 1.5 0 1 0 5-3M-6 7H-8V2L-6 0M6 0L8 2V7H6'},
 settlement:{label:['Поселение','Settlement','Конуш'],color:'#665848',path:'M-8-1L0-7L8-1M-6-2V7H6V-2M-2 7V2H2V7'},
 record:{label:['Историческое свидетельство','Historical record','Тарыхый маалымат'],color:'#665848',path:'M0-5Q-4-8-8-6V6Q-4 4 0 7Q4 4 8 6V-6Q4-8 0-5V7'},
 trade:{label:['Торговля и связи','Trade and connections','Соода жана байланыштар'],color:'#8a6029',path:'M-8-3H7M3-7L7-3L3 1M8 4H-7M-3 0L-7 4L-3 8'}
});
createKyrgyzStudy.markerStyle=e=>{
 const type=e.eventSymbol||({war:'clash',migration:'migration',diplomacy:'treaty',politics:'control',economy:'trade',culture:'record'}[e.kind])||'record';
 return {...(createKyrgyzStudy.eventStyle(type)||createKyrgyzStudy.eventStyles.record),type};
};
createKyrgyzStudy.clusterPlaces=(items,radius=28)=>{
 const groups=[];for(const item of items){const group=groups.find(g=>Math.hypot(g[0].x-item.x,g[0].y-item.y)<radius);if(group)group.push(item);else groups.push([item]);}return groups;
};
if(typeof module!=='undefined')module.exports={createKyrgyzStudy};
