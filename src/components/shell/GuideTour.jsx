'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePrefs } from './Prefs';
import { useShell } from './ShellState';
import { readJSON, writeJSON } from '@/lib/storage';

// Guided tour, modeled on the reference's Quick Start Guide (REDESIGN 14.38):
// three steps, each anchored to a real part of the shell with a highlight
// ring and a small card (counter, progress dots, title, text, optional quick
// action, Skip / Back / Next). It never blocks the page: only the card takes
// clicks. Shown once on a first visit, replayed from the "?" in the menu bar,
// the Help menu or Spotlight. Seen state is kept in this browser only.
const SEEN_KEY = 'rmd:tour:v1';
const STEPS = ['icons', 'dock', 'controls'];
const PAD = 12;
const GAP = 14;
const CARD_W = 292;
const CARD_H = 176;
const EASE = [0.23, 1, 0.32, 1];

function measure(id) {
  const els = [...document.querySelectorAll(`[data-tour="${id}"]`)].filter((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
  });
  const el = els[0];
  if (!el) return null;
  // The phone dock is the <ul> pill, not the full-width nav.
  const box = id === 'dock' ? el.querySelector('.dock__list') ?? el : el;
  const r = box.getBoundingClientRect();
  return { left: r.left - 4, top: r.top - 4, width: r.width + 8, height: r.height + 8 };
}

function place(id, t) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(CARD_W, vw - PAD * 2);
  const cx = (x) => Math.max(PAD, Math.min(x, vw - w - PAD));
  const cy = (y) => Math.max(42, Math.min(y, vh - CARD_H - PAD));
  if (!t) return { x: cx((vw - w) / 2), y: cy(vh * 0.24), w };
  if (id === 'controls') return { x: cx(t.left + t.width - w), y: cy(t.top + t.height + 10), w };
  // icons on a wide desktop sit in a right-hand column: float to their left.
  if (id === 'icons' && vw >= 1280 && t.left > w + GAP + PAD) return { x: cx(t.left - w - GAP), y: cy(t.top + 8), w };
  // otherwise the card goes above the target, or below it when there is no room.
  const above = t.top - CARD_H - GAP;
  return { x: cx(t.left + t.width / 2 - w / 2), y: above >= 42 ? above : cy(t.top + t.height + GAP), w };
}

export default function GuideTour() {
  const { t } = usePrefs();
  const s = useShell();
  const router = useRouter();
  const reduce = useReducedMotion();
  const g = t.shell.tour;
  const [i, setI] = useState(0);
  const [rect, setRect] = useState(null);
  const cardRef = useRef(null);
  const open = s.tourOpen;
  const id = STEPS[i];
  const last = i === STEPS.length - 1;

  const finish = useCallback(() => {
    writeJSON(SEEN_KEY, true);
    s.setTourOpen(false);
  }, [s]);

  // First visit: start once, on the home screen, after the shell has settled.
  useEffect(() => {
    if (readJSON(SEEN_KEY, false) || s.routeApp !== 'home') return;
    const timer = setTimeout(() => s.setTourOpen(true), 1400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Opening: always from step 1, on the home screen, with nothing in front.
  useEffect(() => {
    if (!open) return;
    setI(0);
    ['notes', 'music', 'preview', 'terminal', 'settings'].forEach((a) => s.apps[a] && s.closeApp(a));
    s.setLauncherOpen(false);
    s.setPaletteOpen(false);
    if (s.routeApp !== 'home') router.push('/');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const update = useCallback(() => setRect(open ? measure(id) : null), [open, id]);
  useLayoutEffect(() => {
    if (!open) return;
    // The home screen scrolls on a phone: bring the target into the middle of
    // the view first, clear of the dock, then measure it once it has settled.
    if (id === 'icons' || id === 'controls') {
      const el = document.querySelector(`[data-tour="${id}"]`);
      if (el && window.innerWidth < 1024 && id === 'icons') el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    } else {
      document.querySelector('.desk__area')?.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    }
    update();
    const raf = requestAnimationFrame(update);
    const mid = setTimeout(update, 350);
    const late = setTimeout(update, 700); // after the route, open and scroll animations
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(mid);
      clearTimeout(late);
      window.removeEventListener('resize', update);
    };
  }, [open, update, s.routeApp]);

  const next = useCallback(() => (last ? finish() : setI((v) => v + 1)), [last, finish]);
  const back = useCallback(() => setI((v) => Math.max(0, v - 1)), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'Escape') finish();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft' && i > 0) back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, i, finish, next, back]);

  // Move focus into the card so keyboard users land on it.
  useEffect(() => {
    if (open) cardRef.current?.focus({ preventScroll: true });
  }, [open, i]);

  const step = g.steps[id];
  const pos = open ? place(id, rect) : { x: 0, y: 0, w: CARD_W };
  const quick = () => {
    finish();
    if (id === 'icons') s.openApp('preview');
    else if (id === 'controls') s.setPaletteOpen(true);
  };
  const dur = reduce ? 0.1 : 0.24;

  return (
    <AnimatePresence>
      {open && (
        <>
          {rect && (
            <motion.div
              key="ring"
              className="tour__ring"
              aria-hidden="true"
              initial={{ opacity: 0, x: rect.left, y: rect.top, width: rect.width, height: rect.height }}
              animate={{ opacity: 1, x: rect.left, y: rect.top, width: rect.width, height: rect.height }}
              exit={{ opacity: 0, transition: { duration: 0.14 } }}
              transition={{ duration: dur, ease: EASE }}
            />
          )}
          <motion.aside
            key="card"
            ref={cardRef}
            tabIndex={-1}
            role="region"
            aria-label={g.name}
            aria-live="polite"
            className="tour__card"
            style={{ width: pos.w }}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.95, x: pos.x, y: pos.y + (reduce ? 0 : 6) }}
            animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.96, transition: { duration: 0.14 } }}
            transition={{ duration: dur, ease: EASE }}
          >
            <div className="tour__meta">
              <span className="tour__count">
                {i + 1} / {STEPS.length}
              </span>
              <span className="tour__dots" aria-hidden="true">
                {STEPS.map((k, n) => (
                  <i key={k} data-on={n === i || undefined} data-done={n < i || undefined} />
                ))}
              </span>
              <button type="button" className="tour__x" onClick={finish} aria-label={g.skip}>
                ×
              </button>
            </div>
            <h2 className="tour__title">{step.title}</h2>
            <p className="tour__body">{step.body}</p>
            {step.quick && (
              <button type="button" className="tour__quick" onClick={quick}>
                {step.quick} →
              </button>
            )}
            <div className="tour__nav">
              <button type="button" className="tour__skip" onClick={finish}>
                {g.skip}
              </button>
              <span className="tour__btns">
                {i > 0 && (
                  <button type="button" className="tour__btn" onClick={back}>
                    {g.back}
                  </button>
                )}
                <button type="button" className="tour__btn tour__btn--primary" onClick={next}>
                  {last ? g.done : g.next}
                </button>
              </span>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
