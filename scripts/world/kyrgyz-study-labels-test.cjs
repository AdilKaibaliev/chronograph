'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('scripts/world/kyrgyz-study-runtime.js','utf8');
const layout=source.slice(source.indexOf('function layoutLabels(){'),source.indexOf('function focus(e){'));
// Adjacent route stops: text must avoid the badges of later stops as well.
for(const scale of [1,5,15]){
 const pins=[[100,100,'Усть-Каменогорская крепость'],[121,100,'Ульба'],[130,155,'Чарыш']].map(([x,y,name])=>{
  const label={style:{},attrs:{},setAttribute(k,v){this.attrs[k]=v;}};
  return {dataset:{px:x/scale,py:y/scale,placeName:name},firstElementChild:{setAttribute(){}},querySelector:()=>label,label};
 });
 const width=text=>text.length*6;
 const context={map:{children:pins,querySelectorAll:()=>pins,contains:()=>false},worldLabelMetrics:()=>({scale,width:600,height:400,point:(x,y)=>[x*scale,y*scale]}),worldLabelWidth:width,svg:{getBoundingClientRect:()=>({left:0,top:0,right:600,bottom:400})},viewport:{querySelectorAll:()=>[]}};
 vm.runInNewContext(layout+';layoutLabels();',context);
 let visible=0;
 for(const pin of pins){
  const label=pin.label;if(label.style.display==='none')continue;visible++;
  const x=+pin.dataset.px*scale,y=+pin.dataset.py*scale,w=width(label.textContent)+6,left=x+label.attrs.x-(label.attrs['text-anchor']==='end'?w:0),r=[left,y+label.attrs.y-12,left+w,y+label.attrs.y+4];
  for(const other of pins){const ox=+other.dataset.px*scale,oy=+other.dataset.py*scale;assert(!(r[0]<ox+11&&r[2]>ox-11&&r[1]<oy+11&&r[3]>oy-11),'A route badge obscures another stop’s label at zoom '+scale);}
 }
 assert.equal(visible,pins.length,'All three route destinations should remain readable');
}
