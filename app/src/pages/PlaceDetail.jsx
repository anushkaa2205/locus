import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Page } from '../components/Shell.jsx';
import StreetMap from '../components/StreetMap.jsx';
import { Fingerprint } from '../components/Visuals.jsx';
import { SaveButton, CollectPicker, Atmosphere, Rhythm, Verified, MoodChip, PlaceTile, Empty, EstimateNote } from '../components/PlaceBits.jsx';
import { ExperienceCard, ExperienceForm, isRecent, RECENT_DAYS } from '../components/Experience.jsx';
import { Arrow, Check, Gem, Pin, Share, Clock } from '../components/Icons.jsx';
import { band, moodById } from '../data/moods.js';
import { placeById, priceLabel, RHYTHMS } from '../data/places.js';
import { cityById } from '../data/cities/index.js';
import { matchScore, whyItFits, suitableMoods, similarPlaces, bestSlotFor, seasonalNote, directionsUrl, isGem } from '../lib/match.js';
import { store, useMe, useMood, useMyData, useStore } from '../state.js';
import { fetchOne } from '../lib/nearby.js';
import { toast } from '../lib/toast.js';
import { useNeedLogin } from '../components/Shell.jsx';

export default function PlaceDetail() {
  const { id } = useParams();
  useStore((s) => s.placesVersion);
  const place = placeById[id];
  if (!place && /^osm-[nwr]\d+$/.test(id)) return <ExternalPlace id={id} />;
  if (!place || (place.archived && !store.isAdmin()))
    return (
      <Page title="Place not found">
        <div className="wrap empty-state empty-state--page">
          <h1 className="h2">We don't have that place.</h1>
          <p>It may have been removed from the curated list.</p>
          <Link to="/explore" className="btn btn--ink">
            Explore places
          </Link>
        </div>
      </Page>
    );
  return <PlaceView place={place} />;
}

// A place found on OpenStreetMap, opened from a link before this tab has seen it.
function ExternalPlace({ id }) {
  const [state, setState] = useState({ id, status: 'loading' });
  useEffect(() => {
    const ac = new AbortController();
    fetchOne(id, ac.signal)
      .then((p) => setState({ id, status: p ? 'ready' : 'missing' }))
      .catch(() => !ac.signal.aborted && setState({ id, status: 'error' }));
    return () => ac.abort();
  }, [id]);
  const place = placeById[id];
  if (place && state.status === 'ready') return <PlaceView place={place} />;
  return (
    <Page title={state.status === 'loading' ? 'Loading place' : 'Place not found'}>
      <div className="wrap empty-state empty-state--page">
        {state.status === 'loading' ? (
          <div className="near-loading" role="status">
            <span className="near-ping" aria-hidden="true" />
            Asking OpenStreetMap about this place…
          </div>
        ) : (
          <>
            <h1 className="h2">{state.status === 'error' ? 'OpenStreetMap did not answer.' : "We couldn't find that place."}</h1>
            <p>{state.status === 'error' ? 'Try again in a moment.' : 'It may have been renamed or removed on OpenStreetMap.'}</p>
            <Link to="/discover" className="btn btn--ink">
              Find places near you
            </Link>
          </>
        )}
      </div>
    </Page>
  );
}

