import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ReliefStage from '../components/ReliefStage.jsx';
import { MoodKeys, Fader } from '../components/Controls.jsx';
import { AppHeader, Footer, Avatar } from '../components/Shell.jsx';
import MoodCards from '../components/MoodCards.jsx';
import { PlacePlate } from '../components/Visuals.jsx';
import { RouteSketch, trailStats } from './Trails.jsx';
import { CollectionCard } from './Collections.jsx';
import { MoodChip } from '../components/PlaceBits.jsx';
import { Arrow, Gem, Play } from '../components/Icons.jsx';
import { ATTRS, moodById } from '../data/moods.js';
import { placeById, livePlaces, photoOk } from '../data/places.js';
import { TRAILS } from '../data/trails.js';
import { CITIES, cityById, cityInText, DEFAULT_CITY } from '../data/cities/index.js';
import { rank, isGem, fmtKm } from '../lib/match.js';
import { store, useMood, useStore, useCity, useScope } from '../state.js';
import { CityCombo, LOCATE_FAIL } from '../components/CityPicker.jsx';
import { locate, getLocateStatus } from '../lib/nearby.js';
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
        <Cover />
        <Rise />
        <Moods />
        <Translate />
        <Gems />
        <Trails />
        <Collected />
        <Voices />
        <Close />
      </main>
      <Footer />
    </>
  );
}

/* ───────────────────────── Cover ───────────────────────── */

// The city the lower sections show: the one picked, else a preview of the first.
const useShownCity = () => useCity() || cityById[DEFAULT_CITY];

// Full-bleed photographs crossfading slowly: one per city until a city is picked, then that
// city's own. Credits on /credits.
function useCovers(city) {
  return useMemo(() => {
    if (city) return city.covers.filter((c) => photoOk(c.slug)).map((c) => ({ ...c, city }));
    return CITIES.map((c) => {
      const cv = c.covers.find((x) => photoOk(x.slug));
      return cv && { ...cv, city: c };
    }).filter(Boolean);
  }, [city]);
}
const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const latTicks = (c) => Array.from({ length: 6 }, (_, k) => (c.bbox.latMax - ((c.bbox.latMax - c.bbox.latMin) * (k + 0.5)) / 6).toFixed(2));

