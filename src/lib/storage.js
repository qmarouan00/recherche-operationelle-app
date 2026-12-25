import { useState, useEffect, useRef } from 'react';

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
  const keyRef = useRef(key);
  useEffect(() => {
    if (keyRef.current !== key) {
      keyRef.current = key;
      setValue(loadStored(key, initial));
      return;
    }
    saveStored(key, value);
  }, [key, value]); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, setValue];
}
