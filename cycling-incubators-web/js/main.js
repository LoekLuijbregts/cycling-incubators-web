/* ================================================================
   LOEK LUIJBREGTS — CYCLING INCUBATORS
   Main JS · v1.0
   ================================================================ */

'use strict';

/* ── HELPERS ──────────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ── NAV ──────────────────────────────────────────────────────── */
const nav       = $('#nav');
const navToggle = $('#navToggle');
const navLinks  = $('#navLinks');

// Scroll class
window.addEventListener('scroll', () => {
  nav?.classList.toggle('is-scrolled', window.scrollY > 20);
}, { passive: true });

// Mobile toggle
navToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', open);

  // Animate hamburger lines
  const spans = $$('span', navToggle);
  if (open) {
    spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
    spans[1].style.transform = 'translateY(-6.5px) rotate(-45deg)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.transform = '';
  }
});

// Close on link click
$$('a', navLinks).forEach(a =>
  a.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    const spans = $$('span', navToggle);
    spans[0].style.transform = '';
    spans[1].style.transform = '';
  })
);

/* ── SMOOTH SCROLL ────────────────────────────────────────────── */
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id     = a.getAttribute('href');
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    const offset  = nav?.offsetHeight ?? 72;
    const y       = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });
});

/* ── REVEAL ON SCROLL ─────────────────────────────────────────── */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    revealObs.unobserve(entry.target);
  });
}, {
  threshold:  0.1,
  rootMargin: '0px 0px -36px 0px',
});

$$('.reveal').forEach((el, _, all) => {
  // Stagger siblings that share the same direct parent
  const parent   = el.parentElement;
  const siblings = all.filter(r => r.parentElement === parent);
  const idx      = siblings.indexOf(el);
  el.style.transitionDelay = `${idx * 75}ms`;
  revealObs.observe(el);
});

/* ── HERO: animate in on load ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  $$('.hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('is-visible'), 180 + i * 110);
  });
});

/* ── COUNTER ANIMATION ────────────────────────────────────────── */
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function runCounter(el) {
  const target   = parseFloat(el.dataset.target);
  const suffix   = el.dataset.suffix ?? '';
  const isInt    = Number.isInteger(target);
  const duration = 2200;
  const start    = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = easeOutCubic(progress);
    const value    = target * eased;

    if (target >= 10) {
      el.textContent = Math.floor(value).toLocaleString('en') + suffix;
    } else {
      el.textContent = value.toFixed(0) + suffix;
    }

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = target.toLocaleString('en') + suffix;
    }
  }

  requestAnimationFrame(tick);
}

const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    runCounter(entry.target);
    counterObs.unobserve(entry.target);
  });
}, { threshold: 0.6 });

$$('.stat__number[data-target]').forEach(el => counterObs.observe(el));

/* ── SUBTLE PARALLAX (hero image) ────────────────────────────── */
const heroImg = $('.hero__image-wrap img');

if (heroImg && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const onScroll = () => {
    const y = window.scrollY;
    if (y < window.innerHeight) {
      heroImg.style.transform = `translateY(${y * 0.18}px)`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}
