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
 const panorama=fs.readFileSync(path.join(__dirname,'panorama.js'),'utf8');
 const css=fs.readFileSync(path.join(__dirname,'panorama.css'),'utf8');
 assert(css.includes('writing-mode:vertical-lr;direction:rtl'),'The native vertical track increases upwards');
 assert(css.includes('*(1 - var(--time-position))'),'The shield follows the track from the bottom');
 assert(!panorama.includes("track.addEventListener('keydown'"),'Use the shared calendar for arrow keys');
 const scale=require('../ancient/time-scale.js'),eventNames=[];
 const ruler={children:[],replaceChildren(){this.children.length=0;}};
 const make=(tag,key,parent)=>{const n={style:{},dataset:{},children:[]};parent.children.push(n);return n;};
 const slider={min:'0',max:'10000000',dispatchEvent(e){eventNames.push(e.type);}};
 const draw=panorama.slice(panorama.indexOf(' const f=n=>Math.abs'),panorama.indexOf(' function syncDate(){'));
 vm.runInNewContext(draw+'\nticks();ticks();',{ruler,make,ancientTimeScale:scale,range:slider,tr:key=>key,Event:class{constructor(type){this.type=type;}}});
 assert.deepEqual(ruler.children.map(b=>Number(b.dataset.year)),[2026,1300,610,1,-7000,-20000,-100000,-350000]);
 assert.deepEqual(ruler.children.map(b=>parseFloat(b.style.top)),[0,9,17,24,42,56,78,100]);
 for(const b of ruler.children){
  b.onclick();assert.equal(scale.toYear(Number(slider.value)),Number(b.dataset.year));
  assert.deepEqual(eventNames.splice(0),['input','change']);
  assert.equal(b.children[1].textContent,Number(b.dataset.year)<0?'previous':'current');
 }
 assert(scale.toPosition(-1)<scale.toPosition(1));
 return {zeroNoopWrites:true,hoverFrames:0,coalescedNotifications:200,nativeInputPreserved:true,endpoints:true,verticalStops:ruler.children.length};
};
if(require.main===module)console.log(JSON.stringify({pass:true,...module.exports(fs.readFileSync(path.join(__dirname,'design.js'),'utf8'))}));
