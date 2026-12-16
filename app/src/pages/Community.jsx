import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Page, PageHead, Avatar, useNeedLogin } from '../components/Shell.jsx';
import { ExperienceCard, ExperienceForm, isRecent } from '../components/Experience.jsx';
import { PlacePlate } from '../components/Visuals.jsx';
import { Empty } from '../components/PlaceBits.jsx';
import { Camera } from '../components/Icons.jsx';
import { MOODS, moodName, moodById, band } from '../data/moods.js';
import { placeById, moodPhoto } from '../data/places.js';
import { useMe, useStore, useCity } from '../state.js';

export default function Community() {
  const exps = useStore((s) => s.experiences);
  const users = useStore((s) => s.users);
  const me = useMe();
  const need = useNeedLogin();
  const [mood, setMood] = useState('');
  const [photos, setPhotos] = useState(false);
  const [recentOnly, setRecentOnly] = useState(false);
  const city = useCity();
  const [allCities, setAllCities] = useState(false);
  const inScope = (e) => allCities || !city || placeById[e.placeId]?.cityId === city.id;
  const [writing, setWriting] = useState(false);
  const [editing, setEditing] = useState(null);

  const feed = useMemo(
    () =>
      exps
        .filter((e) => (e.status === 'published' || e.userId === me?.id) && placeById[e.placeId])
        .filter(inScope)
        .filter((e) => !mood || e.moods.includes(mood))
        .filter((e) => !photos || e.photos?.length || placeById[e.placeId].photo)
        .filter((e) => !recentOnly || isRecent(e))
        .sort((a, b) => b.createdAt - a.createdAt),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exps, me, mood, photos, recentOnly, city, allCities]
  );
  const contributors = useMemo(() => {
    const n = {};
    exps.filter((e) => e.status === 'published').forEach((e) => (n[e.userId] = (n[e.userId] || 0) + 1));
    return users
      .filter((u) => n[u.id])
      .map((u) => ({ u, n: n[u.id] }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 5);
  }, [exps, users]);
  const recent = exps.filter((e) => e.status === 'published' && isRecent(e)).sort((a, b) => b.visitedAt - a.visitedAt).slice(0, 5);
  // A mosaic of the places members wrote about most recently, one tile per place.
  const mosaic = useMemo(() => {
    const seen = new Set();
    return exps
      .filter((e) => e.status === 'published' && inScope(e))
      .sort((a, b) => b.visitedAt - a.visitedAt)
      .map((e) => placeById[e.placeId])
      .filter((p) => p?.photo && !seen.has(p.id) && seen.add(p.id))
      .slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exps, city, allCities]);
  const favMood = moodById[me?.favMoods?.[0]];
  const band0 = favMood ? moodPhoto(favMood, city?.id) : 'marine-drive';

  return (
    <Page title="Community" className="comm">
      <PageHead title={<>How it <em className="serif-em">felt</em>, not how many stars.</>} sub="Members share what a place was like when they went: the noise, the crowd, the time of day, and a few honest sentences. Every experience here is sample content.">
        <button
          type="button"
          className="btn btn--ink"
          onClick={() => {
            if (need('share an experience')) return;
            setWriting((w) => !w);
          }}
          aria-expanded={writing}
        >
          <Camera width={18} height={18} /> Share an experience
        </button>
      </PageHead>
      {mosaic.length >= 5 && (
        <div className="wrap comm-mosaic" aria-label="Places members wrote about lately">
          {mosaic.map((p) => (
            <Link key={p.id} to={`/places/${p.id}`} className="comm-mosaic-tile" aria-label={p.name} viewTransition>
              <img src={p.photoSm} alt="" loading="lazy" decoding="async" />
              <span>{p.name}</span>
            </Link>
          ))}
        </div>
      )}
      <div className="wrap comm-grid">
        <div className="comm-feed">
          {(writing || editing) && (
            <div className="card">
              <h2 className="h3">{editing ? 'Update your experience' : 'Share an experience'}</h2>
              <ExperienceForm
                initial={editing}
                onDone={() => {
                  setWriting(false);
                  setEditing(null);
                }}
              />
            </div>
          )}
          <div className="comm-filters">
            <div className="chip-row" role="group" aria-label="Filter by mood">
              <button type="button" className={`chip-btn ${!mood ? 'is-on' : ''}`} aria-pressed={!mood} onClick={() => setMood('')}>
                All moods
              </button>
              {MOODS.map((m) => (
                <button key={m.id} type="button" className={`chip-btn ${mood === m.id ? 'is-on' : ''}`} aria-pressed={mood === m.id} onClick={() => setMood(m.id)}>
                  {moodName(m.id)}
                </button>
              ))}
            </div>
            <div className="chip-row">
              {city && (
                <button type="button" className={`chip-btn ${allCities ? 'is-on' : ''}`} aria-pressed={allCities} onClick={() => setAllCities((x) => !x)}>
                  All cities
                </button>
              )}
              <button type="button" className={`chip-btn ${recentOnly ? 'is-on' : ''}`} aria-pressed={recentOnly} onClick={() => setRecentOnly((x) => !x)}>
                Last 14 days
              </button>
              <button type="button" className={`chip-btn ${photos ? 'is-on' : ''}`} aria-pressed={photos} onClick={() => setPhotos((x) => !x)}>
                With photos
              </button>
            </div>
          </div>
          {feed.length === 0 ? (
            <Empty title="No experiences match.">Try another mood, or be the first to share one.</Empty>
          ) : (
            <div className="stories">
              {feed.map((e) => {
                const p = placeById[e.placeId];
                return (
                  <div key={e.id} className="story">
                    <Link to={`/places/${p.id}`} className="story-place" aria-label={`${p.name}, ${p.district}`}>
                      <PlacePlate place={p} sizes="(max-width: 700px) 92vw, 240px" />
                      <span className="story-place-name">
                        {p.name}
                        <small>{p.district}</small>
                      </span>
                    </Link>
                    <ExperienceCard e={e} onEdit={setEditing} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <aside className="comm-side">
          {me && (
            <div className="card me-card">
              <span className="me-card-band" aria-hidden="true">
                <img src={`/photos/sm/${band0}.jpg`} alt="" loading="lazy" />
              </span>
              <Avatar user={me} size={64} />
              <p className="me-card-name">{me.name}</p>
              <p className="hint">@{me.handle}</p>
              <p className="me-card-n">
                <strong>{exps.filter((e) => e.userId === me.id).length}</strong> contributions
              </p>
              <Link to="/me/contributions" className="btn btn--line btn--sm">
                Your contributions
              </Link>
            </div>
          )}
          <div className="card">
            <h2 className="label">Recent conditions</h2>
            <ul className="cond-list">
              {recent.map((e) => (
                <li key={e.id}>
                  <Link to={`/places/${e.placeId}`}>{placeById[e.placeId]?.name}</Link>
                  <span>
                    Crowd {band('crowd', e.reading?.crowd ?? 0.5).toLowerCase()}, noise {band('noise', e.reading?.noise ?? 0.5).toLowerCase()} · {e.slot}
                  </span>
                </li>
              ))}
            </ul>
            <p className="hint">One member's visit each; not live conditions.</p>
          </div>
          <div className="card">
            <h2 className="label">Contributors</h2>
            <ul className="people">
              {contributors.map(({ u, n }) => (
                <li key={u.id}>
                  <Link to={`/u/${u.handle}`} className="person">
                    <Avatar user={u} size={36} />
                    <span>
                      <strong>{u.name}</strong>
                      <small>
                        {n} experience{n > 1 ? 's' : ''} · {u.favMoods.map(moodName).join(' · ')}
                      </small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </Page>
  );
}
