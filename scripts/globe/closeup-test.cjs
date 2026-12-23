'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const detail=require('./closeup.js');
const renderer=fs.readFileSync(path.join(__dirname,'renderer.js'),'utf8');
const desktop={width:1382,height:796,dpr:1},phone={width:489,height:952,dpr:2};
const center={lon:74.608154,lat:42.86791,radius:5900000};
for(const display of [desktop,phone]){
 assert.equal(detail.plan({...display,...center,radius:8800}),null);
 for(const lon of [-180,-179.99,-73.9,0,74.608154,179.99,180])for(const lat of [-75,-45,0,42.87,75])for(const radius of [9000,30000,155000,800000,3800000,8000000]){
  const p=detail.plan({...display,lon,lat,radius,maxTexture:2048});
  assert(p&&p.width<=2048&&p.height<=2048);
  assert(p.width*p.height<=(display===phone?1400000:2600000));
  assert(p.photos.length<=(display===phone?24:40)&&p.vectors.length<=(display===phone?6:10));
  for(const t of p.photos.concat(p.vectors)){
   assert(t.col>=0&&t.col<2**t.z&&t.y>=0&&t.y<2**t.z&&t.z<=14);
  }
  assert(p.box[0]<p.cx&&p.box[2]>p.cx&&p.box[1]<p.cy&&p.box[3]>p.cy);
  // Compare the globe shader's relative Mercator offsets with the absolute
  // spherical inverse, including antimeridian views and sub-metre zoom.
  for(const ax of [-.49,0,.49])for(const ay of [-.49,0,.49]){
   const x=display.width*ax/radius,y=display.height*ay/radius,q=x*x+y*y,z=Math.sqrt(1-q);
   const sl=Math.sin(lat*Math.PI/180),cl=Math.cos(lat*Math.PI/180);
   const ds=y*cl-sl*q/(1+z),u=ds/(cl*cl-ds*sl),dx=x/(z*cl-y*sl);
   const mx=Math.abs(dx)<.04?dx*(1-dx*dx*(1/3-dx*dx*.2)):Math.atan(dx);
   const my=Math.abs(u)<.04?u*(1+u*u*(1/3+u*u*.2)):.5*Math.log((1+u)/(1-u));
   const north=Math.asin(sl*z+cl*y)*180/Math.PI,theta=Math.atan2(x,z*cl-y*sl);
   assert(Math.abs(mx-theta)*radius<.01);
   if(Math.abs(north)<85)assert(Math.abs(p.cy-my/(2*Math.PI)-detail.mercY(north))*p.world<.01);
  }
 }
}
const v={...desktop,...center,lang:'ru'};
const plan=detail.plan(v);assert.equal(plan.vectors[0].z,14);
assert.throws(()=>detail.vectorTemplate({tiles:['https://example.com/{z}/{x}/{y}.pbf']}));
assert.equal(detail.vectorTemplate({tiles:['https://tiles.openfreemap.org/planet/20261220_080001_pt/{z}/{x}/{y}.pbf']}).startsWith('https://tiles.openfreemap.org/planet/'),true);
assert.throws(()=>detail.parseTile(Uint8Array.from([26,23,62])));
assert.throws(()=>detail.paths(Uint8Array.from([10,2,2])));

// Minimal real MVT wire encodings exercise packed fields, names, point, line
// and polygon geometries. No external requests are made by this test.
function vint(v){const a=[];while(v>127){a.push(v%128+128);v=Math.floor(v/128);}return [...a,v];}
function block(k,a){return [k,...vint(a.length),...a];}
function text(k,s){return block(k,Buffer.from(s));}
function layer(name,type,kind,title,commands){
 const f=[...block(18,[0,0,1,1]),24,type,...block(34,commands.flatMap(vint))];
 return block(26,[...text(10,name),...block(18,f),...text(26,'class'),...text(26,'name:ru'),
  ...block(34,text(10,kind)),...block(34,text(10,title)),40,...vint(4096),120,2]);
}
const tile=Uint8Array.from([
 ...layer('mountain_peak',1,'saddle','Перевал Торугарт',[9,4096,4096]),
 ...layer('building',3,'house','',[9,4096,4096,26,30,0,0,28,29,0,15]),
 ...layer('transportation',2,'secondary','',[9,3900,4096,10,420,0]),
 ...layer('waterway',2,'river','',[9,4000,4096,10,220,30])
]);
const data=detail.parseTile(tile);
assert.equal(data.mountain_peak.features[0].tags['name:ru'],'Перевал Торугарт');
const labels=[],ctx=new Proxy({measureText:s=>({width:s.length*6}),fillText:s=>labels.push(s)},{get:(a,k)=>a[k]||(()=>{})});
const cache=new Map([[plan.vectors[0].key,{data}]]);
const city=detail.paint(ctx,plan,cache);
assert.equal(city.buildings,1);assert.equal(city.roads,1);assert.equal(city.passes,1);
assert.deepEqual(labels,['Перевал Торугарт']);
const nature=detail.paint(ctx,{...plan,urban:false},cache);
assert.equal(nature.buildings,0);assert.equal(nature.roads,0);assert.equal(nature.passes,1);
const camera=renderer.slice(renderer.indexOf('function zoomCamera('),renderer.indexOf('function pointerDown('));
for(const lat of [0,42.87,65])for(const radius of [1200,250000,4000000]){
 const c={state:{lon:74.61,lat,zoom:radius/300},radius,baseRadius:()=>300,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),
  norm:x=>x,overlay:{getBoundingClientRect:()=>({top:0,left:0,width:1000,height:600})},requestDraw(){}};
 vm.runInNewContext(camera,c);
 c.zoomCamera(c.state.zoom*2,660,360);
 assert.equal(c.radius,radius*2);
 c.zoomCamera(c.state.zoom/2,660,360);
 assert(Math.abs(c.state.lat-lat)<1e-8&&Math.abs(c.state.lon-74.61)<1e-8);
}
assert(renderer.includes('if(radius<9000')&&renderer.includes('new Worker(url)'));
assert(renderer.includes('localFrame.xy+vec2(ldx,-ldy)*localFrame.zw'));
assert(!/maps\.google|googleapis\.com/i.test(fs.readFileSync(path.join(__dirname,'closeup.js'),'utf8')));
console.log('PASS local relief, rivers, passes, urban visibility, precise wheel focus and 420 bounded camera views');
