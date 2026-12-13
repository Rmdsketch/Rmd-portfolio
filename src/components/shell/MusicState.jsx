'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useShell } from './ShellState';
import tracks from '@/content/music';
import { readJSON, writeJSON } from '@/lib/storage';

const MusicContext = createContext(null);
const KEY = 'rmd:music:v1';

// The player is a plain <audio> element over the MP3s in /public/music. It is
// created on the first press on Play, so the browser only fetches a file when
// the visitor asks for it; the window keeps the same controls it had with the
// YouTube embed (play/pause, seek, volume, shuffle, repeat).
export function MusicProvider({ children }) {
  const { apps, openApp } = useShell();
  const audioRef = useRef(null);
  const [track, setTrack] = useState(0);
  const [loaded, setLoaded] = useState(false); // a file was picked (only after a press on Play)
  const [broken, setBroken] = useState(false); // the file could not be fetched
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVol] = useState(80);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [recent, setRecent] = useState([]);
  const restored = useRef(false);
  const live = useRef({ volume: 80, muted: false, repeat: false });
  const trackRef = useRef(0);
  // The audio element's event handlers read the latest values through these
  // refs, so they are refreshed after every commit rather than during render
  // (refs must not be written while rendering). Every reader is an event
  // handler or a later effect, which always runs after this one.
  useEffect(() => {
    live.current = { volume, muted, repeat };
    trackRef.current = track;
  }, [volume, muted, repeat, track]);

  useEffect(() => {
    const saved = readJSON(KEY, null);
    if (saved && typeof saved === 'object') {
      if (Number.isFinite(saved.volume)) setVol(Math.min(100, Math.max(0, saved.volume)));
      setMuted(saved.muted === true);
      setShuffle(saved.shuffle === true);
      setRepeat(saved.repeat === true);
      if (Array.isArray(saved.recent)) setRecent(saved.recent.filter((id) => tracks.some((x) => x.id === id)));
    }
    restored.current = true;
  }, []);

  useEffect(() => {
    if (restored.current) writeJSON(KEY, { volume, muted, shuffle, repeat, recent });
  }, [volume, muted, shuffle, repeat, recent]);

  const ensure = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const a = new Audio();
    a.preload = 'metadata';
    a.volume = live.current.volume / 100;
    a.muted = live.current.muted;
    a.addEventListener('play', () => {
      setPlaying(true);
      const id = tracks[trackRef.current].id;
      setRecent((cur) => (cur[0] === id ? cur : [id, ...cur.filter((x) => x !== id)]));
    });
    a.addEventListener('pause', () => setPlaying(false));
    a.addEventListener('timeupdate', () => setTime(a.currentTime));
    a.addEventListener('loadedmetadata', () => setDuration(Number.isFinite(a.duration) ? a.duration : 0));
    a.addEventListener('error', () => {
      // The MP3s are local-only (/public/music is gitignored), so a deployed
      // site has nothing to play: say so instead of failing silently.
      setBroken(true);
      setPlaying(false);
      setLoaded(false);
      setTime(0);
      setDuration(0);
    });
    a.addEventListener('ended', () => {
      // Repeat replays this track; otherwise playback stops here: the next
      // track never starts on its own (REDESIGN 12.1).
      if (live.current.repeat) {
        a.currentTime = 0;
        a.play().catch(() => {});
      } else {
        setPlaying(false);
      }
    });
    audioRef.current = a;
    return a;
  }, []);

  // Point the element at a track's file and (optionally) start it.
  const load = useCallback(
    (i, autoplay) => {
      const a = ensure();
      const src = new URL(tracks[i].audio, window.location.origin).href;
      if (a.src !== src) {
        a.src = src;
        setTime(0);
        setDuration(0);
      }
      setBroken(false);
      setLoaded(true);
      if (autoplay) a.play().catch(() => {});
    },
    [ensure]
  );

  // Closing the Music window stops playback, like the old embed did.
  useEffect(() => {
    if (!apps.music) {
      audioRef.current?.pause();
      setLoaded(false);
      setPlaying(false);
      setTime(0);
      setDuration(0);
    }
  }, [apps.music]);

  // Pause when the tab is hidden.
  useEffect(() => {
    const onVis = () => document.hidden && audioRef.current?.pause();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const play = useCallback(() => {
    openApp('music');
    load(trackRef.current, true);
  }, [load, openApp]);

  // The pause button doubles as the stop button: it halts playback and rewinds
  // to the start, so the window needs no separate Stop control.
  const stop = useCallback(() => {
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.currentTime = 0;
    }
    setPlaying(false);
    setTime(0);
  }, []);

  const select = useCallback(
    (i, start = loaded) => {
      setTrack(i);
      trackRef.current = i;
      setTime(0);
      setDuration(0);
      setPlaying(false);
      if (start) {
        openApp('music');
        load(i, true);
      }
    },
    [loaded, load, openApp]
  );

  const next = useCallback(() => {
    let i = (track + 1) % tracks.length;
    if (shuffle && tracks.length > 1) {
      do i = Math.floor(Math.random() * tracks.length);
      while (i === track);
    }
    select(i);
  }, [track, shuffle, select]);

  const prev = useCallback(() => {
    if (loaded && time > 3) {
      const a = audioRef.current;
      if (a) a.currentTime = 0;
      setTime(0);
      return;
    }
    select((track - 1 + tracks.length) % tracks.length);
  }, [loaded, time, track, select]);

  const seek = useCallback((sec) => {
    setTime(sec);
    const a = audioRef.current;
    if (a && Number.isFinite(a.duration)) a.currentTime = Math.min(sec, a.duration);
  }, []);

  const setVolume = useCallback(
    (v) => {
      setVol(v);
      const a = audioRef.current;
      if (!a) return;
      a.volume = v / 100;
      if (v > 0 && muted) {
        a.muted = false;
        setMuted(false);
      }
    },
    [muted]
  );

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const a = audioRef.current;
      if (a) a.muted = !m;
      return !m;
    });
  }, []);

  const value = useMemo(
    () => ({
      track,
      current: tracks[track],
      loaded,
      broken,
      playing,
      time,
      duration,
      volume,
      muted,
      shuffle,
      repeat,
      recent,
      play,
      toggle: () => (playing ? stop() : play()),
      select,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle: () => setShuffle((v) => !v),
      toggleRepeat: () => setRepeat((v) => !v),
      stop,
    }),
    [track, loaded, broken, playing, time, duration, volume, muted, shuffle, repeat, recent, play, select, next, prev, seek, setVolume, toggleMute, stop]
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used inside MusicProvider');
  return ctx;
}

export function clock(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
