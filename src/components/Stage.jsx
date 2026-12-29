import { assetUrl } from '../assetUrl.js';
import { opensInPlace, panelFor } from '../panelLink.js';
import hotspots from '../data/hotspots.json';
import Caption from './Caption.jsx';
import Hotspot from './Hotspot.jsx';
import LoopVideo from './LoopVideo.jsx';

export default function Stage({ layout, tour, jigglingId, openId, onOpen }) {
  // Opens the page in a panel, on the first click or tap.
  function handleClick(event, element) {
    if (!opensInPlace(event)) return;
    event.preventDefault();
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
      <Caption layout={layout} elements={hotspots[layout].elements} tour={tour} openId={openId} />
      {hotspots[layout].elements.map((element) => (
        <Hotspot
          key={element.id}
          element={element}
          jiggling={jigglingId === element.id}
          onClick={(event) => handleClick(event, element)}
        />
      ))}
    </section>
  );
}
