'use client';

import { PiEnvelopeSimpleFill, PiFileTextFill, PiLinkedinLogoFill, PiNotepadFill } from 'react-icons/pi';
import { useShell } from '../shell/ShellState';
import { site } from '@/content/site';

// The round blue buttons under a macOS Contacts card. Each one does a real
// thing: write an email, open the CV in Preview, open LinkedIn, open Notes.
export default function ContactActions({ c }) {
  const { openApp } = useShell();
  return (
    <div className="cc__actions" role="group" aria-label={c.actions}>
      <a className="cc__action" href={`mailto:${site.email}`}>
        <span className="cc__action-dot" aria-hidden="true">
          <PiEnvelopeSimpleFill />
        </span>
        {c.mail}
      </a>
      <button type="button" className="cc__action" onClick={() => openApp('preview')}>
        <span className="cc__action-dot" aria-hidden="true">
          <PiFileTextFill />
        </span>
        {c.cv}
      </button>
      <a className="cc__action" href={site.social.linkedin.url} target="_blank" rel="noreferrer">
        <span className="cc__action-dot" aria-hidden="true">
          <PiLinkedinLogoFill />
        </span>
        {c.linkedin}
      </a>
      <button type="button" className="cc__action" onClick={() => openApp('notes')}>
        <span className="cc__action-dot" aria-hidden="true">
          <PiNotepadFill />
        </span>
        {c.notes}
      </button>
    </div>
  );
}
