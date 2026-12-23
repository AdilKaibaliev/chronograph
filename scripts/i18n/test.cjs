const fs=require('fs'),assert=require('assert/strict');
const {createChronographTranslator}=require('./core.js');
const rows=JSON.parse(fs.readFileSync(__dirname+'/compiled-messages.json','utf8'));
const t=createChronographTranslator(rows);
for(const [ru,en,ky] of rows){assert.equal(t(ru,'en'),en);assert.equal(t(ru,'ky'),ky);assert.equal(t(ru,'ru'),ru);assert.equal(t(' '+ru+' ','en'),' '+en+' ');}
assert.equal(t('23 г. х.','en'),'23 AH');
assert.equal(t('ок. 573–634 (ок. 51 до хиджры – 13 г. х.)','en'),'c. 573–634 (c. 51 BH – 13 AH)');
assert.equal(t('612–712 (10 до хиджры – 93 г. х.)','ky'),'612–712 (10 хижрага чейин – 93 х. ж.)');
assert.equal(t('Исламская история · 750 н. э.','en'),'Islamic history · 750 CE');
assert.equal(t('132 г. х. · Аббасидская революция','en'),'132 AH · Abbasid Revolution');
assert.equal(t('Сподвижники · 19','ky'),'Сахабалар · 19');
assert.equal(t('Непереведённая историческая справка','en'),'Непереведённая историческая справка');
assert.equal(t('Атлас','invalid'),'Атлас');
const base=fs.readFileSync(fs.existsSync('src/atlas.html')?'src/atlas.html':'publish/index.html','utf8');
const built=fs.readFileSync(fs.existsSync('src/atlas.html')?'index.html':'outputs/chronograph_1_1.html','utf8');
for(const label of ['Ближайшее предшествующее событие','Ниже показаны государства','Следующий рубеж','Previous milestone —','The states and developments below','Мурунку маанилүү окуя —','Карта показывает государства, центры власти и общества выбранного года'])assert(!built.includes(label),label);
const periodRows=require('./period-readings.cjs');
assert.equal(periodRows[0][0],610);
const earlyCards=JSON.parse(built.match(/const EVENTS = ([^\n]+);/)[1]);
for(let y=610;y<1300;y++){
 if(earlyCards[y])continue;
 const [,heading,description]=periodRows.filter(r=>r[0]<=y).at(-1);
 for(const lang of ['en','ky'])for(const row of [heading,description]){
  const localized=t(row[0],lang);
  assert(localized.trim()&&(lang!=='en'||!/[А-Яа-яЁё]/.test(localized)),'Missing period reading '+y+' '+lang);
 }
}
assert(periodRows.filter(r=>r[0]<=1014).at(-1)[2][0].includes('Абу-ль-Футух'));
createChronographTranslator(JSON.parse(built.match(/const CHRONOGRAPH_MESSAGES=([\s\S]*?);\n/)[1]));
for(const [start,end] of [['const EVENTS = {','function ceToAHApprox']])assert.equal(built.slice(built.indexOf(start),built.indexOf(end)),base.slice(base.indexOf(start),base.indexOf(end)),'Historical events changed: '+start);
const expectedEmpires=require('../world/state-card-review.cjs').apply(require('../world/legacy-frontiers.cjs').prepare(require('../world/continuity.cjs').legacyData()));
const deliveredEmpires=JSON.parse(built.match(/const EMPIRES=([^\n]+);/)[1]);
assert.equal(deliveredEmpires.length,expectedEmpires.length);
for(let i=0;i<expectedEmpires.length;i++)assert.deepEqual(deliveredEmpires[i],expectedEmpires[i],'Undeclared early atlas change '+expectedEmpires[i].id);
const vm=require('node:vm');
const people=html=>JSON.parse(JSON.stringify(vm.runInNewContext(html.slice(html.indexOf('const ISLAM_STARS = ['),html.indexOf('const STAR_DETAILS='))+';ISLAM_STARS;')));
const originalPeople=people(base),extendedPeople=people(built);
assert.deepEqual(extendedPeople.slice(0,originalPeople.length),originalPeople,'Original biographies and dates preserved');
assert.equal(extendedPeople.length,originalPeople.length+require('../late/biographies.cjs').length+require('../early/biographies.cjs').length+require('../to1789/biographies.cjs').length+require('../to1815/biographies.cjs').length+require('../to1848/biographies.cjs').length+require('../to1914/biographies.cjs').length+require('../to1918/biographies.cjs').length+require('../to1939/biographies.cjs').length+require('../to1945/biographies.cjs').length+require('../to1960/biographies.cjs').length+require('../to1991/biographies.cjs').length+require('../to2000/biographies.cjs').length+require('../to2010/biographies.cjs').length);
assert(!/<a(?=\s|>)|\bhref=|window\.open\(/.test(require('../globe/credits-test.cjs')(built).replace('license.href=boundaries.source.licenseUrl;','').replace("credit.href='/kyrgyz-geography-credits.html';",'').replace(/<link rel="icon"[^>]*>/g,'').replace(/<a class="contact-email" href="mailto:lfc@legacyfidelity\.com\?subject=Chronograph">lfc@legacyfidelity\.com<\/a>/g,'')),'Sources must remain plain text');
assert(!built.includes('id="translationNotice"'),'Preview notice remains');
console.log('PASS: '+rows.length+' message pairs, Russian preservation, calendar and dynamic labels, explicit Russian fallback.');
console.log('PASS: delivered early states match the documented frontier review; original events and person dates preserved; plain-text sources.');

// Dataset attribution is a narrowly scoped license link, not a source-book link.
assert.equal(require('../ancient/load-boundaries.cjs').source.licenseUrl,'https://creativecommons.org/licenses/by/4.0/');

// Only the exact internal dataset-licence page is exempt; source books remain plain text.
assert(fs.readFileSync('scripts/world/kyrgyz-frontiers-runtime.js','utf8').includes("credit.href='/kyrgyz-geography-credits.html';"));
assert(fs.existsSync('research/kyrgyz-geography-credits.html'));
