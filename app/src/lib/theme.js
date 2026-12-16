// LOCUS dark-first theme (UI/UX handoff §12.2).
// Neutrals are fixed: obsidian ground, elevated surface, warm ivory text,
// muted grey, atmospheric violet as the interactive accent, sage for nature.
// A mood only lends a restrained hue to data, highlights and the relief.

export const THEME = {
  obsidian: '#111318',
  surface: '#1D222B',
  ivory: '#F1EEE6',
  muted: '#A8A8AD',
  violet: '#A99AEF',
  sage: '#829A8B',
  deep: '#0B0C10',
};

const toRgb = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
// mix(a, b, t): t = share of b
export const mix = (a, b, t) => {
  const A = toRgb(a);
  const B = toRgb(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};

// The seven CSS steps the stylesheets read (--r0 … --r6, --ink), re-cast for a dark ground.
//   r6  page ground          r5  elevated surface / soft tint
//   r4  mid surface          r3  data fill
//   r2  mood accent          r1  light mood accent (italic words, scores)
//   r0  deepest shade        ink warm ivory text
export function uiTokens(mood) {
  const r = mood.ramp;
  return {
    r0: THEME.deep,
    r1: mix(r[5], r[4], 0.35),
    r2: r[4],
    r3: mix(r[3], r[4], 0.25),
    // grounds stay neutral: the mood never tints the interface, only its data
    r4: '#262B36',
    r5: THEME.surface,
    r6: THEME.obsidian,
    ink: THEME.ivory,
  };
}

// The relief: obsidian sea, dark lowlands, summits that glow in the mood's hue.
// Index order matches the shader: 0 = summit … 5 = low ground, 6 = sea / sky.
export function reliefPalette(mood) {
  const r = mood.ramp;
  return {
    ramp: [
      r[4],
      mix(r[3], r[4], 0.5),
      r[3],
      mix(r[2], THEME.surface, 0.25),
      mix(r[1], THEME.surface, 0.45),
      mix(r[1], THEME.surface, 0.78),
      THEME.obsidian,
    ],
    ink: THEME.ivory,
  };
}
