'use client';

import { usePrefs } from './Prefs';

// Flags drawn here as plain SVG (simple geometric national flags, no logo
// artwork). The English option uses the UK flag, the usual cue for English.
function FlagID() {
  return (
    <svg viewBox="0 0 24 16" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="24" height="8" fill="#e70011" />
      <rect y="8" width="24" height="8" fill="#ffffff" />
    </svg>
  );
}

function FlagEN() {
  return (
    <svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <clipPath id="flag-en-clip">
        <rect width="60" height="40" />
      </clipPath>
      <g clipPath="url(#flag-en-clip)">
        <rect width="60" height="40" fill="#012169" />
        <path d="M0 0L60 40M60 0L0 40" stroke="#ffffff" strokeWidth="8" />
        <path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" strokeWidth="3" />
        <path d="M30 0V40M0 20H60" stroke="#ffffff" strokeWidth="12" />
        <path d="M30 0V40M0 20H60" stroke="#c8102e" strokeWidth="7" />
      </g>
    </svg>
  );
}

/**
 * Language as a two-segment capsule (REDESIGN 14.15), built like an iOS
 * segmented control: a tinted track, round flags, and a raised thumb that
 * slides under the active one. State is aria-pressed plus the thumb, so it
 * never relies on color alone.
 */
export default function LangSwitch() {
  const { t, lang, setLang, langPending } = usePrefs();
  const options = [
    { id: 'id', label: 'Bahasa Indonesia', Flag: FlagID },
    { id: 'en', label: 'English', Flag: FlagEN },
  ];
  return (
    <div className="lang" data-active={lang} role="group" aria-label={t.shell.language} aria-busy={langPending || undefined}>
      {options.map(({ id, label, Flag }) => (
        <button
          key={id}
          type="button"
          className="lang__btn"
          lang={id}
          aria-label={label}
          title={label}
          aria-pressed={lang === id}
          onClick={() => setLang(id)}
        >
          <span className="lang__flag">
            <Flag />
          </span>
        </button>
      ))}
    </div>
  );
}
