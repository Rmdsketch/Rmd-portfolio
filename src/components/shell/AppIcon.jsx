import { useId } from 'react';
import {
  PiHouseFill,
  PiIdentificationCardFill,
  PiFolderSimpleFill,
  PiEnvelopeSimpleFill,
  PiNotepadFill,
  PiMusicNotesFill,
  PiFilePdfFill,
  PiSquaresFourFill,
  PiGearSixFill,
  PiMagnifyingGlassBold,
  PiTerminalBold,
} from 'react-icons/pi';

// Original icons drawn in the macOS manner (rounded square, soft vertical
// gradient, one glyph). Apple's own app icons are not licensed for the web,
// so none are used; colors come from the role of each app, see globals.css.
const GLYPHS = {
  home: PiHouseFill,
  about: PiIdentificationCardFill,
  projects: PiFolderSimpleFill,
  contact: PiEnvelopeSimpleFill,
  notes: PiNotepadFill,
  music: PiMusicNotesFill,
  cv: PiFilePdfFill,
  apps: PiSquaresFourFill,
  settings: PiGearSixFill,
  search: PiMagnifyingGlassBold,
  terminal: PiTerminalBold,
};

// Big Sur-style artwork, drawn here as SVG (viewBox 100). Visual reference only:
// WhiteSur-icon-theme (GPL-3.0) and the Big Sur dock in the design brief; no
// path, PNG or Apple artwork is copied.
const GEAR_TEETH = Array.from({ length: 12 }, (_, i) => i * 30);
const ART = {
  home: (u) => (
    <>
      <defs>
        <linearGradient id={`${u}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fdcff" />
          <stop offset="1" stopColor="#3aa6f7" />
        </linearGradient>
        <linearGradient id={`${u}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b8cf5" />
          <stop offset="1" stopColor="#0a58d0" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${u}b)`} />
      <path d="M0 0H52Q47 30 50 56Q52 78 56 100H0Z" fill={`url(#${u}a)`} />
      <rect x="28" y="27" width="6" height="15" rx="3" fill="#0b2f73" />
      <rect x="66" y="27" width="6" height="15" rx="3" fill="#0b2f73" />
      <path d="M22 66Q50 90 78 66" fill="none" stroke="#0b2f73" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  about: (u) => (
    <>
      <defs>
        <linearGradient id={`${u}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfa275" />
          <stop offset="1" stopColor="#8d6339" />
        </linearGradient>
        <clipPath id={`${u}c`}>
          <circle cx="46" cy="50" r="26" />
        </clipPath>
      </defs>
      <rect width="100" height="100" fill={`url(#${u}a)`} />
      <circle cx="46" cy="50" r="26" fill="#f3e4cd" />
      <g clipPath={`url(#${u}c)`} fill="#a77b4e">
        <circle cx="46" cy="42" r="9" />
        <ellipse cx="46" cy="72" rx="19" ry="17" />
      </g>
      <rect x="91" y="16" width="9" height="11" rx="2" fill="#ff6a5a" />
      <rect x="91" y="30" width="9" height="11" rx="2" fill="#ffc83d" />
      <rect x="91" y="44" width="9" height="11" rx="2" fill="#5fd36c" />
      <rect x="91" y="58" width="9" height="11" rx="2" fill="#4aa8ff" />
    </>
  ),
  contact: (u) => (
    <>
      <defs>
        <linearGradient id={`${u}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#66cbff" />
          <stop offset="1" stopColor="#1769e8" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${u}a)`} />
      <rect x="15" y="27" width="70" height="47" rx="7" fill="#fff" />
      <path d="M17 32L50 57L83 32" fill="none" stroke="#7fa9dc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  music: (u) => (
    <>
      <defs>
        <linearGradient id={`${u}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9ebf0" />
        </linearGradient>
        <linearGradient id={`${u}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff6a85" />
          <stop offset="1" stopColor="#ee1f40" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${u}a)`} />
      <g fill={`url(#${u}b)`}>
        <path d="M40 28L70 22V62H64V36L46 40V66H40Z" />
        <ellipse cx="34" cy="68" rx="11" ry="8.5" />
        <ellipse cx="58" cy="64" rx="11" ry="8.5" />
      </g>
    </>
  ),
  settings: (u) => (
    <>
      <defs>
        <linearGradient id={`${u}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9da2ac" />
          <stop offset="1" stopColor="#4d515a" />
        </linearGradient>
        <linearGradient id={`${u}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fafafb" />
          <stop offset="1" stopColor="#aeb2bb" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${u}a)`} />
      <g fill={`url(#${u}b)`}>
        <circle cx="50" cy="50" r="27" />
        {GEAR_TEETH.map((deg) => (
          <rect key={deg} x="44" y="14" width="12" height="16" rx="3" transform={`rotate(${deg} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="12" fill="#5d626c" />
      <circle cx="50" cy="50" r="12" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1.5" />
    </>
  ),
  terminal: (u) => (
    <>
      <defs>
        <linearGradient id={`${u}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3a3d" />
          <stop offset="1" stopColor="#0b0b0c" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="#9b9ba1" />
      <rect x="3" y="3" width="94" height="94" rx="17" fill={`url(#${u}a)`} />
      <path d="M22 38L40 51L22 64" fill="none" stroke="#f4f4f4" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48 66H68" fill="none" stroke="#f4f4f4" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  apps: (u) => (
    <>
      <defs>
        <linearGradient id={`${u}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef0f4" />
          <stop offset="1" stopColor="#a9b0bd" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${u}a)`} />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <circle
            key={`${r}${c}`}
            cx={28 + c * 22}
            cy={28 + r * 22}
            r="8"
            fill={['#ff5f57', '#ffbd2e', '#28c840', '#0a84ff', '#bf5af2', '#ff375f', '#64d2ff', '#ff9f0a', '#30d158'][r * 3 + c]}
          />
        ))
      )}
    </>
  ),
};

export default function AppIcon({ app, size = 'md' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const art = ART[app];
  if (art) {
    return (
      <span className={`app-icon app-icon--art app-icon--${app} app-icon--${size}`} aria-hidden="true">
        <svg viewBox="0 0 100 100" focusable="false">
          {art(`ai${uid}`)}
        </svg>
      </span>
    );
  }
  const Glyph = GLYPHS[app];
  return (
    <span className={`app-icon app-icon--${app} app-icon--${size}`} aria-hidden="true">
      <Glyph />
    </span>
  );
}
