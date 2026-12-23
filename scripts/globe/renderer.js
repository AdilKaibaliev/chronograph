/*
 * A projection adapter, not a second historical catalogue.
 * The existing atlas remains the owner of dates, geographic layers, cards and
 * source references. This view reprojects its geographic SVG into an
 * orthographic globe; original nodes remain available for event activation.
 */
(function (global) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const DEG = Math.PI / 180;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const norm = n => ((n + 180) % 360 + 360) % 360 - 180;
  const svgNode = (name, attrs = {}) => {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };
  function createMapCoordinates(spec = {}) {
    const { width = 1440, height = 720, latMax = 85, latMin = -90 } = spec;
    if (![width, height, latMax, latMin].every(Number.isFinite) || width <= 0 || height <= 0 || latMax <= latMin) throw Error('Invalid source map projection');
    const latSpan = latMax - latMin, longitudeRadius = width / (2 * Math.PI);
    return { width, height, latMax, latMin, latSpan, longitudeRadius,
      inverse: p => [p[0] / width * 360 - 180, latMax - p[1] * latSpan / height],
      project: p => [(p[0] + 180) / 360 * width, (latMax - p[1]) * height / latSpan],
      sphere: { x: 0, y: (latMax - 90) * height / latSpan, width, height: 180 * height / latSpan }
    };
  }
  const inverse = createMapCoordinates().inverse;
  const signed = ring => ring.reduce((sum, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0) / 2;
  function contains(ring, p) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i], b = ring[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  function dedupe(points) {
    const result = [];
    for (const p of points) {
      if (!p.every(Number.isFinite)) continue;
      const q = result[result.length - 1];
      if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > .0001) result.push(p);
    }
    return result;
  }
  // Read the long absolute polylines emitted by svgPathFromRing in one pass.
  // Keep the general SVG reader for curves, relative and implicit commands.
  function readPolyline(d, unproject) {
    const parts = [], pair = /\s*(?:([ML])\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)|(Z))\s*/y;
    let current, index = 0;
    while (index < d.length) {
      const m = pair.exec(d);
      if (!m || (m[1] !== 'M' && (!current || current.closed))) return null;
      index = pair.lastIndex;
      if (m[4]) { current.closed = true; continue; }
      if (m[1] === 'M') { current = { points: [], closed: false }; parts.push(current); }
      current.points.push(unproject([Number(m[2]), Number(m[3])]));
    }
    for (const part of parts) part.points = dedupe(part.points);
    return parts.filter(p => p.points.length > 1);
  }
  // Geographic paths produced by the atlas use M/L/Z. Curved routes are
  // sampled in their original map coordinates so their bends are retained.
  function readPath(d, unproject = inverse) {
    if (d?.length >= 512 && !/[^MLZ0-9.\s-]/.test(d)) {
      const direct = readPolyline(d, unproject);
      if (direct) return direct;
    }
    const tokens = (d || '').match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi) || [];
    const parts = []; let i = 0, command = '', point = [0, 0], start = [0, 0], part, control;
    const number = () => Number(tokens[i++]);
    const pair = relative => { const p = [number(), number()]; return relative ? [p[0] + point[0], p[1] + point[1]] : p; };
    const add = p => { if (!part) { part = { points: [point.slice()], closed: false }; parts.push(part); } part.points.push(p); };
    while (i < tokens.length) {
      if (/^[a-z]$/i.test(tokens[i])) command = tokens[i++];
      if (!command) break;
      const relative = command === command.toLowerCase(), kind = command.toUpperCase();
      if (kind === 'Z') { if (part) part.closed = true; point = start.slice(); command = ''; control = null; continue; }
      const count = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 }[kind];
      if (!count || i + count > tokens.length) break;
      if (kind === 'M') { point = pair(relative); start = point.slice(); part = { points: [point], closed: false }; parts.push(part); command = relative ? 'l' : 'L'; control = null; continue; }
      if (kind === 'L') { point = pair(relative); add(point); control = null; }
      else if (kind === 'H') { point = [number() + (relative ? point[0] : 0), point[1]]; add(point); control = null; }
      else if (kind === 'V') { point = [point[0], number() + (relative ? point[1] : 0)]; add(point); control = null; }
      else if (kind === 'C' || kind === 'S') {
        const a = point.slice(), b = kind === 'C' ? pair(relative) : control ? [2 * point[0] - control[0], 2 * point[1] - control[1]] : point.slice();
        const c = pair(relative), end = pair(relative);
        const steps = clamp(Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(end[0] - c[0], end[1] - c[1])) / 5), 6, 96);
        for (let j = 1; j <= steps; j++) { const t = j / steps, s = 1 - t; add([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * end[0], s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * end[1]]); }
        point = end; control = c;
      } else if (kind === 'Q' || kind === 'T') {
        const a = point.slice(), b = kind === 'Q' ? pair(relative) : control ? [2 * point[0] - control[0], 2 * point[1] - control[1]] : point.slice(), end = pair(relative);
        const steps = clamp(Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(end[0] - b[0], end[1] - b[1])) / 5), 6, 96);
        for (let j = 1; j <= steps; j++) { const t = j / steps, s = 1 - t; add([s * s * a[0] + 2 * s * t * b[0] + t * t * end[0], s * s * a[1] + 2 * s * t * b[1] + t * t * end[1]]); }
        point = end; control = b;
      } else if (kind === 'A') {
        // Elliptical arcs are icon-local in the atlas. Geographic arcs, if
        // introduced later, remain a path to the documented endpoint.
        i += 5; point = pair(relative); add(point); control = null;
      }
    }
    return parts.map(p => ({ points: dedupe(p.points.map(unproject)), closed: p.closed })).filter(p => p.points.length > 1);
  }
  function orientLocalSphericalRing(ring, hole) {
    if (!global.d3?.geoArea || !ring.length) return ring;
    let west = Infinity, east = -Infinity, south = Infinity, north = -Infinity;
    for (const [lon, lat] of ring) {
      if (!Number.isFinite(lon) || !Number.isFinite(lat) || lon < -180 || lon > 180 || lat < -90 || lat > 90) return ring;
      west = Math.min(west, lon); east = Math.max(east, lon); south = Math.min(south, lat); north = Math.max(north, lat);
    }
    // Leave global masks, polar caps and antimeridian-spanning outlines alone.
    // Almost-collinear local fringes may reverse orientation on the sphere
    // even when their signed planar area looks correct after SVG rounding.
    if (east - west >= 180 || north - south >= 180) return ring;
    const area = global.d3.geoArea({ type: 'Polygon', coordinates: [ring] });
    return (hole ? area < 2 * Math.PI : area > 2 * Math.PI) ? ring.slice().reverse() : ring;
  }
  function geometry(parts, filled, evenOdd) {
    if (!filled || !parts.every(p => p.closed)) return { type: 'MultiLineString', coordinates: parts.map(p => p.closed ? [...p.points, p.points[0]] : p.points) };
    const rings = parts.filter(p => p.points.length > 2).map(p => {
      const bounds = [Infinity, Infinity, -Infinity, -Infinity];
      for (const c of p.points) { bounds[0] = Math.min(bounds[0], c[0]); bounds[1] = Math.min(bounds[1], c[1]); bounds[2] = Math.max(bounds[2], c[0]); bounds[3] = Math.max(bounds[3], c[1]); }
      return { ring: p.points, area: signed(p.points), bounds, parent: null, polygon: null };
    }).filter(p => Math.abs(p.area) > .000001).sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
    const polygons = [];
    for (let i = 0; i < rings.length; i++) {
      const item = rings[i];
      for (let j = i - 1; j >= 0; j--) {
        const b = rings[j].bounds, p = item.ring[0];
        if (p[0] < b[0] || p[0] > b[2] || p[1] < b[1] || p[1] > b[3]) continue;
        if (contains(rings[j].ring, p)) { item.parent = rings[j]; break; }
      }
      const hole = item.parent && (evenOdd ? !!item.parent.polygon : item.area * item.parent.area < 0) && !!item.parent.polygon;
      let ring = item.ring.slice();
      if (hole ? signed(ring) < 0 : signed(ring) > 0) ring.reverse();
      ring.push(ring[0]);
      ring = orientLocalSphericalRing(ring, hole);
      if (hole) item.parent.polygon.push(ring);
      else { item.polygon = [ring]; polygons.push(item.polygon); }
    }
    return { type: 'MultiPolygon', coordinates: polygons };
  }
  function geographicShape(polygons, filled = true) {
    // Scientific geometry already has explicit polygon/hole membership.
    // Preserve that structure and its coordinates instead of reconstructing
    // topology from a rounded flat SVG, especially near the poles.
    const coordinates = [];
    for (const polygon of polygons) {
      const rings = []; let valid = true;
      for (let index = 0; index < polygon.length; index++) {
        const points = polygon[index], ring = [];
        // These world-clipped model outlines contain long parallels and
        // pole/seam edges. Preserve their lon/lat path instead of replacing
        // a 360-degree edge with a zero-length great-circle segment.
        for (let i = 0; i < points.length; i++) {
          const a = points[i], b = points[(i + 1) % points.length];
          const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let step = 0; step < steps; step++) ring.push([a[0] + (b[0] - a[0]) * step / steps, a[1] + (b[1] - a[1]) * step / steps]);
        }
        if (ring.length && (ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1])) ring.push(ring[0]);
        if (filled) {
          const area = global.d3.geoArea({ type: 'Polygon', coordinates: [ring] });
          if (Math.min(area, 4 * Math.PI - area) < 1e-14) { if (!index) { valid = false; break; } continue; }
          if (index ? area < 2 * Math.PI : area > 2 * Math.PI) ring.reverse();
        }
        rings.push(ring);
      }
      if (valid && rings.length) coordinates.push(rings);
    }
    return filled ? { type: 'MultiPolygon', coordinates } : { type: 'MultiLineString', coordinates: coordinates.flat() };
  }
  function inverseClipShape(parts) {
    const outer=parts[0];
    if(!outer?.closed || outer.points.length!==4) return null;
    const xs=outer.points.map(p=>p[0]),ys=outer.points.map(p=>p[1]);
    // Frontier subtraction uses an oversized flat rectangle. Its corners
    // unproject beyond +/-90 degrees and cannot be projected as a polygon.
    if(new Set(xs).size!==2 || new Set(ys).size!==2 || Math.min(...xs)>-180 || Math.max(...xs)<180 || Math.min(...ys)>-90 || Math.max(...ys)<90) return null;
    return {type:'GeometryCollection',geometries:[{type:'Sphere'},geometry(parts.slice(1),true,true)]};
  }
  // Only the rendered outline is simplified, below approximately one pixel at
  // its current zoom. The source geometry and all date/ownership data stay
  // untouched. Detailed coordinates return as the reader zooms in.
  function simplifyLine(line, tolerance, ring) {
    if (line.length < 8 || !tolerance) return line;
    const points = ring && (line[0][0] !== line.at(-1)[0] || line[0][1] !== line.at(-1)[1]) ? [...line, line[0]] : line;
    const keep = new Uint8Array(points.length), stack = [[0, points.length - 1]], limit = tolerance * tolerance;
    keep[0] = keep[points.length - 1] = 1;
    while (stack.length) {
      const [first, last] = stack.pop(), a = points[first], b = points[last], dx = b[0] - a[0], dy = b[1] - a[1], length = dx * dx + dy * dy;
      let farthest = -1, distance = limit;
      for (let i = first + 1; i < last; i++) {
        const p = points[i], t = length ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length, 0, 1) : 0;
        const d = (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2;
        if (d > distance) { distance = d; farthest = i; }
      }
      if (farthest >= 0) { keep[farthest] = 1; stack.push([first, farthest], [farthest, last]); }
    }
    const result = points.filter((_, i) => keep[i]);
    return result.length >= (ring ? 4 : 2) ? result : line;
  }
  function simplifyShape(shape, tolerance) {
    if (shape.type === 'MultiPolygon') return { type: shape.type, coordinates: shape.coordinates.map(p => {
      const candidate = p.map((r, i) => { const simplified = simplifyLine(r, tolerance, true); return simplified === r ? r : orientLocalSphericalRing(simplified, i > 0); });
      // A narrow coast can have a hole almost as large as its outer ring.
      // Simplifying those rings independently can make the hole larger and
      // invert the polygon into its spherical complement. Keep the exact
      // source outline whenever this happens; legitimate global masks remain.
      if (p.length > 1 && global.d3?.geoArea &&
          global.d3.geoArea({ type: 'Polygon', coordinates: candidate }) > 2 * Math.PI &&
          global.d3.geoArea({ type: 'Polygon', coordinates: p }) <= 2 * Math.PI) return p;
      return candidate;
    }) };
    if (shape.type === 'MultiLineString') return { type: shape.type, coordinates: shape.coordinates.map(r => simplifyLine(r, tolerance, false)) };
    if (shape.type === 'LineString') return { type: shape.type, coordinates: simplifyLine(shape.coordinates, tolerance, false) };
    return shape;
  }
  function geometryTolerance(radius, original) {
    // Shelf strips are already reduced by the scientific dataset. A further
    // independent ring simplification can join their opposite shores, even
    // when signed area still looks valid. Retain them at every globe zoom.
    if (original?.classList?.contains('paleo-shelf')) return 0;
    return radius < 450 ? .12 : radius < 1000 ? .04 : radius < 2200 ? .015 : .004;
  }
  function readTransform(list) {
    if (!list?.numberOfItems) return null;
    let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    for (let i = 0; i < list.numberOfItems; i++) {
      const n = list.getItem(i).matrix;
      m = { a: m.a * n.a + m.c * n.b, b: m.b * n.a + m.d * n.b, c: m.a * n.c + m.c * n.d, d: m.b * n.c + m.d * n.d, e: m.a * n.e + m.c * n.f + m.e, f: m.b * n.e + m.d * n.f + m.f };
    }
    return m;
  }
  function styleGeometry(node, shape) {
    // A <line> ignores fill, but its projected <path> does not. The default
    // black fill would close a curved grid line and paint a dark globe wedge.
    if (shape?.type === 'LineString' || shape?.type === 'MultiLineString') {
      node.style.setProperty('fill', 'none', 'important');
      node.setAttribute('fill', 'none');
    }
  }
  function surfaceRect(sourceRect, hostRect, clientLeft = 0, clientTop = 0) {
    // The source occupies the right/lower comparison pane when a classroom
    // iframe is open. Follow its actual box rather than covering both panes.
    return { left: sourceRect.left - hostRect.left - clientLeft, top: sourceRect.top - hostRect.top - clientTop, width: sourceRect.width, height: sourceRect.height };
  }
  function copyCustomProperties(from, to) {
    // Classes with !important rules still consume these variables after the
    // SVG is cloned, especially effective-control opacity and route colours.
    for (let i = 0; i < from.length; i++) {
      const property = from.item(i);
      if (property.startsWith('--')) to.setProperty(property, from.getPropertyValue(property), from.getPropertyPriority(property));
    }
  }
  function labelWidth(node, font) {
    if (Number.isFinite(node.__globeMeasuredWidth)) return node.__globeMeasuredWidth;
    let measured = 0;
    try { measured = node.getComputedTextLength?.() || 0; } catch {}
    const width = Number.isFinite(measured) && measured > 0 ? measured : node.textContent.length * font * .67;
    node.__globeMeasuredWidth = width;
    return width;
  }
  function labelFitsGlobe(box, width, height, radius, padding = 3) {
    if (!box.every(Number.isFinite) || box[0] < padding || box[1] < padding || box[2] > width - padding || box[3] > height - padding) return false;
    const cx = width / 2, cy = height / 2, limit = Math.max(0, radius - padding) ** 2;
    return [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]].every(([x, y]) => (x - cx) ** 2 + (y - cy) ** 2 <= limit);
  }
  function globeLabelPriority(node, anchored, interactive) {
    if (node.closest('.selected')) return 5;
    if (interactive && !node.closest('[data-world-place]')) return 4;
    if (node.dataset.kind === 'polity' || node.closest('#globe-empireLabelLayer')) return 3;
    if (node.dataset.kind === 'influence' || anchored) return 2;
    return 1;
  }
  function screenPatternTransform(id, width, transform = '', sourceScale = 1) {
    const steps = { worldRegionHatch: 7, worldOccupationHatch: 9, kyrgyzTerritoryHatch: 7 };
    let compensation;
    if (Object.hasOwn(steps, id)) compensation = width > 0 ? steps[id] / width : sourceScale;
    else if (id === 'frontierReviewDots') {
      const scale = transform.match(/scale\(\s*([-+\d.eE]+)/);
      compensation = scale && Number(scale[1]) > 0 ? 1 / Number(scale[1]) : sourceScale;
    } else return null;
    if (!Number.isFinite(compensation) || compensation <= 0) return null;
    return `scale(${compensation})${transform ? ' ' + transform : ''}`;
  }
  function rewritePaintReferences(value, baseHref) {
    return value.replace(/url\(\s*(["']?)([^)'"\s]+)\1\s*\)/g, (match, quote, href) => {
      if (href.startsWith('#')) return `url(#globe-${href.slice(1)})`;
      try {
        const ref = new URL(href, baseHref), base = new URL(baseHref);
        if (ref.hash && ref.origin === base.origin && ref.pathname === base.pathname && ref.search === base.search) return `url(#globe-${ref.hash.slice(1)})`;
      } catch {}
      return match;
    });
  }
  function preserveDefinitionPaint(original, clone) {
    // Generic <defs> templates inherit paint from each <use>. Freezing their
    // computed default black would override the actual sovereign colour.
    // Classed definitions retain computed CSS; explicit mask white/black and
    // other original presentation attributes/styles always remain intact.
    if ((original.getAttribute('class') || '').trim()) return;
    for (const property of ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'paint-order', 'opacity']) {
      if (!original.hasAttribute(property) && !original.style.getPropertyValue(property)) clone.style.removeProperty(property);
    }
  }
  function createBoundedCache(maxEntries = 2048, maxWeight = 8000000) {
    const entries = new Map(); let weight = 0;
    return {
      get(key) { const row = entries.get(key); if (!row) return; entries.delete(key); entries.set(key, row); return row.value; },
      set(key, value, cost = 1) {
        const old = entries.get(key); if (old) { weight -= old.cost; entries.delete(key); }
        if (cost > maxWeight) return value;
        entries.set(key, { value, cost }); weight += cost;
        while (entries.size > maxEntries || weight > maxWeight) { const first = entries.keys().next().value; weight -= entries.get(first).cost; entries.delete(first); }
        return value;
      },
      get size() { return entries.size; }, get weight() { return weight; }
    };
  }
  function createProjectionCache() {
    let key = '', rows = new WeakMap();
    return {
      use(nextKey) { if (key !== nextKey) { key = nextKey; rows = new WeakMap(); } },
      get(shape, project) { let value = rows.get(shape); if (value === undefined) { value = project(shape) || ''; rows.set(shape, value); } return value; }
    };
  }
  function changedMutations(mutations) {
    // Flat-map collision checks temporarily hide and restore labels in the
    // same task. Compare the first style with the final value in this batch.
    const styles = new Set();
    return mutations.filter(m => {
      if (m.type !== 'attributes') return true;
      if (m.attributeName === 'style') {
        if (styles.has(m.target)) return false;
        styles.add(m.target);
      }
      return m.oldValue !== m.target.getAttribute(m.attributeName);
    });
  }
  function patchProjectedChildren(parent, children, retained) {
    const desired = Array.from(children, child => retained.get(child) || child);
    const keep = new Set(desired);
    for (const child of Array.from(parent.childNodes)) if (!keep.has(child)) parent.removeChild(child);
    let cursor = parent.firstChild;
    for (const node of desired) {
      if (cursor === node) cursor = cursor.nextSibling;
      else parent.insertBefore(node, cursor);
    }
  }
  // Only structural SVG wrappers are reconciled. A changed fill, mask,
  // transform, language, or interaction target still gets its new clone.
  function commitProjectedLayers(containers, slots, mounted, root, children) {
    const retained = new Map(slots.map(({slot,node}) => [slot,node]));
    for (const {original,entry} of containers) {
      const fresh = entry.node, old = mounted.get(original);
      if (old && old.localName === fresh.localName && old.attributes.length === fresh.attributes.length &&
          Array.from(fresh.attributes).every(attr => old.getAttributeNS(attr.namespaceURI, attr.localName) === attr.value)) {
        patchProjectedChildren(old, fresh.childNodes, retained);
        retained.set(fresh, old);
        entry.node = old;
      } else mounted.set(original, fresh);
    }
    // Slots in already reconciled wrappers have been consumed. Resolve the
    // rest inside new branches, then commit the top-level defs and viewport.
    const top = new Set(children);
    for (const [slot, node] of retained) {
      if (slot.parentNode && !top.has(slot) && !retained.has(slot.parentNode)) slot.replaceWith(node);
    }
    patchProjectedChildren(root, children, retained);
  }
  function createSubtreeCache() {
    let entries = new WeakMap(), context = '';
    function branch(node) {
      entries.delete(node);
      for (const child of node.children || []) branch(child);
    }
    return {
      use(key) { if (key !== context) { context = key; entries = new WeakMap(); } },
      get(node, key) { const entry = entries.get(node); return entry?.key === key ? entry : null; },
      set(node, entry) { entries.set(node, entry); },
      invalidate(mutations, root, viewport) {
        for (const mutation of mutations) {
          if (mutation.type === 'attributes' && mutation.target === viewport && mutation.attributeName === 'transform') continue;
          // Attribute changes can alter inherited paint or ancestor selectors.
          // A child replacement leaves its unchanged siblings reusable.
          if (mutation.type === 'attributes') branch(mutation.target);
          if (mutation.type === 'childList') for (const node of mutation.addedNodes || []) branch(node);
          for (let node = mutation.target; node; node = node.parentNode) {
            entries.delete(node); if (node === root) break;
          }
        }
      }
    };
  }
  function sameGeographicRecords(before, after) {
    const geographic = records => records.filter(r => ['path', 'line', 'use'].includes(r.kind));
    const a = geographic(before), b = geographic(after);
    return a.length === b.length && a.every((record, i) => record === b[i]);
  }
  function maskSurfaceBounds(box, sphere) {
    if (!box?.flat().every(Number.isFinite)) return null;
    const x = Math.max(sphere.x,box[0][0]-2),y = Math.max(sphere.y,box[0][1]-2),right = Math.min(sphere.x+sphere.width,box[1][0]+2),bottom = Math.min(sphere.y+sphere.height,box[1][1]+2);
    return right > x && bottom > y ? { x, y, width: right-x, height: bottom-y } : null;
  }
  async function prepareMotionBitmap(image, isCurrent, createBitmap = global.createImageBitmap) {
    if (typeof createBitmap !== 'function') throw Error('Async motion bitmap unavailable');
    const bitmap = await createBitmap(image, { imageOrientation: 'flipY', premultiplyAlpha: 'none' });
    if (!isCurrent()) { bitmap.close(); return null; }
    return bitmap;
  }
  function shapeInView(bounds, camera, width, height, radius, distance) {
    const [[west, south], [east, north]] = bounds;
    if (![west, south, east, north, radius].every(Number.isFinite) || radius <= 0) return true;
    // A conservative spherical cap encloses the full geographic bounding box,
    // including antimeridian crossings and geodesic extrema reported by D3.
    const span = east >= west ? east - west : east - west + 360;
    const center = [norm(west + span / 2), (south + north) / 2];
    const extent = (span + north - south) * DEG / 2;
    const visibleCap = Math.asin(Math.min(1, Math.hypot(width, height) / (2 * radius)));
    return distance(camera, center) <= visibleCap + extent + .015;
  }
  function usesGlobeLabelLayout(original) {
    // These labels are hidden by the flat camera's collision and viewport
    // tests. Their globe visibility must instead follow the globe camera.
    // A semantic grouping suppression is retained, as is a hidden parent layer.
    if (original.dataset.groupHidden === 'true') return false;
    return original.classList.contains('world-territory-label') || original.classList.contains('world-marker') ||
      original.localName === 'text' && !!original.closest?.('.world-marker,.place-dot');
  }
  function setMotionVisibility(record, motion) {
    if (!['path', 'line', 'use'].includes(record.kind)) return false;
    const node = record.node;
    if (motion) {
      if (!record.definition) {
        // A <use> shadow tree can contain an explicit visibility:visible on
        // its referenced path. Hiding only the instance's inherited visibility
        // then leaves old-camera geometry visible over the moving raster.
        const property = record.kind === 'use' ? 'display' : 'visibility';
        if (!record.motionHidden) { record.motionProperty = property; record.savedMotionStyle = node.style[property]; record.savedMotionPriority = node.style.getPropertyPriority(property); }
        record.motionHidden = true; node.style.setProperty(property, property === 'display' ? 'none' : 'hidden', 'important');
      }
      return true;
    }
    if (record.motionHidden) { node.style.setProperty(record.motionProperty, record.savedMotionStyle || '', record.savedMotionPriority || ''); record.motionHidden = false; }
    return false;
  }
  // Retain the unattenuated opacities. A newly loaded night texture can
  // change the contrast without re-cloning the map or reading live CSS.
  function lightPaint(clone, night) {
    const alpha = night ? .31 : 1;
    if (clone.__dayOpacity !== undefined) clone.style.setProperty('opacity', String(alpha * clone.__dayOpacity), 'important');
    if (clone.__dayFill !== undefined) clone.style.setProperty('fill-opacity', String(alpha * clone.__dayFill), 'important');
    if (clone.__litBorder) clone.style.strokeOpacity = night ? '.69' : '.9';
  }
  function styleTerritoryPaint(original, clone, cs, night = false) {
    if (!['path', 'use'].includes(original.localName)) return;
    const territory = original.closest('.world-territory');
    const empire = original.classList.contains('empire-path');
    const ancient = original.hasAttribute('data-ancient-territory');
    // The flat map uses the ochre of the land fill as its campaign outline.
    // Over satellite terrain keep the dashes legible without raising the fill.
    if (original.dataset?.dependencyKind === 'campaign' && original.classList.contains('empire-dependency')) {
      if (cs.stroke && cs.stroke !== 'none' && parseFloat(cs.strokeOpacity) > 0) {
        clone.style.stroke = '#ffdb92';
        clone.style.strokeWidth = '1.35px';
        clone.style.strokeDasharray = '5 3';
      }
      return;
    }
    const composite = original.classList.contains('world-province-remainder') || original.hasAttribute('data-fill-owner');
    if (composite) {
      // These disjoint province/dependency fills use group opacity instead of
      // fill-opacity. Apply the same curve so one state keeps a uniform colour;
      // source allegiance opacity remains lower than direct control.
      const alpha = parseFloat(cs.opacity);
      if (Number.isFinite(alpha)) clone.__dayOpacity = 1 - (1 - clamp(alpha, 0, 1)) ** 2;
      lightPaint(clone, night);
      return;
    }
    if (!territory && !empire && !ancient) return;
    const political = ancient || empire && !['fuzzy', 'locality'].includes(original.dataset.empireType) ||
      territory && (territory.classList.contains('polity') || territory.classList.contains('effective-fill'));
    const opacity = parseFloat(cs.fillOpacity);
    // Preserve zero opacity, patterned occupations and settlement/influence
    // semantics. Only existing solid political paint gains contrast.
    if (political && cs.fill && cs.fill !== 'none' && !cs.fill.includes('url(') && Number.isFinite(opacity)) {
      clone.__dayFill = 1 - (1 - clamp(opacity, 0, 1)) ** 2;
    }
    if (cs.stroke && cs.stroke !== 'none' && parseFloat(cs.strokeOpacity) > 0) {
      clone.style.stroke = political ? '#eee0ba' : '#c6c9bd';
      if (political) clone.__litBorder = true;
      else clone.style.strokeOpacity = cs.strokeOpacity;
      clone.style.strokeWidth = political ? '1.05px' : '.8px';
    }
    lightPaint(clone, night);
  }
  function configureGeographicSnapshot(snapshot, coordinates, textureWidth) {
    const sphere = coordinates.sphere;
    snapshot.setAttribute('xmlns', NS);
    snapshot.setAttribute('width', textureWidth); snapshot.setAttribute('height', textureWidth / 2);
    snapshot.setAttribute('viewBox', `${sphere.x} ${sphere.y} ${sphere.width} ${sphere.height}`);
    // Source latitude units span 175 degrees, but the texture covers 180.
    // SVG's default "meet" adds margins and shifts every longitude on motion.
    snapshot.setAttribute('preserveAspectRatio', 'none');
    snapshot.removeAttribute('class'); snapshot.removeAttribute('style');
  }
  function useMotionTexture(ready, moving) {
    // Camera motion reuses the aligned texture at every zoom. Re-projecting
    // the world's clipping masks per pointer event can stall regional views.
    // Sharp, independently clickable vectors return on the first resting frame.
    return !!(ready && moving);
  }
  function restoreSnapshotVisibility(node, record) {
    // A timer may start before the pointer-up animation frame has restored
    // vector paint. Never freeze that temporary hidden state into the cache.
    if (record.motionHidden) node.style.setProperty(record.motionProperty, record.savedMotionStyle || '', record.savedMotionPriority || '');
  }
  const STYLE_PROPERTIES = ['display', 'visibility', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'paint-order', 'pointer-events'];
  function actionOwner(node, root) {
    for (; node && node !== root; node = node.parentElement) {
      if (node.matches?.('[role="button"],[data-empire]:not(text),[data-ancient-territory],.mongol-dependencies') || node.onclick || node.onkeydown) return node;
    }
    return null;
  }
  function isolateSource(source) {
    // SVGElement does not implement HTMLElement.inert. Keep the source SVG
    // available for geometry/style reads inside an inert, layout-neutral HTML
    // parent so Tab cannot enter its otherwise invisible controls.
    const guard = document.createElement('div');
    guard.className = 'atlas-globe-source'; guard.style.display = 'contents';
    source.before(guard); guard.append(source);
    return {
      set(active, globeActive = active) {
        guard.inert = active;
        // Existing flat-map layout hooks inspect the SVG's immediate parent.
        guard.classList.toggle('globe-active', globeActive);
      },
      restore() { if (source.parentNode === guard) guard.replaceWith(source); else guard.remove(); }
    };
  }
  function updateSpatialFocus(visibility, root) {
    const focused = document.activeElement;
    for (const [node, shown] of visibility) {
      if (!Object.hasOwn(node, '__globeOriginalAriaHidden')) node.__globeOriginalAriaHidden = node.getAttribute('aria-hidden');
      const enabled = shown && node.__globeOriginalAriaHidden !== 'true', tabindex = enabled ? '0' : '-1';
      if (node.getAttribute('tabindex') !== tabindex) node.setAttribute('tabindex', tabindex);
      const hidden = enabled ? node.__globeOriginalAriaHidden : 'true';
      if (hidden === null) { if (node.hasAttribute('aria-hidden')) node.removeAttribute('aria-hidden'); }
      else if (node.getAttribute('aria-hidden') !== hidden) node.setAttribute('aria-hidden', hidden);
      if (!enabled && node.contains(focused)) root.focus({ preventScroll: true });
    }
  }
  // These are observation vintages, never an extrapolation into older eras.
  function lightSurvey(year, future) {
    return future || !Number.isInteger(year) || year < 2012 ? 0 : year < 2016 ? 2012 : 2016;
  }
  function mount(options = {}) {
    const source = options.source || document.getElementById('worldMap'), viewport = options.viewport || document.getElementById('viewport');
    if (!source || !viewport || !global.d3?.geoOrthographic) return null;
    const host = source.parentElement, d3 = global.d3;
    // The production builder extends the source latitude range for Antarctica.
    // Always consume the final runtime constants passed by the integration.
    const coordinates = createMapCoordinates(options.sourceProjection), inverse = coordinates.inverse;
    const stage = document.createElement('div'); stage.id = 'atlasGlobeStage'; stage.className = 'globe-surface'; stage.dataset.localeOwned = 'true';
    Object.assign(stage.style, { position: 'absolute', inset: '0', overflow: 'hidden', zIndex: '1', background: '#051019', touchAction: 'none' });
    let canvas = document.createElement('canvas'); canvas.id = 'atlasGlobeCanvas'; canvas.setAttribute('aria-hidden', 'true');
    const overlay = svgNode('svg', { id: 'atlasGlobeMap', role: 'group', tabindex: '0', 'aria-label': 'Historical globe' });
    for (const node of [canvas, overlay]) Object.assign(node.style, { position: 'absolute', width: '100%', height: '100%', inset: '0' });
    overlay.style.touchAction = 'none'; overlay.style.cursor = 'grab';
    stage.append(canvas, overlay); source.after(stage);
    const sourceIsolation = isolateSource(source);
    const hint = document.createElement('div'); hint.id = 'atlasGlobeHint'; hint.hidden = true; hint.setAttribute('role', 'tooltip');
    Object.assign(hint.style, { position: 'absolute', pointerEvents: 'none', zIndex: '16', maxWidth: '260px', padding: '9px 12px', border: '1px solid #bca574', borderRadius: '8px', background: '#112029f2', color: '#fff1d1', font: '13px/1.4 system-ui', boxShadow: '0 3px 15px #0006' }); stage.append(hint);
    const switcher = document.createElement('button'); switcher.id = 'atlasProjectionToggle'; switcher.className = 'btn globe-projection-toggle'; switcher.type = 'button'; switcher.dataset.localeOwned = 'true';
    Object.assign(switcher.style, { position: 'absolute', right: '14px', bottom: '14px', zIndex: '14' }); host.append(switcher);
    const state = { lon: 40, lat: 30, zoom: 1, mode: 'globe', ready: false };
    // Keep D3's epsilon beyond 90 degrees: exact-horizon vertices otherwise
    // produce a spurious complete circle for some polar coastal polygons.
    const projection = d3.geoOrthographic().precision(.45), path = d3.geoPath(projection);
    const textureProjection = d3.geoProjection((lambda, phi) => [lambda, phi * coordinates.height * 360 / (coordinates.latSpan * coordinates.width)]).scale(coordinates.longitudeRadius).translate([coordinates.width / 2, coordinates.latMax * coordinates.height / coordinates.latSpan]).precision(.12);
    const texturePath = d3.geoPath(textureProjection);
    const parsed = new WeakMap(), geographicShapes = new WeakMap(), mapped = new WeakMap(), simplified = new WeakMap(), canonicalShapes = createBoundedCache(), projectedPaths = createProjectionCache(), texturePaths = new WeakMap(), sphereShape = { type: 'Sphere' }, subtreeCache = createSubtreeCache();
    let reusedSubtrees = [], stagedContainers = [];
    const mountedContainers = new WeakMap();
    const horizonDefs = svgNode('defs'), horizon = svgNode('clipPath', { id: 'atlasGlobeHorizon' }), horizonCircle = svgNode('circle');
    horizon.append(horizonCircle); horizonDefs.append(horizon);
    let lastProjection = '';
    let records = [], frame = 0, rebuilding = false, lastCamera = '', width = 0, height = 0, radius = 1, screenScale = 1, pointer = null, suppressClick = false, ownCamera = false, destroyed = false, surfaceKey = '', resizeCameraPending = false;
    let gl, program, texture, geographicTexture, detailTexture, terrain, local, buffer, uniforms, contextLost = false, hovered = null, hoverPaint = null, rasterReady = false, rasterVersion = 0, rasterTimer = 0, rasterTask = 0, rasterUrl = '', wheeling = false, totals = { rebuilds: 0, draws: 0, drawMs: 0 };
    let buildMetrics = { clones: 0, hidden: 0, parsed: 0, cacheHits: 0 }, projectionDirty = true;
    let geographicTextureWidth = 2048, rasterDecoding = false;
    const geographicBounds = new WeakMap();
    const oldOpacity = source.style.opacity, oldPointerEvents = source.style.pointerEvents, oldAriaHidden = source.getAttribute('aria-hidden');
    const language = () => options.language?.() || document.documentElement.lang || 'en';
    const lightButton = document.createElement('button');
    lightButton.id = 'atlasCityLights'; lightButton.className = 'btn';
    lightButton.type = 'button'; lightButton.hidden = true; lightButton.dataset.localeOwned = 'true';
    host.append(lightButton);
    const surveys = {2012:'assets/globe/lights-2012.jpg',2016:'assets/globe/lights-2016.jpg'};
    const lightNames = {en:['Lights','Night lights','Retry'],ru:['Огни','Ночные огни','Повторить'],ky:['Жарыктар','Түнкү жарыктар','Кайталоо']};
    let nightTexture, lightImage, survey = 0, uploaded = 0, failed = 0, enabled = true, lightKey = '', nightPaint = false;
    function syncLights() {
      const next = state.mode === 'globe' && !contextLost ? lightSurvey(options.getYear?.(),document.body.classList.contains('future-mode')) : 0;
      const lang = language(), key = [next,lang,enabled,failed,uploaded].join('/');
      if (lightKey === key) return;
      lightKey = key;
      if (next !== survey || !enabled) {
        if (lightImage) { lightImage.onload = lightImage.onerror = null; lightImage = null; }
        survey = next;
      }
      const on = !!survey && enabled && uploaded === survey;
        // Refresh both vector and motion paint together, only when crossing
        // the day/night threshold. A new year alone needs no extra rebuild.
        if (nightPaint !== on) {
          nightPaint = on;
          if (state.mode === 'globe') { rebuilding = true; requestDraw(); }
        }
      stage.dataset.nightLights = on ? String(survey) : 'off';
      lightButton.hidden = !survey;
      if (!survey) return;
      const labels = lightNames[lang] || lightNames.en;
      const label = labels[1] + ' · NASA Black Marble ' + survey;
      lightButton.title = label;
      lightButton.setAttribute('aria-label', (failed === survey ? labels[2]+' · ' : '') + label);
      lightButton.setAttribute('aria-pressed',String(on));
      lightButton.textContent = (failed === survey ? labels[2] : labels[0]) + ' · ' + survey;
      if (!enabled || on || failed === survey || lightImage) return;
      const image = lightImage = new Image();
      image.decoding = 'async'; image.fetchPriority = 'low';
      image.onerror = () => {
        if (destroyed || image !== lightImage) return;
        failed = next; lightImage = null; syncLights();
      };
      image.onload = () => {
        if (destroyed || contextLost || image !== lightImage || next !== survey) return;
        try {
          let pixels = image;
          const edge = gl.getParameter(gl.MAX_TEXTURE_SIZE);
          if (image.naturalWidth > edge) {
            pixels = document.createElement('canvas'); pixels.width = edge; pixels.height = edge / 2;
            pixels.getContext('2d').drawImage(image,0,0,pixels.width,pixels.height);
          }
          gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, nightTexture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,pixels);
          uploaded = next; failed = 0; lightImage = null;
        } catch { image.onerror(); return; } finally { gl.activeTexture(gl.TEXTURE0); }
        syncLights(); requestDraw(true);
      };
      image.src = surveys[next];
    }
    lightButton.onclick = () => {
      if (failed === survey) failed = 0;
      else enabled = !enabled;
      syncLights(); requestDraw(true);
    };
    const labels = { ru: ['Плоская карта', 'Глобус', 'Вращаемый исторический глобус'], en: ['Flat map', 'Globe', 'Rotatable historical globe'], ky: ['Жалпак карта', 'Глобус', 'Айлануучу тарыхый глобус'] };
    const text = () => labels[language()] || labels.en;
    const getCamera = () => options.getCamera?.() || { scale: 1.7, tx: -946, ty: -244 };
    function cameraKey(c) { return [c.scale, c.tx, c.ty].join('|'); }
    // The surface extends beneath the controls. Keep the orthographic camera
    // and the WebGL texture on the same centre even when the drawer resizes.
    let insetX = 0, insetY = 0;
    function measureInsets() {
      const style = getComputedStyle(source);
      insetX = parseFloat(style.getPropertyValue('scroll-margin-left')) || 0;
      insetY = parseFloat(style.getPropertyValue('scroll-margin-top')) || 0;
    }
    function baseRadius() { return Math.max(36,Math.min(width/2-insetX,height/2-insetY)-Math.min(width<600?12:20,height*.045)); }
    function readCamera(force = false) {
      // A year can change during a gesture. Let the gesture finish and write
      // its camera before following automatic event focus again.
      if (ownCamera || pointer || wheeling) return;
      const c = getCamera(), key = cameraKey(c); if (!force && key === lastCamera) return;
      clearHover();
      lastCamera = key;
      const center = inverse([(coordinates.width / 2 - c.tx) / c.scale, (coordinates.height / 2 - c.ty) / c.scale]);
      state.lon = norm(center[0]); state.lat = clamp(center[1], -88, 88);
      if (baseRadius() > 0) state.zoom = clamp(c.scale * screenScale * coordinates.longitudeRadius / baseRadius(), 1, 8000000/baseRadius());
    }
    function writeCamera() {
      if (!options.setCamera || !width) return;
      const scale = Math.min(2048,radius / (coordinates.longitudeRadius * screenScale)), [x, y] = coordinates.project([state.lon, state.lat]);
      const c = { scale, tx: coordinates.width / 2 - x * scale, ty: coordinates.height / 2 - y * scale };
      lastCamera = cameraKey(c); ownCamera = true;
      try { options.setCamera(c); } finally { ownCamera = false; }
    }
    function setMode(mode) {
      clearHover();
      const sourceHadFocus = source.contains(document.activeElement);
      state.mode = mode === 'flat' ? 'flat' : 'globe';
      if (state.mode === 'globe' && (!gl || contextLost)) state.mode = 'flat';
      stage.hidden = state.mode !== 'globe';
      source.style.opacity = state.mode === 'globe' ? '0' : oldOpacity;
      source.style.pointerEvents = state.mode === 'globe' ? 'none' : oldPointerEvents;
      syncPresentation();
      if (state.mode === 'globe') source.setAttribute('aria-hidden', 'true');
      else if (oldAriaHidden === null) source.removeAttribute('aria-hidden');
      else source.setAttribute('aria-hidden', oldAriaHidden);
      host.classList.toggle('globe-active', state.mode === 'globe');
      switcher.textContent = text()[state.mode === 'globe' ? 0 : 1];
      switcher.setAttribute('aria-pressed', String(state.mode === 'globe'));
      syncLights();
      if (sourceHadFocus && state.mode === 'globe') overlay.focus({ preventScroll: true });
      if (state.mode === 'globe') { scheduleRebuild(); requestDraw(); }
      else { local?.stop(); terrain?.pause(); cancelRaster(); rebuilding = false; stage.removeAttribute('aria-busy'); }
    }
    switcher.onclick = () => {
      if (contextLost) { restoreGlobe = true; replaceSurface(); }
      else setMode(state.mode === 'globe' ? 'flat' : 'globe');
      options.onSave?.();
    };
    function localMatrix(node) {
      // SVGTransformList.consolidate() writes back to the source DOM. Calling
      // it during a MutationObserver-driven rebuild would recursively rebuild
      // the atlas forever. Compose copies without mutating the source list.
      try {
        const m = readTransform(node.transform?.baseVal);
        return m && Math.abs(m.e) + Math.abs(m.f) > 20 ? m : null;
      } catch { return null; }
    }
    function rewrite(value) { return value.includes('url(') ? rewritePaintReferences(value, global.location.href) : value; }
    function sourceStyle(original, clone, local, inDefinition = false, night = false) {
      const cs = getComputedStyle(original);
      copyCustomProperties(original.style, clone.style);
      for (const property of STYLE_PROPERTIES) {
        let value = cs.getPropertyValue(property); if (value) clone.style.setProperty(property, rewrite(value));
      }
      // The source is inert beneath the globe. Never inherit its pointer-events:
      // none into the visible, independently interactive projected copy.
      const actionable = !inDefinition && actionOwner(original, source);
      clone.style.setProperty('pointer-events', inDefinition ? 'inherit' : actionable ? 'visiblePainted' : 'none', 'important');
      if (usesGlobeLabelLayout(original)) clone.style.setProperty('display', 'inline', 'important');
      if (clone.localName === 'text') {
        // Projected markers have fixed-size icons. Flat-map offsets depend on
        // its scale and can put the caption directly on top of the symbol.
        if (local && !original.classList.contains('world-military-count') && original.closest('.world-marker-inner')) {
          clone.setAttribute('x', original.closest('.world-military-marker') ? 16 : 10);
          clone.setAttribute('y', 4); clone.style.setProperty('text-anchor','start','important');
        }
        const font = parseFloat(cs.fontSize) || 12, count = original.classList.contains('world-military-count');
        const maximum = width <= 560 && (original.classList.contains('world-territory-label') || original.closest('#empireLabelLayer')) ? 12 : 13;
        clone.style.setProperty('font-size', (count ? 10 : clamp(local ? font * screenScale * getCamera().scale : font, 11, maximum)) + 'px', 'important');
        clone.style.setProperty('fill', '#f4e8cb', 'important'); clone.style.setProperty('stroke', '#08151d', 'important'); clone.style.setProperty('stroke-width', '2px', 'important'); clone.style.setProperty('paint-order', 'stroke', 'important');
        clone.__globeBaseOpacity = cs.opacity || '1'; clone.__globeBasePointerEvents = actionable ? 'visiblePainted' : 'none';
        if (usesGlobeLabelLayout(original)) clone.style.setProperty('display', 'inline', 'important');
      }
      if (original.classList.contains('country')) { clone.style.fill = 'none'; clone.style.stroke = '#adc0b4'; clone.style.strokeOpacity = '.26'; clone.style.strokeWidth = '.6px'; }
      if (original.id === 'worldPhysicalLand') { clone.style.fill = '#82988b'; clone.style.fillOpacity = '.08'; clone.style.stroke = 'none'; }
      // The satellite image supplies the base land appearance. Dated emerged
      // shelves and ice sheets remain separate, unchanged geographic layers.
      if (original.classList.contains('paleo-land')) { clone.style.setProperty('fill', '#82988b', 'important'); clone.style.setProperty('fill-opacity', '.035', 'important'); clone.style.setProperty('stroke', 'none', 'important'); }
      if (!inDefinition && !local) styleTerritoryPaint(original, clone, cs, night);
      if (original.matches('.world-military-badge,.world-military-symbol,.trade-route,.route,.campaign-route')) {
        // Freeze the globe presentation inline so the standalone SVG texture
        // has the same paint without the surrounding document stylesheet.
        clone.style.stroke = original.matches('.trade-route') ? '#d9bc7e' : original.matches('.world-military-badge') ? '#e1c695' : original.matches('.world-military-symbol') ? '#efd6a0' : '#f4c980';
        if (original.matches('.world-military-badge')) clone.style.fill = '#182b36';
      }
      if (original.localName === 'path' && original.closest('.selected,.ancient-territory-selected') && !local) { clone.style.stroke = '#ffe3a5'; clone.style.strokeWidth = '1.8px'; }
      if (inDefinition) preserveDefinitionPaint(original, clone);
      clone.style.setProperty('vector-effect', 'non-scaling-stroke');
      return cs;
    }
    function cloneTree(original, parent, local = false, inDefinition = false) {
      // At overview scale do not build a second, offscreen UI for every
      // settlement. Territory shapes, selected places and event icons remain.
      if (!inDefinition && !local && original.nodeType===1) {
        if (original.classList.contains('world-territory-guide')) return;
        if (!showPlaceDetails && original.dataset.worldPlace && !original.classList.contains('selected') && !original.classList.contains('world-event-marker')) return;
        if (overview && !original.classList.contains('selected')) {
          if (original.classList.contains('world-territory-label') && original.dataset.entry!=='late-ottoman' &&
             (original.dataset.kind!=='polity'||Number(original.dataset.width)<(width<580?56:36)))return;
        }
      }
      const key = local + '|' + inDefinition, cached = subtreeCache.get(original, key);
      if (cached) {
        // Moving live nodes during computed-style reads forces layout. Commit
        // these moves only after all source styling has been read.
        const slot = document.createComment('retained globe layer'); parent.append(slot);
        reusedSubtrees.push({ slot, node: cached.node });
        records.push(...cached.records); buildMetrics.reused += cached.nodes;
        return;
      }
      const recordStart = records.length, cloneStart = buildMetrics.clones, reuseStart = buildMetrics.reused;
      const node = cloneBranch(original, parent, local, inDefinition);
      if (node) {
        const entry = { key, node, records: records.slice(recordStart), nodes: buildMetrics.clones - cloneStart + buildMetrics.reused - reuseStart };
        subtreeCache.set(original, entry);
        if (['g','defs','mask','clipPath'].includes(node.localName) && entry.records[0]?.node !== node &&
            !node.hasAttribute('role') && !node.hasAttribute('tabindex')) stagedContainers.push({original,entry});
      }
    }
    function cloneBranch(original, parent, local = false, inDefinition = false) {
      if (original.nodeType === Node.TEXT_NODE) { parent.append(document.createTextNode(original.textContent)); return; }
      if (original.nodeType !== Node.ELEMENT_NODE) return;
      const tag = original.localName, isDefinition = inDefinition || ['defs', 'clipPath', 'mask'].includes(tag);
      const definitionLocal = ['pattern', 'marker', 'filter', 'symbol'].includes(tag);
      const matrix = original !== viewport && !local && !isDefinition && tag === 'g' ? localMatrix(original) : null;
      const anchored = !!matrix;
      let clone = svgNode(tag);
      for (const attribute of original.attributes) {
        // Geographic d is replaced by its projection in this same frame.
        // Do not parse a second copy of the unprojected world in the DOM.
        if (attribute.name === 'd' && tag === 'path' && !local && !anchored) continue;
        if (attribute.name === 'id') clone.setAttribute('id', 'globe-' + attribute.value);
        else if (attribute.name !== 'style') clone.setAttribute(attribute.name, /^(?:xlink:)?href$/.test(attribute.name) ? attribute.value.replace(/^#/, '#globe-') : rewrite(attribute.value));
      }
      mapped.set(clone, original); parent.append(clone);
      // Plain template and mask nodes already carry SVG presentation attributes.
      // Preserve inheritance through <use>, without expanding computed styles
      // into thousands of redundant declarations in every projected definition.
      const plainTemplate=isDefinition && !local && !anchored && !original.hasAttribute('style') && !original.hasAttribute('class')
        && ['path','g','rect','use','clipPath','mask','defs'].includes(tag);
      const cs = plainTemplate ? getComputedStyle(original) : sourceStyle(original, clone, local || anchored, isDefinition, nightPaint || radius>=9000);
      if (!isDefinition && actionOwner(original, source) === original) {
        clone.setAttribute('role', 'button'); clone.setAttribute('tabindex', '0');
        clone.setAttribute('aria-describedby', hint.id);
        if (!clone.hasAttribute('aria-label')) clone.setAttribute('aria-label', actionName(original));
      }
      buildMetrics.clones++;
      if (original === viewport) clone.removeAttribute('transform');
      if (!isDefinition && cs.display === 'none' && !usesGlobeLabelLayout(original)) {
        // Hidden layers remain in the authoritative source. Only their defs
        // can be needed by visible layers; no hidden geometry needs projection.
        buildMetrics.hidden++;
        for (const defs of original.querySelectorAll('defs')) if (!defs.parentElement?.closest('defs')) cloneTree(defs, clone, false, true);
        return clone;
      }
      if (definitionLocal) {
        clone.replaceChildren(...Array.from(original.childNodes).map(n => n.cloneNode(true)));
        const freezePaint = (from, to) => {
          for (let i = 0; i < from.children.length; i++) {
            sourceStyle(from.children[i], to.children[i], true, true);
            freezePaint(from.children[i], to.children[i]);
          }
        };
        freezePaint(original, clone);
        if (tag === 'pattern') {
          // These four source patterns shrink to cancel the flat viewport's
          // zoom. The globe already uses screen coordinates, so cancel that
          // compensation without changing static paper/core textures.
          const sourceScale = getCamera().scale * Math.max(.1, screenScale);
          const transform = screenPatternTransform(original.id, +original.getAttribute('width'), original.getAttribute('patternTransform') || '', sourceScale);
          if (transform !== null) clone.setAttribute('patternTransform', transform);
        }
        return clone;
      }
      if (tag === 'mask' && original.getAttribute('maskUnits') === 'userSpaceOnUse') { clone.setAttribute('x', '0'); clone.setAttribute('y', '0'); clone.setAttribute('width', width); clone.setAttribute('height', height); }
      if (anchored) {
        records.push({ kind: 'anchor', node: clone, coord: inverse([matrix.e, matrix.f]), original, visibility: cs.visibility });
        clone.removeAttribute('transform');
      }
      if (local && tag === 'g' && /scale\(/.test(original.getAttribute('transform') || '') && !/translate|rotate|matrix/.test(original.getAttribute('transform') || '')) clone.removeAttribute('transform');
      if (!local && !anchored && tag === 'path') {
        const clipping = !!original.closest('clipPath'), rule = clipping ? cs.clipRule || original.getAttribute('clip-rule') || cs.fillRule : cs.fillRule;
        const d = original.getAttribute('d') || '', filled = (clipping || cs.fill !== 'none') && (/[zZ]/.test(d));
        const geographic = original.chronographPolygons;
        let entry = parsed.get(original);
        if (geographic) {
          let shapes = geographicShapes.get(geographic);
          if (!shapes) { shapes = new Map(); geographicShapes.set(geographic, shapes); }
          let shape = shapes.get(filled);
          if (!shape) { shape = geographicShape(geographic, filled); shapes.set(filled, shape); buildMetrics.parsed++; }
          else buildMetrics.cacheHits++;
          entry = { d, filled, rule, shape, geographic }; parsed.set(original, entry);
        } else if (!entry || entry.geographic || entry.d !== d || entry.filled !== filled || entry.rule !== rule) {
          // Coastline paint and its nonzero mask use identical geometry.
          // Only evenodd clips can require the inverse rectangle treatment.
          const key = d + '|' + filled + '|' + rule + '|' + (clipping && rule === 'evenodd');
          let shape = canonicalShapes.get(key);
          if (!shape) {
            const parts = readPath(d, inverse);
            shape = (clipping && rule === 'evenodd' && inverseClipShape(parts)) || geometry(parts, filled, rule === 'evenodd');
            canonicalShapes.set(key, shape, key.length); buildMetrics.parsed++;
          } else buildMetrics.cacheHits++;
          entry = { d, filled, rule, shape }; parsed.set(original, entry);
        } else buildMetrics.cacheHits++;
        styleGeometry(clone, entry.shape);
        records.push({ kind: 'path', node: clone, shape: entry.shape, original, definition: isDefinition });
      } else if (!local && !anchored && tag === 'line') {
        // Cache the actual path, never a detached pre-projection line.
        const shape = { type: 'LineString', coordinates: [[+original.getAttribute('x1'), +original.getAttribute('y1')], [+original.getAttribute('x2'), +original.getAttribute('y2')]].map(inverse) };
        const segment = svgNode('path');
        for (const a of clone.attributes) segment.setAttribute(a.name, a.value);
        clone.replaceWith(segment); clone = segment; mapped.set(clone, original);
        styleGeometry(clone, shape);
        records.push({ kind: 'path', node: clone, shape, original, definition: isDefinition });
      } else if (!local && !anchored && tag === 'use' && !isDefinition) {
        // Reused territory templates paint geography too. Hide their visible
        // instances together with paths while the camera uses its raster cache.
        records.push({ kind: 'use', node: clone, original, definition: false });
      } else if (!local && !anchored && ['text', 'circle', 'ellipse'].includes(tag)) {
        const coordinate = inverse([+original.getAttribute(tag === 'text' ? 'x' : 'cx'), +original.getAttribute(tag === 'text' ? 'y' : 'cy')]);
        records.push({ kind: 'point', node: clone, coord: coordinate, original, visibility: cs.visibility });
        if (tag === 'circle') clone.setAttribute('r', clamp((+original.getAttribute('r') || 3) * screenScale * getCamera().scale, 2, 25));
      } else if (!local && !anchored && tag === 'rect') {
        const x = +original.getAttribute('x'), y = +original.getAttribute('y'), w = +original.getAttribute('width'), h = +original.getAttribute('height');
        const replacement = svgNode('path'); for (const a of clone.attributes) replacement.setAttribute(a.name, a.value); replacement.setAttribute('style', clone.getAttribute('style') || '');
        clone.replaceWith(replacement); clone = replacement; mapped.set(clone, original);
        const shape = w >= 1400 && h >= 700 ? sphereShape : geometry([{ closed: true, points: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(inverse) }], true, false);
        records.push({ kind: 'path', node: clone, shape, original, definition: isDefinition });
      }
      for (const child of original.childNodes) cloneTree(child, clone, local || anchored, isDefinition);
      return clone;
    }
    let paintedNight = false, paintedPaleo = false;
    let overview=false, showPlaceDetails=false;
    function rebuild() {
      overview=state.zoom<1.6;
      showPlaceDetails=radius>=900;
      syncLights();
      const began = performance.now(), previousRecords = records; rebuilding = false; records = []; reusedSubtrees = []; buildMetrics = { clones: 0, reused: 0, hidden: 0, parsed: 0, cacheHits: 0 }; stage.dataset.phase = 'build';
      const paleo = document.body.classList.contains('paleo-active');
      if (paintedPaleo !== paleo) {
        // Only these two selectors outside the dated geography respond to
        // paleo-active. The new ice and shelf nodes have their own mutations.
        const targets = source.querySelectorAll('#worldPhysicalLand,#countryLayer');
        subtreeCache.invalidate(Array.from(targets,target=>({type:'attributes',target})), source, viewport);
        paintedPaleo = paleo;
      }
      const bodyClasses = Array.from(document.body.classList).filter(name=>name!=='paleo-active'&&!name.startsWith('orb-')).join(' ');
      subtreeCache.use([language(), width, height, overview, showPlaceDetails, screenScale, getCamera().scale, source.getAttribute('class'), viewport.getAttribute('class'), bodyClasses, host.className].join('|'));
      // Never append nodes to the live SVG while reading original computed
      // styles. Each append would invalidate CSS/layout before the next read,
      // turning a large historical map into thousands of synchronous reflows.
      const fragment = document.createDocumentFragment();
      for (const child of source.children) if (child.localName === 'defs') cloneTree(child, fragment);
      const content = svgNode('g', { 'clip-path': 'url(#atlasGlobeHorizon)' }); fragment.append(content); cloneTree(viewport, content);
      stagedContainers.push({original:overlay,entry:{node:content}});
      commitProjectedLayers(stagedContainers, reusedSubtrees, mountedContainers, overlay, [horizonDefs, ...fragment.childNodes]);
      reusedSubtrees = []; stagedContainers = [];
      const className = source.className.baseVal + ' atlas-globe-map';
      if (overlay.className.baseVal !== className) overlay.className.baseVal = className;
      overlay.setAttribute('aria-label', text()[2]);
      switcher.textContent = text()[state.mode === 'globe' ? 0 : 1];
      totals.rebuilds++;
      const subtlePaint=nightPaint || radius>=9000;
      const lightChanged = subtlePaint !== paintedNight;
      if (lightChanged) {
        for (const node of overlay.querySelectorAll('path,use')) lightPaint(node, subtlePaint);
        paintedNight = subtlePaint;
      }
      const keepTexture = !lightChanged && rasterReady && sameGeographicRecords(previousRecords, records);
      cancelRaster();
      if (!keepTexture) {
        rasterReady = false;
        // Consecutive steps use the vector overlay immediately. Give priority
        // to the next dated map over an expensive throwaway rotation bitmap.
        rasterTimer = setTimeout(cacheGeographicTexture, totals.rebuilds===1 ? 700 : 1700);
      }
      stage.dataset.textureReused = String(keepTexture);
      stage.dataset.buildMs = (performance.now() - began).toFixed(1);
      stage.dataset.clonedNodes = buildMetrics.clones; stage.dataset.hiddenSubtrees = buildMetrics.hidden; stage.dataset.parsedShapes = buildMetrics.parsed; stage.dataset.shapeCacheHits = buildMetrics.cacheHits;
      stage.dataset.reusedNodes = buildMetrics.reused;
      stage.removeAttribute('aria-busy');
    }
    function cancelRaster() {
      ++rasterVersion; clearTimeout(rasterTimer); clearTimeout(rasterTask);
      if (rasterUrl) { URL.revokeObjectURL(rasterUrl); rasterUrl = ''; }
    }
    function cacheGeographicTexture() {
      rasterTimer = 0;
      if (!gl || contextLost || destroyed) return;
      if (pointer || wheeling || rebuilding || rasterDecoding || document.getElementById('playBtn')?.getAttribute('aria-pressed')==='true') { rasterTimer = setTimeout(cacheGeographicTexture, 500); return; }
      const began = performance.now(), version = ++rasterVersion, sourceRecords = records.slice(), snapshotRecords = new WeakMap();
      rasterReady = false; stage.dataset.motionCache = 'building';
      const snapshot = overlay.cloneNode(true);
      const recordIndex = new WeakMap(sourceRecords.map((record, i) => [record.node, i]));
      const tagSnapshot = (original, copy) => {
        const index = recordIndex.get(original);
        if (index !== undefined) { copy.setAttribute('data-globe-raster-record', index); snapshotRecords.set(copy, sourceRecords[index]); restoreSnapshotVisibility(copy, sourceRecords[index]); }
        for (let i = 0; i < original.children.length; i++) tagSnapshot(original.children[i], copy.children[i]);
      };
      tagSnapshot(overlay, snapshot);
      // Nested political masks need intermediate raster surfaces too. Bound
      // their memory on desktop as well as phones.
      geographicTextureWidth = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE));
      configureGeographicSnapshot(snapshot, coordinates, geographicTextureWidth);
      const sphere = coordinates.sphere;
      stage.dataset.motionTextureWidth = geographicTextureWidth;
      snapshot.querySelector('#atlasGlobeHorizon')?.remove();
      snapshot.querySelector('[clip-path="url(#atlasGlobeHorizon)"]')?.removeAttribute('clip-path');
      for (const mask of snapshot.querySelectorAll('mask[maskUnits="userSpaceOnUse"]')) for (const key of ['x', 'y', 'width', 'height']) mask.setAttribute(key, sphere[key]);
      const nodes = Array.from(snapshot.querySelectorAll('[data-globe-raster-record]'));
      let cursor = 0, workMs = performance.now() - began, maxSliceMs = workMs, computed = 0, cached = 0;
      const valid = () => !destroyed && !contextLost && version === rasterVersion;
      const textureD = shape => {
        let value = texturePaths.get(shape);
        if (value === undefined) { value = texturePath(shape) || ''; texturePaths.set(shape, value); computed++; } else cached++;
        return value;
      };
      function finish() {
        if (!valid()) return;
        const start = performance.now();
        // Full-world masks repeatedly rasterized every province at world size.
        // Their users bound the useful surface; keep a conservative padded box.
        const byId = new Map(Array.from(snapshot.querySelectorAll('[id]'), n => [n.id, n])), boundsCache = new WeakMap(), maskBounds = new Map();
        const union = (a, b) => !b ? a : !a ? b.map(p => p.slice()) : [[Math.min(a[0][0],b[0][0]),Math.min(a[0][1],b[0][1])],[Math.max(a[1][0],b[1][0]),Math.max(a[1][1],b[1][1])]];
        const full = [[sphere.x,sphere.y],[sphere.x+sphere.width,sphere.y+sphere.height]];
        const boundsOf = (node, visiting = new Set()) => {
          if (boundsCache.has(node)) return boundsCache.get(node);
          if (visiting.has(node) || node.hasAttribute('transform')) return full;
          visiting.add(node); let box = null;
          const record = snapshotRecords.get(node);
          if (record?.shape) box = texturePath.bounds(record.shape);
          else if (node.localName === 'use') { const ref = byId.get((node.getAttribute('href') || node.getAttribute('xlink:href') || '').slice(1)); box = ref ? boundsOf(ref, visiting) : full; }
          else for (const child of node.children) if (!['defs','mask','clipPath','pattern','marker'].includes(child.localName)) box = union(box, boundsOf(child, visiting));
          visiting.delete(node); boundsCache.set(node, box); return box;
        };
        for (const node of snapshot.querySelectorAll('[mask]')) {
          const id = node.getAttribute('mask').match(/url\(#([^)]*)\)/)?.[1];
          if (id) maskBounds.set(id, union(maskBounds.get(id), boundsOf(node)));
        }
        let boundedMasks = 0;
        for (const [id, box] of maskBounds) {
          const mask = byId.get(id), bounds = maskSurfaceBounds(box,sphere); if (mask?.localName !== 'mask' || !bounds) continue;
          for (const [key,value] of Object.entries(bounds)) mask.setAttribute(key,value);
          boundedMasks++;
        }
        stage.dataset.textureBoundedMasks = boundedMasks;
        const image = new Image(); image.decoding = 'async';
        const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(snapshot)], { type: 'image/svg+xml' }));
        rasterUrl = url;
        image.onload = async () => {
          URL.revokeObjectURL(url); if (rasterUrl === url) rasterUrl = '';
          if (!valid()) return;
          let bitmap;
          try {
            rasterDecoding = true;
            const decodeStart = performance.now();
            // Resolve SVG drawing before the WebGL upload. Passing the SVG
            // image directly to texImage2D synchronously rasterizes all masks.
            bitmap = await prepareMotionBitmap(image, valid);
            if (!bitmap) return;
            stage.dataset.textureDecodeMs = (performance.now() - decodeStart).toFixed(1);
            const uploadStart = performance.now();
            gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, geographicTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap); gl.activeTexture(gl.TEXTURE0);
            stage.dataset.textureUploadMs = (performance.now() - uploadStart).toFixed(1);
            rasterReady = true; stage.dataset.motionCache = 'ready'; requestDraw(true);
          } catch { if (valid()) { gl.activeTexture(gl.TEXTURE0); rasterReady = false; stage.dataset.motionCache = 'unavailable'; } }
          finally { rasterDecoding = false; bitmap?.close(); }
        };
        image.onerror = () => { URL.revokeObjectURL(url); if (rasterUrl === url) rasterUrl = ''; if (valid()) { rasterReady = false; stage.dataset.motionCache = 'unavailable'; } };
        image.src = url; workMs += performance.now() - start;
        stage.dataset.textureBuildMs = workMs.toFixed(1); stage.dataset.textureWallMs = (performance.now() - began).toFixed(1);
        stage.dataset.textureMaxSliceMs = maxSliceMs.toFixed(1); stage.dataset.textureProjected = computed; stage.dataset.textureCacheHits = cached;
      }
      function pump() {
        rasterTask = 0; if (!valid()) return;
        if (pointer || wheeling) { rasterTask = setTimeout(pump, 100); return; }
        const start = performance.now();
        while (cursor < nodes.length && performance.now() - start < 8) {
          const node = nodes[cursor++], record = sourceRecords[+node.getAttribute('data-globe-raster-record')]; node.removeAttribute('data-globe-raster-record');
          if (!record || record.kind === 'anchor' || record.kind === 'point') { node.remove(); continue; }
          if (record.shape) node.setAttribute('d', textureD(record.shape));
        }
        const elapsed = performance.now() - start; workMs += elapsed; maxSliceMs = Math.max(maxSliceMs, elapsed);
        if (cursor < nodes.length) rasterTask = setTimeout(pump, 0); else finish();
      }
      rasterTask = setTimeout(pump, 0);
    }
    function front(p) { return d3.geoDistance([state.lon, state.lat], p) < Math.PI / 2 - .005; }
    function visible(node) { return !node.closest('[style*="display: none"], [style*="visibility: hidden"], .hidden-layer'); }
    function arrangeLabels() {
      const occupied = [];
      const labels = [];
      for (const record of records) {
        if (!record.coord || !front(record.coord) || !visible(record.node)) continue;
        const xy = projection(record.coord);
        const isAnchor = record.kind === 'anchor', texts = isAnchor ? record.node.querySelectorAll('text') : record.node.localName === 'text' ? [record.node] : [];
        const interactive = isAnchor && record.node.getAttribute('role') === 'button';
        // Ordinary place dots must not reserve the entire map before country
        // names are placed. Dense modern maps otherwise hide every name.
        // Selected places and event badges retain a protected hit area.
        if (interactive && (!record.node.dataset.worldPlace || record.node.classList.contains('selected'))) occupied.push({ box: [xy[0] - 10, xy[1] - 10, xy[0] + 10, xy[1] + 10], owner: record.node });
        for (const textNode of texts) labels.push({ node: textNode, owner: record.node, xy, anchored: isAnchor, priority: globeLabelPriority(textNode, isAnchor, interactive) });
      }
      labels.sort((a, b) => b.priority - a.priority);
      // Measure connected clones once, in one read phase. Rotating the globe
      // only reuses these widths and never remeasures every label per frame.
      for (const label of labels) {
        label.font = parseFloat(label.node.style.fontSize) || 11;
        label.width = labelWidth(label.node, label.font);
      }
      for (const label of labels) {
        const node = label.node;
        if (node.style.display === 'none' || node.style.visibility === 'hidden') continue;
        const font = label.font, textWidth = label.width;
        const dx = +node.getAttribute('x') || 0, dy = +node.getAttribute('y') || 0;
        const x = label.xy[0] + (label.anchored ? dx : 0) + (+node.getAttribute('dx') || 0), y = label.xy[1] + (label.anchored ? dy : 0) + (+node.getAttribute('dy') || 0);
        const anchor = node.style.textAnchor || node.getAttribute('text-anchor'), offset = anchor === 'middle' ? textWidth / 2 : anchor === 'end' ? textWidth : 0;
        const box = [x - offset - 3, y - font - 3, x - offset + textWidth + 3, y + 3];
        const outside = !labelFitsGlobe(box, width, height, radius);
        const overlaps = !outside && occupied.some(({ box: b, owner }) => owner !== label.owner && box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]);
        const hidden = outside || overlaps;
        if (node.__globeLabelHidden !== hidden) {
          node.__globeLabelHidden = hidden;
          node.setAttribute('data-globe-label-hidden', String(hidden));
          node.style.setProperty('opacity', hidden ? '0' : node.__globeBaseOpacity || '1', 'important');
          node.style.setProperty('pointer-events', hidden ? 'none' : node.__globeBasePointerEvents || 'auto', 'important');
        }
        if (!hidden) occupied.push({ box, owner: node });
      }
    }
    function draw() {
      frame = 0; if (destroyed || state.mode !== 'globe') return;
      // Tile arrivals change the imagery only. Re-projecting every border and
      // laying out every label for each batch delays the next interaction.
      if (!projectionDirty && !rebuilding) { drawEarth(useMotionTexture(rasterReady, !!pointer || wheeling)); return; }
      projectionDirty = false;
      const started = performance.now(), rect = surfaceRect(source.getBoundingClientRect(), host.getBoundingClientRect(), host.clientLeft, host.clientTop);
      const nextSurfaceKey = [rect.left, rect.top, rect.width, rect.height].join('|');
      if (nextSurfaceKey !== surfaceKey) {
        if (width !== rect.width || height !== rect.height) resizeCameraPending = true;
        surfaceKey = nextSurfaceKey;
        Object.assign(stage.style, { inset: 'auto', left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
      }
      width = rect.width; height = rect.height;
      if (!width || !height) return;
      screenScale = Math.max(.01, Math.min(width / coordinates.width, height / coordinates.height));
      if (resizeCameraPending && !pointer && !wheeling) {
        measureInsets();
        if (cameraKey(getCamera()) !== lastCamera) readCamera(true);
        radius = baseRadius()*state.zoom;
        resizeCameraPending = false; writeCamera();
      }
      state.zoom=Math.min(state.zoom,8000000/baseRadius());
      radius = baseRadius() * state.zoom;
      const view = [width, height, radius, state.lon, state.lat, pointer ? .85 : .4].join('|');
      if (lastProjection !== view) {
        lastProjection = view;
        overlay.setAttribute('viewBox', `0 0 ${width} ${height}`);
        projection.translate([width / 2, height / 2]).scale(radius).rotate([-state.lon, -state.lat]).precision(pointer ? .85 : .4);
        // Clip to the small visible cap before resampling distant geography.
        if(radius>=9000){
          projection.clipAngle(Math.asin(Math.min(.999,Math.hypot(width+64,height+64)/radius))/DEG)
            .clipExtent([[-22,-22],[width+22,height+22]]);
        }else projection.clipAngle(90.000001).clipExtent(null);
        horizonCircle.setAttribute('cx', width / 2); horizonCircle.setAttribute('cy', height / 2); horizonCircle.setAttribute('r', Math.min(radius,Math.hypot(width,height)));
      }
      if (!pointer && !wheeling && (overview!==(state.zoom<1.6)||showPlaceDetails!==(radius>=900)||paintedNight!==(nightPaint||radius>=9000))) rebuilding=true;
      if (rebuilding) rebuild();
      stage.dataset.phase = 'project';
      const projectBegan = performance.now();
      projectedPaths.use(view);
      let projectedCount = 0, culledCount = 0;
      const focusVisibility = new Map();
      const trackFocus = (record, shown) => {
        record.inFrame = shown;
        if (record.definition) return;
        const target = record.node.closest('[role="button"]');
        if (target && target !== overlay) focusVisibility.set(target, !!focusVisibility.get(target) || shown);
      };
      const motionTexture = useMotionTexture(rasterReady, !!pointer || wheeling);
      for (const record of records) {
        const n = record.node;
        if (setMotionVisibility(record, motionTexture)) continue;
        // A retained record already has valid screen coordinates at this
        // camera. A use element can reference a newly replaced definition.
        if (record.view === view && record.kind !== 'use') {
          trackFocus(record, record.inFrame); continue;
        }
        record.view = view;
        if (record.kind === 'path') {
          // Near overview D3's native hemisphere clipping already applies.
          // Only compute a second spherical extent for close-up culling.
          const closeView=radius>Math.hypot(width,height)*.5;
          let bounds = closeView && geographicBounds.get(record.shape);
          if (closeView && !bounds) { bounds = d3.geoBounds(record.shape); geographicBounds.set(record.shape, bounds); }
          if (bounds && !shapeInView(bounds, [state.lon, state.lat], width, height, radius, d3.geoDistance)) {
            if (n.getAttribute('d')) n.setAttribute('d', ''); trackFocus(record, false); culledCount++; continue;
          }
          const tolerance = geometryTolerance(radius, record.original);
          let levels = simplified.get(record.shape); if (!levels) { levels = new Map(); simplified.set(record.shape, levels); }
          if (!levels.has(tolerance)) levels.set(tolerance, simplifyShape(record.shape, tolerance));
          const shape = levels.get(tolerance);
          const d = projectedPaths.get(shape, value => { projectedCount++; return path(value); });
          if (n.getAttribute('d') !== d) n.setAttribute('d', d);
          trackFocus(record, !!d);
        }
        else if (record.kind === 'use') {
          const reference = document.getElementById((n.getAttribute('href') || n.getAttribute('xlink:href') || '').slice(1));
          const paths = reference?.localName === 'path' ? [reference] : Array.from(reference?.querySelectorAll('path') || []);
          trackFocus(record, !!reference && (!paths.length || paths.some(node => !!node.getAttribute('d'))));
        } else if (record.coord) {
          const show = front(record.coord), p = projection(record.coord); n.setAttribute('data-globe-back', String(!show));
          trackFocus(record, show && p[0] >= -12 && p[0] <= width + 12 && p[1] >= -12 && p[1] <= height + 12);
          if (!show) { n.setAttribute('visibility', 'hidden'); n.style.visibility = 'hidden'; continue; }
          const originalVisibility = record.visibility || 'visible'; n.setAttribute('visibility', originalVisibility); n.style.visibility = originalVisibility;
          if (record.kind === 'anchor') n.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`);
          else { n.setAttribute(n.localName === 'text' ? 'x' : 'cx', p[0]); n.setAttribute(n.localName === 'text' ? 'y' : 'cy', p[1]); }
        }
      }
      updateSpatialFocus(focusVisibility, overlay);
      arrangeLabels(); drawEarth(motionTexture); totals.draws++; totals.drawMs += performance.now() - started;
      stage.dataset.longitude = state.lon.toFixed(2); stage.dataset.latitude = state.lat.toFixed(2); stage.dataset.zoom = state.zoom.toFixed(2); stage.dataset.records = records.length; stage.dataset.rebuilds = totals.rebuilds; stage.dataset.meanDrawMs = (totals.drawMs / totals.draws).toFixed(1);
      stage.dataset.phase = 'done';
      stage.dataset.projectMs = (performance.now() - projectBegan).toFixed(1);
      stage.dataset.projectedPaths = projectedCount;
      stage.dataset.culledPaths = culledCount;
      stage.dataset.cameraPresentation = motionTexture ? 'raster' : 'vector';
    }
    function requestDraw(earthOnly = false) { if (!earthOnly) projectionDirty = true; if (!frame && !destroyed) frame = requestAnimationFrame(draw); }
    function scheduleRebuild() {
      clearHover();
      cancelRaster(); if (state.mode !== 'globe' || destroyed) return;
      stage.setAttribute('aria-busy', 'true');
      // requestDraw already coalesces changes. Commit on the very next frame,
      // without painting the previous year's complete map before that frame.
      rebuilding = true; requestDraw();
    }
    function compile(type, code) { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('Globe shader compilation failed'); return s; }
    // WebGL can be reclaimed when a device is under memory pressure. Keep
    // the current date and camera, and rebuild only the lost graphics resources.
    // The Earth is a single full-screen quad. Its limb is smoothed in the shader
    // and the historical borders are SVG, so multisampling the quad wastes memory.
    const contextOptions = { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' };
    const credit = document.createElement('span');
    credit.textContent = 'NASA / GIBS'; credit.title = 'Blue Marble · NASA Global Imagery Browse Services';
    Object.assign(credit.style, {position:'absolute',right:'16px',bottom:'52px',font:'10px system-ui',color:'#d5dfdc',textShadow:'0 1px 3px #000',pointerEvents:'none'});
    credit.hidden = true; stage.append(credit);
    let restoreGlobe = false, recoveryTimer = 0, retryAfter = 0, generation = 0;
    function loseGraphics(event) {
      if (destroyed || event.target !== canvas) return;
      event.preventDefault();
      if (contextLost) return;
      contextLost = true; restoreGlobe = state.mode === 'globe'; ++generation;
      local?.destroy();local=null;terrain?.destroy(); terrain = null; credit.hidden = true;
      clearTimeout(wheelTimer); pointer = null; wheeling = false;
      state.ready = false; rasterReady = false;
      uploaded = 0; failed = 0; lightKey = '';
      stage.dataset.ready = 'false'; stage.dataset.motionCache = 'off';
      delete stage.dataset.terrainDetail;
      setMode('flat');
      // Give the browser first chance to restore its own context. A device
      // that doesn't signal restoration gets one bounded replacement attempt.
      if (restoreGlobe && performance.now() >= retryAfter) {
        recoveryTimer = setTimeout(() => { if (!document.hidden) replaceSurface(); }, 3200);
      }
    }
    function restoreGraphics(event) {
      if (destroyed || !contextLost || event.target !== canvas) return;
      clearTimeout(recoveryTimer);
      if (!initEarth()) return;
      contextLost = false; delete stage.dataset.error;
      const resume = restoreGlobe; restoreGlobe = false;
      setMode(resume ? 'globe' : 'flat');
    }
    function listenForGraphics(node) {
      node.addEventListener('webglcontextlost', loseGraphics);
      node.addEventListener('webglcontextrestored', restoreGraphics);
    }
    function stopListening(node) {
      node.removeEventListener('webglcontextlost', loseGraphics);
      node.removeEventListener('webglcontextrestored', restoreGraphics);
    }
    function replaceSurface() {
      if (destroyed || !contextLost || !restoreGlobe) return;
      clearTimeout(recoveryTimer); retryAfter = performance.now() + 60000;
      const fresh = canvas.cloneNode(false);
      const replacement = fresh.getContext('webgl', contextOptions);
      if (!replacement || replacement.isContextLost()) return;
      stopListening(canvas); canvas.replaceWith(fresh); canvas = fresh;
      listenForGraphics(canvas);
      restoreGraphics({target: canvas});
    }
    function resumeVisible() {
      if (!document.hidden && contextLost && performance.now() >= retryAfter) replaceSurface();
    }
    listenForGraphics(canvas);
    document.addEventListener('visibilitychange', resumeVisible);
    // A single Mercator patch is reprojected per pixel on the existing sphere.
    // Work in offsets from the camera to retain precision at building scale.
    function localDetail(version) {
      const url='scripts/globe/closeup.js';
      const tex=gl.createTexture(),maxTexture=gl.getParameter(gl.MAX_TEXTURE_SIZE);
      const panel=document.createElement('aside');panel.id='atlasLocalCredit';
      panel.dataset.localeOwned='true';panel.hidden=true;
      panel.innerHTML='<div class="local-switch"><label><input type="checkbox" checked><span></span></label><output></output></div>'+
        '<div class="local-src"><a href="https://cloudless.eox.at/" target="_blank" rel="noopener noreferrer">EOxCloudless</a> by EOX IT Services GmbH · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · Contains modified Copernicus Sentinel data 2016 &amp; 2017</div>'+
        '<div class="local-src"><a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> · Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a></div>';
      host.append(panel);
      const toggle=panel.querySelector('input'),label=panel.querySelector('span'),meter=panel.querySelector('output');
      const strings={ru:['Улицы и здания сегодня','км','м'],ky:['Азыркы көчөлөр жана имараттар','км','м'],en:['Present-day streets and buildings','km','m']};
      let worker,client,loading=false,dead=false,latest=null,box=null,tw=0,th=0;
      let rev=0,key='',timer=0,idle=0,show=false;
      gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      gl.uniform1i(gl.getUniformLocation(program,'localTiles'),4);gl.activeTexture(gl.TEXTURE0);
      const valid=()=>!dead&&!destroyed&&!contextLost&&version===generation;
      function receive(msg){
        const image=msg.bitmap;
        if(!valid()||msg.revision!==rev||!latest){image.close?.();return;}
        try{
          gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
          if(tw===image.width&&th===image.height)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image);
          else{
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
            tw=image.width;th=image.height;
          }
          box=msg.box;stage.dataset.localDetail=JSON.stringify(msg.stats);
        }finally{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.activeTexture(gl.TEXTURE0);image.close?.();}
        requestDraw(true);
      }
      function fallback(){
        if(!valid()||loading||client)return;
        const ready=()=>{
          loading=false;
          if(!valid()||!latest||!global.ChronographLocalTiles)return;
          client=global.ChronographLocalTiles(receive);client.update(latest);
        };
        if(global.ChronographLocalTiles){ready();return;}
        loading=true;
        const script=document.createElement('script');script.src=url;script.async=true;
        script.onload=()=>{script.remove();ready();};
        script.onerror=()=>{loading=false;key='';script.remove();};
        document.head.append(script);
      }
      function dispatch(){
        if(!valid()||!latest)return;
        if(client){client.update(latest);return;}
        if(!worker&&global.Worker&&global.OffscreenCanvas&&!global.ChronographLocalTiles){
          try{
            const task=new Worker(url);
            worker=task;task.onmessage=e=>receive(e.data);
            task.onerror=e=>{e.preventDefault();task.terminate();if(worker===task){worker=null;fallback();}};
          }catch{fallback();return;}
        }
        if(worker)worker.postMessage(latest);else fallback();
      }
      function release(){
        worker?.terminate();client?.destroy();worker=client=null;box=null;tw=th=0;
        if(valid()){
          gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
          gl.activeTexture(gl.TEXTURE0);
        }
      }
      function stop(){
        panel.hidden=true;show=false;
        if(!key&&!latest)return;
        clearTimeout(timer);rev++;key='';latest=null;worker?.postMessage(null);client?.update(null);
        delete stage.dataset.localDetail;
        clearTimeout(idle);idle=setTimeout(release,12000);
      }
      toggle.onchange=()=>{key='';rev++;requestDraw(true);};
      function sync(dpr,settled){
        if(radius<9000||Math.abs(state.lat)>85.05){
          stop();gl.uniform4f(uniforms.localFrame,0,0,0,0);return;
        }
        const lang=options.language?.()||'en',s=strings[lang]||strings.en;
        if(settled){
          const next=[width,height,radius,state.lon,state.lat,dpr,toggle.checked,lang].join('|');
          if(next!==key){
            key=next;clearTimeout(idle);clearTimeout(timer);
            latest={revision:++rev,width,height,radius,lon:state.lon,lat:state.lat,dpr,urban:toggle.checked,lang,maxTexture};
            timer=setTimeout(dispatch,175);
          }
        }else if(timer){clearTimeout(timer);timer=0;key='';}
        const cos=Math.cos(state.lat*DEG);
        if(!box){gl.uniform4f(uniforms.localFrame,0,0,0,0);panel.hidden=true;show=false;return;}
        const [left,top,right,bottom]=box;
        const x=state.lon/360+.5,y=.5-Math.asinh(Math.tan(state.lat*DEG))/(2*Math.PI);
        const u=(x-left-Math.round(x-(left+right)/2))/(right-left),v=(y-top)/(bottom-top);
        const su=1/(2*Math.PI*(right-left)),sv=1/(2*Math.PI*(bottom-top));
        gl.uniform4f(uniforms.localFrame,u,v,su,sv);
        if(!show){panel.hidden=false;show=true;}
        if(label.textContent!==s[0])label.textContent=s[0];
        const m=6371000/radius,unit=m*56,power=10**Math.floor(Math.log10(unit));
        const length=power*(unit/power>=5?5:unit/power>=2?2:1);
        const caption=length>=1000?length/1000+' '+s[1]:length+' '+s[2];
        if(meter.textContent!==caption)meter.textContent=caption;
        const line=Math.round(length/m)+'px';if(meter.style.width!==line)meter.style.width=line;
        const hidden=2*Math.PI*radius*cos<56000;
        if(toggle.parentNode.hidden!==hidden)toggle.parentNode.hidden=hidden;
      }
      return {sync,stop,destroy(){
        dead=true;clearTimeout(timer);clearTimeout(idle);release();panel.remove();
        if(gl&&!contextLost)gl.deleteTexture(tex);
      }};
    }
    function initEarth() {
      const version = ++generation;
      try {
        gl = canvas.getContext('webgl', contextOptions); if (!gl || gl.isContextLost()) throw Error('WebGL unavailable');
        const vs = compile(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){v=a;gl_Position=vec4(a,0.,1.);}');
        const fs = compile(gl.FRAGMENT_SHADER, 'precision highp float; varying vec2 v; uniform sampler2D t; uniform sampler2D localTiles; uniform vec4 localFrame; uniform sampler2D cities; uniform float lit; uniform sampler2D geographic; uniform sampler2D detail; uniform vec4 detailBounds; uniform float detailEnabled; uniform float motion; uniform vec2 size; uniform vec2 rot; uniform float radius; const float PI=3.141592653589793; void main(){ vec2 p=v*size/(2.*radius);float q=dot(p,p);if(q>1.){float d=(sqrt(q)-1.)*radius;float halo=.44*exp(-d*.085)+.35*exp(-d*.48);gl_FragColor=vec4(.19,.55,1.,halo);return;}vec3 n=vec3(p,sqrt(max(0.,1.-q)));float sl=sin(rot.y),cl=cos(rot.y),so=sin(rot.x),co=cos(rot.x);vec3 a=vec3(n.x,n.y*cl+n.z*sl,n.z*cl-n.y*sl);vec3 world=vec3(a.x*co+a.z*so,a.y,a.z*co-a.x*so);vec2 uv=vec2(atan(world.x,world.z)/(2.*PI)+.5,asin(clamp(world.y,-1.,1.))/PI+.5);vec3 c=texture2D(t,uv).rgb;vec2 ll=vec2(uv.x*360.-180.,uv.y*180.-90.);vec2 duv=vec2(mod(ll.x-detailBounds.x+720.,360.),ll.y-detailBounds.y)/max(detailBounds.zw,vec2(.001));if(detailEnabled>0.&&duv.x>=0.&&duv.x<=1.&&duv.y>=0.&&duv.y<=1.){vec4 fine=texture2D(detail,duv);float edge=smoothstep(0.,.008,min(min(duv.x,1.-duv.x),min(duv.y,1.-duv.y)));c=mix(c,fine.rgb,fine.a*edge);}float light=.56+.52*max(0.,dot(n,normalize(vec3(-.3,.4,1.3))));c*=light;c+=vec3(.19,.52,.98)*pow(1.-n.z,6.)*.77;if(lit>0.){float radiance=texture2D(cities,uv).r;float glow=pow(smoothstep(.025,.39,radiance),.60);vec3 dark=c*vec3(.15,.21,.30)+vec3(.003,.009,.02);c=dark+mix(vec3(1.,.44,.036),vec3(1.,.82,.44),smoothstep(.32,.89,radiance))*(1.5*glow+.38*max(0.,radiance-.028));}if(localFrame.z>0.){float dx0=n.x/max(a.z,.00001);float ldx=abs(dx0)<.04?dx0*(1.-dx0*dx0*(.33333333-dx0*dx0*.2)):atan(n.x,a.z);float ds=n.y*cl-sl*q/(1.+n.z);float u=clamp(ds/max(.0000001,cl*cl-ds*sl),-.99999,.99999);float ldy=abs(u)<.04?u*(1.+u*u*(.33333333+u*u*.2)):.5*log((1.+u)/(1.-u));vec2 fuv=localFrame.xy+vec2(ldx,-ldy)*localFrame.zw;if(fuv.x>=0.&&fuv.x<=1.&&fuv.y>=0.&&fuv.y<=1.){vec4 city=texture2D(localTiles,fuv);c=mix(c,city.rgb,city.a*(1.-.58*lit));}}vec4 geo=texture2D(geographic,uv);c=mix(c,geo.rgb,geo.a*motion);gl_FragColor=vec4(c,smoothstep(0.,.012,n.z));}');
        program = gl.createProgram(); gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Globe shader link failed'); gl.useProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
        buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
        const attribute = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(attribute); gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
        uniforms = Object.fromEntries(['size', 'rot', 'radius', 'motion', 'detailBounds', 'detailEnabled','lit','localFrame'].map(name => [name, gl.getUniformLocation(program, name)]));
        nightTexture = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D,nightTexture);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,1,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array([0]));
        gl.uniform1i(gl.getUniformLocation(program,'cities'),3); gl.activeTexture(gl.TEXTURE0);
        texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.uniform1i(gl.getUniformLocation(program, 't'), 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([27, 60, 70, 255]));
        geographicTexture = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, geographicTexture); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); gl.uniform1i(gl.getUniformLocation(program, 'geographic'), 1); gl.activeTexture(gl.TEXTURE0);
        detailTexture = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, detailTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])); gl.uniform1i(gl.getUniformLocation(program,'detail'),2);


        local=localDetail(version);
        const tileLimit=Math.floor(gl.getParameter(gl.MAX_TEXTURE_SIZE)/512);
        let detailWidth=0,detailHeight=0;
        terrain = global.ChronographTerrain?.create({ maxEdge:Math.min(6,tileLimit),maxSpan:Math.min(8,tileLimit), upload(image,bounds,stats) {
          if (destroyed || contextLost || version !== generation) return;
          gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,detailTexture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
          if(detailWidth===image.width && detailHeight===image.height){
            gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image);
          }else{
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
            detailWidth=image.width;detailHeight=image.height;
          }
          gl.uniform4fv(uniforms.detailBounds,bounds);gl.activeTexture(gl.TEXTURE0);credit.hidden=false;
          stage.dataset.terrainDetail='ready';stage.dataset.terrainLevel=stats.level;stage.dataset.terrainTiles=stats.tiles+'/'+stats.total;requestDraw(true);
        }});
        gl.activeTexture(gl.TEXTURE0);
        const image = new Image(); image.decoding = 'async'; image.onload = () => { if (destroyed || contextLost || version !== generation) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image); state.ready = true; stage.dataset.ready = 'true'; requestDraw(true); };
        image.onerror = () => { if (destroyed || contextLost || version !== generation) return; stage.dataset.textureError = 'true'; setMode('flat'); }; image.src = options.textureUrl || '/assets/globe/earth.jpg';

        return true;
      } catch (error) { stage.dataset.error = error.message; return false; }
    }
    function drawEarth(motionTexture) {
      if (!gl || contextLost) return;
      const dpr = Math.min(global.devicePixelRatio || 1, 2, Math.sqrt(3000000 / Math.max(1,width*height))), w = Math.round(width * dpr), h = Math.round(height * dpr);
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      const settled=state.ready&&!pointer&&!wheeling&&!rebuilding;
      const near=radius>=9000&&Math.abs(state.lat)<=85.05;
      if(lightButton.hidden!==(!survey||near))lightButton.hidden=!survey||near;
      if(settled&&radius<12000)terrain?.update({width,height,insetX,insetY,radius,lon:state.lon,lat:state.lat,zoom:state.zoom,dpr});
      local?.sync(dpr,settled);
      gl.uniform1f(uniforms.detailEnabled,state.zoom>=(global.ChronographTerrain?.MIN_ZOOM??2.5)?1:0);
      gl.uniform1f(uniforms.lit,!near && enabled && survey && survey === uploaded ? 1 : 0);
      gl.viewport(0, 0, w, h); gl.uniform2f(uniforms.size, width, height); gl.uniform2f(uniforms.rot, state.lon * DEG, state.lat * DEG); gl.uniform1f(uniforms.radius, radius); gl.uniform1f(uniforms.motion, motionTexture ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    function originalTarget(target) {
      let node = target;
      while (node && node !== overlay) { const original = mapped.get(node); if (original) return actionOwner(original, source); node = node.parentElement; }
      return null;
    }
    function actionName(original) {
      let name = original.getAttribute('aria-label') || original.querySelector('title')?.textContent || '';
      if (!name && original.dataset.empire) name = Array.from(source.querySelectorAll('text[data-empire]')).find(n => n.dataset.empire === original.dataset.empire)?.textContent || '';
      return name || original.querySelector('text')?.textContent || ({ru:'История территории',ky:'Аймактын тарыхы',en:'Territory history'}[language()] || 'Territory history');
    }
    function clearHover() {
      if (hoverPaint) { hoverPaint.node.style.stroke = hoverPaint.stroke; hoverPaint.node.style.strokeWidth = hoverPaint.width; hoverPaint = null; }
      hovered = null; hint.hidden = true; overlay.style.cursor = pointer ? 'grabbing' : 'grab';
    }
    function showHover(target, event) {
      const original = originalTarget(target);
      if (hovered !== original) {
        clearHover(); hovered = original;
        if (!original) return;
        const shape = target.closest('path,use');
        if (shape) { hoverPaint = {node:shape,stroke:shape.style.stroke,width:shape.style.strokeWidth}; shape.style.stroke='#ffe3a5'; shape.style.strokeWidth='2px'; }
        const title = document.createElement('strong'), detail = document.createElement('div'); title.textContent = actionName(original);
        detail.textContent = ({ru:'Нажмите, чтобы открыть историю',ky:'Тарыхын ачуу үчүн басыңыз',en:'Select to open history'}[language()] || 'Select to open history');
        detail.style.cssText='font-size:11px;opacity:.8;margin-top:3px'; hint.replaceChildren(title,detail); hint.hidden=false; overlay.style.cursor='pointer';
      }
      if (original) {
        const box=stage.getBoundingClientRect(), targetBox=target.getBoundingClientRect();
        const x=event.clientX ?? targetBox.x+targetBox.width/2, y=event.clientY ?? targetBox.y+targetBox.height/2;
        hint.style.left=clamp(x-box.left+14,8,Math.max(8,width-hint.offsetWidth-8))+'px';
        hint.style.top=clamp(y-box.top+16,8,Math.max(8,height-hint.offsetHeight-8))+'px';
      }
    }
    function activate(original, event) {
      // A timeline tick can replace the pressed feature before pointerup.
      if (!original || original.isConnected === false) return;
      options.onActivate?.();
      const interactive = original.closest('[role="button"], [tabindex]') || original;
      if (interactive.onkeydown) interactive.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
      else original.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0, clientX: event.clientX || 0, clientY: event.clientY || 0 }));
    }
    // Keep the ground point under the wheel or pinch centre fixed. Solve the
    // orthographic inverse in local coordinates, including near the date line.
    function zoomCamera(zoom,clientX,clientY) {
      const next=clamp(zoom,1,8000000/baseRadius()),r=baseRadius()*next;
      if(Number.isFinite(clientX)&&Number.isFinite(clientY)&&radius>0){
        const rect=overlay.getBoundingClientRect();
        const x=clientX-rect.left-rect.width/2,y=rect.height/2-(clientY-rect.top);
        const q=x*x+y*y;
        if(q<Math.min(radius*radius,r*r)*.97){
          const a=state.lat*Math.PI/180,za=Math.sqrt(radius*radius-q),zb=Math.sqrt(r*r-q);
          const sinLat=(y*Math.cos(a)+za*Math.sin(a))/radius;
          const b=Math.asin(clamp(sinLat/Math.sqrt(1-x*x/(r*r)),-1,1))-Math.atan2(y,zb);
          const delta=Math.atan2(x,za*Math.cos(a)-y*Math.sin(a))-Math.atan2(x,zb*Math.cos(b)-y*Math.sin(b));
          state.lon=norm(state.lon+delta*180/Math.PI);state.lat=clamp(b*180/Math.PI,-88,88);
        }
      }
      state.zoom=next;radius=r;requestDraw();
    }
    function pointerDown(e) {
      if (pointer && e.pointerType === 'touch' && pointer.id !== e.pointerId && !pointer.second) {
        pointer.moved=true;
        pointer.second={id:e.pointerId,x:e.clientX,y:e.clientY,zoom:state.zoom,
          start:Math.max(8,Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y))};
        overlay.setPointerCapture(e.pointerId); e.preventDefault(); return;
      }
      if (e.button !== 0 || pointer) return;
      clearHover(); terrain?.pause();
      pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, lon: state.lon, lat: state.lat, moved: false, original: originalTarget(e.target) };
      overlay.setPointerCapture(e.pointerId); overlay.style.cursor = 'grabbing'; e.preventDefault();
    }
    function pointerMove(e) {
      if (pointer?.second) {
        const b=pointer.second, contact=e.pointerId===pointer.id?pointer:e.pointerId===b.id?b:null;
        if(!contact)return;
        contact.x=e.clientX;contact.y=e.clientY;
        zoomCamera(b.zoom*Math.hypot(pointer.x-b.x,pointer.y-b.y)/b.start,(pointer.x+b.x)/2,(pointer.y+b.y)/2);return;
      }
      if (pointer && pointer.id === e.pointerId) {
        const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y; pointer.moved ||= Math.hypot(dx, dy) > 4;
        const degree=radius>3000?180/Math.PI:65, east=radius>3000?Math.max(.0349,Math.cos(pointer.lat*Math.PI/180)):1;
        state.lon = norm(pointer.lon - dx * degree / (Math.max(80, radius)*east)); state.lat = clamp(pointer.lat + dy * degree / Math.max(80, radius), -88, 88); requestDraw(); return;
      }
      if (e.pointerType !== 'touch') showHover(e.target, e);
    }
    function pointerUp(e) {
      if (pointer?.second && (pointer.second.id===e.pointerId||pointer.id===e.pointerId)) {
        const old=pointer, active=old.id===e.pointerId?old.second:old;
        pointer={id:active.id,x:active.x,y:active.y,lon:state.lon,lat:state.lat,moved:true};
        if(overlay.hasPointerCapture(e.pointerId))overlay.releasePointerCapture(e.pointerId);
        writeCamera();requestDraw();return;
      }
      if (!pointer || pointer.id !== e.pointerId) return; const old = pointer; pointer = null; overlay.style.cursor = 'grab';
      if (overlay.hasPointerCapture(e.pointerId)) overlay.releasePointerCapture(e.pointerId);
      suppressClick = true; setTimeout(() => { suppressClick = false; }, 0);
      if (e.type === 'pointerup' && !old.moved) activate(old.original, e);
      if (old.moved) { writeCamera(); options.onSave?.(); }
      requestDraw();
    }
    overlay.addEventListener('pointerdown', pointerDown); overlay.addEventListener('pointermove', pointerMove); overlay.addEventListener('pointerup', pointerUp); overlay.addEventListener('pointercancel', pointerUp);
    overlay.addEventListener('pointerleave', clearHover); overlay.addEventListener('focusout', clearHover);
    overlay.addEventListener('focusin', e => showHover(e.target, e));
    overlay.addEventListener('lostpointercapture', e => { if (!pointer || pointer.id!==e.pointerId) return; pointer = null; overlay.style.cursor = 'grab'; writeCamera(); requestDraw(); options.onSave?.(); });
    overlay.addEventListener('click', e => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } });
    overlay.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { if (e.target !== overlay) { e.preventDefault(); activate(originalTarget(e.target), e); } return; }
      const action = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
      if (action) { e.preventDefault(); const distance=Math.min(1,480/radius);state.lon = norm(state.lon + action[0]*distance/Math.max(.1,Math.cos(state.lat*Math.PI/180))); state.lat = clamp(state.lat + action[1]*distance, -88, 88); writeCamera(); requestDraw(); options.onSave?.(); }
      if (['+','=','-','0'].includes(e.key)) { e.preventDefault(); zoomCamera(e.key==='0'?1:state.zoom * (e.key === '-' ? Math.SQRT1_2 : Math.SQRT2)); writeCamera(); requestDraw(); options.onSave?.(); }
    });
    let wheelTimer;
    overlay.addEventListener('wheel', e => { clearHover(); terrain?.pause(); e.preventDefault(); wheeling = true; zoomCamera(state.zoom*Math.exp(clamp(-e.deltaY*(e.deltaMode===1 ? .04 : radius>=4000 ? .0028 : .0015),-.8,.8)),e.clientX,e.clientY); clearTimeout(wheelTimer); wheelTimer = setTimeout(() => { wheeling = false; writeCamera(); requestDraw(); options.onSave?.(); }, 120); }, { passive: false });
    const observer = new MutationObserver(mutations => {
      if (destroyed) return;
      mutations = changedMutations(mutations); if (!mutations.length) return;
      subtreeCache.invalidate(mutations, source, viewport);
      const cameraOnly = mutations.every(m => m.type === 'attributes' && m.target === viewport && m.attributeName === 'transform');
      readCamera(); if (!cameraOnly) scheduleRebuild(); else requestDraw();
    });
    observer.observe(source, { attributes: true, attributeOldValue: true, childList: true, characterData: true, subtree: true });
    let illustrationPresentation;
    function syncPresentation() {
      const illustration = host.dataset.futureView === 'illustration' && document.body.classList.contains('future-mode');
      sourceIsolation.set(state.mode === 'globe' || illustration, state.mode === 'globe');
      if (illustration === illustrationPresentation) return false;
      illustrationPresentation = illustration;
      stage.style.opacity = illustration ? '.13' : '1'; stage.style.pointerEvents = illustration ? 'none' : '';
      stage.inert = illustration;
      switcher.hidden = illustration; switcher.style.display = illustration ? 'none' : '';
      return true;
    }
    const presentationObserver = new MutationObserver(() => {
      if (syncPresentation()) scheduleRebuild();
      const before = stage.dataset.nightLights;
      syncLights();
      if (before !== stage.dataset.nightLights) requestDraw(true);
    });
    presentationObserver.observe(host, { attributes: true, attributeFilter: ['data-future-view'] });
    presentationObserver.observe(document.body, { attributes: true, attributeFilter: ['class','data-atlas-rendered-year'] });
    presentationObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    syncPresentation();
    const resizeObserver = new ResizeObserver(() => {
      // ResizeObserver also fires on subscription. The first frame has
      // already measured the surface and can contain thousands of paths.
      const rect = surfaceRect(source.getBoundingClientRect(), host.getBoundingClientRect(), host.clientLeft, host.clientTop);
      if ([rect.left, rect.top, rect.width, rect.height].join('|') === surfaceKey) return;
      scheduleRebuild();
    }); resizeObserver.observe(host); resizeObserver.observe(source);
    const firstSize = source.getBoundingClientRect(); width = firstSize.width; height = firstSize.height; screenScale = Math.max(.01, Math.min(width / coordinates.width, height / coordinates.height));
    const query = new URLSearchParams(global.location.search);
    measureInsets();
    lastCamera = cameraKey(getCamera()); if (query.has('view') || query.has('fview') || query.get('mode') === 'future') readCamera(true);
    const deep=(query.get('closeup')||'').split(',').map(Number);
    if(deep.length===3&&deep.every(Number.isFinite)&&Math.abs(deep[0])<=180&&Math.abs(deep[1])<=85.05&&deep[2]>=9000&&deep[2]<=8000000){
      [state.lon,state.lat]=deep;state.zoom=deep[2]/baseRadius();
    }
    if (initEarth()) { setMode('globe'); radius = baseRadius() * state.zoom; writeCamera(); } else setMode('flat');
    return {
      zoomBy(factor) {
        if (state.mode !== 'globe') return false;
        clearHover(); terrain?.pause();
        zoomCamera(factor?state.zoom*(radius>=9000?factor*factor:factor):1);
        writeCamera(); requestDraw(); options.onSave?.(); return true;
      },
      sync() { scheduleRebuild(); },
      syncCamera() { readCamera(true); requestDraw(); },
      setMode,
      getState() { return { ...state, ...totals, records: records.length }; },
      shareDetail(url) {
        if(state.mode==='globe'&&radius>=9000&&Math.abs(state.lat)<=85.05)url.searchParams.set('closeup',[state.lon.toFixed(7),state.lat.toFixed(7),Math.round(radius)].join(','));
        else url.searchParams.delete('closeup');
      },
      destroy() { destroyed = true; clearTimeout(recoveryTimer); stopListening(canvas); document.removeEventListener('visibilitychange', resumeVisible); local?.destroy();terrain?.destroy(); observer.disconnect(); presentationObserver.disconnect(); resizeObserver.disconnect(); cancelAnimationFrame(frame); clearTimeout(wheelTimer); cancelRaster(); source.style.opacity = oldOpacity; source.style.pointerEvents = oldPointerEvents; sourceIsolation.restore(); if (oldAriaHidden === null) source.removeAttribute('aria-hidden'); else source.setAttribute('aria-hidden', oldAriaHidden); host.classList.remove('globe-active'); stage.remove(); switcher.remove(); lightButton.remove(); if(lightImage) lightImage.onload=lightImage.onerror=null; if (gl && !contextLost) { gl.deleteTexture(texture); gl.deleteTexture(geographicTexture); gl.deleteTexture(detailTexture); gl.deleteTexture(nightTexture); gl.deleteBuffer(buffer); gl.deleteProgram(program); } }
    };
  }
  global.ChronographGlobe = { mount, version: '1.0.0', _geometry: { readPath, geometry, geographicShape, inverse, createMapCoordinates, orientLocalSphericalRing, simplifyShape, geometryTolerance, readTransform, styleGeometry, surfaceRect, copyCustomProperties, labelWidth, labelFitsGlobe, globeLabelPriority, screenPatternTransform, rewritePaintReferences, preserveDefinitionPaint, createBoundedCache, createProjectionCache, changedMutations, createSubtreeCache, sameGeographicRecords, maskSurfaceBounds, prepareMotionBitmap, usesGlobeLabelLayout, setMotionVisibility, styleTerritoryPaint, lightPaint, configureGeographicSnapshot, useMotionTexture, restoreSnapshotVisibility, actionOwner, inverseClipShape, shapeInView } };
})(globalThis);
