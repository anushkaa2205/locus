import { useEffect, useState, useSyncExternalStore } from 'react';
import { PLACES, registerExternal } from '../data/places.js';
import { CITIES, inCity } from '../data/cities/index.js';

/*
 * "Near me": real places around the visitor, anywhere, from OpenStreetMap (Overpass API).
 *
 * Privacy: the position is rounded to 3 decimals (about 100 m) the moment it is read, kept
 * only in memory and sessionStorage (gone when the tab closes), never in localStorage or a URL.
 * The rounded point is what goes to Overpass.
 *
 * Honesty: OpenStreetMap says what a place is (a park, a library, a temple), not how it feels.
 * The six readings are estimated from that kind, plus a few real tags, and every page that
 * shows such a place says so. Nothing is randomised or invented.
 */

const r3 = (n) => Math.round(n * 1000) / 1000;
export const RADII = [1, 2, 5, 10];

/* ───────── Where the visitor is ───────── */
const SS_HERE = 'locus:here';
const readHere = () => {
  try {
    const h = JSON.parse(sessionStorage.getItem(SS_HERE));
    return h && Number.isFinite(h.lat) && Number.isFinite(h.lon) ? h : null;
  } catch {
    return null;
  }
};
let snap = (() => {
  const here = readHere();
  return { here, status: here ? 'ready' : 'idle' };
})();
const subs = new Set();
const emit = (patch) => {
  snap = { ...snap, ...patch };
  subs.forEach((f) => f());
};
const subscribe = (f) => (subs.add(f), () => subs.delete(f));
export const useHere = () => useSyncExternalStore(subscribe, () => snap);
export const getHere = () => snap.here;
export const getLocateStatus = () => snap.status;

// Ask the browser where we are. Call it from something the person did (a tap or a submit).
// Resolves to the rounded point, or null with snap.status saying why.
export function locate() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      emit({ status: 'unsupported' });
      return resolve(null);
    }
    emit({ status: 'locating' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const here = { lat: r3(pos.coords.latitude), lon: r3(pos.coords.longitude), at: Date.now() };
        try {
          sessionStorage.setItem(SS_HERE, JSON.stringify(here));
        } catch {
          /* private mode: fine, it lives in memory */
        }
        emit({ here, status: 'ready' });
        resolve(here);
      },
      (err) => {
        emit({ status: err.code === 1 ? 'denied' : 'error' });
        resolve(null);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 }
    );
  });
}
export function forgetHere() {
  try {
    sessionStorage.removeItem(SS_HERE);
  } catch {
    /* nothing to forget */
  }
  emit({ here: null, status: 'idle' });
}

// The LOCUS city the visitor is standing in, if any (for trails and photographs).
export const cityAt = (pt) => (pt ? CITIES.find((c) => inCity(c, pt)) || null : null);

/* ───────── What OpenStreetMap calls things → how they tend to feel ─────────
 * a: [noise, crowd, social, nature, light, open], pop (0 hidden … 1 famous), price (0 free … 4),
 * rhythm (a key of RHYTHMS in data/places.js), activities (moods.js vocabulary). */
