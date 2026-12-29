import { useEffect, useRef } from 'react';
import { onScrollProgress, scrollProgress } from '../hooks/useScrollTour.js';

export default function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    const update = () => { bar.current.style.transform = `scaleX(${scrollProgress()})`; };
    update();
    return onScrollProgress(update);
  }, []);
  return <div className="progress" aria-hidden="true"><div ref={bar} /></div>;
}
