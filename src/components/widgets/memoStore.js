'use client';

import { useSyncExternalStore } from 'react';

// One memo, stored in this browser only: { id, body, updatedAt, source: 'local' }.
// The widget and the Notes window both read this store, so they never disagree.
const KEY = 'rmd:memo:v1';
const listeners = new Set();
let state = { body: '', updatedAt: null, status: 'idle', loaded: false };
let timer = null;

function emit(next) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function load() {
  if (state.loaded) return;
  try {
    const raw = window.localStorage.getItem(KEY);
    const saved = raw ? JSON.parse(raw) : null;
    state = { ...state, body: saved?.body ?? '', updatedAt: saved?.updatedAt ?? null, loaded: true };
  } catch {
    state = { ...state, loaded: true, status: 'unavailable' };
  }
}

function persist() {
  try {
    const updatedAt = new Date().toISOString();
    window.localStorage.setItem(KEY, JSON.stringify({ id: 'memo-1', body: state.body, updatedAt, source: 'local' }));
    emit({ status: 'saved', updatedAt });
  } catch {
    emit({ status: 'unavailable' });
  }
}

export function setMemo(body) {
  emit({ body, status: state.status === 'unavailable' ? 'unavailable' : 'saving' });
  clearTimeout(timer);
  timer = setTimeout(persist, 400);
}

export function clearMemo() {
  clearTimeout(timer);
  emit({ body: '' });
  persist();
}

function subscribe(listener) {
  load();
  listeners.add(listener);
  const onStorage = (e) => {
    if (e.key !== KEY) return;
    try {
      const saved = e.newValue ? JSON.parse(e.newValue) : null;
      emit({ body: saved?.body ?? '', updatedAt: saved?.updatedAt ?? null });
    } catch {}
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

const serverState = { body: '', updatedAt: null, status: 'idle', loaded: false };

export function useMemoStore() {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state;
    },
    () => serverState
  );
}
