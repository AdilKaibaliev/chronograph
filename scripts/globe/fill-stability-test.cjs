'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={};vm.runInNewContext(fs.readFileSync(__dirname+'/renderer.js','utf8'),c);
const {createMapCoordinates,configureGeographicSnapshot,styleTerritoryPaint,useMotionTexture,setMotionVisibility,restoreSnapshotVisibility}=c.ChronographGlobe._geometry;
const {applyTerritoryContrast}=c.ChronographGlobe._geometry;
function element(){return{attributes:{},setAttribute(k,v){this.attributes[k]=String(v);},removeAttribute(k){delete this.attributes[k];}};}
// Test the final SVG-image viewport transform, not only the D3 projection.
// The old default meet transform letterboxed this non-2:1 source viewBox.
for(const width of [2048,4096]){
 const coordinates=createMapCoordinates(),snapshot=element();configureGeographicSnapshot(snapshot,coordinates,width);
 const [x,y,w,h]=snapshot.attributes.viewBox.split(' ').map(Number),W=+snapshot.attributes.width,H=+snapshot.attributes.height;
 const stretch=snapshot.attributes.preserveAspectRatio==='none',scale=Math.min(W/w,H/h);
 for(const [lon,lat]of [[-180,90],[180,-90],[78.39,42.49],[39.8262,21.4225],[-74,40.7],[150,-35]]){
  const p=coordinates.project([lon,lat]);
  const px=stretch?(p[0]-x)*W/w:(W-w*scale)/2+(p[0]-x)*scale;
  const py=stretch?(p[1]-y)*H/h:(H-h*scale)/2+(p[1]-y)*scale;
  assert(Math.abs(px/W*360-180-lon)<1e-9,'Motion texture must not shift longitude');
  assert(Math.abs(90-py/H*180-lat)<1e-9,'Motion texture must not shift latitude');
 }
}
function style(){return{values:{},priorities:{},setProperty(k,v,p=''){this.values[k]=v;this.priorities[k]=p;this[k]=v;},getPropertyPriority(k){return this.priorities[k]||'';}};}
function paint(kind,{opacity=.513,fill='#879a58',stroke='#879a58',empire=false,ancient=false}={}){
 const values=new Set(kind.split(' ')),group=kind?{classList:{contains:v=>values.has(v)}}:null;
 const original={localName:'path',dataset:{},classList:{contains:v=>empire&&v==='empire-path'},hasAttribute:k=>ancient&&k==='data-ancient-territory',closest:()=>group};
 const clone={style:style()};clone.style.setProperty('fill-opacity',String(opacity));
 styleTerritoryPaint(original,clone,{fill,fillOpacity:String(opacity),stroke,strokeOpacity:'1'});return clone.style;
}
assert(+paint('polity')['fill-opacity']>.75,'Unclassed paths inside real world-territory groups get readable solid fills');
assert.equal(paint('polity').stroke,'#eee0ba','A country border must differ from its fill');
{
 const node={style:style()},original={localName:'path',dataset:{},classList:{contains:k=>k==='empire-path'},hasAttribute:()=>false,closest:()=>null};
 styleTerritoryPaint(original,node,{fill:'#fff',fillOpacity:'.42',stroke:'#fff',strokeOpacity:'1'});
 const overview=node.style['fill-opacity'];
 for(let i=0;i<3;i++){
  applyTerritoryContrast(node,true);assert.equal(+node.style['fill-opacity'],.31*Number(overview));assert.equal(node.style.strokeOpacity,'.69');
  applyTerritoryContrast(node,false);assert.equal(node.style['fill-opacity'],overview);assert.equal(node.style.strokeOpacity,'.9');
 }
}
assert.equal(+paint('polity',{opacity:0})['fill-opacity'],0,'The user can still hide fills');
assert.equal(+paint('polity',{opacity:1})['fill-opacity'],1);
for(const kind of ['cultural','settlement','influence','landscape'])assert.equal(+paint(kind)['fill-opacity'],.513,'Context and diaspora regions keep their semantic opacity');
assert.equal(+paint('polity',{fill:'url(#occupation)'})['fill-opacity'],.513,'Occupation hatches retain their own paint');
assert.equal(paint('polity',{stroke:'none'}).stroke,undefined,'Do not invent internal borders in a unified territory');
assert(+paint('',{empire:true})['fill-opacity']>.75);assert(+paint('',{ancient:true})['fill-opacity']>.75);
for(const alpha of [.12,.38,.513,0]){
 const original={localName:'use',dataset:{},classList:{contains:v=>v==='world-province-remainder'},hasAttribute:()=>false,closest:()=>null},clone={style:style()};
 styleTerritoryPaint(original,clone,{opacity:String(alpha)});
 assert.equal(+clone.style.opacity,+paint('polity',{opacity:alpha})['fill-opacity'],'A restored province uses the same opacity curve as its parent');
}
assert(useMotionTexture(true,true),'Camera motion uses the aligned texture at both world and regional zoom');
assert(!useMotionTexture(false,true),'An unfinished bitmap must never hide vector territories');
assert(!useMotionTexture(true,false),'Resting frames restore sharp, clickable vectors');
for(const kind of ['path','use']){
 const live={style:style()},snapshot={style:style()};live.style.setProperty('display','inline');live.style.setProperty('visibility','visible');
 const record={kind,node:live};setMotionVisibility(record,true);Object.assign(snapshot.style,live.style);
 restoreSnapshotVisibility(snapshot,record);assert.equal(snapshot.style[kind==='use'?'display':'visibility'],kind==='use'?'inline':'visible');
 assert.equal(live.style[kind==='use'?'display':'visibility'],kind==='use'?'none':'hidden','Preparing a texture must not expose stale live geometry');
}
console.log('PASS globe fill contrast, semantic opacity, full-sphere raster alignment, motion/rest handoff and pointer-up cache race');
