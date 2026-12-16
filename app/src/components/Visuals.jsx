import { ATTRS } from '../data/moods.js';

// A bundle of contour lines that closes one section and opens the next.
export function ContourEdge({ from = 'var(--r6)', to = 'var(--r3)', flip = false, lines = 5 }) {
  const wave = (o) => {
    const y = 60 + o;
    return `M0 ${y} C 240 ${y - 46 - o * 0.6}, 420 ${y + 40}, 720 ${y - 8} S 1200 ${y - 52 + o * 0.4}, 1440 ${y + 6}`;
  };
  return (
    <div className={`contour-edge ${flip ? 'is-flip' : ''}`} aria-hidden="true" style={{ background: from }}>
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d={`${wave(0)} L1440 120 L0 120 Z`} fill={to} />
        {Array.from({ length: lines }, (_, i) => (
          <path key={i} d={wave(-(i + 1) * 9)} fill="none" stroke="var(--ink)" strokeOpacity={0.5 - i * 0.08} strokeWidth={i === 2 ? 1.6 : 1} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </div>
  );
}

// Closed smooth curve through points (Catmull-Rom -> cubic Bezier)
function smoothClosed(pts) {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(2)} ${c1[1].toFixed(2)}, ${c2[0].toFixed(2)} ${c2[1].toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d + 'Z';
}

// A place's five readings drawn as a little summit seen from above.
export function Fingerprint({ attrs, size = 220, labels = false, ramp }) {
  const c = 100;
  const levels = 6;
  const shape = (k) =>
    ATTRS.map((a, i) => {
      const ang = -Math.PI / 2 + (i / ATTRS.length) * Math.PI * 2;
      const r = (14 + 72 * (0.25 + 0.75 * attrs[a.key])) * (1 - k / levels);
      const ox = Math.cos(-0.6) * k * 2.2;
      const oy = Math.sin(-0.6) * k * 2.2;
      return [c + ox + Math.cos(ang) * r, c + oy + Math.sin(ang) * r];
    });
  return (
    <svg className="fingerprint" width={size} height={size} viewBox={labels ? '-64 -30 328 260' : '-24 -24 248 248'} role="img" aria-label={ATTRS.map((a) => `${a.label} ${Math.round(attrs[a.key] * 100)}`).join(', ')}>
      {labels &&
        ATTRS.map((a, i) => {
          const ang = -Math.PI / 2 + (i / ATTRS.length) * Math.PI * 2;
          return <line key={a.key} x1={c} y1={c} x2={c + Math.cos(ang) * 92} y2={c + Math.sin(ang) * 92} className="fp-spoke" />;
        })}
      {Array.from({ length: levels }, (_, k) => (
        <path
          key={k}
          d={smoothClosed(shape(k))}
          fill={ramp ? ramp[5 - k] : `var(--r${5 - k})`}
          stroke="var(--ink)"
          strokeWidth={k === 3 ? 1.6 : 0.9}
          style={{ transition: 'd 600ms cubic-bezier(.16,1,.3,1)' }}
        />
      ))}
      {labels &&
        ATTRS.map((a, i) => {
          const ang = -Math.PI / 2 + (i / ATTRS.length) * Math.PI * 2;
          const cx = Math.cos(ang);
          // labels sit outside the widest contour, anchored away from the shape
          const anchor = cx > 0.3 ? 'start' : cx < -0.3 ? 'end' : 'middle';
          const lx = c + cx * 100;
          return (
            <text key={a.key} x={lx} y={c + Math.sin(ang) * 104 - 2} textAnchor={anchor} className="fp-label">
              {a.label}
              <tspan x={lx} dy="15" className="fp-val">
                {Math.round(attrs[a.key] * 100)}
              </tspan>
            </text>
          );
        })}
    </svg>
  );
}

// Reading bars: the place's value against the target tick.
export function Readings({ attrs, target }) {
  return (
    <dl className="readings">
      {ATTRS.map((a) => (
        <div key={a.key} className="reading">
          <dt>{a.label}</dt>
          <dd>
            <span className="reading-bar" style={{ '--v': attrs[a.key], '--t': target?.[a.key] ?? -1 }}>
              <span className="reading-fill" />
              {target && <span className="reading-target" />}
            </span>
            <span className="reading-num">{Math.round(attrs[a.key] * 100)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

// A place's picture: a photograph of the real subject nearest to it, otherwise its reading plate.
export function PlacePlate({ place, sizes = '(max-width: 860px) 92vw, 30vw', lazy = true, small = false, ramp }) {
  if (place.photo) {
    return (
      <img
        className="plate-img"
        src={small ? place.photoSm : place.photo}
        srcSet={small ? undefined : `${place.photoSm} 720w, ${place.photo} 1400w`}
        sizes={small ? undefined : sizes}
        alt={`Photograph: ${place.photoSubject}`}
        loading={lazy ? 'lazy' : undefined}
        decoding="async"
        width="700"
        height="460"
      />
    );
  }
  const bands = ramp || Array.from({ length: 6 }, (_, k) => `var(--r${k})`);
  // thumbnails: the mood's colour chip, the same object as the mood keys
  if (small) {
    const stops = bands.slice(0, 6).map((c, k) => `${c} ${(k * 100) / 6}% ${((k + 1) * 100) / 6}%`);
    return <span className="plate-swatch" aria-hidden="true" style={{ background: `linear-gradient(0deg, ${stops.join(', ')})` }} />;
  }
  // no photograph: the place's own five readings, drawn large and labelled, with its spot code
  return (
    <span className="plate-reading" role="img" aria-label={`${place.name}: ${ATTRS.map((a) => `${a.label} ${Math.round(place.attrs[a.key] * 100)}`).join(', ')}`}>
      <span className="plate-code" aria-hidden="true">
        {place.code}
      </span>
      <Fingerprint attrs={place.attrs} size={260} labels ramp={ramp} />
    </span>
  );
}
