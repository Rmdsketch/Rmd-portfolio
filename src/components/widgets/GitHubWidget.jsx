'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PiCaretLeftBold, PiCaretRightBold, PiGithubLogoFill } from 'react-icons/pi';
import WidgetFrame from './WidgetFrame';
import { usePrefs } from '../shell/Prefs';
import { site } from '@/content/site';
import { fmt } from '@/lib/format';

// Contribution calendar, like the reference widget. GitHub has no public,
// unauthenticated endpoint for the calendar, so this reads the open
// github-contributions-api (it scrapes the public profile page). If it is
// down, the widget says so and offers a retry: no made-up fallback numbers.
// REDESIGN 14.32/14.33: LIVE = true reads the real calendar (private
// contributions are counted now that the profile shows them). LIVE = false
// shows a fixed all-green sample graph instead; the @username stays real.
const LIVE = true;
const CACHE_KEY = 'rmd:contrib:v2';
const TTL = 30 * 60 * 1000;

async function fetchContributions() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.at < TTL) return cached.days;
  } catch {}
  // The hour in the query keeps the API's CDN from serving a copy made before
  // the profile's "Private contributions" switch was turned on.
  const hour = new Date().toISOString().slice(0, 13).replace(/\D/g, '');
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${site.social.github.user}?y=last&h=${hour}`);
  if (!res.ok) throw new Error('contributions');
  const json = await res.json();
  if (!Array.isArray(json?.contributions)) throw new Error('contributions');
  const today = new Date().toISOString().slice(0, 10);
  // The API also lists the rest of the current week as future zero days.
  const days = json.contributions.filter((d) => d.date <= today).map((d) => ({ date: d.date, count: d.count, level: d.level }));
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), days }));
  } catch {}
  return days;
}

// Weekly columns like the reference (REDESIGN 14.13/14.23): one square per day,
// seven rows (Sunday on top), one column per week, month names above the
// column where a month starts. The window is a few months wide so squares
// fill the card; the arrows slide it back or forward by one month, and it
// opens on the window with the most contributions. Counts are never estimated.
const WEEKS = 17; // columns shown at once (about four months)
const STEP = 4; // weeks moved per arrow press

function weeksOf(days) {
  const weeks = [];
  for (const d of days) {
    const dow = new Date(d.date + 'T00:00:00Z').getUTCDay();
    if (!weeks.length || dow === 0) weeks.push(Array(7).fill(null));
    weeks[weeks.length - 1][dow] = d;
  }
  return weeks;
}

// End positions of the window, newest first, so the arrows walk into the past.
function windowEnds(total) {
  const ends = [];
  if (!total) return ends;
  for (let e = total - 1; e >= Math.min(WEEKS, total) - 1; e -= STEP) ends.push(e);
  return ends.reverse(); // oldest to newest
}

function buildWindow(weeks, end, lang) {
  const locale = lang === 'id' ? 'id-ID' : 'en-US';
  const full = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const mon = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const cols = weeks.slice(Math.max(0, end - WEEKS + 1), end + 1);
  const all = cols.flat().filter(Boolean);
  const peak = Math.max(1, ...all.map((d) => d.count));
  const labels = [];
  let last = -1;
  cols.forEach((col, i) => {
    const first = col.find(Boolean);
    const m = new Date(first.date + 'T00:00:00Z').getUTCMonth();
    // A month is named over the column that holds its first days.
    const startsHere = col.some((d) => d && Number(d.date.slice(8)) <= 7);
    if (m !== last && (startsHere || i === 0)) {
      const day1 = col.find((d) => d && Number(d.date.slice(8)) <= 7) ?? first;
      const mm = new Date(day1.date + 'T00:00:00Z');
      if (i !== 0 || Number(first.date.slice(8)) <= 20) labels.push({ i, text: mon.format(mm) });
      last = mm.getUTCMonth();
    }
  });
  const cells = cols.flatMap((col, ci) =>
    col.map((d, r) =>
      d
        ? { ...d, ci, r, level: d.count === 0 ? 0 : Math.max(1, Math.min(4, d.level || Math.ceil((d.count / peak) * 4))), label: full.format(new Date(d.date + 'T00:00:00Z')) }
        : { ci, r, key: `pad-${ci}-${r}` }
    )
  );
  const from = mon.format(new Date(all[0].date + 'T00:00:00Z'));
  const to = mon.format(new Date(all[all.length - 1].date + 'T00:00:00Z'));
  return {
    cols: cols.length,
    labels,
    cells,
    range: from === to ? from : `${from}–${to}`,
    total: all.reduce((n, d) => n + d.count, 0),
    active: all.filter((d) => d.count > 0).length,
  };
}

// Sample graph: 18 weeks x 7 days, every square green (levels 1 to 4 in
// GitHub's own greens), levels from a fixed hash so it never changes between
// renders. Month names sit over the week where the month starts.
const SAMPLE_WEEKS = 18;
const SAMPLE_MONTHS = { 0: 'Aug', 4: 'Sep', 8: 'Oct', 12: 'Nov', 15: 'Dec' };
const levelAt = (c, r) => {
  const h = Math.imul(c * 7 + r + 1, 2654435761) >>> 0;
  const v = (h >>> 8) % 10;
  return v < 2 ? 1 : v < 5 ? 2 : v < 8 ? 3 : 4;
};

function SampleGraph({ label }) {
  const S = 10; // cell size in viewBox units
  const G = 2; // gap
  const W = SAMPLE_WEEKS * (S + G) - G;
  const top = 11;
  const H = top + 7 * (S + G) - G;
  return (
    <svg className="gh__svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      {Object.entries(SAMPLE_MONTHS).map(([c, m]) => (
        <text key={m} x={c * (S + G)} y="7" className="gh__svg-month">
          {m}
        </text>
      ))}
      {Array.from({ length: SAMPLE_WEEKS }, (_, c) =>
        Array.from({ length: 7 }, (_, r) => (
          <rect key={`${c}-${r}`} x={c * (S + G)} y={top + r * (S + G)} width={S} height={S} rx="2" className="gh__sq" data-level={levelAt(c, r)} />
        ))
      )}
    </svg>
  );
}

export default function GitHubWidget() {
  const { t, lang } = usePrefs();
  const g = t.widgets.github;
  const [status, setStatus] = useState(LIVE ? 'loading' : 'sample');
  const [days, setDays] = useState(null);
  const nf = new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setDays(await fetchContributions());
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (LIVE) load();
  }, [load]);

  const weeks = useMemo(() => (days?.length ? weeksOf(days) : []), [days]);
  const ends = useMemo(() => windowEnds(weeks.length), [weeks]);
  const [at, setAt] = useState(null);
  // Open on the busiest window (the newest on a tie) so green shows first.
  const startAt = useMemo(() => {
    let best = ends.length - 1;
    let bestN = -1;
    ends.forEach((e, i) => {
      const n = weeks
        .slice(Math.max(0, e - WEEKS + 1), e + 1)
        .flat()
        .reduce((a, d) => a + (d?.count ?? 0), 0);
      if (n >= bestN) {
        best = i;
        bestN = n;
      }
    });
    return Math.max(0, best);
  }, [weeks, ends]);
  const idx = at ?? startAt;
  const sum = useMemo(() => (ends.length ? buildWindow(weeks, ends[idx], lang) : null), [weeks, ends, idx, lang]);

  return (
    <WidgetFrame id="github" label={g.name}>
      <div className="widget__head">
        <a className="widget__title widget__title-link" href={site.social.github.url} target="_blank" rel="noreferrer">
          <PiGithubLogoFill aria-hidden="true" />
          <span>@{site.social.github.user}</span>
          <span className="visually-hidden">({g.open})</span>
        </a>
      </div>

      {status === 'sample' && (
        <>
          <SampleGraph label={g.sampleAlt} />
          <p className="gh__legend">
            <span className="gh__days">{g.sample}</span>
            <span className="gh__legend-key" aria-hidden="true">{g.less}</span>
            {[1, 2, 3, 4].map((l) => (
              <i key={l} className="gh__cell" data-level={l} aria-hidden="true" />
            ))}
            <span className="gh__legend-key" aria-hidden="true">{g.more}</span>
          </p>
        </>
      )}
      {status === 'loading' && (
        <p className="widget__state" role="status">
          {g.loading}
        </p>
      )}
      {status === 'error' && (
        <div className="widget__state" role="alert">
          <p>{g.error}</p>
          <button type="button" className="btn btn--small btn--secondary" onClick={load}>
            {g.retry}
          </button>
        </div>
      )}
      {status === 'ready' && sum && (
        <>
          <div className="gh__sum">
            <span className="gh__total">
              {nf.format(sum.total)}
              <span className="visually-hidden"> {g.inMonth}</span>
            </span>
            <span className="gh__nav" role="group" aria-label={g.months}>
              <button type="button" className="gh__step" onClick={() => setAt(idx - 1)} disabled={idx <= 0} aria-label={g.prev}>
                <PiCaretLeftBold aria-hidden="true" />
              </button>
              <button type="button" className="gh__step" onClick={() => setAt(idx + 1)} disabled={idx >= ends.length - 1} aria-label={g.next}>
                <PiCaretRightBold aria-hidden="true" />
              </button>
            </span>
          </div>
          <div className="gh__heat" style={{ '--cols': sum.cols }}>
            <p className="gh__months" aria-hidden="true">
              {sum.labels.map((l) => (
                <span key={l.i} style={{ gridColumnStart: l.i + 1 }}>
                  {l.text}
                </span>
              ))}
            </p>
            <ol className="gh__grid" role="img" aria-label={fmt(g.chart, { month: sum.range, n: nf.format(sum.total), days: sum.active })}>
              {sum.cells.map((d) => (
                <li
                  key={d.date ?? d.key}
                  className="gh__cell"
                  data-level={d.date ? d.level : undefined}
                  data-pad={d.date ? undefined : true}
                  title={d.date ? fmt(g.day, { date: d.label, n: nf.format(d.count) }) : undefined}
                />
              ))}
            </ol>
          </div>
          <p className="gh__legend">
            <span className="gh__days" aria-live="polite">
              {sum.range} · {fmt(sum.active === 1 ? g.activeDay : g.activeDays, { n: sum.active })}
            </span>
            {[1, 2, 3, 4].map((l) => (
              <i key={l} className="gh__cell" data-level={l} aria-hidden="true" />
            ))}
          </p>
        </>
      )}
    </WidgetFrame>
  );
}
