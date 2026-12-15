import { useSyncExternalStore } from 'react';
import { MOODS, moodById, ATTRS } from './data/moods.js';
import { SEED_PLACES, replacePlaces, placeById } from './data/places.js';
import { TRAILS } from './data/trails.js';
import { seedUsers, seedCollections, seedExperiences, seedFlags, seedUserData, seedUserTrails, seedEvents } from './data/seed.js';

/*
 * A browser-only backend. Everything lives in localStorage under one key, so the
 * app deploys as static files. Passwords are salted SHA-256 hashes, which keeps them
 * out of plain sight but is NOT real security: anyone with the device can read the data.
 */

const LS = 'locus:v2';
const DAY = 86400000;
const dayKey = (t) => new Date(t).toISOString().slice(0, 10);

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(LS));
  } catch {
    return null;
  }
};

function freshState() {
  const now = Date.now();
  const metrics = {};
  for (const e of seedEvents(now)) {
    const k = dayKey(now - e.day * DAY);
    (metrics[k] ||= {})[e.type] = e.n;
  }
  return {
    v: 2,
    moodId: 'slow',
    session: null,
    users: seedUsers(now),
    places: SEED_PLACES,
    collections: seedCollections(now),
    userTrails: seedUserTrails(now),
    experiences: seedExperiences(now),
    flags: seedFlags(now),
    userData: seedUserData(now),
    resets: {},
    metrics,
    placesVersion: 0,
  };
}

let state = load();
if (!state || state.v !== 2) state = freshState();
state.tune = null;
state.storageError = false;
replacePlaces(state.places);

const subs = new Set();
const persist = () => {
  try {
    const { tune, storageError, ...keep } = state;
    localStorage.setItem(LS, JSON.stringify(keep));
    return true;
  } catch {
    return false;
  }
};
const set = (patch) => {
  const prev = state;
  state = { ...state, ...patch };
  if (!persist()) {
    // storage full (usually photos): roll back so what's shown matches what's saved
    state = { ...prev, storageError: true };
  } else if (state.storageError) state = { ...state, storageError: false };
  subs.forEach((f) => f());
  return !state.storageError;
};

const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const me = () => state.users.find((u) => u.id === state.session) || null;
const myData = () => state.userData[state.session || 'anon'] || { saved: [], visited: [], savedTrails: [], history: [], discoveries: [] };
const patchMyData = (fn) => {
  const key = state.session || 'anon';
  const cur = myData();
  set({ userData: { ...state.userData, [key]: { ...cur, ...fn(cur) } } });
};

export function track(type, n = 1) {
  const k = dayKey(Date.now());
  const day = { ...(state.metrics[k] || {}) };
  day[type] = (day[type] || 0) + n;
  state = { ...state, metrics: { ...state.metrics, [k]: day } };
  persist();
}

