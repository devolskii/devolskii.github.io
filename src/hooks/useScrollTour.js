import { useSyncExternalStore } from 'react';

// How far the page is scrolled, from 0 to 1.
export function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

export function onScrollProgress(callback) {
  window.addEventListener('scroll', callback, { passive: true });
  window.addEventListener('resize', callback);
  return () => {
    window.removeEventListener('scroll', callback);
    window.removeEventListener('resize', callback);
  };
}

const PHASES = ['rest', 'jiggle', 'open', 'ended'];

// One extra stretch after the last object, for the credit.
export const tourStops = (count) => count + 1;

// Splits the scroll into one stretch per object: rest, jiggle, panel open, rest again.
// Disabled, it stays at rest on the first object.
export function useScrollTour(count, enabled) {
  const step = useSyncExternalStore(onScrollProgress, () => {
    if (!enabled) return 0;
    const at = scrollProgress() * tourStops(count);
    const index = Math.min(count - 1, Math.floor(at));
    const part = at - index;
    let phase = 0;
    if (at >= count + 0.4) phase = 3;
    else if (part >= 0.4 && part < 0.9) phase = 2;
    else if (part >= 0.2 && part < 0.4) phase = 1;
    return index * PHASES.length + phase; // a plain number, so React only re-renders on a change
  });
  const phase = PHASES[step % PHASES.length];
  const ended = phase === 'ended';
  return { index: Math.floor(step / PHASES.length), phase: ended ? 'rest' : phase, ended };
}
