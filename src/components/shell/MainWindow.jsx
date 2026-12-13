'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import WindowFrame from './WindowFrame';
import { usePrefs } from './Prefs';
import { useShell } from './ShellState';
import { site } from '@/content/site';

export default function MainWindow({ children }) {
  const { t } = usePrefs();
  const s = useShell();
  const pathname = usePathname();
  const router = useRouter();
  // Phone: the window never really closes or minimizes, it hands the screen
  // back to the home screen (REDESIGN 14.36). `enter` flips between two class
  // names so the open animation replays on every route change.
  const phoneNow = () => window.matchMedia('(max-width: 1023.98px)').matches;
  const [enter, setEnter] = useState(0);
  useEffect(() => {
    setEnter((n) => n + 1);
  }, [pathname]);
  const bodyRef = useRef(null);
  const appTitle = t.apps[s.routeApp] ?? site.brand;
  const deep = pathname.split('/').length > 2;
  const section = `/${pathname.split('/')[1]}`;

  // The window body (desktop) or the desktop area (mobile) is the scroller,
  // so a route change has to reset it by hand.
  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0);
    bodyRef.current?.closest('.desk__area')?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <WindowFrame
      id="main"
      titleId="main-window-title"
      title={appTitle}
      className={`win--main win--enter-${enter % 2}${deep ? ' win--deep' : ''}${s.routeApp === 'projects' && !deep ? ' win--finder' : ''}`}
      offset={s.offset}
      onOffset={s.setOffset}
      maximized={s.maximized}
      // Home is the profile card on the desktop, not a window, so it never hides.
      hidden={s.routeApp !== 'home' && s.windowState !== 'open'}
      onMinimize={() => s.setWindowState('minimized')}
      onMaximize={() => s.setMaximized((m) => !m)}
      onClose={() => {
        if (phoneNow()) {
          if (s.routeApp !== 'home') router.push('/');
          return;
        }
        s.setWindowState('closed');
        s.setMaximized(false);
        s.setOffset({ x: 0, y: 0 });
      }}
      backHref={s.routeApp === 'home' ? undefined : deep ? section : '/'}
      backLabel={deep ? t.apps[s.routeApp] : t.apps.home}
    >
      <div className="win__body" id="content" ref={bodyRef} tabIndex={-1}>
        {children}
      </div>
    </WindowFrame>
  );
}

export function ClosedCard() {
  const { t } = usePrefs();
  const { windowState, restoreMain, routeApp } = useShell();
  if (windowState !== 'closed' || routeApp === 'home') return null;
  return (
    <div className="closed-card" role="status">
      <p className="closed-card__title">{t.shell.closed.title}</p>
      <p className="closed-card__body">{t.shell.closed.body}</p>
      <button type="button" className="btn btn--primary" onClick={restoreMain}>
        {t.shell.closed.reopen}
      </button>
    </div>
  );
}
