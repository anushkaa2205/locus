import { startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Page } from '../components/Shell.jsx';
import MoodCards from '../components/MoodCards.jsx';
import { PlaceTile, Atmosphere, Empty, MoodChip, markMorph } from '../components/PlaceBits.jsx';
import { FilterFields, NO_FILTERS, applyFilters, activeCount } from '../components/Filters.jsx';
import { Arrow, Search, Spark, MapIcon, Close } from '../components/Icons.jsx';
import { moodById, moodName } from '../data/moods.js';
import { placeById, moodPhoto } from '../data/places.js';
import { NeedScope, RadiusChips } from '../components/CityPicker.jsx';
import { rank, whyItFits, parseRequest, rankRequest, describeTarget, byDistance, fmtKm } from '../lib/match.js';
import { RADII, useNearby } from '../lib/nearby.js';
import { scrollToEl } from '../lib/motion.js';
import { store, useMe, useMood, useMyData, useStore, useScope } from '../state.js';

const examplesFor = (city) => [
  'Somewhere outdoors, peaceful and not too crowded',
  'Around people, but nobody talks to me',
  city ? `A bright place to work near ${city.districts[city.hub]?.name || city.name}` : 'A bright place to work nearby',
  'Cheap food and a lively crowd tonight',
];

function greeting(user, city) {
  const h = new Date().getHours();
  const part = h < 5 ? 'Late night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
  return user ? `${part}, ${user.name.split(' ')[0]}.` : city ? `${part} in ${city.name}.` : `${part} near you.`;
}

