'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/renderer.js','utf8'),context={};vm.runInNewContext(source,context);
const {createSubtreeCache,sameGeographicRecords,maskSurfaceBounds,prepareMotionBitmap}=context.ChronographGlobe._geometry;
function node(parent=null){const n={parentNode:parent,children:[]};if(parent)parent.children.push(n);return n;}
const root=node(),viewport=node(root),land=node(viewport),country=node(land),labels=node(viewport),label=node(labels);
const cache=createSubtreeCache();cache.use('ru|desktop');
const put=n=>cache.set(n,{key:'geo',node:n,records:[]});
for(const n of [root,viewport,land,country,labels,label])put(n);
cache.invalidate([{type:'characterData',target:node(label)}],root,viewport);
assert(cache.get(land,'geo'));assert(cache.get(country,'geo'),'Changing a year caption must retain unrelated geographic layers');
assert.equal(cache.get(labels,'geo'),null);assert.equal(cache.get(viewport,'geo'),null);
put(viewport);cache.invalidate([{type:'attributes',attributeName:'transform',target:viewport}],root,viewport);
assert(cache.get(viewport,'geo'),'Camera movement does not invalidate geographic content');
cache.invalidate([{type:'attributes',attributeName:'style',target:land}],root,viewport);
assert.equal(cache.get(country,'geo'),null,'Inherited opacity and fill changes invalidate descendants');
for(const n of [land,country,labels,label])put(n);
cache.invalidate([{type:'childList',target:labels,addedNodes:[label]}],root,viewport);
assert(cache.get(country,'geo'));assert.equal(cache.get(label,'geo'),null,'A reparented node must not retain styles from its old parent');
assert.equal(cache.get(country,'icon'),null,'Local icons and geographic paths use separate contexts');
cache.use('ky|desktop');assert.equal(cache.get(country,'geo'),null,'Language and layout changes refresh all cached paint');
const fill={kind:'path'},mask={kind:'path',definition:true},use={kind:'use'},place={kind:'anchor'},text={kind:'point'};
assert(sameGeographicRecords([fill,mask,use,place],[fill,mask,use,text]),'New labels alone do not require rerasterizing the world');
assert(!sameGeographicRecords([fill,mask,use],[fill,{...mask},use]),'A new political subtraction mask must invalidate motion imagery');
assert(!sameGeographicRecords([fill,mask,use],[use,fill,mask]),'Paint order is part of the retained texture');
assert(!sameGeographicRecords([fill,mask,use],[fill,mask]),'Removed territory templates must disappear from motion imagery too');
// Exercise production reuse with live-node placeholders: no style-read phase
// may detach an old layer and force a synchronous browser layout.
const original=node(),retained={name:'retained'},record={kind:'path',node:retained},slot={};
let appended=null,cloned=0;
const reuse={subtreeCache:{get:()=>({node:retained,records:[record],nodes:900})},document:{createComment:()=>slot},reusedSubtrees:[],records:[],buildMetrics:{reused:0},cloneBranch(){cloned++;}};
vm.runInNewContext(source.slice(source.indexOf('function cloneTree('),source.indexOf('function cloneBranch(')),reuse);
reuse.cloneTree(original,{append:n=>{appended=n;}});
assert.equal(appended,slot);assert.equal(cloned,0);assert.equal(reuse.records[0],record);assert.equal(reuse.reusedSubtrees[0].node,retained);assert.equal(reuse.buildMetrics.reused,900);
console.log('PASS incremental year layers, inherited paint invalidation, camera/locale changes, stable motion texture and deferred DOM commit');
// Test the actual projected DOM commit. A stable contour must stay mounted
// through a date change, including replacement of adjacent labels and masks.
{
 const view={};
 vm.runInNewContext(source.slice(source.indexOf('function changedMutations('),source.indexOf('function createSubtreeCache(')),view);
 const styled={getAttribute:()=> 'visible'};
 const change=oldValue=>({type:'attributes',attributeName:'style',target:styled,oldValue});
 assert.equal(view.changedMutations([change('visible'),change('hidden')]).length,0);
 assert.equal(view.changedMutations([change('hidden'),change('visible')]).length,1);
 class Element {
  constructor(name,paint='green'){
   this.localName=name;this.attributes=[{namespaceURI:null,localName:'fill',value:paint}];
   this.childNodes=[];this.moves=0;
  }
  getAttributeNS(){return this.attributes[0].value;}
  get firstChild(){return this.childNodes[0]||null}
  get nextSibling(){const list=this.parentNode.childNodes;return list[list.indexOf(this)+1]||null;}
  insertBefore(n,ref){
   if(n.parentNode)n.parentNode.removeChild(n);
   n.parentNode=this;this.childNodes.splice(ref?this.childNodes.indexOf(ref):this.childNodes.length,0,n);
  }
  removeChild(n){const i=this.childNodes.indexOf(n);assert(i>=0);this.childNodes.splice(i,1);n.moves++;n.parentNode=null;}
  replaceWith(n){const p=this.parentNode;p.insertBefore(n,this);p.removeChild(this);}
  append(...nodes){for(const n of nodes)this.insertBefore(n,null);return this;}
 }
 const mounted=new WeakMap(),globe=new Element('svg'),original={},wrap={};
 const stable=new Element('path'),oldLabel=new Element('text'),newLabel=new Element('text');
 const layer=new Element('g').append(stable,oldLabel),content=new Element('g').append(layer);
 const commit=(g,holder,slots)=>{
  const entry={node:g},container={node:holder};
  view.commitProjectedLayers([{original,entry},{original:wrap,entry:container}],slots,mounted,globe,[holder]);
  assert.equal(container.node,globe.firstChild);assert.equal(entry.node,container.node.firstChild);
 };
 commit(layer,content,[]);
 const place=new Element('slot'),next=new Element('g').append(newLabel,place);
 commit(next,new Element('g').append(next),[{slot:place,node:stable}]);
 assert.equal(globe.firstChild,content);assert.equal(content.firstChild,layer);
 assert.deepEqual(layer.childNodes,[newLabel,stable]);assert.equal(oldLabel.parentNode,null);
 assert.equal(stable.moves+content.moves+layer.moves,0);
 const nextPlace=new Element('slot'),blue=new Element('g','blue').append(nextPlace);
 commit(blue,new Element('g').append(blue),[{slot:nextPlace,node:stable}]);
 assert.equal(content.firstChild,blue);assert.equal(blue.firstChild,stable);
 assert.equal(layer.parentNode,null);assert.equal(stable.moves,1);
 console.log('PASS stable projected borders, paint changes, live layer order and transient label styles');
}
const sphere={x:0,y:-20,width:1440,height:740};
assert.deepEqual(JSON.parse(JSON.stringify(maskSurfaceBounds([[800,200],[850,250]],sphere))),{x:798,y:198,width:54,height:54});
assert.deepEqual(JSON.parse(JSON.stringify(maskSurfaceBounds([[-100,-100],[1500,900]],sphere))),sphere,'Global and seam-spanning consumers retain the full world');
assert.equal(maskSurfaceBounds([[Infinity,Infinity],[-Infinity,-Infinity]],sphere),null,'Unknown bounds must not crop a valid mask');
assert.equal(maskSurfaceBounds([[2000,900],[2100,1000]],sphere),null);
async function bitmapChecks(){
 let closed=0,current=true,resolve;
 const bitmap={close(){closed++;}},image={},factory=(input,options)=>{assert.equal(input,image);assert.deepEqual(JSON.parse(JSON.stringify(options)),{imageOrientation:'flipY',premultiplyAlpha:'none'});return new Promise(r=>{resolve=r;});};
 const stale=prepareMotionBitmap(image,()=>current,factory);current=false;resolve(bitmap);assert.equal(await stale,null);assert.equal(closed,1,'An obsolete year never uploads its bitmap and releases its memory');
 current=true;const fresh=prepareMotionBitmap(image,()=>current,factory);resolve(bitmap);assert.equal(await fresh,bitmap);assert.equal(closed,1,'The caller owns the current bitmap until upload completes');
 await assert.rejects(prepareMotionBitmap(image,()=>true,undefined),/unavailable/,'Unsupported async decode keeps the vector map instead of synchronously blocking it');
 console.log('PASS bounded mask surfaces, asynchronous bitmap orientation, obsolete-year cancellation and bitmap ownership');
}
bitmapChecks().catch(error=>{console.error(error);process.exitCode=1;});
