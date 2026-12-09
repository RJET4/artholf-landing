import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Orbit } from '../orbit/Orbit';
import type { FormationName } from '../orbit/formations';
import { items } from '../content/projects';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const small = Math.min(window.innerWidth, window.innerHeight) < 700;

// ---------- typed headings ----------
// Splits a heading into letters that appear one by one behind a blinking caret.
type Typed = { chars: HTMLElement[]; caret: HTMLElement; run: () => Promise<void> };
const typed = new WeakMap<Element, Typed>();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function splitChars(node: Node, out: HTMLElement[]) {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      (n.textContent ?? '').split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const word = document.createElement('span');
        word.className = 'wd';
        [...part].forEach((c) => {
          const ch = document.createElement('span');
          ch.className = 'ch'; ch.textContent = c; ch.setAttribute('aria-hidden', 'true');
          word.append(ch); out.push(ch);
        });
        frag.append(word);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === Node.ELEMENT_NODE) splitChars(n, out);
  });
}

function prepareTyped(el: HTMLElement) {
  if (!el.hasAttribute('aria-label')) {
    const parts = el.children.length ? [...el.children].map((c) => c.textContent ?? '') : [el.textContent ?? ''];
    el.setAttribute('aria-label', parts.join(' ').replace(/\s+/g, ' ').trim());
  }
  const chars: HTMLElement[] = [];
  splitChars(el, chars);
  const caret = document.createElement('span');
  caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true');
  el.classList.add('split');
  const speed = Math.max(16, Math.min(46, 900 / Math.max(chars.length, 1)));
  const run = async () => {
    if (reduced) { chars.forEach((c) => c.classList.add('on')); return; }
    chars[0]?.before(caret);
    for (const c of chars) { c.classList.add('on'); c.after(caret); await sleep(speed); }
    if (el.dataset.rotate) rotate(el, caret);
    else { await sleep(1400); caret.classList.add('done'); }
  };
  typed.set(el, { chars, caret, run });
}

// The last line of the hero headline deletes itself and types the next phrase.
async function rotate(el: HTMLElement, caret: HTMLElement) {
  const phrases: string[] = JSON.parse(el.dataset.rotate!);
  const line = el.querySelector<HTMLElement>('.tl:last-child');
  if (!line || phrases.length < 2) return;
  let i = 0;
  for (;;) {
    await sleep(2600);
    if (document.hidden) continue;
    const cur = [...line.querySelectorAll<HTMLElement>('.ch')];
    for (const c of cur.reverse()) { c.remove(); await sleep(28); }
    line.querySelectorAll('.wd').forEach((w) => w.remove());
    line.textContent = '';
    line.append(caret);
    i = (i + 1) % phrases.length;
    await sleep(260);
    for (const part of phrases[i].split(/(\s+)/)) {
      if (/^\s+$/.test(part)) { caret.before(' '); continue; }
      const word = document.createElement('span'); word.className = 'wd';
      caret.before(word);
      for (const c of part) {
        const ch = document.createElement('span');
        ch.className = 'ch on'; ch.textContent = c; ch.setAttribute('aria-hidden', 'true');
        word.append(ch); word.after(caret);
        await sleep(62);
      }
    }
  }
}
document.querySelectorAll<HTMLElement>('[data-type]').forEach(prepareTyped);

// sentences light up word by word (highlighted phrases included)
document.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
  let i = 0;
  const walk = (node: Node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === Node.ELEMENT_NODE) return walk(n);
      if (n.nodeType !== Node.TEXT_NODE) return;
      const frag = document.createDocumentFragment();
      (n.textContent ?? '').split(/(\s+)/).forEach((part) => {
        if (!part.trim()) { if (part) frag.append(' '); return; }
        const w = document.createElement('span');
        w.className = 'w'; w.style.setProperty('--i', String(i++)); w.textContent = part;
        frag.append(w);
      });
      n.replaceWith(frag);
    });
  };
  walk(el);
});

