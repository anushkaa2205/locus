import { useMemo } from 'react';
import { Mark } from './Icons.jsx';
import { ATTRS, MOODS, band, moodById } from '../data/moods.js';
import { livePlaces, moodPhoto } from '../data/places.js';
import { TRAILS } from '../data/trails.js';
import { rank, parseRequest } from '../lib/match.js';
import { RouteSketch } from '../pages/Trails.jsx';

/*
 * Product shots: small, static renders of LOCUS's own screens for the landing page.
 * They are the live UI drawn from real data (so they never go stale), framed as a window,
 * hidden from assistive tech and inert: decoration that shows the product, not controls.
 */

export const SHOT_CITY = 'mumbai';
const withPhoto = (list) => list.filter((r) => r.place.photo);

export function useShowcase(moodId = 'disappear', query = 'somewhere quiet and green') {
  return useMemo(() => {
    const mood = moodById[moodId];
    const places = livePlaces(SHOT_CITY);
    const req = parseRequest(query, mood);
    const ranked = rank(req.target, { mood: req.mood, places });
    return { mood: req.mood, req, query, ranked, top: withPhoto(ranked)[0] || ranked[0] };
  }, [moodId, query]);
}

export function Shot({ path, className = '', children, style }) {
  return (
    <div className={`shot ${className}`} aria-hidden="true" inert style={style}>
      <div className="shot-bar">
        <Mark size={14} />
        <span className="shot-path">
          locus<span>/</span>
          {path}
        </span>
        <span className="shot-dots">
          <i />
          <i />
        </span>
      </div>
      <div className="shot-body">{children}</div>
    </div>
  );
}

const pct = (m) => Math.round(m * 100);

/* The mood picker */
export function ShotMood({ active = 'disappear', className = '', style, eager = false }) {
  return (
    <Shot path="discover" className={`shot--mood ${className}`} style={style}>
      <p className="shot-ask">How do you want to feel?</p>
      <div className="shot-moods">
        {MOODS.slice(0, 6).map((m) => (
          <span key={m.id} className={`shot-mood ${m.id === active ? 'is-on' : ''}`}>
            <img src={`/photos/sm/${moodPhoto(m, SHOT_CITY)}.jpg`} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
            <span>{m.shortName || m.name}</span>
          </span>
        ))}
      </div>
    </Shot>
  );
}

/* Words read as six readings */
export function ShotReadings({ show, className = '', style }) {
  const { req, query, top } = show;
  return (
    <Shot path="discover?q=…" className={`shot--read ${className}`} style={style}>
      <p className="shot-quote">“{query}”</p>
      <p className="shot-label">
        Read as <b>{req.mood.name}</b>
      </p>
      <dl className="shot-bars">
        {ATTRS.map((a) => (
          <div key={a.key}>
            <dt>{a.short || a.label}</dt>
            <dd>
              <span className="shot-bar-track">
                <span className="shot-bar-fill" style={{ '--v': req.target[a.key] }} />
              </span>
              <span className="shot-bar-word">{band(a.key, req.target[a.key])}</span>
            </dd>
          </div>
        ))}
      </dl>
      {top && (
        <p className="shot-best">
          <span>Best fit</span> {top.place.name} <b>{pct(top.match)}%</b>
        </p>
      )}
    </Shot>
  );
}

/* A place page */
export function ShotPlace({ show, className = '', style, eager = false }) {
  const p = show.top.place;
  return (
    <Shot path={`places/${p.id}`} className={`shot--place ${className}`} style={style}>
      <span className="shot-photo">
        <img src={p.photoSm || p.photo} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
        <span className="shot-match">{pct(show.top.match)}% match</span>
      </span>
      <span className="shot-place-name">{p.name}</span>
      <span className="shot-place-sub">
        {p.kind}, {p.district}
      </span>
      <span className="shot-facts">
        {ATTRS.slice(0, 6).map((a) => (
          <span key={a.key}>
            <small>{a.short || a.label}</small>
            {band(a.key, p.attrs[a.key])}
          </span>
        ))}
      </span>
    </Shot>
  );
}

