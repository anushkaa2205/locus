import { CITIES } from './cities/index.js';

// Curated trails: sequences of places that carry one mood across an afternoon or evening.
// Mumbai's are kept here (their ids predate the city registry); other cities carry their own.
const MUMBAI_TRAILS = [
  {
    id: 'slow-sunday',
    name: 'A Slow Sunday',
    mood: 'slow',
    span: 'Sunday afternoon · about 4 hours',
    summary: 'A peaceful tea room, a hilltop garden, a bookshop stair, then the long walk along the sea.',
    stops: ['grg-3', 'mlb-2', 'frt-4', 'chg-1'],
    notes: ['Start late; the chai keeps coming.', 'Walk up the hill road, not the steps, for the shade.', 'Pick one book and read the first chapter here.', 'Arrive before six and walk north as the lights come on.'],
  },
  {
    id: 'city-goes-quiet',
    name: 'Where the city goes quiet',
    mood: 'disappear',
    span: 'Weekday · about 4 hours',
    summary: 'A silent reading room, an empty gallery, a temple tank and a lamplit stairway nobody uses.',
    stops: ['frt-1', 'kgh-2', 'mlb-1', 'mlb-3'],
    notes: ['Phones on silent; it matters here.', 'Ask for the back room if there is one.', 'Sit on the western steps, away from the bells.', 'Go just after dusk.'],
  },
  {
    id: 'company-no-conversation',
    name: 'Company without conversation',
    mood: 'together',
    span: 'Morning to sunset · flexible',
    summary: 'Breakfast at an Irani café, a shared table, a bookshop mezzanine, and the sea wall where everyone faces the same way.',
    stops: ['chg-3', 'frt-2', 'frt-4', 'chg-1'],
    notes: ['Bun maska and a newspaper.', 'Take the end of the long table.', 'Strangers reading side by side.', 'Nobody talks at sunset; everybody is there.'],
  },
  {
    id: 'makers-mile',
    name: "The makers' mile",
    mood: 'inspired',
    span: 'Saturday · about 5 hours',
    summary: 'Ink in a mill shed, stone arches, a white-walled gallery, then clay on a wheel.',
    stops: ['lbg-1', 'frt-3', 'kgh-2', 'kgh-1'],
    notes: ['Book the Saturday press workshop ahead.', 'Look up: the carved keystones are all different.', 'One room, one bench, take your time.', 'An open session ends the day with something you made.'],
  },
  {
    id: 'cross-city-night',
    name: 'A night that crosses the city',
    mood: 'alive',
    span: 'After 9 pm · until late',
    summary: 'Comedy in Versova, a mill turned stage in Worli, a rooftop in Kala Ghoda, then down to a basement in Colaba.',
    stops: ['vsv-3', 'wrl-2', 'kgh-3', 'col-3'],
    notes: ['The early show is the better one.', 'Check who is playing; Fridays are loudest.', 'A breather above the street.', 'Arrive after midnight, leave whenever.'],
  },
  {
    id: 'lost-in-the-north',
    name: 'Lost in the north',
    mood: 'lost',
    span: 'Morning · about 5 hours',
    summary: 'A forest road, a cave climb, sweet tea at the gate, then a dirt trail above the lake.',
    stops: ['brv-2', 'brv-1', 'brv-3', 'pwi-3', 'pwi-1'],
    notes: ['Enter at opening time for the birds.', 'Water and good shoes; the climb is steep.', 'Vada pav, earned.', 'The path forks; take the upper one.', 'End at the water as the heat breaks.'],
  },
  {
    id: 'dawn-dosa-katta',
    name: 'Dawn, dosa and the katta',
    mood: 'reconnect',
    span: 'Early morning · about 3 hours',
    summary: 'The flower market at five, filter coffee in Matunga, then the low wall where the neighbourhood meets.',
    stops: ['ddr-1', 'mtg-1', 'ddr-2', 'bnd-4'],
    notes: ['Go before six or you miss it.', 'Share a table; it is expected.', 'Sit on the katta and listen.', 'End among the old cottages of Ranwar.'],
  },
  {
    id: 'golden-west',
    name: 'Golden hour, westward',
    mood: 'slow',
    span: 'Sunset · about 2 hours',
    summary: 'Follow the sun down the western beaches, from the fishing jetty to the Bandstand rocks.',
    stops: ['vsv-1', 'juh-3', 'juh-1', 'bnd-1'],
    notes: ['Low tide is best.', 'A drink facing west.', 'Corn from the cart.', 'Last light on the fort.'],
  },
];

export const TRAILS = [...MUMBAI_TRAILS.map((t) => ({ ...t, cityId: 'mumbai' })), ...CITIES.filter((c) => c.id !== 'mumbai').flatMap((c) => c.trails)];
