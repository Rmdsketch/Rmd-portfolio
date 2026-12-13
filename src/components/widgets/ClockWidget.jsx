'use client';

import { useState } from 'react';
import WidgetFrame from './WidgetFrame';
import { usePrefs } from '../shell/Prefs';
import { useNow, timeParts } from '../shell/useNow';
import { site } from '@/content/site';

export default function ClockWidget() {
  const { t, lang } = usePrefs();
  const [digital, setDigital] = useState(false);
  const now = useNow(1000);
  const p = now ? timeParts(now, site.location.timeZone, lang) : null;
  const c = t.widgets.clock;

  const hourDeg = p ? (p.h % 12) * 30 + p.m * 0.5 : 0;
  const minDeg = p ? p.m * 6 + p.s * 0.1 : 0;
  const secDeg = p ? p.s * 6 : 0;

  return (
    <WidgetFrame id="clock" label={c.name}>
      <button
        type="button"
        className="clock"
        onClick={() => setDigital((d) => !d)}
        aria-label={digital ? c.toAnalog : c.toDigital}
        aria-pressed={digital}
      >
        {digital ? (
          <span className="clock__digital">
            <span className="clock__city">
              {site.location.city} · {site.location.utcLabel}
            </span>
            <span className="clock__time mono">
              {p?.hhmm ?? '--:--'}
              <span className="clock__sec">:{p?.ss ?? '--'}</span>
            </span>
            <span className="clock__date">{p?.shortDate}</span>
            <span className="clock__status">
              <span className="status-dot" aria-hidden="true" />
              {t.shell.status}
            </span>
          </span>
        ) : (
          <svg className="clock__face" viewBox="0 0 100 100" role="img" aria-label={p ? `${site.location.city} ${p.hhmm}` : site.location.city}>
            <circle cx="50" cy="50" r="47" className="clock__rim" />
            {Array.from({ length: 12 }, (_, i) => (
              <line
                key={i}
                x1="50"
                y1={i % 3 === 0 ? 8 : 10}
                x2="50"
                y2="15"
                className={i % 3 === 0 ? 'clock__tick clock__tick--major' : 'clock__tick'}
                transform={`rotate(${i * 30} 50 50)`}
              />
            ))}
            {p && (
              <>
                <line x1="50" y1="52" x2="50" y2="28" className="clock__hand clock__hand--h" transform={`rotate(${hourDeg} 50 50)`} />
                <line x1="50" y1="54" x2="50" y2="17" className="clock__hand clock__hand--m" transform={`rotate(${minDeg} 50 50)`} />
                <line x1="50" y1="58" x2="50" y2="14" className="clock__hand clock__hand--s" transform={`rotate(${secDeg} 50 50)`} />
              </>
            )}
            <circle cx="50" cy="50" r="2.6" className="clock__pin" />
          </svg>
        )}
      </button>
    </WidgetFrame>
  );
}
