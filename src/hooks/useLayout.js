import { useSyncExternalStore } from 'react';

// The only place the layout is chosen: by viewport shape, never by device.
const mq = window.matchMedia('(max-aspect-ratio: 1/1)');

function subscribe(onChange) {
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

export function useLayout() {
  return useSyncExternalStore(subscribe, () => (mq.matches ? 'mobile' : 'desktop'));
}
