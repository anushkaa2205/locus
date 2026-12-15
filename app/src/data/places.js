import { project } from './mumbai.js';

// Invented venues in real Mumbai neighbourhoods. All readings, prices and notes are
// illustrative sample data for a portfolio project, not claims about real businesses.
export const DISTRICTS = {
  COL: { name: 'Colaba', photo: 'colaba' },
  FRT: { name: 'Fort', photo: 'fort' },
  KGH: { name: 'Kala Ghoda', photo: 'kala-ghoda' },
  CHG: { name: 'Churchgate', photo: 'marine-drive' },
  MLB: { name: 'Malabar Hill', photo: 'banganga' },
  GRG: { name: 'Girgaon', photo: 'khotachiwadi' },
  BHB: { name: 'Bhendi Bazaar', photo: null },
  BYC: { name: 'Byculla', photo: null },
  LBG: { name: 'Lalbaug', photo: null },
  WRL: { name: 'Worli', photo: 'sea-link' },
  DDR: { name: 'Dadar', photo: null },
  MTG: { name: 'Matunga', photo: null },
  BND: { name: 'Bandra West', photo: 'bandstand' },
  JUH: { name: 'Juhu', photo: 'juhu' },
  VSV: { name: 'Versova', photo: 'versova' },
  PWI: { name: 'Powai', photo: 'powai' },
  BRV: { name: 'Borivali East', photo: 'sgnp' },
};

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
export const priceLabel = (n) => PRICE[n] ?? PRICE[1];
export const priceSigns = (n) => (n === 0 ? 'Free' : '₹'.repeat(n));

