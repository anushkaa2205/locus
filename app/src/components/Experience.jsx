import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MOODS, band, moodName } from '../data/moods.js';
import { PLACES, placeById, SLOTS } from '../data/places.js';
import { CITIES } from '../data/cities/index.js';
import { store, useMe, useStore } from '../state.js';
import { toast } from '../lib/toast.js';
import { Avatar } from './Shell.jsx';
import { MoodChip } from './PlaceBits.jsx';
import { Fader } from './Controls.jsx';
import { Camera, Close, Edit, Flag, Trash } from './Icons.jsx';

export const timeAgo = (t) => {
  const d = (Date.now() - t) / 1000;
  if (d < 60) return 'just now';
  if (d < 3600) return `${Math.round(d / 60)} min ago`;
  if (d < 86400) return `${Math.round(d / 3600)} h ago`;
  if (d < 86400 * 2) return 'yesterday';
  if (d < 86400 * 30) return `${Math.round(d / 86400)} days ago`;
  return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const RECENT_DAYS = 14;
export const isRecent = (e) => Date.now() - e.visitedAt < RECENT_DAYS * 86400000;

// Downscale a photo before it is stored, so a few fit in browser storage.
function shrink(file, max = 900) {
  return new Promise((res, rej) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return rej(new Error('Use a JPEG, PNG or WebP photo.'));
    if (file.size > 12 * 1024 * 1024) return rej(new Error('That photo is over 12 MB.'));
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => rej(new Error('Could not read that image.'));
    img.src = url;
  });
}

export function ExperienceCard({ e, showPlace = true, onEdit }) {
  const user = useStore((s) => s.users.find((u) => u.id === e.userId));
  const me = useMe();
  const [flagging, setFlagging] = useState(false);
  const p = placeById[e.placeId];
  const slot = SLOTS.find((s) => s.key === e.slot);
  const mine = me && me.id === e.userId;
  return (
    <article className="exp">
      <header className="exp-head">
        <Avatar user={user} size={40} />
        <div className="exp-who">
          {user ? (
            <Link to={`/u/${user.handle}`} className="exp-name">
              {user.name}
            </Link>
          ) : (
            <span className="exp-name">Former member</span>
          )}
          <span className="exp-meta">
            {showPlace && p && (
              <>
                at <Link to={`/places/${p.id}`}>{p.name}</Link> ·{' '}
              </>
            )}
            visited {slot ? slot.label.toLowerCase() : ''}, {timeAgo(e.visitedAt)}
            {e.edited && ' · updated'}
          </span>
        </div>
        {e.status !== 'published' && <span className={`status status--${e.status}`}>{e.status === 'pending' ? 'Awaiting moderation' : 'Hidden'}</span>}
      </header>
      <p className="exp-text">{e.text}</p>
      {e.photos?.length > 0 && (
        <div className={`exp-photos exp-photos--${e.photos.length}`}>
          {e.photos.map((src, i) => (
            <img key={i} src={src} alt={`Photo by ${user?.name || 'a member'}${p ? ` at ${p.name}` : ''}`} loading="lazy" />
          ))}
        </div>
      )}
      <footer className="exp-foot">
        <span className="exp-moods">
          {e.moods.map((m) => (
            <MoodChip key={m} id={m} small />
          ))}
        </span>
        {e.reading && (
          <span className="exp-read">
            {e.reading.noise != null && <span>Noise · {band('noise', e.reading.noise)}</span>}
            {e.reading.crowd != null && <span>Crowd · {band('crowd', e.reading.crowd)}</span>}
          </span>
        )}
        <span className="exp-tools">
          {mine && onEdit && (
            <button type="button" className="icon-btn" aria-label="Edit this experience" onClick={() => onEdit(e)}>
              <Edit width={18} height={18} />
            </button>
          )}
          {mine && (
            <button
              type="button"
              className="icon-btn"
              aria-label="Delete this experience"
              onClick={() => {
                if (window.confirm('Delete this experience? This cannot be undone.')) {
                  store.deleteExperience(e.id);
                  toast('Experience deleted');
                }
              }}
            >
              <Trash width={18} height={18} />
            </button>
          )}
          {me && !mine && (
            <button type="button" className="icon-btn" aria-label="Report this experience" aria-expanded={flagging} onClick={() => setFlagging((f) => !f)}>
              <Flag width={18} height={18} />
            </button>
          )}
        </span>
      </footer>
      {flagging && (
        <form
          className="flag-form"
          onSubmit={(ev) => {
            ev.preventDefault();
            const fd = new FormData(ev.currentTarget);
            store.flagExperience(e.id, fd.get('reason'), fd.get('note'));
            setFlagging(false);
            toast('Thanks. A moderator will take a look.');
          }}
        >
          <label className="field">
            <span className="label">What's wrong?</span>
            <select name="reason" className="sel" defaultValue="Inaccurate">
              <option>Inaccurate</option>
              <option>Spam or advertising</option>
              <option>Offensive</option>
              <option>Personal information</option>
            </select>
          </label>
          <input name="note" className="inp" placeholder="Optional note" maxLength={200} />
          <button type="submit" className="btn btn--ink btn--sm">
            Report
          </button>
        </form>
      )}
    </article>
  );
}

