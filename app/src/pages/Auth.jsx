import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../components/Shell.jsx';
import MoodCards from '../components/MoodCards.jsx';
import { Mark, Arrow } from '../components/Icons.jsx';
import { ACTIVITIES, moodById } from '../data/moods.js';
import { DISTRICTS } from '../data/places.js';
import { DEMO_ACCOUNTS } from '../data/seed.js';
import { store, useMe, useMood, passwordProblem } from '../state.js';
import { toast } from '../lib/toast.js';

const safeNext = (n) => (n && n.startsWith('/') && !n.startsWith('//') ? n : '/discover');

function AuthFrame({ title, kicker, children, aside }) {
  usePageTitle(title);
  const { mood } = useMood();
  return (
    <div className="auth">
      <a className="skip" href="#auth-main">
        Skip to form
      </a>
      <aside className="auth-art" aria-hidden="true">
        <img src={`/photos/${mood.photo}.jpg`} alt="" />
        <div className="auth-art-shade" />
        <div className="auth-art-copy">
          <Link to="/" className="brand brand--light" tabIndex={-1}>
            <Mark size={28} />
            <span className="brand-word">LOCUS</span>
          </Link>
          <p className="display auth-quote">
            {aside || (
              <>
                Find your kind of <em className="serif-em">somewhere.</em>
              </>
            )}
          </p>
        </div>
      </aside>
      <main id="auth-main" className="auth-main">
        <Link to="/" className="brand auth-brand-sm" aria-label="LOCUS home">
          <Mark size={26} />
          <span className="brand-word">LOCUS</span>
        </Link>
        <div className="auth-box">
          {kicker && <p className="kicker">{kicker}</p>}
          <h1 className="display auth-h">{title}</h1>
          {children}
        </div>
        <p className="auth-foot hint">Demo app: accounts and data are stored only in this browser. Passwords are hashed, but this is not production security.</p>
      </main>
    </div>
  );
}

