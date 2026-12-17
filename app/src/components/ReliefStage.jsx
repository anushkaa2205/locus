import { useEffect, useMemo, useRef, useState } from 'react';
import { Relief, webglAvailable } from '../three/Relief.js';
import { PLACES, cityPlaces } from '../data/places.js';
import { cityById, DEFAULT_CITY } from '../data/cities/index.js';
import { rank } from '../lib/match.js';
import { useMood, useCity } from '../state.js';
import { prefersReducedMotion } from '../lib/motion.js';
import FallbackMap from './FallbackMap.jsx';

/**
 * The live relief. Children receive nothing; markers are rendered from `markers`:
 *  [{ id, kind: 'callout'|'label'|'dot', ... }] and positioned every frame.
 */
export default function ReliefStage({
  view = 'hero',
  interactive = false,
  markerCount = 6,
  selectedId = null,
  highlights = null,
  onSelect,
  onReady,
  places: placesProp = null,
  city: cityProp = null,
  matchOverride = null,
  className = '',
  ariaLabel,
  route = null,
  mood: moodProp = null, // a demo mood that overrides the page's (landing showcase)
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const reliefRef = useRef(null);
  const markerRefs = useRef({});
  const routeRef = useRef(null);
  const [gl] = useState(() => webglAvailable());
  const ctx = useMood();
  const mood = moodProp || ctx.mood;
  const target = moodProp ? moodProp.target : ctx.target;
  const current = useCity();
  // the city drawn: the one asked for, else the one being browsed, else a preview of the first
  const city = cityProp || current || cityById[DEFAULT_CITY];
  const all = useMemo(() => cityPlaces(city.id), [city.id]);
  const places = placesProp || all;

  const ranked = useMemo(() => rank(target, { mood, places: all.filter((p) => !p.archived) }), [target, mood, all]);
  const matches = useMemo(() => {
    if (matchOverride) return matchOverride;
    const m = {};
    ranked.forEach(({ place, match }) => {
      m[place.id] = match;
    });
    return m;
  }, [ranked, matchOverride]);
  const shown = useMemo(() => {
    const list = matchOverride
      ? places.filter((p) => matchOverride[p.id] > 0).map((p) => ({ place: p, match: matchOverride[p.id] }))
      : ranked.filter((r) => places.includes(r.place));
    const top = list.slice(0, markerCount);
    if (selectedId && !top.some((r) => r.place.id === selectedId)) {
      const s = list.find((r) => r.place.id === selectedId);
      if (s) top.push(s);
    }
    return top;
  }, [ranked, markerCount, selectedId, places, matchOverride]);

  // create / dispose
  useEffect(() => {
    if (!gl) return;
    const relief = new Relief(canvasRef.current, { places: all, geo: city.geo, mood, view, reducedMotion: prefersReducedMotion() });
    reliefRef.current = relief;
    const ro = new ResizeObserver(() => relief.resize());
    ro.observe(wrapRef.current);
    const io = new IntersectionObserver(([e]) => relief.setRunning(e.isIntersecting), { threshold: 0 });
    io.observe(wrapRef.current);
    onReady?.(relief);
    return () => {
      ro.disconnect();
      io.disconnect();
      relief.dispose();
      reliefRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, city.id]);

  useEffect(() => {
    reliefRef.current?.setMood(mood);
  }, [mood]);

  useEffect(() => {
    const r = reliefRef.current;
    if (!r) return;
    const order = Object.entries(matches)
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);
    r.setMatches(matches, { order });
    const lead = PLACES.find((q) => q.id === order[0]);
    if (lead && view === 'hero') r.focusHero(lead.x, lead.y);
  }, [matches, gl, city.id]);

  useEffect(() => {
    const r = reliefRef.current;
    if (!r) return;
    const hl = { ...(highlights || {}) };
    if (selectedId) hl[selectedId] = 1;
    r.setHighlights(hl);
  }, [highlights, selectedId, gl, city.id]);

  useEffect(() => {
    const r = reliefRef.current;
    if (r && view !== r.view) r.setView(view);
  }, [view]);

  // position markers every frame without re-rendering React
  useEffect(() => {
    const r = reliefRef.current;
    if (!r) return;
    const sizes = new Map();
    return r.onFrame((relief) => {
      // keep labels clear of UI layered over the map (copy, legend, cards)
      if (!wrapRef.current) return; // a last frame can land after unmount
      const wr = wrapRef.current.getBoundingClientRect();
      const host = wrapRef.current.parentElement;
      const placed = [...host.querySelectorAll('[data-reserve]')].map((n) => {
        const b = n.getBoundingClientRect();
        if (!b.width || !b.height) return null;
        return { x0: b.left - wr.left - 8, x1: b.right - wr.left + 8, y0: b.top - wr.top - 8, y1: b.bottom - wr.top + 8 };
      }).filter(Boolean);
      if (routeRef.current) {
        const pts = (route || [])
          .map((id) => PLACES.find((q) => q.id === id))
          .filter(Boolean)
          .map((pl) => {
            const st = relief.state.find((q) => q.id === pl.id);
            return relief.project(pl.x, pl.y, st ? st.z : 0);
          });
        routeRef.current.setAttribute('d', pts.length > 1 ? pts.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ') : '');
      }
      const order = selectedId ? [...shown].sort((x, y) => (y.place.id === selectedId) - (x.place.id === selectedId)) : shown;
      for (const { place } of order) {
        const el = markerRefs.current[place.id];
        if (!el) continue;
        const s = relief.state.find((q) => q.id === place.id);
        const p = relief.project(place.x, place.y, s ? s.z : 0);
        const off = p.behind || p.x < -40 || p.x > relief.size.w + 40 || p.y < -40 || p.y > relief.size.h + 40;
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        el.style.visibility = off ? 'hidden' : 'visible';
        // hide a label that would sit on a higher-ranked one; its pin stays
        let sz = sizes.get(place.id);
        if (!sz) {
          const lab = el.querySelector('.marker-label');
          sz = lab ? { w: lab.offsetWidth, h: lab.offsetHeight } : { w: 0, h: 0 };
          if (sz.w) sizes.set(place.id, sz);
        }
        const W = relief.size.w;
        const flip = p.x + 20 + sz.w > W;
        el.classList.toggle('is-flip', flip);
        // on narrow stages neither side fits: slide the label back inside the edge
        const left = flip ? p.x - 12 - sz.w : p.x + 12;
        let nudge = left < 8 ? 8 - left : left + sz.w > W - 8 ? W - 8 - left - sz.w : 0;
        const boxAt = (n) => ({ x0: left + n - 4, x1: left + n + sz.w + 4, y0: p.y - 14 - sz.h, y1: p.y + 6 });
        const hits = (bx) => placed.filter((b) => bx.x0 < b.x1 && bx.x1 > b.x0 && bx.y0 < b.y1 && bx.y1 > b.y0);
        let box = boxAt(nudge);
        // blocked by a control or a higher label: try sliding past it while the label still reaches its pin
        const blocker = !off && hits(box)[0];
        if (blocker) {
          const right = blocker.x1 + 4 - left;
          const leftward = blocker.x0 - 4 - sz.w - left;
          for (const n of [right, leftward]) {
            const bx = boxAt(n);
            const reach = bx.x0 <= p.x + 4 && bx.x1 >= p.x - 4;
            if (reach && bx.x0 >= 4 && bx.x1 <= W - 4 && !hits(bx).length) {
              nudge = n;
              box = bx;
              break;
            }
          }
        }
        el.style.setProperty('--nudge', `${nudge.toFixed(1)}px`);
        const hit = !off && hits(box).length > 0;
        const sel = place.id === selectedId;
        el.classList.toggle('is-quiet', hit && !sel);
        el.style.zIndex = sel ? 60 : hit ? 1 : 50 - order.indexOf(order.find((o) => o.place.id === place.id));
        if (!off && (!hit || sel)) placed.push(box);
      }
    });
  }, [shown, gl, selectedId, route, city.id]);

  // pointer: parallax on hero, pan + zoom on explore
  useEffect(() => {
    const el = wrapRef.current;
    const r = reliefRef.current;
    if (!el || !r) return;
    let drag = null;
    const move = (e) => {
      const b = el.getBoundingClientRect();
      r.setPointer(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1);
      if (drag && interactive) {
        r.pan(e.clientX - drag.x, e.clientY - drag.y);
        drag = { x: e.clientX, y: e.clientY };
      }
    };
    const down = (e) => {
      if (!interactive || e.target.closest('button,a')) return;
      drag = { x: e.clientX, y: e.clientY };
      el.setPointerCapture?.(e.pointerId);
      el.dataset.dragging = 'true';
    };
    const up = () => {
      drag = null;
      delete el.dataset.dragging;
    };
    const wheel = (e) => {
      if (!interactive) return;
      e.preventDefault();
      r.zoom(Math.exp(e.deltaY * 0.0012));
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('wheel', wheel);
    };
  }, [interactive, gl, city.id]);

  const top = shown[0];

  return (
    <div ref={wrapRef} className={`relief ${interactive ? 'is-interactive' : ''} ${className}`} role="img" aria-label={ariaLabel}>
      {gl ? <canvas ref={canvasRef} className="relief-canvas" /> : <FallbackMap ranked={shown} outline={city.geo.outline} />}
      {gl && (
        <div className="markers">
          {route && (
            <svg className="route-layer" aria-hidden="true">
              <path ref={routeRef} className="route-line" />
            </svg>
          )}
          {shown.map(({ place, match }, i) => {
            const pct = Math.round(match * 100);
            const isTop = view === 'hero' && i === 0;
            const sel = place.id === selectedId;
            const Tag = onSelect ? 'button' : 'div';
            return (
              <Tag
                key={place.id}
                ref={(n) => (markerRefs.current[place.id] = n)}
                className={`marker ${isTop ? 'marker--top' : ''} ${sel ? 'is-selected' : ''}`}
                {...(onSelect
                  ? { type: 'button', onClick: () => onSelect(place.id), 'aria-pressed': sel, 'aria-label': `${place.name}, ${place.district}, ${pct}% match` }
                  : { 'aria-hidden': true })}
              >
                <span className="marker-pin" />
                <span className="marker-label">
                  <span className="marker-code">{place.code}</span>
                  <span className="marker-name">{place.name}</span>
                  {isTop && <span className="marker-district">{place.district}</span>}
                  <span className="marker-pct">{pct}</span>
                </span>
              </Tag>
            );
          })}
        </div>
      )}
      {!gl && top && <span className="sr-only">Best match: {top.place.name}</span>}
    </div>
  );
}