// [district, name, kind, lon, lat, noise, crowd, social, nature, light, open, pop, price, rhythm, activities, note]
const RAW = [
  ['COL', 'Sassoon Steps', 'Dock-side bench', 72.826, 18.909, 0.35, 0.3, 0.3, 0.35, 0.75, 0.95, 0.2, 0, 'lookout', ['photography', 'thinking', 'walking'], 'Fishing boats unloading at dawn, gulls, then nothing for hours.'],
  ['COL', 'The Lantern Room', 'Cocktail bar', 72.831, 18.919, 0.55, 0.45, 0.6, 0.05, 0.18, 0.2, 0.55, 3, 'bar', ['socializing', 'music'], 'Twelve seats, brass lamps, a bartender who remembers your last drink.'],
  ['COL', 'Causeway Basement', 'Late-night club', 72.829, 18.914, 0.95, 0.92, 0.95, 0, 0.25, 0.05, 0.85, 3, 'club', ['dancing', 'music', 'socializing'], 'Down a stairwell off the lit-up Causeway: low ceiling, louder speakers, a crowd that arrives after midnight.'],
  ['FRT', 'Reading Room 1898', 'Members library', 72.835, 18.934, 0.05, 0.2, 0.08, 0.1, 0.8, 0.1, 0.15, 1, 'library', ['reading', 'working', 'thinking', 'architecture'], 'An old stone corner building: tall windows, green lamps, a strict silence that somehow feels kind.'],
  ['FRT', 'Ledger & Loaf', 'Bakery café', 72.837, 18.938, 0.4, 0.5, 0.35, 0.1, 0.85, 0.3, 0.6, 2, 'cafe', ['coffee', 'working', 'food', 'reading'], 'Long communal table, fresh pav at eleven, laptops tolerated before noon.'],
  ['FRT', 'Horniman Arcade', 'Covered walk', 72.834, 18.931, 0.5, 0.45, 0.3, 0.2, 0.6, 0.55, 0.4, 0, 'heritage', ['walking', 'architecture', 'photography'], 'Stone arches, office crowds at lunch, empty and echoing by seven.'],
  ['FRT', 'Fountain Bookstall Mezzanine', 'Bookshop café', 72.833, 18.933, 0.3, 0.45, 0.15, 0.05, 0.7, 0.15, 0.3, 1, 'cafe', ['reading', 'coffee', 'thinking'], 'Up a spiral stair above the bookstall: six tables, a slow fan, strangers reading side by side.'],
  ['KGH', 'Wheel & Kiln', 'Pottery studio', 72.832, 18.927, 0.2, 0.15, 0.35, 0.15, 0.7, 0.35, 0.18, 3, 'studio', ['making', 'art'], 'Clay under your nails, a radio on low, two hours that feel like twenty minutes.'],
  ['KGH', 'Rampart Row Gallery', 'Gallery', 72.831, 18.929, 0.1, 0.25, 0.15, 0.05, 0.9, 0.15, 0.5, 0, 'gallery', ['art', 'thinking'], 'White walls, one bench, and nobody hurrying you past the work.'],
  ['KGH', 'Forty Steps Terrace', 'Rooftop bar', 72.833, 18.926, 0.7, 0.75, 0.8, 0.15, 0.5, 0.9, 0.7, 3, 'bar', ['socializing', 'music', 'food'], 'Strings of bulbs, a DJ from nine, the dome of the museum just over the rail.'],
  ['CHG', 'Sea Face Parapet', 'Promenade', 72.823, 18.943, 0.55, 0.8, 0.5, 0.45, 0.85, 1, 0.95, 0, 'promenade', ['walking', 'relaxing', 'thinking'], 'The whole city on one long wall, watching the same sun go down.'],
  ['CHG', 'Oval Maidan Edge', 'Open ground', 72.828, 18.931, 0.45, 0.5, 0.55, 0.6, 0.95, 1, 0.5, 0, 'ground', ['walking', 'architecture', 'community'], 'Cricket in six directions at once, Gothic towers on one side, palms on the other.'],
  ['CHG', 'Station Irani', 'Irani café', 72.826, 18.935, 0.6, 0.55, 0.55, 0.05, 0.65, 0.25, 0.45, 1, 'canteen', ['food', 'coffee', 'culture', 'community'], 'Bentwood chairs, bun maska, the morning rush going past the door.'],
  ['MLB', 'Banganga Ghats', 'Temple tank', 72.795, 18.946, 0.15, 0.15, 0.2, 0.55, 0.7, 0.9, 0.25, 0, 'temple', ['thinking', 'culture', 'walking', 'solitude'], 'Stone steps down to still water, ducks, bells, a city that forgot it was here.'],
  ['MLB', 'Hanging Garden Bench', 'Hilltop garden', 72.805, 18.956, 0.25, 0.35, 0.3, 0.95, 0.85, 0.95, 0.6, 0, 'ground', ['walking', 'relaxing', 'nature'], 'Hedges clipped into animals and a view straight down the bay.'],
  ['MLB', 'Walkeshwar Night Steps', 'Hidden stairway', 72.799, 18.95, 0.1, 0.05, 0.05, 0.4, 0.2, 0.7, 0.08, 0, 'heritage', ['walking', 'exploring', 'solitude'], 'Lamplit stairs between old houses, sea below, nobody else on them.'],
  ['GRG', 'Khotachiwadi Lanes', 'Heritage lanes', 72.818, 18.956, 0.2, 0.15, 0.4, 0.4, 0.6, 0.75, 0.2, 0, 'heritage', ['walking', 'exploring', 'architecture', 'culture'], 'Wooden balconies, painted shutters, a village tucked into the city.'],
  ['GRG', 'Chowpatty Sand', 'Beach', 72.814, 18.954, 0.7, 0.85, 0.8, 0.35, 0.75, 1, 0.9, 1, 'beach', ['food', 'socializing', 'walking'], 'Bhel, balloons, families, and the loudest sunset in South Mumbai.'],
  ['GRG', 'Thakurdwar Tea Room', 'Tea room', 72.822, 18.952, 0.3, 0.25, 0.4, 0.05, 0.35, 0.2, 0.15, 1, 'cafe', ['coffee', 'reading', 'community'], 'Four tables, faded posters, cutting chai that keeps coming.'],
  ['BHB', 'Lantern Lane Iftar Walk', 'Night food lane', 72.833, 18.957, 0.85, 0.95, 0.85, 0.05, 0.45, 0.85, 0.65, 1, 'nightfood', ['food', 'culture', 'community', 'socializing'], 'Smoke over the grills, lanterns strung across the lane, everyone eating standing up.'],
  ['BYC', 'Glasshouse Garden', 'Botanical garden', 72.835, 18.979, 0.2, 0.3, 0.3, 1, 0.75, 0.9, 0.3, 0, 'forest', ['nature', 'walking', 'relaxing', 'photography'], 'A Victorian glasshouse, giant rain trees, and benches nobody seems to know about.'],
  ['LBG', 'Mill Lane Print Works', 'Letterpress studio', 72.836, 18.993, 0.35, 0.2, 0.4, 0.05, 0.75, 0.25, 0.12, 2, 'studio', ['making', 'art', 'architecture'], 'Old mill shed, cast-iron presses, ink-stained aprons and Saturday workshops.'],
  ['WRL', 'Sea Link Lookout', 'Sea wall', 72.817, 19.016, 0.35, 0.3, 0.3, 0.35, 0.8, 1, 0.45, 0, 'lookout', ['walking', 'thinking', 'photography'], 'The bridge lit up across the water, joggers, wind off the sea.'],
  ['WRL', 'Mill Compound Stage', 'Live venue', 72.826, 19.004, 0.92, 0.85, 0.85, 0.05, 0.3, 0.35, 0.75, 3, 'venue', ['music', 'dancing', 'socializing'], 'Old textile mill, new sound system, a crowd that dances on concrete.'],
  ['WRL', 'Desk at Kamala', 'Co-working loft', 72.828, 19.0, 0.15, 0.35, 0.15, 0.1, 0.92, 0.1, 0.3, 2, 'cowork', ['working', 'thinking'], 'Skylights, plugs at every seat, phone calls banished to the stairwell.'],
  ['DDR', 'Phool Gully Dawn Market', 'Flower market', 72.842, 19.019, 0.65, 0.8, 0.7, 0.4, 0.75, 0.7, 0.35, 1, 'market', ['culture', 'photography', 'community', 'exploring'], 'Marigold mountains at five in the morning, porters shouting, the air thick with jasmine.'],
  ['DDR', 'Shivaji Park Katta', 'Neighbourhood ground', 72.838, 19.027, 0.5, 0.6, 0.75, 0.55, 0.9, 1, 0.55, 0, 'ground', ['community', 'walking', 'socializing'], 'The low wall where retired men argue cricket and kids learn to bat.'],
  ['MTG', 'Udupi Hall Matunga', 'South Indian canteen', 72.853, 19.027, 0.55, 0.7, 0.55, 0.05, 0.8, 0.1, 0.35, 1, 'canteen', ['food', 'community', 'culture'], 'Filter coffee in steel tumblers, banana-leaf lunches, the same waiter since 1988.'],
  ['BND', 'Bandstand Rocks', 'Sea rocks', 72.819, 19.051, 0.4, 0.45, 0.5, 0.45, 0.85, 1, 0.8, 0, 'lookout', ['relaxing', 'walking', 'photography'], 'Couples on the rocks, waves at your feet, the fort ruin above.'],
  ['BND', 'Chapel Road Murals', 'Street walk', 72.829, 19.057, 0.35, 0.3, 0.35, 0.25, 0.8, 0.85, 0.4, 0, 'heritage', ['art', 'walking', 'photography', 'exploring'], 'Whole walls painted floor to roof, lanes too narrow for cars.'],
  ['BND', 'Pali Hill Vinyl Bar', 'Listening bar', 72.828, 19.065, 0.45, 0.35, 0.3, 0.05, 0.2, 0.15, 0.3, 3, 'bar', ['music', 'relaxing'], 'Records only, low sofas, the volume set for listening, not shouting.'],
  ['BND', 'Ranwar Courtyards', 'Heritage village', 72.833, 19.056, 0.25, 0.2, 0.45, 0.45, 0.6, 0.8, 0.15, 0, 'heritage', ['exploring', 'culture', 'architecture', 'walking'], 'A cluster of East Indian cottages, a chapel bell, grandmothers on the verandas.'],
  ['JUH', 'Juhu Tide Line', 'Beach', 72.826, 19.098, 0.55, 0.65, 0.6, 0.4, 0.9, 1, 0.9, 1, 'beach', ['walking', 'food', 'relaxing'], 'Kids in the waves, kites, corn on a cart, the sun going down into the sea.'],
  ['JUH', 'Palm Court Library', 'Reading café', 72.83, 19.105, 0.08, 0.15, 0.1, 0.35, 0.85, 0.2, 0.2, 2, 'library', ['reading', 'working', 'coffee', 'thinking'], 'Shelves to the ceiling, ceiling fans, a sea breeze through shutters.'],
  ['JUH', 'Seven Bungalows Deck', 'Sunset deck', 72.82, 19.12, 0.4, 0.4, 0.45, 0.45, 0.9, 0.95, 0.35, 2, 'lookout', ['relaxing', 'socializing', 'food'], 'A wooden deck on the sand, fairy lights, everyone facing west.'],
  ['JUH', 'Gulmohar Theatre Café', 'Theatre café', 72.828, 19.108, 0.45, 0.55, 0.3, 0.4, 0.6, 0.55, 0.45, 2, 'cafe', ['coffee', 'art', 'reading', 'culture'], 'Courtyard tables under a gulmohar, actors running lines, Irish coffee before the show.'],
  ['VSV', 'Versova Jetty', 'Fishing jetty', 72.81, 19.135, 0.4, 0.3, 0.35, 0.4, 0.75, 1, 0.15, 0, 'lookout', ['exploring', 'photography', 'walking'], 'Low tide, wide wet sand, koli boats moored past the point, almost nobody else.'],
  ['VSV', 'Yari Road Courtyard', 'Garden café', 72.817, 19.138, 0.25, 0.25, 0.35, 0.7, 0.4, 0.6, 0.3, 2, 'cafe', ['coffee', 'relaxing', 'reading'], 'Mango tree, mismatched chairs, candles once the sun is gone.'],
  ['VSV', 'Back Room Comedy', 'Comedy club', 72.82, 19.132, 0.8, 0.8, 0.85, 0, 0.3, 0.1, 0.65, 2, 'venue', ['socializing', 'culture'], 'Thirty chairs, one mic, laughter that shakes the glasses.'],
  ['PWI', 'Powai Lake Edge', 'Lakeside walk', 72.905, 19.12, 0.2, 0.25, 0.25, 0.85, 0.75, 1, 0.6, 0, 'promenade', ['walking', 'nature', 'relaxing'], 'Herons at the edge, towers reflected in the water, a long flat path.'],
  ['PWI', 'Hiranandani Arcade', 'Night market', 72.91, 19.116, 0.75, 0.85, 0.75, 0.1, 0.55, 0.7, 0.7, 1, 'nightfood', ['food', 'socializing', 'music'], 'Food stalls, neon, students everywhere, everything open late.'],
  ['PWI', 'IIT Hill Trail', 'Forest trail', 72.915, 19.135, 0.15, 0.05, 0.1, 0.95, 0.6, 1, 0.1, 0, 'forest', ['walking', 'nature', 'solitude', 'exploring'], 'A dirt path above the lake, monkeys, and the campus noise falling away.'],
  ['BRV', 'Kanheri Caves Climb', 'Rock-cut caves', 72.905, 19.205, 0.2, 0.15, 0.2, 0.95, 0.7, 1, 0.45, 1, 'forest', ['exploring', 'architecture', 'nature', 'walking'], 'Two-thousand-year-old caves, a steep climb, the whole forest below.'],
  ['BRV', 'Nagla Forest Road', 'Forest road', 72.88, 19.225, 0.2, 0.05, 0.1, 1, 0.6, 1, 0.12, 0, 'forest', ['nature', 'walking', 'solitude'], 'Trees closing over the road, butterflies, no traffic at all.'],
  ['BRV', 'Gate Two Canteen', 'Trailhead canteen', 72.866, 19.229, 0.5, 0.45, 0.55, 0.6, 0.7, 0.65, 0.2, 1, 'canteen', ['food', 'community'], 'Vada pav and sweet tea for everyone coming off the trails.'],
];

