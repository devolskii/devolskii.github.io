import { useEffect, useRef, useState } from 'react';

const IDLE = 8000; // ms without any input before the first object jiggles
const INTERVAL = 4000; // ms from one jiggle to the next
const JIGGLE = 1350; // ms each one lasts: three rounds of the CSS jiggle

const INPUT = ['pointermove', 'pointerdown', 'keydown', 'scroll'];

// While the visitor does nothing, the objects jiggle one at a time, in order, to show they
// can be opened. Returns the jiggling object's index, or -1 while all are at rest.
export function useIdleJiggle(count, enabled) {
  const [active, setActive] = useState(-1);
  const next = useRef(0); // kept through interruptions, so the later objects get their turn
  useEffect(() => {
    if (!enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let timer;
    let jiggling = false;
    let pause; // after the current jiggle
    const wait = (ms) => {
      clearTimeout(timer);
      timer = setTimeout(jiggle, ms);
    };
    const jiggle = () => {
      jiggling = true;
      pause = INTERVAL - JIGGLE;
      setActive(next.current);
      next.current = (next.current + 1) % count;
      timer = setTimeout(() => {
        jiggling = false;
        setActive(-1);
        wait(pause);
      }, JIGGLE);
    };
    // Input restarts the wait, but lets a running jiggle finish: the visitor may be reaching for it.
    const onInput = () => {
      if (jiggling) pause = IDLE;
      else wait(IDLE);
    };
    wait(IDLE);
    INPUT.forEach((type) => window.addEventListener(type, onInput, { passive: true }));
    return () => {
      clearTimeout(timer);
      INPUT.forEach((type) => window.removeEventListener(type, onInput));
      setActive(-1);
    };
  }, [count, enabled]);
  return active;
}
