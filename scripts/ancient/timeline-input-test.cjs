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
console.log(JSON.stringify({pass:true,dragInputs:1306,dragRenders:1,keyboardCoalescing:true,noYearZero:true,endpoints:true,touchCancel:true}));
