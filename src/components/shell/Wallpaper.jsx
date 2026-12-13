'use client';

import { useShell } from './ShellState';

// Original moving wallpaper in the style of macOS's rolling-hills desktops
// (not an Apple image or video). Five hill layers drift sideways at different
// speeds, so the far hills move slower than the near ones (parallax).
//
// Each layer is its own HTML box holding an SVG that is two wave periods
// wide; the box slides left by half its width and loops. Only `transform`
// animates, so the compositor does the work and the page does not repaint.
// Colors come from CSS variables: morning in the light theme, night in dark.

const W = 3200; // two identical halves of 1600 units
const H = 1000;

function wave(base, amp, period) {
  let d = `M0 ${base} Q ${period / 4} ${base - amp} ${period / 2} ${base}`;
  for (let x = period; x <= W + 0.5; x += period / 2) d += ` T ${Math.round(x * 100) / 100} ${base}`;
  return `${d} L ${W} ${H} L 0 ${H} Z`;
}

// base line, amplitude, period (must divide 1600 so both halves match), seconds per loop
const LAYERS = [
  { id: 'a', base: 520, amp: 46, period: 800, dur: 260 },
  { id: 'b', base: 610, amp: 40, period: 1600 / 3, dur: 200 },
  { id: 'c', base: 700, amp: 52, period: 800, dur: 150 },
  { id: 'd', base: 800, amp: 38, period: 400, dur: 115 },
  { id: 'e', base: 900, amp: 44, period: 1600 / 3, dur: 85 },
];

// Each layer box covers only its own hills (from just above the crest down),
// not the whole screen: on machines that composite in software this cuts the
// moving pixels by about two thirds. The drift runs at 30 steps per second,
// which looks the same at this speed and halves the frames to composite.
const FPS = 30;

// Moving scenes in the colors of other macOS releases: four soft light fields
// drifting and turning behind each other. Original CSS, not Apple artwork.
const SCENES = ['bigsur', 'monterey', 'ventura', 'sequoia'];

export default function Wallpaper() {
  const { wallMotion, settings } = useShell();
  const hills = settings.wallpaper === 'hills';
  const scene = SCENES.includes(settings.wallpaper);
  return (
    <div className="wallpaper" data-paused={wallMotion ? undefined : 'true'} data-wallpaper={settings.wallpaper} aria-hidden="true">
      <div className="wallpaper__sun" />
      {scene && [1, 2, 3, 4].map((n) => <div key={n} className={`wp-blob wp-blob--${n}`} />)}
      {hills && LAYERS.map((l) => {
        const top = l.base - l.amp - 8;
        return (
          <div
            key={l.id}
            className={`wp-layer wp-layer--${l.id}`}
            style={{
              '--dur': `${l.dur}s`,
              '--steps': l.dur * FPS,
              '--top': `${top / 10}%`,
            }}
          >
            <svg viewBox={`0 ${top} ${W} ${H - top}`} preserveAspectRatio="none" focusable="false">
              <path d={wave(l.base, l.amp, l.period)} />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
