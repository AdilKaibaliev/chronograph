'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('scripts/late/runtime.js','utf8'),html=fs.readFileSync('index.html','utf8');
const catalogue=JSON.parse(html.match(/const WORLD_HISTORY=([^\n]+);/)[1]);
const history=require('../world/core.js').createWorldHistory(catalogue);
const nodes=new Map();
function node(tag,text){return {tag,textContent:text||'',dataset:{},children:[],append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;}};}
const context={WORLD_HISTORY:catalogue,worldHistory:history,worldState:{region:'all'},language:'ru',wl:a=>a[0],wt:k=>k==='era'?'н. э.':k,ceToAHApprox:String,lateEventHook:null,lateSideHook:null,translate:s=>s,$:id=>{if(!nodes.has(id))nodes.set(id,node('div'));return nodes.get(id);},we:(tag,cls,text)=>node(tag,text)};
const dateCode=fs.readFileSync('scripts/world/runtime.js','utf8').split('\n').find(l=>l.startsWith('function worldEventDate('));
vm.createContext(context);vm.runInContext(dateCode+'\n'+source.slice(0,source.indexOf('function lateCard(')),context);
let years=0,datedYears=0;
for(let y=1300;y<=2026;y++){
 const result=context.lateEventHook(y),active=catalogue.events.filter(e=>e.from>=1300&&e.from<=y&&y<=e.to);
 const dated=active.filter(e=>e.from===y);years++;
 if(dated.length){datedYears++;assert.equal(result.lateEvent.from,y,'An earlier ongoing event displaced a new event in '+y);}
 else if(active.length)assert.equal(result.lateEvent.from,Math.max(...active.map(e=>e.from)),'Most recent continuing event '+y);
 else assert.equal(result.lateEvent,null);
}
assert.equal(context.lateEventHook(2026).lateEvent.from,2026,'2026 must not reuse the invasion-start headline from 2022');
// Exercise the actual date header and list builder without unrelated map work.
const start=source.indexOf('lateSideHook=(y,e)=>{'),end=source.indexOf(' const live=worldHistory.at(y)',start);
vm.runInContext(source.slice(start,end)+'};',context);
const prior=context.lateEventHook(2026);context.lateSideHook(2026,prior);
const list=nodes.get('worldList');assert(list.children.length>0);
assert(list.children.every(n=>n.children[0].tag==='span'&&n.children[0].textContent),'Every event card displays its actual date or interval');
const startEvent={id:'test-continuing',from:2022,to:2026,year:2022,kind:'war',region:'eurasia',title:['War','War','War'],text:['Text','Text','Text']};
context.lateSideHook(2026,{title:'War',desc:'Text',place:'',ah:'',type:'war',lateEvent:startEvent});
assert(nodes.get('sideKicker').textContent.includes('2022–2026'),'A continuing event must retain its start year in the heading');
assert(html.includes("const exact=active.find(e=>e.from===y)"),'Published page has a stale event selector');
console.log(JSON.stringify({pass:true,years,yearsWithNewEvents:datedYears,continuingEventDate:true,allListDates:true}));