function Field({ label, error, hint, ...input }) {
  const id = `f-${input.name}`;
  return (
    <div className="field">
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input id={id} className={`inp ${error ? 'is-err' : ''}`} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} {...input} />
      {error ? (
        <span id={`${id}-e`} className="field-err">
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-h`} className="hint">
            {hint}
          </span>
        )
      )}
    </div>
  );
}

export function Login() {
  const me = useMe();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const why = params.get('why');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (me && !busy) return <Navigate to={next} replace />;
  const go = async (cred) => {
    setBusy(true);
    setErr('');
    const r = await store.logIn(cred);
    if (r.error) {
      setBusy(false);
      return setErr(r.error);
    }
    toast(`Welcome back, ${r.user.name.split(' ')[0]}`);
    nav(r.user.onboarded ? next : `/onboarding?next=${encodeURIComponent(next)}`, { replace: true });
  };
  return (
    <AuthFrame title="Welcome back." kicker="Log in">
      {why && <p className="notice">Log in to {why}.</p>}
      <form
        className="auth-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!email || !password) return setErr('Enter your email and password.');
          go({ email, password });
        }}
      >
        <Field label="Email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {err && (
          <p className="form-err" role="alert">
            {err}
          </p>
        )}
        <button type="submit" className="btn btn--ink btn--block" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
        <p className="auth-links">
          <Link to="/forgot">Forgot your password?</Link>
          <span>
            New here? <Link to={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link>
          </span>
        </p>
      </form>
      <div className="demo-box">
        <p className="label">Try the demo</p>
        <div className="row-actions">
          <button type="button" className="btn btn--line btn--sm" disabled={busy} onClick={() => go(DEMO_ACCOUNTS.user)}>
            Log in as a member
          </button>
          <button type="button" className="btn btn--line btn--sm" disabled={busy} onClick={() => go({ ...DEMO_ACCOUNTS.admin })}>
            Log in as an admin
          </button>
        </div>
      </div>
    </AuthFrame>
  );
}

export function SignUp() {
  const me = useMe();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  if (me && !busy) return <Navigate to={next} replace />;
  const pwProblem = f.password && passwordProblem(f.password);
  const up = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  return (
    <AuthFrame title="Start with a feeling." kicker="Create an account">
      <form
        className="auth-form"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setTouched({ name: 1, email: 1, password: 1 });
          setBusy(true);
          const r = await store.signUp(f);
          if (r.error) {
            setBusy(false);
            return setErr(r.error);
          }
          nav(`/onboarding?next=${encodeURIComponent(next)}`, { replace: true });
        }}
      >
        <Field label="What should we call you?" name="name" autoComplete="name" value={f.name} onChange={up('name')} maxLength={60} required onBlur={() => setTouched((t) => ({ ...t, name: 1 }))} error={touched.name && !f.name.trim() ? 'Add a name.' : ''} />
        <Field label="Email" name="email" type="email" autoComplete="email" value={f.email} onChange={up('email')} required onBlur={() => setTouched((t) => ({ ...t, email: 1 }))} error={touched.email && f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email) ? 'That email does not look right.' : ''} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" value={f.password} onChange={up('password')} required hint="At least 8 characters, with letters and a number." error={touched.password && pwProblem ? pwProblem : ''} onBlur={() => setTouched((t) => ({ ...t, password: 1 }))} />
        {err && (
          <p className="form-err" role="alert">
            {err}
          </p>
        )}
        <button type="submit" className="btn btn--ink btn--block" disabled={busy}>
          {busy ? 'Creating…' : 'Create account'}
        </button>
        <p className="auth-links">
          <span>
            Already have one? <Link to={`/login?next=${encodeURIComponent(next)}`}>Log in</Link>
          </span>
        </p>
      </form>
    </AuthFrame>
  );
}

export function Forgot() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(null);
  return (
    <AuthFrame title="Lost your way back in?" kicker="Password recovery">
      {!sent ? (
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(store.requestReset(email));
          }}
        >
          <p>Enter the email on your account and we'll send a link to choose a new password.</p>
          <Field label="Email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <button type="submit" className="btn btn--ink btn--block" disabled={!email}>
            Send reset link
          </button>
          <p className="auth-links">
            <Link to="/login">Back to log in</Link>
          </p>
        </form>
      ) : (
        <div className="auth-form">
          <p role="status">If an account uses {email}, a reset link is on its way. It works for 30 minutes.</p>
          <div className="mailbox">
            <p className="label">Simulated mailbox</p>
            <p className="hint">This demo has no email server, so the message that would be sent appears here.</p>
            {sent.token ? (
              <p>
                <strong>LOCUS:</strong> Reset your password →{' '}
                <Link to={`/reset?token=${sent.token}`} className="link-strong">
                  Choose a new password
                </Link>
              </p>
            ) : (
              <p>No message: no account uses that email.</p>
            )}
          </div>
          <Link to="/login" className="link-btn">
            Back to log in
          </Link>
        </div>
      )}
    </AuthFrame>
  );
}

export function Reset() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const valid = store.checkReset(token);
  const nav = useNavigate();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  return (
    <AuthFrame title="Choose a new password." kicker="Password recovery">
      {!valid ? (
        <div className="auth-form">
          <p className="form-err">This reset link is invalid or has expired.</p>
          <Link to="/forgot" className="btn btn--ink">
            Ask for a new link
          </Link>
        </div>
      ) : (
        <form
          className="auth-form"
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            if (pw !== pw2) return setErr('The two passwords do not match.');
            const r = await store.resetPassword(token, pw);
            if (r.error) return setErr(r.error);
            toast('Password changed. Log in with your new password.');
            nav('/login', { replace: true });
          }}
        >
          <Field label="New password" name="pw" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} hint="At least 8 characters, with letters and a number." />
          <Field label="Repeat it" name="pw2" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          {err && (
            <p className="form-err" role="alert">
              {err}
            </p>
          )}
          <button type="submit" className="btn btn--ink btn--block">
            Save password
          </button>
        </form>
      )}
    </AuthFrame>
  );
}

export function Onboarding() {
  const me = useMe();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [step, setStep] = useState(0);
  const [favs, setFavs] = useState(me?.favMoods || []);
  const [acts, setActs] = useState(me?.activities || []);
  const [home, setHome] = useState(me?.home || '');
  const [budget, setBudget] = useState(me?.budget ?? 2);
  usePageTitle('Welcome');
  if (!me) return <Navigate to="/login" replace />;
  const finish = () => {
    store.updateProfile({ favMoods: favs, activities: acts, home: home || null, budget, onboarded: true });
    if (favs[0]) store.setMood(favs[0]);
    toast('All set. Here is what fits you.');
    nav(next === '/onboarding' ? '/discover' : next, { replace: true });
  };
  return (
    <div className="onb">
      <header className="onb-top wrap">
        <span className="brand">
          <Mark size={26} />
          <span className="brand-word">LOCUS</span>
        </span>
        <span className="onb-steps" aria-label={`Step ${step + 1} of 2`}>
          <span className={step >= 0 ? 'on' : ''} />
          <span className={step >= 1 ? 'on' : ''} />
        </span>
        <button type="button" className="link-btn" onClick={finish}>
          Skip for now
        </button>
      </header>
      <main className="wrap onb-main">
        {step === 0 ? (
          <>
            <p className="kicker">Hello, {me.name.split(' ')[0]}</p>
            <h1 className="display onb-h">
              LOCUS starts with <em className="serif-em">how you want to feel.</em>
            </h1>
            <p className="onb-sub">Pick the moods you reach for most. Each one becomes six readings (noise, crowd, social energy, nature, light and setting) and we rank places by how close they sit. Choose any you like; you can change them later.</p>
            <MoodCards value={favs} onChange={setFavs} multi label="Your favourite moods" size="md" />
            <div className="onb-actions">
              <button type="button" className="btn btn--ink btn--lg" onClick={() => setStep(1)}>
                {favs.length ? `Continue with ${favs.length} mood${favs.length > 1 ? 's' : ''}` : 'Continue'} <Arrow />
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="kicker">Almost there</p>
            <h1 className="display onb-h">
              A few <em className="serif-em">practical</em> things.
            </h1>
            <div className="onb-prefs">
              <fieldset className="field">
                <legend className="label">What do you like doing when you go somewhere?</legend>
                <div className="chip-row">
                  {ACTIVITIES.slice(0, 14).map((a) => {
                    const on = acts.includes(a);
                    return (
                      <button key={a} type="button" className={`chip-btn ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => setActs((x) => (on ? x.filter((y) => y !== a) : [...x, a]))}>
                        {a}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label className="field">
                <span className="label">Where do you usually start from?</span>
                <select className="sel" value={home} onChange={(e) => setHome(e.target.value)}>
                  <option value="">I'd rather not say</option>
                  {Object.entries(DISTRICTS).map(([k, d]) => (
                    <option key={k} value={k}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <fieldset className="seg">
                <legend className="label">Usual budget</legend>
                <div className="seg-row">
                  {[
                    [0, 'Free'],
                    [1, '₹'],
                    [2, '₹₹'],
                    [3, '₹₹₹'],
                  ].map(([v, t]) => (
                    <label key={v} className="seg-opt">
                      <input type="radio" name="budget" checked={budget === v} onChange={() => setBudget(v)} />
                      <span>{t}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
            <div className="onb-actions">
              <button type="button" className="link-btn" onClick={() => setStep(0)}>
                Back
              </button>
              <button type="button" className="btn btn--ink btn--lg" onClick={finish}>
                {favs[0] ? `Show me places to ${moodById[favs[0]].name}` : 'Start discovering'} <Arrow />
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
