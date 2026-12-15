import { COAST, BOUNDS } from '../data/mumbai.js';

// Still map for browsers without WebGL: coastline plus stepped rings per match.
export default function FallbackMap({ ranked }) {
  const W = BOUNDS.x1 - BOUNDS.x0;
  const H = BOUNDS.y1 - BOUNDS.y0;
  const d = COAST.map(([x, y], i) => `${i ? 'L' : 'M'}${(x - BOUNDS.x0).toFixed(3)} ${(y - BOUNDS.y0).toFixed(3)}`).join(' ') + 'Z';
  return (
    <svg className="fallback-map" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width={W} height={H} fill="var(--r6)" />
      <path d={d} fill="var(--r5)" stroke="var(--ink)" strokeWidth="0.008" />
      {ranked.map(({ place, match }) =>
        Array.from({ length: Math.round(match * 9) }, (_, k) => (
          <circle
            key={`${place.id}-${k}`}
            cx={place.x - BOUNDS.x0}
            cy={place.y - BOUNDS.y0}
            r={0.03 + (Math.round(match * 9) - k) * 0.018}
            fill={`var(--r${Math.max(0, 5 - Math.floor((k / 9) * 6))})`}
            stroke="var(--ink)"
            strokeWidth="0.004"
          />
        ))
      )}
    </svg>
  );
}
