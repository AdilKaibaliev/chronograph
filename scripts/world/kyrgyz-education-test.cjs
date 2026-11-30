'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {createKyrgyzStudy}=require('./kyrgyz-study-core.js');
assert.equal(createKyrgyzStudy.fullDate('1982-03-03','ky'),'1982-жылдын 3-марты');
assert.equal(createKyrgyzStudy.fullDate('1993-09-21','ru'),'21 сентября 1993 года');
assert.equal(createKyrgyzStudy.fullDate('1862-09-22','en'),'22 September 1862');
assert.equal(createKyrgyzStudy.fullDate(undefined,'ky'),null);
for(let month=1;month<=12;month++)assert(!/[A-Za-z]/.test(createKyrgyzStudy.fullDate('1978-'+String(month).padStart(2,'0')+'-01','ky')),'Kyrgyz month must not fall back to English');
const html=fs.readFileSync('index.html','utf8');
const read=name=>{const prefix='const '+name+'=',at=html.indexOf(prefix);assert(at>=0,name);const start=at+prefix.length;return JSON.parse(html.slice(start,html.indexOf(';\n',start)));};
const world=read('WORLD_HISTORY'),ancient=read('ANCIENT_PREVIEW'),catalog=read('KYRGYZ_STUDY'),course=createKyrgyzStudy(catalog);
const guided=catalog.chapters.filter(c=>c.guided);assert.equal(guided.length,8);
for(const c of guided){
 assert.equal(c.lessons.length,c.prompts.length);assert(c.minutes>=10&&c.minutes<=20);
 for(const [i,id]of c.lessons.entries()){const e=course.record(id);assert(e,id);assert(e.sources.length);assert(c.prompts[i].length===3&&c.prompts[i].every(s=>s.trim()));if(i)assert(course.record(c.lessons[i-1]).year<=e.year,'Ordered lesson '+c.id);}
}
// Include BCE and both sides of the ancient/world junction. Never borrow a
// nearby event to populate a year without an exact entry.
for(const year of [-350000,-3100,-201,609,610,840,1120,1299,1300,1840,1855,1862,1916,1917,1920,1978,1979,1982,1987,2026]){
 const items=createKyrgyzStudy.contextAt(world,ancient,year);assert(items.length<=4);
 assert.equal(new Set(items.map(e=>e.id)).size,items.length);
 for(const e of items){assert(e.sources.length,'Source '+e.id);assert(e.coord.length===2);assert(!e.kyrgyz&&!e.kyrgyzHistory);if(e.contextType==='event')assert.equal(e.year,year);else assert(e.from<=year&&year<=e.contextTo,'Wrong period '+e.id+' at '+year);}
}
const fixture={sources:{s:{title:'A verified book'}},entries:[{id:'place',region:'r',name:['place'],coord:[0,0],phases:[{from:100,to:102,title:['period'],text:['text'],sources:['s']}]}],events:[{id:'past',region:'r',year:99,coord:[0,0],sources:['s']}]};
const old={sources:{s:{title:'A verified book'}},records:[{id:'old',region:'r',from:-200,to:-100,coord:[0,0],sources:['s']}]};
assert.equal(createKyrgyzStudy.contextAt(fixture,old,-100).length,0,'Exclusive BCE endpoint');
assert.equal(createKyrgyzStudy.contextAt(fixture,old,-101)[0].id,'old');
fixture.entries[0].phases[0].from=700;fixture.entries[0].phases[0].to=702;fixture.events[0].year=699;
assert.equal(createKyrgyzStudy.contextAt(fixture,old,700)[0].id,'period-place');assert.equal(createKyrgyzStudy.contextAt(fixture,old,702).length,0,'No nearby substitution');
const context1916=createKyrgyzStudy.contextAt(world,ancient,1916);assert(new Set(context1916.map(e=>e.region)).size>=3,'Global regional diversity');assert(!context1916.some(e=>/urkun/.test(e.id)));
assert(context1916.some(e=>e.contextType==='event'&&/arab/.test(e.id)),'Located same-year events precede regional periods');
for(const [year,id,region]of [[1855,'classroom-sevastopol-1855','eurasia'],[1862,'classroom-emancipation-1862','north'],[1978,'cline-70004271978','eurasia'],[1979,'1991-event-afghanistan','eurasia'],[1982,'classroom-unclos-1982','north'],[1987,'classroom-montreal-1987','north']]){
 const rows=createKyrgyzStudy.contextCandidates(world,ancient,year,{region});
 assert(rows.some(e=>e.id===id),'Missing sourced parallel event '+id);assert(rows.every(e=>e.region===region),'Region filter');
 assert(rows.findIndex(e=>e.id===id)<4,'Priority event is visible '+id);
 assert(!createKyrgyzStudy.contextCandidates(world,ancient,year-1).some(e=>e.id===id),'Event leaked into preceding year '+id);
}
const coup=world.events.find(e=>e.id==='cline-70004271978');assert.deepEqual(coup.coord,[69.17,34.53]);assert.equal(coup.referenceOnly,false);assert.equal(coup.date,'1978-04-27');
const december=world.events.find(e=>e.id==='1991-event-afghanistan');assert.deepEqual(december.periodLabel,['Декабрь 1979 года','December 1979','1979-жылдын декабры']);assert(december.text[0].includes('25 декабря')&&december.text[0].includes('Октябрьское возвращение'));assert(december.sources.includes('classroom-afghan-december')&&december.sources.includes('classroom-callahan'));
const every1917=createKyrgyzStudy.contextCandidates(world,ancient,1917,{localEventIds:catalog.lessons.map(e=>e.eventId).filter(Boolean)});
assert(every1917.some(e=>/kokand/i.test(e.id)),'Nearby Kokand must not be excluded by a coordinate box');
assert(!createKyrgyzStudy.contextCandidates(world,ancient,1993).some(e=>e.id==='2000-event-som'),'Do not repeat the Kyrgyz som in the world comparison');
assert(!createKyrgyzStudy.contextCandidates(world,ancient,2005).some(e=>e.place?.[1]==='Kyrgyzstan'||e.id.startsWith('incident-kyrgyzstan-')),'Local registry records stay with local history');
const period1924=createKyrgyzStudy.contextCandidates(world,ancient,1924).filter(e=>e.contextType==='period');
assert(!period1924.some(e=>e.placeTitle?.some(t=>/сёгунат|Ангкор/.test(t))),'Use the current phase title, not an extinct polity label');
const un=course.record('ky-classroom-un-1992');assert.equal(un.date,'1992-03-02');assert.equal(un.from,1992);assert.equal(un.to,1992);assert.equal(un.mapPlaces.length,2);assert(!un.route&&!un.routes,'UN admission is not a migration');
assert(course.chapter('lesson-statehood').lessons.includes(un.id));assert(course.chapter('lesson-pamir').answer.every(t=>t.includes('1987–1988')));
assert.equal(course.record('witness-1978').periodLabel[0],'Конец июля 1978 года');
assert(createKyrgyzStudy.contextCandidates(world,ancient,1916).length>4,'Expand beyond four comparison cards');
const intervalFixture={sources:{s:{title:'Source'}},entries:[],events:[{id:'span',year:700,from:700,to:702,region:'r',coord:[0,0],sources:['s']},{id:'approx',year:702,approx:true,region:'r',coord:[0,0],sources:['s']}]};
assert(createKyrgyzStudy.contextAt(intervalFixture,old,702).every(e=>e.contextType==='interval'),'Approximate dates cannot be labelled exact events');
assert.equal(createKyrgyzStudy.contextAt(intervalFixture,old,703).length,0,'Inclusive event endpoint');
assert.equal(createKyrgyzStudy.contextAt(fixture,old,700)[0].contextTo,701,'Exclusive phase end displayed as last active year');
assert(course.record('witness-1916').sources.some(s=>s.includes('С. 46–49')),'Specific bibliography locator');
assert.equal(course.record('witness-1120').mapPlaces.length,0,'No invented meeting point for al-Marwazi');
const copy=require('../seo/content.cjs');for(const c of Object.values(copy)){assert(/350[ ,]?000/.test(c.range));assert(!c.intro.includes('610–2026'));}
const boundaryYears=new Set([-350000,609,610,2026]);
for(const e of [...ancient.records,...world.events,...world.entries.flatMap(e=>e.phases)])for(const y of [e.from-1,e.from,e.to-1,e.to,e.to+1,e.year])if(Number.isInteger(y)&&y!==0&&y>=-350000&&y<=2026)boundaryYears.add(y);
let activeComparisons=0;
for(const y of boundaryYears)for(const e of createKyrgyzStudy.contextCandidates(world,ancient,y)){
 activeComparisons++;assert(e.sources.length,'Source '+e.id);assert(e.title.length===3&&e.title.every(s=>s.trim()),e.id+' translations');
 assert(e.coord.every(Number.isFinite)&&Math.abs(e.coord[0])<=180&&Math.abs(e.coord[1])<=90,e.id+' coordinates');
 if(e.contextType==='event')assert.equal(e.year,y,e.id+' normalised year');else assert(e.from<=y&&y<=e.contextTo,e.id+' inclusive display interval');
 if(e.date)for(const lang of ['ru','en','ky'])assert(createKyrgyzStudy.fullDate(e.date,lang),e.id+' date');
}
console.log(JSON.stringify({pass:true,guided:guided.map(c=>[c.id,c.lessons.length]),boundaryYears:boundaryYears.size,activeComparisons,checks:'same-year world comparison, BCE and period endpoints, regional diversity, ordered guided readings, sources and chronology'}));
