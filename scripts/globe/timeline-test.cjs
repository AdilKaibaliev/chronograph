'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');

module.exports=function verifyTimeline(script){
 const listeners=new Map(),observers=[],frames=new Map(),children=[];let nextFrame=1,styleWrites=0,yearWrites=0,position=null;
 const track={querySelector:()=>children[0],append:n=>children.push(n),addEventListener(name,handler,capture){assert.equal(capture,true,'Timeline decoration listens before the calendar stops propagation');listeners.set(name,handler);},style:{setProperty(name,value){assert.equal(name,'--time-position');styleWrites++;position=value;}}};
 const originalInput=()=>{},range={min:'0',max:'10000000',value:'0',dataset:{year:'-350000'},oninput:originalInput,closest:()=>track,addEventListener(name,handler){listeners.set(name,handler);}};
 const label={},context={document:{body:{dataset:{},classList:{add(){}}},getElementById:id=>id==='yearRange'?range:id==='timelineYear'?label:null,createElement(){const values={};return {dataset:new Proxy(values,{set(target,name,value){if(name==='year')yearWrites++;target[name]=value;return true;}}),setAttribute(){}};}},MutationObserver:class{constructor(callback){this.callback=callback;observers.push(this);}observe(target){assert(target,'Observers require a live target');this.target=target;}},requestAnimationFrame(callback){const id=nextFrame++;frames.set(id,callback);return id;}};
 context.window=context;vm.runInNewContext(script,context);const api=context.ChronographDesign.mount();
 function flush(){for(const [id,callback]of [...frames]){frames.delete(id);callback();}}
 function notify(){for(const observer of observers)observer.callback([]);}
 assert.equal(children.length,1);assert.equal(children[0].dataset.localeOwned,'true');assert.equal(range.oninput,originalInput);
 assert.equal(position,'0');assert.equal(styleWrites,1);assert.equal(yearWrites,1);
 assert(!listeners.has('pointermove'),'Hovering the timeline must not schedule redraws');
 const initial=[styleWrites,yearWrites];
 for(let i=0;i<100;i++){notify();listeners.get('input')({target:range});}
 assert.equal(frames.size,1,'Coalesce repeated input and mutation notifications');flush();
 assert.deepEqual([styleWrites,yearWrites],initial,'Unchanged value must cause no DOM writes');
 range.value='7000000';range.dataset.year='610';for(let i=0;i<100;i++)notify();
 assert.equal(frames.size,1);flush();assert.equal(position,'0.7');assert.equal(children[0].dataset.year,'610');
 assert.equal(styleWrites,2);assert.equal(yearWrites,2);
 range.value='10000000';range.dataset.year='2026';listeners.get('change')({target:range});flush();assert.equal(position,'1');
 range.value='0';range.dataset.year='-350000';listeners.get('input')({target:range});flush();assert.equal(position,'0');
 listeners.get('input')({target:{}});assert.equal(frames.size,0,'Only the shared range may schedule a pointer update');
 const last=[styleWrites,yearWrites];api.sync();api.sync();assert.deepEqual([styleWrites,yearWrites],last);
 context.ChronographDesign.mount();assert.equal(children.length,1,'Remount must not duplicate the ornament');
 return {zeroNoopWrites:true,hoverFrames:0,coalescedNotifications:200,nativeInputPreserved:true,endpoints:true};
};
if(require.main===module)console.log(JSON.stringify({pass:true,...module.exports(fs.readFileSync(path.join(__dirname,'design.js'),'utf8'))}));
