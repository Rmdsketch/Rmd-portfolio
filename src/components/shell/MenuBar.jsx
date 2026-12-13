'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { PiMagnifyingGlassBold, PiMoonBold, PiQuestionBold, PiSunBold } from 'react-icons/pi';
import { usePrefs } from './Prefs';
import LangSwitch from './LangSwitch';
import { useShell } from './ShellState';
import { useNow, timeParts } from './useNow';
import { site } from '@/content/site';
import { fmt } from '@/lib/format';

/**
 * macOS-style menu bar. Every menu item does something real; there are no
 * decorative File/Edit/View menus. Once one menu is open, hovering another
 * title switches to it, the way a desktop menu bar behaves.
 */
function BarMenus({ menus }) {
  const [open, setOpen] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        const id = open;
        setOpen(null);
        rootRef.current?.querySelector(`[data-menu="${id}"]`)?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onListKey = (e) => {
    const els = [...e.currentTarget.querySelectorAll('[role="menuitem"]')];
    const i = els.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      els[(i + 1) % els.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      els[(i - 1 + els.length) % els.length]?.focus();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const ids = menus.map((m) => m.id);
      const next = ids[(ids.indexOf(open) + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length];
      setOpen(next);
    }
  };

  return (
    <ul className="menubar__menus" ref={rootRef}>
      {menus.map((m) => (
        <li key={m.id} className="menubar__menu">
          <button
            type="button"
            data-menu={m.id}
            className={`menubar__title ${m.className ?? ''}`}
            aria-haspopup="menu"
            aria-expanded={open === m.id}
            aria-label={m.ariaLabel}
            onClick={() => setOpen((cur) => (cur === m.id ? null : m.id))}
            onPointerEnter={() => open && open !== m.id && setOpen(m.id)}
          >
            {m.title}
          </button>
          {open === m.id && (
            <ul
              className="menubar__list"
              role="menu"
              aria-label={m.ariaLabel ?? m.title}
              onKeyDown={onListKey}
              ref={(el) => el?.querySelector('[role="menuitem"]')?.focus({ preventScroll: true })}
            >
              {m.items.map((item, i) =>
                item.separator ? (
                  <li key={`sep-${i}`} role="separator" className="menubar__sep" />
                ) : (
                  <li key={item.label} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      className="menubar__item"
                      onClick={() => {
                        setOpen(null);
                        item.onSelect();
                      }}
                    >
                      <span>{item.label}</span>
                      {item.hint && <kbd className="menubar__hint">{item.hint}</kbd>}
                    </button>
                  </li>
                )
              )}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function MenuBar() {
  const { t, lang, theme, toggleTheme, toggleLang, langPending } = usePrefs();
  const s = useShell();
  const router = useRouter();
  const now = useNow(1000);
  const time = now ? timeParts(now, site.location.timeZone, lang) : null;
  const sh = t.shell;
  const m = sh.menu;

  // The bold app name follows the front-most open window, like macOS.
  const front = [...s.zOrder].reverse().find((id) => (id === 'main' ? s.windowState === 'open' : s.apps[id]));
  const frontName = front === 'main' || !front ? t.apps[s.routeApp] ?? site.brand : front === 'preview' ? t.apps.cv : t.apps[front];

  const go = (href, app) => () => {
    if (s.routeApp === app && href.split('#')[0] === window.location.pathname) s.restoreMain();
    router.push(href);
  };

  const menus = [
    {
      id: 'brand',
      title: (
        <span className="menubar__logo" aria-hidden="true">
          <Image src="/icons/favicon-64.png" alt="" width={18} height={18} />
        </span>
      ),
      ariaLabel: m.brand,
      className: 'menubar__title--logo',
      items: [
        { label: m.aboutSite, onSelect: go('/', 'home') },
        {
          label: m.downloadCv,
          onSelect: () => {
            const a = document.createElement('a');
            a.href = site.cvPath;
            a.download = site.cvFileName;
            a.click();
          },
        },
        { separator: true },
        { label: theme === 'dark' ? sh.themeToLight : sh.themeToDark, onSelect: toggleTheme },
        { label: sh.switchLanguage, onSelect: toggleLang },
        { label: s.wallMotion ? m.motionOff : m.motionOn, onSelect: s.toggleWallMotion },
        { separator: true },
        { label: m.settings, onSelect: () => s.openApp('settings') },
      ],
    },
    {
      id: 'go',
      title: m.go,
      items: [
        { label: t.apps.home, onSelect: go('/', 'home') },
        { label: t.apps.projects, onSelect: go('/projects', 'projects') },
        { label: t.apps.about, onSelect: go('/about', 'about') },
        { label: t.apps.contact, onSelect: go('/contact', 'contact') },
      ],
    },
    {
      id: 'window',
      title: m.window,
      items: [
        { label: sh.window.minimize, onSelect: () => s.setWindowState('minimized') },
        { label: s.maximized ? sh.window.restore : sh.window.maximize, onSelect: () => { s.restoreMain(); s.setMaximized((v) => !v); } },
        { label: m.bringFront, onSelect: s.restoreMain },
        { separator: true },
        { label: m.showApps, onSelect: () => s.setLauncherOpen(true) },
      ],
    },
    {
      id: 'help',
      title: m.help,
      items: [
        { label: m.openSearch, hint: s.shortcutKey, onSelect: () => s.setPaletteOpen(true) },
        { label: sh.tour.replay, onSelect: () => s.setTourOpen(true) },
        { label: m.terminalHelp, onSelect: () => s.openApp('terminal') },
      ],
    },
  ];

  return (
    <header className="menubar">
      <div className="menubar__start">
        <BarMenus menus={menus} />
        <p className="menubar__app" aria-live="polite">
          {frontName}
        </p>
      </div>

      <div className="menubar__end">
        <LangSwitch />
        <button type="button" className="menubar__btn" onClick={toggleTheme} aria-label={theme === 'dark' ? sh.themeToLight : sh.themeToDark}>
          {theme === 'dark' ? <PiSunBold aria-hidden="true" /> : <PiMoonBold aria-hidden="true" />}
        </button>
        <span className="menubar__tour" data-tour="controls">
        <button type="button" className="menubar__btn menubar__help" onClick={() => s.setTourOpen(true)} aria-label={sh.tour.replay} title={sh.tour.replay}>
          <PiQuestionBold aria-hidden="true" />
        </button>
        <button
          type="button"
          className="menubar__btn menubar__search"
          onClick={() => s.setPaletteOpen(true)}
          aria-label={fmt(sh.searchShortcut, { key: s.shortcutKey })}
          title={fmt(sh.searchShortcut, { key: s.shortcutKey })}
        >
          <PiMagnifyingGlassBold aria-hidden="true" />
        </button>
        </span>
        <button type="button" className="menubar__btn menubar__clock" popoverTarget="calendar-popover" aria-label={sh.calendar}>
          {time ? (
            <>
              <span className="menubar__date">{time.shortDate}</span>
              <span className="tabular">{time.hhmm}</span>
            </>
          ) : (
            <span className="tabular" aria-hidden="true">
              --:--
            </span>
          )}
        </button>
      </div>

      <div id="calendar-popover" popover="auto" className="popover calendar">
        <p className="calendar__date">{time?.longDate}</p>
        <p className="calendar__time">
          <span className="tabular">
            {time?.hhmm}
            <span className="calendar__sec">:{time?.ss}</span>
          </span>
          <span className="calendar__zone">
            {fmt(sh.localTime, { city: site.location.city })} · {site.location.utcLabel}
          </span>
        </p>
        <div className="calendar__status">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <p className="calendar__status-title">{sh.status}</p>
            <p className="calendar__status-body">{sh.statusDetail}</p>
          </div>
        </div>
        <Link href="/contact" className="btn btn--primary btn--block" onClick={() => document.getElementById('calendar-popover')?.hidePopover()}>
          {sh.contactMe}
        </Link>
      </div>
    </header>
  );
}
