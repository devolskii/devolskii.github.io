import { useEffect, useState } from 'react';
import { assetUrl } from '../assetUrl.js';
import { opensInPlace, panelFor } from '../panelLink.js';
import hotspots from '../data/hotspots.json';
import Caption from './Caption.jsx';
import Hotspot from './Hotspot.jsx';
import LoopVideo from './LoopVideo.jsx';

export default function Stage({ layout, tour, touringId, onOpen }) {
  const [tappedId, setTappedId] = useState(null);

  // Tapping anywhere outside the objects stops the jiggle.
  useEffect(() => {
    function clearTapped(event) {
      if (!event.target.closest('.hotspot')) setTappedId(null);
    }
    document.addEventListener('pointerdown', clearTapped);
    return () => document.removeEventListener('pointerdown', clearTapped);
  }, []);

  // Opens the page in a panel. Touch: the first tap jiggles and shows the label, the second opens.
  function handleClick(event, element) {
    if (!opensInPlace(event)) return;
    event.preventDefault();
    const jiggling = tappedId === element.id || touringId === element.id;
    if (window.matchMedia('(hover: none)').matches && !jiggling) {
      setTappedId(element.id);
      return;
    }
    setTappedId(null);
    onOpen(panelFor(element, event));
  }

  return (
    <section className={`stage stage--${layout}`} aria-label={`devolskii workshop (${layout})`}>
      <img
        className="base"
        src={assetUrl(`assets/${layout}/base-clean.webp`)}
        alt="Black and white manga workshop: devolskii at a desk with guitar, books, MPC, laptop and headphones"
      />
      <LoopVideo layout={layout} />
      <Caption layout={layout} elements={hotspots[layout].elements} tour={tour} />
      {hotspots[layout].elements.map((element) => (
        <Hotspot
          key={element.id}
          element={element}
          tapped={tappedId === element.id || touringId === element.id}
          onClick={(event) => handleClick(event, element)}
        />
      ))}
    </section>
  );
}
