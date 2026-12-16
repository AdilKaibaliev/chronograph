'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const cal=require('./calendar.js'),scale=require('./time-scale.js');
const source=fs.readFileSync(require.resolve('./preview-runtime.js'),'utf8');
const code=source.split('// UNIFIED_TIMELINE_INPUT_START')[1].split('// UNIFIED_TIMELINE_INPUT_END')[0];
const listeners=new Map(),timers=new Map(),frames=new Map(),renders=[],previews=[];let nextId=0,saved=0,stopped=0;
const element=()=>({dataset:{},textContent:'',setAttribute(k,v){this[k]=v;}});
const nodes={timelineYear:element(),timelineAh:element()},range={...element(),value:String(scale.toPosition(610)),addEventListener(name,fn,capture){assert.equal(capture,true);listeners.set(name,fn);}};
const loader={pendingYear:null,preview(y){previews.push(y);this.pendingYear=y;}},windowListeners=new Map();
const context={cal,scale,range,catalog:{range:{min:-350000}},TIMELINE_MAX:2026,year:610,language:'ru',labels:{era:[['до н. э.','н. э.']]},li:()=>0,$:id=>nodes[id],window:{CHRONOGRAPH_LOADER:loader,addEventListener(name,fn){windowListeners.set(name,fn);}},stopPlay(){stopped++;},queueLocationSave(){saved++;},renderYear(y){renders.push(y);context.year=y;loader.pendingYear=null;},setTimeout(fn){const id=++nextId;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id),requestAnimationFrame(fn){const id=++nextId;frames.set(id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id)};
vm.runInNewContext(code,context);
function fire(name,extra={}){let prevented=false,stopped=false;listeners.get(name)({preventDefault(){prevented=true;},stopImmediatePropagation(){stopped=true;},...extra});return {prevented,stopped};}
function input(y){range.value=String(scale.toPosition(y));assert(fire('input').stopped);}
function flush(jobs){for(const [id,fn]of [...jobs]){jobs.delete(id);fn();}}
for(let y=611;y<=1916;y++)input(y);
assert.equal(renders.length,0,'Scrubbing must not synchronously rebuild intermediate years');
assert.equal(timers.size,1);assert.equal(range.dataset.year,'1916');assert.equal(nodes.timelineYear.textContent,'1916');
fire('pointerup');assert.deepEqual(renders,[1916]);assert.equal(timers.size,0);assert.equal(saved,1);
fire('change');fire('blur');assert.equal(renders.length,1,'Release and change must commit only once');
input(2026);flush(timers);assert.deepEqual(renders,[1916,2026],'Pausing a drag must display its latest year');
input(-1);fire('change');
assert(fire('keydown',{key:'ArrowRight'}).prevented);flush(frames);assert.equal(renders.at(-1),1,'Never introduce year zero');
fire('keydown',{key:'ArrowLeft'});flush(frames);assert.equal(renders.at(-1),-1);
for(let i=0;i<100;i++)fire('keydown',{key:'ArrowRight'});
assert.equal(frames.size,1);assert.equal(range.dataset.year,'100');flush(frames);assert.equal(renders.at(-1),100,'Key repeat advances the desired year, not stale rendered state');
const beforeHold=renders.length;
for(let i=0;i<50;i++){fire('keydown',{key:'ArrowRight',repeat:true});flush(frames);}
assert.equal(renders.length,beforeHold,'Holding an arrow must not rebuild on every repeat');
assert.equal(range.dataset.year,'150');fire('keyup',{key:'ArrowRight'});assert.equal(renders.at(-1),150);assert.equal(timers.size,0);
fire('keydown',{key:'Home'});flush(frames);assert.equal(renders.at(-1),-350000);
fire('keydown',{key:'End'});flush(frames);assert.equal(renders.at(-1),2026);
fire('keydown',{key:'ArrowRight'});flush(frames);assert.equal(renders.at(-1),2026,'Clamp at the final year');
input(840);fire('pointercancel');assert.equal(renders.at(-1),840,'Interrupted touch commits its visible selection');
input(609);fire('blur');assert.equal(renders.at(-1),609);
const beforeSlowDrag=renders.length;fire('pointerdown');
for(const y of [700,950,1200,1600,2000]){input(y);flush(timers);flush(frames);}
assert.equal(renders.length,beforeSlowDrag,'Even a slow touch drag must not rebuild between pointer moves');
assert.equal(range.dataset.year,'2000');windowListeners.get('pointerup')();assert.equal(renders.at(-1),2000,'Release outside the track commits the last preview');
assert.equal(renders.length,beforeSlowDrag+1);
assert(previews.length>1300&&stopped>1300,'Input promptly supersedes pending loads and pauses playback');
// Run both real locale listeners and the unified renderer. The legacy renderer
// writes a raw year, which the shared nonlinear control must always replace.
const localeListeners=[],localeFrames=new Map(),localeRenders=[],localeNodes=new Map();let localeId=0;
const localeNode=id=>{if(!localeNodes.has(id))localeNodes.set(id,{...element(),classList:{contains(){return false;},toggle(){}},removeAttribute(k){delete this[k];}});return localeNodes.get(id);};
const localeRange=localeNode('yearRange');localeRange.dataset.timelineScale='unified';localeRange.min='0';localeRange.max='10000000';
const lc={cal,scale,range:localeRange,catalog:{range:{min:-350000}},TIMELINE_MAX:2026,year:2026,language:'ru',labels:{era:[['до н. э.','н. э.'],['BCE','CE'],['б. з. ч.','б. з.']]},li:()=>({ru:0,en:1,ky:2})[lc.language],t:()=>'',
 $:localeNode,window:{CHRONOGRAPH_LOADER:{pendingYear:null,show(){return true;}}},document:{body:{classList:{toggle(){}}},querySelector(){return null;}},localeSelect:{addEventListener(name,fn){assert.equal(name,'change');localeListeners.push(fn);}},
 requestAnimationFrame(fn){const id=++localeId;localeFrames.set(id,fn);return id;},cancelAnimationFrame:id=>localeFrames.delete(id),
 cancelTimelineSchedule(){},clearTextPlace(){},clearContinuitySelection(){},renderControls(){},renderPanels(){},draw(){},ticks(){},
 baseRender(y){lc.year=y;localeRange.value=String(y);localeRenders.push({year:y,language:lc.language});}
};
vm.createContext(lc);
vm.runInContext(source.match(/ function syncRange\(\)\{[^\n]+/)[0],lc);
vm.runInContext(source.slice(source.indexOf(' renderYear=function(value){'),source.indexOf(' const continuityYears=')),lc);
const late=fs.readFileSync(require.resolve('../late/runtime.js'),'utf8');
vm.runInContext(late.split('\n').find(line=>line.startsWith("localeSelect.addEventListener('change',()=>{if(year>=1300")),lc);
vm.runInContext(source.split('// UNIFIED_TIMELINE_LOCALE_START')[1].split('// UNIFIED_TIMELINE_LOCALE_END')[0],lc);
const changeLocale=lang=>{lc.language=lang;for(const listener of localeListeners)listener();};
for(const y of [-350000,-7000,-1,1,609,610,1300,2026])for(const lang of ['ru','ky','en']){
 lc.year=y;lc.syncRange();const before=localeRenders.length;
 changeLocale(lang);assert.equal(localeRenders.length,before,'Language selection must not synchronously rebuild the atlas');assert.equal(localeFrames.size,1);
 flush(localeFrames);assert.equal(lc.year,y);assert.equal(localeRange.value,String(scale.toPosition(y)));assert.equal(localeRange.dataset.year,String(y));assert.equal(localeRange['aria-valuetext'],cal.format(y,lang));
 assert.equal(localeRenders.length-before,y>=610?1:0,'Exactly one modern renderer per language change');
}
changeLocale('ru');changeLocale('ky');changeLocale('en');const beforeLocaleBurst=localeRenders.length;assert.equal(localeFrames.size,1);flush(localeFrames);assert.equal(localeRenders.length,beforeLocaleBurst+1);assert.equal(localeRenders.at(-1).language,'en');
lc.window.CHRONOGRAPH_LOADER.pendingYear=1916;changeLocale('ky');flush(localeFrames);assert.equal(lc.year,1916,'Locale change preserves the requested year while geometry loads');assert.equal(localeRange.value,String(scale.toPosition(1916)));
console.log(JSON.stringify({pass:true,dragInputs:1306,dragRenders:1,keyboardCoalescing:true,noYearZero:true,endpoints:true,touchCancel:true,localeYears:8,localeLanguages:3,coalescedLocale:true}));
