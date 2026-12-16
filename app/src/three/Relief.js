import * as THREE from 'three';
import gsap from 'gsap';
import { BOUNDS } from '../data/cities/index.js';
import { reliefPalette } from '../lib/theme.js';

const MAXP = 64;
const W = BOUNDS.x1 - BOUNDS.x0;
const H = BOUNDS.y1 - BOUNDS.y0;
const CX = BOUNDS.x0 + W / 2;
const CY = BOUNDS.y0 + H / 2;
export const AMP = 0.46; // world height of a 100% match

// Land mask from a city's geometry (map units): the outline is land, lakes and rivers are water.
function makeMask({ outline, lakes = [], rivers = [] }) {
  const res = 900;
  const cw = Math.round(res * (W / H));
  const ch = res;
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d');
  const tx = (x) => ((x - BOUNDS.x0) / W) * cw;
  const ty = (y) => ((y - BOUNDS.y0) / H) * ch;
  const paint = (blur) => {
    const l = document.createElement('canvas');
    l.width = cw;
    l.height = ch;
    const g = l.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, cw, ch);
    g.filter = `blur(${blur}px)`;
    g.fillStyle = '#fff';
    g.beginPath();
    outline.forEach(([x, y], i) => (i ? g.lineTo(tx(x), ty(y)) : g.moveTo(tx(x), ty(y))));
    g.closePath();
    g.fill();
    g.fillStyle = '#000';
    for (const lk of lakes) {
      g.beginPath();
      g.ellipse(tx(lk.c[0]), ty(lk.c[1]), (lk.rx / W) * cw, (lk.ry / H) * ch, lk.rot, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = '#000';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const rv of rivers) {
      g.lineWidth = Math.max(7, ((rv.w * 2) / W) * cw); // rivers drawn wider than life, as on a printed map
      g.beginPath();
      rv.pts.forEach(([x, y], i) => (i ? g.lineTo(tx(x), ty(y)) : g.moveTo(tx(x), ty(y))));
      g.stroke();
    }
    return g.getImageData(0, 0, cw, ch).data;
  };
  const sharp = paint(2.5);
  const wide = paint(38);
  const img = ctx.createImageData(cw, ch);
  for (let i = 0; i < sharp.length; i += 4) {
    img.data[i] = sharp[i];
    img.data[i + 1] = wide[i];
    img.data[i + 2] = 0;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

const NOISE = /* glsl */ `
  vec2 hash2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return -1.0 + 2.0*fract(sin(p)*43758.5453123); }
  float gnoise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(dot(hash2(i), f), dot(hash2(i+vec2(1,0)), f-vec2(1,0)), u.x),
               mix(dot(hash2(i+vec2(0,1)), f-vec2(0,1)), dot(hash2(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y);
  }
  float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*gnoise(p); p*=2.03; a*=0.5; } return s; }
  float smax(float a, float b, float k){ float h = clamp(0.5+0.5*(b-a)/k, 0.0, 1.0); return mix(a,b,h) + k*h*(1.0-h); }
`;

const VERT = /* glsl */ `
  #define MAXP ${MAXP}
  uniform sampler2D uMask;
  uniform vec4 uPlaces[MAXP];
  uniform int uCount;
  uniform float uAmp;
  uniform float uTime;
  uniform vec2 uCenter;
  uniform vec4 uBounds;
  varying float vH;
  varying float vLand;
  varying float vShelf;
  varying float vGlow;
  varying vec3 vWorld;
  varying vec2 vMap;
  ${NOISE}
  void main(){
    vec2 m = vec2(uCenter.x + position.x, uCenter.y - position.y);
    vec2 uv = vec2((m.x - uBounds.x)/uBounds.z, 1.0 - (m.y - uBounds.y)/uBounds.w);
    vec4 mk = texture2D(uMask, uv);
    float land = smoothstep(0.2, 0.8, mk.r);
    vec2 w = m + 0.035*vec2(fbm(m*5.0), fbm(m*5.0 + 9.1));
    float base = (0.02 + 0.07*(0.5 + 0.5*fbm(m*2.6 + 3.0))) * smoothstep(0.45, 1.0, mk.g);
    float hp = 0.0;
    float hmax = 0.0; // the true highest peak here: smax drifts upward over many places
    float glow = 0.0;
    for(int i=0;i<MAXP;i++){
      if(i>=uCount) break;
      vec4 pl = uPlaces[i];
      vec2 d = w - pl.xy;
      float r = 0.11 + 0.11*pl.z;
      float g = exp(-dot(d,d)/(r*r));
      hp = smax(hp, pl.z*g, 0.09);
      hmax = max(hmax, pl.z*g);
      glow = max(glow, pl.w * exp(-dot(d,d)/(0.11*0.11)));
    }
    // keep the smooth blend between peaks, but drop its drift where no peak stands (lakes, rivers)
    hp = min(hp, hmax * 1.6) * smoothstep(0.12, 0.55, mk.g);
    hmax *= smoothstep(0.12, 0.55, mk.g);
    float h = smax(base*land, hp, 0.04);
    vH = h;
    vLand = max(land, smoothstep(0.04, 0.09, hmax));
    vShelf = mk.g;
    vGlow = glow;
    vMap = m;
    vec3 p = position;
    p.z = h*uAmp - (1.0-vLand)*0.006;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uRamp[7];
  uniform vec3 uInk;
  uniform float uTime;
  uniform vec3 uFog;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uHatch;
  varying float vH;
  varying float vLand;
  varying float vShelf;
  varying float vGlow;
  varying vec3 vWorld;
  varying vec2 vMap;

  // t: 0 = low ground (pale), 1 = summit (deep)
  vec3 ramp(float t){
    float i = floor(clamp(t, 0.0, 1.0) * 5.0 + 0.5);
    vec3 c = uRamp[5];
    for(int k=0;k<6;k++){ if(float(k)==i) c = uRamp[5-k]; }
    return c;
  }
  float line(float v, float w){
    float f = abs(fract(v - 0.5) - 0.5);
    float fw = fwidth(v);
    return 1.0 - smoothstep(fw*(w-0.5), fw*(w+0.5), f);
  }
  void main(){
    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    vec3 L = normalize(vec3(-0.55, 0.75, -0.35));
    float shade = clamp(0.72 + 0.5*dot(n, L), 0.45, 1.15);

    // land: stepped hypsometric bands, every 10% of match one band
    float step10 = floor(vH*10.0);
    vec3 land = ramp(step10/9.0);
    land *= mix(1.0, shade, 0.85);
    float c1 = line(vH*10.0, 1.0) * step(0.02, vH);
    float c5 = line(vH*2.0, 2.2) * step(0.02, vH);
    land = mix(land, uInk, max(c1*0.18, c5*0.42) * vLand);

    // hatching where a reading is being inspected
    float hatch = line((vMap.x + vMap.y)*90.0, 1.4);
    land = mix(land, uInk, hatch * smoothstep(0.25, 0.6, vGlow) * 0.3 * uHatch);

    // sea: deep ground, drifting depth lines off the coast
    float depth = vShelf;
    vec3 sea = mix(uRamp[6], mix(uRamp[6], uRamp[5], 0.55), depth);
    float bath = line(depth*7.0 - uTime*0.035, 1.0) * smoothstep(0.02, 0.3, depth) * (1.0 - vLand);
    sea = mix(sea, uRamp[4], bath*0.35);
    // inland water (lakes, rivers: deep inside the shelf) reads darker than the low ground around it
    sea = mix(sea, uRamp[6]*0.72, smoothstep(0.62, 0.9, depth));

    vec3 col = mix(sea, land, vLand);
    float coast = line(vLand*1.0 + 0.5, 1.6) * step(0.05, vLand) * step(vLand, 0.95);
    col = mix(col, uInk, coast*0.55*(1.0 - smoothstep(0.05, 0.1, vH)));

    float dist = length(vWorld - cameraPosition);
    float fog = smoothstep(uFogNear, uFogFar, dist);
    col = mix(col, uFog, fog);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const hex = (h) => new THREE.Color(h);

export class Relief {
  constructor(canvas, { places, geo, mood, view = 'hero', reducedMotion = false }) {
    this.canvas = canvas;
    this.places = places;
    this.reduced = reducedMotion;
    this.view = view;
    this.insetX = 0;
    this.listeners = new Set();
    this.state = places.map((p) => ({ id: p.id, x: p.x, y: p.y, z: 0, w: 0 }));

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.05, 40);
    this.target = new THREE.Vector3();
    this.cam = { theta: 0, phi: 0, dist: 0, tx: 0, tz: 0 }; // spherical rig

    const pal = reliefPalette(mood);
    const ramp = pal.ramp.map(hex);
    this.uniforms = {
      uMask: { value: makeMask(geo) },
      uPlaces: { value: Array.from({ length: MAXP }, () => new THREE.Vector4()) },
      uCount: { value: Math.min(places.length, MAXP) },
      uAmp: { value: AMP },
      uTime: { value: 0 },
      uCenter: { value: new THREE.Vector2(CX, CY) },
      uBounds: { value: new THREE.Vector4(BOUNDS.x0, BOUNDS.y0, W, H) },
      uRamp: { value: ramp },
      uInk: { value: hex(pal.ink) },
      uFog: { value: hex(pal.ramp[6]) },
      uFogNear: { value: 4 },
      uFogFar: { value: 9 },
      uHatch: { value: 1 },
    };
    const seg = window.innerWidth < 700 ? [220, 290] : [380, 500];
    const plane = new THREE.PlaneGeometry(W, H, seg[0], seg[1]);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.uniforms });
    this.mesh = new THREE.Mesh(plane, mat);
    this.mesh.rotation.x = -Math.PI / 2;
    this.scene.add(this.mesh);
    this.scene.background = hex(pal.ramp[6]);

    this.setView(view, true);
    this.pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    this.clock = new THREE.Timer();
    this.running = true;
    this.resize();
    this.tick = this.tick.bind(this);
    this.raf = requestAnimationFrame(this.tick);
  }

  // Map coords (x east, y south) -> world
  toWorld(x, y, h = 0) {
    return new THREE.Vector3(x - CX, h, y - CY);
  }

  setView(view, instant = false) {
    this.view = view;
    if (this.size) this.applyOffset();
    const v =
      view === 'hero'
        ? { tx: 1.2, tz: 2.45, theta: -0.5, phi: 0.66, dist: 4.3 }
        : { tx: 1.25, tz: 2.6, theta: -0.25, phi: 0.95, dist: 5.2 };
    this.home = v;
    if (instant) Object.assign(this.cam, v);
    else gsap.to(this.cam, { ...v, duration: 1.6, ease: 'expo.inOut' });
  }

  // Hero: glide to the current summit and frame it where the copy is not
  // (right of the headline on wide screens, below the controls on tall ones).
  focusHero(x, y) {
    this.heroFocus = { x, y };
    if (this.view !== 'hero') return;
    // wide screens keep the city in frame; tall ones centre the summit exactly
    const wide = this.size && this.size.w / this.size.h > 1.05;
    const tx = wide ? THREE.MathUtils.clamp(x, 0.5, 2.0) : x;
    const tz = wide ? THREE.MathUtils.clamp(y, 1.1, 4.1) : y;
    gsap.to(this.cam, { tx, tz, duration: this.reduced ? 0 : 1.8, ease: 'expo.inOut', overwrite: 'auto' });
  }

  flyTo(x, y, { dist = 2.7, phi = 0.8, theta } = {}) {
    gsap.to(this.cam, {
      tx: x,
      tz: y,
      dist,
      phi,
      theta: theta ?? this.cam.theta,
      duration: this.reduced ? 0 : 1.5,
      ease: 'expo.inOut',
    });
  }

  goHome() {
    gsap.to(this.cam, { ...this.home, duration: this.reduced ? 0 : 1.4, ease: 'expo.inOut' });
  }

  pan(dx, dy) {
    const c = Math.cos(this.cam.theta);
    const s = Math.sin(this.cam.theta);
    const k = this.cam.dist * 0.0016;
    this.cam.tx = THREE.MathUtils.clamp(this.cam.tx - (dx * c + dy * s) * k, 0, 2.4);
    this.cam.tz = THREE.MathUtils.clamp(this.cam.tz - (-dx * s + dy * c) * k, 0, 4.6);
  }

  zoom(f) {
    this.cam.dist = THREE.MathUtils.clamp(this.cam.dist * f, 1.1, 7);
  }

  setPointer(nx, ny) {
    this.pointer.x = nx;
    this.pointer.y = ny;
  }

  // matches: { [placeId]: 0..1 }, highlights: { [placeId]: 0..1 }
  setMatches(matches, { stagger = true, order } = {}) {
    const d = this.reduced ? 0 : 1.7;
    const ids = order || this.state.map((s) => s.id);
    ids.forEach((id, i) => {
      const s = this.state.find((q) => q.id === id);
      if (!s) return;
      gsap.to(s, { z: matches[id] ?? 0, duration: d, delay: stagger && !this.reduced ? i * 0.025 : 0, ease: 'expo.out', overwrite: 'auto' });
    });
  }

  setHighlights(hl) {
    for (const s of this.state) {
      gsap.to(s, { w: hl[s.id] ?? 0, duration: this.reduced ? 0 : 0.5, ease: 'power2.out', overwrite: false });
    }
  }

  setMood(mood) {
    const from = this.uniforms.uRamp.value.map((c) => c.clone());
    const pal = reliefPalette(mood);
    const to = pal.ramp.map(hex);
    const inkFrom = this.uniforms.uInk.value.clone();
    const inkTo = hex(pal.ink);
    const p = { t: 0 };
    gsap.to(p, {
      t: 1,
      duration: this.reduced ? 0 : 1.2,
      ease: 'power2.inOut',
      onUpdate: () => {
        this.uniforms.uRamp.value.forEach((c, i) => c.copy(from[i]).lerp(to[i], p.t));
        this.uniforms.uInk.value.copy(inkFrom).lerp(inkTo, p.t);
        this.uniforms.uFog.value.copy(this.uniforms.uRamp.value[6]);
        this.scene.background.copy(this.uniforms.uRamp.value[6]);
      },
    });
  }

  onFrame(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  // Screen position of a place peak in CSS px
  project(x, y, h) {
    const v = this.toWorld(x, y, h * AMP).project(this.camera);
    const rect = this.size;
    return { x: (v.x * 0.5 + 0.5) * rect.w, y: (-v.y * 0.5 + 0.5) * rect.h, behind: v.z > 1 };
  }

  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    this.size = { w: Math.max(1, r.width), h: Math.max(1, r.height) };
    this.renderer.setSize(this.size.w, this.size.h, false);
    this.camera.aspect = this.size.w / this.size.h;
    // keep the city framed on tall screens
    this.camera.fov = this.camera.aspect < 0.9 ? 48 : 34;
    this.applyOffset();
  }

  // Shift the framing so the city sits beside the copy instead of under it.
  // Pixels of the stage covered on the right (e.g. by a card); the view recentres in what is left.
  setInset(px) {
    gsap.to(this, { insetX: px, duration: this.reduced ? 0 : 0.9, ease: 'expo.out', onUpdate: () => this.applyOffset() });
  }

  applyOffset() {
    const { w, h } = this.size;
    if (this.view === 'hero') {
      if (w / h > 1.05) this.camera.setViewOffset(w, h, -w * 0.21, -h * 0.02, w, h);
      else this.camera.setViewOffset(w, h, 0, -h * 0.36, w, h);
    } else if (this.insetX) this.camera.setViewOffset(w, h, this.insetX / 2, 0, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  setRunning(on) {
    if (on === this.running) return;
    this.running = on;
    if (on) {
      this.clock.update();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  tick() {
    if (!this.running) return;
    this.clock.update();
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.getElapsed();
    if (!this.reduced) this.uniforms.uTime.value = t;

    const P = this.uniforms.uPlaces.value;
    this.state.forEach((s, i) => i < MAXP && P[i].set(s.x, s.y, s.z, s.w));

    // camera rig with a slow drift and pointer parallax
    const k = 1 - Math.exp(-dt * 3);
    this.pointer.sx += (this.pointer.x - this.pointer.sx) * k;
    this.pointer.sy += (this.pointer.y - this.pointer.sy) * k;
    const drift = this.reduced ? 0 : Math.sin(t * 0.07) * 0.06;
    const par = this.reduced || this.view !== 'hero' ? 0 : 1;
    const theta = this.cam.theta + drift + this.pointer.sx * 0.08 * par;
    const phi = THREE.MathUtils.clamp(this.cam.phi + this.pointer.sy * 0.05 * par, 0.3, 1.35);
    const tgt = this.toWorld(this.cam.tx, this.cam.tz, 0.12);
    this.camera.position.set(
      tgt.x + Math.sin(theta) * Math.cos(phi) * this.cam.dist,
      tgt.y + Math.sin(phi) * this.cam.dist,
      tgt.z + Math.cos(theta) * Math.cos(phi) * this.cam.dist
    );
    this.camera.lookAt(tgt);
    this.uniforms.uFogNear.value = this.cam.dist * 1.2;
    this.uniforms.uFogFar.value = this.cam.dist * 2.8;

    this.renderer.render(this.scene, this.camera);
    for (const fn of this.listeners) fn(this);
    this.raf = requestAnimationFrame(this.tick);
  }

  dispose() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    gsap.killTweensOf(this.cam);
    this.state.forEach((s) => gsap.killTweensOf(s));
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.uniforms.uMask.value.dispose();
    this.renderer.dispose();
  }
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
