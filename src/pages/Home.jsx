import { useEffect, useState } from 'react';
import Drawer from '../components/Drawer.jsx';
import Menu from '../components/Menu.jsx';
import Panel from '../components/Panel.jsx';
import ScrollProgress from '../components/ScrollProgress.jsx';
import SrNav from '../components/SrNav.jsx';
import Stage from '../components/Stage.jsx';
import hotspots from '../data/hotspots.json';
import { useIdleJiggle } from '../hooks/useIdleJiggle.js';
import { useLoadedLayout } from '../hooks/useLoadedLayout.js';
import { usePanelHistory } from '../hooks/usePanelHistory.js';
import { tourStops, useScrollTour } from '../hooks/useScrollTour.js';
import { panelFor } from '../panelLink.js';

export default function Home() {
  const layout = useLoadedLayout();
  const { elements } = hotspots[layout];
  const [panel, openPanel, closePanel] = usePanelHistory(); // opened by a click
  const tour = useScrollTour(elements.length, layout === 'desktop'); // opened by scrolling, desktop only
  const { index, phase } = tour;
  const [dismissed, setDismissed] = useState(false);
  const touring = phase !== 'rest' && !dismissed;
  const current = elements[index];
  const idle = useIdleJiggle(elements.length, !panel && !touring);
  // The tour's object, the open panel's on mobile, or each in turn while the visitor is idle.
  let jigglingId = elements[idle]?.id;
  if (touring) jigglingId = current.id;
  else if (layout === 'mobile' && panel) jigglingId = panel.objectId;

  // A closed panel stays closed until the scroll moves on from its object.
  useEffect(() => {
    if (phase === 'rest') setDismissed(false);
  }, [phase]);
  useEffect(() => setDismissed(false), [index]);

  function openFromClick(next) {
    if (phase !== 'rest') setDismissed(true); // don't reopen the scroll panel afterwards
    openPanel(next);
  }

  return (
    <>
      <main className="wrap">
        {/* The key remounts the stage, so the old layout's video is dropped. */}
        <Stage key={layout} layout={layout} tour={tour} jigglingId={jigglingId} openId={panel?.objectId} onOpen={openFromClick} />
      </main>
      {layout === 'mobile'
        ? <Drawer elements={elements} onOpen={openFromClick} />
        : <Menu elements={elements} onOpen={openFromClick} />}
      {panel && <Panel key={panel.objectId} {...panel} layout={layout} modal onClose={closePanel} />}
      {!panel && touring && phase === 'open' && (
        <Panel key={current.id} {...panelFor(current)} layout={layout} onClose={() => setDismissed(true)} />
      )}
      <SrNav />
      <footer className="sr-only">Made with intent by devolskii using Claude Code</footer>
      {layout === 'desktop' && (
        <>
          <ScrollProgress />
          {/* Gives the page its scroll length; the artwork itself never moves. Mobile doesn't scroll. */}
          <div className="scroll-length" style={{ '--stops': tourStops(elements.length) }} aria-hidden="true" />
        </>
      )}
    </>
  );
}
