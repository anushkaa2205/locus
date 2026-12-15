import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Page } from '../components/Shell.jsx';
import MoodCards from '../components/MoodCards.jsx';
import { PlaceTile, Atmosphere, Empty, MoodChip } from '../components/PlaceBits.jsx';
import { FilterFields, NO_FILTERS, applyFilters, activeCount } from '../components/Filters.jsx';
import { Arrow, Search, Spark, MapIcon, Close } from '../components/Icons.jsx';
import { moodById, moodName } from '../data/moods.js';
import { placeById } from '../data/places.js';
import { rank, whyItFits, parseRequest, rankRequest, describeTarget } from '../lib/match.js';
import { store, useMe, useMood, useMyData, useStore } from '../state.js';

const EXAMPLES = ['Somewhere outdoors, peaceful and not too crowded', 'Around people, but nobody talks to me', 'A bright place to work near Fort', 'Cheap food and a lively crowd tonight'];

function greeting(user) {
  const h = new Date().getHours();
  const part = h < 5 ? 'Late night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
  return user ? `${part}, ${user.name.split(' ')[0]}.` : `${part} in Mumbai.`;
}

export default function Discover() {
  const user = useMe();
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
    if (req) store.setTarget(req.target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ask = (text) => {
    const t = text.trim();
    if (!t) return;
    const r = parseRequest(t, mood);
    setReq(r);
    setQ(t);
    store.setMood(r.mood.id, { log: true, query: t });
    store.setTarget(r.target);
    setParams({ q: t }, { replace: true });
  };
  const clearAsk = () => {
    setReq(null);
    setQ('');
    store.resetTune();
    setParams({}, { replace: true });
  };

  const ranked = useMemo(() => {
    const base = req ? rankRequest(req) : rank(target, { mood });
    return applyFilters(base, filters);
  }, [req, target, mood, filters]);
  const top = ranked.slice(0, 9);
  const words = describeTarget(target);
  const recent = (data.history || []).map((h) => placeById[h.placeId]).filter((p) => p && !p.archived).slice(0, 4);
  const moodCols = collections.filter((c) => c.public && c.mood === mood.id).slice(0, 3);
  const n = activeCount(filters);

  return (
    <Page title="Discover" className="discover">
      <section className="disc-hero">
        <div className="wrap">
          <p className="kicker">{greeting(user)}</p>
          <h1 className="display disc-h">
            What are you in the <em className="serif-em">mood</em> for?
          </h1>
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
            <input id="ask" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Describe how you want to feel… e.g. somewhere outdoors, peaceful and not too crowded" maxLength={200} autoComplete="off" />
            {req && (
              <button type="button" className="icon-btn" onClick={clearAsk} aria-label="Clear the description">
                <Close width={20} height={20} />
              </button>
            )}
            <button type="submit" className="btn btn--ink" disabled={!q.trim()}>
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

      <section className="disc-results">
        <div className="wrap disc-grid">
          <aside className="translate-card" aria-labelledby="tr-h">
            <p className="label">The translation</p>
            <h2 id="tr-h" className="translate-card-h display">
              {req ? 'Your words' : mood.name}
            </h2>
            <p className="translate-card-line">{req ? `“${req.heard.length ? q : q}”` : mood.line}</p>
            <p className="translate-card-say">
              becomes <strong>{words.map((w) => w.word.toLowerCase()).join(' · ')}</strong>
            </p>
            <Atmosphere attrs={target} />
            <p className="hint">Places are ranked by how close their curated atmosphere sits to these readings, then nudged by activities that suit {moodName(req?.mood.id || mood.id)}.</p>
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
              <h2 className="h3">
                Recommended for you <span className="count">{ranked.length} matches</span>
              </h2>
            </div>
            {top.length === 0 ? (
              <Empty title="Nothing fits all of that." action={<button type="button" className="btn btn--line btn--sm" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>}>
                Loosen a filter or widen the distance; LOCUS only lists places it has curated.
              </Empty>
            ) : (
              <>
                <TopPick r={top[0]} target={target} mood={req?.mood || mood} />
                <div className="tiles">
                  {top.slice(1).map((r, i) => (
                    <PlaceTile key={r.place.id} place={r.place} match={r.match} why={whyItFits(r.place, target, req?.mood || mood)} distance={r.distance} rank={i + 2} />
                  ))}
                </div>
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
    <Link to={`/places/${r.place.id}`} className="toppick">
      <span className="toppick-photo">
        {r.place.photo ? <img src={r.place.photo} alt={`${r.place.name}, ${r.place.district}`} /> : <span className="plate-swatch" />}
      </span>
      <span className="toppick-body">
        <span className="label">Best match · {Math.round(r.match * 100)}%</span>
        <span className="toppick-name display">{r.place.name}</span>
        <span className="toppick-sub">
          {r.place.kind} · {r.place.district}
        </span>
        <span className="toppick-note">“{r.place.note}”</span>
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
