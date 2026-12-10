// Motion for /branding and the case studies.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ---------- colour theme: the page takes a brand's colours ---------- */
const pageBg = root.style.getPropertyValue('--page-bg') || '#070707';
const pageInk = root.style.getPropertyValue('--page-ink') || '#f2efe9';
let themeKey = '';
function setTheme(bg?: string, ink?: string) {
  if (!bg || !ink || themeKey === bg + ink) return;
  themeKey = bg + ink;
  root.style.setProperty('--bg', bg);
  root.style.setProperty('--ink', ink);
}
const resetTheme = () => setTheme(pageBg, pageInk);

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ duration: reduced ? 0.6 : 1.15, anchors: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
const velocity = () => (lenis as any).velocity as number || 0;

/* ---------- page transition: a wipe in the next brand's colour ---------- */
const wipe = $('[data-wipe]');
if (wipe && root.classList.contains('wipe-in')) {
  try { sessionStorage.removeItem('wipe'); } catch {}
  gsap.fromTo(wipe, { scaleY: 1, transformOrigin: '50% 0%' }, {
    scaleY: 0, duration: 0.95, ease: 'expo.inOut', delay: 0.05,
    onComplete: () => root.classList.remove('wipe-in'),
  });
}
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest('a[data-wipe-color]') as HTMLAnchorElement | null;
  if (!a || !wipe || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname) return; // same page: let the anchor scroll
  e.preventDefault();
  const c = a.dataset.wipeColor || '#070707';
  try { sessionStorage.setItem('wipe', c); } catch {}
  wipe.style.background = c;
  gsap.fromTo(wipe, { scaleY: 0, transformOrigin: '50% 100%' }, {
    scaleY: 1, duration: 0.75, ease: 'expo.inOut', onComplete: () => { location.href = a.href; },
  });
});
addEventListener('pageshow', (e) => {
  if ((e as PageTransitionEvent).persisted && wipe) { gsap.set(wipe, { scaleY: 0 }); resetTheme(); }
});

/* ---------- cursor ---------- */
let mx = innerWidth / 2, my = innerHeight / 2;
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
const cur = $('.cur');
if (cur && fine) {
  const label = $('.cur-label', cur)!;
  let cx = mx, cy = my;
  gsap.ticker.add(() => {
    cx += (mx - cx) * 0.24; cy += (my - cy) * 0.24;
    cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
  });
  document.addEventListener('pointerover', (e) => {
    const t = (e.target as Element).closest('[data-cursor]') as HTMLElement | null;
    if (t?.dataset.cursor) { label.textContent = t.dataset.cursor; cur.classList.add('has-label'); }
    else cur.classList.remove('has-label');
  });
}

