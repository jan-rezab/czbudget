/* Geometry for a circle split into two groups by a straight line, each group split into
   fields whose areas match their values (a weighted Voronoi, or power, diagram).
   Pure numbers: no DOM, no data, no colours. Coordinates are on a circle of radius 1. */
(function (scope, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else scope.PSDAreaCircle = factory();
})(typeof self !== "undefined" ? self : globalThis, () => {
  const EDGES = 144;
  const RIM = -1, CHORD = -2;

  function area(polygon) {
    let sum = 0;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) sum += polygon[j][0] * polygon[i][1] - polygon[i][0] * polygon[j][1];
    return Math.abs(sum) / 2;
  }
  function centroid(polygon) {
    let x = 0, y = 0, sum = 0;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
      const cross = polygon[j][0] * polygon[i][1] - polygon[i][0] * polygon[j][1];
      sum += cross; x += (polygon[j][0] + polygon[i][0]) * cross; y += (polygon[j][1] + polygon[i][1]) * cross;
    }
    return [x / (3 * sum), y / (3 * sum)];
  }
  // Keep the part of a convex polygon where a*x + b*y <= c. A vertex is [x, y, tag of the edge that leaves it].
  function clip(polygon, a, b, c, tag) {
    const kept = [];
    for (let i = 0; i < polygon.length; i += 1) {
      const from = polygon[i], to = polygon[(i + 1) % polygon.length];
      const near = a * from[0] + b * from[1] - c, far = a * to[0] + b * to[1] - c;
      if (near <= 0) kept.push(from);
      if ((near < 0 && far > 0) || (near > 0 && far < 0)) {
        const t = near / (near - far);
        kept.push([from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1]), near < 0 ? tag : from[2]]);
      }
    }
    return kept.length > 2 ? kept : [];
  }
  const rim = Array.from({length: EDGES}, (_, i) => [Math.cos(i / EDGES * 2 * Math.PI), Math.sin(i / EDGES * 2 * Math.PI), RIM]);
  const FULL = area(rim);

  // The line n·p = offset that leaves `share` of the circle on the far side of n.
  function chordOffset(share, normal) {
    let low = -1, high = 1;
    for (let i = 0; i < 50; i += 1) {
      const middle = (low + high) / 2;
      if (area(clip(rim, -normal[0], -normal[1], -middle, CHORD)) / FULL > share) low = middle; else high = middle;
    }
    return (low + high) / 2;
  }
  const split = (offset, normal) => ({far: clip(rim, -normal[0], -normal[1], -offset, CHORD), near: clip(rim, normal[0], normal[1], offset, CHORD)});

  // sites: [{id, x, y, w}] → one convex polygon per site.
  function cells(region, sites) {
    return sites.map((site, i) => {
      let polygon = region;
      for (let j = 0; j < sites.length && polygon.length; j += 1) {
        if (j === i) continue;
        const other = sites[j];
        polygon = clip(polygon, 2 * (other.x - site.x), 2 * (other.y - site.y),
          other.x * other.x + other.y * other.y - other.w - (site.x * site.x + site.y * site.y - site.w), j);
      }
      return polygon;
    });
  }

  // Move the sites and tune their weights until every field has its share of the region.
  function solve(region, seeds, values, {settle = 40, tolerance = .001, limit = 900} = {}) {
    const total = values.reduce((sum, value) => sum + value, 0), whole = area(region);
    const target = values.map(value => value / total * whole);
    const sites = seeds.map(seed => ({...seed}));
    let polygons = [];
    for (let step = 0; step < limit; step += 1) {
      polygons = cells(region, sites);
      const areas = polygons.map(polygon => polygon.length ? area(polygon) : 0);
      const error = Math.max(...areas.map((value, i) => Math.abs(value - target[i]) / target[i]));
      if (step >= settle && error < tolerance) return {sites, polygons, error};
      sites.forEach((site, i) => {
        const polygon = polygons[i];
        if (!polygon.length) {
          // Squeezed out: lift the weight until the site owns its own position again.
          site.w = Math.max(...sites.map((other, j) => j === i ? -Infinity : other.w - (other.x - site.x) ** 2 - (other.y - site.y) ** 2)) + target[i] / Math.PI;
          if (step < settle) { const middle = centroid(region); site.x += (middle[0] - site.x) * .1; site.y += (middle[1] - site.y) * .1; }
          return;
        }
        // How fast the area grows with the weight: shared border length over twice the distance.
        let slope = 0;
        for (let k = 0; k < polygon.length; k += 1) {
          const [x, y, tag] = polygon[k], next = polygon[(k + 1) % polygon.length];
          if (tag >= 0) slope += Math.hypot(next[0] - x, next[1] - y) / (2 * Math.hypot(sites[tag].x - site.x, sites[tag].y - site.y) || 1);
        }
        if (slope > 0) {
          const move = (target[i] - areas[i]) / slope * .6;
          site.next = site.w + Math.max(-.05, Math.min(.05, move));
        }
        if (step < settle) { const [x, y] = centroid(polygon); site.nx = site.x + (x - site.x) * .45; site.ny = site.y + (y - site.y) * .45; }
      });
      for (const site of sites) {
        if (site.next !== undefined) { site.w = site.next; delete site.next; }
        if (site.nx !== undefined) { site.x = site.nx; site.y = site.ny; delete site.nx; delete site.ny; }
      }
    }
    polygons = cells(region, sites);
    return {sites, polygons, error: Math.max(...polygons.map((polygon, i) => Math.abs((polygon.length ? area(polygon) : 0) - target[i]) / target[i]))};
  }

  const inside = (polygon, x, y) => {
    let sign = 0;
    for (let i = 0; i < polygon.length; i += 1) {
      const from = polygon[i], to = polygon[(i + 1) % polygon.length];
      const side = (to[0] - from[0]) * (y - from[1]) - (to[1] - from[1]) * (x - from[0]);
      if (Math.abs(side) < 1e-12) continue;
      if (sign && Math.sign(side) !== sign) return false;
      sign = Math.sign(side);
    }
    return true;
  };
  // The largest box of a given shape that fits a convex field, kept near the middle.
  // width and height describe the box at scale 1; the answer never exceeds `cap`.
  function fitBox(polygon, width, height, cap) {
    if (!polygon.length) return null;
    const middle = centroid(polygon);
    const xs = polygon.map(point => point[0]), ys = polygon.map(point => point[1]);
    const left = Math.min(...xs), top = Math.min(...ys), w = Math.max(...xs) - left, h = Math.max(...ys) - top;
    const reach = (x, y) => {
      if (!inside(polygon, x, y)) return 0;
      let low = 0, high = cap;
      const fits = scale => [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([a, b]) => inside(polygon, x + a * width * scale / 2, y + b * height * scale / 2));
      if (fits(cap)) return cap;
      for (let i = 0; i < 12; i += 1) { const scale = (low + high) / 2; if (fits(scale)) low = scale; else high = scale; }
      return low;
    };
    let best = null;
    const consider = (x, y) => {
      const scale = reach(x, y);
      const score = scale / cap - .35 * Math.hypot(x - middle[0], y - middle[1]);
      if (scale > 0 && (!best || score > best.score)) best = {x, y, scale, score};
    };
    consider(middle[0], middle[1]);
    for (let i = 1; i < 10; i += 1) for (let j = 1; j < 10; j += 1) consider(left + w * i / 10, top + h * j / 10);
    return best && {x: best.x, y: best.y, scale: best.scale};
  }

  return {area, centroid, clip, chordOffset, split, cells, solve, fitBox, inside, FULL};
});
