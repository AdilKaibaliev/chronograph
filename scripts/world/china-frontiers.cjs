'use strict';
const G=require('./cartography-geometry.cjs'),F=require('./legacy-frontiers.cjs');
const source='chinaTaiwanFrontier';
// Regional administrative corridors digitised against the museum's account of
// the plains/mountain frontier. These are not surveyed county boundaries.
const westernPlain=[[119.6,22.3],[120.55,22.3],[120.65,22.65],[120.75,23.2],[120.9,23.7],[121.05,24.15],[121.25,24.55],[121.6,24.92],[121.8,25.1],[121.7,25.4],[120.6,25.5],[119.5,23]];
const yilanPlain=[[121.6,24.45],[121.86,24.45],[122,24.85],[121.95,25.2],[121.65,25.2],[121.6,24.85]];
module.exports=c=>{
 c.sources[source]=require('./china-history.cjs').sources[source];
 const island=require('./taiwan-coast.json').polygons;
 const west=F.I(island,G.union([westernPlain])),northeast=F.I(island,G.union([yilanPlain]));
 const reviewedFrames=[];
 const target=a=>a.entry==='1789-taiwan-qing'&&a.to>1723||a.entry==='1789-qing'&&a.to>1723&&(a.from<1895||a.from>=1945&&a.from<1949)||a.entry==='japan'&&a.from<1945&&a.to>1895;
 for(const key of ['areas','outlines']){
  const result=[];
  for(const a of c[key]){
   if(!target(a)){result.push(a);continue;}
   let previousGeometry=key==='areas'?c.cartography.areas[a.id]:null;
   if(key==='areas'&&previousGeometry===undefined){previousGeometry=c.cartography.shapes.length;c.cartography.shapes.push(G.union(a.polygons));}
   const old=key==='areas'?c.cartography.shapes[previousGeometry]||G.union(a.polygons):a.polygons;
   const dates=[a.from,...[1723,1810,1895,1945,1949].filter(y=>a.from<y&&y<a.to),a.to];
   for(let i=0;i<dates.length-1;i++){
    const from=dates[i],to=dates[i+1],b={...a,from,to,id:i?a.id+'-china-'+from:a.id};
    let shape=old;
    if(from>=1723&&(a.entry==='1789-taiwan-qing'||a.entry==='1789-qing'&&(from<1895||from>=1945&&from<1949)||a.entry==='japan'&&from>=1895&&from<1945)){
     const controlled=from>=1895?island:G.merge([west,...(from>=1810?[northeast]:[])]);
     const islandWindow=[[[119.7,21.8],[122.2,21.8],[122.2,25.6],[121.3,25.7],[119.7,23.6]]];
     shape=a.entry==='1789-taiwan-qing'?controlled:G.merge([G.difference(old,islandWindow),controlled]);
     b.sources=[...new Set([...a.sources,source])];b.geometry='regional-administrative-frontier';b.approx=true;
     b.polygons=shape;b.points=shape[0];
     if(key==='areas')reviewedFrames.push({id:b.id,entry:b.entry,from,to,previousGeometry});
    }
    result.push(b);
    if(key==='areas'){c.cartography.areas[b.id]=c.cartography.shapes.length;c.cartography.shapes.push(shape);}
   }
  }c[key]=result;
 }
 // The years represent attested administrative expansion; mountains remain
 // outside this fill even though Qing documents claimed the whole island.
 c.chinaFrontierReview={source,years:[1723,1810,1895],precision:'regional',excludes:'central-mountains-and-eastern-indigenous-territories',frames:reviewedFrames};
 return c;
};