// small labels decode from random glyphs
function scramble(el: HTMLElement) {
  if (reduced) return;
  const final = el.textContent ?? '';
  const glyphs = 'ABCDEFGHJKLMNOPRSTUVXYZ0123456789/—';
  const t0 = performance.now(), dur = 700;
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / dur);
    const keep = Math.floor(final.length * p);
    el.textContent = final.slice(0, keep) + [...final.slice(keep)].map((c) => (c === ' ' ? ' ' : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
    if (p < 1) requestAnimationFrame(step); else el.textContent = final;
  };
  requestAnimationFrame(step);
}

// numbers roll up from zero, one after another
function countUp(el: HTMLElement, order: number) {
  const m = (el.textContent ?? '').match(/^(\d+)(.*)$/);
  if (!m || reduced) return;
  const end = +m[1], tail = m[2], dur = 1700, delay = order * 180;
  el.textContent = '0' + tail;
  const t0 = performance.now() + delay;
  const step = (now: number) => {
    const p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 4);
    el.textContent = Math.round(end * e) + tail;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- reveals ----------
function onReveal(el: HTMLElement) {
  el.classList.add('in');
  typed.get(el)?.run();
  if (el.classList.contains('label') && !el.children.length) scramble(el);
  el.querySelectorAll<HTMLElement>('[data-count]').forEach((c, i) => countUp(c, i));
  el.querySelectorAll<HTMLElement>('[data-scramble]').forEach((c, i) => setTimeout(() => scramble(c), 250 + i * 180));
}
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { onReveal(e.target as HTMLElement); io.unobserve(e.target); } }),
  { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
);
document.querySelectorAll<HTMLElement>('[data-reveal], [data-type]').forEach((el) => (el.closest('.hero') ? setTimeout(() => onReveal(el), 250) : io.observe(el)));
requestAnimationFrame(() => root.classList.add('ready'));

// ---------- booking: Calendly popup, plain link as fallback ----------
type CalendlyApi = { initPopupWidget(o: { url: string }): void };
let calendlyLoading: Promise<void> | null = null;
function loadCalendly() {
  calendlyLoading ??= new Promise<void>((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://assets.calendly.com/assets/external/widget.css';
    document.head.append(css);
    const s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject();
    document.head.append(s);
  });
  return calendlyLoading;
}
document.querySelectorAll<HTMLAnchorElement>('[data-book]').forEach((a) => {
  if (!a.href.includes('calendly.com')) return;
  const warm = () => loadCalendly().catch(() => {});
  a.addEventListener('pointerenter', warm, { once: true });
  a.addEventListener('touchstart', warm, { once: true, passive: true });
  a.addEventListener('click', (e) => {
    const api = (window as unknown as { Calendly?: CalendlyApi }).Calendly;
    if (!api) return; // not loaded yet: let the link open in a new tab
    e.preventDefault();
    api.initPopupWidget({ url: a.href });
  });
});

// ---------- smooth scroll ----------
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => { e.preventDefault(); lenis!.scrollTo(a.getAttribute('href')!); }),
  );
}

// ---------- orbit ----------
function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

const canvas = document.getElementById('orbit') as HTMLCanvasElement | null;
let orbit: Orbit | null = null;

// With 'Reduce Motion' on, the circles still move, just slower and calmer.
if (canvas && webglOk()) {
  try {
    // the 3D code is loaded separately so text and the booking button work first
    const { Orbit } = await import('../orbit/Orbit');
    // phones get the first circle of every project only
    const list = small ? items.slice(0, 26) : items;
    orbit = new Orbit(canvas, list, { dpr: Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2), maxVideos: small ? 3 : 12, speed: reduced ? 0.4 : 1 });
    root.classList.add('orbit-on');
  } catch (err) {
    console.warn('Orbit disabled:', err);
    orbit = null;
  }
}

