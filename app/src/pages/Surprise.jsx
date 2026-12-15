import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Page } from '../components/Shell.jsx';
import { PlacePlate } from '../components/Visuals.jsx';
import { MoodChip, SaveButton } from '../components/PlaceBits.jsx';
import { Arrow, Spark } from '../components/Icons.jsx';
import { surprise, whyItFits } from '../lib/match.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { store, track, useMe, useMyData } from '../state.js';
import { priceLabel } from '../data/places.js';

export default function Surprise() {
  const me = useMe();
  const data = useMyData();
  const [seed, setSeed] = useState(() => Math.random());
  const [budget, setBudget] = useState(4);
  const ref = useRef(null);
  const favs = me?.favMoods?.length ? me.favMoods : (data.discoveries || []).slice(0, 3).map((d) => d.mood);
  const picks = useMemo(() => {
    // re-deal until the budget is met (bounded)
    for (let i = 0; i < 12; i++) {
      const r = surprise({ favMoods: favs, history: (data.history || []).map((h) => h.placeId), seed: (seed + i * 0.137) % 1 });
      if (r.every((x) => x.place.price <= budget)) return r;
    }
    return surprise({ favMoods: favs, seed });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, budget]);

  useLayoutEffect(() => {
    track('surprise');
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.sp-card', { y: 60, rotate: (i) => [-6, 2, 7][i], opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12 });
    }, ref);
    return () => ctx.revert();
  }, [seed]);

  return (
    <Page title="Surprise me" className="sp">
      <section className="sp-head wrap">
        <p className="kicker">Surprise me</p>
        <h1 className="display sp-h">
          Not sure where? <em className="serif-em">Let the city deal.</em>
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
      <section className="wrap sp-deck" ref={ref} aria-live="polite">
        {picks.map((x) => (
          <article key={x.key + x.place.id} className={`sp-card sp-card--${x.key}`} style={{ '--c1': x.mood.ramp[1], '--c3': x.mood.ramp[3], '--c5': x.mood.ramp[5], '--c6': x.mood.ramp[6], '--ci': x.mood.ink }}>
            <p className="sp-kind">{x.title}</p>
            <div className="sp-photo">
              <PlacePlate place={x.place} ramp={x.mood.ramp} sizes="(max-width: 860px) 92vw, 30vw" />
            </div>
            <div className="sp-body">
              <MoodChip id={x.mood.id} small />
              <h2 className="sp-name">{x.place.name}</h2>
              <p className="sp-sub">
                {x.place.kind} · {x.place.district} · {priceLabel(x.place.price)}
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
