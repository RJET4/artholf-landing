// Motion for /branding and the case studies.
// Rule of thumb: animate transform and opacity only, one moving thing per screen.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
// Phones resize the viewport as the address bar hides; don't re-measure for that, it causes jumps.
ScrollTrigger.config({ ignoreMobileResize: true });

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
// How long to wait before the first entrance, so it plays after any page transition.
const arrive = root.classList.contains('wipe-in') ? 0.5 : root.classList.contains('vt-in') ? 0.3 : 0.15;
// Browsers that can morph one page into the next (Chrome, Edge, Safari 18.2+).
const morph = 'CSSViewTransitionRule' in window && !reduced;

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: reduced ? 1 : 0.1, anchors: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
const velocity = () => ((lenis as any).velocity as number) || 0;

/* ---------- page transition: a wipe in the next brand's colour ---------- */
const wipe = $('[data-wipe]');
if (wipe && root.classList.contains('wipe-in')) {
  try { sessionStorage.removeItem('wipe'); } catch {}
  gsap.fromTo(wipe, { scaleY: 1, transformOrigin: '50% 0%' }, {
    scaleY: 0, duration: 0.8, ease: 'power4.inOut', delay: 0.05,
    onComplete: () => root.classList.remove('wipe-in'),
  });
}
const clearNames = () => $$<HTMLElement>('[style*="view-transition-name"]').forEach((el) => { el.style.viewTransitionName = ''; });
// Coming back through history can morph the cover home again; tidy the names once that has played.
addEventListener('pagereveal', (e: any) => {
  if (e.viewTransition) e.viewTransition.finished.finally(clearNames); else clearNames();
});
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest('a[data-wipe-color]') as HTMLAnchorElement | null;
  if (!a || !wipe || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return;
  if (morph) {
    // Let the browser navigate; the brand's cover flies into place on the next page.
    clearNames();
    const cover = $<HTMLElement>('.panel-img img, .c-next-img img', a);
    if (cover) {
      // Only one element may carry the name, so this page's own cover steps aside.
      $$<HTMLElement>('.c-cover').forEach((c) => { c.style.viewTransitionName = 'none'; });
      cover.style.viewTransitionName = 'cover';
      try { sessionStorage.setItem('vt', '1'); } catch {}
    }
    return;
  }
  e.preventDefault();
  const c = a.dataset.wipeColor || '#070707';
  try { sessionStorage.setItem('wipe', c); } catch {}
  wipe.style.background = c;
  gsap.fromTo(wipe, { scaleY: 0, transformOrigin: '50% 100%' }, {
    scaleY: 1, duration: 0.65, ease: 'power4.inOut', onComplete: () => { location.href = a.href; },
  });
});
addEventListener('pageshow', (e) => {
  if ((e as PageTransitionEvent).persisted && wipe) gsap.set(wipe, { scaleY: 0 });
});

/* ---------- nav: tucks away while reading down, comes back on the way up ---------- */
const nav = $('.bnav');
if (nav) {
  let last = 0;
  lenis.on('scroll', ({ scroll }: { scroll: number }) => {
    const down = scroll > last + 2, up = scroll < last - 2;
    if (down && scroll > 160) nav.classList.add('is-hidden');
    else if (up || scroll < 160) nav.classList.remove('is-hidden');
    nav.classList.toggle('is-solid', scroll > 120);
    if (down || up) last = scroll;
  });
}

/* ---------- nav takes the colours of the section under it ---------- */
const setNav = (ink?: string, bg?: string) => {
  if (!ink || !bg) return;
  root.style.setProperty('--nav-ink', ink);
  root.style.setProperty('--nav-bg', bg);
};

/* ---------- cursor: a small label over things you can open ---------- */
let mx = innerWidth / 2, my = innerHeight / 2;
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
const cur = $('.cur');
if (cur && fine) {
  const label = $('.cur-label', cur)!;
  let cx = mx, cy = my, on = false;
  gsap.ticker.add(() => {
    cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
    cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
  });
  document.addEventListener('pointerover', (e) => {
    const t = (e.target as Element).closest('[data-cursor]') as HTMLElement | null;
    const want = !!t?.dataset.cursor;
    if (want) label.textContent = t!.dataset.cursor!;
    if (want !== on) { on = want; cur.classList.toggle('is-on', on); if (on) { cx = mx; cy = my; } }
  });
}

/* ---------- headlines: words rise from behind each line (GSAP SplitText) ----------
   Whole words move, never single letters, so the font's own letter spacing stays intact. */
