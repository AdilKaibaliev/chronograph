'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const html = read('index.html');

// The visual migration must retain the complete published atlas, not the short
// design preview. These data digests were independently captured from the
// pre-redesign build at main@78ddcde8ee7175ff9f84bcc977ea5b01eddb697e.
// Historical revisions should update a digest only alongside sourced data tests.
// EMPIRES and its redundant geometry-frame index were reviewed on 2026-12-17:
// state-card-review-test.cjs verifies dated text and unchanged annual geometry;
// the bibliography and correction scope are in research/state-card-review-2026-12-17.md.
// The later Kyrgyz chronology review changes just two profiles, their compiled
// map frames and the study view. See research/kyrgyz-khaganate-phases.md and
// scripts/world/kyrgyz-test.cjs for control points, continuity and coverage.
// Interface translations are intentionally excluded so new controls may evolve.
const preserved = {
  MODERN_COUNTRIES: '2e23ca6ebc8eb8229725db6b01b476e98ddfb95587fc0fdf5bd268794f0951af',
  EMPIRES: '56c3515753241ea26a1d64c691aa2a9ac3c2ebfdfb2f8d15225307948db70fc4',
  KYRGYZ_STAGES: 'c18ab633dc249f9cfa0d6d0005a714ab82ba34967c4421501cc3d05f05e7f7f0',
  KYRGYZ_MIGRATION_NOTE: 'b19db9e168f645644b1c761b473dc8bd1f453577b1fb7ec7401e1491661a4d8d',
  KYRGYZ_DEVELOPMENT: '299d33c71e29dc8fdbcf9dd9a5fdf3259e3390a24c12beeb49b787e56ee7a85b',
  MONGOL_REALM: '32dbc9401791cf109f5bb33c1be4584830ab3437da922767f0eef7d488738a32',
  LEGACY_CARTOGRAPHY: '90a6f0819e1fd7fe268183518e83c075955969b2273db2a55005a99d132caaa2',
  EVENTS: '0f9960cf97ec3a3a9207fa8ed7c10a305fcfba47e9f841187a2752383deadd35',
  PEOPLE: '7a97625687cbce319271aeadb4b27998e2cc9bd9ac0bcd8d1aa36df36eee91a4',
  PLACES: '198366f80c66384b8fbf900349e0841f8534e825f97e55f478298e9d0de31920',
  NARRATIVE_EDITS: '9340e1ea6505c2edeb6648d91e072c40ce3d1f8d50cbd3c6c113dee64cb3d24b',
  PERIOD_READINGS: '2a5369c0d9ec342eebe1ccada1f7d4236c5aa4a6e06f85cab00f044b92e6af3a',
  ISLAM_STARS: 'c607bdaf76d8b0c075c2a6dcf0d8091ebd68b711de82a7d607eeb512a74b65ab',
  STAR_DETAILS: '4114763473515b80cb8a86de30e136fcc8a71a56a83f6def10ef068bdb36caa8',
  ISLAM_ROUTE_PATHS: 'b7a8bf3130df90426ba88a550e9f92b4a4db515919e8569e9c651caa3a369506',
  ISLAM_CAMPAIGN_ROUTES: '7675ba3cc09700854ca9cf7172e962de7cca010a1d52b338c9b39bc6f6627ca9',
  KEY_YEARS: 'e13df4de6a6d27cb3fb5dd56bb5525ba9c2cb18850d13b1898451a99af3c0c64',
  WORLD_HISTORY: '014601a7d1fb9c6f1ff688feee7e6cd27f7b13f6aab01b3252f13c156e08802d',
  FUTURE_CATALOG: 'e2d36b45736b0b3c5b7692a59b9a3468e49cd7c64c3c3f325f54cce1cf6197c4',
  FUTURE_ILLUSTRATIONS: '28f41c7d66e53e14fb9005d979792180526adff0cf1d7ce2ac403ec77d4828c1',
  EXPANSION_CATALOG: 'b9e94d5070309ede6de119eec8b5536aa123b164c8525a36c1510ad8c4449377',
  INCIDENT_CATALOG: 'e67fa2a8b6c33bd367fa88535e307d2535a6929e15073fe7a3cb83ffc88eb134',
  INCIDENT_REGISTRY: 'b333be47a289f64eabe896d21e1bc3ee95df2d593b1f6c44366340e12ac6403e',
  KYRGYZ_WITNESSES: 'c382be4f189defc1949ac2b42d76b432ec3a209504b9ebf11c4ede9d1a5c8d1c',
  ANCIENT_PREVIEW: '9ec6327fd38830b3242ba3b508dac724c0b0137f43973ac1a27176306553976b',
  ANCIENT_BOUNDARIES: 'f02648b79d988206fad1b4d91df78013f7791a0ac1f97e2b200f67f5fd7bafdc',
  ANCIENT_CONTINUITY: '25da5b2acb9789b478d3d8a32902dc9edb141cf78a33bc21f9013edeb5e3557f',
  ANCIENT_PALEOGEOGRAPHY: 'b8c7bfe702020c630dcf67609c8396157fb7a8464e199f0372c77db0abf481ca',
  ANCIENT_PALEOGUIDE: '4e37cd1a8a7bb4d0550da07eb5b59e30791b2b8abe5abe46cc019eea39a4643a',
  KYRGYZ_STUDY: '4ddaa43a5ade7a0f174585c0079eca26c8bf5e1d0d49f345b044a62a80135b04',
  KYRGYZ_FRONTIERS: '8ce715a8bf7ca6ba1d2c03808cec7d8d9bc09819f9c5f66903d1d7cec577190f',
  KYRGYZ_TERRITORIES: '29bfff47dd58d1ee16fc2518cf4d7f0ecb447ed62167e25eee0073683e916f13',
  CHINA_HISTORY: 'f42335d57d6a678c17d4658390ed08723a7f6f309cedf618b19c04c8cf7ed277'
};
const seen = new Set();
for (const match of html.matchAll(/^(?:const\s+|window\.)([A-Z][A-Z_]+)\s*=\s*([^\n]+);\r?$/gm)) {
  const [, key, raw] = match;
  if (!Object.hasOwn(preserved, key)) continue;
  assert(!seen.has(key), 'Duplicate historical dataset: ' + key);
  // These two original blocks use escaped HTML/numeric representations.
  const normalized = ['MODERN_COUNTRIES', 'ANCIENT_PREVIEW'].includes(key) ? JSON.stringify(JSON.parse(raw)) : raw;
  assert.equal(digest(normalized), preserved[key], 'The design migration changed historical data: ' + key);
  seen.add(key);
}
assert.equal(seen.size, Object.keys(preserved).length, 'A complete historical dataset was omitted');

