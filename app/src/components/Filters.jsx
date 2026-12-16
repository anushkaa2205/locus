import { useState } from 'react';
import { ACTIVITIES, band } from '../data/moods.js';
import { SLOTS } from '../data/places.js';
import { originsOf, km, inCity, crowdBySlot, isGem } from '../lib/match.js';
import { useCity, useScope } from '../state.js';
import { RadiusChips } from './CityPicker.jsx';
import { Pin, Gem } from './Icons.jsx';

export const NO_FILTERS = { maxPrice: 4, origin: null, maxKm: 0, noise: 'any', crowd: 'any', env: 'any', activity: '', time: '', gems: false };

export function activeCount(f) {
  let n = 0;
  if (f.maxPrice < 4) n++;
  if (f.origin && f.maxKm) n++;
  for (const k of ['noise', 'crowd', 'env']) if (f[k] !== 'any') n++;
  if (f.activity) n++;
  if (f.time) n++;
  if (f.gems) n++;
  return n;
}

const LEVEL = { quiet: 0.34, moderate: 0.67 };

export function applyFilters(list, f) {
  return list
    .map((r) => ({ ...r, distance: f.origin ? km(f.origin, r.place) : (r.distance ?? null) }))
    .filter(({ place: p, distance }) => {
      if (p.price > f.maxPrice) return false;
      if (f.origin && f.maxKm && distance > f.maxKm) return false;
      if (f.noise !== 'any' && p.attrs.noise >= LEVEL[f.noise]) return false;
      if (f.crowd !== 'any' && p.attrs.crowd >= LEVEL[f.crowd]) return false;
      if (f.env !== 'any' && band('open', p.attrs.open).toLowerCase() !== f.env) return false;
      if (f.activity && !p.activities.includes(f.activity)) return false;
      if (f.time) {
        const i = SLOTS.findIndex((s) => s.key === f.time);
        if (crowdBySlot(p)[i] == null) return false;
      }
      if (f.gems && !isGem(p)) return false;
      return true;
    });
}

// Where distances are measured from: the person's location (if they share it and are in
// the city being browsed) or a neighbourhood they pick. Missing location is handled, never assumed.
export function OriginPicker({ value, onChange }) {
  const [msg, setMsg] = useState('');
  const city = useCity();
  const origins = originsOf(city?.id);
  const locate = () => {
    if (!navigator.geolocation) return setMsg('This browser cannot share a location. Pick a neighbourhood instead.');
    setMsg('Finding you…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        if (!city || !inCity(city.id, p)) {
          const o = origins.find((x) => x.code === city?.hub) || origins[0];
          if (!o) return setMsg('Pick a city first.');
          setMsg(`You seem to be outside ${city.name}, so distances are measured from ${o.name} instead.`);
          onChange({ ...o, label: o.name });
        } else {
          setMsg('');
          onChange({ ...p, code: 'me', label: 'Your location' });
        }
      },
      () => setMsg('Location is off or blocked. Pick a neighbourhood instead.'),
      { timeout: 8000, maximumAge: 300000 }
    );
  };
  return (
    <div className="origin">
      <div className="origin-row">
        <label className="sr-only" htmlFor="origin-sel">
          Measure distance from
        </label>
        <select
          id="origin-sel"
          className="sel"
          value={value?.code || ''}
          onChange={(e) => {
            const o = origins.find((x) => x.code === e.target.value);
            onChange(o ? { ...o, label: o.name } : null);
            setMsg('');
          }}
        >
          <option value="">Anywhere in {city?.name || 'the city'}</option>
          {value?.code === 'me' && <option value="me">Your location</option>}
          {origins.map((o) => (
            <option key={o.code} value={o.code}>
              Near {o.name}
            </option>
          ))}
        </select>
        <button type="button" className="chip-btn" onClick={locate}>
          <Pin width={16} height={16} /> Near me
        </button>
      </div>
      {msg && (
        <p className="hint" role="status">
          {msg}
        </p>
      )}
    </div>
  );
}

function Seg({ label, value, options, onChange, name }) {
  return (
    <fieldset className="seg">
      <legend className="label">{label}</legend>
      <div className="seg-row">
        {options.map(([v, t]) => (
          <label key={v} className="seg-opt">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span>{t}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FilterFields({ value: f, onChange, compact = false }) {
  const up = (k, v) => onChange({ ...f, [k]: v });
  const { near } = useScope();
  return (
    <div className={`filters ${compact ? 'filters--compact' : ''}`}>
      <div className="fgroup">
        <span className="label">{near ? 'How far from you' : 'Distance'}</span>
        {near ? <RadiusChips /> : <OriginPicker value={f.origin} onChange={(o) => onChange({ ...f, origin: o, maxKm: o ? f.maxKm || 5 : 0 })} />}
        {!near && f.origin && (
          <label className="range-row">
            <span>Within</span>
            <input type="range" min="1" max="25" step="1" value={f.maxKm || 25} onChange={(e) => up('maxKm', +e.target.value)} aria-label="Maximum distance in kilometres" />
            <output>{f.maxKm >= 25 ? 'any' : `${f.maxKm} km`}</output>
          </label>
        )}
      </div>
      <Seg
        name="price"
        label="Budget"
        value={String(f.maxPrice)}
        onChange={(v) => up('maxPrice', +v)}
        options={[
          ['0', 'Free'],
          ['1', '₹'],
          ['2', '₹₹'],
          ['3', '₹₹₹'],
          ['4', 'Any'],
        ]}
      />
      <Seg name="noise" label="Noise" value={f.noise} onChange={(v) => up('noise', v)} options={[['any', 'Any'], ['quiet', 'Quiet'], ['moderate', 'Not loud']]} />
      <Seg name="crowd" label="Crowd" value={f.crowd} onChange={(v) => up('crowd', v)} options={[['any', 'Any'], ['quiet', 'Sparse'], ['moderate', 'Not busy']]} />
      <Seg name="env" label="Setting" value={f.env} onChange={(v) => up('env', v)} options={[['any', 'Any'], ['indoor', 'Indoor'], ['mixed', 'Mixed'], ['outdoor', 'Outdoor']]} />
      <div className="fgroup fgroup--two">
        <label className="field">
          <span className="label">Good for</span>
          <select className="sel" value={f.activity} onChange={(e) => up('activity', e.target.value)}>
            <option value="">Any activity</option>
            {ACTIVITIES.map((a) => (
              <option key={a} value={a}>
                {a[0].toUpperCase() + a.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label">Open in the</span>
          <select className="sel" value={f.time} onChange={(e) => up('time', e.target.value)}>
            <option value="">Any time</option>
            {SLOTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label} ({s.hours})
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="switch">
        <input type="checkbox" checked={f.gems} onChange={(e) => up('gems', e.target.checked)} />
        <span className="switch-track" aria-hidden="true" />
        <span className="switch-label">
          <Gem width={18} height={18} /> Hidden gems only
        </span>
      </label>
    </div>
  );
}
