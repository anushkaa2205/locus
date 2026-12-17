import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ReliefStage from '../components/ReliefStage.jsx';
import { AppHeader, Footer } from '../components/Shell.jsx';
import { Arrow, Play, Pause, Spark, Shield, Lock, Globe } from '../components/Icons.jsx';
import { MOODS, moodById } from '../data/moods.js';
import { moodPhoto, photoOk } from '../data/places.js';
import { CITIES, cityById } from '../data/cities/index.js';
import { store } from '../state.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { useShowcase, SHOT_CITY, ShotMood, ShotReadings, ShotPlace, ShotNear, ShotGems, ShotTrail, ShotPhone } from '../components/ProductShots.jsx';
import './landing.css';

gsap.registerPlugin(ScrollTrigger);

const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const MOOD_WORD = WORD[MOODS.length] || String(MOODS.length);
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/*
 * The landing is a product page. It explains LOCUS and shows its interface; it has no
 * search, no city or mood picker and no lists of places. Discover is where you look.
 */
export default function Landing() {
  const ref = useRef(null);
  useEffect(() => {
    document.title = 'LOCUS · Find places by how they feel';
  }, []);

  // Product shots and step numbers settle into place once as they reach the screen.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, { y: 36, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <AppHeader overlay scope={false} cta />
      <main id="main" className="landing lp" ref={ref}>
        <Hero />
        <How />
        <Moods />
        <Redraw />
        <Features />
        <Private />
        <Close />
      </main>
      <Footer />
    </>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

// One photograph per city, crossfading slowly. Credits on /credits.
function useCovers() {
  return useMemo(
    () =>
      CITIES.map((c) => {
        const cv = c.covers.find((x) => photoOk(x.slug));
        return cv && { ...cv, city: c };
      }).filter(Boolean),
    []
  );
}

function Hero() {
  const ref = useRef(null);
  const COVERS = useCovers();
  const show = useShowcase('disappear', 'somewhere quiet and green');
  const [n, setI] = useState(0);
  const i = COVERS.length ? n % COVERS.length : 0;
  const [paused, setPaused] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (paused || COVERS.length < 2) return;
    const t = setInterval(() => setI((k) => k + 1), 7000);
    return () => clearInterval(t);
  }, [paused, COVERS.length]);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.cover-img.is-on', { scale: 1.12, duration: 2.6, ease: 'expo.out' });
      gsap.from('.hero-line > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay: 0.15 });
      gsap.from('.lp-hero [data-rise]', { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.5 });
      // the three screens start stacked, then fan out
      gsap.from('.lp-stack .shot', { x: 0, y: 60, rotate: 0, opacity: 0, duration: 1.6, ease: 'expo.out', stagger: 0.14, delay: 0.45, clearProps: 'opacity' });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="cover lp-hero" ref={ref} aria-labelledby="hero-h">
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
      <div className="wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow" data-rise>
            <span className="lp-dot" /> A mood-first place finder
          </p>
          <h1 id="hero-h" className="display hero-h lp-h1">
            <span className="hero-line">
              <span>Find places by</span>
            </span>
            <span className="hero-line">
              <span>
                how they <em className="serif-em">feel.</em>
              </span>
            </span>
          </h1>
          <p className="hero-lede lp-lede" data-rise>
            Say how you want to feel. LOCUS turns it into six readings, from noise to daylight, and finds the places that fit: around you, anywhere, or across {WORD[CITIES.length]} Indian cities it knows by heart.
          </p>
          <div className="row-actions" data-rise>
            <Link to="/discover" className="btn btn--ink btn--lg">
              Open LOCUS <Arrow />
            </Link>
            <a href="#how" className="btn btn--line btn--lg">
              How it works
            </a>
          </div>
        </div>
        <div className="lp-stack">
          <ShotMood className="lp-s1" eager />
          <ShotReadings show={show} className="lp-s2" />
          <ShotPlace show={show} className="lp-s3" eager />
        </div>
      </div>
      <div className="cover-foot wrap" data-rise>
        <p className="cover-sheet">
          {MOODS.length} moods · 6 readings · anywhere on OpenStreetMap · browse without signing up
        </p>
        <div className="cover-ticks">
          <span className="lp-where" aria-live="off">
            {COVERS[i]?.city.name}
          </span>
          {COVERS.map((c, k) => (
            <button key={`${c.city.id}-${c.slug}`} type="button" className="cover-tick" aria-label={`Show ${c.city.name}`} aria-pressed={k === i} onClick={() => setI(k)}>
              <span style={{ animationPlayState: paused ? 'paused' : 'running' }} />
            </button>
          ))}
          <button type="button" className="cover-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play the photographs' : 'Pause the photographs'}>
            {paused ? <Play width={14} height={14} /> : <Pause width={14} height={14} />}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── How it works ───────────────────────── */

function How() {
  const show = useShowcase('disappear', 'somewhere quiet and green');
  const steps = [
    {
      n: '01',
      h: 'Say how you want to feel',
      p: `Pick one of ${MOOD_WORD} moods, or type it the way you'd say it: “quiet, green, nobody talks to me”.`,
      shot: <ShotMood />,
    },
    {
      n: '02',
      h: 'LOCUS reads every place',
      p: 'Each place carries six readings: noise, crowd, social energy, nature, light and how open it is. Your mood becomes a target on the same six.',
      shot: <ShotReadings show={show} />,
    },
    {
      n: '03',
      h: 'Go',
      p: 'The closest fits rise to the top, each with why it fits, when it is calmest and how to get there.',
      shot: <ShotPlace show={show} />,
    },
  ];
  return (
    <section id="how" className="sec lp-how" aria-labelledby="how-h">
      <div className="wrap">
        <div className="sec-head sec-head--split">
          <h2 id="how-h" className="h2">
            From a feeling to a <em className="serif-em">front door.</em>
          </h2>
          <p className="sec-sub">No stars, no top tens. LOCUS matches the atmosphere you want to the atmosphere a place has, and shows its working.</p>
        </div>
        <ol className="lp-steps">
          {steps.map((s) => (
            <li key={s.n} className="lp-step">
              <div className="lp-step-shot" data-reveal>
                {s.shot}
              </div>
              <p className="lp-step-n">{s.n}</p>
              <h3 className="h3">{s.h}</h3>
              <p className="lp-step-p">{s.p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── Moods ───────────────────────── */

function Moods() {
  return (
    <section className="sec lp-moods" aria-labelledby="moods-h">
      <div className="wrap">
        <div className="sec-head sec-head--split">
          <h2 id="moods-h" className="h2">
            {cap(MOOD_WORD)} ways to <em className="serif-em">feel</em> a place.
          </h2>
          <p className="sec-sub">Each mood is a target on the six readings, and each one repaints LOCUS in its own colour: the map, the rankings, the light of the whole app.</p>
        </div>
        <ul className={`lp-mood-grid ${MOODS.length % 3 === 0 ? 'is-3' : 'is-4'}`}>
          {MOODS.map((m) => (
            <li key={m.id}>
              <Link to="/discover" className="lp-mood" onClick={() => store.setMood(m.id, { log: true })}>
                <img src={`/photos/sm/${moodPhoto(m, SHOT_CITY)}.jpg`} alt="" loading="lazy" decoding="async" />
                <span className="lp-mood-body">
                  <span className="lp-mood-name">{m.name}</span>
                  <span className="lp-mood-tag">{m.tagline}</span>
                  <span className="lp-mood-short">{m.short}</span>
                </span>
                <span className="lp-mood-ramp" style={{ background: `linear-gradient(90deg, ${m.ramp[1]}, ${m.ramp[3]}, ${m.ramp[5]})` }} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── The relief, redrawn ───────────────────────── */

const DEMO = ['disappear', 'alive', 'inspired'];

function Redraw() {
  const ref = useRef(null);
  const [k, setK] = useState(0);
  const mood = moodById[DEMO[k]];
  const city = cityById[SHOT_CITY];

  // When the section first comes into view, redraw the city once for each demo mood, then rest.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let timer;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let step = 0;
        timer = setInterval(() => {
          step += 1;
          setK(step % DEMO.length);
          if (step >= DEMO.length) clearInterval(timer);
        }, 2800);
      },
      { threshold: 0.45 }
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <section className="sec lp-redraw" ref={ref} aria-labelledby="redraw-h">
      <div className="wrap">
        <div className="lp-redraw-grid">
        <div className="lp-redraw-copy">
          <h2 id="redraw-h" className="h2">
            Your city, <em className="serif-em">redrawn</em> by mood.
          </h2>
          <p className="sec-sub">Every place becomes a peak, as tall as it fits. Change the mood and the whole city rises and falls to match, so the best places are the ones you can see from anywhere.</p>
          <ol className="lp-redraw-list" aria-label="Three moods the map cycles through">
            {DEMO.map((id, j) => (
              <li key={id} className={j === k ? 'is-on' : ''}>
                <strong>{moodById[id].name}</strong>
                <span>{moodById[id].line}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="shot shot--wide" aria-hidden="true">
          <div className="shot-bar">
            <span className="shot-path">
              locus<span>/</span>explore · {city.name}
            </span>
            <span className="lp-redraw-moods">
              <span className="is-on">{mood.name}</span>
            </span>
          </div>
          <div className="shot-body lp-relief-body">
            <ReliefStage view="explore" markerCount={4} city={city} mood={mood} className="lp-relief" ariaLabel={`Relief map of ${city.name} for ${mood.name}`} />
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Features ───────────────────────── */

function Features() {
  const show = useShowcase('disappear', 'somewhere quiet and green');
  return (
    <section className="sec lp-features" aria-labelledby="feat-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="feat-h" className="h2">
            More than a <em className="serif-em">list.</em>
          </h2>
        </div>
        <div className="lp-bento">
          <article className="lp-card lp-card--near">
            <div className="lp-card-copy">
              <h3 className="h3">Near me, anywhere</h3>
              <p>Stand in any town, pick 1 to 10 km, and LOCUS reads the cafés, parks and libraries around you from OpenStreetMap. Readings there are estimated, and labelled so.</p>
            </div>
            <ShotNear />
          </article>
          <article className="lp-card lp-card--phone">
            <div className="lp-card-copy">
              <h3 className="h3">In your pocket</h3>
              <p>Built for the pavement as much as the sofa.</p>
            </div>
            <ShotPhone show={show} />
          </article>
          <article className="lp-card">
            <ShotGems show={show} />
            <div className="lp-card-copy">
              <h3 className="h3">Fit over fame</h3>
              <p>Quiet places nobody lists rise above famous ones whenever they fit better.</p>
            </div>
          </article>
          <article className="lp-card">
            <ShotTrail />
            <div className="lp-card-copy">
              <h3 className="h3">Trails that hold a mood</h3>
              <p>Three or four stops strung together, so the feeling lasts the afternoon.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Privacy ───────────────────────── */

function Private() {
  const items = [
    [Shield, 'Rounded, then forgotten', 'Near me rounds your position to about 100 m before asking OpenStreetMap, and LOCUS never stores it.'],
    [Lock, 'Look without signing up', 'Search, explore and get surprised without an account. You only need one to save places, write a review or build a trail.'],
    [Globe, 'Open data', 'Places come from OpenStreetMap and curated readings; photographs from Wikimedia Commons, credited.'],
  ];
  return (
    <section className="lp-private" aria-labelledby="priv-h">
      <div className="wrap lp-private-grid">
        <h2 id="priv-h" className="h3 lp-private-h">
          Private by <em className="serif-em">design.</em>
        </h2>
        {items.map(([Icon, h, p]) => (
          <div key={h} className="lp-private-item">
            <Icon width={22} height={22} />
            <h3>{h}</h3>
            <p>{p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── Close ───────────────────────── */

function Close() {
  // a calm closing frame: the last city's own cover
  const slug = [...CITIES].reverse().map((c) => c.covers.find((x) => photoOk(x.slug))?.slug).find(Boolean) || CITIES[0].covers[0].slug;
  return (
    <section className="sec close lp-close" aria-labelledby="close-h">
      <img className="close-photo" src={`/photos/${slug}.jpg`} srcSet={`/photos/sm/${slug}.jpg 720w, /photos/${slug}.jpg 1400w`} sizes="100vw" alt="" loading="lazy" decoding="async" />
      <div className="wrap close-inner">
        <h2 id="close-h" className="display close-h">
          Not every journey needs a <em className="serif-em">destination.</em>
        </h2>
        <p className="lp-close-p">But when you want one, LOCUS knows how it should feel.</p>
        <div className="row-actions">
          <Link to="/discover" className="btn btn--ink btn--lg">
            Open LOCUS <Arrow />
          </Link>
          <Link to="/surprise" className="btn btn--line btn--lg">
            <Spark width={20} height={20} /> Surprise me
          </Link>
        </div>
      </div>
    </section>
  );
}
