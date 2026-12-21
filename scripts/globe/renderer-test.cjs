'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
require('./camera-performance-test.cjs');
require('./fill-stability-test.cjs');
require('./year-change-test.cjs');
const atlas = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
// Exercise the final built project(), not the older src template: the i18n
// builder expands LAT_MIN to include Antarctica before the globe is mounted.
const projectionConstants = atlas.match(/const SVG_W\s*=\s*[^;\n]+;/)?.[0];
const builtProjectCode = atlas.match(/function project\(coord\)\{[\s\S]*?\n\}/)?.[0];
assert(projectionConstants && builtProjectCode, 'Final production projection must be available');
const builtMap = vm.runInNewContext(projectionConstants + '\nfunction clamp(v,a,b){return Math.max(a,Math.min(b,v));}\n' + builtProjectCode + '\n({project,spec:{width:SVG_W,height:SVG_H,latMax:LAT_MAX,latMin:LAT_MIN}})');
const context = { URL };
vm.createContext(context);
const vendor = fs.readFileSync(path.join(root, 'assets/globe/d3-geo-3.1.1-array-3.2.4.min.js'));
const provenance = JSON.parse(fs.readFileSync(path.join(root, 'assets/globe/d3-geo-provenance.json'), 'utf8'));
assert.deepEqual(provenance.packages.map(p => [p.name, p.version]), [['d3-array', '3.2.4'], ['d3-geo', '3.1.1']]);
assert.equal(crypto.createHash('sha256').update(vendor).digest('hex'), provenance.sha256, 'Pinned geography bundle integrity');
assert(vendor.length < 60000, 'Only the required geography modules belong in startup');
vm.runInContext(vendor.toString(), context);
for (const method of ['geoOrthographic', 'geoProjection', 'geoPath', 'geoDistance', 'geoArea']) assert.equal(typeof context.d3[method], 'function', method);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'renderer.js'), 'utf8'), context);
const { readPath, geometry, simplifyShape, inverse, createMapCoordinates, orientLocalSphericalRing, readTransform, styleGeometry, surfaceRect, copyCustomProperties, labelWidth, labelFitsGlobe, globeLabelPriority, screenPatternTransform, rewritePaintReferences, preserveDefinitionPaint, createBoundedCache, createProjectionCache, changedMutations, usesGlobeLabelLayout, setMotionVisibility } = context.ChronographGlobe._geometry;
assert.equal(labelFitsGlobe([-14, 117, 141, 137], 390, 340, 210), false, 'The entire Guatemala label must fit the viewport, not merely its middle anchor');
assert.equal(labelFitsGlobe([210, 71, 385, 91], 390, 340, 190), false, 'A long China label crossing the curved horizon must be hidden even when its anchor is visible');
assert.equal(labelFitsGlobe([125, 160, 265, 180], 390, 340, 190), true, 'Fully visible centered names must remain readable');
assert.equal(labelFitsGlobe([4, 5, 80, 23], 390, 340, 900), true, 'Regional zoom must use the actual enlarged globe radius');
assert.equal(labelFitsGlobe([100, 100, NaN, 120], 390, 340, 190), false);
const priorityNode = (kind, selected = false) => ({ dataset: { kind }, closest: selector => selector === '.selected' && selected });
assert(globeLabelPriority(priorityNode('polity'), false, false) > globeLabelPriority(priorityNode('cultural'), false, false), 'State names take priority over cultural contexts');
assert(globeLabelPriority(priorityNode('cultural', true), false, false) > globeLabelPriority(priorityNode('polity'), false, false), 'The selected territory remains prominent');
assert(globeLabelPriority(priorityNode('settlement'), true, true) > globeLabelPriority(priorityNode('polity'), false, false), 'Interactive event labels keep their priority');
const rendererSource = fs.readFileSync(path.join(__dirname, 'renderer.js'), 'utf8');
// Run the real placement routine with the modern map's dense place markers.
// Ordinary dots previously reserved hundreds of boxes before country labels,
// including each country's own anchor, leaving the globe without any names.
const placementCode = rendererSource.slice(rendererSource.indexOf('function arrangeLabels()'), rendererSource.indexOf('function draw()'));
const labelNode = (text, kind = 'polity', parent = null) => {
  const attrs = {}, values = { fontSize: '11px', textAnchor: 'middle' };
  return { localName: 'text', textContent: text, dataset: { kind }, style: { ...values, setProperty(key, value) { this[key] = value; } }, getAttribute: key => attrs[key] ?? null, setAttribute(key, value) { attrs[key] = value; }, closest: selector => selector === '[data-world-place]' ? parent : null, getComputedTextLength: () => 50, __globeBaseOpacity: '1' };
};
const ordinaryMarker = (x, y, id) => ({ kind: 'anchor', coord: [x, y], node: { dataset: { worldPlace: id }, classList: { contains: () => false }, getAttribute: key => key === 'role' ? 'button' : null, querySelectorAll: () => [] } });
const placementRecords = [];
for (let x = 250; x <= 650; x += 20) for (let y = 160; y <= 400; y += 20) placementRecords.push(ordinaryMarker(x, y, 'place-' + x + '-' + y));
const countryLabels = [[460, 360, 'Ethiopia'], [380, 240, 'Egypt'], [580, 280, 'Iran']].map(([x, y, name]) => {
  const node = labelNode(name); placementRecords.push({ kind: 'point', coord: [x, y], node }); return node;
});
const eventNode = { dataset: {}, classList: { contains: () => false }, getAttribute: key => key === 'role' ? 'button' : null, querySelectorAll: () => [eventLabel] };
const eventLabel = labelNode('Battle', 'event'), coveredLabel = labelNode('Covered'), edgeLabel = labelNode('Clipped');
placementRecords.push({ kind: 'anchor', coord: [480, 180], node: eventNode }, { kind: 'point', coord: [480, 180], node: coveredLabel }, { kind: 'point', coord: [5, 200], node: edgeLabel });
const placementContext = { records: placementRecords, front: () => true, visible: () => true, projection: p => p, width: 929, height: 524, radius: 330.513, labelWidth, labelFitsGlobe, globeLabelPriority };
vm.runInNewContext(placementCode + '\narrangeLabels();', placementContext);
for (const node of countryLabels) assert.equal(node.style.opacity, '1', 'Dense ordinary place dots must not suppress ' + node.textContent);
assert.equal(eventLabel.style.opacity, '1', 'An event label must not collide with its own badge');
assert.equal(coveredLabel.style.opacity, '0', 'A different country label must still avoid the event badge');
assert.equal(edgeLabel.style.opacity, '0', 'Restored country names must still stay inside the visible globe');
const ordinaryLabel = labelNode('Place', 'settlement', {});
assert(globeLabelPriority(ordinaryLabel, true, true) < globeLabelPriority(countryLabels[0], false, false), 'Country names precede ordinary place details');
vm.runInNewContext(placementCode + '\narrangeLabels();', placementContext);
for (const node of countryLabels) assert.equal(node.style.opacity, '1', 'A second draw must preserve visible country labels');
const sourceStyleCode = rendererSource.slice(rendererSource.indexOf('function sourceStyle('), rendererSource.indexOf('function cloneTree('));
for (const [territory, groupHidden, expectedDisplay] of [[true, undefined, 'inline'], [true, 'true', 'none'], [false, undefined, 'none']]) {
  const original = { localName: 'text', dataset: { groupHidden }, style: {}, classList: { contains: name => name === 'world-territory-label' && territory }, matches: () => false, closest: () => null };
  const values = {}, priorities = {}, clone = { localName: 'text', style: { setProperty(name, value, priority = '') { values[name] = value; priorities[name] = priority; } } };
  const cs = { display: 'none', fontSize: '12px', opacity: '1', pointerEvents: 'none', getPropertyValue(name) { return name === 'display' ? 'none' : ''; } };
  vm.runInNewContext(sourceStyleCode + '\nsourceStyle(original,clone,false,false)', { original, clone, source: {}, actionOwner:context.ChronographGlobe._geometry.actionOwner, styleTerritoryPaint:context.ChronographGlobe._geometry.styleTerritoryPaint, getComputedStyle: () => ({ ...cs, fontSize: '18px' }), usesGlobeLabelLayout, STYLE_PROPERTIES: ['display'], copyCustomProperties() {}, rewrite: v => v, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), width: 390, screenScale: 1, getCamera: () => ({ scale: 1 }) });
  assert.equal(values.display, expectedDisplay, 'Country labels suppressed only by the flat camera must be restored for globe layout, while grouped or unrelated hidden elements stay hidden');
  if (expectedDisplay === 'inline') assert.equal(priorities.display, 'important');
  if (territory) assert.equal(values['font-size'], '12px', 'Mobile country names are capped at 12px');
}
for (const kind of ['path', 'line', 'use']) {
  const style = { visibility: 'visible', display: 'inline', priority: '', getPropertyPriority() { return this.priority; }, setProperty(name, value, priority) { this[name] = value; this.priority = priority; } };
  const record = { kind, node: { style }, definition: false };
  assert.equal(setMotionVisibility(record, true), true);
  if (kind === 'use') assert.equal(style.display, 'none', 'Use instances must be removed from painting: a referenced path can override inherited visibility:hidden');
  else assert.equal(style.visibility, 'hidden', 'Every direct geographic drawing must leave the old camera when raster motion starts');
  assert.equal(style.priority, 'important');
  setMotionVisibility(record, true); setMotionVisibility(record, false); assert.equal(style.visibility, 'visible'); assert.equal(style.display, 'inline'); assert.equal(style.priority, '', 'Resting vector rendering must restore the original presentation priority');
  record.definition = true; setMotionVisibility(record, true); assert.equal(style.visibility, 'visible', 'Mask and clipping definitions must remain usable during motion');
}
const cache = createBoundedCache(2, 10), firstShape = { id: 'first' }, secondShape = { id: 'second' };
cache.set('a', firstShape, 4); cache.set('b', secondShape, 4); assert.equal(cache.get('a'), firstShape);
cache.set('c', { id: 'third' }, 4); assert.equal(cache.get('b'), undefined, 'Least recently used geometry must be released'); assert.equal(cache.size, 2); assert.equal(cache.weight, 8);
cache.set('huge', { id: 'too-large' }, 11); assert.equal(cache.get('huge'), undefined); assert(cache.weight <= 10, 'Geometry reuse must retain a bounded memory budget');
const unchanged = { type: 'attributes', oldValue: 'same', attributeName: 'd', target: { getAttribute: () => 'same' } }, changed = { ...unchanged, oldValue: 'older' }, childrenChanged = { type: 'childList' };
assert.equal(changedMutations([unchanged]).length, 0, 'Repeated identical source attributes must not rebuild the globe');
assert.equal(changedMutations([unchanged, changed, childrenChanged]).length, 2, 'Real geometry and child changes must still rebuild');
// Exercise the actual source-label layout, including the flat-map fallback.
const territoryRuntime = fs.readFileSync(path.join(root, 'scripts/world/territory-runtime.js'), 'utf8');
const referenceStart = territoryRuntime.indexOf('function worldReferenceOccupied('), referenceEnd = territoryRuntime.indexOf('function updateWorldTerritoryLabels(', referenceStart);
assert(referenceStart >= 0 && referenceEnd > referenceStart);
for (const globeActive of [false, true]) {
  const calls = [], labels = [
    { id: 'collision', box: [12, 22, 22, 32], obscured: true },
    { id: 'clear', box: [70, 80, 90, 95], obscured: true },
    { id: 'hidden', box: [30, 40, 50, 60], display: 'none' },
    { id: 'empty', box: [10, 20, 10, 20] }
  ].map(item => {
    const classes = new Set(item.obscured ? ['world-landmark-obscured'] : []);
    return { ...item, classList: { contains: value => classes.has(value), remove(value) { calls.push('reset:' + item.id); classes.delete(value); }, add(value) { calls.push('hide:' + item.id); classes.add(value); } }, getBoundingClientRect() { calls.push('read:' + item.id); const [left, top, right, bottom] = item.box; return { left, top, right, bottom }; } };
  });
  const occupied = vm.runInNewContext(territoryRuntime.slice(referenceStart, referenceEnd) + '\nworldReferenceOccupied(labels,[[0,0,15,15]])', {
    labels, svg: { parentElement: { classList: { contains: value => value === 'globe-active' && globeActive } }, getBoundingClientRect() { calls.push('read:map'); return { left: 10, top: 20 }; } },
    getComputedStyle(label) { calls.push('read:style:' + label.id); return { display: label.display || 'block' }; }
  });
  if (globeActive) {
    assert.deepEqual(calls, ['reset:collision', 'reset:clear'], 'Globe label layout must perform zero hidden-SVG style or geometry reads');
    assert.equal(occupied.length, 1); assert(labels.every(label => !label.classList.contains('world-landmark-obscured')), 'Original labels must remain available to globe collision handling');
  } else {
    assert.deepEqual(JSON.parse(JSON.stringify(occupied)), [[0, 0, 15, 15], [60, 60, 80, 75]], 'Flat-map reserved collisions and visible label rectangles must remain unchanged');
    const firstRead = calls.findIndex(call => call.startsWith('read:')), lastRead = calls.findLastIndex(call => call.startsWith('read:'));
    assert(calls.slice(0, firstRead).every(call => call.startsWith('reset:')));
    assert(calls.slice(firstRead, lastRead + 1).every(call => call.startsWith('read:')), 'Flat label measurement must not interleave writes and forced layout reads');
    assert.deepEqual(calls.slice(lastRead + 1), ['hide:collision']);
  }
}
const builtCoordinates = createMapCoordinates(builtMap.spec);
assert.equal(builtCoordinates.latSpan, 175, 'Production includes the full southern latitude range');
assert(fs.readFileSync(path.join(__dirname, 'integrate.cjs'), 'utf8').includes('sourceProjection:{width:SVG_W,height:SVG_H,latMax:LAT_MAX,latMin:LAT_MIN}'), 'Integration must pass final runtime projection constants');
const geographicTexture = context.d3.geoProjection((lambda, phi) => [lambda, phi * builtCoordinates.height * 360 / (builtCoordinates.latSpan * builtCoordinates.width)]).scale(builtCoordinates.longitudeRadius).translate([builtCoordinates.width / 2, builtCoordinates.latMax * builtCoordinates.height / builtCoordinates.latSpan]);
const globeProjection = context.d3.geoOrthographic().translate([500, 500]).scale(400).rotate([0, 0]);
for (const [name, coordinate] of [['Karakol', [78.39, 42.49]], ['Mecca', [39.8262, 21.4225]], ['Antarctica', [0, -80]]]) {
  const pixel = builtMap.project(coordinate), restored = builtCoordinates.inverse(pixel), texturePixel = geographicTexture(coordinate), globePixel = globeProjection(restored);
  assert(Math.abs(restored[0] - coordinate[0]) < 1e-10 && Math.abs(restored[1] - coordinate[1]) < 1e-10, `${name} must round-trip through the actual production project()`);
  assert(Math.abs(texturePixel[0] - pixel[0]) < 1e-8 && Math.abs(texturePixel[1] - pixel[1]) < 1e-8, `${name} raster and vector projections must agree`);
  // Invert the same unit-sphere coordinates used by the Earth fragment shader.
  const nx = (globePixel[0] - 500) / 400, ny = (500 - globePixel[1]) / 400, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  assert(Math.abs(Math.atan2(nx, nz) * 180 / Math.PI - coordinate[0]) < 1e-8 && Math.abs(Math.asin(ny) * 180 / Math.PI - coordinate[1]) < 1e-8, `${name} overlay must align with the Earth texture geography`);
}
assert(Math.abs(builtMap.project([78.39, 42.49])[1] - 174.8982857142857) < 1e-10, 'Actual Karakol source marker position');
assert.equal(builtCoordinates.inverse([0, builtCoordinates.sphere.y])[1], 90);
assert(Math.abs(builtCoordinates.inverse([0, builtCoordinates.sphere.y + builtCoordinates.sphere.height])[1] + 90) < 1e-10, 'Raster coverage reaches the south pole');
const definition = (attributes = {}, styles = {}) => ({ hasAttribute: name => Object.hasOwn(attributes, name), getAttribute: name => attributes[name] ?? null, style: { getPropertyValue: name => styles[name] || '' } });
const templatePaint = { fill: 'rgb(0, 0, 0)', stroke: 'none', 'fill-opacity': '1', opacity: '1' };
preserveDefinitionPaint(definition({ id: 'dependent-fill-1789-russian-empire' }), { style: { removeProperty: name => { delete templatePaint[name]; } } });
assert.equal(templatePaint.fill ?? '#96a6b8', '#96a6b8', 'A generic territory template must inherit its visible use colour, not freeze default black');
assert.equal(templatePaint.stroke ?? '#gold', '#gold'); assert.equal(templatePaint['fill-opacity'], undefined);
for (const fill of ['white', 'black']) {
  const maskPaint = { fill, stroke: 'none' };
  preserveDefinitionPaint(definition({ fill }), { style: { removeProperty: name => { delete maskPaint[name]; } } });
  assert.equal(maskPaint.fill, fill, 'Explicit luminance mask paint must survive');
}
const styledPaint = { fill: '#abc', stroke: '#def' };
preserveDefinitionPaint(definition({}, { fill: '#abc', stroke: '#def' }), { style: { removeProperty: name => { delete styledPaint[name]; } } });
assert.deepEqual(styledPaint, { fill: '#abc', stroke: '#def' });
const classedPaint = { fill: '#123', stroke: '#456' };
preserveDefinitionPaint(definition({ class: 'source-defined-paint' }), { style: { removeProperty: name => { delete classedPaint[name]; } } });
assert.deepEqual(classedPaint, { fill: '#123', stroke: '#456' }, 'Source CSS-class definitions retain their computed paint');
const patternScale = transform => [...transform.matchAll(/scale\(([-+\d.eE]+)\)/g)].reduce((n, m) => n * Number(m[1]), 1);
for (const zoom of [1, 1.7, 15.483333333333334]) {
  for (const [id, step, rotation] of [['worldRegionHatch', 7, 30], ['worldOccupationHatch', 9, 45], ['kyrgyzTerritoryHatch', 7, 30]]) {
    const transform = screenPatternTransform(id, step / zoom, `rotate(${rotation})`, zoom);
    assert(Math.abs(step / zoom * patternScale(transform) - step) < 1e-9, `${id} must retain its screen spacing at zoom ${zoom}`);
    assert(Math.abs(1 / zoom * patternScale(transform) - 1) < 1e-9, 'Hatch stroke stays one screen pixel');
    assert(transform.includes(`rotate(${rotation})`));
  }
  const dots = screenPatternTransform('frontierReviewDots', 4, `scale(${1 / zoom})`, zoom);
  assert(Math.abs(patternScale(dots) - 1) < 1e-9, 'Uncertain-frontier dots must not collapse into a solid fill');
}
for (const id of ['paperGrain', 'worldCoreHatch']) assert.equal(screenPatternTransform(id, 6, 'rotate(30)', 15.483), null, 'Static textures must retain their original scale');
const page = 'https://example.test/?lang=ru&year=1916';
assert.equal(rewritePaintReferences('url("' + page + '#worldRegionHatch")', page), 'url(#globe-worldRegionHatch)', 'Computed absolute paint URLs must use the normalized clone');
assert.equal(rewritePaintReferences('url(#frontierReviewDots)', page), 'url(#globe-frontierReviewDots)');
assert.equal(rewritePaintReferences('url(https://elsewhere.test/pattern.svg#x)', page), 'url(https://elsewhere.test/pattern.svg#x)', 'External resources must not be rewritten');
let widthReads = 0;
const measuredLabel = { textContent: 'Франция', getComputedTextLength() { widthReads++; return 40.886; } };
assert.equal(labelWidth(measuredLabel, 11), 40.886, 'Collision detection must use rendered glyph width');
assert.equal(labelWidth(measuredLabel, 11), 40.886); assert.equal(widthReads, 1, 'Dragging must reuse the clone’s measured width');
assert.equal(labelWidth({ textContent: 'Atlas', getComputedTextLength() { throw Error('Unavailable'); } }, 12), 5 * 12 * .67, 'Non-browser text metrics have a conservative fallback');
assert.equal(labelWidth({ textContent: 'X', getComputedTextLength: () => 0 }, 11), 11 * .67);
const customDeclarations = [['--area-opacity', '.43', 'important'], ['stroke-width', '2', ''], ['--study-color', '#86520d', '']], copiedCustom = {};
copyCustomProperties({ length: customDeclarations.length, item: i => customDeclarations[i][0], getPropertyValue: name => customDeclarations.find(p => p[0] === name)[1], getPropertyPriority: name => customDeclarations.find(p => p[0] === name)[2] }, { setProperty: (name, value, priority) => { copiedCustom[name] = [value, priority]; } });
assert.deepEqual(copiedCustom, { '--area-opacity': ['.43', 'important'], '--study-color': ['#86520d', ''] }, 'Cloned territory opacity and journey colours must retain their inherited custom properties');
// Comparison panes keep the source map as the shared camera/layout reference.
// A wide desktop split and a narrow stacked split must occupy different boxes.
const hostBox = { left: 20, top: 80 };
const desktopPane = surfaceRect({ left: 521, top: 123, width: 500, height: 658 }, hostBox, 1, 1);
assert.equal(desktopPane.left, 500); assert.equal(desktopPane.top, 42);
assert.equal(desktopPane.width, 500); assert.equal(desktopPane.height, 658);
const stackedPane = surfaceRect({ left: 21, top: 449, width: 360, height: 332 }, hostBox, 1, 1);
assert.equal(stackedPane.left, 0); assert.equal(stackedPane.top, 368);
assert.equal(stackedPane.width, 360); assert.equal(stackedPane.height, 332);
const classroomRuntime = fs.readFileSync(path.join(root, 'scripts/world/classroom-runtime.js'), 'utf8');
const shapesCode = classroomRuntime.slice(classroomRuntime.indexOf('function shapes(){'), classroomRuntime.indexOf('function snapshot(){'));
const sourceSvg = { querySelectorAll: () => [territory] };
let hiddenAncestor = sourceSvg, hiddenLayer = null, display = 'block';
const territory = { dataset: { empire: 'test' }, closest: selector => selector === '[aria-hidden=true]' ? hiddenAncestor : hiddenLayer, matches: () => true, getAttribute: name => name === 'd' ? 'M0 0L1 0L1 1Z' : '#abc' };
const shapeContext = { svg: sourceSvg, getComputedStyle: () => ({ display }), C: require('../world/classroom-core.js') };
const classroomShapes = vm.runInNewContext(shapesCode + ';shapes', shapeContext);
assert.equal(classroomShapes().length, 1, 'Source SVG aria-hidden must not erase before/after snapshots when its visible globe replaces it');
hiddenAncestor = {};
assert.equal(classroomShapes().length, 0, 'Genuinely hidden internal layers stay out of comparison snapshots');
hiddenAncestor = sourceSvg; hiddenLayer = {};
assert.equal(classroomShapes().length, 0);
hiddenLayer = null; display = 'none';
assert.equal(classroomShapes().length, 0);
const transforms = [Object.freeze({ a: 1, b: 0, c: 0, d: 1, e: 920, f: 230 }), Object.freeze({ a: .4, b: 0, c: 0, d: .4, e: 0, f: 0 })];
const list = Object.freeze({ numberOfItems: 2, getItem: i => ({ matrix: transforms[i] }), consolidate() { throw Error('Reading a transform must not mutate the observed source SVG'); } });
const matrix = readTransform(list);
assert.equal(matrix.e, 920); assert.equal(matrix.f, 230); assert.equal(matrix.a, .4);
assert.equal(readTransform(list).e, matrix.e, 'Repeated reads remain non-mutating');
assert.equal(inverse(builtMap.project([0, 0]))[0], 0);
assert(Math.abs(inverse(builtMap.project([0, 0]))[1]) < 1e-9);
const sample = 'M720 422 L760 422 L760 372 L720 372 Z';
const shape = geometry(readPath(sample), true, false);
{
  const poly = 'M0.003 -1.209 L0.003 -1.209 L32.401 234.064 L88 342.03 Z ';
  const d = poly.repeat(40);
  // Commas select the generic reader with identical coordinates.
  const general = d.replaceAll('L32.401 234.064', 'L32.401,234.064');
  assert.deepEqual(readPath(d), readPath(general));
  assert.deepEqual(readPath(d+'M0 1 2 3 4 5Z'), readPath(general+'M0 1 2 3 4 5Z'));
}
assert.equal(shape.coordinates.length, 1);
assert(context.d3.geoArea(shape) < .1, 'A small region must not fill the rest of the globe');
const hole = geometry(readPath(sample + ' M730 412 L730 382 L750 382 L750 412 Z'), true, false);
assert.equal(hole.coordinates.length, 1);
assert.equal(hole.coordinates[0].length, 2, 'A hole must remain in the containing political polygon');
assert(context.d3.geoArea(hole) < context.d3.geoArea(shape));
const route = readPath('M720 422 C730 420 740 390 760 372');
assert(route[0].points.length > 6, 'Historical route curves must retain bends');
assert.equal(geometry(route, false, false).type, 'MultiLineString');
for (const type of ['LineString', 'MultiLineString']) {
  const declarations = { fill: ['black', ''] }, attributes = {};
  const node = { style: { setProperty: (name, value, priority) => { declarations[name] = [value, priority]; } }, setAttribute: (name, value) => { attributes[name] = value; } };
  styleGeometry(node, { type });
  assert.equal(declarations.fill[0], 'none', 'Projected grid lines and routes must not paint closed wedges');
  assert.equal(declarations.fill[1], 'important');
  assert.equal(attributes.fill, 'none');
  declarations.fill = ['#526e59', '']; attributes.fill = '#526e59';
  styleGeometry(node, { type: 'MultiPolygon' });
  assert.equal(declarations.fill[0], '#526e59', 'Historical territory fills must remain unchanged');
  assert.equal(attributes.fill, '#526e59');
}
const simplified = simplifyShape(shape, .12);
assert.equal(simplified.coordinates.length, shape.coordinates.length);
assert.equal(simplified.coordinates[0].length, shape.coordinates[0].length);
const world = JSON.parse(atlas.match(/const WORLD_HISTORY=([^\n]+);/)[1]);
const boliviaSourcePath = 'M484.319 429.467 L484.530 429.594 L484.904 429.820 L485.277 430.045 L485.301 430.059 Z M486.666 430.883 L486.769 430.945 L486.799 430.964 L487.400 431.095 L486.799 430.964 Z';
const bolivia = geometry(readPath(boliviaSourcePath, builtCoordinates.inverse), true, false);
const kyrgyzCamera = context.d3.geoPath(context.d3.geoOrthographic().rotate([-75.2, -41.65]).scale(2500));
assert(context.d3.geoArea(bolivia) < 1e-7, 'Rounded Bolivia–Chaco frontier slivers must not turn into an inverse globe polygon');
for (const tolerance of [0, .12, .04, .015, .004]) assert.equal(kyrgyzCamera(simplifyShape(bolivia, tolerance)), null, 'Bolivian frontier zones are behind the Kyrgyzstan camera');
for (const ring of [[[-180, -80], [0, -80], [180, -80], [-180, -80]], [[-540, 230], [540, 230], [540, -265], [-540, 230]]]) assert.equal(orientLocalSphericalRing(ring, false), ring, 'Global/polar masks must not be reinterpreted as local fringes');
let frontierChecks = 0;
const frontierIds = new Set(world.boundaryEvidence.frames.flatMap(frame => frame.zones.map(zone => zone[2])));
for (const id of frontierIds) {
  // Match production svgPathFromRing(), including its three-decimal rounding.
  const d = world.boundaryEvidence.shapes[id].map(ring => ring.map((p, i) => (i ? 'L' : 'M') + builtMap.project(p).map(v => v.toFixed(3)).join(' ')).join(' ') + ' Z').join(' ');
  const original = geometry(readPath(d, builtCoordinates.inverse), true, false);
  for (const tolerance of [0, .12, .04, .015, .004]) {
    const candidate = simplifyShape(original, tolerance);
    for (const polygon of candidate.coordinates) {
      const ring = polygon[0], lons = ring.map(p => p[0]), lats = ring.map(p => p[1]);
      const spanLon = Math.max(...lons) - Math.min(...lons), spanLat = Math.max(...lats) - Math.min(...lats);
      if (spanLon >= 180 || spanLat >= 180) continue;
      const area = context.d3.geoArea({ type: 'Polygon', coordinates: [ring] });
      assert(area <= 2 * Math.PI, `Frontier ${id} outer ring inverted after simplification ${tolerance}`);
      const center = [(Math.max(...lons) + Math.min(...lons)) / 2, (Math.max(...lats) + Math.min(...lats)) / 2];
      if (ring.every(p => context.d3.geoDistance(p, center) < Math.PI / 2 - .01)) {
        const opposite = [center[0] + 180, -center[1]];
        const path = context.d3.geoPath(context.d3.geoOrthographic().rotate([-opposite[0], -opposite[1]]));
        assert.equal(path({ type: 'Polygon', coordinates: polygon }), null, `Frontier ${id} paints the opposite hemisphere at tolerance ${tolerance}`);
      }
    }
  }
  frontierChecks++;
}
const core = require('../world/core.js').createWorldHistory(world);
// Real coastal annuli can invert when their two near-coincident rings are
// simplified independently. Exercise the same rounded SVG used by the page,
// at the failing frame and glacial/early extremes. The optional full coast
// audit checks every PaleoMIST frame and every earlier reconstruction.
const zlib = require('node:zlib');
const paleoRuntime = fs.readFileSync(path.join(root,'scripts/ancient/paleogeography/runtime.js'),'utf8');
const coastalPath = vm.runInNewContext(paleoRuntime.match(/const pathFor=g=>\{[^\n]+/)[0]+'\npathFor',{paths:new WeakMap(),project:builtMap.project});
const coastalCameras = [[40,30],[-12.94,42.4],[100,-30],[-80,20],[180,0],[0,80],[0,-80]].map(camera=>context.d3.geoPath(context.d3.geoOrthographic().translate([0,0]).scale(400).rotate(camera.map(n=>-n)).precision(.4)));
assert(coastalCameras[0].projection().clipAngle()>90,'Retain the library horizon epsilon for exact-horizon polar vertices');
const paleoNode=vm.runInNewContext(paleoRuntime.match(/const S=\(tag[^\n]+/)[0]+'\nS',{ns:'http://www.w3.org/2000/svg',document:{createElementNS(){return {setAttribute(){}};}}});
const shelfNode={classList:{contains:className=>className==='paleo-shelf'}};
const coastalTolerances=[...new Set([200,440,800,2000,4000].map(radius=>context.ChronographGlobe._geometry.geometryTolerance(radius,shelfNode)))];
assert.deepEqual(coastalTolerances,[0],'Narrow scientific shelf strips must keep their source geometry at every globe zoom');
assert.equal(context.ChronographGlobe._geometry.geometryTolerance(200,null),.12,'Other geographic layers retain zoom simplification');
const fullCoasts = process.env.CHRONOGRAPH_FULL_COAST_TEST === '1';
const coastFrames = fs.readdirSync(path.join(root, 'research/paleogeography')).filter(name => /^\d+\.json\.gz$/.test(name) && (fullCoasts || ['0.json.gz','2500.json.gz','20000.json.gz','80000.json.gz'].includes(name))).map(name => ['paleogeography', name]);
const earlierFrames = fs.readdirSync(path.join(root, 'research/paleogeography-older')).filter(name => /^\d+\.json\.gz$/.test(name)).sort((a,b) => parseInt(a)-parseInt(b));
for (const i of fullCoasts ? earlierFrames.map((_,i)=>i) : [0, earlierFrames.length-1]) coastFrames.push(['paleogeography-older', earlierFrames[i]]);
let coastChecks=0;
for (const [directory, name] of coastFrames) {
  const data=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(root, 'research', directory, name))));
  const before=JSON.stringify(data.shelf),sourcePath=coastalPath(data.shelf),node=paleoNode('path',{d:sourcePath},data.shelf);
  assert.equal(node.chronographPolygons,data.shelf,'The production path factory must retain exact geographic topology');
  const shape=context.ChronographGlobe._geometry.geographicShape(node.chronographPolygons);
  assert(shape.coordinates.length<=data.shelf.length,'Do not merge or invent coastal polygons');
  assert.equal(JSON.stringify(data.shelf),before,'Geographic projection must not mutate the scientific catalogue');
  for (const tolerance of coastalTolerances) {
    const candidate=simplifyShape(shape,tolerance);
    for (let i=0;i<shape.coordinates.length;i++) {
      const area=context.d3.geoArea({type:'Polygon',coordinates:candidate.coordinates[i]});
      assert(area<=2*Math.PI, `Coast ${name}/${i} paints the spherical complement at ${tolerance}`);
      for(let camera=0;camera<coastalCameras.length;camera++) {
        const projectedArea=coastalCameras[camera].area({type:'Polygon',coordinates:candidate.coordinates[i]});
        assert(projectedArea<=area*400*400*1.15+50, `Coast ${name}/${i} expands from ${area} sr to ${projectedArea} px at camera ${camera}, tolerance ${tolerance}`);
      }
      coastChecks++;
    }
    if(name==='2500.json.gz')assert.equal(context.d3.geoContains(candidate,[-30,35]),false,'The Atlantic must remain ocean in the frame shown at482CE');
  }
}
assert(coastChecks>0,'Real dated coastal polygons must be checked from their production SVG paths');
const G = require('../world/cartography-geometry.cjs');
let checked = 0;
const performanceShapes = [];
for (const year of [610, 750, 1200, 1500, 1916, 1945, 1991, 2026]) {
  for (const area of core.mapAreasAt(year)) {
    const d = area.polygons.map(r => r.map(point => builtMap.project(point)).map((pixel, i) => (i ? 'L' : 'M') + pixel.join(',')).join('') + 'Z').join('');
    const actual = geometry(readPath(d, builtCoordinates.inverse), true, false);
    if (year === 2026) performanceShapes.push(simplifyShape(actual, .04));
    const expected = { type: 'MultiPolygon', coordinates: G.multi(area.polygons).map(p => p.map(r => {
      const ring = r.slice().reverse();
      if (ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) ring.push(ring[0]);
      return ring;
    })) };
    assert(Math.abs(context.d3.geoArea(actual) - context.d3.geoArea(expected)) < .0001, `Geometry changed: ${year} ${area.entry}`);
    checked++;
  }
}
const projectionCache = createProjectionCache(), cachedCamera = context.d3.geoOrthographic().rotate([-40, -30]).scale(800), cachedPath = context.d3.geoPath(cachedCamera);
let projectionCalls = 0;
const projectCounted = shape => { projectionCalls++; return cachedPath(shape); };
projectionCache.use('same-camera');
const coldStart = performance.now(), coldPaths = performanceShapes.map(shape => projectionCache.get(shape, projectCounted)), coldMs = performance.now() - coldStart;
const firstCalls = projectionCalls, warmStart = performance.now(), warmPaths = performanceShapes.map(shape => projectionCache.get(shape, projectCounted)), warmMs = performance.now() - warmStart;
assert.deepEqual(warmPaths, coldPaths, 'Cached projection output must remain exactly unchanged');
assert.equal(projectionCalls, firstCalls, 'Stable camera/year redraw must not repeat spherical projection work');
projectionCache.use('changed-camera'); cachedCamera.rotate([-41, -30]); performanceShapes.forEach(shape => projectionCache.get(shape, projectCounted));
assert.equal(projectionCalls, firstCalls * 2, 'A changed camera must invalidate all projected paths');
const {shapeInView}=context.ChronographGlobe._geometry;
let culled=0,viewChecks=0;
for(const camera of [[75,42],[0,0],[179,10],[-179,-42],[0,88],[0,-88]])for(const radius of [280,4000]){
 const width=1000,height=600,project=context.d3.geoOrthographic().rotate([-camera[0],-camera[1]]).translate([width/2,height/2]).scale(radius),check=context.d3.geoPath(project);
 for(const shape of [...performanceShapes,{type:'Sphere'}]){
  if(shapeInView(context.d3.geoBounds(shape),camera,width,height,radius,context.d3.geoDistance))continue;
  const [[x0,y0],[x1,y1]]=check.bounds(shape);
  assert(x1<0||x0>width||y1<0||y0>height,`Culling removed visible geometry at ${camera}/${radius}`);culled++;
 }viewChecks++;
}
assert(culled>500,'Regional camera must skip distant geometry');
console.log(`Conservative globe visibility: ${viewChecks} ordinary, dateline and polar views; ${culled} off-screen shapes skipped without removing a visible outline.`);
console.log(`Globe adapter PASS: ${checked} dated territories; ${frontierChecks} frontier zones at five tolerances; ${coastChecks} coastal polygons across ${coastFrames.length} frames; curved routes, inverse projection, spherical winding and holes. Projection reuse: ${performanceShapes.length} actual 2026 shapes, cold ${coldMs.toFixed(1)} ms, warm ${warmMs.toFixed(1)} ms, zero repeated projections.`);

require('./interaction-detail-test.cjs');
