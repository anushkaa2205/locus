import { ATTRS, MOODS, moodById, band, attrByKey } from '../data/moods.js';
import { PLACES, livePlaces, RHYTHMS, SLOTS, districtsOf, currentCityId, EXTERNAL } from '../data/places.js';
import { cityById, cityInText, inCity as inCityBox } from '../data/cities/index.js';

/* ───────────── Matching ───────────── */

// Weighted distance on the six readings, nudged by the mood's activities and its taste for gems.
export function matchScore(place, target, mood) {
  let s = 0;
  for (const { key } of ATTRS) s += (place.attrs[key] - target[key]) ** 2;
  const d = Math.sqrt(s / ATTRS.length);
  let m = 1 - d * 1.6;
  if (mood) {
    const overlap = place.activities?.filter((a) => mood.tags.includes(a)).length || 0;
    m += Math.min(overlap, 2) * 0.05;
    m += mood.gemBias * (1 - place.pop);
  }
  return Math.max(0, Math.min(1, m));
}

export function rank(target, { mood, places } = {}) {
  return rankAll(target, { mood, places });
}
function rankAll(target, { mood, places } = {}) {
  return (places || livePlaces()).map((p) => ({ place: p, match: matchScore(p, target, mood) })).sort((a, b) => b.match - a.match);
}

export const isGem = (p) => p.pop <= 0.25;

// Why a place fits: the readings closest to the mood's target, said in plain words.
export function whyItFits(place, target, mood) {
  const parts = [];
  for (const a of ATTRS) {
    const diff = Math.abs(place.attrs[a.key] - target[a.key]);
    if (diff < 0.17) parts.push({ a, diff, text: phrase(a.key, place.attrs[a.key]) });
  }
  parts.sort((x, y) => x.diff - y.diff);
  const out = parts.slice(0, 3).map((p) => p.text);
  if (mood) {
    const acts = place.activities.filter((x) => mood.tags.includes(x));
    if (acts.length) out.push(`Good for ${acts.slice(0, 2).join(' and ')}`);
    if (mood.gemBias >= 0.1 && isGem(place)) out.push('Off the usual lists');
  }
  return out;
}

const PHRASES = {
  noise: ['Quiet', 'A low hum', 'Loud'],
  crowd: ['Rarely crowded', 'Moderately busy', 'Busy'],
  social: ['No pressure to talk', 'Relaxed company', 'Social'],
  nature: ['No greenery', 'Some greenery', 'Green and open'],
  light: ['Dim and soft', 'Natural light', 'Bright'],
  open: ['Indoors', 'Indoor and outdoor', 'Outdoors'],
};
export const phrase = (key, v) => PHRASES[key][v < 0.34 ? 0 : v < 0.67 ? 1 : 2];

// The moods a place suits best (PRD: "suitable moods").
export function suitableMoods(place, n = 3) {
  return MOODS.map((m) => ({ mood: m, match: matchScore(place, m.target, m) }))
    .sort((a, b) => b.match - a.match)
    .filter((x, i) => i < n && x.match >= 0.55);
}

export function similarPlaces(place, n = 4) {
  // a place found near the visitor is compared with the others found around it
  const pool = place.cityId ? livePlaces(place.cityId) : [...Object.values(EXTERNAL), ...PLACES.filter((p) => !p.archived)].filter((p) => km(place, p) <= 3);
  return pool
    .filter((p) => p.id !== place.id)
    .map((p) => ({ place: p, match: matchScore(p, place.attrs) }))
    .sort((a, b) => b.match - a.match)
    .slice(0, n);
}

/* ───────────── Time-aware (PRD 5.8) ───────────── */

// Typical crowd per slot, 0..1 (null = closed). A historical pattern, not a live reading.
export function crowdBySlot(place) {
  const r = RHYTHMS[place.rhythm] || RHYTHMS.cafe;
  return r.curve.map((c) => (c == null ? null : Math.max(0.04, Math.min(1, c * (0.45 + place.attrs.crowd * 0.75)))));
}

