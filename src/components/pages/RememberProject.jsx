'use client';

import { useEffect } from 'react';
import { readJSON, writeJSON } from '@/lib/storage';

// Finder's Recents: the case studies this visitor opened, newest first, kept
// in this browser only. Rendered by the case study page, so every way in
// (Finder, Spotlight, Terminal, a shared link) counts.
export const RECENT_KEY = 'rmd:recent-projects:v1';

export default function RememberProject({ slug }) {
  useEffect(() => {
    const cur = readJSON(RECENT_KEY, []);
    const list = Array.isArray(cur) ? cur : [];
    writeJSON(RECENT_KEY, [slug, ...list.filter((x) => x !== slug)].slice(0, 8));
  }, [slug]);
  return null;
}
