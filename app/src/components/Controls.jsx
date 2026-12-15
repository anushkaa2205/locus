import { useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { MOODS } from '../data/moods.js';
import { store, useStore } from '../state.js';
import { Mark } from './Icons.jsx';
import credits from '../data/credits.json';

export function MoodKeys({ size = 'lg', label = 'Choose a mood', onPick }) {
  const moodId = useStore((s) => s.moodId);
  const refs = useRef([]);
  const pick = (id) => {
    store.setMood(id);
    onPick?.(id);
  };
  const onKey = (e, i) => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + MOODS.length) % MOODS.length;
    pick(MOODS[n].id);
    refs.current[n]?.focus();
  };
  return (
    <div className={`keys keys--${size}`} role="radiogroup" aria-label={label}>
      {MOODS.map((m, i) => {
        const on = m.id === moodId;
        return (
          <button
            key={m.id}
            ref={(n) => (refs.current[i] = n)}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            className="key"
            onClick={() => pick(m.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className="key-chip" aria-hidden="true">
              {m.ramp.slice(0, 6).map((c, k) => (
                <span key={k} style={{ background: c }} />
              ))}
            </span>
            <span className="key-name">{m.shortName || m.name}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Fader({ attr, value, onChange, compare, id }) {
  const pct = Math.round(value * 100);
  return (
    <div className="fader">
      <div className="fader-head">
        <label htmlFor={id} className="fader-label">
          {attr.label}
        </label>
        <output htmlFor={id} className="fader-value">
          {pct}
        </output>
      </div>
      <div className="fader-track" style={{ '--v': value, '--c': compare ?? -1 }}>
        <input
          id={id}
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          aria-valuetext={`${pct} of 100, ${value < 0.35 ? attr.low : value > 0.65 ? attr.high : 'in between'}`}
        />
        {compare != null && <span className="fader-compare" aria-hidden="true" />}
      </div>
      <div className="fader-ends" aria-hidden="true">
        <span>{attr.low}</span>
        <span>{attr.high}</span>
      </div>
    </div>
  );
}

export function Nav({ variant = 'over' }) {
  return (
    <header className={`nav nav--${variant}`}>
      <div className="wrap nav-row">
        <Link to="/" className="brand" aria-label="LOCUS home">
          <Mark size={30} />
          <span className="brand-word">LOCUS</span>
        </Link>
        <nav aria-label="Main" className="nav-links">
          <NavLink to="/explore" end className="nav-link">
            Map
          </NavLink>
          <NavLink to="/explore/trails" className="nav-link">
            Trails
          </NavLink>
          <NavLink to="/explore/boards" className="nav-link">
            Moodboards
          </NavLink>
        </nav>
        <Link to="/explore" className="btn btn--ink btn--sm nav-cta">
          Open the map
        </Link>
      </div>
    </header>
  );
}

export function Footer() {
  const list = Object.values(credits);
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Mark size={40} />
          <p className="footer-word">LOCUS</p>
        </div>
        <nav aria-label="Footer" className="footer-nav">
          <Link to="/explore">Map</Link>
          <Link to="/explore/trails">Trails</Link>
          <Link to="/explore/boards">Moodboards</Link>
          <a href="#field-notes">Field notes</a>
        </nav>
        <p className="footer-note">
          LOCUS is a concept and portfolio project. Neighbourhoods are real; every venue, reading and score is invented to show how mood-first discovery could work.
        </p>
      </div>
      <p className="wrap footer-credits">
        Photographs from Wikimedia Commons:{' '}
        {list.map((c, i) => (
          <span key={c.source}>
            <a href={c.source} target="_blank" rel="noreferrer">
              {c.author}
            </a>{' '}
            ({c.license}){i < list.length - 1 ? ', ' : '.'}
          </span>
        ))}
      </p>
    </footer>
  );
}