export function ExperienceForm({ placeId: fixedPlace, initial, onDone }) {
  const [placeId, setPlaceId] = useState(initial?.placeId || fixedPlace || '');
  const [text, setText] = useState(initial?.text || '');
  const [moods, setMoods] = useState(initial?.moods || []);
  const [reading, setReading] = useState(initial?.reading || { noise: 0.3, crowd: 0.3 });
  const [slot, setSlot] = useState(initial?.slot || 'afternoon');
  const [date, setDate] = useState(() => new Date(initial?.visitedAt || Date.now()).toISOString().slice(0, 10));
  const [photos, setPhotos] = useState(initial?.photos || []);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const addPhotos = async (files) => {
    setErr('');
    for (const f of [...files].slice(0, 3 - photos.length)) {
      try {
        const d = await shrink(f);
        setPhotos((p) => [...p, d].slice(0, 3));
      } catch (x) {
        setErr(x.message);
      }
    }
  };

  const submit = (ev) => {
    ev.preventDefault();
    setBusy(true);
    const visitedAt = new Date(`${date}T12:00:00`).getTime();
    const r = store.submitExperience({ id: initial?.id, placeId, text, moods, reading, slot, visitedAt, photos });
    setBusy(false);
    if (r.error) return setErr(r.error);
    toast(r.status === 'pending' ? 'Sent for moderation. It will appear once a moderator approves it.' : initial ? 'Experience updated.' : 'Published. Thank you for adding to the map.');
    onDone?.(r);
  };

  return (
    <form className="xform" onSubmit={submit} noValidate>
      {!fixedPlace && (
        <label className="field">
          <span className="label">Place</span>
          <select className="sel" value={placeId} onChange={(e) => setPlaceId(e.target.value)} required>
            <option value="">Choose a place…</option>
            {CITIES.map((c) => (
              <optgroup key={c.id} label={c.name}>
                {PLACES.filter((p) => !p.archived && p.cityId === c.id).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.district}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
      <label className="field">
        <span className="label">How did it feel?</span>
        <textarea className="inp" rows="4" value={text} onChange={(e) => setText(e.target.value)} maxLength={600} placeholder="I came here after a terrible day. Sat near the window for an hour. Nobody bothered me." required />
        <span className="hint">{text.length}/600 · describe the atmosphere, not a star rating</span>
      </label>
      <fieldset className="field">
        <legend className="label">Which moods did it suit? (up to 3)</legend>
        <div className="chip-row">
          {MOODS.map((m) => {
            const on = moods.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                className={`chip-btn ${on ? 'is-on' : ''}`}
                aria-pressed={on}
                onClick={() => setMoods((x) => (on ? x.filter((y) => y !== m.id) : x.length < 3 ? [...x, m.id] : x))}
              >
                {moodName(m.id)}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="xform-two">
        <Fader id="xf-noise" attr={{ label: 'Noise when you went', low: 'Quiet', high: 'Loud' }} value={reading.noise} onChange={(v) => setReading((r) => ({ ...r, noise: v }))} />
        <Fader id="xf-crowd" attr={{ label: 'Crowd when you went', low: 'Sparse', high: 'Busy' }} value={reading.crowd} onChange={(v) => setReading((r) => ({ ...r, crowd: v }))} />
      </div>
      <div className="xform-two">
        <label className="field">
          <span className="label">Date of visit</span>
          <input type="date" className="inp" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="field">
          <span className="label">Time of day</span>
          <select className="sel" value={slot} onChange={(e) => setSlot(e.target.value)}>
            {SLOTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label} ({s.hours})
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="field">
        <span className="label">Photos (up to 3)</span>
        <div className="photo-row">
          {photos.map((src, i) => (
            <span key={i} className="photo-thumb">
              <img src={src} alt={`Upload ${i + 1}`} />
              <button type="button" className="photo-x" aria-label={`Remove photo ${i + 1}`} onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}>
                <Close width={14} height={14} />
              </button>
            </span>
          ))}
          {photos.length < 3 && (
            <label className="photo-add">
              <Camera width={22} height={22} />
              <span>Add</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => addPhotos(e.target.files)} className="sr-only" />
            </label>
          )}
        </div>
        <span className="hint">Photos are resized and stored in this browser only.</span>
      </div>
      {err && (
        <p className="form-err" role="alert">
          {err}
        </p>
      )}
      <div className="row-actions">
        <button type="submit" className="btn btn--ink" disabled={busy}>
          {initial ? 'Update experience' : 'Share experience'}
        </button>
        {onDone && (
          <button type="button" className="link-btn" onClick={() => onDone(null)}>
            Cancel
          </button>
        )}
      </div>
      <p className="hint">First contributions and anything with links are checked by a moderator before they appear.</p>
    </form>
  );
}
