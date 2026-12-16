import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ReliefStage from '../components/ReliefStage.jsx';
import StreetMap from '../components/StreetMap.jsx';
import { MoodKeys } from '../components/Controls.jsx';
import { AppHeader, usePageTitle } from '../components/Shell.jsx';
import { PlacePlate } from '../components/Visuals.jsx';
import { PlaceTile, SaveButton, Atmosphere, MoodChip, placeSub, EstimateNote } from '../components/PlaceBits.jsx';
import { FilterFields, NO_FILTERS, applyFilters, activeCount, OriginPicker } from '../components/Filters.jsx';
import { Arrow, Close, Gem, Plus, Reset, Search, Grid, MapIcon, Layers, Peak, Play, Pause, Pin } from '../components/Icons.jsx';
import { moodById } from '../data/moods.js';
import { PLACES, placeById, priceLabel, cityPlaces } from '../data/places.js';
import { NeedScope, RadiusChips } from '../components/CityPicker.jsx';
import { rank, isGem, whyItFits, matchScore, directionsUrl, bestSlotFor, byDistance } from '../lib/match.js';
import { useNearby } from '../lib/nearby.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { store, useMood, useStore, useScope, trailById } from '../state.js';

const VIEWS = [
  ['relief', 'Relief', Peak],
  ['street', 'Street', MapIcon],
  ['grid', 'Grid', Grid],
];

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const { mood, target } = useMood();
  const version = useStore((s) => s.placesVersion);
  const reliefRef = useRef(null);
  const [view, setView] = useState(params.get('view') || 'relief');
  const [selectedId, setSelectedId] = useState(params.get('place'));
  const [filters, setFilters] = useState(NO_FILTERS);
  const [query, setQuery] = useState('');
  const [sheet, setSheet] = useState(false); // mobile: list sheet expanded
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [hoverId, setHoverId] = useState(null);
  const trail = params.get('trail') ? trailById(params.get('trail')) : null;
  const sc = useScope();
  // near me: real places around the visitor (a curated trail always opens in its city)
  const near = sc.near && !trail;
  const city = near ? null : sc.city || (trail ? sc.lastCity : null);
  const nb = useNearby(near ? sc.here : null, sc.radiusKm);
  const shownView = near && view === 'relief' ? 'street' : view;
  usePageTitle(trail ? `${trail.name} · Explore` : `Explore · ${mood.name}`);

  // a trail or place link decides the city, so deep links never open in the wrong one
  const linked = trail?.cityId || placeById[params.get('place')]?.cityId;
  useEffect(() => {
    if (linked && (linked !== city?.id || sc.near)) store.setCity(linked);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linked]);

  const setParam = useCallback(
    (k, v) => {
      const next = new URLSearchParams(window.location.search);
      if (v) next.set(k, v);
      else next.delete(k);
      setParams(next, { replace: true });
    },
    [setParams]
  );

  const select = useCallback(
    (id, { fly = true } = {}) => {
      setSelectedId(id);
      setParam('place', id);
      const p = id && placeById[id];
      const r = reliefRef.current;
      if (r && fly) {
        if (p) r.flyTo(p.x, p.y);
        else r.goHome();
      }
    },
    [setParam]
  );

  const switchView = (v) => {
    setView(v);
    setParam('view', v === 'relief' ? null : v);
  };

  const onReady = useCallback((r) => {
    reliefRef.current = r;
    const p = selectedId && placeById[selectedId];
    if (p) {
      r.setInset(window.matchMedia('(min-width: 961px)').matches ? 420 : 0);
      setTimeout(() => r.flyTo(p.x, p.y), 300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const r = reliefRef.current;
    if (!r) return;
    r.setInset(selectedId && window.matchMedia('(min-width: 961px)').matches ? 420 : 0);
  }, [selectedId]);

  // switching city drops a selection from the old one
  useEffect(() => {
    if (city && selectedId && placeById[selectedId]?.cityId !== city.id) select(null, { fly: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city?.id]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && selectedId && select(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, select]);

  // ranked + filtered + searched
  const results = useMemo(() => {
    let list;
    if (near) {
      if (!sc.here) return [];
      list = applyFilters(byDistance(rank(target, { mood, places: nb.places }), sc.here, sc.radiusKm), filters);
    } else {
      if (!city) return [];
      list = applyFilters(rank(target, { mood }), filters);
    }
    const q = query.trim().toLowerCase();
    if (q) list = list.filter(({ place: p }) => `${p.name} ${p.kind} ${p.district} ${p.activities.join(' ')}`.toLowerCase().includes(q));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, mood, filters, query, version, city, near, sc.here, sc.radiusKm, nb.places]);
  const visibleIds = useMemo(() => new Set(results.map((r) => r.place.id)), [results]);
  const n = activeCount(filters) + (query.trim() ? 1 : 0);

  // the relief: filtered-out places sink to zero
  const reliefOverride = useMemo(() => {
    if (trail) return null;
    if (!n) return null;
    const o = {};
    PLACES.forEach((p) => (o[p.id] = 0));
    results.forEach((r) => (o[r.place.id] = r.match));
    return o;
  }, [results, n, trail]);

  if (near ? !sc.here : !city) return linked ? null : <NeedScope title="Explore" what="places to map by mood" />;
  const here = city ? cityPlaces(city.id) : [];
  const views = near ? VIEWS.filter(([v]) => v !== 'relief') : VIEWS;
  const looking = near && nb.status === 'loading';

  return (
    <div className={`xp xp--${shownView} ${sheet ? 'is-sheet' : ''}`}>
      <a className="skip" href="#xp-panel">
        Skip to results
      </a>
      <AppHeader />
      <div className="xp-body">
        <aside id="xp-panel" className="xp-panel" aria-label="Search, moods and results">
          <button type="button" className="xp-handle" onClick={() => setSheet((s) => !s)} aria-expanded={sheet}>
            <span className="xp-handle-bar" aria-hidden="true" />
            {trail ? trail.name : looking && !results.length ? 'Looking around you…' : `${results.length} places${near ? ' near you' : ''} · ${mood.name}`}
          </button>
          {trail ? (
            <TrailWalk trail={trail} relief={reliefRef} onSelect={select} selectedId={selectedId} onExit={() => setParam('trail', null)} />
          ) : (
            <div className="xp-panel-inner">
              <div className="xp-search">
                <Search className="ask-icon" />
                <label htmlFor="xp-q" className="sr-only">
                  Search places
                </label>
                <input id="xp-q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, area or activity" />
                {query && (
                  <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => setQuery('')}>
                    <Close width={18} height={18} />
                  </button>
                )}
              </div>
              <div>
                <p className="label">Mood</p>
                <MoodKeys size="sm" label="Mood" />
              </div>
              <div className="xp-filterbar">
                <button type="button" className="btn btn--line btn--sm" aria-expanded={filtersOpen} aria-controls="xp-filters" onClick={() => setFiltersOpen((o) => !o)}>
                  <Layers width={18} height={18} /> Filters{activeCount(filters) ? ` · ${activeCount(filters)}` : ''}
                </button>
                {n > 0 && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setFilters(NO_FILTERS);
                      setQuery('');
                    }}
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div id="xp-filters" hidden={!filtersOpen} className="xp-filters">
                <FilterFields value={filters} onChange={setFilters} compact />
              </div>
              <h2 className="panel-sub">
                {near ? `Best fits within ${sc.radiusKm} km` : 'Best fits'} <span>{looking ? 'looking…' : `${results.length} places`}</span>
              </h2>
              {near && nb.status === 'error' && (
                <p className="hint hint--err" role="alert">
                  OpenStreetMap did not answer just now.{' '}
                  <button type="button" className="link-btn" onClick={nb.retry}>
                    Try again
                  </button>
                </p>
              )}
              {looking && !results.length ? (
                <div className="near-loading" role="status">
                  <span className="near-ping" aria-hidden="true" />
                  Looking around you…
                </div>
              ) : results.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-title">{near && !n ? `Nothing named within ${sc.radiusKm} km.` : 'No places fit every filter.'}</p>
                  <button
                    type="button"
                    className="btn btn--line btn--sm"
                    onClick={() => {
                      setFilters(NO_FILTERS);
                      setQuery('');
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <ol className="results">
                  {results.map(({ place, match, distance }, i) => (
                    <li key={place.id} onPointerEnter={() => setHoverId(place.id)} onPointerLeave={() => setHoverId(null)}>
                      <button type="button" className="result" aria-pressed={place.id === selectedId} onClick={() => select(place.id)}>
                        <span className="result-rank">{i + 1}</span>
                        <span className="result-main">
                          <span className="result-name">
                            {place.name}
                            {isGem(place) && <Gem width={14} height={14} aria-label="hidden gem" />}
                          </span>
                          <span className="result-sub">{placeSub(place, distance)}</span>
                        </span>
                        <span className="result-pct" style={{ '--m': match }}>
                          {Math.round(match * 100)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
              {near && results.length > 0 && <p className="osm-note">Places © OpenStreetMap contributors; their readings are estimated from the kind of place.</p>}
            </div>
          )}
        </aside>

        <div className="xp-stage">
          {shownView === 'relief' && city && (
            <ReliefStage
              key={`relief-${city.id}-${here.length}`}
              city={city}
              view="explore"
              interactive
              markerCount={10}
              places={trail ? here : here.filter((p) => !p.archived && (visibleIds.has(p.id) || !n))}
              selectedId={selectedId || hoverId}
              onSelect={(id) => select(id)}
              onReady={onReady}
              matchOverride={trail ? trailOverride(trail, target) : reliefOverride}
              route={trail ? trail.stops : null}
              ariaLabel={`Relief map of ${city.name} shaped by the ${mood.name} mood. Peaks are places; higher means a closer match. The list beside the map holds the same places.`}
            />
          )}
          {shownView === 'street' && (
            <StreetMap
              items={(trail ? trail.stops.map((id) => ({ place: placeById[id] })) : results.slice(0, 40)).map((r, i) => ({ place: r.place, label: trail ? i + 1 : Math.round(r.match * 100), minor: !trail && i >= 12 }))}
              fitTo={trail ? null : results.slice(0, 8).map((r) => r.place)}
              route={trail ? trail.stops.map((id) => placeById[id]) : null}
              selectedId={selectedId || hoverId}
              onSelect={(id) => select(id)}
              userLoc={near ? { ...sc.here, label: 'You (roughly)' } : filters.origin}
              around={near ? { ...sc.here, radiusKm: sc.radiusKm } : null}
              fitKey={`${near ? `near-${sc.here.lat},${sc.here.lon},${sc.radiusKm}` : city.id}-${trail?.id}-${mood.id}-${results.length}-${filters.origin?.code}`}
              ariaLabel="Street map of matching places"
            />
          )}
          {shownView === 'grid' && (
            <div className="xp-grid">
              <div className="tiles">
                {(trail ? trail.stops.map((id) => ({ place: placeById[id], match: matchScore(placeById[id], target, mood) })) : results).map((r, i) => (
                  <PlaceTile key={r.place.id} place={r.place} match={r.match} why={whyItFits(r.place, target, mood)} distance={r.distance} rank={i + 1} />
                ))}
              </div>
            </div>
          )}

          <div className="xp-tools" data-reserve>
            <div className="viewswitch" role="radiogroup" aria-label="Map style">
              {views.map(([v, label, Icon]) => (
                <button key={v} type="button" role="radio" aria-checked={shownView === v} className="viewswitch-opt" onClick={() => switchView(v)}>
                  <Icon width={18} height={18} /> {label}
                </button>
              ))}
            </div>
          </div>
          {shownView === 'relief' && city && (
            <>
              <div className="stage-tools" data-reserve>
                <button type="button" className="tool" onClick={() => reliefRef.current?.zoom(0.8)} aria-label="Zoom in">
                  <Plus />
                </button>
                <button type="button" className="tool" onClick={() => reliefRef.current?.zoom(1.25)} aria-label="Zoom out">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                    <path d="M5 12h14" />
                  </svg>
                </button>
                <button type="button" className="tool" onClick={() => select(null)} aria-label="Reset view">
                  <Reset />
                </button>
              </div>
              <div className="stage-legend" aria-hidden="true" data-reserve>
                <span className="legend-scale legend-scale--h">
                  {[5, 4, 3, 2, 1, 0].map((i) => (
                    <span key={i} style={{ background: `var(--r${i})` }} />
                  ))}
                </span>
                <span>Higher peak = closer match · stylised, not to scale</span>
              </div>
            </>
          )}
          {shownView === 'street' && !trail && (
            <div className="xp-near" data-reserve>
              {near ? <RadiusChips /> : <OriginPicker value={filters.origin} onChange={(o) => setFilters((f) => ({ ...f, origin: o, maxKm: o ? f.maxKm || 5 : 0 }))} />}
            </div>
          )}
          {selectedId && placeById[selectedId] && shownView !== 'grid' && <Preview place={placeById[selectedId]} target={target} mood={mood} distance={results.find((r) => r.place.id === selectedId)?.distance} onClose={() => select(null)} />}
        </div>
      </div>
    </div>
  );
}

function trailOverride(trail, target) {
  const o = {};
  PLACES.forEach((p) => (o[p.id] = 0));
  trail.stops.forEach((id) => placeById[id] && (o[id] = Math.max(0.55, matchScore(placeById[id], target))));
  return o;
}

/* ───────── Preview card (marker selected) ───────── */
function Preview({ place, target, mood, distance, onClose }) {
  const match = matchScore(place, target, mood);
  const why = whyItFits(place, target, mood);
  const best = bestSlotFor(place, target);
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, [place.id]);
  return (
    <article className="place preview" aria-labelledby="pv-h" key={place.id} data-reserve>
      <div className="place-photo">
        <PlacePlate place={place} sizes="(max-width: 960px) 100vw, 400px" lazy={false} />
        <button ref={closeRef} type="button" className="tool place-close" onClick={onClose} aria-label="Close preview">
          <Close />
        </button>
      </div>
      <div className="place-body">
        <div className="place-head">
          <div>
            <h2 id="pv-h" className="place-name">
              {place.name}
            </h2>
            <p className="place-sub">{placeSub(place, distance)}</p>
          </div>
          <div className="place-score">
            <p className="place-pct" aria-label={`${Math.round(match * 100)} percent match for ${mood.name}`}>
              {Math.round(match * 100)}
              <span>%</span>
            </p>
            {isGem(place) && (
              <p className="place-gem">
                <Gem width={14} height={14} /> Hidden gem
              </p>
            )}
          </div>
        </div>
        {place.note && <p className="place-note">{place.note}</p>}
        {place.estimated && <EstimateNote place={place} />}
        {why.length > 0 && (
          <ul className="why" aria-label="Why it matches">
            {why.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}
        <Atmosphere attrs={place.attrs} target={target} />
        <p className="preview-facts">
          <span>{priceLabel(place.price, place.estimated)}</span>
          {best && <span>Best for {mood.name}: {best.label.toLowerCase()}</span>}
        </p>
        <div className="place-actions">
          <Link to={`/places/${place.id}`} className="btn btn--ink btn--sm">
            Full profile <Arrow width={18} height={18} />
          </Link>
          <SaveButton place={place} />
          <a href={directionsUrl(place)} target="_blank" rel="noreferrer" className="btn btn--line btn--sm">
            <Pin width={18} height={18} /> Directions
          </a>
        </div>
      </div>
    </article>
  );
}

/* ───────── Walk a trail on the map ───────── */
function TrailWalk({ trail, relief, onSelect, selectedId, onExit }) {
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const tm = moodById[trail.mood];
  useEffect(() => {
    store.setMood(trail.mood);
  }, [trail.mood]);
  useEffect(() => {
    if (!playing) return;
    const next = step + 1;
    if (next >= trail.stops.length) return setPlaying(false);
    const t = setTimeout(() => {
      setStep(next);
      onSelect(trail.stops[next]);
    }, step === -1 ? 200 : 3200);
    return () => clearTimeout(t);
  }, [playing, step, trail, onSelect]);
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (step >= trail.stops.length - 1) setStep(-1);
    relief.current?.goHome();
    if (!window.matchMedia('(min-width: 961px)').matches) window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    setPlaying(true);
  };
  return (
    <div className="xp-panel-inner">
      <p className="label">Walking a trail</p>
      <h1 className="panel-h display">{trail.name}</h1>
      <MoodChip id={tm.id} />
      <p className="panel-line">{trail.summary}</p>
      <div className="row-actions">
        <button type="button" className="btn btn--ink btn--sm" onClick={toggle}>
          {playing ? <Pause width={18} height={18} /> : <Play width={18} height={18} />} {playing ? 'Pause' : step >= 0 && step < trail.stops.length - 1 ? 'Keep walking' : 'Walk it'}
        </button>
        <Link to={`/trails/${trail.id}`} className="btn btn--line btn--sm">
          Trail details
        </Link>
        <button type="button" className="link-btn" onClick={onExit}>
          Exit trail
        </button>
      </div>
      <ol className="walk-stops">
        {trail.stops.map((sid, i) => {
          const p = placeById[sid];
          if (!p) return null;
          const state = step === -1 ? 'idle' : i < step ? 'done' : i === step ? 'here' : 'ahead';
          return (
            <li key={sid} data-state={state}>
              <button
                type="button"
                className={`walk-stop ${sid === selectedId ? 'is-sel' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setStep(i);
                  onSelect(sid);
                }}
              >
                <span className="walk-n">{i + 1}</span>
                <span>
                  <span className="walk-name">{p.name}</span>
                  <span className="walk-sub">{trail.notes?.[i] || `${p.kind} · ${p.district}`}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