// Execute the actual calendar and scale delivered inside the generated atlas.
const calendarCode = read('scripts/ancient/calendar.js');
const scaleCode = read('scripts/ancient/time-scale.js');
assert(html.includes(calendarCode) && html.includes(scaleCode), 'Published calendar is stale or replaced');
const time = vm.runInNewContext(calendarCode + '\n' + scaleCode + '\n({calendar:ancientCalendar,scale:ancientTimeScale})');
assert.equal(time.scale.min, -350000);
assert.equal(time.scale.max, 2026);
assert.equal(time.calendar.add(-1, 1), 1);
assert.equal(time.calendar.add(1, -1), -1);
assert.equal(time.calendar.parse('0'), null);
let years = 0, previous = -Infinity;
for (let year = -350000; year <= 2026; year++) {
  if (year === 0) continue;
  const position = time.scale.toPosition(year);
  assert(position > previous, 'Timeline loses a distinct year: ' + year);
  assert.equal(time.scale.toYear(position), year, 'Timeline round trip: ' + year);
  previous = position; years++;
}
for (let position = 0; position <= 10000000; position += 127) assert.notEqual(time.scale.toYear(position), 0);
for (const language of ['en', 'ru', 'ky']) {
  assert(time.calendar.format(-1, language).includes('1'));
  assert(time.calendar.format(2026, language).includes('2026'));
}

