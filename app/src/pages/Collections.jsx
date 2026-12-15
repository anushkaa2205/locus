import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Page, PageHead, Avatar, useNeedLogin } from '../components/Shell.jsx';
import { PlacePlate } from '../components/Visuals.jsx';
import { MoodChip, PlaceTile, Empty } from '../components/PlaceBits.jsx';
import StreetMap from '../components/StreetMap.jsx';
import { Plus, Lock, Globe, Edit, Trash, Close, Share } from '../components/Icons.jsx';
import { MOODS, moodById, moodName } from '../data/moods.js';
import { placeById, PLACES } from '../data/places.js';
import { matchScore, whyItFits } from '../lib/match.js';
import { store, useMe, useStore } from '../state.js';
import { toast } from '../lib/toast.js';

export function CollectionCard({ c, owner }) {
  const m = moodById[c.mood] || MOODS[0];
  const ps = [c.cover, ...c.places.filter((p) => p !== c.cover)].map((id) => placeById[id]).filter(Boolean);
  return (
    <article className="ccard" style={{ '--b1': m.ramp[1], '--b2': m.ramp[5], '--b3': m.ramp[3], '--bink': m.ink }}>
      <Link to={`/collections/${c.id}`} className="ccard-link">
        <span className={`ccard-collage ccard-collage--${Math.min(ps.length, 3)}`}>
          {ps.slice(0, 3).map((p) => (
            <span key={p.id} className="ccard-ph">
              <PlacePlate place={p} sizes="(max-width: 700px) 92vw, 28vw" ramp={m.ramp} />
            </span>
          ))}
          {ps.length === 0 && <span className="ccard-ph ccard-ph--empty">Empty collection</span>}
        </span>
        <span className="ccard-body">
          <span className="ccard-top">
            <MoodChip id={c.mood} small />
            <span className="ccard-vis">{c.public ? <><Globe width={14} height={14} /> Public</> : <><Lock width={14} height={14} /> Private</>}</span>
          </span>
          <span className="ccard-name">{c.name}</span>
          {c.description && <span className="ccard-desc">{c.description}</span>}
          <span className="ccard-meta">
            {c.places.length} place{c.places.length === 1 ? '' : 's'}
            {owner && ` · by ${owner.name}`}
          </span>
        </span>
      </Link>
    </article>
  );
}

export function NewCollection({ onCreated, compact }) {
  const [name, setName] = useState('');
  const [mood, setMood] = useState(MOODS[0].id);
  const [pub, setPub] = useState(false);
  return (
    <form
      className={`newcol ${compact ? 'newcol--compact' : ''}`}
      onSubmit={(e) => {
        e.preventDefault();
        const id = store.createCollection({ name, mood, public: pub });
        if (id) {
          toast(`Created “${name.trim()}”`);
          setName('');
          onCreated?.(id);
        }
      }}
    >
      <label className="field">
        <span className="label">Name</span>
        <input className="inp" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cafés for Rainy Days" maxLength={60} required />
      </label>
      <label className="field">
        <span className="label">Feels like</span>
        <select className="sel" value={mood} onChange={(e) => setMood(e.target.value)}>
          {MOODS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <label className="switch">
        <input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} />
        <span className="switch-track" aria-hidden="true" />
        <span className="switch-label">{pub ? 'Public' : 'Private'}</span>
      </label>
      <button type="submit" className="btn btn--ink btn--sm" disabled={!name.trim()}>
        <Plus width={18} height={18} /> Create
      </button>
    </form>
  );
}