export default function Discover() {
  const user = useMe();
  const sc = useScope();
  const city = sc.near ? null : sc.city;
  const nb = useNearby(sc.here, sc.radiusKm);
  const { mood, target } = useMood();
  const data = useMyData();
  const collections = useStore((s) => s.collections);
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [req, setReq] = useState(() => (params.get('q') ? parseRequest(params.get('q'), mood) : null));
  const [filters, setFilters] = useState(NO_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  useStore((s) => s.placesVersion);

  useEffect(() => {
    if (req?.city) store.setCity(req.city);
    else if (req?.nearMe) store.setNear();
    if (req) store.setTarget(req.target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After a search, bring the results into view (a deep link opens as it is).
  const resultsRef = useRef(null);
  const wantScroll = useRef(false);
  // runs once the searched request has committed, so the layout above no longer moves
  useEffect(() => {
    if (!wantScroll.current || !req) return;
    wantScroll.current = false;
    const id = requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (!el) return;
      el.querySelector('.disc-count')?.focus({ preventScroll: true });
      scrollToEl(el);
    });
    return () => cancelAnimationFrame(id);
  }, [req]);

  const ask = (text) => {
    const t = text.trim();
    if (!t) return document.querySelector('.disc-moods')?.scrollIntoView({ behavior: 'smooth' });
    const r = parseRequest(t, mood);
    // one store write: "quiet places in Delhi" moves to Delhi, "near me" looks around you
    store.ask({ moodId: r.mood.id, target: r.target, query: t, cityId: r.city || null, near: !r.city && !!r.nearMe });
    wantScroll.current = true;
    startTransition(() => {
      setReq(r);
      setQ(t);
      setParams({ q: t }, { replace: true });
    });
  };
  const clearAsk = () => {
    setReq(null);
    setQ('');
    store.resetTune();
    setParams({}, { replace: true });
  };

  const ranked = useMemo(() => {
    if (sc.near) {
      if (!sc.here) return [];
      const base = req ? rankRequest(req, nb.places) : rank(target, { mood, places: nb.places });
      return applyFilters(byDistance(base, sc.here, sc.radiusKm), filters);
    }
    if (!city) return [];
    const base = req ? rankRequest({ ...req, cityId: city.id }) : rank(target, { mood });
    return applyFilters(base, filters);
  }, [req, target, mood, filters, city, sc.near, sc.here, sc.radiusKm, nb.places]);
  const top = ranked.slice(0, 9);
  const words = describeTarget(target);
  const recent = (data.history || []).map((h) => placeById[h.placeId]).filter((p) => p && !p.archived && (sc.near || p.cityId === city?.id)).slice(0, 4);
  const moodCols = collections.filter((c) => c.public && c.mood === mood.id && (sc.near || placeById[c.places[0]]?.cityId === city?.id)).slice(0, 3);
  const n = activeCount(filters);
  if (sc.near ? !sc.here : !city) return <NeedScope title="Discover" what="places that fit your mood" />;
  const shown = city || sc.standing;
  const EXAMPLES = examplesFor(shown);
  const photo = moodPhoto(mood, shown?.id || null);
  const loading = sc.near && nb.status === 'loading';
  const wider = RADII.find((r) => r > sc.radiusKm);

  return (
    <Page title="Discover" className="discover">
      <section className="disc-hero">
        <img key={photo} className="disc-hero-img" src={`/photos/${photo}.jpg`} alt="" decoding="async" />
        <div className="wrap">
          <h1 className="display disc-h">
            What are you in the <em className="serif-em">mood</em> for?
          </h1>
          <p className="phead-code disc-greet">{greeting(user, shown)}</p>
          <form
            className="ask"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              ask(q);
            }}
          >
            <Search className="ask-icon" />
            <label htmlFor="ask" className="sr-only">
              Describe the experience you want
            </label>
            <input id="ask" value={q} onChange={(e) => setQ(e.target.value)} placeholder="How do you want to feel? e.g. outdoors and quiet" maxLength={200} autoComplete="off" />
            {req && (
              <button type="button" className="icon-btn" onClick={clearAsk} aria-label="Clear the description">
                <Close width={20} height={20} />
              </button>
            )}
            <button type="submit" className="btn btn--ink">
              Find it <Arrow width={18} height={18} />
            </button>
          </form>
          {!req && (
            <div className="ask-examples">
              <span className="label">Try</span>
              {EXAMPLES.map((x) => (
                <button key={x} type="button" className="chip-btn" onClick={() => ask(x)}>
                  “{x}”
                </button>
              ))}
            </div>
          )}
          {req && (
            <div className="readas" aria-live="polite">
              <p className="readas-h">
                <span className="label">Read as</span>
                <MoodChip id={req.mood.id} />
                {req.heard.map((h) => (
                  <span key={h} className="tagpill">
                    {h}
                  </span>
                ))}
              </p>
              {!req.understood && <p className="hint">We didn't recognise much in that, so these lean on the {req.mood.name} mood. Try words like quiet, outdoors, busy, cheap, read or near Bandra.</p>}
            </div>
          )}
        </div>
      </section>

      <section className="disc-moods">
        <div className="wrap">
          <div className="row-head">
            <h2 className="h3">Or pick a mood</h2>
            <Link to="/surprise" className="btn btn--line btn--sm">
              <Spark width={18} height={18} /> Surprise me
            </Link>
          </div>
          <MoodCards
            value={req ? null : mood.id}
            onChange={(id) => {
              setReq(null);
              setQ('');
              setParams({}, { replace: true });
              store.setMood(id, { log: true });
            }}
            label="How do you want to feel?"
          />
        </div>
      </section>

      <section className="disc-results" ref={resultsRef}>
        <div className="wrap disc-grid">
          <aside className="translate-card" aria-labelledby="tr-h">
            <h2 id="tr-h" className="translate-card-h display">
              {req ? 'Your words' : mood.name}
            </h2>
            <p className="label">How LOCUS reads it</p>
            <p className="translate-card-line">{req ? `“${req.heard.length ? q : q}”` : mood.line}</p>
            <p className="translate-card-say">
              becomes <strong>{words.map((w) => w.word.toLowerCase()).join(' · ')}</strong>
            </p>
            <Atmosphere attrs={target} />
            <p className="hint">
              {sc.near
                ? "Places are ranked by how close their atmosphere sits to these readings, then by distance. For places found on OpenStreetMap the readings are estimated from the kind of place; LOCUS's own venues are curated."
                : `Places are ranked by how close their curated atmosphere sits to these readings, then nudged by activities that suit ${moodName(req?.mood.id || mood.id)}.`}
            </p>
            <div className="translate-actions">
              <button type="button" className="btn btn--line btn--sm" aria-expanded={showFilters} onClick={() => setShowFilters((s) => !s)}>
                Refine{n ? ` · ${n}` : ''}
              </button>
              <Link to="/explore" className="btn btn--ink btn--sm">
                <MapIcon width={18} height={18} /> See on the map
              </Link>
            </div>
            {showFilters && (
              <div className="translate-filters">
                <FilterFields value={filters} onChange={setFilters} compact />
                {n > 0 && (
                  <button type="button" className="link-btn" onClick={() => setFilters(NO_FILTERS)}>
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </aside>

          <div>
            <div className="row-head">
              <h2 className="h3 disc-count" tabIndex={-1}>
                {sc.near ? `Within ${sc.radiusKm} km of you` : 'Recommended for you'} <span className="count">{loading ? 'looking…' : `${ranked.length} matches`}</span>
              </h2>
              {sc.near && <RadiusChips />}
            </div>
            {sc.near && nb.status === 'error' && (
              <p className="hint hint--err" role="alert">
                OpenStreetMap did not answer just now{ranked.length ? ', so only LOCUS venues are shown' : ''}.{' '}
                <button type="button" className="link-btn" onClick={nb.retry}>
                  Try again
                </button>
              </p>
            )}
            {loading && !top.length ? (
              <div className="near-loading" role="status">
                <span className="near-ping" aria-hidden="true" />
                Looking around you…
              </div>
            ) : top.length === 0 ? (
              sc.near && activeCount(filters) === 0 ? (
                <Empty
                  title={`Nothing named within ${sc.radiusKm} km.`}
                  action={
                    wider && (
                      <button type="button" className="btn btn--line btn--sm" onClick={() => store.setRadius(wider)}>
                        Widen to {wider} km
                      </button>
                    )
                  }
                >
                  OpenStreetMap lists none of the parks, cafés, libraries or other places LOCUS looks for this close. Widen the circle, or pick a city from the top of the page.
                </Empty>
              ) : (
                <Empty title="Nothing fits all of that." action={<button type="button" className="btn btn--line btn--sm" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>}>
                  {sc.near ? 'Loosen a filter or widen the circle.' : 'Loosen a filter or widen the distance; LOCUS only lists places it has curated.'}
                </Empty>
              )
            ) : (
              <>
                <TopPick r={top[0]} target={target} mood={req?.mood || mood} />
                <div className="tiles">
                  {top.slice(1).map((r, i) => (
                    <PlaceTile key={r.place.id} place={r.place} match={r.match} why={whyItFits(r.place, target, req?.mood || mood)} distance={r.distance} rank={i + 2} />
                  ))}
                </div>
                {sc.near && <p className="osm-note">Places © OpenStreetMap contributors. Their readings are estimated from the kind of place, not measured.</p>}
              </>
            )}
          </div>
        </div>
      </section>

      {(recent.length > 0 || moodCols.length > 0) && (
        <section className="disc-more">
          <div className="wrap disc-more-grid">
            {recent.length > 0 && (
              <div>
                <h2 className="h3">Recently explored</h2>
                <ul className="mini-list">
                  {recent.map((p) => (
                    <li key={p.id}>
                      <Link to={`/places/${p.id}`} className="mini">
                        <span className="mini-thumb">{p.photoSm ? <img src={p.photoSm} alt="" /> : <span className="plate-swatch" />}</span>
                        <span>
                          <strong>{p.name}</strong>
                          <small>
                            {p.kind} · {p.district}
                          </small>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {moodCols.length > 0 && (
              <div>
                <h2 className="h3">Collections that feel like {mood.name.toLowerCase()}</h2>
                <ul className="mini-list">
                  {moodCols.map((c) => (
                    <li key={c.id}>
                      <Link to={`/collections/${c.id}`} className="mini">
                        <span className="mini-thumb">{placeById[c.cover]?.photoSm ? <img src={placeById[c.cover].photoSm} alt="" /> : <span className="plate-swatch" />}</span>
                        <span>
                          <strong>{c.name}</strong>
                          <small>{c.places.length} {c.places.length === 1 ? 'place' : 'places'}</small>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
    </Page>
  );
}

function TopPick({ r, target, mood }) {
  const why = whyItFits(r.place, target, mood);
  const m = moodById[mood.id];
  return (
    <Link to={`/places/${r.place.id}`} className="toppick" viewTransition onClick={markMorph}>
      <span className="toppick-photo">
        {r.place.photo ? <img src={r.place.photo} alt={`Photograph: ${r.place.photoSubject}`} /> : <span className="plate-swatch" />}
      </span>
      <span className="toppick-body">
        <span className="toppick-name display">{r.place.name}</span>
        <span className="toppick-score" style={{ '--m': r.match }}>
          <strong>{Math.round(r.match * 100)}%</strong> best match
        </span>
        <span className="toppick-sub">
          {r.place.kind}
          {r.place.district ? ` · ${r.place.district}` : ''}
          {r.distance != null ? ` · ${fmtKm(r.distance)}` : ''}
        </span>
        {r.place.note && <span className="toppick-note">{r.place.estimated ? r.place.note : `“${r.place.note}”`}</span>}
        <span className="toppick-why">
          <strong>Why LOCUS recommends it:</strong> {why.length ? `${why.join(', ').toLowerCase()}.` : `its readings sit close to ${m.name}.`}
        </span>
        <span className="btn btn--ink btn--sm toppick-cta">
          Open the place <Arrow width={18} height={18} />
        </span>
      </span>
    </Link>
  );
}
