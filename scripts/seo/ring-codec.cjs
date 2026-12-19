'use strict';
// Preserve exact decimal coordinates. A literal resets the predictor when a
// survey vertex cannot be represented at the chosen integer scale.
function deltas(points,scale){
 const a=[];let x=0,y=0;
 for(const [lon,lat] of points){
  const u=Math.round(lon*scale),v=Math.round(lat*scale);
  if(u/scale===lon&&v/scale===lat){
   a.push(u-x,v-y);x=u;y=v;
  }else{a.push(null,lon,lat);x=y=0;}
 }
 return a;
}
function coastline(lines){return {format:'coast-v1',lines:lines.map(r=>deltas(r,1e6))};}
function pack(rows){
 const points=[],pointIds=new Map(),rings=[],ringIds=new Map();
 function index(ring){
  const indices=[];let prev=0;
  for(const point of ring){
   const key=point[0]+','+point[1];
   let id=pointIds.get(key);
   if(id===undefined){id=points.length;points.push(point);pointIds.set(key,id);}
   indices.push(id-prev);prev=id;
  }
  const key=indices.join(',');
  let id=ringIds.get(key);
  if(id===undefined){id=rings.length;ringIds.set(key,id);rings.push(indices);}
  return id;
 }
 const shapes=rows.map(([id,shape])=>{
  // Some references are open lines or nested collections. Keep them verbatim.
  if(!shape.every(r=>Array.isArray(r)&&r.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))return [id,null,shape];
  return [id,shape.map(index)];
 });
 return {format:'rings-v1',coords:deltas(points,1e8),rings,shapes};
}
// Self-contained so the browser and the release checks run the same decoder.
function expand(bundle){
 if(Array.isArray(bundle))return bundle;
 function points(a,scale){
  const result=[];let x=0,y=0;
  for(let i=0;i<a.length;){
   const dx=a[i++];
   if(dx===null){result.push([a[i++],a[i++]]);x=y=0;}
   else{x+=dx;y+=a[i++];result.push([x/scale,y/scale]);}
  }
  return result;
 }
 if(bundle.format==='coast-v1')return bundle.lines.map(r=>points(r,1e6));
 if(bundle.format!=='rings-v1')throw Error('Unknown atlas map encoding');
 const coords=points(bundle.coords,1e8);
 return bundle.shapes.map(([id,ids,literal])=>[id,ids===null?literal:ids.map(r=>{
  const diffs=bundle.rings[r],out=new Array(diffs.length);let k=0;
  for(let j=0;j<diffs.length;j++){
   k+=diffs[j];const p=coords[k];out[j]=[p[0],p[1]];
  }
  return out;
 })]);
}
module.exports={pack,coastline,expand};

