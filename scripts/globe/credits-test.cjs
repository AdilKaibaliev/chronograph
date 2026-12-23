'use strict';
const assert=require('node:assert/strict');

// The map providers require attribution next to their imagery. Only these
// exact notices, once each in the globe credit panel, are map licences.
// Leave every other link in the input to the plain-text citation checks.
const link=(url,caption)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+caption+'</a>';
const eox=link('https://cloudless.eox.at/','EOxCloudless');
const by=link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0');
const ofm=link('https://openfreemap.org/','OpenFreeMap');
const omt=link('https://openmaptiles.org/','© OpenMapTiles');
const osm=link('https://www.openstreetmap.org/copyright','© OpenStreetMap');
const notices=[
 '<div class="local-src">'+eox+' by EOX IT Services GmbH · '+by+' · Contains modified Copernicus Sentinel data 2016 &amp; 2017</div>',
 '<div class="local-src">'+ofm+' · '+omt+' · Data from '+osm+'</div>'
];
function withoutMapCredits(html){
 const start=html.indexOf("panel.id='atlasLocalCredit'");
 const end=html.indexOf('host.append(panel);',start);
 assert(start>=0&&end>start&&end-start<2000,'Missing on-map credit panel');
 let panel=html.slice(start,end);
 for(const notice of notices){
  assert(panel.includes(notice),'Map attribution must contain the exact publisher, URL and licence');
  panel=panel.replace(notice,'');
 }
 assert(!/<a\b|\bhref=|window\.open\(/i.test(panel),'Unexpected link in map credits');
 return html.slice(0,start)+panel+html.slice(end);
}
module.exports=withoutMapCredits;
if(require.main===module){
 const fixture="panel.id='atlasLocalCredit'"+notices.join('')+'host.append(panel);';
 assert(!withoutMapCredits(fixture).includes('href='));
 assert.throws(()=>withoutMapCredits(fixture.replace('openfreemap.org','example.com')));
 assert.throws(()=>withoutMapCredits(fixture.replace('host.append(panel);',notices[0]+'host.append(panel);')));
 assert(withoutMapCredits(fixture+osm).includes(osm),'An identical link outside the credit panel is still checked');
 console.log('PASS mandatory map attributions are isolated from the plain-text references');
}
