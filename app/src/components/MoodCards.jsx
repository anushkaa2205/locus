import { useRef } from 'react';
import { MOODS } from '../data/moods.js';
import { Check } from './Icons.jsx';
import { moodPhoto } from '../data/places.js';
import { useCity } from '../state.js';

// Photo-led mood cards. Single choice (radiogroup) by default; `multi` for onboarding.
export default function MoodCards({ value, onChange, multi = false, label = 'Choose a mood', size = 'lg' }) {
  const refs = useRef([]);
  const city = useCity(); // each city pictures the moods with its own places
  const isOn = (id) => (multi ? value.includes(id) : value === id);
  const pick = (id) => {
    if (!multi) return onChange(id);
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  };
  const onKey = (e, i) => {
    if (multi) return;
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + MOODS.length) % MOODS.length;
    pick(MOODS[n].id);
    refs.current[n]?.focus();
  };
  const anyOn = MOODS.some((m) => isOn(m.id));
  return (
    <div className={`mcards mcards--${size}`} role={multi ? 'group' : 'radiogroup'} aria-label={label}>
      {MOODS.map((m, i) => {
        const on = isOn(m.id);
        return (
          <button
            key={m.id}
            ref={(n) => (refs.current[i] = n)}
            type="button"
            role={multi ? 'checkbox' : 'radio'}
            aria-checked={on}
            tabIndex={multi || on || (!anyOn && i === 0) ? 0 : -1}
            className={`mcard ${on ? 'is-on' : ''}`}
            onClick={() => pick(m.id)}
            onKeyDown={(e) => onKey(e, i)}
            style={{ '--c0': m.ramp[0], '--c1': m.ramp[1], '--c2': m.ramp[2], '--c3': m.ramp[3], '--c4': m.ramp[4], '--c6': m.ramp[6] }}
          >
            <img className="mcard-img" src={`/photos/sm/${moodPhoto(m, city?.id)}.jpg`} alt="" loading="lazy" decoding="async" />
            <span className="mcard-tint" aria-hidden="true" />
            <span className="mcard-lines" aria-hidden="true" />
            <span className="mcard-body">
              <span className="mcard-name">{m.name}</span>
              <span className="mcard-tag">{m.tagline}</span>
              <span className="mcard-short"><span>{m.short}</span></span>
            </span>
            <span className="mcard-check" aria-hidden="true">
              <Check width={16} height={16} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
