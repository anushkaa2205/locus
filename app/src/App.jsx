import { useEffect, useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, NavLink, Link } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Discover from './pages/Discover.jsx';
import Explore from './pages/Explore.jsx';
import PlaceDetail from './pages/PlaceDetail.jsx';
import Collections, { CollectionDetail } from './pages/Collections.jsx';
import Trails, { TrailDetail, TrailEditor } from './pages/Trails.jsx';
import Community from './pages/Community.jsx';
import Profile from './pages/Profile.jsx';
import Surprise from './pages/Surprise.jsx';
import { Login, SignUp, Forgot, Reset, Onboarding } from './pages/Auth.jsx';
import { MySaved, MyCollections, MyTrails, MyContributions, Settings } from './pages/Me.jsx';
import { AdminDashboard, AdminPlaces, AdminModeration, AdminUsers, AdminReports } from './pages/Admin.jsx';
import { Page, RequireAuth, Toaster } from './components/Shell.jsx';
import { Search, MapIcon, Bookmark, Route as RouteIcon, Mark } from './components/Icons.jsx';
import { applyMoodToDocument, useMe, useMood } from './state.js';

function MoodPainter() {
  const { mood } = useMood();
  useLayoutEffect(() => applyMoodToDocument(mood), [mood]);
  return null;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Mobile: a bottom bar for the five things people reach for most.
function BottomNav() {
  const me = useMe();
  const { pathname } = useLocation();
  if (/^\/(login|signup|forgot|reset|onboarding)/.test(pathname)) return null;
  const items = [
    ['/discover', 'Discover', Search],
    ['/explore', 'Explore', MapIcon],
    ['/me/saved', 'Saved', Bookmark],
    ['/trails', 'Trails', RouteIcon],
    [me ? `/u/${me.handle}` : '/login', me ? 'Profile' : 'Log in', Mark],
  ];
  return (
    <nav className="bnav" aria-label="Primary">
      {items.map(([to, label, Icon]) => (
        <NavLink key={label} to={to} className="bnav-item">
          <Icon width={22} height={22} size={22} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function NotFound() {
  return (
    <Page title="Not found">
      <div className="wrap empty-state empty-state--page">
        <p className="kicker">404</p>
        <h1 className="h2">This corner of the map is empty.</h1>
        <Link to="/discover" className="btn btn--ink">
          Find somewhere
        </Link>
      </div>
    </Page>
  );
}

const auth = (el, admin) => <RequireAuth admin={admin}>{el}</RequireAuth>;

export default function App() {
  return (
    <BrowserRouter>
      <MoodPainter />
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/surprise" element={<Surprise />} />
        <Route path="/places/:id" element={<PlaceDetail />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/:id" element={<CollectionDetail />} />
        <Route path="/trails" element={<Trails />} />
        <Route path="/trails/new" element={auth(<TrailEditor />)} />
        <Route path="/trails/:id" element={<TrailDetail />} />
        <Route path="/trails/:id/edit" element={auth(<TrailEditor />)} />
        <Route path="/community" element={<Community />} />
        <Route path="/u/:handle" element={<Profile />} />

        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/onboarding" element={<Onboarding />} />

        <Route path="/me" element={auth(<MySaved />)} />
        <Route path="/me/saved" element={auth(<MySaved />)} />
        <Route path="/me/collections" element={auth(<MyCollections />)} />
        <Route path="/me/trails" element={auth(<MyTrails />)} />
        <Route path="/me/contributions" element={auth(<MyContributions />)} />
        <Route path="/me/settings" element={auth(<Settings />)} />

        <Route path="/admin" element={auth(<AdminDashboard />, true)} />
        <Route path="/admin/places" element={auth(<AdminPlaces />, true)} />
        <Route path="/admin/moderation" element={auth(<AdminModeration />, true)} />
        <Route path="/admin/users" element={auth(<AdminUsers />, true)} />
        <Route path="/admin/reports" element={auth(<AdminReports />, true)} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <BottomNav />
      <Toaster />
    </BrowserRouter>
  );
}
