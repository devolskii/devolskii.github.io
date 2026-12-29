import { useEffect, useState } from 'react';

const REST = 1600; // ms between two objects
const JIGGLE = 1350; // three rounds of the CSS jiggle

// Mobile has no hover and no scroll tour, so the objects take turns jiggling by themselves.
// Returns the index of the jiggling object, or -1 while all are at rest.
export function useIdleJiggle(count, enabled) {
  const [active, setActive] = useState(-1);
  useEffect(() => {
    if (!enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let next = 0;
    let timer;
    const rest = () => {
      setActive(-1);
      timer = setTimeout(jiggle, REST);
    };
    const jiggle = () => {
      setActive(next);
      next = (next + 1) % count;
      timer = setTimeout(rest, JIGGLE);
    };
    rest();
    return () => {
      clearTimeout(timer);
      setActive(-1);
    };
  }, [count, enabled]);
  return active;
}
