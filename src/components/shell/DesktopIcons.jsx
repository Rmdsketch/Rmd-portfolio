'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppIcon from './AppIcon';
import { usePrefs } from './Prefs';
import { useShell } from './ShellState';

// Desktop (mouse): one click selects, double-click opens, Enter opens.
// Touch and small screens: one tap opens, like an iOS home screen.
// Every icon has a real action; none is a dead shortcut.
const selectFirst = () => window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

export default function DesktopIcons() {
  const { t } = usePrefs();
  const s = useShell();
  const router = useRouter();
  const [selected, setSelected] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!selected) return;
    const onDown = (e) => {
      if (!e.target.closest?.('.desk-icon')) setSelected(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [selected]);

  // dockDup: the phone dock already holds Projects, About Me and Contact, so
  // the phone home grid leaves them out (one row, no duplicates). The desktop
  // icon column still shows them (REDESIGN 14.34).
  const icons = [
    { id: 'projects', icon: 'projects', label: t.apps.projects, href: '/projects', app: 'projects', dockDup: true },
    { id: 'about', icon: 'about', label: t.apps.about, href: '/about', app: 'about', dockDup: true },
    { id: 'cv', icon: 'cv', label: t.apps.cv, run: () => s.openApp('preview') },
    { id: 'contact', icon: 'contact', label: t.apps.contact, href: '/contact', app: 'contact', dockDup: true },
    { id: 'notes', icon: 'notes', label: t.apps.notes, run: () => s.openApp('notes') },
    { id: 'music', icon: 'music', label: t.apps.music, run: () => s.openApp('music'), mobileOnly: true },
    { id: 'terminal', icon: 'terminal', label: t.apps.terminal, run: () => s.openApp('terminal'), mobileOnly: true },
    { id: 'settings', icon: 'settings', label: t.apps.settings, run: () => s.openApp('settings'), mobileOnly: true },
  ];

  const open = (item) => {
    setSelected(null);
    if (item.run) return item.run();
    if (s.routeApp === item.app) s.restoreMain();
    router.push(item.href);
  };

  const handlers = (item) => ({
    'aria-describedby': 'desk-icon-hint',
    'data-selected': selected === item.id || undefined,
    onClick: (e) => {
      // e.detail is 0 for keyboard activation (Enter): that always opens.
      if (e.detail === 1 && selectFirst()) {
        e.preventDefault();
        setSelected(item.id);
        return;
      }
      if (item.href) {
        if (s.routeApp === item.app) s.restoreMain();
        setSelected(null);
        return; // the Link navigates
      }
      if (e.detail <= 1) open(item);
    },
    // Links already navigate on the second click (not prevented above).
    onDoubleClick: () => {
      if (!item.href) open(item);
    },
  });

  return (
    <nav className="desk-icons" aria-label={t.shell.desktopIcons} ref={rootRef} data-tour="icons">
      <p id="desk-icon-hint" className="visually-hidden">
        {t.shell.icons.openHint}
      </p>
      <ul>
        {icons.map((item) => (
          <li key={item.id} className={[item.mobileOnly && 'desk-icons__mobile-only', item.dockDup && 'desk-icons__dock-dup'].filter(Boolean).join(' ') || undefined}>
            {item.href ? (
              <Link href={item.href} className="desk-icon" {...handlers(item)}>
                <AppIcon app={item.icon} size="lg" />
                <span className="desk-icon__label">{item.label}</span>
              </Link>
            ) : (
              <button type="button" className="desk-icon" {...handlers(item)}>
                <AppIcon app={item.icon} size="lg" />
                <span className="desk-icon__label">{item.label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
