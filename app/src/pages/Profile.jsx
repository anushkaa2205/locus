import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Page, Avatar } from '../components/Shell.jsx';
import { MoodChip, PlaceTile, Empty } from '../components/PlaceBits.jsx';
import { ExperienceCard } from '../components/Experience.jsx';
import StreetMap from '../components/StreetMap.jsx';
import { CollectionCard } from './Collections.jsx';
import { TrailCard } from './Trails.jsx';
import { moodById, moodName } from '../data/moods.js';
import { placeById } from '../data/places.js';
import { allTrails, useMe, useStore } from '../state.js';
import { timeAgo } from '../components/Experience.jsx';

export default function Profile() {
  const { handle } = useParams();
  const user = useStore((s) => s.users.find((u) => u.handle === handle));
  const me = useMe();
  const st = useStore((s) => s);
  const isMe = me && user && me.id === user.id;
  const data = (user && st.userData[user.id]) || { saved: [], visited: [], savedTrails: [], history: [], discoveries: [] };
  const cols = useMemo(() => (user ? st.collections.filter((c) => c.owner === user.id && (isMe || c.public)) : []), [st.collections, user, isMe]);
  const trails = useMemo(() => (user ? allTrails(st).filter((t) => t.owner === user.id && (isMe || t.public)) : []), [st, user, isMe]);
  const exps = useMemo(() => (user ? st.experiences.filter((e) => e.userId === user.id && (isMe || e.status === 'published')).sort((a, b) => b.createdAt - a.createdAt) : []), [st.experiences, user, isMe]);

  if (!user)
    return (
      <Page title="Not found">
        <div className="wrap empty-state empty-state--page">
          <h1 className="h2">No one here by that name.</h1>
          <Link to="/community" className="btn btn--ink">
            Back to the community
          </Link>
        </div>
      </Page>
    );
  const fav = user.favMoods.map((id) => moodById[id]).filter(Boolean);
  const m = fav[0] || moodById.slow;
  const visited = data.visited.map((id) => placeById[id]).filter(Boolean);
  const saved = data.saved.map((id) => placeById[id]).filter((p) => p && !p.archived);

  return (
    <Page title={user.name} className="prof">
      <section className="prof-head" style={{ '--c0': m.ramp[0], '--c1': m.ramp[1], '--c2': m.ramp[2], '--c3': m.ramp[3], '--c4': m.ramp[4], '--c5': m.ramp[5] }}>
        <div className="prof-contours" aria-hidden="true" />
        <div className="wrap prof-inner">
          <Avatar user={user} size={96} />
          <div>
            <p className="kicker kicker--light">@{user.handle}{user.role === 'admin' ? ' · LOCUS team' : ''}</p>
            <h1 className="display prof-h">{user.name}</h1>
            {user.bio && <p className="prof-bio serif-em">{user.bio}</p>}
            <div className="chip-row">
              {fav.map((f) => (
                <MoodChip key={f.id} id={f.id} />
              ))}
            </div>
          </div>
          <dl className="prof-stats">
            <div>
              <dt>Visited</dt>
              <dd>{visited.length}</dd>
            </div>
            <div>
              <dt>Collections</dt>
              <dd>{cols.length}</dd>
            </div>
            <div>
              <dt>Trails</dt>
              <dd>{trails.length}</dd>
            </div>
            <div>
              <dt>Experiences</dt>
              <dd>{exps.length}</dd>
            </div>
          </dl>
          {isMe && (
            <Link to="/me/settings" className="btn btn--pale btn--sm prof-edit">
              Edit profile
            </Link>
          )}
        </div>
      </section>

      <div className="wrap prof-body">
        {isMe && (
          <section className="cols-sec">
            <div className="row-head">
              <h2 className="h3">Saved places <span className="count">only you see these</span></h2>
              <Link to="/me/saved" className="link-btn">
                All saved
              </Link>
            </div>
            {saved.length ? (
              <div className="tiles tiles--4">
                {saved.slice(0, 4).map((p) => (
                  <PlaceTile key={p.id} place={p} />
                ))}
              </div>
            ) : (
              <Empty title="Nothing saved yet." action={<Link to="/discover" className="btn btn--ink btn--sm">Discover places</Link>} />
            )}
          </section>
        )}

        {(isMe || visited.length > 0) && (
          <section className="cols-sec prof-visited">
            <h2 className="h3">
              Places visited <span className="count">{visited.length}</span>
            </h2>
            {visited.length ? (
              <div className="card prof-map">
                <StreetMap items={visited.map((p) => ({ place: p, label: '✓' }))} fitKey={visited.length} ariaLabel={`Map of places ${user.name} has visited`} />
                <ul className="chip-row prof-visited-list">
                  {visited.map((p) => (
                    <li key={p.id}>
                      <Link to={`/places/${p.id}`} className="tagpill">
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Empty title="No visits marked yet.">Use “Been here” on a place page.</Empty>
            )}
          </section>
        )}

        <section className="cols-sec">
          <h2 className="h3">Collections</h2>
          {cols.length ? (
            <div className="ccards">
              {cols.map((c) => (
                <CollectionCard key={c.id} c={c} />
              ))}
            </div>
          ) : (
            <Empty title="No collections to show." />
          )}
        </section>

        <section className="cols-sec">
          <h2 className="h3">Trails</h2>
          {trails.length ? (
            <div className="tcards">
              {trails.map((t) => (
                <TrailCard key={t.id} t={t} />
              ))}
            </div>
          ) : (
            <Empty title="No trails yet." />
          )}
        </section>

        <section className="cols-sec">
          <h2 className="h3">Experiences</h2>
          {exps.length ? (
            <div className="exp-list exp-list--2">
              {exps.map((e) => (
                <ExperienceCard key={e.id} e={e} />
              ))}
            </div>
          ) : (
            <Empty title="No experiences shared yet." />
          )}
        </section>

        {isMe && (
          <section className="cols-sec">
            <h2 className="h3">Discovery history <span className="count">only you see this</span></h2>
            <div className="hist">
              <div>
                <p className="label">Moods & searches</p>
                <ul className="hist-list">
                  {(data.discoveries || []).slice(0, 8).map((d, i) => (
                    <li key={i}>
                      <MoodChip id={d.mood} small /> {d.query ? `“${d.query}”` : moodName(d.mood)} <small>{timeAgo(d.at)}</small>
                    </li>
                  ))}
                  {!data.discoveries?.length && <li className="hint">Nothing yet.</li>}
                </ul>
              </div>
              <div>
                <p className="label">Places opened</p>
                <ul className="hist-list">
                  {(data.history || []).slice(0, 8).map((h) => (
                    <li key={h.placeId}>
                      <Link to={`/places/${h.placeId}`}>{placeById[h.placeId]?.name}</Link> <small>{timeAgo(h.at)}</small>
                    </li>
                  ))}
                  {!data.history?.length && <li className="hint">Nothing yet.</li>}
                </ul>
              </div>
            </div>
          </section>
        )}
      </div>
    </Page>
  );
}
