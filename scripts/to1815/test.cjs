'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm');
const c=require('../world/catalog.cjs'),{createWorldHistory}=require('../world/core.js'),h=createWorldHistory(c);
const html=fs.readFileSync(require('node:path').join(__dirname,'../../index.html'),'utf8');
const delivered=JSON.parse(html.match(/const WORLD_HISTORY=(.*);/)[1]),dh=createWorldHistory(delivered);
assert.equal(c.range.min,610);assert(c.range.max>=1815);
for(const key of ['entries','areas'])assert(JSON.stringify(delivered[key])===JSON.stringify(require('../world/published-catalog.cjs')[key]),'Delivered '+key+' differs');
assert.deepEqual(delivered.range,{...c.range,max:require('../incidents/integrate.cjs').timelineMax});
for(const [id,source] of Object.entries(c.sources).filter(([id])=>!id.startsWith("to1939")&&!id.startsWith("to1945")&&!id.startsWith("to1960")&&!id.startsWith("to1991")&&!id.startsWith("to2000")&&!id.startsWith("to2010"))){assert.equal(delivered.sources[id].title,source.title);assert(!delivered.sources[id].urls,'Public sources must remain plain text');}
const addedEventIds=new Set(require('../incidents/integrate.cjs').events.map(e=>e.id));
for(const id of require('../world/witness-event-ids.cjs'))addedEventIds.add(id);
// Source-backed revisions retain their public IDs; world/test.cjs checks every
// revised field. Preserve all other events against the independent catalogue.
const revisedWitnessIds=new Set(require('../world/kyrgyz-witnesses.json').filter(n=>n.replacesEvent).map(n=>n.replacesEvent));
// Only the sourced December-1979 wording, bibliography and classroom label are
// revised. Its date, coordinates and every other field retain the prior baseline.
const stableEvent=e=>{if(e.id!=='1991-event-afghanistan')return e;const{text,sources,periodLabel,classroomPriority,...unchanged}=e;return unchanged;};
// Apply only the explicit campaign registry to the independent event baseline.
// Existing records retain fields not revised by that registry; its new IDs are
// checked separately by caliphate-review-test, not mistaken for old events.
const publishedBaseline=require('../world/published-catalog.cjs');
const eventBaseline=publishedBaseline.events;
const baselineIds=new Set(eventBaseline.map(e=>e.id));
const reviewedEvents=structuredClone(publishedBaseline);
require('../world/islam-integrate.cjs')(reviewedEvents);
// The China review supplies explicitly sourced additions and revisions to
// Hong Kong/Macao references. Preserve every other baseline event in full.
require('../world/china-history.cjs').applyWorld(reviewedEvents);
for(const e of reviewedEvents.events)if(!baselineIds.has(e.id))addedEventIds.add(e.id);
assert.deepEqual(delivered.events.filter(e=>!e.base&&!addedEventIds.has(e.id)).map(stableEvent),reviewedEvents.events.filter(e=>baselineIds.has(e.id)&&!revisedWitnessIds.has(e.id)).map(stableEvent));
assert(html.includes('const TIMELINE_MIN='+require('../ancient/catalog.cjs').range.min+',TIMELINE_MAX='+require('../incidents/integrate.cjs').timelineMax+';'),'Built timeline limits must match the ancient and modern catalogues');
for(const id of ['yearRange','worldYearInput'])assert(new RegExp('id="'+id+'"[^>]*max="'+require('../incidents/integrate.cjs').timelineMax+'"').test(html));
assert(html.includes("'XVIII','XIX'"),'The nineteenth-century filter is missing');
// Cartographic additions have their own date/geometry tests; preserve the original-data hash.
const old={entries:c.entries.filter(e=>!e.id.startsWith('cartography-')).map(e=>({...e,phases:e.phases.filter(p=>p.from<1790)})).filter(e=>e.phases.length),areas:c.areas.filter(a=>!a.entry.startsWith('cartography-')).filter(a=>a.from<1790)};
// Reviewed primary-source changes only: research/PRIMARY_REVIEW_20261201.json.
assert.equal(crypto.createHash('sha256').update(JSON.stringify(require('../world/kyrgyz-baseline.cjs')(require('../world/arctic-baseline.cjs')(old,undefined,1790)))).digest('hex'),'710161d86c8f68fcf9a685ae07dd1a76991114a0e1d937dfc17f427c784d6a0b','Published 610–1789 catalogue changed');
for(let y=1790;y<=1815;y++){
 const current=rows=>require('../world/migration-phase-baseline.cjs')(rows,h,y).map(({entry,...item})=>({...item,entry:{...entry,phases:entry.phases.filter(p=>p.from<=y&&y<p.to)}}));
 // Kraków is a new source-backed republic, independently checked for every
 // year of its life in krakow-oregon-test; preserve all older profiles here.
 const laterAdditions=[...require('../world/survey-141.cjs').ids,...require('../world/regional-review-148.cjs').ids,...require('../world/goa-history-review.cjs').ids,...delivered.ottomanReview150.added,'review-krakow-republic'];
 assert.deepEqual(current(dh.at(y).filter(r=>!laterAdditions.includes(r.entry.id))),current(h.at(y)));
 assert.deepEqual(dh.areasAt(y).filter(a=>!laterAdditions.includes(a.entry)).map(a=>a.entry),h.areasAt(y).map(a=>a.entry),'Dated map selection '+y);
 for(const r of c.regions)assert(h.at(y,r.id).length,'Empty '+r.id+' in '+y);
 for(const area of h.areasAt(y))assert(h.get(area.entry,y),'Territory without a contemporary profile');
}
const phase=(id,y)=>h.get(id,y)?.phase,area=(id,y)=>h.areasAt(y).find(a=>a.entry===id);
for(const [id,last] of [['early-commonwealth',1794],['1789-zand',1793],['1789-afsharid',1795]]){assert(phase(id,last));assert(!phase(id,last+1));assert(!area(id,last+1));}
assert(!phase('1815-warsaw',1806));assert(phase('1815-warsaw',1807));
assert(!phase('1815-finland',1808));assert(phase('1815-finland',1809));
assert.equal(area('early-sweden',1808).polygons.length-area('early-sweden',1809).polygons.length,1);
assert(!phase('1815-norway',1813));assert(phase('1815-norway',1814));
assert(phase('early-milan',1802).title[1].includes('Italian Republic'));
assert(phase('1789-mobile',1812).title[1].includes('Spain'));assert(phase('1789-mobile',1813).title[1].includes('United States'));
assert.notDeepEqual(area('1789-muscogee',1813).polygons,area('1789-muscogee',1814).polygons);
assert(!phase('1815-louisiana-purchase',1802));assert.equal(area('1815-louisiana-purchase',1803).kind,'influence');
assert(phase('1789-saint-domingue',1804).title[1].includes('Independent Haiti'));
assert(phase('early-new-spain',1815).title[1].includes('New Spain'));
assert(phase('1789-chile',1814).title[1].includes('Spanish reconquest'));
assert(phase('early-portuguese-brazil',1815).title[1].includes('Kingdom'));
assert(!phase('1815-kauai',1810));assert(phase('1815-kauai',1809));
assert.equal(area('hawaii',1809).polygons.length,2);assert.equal(area('hawaii',1810).polygons.length,3);
assert(!phase('1815-hobart',1802));assert.deepEqual(h.get('1815-hobart',1804).coord,[147.33,-42.88]);
assert(!phase('1815-bathurst',1814));assert(phase('1815-bathurst',1815));
assert.equal(area('1789-tasmania',1815).kind,'cultural');assert.equal(area('antarctica',1815).kind,'uninhabited');
const ctx=vm.createContext({TIMELINE_MAX:1815,worldHistory:dh,WORLD_HISTORY:delivered});
vm.runInContext(html.match(/const KEY_YEARS=\[[^;]+;/)[0]+html.match(/worldPlaybackYears=\[\.\.\.new Set[^;]+;/)[0]+html.match(/function nextPlaybackYear\(y\)\{[\s\S]*?\n\}/)[0]+';globalThis.next=nextPlaybackYear;',ctx);
let y=1789;const visited=new Set();while(y<1815){const next=ctx.next(y);assert(next>y&&next<=1815);visited.add(next);y=next;}
for(const e of c.events.filter(e=>e.from>1789&&e.from<=1815))assert(visited.has(e.from),'Skipped event '+e.id);
for(const d of h.changes().filter(d=>d>1789&&d<=1815))assert(visited.has(d),'Skipped territorial change '+d);
for(const p of require('./biographies.cjs')){for(const t of p.text)assert(t.length>100);assert(html.includes(p.name[0]));assert(html.includes(p.era));}
console.log('PASS: 610–1815 delivery; unchanged published catalogue; dated European, American and Pacific transfers; every new event reachable in playback; three-language biographies.');
