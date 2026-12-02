import { useCallback, useEffect, useState } from 'react';

function readValue<T>(key: string, fallback: T, parse: (raw: unknown) => T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return parse(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

/**
 * localStorage-backed state with safe parsing. Corrupt or blocked storage
 * quietly falls back to the initial value instead of crashing the app.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  parse: (raw: unknown) => T = (raw) => raw as T,
): [T, (value: T | ((previous: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => readValue(key, initialValue, parse));

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable - keep working in memory */
    }
  }, [key, value]);

  const update = useCallback((next: T | ((previous: T) => T)) => {
    setValue((previous) => (typeof next === 'function' ? (next as (p: T) => T)(previous) : next));
  }, []);

  return [value, update];
}