/* Near me: rings around you */
export function ShotNear({ className = '' }) {
  // pins at fixed, plausible bearings; the shot is a diagram of the feature, not a real search
  const pins = [
    [38, 0.34, 0.92],
    [128, 0.5, 0.81],
    [205, 0.27, 0.77],
    [262, 0.62, 0.7],
    [320, 0.78, 0.64],
    [80, 0.82, 0.58],
    [170, 0.88, 0.52],
  ];
  return (
    <Shot path="discover · near me" className={`shot--near ${className}`}>
      <span className="shot-radius">
        {[1, 2, 5, 10].map((k) => (
          <span key={k} className={k === 2 ? 'is-on' : ''}>
            {k} km
          </span>
        ))}
      </span>
      <svg viewBox="-100 -100 200 200" className="shot-rings">
        {[30, 58, 88].map((r) => (
          <circle key={r} r={r} className="ring" />
        ))}
        <text x="0" y="-61" className="ring-l">1 km</text>
        <text x="0" y="-91" className="ring-l">2 km</text>
        {pins.map(([deg, d, m], i) => {
          const a = (deg * Math.PI) / 180;
          return <circle key={i} cx={Math.cos(a) * d * 88} cy={Math.sin(a) * d * 88} r={2.2 + m * 3.2} className="pin" style={{ '--d': `${i * 0.12}s`, opacity: 0.45 + m * 0.55 }} />;
        })}
        <circle r="5" className="you" />
        <circle r="5" className="you-ping" />
      </svg>
    </Shot>
  );
}

/* Fit against fame */
export function ShotGems({ show, className = '' }) {
  const { ranked } = show;
  const pts = useMemo(() => {
    // north to south in bins, so the ridge reads as a profile and not noise
    const byY = [...ranked].sort((a, b) => b.place.y - a.place.y);
    const BINS = 14;
    return Array.from({ length: BINS }, (_, b) => {
      const part = byY.slice(Math.floor((b * byY.length) / BINS), Math.floor(((b + 1) * byY.length) / BINS));
      const avg = (f) => part.reduce((s, r) => s + f(r), 0) / Math.max(1, part.length);
      return { fit: avg((r) => r.match), pop: avg((r) => r.place.pop) };
    });
  }, [ranked]);
  const W = 300;
  const H = 120;
  const step = W / (pts.length - 1);
  const line = (key) => pts.reduce((d, q, i) => {
    const x = i * step;
    const y = H - q[key] * (H - 14);
    if (!i) return `M0 ${y}`;
    const px = (i - 1) * step;
    const py = H - pts[i - 1][key] * (H - 14);
    return `${d} C${(px + x) / 2} ${py}, ${(px + x) / 2} ${y}, ${x} ${y}`;
  }, '');
  const fit = line('fit');
  return (
    <Shot path="cross-section" className={`shot--gems ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="shot-profile">
        <path d={`${fit} L${W} ${H} L0 ${H} Z`} className="fit-fill" />
        <path d={fit} className="fit" />
        <path d={line('pop')} className="pop" />
      </svg>
      <span className="shot-key">
        <span className="k-fit">Fit</span>
        <span className="k-pop">Fame</span>
      </span>
    </Shot>
  );
}

/* A trail */
export function ShotTrail({ className = '' }) {
  const trail = TRAILS.find((t) => t.cityId === SHOT_CITY) || TRAILS[0];
  return (
    <Shot path={`trails/${trail.id}`} className={`shot--trail ${className}`}>
      <RouteSketch trail={trail} className="shot-route" />
      <span className="shot-trail-name">{trail.name}</span>
      <span className="shot-trail-meta">
        {trail.stops.length} stops · {trail.span}
      </span>
    </Shot>
  );
}

/* Discover on a phone */
export function ShotPhone({ show, className = '' }) {
  const list = withPhoto(show.ranked).slice(0, 4);
  return (
    <div className={`phone ${className}`} aria-hidden="true" inert>
      <span className="phone-notch" />
      <div className="phone-screen">
        <span className="phone-top">
          <Mark size={13} /> <span>{show.mood.name}</span>
        </span>
        <span className="phone-h">
          Quiet, green, <em>yours.</em>
        </span>
        {list.map((r, i) => (
          <span key={r.place.id} className={`phone-row ${i === 0 ? 'is-top' : ''}`}>
            <img src={r.place.photoSm || r.place.photo} alt="" loading="lazy" decoding="async" />
            <span>
              <b>{r.place.name}</b>
              <small>{r.place.kind}</small>
            </span>
            <i>{pct(r.match)}</i>
          </span>
        ))}
      </div>
    </div>
  );
}
