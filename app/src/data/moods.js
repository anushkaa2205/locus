// The atmosphere profile every place carries (PRD 5.2). Each reading is 0..1;
// `bands` turns a reading into the words the PRD uses (quiet / moderate / loud …).
export const ATTRS = [
  { key: 'noise', label: 'Noise', low: 'Quiet', high: 'Loud', bands: ['Quiet', 'Moderate', 'Loud'] },
  { key: 'crowd', label: 'Crowd', low: 'Sparse', high: 'Busy', bands: ['Sparse', 'Moderate', 'Busy'] },
  { key: 'social', label: 'Social energy', short: 'Social', low: 'Solitary', high: 'Social', bands: ['Solitary', 'Relaxed', 'Social'] },
  { key: 'nature', label: 'Nature', low: 'None', high: 'Abundant', bands: ['None', 'Partial', 'Abundant'] },
  { key: 'light', label: 'Lighting', short: 'Light', low: 'Dim', high: 'Bright', bands: ['Dim', 'Natural', 'Bright'] },
  { key: 'open', label: 'Environment', short: 'Outdoor', low: 'Indoor', high: 'Outdoor', bands: ['Indoor', 'Mixed', 'Outdoor'] },
];
export const attrByKey = Object.fromEntries(ATTRS.map((a) => [a.key, a]));
export const band = (key, v) => attrByKey[key].bands[v < 0.34 ? 0 : v < 0.67 ? 1 : 2];

// The seven moods from the PRD. `target` is where the mood sits on the six readings;
// `tags` are activities/kinds that pull a place toward the mood; `gemBias` rewards
// places that rarely appear on popularity lists. `ramp` paints the whole UI:
// sea (deepest), six land bands low → high, and the ink for contours and text.
export const MOODS = [
  {
    id: 'disappear',
    photo: 'banganga',
    tagline: 'Find your quiet.',
    name: 'Disappear',
    short: 'Quiet, peaceful, secluded.',
    line: 'Somewhere the city forgets you for an hour. No one to perform for, nothing to answer.',
    target: { noise: 0.06, crowd: 0.06, social: 0.05, nature: 0.55, light: 0.45, open: 0.55 },
    tags: ['reading', 'thinking', 'solitude'],
    gemBias: 0.08,
    ramp: ['#0c1a4a', '#1a2f78', '#2f4fae', '#5878d6', '#93acef', '#c8d6fa', '#eaf0ff'],
    ink: '#0b1435',
    wdth: 132,
    wght: 600,
  },
  {
    id: 'alive',
    photo: 'colaba',
    tagline: 'Find your energy.',
    name: 'Feel Alive',
    short: 'Energetic and lively.',
    line: 'Bass in the floor, strangers at the bar, a night that refuses to end early.',
    target: { noise: 0.9, crowd: 0.88, social: 0.9, nature: 0.12, light: 0.45, open: 0.4 },
    tags: ['dancing', 'music', 'socializing', 'food'],
    gemBias: 0,
    ramp: ['#2b0f45', '#6a1a5e', '#b4285e', '#e8536a', '#f58f8f', '#f9c9cc', '#f8eef6'],
    ink: '#1c0b30',
    wdth: 62,
    wght: 880,
  },
  {
    id: 'inspired',
    photo: 'kala-ghoda',
    tagline: 'Find new perspectives.',
    name: 'Get Inspired',
    short: 'Art, architecture, creative spaces.',
    line: 'Good light, made things on the walls, and old stone that makes you want to make something.',
    target: { noise: 0.25, crowd: 0.35, social: 0.35, nature: 0.2, light: 0.85, open: 0.4 },
    tags: ['art', 'architecture', 'making', 'working'],
    gemBias: 0.04,
    ramp: ['#2e1a4a', '#6b3550', '#b65b34', '#e08f3c', '#f2bd72', '#f6dcb8', '#f5f1fa'],
    ink: '#1a1238',
    wdth: 116,
    wght: 760,
  },
  {
    id: 'together',
    photo: 'fort',
    tagline: 'Find your own space.',
    name: 'Be Alone, Together',
    shortName: 'Alone, Together',
    short: 'People around, no pressure to talk.',
    line: 'A room with a low hum of other lives in it, and nobody expecting anything from you.',
    target: { noise: 0.38, crowd: 0.5, social: 0.18, nature: 0.25, light: 0.65, open: 0.35 },
    tags: ['reading', 'working', 'coffee'],
    gemBias: 0.02,
    ramp: ['#22164f', '#3b2a85', '#5a45bd', '#8270e0', '#ad9ff0', '#d6ccfa', '#f1edff'],
    ink: '#140e34',
    wdth: 92,
    wght: 700,
  },
  {
    id: 'slow',
    photo: 'powai',
    tagline: 'Take a breath.',
    name: 'Slow Down',
    short: 'Nature, gardens, unhurried air.',
    line: 'Nowhere to be. Trees, water, a long chai, the sea doing all the talking.',
    target: { noise: 0.15, crowd: 0.2, social: 0.25, nature: 0.92, light: 0.7, open: 0.92 },
    tags: ['walking', 'relaxing', 'nature'],
    gemBias: 0.02,
    ramp: ['#0b3140', '#12566a', '#1f7d8f', '#3fa3ad', '#80c8cb', '#bfe3e6', '#ebf6f8'],
    ink: '#0a1f33',
    wdth: 140,
    wght: 640,
  },
  {
    id: 'lost',
    photo: 'khotachiwadi',
    tagline: 'Explore the unfamiliar.',
    name: 'Get Lost',
    short: 'Unfamiliar corners, hidden gems.',
    line: 'Lanes you have never turned into, a stairway that goes somewhere, no plan at all.',
    target: { noise: 0.3, crowd: 0.18, social: 0.3, nature: 0.5, light: 0.6, open: 0.78 },
    tags: ['walking', 'exploring'],
    gemBias: 0.2,
    ramp: ['#12303a', '#1e5652', '#357a68', '#5c9f80', '#94c6a6', '#c9e4d3', '#eef6f3'],
    ink: '#0c1f2e',
    wdth: 150,
    wght: 820,
  },
  {
    id: 'reconnect',
    photo: 'marine-drive',
    tagline: 'Find your people.',
    name: 'Reconnect',
    short: 'Community and culture.',
    line: 'Shared tables, old neighbourhoods, people who still know each other by name.',
    target: { noise: 0.5, crowd: 0.55, social: 0.75, nature: 0.3, light: 0.7, open: 0.55 },
    tags: ['culture', 'community', 'food', 'socializing'],
    gemBias: 0.03,
    ramp: ['#2d1240', '#5d1f63', '#963a86', '#c868a6', '#e39cc6', '#f1cde3', '#f8eff7'],
    ink: '#1e0d2e',
    wdth: 84,
    wght: 720,
  },
];

export const moodById = Object.fromEntries(MOODS.map((m) => [m.id, m]));
export const moodName = (id) => moodById[id]?.shortName || moodById[id]?.name || id;

export const ACTIVITIES = [
  'reading', 'working', 'walking', 'socializing', 'relaxing', 'thinking', 'art', 'architecture', 'making',
  'music', 'dancing', 'food', 'coffee', 'nature', 'exploring', 'culture', 'community', 'solitude', 'photography',
];
