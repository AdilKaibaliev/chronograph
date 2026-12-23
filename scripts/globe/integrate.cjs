'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=function integrateGlobe(html){
 const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
 assert(!html.includes('data-atlas-design="earth-close-up"'),'Globe design already integrated');
 // Keep the original equirectangular units. Preserve polar latitudes for the sphere.
 assert(html.includes('lat = clamp(coord[1], LAT_MIN, LAT_MAX);'),'Projection hook changed');
 html=html.replace('lat = clamp(coord[1], LAT_MIN, LAT_MAX);','lat = clamp(coord[1], -90, 90);');
 // The underlying flat map has its own smaller zoom limit. Share the precise
 // globe centre separately so a street view survives reloading a lesson.
 html=html.replace('if(incidentsLocationHook)incidentsLocationHook(url);',
  'if(incidentsLocationHook)incidentsLocationHook(url);window.chronographShareDetail?.(url);');
 html=html.replace('</style>',()=>read('design.css')+'\n'+read('panorama.css')+'\n</style>');
 const vendor=fs.readFileSync(path.join(__dirname,'../../assets/globe/d3-geo-3.1.1-array-3.2.4.min.js'),'utf8');
 html=html.replace('<script>',()=>'<script>\n'+vendor+'\n</script>\n<script>');
 const runtime=read('terrain.js')+'\n'+read('renderer.js')+'\n'+read('design.js')+'\n'+read('panorama.js');
 const end=html.lastIndexOf('})();');assert(end>0,'Atlas runtime hook missing');
 const mount=`
const atlasDesign=window.ChronographDesign.mount();
const panorama=mountAtlasPanorama();
const measuredRenderYear=renderYear;
renderYear=function(...args){const began=performance.now();const result=measuredRenderYear(...args);document.body.dataset.atlasYearRenderMs=(performance.now()-began).toFixed(1);document.body.dataset.atlasRenderedYear=String(year);return result;};
const globeAdapter=window.ChronographGlobe.mount({source:svg,viewport,sourceProjection:{width:SVG_W,height:SVG_H,latMax:LAT_MAX,latMin:LAT_MIN},textureUrl:'assets/globe/earth.jpg',getYear:()=>year,getCamera:()=>({...mapState}),setCamera:next=>{mapState={...next};setViewport();},onActivate:()=>{if(playing)stopPlay();},onSave:()=>queueLocationSave(),language:()=>language});
panorama.connect(globeAdapter);
window.chronographShareDetail=url=>globeAdapter?.shareDetail(url);
document.body.dataset.atlasDesign='earth-close-up';
`;
 html=html.slice(0,end)+'\n'+runtime+'\n'+mount+html.slice(end);
 return html;
};