$$('[data-split]').forEach((el) => {
  const onLoad = el.dataset.split === 'load';
  SplitText.create(el, {
    type: 'lines,words', mask: 'lines', linesClass: 'sl', wordsClass: 'sw', tag: 'span', autoSplit: true,
    onSplit: (self) => {
      el.classList.add('is-split');
      if (reduced) return;
      return gsap.from(self.words, {
        yPercent: 120, duration: onLoad ? 1.5 : 1.1, ease: 'expo.out',
        stagger: onLoad ? 0.09 : 0.07, delay: onLoad ? arrive + 0.1 : 0,
        // Starts as the line enters the screen, so it has finished by the time you read it.
        scrollTrigger: onLoad ? undefined : { trigger: el, start: 'top bottom', once: true },
      });
    },
  });
});

/* ---------- links: letters roll over on hover ---------- */
$$('[data-roll]').forEach((el) => {
  const text = el.textContent || '';
  const a = el.closest('a');
  if (a && !a.hasAttribute('aria-label')) a.setAttribute('aria-label', a.textContent!.replace(/\s+/g, ' ').trim());
  el.setAttribute('aria-hidden', 'true');
  el.textContent = '';
  [...text].forEach((ch, i) => {
    const c = document.createElement('span');
    c.className = 'rc'; c.textContent = ch; c.style.setProperty('--i', String(i));
    el.append(c);
  });
});

/* ---------- soft fades ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
}, { rootMargin: '0px 0px -12% 0px' });
$$('[data-reveal]').forEach((el) => io.observe(el));

$$('[data-words]').forEach((el) => {
  const words = (el.textContent || '').trim().split(/\s+/);
  el.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w'; s.textContent = w;
    el.append(s);
    if (i < words.length - 1) el.append(' ');
  });
  const spans = $$('.w', el);
  let shown = -1;
  ScrollTrigger.create({
    trigger: el, start: 'top 85%', end: 'bottom 60%', scrub: true,
    onUpdate: (st) => {
      const n = Math.round(st.progress * spans.length);
      if (n === shown) return; shown = n;
      spans.forEach((s, i) => s.classList.toggle('on', i < n));
    },
  });
});

/* ---------- hero: a slow ring of guideline pages ---------- */
const ring = $('[data-ring]');
const hero = $('[data-hero]');
if (hero) {
  gsap.from('.hero-eyebrow, .scroll-hint', { opacity: 0, y: 10, duration: 1.2, ease: 'power3.out', delay: arrive + 0.9 });
  // The hero is sticky, so its scroll ranges are plain numbers: 0 to one screen.
  gsap.to('.hero-copy', {
    yPercent: -10, opacity: 0, ease: 'none',
    scrollTrigger: { start: 0, end: () => hero.offsetHeight * 0.75, scrub: true, invalidateOnRefresh: true },
  });
}
if (ring && hero) {
  const cards = [...ring.children] as HTMLElement[];
  const n = cards.length;
  const st = { a: 0, r: 0, boost: 0, tx: 0, ty: 0, slow: 1 };
  const base = reduced ? 0.02 : 0.07;
  const radius = () => (ring.offsetWidth / 2) / Math.tan(Math.PI / n) * 1.08;
  let placedR = -1;
  const place = () => {
    cards.forEach((c, i) => { c.style.transform = `rotateY(${(i * 360) / n}deg) translateZ(${st.r.toFixed(1)}px)`; });
    placedR = st.r;
  };
  const op = new Array(n).fill(-1);
  // Once the first brand covers the hero, stop drawing it altogether.
  let visible = true;
  ScrollTrigger.create({
    start: 0, end: () => hero.offsetHeight, invalidateOnRefresh: true,
    onToggle: (s) => { visible = s.isActive; hero.style.visibility = s.isActive ? '' : 'hidden'; },
  });
  gsap.ticker.add((_t, dt) => {
    if (!visible) return;
    const k = Math.min(dt / 16.67, 3);
    st.a += (base * st.slow + st.boost + clamp(velocity() * 0.025, -1, 1)) * k;
    if (fine) {
      st.tx += (((my / innerHeight) - 0.5) * -5 - st.tx) * 0.035 * k;
      st.ty += (((mx / innerWidth) - 0.5) * 14 - st.ty) * 0.035 * k;
    }
    if (Math.abs(st.r - placedR) > 0.5) place();
    const a = st.a + st.ty;
    ring.style.transform = `translate3d(0,0,${(-st.r * 0.92).toFixed(1)}px) rotateX(${(-5 + st.tx).toFixed(2)}deg) rotateY(${a.toFixed(2)}deg)`;
    for (let i = 0; i < n; i++) {
      const f = (Math.cos((((i * 360) / n + a) * Math.PI) / 180) + 1) / 2;
      const o = Math.round((0.1 + 0.9 * f * f * f) * 100) / 100;
      if (o !== op[i]) { cards[i].style.opacity = String(o); op[i] = o; }
    }
  });
  // Opens from the centre with one easy turn, then settles into a slow drift.
  gsap.fromTo(st, { r: 0 }, { r: radius(), duration: 2.6, ease: 'expo.out', delay: 0.1 });
  gsap.fromTo(st, { boost: reduced ? 0 : 1.6 }, { boost: 0, duration: 3.2, ease: 'power3.out', delay: 0.1 });
  addEventListener('resize', () => { if (st.r > 0) { st.r = radius(); place(); } });
  // Hovering the ring slows it down so a page can be clicked.
  const stage = $('[data-ring-stage]')!;
  if (fine) {
    stage.addEventListener('pointerenter', () => gsap.to(st, { slow: 0.15, duration: 0.8, ease: 'power2.out' }));
    stage.addEventListener('pointerleave', () => gsap.to(st, { slow: 1, duration: 1.2, ease: 'power2.inOut' }));
  }
  gsap.to(stage, {
    yPercent: -6, scale: 0.9, opacity: 0.2, ease: 'none',
    scrollTrigger: { start: 0, end: () => hero.offsetHeight, scrub: true, invalidateOnRefresh: true },
  });
}
if (hero) ScrollTrigger.create({
  start: 0, end: () => hero.offsetHeight - 44, invalidateOnRefresh: true,
  onToggle: (s) => s.isActive && setNav(hero.dataset.navInk, hero.dataset.navBg),
});