if (orbit) {
  const o = orbit;
  if (import.meta.env.DEV) (window as any).__orbit = o;
  const label = document.querySelector<HTMLElement>('.cursor-label')!;
  const lName = label.querySelector('b')!;
  const lKind = label.querySelector('span')!;

  // which beat is in charge of the orbit
  const beats = [...document.querySelectorAll<HTMLElement>('[data-formation]')];
  const activate = (el: HTMLElement) => {
    const name = el.dataset.formation as FormationName;
    const anchors = new Map<string, HTMLElement>();
    el.querySelectorAll<HTMLElement>('[data-anchor]').forEach((a) => anchors.set(a.dataset.anchor!, a));
    o.setFormation(name, {
      pillar: el.dataset.pillar,
      anchors,
      gather: name === 'gather' ? [...anchors.values()][0] : undefined,
    });
  };
  beats.forEach((el) =>
    ScrollTrigger.create({
      trigger: el, start: 'top 58%', end: 'bottom 58%',
      onToggle: (self) => self.isActive && activate(el),
    }),
  );
  activate(beats[0]);

  // pointer
  if (!coarse) {
    window.addEventListener('pointermove', (e) => {
      o.setPointer(e.clientX, e.clientY);
      label.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`;
    }, { passive: true });
    document.addEventListener('pointerleave', () => o.clearPointer());
    o.onHover = (item) => {
      // don't hijack the cursor while it is over real links or text controls
      label.classList.toggle('show', !!item);
      root.classList.toggle('orbit-hover', !!item);
      if (item) { lName.textContent = item.name; lKind.textContent = item.kind; }
    };
    window.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (!o.hovered || t.closest('a, button, summary, details')) return;
      window.open(o.hovered.url, '_blank', 'noopener');
    });
  }

  window.addEventListener('resize', () => o.resize());
  let visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; o.setPlaying(visible); });
  gsap.ticker.add((t) => {
    if (!visible) return;
    o.setScrollVelocity(lenis ? lenis.velocity : 0);
    o.tick(t);
  });
}

// ---------- scroll-linked details ----------
if (!reduced) {
  gsap.to('.hero-inner, .hero-clients', {
    yPercent: -8, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 35%', scrub: true },
  });
  gsap.to('.process-line i', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.process-track', start: 'top 75%', end: 'top 25%', scrub: true },
  });
} else {
  gsap.set('.process-line i', { scaleX: 1 });
}

// ---------- sticky booking bar (phones) ----------
const sticky = document.querySelector<HTMLElement>('.sticky-cta');
const heroEl = document.querySelector<HTMLElement>('.hero');
const bookEl = document.querySelector<HTMLElement>('#book');
if (sticky && heroEl && bookEl) {
  let pastHero = false, atBook = false;
  const sync = () => sticky.classList.toggle('show', pastHero && !atBook);
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; sync(); }).observe(heroEl);
  new IntersectionObserver(([e]) => { atBook = e.isIntersecting; sync(); }, { threshold: 0.15 }).observe(bookEl);
}

// ---------- inline calendar in the last section ----------
// Loaded only when the visitor gets near it. If it fails, the button stays.
const booking = document.querySelector<HTMLElement>('.booking[data-calendly*="calendly.com"]');
if (booking) {
  const bio = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    bio.disconnect();
    loadCalendly().then(() => {
      const api = (window as unknown as { Calendly?: { initInlineWidget(o: object): void } }).Calendly;
      if (!api) return;
      const url = booking.dataset.calendly + '?hide_gdpr_banner=1&hide_event_type_details=1&background_color=000000&text_color=ffffff&primary_color=ffffff';
      booking.classList.add('live');
      api.initInlineWidget({ url, parentElement: booking, resize: true });
      const frame = booking.querySelector('iframe');
      if (frame) { frame.style.minHeight = '720px'; frame.title = 'Book a call with Artholf Studios'; }
    }).catch(() => {});
  }, { rootMargin: '900px 0px' });
  bio.observe(booking);
}
