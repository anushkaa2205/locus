// A hand-traced, simplified outline of Mumbai (island city + suburbs), in lon/lat.
// Projected to map units where 1 unit = 10 km, x east, y south.
const LON0 = 72.77;
const LAT0 = 19.29;
export const project = (lon, lat) => [(lon - LON0) * 10.5, (LAT0 - lat) * 11.1];

const COAST_LL = [
  [72.86, 19.285], [72.83, 19.28], [72.805, 19.25], [72.795, 19.215], [72.79, 19.195],
  [72.8, 19.165], [72.808, 19.14], [72.812, 19.125], [72.82, 19.1], [72.824, 19.075],
  [72.82, 19.058], [72.817, 19.047], [72.826, 19.043], [72.838, 19.038], [72.842, 19.03],
  [72.825, 19.022], [72.815, 19.012], [72.813, 18.995], [72.81, 18.978], [72.806, 18.965],
  [72.797, 18.956], [72.793, 18.946], [72.8, 18.944], [72.812, 18.953], [72.82, 18.95],
  [72.824, 18.94], [72.822, 18.925], [72.815, 18.905], [72.808, 18.892], [72.815, 18.888],
  [72.826, 18.9], [72.832, 18.915], [72.837, 18.926], [72.842, 18.94], [72.846, 18.957],
  [72.855, 18.975], [72.862, 18.995], [72.872, 19.015], [72.893, 19.012], [72.915, 18.995],
  [72.94, 19.0], [72.955, 19.02], [72.945, 19.045], [72.935, 19.07], [72.94, 19.1],
  [72.95, 19.13], [72.962, 19.16], [72.972, 19.19], [72.968, 19.225], [72.94, 19.26],
  [72.9, 19.275],
];
export const COAST = COAST_LL.map(([a, b]) => project(a, b));

// Inland water, as ellipses: [lon, lat, radius x (units), radius y (units), rotation]
export const LAKES = [
  { name: 'Powai Lake', c: project(72.905, 19.127), rx: 0.11, ry: 0.07, rot: -0.4 },
  { name: 'Vihar Lake', c: project(72.912, 19.152), rx: 0.13, ry: 0.06, rot: 0.3 },
  { name: 'Tulsi Lake', c: project(72.918, 19.19), rx: 0.06, ry: 0.04, rot: 0.2 },
];

export const WATER_LABELS = [
  { name: 'Arabian Sea', p: project(72.74, 19.03) },
  { name: 'Back Bay', p: project(72.818, 18.935) },
  { name: 'Mahim Bay', p: project(72.83, 19.03) },
  { name: 'Thane Creek', p: project(72.985, 19.12) },
];

// Bounds of the map plane (with sea margin)
export const BOUNDS = { x0: -0.9, x1: 3.3, y0: -0.4, y1: 5.2 };
