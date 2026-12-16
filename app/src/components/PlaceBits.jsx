import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ATTRS, band, moodById, moodName } from '../data/moods.js';
import { SLOTS, priceSigns } from '../data/places.js';
import { crowdBySlot, currentSlotIndex, isGem, fmtKm } from '../lib/match.js';
import { store, useMe, useMyData, useStore } from '../state.js';
import { toast } from '../lib/toast.js';
import { useNeedLogin } from './Shell.jsx';
import { PlacePlate } from './Visuals.jsx';
import { Bookmark, Gem, Plus, Check, Shield } from './Icons.jsx';

// "Park · Shivaji Nagar · 650 m" (places found nearby often have no neighbourhood name)
export const placeSub = (place, distance) => [place.kind, place.district, distance != null ? fmtKm(distance) : null].filter(Boolean).join(' · ');

const PHRASE = { noise: ['quiet', 'a low hum', 'loud'], crowd: ['rarely crowded', 'moderately busy', 'busy'], nature: ['bare', 'some green', 'green'], open: ['indoors', 'indoor and outdoor', 'open air'] };
const word = (k, v) => PHRASE[k][v < 0.34 ? 0 : v < 0.67 ? 1 : 2];
// Says that a place's readings are an estimate, and from what.
export function EstimateNote({ place, long = false }) {
  const a = place.attrs;
  const kind = (place.basis || place.kind).toLowerCase();
  return (
    <p className="estimate">
      Readings estimated from OpenStreetMap: {/^[aeiou]/.test(kind) ? 'an' : 'a'} {kind}, so likely {word('noise', a.noise)}, {word('crowd', a.crowd)}, {word('open', a.open)}.
      {long && ' LOCUS has not visited it; how it really feels can differ.'}
    </p>
  );
}

export function MoodChip({ id, small, as: Tag = 'span', ...rest }) {
  const m = moodById[id];
  if (!m) return null;
  return (
    <Tag className={`mchip ${small ? 'mchip--sm' : ''}`} style={{ '--c0': m.ramp[2], '--c1': m.ramp[4], '--c2': m.ramp[6], '--ci': m.ink }} {...rest}>
      <span className="mchip-dot" aria-hidden="true" />
      {moodName(id)}
    </Tag>
  );
}

export function MoodSwatch({ id, size = 28 }) {
  const m = moodById[id];
  if (!m) return null;
  return (
    <span className="key-chip" aria-hidden="true" style={{ width: size, height: size }}>
      {m.ramp.slice(0, 6).map((c, k) => (
        <span key={k} style={{ background: c }} />
      ))}
    </span>
  );
}

export function SaveButton({ place, compact = false }) {
  const { saved } = useMyData();
  const need = useNeedLogin();
  const on = saved.includes(place.id);
  return (
    <button
      type="button"
      className={compact ? `save-dot ${on ? 'is-on' : ''}` : `btn btn--sm ${on ? 'btn--ink' : 'btn--line'}`}
      aria-pressed={on}
      aria-label={compact ? (on ? `Unsave ${place.name}` : `Save ${place.name}`) : undefined}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (need('save places')) return;
        const now = store.toggleSaved(place.id);
        toast(now ? `Saved ${place.name}` : `Removed ${place.name} from saved`, now ? {} : { action: { label: 'Undo', run: () => store.toggleSaved(place.id) } });
      }}
    >
      <Bookmark filled={on} width={18} height={18} />
      {!compact && (on ? 'Saved' : 'Save')}
    </button>
  );
}

