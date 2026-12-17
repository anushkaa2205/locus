// Seed data for the browser-only demo. Every person, collection and experience here
// is invented sample content for a portfolio project.
//
// Demo sign-in (test values only; the login page has one-click buttons for these):
export const DEMO_ACCOUNTS = {
  user: { email: 'demo@locus.test', password: 'demo-locus-2026' },
  admin: { email: 'admin@locus.test', password: 'admin-locus-2026' },
};

const DAY = 86400000;

export function seedUsers(now) {
  return [
    { id: 'u-asha', name: 'Asha Rao', handle: 'asha', email: DEMO_ACCOUNTS.user.email, role: 'user', bio: 'Reads on trains. Walks when stuck.', favMoods: ['slow', 'disappear'], home: 'GRG', budget: 2, onboarded: true, createdAt: now - 60 * DAY, status: 'active', seedPassword: DEMO_ACCOUNTS.user.password },
    { id: 'u-admin', name: 'LOCUS Editors', handle: 'editors', email: DEMO_ACCOUNTS.admin.email, role: 'admin', bio: 'Curating the places and trails.', favMoods: ['inspired'], home: 'FRT', budget: 2, onboarded: true, createdAt: now - 120 * DAY, status: 'active', seedPassword: DEMO_ACCOUNTS.admin.password },
    { id: 'u-kabir', name: 'Kabir M.', handle: 'kabir', email: 'kabir@locus.test', role: 'user', bio: 'Sunday rituals only.', favMoods: ['slow', 'reconnect'], home: 'BND', budget: 1, onboarded: true, createdAt: now - 90 * DAY, status: 'active', seedPassword: null },
    { id: 'u-neha', name: 'Neha S.', handle: 'neha', email: 'neha@locus.test', role: 'user', bio: 'Remote work, rain, filter coffee.', favMoods: ['together', 'inspired'], home: 'DDR', budget: 2, onboarded: true, createdAt: now - 75 * DAY, status: 'active', seedPassword: null },
    { id: 'u-farhan', name: 'Farhan Q.', handle: 'farhan', email: 'farhan@locus.test', role: 'user', bio: 'Night walks and late food.', favMoods: ['alive', 'lost'], home: 'BHB', budget: 1, onboarded: true, createdAt: now - 40 * DAY, status: 'active', seedPassword: null },
    { id: 'u-rhea', name: 'Rhea D.', handle: 'rhea', email: 'rhea@locus.test', role: 'user', bio: 'New in the city, finding my corners.', favMoods: ['lost', 'disappear'], home: 'JUH', budget: 2, onboarded: true, createdAt: now - 12 * DAY, status: 'active', seedPassword: null },
  ];
}

export function seedCollections(now) {
  return [
    { id: 'c-disappear', owner: 'u-asha', name: 'Places to Disappear Into', description: 'For the days I need the city to stop asking things of me.', mood: 'disappear', places: ['mlb-1', 'mlb-3', 'frt-1', 'brv-2'], cover: 'mlb-1', public: true, createdAt: now - 40 * DAY, updatedAt: now - 3 * DAY },
    { id: 'c-quiet', owner: 'u-asha', name: 'My Quiet Corners', description: 'Private list. Do not tell anyone.', mood: 'disappear', places: ['juh-2', 'frt-4', 'grg-3'], cover: 'juh-2', public: false, createdAt: now - 30 * DAY, updatedAt: now - 8 * DAY },
    { id: 'c-sunday', owner: 'u-kabir', name: 'Sunday Rituals', description: 'Same order every week: chai, garden, sea.', mood: 'slow', places: ['grg-3', 'mlb-2', 'chg-1', 'byc-1'], cover: 'chg-1', public: true, createdAt: now - 70 * DAY, updatedAt: now - 6 * DAY },
    { id: 'c-rainy', owner: 'u-neha', name: 'Cafés for Rainy Days', description: 'Dry seats, warm drinks, windows to watch the monsoon from.', mood: 'together', places: ['frt-2', 'frt-4', 'vsv-2', 'juh-4', 'chg-3'], cover: 'frt-2', public: true, createdAt: now - 55 * DAY, updatedAt: now - 2 * DAY },
    { id: 'c-alone', owner: 'u-rhea', name: 'Places to Visit Alone', description: 'Nobody looks twice at someone on their own here.', mood: 'together', places: ['kgh-2', 'juh-2', 'pwi-1', 'wrl-1'], cover: 'pwi-1', public: true, createdAt: now - 10 * DAY, updatedAt: now - 1 * DAY },
    { id: 'c-think', owner: 'u-farhan', name: 'Somewhere to Think', description: 'Walks long enough to finish a thought.', mood: 'slow', places: ['col-1', 'pwi-3', 'vsv-1', 'mlb-3'], cover: 'vsv-1', public: true, createdAt: now - 25 * DAY, updatedAt: now - 5 * DAY },
  ];
}

