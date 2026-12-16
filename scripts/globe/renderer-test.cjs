'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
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
const { readPath, geometry, simplifyShape, inverse, readTransform, styleGeometry, surfaceRect, copyCustomProperties, labelWidth, screenPatternTransform, rewritePaintReferences, preserveDefinitionPaint } = context.ChronographGlobe._geometry;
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
assert.equal(inverse([720, 720 * 85 / 145])[0], 0);
assert(Math.abs(inverse([720, 720 * 85 / 145])[1]) < 1e-9);
const sample = 'M720 422 L760 422 L760 372 L720 372 Z';
const shape = geometry(readPath(sample), true, false);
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
const atlas = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const world = JSON.parse(atlas.match(/const WORLD_HISTORY=([^\n]+);/)[1]);
const core = require('../world/core.js').createWorldHistory(world);
const G = require('../world/cartography-geometry.cjs');
let checked = 0;
for (const year of [610, 750, 1200, 1500, 1916, 1945, 1991, 2026]) {
  for (const area of core.mapAreasAt(year)) {
    const d = area.polygons.map(r => r.map(([lon, lat], i) => (i ? 'L' : 'M') + ((lon + 180) * 4) + ',' + ((85 - lat) * 720 / 145)).join('') + 'Z').join('');
    const actual = geometry(readPath(d), true, false);
    const expected = { type: 'MultiPolygon', coordinates: G.multi(area.polygons).map(p => p.map(r => {
      const ring = r.slice().reverse();
      if (ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) ring.push(ring[0]);
      return ring;
    })) };
    assert(Math.abs(context.d3.geoArea(actual) - context.d3.geoArea(expected)) < .0001, `Geometry changed: ${year} ${area.entry}`);
    checked++;
  }
}
console.log(`Globe adapter PASS: ${checked} dated territories; curved routes, inverse projection, spherical winding and holes.`);