export function CollectPicker({ place }) {
  const user = useMe();
  const need = useNeedLogin();
  const cols = useStore((s) => s.collections);
  const mine = user ? cols.filter((c) => c.owner === user.id) : [];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const ref = useRef(null);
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
  const count = mine.filter((c) => c.places.includes(place.id)).length;
  return (
    <div className="collect" ref={ref}>
      <button
        type="button"
        className="btn btn--line btn--sm"
        aria-expanded={open}
        onClick={() => {
          if (need('add places to collections')) return;
          setOpen((o) => !o);
        }}
      >
        <Plus width={18} height={18} /> {count ? `In ${count} collection${count > 1 ? 's' : ''}` : 'Add to collection'}
      </button>
      {open && (
        <div className="save-pop collect-pop">
          {mine.length > 0 ? (
            <ul>
              {mine.map((c) => (
                <li key={c.id}>
                  <label className="check">
                    <input type="checkbox" checked={c.places.includes(place.id)} onChange={() => store.toggleInCollection(c.id, place.id)} />
                    <span className="check-box" aria-hidden="true" />
                    {c.name}
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">No collections yet. Name your first one:</p>
          )}
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              const n = name.trim();
              if (!n) return;
              store.createCollection({ name: n, places: [place.id] });
              toast(`Created “${n}” with ${place.name}`);
              setName('');
            }}
          >
            <label className="sr-only" htmlFor={`nc-${place.id}`}>
              New collection name
            </label>
            <input id={`nc-${place.id}`} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Somewhere to Think" maxLength={60} />
            <button type="submit" className="btn btn--ink btn--sm" disabled={!name.trim()}>
              Create
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// Name the clicked photo so the view transition morphs it into the place page's hero.
export function markMorph(e) {
  document.querySelectorAll('[data-morph]').forEach((n) => {
    n.style.viewTransitionName = '';
    delete n.dataset.morph;
  });
  const img = e.currentTarget.querySelector('img');
  if (img) {
    img.style.viewTransitionName = 'place-photo';
    img.dataset.morph = '';
  }
}

export function PlaceTile({ place, match, why = [], distance, rank, onHover }) {
  return (
    <article className="tile" onPointerEnter={() => onHover?.(place.id)} onPointerLeave={() => onHover?.(null)}>
      <Link to={`/places/${place.id}`} className="tile-link" viewTransition onClick={markMorph}>
        <span className="tile-photo">
          <PlacePlate place={place} sizes="(max-width: 700px) 92vw, 30vw" />
          {rank != null && <span className="tile-rank">{String(rank).padStart(2, '0')}</span>}
          {isGem(place) && (
            <span className="tile-gem">
              <Gem width={14} height={14} /> Hidden gem
            </span>
          )}
        </span>
        <span className="tile-body">
          <span className="tile-top">
            <span className="tile-name">{place.name}</span>
            {match != null && (
              <span className="tile-pct" style={{ '--m': match }} aria-label={`${Math.round(match * 100)} percent match`}>
                {Math.round(match * 100)}
                <small>%</small>
              </span>
            )}
          </span>
          <span className="tile-sub">
            {placeSub(place, distance)} · {priceSigns(place.price)}
          </span>
          {why.length > 0 && (
            <span className="tile-why" aria-label="Why it matches">
              {why.slice(0, 3).map((w) => (
                <span key={w}>{w}</span>
              ))}
            </span>
          )}
        </span>
      </Link>
      <span className="tile-save">
        <SaveButton place={place} compact />
      </span>
    </article>
  );
}

// The atmosphere profile in words and bars (PRD 5.2), optionally against a mood target.
export function Atmosphere({ attrs, target }) {
  return (
    <dl className="atmo">
      {ATTRS.map((a) => (
        <div key={a.key} className="atmo-row">
          <dt>{a.label}</dt>
          <dd>
            <span className="atmo-word">{band(a.key, attrs[a.key])}</span>
            <span className="reading-bar" style={{ '--v': attrs[a.key], '--t': target?.[a.key] ?? -1 }}>
              <span className="reading-fill" />
              {target && <span className="reading-target" />}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Typical crowd by time of day: a historical pattern, labelled as such.
export function Rhythm({ place, recent = [] }) {
  const curve = crowdBySlot(place);
  const now = currentSlotIndex();
  return (
    <figure className="rhythm" aria-label={`Typical crowd by time of day at ${place.name}`}>
      <div className="rhythm-bars">
        {SLOTS.map((s, i) => {
          const c = curve[i];
          const r = recent.filter((e) => e.slot === s.key);
          const avg = r.length ? r.reduce((x, e) => x + (e.reading?.crowd ?? 0), 0) / r.length : null;
          return (
            <div key={s.key} className={`rhythm-col ${i === now ? 'is-now' : ''}`}>
              <div className="rhythm-track">
                {c == null ? (
                  <span className="rhythm-closed">Closed</span>
                ) : (
                  <span className="rhythm-fill" style={{ '--h': c }} title={`${s.label}: usually ${band('crowd', c).toLowerCase()}`} />
                )}
                {avg != null && <span className="rhythm-recent" style={{ '--h': avg }} title={`Recent reports: ${band('crowd', avg).toLowerCase()}`} />}
              </div>
              <span className="rhythm-label">
                {s.label.replace('Early morning', 'Early')}
                <small>{s.hours}</small>
              </span>
              <span className="sr-only">{c == null ? 'closed' : `usually ${band('crowd', c)}`}{avg != null ? `; recent reports say ${band('crowd', avg)}` : ''}</span>
            </div>
          );
        })}
      </div>
      <figcaption className="rhythm-key">
        <span className="rk rk--usual">Usual crowd (curated pattern)</span>
        {recent.length > 0 && <span className="rk rk--recent">Recent community reports</span>}
        <span className="rk rk--now">Now</span>
      </figcaption>
    </figure>
  );
}

export function Verified({ place }) {
  if (place.estimated)
    return (
      <p className="verified verified--est">
        Estimated · from{' '}
        <a href={place.osmUrl} target="_blank" rel="noreferrer">
          OpenStreetMap
        </a>
      </p>
    );
  return (
    <p className="verified">
      <Shield width={16} height={16} /> Curated by LOCUS · checked {new Date(place.checked).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
    </p>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="empty-state">
      <p className="empty-title">{title}</p>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export { Check };
