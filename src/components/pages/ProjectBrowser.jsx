'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  PiCaretLeftBold,
  PiCaretRightBold,
  PiCheckBold,
  PiClockFill,
  PiXBold,
  PiFolderSimpleFill,
  PiFunnelSimpleBold,
  PiGithubLogoFill,
  PiGlobeFill,
  PiCodeFill,
  PiListBulletsBold,
  PiMagnifyingGlassBold,
  PiSquaresFourBold,
} from 'react-icons/pi';
import ProjectLinks from './ProjectLinks';
import FolderIcon, { FolderDefs } from './FolderIcon';
import projects from '@/content/projects';
import { fmt } from '@/lib/format';
import { stillImage } from '@/lib/projectImage';
import { site } from '@/content/site';
import { readJSON } from '@/lib/storage';
import { RECENT_KEY } from './RememberProject';

// Tags like the reference's short colored list, not one tag per library: each
// tag groups the stack items that belong together, and a tag only appears when
// at least one project matches it (REDESIGN 14.17).
const TAGS = [
  { id: 'python', label: 'Python', match: ['Python'], color: '#0a84ff' },
  { id: 'ml', label: 'Machine Learning', match: ['TensorFlow', 'PyTorch'], color: '#30d158' },
  { id: 'flutter', label: 'Flutter', match: ['Flutter'], color: '#ff9f0a' },
  { id: 'react', label: 'React', match: ['React'], color: '#ff453a' },
  { id: 'web', label: 'HTML, CSS & JS', match: ['HTML5', 'CSS', 'JavaScript'], color: '#64d2ff' },
];
const hasTag = (proj, tag) => proj.stack.some((s) => tag.match.includes(s));

// Mouse on a desktop: one click selects (fills the info panel), double-click
// opens. Keyboard Enter and touch open at once, so nobody is stuck selecting.
const selectFirst = () => window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

/**
 * Finder-style project browser, following the reference: sidebar of real
 * filters, toolbar (back/forward, search, icon/list view), a folder grid, an
 * info panel for the selected folder, and a status bar.
 */
