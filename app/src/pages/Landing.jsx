import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ReliefStage from '../components/ReliefStage.jsx';
import { MoodKeys, Fader } from '../components/Controls.jsx';
import { AppHeader, Footer, Avatar } from '../components/Shell.jsx';
import MoodCards from '../components/MoodCards.jsx';
import { ContourEdge, PlacePlate } from '../components/Visuals.jsx';
import { RouteSketch, trailStats } from './Trails.jsx';
import { CollectionCard } from './Collections.jsx';
import { MoodChip } from '../components/PlaceBits.jsx';
import { Arrow, Gem, Play, Search } from '../components/Icons.jsx';
import { ATTRS, moodById } from '../data/moods.js';
import { PLACES, placeById } from '../data/places.js';
import { TRAILS } from '../data/trails.js';
import { rank, isGem, fmtKm } from '../lib/match.js';
import { store, useMood, useStore } from '../state.js';
import { prefersReducedMotion } from '../lib/motion.js';

gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  useEffect(() => {
    document.title = 'LOCUS · Find your kind of somewhere';
  }, []);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <AppHeader overlay />
      <main id="main" className="landing">
        <Hero />
        <Moods />
        <ContourEdge from="var(--r6)" to="var(--r5)" />
        <Translate />
        <ContourEdge from="var(--r5)" to="var(--r6)" />
        <Gems />
        <ContourEdge from="var(--r6)" to="var(--r1)" />
        <Trails />
        <ContourEdge from="var(--r1)" to="var(--r6)" />
        <Collected />
        <Voices />
        <ContourEdge from="var(--r6)" to="var(--r5)" />
        <Close />
      </main>
      <Footer />
    </>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

function Hero() {
  const { mood, target } = useMood();
  const ref = useRef(null);
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const top = useMemo(() => rank(target, { mood })[0], [target, mood]);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-line > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay: 0.15 });
      gsap.from('.hero [data-rise]', { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.55 });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="hero" ref={ref} aria-labelledby="hero-h">
      <ReliefStage view="hero" markerCount={5} className="hero-relief" ariaLabel={`Relief map of Mumbai shaped by the ${mood.name} mood. Highest peak: ${top.place.name}, ${Math.round(top.match * 100)}% match.`} />
      <div className="wrap hero-inner">
        <div className="hero-copy" data-reserve>
          <p className="kicker" data-rise>
            Mood-first places in Mumbai
          </p>
          <h1 id="hero-h" className="display hero-h">
            <span className="hero-line">
              <span>Not every journey</span>
            </span>
            <span className="hero-line">
              <span>needs a</span>
            </span>
            <span className="hero-line">
              <span>
                <em className="serif-em">destination.</em>
              </span>
            </span>
          </h1>
          <p className="hero-lede" data-rise>
            Start from how you want to feel. LOCUS reads {PLACES.length} places on noise, crowd, social energy, nature, light and setting, and the city rises to meet your mood.
          </p>
          <form
            className="ask ask--hero"
            role="search"
            data-rise
            onSubmit={(e) => {
              e.preventDefault();
              nav(q.trim() ? `/discover?q=${encodeURIComponent(q.trim())}` : '/discover');
            }}
          >
            <Search className="ask-icon" />
            <label htmlFor="hero-ask" className="sr-only">
              Describe the experience you want
            </label>
            <input id="hero-ask" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Somewhere outdoors, peaceful, not too crowded…" maxLength={200} />
            <button type="submit" className="btn btn--ink">
              Start exploring <Arrow width={18} height={18} />
            </button>
          </form>
          <div data-rise>
            <MoodKeys size="sm" label="How do you want to feel?" />
          </div>
        </div>
      </div>
      <aside className="legend" aria-label="Map legend" data-rise data-reserve>
        <p className="legend-title">Contour interval</p>
        <div className="legend-scale">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} style={{ background: `var(--r${i})` }}>
              {i === 0 ? '100' : i === 5 ? '0' : ''}
            </span>
          ))}
        </div>
        <p className="legend-note">One line = 10% match · stylised map</p>
      </aside>
    </section>
  );
}

/* ───────────────────────── Moods ───────────────────────── */

