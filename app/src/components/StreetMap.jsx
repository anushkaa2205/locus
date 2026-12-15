import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// The practical street map (OpenStreetMap tiles), tinted to the active mood.
// items: [{ place, label }]  label = text inside the pin (match %, stop number)
export default function StreetMap({ items = [], route = null, selectedId = null, onSelect, userLoc = null, className = '', ariaLabel = 'Street map', fitKey, interactive = true }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const routeLayer = useRef(null);
  const meLayer = useRef(null);
  const onSel = useRef(onSelect);
  onSel.current = onSelect;

  useEffect(() => {
    const m = L.map(el.current, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: interactive,
      dragging: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
      keyboard: interactive,
      center: [19.02, 72.84],
      zoom: 12,
      minZoom: 10,
      maxZoom: 18,
      maxBounds: [
        [18.7, 72.5],
        [19.5, 73.2],
      ],
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(m);
    if (interactive) L.control.zoom({ position: 'bottomright' }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    routeLayer.current = L.layerGroup().addTo(m);
    meLayer.current = L.layerGroup().addTo(m);
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      m.remove();
      map.current = null;
    };
  }, [interactive]);

  // markers
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    layer.current.clearLayers();
    items.forEach(({ place, label }) => {
      const sel = place.id === selectedId;
      const icon = L.divIcon({
        className: `sm-marker ${sel ? 'is-sel' : ''}`,
        html: `<span class="sm-pin"><b>${label ?? ''}</b></span><span class="sm-name">${escapeHtml(place.name)}</span>`,
        iconSize: [32, 32],
        iconAnchor: [16, 38],
      });
      const mk = L.marker([place.lat, place.lon], { icon, title: place.name, alt: place.name, keyboard: interactive, zIndexOffset: sel ? 1000 : 0, riseOnHover: true });
      if (onSel.current) mk.on('click', () => onSel.current?.(place.id));
      mk.addTo(layer.current);
    });
  }, [items, selectedId, interactive]);

  // route
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    routeLayer.current.clearLayers();
    if (!route || route.length < 2) return;
    const pts = route.map((p) => [p.lat, p.lon]);
    L.polyline(pts, { className: 'sm-route-halo', weight: 9 }).addTo(routeLayer.current);
    L.polyline(pts, { className: 'sm-route', weight: 4, dashArray: '2 10', lineCap: 'round' }).addTo(routeLayer.current);
  }, [route]);

  // user location
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    meLayer.current.clearLayers();
    if (!userLoc) return;
    L.marker([userLoc.lat, userLoc.lon], {
      icon: L.divIcon({ className: 'sm-me', html: '<span></span>', iconSize: [22, 22], iconAnchor: [11, 11] }),
      title: userLoc.label || 'Your starting point',
      keyboard: false,
      interactive: false,
    }).addTo(meLayer.current);
  }, [userLoc]);

  // frame what matters when the set changes
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const pts = (route?.length ? route : items.map((i) => i.place)).map((p) => [p.lat, p.lon]);
    if (userLoc) pts.push([userLoc.lat, userLoc.lon]);
    if (pts.length === 1) m.setView(pts[0], 15, { animate: false });
    else if (pts.length > 1) m.fitBounds(pts, { padding: [48, 48], maxZoom: 15, animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  // fly to the selected place
  useEffect(() => {
    const m = map.current;
    if (!m || !selectedId) return;
    const it = items.find((i) => i.place.id === selectedId);
    if (it) m.panTo([it.place.lat, it.place.lon], { animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return <div ref={el} className={`street ${className}`} role="region" aria-label={ariaLabel} />;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