function PlaceView({ place }) {
  const { mood, target } = useMood();
  const est = !!place.estimated;
  // opening a place makes its city the one being browsed (near me stays near me)
  useEffect(() => {
    if (!place.cityId) return;
    if (store.get().scope === 'near') store.noteCity(place.cityId);
    else store.setCity(place.cityId);
  }, [place.cityId]);
  const me = useMe();
  const data = useMyData();
  const need = useNeedLogin();
  const all = useStore((s) => s.experiences);
  const [writing, setWriting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [photo, setPhoto] = useState(0);

  useEffect(() => {
    store.logView(place.id);
    setPhoto(0);
    window.scrollTo(0, 0);
  }, [place.id]);

  const exps = useMemo(() => all.filter((e) => e.placeId === place.id && (e.status === 'published' || e.userId === me?.id)).sort((a, b) => b.visitedAt - a.visitedAt), [all, place.id, me]);
  const recent = exps.filter((e) => e.status === 'published' && isRecent(e));
  const gallery = [place.photo && { src: place.photo, alt: `Photograph: ${place.photoSubject}`, credit: 'Wikimedia Commons' }, ...exps.flatMap((e) => (e.photos || []).map((src) => ({ src, alt: `Community photo of ${place.name}`, credit: 'Community photo' })))].filter(Boolean);
  const match = matchScore(place, target, mood);
  const why = whyItFits(place, target, mood);
  const suits = suitableMoods(place);
  const best = bestSlotFor(place, target);
  const rhythm = RHYTHMS[place.rhythm] || RHYTHMS.cafe;
  const season = seasonalNote(place);
  const similar = similarPlaces(place, 4);
  const visited = data.visited.includes(place.id);
  const fitsMood = match >= 0.6;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: `${place.name} on LOCUS`, url });
      else {
        await navigator.clipboard.writeText(url);
        toast('Link copied');
      }
    } catch {
      /* cancelled */
    }
  };

  return (
    <Page title={place.name} className="pd">
      <section className="pd-hero">
        <div className="pd-gallery">
          {gallery.length ? (
            <>
              <img className="pd-img" src={gallery[photo].src} alt={gallery[photo].alt} />
              {gallery.length > 1 && (
                <span className="pd-count" aria-hidden="true">
                  {photo + 1} / {gallery.length}
                </span>
              )}
              {gallery.length > 1 && (
                <div className="pd-thumbs" role="group" aria-label="Gallery">
                  {gallery.map((g, i) => (
                    <button key={i} type="button" className="pd-thumb" aria-pressed={i === photo} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1} of ${gallery.length}`}>
                      <img src={g.src} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="pd-plate" role="img" aria-label={`No photograph yet. ${place.name}'s atmosphere drawn as a contour plate.`}>
              <Fingerprint attrs={place.attrs} size={460} labels />
            </div>
          )}
        </div>
        <div className="pd-head">
          <h1 className="display pd-h">{place.name}</h1>
          <p className="phead-code">
            {[place.kind, place.district].filter(Boolean).join(' · ')} · <span className="mono">{place.code}</span>
          </p>
          {est ? (
            <>
              {place.note && <p className="pd-note pd-note--plain">{place.note}</p>}
              <EstimateNote place={place} long />
              {place.photoPage && (
                <p className="hint pd-pictured">
                  Photo from{' '}
                  <a href={place.photoPage} target="_blank" rel="noreferrer">
                    Wikimedia Commons
                  </a>{' '}
                  (author and licence on its page).
                </p>
              )}
            </>
          ) : (
            <p className="pd-note serif-em">“{place.note}”</p>
          )}
          {!est && place.photo && !place.photoUrl && place.photoSubject && (
            <p className="hint pd-pictured">
              Pictured: {place.photoSubject}, the real place nearest this sample venue. <Link to="/credits">Photo credits</Link>
            </p>
          )}
          <div className="pd-tags">
            {isGem(place) && (
              <span className="place-gem">
                <Gem width={14} height={14} /> Hidden gem
              </span>
            )}
            <span className="tagpill">{priceLabel(place.price, place.estimated)}</span>
            {best && (
              <span className="tagpill">
                <Clock width={14} height={14} /> Best {best.label.toLowerCase()}
              </span>
            )}
          </div>
          <div className="pd-actions">
            <SaveButton place={place} />
            <CollectPicker place={place} />
            <a href={directionsUrl(place)} target="_blank" rel="noreferrer" className="btn btn--line btn--sm">
              <Pin width={18} height={18} /> Directions
            </a>
            <button type="button" className="btn btn--line btn--sm" onClick={share}>
              <Share width={18} height={18} /> Share
            </button>
            <button
              type="button"
              className={`btn btn--sm ${visited ? 'btn--ink' : 'btn--line'}`}
              aria-pressed={visited}
              onClick={() => {
                if (need('mark places as visited')) return;
                toast(store.toggleVisited(place.id) ? 'Marked as visited' : 'Unmarked');
              }}
            >
              <Check width={18} height={18} /> {visited ? 'Visited' : 'Been here'}
            </button>
          </div>
        </div>
      </section>

      <section className="pd-body wrap">
        <div className="pd-main">
          <article className="pd-why card">
            <div className="pd-why-score">
              <span className="pd-why-pct">{Math.round(match * 100)}%</span>
              <span className="label">match for {mood.name}</span>
            </div>
            <div>
              <h2 className="h3">Why LOCUS recommends this place</h2>
              <p>
                {fitsMood ? (
                  <>
                    For <strong>{mood.name}</strong>, this place fits because it is {why.length ? why.join(', ').toLowerCase() : 'close to the mood on most readings'}.
                  </>
                ) : (
                  <>
                    It is not a strong fit for <strong>{mood.name}</strong> right now. It suits {suits.map((s) => s.mood.name).join(' and ') || 'other moods'} better.
                  </>
                )}
              </p>
              <p className="hint">{est ? 'Based on readings estimated from what kind of place this is.' : 'Based on curated atmosphere readings.'} Change your mood to see how the fit changes.</p>
            </div>
          </article>

          <section aria-labelledby="atmo-h">
            <div className="row-head">
              <h2 id="atmo-h" className="h3">
                Atmosphere
              </h2>
              <Verified place={place} />
            </div>
            <div className="pd-atmo">
              <Atmosphere attrs={place.attrs} target={target} />
              <p className="hint">
                The tick on each bar is where <strong>{mood.name}</strong> sits. Words are {est ? 'estimated' : 'curated'}: {band('noise', place.attrs.noise).toLowerCase()}, {band('crowd', place.attrs.crowd).toLowerCase()},{' '}
                {band('open', place.attrs.open).toLowerCase()}.
              </p>
            </div>
          </section>

          <section aria-labelledby="suits-h" className="pd-suits">
            <h2 id="suits-h" className="h3">
              Suits these moods
            </h2>
            <div className="chip-row">
              {suits.map(({ mood: m, match: mm }) => (
                <button key={m.id} type="button" className="mchip-btn" onClick={() => store.setMood(m.id)} aria-pressed={m.id === mood.id}>
                  <MoodChip id={m.id} /> <span>{Math.round(mm * 100)}%</span>
                </button>
              ))}
            </div>
            <h3 className="label">Good for</h3>
            <div className="chip-row">
              {place.activities.map((a) => (
                <span key={a} className="tagpill">
                  {a}
                </span>
              ))}
            </div>
          </section>

          <section aria-labelledby="time-h" className="pd-time">
            <h2 id="time-h" className="h3">
              When to go
            </h2>
            <Rhythm place={place} recent={recent} />
            <div className="pd-time-notes">
              <div>
                <p className="label">Mornings</p>
                <p>{rhythm.am}</p>
              </div>
              <div>
                <p className="label">Evenings</p>
                <p>{rhythm.pm}</p>
              </div>
              {!est && (
                <div>
                  <p className="label">Monsoon</p>
                  <p>{season.monsoon}</p>
                </div>
              )}
              {!est && (
                <div>
                  <p className="label">Winter</p>
                  <p>{season.winter}</p>
                </div>
              )}
            </div>
            <p className="notice">
              {est ? `These are typical patterns for a ${(place.basis || place.kind).toLowerCase()}, not this place's own data or live conditions.` : 'These are typical patterns from curated data, not live conditions.'} {recent.length > 0 ? `${recent.length} community report${recent.length > 1 ? 's' : ''} from the last ${RECENT_DAYS} days ${recent.length > 1 ? 'are' : 'is'} shown in the dashed bars.` : `No community reports in the last ${RECENT_DAYS} days.`}
            </p>
          </section>

          <section aria-labelledby="exp-h" className="pd-exps">
            <div className="row-head">
              <h2 id="exp-h" className="h3">
                How it felt <span className="count">{exps.length} {exps.length === 1 ? 'experience' : 'experiences'}</span>
              </h2>
              {!writing && !editing && (
                <button
                  type="button"
                  className="btn btn--ink btn--sm"
                  onClick={() => {
                    if (need('share an experience')) return;
                    setWriting(true);
                  }}
                >
                  Share your experience
                </button>
              )}
            </div>
            {(writing || editing) && (
              <div className="card">
                <ExperienceForm
                  placeId={place.id}
                  initial={editing}
                  onDone={() => {
                    setWriting(false);
                    setEditing(null);
                  }}
                />
              </div>
            )}
            {exps.length === 0 ? (
              <Empty title="No experiences yet.">Be the first to say how this place felt.</Empty>
            ) : (
              <div className="exp-list">
                {exps.map((e) => (
                  <ExperienceCard key={e.id} e={e} showPlace={false} onEdit={setEditing} />
                ))}
              </div>
            )}
            <p className="hint">Community experiences are personal observations from members, separate from LOCUS's curated readings. All shown here are sample content.</p>
          </section>
        </div>

        <aside className="pd-side">
          <div className="card pd-map">
            <StreetMap items={[{ place, label: '' }]} selectedId={place.id} fitKey={place.id} ariaLabel={`Street map showing ${place.name}`} />
            <div className="pd-map-body">
              <p>
                <strong>{place.district || place.name}</strong>
                {cityById[place.cityId] ? `, ${cityById[place.cityId].name}` : ''}
              </p>
              {est ? (
                <p className="hint">
                  A real place listed on OpenStreetMap.{' '}
                  <a href={place.osmUrl} target="_blank" rel="noreferrer">
                    View it there
                  </a>
                </p>
              ) : (
                <p className="hint">
                  {place.lat.toFixed(4)}, {place.lon.toFixed(4)} · venue is illustrative; the neighbourhood is real.
                </p>
              )}
              <a href={directionsUrl(place)} target="_blank" rel="noreferrer" className="btn btn--ink btn--sm">
                Open directions <Arrow width={18} height={18} />
              </a>
            </div>
          </div>
          <div className="card pd-facts">
            <dl>
              <div>
                <dt>Category</dt>
                <dd>{place.kind}</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>{priceLabel(place.price, place.estimated)}</dd>
              </div>
              <div>
                <dt>Best for {mood.name}</dt>
                <dd>{best ? `${best.label} (${best.hours})` : 'Check opening times'}</dd>
              </div>
              <div>
                <dt>Popularity</dt>
                <dd>{place.pop < 0.3 ? 'Rarely on lists' : place.pop < 0.65 ? 'Known locally' : 'Well known'}</dd>
              </div>
            </dl>
          </div>
          <Link to={`/explore?place=${place.id}${est ? '&view=street' : ''}`} className="btn btn--line btn--sm">
            {est ? 'See it on the map' : 'See it on the relief map'}
          </Link>
        </aside>
      </section>

      <section className="pd-similar">
        <div className="wrap">
          <h2 className="h3">Feels similar</h2>
          <div className="tiles tiles--4">
            {similar.map((r) => (
              <PlaceTile key={r.place.id} place={r.place} match={r.match} why={whyItFits(r.place, place.attrs)} />
            ))}
          </div>
          <p className="hint">Similarity compares the six atmosphere readings, not category.</p>
        </div>
      </section>
    </Page>
  );
}

export { moodById };
