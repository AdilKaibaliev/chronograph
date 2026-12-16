'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const cache=require('./release-catalog-cache.cjs');
const base=path.resolve(__dirname,'../.local-checks');fs.mkdirSync(base,{recursive:true});
const root=fs.mkdtempSync(path.join(base,'catalog-cache-test-'));fs.mkdirSync(path.join(root,'scripts'));
const source=path.join(root,'scripts/fixture.cjs');fs.writeFileSync(source,'module.exports=1;');
fs.mkdirSync(path.join(root,'scripts/world'));
const historicalData=path.join(root,'scripts/world/fixture-data.json');fs.writeFileSync(historicalData,'{"year":1829}');
const shared={year:1829},data={a:shared,b:shared,optional:undefined,dates:new Map([['withdrawal',1829]])};
const fixture=Object.fromEntries(cache.names.map(n=>[n,data]));
assert.equal(cache.read(root),null);
cache.save(root,fixture);
// The globe only consumes the published catalogue. Changing its rendering or
// regression fixtures cannot change either pure catalogue export.
fs.mkdirSync(path.join(root,'scripts/globe'));
const globe=path.join(root,'scripts/globe/renderer.js');
fs.writeFileSync(globe,'globalThis.presentation="globe";');assert(cache.read(root),'New presentation module invalidates unchanged history');
fs.writeFileSync(globe,'globalThis.presentation="earth-close-up";');assert(cache.read(root),'Presentation edit invalidates unchanged history');
fs.writeFileSync(path.join(root,'scripts/globe/design-test.cjs'),'throw new Error("fixture only");');assert(cache.read(root),'Presentation test invalidates unchanged history');
for(const file of ['classroom-runtime.js','classroom-style.css']){
 const presentation=path.join(root,'scripts/world',file);fs.writeFileSync(presentation,'initial presentation');assert(cache.read(root),'New classroom presentation invalidates history');
 fs.writeFileSync(presentation,'updated presentation');assert(cache.read(root),'Classroom presentation edit invalidates history');
}
// A fresh build creates this derived file after taking the catalogue snapshot.
// Creating or regenerating it must not invalidate unchanged catalogue inputs.
fs.mkdirSync(path.join(root,'scripts/i18n'));
const messages=path.join(root,'scripts/i18n/compiled-messages.json');
fs.writeFileSync(messages,'[]');assert(cache.read(root),'Generated translation output invalidates source cache');
fs.writeFileSync(messages,'[["new translation"]]');assert(cache.read(root),'Regenerated translation output invalidates source cache');
const one=cache.read(root),two=cache.read(root);
for(const name of cache.names){assert.deepEqual(one[name],data);assert.equal(one[name].a,one[name].b);assert.notEqual(one[name],two[name]);}
one[cache.names[0]].a.year=1;assert.equal(two[cache.names[0]].a.year,1829,'Snapshots must not share mutations');
fs.writeFileSync(historicalData,'{"year":1830}');assert.equal(cache.read(root),null,'Historical JSON remains fingerprinted');cache.save(root,fixture);
fs.writeFileSync(source,'module.exports=2;');assert.equal(cache.read(root),null,'Changed source must invalidate cache');
cache.save(root,fixture);fs.appendFileSync(path.join(root,'.local-checks/release-catalog-cache/0.bin'),'corrupt');assert.equal(cache.read(root),null,'Corrupt payload must fall back to source');
console.log('PASS: catalogue snapshots preserve values and aliases; isolated copies, source invalidation, missing and corrupt cache fallbacks.');