/* ---------- reveals and word-by-word text ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
}, { rootMargin: '0px 0px -8% 0px' });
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
  ScrollTrigger.create({
    trigger: el, start: 'top 88%', end: el.classList.contains('c-line') ? 'bottom 62%' : 'bottom 48%', scrub: true,
    onUpdate: (st) => {
      const n = Math.round(st.progress * spans.length);
      spans.forEach((s, i) => { s.style.opacity = i < n ? '1' : ''; });
    },
  });
});

$$('[data-count]').forEach((el) => {
  const to = Number(el.dataset.count); const suffix = el.dataset.suffix || '';
  ScrollTrigger.create({
    trigger: el, start: 'top 90%', once: true,
    onEnter: () => {
      const o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.8, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(o.v) + suffix; } });
    },
  });
});

/* ---------- hero: ring of guideline pages ---------- */
const ring = $('[data-ring]');
const hero = $('[data-hero]');
const ringState = { angle: 0, r: 0, speed: reduced ? 0.04 : 0.13, tx: 0, ty: 0 };
let heroOn = true;
function heroIn(delay: number) {
  if (!hero) return;
  gsap.from('.hero-title .ln > span', { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay });
  gsap.from('.hero-eyebrow, .hero-foot', { opacity: 0, y: 24, duration: 1, ease: 'expo.out', delay: delay + 0.45 });
  if (ring) {
    const target = ringRadius();
    gsap.fromTo(ringState, { r: 0 }, { r: target, duration: 2.2, ease: 'expo.out', delay: delay * 0.6 });
    const spin = { v: 6 };
    gsap.to(spin, { v: 0, duration: 2.6, ease: 'expo.out', delay: delay * 0.6, onUpdate: () => { ringState.angle += spin.v * 0.35; } });
  }
}
function ringRadius() {
  if (!ring) return 0;
  const n = ring.children.length;
  return (ring.offsetWidth / 2) / Math.tan(Math.PI / n) * 1.12;
}
if (ring && hero) {
  const cards = [...ring.children] as HTMLElement[];
  const n = cards.length;
  addEventListener('resize', () => { if (ringState.r > 0) ringState.r = ringRadius(); });
  new IntersectionObserver(([en]) => { heroOn = en.isIntersecting; }).observe(hero);
  gsap.ticker.add((_t, dt) => {
    if (!heroOn) return;
    const k = dt / 16.67;
    const v = velocity();
    ringState.angle += (ringState.speed + clamp(v * 0.05, -2.5, 2.5)) * k;
    ringState.tx += (((my / innerHeight) - 0.5) * -9 - ringState.tx) * 0.05;
    ringState.ty += (((mx / innerWidth) - 0.5) * 22 - ringState.ty) * 0.05;
    const a = ringState.angle + ringState.ty;
    ring.style.transform = `translateZ(${-ringState.r * 0.86}px) rotateX(${-7 + ringState.tx}deg) rotateY(${a}deg)`;
    for (let i = 0; i < n; i++) {
      const deg = (i * 360) / n;
      const f = (Math.cos(((deg + a) * Math.PI) / 180) + 1) / 2;
      cards[i].style.transform = `rotateY(${deg}deg) translateZ(${ringState.r}px)`;
      cards[i].style.opacity = (0.14 + 0.86 * f * f).toFixed(3);
    }
  });
  gsap.to('[data-ring-stage]', {
    scale: 1.35, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.hero-copy', {
    yPercent: -18, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 20%', scrub: true },
  });
}

/* ---------- opening flip-book ---------- */
const intro = $('[data-intro]');
if (intro) {
  let seen = false;
  try { seen = !!sessionStorage.getItem('b-intro'); sessionStorage.setItem('b-intro', '1'); } catch {}
  if (seen || reduced || location.hash) {
    intro.remove();
    heroIn(root.classList.contains('wipe-in') ? 0.45 : 0.1);
  } else {
    lenis.stop();
    const imgs = $$<HTMLImageElement>('img', intro);
    const countEl = $('[data-intro-count]', intro)!;
    const total = 212;
    const ready = Promise.all(imgs.slice(0, 10).map((im) => im.decode().catch(() => {})));
    const wait = new Promise((r) => setTimeout(r, 900));
    Promise.race([ready, wait]).then(() => {
      const t0 = performance.now(); const dur = 1900; let last = -1;
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const idx = Math.min(imgs.length - 1, Math.floor(e * imgs.length));
        if (idx !== last) { imgs[last]?.classList.remove('on'); imgs[idx].classList.add('on'); last = idx; }
        countEl.textContent = String(Math.round(e * total)).padStart(3, '0');
        if (p < 1) requestAnimationFrame(step);
        else {
          gsap.timeline({ onComplete: () => { intro.remove(); lenis.start(); } })
            .to('.intro-frame', { scale: 1.08, duration: 0.35, ease: 'power2.out' })
            .to(intro, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.05, ease: 'expo.inOut' }, '+=0.05');
          heroIn(0.75);
        }
      };
      requestAnimationFrame(step);
    });
  }
} else if (hero) heroIn(0.1);

/* ---------- moving names ---------- */
const mq = $('.mq-track');
if (mq) {
  let x = 0;
  gsap.ticker.add((_t, dt) => {
    const half = mq.scrollWidth / 2; if (!half) return;
    const v = velocity();
    x -= (0.8 + Math.abs(v) * 0.35) * (v < -0.5 ? -1 : 1) * (dt / 16.67);
    if (x <= -half) x += half; if (x > 0) x -= half;
    mq.style.transform = `translate3d(${x}px,0,0) skewX(${clamp(-v * 0.3, -10, 10)}deg)`;
  });
}

