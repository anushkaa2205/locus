import mumbai from './mumbai.js';
import delhi from './delhi.js';
import bengaluru from './bengaluru.js';
import kolkata from './kolkata.js';
import jalandhar from './jalandhar.js';
import jamshedpur from './jamshedpur.js';

/*
 * The city registry: every fact about a city lives in its own module here.
 * Adding a city is a data change: write its module and add it to LIST.
 *
 * Every city is drawn on the same map plane, so the relief camera works unchanged:
 * the plane spans BOUNDS (x east, y south, in map units) and each city's outline is
 * scaled to fit inside it with a margin.
 */
export const BOUNDS = { x0: -0.9, x1: 3.3, y0: -0.4, y1: 5.2 };
const MARGIN = 0.3;

const LIST = [mumbai, delhi, bengaluru, kolkata, jalandhar, jamshedpur];

function projectionFor(c) {
  if (c.projection) return c.projection;
  const { latMin, latMax, lonMin, lonMax } = c.bbox;
  const cos = Math.cos((((latMin + latMax) / 2) * Math.PI) / 180);
  const w = BOUNDS.x1 - BOUNDS.x0 - 2 * MARGIN;
  const h = BOUNDS.y1 - BOUNDS.y0 - 2 * MARGIN;
  const k = Math.min(h / (latMax - latMin), w / ((lonMax - lonMin) * cos)); // units per degree of latitude
  const cx = (BOUNDS.x0 + BOUNDS.x1) / 2;
  const cy = (BOUNDS.y0 + BOUNDS.y1) / 2;
  return { lon0: (lonMin + lonMax) / 2 - cx / (k * cos), lat0: (latMin + latMax) / 2 + cy / k, kx: k * cos, ky: k };
}

function finish(c) {
  const pr = projectionFor(c);
  const project = (lon, lat) => [(lon - pr.lon0) * pr.kx, (pr.lat0 - lat) * pr.ky];
  const kmToUnits = pr.ky / 111; // one unit of latitude-scale per 111 km per degree
  const districts = Object.fromEntries(Object.entries(c.districts).map(([code, d]) => [code, { ...d, cityId: c.id }]));
  return {
    ...c,
    districts,
    project,
    geo: {
      outline: c.outline.map(([lon, lat]) => project(lon, lat)),
      lakes: (c.lakes || []).map((l) => ({ name: l.name, c: project(l.lon, l.lat), rx: l.rx * kmToUnits, ry: l.ry * kmToUnits, rot: l.rot || 0 })),
      rivers: (c.rivers || []).map((r) => ({ name: r.name, w: r.w * kmToUnits, pts: r.pts.map(([lon, lat]) => project(lon, lat)) })),
    },
    trails: (c.trails || []).map((t) => ({ ...t, cityId: c.id })),
  };
}

export const CITIES = LIST.map(finish);
export const cityById = Object.fromEntries(CITIES.map((c) => [c.id, c]));
export const DEFAULT_CITY = 'mumbai';
// "six", for copy that says how many cities LOCUS knows by heart
export const CITY_COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][CITIES.length] || String(CITIES.length);

// Every district of every city, keyed by its (globally unique) code.
export const ALL_DISTRICTS = Object.assign({}, ...CITIES.map((c) => c.districts));
export const cityOfDistrict = (code) => ALL_DISTRICTS[code]?.cityId || null;

export const inCity = (city, { lat, lon }) => {
  const b = city.bbox;
  return lat > b.latMin && lat < b.latMax && lon > b.lonMin && lon < b.lonMax;
};

// Find a city named in free text ("quiet places in delhi", "bangalore", "calcutta").
const ALIASES = { mumbai: ['mumbai', 'bombay'], delhi: ['delhi', 'new delhi', 'dilli'], bengaluru: ['bengaluru', 'bangalore', 'blr'], kolkata: ['kolkata', 'calcutta'], jalandhar: ['jalandhar', 'jullundur'], jamshedpur: ['jamshedpur', 'tatanagar', 'tata nagar'] };
export function cityInText(text) {
  const t = ` ${text.toLowerCase()} `;
  return CITIES.find((c) => (ALIASES[c.id] || [c.name.toLowerCase()]).some((a) => new RegExp(`\\b${a}\\b`).test(t))) || null;
}
export const cityMatches = (q) => {
  const s = q.trim().toLowerCase();
  if (!s) return CITIES;
  return CITIES.filter((c) => c.name.toLowerCase().startsWith(s) || (ALIASES[c.id] || []).some((a) => a.startsWith(s)) || c.state.toLowerCase().includes(s));
};
