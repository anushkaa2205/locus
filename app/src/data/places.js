import photoMap from './photo-map.json';
import credits from './credits.json';
import { CITIES, cityById, ALL_DISTRICTS, cityOfDistrict, DEFAULT_CITY } from './cities/index.js';

// Invented venues in real neighbourhoods of each city (see data/cities). All readings, prices and
// notes are illustrative sample data for a portfolio project, not claims about real businesses.
export const DISTRICTS = ALL_DISTRICTS;
export const districtsOf = (cityId) => cityById[cityId]?.districts || {};

// The city the visitor is browsing. The store sets it; ranking and lists read it.
let current = null;
export const setCurrentCity = (id) => {
  current = cityById[id] ? id : null;
};
export const currentCityId = () => current;

// Time slots for the daily rhythm (PRD 5.8).
export const SLOTS = [
  { key: 'early', label: 'Early morning', hours: '6–9 am' },
  { key: 'morning', label: 'Morning', hours: '9 am–12' },
  { key: 'afternoon', label: 'Afternoon', hours: '12–4 pm' },
  { key: 'evening', label: 'Evening', hours: '4–8 pm' },
  { key: 'night', label: 'Night', hours: '8 pm–late' },
];

// Typical crowd shape per kind of place, per slot (null = closed), plus how the
// atmosphere shifts between morning and evening. These are curated patterns, not live data.
export const RHYTHMS = {
  cafe: { curve: [0.3, 0.6, 0.75, 0.6, 0.3], am: 'Regulars and laptops, the coffee machine the loudest thing in the room.', pm: 'Friends after work; the volume rises and seats go fast.' },
  bar: { curve: [null, null, 0.15, 0.55, 0.95], am: 'Closed in the morning.', pm: 'Fills after eight; quieter on weeknights before nine.' },
  club: { curve: [null, null, null, 0.15, 1], am: 'Closed in the morning.', pm: 'Doors at nine, properly busy after midnight.' },
  venue: { curve: [null, null, null, 0.35, 1], am: 'Closed in the morning.', pm: 'Busy only on show nights; check the listings.' },
  forest: { curve: [0.6, 0.45, 0.2, 0.25, null], am: 'Birdsong, mist on the path, walkers out early before the heat.', pm: 'Heat and stillness; gates close at dusk.' },
  promenade: { curve: [0.5, 0.2, 0.15, 0.95, 0.7], am: 'Joggers and walkers, sea air, half the benches free.', pm: 'Everyone comes for the sunset; shoulder to shoulder by seven.' },
  beach: { curve: [0.35, 0.25, 0.2, 1, 0.55], am: 'Wide wet sand, dog walkers, almost empty.', pm: 'Families, stalls and kites; loud and joyful until late.' },
  gallery: { curve: [null, 0.3, 0.6, 0.5, null], am: 'Often just you and the guard after opening.', pm: 'Busier at openings and weekends.' },
  library: { curve: [null, 0.5, 0.85, 0.6, null], am: 'First seats by the windows go by ten.', pm: 'Students after classes; still quiet.' },
  market: { curve: [1, 0.7, 0.4, 0.5, 0.2], am: 'At its loudest and best before seven: trucks, garlands, bargaining.', pm: 'Winding down; stalls packing up.' },
  nightfood: { curve: [null, 0.2, 0.3, 0.75, 1], am: 'Mostly shuttered.', pm: 'Smoke, lanterns and long queues after dark.' },
  heritage: { curve: [0.25, 0.4, 0.45, 0.6, 0.2], am: 'Residents sweeping steps, soft light on the facades.', pm: 'A few photo walks; lamps come on early.' },
  cowork: { curve: [null, 0.7, 0.9, 0.55, 0.15], am: 'Fills from ten; quiet focus.', pm: 'Thins out after six.' },
  studio: { curve: [null, 0.45, 0.6, 0.75, null], am: 'Open sessions, room to spread out.', pm: 'Evening classes; booked out on weekends.' },
  temple: { curve: [0.75, 0.35, 0.15, 0.55, 0.25], am: 'Bells and morning prayers; pilgrims at the steps.', pm: 'Evening aarti brings a gentle crowd.' },
  canteen: { curve: [0.85, 0.9, 0.95, 0.6, 0.25], am: 'Breakfast rush; shared tables, quick service.', pm: 'Calmer, with an early close.' },
  ground: { curve: [0.9, 0.3, 0.2, 0.95, 0.35], am: 'Morning walkers, yoga circles, cricket nets.', pm: 'Matches everywhere and the old-timers on their benches.' },
  lookout: { curve: [0.4, 0.2, 0.15, 0.7, 0.55], am: 'Joggers and the odd fisherman.', pm: 'Lights coming on across the water; couples and wind.' },
};

const PRICE = ['Free', 'Under ₹300', '₹300–800', '₹800–2,000', '₹2,000+'];
// Estimated (OpenStreetMap) places can be anywhere, so their guessed price carries no currency.
const EST_PRICE = ['Free', 'Low cost', 'Mid-price', 'Pricey', 'Expensive'];
export const priceLabel = (n, estimated = false) => (estimated ? EST_PRICE : PRICE)[n] ?? (estimated ? EST_PRICE : PRICE)[1];
export const priceSigns = (n) => (n === 0 ? 'Free' : '₹'.repeat(n));