// Test the actual decorative pointer against a native-range fixture. The design
// must never replace the shared input, its calendar handlers or keyboard access.
assert.equal((html.match(/id="yearRange"/g) || []).length, 1, 'One shared timeline input');
const callbacks = {}, observers = [], frames = new Map(); let nextFrame = 1;
const children = [], properties = new Map(), inputHandler = () => {};
const track = {
  querySelector: () => children.find(node => node.className === 'atlas-time-emblem'),
  append: node => children.push(node),
  addEventListener: (type, callback) => (callbacks[type] ||= []).push(callback),
  style: { setProperty: (key, value) => properties.set(key, value) }
};
const range = {
  min: '0', max: '10000000', value: '0', dataset: { year: '-350000' },
  oninput: inputHandler, closest: () => track,
  addEventListener: (type, callback) => (callbacks[type] ||= []).push(callback)
};
const timelineYear = {};
const body = { dataset: {}, classList: { add() {} } };
const context = {
  document: {
    body,
    getElementById: id => id === 'yearRange' ? range : id === 'timelineYear' ? timelineYear : null,
    createElement: () => ({ dataset: {}, attributes: {}, setAttribute(key, value) { this.attributes[key] = value; } })
  },
  MutationObserver: class { constructor(callback) { this.callback = callback; observers.push(this); } observe(target) { this.target = target; } },
  requestAnimationFrame(callback) { const id = nextFrame++; frames.set(id, callback); return id; },
  addEventListener: (type, callback) => (callbacks[type] ||= []).push(callback)
};
context.window = context;
const designCode = read('scripts/globe/design.js');
assert(html.includes(designCode), 'Generated atlas has stale timeline design');
assert(html.includes(read('scripts/globe/design.css')), 'Generated atlas has stale presentation styles');
vm.runInNewContext(designCode, context);
context.ChronographDesign.mount();
assert.equal(body.dataset.atlasDesign, 'earth-close-up');
assert.equal(children.length, 1);
const emblem = children[0];
assert.equal(emblem.dataset.variant, 'shield-banner', 'Approved shield-and-banner variant');
assert.equal(emblem.attributes['aria-hidden'], 'true', 'The decoration must not duplicate accessible year information');
const viewBox = emblem.innerHTML.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
assert(viewBox[3] > viewBox[2] * 2, 'The pointer remains a long vertical spear');
assert.equal(range.oninput, inputHandler, 'Existing history navigation handler was replaced');
function flush() { for (const [id, callback] of [...frames]) { frames.delete(id); callback(); } }
for (const year of [-350000, -7000, -1, 1, 609, 610, 1299, 1300, 2026]) {
  range.value = String(time.scale.toPosition(year)); range.dataset.year = String(year);
  for (const callback of callbacks.input || []) callback({target:range});
  for (const callback of callbacks.keydown || []) callback({ key: 'ArrowRight' });
  assert.equal(frames.size, 1, 'Rapid interactions should share one animation frame'); flush();
  assert.equal(Number(properties.get('--time-position')), Number(range.value) / 10000000);
  assert.equal(emblem.dataset.year, String(year));
}
range.value = '8300000'; range.dataset.year = '610';
for (const observer of observers) observer.callback([]);
flush();
assert.equal(emblem.dataset.year, '610', 'Programmatic year navigation updates the pointer');
context.ChronographDesign.mount();
assert.equal(children.length, 1, 'Remount must not duplicate the timeline pointer');