const K = (kind, a, pop, price, rhythm, activities) => ({ kind, a, pop, price, rhythm, activities });
const KINDS = {
  'leisure=park': K('Park', [0.3, 0.4, 0.35, 0.85, 0.85, 1], 0.45, 0, 'ground', ['walking', 'relaxing', 'nature']),
  'leisure=garden': K('Garden', [0.2, 0.3, 0.25, 0.9, 0.85, 1], 0.4, 0, 'ground', ['walking', 'relaxing', 'nature', 'thinking']),
  'leisure=nature_reserve': K('Nature reserve', [0.1, 0.15, 0.1, 1, 0.9, 1], 0.3, 0, 'forest', ['walking', 'nature', 'solitude', 'exploring']),
  'natural=beach': K('Beach', [0.45, 0.5, 0.45, 0.7, 1, 1], 0.6, 0, 'beach', ['walking', 'relaxing', 'nature']),
  'natural=peak': K('Hilltop', [0.1, 0.15, 0.15, 0.9, 1, 1], 0.3, 0, 'lookout', ['walking', 'exploring', 'solitude', 'thinking']),
  'natural=water': K('Water', [0.2, 0.3, 0.25, 0.8, 0.95, 1], 0.4, 0, 'promenade', ['walking', 'relaxing', 'thinking', 'nature']),
  'tourism=viewpoint': K('Viewpoint', [0.25, 0.35, 0.25, 0.6, 1, 1], 0.5, 0, 'lookout', ['photography', 'thinking', 'exploring']),
  'tourism=museum': K('Museum', [0.2, 0.45, 0.3, 0.1, 0.6, 0.1], 0.6, 1, 'gallery', ['art', 'culture', 'architecture']),
  'tourism=gallery': K('Gallery', [0.15, 0.3, 0.25, 0.05, 0.75, 0.05], 0.35, 0, 'gallery', ['art', 'thinking', 'making']),
  'tourism=attraction': K('Landmark', [0.5, 0.65, 0.45, 0.4, 0.8, 0.7], 0.75, 1, 'heritage', ['exploring', 'culture', 'photography']),
  'amenity=cafe': K('Café', [0.45, 0.5, 0.5, 0.15, 0.6, 0.25], 0.45, 1, 'cafe', ['coffee', 'reading', 'working', 'socializing']),
  'amenity=library': K('Library', [0.05, 0.3, 0.1, 0.1, 0.65, 0], 0.35, 0, 'library', ['reading', 'thinking', 'working', 'solitude']),
  'amenity=place_of_worship': K('Place of worship', [0.3, 0.4, 0.3, 0.25, 0.55, 0.4], 0.45, 0, 'temple', ['culture', 'community', 'thinking', 'architecture']),
  'amenity=arts_centre': K('Arts centre', [0.4, 0.45, 0.55, 0.1, 0.6, 0.2], 0.4, 1, 'studio', ['art', 'making', 'community']),
  'amenity=theatre': K('Theatre', [0.6, 0.6, 0.5, 0.05, 0.35, 0], 0.55, 2, 'venue', ['music', 'culture', 'art']),
  'amenity=cinema': K('Cinema', [0.55, 0.6, 0.35, 0, 0.1, 0], 0.6, 2, 'venue', ['culture']),
  'amenity=marketplace': K('Market', [0.85, 0.9, 0.75, 0.15, 0.75, 0.7], 0.6, 1, 'market', ['exploring', 'food', 'culture']),
  'amenity=bar': K('Bar', [0.8, 0.75, 0.85, 0.1, 0.3, 0.15], 0.55, 2, 'bar', ['socializing', 'music', 'food']),
  'amenity=pub': K('Pub', [0.75, 0.7, 0.85, 0.1, 0.35, 0.2], 0.55, 2, 'bar', ['socializing', 'music', 'food']),
  'amenity=food_court': K('Food court', [0.75, 0.8, 0.6, 0.05, 0.7, 0.2], 0.55, 1, 'canteen', ['food', 'socializing']),
  'amenity=community_centre': K('Community centre', [0.45, 0.45, 0.7, 0.15, 0.6, 0.2], 0.3, 0, 'studio', ['community', 'socializing', 'making']),
  'shop=books': K('Bookshop', [0.15, 0.3, 0.2, 0.05, 0.6, 0], 0.35, 1, 'library', ['reading', 'thinking']),
  'historic=monument': K('Monument', [0.3, 0.45, 0.3, 0.35, 0.9, 0.9], 0.55, 0, 'heritage', ['architecture', 'exploring', 'culture', 'photography']),
  'historic=ruins': K('Ruins', [0.15, 0.25, 0.15, 0.6, 0.9, 1], 0.35, 0, 'heritage', ['architecture', 'exploring', 'thinking', 'photography']),
  'historic=fort': K('Fort', [0.25, 0.4, 0.25, 0.5, 0.9, 0.9], 0.55, 1, 'heritage', ['architecture', 'exploring', 'culture', 'photography']),
  'historic=castle': K('Castle', [0.3, 0.5, 0.3, 0.45, 0.85, 0.75], 0.65, 1, 'heritage', ['architecture', 'exploring', 'culture', 'photography']),
  'historic=archaeological_site': K('Archaeological site', [0.15, 0.25, 0.15, 0.6, 0.9, 1], 0.35, 1, 'heritage', ['architecture', 'exploring', 'thinking']),
};
const WORSHIP = { hindu: 'Temple', muslim: 'Mosque', christian: 'Church', sikh: 'Gurdwara', buddhist: 'Buddhist temple', jain: 'Jain temple', jewish: 'Synagogue', zoroastrian: 'Fire temple' };
const WATER = { lake: 'Lake', pond: 'Pond', reservoir: 'Reservoir', river: 'River', lagoon: 'Lagoon', canal: 'Canal' };

