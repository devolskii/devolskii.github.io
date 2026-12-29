import { useEffect, useState } from 'react';
import { assetUrl } from '../assetUrl.js';
import hotspots from '../data/hotspots.json';
import { useLayout } from './useLayout.js';

const FADE = 260; // the .2s fade-in of .loader in styles.css, plus a margin
const MIN_SHOWN = 1800; // the third hit, and third dot, land 1.6s into loading.svg
const GIVE_UP = 10000; // on a very slow connection, show whatever has arrived

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

function artworkReady(layout) {
  const files = hotspots[layout].elements.flatMap(({ layer, under }) => [layer, under]);
  const images = [`assets/${layout}/base-clean.webp`, ...files].filter(Boolean).map((file) => {
    const image = new Image();
    image.src = assetUrl(file);
    return image.decode();
  });
  images.push(document.fonts.load('1em Knewave')); // the caption's lettering
  return Promise.race([Promise.allSettled(images), wait(GIVE_UP)]);
}

// Browsers keep one clock per image URL, so a reused loading.svg would carry on
// mid-loop. A fresh URL for the same file starts it from the first hit.
let animation; // the file, kept in memory after the first load
function restartAnimation(image) {
  if (!animation) return;
  if (image.src.startsWith('blob:')) URL.revokeObjectURL(image.src);
  image.src = URL.createObjectURL(animation);
}

// The layout to draw. When the window changes shape, the loading screen (#loader
// in index.html) fades in first, the layouts swap behind it, and it fades out
// once the new artwork is ready.
export function useLoadedLayout() {
  const wanted = useLayout();
  const [shown, setShown] = useState(wanted);

  useEffect(() => {
    const loader = document.getElementById('loader');
    if (wanted !== shown) {
      if (loader.classList.contains('loader--done')) restartAnimation(loader.querySelector('img'));
      loader.classList.remove('loader--done');
      const swap = setTimeout(() => setShown(wanted), FADE);
      return () => clearTimeout(swap);
    }
    let current = true;
    Promise.all([artworkReady(shown), wait(MIN_SHOWN)]).then(() => {
      if (current) loader.classList.add('loader--done');
    });
    return () => { current = false; };
  }, [wanted, shown]);

  useEffect(() => {
    fetch(assetUrl('assets/loading.svg'))
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => { animation = blob; })
      .catch(() => {}); // without it the animation still plays, just not from the start
  }, []);

  return shown;
}
