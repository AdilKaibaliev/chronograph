'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const review=require('./state-card-review.cjs');
const html=fs.readFileSync('index.html','utf8');
const empires=JSON.parse(html.match(/const EMPIRES=([^\n]+);/)[1]);
const baseline=require('./legacy-frontiers.cjs').prepare(require('./continuity.cjs').legacyData());
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const frame=(e,y)=>e.keyframes.filter(f=>f.year<=y).at(-1);
const card=(id,y)=>{const e=empires.find(e=>e.id===id);return {...e,...frame(e,y)};};
let geometryYears=0;
for(const before of baseline){
 const after=empires.find(e=>e.id===before.id);assert(after,before.id);
 assert.equal(after.from,before.from);assert.equal(after.to,before.to);
 const fingerprint=f=>hash([f?.polys,f?.hidden,f?.type,f?.legacyContext,f?.overlord]);
 const old=new Map(before.keyframes.map(f=>[f.year,fingerprint(f)])),next=new Map(after.keyframes.map(f=>[f.year,fingerprint(f)]));
 for(let year=Math.max(610,before.from);year<=Math.min(1299,before.to);year++){
  assert.equal(next.get(frame(after,year).year),old.get(frame(before,year).year),before.id+' '+year+' ownership/visibility changed in a text-only review');geometryYears++;
 }
}
// Text milestones may add redundant dated frames, but must never change the
// final coast-clipped/shared-border geometry for any polity in any year.
const previousMap=require('./cartography-legacy.cjs')(baseline);
const deliveredMap=JSON.parse(html.match(/const LEGACY_CARTOGRAPHY=([^\n]+);/)[1]);
assert.deepEqual(Object.keys(deliveredMap.frames).sort(),Object.keys(previousMap.frames).sort());
const previousShapes=previousMap.shapes.map(hash),deliveredShapes=deliveredMap.shapes.map(hash);
let mapYears=0;
for(const id of Object.keys(previousMap.frames))for(let y=610;y<=1299;y++){
 const previous=previousMap.frames[id].filter(f=>f[0]<=y).at(-1),next=deliveredMap.frames[id].filter(f=>f[0]<=y).at(-1);
 assert.equal(next&&deliveredShapes[next[1]],previous&&previousShapes[previous[1]],id+' '+y+' final map geometry changed in a text-only review');mapYears++;
}
for(const [year,word]of [[756,'эмират'],[928,'эмират'],[929,'халифат'],[1030,'халифат']])assert(card('cordoba',year).name.includes(word),'Cordoba '+year);
for(const year of [1187,1188,1189,1190]){assert(card('jerusalemKingdom',year).name.endsWith('Тир'));assert(card('jerusalemKingdom',year).body.includes('потеряло Иерусалим и Акру'));}
assert(card('jerusalemKingdom',1191).name.endsWith('Акра'));
assert.equal(card('jerusalemKingdom',1188).short,'Тир');
assert.equal(card('jerusalemKingdom',1191).short,'Акра');
assert.equal(card('cordoba',929).short,'аль-Андалус','Full card titles must not replace compact map labels');
assert.equal(card('mamluk',1260).short,'Мамлюки','Full card titles must not replace compact map labels');
assert(!card('jerusalemKingdom',1229).body.includes('оставался под мусульманской властью'),'The 1229 treaty must not inherit the 1191 Jerusalem description');
assert(!card('mamluk',1259).name.includes('аш-Шам'));
assert(card('mamluk',1260).name.includes('аш-Шам'));
assert(card('samanid',874).body.includes('819'));
assert(card('samanid',891).body.includes('875'));
assert(card('samanid',892).body.includes('892'));
assert(card('samanid',899).body.includes('ещё не'));
assert(card('samanid',900).body.includes('900'));
assert(card('ghaznavid',1040).body.includes('Данданакане'));
assert(card('ghaznavid',1160).body.includes('Около 1160'));
assert(card('ghaznavid',1160).body.includes('огузы'));
assert(!card('franceMedieval',987).body.includes('монгольского'));
for(const id of Object.keys(review.simple))assert(!/Поэтому слой|Для карты|слой показывает|Владения отделены от морей|Поэтому.*пунктир/.test(card(id,empires.find(e=>e.id===id).from).body),id);
const translator=require('../i18n/core.js').createChronographTranslator(JSON.parse(fs.readFileSync('scripts/i18n/compiled-messages.json','utf8')));
for(const row of review.messages)for(const [i,lang]of ['ru','en','ky'].entries()){assert(row[i]?.trim());assert.equal(translator(row[0],lang),row[i]);}
const c=require('./published-catalog.cjs'),counts={entries:c.entries.length,phases:0,areas:c.areas.length,events:c.events.length};
const entries=new Map(c.entries.map(e=>[e.id,e]));
for(const e of c.entries)for(const[i,p]of e.phases.entries()){
 counts.phases++;assert(Number.isFinite(p.from)&&Number.isFinite(p.to)&&p.from<p.to,e.id+' range');
 for(const key of ['title','text'])assert(p[key]?.length===3&&p[key].every(t=>typeof t==='string'&&t.trim()),e.id+' '+key);
 for(const id of p.sources||[])assert(c.sources[id],id);
 for(const prior of e.phases.slice(0,i))assert(!(p.from<prior.to&&prior.from<p.to),e.id+' overlapping phases');
}
for(const a of c.areas){assert(a.from<a.to);assert(entries.has(a.entry));for(const y of new Set([a.from,Math.min(a.to-1,2026)]))if(y>=610&&y<=2026)assert(entries.get(a.entry).phases.some(p=>p.from<=y&&y<p.to),a.id+' missing card '+y);}
console.log(JSON.stringify({pass:true,datedProfiles:Object.keys(review.phases).length,rewrittenProfiles:Object.keys(review.simple).length+1,geometryYears,mapYears,languages:3,structure:counts,factualScope:'research/state-card-review-2026-12-17.md'}));
