'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('scripts/world/kyrgyz-study-runtime.js','utf8');
const choose=source.slice(source.indexOf(' function choose('),source.indexOf(' function close('));
const observer=source.split('\n').find(line=>line.includes('new MutationObserver')&&line.includes('renderedYear!==year'));
assert(choose&&observer);
const events={old:{id:'old',year:1733},later:{id:'later',year:1916},newest:{id:'newest',year:1982}},focused=[];
const node={classList:{contains:()=>false,add(){}},querySelector:()=>({focus(){}})};
let onYear;
const ctx={year:1733,renderedYear:1733,pendingFocus:null,state:{selected:'old',open:true},worldState:{},panel:node,window:{CHRONOGRAPH_LOADER:{pendingYear:null}},
 course:{record:id=>events[id],activeAt:(id,y)=>events[id]?.year===y},document:{body:node},$:()=>node,stopPlay(){},switchPanel(){},draw(){},queueLocationSave(){},matchMedia:()=>({matches:false}),focus:e=>focused.push(e.id),
 MutationObserver:class{constructor(cb){onYear=cb;}observe(){}},
 setTheme(active){ctx.state.open=active;},render(){ctx.renderedYear=ctx.year;},renderYear(y){ctx.window.CHRONOGRAPH_LOADER.pendingYear=y===ctx.year?null:y;},current(){return events[ctx.state.selected];}};
vm.createContext(ctx);vm.runInContext(choose+'\n'+observer,ctx);
ctx.choose('later',true);assert.deepEqual(focused,[],'Do not focus the old map before the selected year loads');
ctx.year=1916;ctx.window.CHRONOGRAPH_LOADER.pendingYear=null;onYear();assert.deepEqual(focused,['later'],'Focus the selected episode after deferred year rendering');
ctx.choose('old',true);ctx.choose('newest',true);ctx.year=1982;ctx.window.CHRONOGRAPH_LOADER.pendingYear=null;onYear();assert.deepEqual(focused,['later','newest'],'Only the latest step may focus after loading');
ctx.choose('newest',false,true);assert.equal(focused.length,2,'Preserve an explicitly shared view');
ctx.choose('newest',true,true);assert.equal(focused.at(-1),'newest','Already loaded year focuses immediately');
