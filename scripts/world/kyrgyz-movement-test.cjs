'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createKyrgyzStudy}=require('./kyrgyz-study-core.js'),html=fs.readFileSync('index.html','utf8'),catalog=JSON.parse(html.match(/const KYRGYZ_STUDY=([^\n]+);/)[1]);
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.style={setProperty:(k,v)=>{this.style[k]=v;}};const classes=new Set();this.classList={contains:k=>classes.has(k),toggle:(k,on)=>{if(on)classes.add(k);else classes.delete(k);},add:k=>classes.add(k)};}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')for(const s of v.split(' '))this.classList.add(s);}getAttribute(k){return this.attrs[k];}
 append(...n){this.children.push(...n);}prepend(n){this.children.unshift(n);}insertBefore(n){this.children.push(n);}replaceChildren(...n){this.children=n;}
 querySelectorAll(s){return this.children.flatMap(n=>[...(s.startsWith('.')&&n.classList.contains(s.slice(1))?[n]:[]),...n.querySelectorAll(s)]);}
 getBoundingClientRect(){return this.rect||{top:0,bottom:0};}
 setPointerCapture(id){this.pointer=id;}hasPointerCapture(id){return this.pointer===id;}releasePointerCapture(){this.pointer=null;}
}
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new Node('div'));return nodes.get(id);},observers=[],frames=[],opened=[];let saves=0,views=0;
get('toolbar').rect={bottom:148};get('mapCard').rect={top:70};
const context={year:1916,language:'ru',KYRGYZ_STUDY:catalog,createKyrgyzStudy,$:get,svg:{namespaceURI:'http://www.w3.org/2000/svg'},viewport:get('viewport'),routeLayer:get('routeLayer'),layerState:{routes:true},mapState:{tx:0,ty:0},wl:r=>r[0],we:(tag,cls,text)=>{const n=new Node(tag);if(cls)n.setAttribute('class',cls);n.textContent=text;return n;},document:{body:get('body'),querySelector:s=>s==='.map-toolbar>.toolbar-block'?get('toolbar'):null,createElementNS:(_,tag)=>new Node(tag),addEventListener(){},dispatchEvent(e){opened.push(e.detail.id);}},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail;}},matchMedia:()=>({matches:false}),localeSelect:{addEventListener(){}},requestAnimationFrame:fn=>frames.push(fn),MutationObserver:class{constructor(fn){this.fn=fn;}observe(target){observers.push({target,fn:this.fn});}},ResizeObserver:class{constructor(fn){this.fn=fn;}observe(target){observers.push({target,fn:this.fn});}},worldLabelMetrics:()=>({scale:2}),project:p=>p,screenPoint:(x,y)=>({x,y}),setViewport:()=>views++,queueLocationSave:()=>saves++};
vm.runInNewContext(fs.readFileSync('scripts/world/kyrgyz-movement-runtime.js','utf8'),context);
const flush=()=>{while(frames.length)frames.shift()();},change=target=>{observers.filter(o=>o.target===target).forEach(o=>o.fn());flush();};flush();
const layer=context.viewport.children.find(n=>n.id==='kyrgyzMovements'),key=get('mapCard').children.find(n=>n.id==='kyrgyzMovementKey');
assert.equal(layer.children.length,0,'General atlas shows optional Kyrgyz routes');assert(key.hidden,'General atlas shows the Kyrgyz movement legend');
const theme=on=>{context.document.body.classList.toggle('kyrgyz-study-mode',on);change(context.document.body);};theme(true);assert.equal(context.year,1916,'Theme activation changes the common year');assert(layer.children.length,'Enabled theme does not show dated routes');
assert.equal(key.style.top,'84px');get('toolbar').rect.bottom=188;change(get('toolbar'));assert.equal(key.style.top,'124px','Legend must follow a wrapped toolbar');
const course=createKyrgyzStudy(catalog),years=[...new Set(catalog.lessons.filter(e=>e.route||e.routes).flatMap(e=>[e.from,e.to,e.to+1]))];
for(const y of years){context.year=y;change(get('timelineYear'));const expected=course.at(y).filter(e=>y>=(e.movementFrom??e.from)&&y<=(e.movementTo??e.to)).flatMap(e=>(e.routes||[e.route]).filter(r=>r?.length>1));assert.equal(layer.children.length,expected.length,'Route dates '+y);assert.equal(key.hidden,!expected.length,'Legend dates '+y);}
context.year=1916;change(get('timelineYear'));assert(layer.children.length);
const enabledCount=layer.children.length;theme(false);assert.equal(context.year,1916);assert.equal(layer.children.length,0,'Closing theme leaves movement routes');assert(key.hidden,'Closing theme leaves the movement legend');theme(true);assert.equal(context.year,1916);assert.equal(layer.children.length,enabledCount,'Reopening theme loses the current routes');assert(!key.hidden);
context.layerState.routes=false;change(context.routeLayer);assert.equal(layer.children.length,0);assert(key.hidden,'Hidden routes retain their legend');context.layerState.routes=true;change(context.routeLayer);assert(layer.children.length,'Routes do not immediately return');
const hit=layer.querySelectorAll('.kyrgyz-movement-hit')[0],event=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){},stopPropagation(){}});
hit.onpointerdown(event(100,100));hit.onpointerup(event(100,100));hit.onclick({detail:1});assert.equal(opened.length,1,'Tap opens exactly once');
hit.onpointerdown(event(100,100));hit.onpointermove(event(125,118));hit.onpointerup(event(125,118));hit.onclick({detail:1});assert.equal(opened.length,1,'Dragging a route opens its lesson');assert.equal(context.mapState.tx,25);assert.equal(context.mapState.ty,18);assert.equal(saves,1);assert.equal(views,1);
hit.onpointerdown(event(100,100));hit.onpointercancel();hit.onpointerup(event(100,100));assert.equal(opened.length,1,'Cancelled gesture opens a lesson');
hit.onkeydown({key:'Enter',preventDefault(){},stopPropagation(){}});assert.equal(opened.length,2);
const toggle=key.children.find(n=>n.tag==='button');toggle.onclick();assert(layer.classList.contains('paused'));toggle.onclick();assert(!layer.classList.contains('paused'));
context.document.body.classList.add('future-mode');change(context.document.body);assert.equal(layer.children.length,0);assert(key.hidden);
assert(observers.some(o=>o.target===context.routeLayer),'Layer control is not observed');
// Exercise the selected-card renderer too: it used to drop every `routes`
// branch when no singular route was set, and only draw the first otherwise.
const selectedSource=fs.readFileSync('scripts/world/kyrgyz-study-runtime.js','utf8');
Node.prototype.addEventListener=function(){};
const selectedMap=new Node('g'),selectedKey=new Node('div');let selected;
const selectedContext={course,year:1982,current:()=>selected,createKyrgyzStudy,date:e=>createKyrgyzStudy.eventDate(e,'ru'),$:()=>({hidden:false}),document:{body:new Node('body'),createElementNS:(_,tag)=>new Node(tag)},svg:{namespaceURI:'svg'},map:selectedMap,key:selectedKey,
 make:(tag,cls,text)=>{const n=new Node(tag);n.textContent=text;return n;},t:k=>k,wl:r=>r[0],project:p=>p,layoutLabels(){},focusPlace(){}};
