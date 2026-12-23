/* Close-range ground detail for Chronograph's existing orthographic globe.
 * Runs in a worker on browsers with OffscreenCanvas. No imports or API keys.
 * Imagery: EOxCloudless 2016 / modified Copernicus Sentinel data 2016 & 2017, CC BY 4.0.
 * Vectors: OpenFreeMap, OpenMapTiles (CC BY) and OpenStreetMap contributors (ODbL).
 */
(function(scope) {
 'use strict';
 const TAU=2*Math.PI, DEG=Math.PI/180;
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
 const mercY=lat=>.5-Math.asinh(Math.tan(clamp(lat,-85.05112878,85.05112878)*DEG))/TAU;
 const imagery='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/';
 const indexURL='https://tiles.openfreemap.org/planet';
 const layers=new Set(['water','waterway','water_name','mountain_peak','place','transportation','transportation_name','building']);
 const wanted=k=>['class','subclass','name','name:en','name:ru','name:ky','name_en','ele','rank','brunnel','ref','type'].includes(k);
 const urban=k=>['building','transportation','transportation_name','place'].includes(k);

 // All positions are normalised Web Mercator coordinates. Keep the unwrapped
 // column for painting across the date line, wrap only the actual tile key.
 function cover(box,start,budget,kind) {
  for(let z=start;z>=4;z--){
   const n=2**z, x0=Math.floor(box[0]*n),x1=Math.ceil(box[2]*n)-1;
   const y0=Math.max(0,Math.floor(box[1]*n)),y1=Math.min(n-1,Math.ceil(box[3]*n)-1);
   if((x1-x0+1)*(y1-y0+1)>budget)continue;
   const result=[];
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const col=(x%n+n)%n;
    result.push({kind,z,x,y,col,key:[kind,z,col,y].join('/'),
     priority:Math.hypot(x+.5-n*(box[0]+box[2])/2,y+.5-n*(box[1]+box[3])/2)});
   }
   return result.sort((a,b)=>a.priority-b.priority);
  }
  return [];
 }
 function plan(v) {
  const {width:w,height:h,lon,lat,radius:r}=v;
  if(![w,h,lon,lat,r].every(Number.isFinite)||w<1||h<1||r<9000||Math.abs(lat)>85.05)return null;
  const cx=.5+lon/360,cy=mercY(lat),sl=Math.sin(lat*DEG),cl=Math.cos(lat*DEG);
  const world=TAU*r*cl, mobile=w<650;
  const pts=[];
  for(const i of [-1,0,1])for(const j of [-1,0,1]){
   const x=i*w*.51/r,y=j*h*.51/r,z=Math.sqrt(Math.max(0,1-x*x-y*y));
   pts.push([cx+Math.atan2(x,z*cl-y*sl)/TAU,mercY(Math.asin(clamp(z*sl+y*cl,-1,1))/DEG)]);
  }
  const xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0]));
  const ymin=Math.max(0,Math.min(...pts.map(p=>p[1]))),ymax=Math.min(1,Math.max(...pts.map(p=>p[1])));
  const dx=xmax-xmin,dy=ymax-ymin;
  if(dx<=0||dy<=0||dx>.35)return null;
  const edge=Math.min(4096,v.maxTexture||2048),limit=mobile?1400000:2600000;
  const scale=Math.min(world*clamp(v.dpr||1,1,2),edge/dx,edge/dy,Math.sqrt(limit/(dx*dy)));
  const box=[xmin,ymin,xmax,ymax];
  const photos=cover(box,clamp(Math.ceil(Math.log2(scale/256)),6,14),mobile?24:40,'s');
  const vectors=world>=56000?cover(box,clamp(Math.floor(Math.log2(world/430)),7,14),mobile?6:10,'v'):[];
  return {box,world,cx,cy,width:Math.max(1,Math.floor(dx*scale)),height:Math.max(1,Math.floor(dy*scale)),
   ratio:scale/world,photos,vectors,urban:v.urban!==false,lang:v.lang||'en',mobile};
 }

 // Read the small subset of Mapbox Vector Tile protobuf fields used here.
 // Bound all slices, feature sizes and varints before painting any geometry.
 const decoder=new TextDecoder();
 class Reader {
  constructor(bytes){this.b=bytes;this.i=0;}
  get more(){return this.i<this.b.length;}
  skip(n){const at=this.i;if(n<0||at+n>this.b.length)throw Error('Truncated tile');this.i+=n;return at;}
  num(){
   let k=0,m=1;
   for(let j=0;j<10&&this.more;j++){
    const b=this.b[this.i++]; k+=(b&127)*m;if(b<128)return k;m*=128;
   }
   throw Error('Bad integer');
  }
  bytes(){const n=this.num(),at=this.skip(n);return this.b.subarray(at,at+n);}
  text(){return decoder.decode(this.bytes());}
  ignore(w){if(w===0)this.num();else if(w===2)this.skip(this.num());else if(w===1||w===5)this.skip(w===1?8:4);else throw Error('Unexpected field');}
 }
 const signed=n=>n%2?-(n+1)/2:n/2;
 function value(bytes){
  const r=new Reader(bytes);if(!r.more)return null;
  const key=r.num();
  if(key===10)return r.text();
  if(key===48)return signed(r.num());
  if(key===32||key===40||key===56)return r.num();
  if(key===21||key===25){
   const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
   return key===21?d.getFloat32(r.i,true):d.getFloat64(r.i,true);
  }
  return null;
 }
 function paths(bytes){
  const r=new Reader(bytes),parts=[];let x=0,y=0,line;
  while(r.more){
   const cmd=r.num(),k=cmd%8,count=Math.floor(cmd/8);
   if(count<1||count>1000000)throw Error('Bad vertex count');
   if(k===7)continue;
   if(k!==1&&k!==2)throw Error('Bad command');
   for(let j=0;j<count;j++){
    x+=signed(r.num());y+=signed(r.num());
    if(k===1){line=[];parts.push(line);}
    if(!line||Math.max(Math.abs(x),Math.abs(y))>1e7)throw Error('Invalid coordinate');
    line.push(x,y);
   }
  }
  return parts;
 }
 function feature(bytes,layer,keys,values){
  const r=new Reader(bytes),tags=Object.create(null);
  let geo,type;
  while(r.more){
   const key=r.num();
   if(key===18){
    const t=new Reader(r.bytes());
    while(t.more){const k=keys[t.num()],id=t.num();if(k)tags[k]=values[id];}
   }else if(key===24)type=r.num();
   else if(key===34)geo=r.bytes();
   else r.ignore(key%8);
  }
  if(!geo||!type)return;
  if(layer==='mountain_peak'&&type!==1)return;
  if(layer==='place'&&!['city','town','village','hamlet','suburb','neighbourhood'].includes(tags.class))return;
  if(layer==='transportation'&&['aerialway','ferry'].includes(tags.class))return;
  return {tags,type,geo};
 }
 function parseTile(buffer,z){
  if(buffer.byteLength>6500000)throw Error('Oversized tile');
  const tile=new Reader(new Uint8Array(buffer)),out=Object.create(null);
  while(tile.more){
   const field=tile.num();if(field!==26){tile.ignore(field%8);continue;}
   const r=new Reader(tile.bytes()),keys=[],values=[],rows=[];
   let layer,extent=4096;
   while(r.more){
    const key=r.num();
    if(key===10){layer=r.text();if(!layers.has(layer))break;}
    else if(key===18)rows.push(r.bytes());
    else if(key===26){const k=r.text();keys.push(wanted(k)?k:null);}
    else if(key===34)values.push(value(r.bytes()));
    else if(key===40)extent=r.num();
    else r.ignore(key%8);
   }
   if(!layers.has(layer)||!extent||extent>65536||rows.length>60000)continue;
   const features=[];
   for(const row of rows){const f=feature(row,layer,keys,values);if(f)features.push(f);}
   out[layer]={features,extent};
  }
  return out;
 }

 function rect(t,p){
  const n=2**t.z,[w,north,e,south]=p.box;
  const width=p.width/((e-w)*n),height=p.height/((south-north)*n);
  return [(t.x-n*w)*width,(t.y-n*north)*height,width,height];
 }
 function nameOf(tags,lang){
  return String(tags['name:'+lang]||tags.name||(lang==='en'&&tags.name_en)||tags.ref||'').slice(0,68);
 }
 function paint(ctx,p,cache){
  const {width:w,height:h,ratio:d,world,lang}=p;
  const mpp=40075017/world*Math.cos(Math.atan(Math.sinh((.5-p.cy)*TAU)));
  const units=lang==='en'?'m':'м',labels=[];
  ctx.clearRect(0,0,w,h);
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  let images=0,vectors=0,buildings=0,roads=0,passes=0;
  for(const t of p.photos){
   const tile=cache.get(t.key);if(!tile)continue;
   const [x,y,a,b]=rect(t,p);
   ctx.drawImage(tile.data,x-.45,y-.45,a+.9,b+.9);
   images++;
  }
  const available=p.vectors.filter(t=>cache.has(t.key));
  const masks=['water','waterway','transportation','building','transportation_name','water_name','place','mountain_peak'];
  vectors=available.length;
  for(const t of available){
   const [x,y,a,b]=rect(t,p);
   const data=cache.get(t.key).data;
   ctx.save();ctx.beginPath();ctx.rect(x,y,a+.3,b+.3);ctx.clip();
   for(const layer of masks){
    const info=data[layer];if(!info||(!p.urban&&urban(layer)))continue;
    if(layer==='building'&&mpp>6)continue;
    if(layer==='transportation_name'&&mpp>28)continue;
    const sx=a/info.extent,sy=b/info.extent;
    for(const f of info.features){
     const tags=f.tags,c=tags.class;
     const label=layer==='water_name'||layer==='place'||layer==='transportation_name'||layer==='mountain_peak';
     const major=['motorway','trunk','primary','secondary'].includes(c);
     const trail=['path','track','service','minor','footway'].includes(c);
     if(layer==='transportation'&&((!major&&mpp>80)||(trail&&mpp>22)))continue;
     if(layer==='waterway'&&mpp>45&&c!=='river'&&c!=='canal')continue;
     if(layer==='place'&&mpp<8&&['city','town'].includes(c))continue;
     const parts=paths(f.geo);
     if(label){
      let text=nameOf(tags,lang);
      const saddle=c==='saddle';
      if(!text&&!(layer==='mountain_peak'&&tags.ele>0))continue;
      const isPeak=layer==='mountain_peak',street=layer==='transportation_name';
      const altitude=isPeak&&tags.ele>0?Math.round(tags.ele)+' '+units:'';
      if(saddle&&lang!=='en'&&text.includes('/'))text=text.split('/').find(n=>/[А-Яа-яӨҮҢөүң]/.test(n))||text;
      if(saddle&&!/перевал|ашуу|\bpass\b/iu.test(text)){
       text=lang==='ru'?'Перевал '+text:lang==='ky'?text+' ашуусу':text+' Pass';
      }
      if(isPeak)text=text.trim()+(altitude?'  '+altitude:'');
      let best;
      for(const path of parts){
       for(let k=0;k<path.length;k+=2){
        const px=x+path[k]*sx,py=y+path[k+1]*sy;
        if(px<0||py<0||px>w||py>h)continue;
        const i=k+3<path.length?k+2:k-2;
        let angle=0,len=0;
        if(i>=0){
         const dx=(path[i]-path[k])*sx,dy=(path[i+1]-path[k+1])*sy;
         angle=Math.atan2(dy,dx);if(angle>Math.PI/2)angle-=Math.PI;if(angle< -Math.PI/2)angle+=Math.PI;
         len=Math.hypot(dx,dy);
        }
        const score=Math.min(len,180*d)-Math.hypot(px-w/2,py-h/2)*.08;
        if(!best||best.score<score)best={px,py,angle,score};
       }
      }
      if(best)labels.push({...best,text,layer,isPeak,saddle,street,rank:saddle?0:isPeak?1:street&&major?2:layer==='water_name'?3:street?5:4,importance:Number(tags.rank)||0});
      continue;
     }
     const house=layer==='building';
     ctx.beginPath();
     let visible=false;
     for(const path of parts){
      if(!path.length)continue;
      if(house){
       let lo=Infinity,loY=Infinity,hi=-Infinity,hiY=-Infinity;
       for(let k=0;k<path.length;k+=2){
        lo=Math.min(lo,path[k]);hi=Math.max(hi,path[k]);loY=Math.min(loY,path[k+1]);hiY=Math.max(hiY,path[k+1]);
       }
       if(x+lo*sx>w||x+hi*sx<0||y+loY*sy>h||y+hiY*sy<0)continue;
       buildings++;
      }
      visible=true;
      ctx.moveTo(x+path[0]*sx,y+path[1]*sy);
      for(let k=2;k<path.length;k+=2)ctx.lineTo(x+path[k]*sx,y+path[k+1]*sy);
      if(f.type===3)ctx.closePath();
     }
     if(!visible)continue;
     const stroke=(color,size)=>{ctx.lineWidth=size*d;ctx.strokeStyle=color;ctx.stroke();};
     ctx.lineJoin='round';ctx.lineCap='round';
     if(layer==='water'){
      ctx.fillStyle='rgba(34,132,172,.68)';ctx.fill('evenodd');stroke('#87d1e5',.8);
     }else if(layer==='waterway'){
      const weight=c==='river'?2.2:c==='canal'?1.5:1;
      stroke('#194557',weight+.9);stroke('#69cde9',weight);
     }else if(house){
      ctx.fillStyle='rgba(244,228,192,.86)';ctx.fill('evenodd');stroke('#4b4039',.95);
     }else{
      roads++;
      const rail=c==='rail'||c==='transit';
      const weight=clamp((major?8:trail?1.5:4)/mpp,major?1.8:trail ? .8 : 1.3,major?10:6);
      const dashed=rail||tags.brunnel==='tunnel'||c==='path'||c==='track';
      if(dashed)ctx.setLineDash([3.5*d,3*d]);
      stroke(trail?'rgba(34,36,32,.44)':'rgba(41,34,25,.85)',weight+(trail ? .8 : 1.7));
      stroke(major?'#fbcb72':rail?'#c5b9a1':trail?'rgba(235,226,197,.76)':'#faf5e6',weight);
      if(dashed)ctx.setLineDash([]);
     }
    }
   }
   ctx.restore();
  }
  const used=[],seen=new Set();
  labels.sort((a,b)=>a.rank-b.rank||a.importance-b.importance||b.score-a.score);
  for(const l of labels){
   if(used.length>=60||seen.has(l.text))continue;
   const {px,py,angle,street,isPeak,saddle}=l;
   const size=(street?11.5:isPeak?12:12.5)*d;
   ctx.font=(street?'500 ':'600 ')+size+'px Arial, "Segoe UI", sans-serif';
   const labelWidth=ctx.measureText(l.text).width+10*d;
   const az=street||l.layer==='water_name'?angle:0,dy=isPeak?14*d:0;
   const rx=Math.abs(Math.cos(az))*labelWidth/2+Math.abs(Math.sin(az))*size*.8;
   const ry=Math.abs(Math.sin(az))*labelWidth/2+Math.abs(Math.cos(az))*size*.8;
   const box=[px-rx,py-dy-ry,px+rx,py+ry];
   if(box[0]<0||box[1]<0||box[2]>w||box[3]>h||used.some(o=>box[0]<o[2]&&box[2]>o[0]&&box[1]<o[3]&&box[3]>o[1]))continue;
   used.push(box);seen.add(l.text);
   ctx.save();ctx.translate(px,py);ctx.rotate(az);
   ctx.lineJoin='round';ctx.strokeStyle='rgba(14,25,29,.93)';ctx.lineWidth=3.4*d;
   ctx.fillStyle=saddle?'#ffdb89':l.layer==='water_name'?'#a2eaff':'#fff9ec';
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.strokeText(l.text,0,-dy);ctx.fillText(l.text,0,-dy);
   if(isPeak){
    if(saddle)passes++;
    ctx.beginPath();ctx.moveTo(-5*d,4*d);ctx.lineTo(-2*d,-4*d);
    if(saddle){ctx.lineTo(0,1*d);ctx.lineTo(3*d,-4*d);}
    ctx.lineTo(6*d,4*d);ctx.closePath();ctx.stroke();ctx.fill();
   }
   ctx.restore();
  }
  return {images,vectors,buildings,roads,passes,labels:used.length};
 }

 function vectorTemplate(meta) {
  const url=meta?.tiles?.[0];
  if(typeof url!=='string'||!/^https:\/\/tiles\.openfreemap\.org\/planet\/(?:[A-Za-z0-9_-]+\/)?\{z\}\/\{x\}\/\{y\}\.pbf$/.test(url))throw Error('Invalid OpenFreeMap tile template');
  return url;
 }
 function create(send,env=scope){
  let p=null,dead=false,revision=0,meta=null,queue=[],paintTimer=null,canvas,flushed='',pending=false;
  const cache=new Map(),active=new Map(),failed=new Map();
  let wanted=new Set(),bytes=0;
  async function get(url,signal,mode){
   const res=await env.fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!res.ok)throw Error('Map data '+res.status);
   return res[mode]();
  }
  function tileURL(t,template){
   return t.kind==='s'?imagery+t.z+'/'+t.y+'/'+t.col+'.jpg':template.replace('{z}',t.z).replace('{x}',t.col).replace('{y}',t.y);
  }
  function trim(){
   const limit=p?.mobile?13500000:23500000;
   for(const [k,v] of cache){
    if(bytes<limit&&cache.size<=(p?.mobile?42:70))break;
    if(wanted.has(k))continue;
    v.data.close?.();cache.delete(k);bytes-=v.size;
   }
  }
  function flush(){
   paintTimer=null;if(dead||!p)return;
   const keys=[...wanted].filter(k=>cache.has(k)),sig=revision+'|'+keys.join(',');
   if(!keys.length||sig===flushed)return;
   // Coalesce the first images and avoid repeating expensive city labelling
   // while successive parts of the same street are still in flight.
   if(flushed&&active.size&&pending&&queue.length>0)return;
   if(!canvas)canvas=env.canvas(p.width,p.height);
   if(canvas.width!==p.width)canvas.width=p.width;
   if(canvas.height!==p.height)canvas.height=p.height;
   const stats=paint(canvas.getContext('2d'),p,cache);
   flushed=sig;pending=true;
   send({revision,box:p.box,stats,bitmap:canvas.transferToImageBitmap?canvas.transferToImageBitmap():canvas});
  }
  function schedule(){
   if(!dead&&p&&paintTimer===null)paintTimer=setTimeout(flush,!queue.length&&!active.size?12:110);
  }
  function template(){
   if(!meta){
    const ctl=new AbortController(),id=setTimeout(()=>ctl.abort(),6500);
    meta=get(indexURL,ctl.signal,'json').then(vectorTemplate).catch(e=>{meta=null;throw e;}).finally(()=>clearTimeout(id));
   }
   return meta;
  }
  async function load(t){
   const ctl=new AbortController(),key=t.key;active.set(key,ctl);
   const timer=setTimeout(()=>ctl.abort(),11000);
   try{
    const url=tileURL(t,t.kind==='s'?'':await template());
    if(dead||ctl.signal.aborted)return;
    const payload=await get(url,ctl.signal,t.kind==='s'?'blob':'arrayBuffer');
    if(dead||ctl.signal.aborted)return;
    const data=t.kind==='s'?await env.decode(payload):parseTile(payload,t.z);
    if(dead||ctl.signal.aborted||!wanted.has(key)){data.close?.();return;}
    const size=t.kind==='s'?data.width*data.height*4:payload.byteLength*4;
    cache.set(key,{size,data});bytes+=size;trim();failed.delete(key);
    schedule();
   }catch{
    if(!dead&&!ctl.obsolete){
     failed.set(key,Date.now()+15000);
     if(failed.size>100)failed.delete(failed.keys().next().value);
    }
   }finally{
    clearTimeout(timer);active.delete(key);pump();
    if(!active.size&&p)schedule();
   }
  }
  function pump(){
   while(!dead&&p&&active.size<4&&queue.length){
    const t=queue.shift();if(!active.has(t.key)&&!cache.has(t.key))load(t);
   }
  }
  function update(v){
   if(dead)return;
   clearTimeout(paintTimer);paintTimer=null;flushed='';pending=false;
   p=v?plan(v):null;
   revision=v?.revision||0;
   const work=[];
   if(p){
    for(let i=0;i<Math.max(p.photos.length,p.vectors.length);i++){
     if(p.photos[i])work.push(p.photos[i]);
     if(p.vectors[i])work.push(p.vectors[i]);
    }
   }
   wanted=new Set(work.map(t=>t.key));
   for(const [k,c] of active)if(!wanted.has(k)){c.obsolete=true;c.abort();}
   queue=work.filter(t=>{
    const hit=cache.get(t.key);
    if(hit){cache.delete(t.key);cache.set(t.key,hit);return false;}
    return !active.has(t.key)&&(failed.get(t.key)||0)<Date.now();
   });
   trim();pump();schedule();
  }
  function destroy(){
   dead=true;clearTimeout(paintTimer);
   for(const ctl of active.values()){ctl.obsolete=true;ctl.abort();}
   for(const v of cache.values())v.data.close?.();
   cache.clear();queue=[];canvas=null;p=null;
  }
  return {update,destroy};
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={plan,cover,parseTile,paths,paint,mercY,create,vectorTemplate};}
 else if(typeof document==='undefined'){
  const client=create(msg=>scope.postMessage(msg,[msg.bitmap]),{
   fetch:scope.fetch.bind(scope),decode:image=>createImageBitmap(image),canvas:(w,h)=>new OffscreenCanvas(w,h)
  });
  scope.onmessage=e=>client.update(e.data);
 }else{
  scope.ChronographLocalTiles=send=>create(send,{
   fetch:scope.fetch.bind(scope),decode:blob=>scope.createImageBitmap?scope.createImageBitmap(blob):new Promise((resolve,reject)=>{
    const image=new Image(),url=URL.createObjectURL(blob);
    image.onload=()=>{URL.revokeObjectURL(url);resolve(image);};
    image.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Image decode'));};
    image.src=url;
   }),canvas:(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  });
 }
})(globalThis);
