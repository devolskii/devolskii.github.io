import { useSyncExternalStore } from 'react';
import { assetUrl } from '../assetUrl.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

function subscribe(onChange) {
  reduced.addEventListener('change', onChange);
  return () => reduced.removeEventListener('change', onChange);
}

// If the loop can't play, the poster stays up. With reduced motion there is
// no video at all, just the still base image underneath.
export default function LoopVideo({ layout }) {
  const still = useSyncExternalStore(subscribe, () => reduced.matches);
  if (still) return null;
  return (
    <video
      className="loop"
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      poster={assetUrl(`assets/${layout}/poster.webp`)}
      aria-hidden="true"
    >
      <source src={assetUrl(`assets/${layout}/loop.webm`)} type="video/webm" />
    </video>
  );
}