export default function Collections() {
  const cols = useStore((s) => s.collections);
  const users = useStore((s) => s.users);
  const me = useMe();
  const need = useNeedLogin();
  const nav = useNavigate();
  const [mood, setMood] = useState('');
  const [creating, setCreating] = useState(false);
  const pub = cols.filter((c) => c.public && c.places.length > 0 && (!mood || c.mood === mood)).sort((a, b) => b.updatedAt - a.updatedAt);
  const mine = me ? cols.filter((c) => c.owner === me.id) : [];
  const byId = Object.fromEntries(users.map((u) => [u.id, u]));
  return (
    <Page title="Collections" className="cols">
      <PageHead kicker="Moodboards & collections" title={<>Places, gathered <em className="serif-em">by feeling.</em></>} sub="Members collect places into boards around a mood: rainy-day cafés, Sunday rituals, somewhere to think. Browse theirs, or start your own.">
        <button
          type="button"
          className="btn btn--ink"
          onClick={() => {
            if (need('create collections')) return;
            setCreating((c) => !c);
          }}
          aria-expanded={creating}
        >
          <Plus width={18} height={18} /> New collection
        </button>
      </PageHead>
      <div className="wrap">
        {creating && (
          <div className="card newcol-card">
            <NewCollection onCreated={(id) => nav(`/collections/${id}`)} />
          </div>
        )}
        {mine.length > 0 && (
          <section className="cols-sec">
            <div className="row-head">
              <h2 className="h3">Yours</h2>
              <Link to="/me/collections" className="link-btn">
                Manage
              </Link>
            </div>
            <div className="ccards">
              {mine.slice(0, 3).map((c) => (
                <CollectionCard key={c.id} c={c} />
              ))}
            </div>
          </section>
        )}
        <section className="cols-sec">
          <div className="row-head">
            <h2 className="h3">Shared by the community</h2>
            <div className="chip-row" role="group" aria-label="Filter by mood">
              <button type="button" className={`chip-btn ${!mood ? 'is-on' : ''}`} aria-pressed={!mood} onClick={() => setMood('')}>
                All
              </button>
              {MOODS.map((m) => (
                <button key={m.id} type="button" className={`chip-btn ${mood === m.id ? 'is-on' : ''}`} aria-pressed={mood === m.id} onClick={() => setMood(m.id)}>
                  {moodName(m.id)}
                </button>
              ))}
            </div>
          </div>
          {pub.length === 0 ? (
            <Empty title="No public collections for this mood yet." />
          ) : (
            <div className="ccards">
              {pub.map((c) => (
                <CollectionCard key={c.id} c={c} owner={byId[c.owner]} />
              ))}
            </div>
          )}
        </section>
      </div>
    </Page>
  );
}

