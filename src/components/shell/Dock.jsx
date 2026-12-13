'use client';

import { useCallback, useRef } from 'react';
import Link from 'next/link';
import AppIcon from './AppIcon';
import { usePrefs } from './Prefs';
import { useShell, ROUTE_APPS } from './ShellState';

// Dock magnification: icons near the pointer grow, the way the macOS dock
// does. It is the shell's one piece of choreographed motion (MOTION 2), so it
// is skipped for touch input and for prefers-reduced-motion.
const REACH = 140; // px from the pointer where an icon starts to grow
const GROW = 0.45; // extra scale at the pointer

function useMagnify() {
  const listRef = useRef(null);
  const frame = useRef(0);

  const reset = useCallback(() => {
    cancelAnimationFrame(frame.current);
    listRef.current?.querySelectorAll('.dock__slot').forEach((el) => el.style.setProperty('--mag', '1'));
  }, []);

  const onPointerMove = useCallback((e) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 1023px)').matches) return;
    const x = e.clientX;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      listRef.current?.querySelectorAll('.dock__slot').forEach((el) => {
        const r = el.getBoundingClientRect();
        const d = Math.abs(x - (r.left + r.width / 2));
        const k = Math.max(0, 1 - d / REACH);
        el.style.setProperty('--mag', (1 + GROW * k * k).toFixed(3));
      });
    });
  }, []);

  return { listRef, onPointerMove, onPointerLeave: reset };
}

export default function Dock() {
  const { t } = usePrefs();
  const s = useShell();
  const { listRef, onPointerMove, onPointerLeave } = useMagnify();

  const routeState = (id) => {
    if (s.routeApp !== id || s.windowState === 'closed') return null;
    return s.windowState === 'minimized' ? 'minimized' : 'open';
  };

  const label = (text, state) => (
    <>
      <span className="dock__label">{text}</span>
      {state && <span className="visually-hidden">({state === 'minimized' ? t.shell.minimized : t.shell.running})</span>}
    </>
  );

  return (
    <nav className="dock" aria-label={t.shell.dock} data-tour="dock">
      <ul className="dock__list" ref={listRef} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
        {ROUTE_APPS.map((app) => {
          const state = routeState(app.id);
          return (
            <li key={app.id} className={`dock__slot ${app.id === 'home' ? 'dock__desktop-only' : ''}`}>
              <Link
                href={app.href}
                className="dock__item"
                data-state={state ?? undefined}
                aria-current={s.routeApp === app.id ? 'page' : undefined}
                onClick={() => {
                  // Same route: Next does not navigate, so restore here.
                  if (s.routeApp === app.id) s.restoreMain();
                }}
              >
                <AppIcon app={app.id} size="dock" />
                {label(t.apps[app.id], state)}
              </Link>
            </li>
          );
        })}
        <li className="dock__sep dock__desktop-only" role="separator" aria-hidden="true" />
        {['notes', 'music', 'terminal', 'settings'].map((id) => (
          <li key={id} className="dock__slot dock__desktop-only">
            <button type="button" className="dock__item" data-state={s.apps[id] ? 'open' : undefined} onClick={() => s.openApp(id)}>
              <AppIcon app={id} size="dock" />
              {label(t.apps[id], s.apps[id] ? 'open' : null)}
            </button>
          </li>
        ))}
        <li className="dock__sep dock__desktop-only" role="separator" aria-hidden="true" />
        <li className="dock__slot dock__desktop-only">
          <button type="button" className="dock__item" data-state={s.apps.preview ? 'open' : undefined} onClick={() => s.openApp('preview')}>
            <AppIcon app="cv" size="dock" />
            {label(t.apps.cv, s.apps.preview ? 'open' : null)}
          </button>
        </li>
        <li className="dock__slot dock__mobile-only">
          <button type="button" className="dock__item" onClick={() => s.setPaletteOpen(true)}>
            <AppIcon app="search" size="dock" />
            {label(t.shell.search)}
          </button>
        </li>
        <li className="dock__slot dock__desktop-only">
          <button type="button" className="dock__item dock__apps" onClick={() => s.setLauncherOpen(true)} aria-label={t.shell.showApps}>
            <AppIcon app="apps" size="dock" />
            <span className="dock__label" aria-hidden="true">
              {t.apps.apps}
            </span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