function Moods() {
  const { mood } = useMood();
  return (
    <section className="sec-tight moods-sec" aria-labelledby="moods-h">
      <div className="wrap">
        <div className="sec-head sec-head--split">
          <h2 id="moods-h" className="h2">
            Seven ways to <em className="serif-em">feel</em> a city.
          </h2>
          <p className="sec-sub">Choose one and every page repaints itself around it: the map, the rankings, the colour of the whole place.</p>
        </div>
        <MoodCards value={mood.id} onChange={(id) => store.setMood(id, { log: true })} label="Featured moods" />
        <div className="moods-cta">
          <Link to="/discover" className="btn btn--ink">
            Discover {mood.name.toLowerCase()} places <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── How it works ───────────────────────── */

function Translate() {
  const { mood, target, tuned } = useMood();
  const ranked = useMemo(() => rank(target, { mood }).slice(0, 3), [target, mood]);
  return (
    <section id="how" className="sec sec--drench translate" aria-labelledby="how-h">
      <div className="wrap translate-grid">
        <div className="translate-copy">
          <p className="kicker">How LOCUS works</p>
          <h2 id="how-h" className="h2">
            A mood is <em className="serif-em">six readings.</em>
          </h2>
          <p className="translate-mood display" aria-live="polite">
            {mood.shortName || mood.name}
          </p>
          <p className="translate-line">{mood.line}</p>
          <ol className="podium" aria-label="Closest places right now">
            {ranked.map(({ place, match }, i) => (
              <li key={place.id} className="podium-row">
                <span className="podium-rank">{i + 1}</span>
                <Link to={`/places/${place.id}`} className="podium-name">
                  {place.name}
                  <small>
                    {place.kind}, {place.district}
                  </small>
                </Link>
                <span className="podium-pct">{Math.round(match * 100)}%</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="translate-panel">
          <p className="panel-intro">Every place carries the same six curated readings. Drag one and watch the ranking move: nothing is hidden in a black box.</p>
          {ATTRS.map((a) => (
            <Fader key={a.key} id={`t-${a.key}`} attr={a} value={target[a.key]} onChange={(v) => store.setTune(a.key, v)} />
          ))}
          <button type="button" className="btn btn--line btn--sm" onClick={() => store.resetTune()} disabled={!tuned}>
            Back to {mood.name}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Gems ───────────────────────── */

function Gems() {
  const { mood, target } = useMood();
  const scored = useMemo(() => {
    const m = Object.fromEntries(rank(target, { mood }).map((x) => [x.place.id, x.match]));
    return PLACES.filter((p) => !p.archived)
      .sort((a, b) => b.y - a.y)
      .map((p) => ({ p, m: m[p.id] ?? 0 }));
  }, [target, mood]);
  const gems = useMemo(() => scored.filter(({ p }) => isGem(p)).sort((a, b) => b.m - a.m).slice(0, 3), [scored]);
  const W = 1200;
  const Hh = 300;
  const step = W / (scored.length - 1);
  const smooth = (arr) =>
    arr.reduce((d, [x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = arr[i - 1];
      const cx = (px + x) / 2;
      return `${d} C${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
    }, '');
  const fitPath = smooth(scored.map(({ m }, i) => [i * step, Hh - m * (Hh - 30)]));
  const popPath = smooth(scored.map(({ p }, i) => [i * step, Hh - p.pop * (Hh - 30)]));
  const gemIds = new Set(gems.map((g) => g.p.id));

  return (
    <section id="gems" className="sec sec--pale gems" aria-labelledby="gems-h">
      <div className="wrap">
        <div className="sec-head">
          <p className="kicker">Hidden gems</p>
          <h2 id="gems-h" className="h2">
            Fit over <em className="serif-em">fame.</em>
          </h2>
          <p className="sec-sub">
            A cross-section of the city from Colaba to Borivali. The filled ridge is how well each place fits <strong>{mood.name.toLowerCase()}</strong>; the dashed line is how often it appears on
            popularity lists. Where they part, you find the places nobody told you about.
          </p>
        </div>
        <figure className="profile" aria-label={`Cross-section: fit for ${mood.name} against popularity across ${scored.length} places`}>
          <div className="profile-plot">
            <svg viewBox={`0 0 ${W} ${Hh}`} preserveAspectRatio="none" className="profile-svg">
              <defs>
                <clipPath id="fitclip">
                  <path d={`${fitPath} L${W} ${Hh} L0 ${Hh} Z`} />
                </clipPath>
              </defs>
              <g clipPath="url(#fitclip)">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <rect key={i} x="0" y={Hh - ((i + 1) / 6) * (Hh - 30)} width={W} height={(Hh - 30) / 6 + 0.5} fill={`var(--r${5 - i})`} />
                ))}
              </g>
              {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((v) => (
                <line key={v} x1="0" x2={W} y1={Hh - v * (Hh - 30)} y2={Hh - v * (Hh - 30)} className={`profile-grid ${v === 0.5 ? 'is-index' : ''}`} />
              ))}
              <path d={fitPath} className="profile-fit" />
              <path d={popPath} className="profile-pop" />
            </svg>
            <div className="profile-pins" aria-hidden="true">
              {scored.map(({ p, m }, i) =>
                gemIds.has(p.id) ? (
                  <span key={p.id} className="profile-pin" style={{ left: `${(i / (scored.length - 1)) * 100}%`, top: `${((Hh - m * (Hh - 30)) / Hh) * 100}%` }}>
                    <span>{p.code}</span>
                  </span>
                ) : null
              )}
            </div>
          </div>
          <div className="profile-axis-row" aria-hidden="true">
            <span>Colaba</span>
            <span>Borivali</span>
          </div>
          <div className="profile-key" aria-hidden="true">
            <span className="pk pk--fit">Fit</span>
            <span className="pk pk--pop">Popularity</span>
          </div>
        </figure>
        <ul className="gem-row">
          {gems.map(({ p, m }) => (
            <li key={p.id}>
              <Link to={`/places/${p.id}`} className="gem">
                <span className="gem-photo">
                  <PlacePlate place={p} />
                </span>
                <span className="gem-name">{p.name}</span>
                <span className="spot">
                  <Gem width={15} height={15} /> {p.code} · {p.district} <strong>{Math.round(m * 100)}%</strong>
                </span>
                <span className="gem-note">{p.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Trails ───────────────────────── */

function Trails() {
  const [id, setId] = useState(TRAILS[0].id);
  const trail = TRAILS.find((t) => t.id === id);
  const st = trailStats(trail);
  return (
    <section id="trails" className="sec sec--deep trails" aria-labelledby="trails-h">
      <div className="wrap trails-grid">
        <div className="trails-copy">
          <p className="kicker kicker--light">Curated trails</p>
          <h2 id="trails-h" className="h2">
            Walks that <em className="serif-em">hold a mood.</em>
          </h2>
          <p className="sec-sub">Trails string places together so a feeling lasts the whole afternoon, not just one stop.</p>
          <div className="trail-list" role="tablist" aria-label="Trails">
            {TRAILS.slice(0, 5).map((t) => (
              <button key={t.id} role="tab" type="button" aria-selected={t.id === id} aria-controls="trail-panel" className="trail-tab" onClick={() => setId(t.id)}>
                <span className="trail-tab-name">{t.name}</span>
                <span className="trail-tab-meta">
                  {moodById[t.mood].name} · {t.stops.length} stops · {t.span}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div id="trail-panel" role="tabpanel" className="trail-panel" aria-label={trail.name}>
          <RouteSketch trail={trail} className="trail-map" />
          <div className="trail-info">
            <p className="trail-summary">{trail.summary}</p>
            <ol className="trail-stops">
              {st.places.map((p, i) => (
                <li key={p.id}>
                  <span className="trail-stop-n">{i + 1}</span> {p.name}
                </li>
              ))}
            </ol>
            <p className="trail-meta">{fmtKm(st.km)} between stops</p>
            <Link to={`/trails/${trail.id}`} className="btn btn--pale">
              <Play width={18} height={18} /> Follow this trail
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Collections ───────────────────────── */

function Collected() {
  const cols = useStore((s) => s.collections);
  const users = useStore((s) => s.users);
  const shown = cols.filter((c) => c.public && c.places.length >= 3).slice(0, 3);
  return (
    <section id="collections" className="sec sec--pale" aria-labelledby="col-h">
      <div className="wrap">
        <div className="sec-head sec-head--split">
          <div>
            <p className="kicker">Moodboards</p>
            <h2 id="col-h" className="h2">
              Collect places into a <em className="serif-em">feeling.</em>
            </h2>
          </div>
          <div>
            <p className="sec-sub">Members gather places by what they do to you: rainy-day cafés, Sunday rituals, somewhere to think.</p>
            <Link to="/collections" className="btn btn--ink">
              Browse collections <Arrow />
            </Link>
          </div>
        </div>
        <div className="ccards">
          {shown.map((c) => (
            <CollectionCard key={c.id} c={c} owner={users.find((u) => u.id === c.owner)} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Community ───────────────────────── */

function Voices() {
  const exps = useStore((s) => s.experiences);
  const users = useStore((s) => s.users);
  const shown = exps.filter((e) => e.status === 'published' && e.text.length > 90).slice(0, 3);
  return (
    <section className="sec-tight voices" aria-labelledby="voices-h">
      <div className="wrap">
        <div className="sec-head sec-head--split">
          <h2 id="voices-h" className="h2">
            Say how it felt, <em className="serif-em">not how many stars.</em>
          </h2>
          <div>
            <p className="sec-sub">Members report the noise, the crowd and the time of day, in their own words. (These voices are sample content.)</p>
            <Link to="/community" className="btn btn--line">
              Read the community <Arrow />
            </Link>
          </div>
        </div>
        <ul className="voice-row">
          {shown.map((e) => {
            const u = users.find((x) => x.id === e.userId);
            const p = placeById[e.placeId];
            return (
              <li key={e.id} className="voice">
                <blockquote className="voice-q serif-em">“{e.text}”</blockquote>
                <p className="voice-by">
                  <Avatar user={u} size={32} />
                  <span>
                    <strong>{u?.name}</strong>
                    <small>
                      at <Link to={`/places/${p.id}`}>{p.name}</Link>
                    </small>
                  </span>
                </p>
                <span className="chip-row">
                  {e.moods.map((m) => (
                    <MoodChip key={m} id={m} small />
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Close ───────────────────────── */

function Close() {
  const { mood } = useMood();
  return (
    <section className="sec sec--tint close" aria-labelledby="close-h">
      <div className="wrap close-inner">
        <p className="kicker">Find your kind of somewhere</p>
        <h2 id="close-h" className="display close-h">
          How do you want to feel <em className="serif-em">tonight?</em>
        </h2>
        <MoodKeys label="Pick tonight's mood" />
        <div className="row-actions">
          <Link to="/discover" className="btn btn--ink btn--lg">
            Find {mood.name.toLowerCase()} places <Arrow />
          </Link>
          <Link to="/surprise" className="btn btn--line btn--lg">
            Surprise me
          </Link>
        </div>
      </div>
    </section>
  );
}
