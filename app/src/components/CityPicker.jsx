import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CITIES, CITY_COUNT, cityMatches } from '../data/cities/index.js';
import { livePlaces, photoOk } from '../data/places.js';
import { store, useScope, useStore } from '../state.js';
import { RADII, locate, getLocateStatus } from '../lib/nearby.js';
import { Page } from './Shell.jsx';
import { Pin } from './Icons.jsx';

// A city's best available photograph (hero covers first, then its neighbourhoods).
export function coverOf(city) {
  const slug = city.covers.map((c) => c.slug).find(photoOk) || Object.values(city.districts).map((d) => d.photo).find(photoOk);
  return slug || null;
}

const NEAR = { id: 'near', near: true, name: 'Near me' };
const nearWords = (q) => !q.trim() || /^(n|ne|nea|near|near m|near me|here|me|around|nearby|my location)/i.test(q.trim());

/**
 * Type-ahead over "Near me" and the cities LOCUS covers (ARIA combobox with a listbox popup).
 * Picking one makes it where LOCUS looks.
 */
export function CityCombo({ onPick, label = 'Where', placeholder = 'Near me or a city', autoFocus = false, className = '', withNear = true }) {
  const { near, city: current } = useScope();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const input = useRef(null);
  const uid = useId();
  const list = [...(withNear && nearWords(q) ? [NEAR] : []), ...cityMatches(q)];

  useEffect(() => {
    if (!open) return;
    const off = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);

  const pick = (c) => {
    if (c.near) store.setNear();
    else store.setCity(c.id);
    setQ('');
    setOpen(false);
    onPick?.(c);
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(list.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      if (open && list[active]) {
        e.preventDefault();
        pick(list[active]);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.stopPropagation();
        setOpen(false);
      }
    }
  };

  return (
    <div className={`cityc ${className}`} ref={ref}>
      <label className="sr-only" htmlFor={`${uid}-in`}>
        {label}
      </label>
      <span className="cityc-field">
        <Pin width={18} height={18} aria-hidden="true" />
        <input
          ref={input}
          id={`${uid}-in`}
          className="cityc-in"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${uid}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && list[active] ? `${uid}-${list[active].id}` : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder={withNear && near ? 'Near me' : current ? current.name : placeholder}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
        />
      </span>
      {open && (
        <ul className="cityc-list" role="listbox" id={`${uid}-list`} aria-label="Where to look">
          {list.map((c, i) => (
            <li
              key={c.id}
              id={`${uid}-${c.id}`}
              role="option"
              aria-selected={i === active}
              className={`cityc-opt ${c.near ? 'cityc-opt--near' : ''} ${i === active ? 'is-active' : ''} ${(c.near ? withNear && near : !near && current?.id === c.id) ? 'is-current' : ''}`}
              onPointerEnter={() => setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(c)}
            >
              <span className="cityc-name">{c.name}</span>
              <span className="cityc-meta">{c.near ? 'Real places around you, anywhere' : `${c.state} · ${livePlaces(c.id).length} places`}</span>
            </li>
          ))}
          {!list.length && (
            <li className="cityc-none" role="presentation">
              LOCUS knows {CITIES.map((c) => c.name).join(', ')} by heart. Anywhere else, use Near me.
            </li>
          )}
          <li className="cityc-soon" role="presentation">
            More cities soon
          </li>
        </ul>
      )}
    </div>
  );
}

// How far "near me" reaches.
export function RadiusChips({ className = '' }) {
  const radiusKm = useStore((s) => s.radiusKm);
  return (
    <div className={`radius ${className}`} role="radiogroup" aria-label="How far to look">
      {RADII.map((r) => (
        <button key={r} type="button" role="radio" aria-checked={r === radiusKm} className="radius-opt" onClick={() => store.setRadius(r)}>
          {r} km
        </button>
      ))}
    </div>
  );
}

// "Near me · 2 km" or the city name in the header; opens the picker to switch.
export function CitySwitch() {
  const { near, city, radiusKm } = useScope();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const off = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', off);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className="cityswitch" ref={ref}>
      <button type="button" className="cityswitch-btn" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((o) => !o)}>
        <span className="sr-only">Looking: </span>
        {near && <Pin width={15} height={15} aria-hidden="true" />}
        <span className="cityswitch-name">{near ? <>Near me<span className="cityswitch-km"> · {radiusKm} km</span></> : city ? city.name : 'Pick a city'}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="cityswitch-pop" role="dialog" aria-label="Where LOCUS looks">
          <CityCombo autoFocus onPick={(c) => !c.near && setOpen(false)} />
          {near && (
            <div className="cityswitch-radius">
              <span className="label">How far</span>
              <RadiusChips />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// One card per city, with its photograph.
export function CityCards({ onPick, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  return (
    <ul className="citycards">
      {CITIES.map((c) => {
        const slug = coverOf(c);
        return (
          <li key={c.id}>
            <button
              type="button"
              className="citycard"
              onClick={() => {
                store.setCity(c.id);
                onPick?.(c);
              }}
            >
              <span className="citycard-img">{slug ? <img src={`/photos/sm/${slug}.jpg`} alt="" loading="lazy" decoding="async" /> : <span className="plate-swatch" />}</span>
              <span className="citycard-body">
                <H className="citycard-name">{c.name}</H>
                <span className="citycard-line">{c.line}</span>
                <span className="citycard-meta">{livePlaces(c.id).length} places</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// Ask for the location, saying where it goes. Calls onFound with the rounded point.
export function LocateButton({ onFound, label = 'Use my location', className = 'btn btn--ink' }) {
  const { status } = useScope();
  const [msg, setMsg] = useState('');
  const go = async () => {
    setMsg('');
    const here = await locate();
    if (here) {
      store.setNear();
      onFound?.(here);
    } else setMsg(LOCATE_FAIL[getLocateStatus()] || LOCATE_FAIL.error);
  };
  return (
    <div className="locate">
      <button type="button" className={className} onClick={go} disabled={status === 'locating'}>
        <Pin width={18} height={18} /> {status === 'locating' ? 'Finding you…' : label}
      </button>
      {msg && (
        <p className="hint hint--err" role="alert">
          {msg}
        </p>
      )}
    </div>
  );
}
export const LOCATE_FAIL = {
  denied: 'Location is off for this site. Allow it in your browser, or pick a city below.',
  unsupported: 'This browser cannot share a location. Pick a city below.',
  error: 'Could not get a position just now. Try again, or pick a city below.',
};
export const PRIVACY_LINE = "Your position, rounded to about 100 m, goes to OpenStreetMap's Overpass service to find places nearby. LOCUS doesn't keep it after you close the tab.";

// Shown when LOCUS needs to know where to look: around you, or in one of its cities.
export function NeedScope({ title, what = 'places' }) {
  return (
    <Page title={title}>
      <section className="needcity">
        <div className="wrap">
          <h1 className="display needcity-h">Where are you?</h1>
          <p className="phead-sub">LOCUS finds {what} around you, anywhere. Share your location, or browse one of the {CITY_COUNT} cities it knows by heart.</p>
          <div className="needcity-locate">
            <LocateButton />
            <p className="hint">{PRIVACY_LINE}</p>
          </div>
          <h2 className="h3 needcity-or">Or pick a city</h2>
          <div className="needcity-search">
            <CityCombo withNear={false} placeholder="Search a city" />
          </div>
          <CityCards headingLevel={3} />
        </div>
      </section>
    </Page>
  );
}

// Shown by pages that only exist inside a LOCUS city (curated trails).
export function NeedCity({ title, what = 'places', note }) {
  return (
    <Page title={title}>
      <section className="needcity">
        <div className="wrap">
          <h1 className="display needcity-h">Which city?</h1>
          <p className="phead-sub">{note || `Pick a city to see its ${what}. You can switch any time from the top of the page.`}</p>
          <div className="needcity-search">
            <CityCombo withNear={false} placeholder="Search a city" />
          </div>
          <CityCards headingLevel={2} />
        </div>
      </section>
    </Page>
  );
}

// <option>s for every neighbourhood, grouped by city.
export function DistrictOptions() {
  return CITIES.map((c) => (
    <optgroup key={c.id} label={c.name}>
      {Object.entries(c.districts).map(([k, d]) => (
        <option key={k} value={k}>
          {d.name}
        </option>
      ))}
    </optgroup>
  ));
}
