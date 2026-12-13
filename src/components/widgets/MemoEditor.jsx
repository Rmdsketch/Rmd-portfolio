'use client';

import { useId } from 'react';
import { usePrefs } from '../shell/Prefs';
import { useMemoStore, setMemo, clearMemo } from './memoStore';
import { fmt } from '@/lib/format';

/** Shared editor for the memo widget (compact) and the Notes window (full). */
export default function MemoEditor({ full = false }) {
  const { t } = usePrefs();
  const m = t.widgets.memo;
  const memo = useMemoStore();
  const id = useId();
  const statusText = memo.status === 'unavailable' ? m.unavailable : memo.status === 'saving' ? m.saving : memo.status === 'saved' ? m.saved : full ? m.local : m.localShort;

  return (
    <div className={`memo ${full ? 'memo--full' : ''}`}>
      <label htmlFor={id} className="visually-hidden">
        {m.name}
      </label>
      <textarea
        id={id}
        className="memo__text"
        value={memo.body}
        placeholder={m.placeholder}
        onChange={(e) => setMemo(e.target.value)}
        maxLength={4000}
        data-nodrag
      />
      <div className="memo__foot">
        <span aria-live="polite" className={memo.status === 'unavailable' ? 'memo__warn' : ''}>
          {statusText}
        </span>
        <span>{fmt(m.chars, { n: memo.body.length })}</span>
      </div>
      {full && (
        <div className="memo__help">
          <p>{m.help}</p>
          <button type="button" className="btn btn--secondary btn--small" onClick={clearMemo} disabled={!memo.body}>
            {m.clear}
          </button>
        </div>
      )}
    </div>
  );
}
