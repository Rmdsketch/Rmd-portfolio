'use client';

import { useState } from 'react';
import { PiPaperPlaneTiltFill } from 'react-icons/pi';

/**
 * Mail-style compose, like the reference's Mail app: To is fixed to the real
 * address, Send stays disabled until Subject and Message have text, and
 * Ctrl/Cmd+Enter sends. Sending opens the visitor's email app (mailto).
 */
export default function MailCompose({ to, m }) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sent, setSent] = useState(false);
  const ready = subject.trim() !== '' && body.trim() !== '';

  const send = () => {
    if (!ready) return;
    // A link click, not location.href: with no mail app registered,
    // assigning location leaves the page stuck mid-navigation.
    const a = document.createElement('a');
    a.href = `mailto:${to}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body.trim())}`;
    a.click();
    setSent(true);
  };

  return (
    <form
      className="compose"
      aria-labelledby="compose-title"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          send();
        }
      }}
    >
      <div className="compose__bar">
        <h2 id="compose-title" className="compose__title">
          {m.title}
        </h2>
        <button type="submit" className="btn btn--primary btn--small" disabled={!ready} aria-keyshortcuts="Control+Enter Meta+Enter">
          <PiPaperPlaneTiltFill aria-hidden="true" /> {m.send}
        </button>
      </div>
      <p className="compose__row">
        <span className="compose__label">{m.to}:</span> <span className="mail__chip">{to}</span>
      </p>
      <label className="compose__row">
        <span className="compose__label">{m.subject}:</span>
        <input type="text" value={subject} onChange={(e) => (setSubject(e.target.value), setSent(false))} placeholder={m.subjectPh} maxLength={140} />
      </label>
      <label className="compose__msg">
        <span className="visually-hidden">{m.message}</span>
        <textarea value={body} onChange={(e) => (setBody(e.target.value), setSent(false))} placeholder={m.messagePh} rows={7} />
      </label>
      <p className="compose__note" role="status">
        {sent ? m.opened : ready ? m.shortcut : m.disabledHint}
      </p>
    </form>
  );
}