/* ---------- index: hover takes the brand's colour, a flip-book follows the cursor ---------- */
const idx = $('[data-idx]');
if (idx) {
  const rows = $$('.idx-row', idx);
  const peek = $('[data-peek]');
  const pimg = peek ? $<HTMLImageElement>('img', peek) : null;
  let frames: string[] = []; let fi = 0; let timer = 0;
  let on = false, px = mx, py = my, ps = 0.6, po = 0, rot = 0, lx = mx;
  let preloaded = false;
  rows.forEach((row) => {
    row.addEventListener('pointerenter', () => {
      if (!fine) return;
      if (!preloaded) { preloaded = true; rows.forEach((r) => JSON.parse(r.dataset.frames || '[]').forEach((u: string) => { new Image().src = u; })); }
      setTheme(row.dataset.bg, row.dataset.ink);
      frames = JSON.parse(row.dataset.frames || '[]'); fi = 0;
      if (pimg && frames[0]) pimg.src = frames[0];
      clearInterval(timer);
      timer = window.setInterval(() => { if (!pimg || !frames.length) return; fi = (fi + 1) % frames.length; pimg.src = frames[fi]; }, 430);
      on = true;
    });
  });
  idx.addEventListener('pointerleave', () => { on = false; clearInterval(timer); resetTheme(); });
  if (peek && fine) {
    gsap.ticker.add(() => {
      px += (mx - px) * 0.14; py += (my - py) * 0.14;
      ps += ((on ? 1 : 0.6) - ps) * 0.14; po += ((on ? 1 : 0) - po) * 0.18;
      rot += (clamp((mx - lx) * 0.5, -14, 14) - rot) * 0.1; lx = mx;
      if (po < 0.01 && !on) { peek.style.opacity = '0'; return; }
      const w = peek.offsetWidth, h = peek.offsetHeight;
      peek.style.opacity = po.toFixed(3);
      peek.style.transform = `translate3d(${px - w / 2}px,${py - h / 2}px,0) rotate(${rot}deg) scale(${ps})`;
    });
  }
  // Filters
  const chips = $$<HTMLButtonElement>('[data-filter]');
  chips.forEach((ch) => ch.addEventListener('click', () => {
    const f = ch.dataset.filter!;
    chips.forEach((c) => c.classList.toggle('is-on', c === ch));
    rows.forEach((r) => {
      const show = f === 'all' || (r.dataset.tags || '').split(' ').includes(f);
      if (show && r.classList.contains('is-out')) {
        r.classList.remove('is-out');
        gsap.fromTo(r, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', clearProps: 'opacity,transform' });
      } else if (!show) r.classList.add('is-out');
    });
    ScrollTrigger.refresh();
  }));
}

/* ---------- reel: pinned, sideways, the page takes each brand's colour as it passes ---------- */
const reel = $('[data-reel]');
if (reel) {
  const track = $('[data-reel-track]', reel)!;
  const nameEl = $('[data-reel-name]', reel)!;
  const bar = $('[data-reel-bar]', reel);
  const cards = $$('.reel-card', reel);
  const imgs = cards.map((c) => $<HTMLImageElement>('img', c)!);
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  let active = '';
  const pick = () => {
    const mid = innerWidth / 2; let best: HTMLElement | null = null; let bd = Infinity;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect(); const cmid = r.left + r.width / 2; const d = Math.abs(cmid - mid);
      if (d < bd) { bd = d; best = c; }
      imgs[i].style.transform = `translateX(${clamp((cmid - mid) / innerWidth, -1, 1) * -28}px) scale(1.12)`;
    });
    const b = best as HTMLElement | null;
    if (b && b.dataset.name !== active) {
      active = b.dataset.name || '';
      setTheme(b.dataset.bg, b.dataset.ink);
      gsap.fromTo(nameEl, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 0.12, duration: 0.7, ease: 'expo.out' });
      nameEl.textContent = active;
    }
  };
  gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: reel, pin: $('.reel-pin', reel), start: 'top top', end: () => '+=' + dist(),
      scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (st) => { if (bar) bar.style.transform = `scaleX(${st.progress})`; if (st.isActive) pick(); },
      onEnter: pick, onEnterBack: pick,
      onLeave: () => { active = ''; resetTheme(); },
      onLeaveBack: () => { active = ''; resetTheme(); },
    },
  });
}

