'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { setCookie } from '@/lib/storage';

const PrefsContext = createContext(null);

/**
 * Language and theme. The dictionary comes from the server (cookie based), so
 * switching language sets the cookie and refreshes the server components: only
 * the active language is ever sent to the browser.
 */
export function PrefsProvider({ lang, t, initialTheme, children }) {
  const router = useRouter();
  const [langPending, startTransition] = useTransition();
  // null = follow the operating system until the visitor picks a theme.
  const [themeChoice, setThemeChoice] = useState(initialTheme);
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(mq.matches);
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const theme = themeChoice ?? (systemDark ? 'dark' : 'light');

  const setTheme = useCallback((next) => {
    setThemeChoice(next);
    document.documentElement.dataset.theme = next;
    setCookie('theme', next);
  }, []);

  const toggleTheme = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme]);

  const setLang = useCallback(
    (next) => {
      if (next === lang) return;
      setCookie('lang', next);
      document.documentElement.lang = next;
      startTransition(() => router.refresh());
    },
    [lang, router]
  );

  const toggleLang = useCallback(() => setLang(lang === 'en' ? 'id' : 'en'), [lang, setLang]);

  const value = useMemo(
    () => ({ lang, t, theme, setTheme, toggleTheme, setLang, toggleLang, langPending }),
    [lang, t, theme, setTheme, toggleTheme, setLang, toggleLang, langPending]
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}