// The slot whose typical crowd sits closest to what the mood wants.
export function bestSlotFor(place, target) {
  const curve = crowdBySlot(place);
  let best = null;
  curve.forEach((c, i) => {
    if (c == null) return;
    const d = Math.abs(c - target.crowd);
    if (!best || d < best.d) best = { i, d };
  });
  return best ? SLOTS[best.i] : null;
}

export function currentSlotIndex(date = new Date()) {
  const h = date.getHours();
  return h < 6 ? 4 : h < 9 ? 0 : h < 12 ? 1 : h < 16 ? 2 : h < 20 ? 3 : 4;
}

export function seasonalNote(place) {
  const out = place.attrs.open > 0.6;
  const green = place.attrs.nature > 0.6;
  if (green) return { monsoon: 'June to September: everything turns green and the paths turn to mud. Waterfalls appear; so do leeches.', winter: 'November to February: the clearest air and the best walking weather of the year.' };
  if (out) return { monsoon: 'June to September: spray, wind and dramatic skies. Some days the sea comes over the wall; check the tide.', winter: 'November to February: cool evenings and the longest sunsets; at its busiest.' };
  return { monsoon: 'June to September: a dry refuge on wet days, and busier for it.', winter: 'November to February: the windows open and the fans go off.' };
}

/* ───────────── Near me ───────────── */

// Mood first, distance second: a place at the edge of the circle gives up 8 points.
export function byDistance(list, here, radiusKm) {
  return list
    .map((r) => {
      const d = km(here, r.place);
      return { ...r, distance: d, match: Math.max(0, r.match - 0.08 * Math.min(1, d / radiusKm)) };
    })
    .sort((a, b) => b.match - a.match);
}

/* ───────────── Distance ───────────── */