/* ---------- break the logo ---------- */
const bk = $('[data-breakit]');
if (bk) {
  const logo = $('[data-bk-logo]', bk)!;
  const stamps = $('[data-bk-stamps]', bk)!;
  const countEl = $('[data-bk-count]', bk)!;
  const score = countEl.parentElement!;
  const btns = $$<HTMLButtonElement>('[data-bk]', bk);
  const names: Record<string, string> = {
    stretch: 'Stretched', squash: 'Squashed', tilt: 'Rotated', gradient: 'Gradient', shadow: 'Drop shadow',
    outline: 'Outlined', colour: 'Off-palette', font: 'Wrong font', drag: 'Distorted',
  };
  const st: Record<string, boolean> = {};
  const placed: Record<string, HTMLElement> = {};
  let sx = 1, rr = 0;
  const distorted = () => Math.abs(sx - 1) > 0.06 || Math.abs(rr) > 2;
  const broken = () => Object.values(st).filter(Boolean).length + (distorted() ? 1 : 0);
  let shown = 0;
  const apply = () => {
    const x = sx * (st.stretch ? 1.75 : 1) * (st.squash ? 0.62 : 1);
    const y = st.squash ? 1.3 : 1;
    const r = rr + (st.tilt ? -14 : 0);
    logo.style.transform = `rotate(${r}deg) scale(${x}, ${y})`;
    ['gradient', 'shadow', 'outline', 'colour', 'font'].forEach((k) => logo.classList.toggle('m-' + k, !!st[k]));
    const b = broken();
    if (b !== shown) {
      shown = b; countEl.textContent = String(b);
      gsap.fromTo(countEl, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    }
    score.classList.toggle('is-zero', b === 0);
  };
  const stamp = (key: string, ok = false) => {
    const s = document.createElement('span');
    s.className = 'stamp' + (ok ? ' ok' : '');
    s.textContent = (ok ? '✓ ' : '✕ ') + (ok ? 'On brand' : names[key]);
    s.style.left = (ok ? 50 : 14 + Math.random() * 72) + '%';
    s.style.top = (ok ? 50 : 16 + Math.random() * 68) + '%';
    stamps.append(s);
    gsap.set(s, { xPercent: -50, yPercent: -50, rotation: ok ? -6 : Math.random() * 30 - 15 });
    gsap.from(s, { scale: 2.6, opacity: 0, duration: 0.45, ease: 'back.out(2.2)' });
    if (!ok) placed[key] = s;
    return s;
  };
  const unstamp = (key: string) => {
    const s = placed[key]; if (!s) return; delete placed[key];
    gsap.to(s, { scale: 0.4, opacity: 0, duration: 0.3, onComplete: () => s.remove() });
  };
  btns.forEach((btn) => btn.addEventListener('click', () => {
    const k = btn.dataset.bk!;
    st[k] = !st[k];
    btn.setAttribute('aria-pressed', String(st[k]));
    st[k] ? stamp(k) : unstamp(k);
    apply();
  }));
  // Drag sideways to stretch, up and down to rotate.
  let drag: { x: number; y: number; sx: number; rr: number } | null = null;
  logo.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, sx, rr };
    logo.setPointerCapture(e.pointerId); logo.classList.add('dragging');
  });
  logo.addEventListener('pointermove', (e) => {
    if (!drag) return;
    sx = clamp(drag.sx + (e.clientX - drag.x) / 260, 0.35, 3);
    rr = clamp(drag.rr + (e.clientY - drag.y) / 4, -50, 50);
    apply();
  });
  const end = () => {
    if (!drag) return; drag = null; logo.classList.remove('dragging');
    if (distorted() && !placed.drag) stamp('drag');
    if (!distorted()) unstamp('drag');
  };
  logo.addEventListener('pointerup', end); logo.addEventListener('pointercancel', end);
  $('[data-bk-reset]', bk)?.addEventListener('click', () => {
    Object.keys(st).forEach((k) => { st[k] = false; });
    btns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    sx = 1; rr = 0;
    const all = $$('.stamp', stamps);
    Object.keys(placed).forEach((k) => delete placed[k]);
    gsap.to(all, { y: -60, opacity: 0, rotation: '+=20', duration: 0.45, stagger: 0.04, ease: 'power2.in', onComplete: () => all.forEach((s) => s.remove()) });
    apply();
    const ok = stamp('ok', true);
    gsap.to(ok, { opacity: 0, scale: 0.8, delay: 1.6, duration: 0.5, onComplete: () => ok.remove() });
  });
  apply();
}