// Verify the deployed package includes the same functionality, and that D3 is
// available before the adapter runs. The SEO loader owns the execution order.
const manifest = JSON.parse(read('verification-seo-build.json'));
const production = read('public/index.html');
assert(html.includes(read('scripts/globe/renderer.js')), 'Generated atlas has a stale globe renderer');
for(const file of ['scripts/world/classroom-runtime.js','scripts/world/classroom-style.css']) assert(html.includes(read(file)), 'Generated atlas has stale classroom presentation: ' + file);
const runtimes = manifest.runtimes.map(url => read('public' + url));
const vendor = read('assets/globe/d3-geo-3.1.1-array-3.2.4.min.js');
const vendorIndex = runtimes.findIndex(code => code.includes(vendor));
const adapterIndex = runtimes.findIndex(code => code.includes('global.ChronographGlobe ='));
assert(vendorIndex >= 0 && adapterIndex > vendorIndex, 'The globe dependency must execute before the complete atlas adapter');
assert(runtimes[adapterIndex].includes(designCode), 'Timeline design missing from production runtime');
assert(runtimes[adapterIndex].includes('window.ChronographDesign.mount()'));
assert(runtimes[adapterIndex].includes('window.ChronographGlobe.mount('));
assert(production.includes('id="starsCard"') && production.includes('id="timelineCard"'), 'Existing learning panels and timeline are retained');
const splash = manifest.assets.filter(asset => /^\/assets\/atlas-splash\.[^.]+\.js$/.test(asset.url));
const textures = manifest.assets.filter(asset => /^\/assets\/earth-blue-marble\.[^.]+\.jpg$/.test(asset.url));
assert.equal(splash.length, 1, 'One interactive splash');
require('./splash-test.cjs')(read('public' + splash[0].url));
require('./clock-test.cjs')().catch(err=>{console.error(err);process.exitCode=1});
const globeScript = read('scripts/globe/renderer.js');
// Earth and close-up imagery must share a single daylight pass. The splash
// keeps the orbital night lights without introducing a dated map layer.
assert(!manifest.assets.some(asset=>/\/lights-20\d{2}[.]/.test(asset.url)),'No night surveys in the atlas build');
const atlasRuntime=runtimes[adapterIndex];
assert(!/atlasCityLights|nightTexture|syncLights|nightLights|lightSurvey|lights-20(?:12|16)/.test(atlasRuntime));
const shader=atlasRuntime.match(/compile\(gl\.FRAGMENT_SHADER, '([^']*texture2D\(localTiles[^']*)'\)/)?.[1];
assert(shader&&shader.includes('texture2D(detail,duv)')&&shader.includes('texture2D(t,uv)'));
assert(!/uniform float lit\b|texture2D\(cities|radiance/.test(shader));
assert.equal(shader.split('c*=light;').length,2,'Only one daylight pass');
assert(shader.indexOf('c*=light;')>shader.indexOf('texture2D(localTiles'),'Apply the same light after composing street imagery');
{
  const draw=globeScript.slice(globeScript.indexOf('function drawEarth('),globeScript.indexOf('function originalTarget('));
  const calls=[];
  const record=(...args)=>calls.push(args);
  const context={gl:{uniform1f:record,uniform2f:record,viewport:record,drawArrays:record},uniforms:{detailEnabled:'detail',size:'size',rot:'rot',radius:'radius',motion:'motion'},
    contextLost:false,global:{ChronographTerrain:{MIN_ZOOM:2}},width:1382,height:796,insetX:174,insetY:76,canvas:{},DEG:Math.PI/180,
    state:{ready:true,lon:74.608154,lat:42.86791},pointer:null,wheeling:false,rebuilding:false,local:{sync:record},terrain:{update(){}},
    options:{getYear(){throw Error('Daylight must not depend on date');}}};
  vm.runInNewContext(draw,context);
  for(const radius of [302,8999,9000,9001,153000,5900000,8000000,8999,302]){
    context.radius=radius;context.state.zoom=radius/302;
    for(const moving of [false,true]){
      let reference;
      context.wheeling=moving;
      for(const y of [-350000,610,2011,2012,2015,2016,2026,2011]){
        context.year=y;calls.length=0;context.drawEarth(moving);
        const frame=JSON.stringify(calls);
        assert(calls.some(x=>x[0]==='radius'&&x[1]===radius));
        if(reference===undefined)reference=frame;
        assert.equal(frame,reference,'Unexpected change of lighting in '+y);
      }
    }
  }
}
for (const texture of ['lights-orbit','moon-orbit','clouds-orbit','milky-way']) {
  const files=manifest.assets.filter(asset=>asset.url.startsWith('/assets/'+texture+'.')&&asset.url.endsWith('.jpg'));
  assert.equal(files.length,1,texture);
  assert(manifest.startupAssets.includes(files[0].url),'Intro texture missing from startup accounting: '+texture);
  if(texture==='lights-orbit')assert(read('public'+splash[0].url).includes(files[0].url),'Splash retains city lights');
  assert(fs.existsSync(path.join(__dirname,'../../public'+files[0].url)));
}
assert.equal(textures.length, 1, 'One shared Earth texture');
assert(manifest.startupAssets.includes(splash[0].url) && manifest.startupAssets.includes(textures[0].url), 'First-paint graphics must count towards the startup budget');
const cssAssets = manifest.assets.filter(asset => asset.url.endsWith('.css') && production.includes(asset.url));
for (const asset of cssAssets) assert(manifest.startupAssets.includes(asset.url), 'Loaded CSS omitted from startup budget: ' + asset.url);
const css = cssAssets.map(asset => read('public' + asset.url)).join('\n');
assert(!css.includes('#atlasCityLights'),'No stale night button in the layer menu');
assert(/\.atlas-time-emblem\{[^}]*pointer-events:none/.test(css), 'The ornament must not block dragging the timeline');
assert(css.includes('prefers-reduced-motion'), 'Reduced-motion presentation is retained');
console.log(JSON.stringify({ pass: true, preservedDatasets: seen.size, calendarYears: years, pointer: 'shield-banner', checks: 'Full historical data, no year zero, all years selectable, native timeline interaction, programmatic navigation, production dependency order, shared texture and complete startup accounting' }));
