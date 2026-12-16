import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Page } from '../components/Shell.jsx';
import { PlacePlate } from '../components/Visuals.jsx';
import { MoodChip, SaveButton } from '../components/PlaceBits.jsx';
import { Arrow, Spark } from '../components/Icons.jsx';
import { surprise, whyItFits } from '../lib/match.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { store, track, useMe, useMyData, useScope } from '../state.js';
import { NeedScope, RadiusChips } from '../components/CityPicker.jsx';
import { useNearby, RADII } from '../lib/nearby.js';
import { placeSub } from '../components/PlaceBits.jsx';
import { priceLabel } from '../data/places.js';

export default function Surprise() {
  const me = useMe();
  const data = useMyData();
  const sc = useScope();
  const city = sc.near ? null : sc.city;
  const nb = useNearby(sc.near ? sc.here : null, sc.radiusKm);
  const ready = sc.near ? !!sc.here : !!city;
  // a deal needs a few places to choose between
  const pool = sc.near ? (nb.places.length >= 6 ? nb.places : null) : undefined;
  const [seed, setSeed] = useState(() => Math.random());
  const [budget, setBudget] = useState(4);
  const ref = useRef(null);
  const favs = me?.favMoods?.length ? me.favMoods : (data.discoveries || []).slice(0, 3).map((d) => d.mood);
  const picks = useMemo(() => {
    if (!ready || pool === null) return [];
    // re-deal until the budget is met (bounded)
    for (let i = 0; i < 12; i++) {
      const r = surprise({ favMoods: favs, history: (data.history || []).map((h) => h.placeId), seed: (seed + i * 0.137) % 1, places: pool });
      if (r.every((x) => x.place?.price <= budget)) return r;
    }
    return surprise({ favMoods: favs, seed, places: pool }).filter((x) => x.place);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, budget, city, ready, pool]);

  useLayoutEffect(() => {
    if (!picks.length) return;
    track('surprise');
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.sp-card', { y: 60, rotate: (i) => [-6, 2, 7][i], opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12 });
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, city, picks.length]);

  if (!ready) return <NeedScope title="Surprise me" what="surprises" />;
  const wider = RADII.find((r) => r > sc.radiusKm);
  return (
    <Page title="Surprise me" className="sp">
      <section className="sp-head wrap">
        <h1 className="display sp-h">
          Not sure where? <em className="serif-em">{sc.near ? 'Let the streets around you deal.' : 'Let the city deal.'}</em>
        </h1>
        <p className="phead-sub">
          {favs.length ? (
            <>
              Three directions from what you like ({favs.map((f) => <MoodChip key={f} id={f} small />)}): one familiar, one unexpected, one completely different.
            </>
          ) : (
            <>Three directions: one familiar, one unexpected, one completely different. Log in and pick favourite moods to make the first one yours.</>
          )}
        </p>
        <div className="row-actions">
          <button type="button" className="btn btn--ink btn--lg" onClick={() => setSeed(Math.random())}>
            <Spark /> Deal again
          </button>
          <label className="field field--inline">
            <span className="label">Budget</span>
            <select className="sel" value={budget} onChange={(e) => setBudget(+e.target.value)}>
              <option value={4}>Any</option>
              <option value={0}>Free only</option>
              <option value={1}>Under ₹300</option>
              <option value={2}>Under ₹800</option>
            </select>
          </label>
        </div>
      </section>
      {sc.near && !picks.length && (
        <section className="wrap">
          {nb.status === 'loading' ? (
            <div className="near-loading" role="status">
              <span className="near-ping" aria-hidden="true" />
              Looking around you…
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-title">Not enough around you to deal from.</p>
              <p>{nb.status === 'error' ? 'OpenStreetMap did not answer just now.' : `LOCUS found fewer than six places within ${sc.radiusKm} km.`}</p>
              {nb.status === 'error' ? (
                <button type="button" className="btn btn--line btn--sm" onClick={nb.retry}>
                  Try again
                </button>
              ) : (
                wider && (
                  <button type="button" className="btn btn--line btn--sm" onClick={() => store.setRadius(wider)}>
                    Widen to {wider} km
                  </button>
                )
              )}
            </div>
          )}
        </section>
      )}
      {sc.near && picks.length > 0 && (
        <div className="wrap sp-radius">
          <RadiusChips />
        </div>
      )}
      <section className="wrap sp-deck" ref={ref} aria-live="polite">
        {picks.map((x) => (
          <article key={x.key + x.place.id} className={`sp-card sp-card--${x.key}`}>
            <div className="sp-photo">
              <PlacePlate place={x.place} ramp={x.mood.ramp} sizes="(max-width: 860px) 92vw, 30vw" />
            </div>
            <div className="sp-body">
              <h2 className="sp-name">{x.place.name}</h2>
              <p className="sp-kind">
                {x.title} · {x.mood.name}
              </p>
              <p className="sp-sub">
                {placeSub(x.place)} · {priceLabel(x.place.price, x.place.estimated)}
              </p>
              <p className="sp-blurb">{x.blurb}</p>
              <p className="sp-why">{whyItFits(x.place, x.mood.target, x.mood).slice(0, 3).join(' · ')}</p>
              <div className="row-actions">
                <Link to={`/places/${x.place.id}`} className="btn btn--ink btn--sm" onClick={() => store.setMood(x.mood.id)}>
                  Go there <Arrow width={18} height={18} />
                </Link>
                <SaveButton place={x.place} />
              </div>
            </div>
          </article>
        ))}
      </section>
    </Page>
  );
}
