import { useCallback, useRef } from 'react';

/** Debounces per-key (e.g. per Kasse+field) so autosaving one field never cancels another's pending save. */
export function useDebouncedSave(delay = 500) {
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  return useCallback(
    (key: string, fn: () => void) => {
      if (timers.current[key]) clearTimeout(timers.current[key]);
      timers.current[key] = setTimeout(fn, delay);
    },
    [delay]
  );
}