selectedContext.document.body.classList.add('kyrgyz-study-mode');
vm.runInNewContext(selectedSource.slice(selectedSource.indexOf(' function draw(){'),selectedSource.indexOf(' function choose(')),selectedContext);
for(const [id,count]of [['witness-1517',2],['ky-school-kokand-naryn',2],['ky-study-pamir-naryn-2017',2],['witness-1982',1],['ky-study-iznik-tradition-1331',0]]){
 selected=course.record(id);selectedContext.year=selected.from;selectedContext.draw();
 const paths=selectedMap.querySelectorAll('.kyrgyz-study-route');assert.equal(paths.length,count,'Selected-card route branches '+id);
 assert.equal(selectedKey.children.length,count?2:1,'One route legend per episode '+id);
 if(id==='witness-1982')assert(paths[0].attrs.d.includes(' Q'),'Air relocation lost its arc');
}
// Every older and modern episode has a meaningful symbol, with no generic dots.
for(const episode of catalog.lessons){
 selected=episode;selectedContext.year=episode.from;selectedContext.draw();
 const pins=selectedMap.querySelectorAll('.kyrgyz-study-pin'),icons=selectedMap.querySelectorAll('.kyrgyz-event-icon');
 assert.equal(pins.length,episode.mapPlaces.length);
 assert.equal(icons.length,pins.length,'Meaningful markers in '+episode.id);
 assert(icons.every(n=>n.attrs.d===createKyrgyzStudy.markerStyle(episode).path));
 assert.equal(selectedMap.querySelectorAll('.kyrgyz-marker-badge').length,pins.length);
}
// Modern event symbols use the same selected-card renderer as migration routes.
for(const episode of catalog.lessons.filter(e=>e.eventSymbol)){
 selected=episode;selectedContext.year=episode.from;selectedContext.draw();
 const pins=selectedMap.querySelectorAll('.kyrgyz-study-pin'),icons=selectedMap.querySelectorAll('.kyrgyz-event-icon');
 assert.equal(pins.length,episode.mapPlaces.length,'Located modern event '+episode.id);
 assert.equal(icons.length,pins.length,'One event symbol per location '+episode.id);
 assert(icons.every(n=>n.attrs.d===createKyrgyzStudy.eventStyle(episode.eventSymbol).path));
 assert(pins.every(n=>n.attrs['aria-label'].includes(createKyrgyzStudy.eventDate(episode,'ru'))),'Accessible event dates '+episode.id);
 assert.equal(selectedMap.querySelectorAll('.kyrgyz-study-route').length,0,'No invented movement route '+episode.id);
}
let camera;const fitContext={SVG_W:1000,SVG_H:600,project:p=>p,animateCamera:v=>camera=v,focusLonLat(){}};
vm.runInNewContext(selectedSource.slice(selectedSource.indexOf(' function focus(e){'),selectedSource.indexOf(' function focusPlace(')),fitContext);
fitContext.focus({routes:[[[10,20],[20,30]],[[100,40],[150,50]]],mapPlaces:[]});
for(const p of [[10,20],[150,50]]){const x=p[0]*camera.scale+camera.tx,y=p[1]*camera.scale+camera.ty;assert(x>=0&&x<=1000&&y>=0&&y<=600,'Fit must include every branch');}
let focused;const placeContext={current:()=>course.record('witness-1517'),mapState:{scale:7},focusLonLat:(...args)=>focused=args,panel:{querySelectorAll:()=>[]},queueLocationSave(){}};
vm.runInNewContext(selectedSource.slice(selectedSource.indexOf(' function focusPlace('),selectedSource.indexOf(' function draw(){')),placeContext);
placeContext.focusPlace(4);assert.deepEqual(focused,[77.97,42.03,24],'Place selection needs a readable local scale');
placeContext.mapState.scale=40;placeContext.focusPlace(4);assert.equal(focused[2],40,'Place selection must not zoom an already close view out');

context.document.body.classList.toggle("future-mode",false);change(context.document.body);
for(const y of [1982,1983,1986,1987]){context.year=y;change(get('timelineYear'));const temporary=layer.children.filter(n=>n.getAttribute('data-movement')==='ky-study-turkey-temporary-1982');assert.equal(temporary.length,y===1982?2:0,'Temporary residence must not replay the 1982 relocation in '+y);}

selected=course.record("ky-study-turkey-temporary-1982");selectedContext.year=1987;selectedContext.draw();assert.equal(selectedMap.querySelectorAll(".kyrgyz-study-route").length,0,"Selected residence must not replay 1982 arrows in 1987");

console.log(JSON.stringify({pass:true,routeBoundaryYears:years.length,checks:'opt-in theme, default-hidden routes and legend, same-year off/on restoration, dated routes, layer toggle, tap once, drag, cancel, keyboard, pause, future mode'}));
