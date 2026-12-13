'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PiMagnifyingGlassBold } from 'react-icons/pi';
import { usePrefs } from './Prefs';
import { useShell } from './ShellState';
import { useDialog } from './Launcher';
import projects from '@/content/projects';
import { site } from '@/content/site';
import { fmt } from '@/lib/format';

export default function CommandPalette() {
  const { t, lang, toggleTheme, toggleLang } = usePrefs();
  const s = useShell();
  const router = useRouter();
  const p = t.shell.palette;
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState('');
  const inputRef = useRef(null);
  const close = () => s.setPaletteOpen(false);
  const dialog = useDialog(s.paletteOpen, close);

  // Reset on close, not on open: otherwise the old query flashes back for a
  // frame and the first keystrokes after Ctrl+K get appended to it.
  useEffect(() => {
    if (s.paletteOpen) {
      inputRef.current?.focus();
    } else {
      setQ('');
      setActive(0);
      setToast('');
    }
  }, [s.paletteOpen]);

  const go = (href, app) => () => {
    close();
    if (s.routeApp === app && href.split('#')[0] === window.location.pathname) s.restoreMain();
    router.push(href);
  };

  const items = useMemo(() => {
    const pages = [
      ['home', '/'],
      ['projects', '/projects'],
      ['about', '/about'],
      ['contact', '/contact'],
    ].map(([id, href]) => ({ id: `page-${id}`, group: p.groupPages, label: t.apps[id], keywords: `${id} ${href}`, run: go(href, id) }));
    const proj = projects.map((x) => ({
      id: `proj-${x.slug}`,
      group: p.groupProjects,
      label: x.title,
      keywords: `${x.stack.join(' ')} ${x.summary[lang]}`,
      run: go(`/projects/${x.slug}`, 'projects'),
    }));
    const actions = [
      {
        id: 'copy-email',
        group: p.groupActions,
        label: p.copyEmail,
        hint: site.email,
        keywords: 'email mail copy salin',
        run: async () => {
          try {
            await navigator.clipboard.writeText(site.email);
            setToast(p.emailCopied);
          } catch {
            setToast(site.email);
          }
        },
      },
      {
        id: 'cv',
        group: p.groupActions,
        label: p.downloadCv,
        keywords: 'cv resume pdf unduh download',
        run: () => {
          const a = document.createElement('a');
          a.href = site.cvPath;
          a.download = site.cvFileName;
          a.click();
          close();
        },
      },
      { id: 'notes', group: p.groupActions, label: p.openNotes, keywords: 'notes memo catatan', run: () => s.openApp('notes') },
      { id: 'music', group: p.groupActions, label: p.openMusic, keywords: 'music musik lagu song', run: () => s.openApp('music') },
      { id: 'terminal', group: p.groupActions, label: t.shell.menu.openTerminal, keywords: 'terminal shell command perintah cli', run: () => s.openApp('terminal') },
      { id: 'preview', group: p.groupActions, label: `${t.apps.cv}`, keywords: 'cv resume pdf preview lihat view', run: () => s.openApp('preview') },
      { id: 'theme', group: p.groupActions, label: p.toggleTheme, keywords: 'theme dark light tema gelap terang', run: () => { toggleTheme(); close(); } },
      { id: 'motion', group: p.groupActions, label: s.wallMotion ? t.shell.menu.motionOff : t.shell.menu.motionOn, keywords: 'wallpaper motion animation gerak animasi pause jeda', run: () => { s.toggleWallMotion(); close(); } },
      { id: 'settings', group: p.groupActions, label: t.apps.settings, keywords: 'settings pengaturan system appearance wallpaper display brightness kecerahan tema font teks', run: () => s.openApp('settings') },
      { id: 'lang', group: p.groupActions, label: p.toggleLang, keywords: 'language bahasa english indonesia', run: () => { toggleLang(); close(); } },
    ];
    return [...pages, ...proj, ...actions];
  }, [t, lang, s.routeApp, s.wallMotion]);

  const needle = q.trim().toLowerCase();
  const results = needle ? items.filter((i) => `${i.label} ${i.keywords} ${i.hint ?? ''}`.toLowerCase().includes(needle)) : items;
  const safeActive = Math.min(active, Math.max(0, results.length - 1));

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((safeActive + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((safeActive - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter' && results[safeActive]) {
      e.preventDefault();
      results[safeActive].run();
    }
  };

  let lastGroup = null;

  return (
    <dialog className="palette" aria-labelledby="palette-title" {...dialog}>
      <h2 id="palette-title" className="visually-hidden">
        {p.title}
      </h2>
      <div className="palette__field">
        <PiMagnifyingGlassBold aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[safeActive] ? `pal-${results[safeActive].id}` : undefined}
          aria-label={p.title}
          placeholder={p.placeholder}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <ul className="palette__list" id="palette-list" role="listbox" aria-label={p.title}>
        {results.length === 0 && (
          <li className="palette__empty" role="presentation">
            {fmt(p.empty, { q })}
          </li>
        )}
        {results.map((item, i) => {
          const header = item.group !== lastGroup;
          lastGroup = item.group;
          return (
            <li key={item.id} role="presentation">
              {header && (
                <span className="palette__group" aria-hidden="true">
                  {item.group}
                </span>
              )}
              <div
                id={`pal-${item.id}`}
                role="option"
                aria-selected={i === safeActive}
                className="palette__item"
                onMouseMove={() => setActive(i)}
                onClick={() => item.run()}
              >
                <span>{item.label}</span>
                {item.hint && <span className="palette__hint">{item.hint}</span>}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="palette__foot" aria-live="polite">
        {toast || p.hint}
      </p>
    </dialog>
  );
}