/* ---------- before / after ---------- */
$$('[data-cmp]').forEach((el) => {
  const range = $<HTMLInputElement>('.cmp-range', el)!;
  const set = (v: number) => { el.style.setProperty('--pos', v + '%'); range.value = String(v); };
  range.addEventListener('input', () => set(Number(range.value)));
  if (fine) el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect(); set(clamp(((e.clientX - r.left) / r.width) * 100, 0, 100));
  });
  ScrollTrigger.create({
    trigger: el, start: 'top 72%', once: true,
    onEnter: () => { const o = { v: 94 }; gsap.to(o, { v: 50, duration: 1.8, ease: 'expo.inOut', onUpdate: () => set(o.v) }); },
  });
});

/* ---------- magnetic button ---------- */
$$('[data-magnet]').forEach((m) => {
  if (!fine) return;
  m.addEventListener('pointermove', (e) => {
    const r = m.getBoundingClientRect();
    gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' });
  });
  m.addEventListener('pointerleave', () => gsap.to(m, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' }));
});

/* ---------- case study ---------- */
if ($('[data-case]')) {
  const delay = root.classList.contains('wipe-in') ? 0.55 : 0.15;
  const title = $('[data-split]');
  if (title) {
    const words = (title.textContent || '').trim().split(/\s+/);
    title.textContent = '';
    words.forEach((w, i) => {
      const wd = document.createElement('span'); wd.className = 'wd';
      [...w].forEach((ch) => { const c = document.createElement('span'); c.className = 'ch'; c.textContent = ch; wd.append(c); });
      title.append(wd); if (i < words.length - 1) title.append(' ');
    });
    gsap.from($$('.ch', title), { yPercent: 115, rotate: 6, duration: 1.25, ease: 'expo.out', stagger: 0.028, delay });
  }
  gsap.from('.c-top, .c-meta', { opacity: 0, y: 24, duration: 1, ease: 'expo.out', delay: delay + 0.35 });

  const cover = $('[data-cover]');
  if (cover) {
    gsap.from(cover, { y: 140, opacity: 0, duration: 1.4, ease: 'expo.out', delay: delay + 0.2 });
    gsap.fromTo(cover, { clipPath: 'inset(0% 7% 0% 7% round 18px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none',
      scrollTrigger: { trigger: cover, start: 'top 85%', end: 'top 10%', scrub: true },
    });
    gsap.fromTo($('img', cover), { scale: 1.22 }, {
      scale: 1, ease: 'none', scrollTrigger: { trigger: cover, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }

  $$('[data-shot]').forEach((shot) => {
    gsap.fromTo(shot, { clipPath: 'inset(22% 0% 0% 0% round 10px)', y: 70 }, {
      clipPath: 'inset(0% 0% 0% 0% round 10px)', y: 0, ease: 'none',
      scrollTrigger: { trigger: shot, start: 'top 98%', end: 'top 58%', scrub: 0.8 },
    });
    gsap.fromTo($('img', shot), { yPercent: -5, scale: 1.14 }, {
      yPercent: 5, scale: 1.14, ease: 'none',
      scrollTrigger: { trigger: shot, start: 'top bottom', end: 'bottom top', scrub: true },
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
    gsap.from($$('.c-page', strip), {
      x: 120, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05,
      scrollTrigger: { trigger: strip, start: 'top 85%', once: true },
    });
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
      gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      gsap.fromTo(lbImg, { scale: 0.92, y: 30 }, { scale: 1, y: 0, duration: 0.6, ease: 'expo.out' });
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
}

addEventListener('load', () => ScrollTrigger.refresh());