const kindOf = (t) => {
  for (const key of ['leisure', 'natural', 'tourism', 'amenity', 'shop', 'historic']) {
    const k = KINDS[`${key}=${t[key]}`];
    if (k) return k;
  }
  return null;
};
const clamp = (v) => Math.max(0, Math.min(1, v));
const commonsFile = (t) => {
  const v = t.wikimedia_commons || (/commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/.exec(t.image || '') || [])[1];
  return v && /^File:/i.test(v) ? decodeURIComponent(v.replace(/_/g, ' ')) : null;
};
const fileUrl = (file, w) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.slice(5))}?width=${w}`;

// One Overpass element → a LOCUS place (or null if it is not something LOCUS lists).
export function toPlace(el) {
  const t = el.tags || {};
  if (!t.name || t.access === 'private' || t.access === 'no') return null;
  const k = kindOf(t);
  if (!k) return null;
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  let [noise, crowd, social, nature, light, open] = k.a;
  let { pop, price } = k;
  // a few real tags nudge the estimate
  if (t.wikipedia || t.wikidata) pop = Math.max(pop, 0.7);
  if (t.tourism === 'attraction' && k.kind !== 'Landmark') pop = Math.min(0.9, pop + 0.15);
  if (t.fee === 'no') price = 0;
  else if (t.fee === 'yes' && price === 0) price = 1;
  if (t.indoor === 'yes' || t.covered === 'yes') open = Math.min(open, 0.3);
  if (t.outdoor_seating === 'yes') open = Math.max(open, 0.55);
  if (t.amenity === 'cafe' && t.internet_access && t.internet_access !== 'no') noise = Math.min(noise, 0.4);
  const kind = t.amenity === 'place_of_worship' ? WORSHIP[t.religion] || k.kind : t.natural === 'water' ? WATER[t.water] || k.kind : k.kind;
  const type = el.type[0]; // n, w, r
  const facts = [];
  if (t.cuisine) facts.push(`Serves ${t.cuisine.replace(/_/g, ' ').replace(/;/g, ', ')}.`);
  if (t.opening_hours) facts.push(`Hours listed on OpenStreetMap: ${t.opening_hours}.`);
  const file = commonsFile(t);
  return {
    id: `osm-${type}${el.id}`,
    code: `OSM·${String(el.id % 100).padStart(2, '0')}`,
    name: t.name,
    kind,
    cityId: null,
    lat,
    lon,
    attrs: { noise: clamp(noise), crowd: clamp(crowd), social: clamp(social), nature: clamp(nature), light: clamp(light), open: clamp(open) },
    pop: clamp(pop),
    price,
    rhythm: k.rhythm,
    activities: k.activities,
    note: facts.join(' '),
    district: t['addr:suburb'] || t['addr:neighbourhood'] || t['addr:city'] || '',
    source: 'osm',
    estimated: true,
    basis: k.kind,
    osmUrl: `https://www.openstreetmap.org/${{ n: 'node', w: 'way', r: 'relation' }[type]}/${el.id}`,
    photo: file ? fileUrl(file, 1400) : null,
    photoSm: file ? fileUrl(file, 720) : null,
    photoSubject: file ? t.name : null,
    photoPage: file ? `https://commons.wikimedia.org/wiki/${encodeURIComponent(file.replace(/ /g, '_'))}` : null,
  };
}

/* ───────── Overpass ───────── */
// The public Overpass servers are shared and sometimes full: try them in turn, backing off.
const ENDPOINTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const PLAN = [
  [0, 0],
  [1, 0],
  [0, 1500],
  [1, 3000],
  [0, 6000],
];
const FILTERS = [
  '["leisure"~"^(park|garden|nature_reserve)$"]',
  '["natural"~"^(beach|peak|water)$"]',
  '["tourism"~"^(viewpoint|museum|gallery|attraction)$"]',
  '["amenity"~"^(cafe|library|place_of_worship|arts_centre|theatre|cinema|marketplace|bar|pub|food_court|community_centre)$"]',
  '["shop"="books"]',
  '["historic"~"^(monument|ruins|fort|castle|archaeological_site)$"]',
];

const wait = (ms, signal) =>
  new Promise((res, rej) => {
    if (!ms) return res();
    const t = setTimeout(res, ms);
    signal?.addEventListener('abort', () => (clearTimeout(t), rej(signal.reason)), { once: true });
  });