function Cover() {
  const ref = useRef(null);
  const formRef = useRef(null);
  const nav = useNavigate();
  const sc = useScope();
  const city = sc.near ? sc.standing : sc.city;
  const COVERS = useCovers(city);
  const [finding, setFinding] = useState(false);
  const [q, setQ] = useState('');
  const [hint, setHint] = useState('');
  const [n, setI] = useState(0);
  const i = COVERS.length ? n % COVERS.length : 0;
  const [paused, setPaused] = useState(() => prefersReducedMotion());
  const shown = city || COVERS[i]?.city || cityById[DEFAULT_CITY];

  useEffect(() => {
    if (paused || COVERS.length < 2) return;
    const t = setInterval(() => setI((k) => k + 1), 7000);
    return () => clearInterval(t);
  }, [paused, COVERS.length]);
  useEffect(() => {
    setI(0);
    setHint('');
  }, [city]);

  const go = async (e) => {
    e.preventDefault();
    const text = q.trim();
    const to = text ? `/discover?q=${encodeURIComponent(text)}` : '/discover';
    const named = text && cityInText(text);
    if (named) {
      store.setCity(named.id);
      return nav(to);
    }
    if (!sc.near) return nav(to);
    // near me: find the visitor first (only now, because they asked)
    if (!sc.here) {
      setFinding(true);
      const here = await locate();
      setFinding(false);
      if (!here) {
        // The combobox sits inside the ask bar here, not below it.
        setHint((LOCATE_FAIL[getLocateStatus()] || LOCATE_FAIL.error).replace(/(p)ick a city below/i, (_, p) => `${p === 'P' ? 'T' : 't'}ype a city where it says Near me`));
        formRef.current?.querySelector('.cityc-in')?.focus();
        return;
      }
    }
    nav(to);
  };

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.cover-img.is-on', { scale: 1.12, duration: 2.6, ease: 'expo.out' });
      gsap.from('.hero-line > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay: 0.2 });
      gsap.from('.cover [data-rise]', { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.6 });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="cover" ref={ref} aria-labelledby="hero-h">
      <div className="cover-photos" aria-hidden="true">
        {COVERS.map((c, k) => (
          <img
            key={`${c.city.id}-${c.slug}`}
            className={`cover-img ${k === i ? 'is-on' : ''}`}
            src={`/photos/xl/${c.slug}.jpg`}
            srcSet={`/photos/${c.slug}.jpg 1400w, /photos/xl/${c.slug}.jpg 2400w`}
            sizes="100vw"
            alt=""
            style={{ objectPosition: c.pos }}
            loading={k === 0 ? 'eager' : 'lazy'}
            fetchPriority={k === 0 ? 'high' : undefined}
            decoding="async"
          />
        ))}
      </div>
      <div className="wrap cover-inner">
        <div className="cover-copy">
          <h1 id="hero-h" className="display hero-h">
            <span className="hero-line">
              <span>Not every journey</span>
            </span>
            <span className="hero-line">
              <span>
                needs a <em className="serif-em">destination.</em>
              </span>
            </span>
          </h1>
          <p className="hero-lede" data-rise>
            {sc.near
              ? `Say how you want to feel. LOCUS finds places around you, anywhere, and ranks them by noise, crowd, nature and light. It knows ${WORDS[CITIES.length] || CITIES.length} Indian cities by heart.`
              : `Mood-first places in ${city.name}. Say how you want to feel and LOCUS ranks ${livePlaces(city.id).length} places by noise, crowd, nature and light.`}
          </p>
          <form className="ask ask--hero ask--city" role="search" data-rise ref={formRef} onSubmit={go} aria-describedby={hint ? 'hero-hint' : undefined}>
            <CityCombo className="ask-cityc" label="Where" onPick={() => setHint('')} />
            <label htmlFor="hero-ask" className="sr-only">
              Describe the experience you want
            </label>
            <input id="hero-ask" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Outdoors, quiet, not crowded…" maxLength={200} />
            <button type="submit" className="btn btn--ink" disabled={finding}>
              {finding ? 'Finding you…' : 'Start exploring'} <Arrow width={18} height={18} />
            </button>
          </form>
          {sc.near && !sc.here && !hint && (
            <p className="hero-privacy" data-rise>
              Near me uses your position, rounded to about 100 m, to ask OpenStreetMap what is around. LOCUS doesn&apos;t keep it.
            </p>
          )}
          {hint && (
            <p id="hero-hint" className="hero-hint" role="alert">
              {hint}
            </p>
          )}
          <div data-rise>
            <MoodKeys size="sm" label="How do you want to feel?" />
          </div>
        </div>
      </div>
      <ol className="cover-scale" aria-hidden="true">
        {latTicks(shown).map((t) => (
          <li key={t}>{t}°N</li>
        ))}
      </ol>
      <div className="cover-foot wrap" data-rise>
        <p className="cover-sheet" aria-hidden="true">
          {sc.near ? `${shown.name} · near you, anywhere · ${CITIES.length} cities by heart · 7 moods` : `${city.name} · ${livePlaces(city.id).length} places · 7 moods`}
        </p>
        <div className="cover-ticks">
          {COVERS.map((c, k) => (
            <button key={`${c.city.id}-${c.slug}`} type="button" className="cover-tick" aria-label={city ? `Show photograph ${k + 1} of ${COVERS.length}` : `Show ${c.city.name}`} aria-pressed={k === i} onClick={() => setI(k)}>
              <span style={{ animationPlayState: paused ? 'paused' : 'running' }} />
            </button>
          ))}
          <button type="button" className="cover-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play the photographs' : 'Pause the photographs'}>
            {paused ? <Play width={14} height={14} /> : <Pause />}
          </button>
        </div>
      </div>
    </section>
  );
}

function Pause() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <rect x="2.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
      <rect x="8.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
    </svg>
  );
}

/* ───────────────────────── The relief ───────────────────────── */

