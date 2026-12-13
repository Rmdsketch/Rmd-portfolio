'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { readJSON, writeJSON } from '@/lib/storage';

const ShellContext = createContext(null);

export const ROUTE_APPS = [
  { id: 'home', href: '/' },
  { id: 'projects', href: '/projects' },
  { id: 'about', href: '/about' },
  { id: 'contact', href: '/contact' },
];

export function appForPath(pathname) {
  if (pathname === '/' || !pathname) return 'home';
  const first = pathname.split('/')[1];
  if (first === 'resume') return 'resume';
  return ROUTE_APPS.some((a) => a.id === first) ? first : 'none';
}

// Desktop widget defaults, in px from the top-left of the desktop area, laid
// out like the reference desktop: a row of small squares across the top
// (GitHub, weather, clock, then the profile card, which is the home page
// itself at x 580) and a second row with Pinned work, Quick memo and Music.
// Everything ends by x 932, so the layout fits a 1024px screen, and the
// desktop icons (>= 1280px) keep the right edge free.
export const PROFILE_SLOT = { x: 580, y: 16, w: 176, h: 176 };
export const WIDGETS = [
  { id: 'github', w: 176, h: 176, x: 16, y: 16, visible: true, mobile: true },
  { id: 'weather', w: 176, h: 176, x: 204, y: 16, visible: true, mobile: true },
  { id: 'clock', w: 176, h: 176, x: 392, y: 16, visible: true, mobile: false },
  { id: 'pinned', w: 364, h: 244, x: 16, y: 204, visible: true, mobile: true },
  { id: 'memo', w: 176, h: 176, x: 392, y: 204, visible: true, mobile: false },
  { id: 'music', w: 352, h: 176, x: 580, y: 204, visible: true, mobile: false },
];

// v3: the reference-aligned layout moved every default, so positions saved
// by earlier builds are not reused.
const WIDGET_KEY = 'rmd:widgets:v3';
const MOTION_KEY = 'rmd:wallpaper-motion';
const SETTINGS_KEY = 'rmd:settings:v1';

// System Settings values (Appearance text size, Wallpaper, Displays). Theme
// and language stay in their cookies (Prefs), motion in its own key.
export const DEFAULT_SETTINGS = { textSize: 'm', wallpaper: 'hills', brightness: 100 };
const TEXT_SIZES = ['s', 'm', 'l'];
export const WALLPAPERS = ['hills', 'bigsur', 'monterey', 'ventura', 'sequoia', 'plain'];
function cleanSettings(v) {
  const o = v && typeof v === 'object' ? v : {};
  const b = Number(o.brightness);
  return {
    textSize: TEXT_SIZES.includes(o.textSize) ? o.textSize : DEFAULT_SETTINGS.textSize,
    wallpaper: WALLPAPERS.includes(o.wallpaper) ? o.wallpaper : DEFAULT_SETTINGS.wallpaper,
    brightness: Number.isFinite(b) ? Math.min(100, Math.max(50, Math.round(b))) : DEFAULT_SETTINGS.brightness,
  };
}

function defaultWidgetState() {
  return Object.fromEntries(WIDGETS.map((w) => [w.id, { x: w.x, y: w.y, visible: w.visible }]));
}

export function ShellProvider({ children }) {
  const pathname = usePathname();
  const routeApp = appForPath(pathname);

  const [windowState, setWindowState] = useState('open'); // open | minimized | closed
  const [maximized, setMaximized] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [apps, setApps] = useState({ notes: false, music: false, preview: false, terminal: false, settings: false });
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const settingsLoaded = useRef(false);
  const [zOrder, setZOrder] = useState(['main']);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [widgets, setWidgets] = useState(defaultWidgetState);
  const [widgetsLoaded, setWidgetsLoaded] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [wallMotion, setWallMotion] = useState(true);

  // Restore saved widget layout after hydration (server cannot know it).
  useEffect(() => {
    const saved = readJSON(WIDGET_KEY, null);
    if (saved && typeof saved === 'object') {
      setWidgets((cur) => {
        const merged = { ...cur };
        for (const id of Object.keys(cur)) if (saved[id]) merged[id] = { ...cur[id], ...saved[id] };
        return merged;
      });
    }
    setWidgetsLoaded(true);
    if (readJSON(MOTION_KEY, true) === false) setWallMotion(false);
    setSettings(cleanSettings(readJSON(SETTINGS_KEY, null)));
    settingsLoaded.current = true;
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);

  useEffect(() => {
    if (widgetsLoaded) writeJSON(WIDGET_KEY, widgets);
  }, [widgets, widgetsLoaded]);

  useEffect(() => {
    if (settingsLoaded.current) writeJSON(SETTINGS_KEY, settings);
  }, [settings]);

  const setSetting = useCallback((key, value) => {
    setSettings((cur) => cleanSettings({ ...cur, [key]: value }));
  }, []);

  const raise = useCallback((id) => {
    setZOrder((cur) => [...cur.filter((x) => x !== id), id]);
  }, []);

  // Any navigation brings the portfolio window back, so a closed or minimized
  // window never leaves a visitor on a page they cannot see.
  const firstPath = useRef(true);
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    setWindowState('open');
    raise('main');
  }, [pathname, raise]);

  const openApp = useCallback(
    (id) => {
      setApps((cur) => ({ ...cur, [id]: true }));
      raise(id);
      setLauncherOpen(false);
      setPaletteOpen(false);
    },
    [raise]
  );

  const closeApp = useCallback((id) => {
    setApps((cur) => ({ ...cur, [id]: false }));
    setZOrder((cur) => cur.filter((x) => x !== id));
  }, []);

  const restoreMain = useCallback(() => {
    setWindowState('open');
    raise('main');
  }, [raise]);

  const moveWidget = useCallback((id, x, y) => {
    setWidgets((cur) => ({ ...cur, [id]: { ...cur[id], x, y } }));
  }, []);

  const setWidgetVisible = useCallback((id, visible) => {
    setWidgets((cur) => ({ ...cur, [id]: { ...cur[id], visible } }));
  }, []);

  const resetWidgets = useCallback(() => setWidgets(defaultWidgetState()), []);

  const toggleWallMotion = useCallback(() => {
    setWallMotion((on) => {
      writeJSON(MOTION_KEY, !on);
      return !on;
    });
  }, []);

  // Ctrl+K (Linux/Windows) or Cmd+K (macOS) opens search from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLauncherOpen(false);
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo(
    () => ({
      routeApp,
      windowState,
      setWindowState,
      restoreMain,
      maximized,
      setMaximized,
      offset,
      setOffset,
      apps,
      openApp,
      closeApp,
      zOrder,
      raise,
      launcherOpen,
      setLauncherOpen,
      paletteOpen,
      setPaletteOpen,
      tourOpen,
      setTourOpen,
      widgets,
      moveWidget,
      setWidgetVisible,
      resetWidgets,
      shortcutKey: isMac ? '⌘K' : 'Ctrl+K',
      wallMotion,
      toggleWallMotion,
      settings,
      setSetting,
    }),
    [
      routeApp,
      windowState,
      restoreMain,
      maximized,
      offset,
      apps,
      openApp,
      closeApp,
      zOrder,
      raise,
      launcherOpen,
      paletteOpen,
      tourOpen,
      widgets,
      moveWidget,
      setWidgetVisible,
      resetWidgets,
      isMac,
      wallMotion,
      toggleWallMotion,
      settings,
      setSetting,
    ]
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error('useShell must be used inside ShellProvider');
  return ctx;
}
