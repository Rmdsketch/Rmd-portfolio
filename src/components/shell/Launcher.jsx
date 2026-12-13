'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { PiXBold } from 'react-icons/pi';
import AppIcon from './AppIcon';
import { usePrefs } from './Prefs';
import { useShell, WIDGETS } from './ShellState';

/** Native <dialog>: focus trap, Escape, and inert background for free. */
export function useDialog(open, onClose) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const props = {
    ref,
    // The close event is queued, so it can arrive after a quick reopen
    // (Escape, then Ctrl+K at once). Only sync state if still closed.
    onClose: () => {
      if (!ref.current?.open) onClose();
    },
    // Escape goes through React state; the effect above then closes the DOM.
    // Letting the browser close it first left state one tick behind.
    onCancel: (e) => {
      e.preventDefault();
      onClose();
    },
    onClick: (e) => {
      if (e.target === ref.current) onClose();
    },
  };
  return props;
}

export default function Launcher() {
  const { t } = usePrefs();
  const s = useShell();
  const l = t.shell.launcher;
  const close = () => s.setLauncherOpen(false);
  const dialog = useDialog(s.launcherOpen, close);

  const restoreIfSame = (id) => () => {
    close();
    if (s.routeApp === id) s.restoreMain();
  };

  const widgetNames = {
    clock: t.widgets.clock.name,
    weather: t.widgets.weather.name,
    github: t.widgets.github.name,
    memo: t.widgets.memo.name,
    pinned: t.widgets.pinned.name,
    music: t.widgets.music.name,
  };

  return (
    <dialog className="launcher" aria-labelledby="launcher-title" {...dialog}>
      <div className="launcher__inner">
        <div className="launcher__head">
          <h2 id="launcher-title">{l.title}</h2>
          <button type="button" className="icon-btn icon-btn--glass" onClick={close} aria-label={t.shell.window.close}>
            <PiXBold aria-hidden="true" />
          </button>
        </div>

        <h3 className="launcher__section">{l.appsSection}</h3>
        <ul className="launcher__grid">
          {[
            ['home', '/'],
            ['projects', '/projects'],
            ['about', '/about'],
            ['contact', '/contact'],
          ].map(([id, href]) => (
            <li key={id}>
              <Link href={href} className="launcher__app" onClick={restoreIfSame(id)}>
                <AppIcon app={id} size="lg" />
                <span>{t.apps[id]}</span>
              </Link>
            </li>
          ))}
          <li>
            <button type="button" className="launcher__app" onClick={() => s.openApp('notes')}>
              <AppIcon app="notes" size="lg" />
              <span>{t.apps.notes}</span>
            </button>
          </li>
          <li>
            <button type="button" className="launcher__app" onClick={() => s.openApp('music')}>
              <AppIcon app="music" size="lg" />
              <span>{t.apps.music}</span>
            </button>
          </li>
          <li>
            <button type="button" className="launcher__app" onClick={() => s.openApp('terminal')}>
              <AppIcon app="terminal" size="lg" />
              <span>{t.apps.terminal}</span>
            </button>
          </li>
          <li>
            <button type="button" className="launcher__app" onClick={() => s.openApp('settings')}>
              <AppIcon app="settings" size="lg" />
              <span>{t.apps.settings}</span>
            </button>
          </li>
          <li>
            <button type="button" className="launcher__app" onClick={() => s.openApp('preview')}>
              <AppIcon app="cv" size="lg" />
              <span>{t.apps.cv}</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className="launcher__app"
              onClick={() => {
                close();
                s.setPaletteOpen(true);
              }}
            >
              <AppIcon app="search" size="lg" />
              <span>{t.shell.search}</span>
            </button>
          </li>
        </ul>

        <h3 className="launcher__section">{l.widgetsSection}</h3>
        <p className="launcher__hint">{l.widgetsHint}</p>
        <ul className="launcher__toggles">
          {WIDGETS.map((w) => {
            const on = s.widgets[w.id].visible;
            return (
              <li key={w.id} className={w.mobile ? '' : 'launcher__desktop-only'}>
                <button type="button" className="toggle" aria-pressed={on} onClick={() => s.setWidgetVisible(w.id, !on)}>
                  <span>{widgetNames[w.id]}</span>
                  <span className="toggle__state">{on ? l.shown : l.hidden}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="launcher__row">
          <button type="button" className="btn btn--glass btn--small launcher__reset" onClick={s.resetWidgets}>
            {l.resetLayout}
          </button>
          <button type="button" className="btn btn--glass btn--small" aria-pressed={!s.wallMotion} onClick={s.toggleWallMotion}>
            {s.wallMotion ? t.shell.menu.motionOff : t.shell.menu.motionOn}
          </button>
        </div>
      </div>
    </dialog>
  );
}