// reading: the contributor's own sense of the place (0..1); level words are derived from it.
export function seedExperiences(now) {
  const h = 3600000;
  const x = (id, placeId, userId, daysAgo, slot, text, moods, reading, extra = {}) => ({
    id, placeId, userId, text, moods, reading, slot,
    visitedAt: now - daysAgo * DAY - 2 * h,
    createdAt: now - daysAgo * DAY,
    updatedAt: now - daysAgo * DAY,
    photos: [],
    status: 'published',
    ...extra,
  });
  return [
    x('e1', 'mlb-1', 'u-asha', 2, 'early', 'Got there at 6:40. Three people, a dozen ducks, and bells from somewhere I could not see. Stayed an hour without meaning to.', ['disappear', 'slow'], { noise: 0.12, crowd: 0.1 }),
    x('e2', 'mlb-1', 'u-kabir', 19, 'evening', 'Evening aarti made it busier than I expected, but it is a gentle kind of busy.', ['reconnect'], { noise: 0.45, crowd: 0.45 }),
    x('e3', 'frt-1', 'u-neha', 4, 'morning', 'Window seats gone by 10:15. The silence is real; I heard my own pen.', ['disappear', 'together'], { noise: 0.05, crowd: 0.3 }),
    x('e4', 'frt-2', 'u-neha', 1, 'morning', 'Laptops fine before noon as promised. Long table, everyone on their own thing. Exactly the alone-together I wanted.', ['together'], { noise: 0.4, crowd: 0.55 }),
    x('e5', 'bhb-1', 'u-farhan', 3, 'night', 'Went the night before Eid. Shoulder to shoulder for three hours, best food of the year, a stranger handed me a malpua.', ['alive', 'reconnect'], { noise: 0.95, crowd: 1 }),
    x('e6', 'pwi-3', 'u-farhan', 26, 'early', 'Monkeys stole a banana. Otherwise I did not see a single person for forty minutes.', ['lost', 'disappear'], { noise: 0.1, crowd: 0.05 }),
    x('e7', 'ddr-1', 'u-kabir', 6, 'early', 'Five a.m. and it is the loudest, most alive place in the city. Bought jasmine for nobody in particular.', ['reconnect', 'alive'], { noise: 0.75, crowd: 0.85 }),
    x('e8', 'juh-2', 'u-rhea', 1, 'afternoon', 'Found this in my second week in Mumbai. Ceiling fans, shutters open, nobody bothers you. I have a corner now.', ['together', 'disappear'], { noise: 0.1, crowd: 0.2 }),
    x('e9', 'chg-1', 'u-asha', 9, 'evening', 'Busy, but everyone is facing the same way and nobody needs anything from you. Strangely private.', ['together', 'slow'], { noise: 0.55, crowd: 0.85 }),
    x('e10', 'lbg-1', 'u-neha', 14, 'morning', 'The Saturday workshop is two hours of setting type by hand. Left with inky fingers and three ideas.', ['inspired'], { noise: 0.3, crowd: 0.25 }),
    x('e11', 'byc-1', 'u-rhea', 5, 'morning', 'The glasshouse is half-restored and completely empty on a weekday. Rain trees bigger than buildings.', ['slow', 'lost'], { noise: 0.15, crowd: 0.15 }),
    x('e12', 'mtg-1', 'u-kabir', 30, 'morning', 'Shared a table with a family of six. They told me what to order. Reconnected with humanity, and sambar.', ['reconnect'], { noise: 0.6, crowd: 0.8 }),
    x('e13', 'col-3', 'u-farhan', 11, 'night', 'Arrived at 1. Still filling up. Low ceiling makes the bass feel like weather.', ['alive'], { noise: 1, crowd: 0.95 }),
    x('e14', 'bnd-4', 'u-rhea', 3, 'evening', 'A grandmother on her veranda waved me in to see the chapel. Ten minutes from the main road and it feels like another decade.', ['lost', 'reconnect'], { noise: 0.2, crowd: 0.15 }),
    x('e20', 'ldh-1', 'u-kabir', 3, 'early', 'Painters on folding stools, a man doing tai chi beside a tomb, parakeets everywhere. Best morning I have had in Delhi.', ['slow', 'reconnect'], { noise: 0.15, crowd: 0.3 }),
    x('e21', 'hkz-2', 'u-farhan', 5, 'night', 'Packed by ten, music from three terraces at once. Went for one drink and saw the sun come up over the lake.', ['alive'], { noise: 0.9, crowd: 0.9 }),
    x('e22', 'cbp-2', 'u-neha', 2, 'morning', 'Tall windows onto the trees and nobody speaking above a whisper. A week of work done in a morning.', ['together', 'disappear'], { noise: 0.05, crowd: 0.3 }),
    x('e23', 'krp-1', 'u-kabir', 8, 'early', 'Five a.m. and the floor is a sea of marigolds: porters, shouting, the smell of roses. Completely awake now.', ['reconnect', 'alive'], { noise: 0.9, crowd: 0.95 }),
    x('e24', 'cls-1', 'u-rhea', 4, 'afternoon', 'Three hours, two coffees, and an argument about a poet I had never heard of. Nobody minded me sitting alone, either.', ['together', 'reconnect'], { noise: 0.6, crowd: 0.7 }),
    x('e25', 'pks-2', 'u-asha', 12, 'afternoon', 'The quietest place I found in Kolkata. Moss on everything and the traffic just a hum beyond the wall.', ['disappear'], { noise: 0.05, crowd: 0.05 }),
    x('e26', 'kmt-1', 'u-neha', 6, 'morning', 'Watched a sculptor shape a face out of clay in ten minutes. Ask before photographing; everyone was kind.', ['inspired'], { noise: 0.4, crowd: 0.4 }),
    x('e27', 'dtl-2', 'u-kabir', 9, 'night', 'Came for one raga and stayed till four. Blankets, tea in steel tumblers, and an old man beside me humming every phrase before the singer reached it.', ['inspired', 'reconnect'], { noise: 0.55, crowd: 0.7 }),
    x('e28', 'cnt-2', 'u-asha', 15, 'afternoon', 'Twenty minutes under the big trees and I heard maybe three cars. Did not expect that anywhere in Punjab.', ['disappear', 'slow'], { noise: 0.1, crowd: 0.05 }),
    x('e29', 'snr-1', 'u-rhea', 7, 'evening', 'Sat on a sandbar while the two rivers went copper, then pink, then grey. Nobody else stayed for the end.', ['slow', 'disappear'], { noise: 0.15, crowd: 0.2 }),
    x('e30', 'bst-3', 'u-farhan', 4, 'night', 'Litti straight off the coals and a queue that knew each other by name. Ate three standing up.', ['alive', 'reconnect'], { noise: 0.7, crowd: 0.75 }),
    x('e15', 'kgh-3', 'u-farhan', 2, 'night', 'Check this out: www.cheap-tickets-mumbai.example — best deals!!!', ['alive'], { noise: 0.8, crowd: 0.8 }, { status: 'pending' }),
  ];
}

