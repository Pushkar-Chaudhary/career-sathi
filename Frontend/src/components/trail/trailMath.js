// Shape of the terraced hill and the switchback trail that climbs it.
// Shared by the WebGL scene and the static SVG version so both match.
export const LAYERS = 11;
export const LAYER_HEIGHT = 0.29;
export const SUMMIT_HEIGHT = LAYERS * LAYER_HEIGHT;
const SWITCHBACKS = 5;
const SAMPLES = 420;

export function radiusAt(level, angle) {
  const taper = Math.max(0, 1 - level / (LAYERS + 0.7));
  const wobble = 1
    + 0.085 * Math.sin(angle * 3 + 1.2 + level * 0.12)
    + 0.045 * Math.sin(angle * 5 - 0.6)
    + 0.035 * Math.sin(angle * 2 + level * 0.35);
  return 3.35 * taper ** 0.84 * wobble;
}

const smooth = (from, to, value) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function rawPoint(u) {
  const level = Math.min(u * LAYERS, LAYERS - 0.001);
  const k = Math.floor(level);
  const f = level - k;
  const angle = Math.PI / 2 + 0.98 * (Math.asin(0.97 * Math.sin(u * SWITCHBACKS * Math.PI - Math.PI / 2)) / 1.326);
  const ledge = (n) => (radiusAt(n, angle) + radiusAt(n + 1, angle)) / 2;
  const last = k === LAYERS - 1;
  // Step up first, then in, so the path never cuts through a terrace.
  const y = (k + 1 + (last ? 0 : smooth(0.58, 0.8, f))) * LAYER_HEIGHT;
  const r = last ? ledge(k) : ledge(k) + (ledge(k + 1) - ledge(k)) * smooth(0.78, 1, f);
  return [r * Math.cos(angle), y + 0.035, r * Math.sin(angle)];
}

export const TRAIL_POINTS = Array.from({ length: SAMPLES + 1 }, (_, i) => rawPoint(i / SAMPLES));

const lengths = TRAIL_POINTS.reduce((sums, point, i) => {
  if (i === 0) return [0];
  const previous = TRAIL_POINTS[i - 1];
  sums.push(sums[i - 1] + Math.hypot(...point.map((value, axis) => value - previous[axis])));
  return sums;
}, []);

// Index of the sample at a fraction (0 to 1) of the walked distance.
export function sampleIndex(fraction) {
  const target = Math.min(1, Math.max(0, fraction)) * lengths[SAMPLES];
  const index = lengths.findIndex((length) => length >= target);
  return index < 0 ? SAMPLES : index;
}

export const pointAt = (fraction) => TRAIL_POINTS[sampleIndex(fraction)];

export const waypointFraction = (index, count) => (count < 2 ? 1 : 0.05 + (0.95 * index) / (count - 1));

const STOPS = [[0, [13, 118, 110]], [0.4, [24, 150, 160]], [0.68, [38, 112, 205]], [0.84, [206, 226, 245]], [1, [255, 255, 255]]];

export function layerColor(index, shade = 1) {
  const t = index / (LAYERS - 1);
  const upper = STOPS.findIndex(([stop]) => stop >= t);
  const [endStop, end] = STOPS[upper];
  const [startStop, start] = STOPS[Math.max(0, upper - 1)];
  const mix = endStop === startStop ? 0 : (t - startStop) / (endStop - startStop);
  // Shaded faces keep a little more blue, so snow reads as snow and not grey stone.
  const tint = shade < 1 ? [shade - 0.04, shade + 0.04, shade + 0.14] : [1, 1, 1];
  const rgb = start.map((value, i) => Math.min(255, Math.round((value + (end[i] - value) * mix) * tint[i])));
  return `rgb(${rgb.join(',')})`;
}
