import { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Page } from '../components/Shell.jsx';
import { PlaceTile, Empty, MoodChip } from '../components/PlaceBits.jsx';
import { ExperienceCard, ExperienceForm } from '../components/Experience.jsx';
import MoodCards from '../components/MoodCards.jsx';
import { CollectionCard, NewCollection } from './Collections.jsx';
import { TrailCard } from './Trails.jsx';
import { Plus } from '../components/Icons.jsx';
import { moodById } from '../data/moods.js';
import { placeById, DISTRICTS } from '../data/places.js';
import { matchScore } from '../lib/match.js';
import { store, useMe, useMood, useMyData, useStore, allTrails } from '../state.js';
import { toast } from '../lib/toast.js';

const TABS = [
  ['/me/saved', 'Saved places'],
  ['/me/collections', 'Collections'],
  ['/me/trails', 'Trails'],
  ['/me/contributions', 'Contributions'],
  ['/me/settings', 'Settings'],
];

function Workspace({ title, children, action }) {
  const me = useMe();
  return (
    <Page title={title} className="ws">
      <div className="wrap ws-grid">
        <nav className="ws-nav" aria-label="Your workspace">
          <p className="label">Your LOCUS</p>
          {TABS.map(([to, l]) => (
            <NavLink key={to} to={to} className="ws-link">
              {l}
            </NavLink>
          ))}
          <Link to={`/u/${me.handle}`} className="ws-link ws-link--sub">
            View public profile →
          </Link>
        </nav>
        <div className="ws-main">
          <div className="row-head ws-head">
            <h1 className="display ws-h">{title}</h1>
            {action}
          </div>
          {children}
        </div>
      </div>
    </Page>
  );
}

