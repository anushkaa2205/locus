import { useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { usePageTitle, AppHeader, Avatar } from '../components/Shell.jsx';
import { ExperienceCard } from '../components/Experience.jsx';
import { Fader } from '../components/Controls.jsx';
import { ATTRS, ACTIVITIES, MOODS, moodName } from '../data/moods.js';
import { PLACES, placeById, RHYTHMS, priceSigns } from '../data/places.js';
import { suitableMoods, isGem } from '../lib/match.js';
import { store, useMe, useStore } from '../state.js';
import { toast } from '../lib/toast.js';
import { Plus, Edit, Close } from '../components/Icons.jsx';
import { DistrictOptions } from '../components/CityPicker.jsx';
import { cityById } from '../data/cities/index.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const NAV = [
  ['/admin', 'Dashboard', true],
  ['/admin/places', 'Places'],
  ['/admin/moderation', 'Moderation'],
  ['/admin/users', 'Users'],
  ['/admin/reports', 'Reports'],
];

function AdminShell({ title, children, actions }) {
  usePageTitle(`${title} · Admin`);
  const pending = useStore((s) => s.experiences.filter((e) => e.status === 'pending').length + s.flags.filter((f) => f.status === 'open').length);
  return (
    <div className="adm">
      <a className="skip" href="#adm-main">
        Skip to content
      </a>
      <AppHeader />
      <div className="adm-grid">
        <nav className="adm-nav" aria-label="Admin">
          <p className="label">Admin</p>
          {NAV.map(([to, l, end]) => (
            <NavLink key={to} to={to} end={end} className="adm-link">
              {l}
              {l === 'Moderation' && pending > 0 && <span className="badge">{pending}</span>}
            </NavLink>
          ))}
          <p className="hint adm-note">Sample data. Changes are saved in this browser only.</p>
        </nav>
        <main id="adm-main" className="adm-main">
          <div className="adm-head">
            <h1 className="adm-h">{title}</h1>
            {actions}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

/* ───────── shared data ───────── */
const DAYMS = 86400000;
function useSeries(type, days = 30) {
  const metrics = useStore((s) => s.metrics);
  return useMemo(() => {
    const out = [];
    for (let d = days - 1; d >= 0; d--) {
      const t = Date.now() - d * DAYMS;
      const k = new Date(t).toISOString().slice(0, 10);
      out.push({ k, t, v: metrics[k]?.[type] || 0 });
    }
    return out;
  }, [metrics, type, days]);
}
const sum = (s) => s.reduce((a, b) => a + b.v, 0);

function Stat({ label, value, sub, to }) {
  const body = (
    <>
      <span className="stat-l">{label}</span>
      <span className="stat-v">{value}</span>
      {sub && <span className="stat-s">{sub}</span>}
    </>
  );
  return to ? (
    <Link to={to} className="stat stat--link">
      {body}
    </Link>
  ) : (
    <div className="stat">{body}</div>
  );
}

// One series, one hue, daily bars; hover/focus a bar for the exact value. Table alternative below.
function BarSeries({ title, series, unit = '' }) {
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);
  const max = Math.max(1, ...series.map((d) => d.v));
  const W = 600;
  const H = 140;
  const bw = W / series.length;
  const fmt = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const h = hover != null ? series[hover] : null;
  return (
    <figure className="chart">
      <figcaption className="chart-head">
        <span className="chart-title">{title}</span>
        <span className="chart-total">
          {sum(series).toLocaleString()} {unit} · 30 days
        </span>
        <button type="button" className="link-btn chart-toggle" onClick={() => setTable((t) => !t)} aria-pressed={table}>
          {table ? 'Chart' : 'Table'}
        </button>
      </figcaption>
      {table ? (
        <div className="chart-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">{unit || 'Count'}</th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((d) => (
                <tr key={d.k}>
                  <td>{fmt(d.t)}</td>
                  <td>{d.v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart-plot" onPointerLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H + 18}`} preserveAspectRatio="none" role="img" aria-label={`${title}: ${sum(series)} over 30 days, peak ${max} in a day`}>
            {[0.5, 1].map((g) => (
              <line key={g} x1="0" x2={W} y1={H - g * H} y2={H - g * H} className="chart-grid" />
            ))}
            <line x1="0" x2={W} y1={H} y2={H} className="chart-axis" />
            {series.map((d, i) => {
              const bh = Math.max(d.v ? 2 : 0, (d.v / max) * (H - 6));
              return (
                <g key={d.k} onPointerEnter={() => setHover(i)}>
                  <rect x={i * bw} y="0" width={bw} height={H} fill="transparent" />
                  <rect x={i * bw + 1} y={H - bh} width={Math.max(1, bw - 2)} height={bh} rx="3" className={`chart-bar ${hover === i ? 'is-hover' : ''}`} />
                </g>
              );
            })}
          </svg>
          <div className="chart-x">
            <span>{fmt(series[0].t)}</span>
            <span>Today</span>
          </div>
          {h && (
            <div className="chart-tip" style={{ left: `${((hover + 0.5) / series.length) * 100}%` }} role="status">
              <strong>{h.v}</strong> {unit} · {fmt(h.t)}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}

/* ───────── Dashboard ───────── */
export function AdminDashboard() {
  const s = useStore((x) => x);
  const disc = useSeries('discover');
  const views = useSeries('view_place');
  const saves = useSeries('save');
  const pending = s.experiences.filter((e) => e.status === 'pending');
  const flags = s.flags.filter((f) => f.status === 'open');
  const live = PLACES.filter((p) => !p.archived);
  const week = (ser) => sum(ser.slice(-7));
  return (
    <AdminShell title="Dashboard">
      <div className="stats">
        <Stat label="Live places" value={live.length} sub={`${PLACES.length - live.length} archived · ${plural(live.filter(isGem).length, 'hidden gem')}`} to="/admin/places" />
        <Stat label="Members" value={s.users.length} sub={plural(s.users.filter((u) => u.role === 'admin').length, 'admin')} to="/admin/users" />
        <Stat label="Needs moderation" value={pending.length + flags.length} sub={`${pending.length} pending · ${plural(flags.length, 'report')}`} to="/admin/moderation" />
        <Stat label="Discoveries, 7 days" value={week(disc)} sub={`${week(views)} place views · ${week(saves)} saves`} to="/admin/reports" />
      </div>
      <div className="adm-two">
        <BarSeries title="Mood discoveries per day" series={disc} unit="discoveries" />
        <BarSeries title="Place profile views per day" series={views} unit="views" />
      </div>
      <section className="adm-card">
        <div className="row-head">
          <h2 className="adm-h2">Moderation queue</h2>
          <Link to="/admin/moderation" className="link-btn">
            Open queue
          </Link>
        </div>
        {pending.length === 0 && flags.length === 0 ? (
          <p className="hint">Nothing waiting.</p>
        ) : (
          <ul className="adm-list">
            {pending.slice(0, 4).map((e) => (
              <li key={e.id}>
                <span className="status status--pending">Pending</span> {s.users.find((u) => u.id === e.userId)?.name || 'Unknown'} on <strong>{placeById[e.placeId]?.name}</strong>: “{e.text.slice(0, 80)}
                {e.text.length > 80 ? '…' : ''}”
              </li>
            ))}
            {flags.slice(0, 3).map((f) => (
              <li key={f.id}>
                <span className="status status--flag">Reported</span> {f.reason}: experience on <strong>{placeById[s.experiences.find((e) => e.id === f.experienceId)?.placeId]?.name}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}

/* ───────── Places ───────── */
const BLANK = { name: '', kind: '', districtCode: 'FRT', lat: 18.93, lon: 72.835, attrs: Object.fromEntries(ATTRS.map((a) => [a.key, 0.5])), pop: 0.3, price: 1, rhythm: 'cafe', activities: [], note: '', photoUrl: '' };

export function AdminPlaces() {
  useStore((s) => s.placesVersion);
  const [q, setQ] = useState('');
  const [show, setShow] = useState('live');
  const [editing, setEditing] = useState(null);
  const list = PLACES.filter((p) => (show === 'all' ? true : show === 'archived' ? p.archived : !p.archived)).filter((p) => !q || `${p.name} ${p.district} ${p.kind} ${p.cityId}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <AdminShell
      title="Places"
      actions={
        <button type="button" className="btn btn--ink btn--sm" onClick={() => setEditing({ ...BLANK })}>
          <Plus width={18} height={18} /> Add place
        </button>
      }
    >
      {editing && <PlaceForm initial={editing} onDone={() => setEditing(null)} />}
      <div className="adm-toolbar">
        <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places" aria-label="Search places" />
        <select className="sel" value={show} onChange={(e) => setShow(e.target.value)} aria-label="Show">
          <option value="live">Live</option>
          <option value="archived">Archived</option>
          <option value="all">All</option>
        </select>
        <span className="hint">{list.length} shown · each city's map holds up to 64</span>
      </div>
      <div className="table-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">Place</th>
              <th scope="col">Area</th>
              <th scope="col">Suits</th>
              <th scope="col">Price</th>
              <th scope="col">Checked</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className={p.archived ? 'is-muted' : ''}>
                <td>
                  <Link to={`/places/${p.id}`} className="tbl-name">
                    {p.name}
                  </Link>
                  <small>
                    {p.kind} · {p.code}
                    {isGem(p) ? ' · gem' : ''}
                    {p.photo ? ' · photo' : ''}
                  </small>
                </td>
                <td>
                  {p.district}
                  <small>{cityById[p.cityId]?.name}</small>
                </td>
                <td>{suitableMoods(p, 2).map((x) => moodName(x.mood.id)).join(' · ') || '—'}</td>
                <td>{priceSigns(p.price)}</td>
                <td>{p.checked}</td>
                <td className="tbl-actions">
                  <button type="button" className="btn btn--line btn--sm" onClick={() => setEditing({ ...p, photoUrl: p.photoUrl || '' })}>
                    <Edit width={16} height={16} /> Edit
                  </button>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      store.archivePlace(p.id, !p.archived);
                      toast(p.archived ? `${p.name} restored` : `${p.name} archived`, { action: { label: 'Undo', run: () => store.archivePlace(p.id, !!p.archived) } });
                    }}
                  >
                    {p.archived ? 'Restore' : 'Archive'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function PlaceForm({ initial, onDone }) {
  const [p, setP] = useState(() => JSON.parse(JSON.stringify(initial)));
  const [err, setErr] = useState('');
  const up = (k, v) => setP((x) => ({ ...x, [k]: v }));
  return (
    <form
      className="adm-card place-form"
      onSubmit={(e) => {
        e.preventDefault();
        const photoUrl = p.photoUrl?.trim();
        if (photoUrl && !/^(https:\/\/|\/photos\/)/.test(photoUrl)) return setErr('Photo must be an https:// link or a /photos/ path.');
        const r = store.savePlace({ ...p, lat: +p.lat, lon: +p.lon, photoUrl: photoUrl || undefined });
        if (r.error) return setErr(r.error);
        toast(initial.id ? 'Place updated' : 'Place added');
        onDone();
      }}
    >
      <div className="row-head">
        <h2 className="adm-h2">{initial.id ? `Edit ${initial.name}` : 'New place'}</h2>
        <button type="button" className="icon-btn" onClick={onDone} aria-label="Close">
          <Close />
        </button>
      </div>
      <div className="pf-grid">
        <div className="pf-col">
          <label className="field">
            <span className="label">Name</span>
            <input className="inp" value={p.name} onChange={(e) => up('name', e.target.value)} maxLength={60} required />
          </label>
          <div className="xform-two">
            <label className="field">
              <span className="label">Category</span>
              <input className="inp" value={p.kind} onChange={(e) => up('kind', e.target.value)} maxLength={40} placeholder="Reading café" />
            </label>
            <label className="field">
              <span className="label">Neighbourhood</span>
              <select className="sel" value={p.districtCode} onChange={(e) => up('districtCode', e.target.value)} disabled={!!initial.id}>
                <DistrictOptions />
              </select>
            </label>
          </div>
          <div className="xform-two">
            <label className="field">
              <span className="label">Latitude</span>
              <input className="inp" type="number" step="0.0001" value={p.lat} onChange={(e) => up('lat', e.target.value)} />
            </label>
            <label className="field">
              <span className="label">Longitude</span>
              <input className="inp" type="number" step="0.0001" value={p.lon} onChange={(e) => up('lon', e.target.value)} />
            </label>
          </div>
          <div className="xform-two">
            <label className="field">
              <span className="label">Price</span>
              <select className="sel" value={p.price} onChange={(e) => up('price', +e.target.value)}>
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {priceSigns(n)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="label">Daily rhythm</span>
              <select className="sel" value={p.rhythm} onChange={(e) => up('rhythm', e.target.value)}>
                {Object.keys(RHYTHMS).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span className="label">Editorial note</span>
            <textarea className="inp" rows="3" value={p.note} onChange={(e) => up('note', e.target.value)} maxLength={280} />
          </label>
          <label className="field">
            <span className="label">Photo URL (optional)</span>
            <input className="inp" value={p.photoUrl || ''} onChange={(e) => up('photoUrl', e.target.value)} placeholder="https://… (only a photo that truly shows this place)" />
          </label>
          <fieldset className="field">
            <legend className="label">Activities</legend>
            <div className="chip-row">
              {ACTIVITIES.map((a) => {
                const on = p.activities.includes(a);
                return (
                  <button key={a} type="button" className={`chip-btn chip-btn--sm ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => up('activities', on ? p.activities.filter((x) => x !== a) : [...p.activities, a])}>
                    {a}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
        <div className="pf-col">
          <p className="label">Atmosphere readings (curated)</p>
          {ATTRS.map((a) => (
            <Fader key={a.key} id={`pf-${a.key}`} attr={a} value={p.attrs[a.key]} onChange={(v) => setP((x) => ({ ...x, attrs: { ...x.attrs, [a.key]: v } }))} />
          ))}
          <Fader id="pf-pop" attr={{ label: 'Popularity (how often it is on lists)', low: 'Unknown', high: 'Famous' }} value={p.pop} onChange={(v) => up('pop', v)} />
          <p className="hint">
            Suits now: {suitableMoods({ ...p, activities: p.activities }, 3).map((x) => `${x.mood.name} ${Math.round(x.match * 100)}%`).join(' · ') || 'no strong mood fit'}
          </p>
        </div>
      </div>
      {err && (
        <p className="form-err" role="alert">
          {err}
        </p>
      )}
      <div className="row-actions">
        <button type="submit" className="btn btn--ink btn--sm">
          {initial.id ? 'Save changes' : 'Add place'}
        </button>
        <button type="button" className="link-btn" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* ───────── Moderation ───────── */
export function AdminModeration() {
  const s = useStore((x) => x);
  const [tab, setTab] = useState('pending');
  const pending = s.experiences.filter((e) => e.status === 'pending');
  const flags = s.flags.filter((f) => f.status === 'open');
  const hidden = s.experiences.filter((e) => e.status === 'hidden');
  const published = s.experiences.filter((e) => e.status === 'published').sort((a, b) => b.createdAt - a.createdAt).slice(0, 10);
  const userName = (id) => s.users.find((u) => u.id === id)?.name || 'Unknown';
  const Actions = ({ e }) => (
    <div className="row-actions mod-actions">
      {e.status !== 'published' && (
        <button type="button" className="btn btn--ink btn--sm" onClick={() => (store.moderate(e.id, 'published'), toast('Published'))}>
          Approve
        </button>
      )}
      {e.status !== 'hidden' && (
        <button type="button" className="btn btn--line btn--sm" onClick={() => (store.moderate(e.id, 'hidden'), toast('Hidden from the community'))}>
          Hide
        </button>
      )}
      <button
        type="button"
        className="link-btn"
        onClick={() => {
          if (window.confirm('Delete this experience permanently?')) {
            store.deleteExperience(e.id);
            toast('Deleted');
          }
        }}
      >
        Delete
      </button>
    </div>
  );
  const TABS = [
    ['pending', `Pending (${pending.length})`],
    ['flags', `Reports (${flags.length})`],
    ['hidden', `Hidden (${hidden.length})`],
    ['published', 'Recently published'],
  ];
  return (
    <AdminShell title="Community moderation">
      <div className="tabs" role="tablist" aria-label="Queue">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className="tab" onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="mod-list">
        {tab === 'pending' && (pending.length ? pending.map((e) => <div key={e.id} className="mod-item"><ExperienceCard e={e} /><p className="hint">Why it's here: {/(https?:\/\/|www\.|\.com\b)/i.test(e.text) ? 'contains a link' : 'first contribution from this member'}</p><Actions e={e} /></div>) : <p className="hint">The queue is empty.</p>)}
        {tab === 'flags' &&
          (flags.length ? (
            flags.map((f) => {
              const e = s.experiences.find((x) => x.id === f.experienceId);
              return (
                <div key={f.id} className="mod-item">
                  <p className="mod-flag">
                    <span className="status status--flag">Reported</span> <strong>{f.reason}</strong> by {userName(f.by)}
                    {f.note && `: “${f.note}”`}
                  </p>
                  {e && <ExperienceCard e={e} />}
                  <div className="row-actions">
                    {e && <Actions e={e} />}
                    <button type="button" className="link-btn" onClick={() => (store.resolveFlag(f.id), toast('Report dismissed'))}>
                      Dismiss report
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="hint">No open reports.</p>
          ))}
        {tab === 'hidden' && (hidden.length ? hidden.map((e) => <div key={e.id} className="mod-item"><ExperienceCard e={e} /><Actions e={e} /></div>) : <p className="hint">Nothing hidden.</p>)}
        {tab === 'published' && published.map((e) => <div key={e.id} className="mod-item"><ExperienceCard e={e} /><Actions e={e} /></div>)}
      </div>
    </AdminShell>
  );
}

/* ───────── Users ───────── */
export function AdminUsers() {
  const users = useStore((s) => s.users);
  const exps = useStore((s) => s.experiences);
  const me = useMe();
  const [q, setQ] = useState('');
  const list = users.filter((u) => !q || `${u.name} ${u.email} ${u.handle}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <AdminShell title="Users">
      <div className="adm-toolbar">
        <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or handle" aria-label="Search users" />
        <span className="hint">{list.length} of {users.length}</span>
      </div>
      <div className="table-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">Member</th>
              <th scope="col">Joined</th>
              <th scope="col">Experiences</th>
              <th scope="col">Role</th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => {
              const self = u.id === me.id;
              return (
                <tr key={u.id} className={u.status === 'suspended' ? 'is-muted' : ''}>
                  <td>
                    <span className="tbl-user">
                      <Avatar user={u} size={32} />
                      <span>
                        <Link to={`/u/${u.handle}`} className="tbl-name">
                          {u.name}
                        </Link>
                        <small>{u.email}</small>
                      </span>
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td>{exps.filter((e) => e.userId === u.id).length}</td>
                  <td>
                    <select className="sel sel--sm" value={u.role} disabled={self} onChange={(e) => (store.setUser(u.id, { role: e.target.value }), toast(`${u.name} is now ${e.target.value}`))} aria-label={`Role for ${u.name}`}>
                      <option value="user">Member</option>
                      <option value="curator">Curator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <span className={`status status--${u.status === 'active' ? 'ok' : 'flag'}`}>{u.status === 'active' ? 'Active' : 'Suspended'}</span>
                  </td>
                  <td className="tbl-actions">
                    {self ? (
                      <span className="hint">You</span>
                    ) : (
                      <>
                        <button type="button" className="btn btn--line btn--sm" onClick={() => (store.setUser(u.id, { status: u.status === 'active' ? 'suspended' : 'active' }), toast(u.status === 'active' ? `${u.name} suspended` : `${u.name} reinstated`))}>
                          {u.status === 'active' ? 'Suspend' : 'Reinstate'}
                        </button>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => {
                            if (window.confirm(`Remove ${u.name} and their contributions? This cannot be undone.`)) {
                              store.removeUser(u.id);
                              toast(`${u.name} removed`);
                            }
                          }}
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

/* ───────── Reports & analytics ───────── */
export function AdminReports() {
  const s = useStore((x) => x);
  const views = useSeries('view_place');
  const saves = useSeries('save');
  const disc = useSeries('discover');
  const contrib = useSeries('contribution');
  const trailSaves = useSeries('trail_save');
  const sessions = useSeries('session');
  const cols = useSeries('collection_create');
  const surprise = useSeries('surprise');
  const conv = sum(views) ? ((sum(saves) / sum(views)) * 100).toFixed(1) : '0';

  // mood demand from every member's discovery log
  const moodCounts = useMemo(() => {
    const c = Object.fromEntries(MOODS.map((m) => [m.id, 0]));
    Object.values(s.userData).forEach((d) => (d.discoveries || []).forEach((x) => c[x.mood] != null && c[x.mood]++));
    s.users.forEach((u) => u.favMoods.forEach((m) => c[m] != null && (c[m] += 1)));
    return MOODS.map((m) => ({ m, n: c[m.id] })).sort((a, b) => b.n - a.n);
  }, [s.userData, s.users]);
  const maxMood = Math.max(1, ...moodCounts.map((x) => x.n));
  const topSaved = useMemo(() => {
    const c = {};
    Object.values(s.userData).forEach((d) => (d.saved || []).forEach((id) => (c[id] = (c[id] || 0) + 1)));
    s.collections.forEach((col) => col.places.forEach((id) => (c[id] = (c[id] || 0) + 1)));
    return Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id, n]) => ({ p: placeById[id], n }))
      .filter((x) => x.p);
  }, [s.userData, s.collections]);
  const status = { published: 0, pending: 0, hidden: 0 };
  s.experiences.forEach((e) => status[e.status]++);

  return (
    <AdminShell title="Reports & analytics">
      <p className="notice">Thirty days of sample activity, plus whatever you do in this browser. Nothing here comes from real users.</p>
      <div className="stats">
        <Stat label="Save rate" value={`${conv}%`} sub="saves ÷ place views" />
        <Stat label="Sessions" value={sum(sessions)} sub="30 days" />
        <Stat label="Collections created" value={sum(cols)} sub="30 days" />
        <Stat label="Surprise me" value={sum(surprise)} sub="uses, 30 days" />
      </div>
      <div className="adm-two">
        <BarSeries title="Mood discoveries" series={disc} unit="discoveries" />
        <BarSeries title="Place profile views" series={views} unit="views" />
        <BarSeries title="Places saved" series={saves} unit="saves" />
        <BarSeries title="Trails saved" series={trailSaves} unit="saves" />
        <BarSeries title="Community contributions" series={contrib} unit="contributions" />
      </div>
      <div className="adm-two">
        <section className="adm-card">
          <h2 className="adm-h2">Mood demand</h2>
          <p className="hint">Mood picks and searches logged by members, plus their favourite moods.</p>
          <ul className="hbars">
            {moodCounts.map(({ m, n }) => (
              <li key={m.id}>
                <span className="hbar-l">{m.name}</span>
                <span className="hbar-t">
                  <span className="hbar" style={{ width: `${(n / maxMood) * 100}%` }} />
                </span>
                <span className="hbar-v">{n}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="adm-card">
          <h2 className="adm-h2">Most collected places</h2>
          <p className="hint">Saved or added to a collection.</p>
          <ol className="rank-list">
            {topSaved.map(({ p, n }) => (
              <li key={p.id}>
                <Link to={`/places/${p.id}`}>{p.name}</Link>
                <span>{n}</span>
              </li>
            ))}
          </ol>
          <h2 className="adm-h2 adm-h2--gap">Contributions by status</h2>
          <ul className="adm-list">
            <li>
              <span className="status status--ok">Published</span> {status.published}
            </li>
            <li>
              <span className="status status--pending">Pending</span> {status.pending}
            </li>
            <li>
              <span className="status status--flag">Hidden</span> {status.hidden}
            </li>
          </ul>
        </section>
      </div>
      <div className="adm-card">
        <h2 className="adm-h2">Demo data</h2>
        <p className="hint">Restore every user, place and post to the original sample set. Everything made in this browser is lost.</p>
        <button
          type="button"
          className="btn btn--line btn--sm"
          onClick={() => {
            if (window.confirm('Reset all LOCUS demo data in this browser? You will be logged out.')) {
              store.resetDemo();
              window.location.assign('/');
            }
          }}
        >
          Reset demo data
        </button>
      </div>
    </AdminShell>
  );
}
