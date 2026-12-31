import { useSyncExternalStore } from 'react';

const MINUTE = 60_000;

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

/** Waits for the next minute of the clock, not for sixty seconds from now. */
const schedule = () => {
  clearTimeout(timer);
  timer = setTimeout(tick, MINUTE - (Date.now() % MINUTE));
};

function tick() {
  schedule();
  listeners.forEach((listener) => {
    listener();
  });
}

/** The browser holds back the timers of a tab in the background. */
const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible') tick();
};

const subscribe = (listener: () => void) => {
  if (!listeners.size) {
    schedule();
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
};

/**
 * What `read` makes of the present moment, read again at every minute of the clock by one timer for the whole page.
 * Only another value renders the component, hence primitives only.
 */
export const useEachMinute = <T extends string | number | boolean | null>(read: (now: Date) => T): T =>
  useSyncExternalStore(subscribe, () => read(new Date()));