// Each photograph belongs to the one venue it actually shows.
const PHOTO_OF = {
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

// Curated-data check dates, spread across the autumn (illustrative).
const CHECKED = ['2026-09-14', '2026-10-02', '2026-10-19', '2026-11-05', '2026-11-21', '2026-12-03'];

export function buildPlace(p) {
  const [x, y] = project(p.lon, p.lat);
  const photo = p.photoUrl || (PHOTO_OF[p.id] ? `/photos/${PHOTO_OF[p.id]}.jpg` : null);
  const photoSm = p.photoUrl || (PHOTO_OF[p.id] ? `/photos/sm/${PHOTO_OF[p.id]}.jpg` : null);
  const d = DISTRICTS[p.districtCode];
  return { ...p, x, y, photo, photoSm, district: d?.name || p.district || 'Mumbai', districtPhoto: d?.photo ? `/photos/sm/${d.photo}.jpg` : null };
}

const counters = {};
export const SEED_PLACES = RAW.map(([d, name, kind, lon, lat, noise, crowd, social, nature, light, open, pop, price, rhythm, activities, note], i) => {
  counters[d] = (counters[d] || 0) + 1;
  const id = `${d.toLowerCase()}-${counters[d]}`;
  return {
    id,
    code: `${d}·${String(counters[d] * 7 + i).padStart(2, '0')}`,
    name,
    kind,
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
});

// The live list. The store replaces its contents when admins edit places, so every
// module that imports PLACES / placeById sees the same, current data.
export const PLACES = SEED_PLACES.map(buildPlace);
export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));

export function replacePlaces(list) {
  PLACES.length = 0;
  list.forEach((p) => PLACES.push(buildPlace(p)));
  Object.keys(placeById).forEach((k) => delete placeById[k]);
  PLACES.forEach((p) => (placeById[p.id] = p));
}

// Places shown to the public (admins can archive a place without breaking old links).
export const livePlaces = () => PLACES.filter((p) => !p.archived);