export default function ProjectBrowser({ p, lang }) {
  const router = useRouter();
  // Folder history is the Finder's own, like the reference: back/forward walk
  // the sidebar folders visited here, not the browser history.
  const [hist, setHist] = useState({ list: ['all'], at: 0 });
  const filter = hist.list[hist.at];
  const setFilter = (id) =>
    setHist((h) => (h.list[h.at] === id ? h : { list: [...h.list.slice(0, h.at + 1), id], at: h.at + 1 }));
  const [recent, setRecent] = useState([]);
  useEffect(() => {
    const saved = readJSON(RECENT_KEY, []);
    setRecent(Array.isArray(saved) ? saved.filter((slug) => projects.some((x) => x.slug === slug)) : []);
  }, []);
  const [query, setQuery] = useState('');
  const [view, setView] = useState('icons');
  const [selected, setSelected] = useState(projects[0].slug);

  const tags = useMemo(() => TAGS.filter((tag) => projects.some((x) => hasTag(x, tag))), []);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  // Phone / narrow window: the sidebar becomes one filter button + menu.
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);
  useEffect(() => {
    if (!filterOpen) return;
    const onDown = (e) => {
      if (!filterRef.current?.contains(e.target)) setFilterOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setFilterOpen(false);
        filterRef.current?.querySelector('.finder__filter-btn')?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [filterOpen]);

  const needle = query.trim().toLowerCase();
  const base = filter === 'recents' ? recent.map((slug) => projects.find((x) => x.slug === slug)) : projects;
  const shown = base.filter((x) => {
    if (filter === 'live' && !x.liveUrl) return false;
    if (filter === 'source' && !x.codeUrl) return false;
    if (filter.startsWith('tag:') && !hasTag(x, TAGS.find((tag) => tag.id === filter.slice(4)))) return false;
    if (needle && !`${x.title} ${x.stack.join(' ')}`.toLowerCase().includes(needle)) return false;
    return true;
  });

  // Keep the info panel on something that is actually listed.
  useEffect(() => {
    if (shown.length && !shown.some((x) => x.slug === selected)) setSelected(shown[0].slug);
  }, [shown, selected]);

  const current = shown.find((x) => x.slug === selected) ?? null;
  const NAMES = { all: p.all, recents: p.recents, live: p.live, source: p.source };
  const filterLabel = NAMES[filter] ?? TAGS.find((tag) => tag.id === filter.slice(4))?.label ?? filter;
  const open = (slug) => router.push(`/projects/${slug}`);

  const sideItem = (id, label, icon) => (
    <li key={id}>
      <button type="button" className="finder__filter" aria-pressed={filter === id} onClick={() => setFilter(id)}>
        {icon}
        <span className="finder__filter-label">{label}</span>
      </button>
    </li>
  );

  const pick = (id) => {
    setFilter(id);
    setFilterOpen(false);
  };
  const menuItem = (id, label, icon) => (
    <li key={id} role="none">
      <button type="button" role="menuitemradio" aria-checked={filter === id} className="finder__menu-item" onClick={() => pick(id)}>
        {icon}
        <span>{label}</span>
        {filter === id && <PiCheckBold className="finder__menu-check" aria-hidden="true" />}
      </button>
    </li>
  );

  const itemProps = (proj) => ({
    href: `/projects/${proj.slug}`,
    'data-selected': selected === proj.slug || undefined,
    onFocus: () => setSelected(proj.slug),
    onClick: (e) => {
      // e.detail is 0 for keyboard activation: Enter always opens.
      if (e.detail === 1 && selectFirst()) {
        e.preventDefault();
        setSelected(proj.slug);
      }
    },
    onDoubleClick: () => open(proj.slug),
  });

  return (
    <div className="finder" data-view={view}>
      <FolderDefs />
      <nav className="finder__side" aria-label={p.sidebar}>
        <p className="finder__group-title">{p.favorites}</p>
        <ul className="finder__group">
          {sideItem('recents', p.recents, <PiClockFill aria-hidden="true" />)}
          {sideItem('all', p.all, <PiFolderSimpleFill aria-hidden="true" />)}
          {sideItem('live', p.live, <PiGlobeFill aria-hidden="true" />)}
          {sideItem('source', p.source, <PiCodeFill aria-hidden="true" />)}
        </ul>
        <p className="finder__group-title">{p.locations}</p>
        <ul className="finder__group">
          <li>
            <a className="finder__filter" href={site.social.github.url} target="_blank" rel="noreferrer">
              <PiGithubLogoFill aria-hidden="true" />
              <span className="finder__filter-label">{site.social.github.user}</span>
            </a>
          </li>
        </ul>
        <p className="finder__group-title">{p.tagsTitle}</p>
        <ul className="finder__group">
          {tags.map((tag) =>
            sideItem(`tag:${tag.id}`, tag.label, <span className="finder__dot" style={{ background: tag.color }} aria-hidden="true" />)
          )}
        </ul>
      </nav>

      <div className="finder__toolbar">
        <div className="finder__nav">
          <button type="button" className="finder__tool" onClick={() => setHist((h) => ({ ...h, at: h.at - 1 }))} disabled={hist.at === 0} aria-label={p.back}>
            <PiCaretLeftBold aria-hidden="true" />
          </button>
          <button type="button" className="finder__tool" onClick={() => setHist((h) => ({ ...h, at: h.at + 1 }))} disabled={hist.at === hist.list.length - 1} aria-label={p.forward}>
            <PiCaretRightBold aria-hidden="true" />
          </button>
        </div>
        <p className="finder__where">{filterLabel}</p>
        <div className="finder__search" data-open={searchOpen || query ? true : undefined}>
          <button
            type="button"
            className="finder__search-btn"
            aria-label={p.search}
            onClick={() => {
              setSearchOpen(true);
              searchRef.current?.focus();
            }}
          >
            <PiMagnifyingGlassBold aria-hidden="true" />
          </button>
          <input
            ref={searchRef}
            type="search"
            aria-label={p.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={() => !query && setSearchOpen(false)}
            placeholder={p.search}
          />
        </div>
        <div className="finder__filter-wrap" ref={filterRef}>
          <button
            type="button"
            className="finder__tool finder__filter-btn"
            aria-label={filter === 'all' ? p.filter : `${p.filter}: ${filterLabel}`}
            aria-haspopup="menu"
            aria-expanded={filterOpen}
            data-active={filter !== 'all' || undefined}
            onClick={() => setFilterOpen((v) => !v)}
          >
            <PiFunnelSimpleBold aria-hidden="true" />
          </button>
          {filterOpen && (
            <div className="finder__menu" role="menu" aria-label={p.filter}>
              <p className="finder__menu-title">{p.favorites}</p>
              <ul>
                {menuItem('all', p.all, <PiFolderSimpleFill aria-hidden="true" />)}
                {menuItem('recents', p.recents, <PiClockFill aria-hidden="true" />)}
                {menuItem('live', p.live, <PiGlobeFill aria-hidden="true" />)}
                {menuItem('source', p.source, <PiCodeFill aria-hidden="true" />)}
              </ul>
              <p className="finder__menu-title">{p.tagsTitle}</p>
              <ul>
                {tags.map((tag) =>
                  menuItem(`tag:${tag.id}`, tag.label, <span className="finder__dot" style={{ background: tag.color }} aria-hidden="true" />)
                )}
              </ul>
            </div>
          )}
        </div>
        <div className="finder__views" role="group" aria-label={p.view}>
          <button type="button" className="finder__tool" aria-pressed={view === 'icons'} onClick={() => setView('icons')} aria-label={p.viewIcons}>
            <PiSquaresFourBold aria-hidden="true" />
          </button>
          <button type="button" className="finder__tool" aria-pressed={view === 'list'} onClick={() => setView('list')} aria-label={p.viewList}>
            <PiListBulletsBold aria-hidden="true" />
          </button>
        </div>
      </div>

      {filter !== 'all' && (
        <p className="finder__active" role="status">
          <span>{filterLabel}</span>
          <button type="button" className="finder__active-x" onClick={() => pick('all')} aria-label={p.clearFilter}>
            <PiXBold aria-hidden="true" />
          </button>
        </p>
      )}

      <div className="finder__main">
        {shown.length === 0 ? (
          <div className="finder__empty" role="status">
            <p>{filter === 'recents' && !needle ? p.noRecents : fmt(p.noMatch, { q: query.trim() || filterLabel })}</p>
            <button
              type="button"
              className="btn btn--secondary btn--small"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
            >
              {p.showAll}
            </button>
          </div>
        ) : view === 'icons' ? (
          <ul className="folders" aria-label={filterLabel}>
            {shown.map((proj) => (
              <li key={proj.slug}>
                <Link className="folder" {...itemProps(proj)}>
                  <span className="folder__tile"><FolderIcon className="folder__icon" /></span>
                  <span className="folder__name">{proj.title}</span>
                  <span className="folder__meta">{proj.team ? p.team : p.solo}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="flist" aria-label={filterLabel}>
            {shown.map((proj) => {
              const img = stillImage(proj);
              return (
                <li key={proj.slug}>
                  <Link className="flist__row" {...itemProps(proj)}>
                    {img ? (
                      <Image src={img} alt="" className="flist__thumb" sizes="32px" />
                    ) : (
                      <FolderIcon className="flist__thumb flist__thumb--icon" />
                    )}
                    <span className="flist__name">{proj.title}</span>
                    <span className="flist__kind">{proj.team ? p.team : p.solo}</span>
                    <span className="flist__stack">{proj.stack.slice(0, 3).join(', ')}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <aside className="finder__info" aria-label={p.info} aria-live="polite">
        {current ? (
          <>
            {stillImage(current) ? (
              <Image src={stillImage(current)} alt="" className="finder__preview" sizes="280px" loading="eager" />
            ) : (
              <span className="finder__preview finder__preview--icon" aria-hidden="true">
                <FolderIcon />
              </span>
            )}
            <h2 className="finder__title">{current.title}</h2>
            <p className="finder__kind">{current.team ? p.team : p.solo}</p>
            <p className="finder__summary">{current.summary[lang]}</p>
            <p className="finder__label">{p.stack}</p>
            <ul className="tags" aria-label={p.stack}>
              {current.stack.slice(0, 6).map((s) => (
                <li key={s} className="tag tag--small">
                  {s}
                </li>
              ))}
            </ul>
            <Link href={`/projects/${current.slug}`} className="btn btn--primary finder__open">
              {p.openCase}
              <span className="visually-hidden">: {current.title}</span>
            </Link>
            <ProjectLinks project={current} t={p} showDetails={false} />
          </>
        ) : (
          <p className="finder__pick">{p.pickOne}</p>
        )}
      </aside>

      <p className="finder__status" aria-live="polite">
        <span>{fmt(p.items, { n: shown.length })}</span>
        <span className="finder__hint">{p.openHint}</span>
      </p>
    </div>
  );
}
