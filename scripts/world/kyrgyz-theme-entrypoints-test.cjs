'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const C=require('./classroom-core.js'),policy=require('./kyrgyz-theme-policy.js');
const source=fs.readFileSync('scripts/world/classroom-runtime.js','utf8');
class Node{constructor(text=''){this.textContent=text;this.children=[];this.dataset={};this.hidden=false;}append(...nodes){this.children.push(...nodes);}replaceChildren(...nodes){this.children=nodes;}}
const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id);};
const title=['Event','Event','Event'];let enabled=false,candidateBuilds=0;
const study={lessons:[{id:'witness-shared',eventId:'atlas-751',from:751,to:751,year:751,title,coord:[1,1]},{id:'ky-local-lesson',from:751,to:751,year:751,title,coord:[1,1]}]};
const context={state:{open:true,tab:'events',span:0,limit:16,detail:null},year:751,cacheKey:'',candidates:[],
 C:{...C,candidates(...args){candidateBuilds++;return C.candidates(...args);}},ChronographKyrgyzTheme:policy,KYRGYZ_STUDY:study,
 WORLD_HISTORY:{events:[{id:'atlas-751',year:751,title,coord:[1,1]},{id:'ky-local-world',year:751,title,coord:[1,1]},{id:'world-war',year:751,title,coord:[1,1]}]},
 ANCIENT_PREVIEW:{records:[{id:'ky-gegun',from:-201,to:-200,kyrgyz:true,title,coord:[1,1]},{id:'han',from:-201,to:-200,title,coord:[1,1]}]},
 document:{body:{classList:{contains:()=>enabled}}},$:node,bounds:()=>[0,0,10,10],project:p=>p,t:x=>x,date:String,wl:r=>r[0],eventDate:()=>'',showDetail(){},
 make:(_tag,_cls,text)=>new Node(text),button:(text,onclick)=>Object.assign(new Node(text),{onclick})};
vm.createContext(context);vm.runInContext(source.slice(source.indexOf(' function renderVisibleList(){'),source.indexOf(' function showDetail(')),context);
const ids=()=>node('classroomVisibleList').children.map(n=>n.dataset.visibleEvent).filter(Boolean).sort();
context.renderVisibleList();assert.deepEqual(ids(),['world:atlas-751','world:world-war'],'General view must retain a world event that also has a Kyrgyz lesson');
assert.equal(candidateBuilds,1);context.renderVisibleList();assert.equal(candidateBuilds,1,'Unchanged view rebuilds candidates');
enabled=true;context.renderVisibleList();assert.deepEqual(ids(),['kyrgyz:ky-local-lesson','kyrgyz:witness-shared','world:ky-local-world','world:world-war']);
context.state.detail='kyrgyz:ky-local-lesson';node('classroomEventDetail').hidden=false;
enabled=false;context.renderVisibleList();assert.equal(context.year,751);assert.deepEqual(ids(),['world:atlas-751','world:world-war']);assert.equal(context.state.detail,null);assert(node('classroomEventDetail').hidden,'Closing theme leaves a stale local detail');
context.year=-201;context.renderVisibleList();assert.deepEqual(ids(),['ancient:han']);enabled=true;context.renderVisibleList();assert.deepEqual(ids(),['ancient:han','ancient:ky-gegun']);
assert(source.includes("document.addEventListener('kyrgyz-context-change',renderVisibleList)"),'Theme changes must refresh the open visible-events list');
// Selecting a lesson remains an explicit request to open the thematic map.
const events=[],step={id:'ky-local-lesson'},progress={step:0},lessonContext={lesson:()=>({lessons:[step.id]}),progress:()=>progress,course:{record:()=>step},
 document:{dispatchEvent:e=>events.push(e)},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail;}},state:{open:false},panel:{hidden:true},switchPanel(){},render(){},$:()=>({scrollTop:0}),saveLocation(){}};
vm.runInNewContext(source.slice(source.indexOf(' function goStep('),source.indexOf(' function renderPlaces(')),lessonContext);
lessonContext.goStep(false);assert.equal(events[0].type,'kyrgyz-open-episode');assert.equal(events[0].detail.id,step.id);assert.equal(events[0].detail.navigate,true);assert.equal(events[0].detail.focus,false);assert(lessonContext.state.open&&!lessonContext.panel.hidden);

// Legacy regional controls must use the same theme owner, never an independent
// route visibility flag that can survive closing the thematic map.
const regional=fs.readFileSync('scripts/world/kyrgyz-panel.js','utf8'),regionNodes=new Map(),rnode=id=>{if(!regionNodes.has(id))regionNodes.set(id,{textContent:'',scrollIntoView(){},querySelectorAll:()=>[]});return regionNodes.get(id);};
const stages=[{year:840,title:'Expansion'},{year:924,title:'Later'}],stageButtons=stages.map(s=>({dataset:{historyYear:String(s.year)}})),details=[{open:true},{open:false}];
rnode('kyrgyzEraFacts').querySelectorAll=selector=>selector==='details'?details:selector==='[data-history-year]'?stageButtons:[];
const calls=[],views=[];let active=false;
const regionContext={year:839,showKyrgyzContext:false,KYRGYZ_STAGES:stages,KYRGYZ_MIGRATION_NOTE:'Migration',KYRGYZ_DEVELOPMENT:'Society',$:rnode,
 kyrgyzHistoryForYear:y=>({title:String(y),text:'Text',source:'Book',view:[y,41,8]}),
 document:{body:{classList:{contains:()=>active}},dispatchEvent:event=>{calls.push(event.type);active=event.type==='kyrgyz-open-theme';}},Event:class{constructor(type){this.type=type;}},
 renderYear:y=>{regionContext.year=y;},focusLonLat:(...args)=>views.push(args),stopPlay(){}};
vm.createContext(regionContext);vm.runInContext(regional,regionContext);regionContext.renderKyrgyzHistory(839);
rnode('focusKyrgyzHistory').onclick();assert.equal(calls.at(-1),'kyrgyz-open-theme');assert.equal(regionContext.year,839);assert.deepEqual(views.at(-1),[839,41,8]);assert.equal(regionContext.showKyrgyzContext,false,'Legacy button directly mutates a second visibility flag');
regionContext.renderKyrgyzHistory(839);assert(rnode('kyrgyzEraFacts').innerHTML.includes('id="kyrgyzContextToggle" checked'),'Regional toggle does not reflect the shared theme');
rnode('kyrgyzContextToggle').onchange({target:{checked:false}});assert.equal(calls.at(-1),'kyrgyz-close-theme');assert.equal(regionContext.year,839);
stageButtons[1].onclick();assert.equal(calls.at(-1),'kyrgyz-open-theme');assert.equal(regionContext.year,924);assert.deepEqual(views.at(-1),[924,41,8]);assert.equal(regionContext.showKyrgyzContext,false);
console.log(JSON.stringify({pass:true,checks:'classroom optional details, shared world event deduplication, ancient detail filtering, same-year theme cache refresh, stale detail closure, explicit lesson activation, legacy controls share one theme state'}));