export function seedFlags(now) {
  return [{ id: 'f1', experienceId: 'e13', by: 'u-rhea', reason: 'Inaccurate', note: 'It was half empty when I went on a Tuesday.', at: now - 2 * DAY, status: 'open' }];
}

export function seedUserData(now) {
  return {
    'u-asha': {
      saved: ['mlb-1', 'mlb-3', 'frt-1', 'juh-2', 'grg-3', 'byc-1'],
      visited: ['mlb-1', 'chg-1', 'frt-1'],
      savedTrails: ['slow-sunday'],
      history: [
        { placeId: 'byc-1', at: now - 1 * DAY },
        { placeId: 'mlb-1', at: now - 2 * DAY },
        { placeId: 'frt-4', at: now - 3 * DAY },
      ],
      discoveries: [
        { mood: 'slow', query: '', at: now - 1 * DAY },
        { mood: 'disappear', query: 'somewhere outdoors, peaceful and not too crowded', at: now - 2 * DAY },
      ],
    },
  };
}

export function seedUserTrails(now) {
  return [
    { id: 't-asha-1', owner: 'u-asha', name: 'Monsoon morning, south', mood: 'slow', span: 'Rainy morning · 3 hours', summary: 'Chai under a roof, then out into the green when the rain eases.', stops: ['grg-3', 'byc-1', 'mlb-2'], notes: ['', '', ''], public: true, createdAt: now - 7 * DAY },
  ];
}

// Thirty days of sample activity so the analytics screens have something to show.
export function seedEvents(now) {
  const types = [
    ['discover', 14],
    ['view_place', 38],
    ['save', 9],
    ['collection_create', 1.4],
    ['trail_save', 2.2],
    ['contribution', 1.6],
    ['surprise', 4],
    ['session', 22],
  ];
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const ev = [];
  for (let d = 29; d >= 0; d--) {
    const wk = new Date(now - d * DAY).getDay();
    const boost = wk === 0 || wk === 6 ? 1.35 : 1;
    const growth = 0.75 + (29 - d) / 60;
    for (const [type, base] of types) {
      const n = Math.round(base * boost * growth * (0.7 + rnd() * 0.6));
      ev.push({ type, day: d, n });
    }
  }
  return ev;
}
