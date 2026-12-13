'use client';

import { useState } from 'react';
import { PiImageFill, PiInfoFill, PiMonitorFill, PiPaletteFill } from 'react-icons/pi';
import WindowFrame from './WindowFrame';
import { usePrefs } from './Prefs';
import { useShell, DEFAULT_SETTINGS, WALLPAPERS } from './ShellState';
import pkg from '../../../package.json';

// Proper names of the macOS-inspired scenes are the same in both languages.
const WALL_NAMES = { bigsur: 'Big Sur', monterey: 'Monterey', ventura: 'Ventura', sequoia: 'Sequoia' };

const PANES = [
  { id: 'appearance', Icon: PiPaletteFill },
  { id: 'wallpaper', Icon: PiImageFill },
  { id: 'displays', Icon: PiMonitorFill },
  { id: 'about', Icon: PiInfoFill },
];

// One row of mutually exclusive choices, as native radios so arrow keys work.
function Choice({ name, legend, value, options, onChange }) {
  return (
    <fieldset className="set__row">
      <legend className="set__label">{legend}</legend>
      <div className="set__seg">
        {options.map(([v, label]) => (
          <label key={v} className="set__opt">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * System Settings, in place of the old Certificates section (REDESIGN 14.9).
 * Every control changes something real: theme and language (cookies), text
 * size, wallpaper and brightness (this browser), wallpaper motion.
 */
export default function SettingsWindow() {
  const { t, lang, theme, setTheme, setLang } = usePrefs();
  const s = useShell();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [pane, setPane] = useState('appearance');
  const c = t.settings;
  const { textSize, wallpaper, brightness } = s.settings;

  return (
    <WindowFrame
      id="settings"
      titleId="settings-window-title"
      title={t.apps.settings}
      className="win--app win--settings"
      offset={offset}
      onOffset={setOffset}
      onClose={() => s.closeApp('settings')}
      onBack={() => s.closeApp('settings')}
    >
      <div className="win__body set-win">
        <div className="set">
          <nav className="set__side" aria-label={c.panes}>
            <ul>
              {PANES.map(({ id, Icon }) => (
                <li key={id}>
                  <button
                    type="button"
                    className="set__pane-btn"
                    aria-current={pane === id ? 'page' : undefined}
                    onClick={() => setPane(id)}
                  >
                    <span className={`set__pane-icon set__pane-icon--${id}`} aria-hidden="true">
                      <Icon />
                    </span>
                    {c[id]}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <section className="set__pane" aria-labelledby="set-pane-title">
            <h2 id="set-pane-title" className="set__title">
              {c[pane]}
            </h2>

            {pane === 'appearance' && (
              <div className="set__group">
                <Choice
                  name="set-theme"
                  legend={c.theme}
                  value={theme}
                  onChange={setTheme}
                  options={[
                    ['light', c.light],
                    ['dark', c.dark],
                  ]}
                />
                <Choice
                  name="set-lang"
                  legend={c.language}
                  value={lang}
                  onChange={setLang}
                  options={[
                    ['en', 'English'],
                    ['id', 'Bahasa Indonesia'],
                  ]}
                />
                <Choice
                  name="set-text"
                  legend={c.textSize}
                  value={textSize}
                  onChange={(v) => s.setSetting('textSize', v)}
                  options={[
                    ['s', c.small],
                    ['m', c.medium],
                    ['l', c.large],
                  ]}
                />
                <p className="set__note">{c.textSizeNote}</p>
              </div>
            )}

            {pane === 'wallpaper' && (
              <div className="set__group">
                <fieldset className="set__row">
                  <legend className="set__label">{c.picture}</legend>
                  <div className="set__walls">
                    {WALLPAPERS.map((v) => [v, WALL_NAMES[v] ?? c[v]]).map(([v, label]) => (
                      <label key={v} className="set__wall">
                        <input
                          type="radio"
                          name="set-wall"
                          value={v}
                          checked={wallpaper === v}
                          onChange={() => s.setSetting('wallpaper', v)}
                        />
                        <span className={`set__thumb set__thumb--${v}`} aria-hidden="true" />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="set__row set__row--switch">
                  <label htmlFor="set-motion" className="set__label">
                    {c.motion}
                  </label>
                  <input
                    id="set-motion"
                    type="checkbox"
                    role="switch"
                    className="switch"
                    checked={s.wallMotion}
                    disabled={wallpaper === 'plain'}
                    onChange={s.toggleWallMotion}
                  />
                </div>
                <p className="set__note">{wallpaper === 'plain' ? c.motionPlain : c.motionNote}</p>
              </div>
            )}

            {pane === 'displays' && (
              <div className="set__group">
                <div className="set__row">
                  <label htmlFor="set-bright" className="set__label">
                    {c.brightness}
                  </label>
                  <div className="set__slider">
                    <input
                      id="set-bright"
                      type="range"
                      min="50"
                      max="100"
                      step="5"
                      value={brightness}
                      aria-valuetext={`${brightness}%`}
                      onChange={(e) => s.setSetting('brightness', Number(e.target.value))}
                    />
                    <output htmlFor="set-bright">{brightness}%</output>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary btn--small set__reset"
                  disabled={brightness === DEFAULT_SETTINGS.brightness}
                  onClick={() => s.setSetting('brightness', DEFAULT_SETTINGS.brightness)}
                >
                  {c.resetBrightness}
                </button>
                <p className="set__note">{c.brightnessNote}</p>
              </div>
            )}

            {pane === 'about' && (
              <div className="set__group">
                <dl className="set__about">
                  <div>
                    <dt>{c.name}</dt>
                    <dd>Ramadani Portofolio</dd>
                  </div>
                  <div>
                    <dt>{c.version}</dt>
                    <dd>{pkg.version}</dd>
                  </div>
                  <div>
                    <dt>{c.stack}</dt>
                    <dd>Next.js 16 (App Router), React 19, react-icons</dd>
                  </div>
                </dl>
              </div>
            )}
          </section>
        </div>
      </div>
    </WindowFrame>
  );
}