/* ---------- work: full-screen brands stacked like cards ---------- */
const stack = $('.stack');
if (stack) {
  const panels = $$('[data-panel]', stack);
  const H = () => panels[0].offsetHeight;
  const at = (k: number) => () => `top${k < 0 ? '-' : '+'}=${Math.abs(k * H())}`;
  panels.forEach((p, i) => {
    const inner = $('.panel-in', p)!;
    const img = $('.panel-img', p)!;
    const name = $('.panel-name', p)!;
    // The next brand (or, after the last one, the reel) slides over: this one settles back and dims.
    {
      gsap.timeline({
        scrollTrigger: { trigger: stack, start: () => at(i)() + ' top', end: () => at(i + 1)() + ' top', scrub: true, invalidateOnRefresh: true },
      })
        .to(inner, { scale: 0.92, yPercent: -3, ease: 'none' }, 0)
        .to($('.panel-dim', p), { opacity: 0.6, ease: 'none' }, 0);
    }
    // While this one slides in, its name and page trail a little behind the card: depth, no clipping.
    gsap.timeline({
      scrollTrigger: { trigger: stack, start: () => at(i - 1)() + ' top', end: () => at(i)() + ' top', scrub: true, invalidateOnRefresh: true },
    })
      .fromTo(name, { yPercent: 35 }, { yPercent: 0, ease: 'none' }, 0)
      .fromTo(img, { yPercent: 10 }, { yPercent: 0, ease: 'none' }, 0);
    ScrollTrigger.create({
      trigger: stack, start: () => at(i)() + ' 44px', end: () => at(i + 1)() + ' 44px', invalidateOnRefresh: true,
      onToggle: (s) => s.isActive && setNav(p.dataset.navInk, p.dataset.navBg),
    });
  });
}

// With a mouse or trackpad, the brands settle like cards: once you stop, the page eases to the
// next brand in the direction you were going, so a card is never left half-covered.
if (stack && fine && !reduced) {
  const panels = $$('[data-panel]', stack);
  let points: number[] = [];
  const measure = () => {
    const top = stack.getBoundingClientRect().top + scrollY, h = panels[0].offsetHeight;
    // The hero, each brand, and the moment the reel has fully covered the last brand.
    points = [0, ...panels.map((_, i) => top + i * h), top + panels.length * h];
  };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  const ease = (x: number) => 1 - Math.pow(1 - x, 4);
  let timer = 0, dir = 0;
  lenis.on('virtual-scroll', ({ deltaY }: { deltaY: number }) => {
    if (deltaY) dir = Math.sign(deltaY);
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      const target = (lenis as any).targetScroll as number;
      const last = points[points.length - 1];
      // Past the last point the reel takes over and scrolls freely.
      if (target < 0 || target >= last) return;
      let i = points.length - 1;
      while (i > 0 && points[i] > target) i--;
      const prev = points[i], next = points[i + 1];
      const p = (target - prev) / (next - prev);
      const to = dir > 0 ? (p > 0.12 ? next : prev) : (p < 0.88 ? prev : next);
      if (Math.abs(to - target) > 2) lenis.scrollTo(to, { duration: 0.9, easing: ease });
    }, 150);
  });
}

