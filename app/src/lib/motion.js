export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll an element to just under the sticky header. Driven by GSAP rather than the browser's
// smooth scrolling, which the page's CSS `scroll-behavior: smooth` turns slow and unreliable
// while the main thread is busy; this lands in 0.7 s either way (instantly if motion is reduced).
import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
gsap.registerPlugin(ScrollToPlugin);
export function scrollToEl(el, { gap = 12 } = {}) {
  if (!el) return;
  const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 68;
  const y = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - hdr - gap));
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  const done = () => (root.style.scrollBehavior = prev);
  if (prefersReducedMotion()) {
    window.scrollTo(0, y);
    return done();
  }
  gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 0.7, ease: 'power3.inOut', overwrite: true, onComplete: done, onInterrupt: done });
}