/* ───────── Passwords ───────── */
async function hash(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// Seed accounts carry their test password until first use, then only the hash is kept.
async function checkPassword(user, password) {
  if (user.passHash) return user.passHash === (await hash(password, user.id));
  return user.seedPassword != null && user.seedPassword === password;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function passwordProblem(pw) {
  if (pw.length < 8) return 'Use at least 8 characters.';
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return 'Mix letters and at least one number.';
  return null;
}
const clean = (s, max) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

/* ───────── Store API ───────── */
export const store = {
  get: () => state,
  subscribe: (f) => (subs.add(f), () => subs.delete(f)),

  // mood
  setMood: (moodId, { log = false, query = '' } = {}) => {
    set({ moodId, tune: null });
    if (log) {
      track('discover');
      patchMyData((d) => ({ discoveries: [{ mood: moodId, query, at: Date.now() }, ...(d.discoveries || [])].slice(0, 50) }));
    }
  },
  setTarget: (target) => set({ tune: { ...target } }),
  setTune: (key, v) => {
    const base = state.tune || { ...moodById[state.moodId].target };
    set({ tune: { ...base, [key]: v } });
  },
  resetTune: () => set({ tune: null }),

  // auth
  async signUp({ name, email, password }) {
    name = clean(name, 60);
    email = clean(email, 120).toLowerCase();
    if (!name) return { error: 'Tell us what to call you.' };
    if (!EMAIL_RE.test(email)) return { error: 'That email does not look right.' };
    const p = passwordProblem(password);
    if (p) return { error: p };
    if (state.users.some((u) => u.email === email)) return { error: 'An account with this email already exists. Try logging in.' };
    const id = uid('u');
    let handle = name.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16) || 'explorer';
    while (state.users.some((u) => u.handle === handle)) handle += Math.floor(Math.random() * 10);
    const user = { id, name, handle, email, role: 'user', bio: '', favMoods: [], home: null, budget: 2, onboarded: false, createdAt: Date.now(), status: 'active', passHash: await hash(password, id) };
    set({ users: [...state.users, user], session: id });
    track('signup');
    return { user };
  },
  async logIn({ email, password }) {
    email = clean(email, 120).toLowerCase();
    const user = state.users.find((u) => u.email === email);
    // same message either way, so the form doesn't reveal which emails exist
    if (!user || !(await checkPassword(user, password))) return { error: 'Email or password is incorrect.' };
    if (user.status === 'suspended') return { error: 'This account is suspended. Contact the LOCUS team.' };
    if (!user.passHash) {
      const passHash = await hash(password, user.id);
      set({ users: state.users.map((u) => (u.id === user.id ? { ...u, passHash, seedPassword: undefined } : u)) });
    }
    set({ session: user.id });
    track('session');
    return { user };
  },
  logOut: () => set({ session: null }),
  requestReset(email) {
    email = clean(email, 120).toLowerCase();
    const user = state.users.find((u) => u.email === email);
    if (!user) return { token: null };
    const token = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    set({ resets: { ...state.resets, [token]: { userId: user.id, exp: Date.now() + 30 * 60000 } } });
    return { token };
  },
  checkReset: (token) => {
    const r = state.resets[token];
    return r && r.exp > Date.now() ? r : null;
  },
  async resetPassword(token, password) {
    const r = store.checkReset(token);
    if (!r) return { error: 'This reset link has expired. Ask for a new one.' };
    const p = passwordProblem(password);
    if (p) return { error: p };
    const passHash = await hash(password, r.userId);
    const { [token]: _gone, ...rest } = state.resets;
    set({ users: state.users.map((u) => (u.id === r.userId ? { ...u, passHash, seedPassword: undefined } : u)), resets: rest });
    return { ok: true };
  },
  async changePassword(current, next) {
    const u = me();
    if (!u || !(await checkPassword(u, current))) return { error: 'Your current password is incorrect.' };
    const p = passwordProblem(next);
    if (p) return { error: p };
    const passHash = await hash(next, u.id);
    set({ users: state.users.map((x) => (x.id === u.id ? { ...x, passHash, seedPassword: undefined } : x)) });
    return { ok: true };
  },
  updateProfile(patch) {
    const u = me();
    if (!u) return { error: 'Not signed in.' };
    const next = { ...u };
    if ('name' in patch) next.name = clean(patch.name, 60) || u.name;
    if ('bio' in patch) next.bio = clean(patch.bio, 160);
    if ('handle' in patch) {
      const h = clean(patch.handle, 20).toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (h.length < 3) return { error: 'Handles need at least 3 letters or numbers.' };
      if (state.users.some((x) => x.handle === h && x.id !== u.id)) return { error: 'That handle is taken.' };
      next.handle = h;
    }
    if ('email' in patch) {
      const e = clean(patch.email, 120).toLowerCase();
      if (!EMAIL_RE.test(e)) return { error: 'That email does not look right.' };
      if (state.users.some((x) => x.email === e && x.id !== u.id)) return { error: 'Another account uses that email.' };
      next.email = e;
    }
    for (const k of ['favMoods', 'home', 'budget', 'onboarded', 'publicProfile', 'activities']) if (k in patch) next[k] = patch[k];
    set({ users: state.users.map((x) => (x.id === u.id ? next : x)) });
    return { ok: true };
  },
  deleteAccount() {
    const u = me();
    if (!u) return;
    const { [u.id]: _d, ...ud } = state.userData;
    set({
      users: state.users.filter((x) => x.id !== u.id),
      collections: state.collections.filter((c) => c.owner !== u.id),
      userTrails: state.userTrails.filter((t) => t.owner !== u.id),
      experiences: state.experiences.filter((e) => e.userId !== u.id),
      userData: ud,
      session: null,
    });
  },

  // saved / visited / history
  toggleSaved(placeId) {
    if (!state.session) return false;
    const on = myData().saved.includes(placeId);
    patchMyData((d) => ({ saved: on ? d.saved.filter((x) => x !== placeId) : [placeId, ...d.saved] }));
    if (!on) track('save');
    return !on;
  },
  toggleVisited(placeId) {
    if (!state.session) return false;
    const on = myData().visited.includes(placeId);
    patchMyData((d) => ({ visited: on ? d.visited.filter((x) => x !== placeId) : [placeId, ...d.visited] }));
    return !on;
  },
  logView(placeId) {
    track('view_place');
    patchMyData((d) => ({ history: [{ placeId, at: Date.now() }, ...(d.history || []).filter((h) => h.placeId !== placeId)].slice(0, 40) }));
  },
  clearHistory: () => patchMyData(() => ({ history: [], discoveries: [] })),

  // collections
  createCollection({ name, description = '', mood, public: pub = false, places = [] }) {
    if (!state.session) return null;
    name = clean(name, 60);
    if (!name) return null;
    const c = { id: uid('c'), owner: state.session, name, description: clean(description, 280), mood: mood || state.moodId, places, cover: places[0] || null, public: !!pub, createdAt: Date.now(), updatedAt: Date.now() };
    set({ collections: [c, ...state.collections] });
    track('collection_create');
    return c.id;
  },
  updateCollection(id, patch) {
    const c = state.collections.find((x) => x.id === id);
    if (!c || c.owner !== state.session) return;
    const next = { ...c, ...patch, updatedAt: Date.now() };
    if ('name' in patch) next.name = clean(patch.name, 60) || c.name;
    if ('description' in patch) next.description = clean(patch.description, 280);
    set({ collections: state.collections.map((x) => (x.id === id ? next : x)) });
  },
  deleteCollection(id) {
    const c = state.collections.find((x) => x.id === id);
    if (!c || (c.owner !== state.session && me()?.role !== 'admin')) return;
    set({ collections: state.collections.filter((x) => x.id !== id) });
  },
  toggleInCollection(id, placeId) {
    const c = state.collections.find((x) => x.id === id);
    if (!c || c.owner !== state.session) return;
    const on = c.places.includes(placeId);
    const places = on ? c.places.filter((p) => p !== placeId) : [...c.places, placeId];
    const cover = places.includes(c.cover) ? c.cover : places[0] || null;
    set({ collections: state.collections.map((x) => (x.id === id ? { ...x, places, cover, updatedAt: Date.now() } : x)) });
  },
  copyCollection(id) {
    const c = state.collections.find((x) => x.id === id);
    if (!c || !state.session) return null;
    return store.createCollection({ name: `${c.name} (copy)`, description: c.description, mood: c.mood, places: [...c.places] });
  },

  // trails
  toggleTrailSaved(trailId) {
    if (!state.session) return false;
    const on = myData().savedTrails.includes(trailId);
    patchMyData((d) => ({ savedTrails: on ? d.savedTrails.filter((x) => x !== trailId) : [trailId, ...d.savedTrails] }));
    if (!on) track('trail_save');
    return !on;
  },
  saveUserTrail(trail) {
    if (!state.session) return null;
    const name = clean(trail.name, 60);
    if (!name || trail.stops.length < 2) return null;
    const t = { ...trail, name, summary: clean(trail.summary, 240), span: clean(trail.span, 60), notes: trail.stops.map((_, i) => clean(trail.notes?.[i], 120)) };
    if (t.id && state.userTrails.some((x) => x.id === t.id && x.owner === state.session)) {
      set({ userTrails: state.userTrails.map((x) => (x.id === t.id ? { ...x, ...t } : x)) });
      return t.id;
    }
    const nt = { ...t, id: uid('t'), owner: state.session, createdAt: Date.now() };
    set({ userTrails: [nt, ...state.userTrails] });
    return nt.id;
  },
  deleteUserTrail(id) {
    const t = state.userTrails.find((x) => x.id === id);
    if (!t || (t.owner !== state.session && me()?.role !== 'admin')) return;
    set({ userTrails: state.userTrails.filter((x) => x.id !== id) });
  },

  // community experiences
  submitExperience({ id, placeId, text, moods, reading, slot, visitedAt, photos }) {
    const u = me();
    if (!u) return { error: 'Log in to share an experience.' };
    text = clean(text, 600);
    if (text.length < 20) return { error: 'Say a little more: at least 20 characters about how it felt.' };
    if (!placeById[placeId]) return { error: 'Pick a place.' };
    const published = state.experiences.filter((e) => e.userId === u.id && e.status === 'published').length;
    const suspicious = /(https?:\/\/|www\.|\.com\b|whatsapp|call now|discount|promo code)/i.test(text);
    // first-time contributors and anything with links go to moderation
    const status = suspicious || published === 0 ? 'pending' : 'published';
    const base = { placeId, text, moods: (moods || []).filter((m) => moodById[m]).slice(0, 3), reading, slot, visitedAt: visitedAt || Date.now(), photos: (photos || []).slice(0, 3) };
    if (id) {
      const ex = state.experiences.find((e) => e.id === id && e.userId === u.id);
      if (!ex) return { error: 'Not found.' };
      const ok = set({ experiences: state.experiences.map((e) => (e.id === id ? { ...e, ...base, status: suspicious ? 'pending' : e.status === 'hidden' ? 'pending' : e.status, updatedAt: Date.now(), edited: true } : e)) });
      return ok ? { status: suspicious ? 'pending' : ex.status, id } : { error: 'This device is out of storage. Remove a photo and try again.' };
    }
    const e = { id: uid('e'), userId: u.id, ...base, status, createdAt: Date.now(), updatedAt: Date.now() };
    const ok = set({ experiences: [e, ...state.experiences] });
    if (!ok) return { error: 'This device is out of storage. Remove a photo and try again.' };
    track('contribution');
    return { status, id: e.id };
  },
  deleteExperience(id) {
    const e = state.experiences.find((x) => x.id === id);
    if (!e || (e.userId !== state.session && me()?.role !== 'admin')) return;
    set({ experiences: state.experiences.filter((x) => x.id !== id), flags: state.flags.filter((f) => f.experienceId !== id) });
  },
  flagExperience(experienceId, reason, note) {
    if (!state.session) return false;
    if (state.flags.some((f) => f.experienceId === experienceId && f.by === state.session && f.status === 'open')) return true;
    set({ flags: [{ id: uid('f'), experienceId, by: state.session, reason, note: clean(note, 200), at: Date.now(), status: 'open' }, ...state.flags] });
    return true;
  },

  // admin
  isAdmin: () => me()?.role === 'admin',
  moderate(id, status) {
    if (!store.isAdmin()) return;
    set({
      experiences: state.experiences.map((e) => (e.id === id ? { ...e, status, moderatedAt: Date.now() } : e)),
      flags: state.flags.map((f) => (f.experienceId === id && f.status === 'open' ? { ...f, status: 'resolved' } : f)),
    });
  },
  resolveFlag(id) {
    if (!store.isAdmin()) return;
    set({ flags: state.flags.map((f) => (f.id === id ? { ...f, status: 'dismissed' } : f)) });
  },
  savePlace(place) {
    if (!store.isAdmin()) return { error: 'Admins only.' };
    const name = clean(place.name, 60);
    if (!name) return { error: 'A place needs a name.' };
    if (!(place.lat > 18.88 && place.lat < 19.3 && place.lon > 72.77 && place.lon < 73.0)) return { error: 'Location must be inside Mumbai (lat 18.88–19.30, lon 72.77–73.00).' };
    const attrs = Object.fromEntries(ATTRS.map((a) => [a.key, Math.max(0, Math.min(1, Number(place.attrs[a.key]) || 0))]));
    const clean_ = { ...place, name, kind: clean(place.kind, 40) || 'Place', note: clean(place.note, 280), attrs, checked: new Date().toISOString().slice(0, 10), source: 'curated' };
    let places;
    if (place.id && state.places.some((p) => p.id === place.id)) places = state.places.map((p) => (p.id === place.id ? { ...p, ...clean_ } : p));
    else {
      if (state.places.length >= 64) return { error: 'The map holds up to 64 places. Archive one first.' };
      const code = place.districtCode;
      const n = state.places.filter((p) => p.districtCode === code).length + 1;
      places = [...state.places, { ...clean_, id: `${code.toLowerCase()}-${n}-${Date.now().toString(36).slice(-3)}`, code: `${code}·${String(n * 7 + state.places.length).padStart(2, '0')}` }];
    }
    replacePlaces(places);
    set({ places, placesVersion: state.placesVersion + 1 });
    return { ok: true };
  },
  archivePlace(id, archived = true) {
    if (!store.isAdmin()) return;
    const places = state.places.map((p) => (p.id === id ? { ...p, archived } : p));
    replacePlaces(places);
    set({ places, placesVersion: state.placesVersion + 1 });
  },
  setUser(id, patch) {
    if (!store.isAdmin() || id === state.session) return;
    const allowed = {};
    if (patch.role === 'admin' || patch.role === 'user' || patch.role === 'curator') allowed.role = patch.role;
    if (patch.status === 'active' || patch.status === 'suspended') allowed.status = patch.status;
    set({ users: state.users.map((u) => (u.id === id ? { ...u, ...allowed } : u)) });
  },
  removeUser(id) {
    if (!store.isAdmin() || id === state.session) return;
    set({ users: state.users.filter((u) => u.id !== id), experiences: state.experiences.filter((e) => e.userId !== id), collections: state.collections.filter((c) => c.owner !== id) });
  },
  resetDemo() {
    state = { ...freshState(), tune: null, storageError: false };
    replacePlaces(state.places);
    persist();
    subs.forEach((f) => f());
  },
};

export const useStore = (sel = (s) => s) => useSyncExternalStore(store.subscribe, () => sel(store.get()));
export const useMe = () => useStore((s) => s.users.find((u) => u.id === s.session) || null);
const EMPTY = { saved: [], visited: [], savedTrails: [], history: [], discoveries: [] };
export const useMyData = () => useStore((s) => s.userData[s.session || 'anon'] || EMPTY);

export const useMood = () => {
  const moodId = useStore((s) => s.moodId);
  const tune = useStore((s) => s.tune);
  const mood = moodById[moodId] || MOODS[0];
  return { mood, target: tune || mood.target, tuned: !!tune };
};

export const allTrails = (s = state) => [...TRAILS.map((t) => ({ ...t, owner: null, public: true, curated: true })), ...s.userTrails];
export const trailById = (id, s = state) => allTrails(s).find((t) => t.id === id);

// Paint the active mood onto the document as CSS custom properties.
export function applyMoodToDocument(mood) {
  const r = document.documentElement.style;
  mood.ramp.forEach((c, i) => r.setProperty(`--r${i}`, c));
  r.setProperty('--ink', mood.ink);
  r.setProperty('--wdth', mood.wdth);
  r.setProperty('--wght', mood.wght);
  document.documentElement.dataset.mood = mood.id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mood.ramp[6]);
}

export { MOODS };