function Rise() {
  const { mood, target } = useMood();
  const city = useShownCity();
  const top = useMemo(() => rank(target, { mood, places: livePlaces(city.id) })[0], [target, mood, city]);
  return (
    <section className="hero rise" aria-labelledby="rise-h">
      <ReliefStage view="hero" markerCount={5} className="hero-relief" city={city} ariaLabel={`Relief map of ${city.name} shaped by the ${mood.name} mood. Highest peak: ${top.place.name}, ${Math.round(top.match * 100)}% match.`} />
      <div className="wrap hero-inner">
        <div className="hero-copy" data-reserve>
          <h2 id="rise-h" className="display rise-h">
            The city rises to meet <em className="serif-em">your mood.</em>
          </h2>
          <p className="hero-lede">Every peak is a place. The better it fits how you want to feel, the higher it stands. Pick a mood and the whole map redraws.</p>
          <MoodKeys size="sm" label="Choose a mood for the map" />
          <div className="hero-actions">
            <Link to="/explore" className="btn btn--ink">
              Open the map <Arrow />
            </Link>
          </div>
        </div>
      </div>
      <aside className="legend" aria-label="Map legend" data-reserve>
        <p className="legend-title">Contour interval</p>
        <div className="legend-scale">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <span key={k} style={{ background: `var(--r${k})` }}>
              {k === 0 ? '100' : k === 5 ? '0' : ''}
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
  const city = useShownCity();
  const ranked = useMemo(() => rank(target, { mood, places: livePlaces(city.id) }).slice(0, 3), [target, mood, city]);
  return (
    <section id="how" className="sec sec--drench translate" aria-labelledby="how-h">
      <div className="wrap translate-grid">
        <div className="translate-copy">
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
  const city = useShownCity();
  const scored = useMemo(() => {
    const live = livePlaces(city.id);
    const m = Object.fromEntries(rank(target, { mood, places: live }).map((x) => [x.place.id, x.match]));
    return live.sort((a, b) => b.y - a.y).map((p) => ({ p, m: m[p.id] ?? 0 }));
  }, [target, mood, city]);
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
  const city = useShownCity();
  const list = TRAILS.filter((t) => t.cityId === city.id);
  const [id, setId] = useState(null);
  const trail = list.find((t) => t.id === id) || list[0];
  const st = trailStats(trail);
  return (
    <section id="trails" className="sec sec--deep trails" aria-labelledby="trails-h">
      <div className="wrap trails-grid">
        <div className="trails-copy">
          <h2 id="trails-h" className="h2">
            Walks that <em className="serif-em">hold a mood.</em>
          </h2>
          <p className="sec-sub">Trails string places together so a feeling lasts the whole afternoon, not just one stop.</p>
          <div className="trail-list" role="tablist" aria-label="Trails">
            {list.slice(0, 5).map((t) => (
              <button key={t.id} role="tab" type="button" aria-selected={t.id === trail.id} aria-controls="trail-panel" className="trail-tab" onClick={() => setId(t.id)}>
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
            <Link to={`/trails/${trail.id}`} className="btn btn--ink">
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
  const city = useCity();
  const told = exps.filter((e) => e.status === 'published' && e.text.length > 90);
  const here = city ? told.filter((e) => placeById[e.placeId]?.cityId === city.id) : [];
  const shown = (here.length >= 3 ? here : told).slice(0, 3);
  return (
    <section className="sec-tight voices" aria-labelledby="voices-h">
      <div className="wrap">
        <div className="sec-head sec-head--split">
          <h2 id="voices-h" className="h2">
            Say how it felt, <em className="serif-em">not how many stars.</em>
          </h2>
          <div>
            <p className="sec-sub">Members report the noise, the crowd and the time of day, in their own words. These voices are sample content.</p>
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
  const city = useCity();
  // the picked city's last hero photograph, else Mumbai at night
  const slug = (city && [...city.covers].reverse().map((c) => c.slug).find(photoOk)) || 'colaba-night';
  return (
    <section className="sec close" aria-labelledby="close-h">
      <img className="close-photo" src={`/photos/${slug}.jpg`} srcSet={`/photos/sm/${slug}.jpg 720w, /photos/${slug}.jpg 1400w`} sizes="100vw" alt="" loading="lazy" decoding="async" />
      <div className="wrap close-inner">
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
