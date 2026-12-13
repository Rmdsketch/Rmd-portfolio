'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  PiArrowUpRightBold,
  PiFolderSimpleFill,
} from 'react-icons/pi';
import WidgetFrame from './WidgetFrame';
import ClockWidget from './ClockWidget';
import WeatherWidget from './WeatherWidget';
import GitHubWidget from './GitHubWidget';
import MemoEditor from './MemoEditor';
import Menu from '../ui/Menu';
import { usePrefs } from '../shell/Prefs';
import { useShell } from '../shell/ShellState';
import projects from '@/content/projects';
import { useMusic } from '../shell/MusicState';
import { Cover, Scrubber, Transport } from '../shell/MusicApp';
import { fmt } from '@/lib/format';
import { stillImage } from '@/lib/projectImage';

// No options menu here or on GitHub: the header is too narrow at widget size,
// and hiding a widget is also available in Apps (Launcher).
function MemoWidget() {
  const { t } = usePrefs();
  const { openApp } = useShell();
  return (
    <WidgetFrame id="memo" label={t.widgets.memo.name} className="widget--memo-paper">
      <div className="widget__head memo__band">
        <span className="widget__title">{t.widgets.memo.name}</span>
        <div className="widget__head-end">
          <button type="button" className="pill-link pill-link--memo" onClick={() => openApp('notes')}>
            {t.apps.notes}
            <PiArrowUpRightBold aria-hidden="true" />
          </button>
        </div>
      </div>
      <MemoEditor />
    </WidgetFrame>
  );
}

function Thumb({ proj }) {
  const img = stillImage(proj);
  if (img) return <Image src={img} alt="" className="pinned__thumb" sizes="40px" />;
  return (
    <span className="pinned__thumb pinned__thumb--letter" aria-hidden="true">
      {proj.title.slice(0, 1)}
    </span>
  );
}

function PinnedWidget() {
  const { t } = usePrefs();
  const { setWidgetVisible } = useShell();
  const p = t.widgets.pinned;
  return (
    <WidgetFrame id="pinned" label={p.name}>
      <div className="widget__head">
        <span className="widget__title widget__title--strong">
          <PiFolderSimpleFill aria-hidden="true" className="pinned__folder" />
          {p.name}
        </span>
        <div className="widget__head-end">
          <Link href="/projects" className="pill-link">
            {fmt(p.all, { n: projects.length })}
            <PiArrowUpRightBold aria-hidden="true" />
          </Link>
          <Menu label={p.name + ': ' + t.widgets.options} items={[{ label: t.widgets.remove, onSelect: () => setWidgetVisible('pinned', false) }]} />
        </div>
      </div>
      <ul className="pinned">
        {projects.map((proj) => (
          <li key={proj.slug}>
            <Link href={`/projects/${proj.slug}`} className="pinned__row">
              <Thumb proj={proj} />
              <span className="pinned__text">
                <span className="pinned__title">{proj.title}</span>
                <span className="pinned__meta">
                  {proj.team ? t.projects.team : t.projects.solo} · {proj.year}
                </span>
              </span>
              <PiArrowUpRightBold aria-hidden="true" className="pinned__go" />
            </Link>
          </li>
        ))}
      </ul>
    </WidgetFrame>
  );
}


function MusicWidget() {
  const { t } = usePrefs();
  const { setWidgetVisible, openApp } = useShell();
  const mu = useMusic();
  const m = t.widgets.music;
  return (
    <WidgetFrame id="music" label={m.name}>
      <div className="widget__head">
        <span className="widget__title">
          {m.name} · {mu.playing ? m.playingNow : mu.loaded ? m.paused : m.stopped}
        </span>
        <Menu
          label={m.name + ': ' + t.widgets.options}
          items={[
            { label: m.openPlayer, onSelect: () => openApp('music') },
            { label: t.widgets.remove, onSelect: () => setWidgetVisible('music', false) },
          ]}
        />
      </div>
      <div className="mw">
        <Cover track={mu.current} className="mw__art" />
        <div className="mw__info" aria-live="polite">
          <span className="mw__title">{mu.current.title}</span>
          <span className="mw__artist">{mu.current.artist}</span>
          <Scrubber compact />
        </div>
      </div>
      <Transport />
    </WidgetFrame>
  );
}

export default function WidgetLayer() {
  const { t } = usePrefs();
  return (
    <div className="widgets" role="region" aria-label={t.shell.widgets}>
      <ClockWidget />
      <WeatherWidget />
      <GitHubWidget />
      <MemoWidget />
      <PinnedWidget />
      <MusicWidget />
    </div>
  );
}