export function km(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
export const fmtKm = (d) => (d < 1 ? `${Math.round(d * 1000 / 50) * 50} m` : `${d.toFixed(d < 10 ? 1 : 0)} km`);

// Start points users can pick when they don't share their location: each neighbourhood's
// centre, in the current city (or a given one).
export const originsOf = (cityId = currentCityId()) =>
  Object.entries(districtsOf(cityId)).map(([code, d]) => {
    const ps = PLACES.filter((p) => p.districtCode === code);
    const lat = ps.reduce((s, p) => s + p.lat, 0) / Math.max(1, ps.length);
    const lon = ps.reduce((s, p) => s + p.lon, 0) / Math.max(1, ps.length);
    return { code, name: d.name, lat, lon };
  });
export const inCity = (cityId, pt) => !!cityById[cityId] && inCityBox(cityById[cityId], pt);

export const directionsUrl = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;

/* ───────────── Natural language (PRD 5.1, FR-03) ───────────── */

// A transparent, rule-based reader: every phrase it recognises becomes a visible
// adjustment, so people can see how their words became readings.
const LEX = [
  { re: /\b(quiet|silent|silence|peaceful|calm|hush|hushed|tranquil)\b/, set: { noise: 0.08 }, say: 'quiet' },
  { re: /\b(loud|noisy|buzzing|vibrant)\b/, set: { noise: 0.85 }, say: 'loud' },
  { re: /\b(not too crowded|uncrowded|empty|deserted|secluded|no crowds?|alone|solitude|by myself)\b/, set: { crowd: 0.1 }, say: 'not crowded' },
  { re: /\b(busy|crowded|packed|people around|around people|buzz)\b/, set: { crowd: 0.75 }, say: 'people around' },
  { re: /\b(without (talking|social|interaction)|no pressure|not talk|don'?t want to talk|introvert)\b/, set: { social: 0.12 }, say: 'no social pressure' },
  { re: /\b(meet people|social|friends|chat|conversation|mingle|community)\b/, set: { social: 0.8 }, say: 'social' },
  { re: /\b(nature|green|trees|garden|park|forest|plants|birds?)\b/, set: { nature: 0.9 }, say: 'green' },
  { re: /\b(sea|ocean|water|lake|beach)\b/, set: { open: 0.95, nature: 0.5 }, say: 'by the water' },
  { re: /\b(outdoors?|outside|open air|fresh air|sky)\b/, set: { open: 0.95 }, say: 'outdoors' },
  { re: /\b(indoors?|inside|cosy|cozy|roof over|air[- ]?con|ac)\b/, set: { open: 0.12 }, say: 'indoors' },
  { re: /\b(dim|dark|low light|candle|moody lighting)\b/, set: { light: 0.2 }, say: 'dim' },
  { re: /\b(bright|sunny|sunlight|good light|natural light|daylight)\b/, set: { light: 0.88 }, say: 'bright' },
  { re: /\b(dance|dancing|party|club|night out|drinks|bar)\b/, set: { noise: 0.9, crowd: 0.85, social: 0.9 }, act: ['dancing', 'music'], say: 'a night out' },
  { re: /\b(read|reading|book|books)\b/, act: ['reading'], say: 'somewhere to read' },
  { re: /\b(work|working|laptop|focus|study|studying|concentrate)\b/, set: { noise: 0.15 }, act: ['working'], say: 'somewhere to work' },
  { re: /\b(walk|walking|stroll|wander)\b/, act: ['walking'], say: 'a walk' },
  { re: /\b(art|gallery|creative|inspir\w*|architecture|design|make|making)\b/, act: ['art', 'architecture', 'making'], say: 'art and making' },
  { re: /\b(eat|food|hungry|street food|snack)\b/, act: ['food'], say: 'food' },
  { re: /\b(coffee|chai|tea|café|cafe)\b/, act: ['coffee'], say: 'coffee or chai' },
  { re: /\b(think|thinking|reflect|clear my head|unwind|decompress|overwhelmed|stressed?|stressful)\b/, set: { noise: 0.1, crowd: 0.15 }, say: 'room to think' },
  { re: /\b(hidden|secret|unknown|new to me|unfamiliar|explore|exploring|lost)\b/, gem: true, say: 'off the usual lists' },
];
const BUDGET = [
  { re: /\b(free|no money|broke)\b/, max: 0, say: 'free' },
  { re: /\b(cheap|budget|inexpensive|affordable|under ₹?\s?300)\b/, max: 1, say: 'cheap' },
  { re: /\b(splurge|fancy|treat myself|expensive)\b/, max: 4, say: 'a treat' },
];
const MOOD_WORDS = {
  disappear: /\b(disappear|escape|hide|vanish|secluded)\b/,
  alive: /\b(alive|energ\w*|lively|party|wild night)\b/,
  inspired: /\b(inspir\w*|creative|art|architecture)\b/,
  together: /\b(alone,? together|around people without|people around but|without (social )?interaction)\b/,
  slow: /\b(slow down|relax|unwind|breathe|peaceful after|after a (long|stressful) day)\b/,
  lost: /\b(get lost|wander|unfamiliar|no plan|hidden)\b/,
  reconnect: /\b(reconnect|community|culture|cultural|roots|old neighbourhood)\b/,
};

export function parseRequest(text, baseMood) {
  const t = ` ${text.toLowerCase()} `;
  let moodId = baseMood?.id;
  let bestHits = 0;
  for (const [id, re] of Object.entries(MOOD_WORDS)) {
    const hits = (t.match(new RegExp(re, 'g')) || []).length;
    if (hits > bestHits) {
      bestHits = hits;
      moodId = id;
    }
  }
  const mood = moodById[moodId] || MOODS[0];
  const target = { ...mood.target };
  const acts = new Set();
  const heard = [];
  let gem = false;
  // "not too crowded" before "crowded": longer phrases are matched first by order above
  let consumed = t;
  for (const rule of LEX) {
    if (rule.re.test(consumed)) {
      Object.assign(target, rule.set || {});
      (rule.act || []).forEach((a) => acts.add(a));
      if (rule.gem) gem = true;
      heard.push(rule.say);
      consumed = consumed.replace(rule.re, ' ');
    }
  }
  let budget = null;
  for (const b of BUDGET) if (b.re.test(t)) {
    budget = b.max;
    heard.push(b.say);
    break;
  }
  // a city named in the words wins over the current one ("quiet places in Delhi")
  const named = cityInText(t);
  const cityId = named?.id || currentCityId();
  if (named) heard.push(`in ${named.name}`);
  // "near me", "nearby", "around here": look around the visitor instead of in a city
  const nearMe = !named && /\b(near me|nearby|near by|around here|around me|close by|close to me|walking distance)\b/.test(t);
  if (nearMe) heard.push('near you');
  const near = Object.entries(districtsOf(cityId)).find(([, d]) => t.includes(d.name.toLowerCase().split(' ')[0]));
  if (near) heard.push(`near ${near[1].name}`);
  return { mood, target, activities: [...acts], gem, budget, cityId, city: named?.id || null, nearMe, near: nearMe ? null : near?.[0] || null, heard, understood: heard.length > 0 || bestHits > 0 };
}

// places: rank these instead of a city's (the "near me" list).
export function rankRequest(req, places) {
  const m = { ...req.mood, tags: [...new Set([...req.mood.tags, ...req.activities])], gemBias: req.gem ? 0.2 : req.mood.gemBias };
  let list = rank(req.target, { mood: m, places: places || livePlaces(req.cityId || currentCityId()) });
  if (req.budget != null) list = list.filter((r) => r.place.price <= req.budget);
  if (req.near && !places) {
    const o = originsOf(req.cityId || currentCityId()).find((x) => x.code === req.near);
    list = list.map((r) => ({ ...r, match: Math.max(0, r.match - Math.max(0, km(o, r.place) - 3) * 0.03) })).sort((a, b) => b.match - a.match);
  }
  return list;
}

export function describeTarget(target) {
  return ATTRS.map((a) => ({ key: a.key, label: attrByKey[a.key].short || a.label, word: band(a.key, target[a.key]), v: target[a.key] }));
}

/* ───────────── Surprise me (PRD 5.10) ───────────── */

export function surprise({ favMoods = [], history = [], seed = Math.random(), places } = {}) {
  const rank = (t, o = {}) => rankAll(t, { ...o, places: places || o.places });
  const rnd = mulberry(Math.floor(seed * 1e9));
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const seen = new Set(history);
  const known = favMoods.length ? favMoods.map((id) => moodById[id]).filter(Boolean) : [pick(MOODS)];
  const homeMood = pick(known);
  const fresh = (list) => list.filter((r) => !seen.has(r.place.id));

  const fam = fresh(rank(homeMood.target, { mood: homeMood })).slice(0, 5);
  const familiar = pick(fam.length ? fam : rank(homeMood.target, { mood: homeMood }).slice(0, 5));

  const others = MOODS.filter((m) => !known.includes(m));
  const otherMood = pick(others.length ? others : MOODS);
  const unexp = fresh(rank(otherMood.target, { mood: otherMood })).filter((r) => isGem(r.place) && r.place.id !== familiar.place.id).slice(0, 4);
  const unexpected = pick(unexp.length ? unexp : rank(otherMood.target, { mood: otherMood }).slice(1, 5));

  // the mirror image of what they usually like
  const mirror = Object.fromEntries(ATTRS.map((a) => [a.key, 1 - homeMood.target[a.key]]));
  const far = rank(mirror).filter((r) => r.place.id !== familiar.place.id && r.place.id !== unexpected.place.id).slice(0, 4);
  const different = pick(far);
  const nearestMood = (target) => MOODS.map((m) => ({ m, s: matchScore({ attrs: target, activities: [], pop: 1 }, m.target) })).sort((a, b) => b.s - a.s)[0].m;

  return [
    { key: 'familiar', title: 'Familiar', blurb: `Close to what you like: ${homeMood.name}.`, mood: homeMood, ...familiar },
    { key: 'unexpected', title: 'Unexpected', blurb: `A hidden ${otherMood.name.toLowerCase()} place you would not have searched for.`, mood: otherMood, ...unexpected },
    { key: 'different', title: 'Completely different', blurb: 'The opposite of your usual on every reading.', mood: nearestMood(mirror), ...different },
  ];
}

function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
