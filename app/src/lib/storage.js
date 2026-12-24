import { useState, useEffect } from 'react';

const PREFIX = 'ro-academy:v1:';

export function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return typeof fallback === 'function' ? fallback() : fallback;
    return JSON.parse(raw);
  } catch {
    return typeof fallback === 'function' ? fallback() : fallback;
  }
}

export function saveStored(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

export function removeStored(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export function useStoredState(key, initial) {
  const [value, setValue] = useState(() => loadStored(key, initial));
  useEffect(() => {
    saveStored(key, value);
  }, [key, value]);
  return [value, setValue];
}
