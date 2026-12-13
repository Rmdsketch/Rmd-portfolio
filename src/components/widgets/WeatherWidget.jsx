'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  PiSunFill,
  PiMoonFill,
  PiCloudSunFill,
  PiCloudFill,
  PiCloudFogFill,
  PiCloudRainFill,
  PiCloudLightningFill,
  PiSnowflakeFill,
} from 'react-icons/pi';
import WidgetFrame from './WidgetFrame';
import Menu from '../ui/Menu';
import { usePrefs } from '../shell/Prefs';
import { useShell } from '../shell/ShellState';
import { site } from '@/content/site';
import { fmt } from '@/lib/format';
import { readJSON, writeJSON } from '@/lib/storage';

// WMO weather codes, as documented by Open-Meteo.
function condition(code) {
  if (code === 0) return 'clear';
  if (code <= 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code >= 61 && code <= 67) return 'rain';
  if (code >= 80 && code <= 82) return 'showers';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'thunder';
  return 'cloudy';
}

const ICONS = {
  clear: PiSunFill,
  partly: PiCloudSunFill,
  cloudy: PiCloudFill,
  fog: PiCloudFogFill,
  drizzle: PiCloudRainFill,
  rain: PiCloudRainFill,
  showers: PiCloudRainFill,
  thunder: PiCloudLightningFill,
  snow: PiSnowflakeFill,
};

const toF = (c) => c * 1.8 + 32;

async function fetchWeather() {
  const { latitude, longitude, timeZone } = site.location;
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: 'temperature_2m,apparent_temperature,weather_code,is_day',
    hourly: 'temperature_2m,weather_code',
    forecast_hours: '5',
    timezone: timeZone,
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const j = await res.json();
  const hours = j.hourly.time.slice(1, 5).map((time, i) => ({
    time,
    temp: j.hourly.temperature_2m[i + 1],
    code: j.hourly.weather_code[i + 1],
  }));
  return {
    temp: j.current.temperature_2m,
    feels: j.current.apparent_temperature,
    code: j.current.weather_code,
    isDay: j.current.is_day === 1,
    fetchedAt: new Date(),
    hours,
  };
}

export default function WeatherWidget() {
  const { t, lang } = usePrefs();
  const { setWidgetVisible } = useShell();
  const w = t.widgets.weather;
  const [status, setStatus] = useState('loading');
  const [data, setData] = useState(null);
  const [unit, setUnit] = useState('C');
  const [selected, setSelected] = useState(null); // index into hours, null = now

  useEffect(() => setUnit(readJSON('rmd:weather-unit', 'C')), []);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setData(await fetchWeather());
      setSelected(null);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const switchUnit = () => {
    const next = unit === 'C' ? 'F' : 'C';
    setUnit(next);
    writeJSON('rmd:weather-unit', next);
  };

  const deg = (c) => `${Math.round(unit === 'C' ? c : toF(c))}°`;
  const hourLabel = (iso) =>
    new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', { hour: 'numeric', hour12: lang !== 'id' }).format(
      new Date(iso)
    );

  const focus = data && selected != null ? data.hours[selected] : data;
  const cond = focus ? condition(focus.code) : null;
  const Icon = cond === 'clear' && data && selected == null && !data.isDay ? PiMoonFill : ICONS[cond] ?? PiCloudFill;

  return (
    <WidgetFrame id="weather" label={w.name}>
      <div className="widget__head">
        <span className="widget__title">{site.location.city}</span>
        <Menu
          label={w.name + ': ' + t.widgets.options}
          items={[
            { label: fmt(w.switchUnit, { unit: unit === 'C' ? '°F' : '°C' }), hint: fmt(w.unit, { unit: `°${unit}` }), onSelect: switchUnit },
            { label: w.refresh, onSelect: load },
            { label: t.widgets.remove, onSelect: () => setWidgetVisible('weather', false) },
          ]}
        />
      </div>

      {status === 'loading' && !data && (
        <p className="widget__state" role="status">
          {fmt(w.loading, { city: site.location.city })}
        </p>
      )}
      {status === 'error' && (
        <div className="widget__state" role="alert">
          <p>{w.error}</p>
          <button type="button" className="btn btn--small" onClick={load}>
            {w.retry}
          </button>
        </div>
      )}
      {data && status !== 'error' && (
        <>
          <div className="weather__now" aria-live="polite">
            <Icon className="weather__icon" aria-hidden="true" />
            <span className="weather__temp">{deg(focus.temp)}</span>
            <span className="weather__cond">
              {selected != null ? `${hourLabel(focus.time)} · ` : ''}
              {w.codes[cond]}
            </span>
          </div>
          <div className="weather__hours" role="group" aria-label={w.hourly}>
            {data.hours.map((h, i) => (
              <button
                key={h.time}
                type="button"
                className="weather__hour"
                aria-pressed={selected === i}
                onClick={() => setSelected(selected === i ? null : i)}
              >
                <span>{hourLabel(h.time)}</span>
                <span>{deg(h.temp)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </WidgetFrame>
  );
}