// Venues are invented, so photographs show the real Mumbai subject nearest to each one.
// Venues are invented, so photographs show the real subject nearest to each one.
// The subject (from credits.json) is used as alt text and on the credits page.
const PHOTO_OF = {
  ...photoMap,
  'chg-1': 'marine-drive',
  'bnd-1': 'bandstand',
  'wrl-1': 'sea-link',
  'mlb-1': 'banganga',
  'col-3': 'colaba',
  'frt-1': 'fort',
  'juh-1': 'juhu',
  'kgh-1': 'kala-ghoda',
  'grg-1': 'khotachiwadi',
  'pwi-1': 'powai',
  'brv-2': 'sgnp',
  'vsv-1': 'versova',
};

// A photograph exists once its credit is recorded (scripts/fetch-photos.mjs writes both).
export const photoOk = (slug) => !!(slug && credits[slug]);
// The picture for a mood in a city, falling back to the mood's own (Mumbai) photograph.
export function moodPhoto(mood, cityId = current) {
  const slug = cityById[cityId]?.moodPhotos?.[mood.id];
  return photoOk(slug) ? slug : mood.photo;
}

// Curated-data check dates, spread across the autumn (illustrative).
const CHECKED = ['2026-09-14', '2026-10-02', '2026-10-19', '2026-11-05', '2026-11-21', '2026-12-03'];

export const cityIdOf = (p) => (cityById[p.cityId] ? p.cityId : cityOfDistrict(p.districtCode) || DEFAULT_CITY);

export function buildPlace(p) {
  const cityId = cityIdOf(p);
  const city = cityById[cityId];
  const [x, y] = city.project(p.lon, p.lat);
  const slug = PHOTO_OF[p.id];
  const photo = p.photoUrl || (slug ? `/photos/${slug}.jpg` : null);
  const photoSm = p.photoUrl || (slug ? `/photos/sm/${slug}.jpg` : null);
  const photoSubject = p.photoUrl ? p.name : slug ? credits[slug]?.subject || p.name : null;
  const d = DISTRICTS[p.districtCode];
  return { ...p, cityId, x, y, photo, photoSm, photoSubject, district: d?.name || p.district || city.name, districtPhoto: photoOk(d?.photo) ? `/photos/sm/${d.photo}.jpg` : null };
}

const counters = {};
export const SEED_PLACES = CITIES.flatMap((city) => city.places.map(([d, name, kind, lon, lat, noise, crowd, social, nature, light, open, pop, price, rhythm, activities, note], i) => {
  counters[d] = (counters[d] || 0) + 1;
  const id = `${d.toLowerCase()}-${counters[d]}`;
  return {
    id,
    code: `${d}·${String(counters[d] * 7 + i).padStart(2, '0')}`,
    name,
    kind,
    cityId: city.id,
    districtCode: d,
    lon,
    lat,
    attrs: { noise, crowd, social, nature, light, open },
    pop,
    price,
    rhythm,
    activities,
    note,
    checked: CHECKED[i % CHECKED.length],
    source: 'curated',
  };
}));

// The live list. The store replaces its contents when admins edit places, so every
// module that imports PLACES / placeById sees the same, current data.
export const PLACES = SEED_PLACES.map(buildPlace);
export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));

export function replacePlaces(list) {
  PLACES.length = 0;
  list.forEach((p) => PLACES.push(buildPlace(p)));
  Object.keys(placeById).forEach((k) => delete placeById[k]);
  PLACES.forEach((p) => (placeById[p.id] = p));
  Object.values(EXTERNAL).forEach((p) => (placeById[p.id] = p));
}

/* ───────── Real places found near the visitor (OpenStreetMap) ─────────
 * They join placeById (so tiles, place pages, saved lists and collections resolve them) but
 * never PLACES: the relief, admin and city lists stay LOCUS-curated. Ones a person keeps
 * (saves, visits, collects, writes about, opens) are snapshotted so their links survive a reload. */
const EXT_LS = 'locus:osm';
const EXT_MAX = 250;
export const EXTERNAL = {};
export const isExternal = (p) => p?.source === 'osm';

export function registerExternal(p) {
  const b = { ...p, x: null, y: null, district: p.district || 'Near you', districtPhoto: null };
  EXTERNAL[b.id] = b;
  placeById[b.id] = b;
  return b;
}

function readKept() {
  try {
    return JSON.parse(localStorage.getItem(EXT_LS)) || {};
  } catch {
    return {};
  }
}
// Keep a snapshot of an external place once someone does something with it.
export function keepExternal(id) {
  const p = EXTERNAL[id];
  if (!p) return;
  const kept = readKept();
  delete kept[id];
  kept[id] = p;
  const ids = Object.keys(kept);
  ids.slice(0, Math.max(0, ids.length - EXT_MAX)).forEach((k) => delete kept[k]);
  try {
    localStorage.setItem(EXT_LS, JSON.stringify(kept));
  } catch {
    /* storage full: the place still works for this visit */
  }
}
Object.values(readKept()).forEach(registerExternal);

// Places shown to the public (admins can archive a place without breaking old links).
// Scoped to the current city once one is chosen; pass a city id (or null for all) to override.
export const livePlaces = (cityId = current) => PLACES.filter((p) => !p.archived && (!cityId || p.cityId === cityId));
export const cityPlaces = (cityId = current) => PLACES.filter((p) => !cityId || p.cityId === cityId);