// Warm up the brand covers before they slide in, so no frame waits on an image to decode.
const warm = () => $$<HTMLImageElement>('.panel-img img').forEach((im, i) => setTimeout(() => {
  im.loading = 'eager'; im.decode?.().catch(() => {});
}, i * 150));
if ('requestIdleCallback' in window) (window as any).requestIdleCallback(warm, { timeout: 3000 });
else setTimeout(warm, 2000);

// Everything else on the dark page gives the nav back its own colours.
$$('.reel, .evo, .crafts, .bcta').forEach((el) => ScrollTrigger.create({
  trigger: el, start: 'top 44px', end: 'bottom 44px',
  onToggle: (s) => s.isActive && setNav(el.dataset.navInk, el.dataset.navBg),
}));

/* ---------- reel: inside the guidelines, sideways ---------- */
const reel = $('[data-reel]');
if (reel) {
  const track = $('[data-reel-track]', reel)!;
  const bar = $('[data-reel-bar]', reel);
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const tween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      // Lenis already smooths the scroll, so the scrub follows it directly (no second layer of lag).
      trigger: reel, pin: $('.reel-pin', reel), start: 'top top', end: () => '+=' + dist() * 0.8,
      scrub: true, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => { if (bar) bar.style.transform = `scaleX(${s.progress.toFixed(4)})`; },
    },
  });
  // Each page grows into place as it enters from the right.
  $$('.reel-card', reel).forEach((card) => {
    gsap.fromTo(card, { scale: 0.86, opacity: 0.3, transformOrigin: '0% 60%' }, {
      scale: 1, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 100%', end: 'left 62%', scrub: true },
    });
  });
  $$('.reel-img img', reel).forEach((img) => {
    gsap.fromTo(img, { xPercent: -5 }, {
      xPercent: 5, ease: 'none',
      scrollTrigger: { trigger: img.parentElement!, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
    });
  });
}

/* ---------- before / after ---------- */
$$('[data-cmp]').forEach((el) => {
  const range = $<HTMLInputElement>('.cmp-range', el)!;
  const set = (v: number) => { el.style.setProperty('--pos', v.toFixed(2) + '%'); range.value = String(Math.round(v)); };
  range.addEventListener('input', () => set(Number(range.value)));
  if (fine) {
    let target = 50, pos = 50, live = false;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(); target = clamp(((e.clientX - r.left) / r.width) * 100, 0, 100);
      if (!live) { live = true; gsap.ticker.add(follow); }
    });
    const follow = () => {
      pos += (target - pos) * 0.16; set(pos);
      if (Math.abs(target - pos) < 0.05) { live = false; gsap.ticker.remove(follow); }
    };
    ScrollTrigger.create({
      trigger: el, start: 'top 70%', once: true,
      onEnter: () => { const o = { v: 90 }; gsap.to(o, { v: 50, duration: 1.6, ease: 'power3.inOut', onUpdate: () => { pos = target = o.v; set(o.v); } }); },
    });
  }
});

/* ---------- what we make: a page follows the cursor ---------- */
const crafts = $('[data-crafts]');
const cpeek = $('[data-craft-peek]');
if (crafts && cpeek && fine) {
  const img = $<HTMLImageElement>('img', cpeek)!;
  const items = $$('.craft', crafts);
  let on = false, px = mx, py = my, po = 0, ps = 0.8, rot = 0, lx = mx, loaded = false;
  crafts.addEventListener('pointerenter', () => {
    if (loaded) return; loaded = true;
    items.forEach((li) => { new Image().src = li.dataset.img!; });
  });
  items.forEach((li) => li.addEventListener('pointerenter', () => {
    img.src = li.dataset.img!; on = true;
    items.forEach((x) => x.classList.toggle('is-on', x === li));
    crafts.classList.add('is-hover');
  }));
  crafts.addEventListener('pointerleave', () => { on = false; crafts.classList.remove('is-hover'); items.forEach((x) => x.classList.remove('is-on')); });
  gsap.ticker.add(() => {
    if (!on && po < 0.01) { if (po !== 0) { po = 0; cpeek.style.opacity = '0'; } return; }
    px += (mx - px) * 0.12; py += (my - py) * 0.12;
    po += ((on ? 1 : 0) - po) * 0.14; ps += ((on ? 1 : 0.8) - ps) * 0.12;
    rot += (clamp((mx - lx) * 0.35, -8, 8) - rot) * 0.08; lx = mx;
    cpeek.style.opacity = po.toFixed(3);
    cpeek.style.transform = `translate3d(${(px - cpeek.offsetWidth / 2).toFixed(1)}px,${(py - cpeek.offsetHeight / 2).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${ps.toFixed(3)})`;
  });
}

