import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { cityById, DEFAULT_CITY } from '../data/cities/index.js';
import { useCity } from '../state.js';

const boundsOf = (c) => [
  [c.bbox.latMin - 0.25, c.bbox.lonMin - 0.25],
  [c.bbox.latMax + 0.25, c.bbox.lonMax + 0.25],
];

// The practical street map (OpenStreetMap tiles), darkened to the night atlas.
// items: [{ place, label }]  label = text inside the pin (match %, stop number)
// around: { lat, lon, radiusKm } for "near me": the map is free to go anywhere and draws the circle.
export default function StreetMap({ items = [], route = null, selectedId = null, onSelect, userLoc = null, around = null, className = '', ariaLabel = 'Street map', fitKey, fitTo = null, interactive = true }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const routeLayer = useRef(null);
  const meLayer = useRef(null);
  const onSel = useRef(onSelect);
  onSel.current = onSelect;
  // the city on screen: the places shown decide, else the one being browsed
  const current = useCity();
  const first = route?.[0] || items[0]?.place;
  const city = cityById[first?.cityId] || current || cityById[DEFAULT_CITY];
  // outside a LOCUS city (near me, or a place found on OpenStreetMap) the map is not fenced in
  const free = !!around || (!!first && !cityById[first.cityId]);
  const cityRef = useRef(city);
  cityRef.current = city;
  const startRef = useRef(null);
  startRef.current = around ? { center: [around.lat, around.lon], zoom: 14 } : free && first ? { center: [first.lat, first.lon], zoom: 15 } : null;
  const circleLayer = useRef(null);

  useEffect(() => {
    const m = L.map(el.current, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: interactive,
      dragging: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
      keyboard: interactive,
      center: startRef.current?.center || cityRef.current.center,
      zoom: startRef.current?.zoom || cityRef.current.zoom,
      minZoom: startRef.current ? 3 : 10,
      maxZoom: 18,
      maxBounds: startRef.current ? undefined : boundsOf(cityRef.current),
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(m);
    if (interactive) L.control.zoom({ position: 'bottomright' }).addTo(m);
    circleLayer.current = L.layerGroup().addTo(m);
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

  // another city: move the frame there (or lift the fence for near me)
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (free) {
      m.setMaxBounds(null);
      m.setMinZoom(3);
      return;
    }
    m.setMinZoom(10);
    m.setMaxBounds(boundsOf(city));
    if (!items.length && !route?.length) m.setView(city.center, city.zoom, { animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city.id, free]);

  // the near-me circle
  const aroundKey = around ? `${around.lat},${around.lon},${around.radiusKm}` : '';
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    circleLayer.current.clearLayers();
    if (!around) return;
    L.circle([around.lat, around.lon], { radius: around.radiusKm * 1000, className: 'sm-radius', interactive: false }).addTo(circleLayer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aroundKey]);

  // markers
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    layer.current.clearLayers();
    items.forEach(({ place, label, minor }) => {
      const sel = place.id === selectedId;
      // weaker matches drop to small dots so the strong ones stay legible where pins crowd
      const small = minor && !sel;
      const icon = L.divIcon({
        className: `sm-marker ${sel ? 'is-sel' : ''} ${small ? 'sm-marker--minor' : ''}`,
        html: small ? `<span class="sm-dot"></span><span class="sm-name">${escapeHtml(place.name)}</span>` : `<span class="sm-pin"><b>${label ?? ''}</b></span><span class="sm-name">${escapeHtml(place.name)}</span>`,
        iconSize: small ? [14, 14] : [32, 32],
        iconAnchor: small ? [7, 7] : [16, 38],
      });
      const mk = L.marker([place.lat, place.lon], { icon, title: place.name, alt: place.name, keyboard: interactive, zIndexOffset: sel ? 1000 : small ? -500 : 0, riseOnHover: true });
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
    const pts = (route?.length ? route : fitTo?.length ? fitTo : items.map((i) => i.place)).map((p) => [p.lat, p.lon]);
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
