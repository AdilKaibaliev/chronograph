'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const renderer=fs.readFileSync(__dirname+'/renderer.js','utf8'),world=fs.readFileSync(__dirname+'/../world/runtime.js','utf8');
// Execute the production observer callback: a rotation must not rebuild flat
// markers; zoom, resizing and flat-map navigation still need their own layout.
const callback=world.slice(world.indexOf('function updateWorldLabelsBeforePaint()'),world.indexOf('new MutationObserver(updateWorldLabelsBeforePaint)'));
let layouts=0,globe=true,cancelled=0;
const context={worldLabelFrame:4,worldGlobeLayoutKey:'2|1000|600',mapState:{scale:2,tx:0,ty:0},svg:{clientWidth:1000,clientHeight:600,parentElement:{classList:{contains:()=>globe}}},cancelAnimationFrame(){cancelled++;},updateWorldMarkerScale(){layouts++;context.worldGlobeLayoutKey=[context.mapState.scale,context.svg.clientWidth,context.svg.clientHeight].join('|');}};
vm.runInNewContext('function globeLayoutKey(){return [mapState.scale,svg.clientWidth,svg.clientHeight].join("|");}\n'+callback+'\nupdateWorldLabelsBeforePaint();',context);
assert.equal(layouts,0);assert.equal(cancelled,1);
context.mapState.tx=-999;context.mapState.ty=200;context.updateWorldLabelsBeforePaint();assert.equal(layouts,0,'Globe rotation retains existing marker nodes');
context.mapState.scale=3;context.updateWorldLabelsBeforePaint();assert.equal(layouts,1,'Zoom refreshes marker clusters and sizes');
context.svg.clientWidth=390;context.updateWorldLabelsBeforePaint();assert.equal(layouts,2,'Resize recomputes layout');
globe=false;context.updateWorldLabelsBeforePaint();assert.equal(layouts,3,'Flat navigation retains full label layout');
const g={};vm.runInNewContext(renderer,g);const layout=g.ChronographGlobe._geometry.usesGlobeLabelLayout;
for(const [kind,localName,closest,expected]of [['world-marker','g',false,true],['world-territory-label','text',false,true],['','text',true,true],['hidden-layer','g',false,false]]){
 const node={dataset:{},classList:{contains:c=>c===kind},localName,closest:()=>closest};assert.equal(layout(node),expected);node.dataset.groupHidden='true';assert.equal(layout(node),false,'Semantic grouping suppression survives the camera optimization');
}
// Tile arrivals must not touch vector geometry or measure DOM labels.
const draw=renderer.slice(renderer.indexOf('function draw() {'),renderer.indexOf('function requestDraw('));
let earth=0;const paint={frame:1,destroyed:false,state:{mode:'globe'},projectionDirty:false,rebuilding:false,rasterReady:true,pointer:null,wheeling:false,radius:400,geographicTextureWidth:4096,useMotionTexture:g.ChronographGlobe._geometry.useMotionTexture,drawEarth(){earth++;},source:{getBoundingClientRect(){throw Error('Imagery-only update forced map layout');}}};
vm.runInNewContext(draw+'\ndraw();',paint);assert.equal(earth,1);assert.equal(paint.frame,0);
let scheduled=0;const request={projectionDirty:false,frame:0,destroyed:false,requestAnimationFrame(){scheduled++;return 1;},draw(){}};
vm.runInNewContext(renderer.slice(renderer.indexOf('function requestDraw('),renderer.indexOf('function scheduleRebuild('))+'\nrequestDraw(true);requestDraw();requestDraw(true);',request);
assert.equal(scheduled,1);assert.equal(request.projectionDirty,true,'A tile callback must not suppress a pending camera redraw');
console.log('PASS camera-only globe rotation, zoom/resize/flat fallback, visibility, imagery-only drawing and coalesced redraws');