/* ---------- magnetic button ---------- */
$$('[data-magnet]').forEach((m) => {
  if (!fine) return;
  m.addEventListener('pointermove', (e) => {
    const r = m.getBoundingClientRect();
    gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.5, ease: 'power3.out' });
  });
  m.addEventListener('pointerleave', () => gsap.to(m, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' }));
});

/* ---------- case study ---------- */
if ($('[data-case]')) {
  gsap.from('.c-top, .c-scope', { opacity: 0, y: 10, duration: 1.1, ease: 'power3.out', delay: arrive + 0.55 });

  const cover = $('[data-cover]');
  if (cover) {
    // After a morph the cover has already flown into place.
    if (!root.classList.contains('vt-in')) gsap.from(cover, { yPercent: 10, opacity: 0, duration: 1.6, ease: 'expo.out', delay: arrive + 0.3 });
    gsap.fromTo($('img', cover), { scale: 1.15 }, {
      scale: 1, ease: 'none', scrollTrigger: { trigger: cover, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }

  $$('[data-shot]').forEach((shot) => {
    gsap.fromTo(shot, { y: 80, opacity: 0.2 }, {
      y: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: shot, start: 'top 100%', end: 'top 62%', scrub: true },
    });
    gsap.fromTo($('img', shot), { scale: 1.12 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: shot, start: 'top bottom', end: 'bottom 40%', scrub: true },
    });
  });

  // Page strip: drag to scroll
  const strip = $('[data-strip]');
  if (strip) {
    let down: { x: number; s: number } | null = null; let moved = false;
    strip.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: strip.scrollLeft }; moved = false; });
    addEventListener('pointermove', (e) => {
      if (!down) return; const dx = e.clientX - down.x;
      if (Math.abs(dx) > 5) moved = true;
      strip.scrollLeft = down.s - dx;
    });
    addEventListener('pointerup', () => { down = null; });
    strip.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }

  // Lightbox over every page on the case study
  const lb = $('[data-lightbox]');
  if (lb) {
    const lbImg = $<HTMLImageElement>('[data-lb-img]', lb)!;
    const lbCount = $('[data-lb-count]', lb)!;
    const ids = [...new Set($$('[data-lb]').map((el) => el.dataset.lb!))];
    let at = 0;
    const show = (i: number) => {
      at = (i + ids.length) % ids.length;
      lbImg.src = `/branding/${ids[at]}.webp`;
      lbCount.textContent = `${at + 1} / ${ids.length}`;
    };
    const open = (id: string) => {
      show(ids.indexOf(id)); lb.hidden = false; lenis.stop();
      gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
      gsap.fromTo(lbImg, { scale: 0.96 }, { scale: 1, duration: 0.7, ease: 'expo.out' });
    };
    const close = () => { gsap.to(lb, { opacity: 0, duration: 0.25, onComplete: () => { lb.hidden = true; lenis.start(); } }); };
    document.addEventListener('click', (e) => {
      const t = (e.target as Element).closest('[data-lb]') as HTMLElement | null;
      if (t && !lb.contains(t)) open(t.dataset.lb!);
    });
    $('[data-lb-close]', lb)!.addEventListener('click', close);
    $('[data-lb-prev]', lb)!.addEventListener('click', () => show(at - 1));
    $('[data-lb-next]', lb)!.addEventListener('click', () => show(at + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
  }

  // The "next brand" block hands the nav its colours.
  const next = $('.c-next');
  if (next) ScrollTrigger.create({
    trigger: next, start: 'top 44px', end: 'bottom 44px',
    onToggle: (s) => setNav(s.isActive ? next.dataset.navInk : root.style.getPropertyValue('--page-ink'), s.isActive ? next.dataset.navBg : root.style.getPropertyValue('--page-bg')),
  });
}

addEventListener('load', () => ScrollTrigger.refresh());
