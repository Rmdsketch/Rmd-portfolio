'use client';

import { useState } from 'react';
import {
  PiPauseFill,
  PiPlayFill,
  PiRepeatBold,
  PiShuffleBold,
  PiSkipBackFill,
  PiSkipForwardFill,
  PiSpeakerHighFill,
  PiSpeakerSlashFill,
} from 'react-icons/pi';
import { usePrefs } from './Prefs';
import { useMusic, clock } from './MusicState';
import tracks, { thumbOf } from '@/content/music';
import { fmt } from '@/lib/format';

/** Original cover tile: the track's two colors and its initial. */
export function Cover({ track, className = '' }) {
  return (
    <span className={`cover ${className}`} style={{ '--c1': track.cover[0], '--c2': track.cover[1] }} aria-hidden="true">
      {track.title.charAt(0)}
    </span>
  );
}

export function Scrubber({ compact = false }) {
  const { t } = usePrefs();
  const mu = useMusic();
  const m = t.widgets.music;
  const max = Math.max(1, Math.floor(mu.duration));
  return (
    <div className={`scrub ${compact ? 'scrub--compact' : ''}`}>
      <span className="scrub__time">{clock(mu.time)}</span>
      <input
        type="range"
        min="0"
        max={max}
        step="1"
        value={Math.min(max, Math.floor(mu.time))}
        disabled={!mu.loaded || !mu.duration}
        onChange={(e) => mu.seek(Number(e.target.value))}
        aria-label={m.seek}
        aria-valuetext={`${clock(mu.time)} / ${clock(mu.duration)}`}
        style={{ '--pct': `${(Math.min(mu.time, max) / max) * 100}%` }}
      />
      <span className="scrub__time">{mu.duration ? clock(mu.duration) : '-:--'}</span>
    </div>
  );
}

export function Transport({ size = 'md' }) {
  const { t } = usePrefs();
  const mu = useMusic();
  const m = t.widgets.music;
  return (
    <div className={`transport transport--${size}`}>
      {size === 'lg' && (
        <button type="button" className="transport__btn transport__btn--toggle" aria-pressed={mu.shuffle} onClick={mu.toggleShuffle} aria-label={m.shuffle}>
          <PiShuffleBold aria-hidden="true" />
        </button>
      )}
      <button type="button" className="transport__btn" onClick={mu.prev} aria-label={m.prev}>
        <PiSkipBackFill aria-hidden="true" />
      </button>
      <button
        type="button"
        className="transport__btn transport__btn--main"
        onClick={mu.toggle}
        aria-label={mu.playing ? m.pause : fmt(m.play, { title: mu.current.title })}
      >
        {mu.playing ? <PiPauseFill aria-hidden="true" /> : <PiPlayFill aria-hidden="true" />}
      </button>
      <button type="button" className="transport__btn" onClick={mu.next} aria-label={m.next}>
        <PiSkipForwardFill aria-hidden="true" />
      </button>
      {size === 'lg' && (
        <button type="button" className="transport__btn transport__btn--toggle" aria-pressed={mu.repeat} onClick={mu.toggleRepeat} aria-label={m.repeat}>
          <PiRepeatBold aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/** The Music window: Now / Recent, like the reference's music widget. */
export default function MusicApp() {
  const { t } = usePrefs();
  const mu = useMusic();
  const m = t.widgets.music;
  const [tab, setTab] = useState('now');
  const cur = mu.current;
  const order = [...mu.recent.map((id) => tracks.findIndex((x) => x.id === id)), ...tracks.map((_, i) => i)].filter(
    (i, k, arr) => i >= 0 && arr.indexOf(i) === k
  );

  return (
    <div className="music">
      <div className="music__tabs" role="tablist" aria-label={m.name}>
        {['now', 'recent'].map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`music-tab-${id}`}
            aria-controls={`music-panel-${id}`}
            aria-selected={tab === id}
            tabIndex={tab === id ? 0 : -1}
            className="music__tab"
            onClick={() => setTab(id)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                const nextId = id === 'now' ? 'recent' : 'now';
                setTab(nextId);
                document.getElementById(`music-tab-${nextId}`)?.focus();
              }
            }}
          >
            {m[id]}
          </button>
        ))}
      </div>

      {tab === 'now' ? (
        <div className="music__now" role="tabpanel" id="music-panel-now" aria-labelledby="music-tab-now">
          <div className="music__stage">
            {/* Cover art from the official video's thumbnail; the colour tile
                underneath takes over if the thumbnail cannot load. */}
            <Cover track={cur} className="cover--stage" />
            <img
              className="music__art"
              src={thumbOf(cur)}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>

          <div className="music__meta" aria-live="polite">
            <p className="music__title">{cur.title}</p>
            <p className="music__artist">{cur.artist}</p>
          </div>

          <Scrubber />
          <Transport size="lg" />

          <div className="music__volume">
            <button type="button" className="transport__btn" onClick={mu.toggleMute} aria-pressed={mu.muted} aria-label={m.mute}>
              {mu.muted || mu.volume === 0 ? <PiSpeakerSlashFill aria-hidden="true" /> : <PiSpeakerHighFill aria-hidden="true" />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={mu.muted ? 0 : mu.volume}
              onChange={(e) => mu.setVolume(Number(e.target.value))}
              aria-label={m.volume}
              aria-valuetext={`${mu.muted ? 0 : mu.volume}%`}
              style={{ '--pct': `${mu.muted ? 0 : mu.volume}%` }}
            />
          </div>

          <p className="music__note">{mu.broken ? m.unavailable : m.noAutoplay}</p>
        </div>
      ) : (
        <div className="music__recent" role="tabpanel" id="music-panel-recent" aria-labelledby="music-tab-recent">
          <p className="music__note">{mu.recent.length ? m.recentHint : m.recentEmpty}</p>
          <ul className="music__grid">
            {order.map((i) => {
              const x = tracks[i];
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    className="music__tile"
                    aria-current={mu.track === i ? 'true' : undefined}
                    onClick={() => {
                      mu.select(i, true);
                      setTab('now');
                    }}
                  >
                    <Cover track={x} />
                    <span className="music__tile-title">{x.title}</span>
                    <span className="music__tile-artist">{x.artist}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