// stop a request after 30 s, or when the page no longer needs it
const limit = (signal) => (AbortSignal.any && AbortSignal.timeout ? (signal ? AbortSignal.any([signal, AbortSignal.timeout(30000)]) : AbortSignal.timeout(30000)) : signal);

async function overpass(query, signal) {
  let last;
  for (const [i, delay] of PLAN) {
    await wait(delay, signal);
    try {
      const r = await fetch(ENDPOINTS[i], { method: 'POST', body: new URLSearchParams({ data: query }), signal: limit(signal) });
      if (!r.ok) throw new Error(`Overpass ${r.status}`);
      const j = await r.json(); // a server in trouble can answer 200 with an HTML error page
      if (j.remark && /runtime error|timed out|out of memory/i.test(j.remark)) throw new Error(j.remark);
      return j.elements || [];
    } catch (e) {
      if (signal?.aborted) throw e;
      last = e;
    }
  }
  throw last || new Error('Overpass unavailable');
}

const SS_CACHE = 'locus:near:';
const TTL = 30 * 60 * 1000;

// Named places of the kinds above within radiusKm of a point, as LOCUS places (registered
// so their pages resolve). Cached per rounded point and radius for half an hour.
export async function fetchNearby({ lat, lon, radiusKm }, signal) {
  lat = r3(lat);
  lon = r3(lon);
  const key = `${SS_CACHE}${lat},${lon},${radiusKm}`;
  try {
    const c = JSON.parse(sessionStorage.getItem(key));
    if (c && Date.now() - c.at < TTL) return c.places.map(registerExternal);
  } catch {
    /* no cache */
  }
  const m = Math.round(radiusKm * 1000);
  const body = FILTERS.map((f) => `nwr(around:${m},${lat},${lon})${f}["name"];`).join('');
  const els = await overpass(`[out:json][timeout:25];(${body});out center tags 500;`, signal);
  const seen = new Map();
  for (const el of els) {
    const p = toPlace(el);
    if (!p) continue;
    // the same park is often both an area and a point: keep one per name and kind nearby
    const dup = `${p.name.toLowerCase()}|${p.kind}`;
    const prev = seen.get(dup);
    if (prev && km(prev, p) < 0.3) continue;
    seen.set(dup, p);
  }
  const places = [...seen.values()];
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), places }));
  } catch {
    /* cache is optional */
  }
  return places.map(registerExternal);
}

// One element by its LOCUS id (osm-n123), for a place page opened from a link.
export async function fetchOne(id, signal) {
  const m = /^osm-([nwr])(\d+)$/.exec(id);
  if (!m) return null;
  const type = { n: 'node', w: 'way', r: 'relation' }[m[1]];
  const els = await overpass(`[out:json][timeout:25];${type}(${m[2]});out center tags;`, signal);
  const p = els[0] && toPlace(els[0]);
  return p ? registerExternal(p) : null;
}

function km(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// LOCUS's own venues within the radius (when the visitor is in one of its cities).
const curatedNear = (here, radiusKm) => PLACES.filter((p) => !p.archived && km(here, p) <= radiusKm);

// Everything around a point: LOCUS venues first, then OpenStreetMap places.
// Returns { status: idle | loading | ready | error, places, error, retry }.
export function useNearby(here, radiusKm) {
  const key = here ? `${here.lat},${here.lon},${radiusKm}` : '';
  const [nonce, setNonce] = useState(0);
  const [res, setRes] = useState({ key: '', status: 'idle', places: [], error: null });
  useEffect(() => {
    if (!key) return undefined;
    const ac = new AbortController();
    let live = true;
    const mine = curatedNear(here, radiusKm);
    setRes({ key, status: 'loading', places: mine, error: null });
    fetchNearby({ ...here, radiusKm }, ac.signal)
      .then((osm) => live && setRes({ key, status: 'ready', places: [...mine, ...osm], error: null }))
      .catch((e) => live && !ac.signal.aborted && setRes({ key, status: 'error', places: mine, error: e }));
    return () => {
      live = false;
      ac.abort();
    };
    // here and radiusKm are captured through key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce]);
  const retry = () => setNonce((n) => n + 1);
  if (!key) return { status: 'idle', places: [], error: null, retry };
  return res.key === key ? { ...res, retry } : { status: 'loading', places: curatedNear(here, radiusKm), error: null, retry };
}
