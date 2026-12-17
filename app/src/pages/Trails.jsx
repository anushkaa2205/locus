import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Page, PageHead, Avatar, useNeedLogin } from '../components/Shell.jsx';
import StreetMap from '../components/StreetMap.jsx';
import { PlacePlate } from '../components/Visuals.jsx';
import { MoodChip, Empty } from '../components/PlaceBits.jsx';
import { Arrow, Bookmark, Play, Plus, Share, Edit, Trash, Close, Route } from '../components/Icons.jsx';
import { MOODS, moodById, moodName } from '../data/moods.js';
import { cityPlaces, placeById } from '../data/places.js';
import { cityById, CITY_COUNT, DEFAULT_CITY } from '../data/cities/index.js';
import { km, fmtKm, matchScore } from '../lib/match.js';
import { store, useMe, useMyData, useStore, useCity, useScope, allTrails } from '../state.js';
import { NeedCity } from '../components/CityPicker.jsx';
import { toast } from '../lib/toast.js';

export function trailStats(t) {
  const ps = t.stops.map((id) => placeById[id]).filter(Boolean);
  let d = 0;
  for (let i = 1; i < ps.length; i++) d += km(ps[i - 1], ps[i]);
  return { places: ps, km: d, stops: ps.length };
}

// A quick sketch of the route over the city's outline (and its river), framed on its stops.
export function RouteSketch({ trail, className = '' }) {
  const ps = trail.stops.map((id) => placeById[id]).filter(Boolean);
  if (ps.length < 2) return <span className={`sketch ${className}`} />;
  const xs = ps.map((p) => p.x);
  const ys = ps.map((p) => p.y);
  // pad with the route's own spread, so a short walk in a large city is not drawn as a dot
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const pad = Math.min(0.25, Math.max(0.025, span * 0.4));
  let vx = Math.min(...xs) - pad;
  let vy = Math.min(...ys) - pad;
  let vw = Math.max(...xs) - vx + pad;
  let vh = Math.max(...ys) - vy + pad;
  const ratio = 1.5;
  if (vw / vh < ratio) {
    const nw = vh * ratio;
    vx -= (nw - vw) / 2;
    vw = nw;
  } else {
    const nh = vw / ratio;
    vy -= (nh - vh) / 2;
    vh = nh;
  }
  const k = vw / 100;
  const geo = (cityById[ps[0].cityId] || cityById[DEFAULT_CITY]).geo;
  const coast = geo.outline.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') + 'Z';
  const rivers = geo.rivers.map((r) => ({ w: r.w, d: r.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') }));
  const route = ps.reduce((d, s, i) => {
    if (!i) return `M${s.x} ${s.y}`;
    const p = ps[i - 1];
    const mx = (p.x + s.x) / 2 + (s.y - p.y) * 0.18;
    const my = (p.y + s.y) / 2 - (s.x - p.x) * 0.18;
    return `${d} Q${mx} ${my} ${s.x} ${s.y}`;
  }, '');
  return (
    <svg className={`sketch ${className}`} viewBox={`${vx} ${vy} ${vw} ${vh}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x={vx} y={vy} width={vw} height={vh} className="sketch-sea" />
      {[1, 2, 3].map((i) => (
        <path key={i} d={coast} className="sketch-ring" strokeWidth={k * 0.3} transform={`translate(${i * k * 1.4} ${-i * k * 0.9})`} />
      ))}
      <path d={coast} className="sketch-land" strokeWidth={k * 0.35} />
      {rivers.map((r, i) => (
        <path key={`r${i}`} d={r.d} className="sketch-river" strokeWidth={Math.max(r.w * 2, k * 1.4)} />
      ))}
      <path d={route} className="sketch-route" strokeWidth={k * 0.9} />
      {ps.map((s, i) => (
        <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
          <circle r={k * 3.6} className="sketch-stop" strokeWidth={k * 0.5} />
          <text y={k * 1.3} textAnchor="middle" fontSize={k * 3.6} className="sketch-n">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function TrailCard({ t, owner }) {
  const st = trailStats(t);
  const m = moodById[t.mood] || MOODS[0];
  return (
    <article className="tcard" style={{ '--t0': m.ramp[0], '--t1': m.ramp[1], '--t2': m.ramp[2], '--t3': m.ramp[3], '--t4': m.ramp[4], '--t5': m.ramp[5], '--t6': m.ramp[6], '--tink': m.ink }}>
      <Link to={`/trails/${t.id}`} className="tcard-link">
        <RouteSketch trail={t} className="tcard-sketch" />
        <span className="tcard-body">
          <MoodChip id={t.mood} small />
          <span className="tcard-name">{t.name}</span>
          <span className="tcard-sum">{t.summary}</span>
          <span className="tcard-meta">
            {st.stops} stops · {fmtKm(st.km)} · {t.span}
            {owner && ` · by ${owner.name}`}
          </span>
        </span>
      </Link>
    </article>
  );
}

export default function Trails() {
  const userTrails = useStore((s) => s.userTrails);
  const users = useStore((s) => s.users);
  const [mood, setMood] = useState('');
  const need = useNeedLogin();
  const nav = useNavigate();
  const sc = useScope();
  // near me: the trails of the city the visitor is standing in, if it is one LOCUS knows
  const city = sc.near ? sc.standing : sc.city;
  const trails = useMemo(() => allTrails({ userTrails }).filter((t) => t.cityId === city?.id), [userTrails, city]);
  if (!city) return <NeedCity title="Trails" what="trails" note={sc.near ? `Trails are walked and written by LOCUS, so far in ${CITY_COUNT} cities. Pick one to see its walks; you can switch back to Near me from the top of the page.` : undefined} />;
  const curated = trails.filter((t) => t.curated && (!mood || t.mood === mood));
  const community = trails.filter((t) => !t.curated && t.public && (!mood || t.mood === mood));
  const featured = trails[0];
  const fst = trailStats(featured);
  const fm = moodById[featured.mood];
  const byId = Object.fromEntries(users.map((u) => [u.id, u]));
  return (
    <Page title="Trails" className="trails-pg">
      <section className="feat" style={{ '--c0': fm.ramp[0], '--c1': fm.ramp[1], '--c2': fm.ramp[2], '--c3': fm.ramp[3], '--c4': fm.ramp[4], '--c5': fm.ramp[5], '--c6': fm.ramp[6] }}>
        <div className="wrap feat-grid">
          <div className="feat-copy">
            <h1 className="display feat-h">{featured.name}</h1>
            <p className="kicker">Featured trail · {fm.name}</p>
            <p className="feat-sum serif-em">{featured.summary}</p>
            <ol className="feat-stops">
              {fst.places.map((p, i) => (
                <li key={p.id}>
                  <span className="walk-n">{i + 1}</span> {p.name}
                </li>
              ))}
            </ol>
            <p className="feat-meta">
              {fst.stops} stops · {fmtKm(fst.km)} · {featured.span}
            </p>
            <div className="row-actions">
              <Link to={`/trails/${featured.id}`} className="btn btn--ink">
                Follow this trail <Arrow width={18} height={18} />
              </Link>
            </div>
          </div>
          <RouteSketch trail={featured} className="feat-sketch" />
        </div>
      </section>
      <div className="wrap">
        <div className="row-head trails-filter">
          <h2 className="h3">Browse by experience</h2>
          <div className="chip-row" role="group" aria-label="Filter trails by mood">
            <button type="button" className={`chip-btn ${!mood ? 'is-on' : ''}`} aria-pressed={!mood} onClick={() => setMood('')}>
              All
            </button>
            {MOODS.map((m) => (
              <button key={m.id} type="button" className={`chip-btn ${mood === m.id ? 'is-on' : ''}`} aria-pressed={mood === m.id} onClick={() => setMood(m.id)}>
                {moodName(m.id)}
              </button>
            ))}
          </div>
        </div>
        <section className="cols-sec">
          <h3 className="label">Curated by LOCUS</h3>
          {curated.length ? (
            <div className="tcards">
              {curated.map((t) => (
                <TrailCard key={t.id} t={t} />
              ))}
            </div>
          ) : (
            <Empty title="No curated trail for this mood yet." />
          )}
        </section>
        <section className="cols-sec">
          <div className="row-head">
            <h3 className="label">Made by members</h3>
            <button
              type="button"
              className="btn btn--ink btn--sm"
              onClick={() => {
                if (need('create trails')) return;
                nav('/trails/new');
              }}
            >
              <Plus width={18} height={18} /> Create a trail
            </button>
          </div>
          {community.length ? (
            <div className="tcards">
              {community.map((t) => (
                <TrailCard key={t.id} t={t} owner={byId[t.owner]} />
              ))}
            </div>
          ) : (
            <Empty title="No member trails for this mood yet.">Make the first one.</Empty>
          )}
        </section>
      </div>
    </Page>
  );
}

export function TrailDetail() {
  const { id } = useParams();
  const userTrails = useStore((s) => s.userTrails);
  const t = useMemo(() => allTrails({ userTrails }).find((x) => x.id === id), [userTrails, id]);
  const owner = useStore((s) => s.users.find((u) => u.id === t?.owner));
  const me = useMe();
  const data = useMyData();
  const need = useNeedLogin();
  const nav = useNavigate();
  const [sel, setSel] = useState(null);
  const mine = me && t && t.owner === me.id;
  useEffect(() => {
    if (t?.cityId) store.setCity(t.cityId);
  }, [t?.cityId]);
  if (!t || (!t.public && !mine))
    return (
      <Page title="Trail not found">
        <div className="wrap empty-state empty-state--page">
          <h1 className="h2">This trail is private or no longer exists.</h1>
          <Link to="/trails" className="btn btn--ink">
            Browse trails
          </Link>
        </div>
      </Page>
    );
  const st = trailStats(t);
  const m = moodById[t.mood] || MOODS[0];
  const saved = data.savedTrails.includes(t.id);
  const walkMin = Math.round((st.km / 4.5) * 60);
  return (
    <Page title={t.name} className="td">
      <section className="td-grid">
        <div className="td-list">
          <Link to="/trails" className="back">
            ← All trails
          </Link>
          <h1 className="display td-h">{t.name}</h1>
          <p className="kicker">
            <MoodChip id={t.mood} /> {t.curated ? 'Curated by LOCUS' : owner ? <>Made by <Link to={`/u/${owner.handle}`}>{owner.name}</Link></> : 'Member trail'}
          </p>
          <p className="td-sum serif-em">{t.summary}</p>
          <dl className="td-stats">
            <div>
              <dt>Stops</dt>
              <dd>{st.stops}</dd>
            </div>
            <div>
              <dt>Distance</dt>
              <dd>{fmtKm(st.km)}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{t.span.split('·').pop().trim()}</dd>
            </div>
          </dl>
          <p className="hint">Straight-line distance between stops; on foot that's roughly {walkMin < 90 ? `${walkMin} minutes` : `${(walkMin / 60).toFixed(1)} hours`} of walking, but several legs are better by train or taxi.</p>
          <div className="row-actions">
            <button
              type="button"
              className={`btn btn--sm ${saved ? 'btn--ink' : 'btn--line'}`}
              aria-pressed={saved}
              onClick={() => {
                if (need('save trails')) return;
                toast(store.toggleTrailSaved(t.id) ? 'Trail saved' : 'Trail removed from saved');
              }}
            >
              <Bookmark filled={saved} width={18} height={18} /> {saved ? 'Saved' : 'Save trail'}
            </button>
            <Link to={`/explore?trail=${t.id}`} className="btn btn--ink btn--sm" onClick={() => store.setMood(t.mood)}>
              <Play width={18} height={18} /> Walk it on the relief
            </Link>
            <button
              type="button"
              className="btn btn--line btn--sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  toast('Trail link copied: send it to someone');
                } catch {
                  toast('Could not copy the link', { tone: 'warn' });
                }
              }}
            >
              <Share width={18} height={18} /> Share
            </button>
            {mine && (
              <>
                <Link to={`/trails/${t.id}/edit`} className="btn btn--line btn--sm">
                  <Edit width={18} height={18} /> Edit
                </Link>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Delete trail"
                  onClick={() => {
                    if (!window.confirm(`Delete “${t.name}”?`)) return;
                    store.deleteUserTrail(t.id);
                    toast('Trail deleted');
                    nav('/me/trails');
                  }}
                >
                  <Trash width={18} height={18} />
                </button>
              </>
            )}
          </div>
          <ol className="td-stops">
            {st.places.map((p, i) => (
              <li key={p.id} className={sel === p.id ? 'is-sel' : ''} onPointerEnter={() => setSel(p.id)}>
                <span className="td-photo">
                  <PlacePlate place={p} small={false} sizes="160px" ramp={m.ramp} />
                </span>
                <span className="td-n">{i + 1}</span>
                <span className="td-stop-body">
                  <Link to={`/places/${p.id}`} className="td-stop-name">
                    {p.name}
                  </Link>
                  <span className="td-stop-sub">
                    {p.kind} · {p.district} · {Math.round(matchScore(p, m.target, m) * 100)}% {m.name}
                  </span>
                  {t.notes?.[i] && <span className="td-stop-note">{t.notes[i]}</span>}
                  {i > 0 && <span className="td-leg">{fmtKm(km(st.places[i - 1], p))} from the last stop</span>}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="td-map">
          <StreetMap items={st.places.map((p, i) => ({ place: p, label: i + 1 }))} route={st.places} selectedId={sel} onSelect={setSel} fitKey={t.id} ariaLabel={`Route of ${t.name}`} />
        </div>
      </section>
    </Page>
  );
}

export function TrailEditor() {
  const { id } = useParams();
  const existing = useStore((s) => s.userTrails.find((t) => t.id === id));
  const me = useMe();
  const nav = useNavigate();
  const [name, setName] = useState(existing?.name || '');
  const [mood, setMood] = useState(existing?.mood || 'slow');
  const [span, setSpan] = useState(existing?.span || 'Afternoon · about 3 hours');
  const [summary, setSummary] = useState(existing?.summary || '');
  const [stops, setStops] = useState(existing?.stops || []);
  const [notes, setNotes] = useState(existing?.notes || []);
  const [pub, setPub] = useState(existing?.public ?? true);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const current = useCity();
  if (id && (!existing || existing.owner !== me?.id))
    return (
      <Page title="Not allowed">
        <div className="wrap empty-state empty-state--page">
          <h1 className="h2">You can only edit your own trails.</h1>
        </div>
      </Page>
    );
  const m = moodById[mood];
  const draft = { stops };
  const st = trailStats(draft);
  // a trail stays in one city: the city of its first stop, else the one being browsed
  const tripCity = placeById[stops[0]]?.cityId || current?.id || DEFAULT_CITY;
  const opts = cityPlaces(tripCity).filter((p) => !p.archived && !stops.includes(p.id) && (!q || `${p.name} ${p.district} ${p.kind}`.toLowerCase().includes(q.toLowerCase())))
    .map((p) => ({ p, s: matchScore(p, m.target, m) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 8);
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= stops.length) return;
    const s = [...stops];
    const n = [...notes];
    [s[i], s[j]] = [s[j], s[i]];
    [n[i], n[j]] = [n[j], n[i]];
    setStops(s);
    setNotes(n);
  };
  return (
    <Page title={id ? 'Edit trail' : 'Create a trail'} className="te">
      <PageHead title={id ? 'Edit trail' : <>String places into <em className="serif-em">one feeling.</em></>} sub="Pick a mood, then add two to eight stops in the order you'd walk them." />
      <div className="wrap te-grid">
        <form
          className="card te-form"
          onSubmit={(e) => {
            e.preventDefault();
            setErr('');
            if (!name.trim()) return setErr('Give the trail a name.');
            if (stops.length < 2) return setErr('A trail needs at least two stops.');
            const tid = store.saveUserTrail({ id, name, mood, span, summary, stops, notes, public: pub });
            if (!tid) return setErr('Could not save the trail.');
            toast(id ? 'Trail updated' : 'Trail created');
            nav(`/trails/${tid}`);
          }}
        >
          <label className="field">
            <span className="label">Name</span>
            <input className="inp" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="e.g. Monsoon morning, south" />
          </label>
          <div className="xform-two">
            <label className="field">
              <span className="label">Mood</span>
              <select className="sel" value={mood} onChange={(e) => setMood(e.target.value)}>
                {MOODS.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="label">When & how long</span>
              <input className="inp" value={span} onChange={(e) => setSpan(e.target.value)} maxLength={60} />
            </label>
          </div>
          <label className="field">
            <span className="label">In a sentence</span>
            <textarea className="inp" rows="2" value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={240} placeholder="What the trail feels like, start to finish." />
          </label>
          <div className="field">
            <span className="label">
              Stops ({stops.length}/8){st.km > 0 && ` · ${fmtKm(st.km)}`}
            </span>
            {stops.length === 0 && <p className="hint">Add stops from the list.</p>}
            <ol className="te-stops">
              {stops.map((sid, i) => (
                <li key={sid}>
                  <span className="walk-n">{i + 1}</span>
                  <span className="te-stop">
                    <strong>{placeById[sid]?.name}</strong>
                    <input className="inp inp--sm" value={notes[i] || ''} onChange={(e) => setNotes((n) => Object.assign([...n], { [i]: e.target.value }))} placeholder="A tip for this stop (optional)" maxLength={120} aria-label={`Tip for stop ${i + 1}`} />
                  </span>
                  <span className="te-tools">
                    <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                      ↑
                    </button>
                    <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === stops.length - 1} aria-label="Move down">
                      ↓
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => {
                        setStops((s) => s.filter((_, j) => j !== i));
                        setNotes((n) => n.filter((_, j) => j !== i));
                      }}
                      aria-label={`Remove ${placeById[sid]?.name}`}
                    >
                      <Close width={18} height={18} />
                    </button>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <label className="switch">
            <input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} />
            <span className="switch-track" aria-hidden="true" />
            <span className="switch-label">{pub ? 'Shared: other members can find and follow it' : 'Private'}</span>
          </label>
          {err && (
            <p className="form-err" role="alert">
              {err}
            </p>
          )}
          <div className="row-actions">
            <button type="submit" className="btn btn--ink">
              <Route width={18} height={18} /> {id ? 'Save trail' : 'Create trail'}
            </button>
            <Link to={id ? `/trails/${id}` : '/trails'} className="link-btn">
              Cancel
            </Link>
          </div>
        </form>
        <div className="te-side">
          {stops.length >= 2 && (
            <div className="card te-preview">
              <StreetMap items={stops.map((sid, i) => ({ place: placeById[sid], label: i + 1 }))} route={stops.map((sid) => placeById[sid])} fitKey={stops.join()} interactive={false} ariaLabel="Trail preview" />
            </div>
          )}
          <div className="card">
            <h2 className="h3">Add stops</h2>
            <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places" aria-label="Search places to add" />
            <p className="hint">{q ? 'Matches' : `Best fits for ${m.name}`}</p>
            <ul className="mini-list">
              {opts.map(({ p, s }) => (
                <li key={p.id} className="mini mini--row">
                  <span className="mini-thumb">{p.photoSm ? <img src={p.photoSm} alt="" /> : <span className="plate-swatch" />}</span>
                  <span>
                    <strong>{p.name}</strong>
                    <small>
                      {p.district} · {Math.round(s * 100)}%
                    </small>
                  </span>
                  <button type="button" className="btn btn--line btn--sm" disabled={stops.length >= 8} onClick={() => setStops((x) => [...x, p.id])}>
                    <Plus width={16} height={16} /> Add
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Page>
  );
}

export { Avatar };