export function CollectionDetail() {
  const { id } = useParams();
  const c = useStore((s) => s.collections.find((x) => x.id === id));
  const owner = useStore((s) => s.users.find((u) => u.id === c?.owner));
  const me = useMe();
  const nav = useNavigate();
  const need = useNeedLogin();
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState('grid');
  const mine = me && c && c.owner === me.id;
  const places = useMemo(() => (c ? c.places.map((pid) => placeById[pid]).filter((p) => p && !p.archived) : []), [c]);

  if (!c || (!c.public && !mine && me?.role !== 'admin'))
    return (
      <Page title="Collection not found">
        <div className="wrap empty-state empty-state--page">
          <h1 className="h2">This collection is private or no longer exists.</h1>
          <Link to="/collections" className="btn btn--ink">
            Browse collections
          </Link>
        </div>
      </Page>
    );
  const m = moodById[c.mood] || MOODS[0];
  const cover = placeById[c.cover];

  return (
    <Page title={c.name} className="cold">
      <section className="cold-hero" style={{ '--c0': m.ramp[0], '--c1': m.ramp[1], '--c2': m.ramp[2] }}>
        {cover?.photo && <img className="cold-cover" src={cover.photo} alt="" />}
        <div className="cold-shade" aria-hidden="true" />
        <div className="wrap cold-inner">
          <p className="kicker kicker--light">
            <MoodChip id={c.mood} /> {c.public ? 'Public collection' : 'Private collection'}
          </p>
          <h1 className="display cold-h">{c.name}</h1>
          {c.description && <p className="cold-desc serif-em">{c.description}</p>}
          <p className="cold-by">
            {owner && (
              <Link to={`/u/${owner.handle}`} className="cold-owner">
                <Avatar user={owner} size={30} /> {owner.name}
              </Link>
            )}
            <span>
              {places.length} place{places.length === 1 ? '' : 's'} · updated {new Date(c.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            </span>
          </p>
        </div>
      </section>
      <div className="wrap cold-body">
        <div className="row-head">
          <div className="viewswitch viewswitch--inline" role="radiogroup" aria-label="View">
            {[
              ['grid', 'Grid'],
              ['map', 'Map'],
            ].map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={view === v} className="viewswitch-opt" onClick={() => setView(v)}>
                {l}
              </button>
            ))}
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn--line btn--sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  toast(c.public ? 'Link copied' : 'Link copied. This collection is private, so only you can open it.');
                } catch {
                  toast('Could not copy the link', { tone: 'warn' });
                }
              }}
            >
              <Share width={18} height={18} /> Share
            </button>
            {mine ? (
              <>
                <button type="button" className="btn btn--line btn--sm" aria-expanded={editing} onClick={() => setEditing((e) => !e)}>
                  <Edit width={18} height={18} /> Edit
                </button>
                <button
                  type="button"
                  className="btn btn--line btn--sm"
                  onClick={() => {
                    if (!window.confirm(`Delete “${c.name}”? The places stay on LOCUS; only this collection goes.`)) return;
                    store.deleteCollection(c.id);
                    toast('Collection deleted');
                    nav('/me/collections');
                  }}
                >
                  <Trash width={18} height={18} /> Delete
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn--ink btn--sm"
                onClick={() => {
                  if (need('copy collections')) return;
                  const nid = store.copyCollection(c.id);
                  toast('Copied to your collections');
                  nav(`/collections/${nid}`);
                }}
              >
                <Plus width={18} height={18} /> Copy to mine
              </button>
            )}
          </div>
        </div>
        {editing && mine && <EditCollection c={c} onDone={() => setEditing(false)} />}
        {places.length === 0 ? (
          <Empty title="Nothing in here yet." action={<Link to="/discover" className="btn btn--ink btn--sm">Find places</Link>}>
            Open a place and use “Add to collection”.
          </Empty>
        ) : view === 'map' ? (
          <div className="card cold-map">
            <StreetMap items={places.map((p, i) => ({ place: p, label: i + 1 }))} onSelect={(pid) => nav(`/places/${pid}`)} fitKey={c.id + places.length} ariaLabel={`Map of ${c.name}`} />
          </div>
        ) : (
          <div className="tiles">
            {places.map((p) => (
              <div key={p.id} className="tile-wrap">
                <PlaceTile place={p} match={matchScore(p, m.target, m)} why={whyItFits(p, m.target, m)} />
                {mine && (
                  <button type="button" className="tile-remove" onClick={() => store.toggleInCollection(c.id, p.id)} aria-label={`Remove ${p.name} from ${c.name}`}>
                    <Close width={16} height={16} /> Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {mine && <AddPlaces c={c} />}
      </div>
    </Page>
  );
}

function EditCollection({ c, onDone }) {
  const [name, setName] = useState(c.name);
  const [description, setDescription] = useState(c.description);
  const [mood, setMood] = useState(c.mood);
  const [pub, setPub] = useState(c.public);
  const [cover, setCover] = useState(c.cover || '');
  return (
    <form
      className="card editcol"
      onSubmit={(e) => {
        e.preventDefault();
        store.updateCollection(c.id, { name, description, mood, public: pub, cover: cover || null });
        toast('Collection saved');
        onDone();
      }}
    >
      <label className="field">
        <span className="label">Name</span>
        <input className="inp" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
      </label>
      <label className="field">
        <span className="label">Description</span>
        <textarea className="inp" rows="2" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={280} />
      </label>
      <div className="xform-two">
        <label className="field">
          <span className="label">Feels like</span>
          <select className="sel" value={mood} onChange={(e) => setMood(e.target.value)}>
            {MOODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label">Cover image</span>
          <select className="sel" value={cover} onChange={(e) => setCover(e.target.value)}>
            <option value="">First place</option>
            {c.places.map((pid) => placeById[pid] && (
              <option key={pid} value={pid}>
                {placeById[pid].name}
                {placeById[pid].photo ? '' : ' (no photo: contour plate)'}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="switch">
        <input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} />
        <span className="switch-track" aria-hidden="true" />
        <span className="switch-label">{pub ? 'Public: anyone can find it in Collections' : 'Private: only you can see it'}</span>
      </label>
      <div className="row-actions">
        <button type="submit" className="btn btn--ink btn--sm">
          Save changes
        </button>
        <button type="button" className="link-btn" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function AddPlaces({ c }) {
  const [q, setQ] = useState('');
  const m = moodById[c.mood];
  const opts = PLACES.filter((p) => !p.archived && !c.places.includes(p.id) && (!q || `${p.name} ${p.district} ${p.kind}`.toLowerCase().includes(q.toLowerCase())))
    .map((p) => ({ p, s: matchScore(p, m.target, m) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 6);
  return (
    <section className="addplaces card">
      <h2 className="h3">Add places</h2>
      <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places" aria-label="Search places to add" />
      <p className="hint">{q ? 'Matches' : `Suggestions that feel like ${m.name.toLowerCase()}`}</p>
      <ul className="mini-list">
        {opts.map(({ p, s }) => (
          <li key={p.id} className="mini mini--row">
            <span className="mini-thumb">{p.photoSm ? <img src={p.photoSm} alt="" /> : <span className="plate-swatch" />}</span>
            <span>
              <strong>{p.name}</strong>
              <small>
                {p.kind} · {p.district} · {Math.round(s * 100)}% {m.name}
              </small>
            </span>
            <button type="button" className="btn btn--line btn--sm" onClick={() => store.toggleInCollection(c.id, p.id)}>
              <Plus width={16} height={16} /> Add
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
