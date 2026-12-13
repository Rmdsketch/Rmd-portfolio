'use client';

import { useEffect, useState } from 'react';

/** Current time, ticking every `interval` ms. null until mounted, so the
 * server and the first client render agree (no hydration mismatch). */
export function useNow(interval = 1000) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

export function timeParts(date, timeZone, lang) {
  const locale = lang === 'id' ? 'id-ID' : 'en-GB';
  const get = (opts) => new Intl.DateTimeFormat(locale, { timeZone, ...opts }).format(date);
  const hms = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .formatToParts(date)
    .reduce((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  return {
    h: Number(hms.hour) % 24,
    m: Number(hms.minute),
    s: Number(hms.second),
    hhmm: `${hms.hour}:${hms.minute}`,
    ss: hms.second,
    shortDate: get({ weekday: 'short', day: 'numeric', month: 'short' }),
    longDate: get({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  };
}
