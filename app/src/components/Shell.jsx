import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Mark, Menu, Close } from './Icons.jsx';
import { store, useMe, useStore } from '../state.js';
import { useToasts, dismiss } from '../lib/toast.js';
import { CitySwitch } from './CityPicker.jsx';

const LINKS = [
  ['/discover', 'Discover'],
  ['/explore', 'Explore'],
  ['/trails', 'Trails'],
  ['/community', 'Community'],
  ['/me/saved', 'Saved'],
];

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · LOCUS` : 'LOCUS · Find your kind of somewhere';
  }, [title]);
}

export function Avatar({ user, size = 36 }) {
  const initials = (user?.name || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {initials}
    </span>
  );
}

function AccountMenu() {
  const user = useMe();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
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

  if (!user)
    return (
      <div className="acct-out">
        <Link to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} className="nav-link">
          Log in
        </Link>
        <Link to="/signup" className="btn btn--ink btn--sm">
          Sign up
        </Link>
      </div>
    );
  return (
    <div className="acct" ref={ref}>
      <button type="button" className="acct-btn" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)} aria-label={`Account menu for ${user.name}`}>
        <Avatar user={user} />
      </button>
      {open && (
        <div className="acct-menu" role="menu">
          <p className="acct-who">
            <strong>{user.name}</strong>
            <span>@{user.handle}</span>
          </p>
          <Link role="menuitem" to={`/u/${user.handle}`}>Profile</Link>
          <Link role="menuitem" to="/me/saved">Saved places</Link>
          <Link role="menuitem" to="/me/collections">My collections</Link>
          <Link role="menuitem" to="/me/trails">My trails</Link>
          <Link role="menuitem" to="/me/contributions">My contributions</Link>
          <Link role="menuitem" to="/me/settings">Account settings</Link>
          {user.role === 'admin' && (
            <Link role="menuitem" to="/admin" className="acct-admin">
              Admin
            </Link>
          )}
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              store.logOut();
              nav('/');
            }}
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

// scope: show the city / near-me switch (hidden on the landing, which is about the product).
// cta: a primary "Open LOCUS" button for the landing.
export function AppHeader({ overlay = false, scope = true, cta = false }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <header className={`hdr ${overlay ? 'hdr--over' : ''}`}>
      <div className="hdr-row">
        <Link to="/" className="brand" aria-label="LOCUS home">
          <Mark size={28} />
          <span className="brand-word">LOCUS</span>
        </Link>
        {scope && <CitySwitch />}
        <nav aria-label="Main" className={`hdr-links ${open ? 'is-open' : ''}`} id="main-nav">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className="nav-link" viewTransition>
              {label}
            </NavLink>
          ))}
        </nav>
        <AccountMenu />
        {cta && (
          <Link to="/discover" className="btn btn--ink btn--sm hdr-cta">
            Open LOCUS
          </Link>
        )}
        <button type="button" className="icon-btn hdr-burger" aria-expanded={open} aria-controls="main-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
          {open ? <Close /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Mark size={40} />
          <p className="footer-word">LOCUS</p>
          <p className="footer-tag">Find your kind of somewhere.</p>
        </div>
        <nav aria-label="Footer" className="footer-nav footer-nav--cols">
          {LINKS.map(([to, label]) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
          <Link to="/collections">Collections</Link>
          <Link to="/surprise">Surprise me</Link>
          <Link to="/signup">Create an account</Link>
        </nav>
        <p className="footer-note">
          LOCUS is a concept and portfolio project. Neighbourhoods are real; every venue, person, reading, review and number is invented sample data to show how mood-first discovery could
          work. Accounts and data are stored only in this browser.
        </p>
      </div>
      <p className="wrap footer-credits">
        Photographs from Wikimedia Commons under free licences, <Link to="/credits">credited here</Link>. Street maps © OpenStreetMap contributors.
      </p>
    </footer>
  );
}

export function Page({ title, children, className = '', footer = true }) {
  usePageTitle(title);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <AppHeader />
      <main id="main" className={`page ${className}`}>
        {children}
      </main>
      {footer && <Footer />}
    </>
  );
}

export function PageHead({ kicker, title, sub, children }) {
  return (
    <div className="phead">
      <div className="wrap phead-inner">
        <div>
          <h1 className="display phead-h">{title}</h1>
          {kicker && <p className="phead-code">{kicker}</p>}
          {sub && <p className="phead-sub">{sub}</p>}
        </div>
        {children && <div className="phead-side">{children}</div>}
      </div>
    </div>
  );
}

export function Toaster() {
  const items = useToasts();
  const storageError = useStore((s) => s.storageError);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {storageError && <div className="toast toast--warn">This browser is out of storage space for LOCUS. Remove some photos to save more.</div>}
      {items.map((t) => (
        <div key={t.id} className={`toast toast--${t.tone}`}>
          <span>{t.text}</span>
          {t.action && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                t.action.run();
                dismiss(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export function RequireAuth({ children, admin = false }) {
  const user = useMe();
  const loc = useLocation();
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (!user.onboarded && !loc.pathname.startsWith('/onboarding')) return <Navigate to={`/onboarding?next=${encodeURIComponent(loc.pathname)}`} replace />;
  if (admin && user.role !== 'admin')
    return (
      <Page title="Not allowed">
        <div className="wrap empty-state">
          <h1 className="h2">Admins only.</h1>
          <p>Your account doesn't have access to this area.</p>
          <Link to="/" className="btn btn--ink">
            Back to LOCUS
          </Link>
        </div>
      </Page>
    );
  return children;
}

// Send people who are not signed in to log in, then back here.
export function useNeedLogin() {
  const nav = useNavigate();
  const loc = useLocation();
  const user = useMe();
  return (why) => {
    if (user) return false;
    nav(`/login?next=${encodeURIComponent(loc.pathname + loc.search)}${why ? `&why=${encodeURIComponent(why)}` : ''}`);
    return true;
  };
}