export function MySaved() {
  const data = useMyData();
  const { mood, target } = useMood();
  const [sort, setSort] = useState('recent');
  const places = useMemo(() => {
    const list = data.saved.map((id) => placeById[id]).filter((p) => p && !p.archived);
    if (sort === 'match') return [...list].sort((a, b) => matchScore(b, target, mood) - matchScore(a, target, mood));
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [data.saved, sort, target, mood]);
  const visited = data.visited.map((id) => placeById[id]).filter(Boolean);
  return (
    <Workspace
      title="Saved places"
      action={
        <label className="field field--inline">
          <span className="label">Sort</span>
          <select className="sel" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="recent">Recently saved</option>
            <option value="match">Best for {mood.name}</option>
            <option value="name">Name</option>
          </select>
        </label>
      }
    >
      {places.length === 0 ? (
        <Empty title="Nothing saved yet." action={<Link to="/discover" className="btn btn--ink btn--sm">Discover places</Link>}>
          Tap the bookmark on any place to keep it here.
        </Empty>
      ) : (
        <div className="tiles">
          {places.map((p) => (
            <PlaceTile key={p.id} place={p} match={matchScore(p, target, mood)} />
          ))}
        </div>
      )}
      <h2 className="h3 ws-sub">
        Visited <span className="count">{visited.length}</span>
      </h2>
      {visited.length ? (
        <div className="chip-row">
          {visited.map((p) => (
            <Link key={p.id} to={`/places/${p.id}`} className="tagpill">
              {p.name}
            </Link>
          ))}
        </div>
      ) : (
        <p className="hint">Mark places with “Been here” to build your visited map.</p>
      )}
    </Workspace>
  );
}

export function MyCollections() {
  const me = useMe();
  const cols = useStore((s) => s.collections).filter((c) => c.owner === me.id);
  const nav = useNavigate();
  const [open, setOpen] = useState(cols.length === 0);
  return (
    <Workspace
      title="My collections"
      action={
        <button type="button" className="btn btn--ink btn--sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <Plus width={18} height={18} /> New collection
        </button>
      }
    >
      {open && (
        <div className="card newcol-card">
          <NewCollection onCreated={(id) => nav(`/collections/${id}`)} />
        </div>
      )}
      {cols.length === 0 ? (
        <Empty title="No collections yet.">Gather places around a feeling: Sunday rituals, rainy-day cafés, somewhere to think.</Empty>
      ) : (
        <div className="ccards">
          {cols.map((c) => (
            <div key={c.id} className="ccard-wrap">
              <CollectionCard c={c} />
              <label className="switch switch--sm">
                <input type="checkbox" checked={c.public} onChange={(e) => store.updateCollection(c.id, { public: e.target.checked })} />
                <span className="switch-track" aria-hidden="true" />
                <span className="switch-label">{c.public ? 'Public' : 'Private'}</span>
              </label>
            </div>
          ))}
        </div>
      )}
    </Workspace>
  );
}

export function MyTrails() {
  const me = useMe();
  const data = useMyData();
  const st = useStore((s) => s);
  const all = useMemo(() => allTrails(st), [st]);
  const made = all.filter((t) => t.owner === me.id);
  const saved = data.savedTrails.map((id) => all.find((t) => t.id === id)).filter(Boolean);
  return (
    <Workspace
      title="My trails"
      action={
        <Link to="/trails/new" className="btn btn--ink btn--sm">
          <Plus width={18} height={18} /> Create a trail
        </Link>
      }
    >
      <h2 className="h3">Created</h2>
      {made.length ? (
        <div className="tcards">
          {made.map((t) => (
            <TrailCard key={t.id} t={t} />
          ))}
        </div>
      ) : (
        <Empty title="You haven't made a trail yet." action={<Link to="/trails/new" className="btn btn--line btn--sm">Make one</Link>} />
      )}
      <h2 className="h3 ws-sub">Saved</h2>
      {saved.length ? (
        <div className="tcards">
          {saved.map((t) => (
            <TrailCard key={t.id} t={t} />
          ))}
        </div>
      ) : (
        <Empty title="No saved trails." action={<Link to="/trails" className="btn btn--line btn--sm">Browse trails</Link>} />
      )}
    </Workspace>
  );
}

export function MyContributions() {
  const me = useMe();
  const exps = useStore((s) => s.experiences).filter((e) => e.userId === me.id);
  const [editing, setEditing] = useState(null);
  const [writing, setWriting] = useState(false);
  const counts = { published: 0, pending: 0, hidden: 0 };
  exps.forEach((e) => counts[e.status]++);
  return (
    <Workspace
      title="My contributions"
      action={
        <button type="button" className="btn btn--ink btn--sm" onClick={() => setWriting((w) => !w)} aria-expanded={writing}>
          <Plus width={18} height={18} /> Share an experience
        </button>
      }
    >
      <p className="ws-counts">
        <span>
          <strong>{counts.published}</strong> published
        </span>
        <span>
          <strong>{counts.pending}</strong> awaiting moderation
        </span>
        {counts.hidden > 0 && (
          <span>
            <strong>{counts.hidden}</strong> hidden by moderators
          </span>
        )}
      </p>
      {(writing || editing) && (
        <div className="card">
          <ExperienceForm
            initial={editing}
            onDone={() => {
              setWriting(false);
              setEditing(null);
            }}
          />
        </div>
      )}
      {exps.length === 0 ? (
        <Empty title="No contributions yet.">After you visit a place, tell people how it felt. Updates to an old observation are welcome too.</Empty>
      ) : (
        <div className="exp-list">
          {exps.map((e) => (
            <ExperienceCard key={e.id} e={e} onEdit={setEditing} />
          ))}
        </div>
      )}
    </Workspace>
  );
}

export function Settings() {
  const me = useMe();
  const nav = useNavigate();
  const [p, setP] = useState({ name: me.name, handle: me.handle, email: me.email, bio: me.bio || '' });
  const [favs, setFavs] = useState(me.favMoods);
  const [home, setHome] = useState(me.home || '');
  const [budget, setBudget] = useState(me.budget ?? 2);
  const [err, setErr] = useState('');
  const [pw, setPw] = useState({ cur: '', next: '' });
  const [pwMsg, setPwMsg] = useState('');
  return (
    <Workspace title="Account settings">
      <form
        className="card settings-sec"
        onSubmit={(e) => {
          e.preventDefault();
          setErr('');
          const r = store.updateProfile({ ...p, favMoods: favs, home: home || null, budget });
          if (r.error) return setErr(r.error);
          toast('Profile saved');
        }}
      >
        <h2 className="h3">Profile</h2>
        <div className="xform-two">
          <label className="field">
            <span className="label">Name</span>
            <input className="inp" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} maxLength={60} />
          </label>
          <label className="field">
            <span className="label">Handle</span>
            <input className="inp" value={p.handle} onChange={(e) => setP({ ...p, handle: e.target.value })} maxLength={20} />
          </label>
        </div>
        <label className="field">
          <span className="label">Email</span>
          <input className="inp" type="email" value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} />
        </label>
        <label className="field">
          <span className="label">Bio</span>
          <textarea className="inp" rows="2" value={p.bio} onChange={(e) => setP({ ...p, bio: e.target.value })} maxLength={160} />
        </label>
        <fieldset className="field">
          <legend className="label">Favourite moods</legend>
          <MoodCards value={favs} onChange={setFavs} multi size="sm" label="Favourite moods" />
        </fieldset>
        <div className="xform-two">
          <label className="field">
            <span className="label">Home neighbourhood</span>
            <select className="sel" value={home} onChange={(e) => setHome(e.target.value)}>
              <option value="">Not set</option>
              {Object.entries(DISTRICTS).map(([k, d]) => (
                <option key={k} value={k}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="label">Usual budget</span>
            <select className="sel" value={budget} onChange={(e) => setBudget(+e.target.value)}>
              <option value={0}>Free</option>
              <option value={1}>₹ · under ₹300</option>
              <option value={2}>₹₹ · ₹300–800</option>
              <option value={3}>₹₹₹ · ₹800–2,000</option>
            </select>
          </label>
        </div>
        {err && (
          <p className="form-err" role="alert">
            {err}
          </p>
        )}
        <button type="submit" className="btn btn--ink btn--sm">
          Save profile
        </button>
      </form>

      <form
        className="card settings-sec"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await store.changePassword(pw.cur, pw.next);
          setPwMsg(r.error || 'Password changed.');
          if (!r.error) setPw({ cur: '', next: '' });
        }}
      >
        <h2 className="h3">Password</h2>
        <div className="xform-two">
          <label className="field">
            <span className="label">Current password</span>
            <input className="inp" type="password" autoComplete="current-password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} />
          </label>
          <label className="field">
            <span className="label">New password</span>
            <input className="inp" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          </label>
        </div>
        {pwMsg && (
          <p className={pwMsg === 'Password changed.' ? 'form-ok' : 'form-err'} role="status">
            {pwMsg}
          </p>
        )}
        <button type="submit" className="btn btn--line btn--sm" disabled={!pw.cur || !pw.next}>
          Change password
        </button>
      </form>

      <section className="card settings-sec">
        <h2 className="h3">Your data</h2>
        <p className="hint">Everything LOCUS knows about you lives in this browser.</p>
        <div className="row-actions">
          <button
            type="button"
            className="btn btn--line btn--sm"
            onClick={() => {
              store.clearHistory();
              toast('Discovery history cleared');
            }}
          >
            Clear discovery history
          </button>
          <button
            type="button"
            className="btn btn--line btn--sm"
            onClick={() => {
              const s = store.get();
              const { passHash, seedPassword, ...safe } = me;
              const blob = new Blob([JSON.stringify({ profile: safe, data: s.userData[me.id], collections: s.collections.filter((c) => c.owner === me.id), trails: s.userTrails.filter((t) => t.owner === me.id), experiences: s.experiences.filter((x) => x.userId === me.id) }, null, 2)], { type: 'application/json' });
              const a = document.createElement('a');
              a.href = URL.createObjectURL(blob);
              a.download = `locus-${me.handle}.json`;
              a.click();
              URL.revokeObjectURL(a.href);
            }}
          >
            Download my data
          </button>
        </div>
      </section>

      <section className="card settings-sec settings-danger">
        <h2 className="h3">Delete account</h2>
        <p>Removes your profile, collections, trails and experiences from this browser. This cannot be undone.</p>
        <button
          type="button"
          className="btn btn--line btn--sm"
          onClick={() => {
            if (!window.confirm('Delete your LOCUS account and everything you made? This cannot be undone.')) return;
            store.deleteAccount();
            toast('Account deleted');
            nav('/');
          }}
        >
          Delete my account
        </button>
      </section>
    </Workspace>
  );
}

export { MoodChip, moodById };
