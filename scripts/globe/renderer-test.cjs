'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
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
const { readPath, geometry, simplifyShape, inverse, createMapCoordinates, orientLocalSphericalRing, readTransform, styleGeometry, surfaceRect, copyCustomProperties, labelWidth, screenPatternTransform, rewritePaintReferences, preserveDefinitionPaint } = context.ChronographGlobe._geometry;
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
const G = require('../world/cartography-geometry.cjs');
let checked = 0;
for (const year of [610, 750, 1200, 1500, 1916, 1945, 1991, 2026]) {
  for (const area of core.mapAreasAt(year)) {
    const d = area.polygons.map(r => r.map(point => builtMap.project(point)).map((pixel, i) => (i ? 'L' : 'M') + pixel.join(',')).join('') + 'Z').join('');
    const actual = geometry(readPath(d, builtCoordinates.inverse), true, false);
    const expected = { type: 'MultiPolygon', coordinates: G.multi(area.polygons).map(p => p.map(r => {
      const ring = r.slice().reverse();
      if (ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) ring.push(ring[0]);
      return ring;
    })) };
    assert(Math.abs(context.d3.geoArea(actual) - context.d3.geoArea(expected)) < .0001, `Geometry changed: ${year} ${area.entry}`);
    checked++;
  }
}
console.log(`Globe adapter PASS: ${checked} dated territories; ${frontierChecks} frontier zones at five tolerances; curved routes, inverse projection, spherical winding and holes.`);
