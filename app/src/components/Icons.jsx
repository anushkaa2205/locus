// One stroke family: 24 grid, 1.75 stroke, round joins.
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const Arrow = (p) => (
  <svg {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const Close = (p) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const Plus = (p) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const Bookmark = ({ filled, ...p }) => (
  <svg {...base} {...p}>
    <path d="M6.5 4h11v16l-5.5-4-5.5 4z" fill={filled ? 'currentColor' : 'none'} />
  </svg>
);
export const Play = (p) => (
  <svg {...base} {...p}>
    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
  </svg>
);
export const Pause = (p) => (
  <svg {...base} {...p}>
    <path d="M8.5 5.5v13M15.5 5.5v13" />
  </svg>
);
export const Reset = (p) => (
  <svg {...base} {...p}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4" />
  </svg>
);
export const Peak = (p) => (
  <svg {...base} {...p}>
    <path d="M3 19l6-10 4 6 2.5-3.5L21 19z" />
  </svg>
);
export const Layers = (p) => (
  <svg {...base} {...p}>
    <path d="M12 4l8.5 4.5L12 13 3.5 8.5z" />
    <path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5" />
  </svg>
);
export const Route = (p) => (
  <svg {...base} {...p}>
    <circle cx="6" cy="18" r="2.2" />
    <circle cx="18" cy="6" r="2.2" />
    <path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8" />
  </svg>
);
export const Board = (p) => (
  <svg {...base} {...p}>
    <rect x="3.5" y="3.5" width="7" height="9" rx="1.5" />
    <rect x="13.5" y="3.5" width="7" height="5" rx="1.5" />
    <rect x="13.5" y="11.5" width="7" height="9" rx="1.5" />
    <rect x="3.5" y="15.5" width="7" height="5" rx="1.5" />
  </svg>
);
export const Gem = (p) => (
  <svg {...base} {...p}>
    <path d="M6 4h12l3 5-9 11L3 9z" />
    <path d="M3 9h18M9 4l3 16 3-16" />
  </svg>
);
export const Menu = (p) => (
  <svg {...base} {...p}>
    <path d="M4 8h16M4 16h16" />
  </svg>
);

export const Spark = (p) => (
  <svg {...base} {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
  </svg>
);
export const Pin = (p) => (
  <svg {...base} {...p}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const Clock = (p) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
export const Search = (p) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
);
export const Grid = (p) => (
  <svg {...base} {...p}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </svg>
);
export const MapIcon = (p) => (
  <svg {...base} {...p}>
    <path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5l-5.5 2.5-6-2.5-5.5 2.5z" />
    <path d="M9 4v13.5M15 6.5V20" />
  </svg>
);
export const Share = (p) => (
  <svg {...base} {...p}>
    <path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" />
    <path d="M5 13v6h14v-6" />
  </svg>
);
export const Check = (p) => (
  <svg {...base} {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
export const Flag = (p) => (
  <svg {...base} {...p}>
    <path d="M5.5 21V4.5M5.5 4.5h11l-2 4 2 4h-11" />
  </svg>
);
export const Edit = (p) => (
  <svg {...base} {...p}>
    <path d="M4.5 19.5l1-4 10-10 3 3-10 10z" />
    <path d="M13.5 7.5l3 3" />
  </svg>
);
export const Trash = (p) => (
  <svg {...base} {...p}>
    <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />
  </svg>
);
export const Camera = (p) => (
  <svg {...base} {...p}>
    <path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);
export const Lock = (p) => (
  <svg {...base} {...p}>
    <rect x="5" y="10.5" width="14" height="10" rx="2" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
);
export const Globe = (p) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z" />
  </svg>
);
export const Shield = (p) => (
  <svg {...base} {...p}>
    <path d="M12 3.5l7 2.5v5.5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z" />
    <path d="M9 12l2.2 2.2L15.5 10" />
  </svg>
);
export const Footprints = (p) => (
  <svg {...base} {...p}>
    <path d="M7 14.5c-1.7 0-2.5-1.8-2.5-4.5S5.6 4.5 7.5 4.5 10 6.8 9.8 9.5 8.7 14.5 7 14.5zM5.5 17.5c0 1.4.7 2.5 2 2.5s1.9-1.1 1.8-2.5" />
    <path d="M17 18.5c-1.7 0-2.8-5-3-7.5s.6-5.5 2.5-5.5 3 2.8 3 5.5-.8 7.5-2.5 7.5z" />
  </svg>
);

export function Mark({ size = 28 }) {
  // Contour rings around an off-centre summit
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <ellipse cx="16" cy="16.5" rx="14.5" ry="13.5" stroke="currentColor" strokeWidth="1.6" />
      <ellipse cx="17.2" cy="15.3" rx="10" ry="9" stroke="currentColor" strokeWidth="1.6" />
      <ellipse cx="18.4" cy="14.2" rx="5.6" ry="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="19.3" cy="13.4" r="2" fill="currentColor" />
    </svg>
  );
}
