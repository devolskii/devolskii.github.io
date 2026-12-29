import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { pages } from '../pages/registry.js';
import { InPanel } from './PageShell.jsx';

const INSET = 44; // keeps the tail off the panel's corners
const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));

// Where the line from the panel's center to the clicked object leaves the panel.
function aimTail(panel, objectId) {
  const target = document.querySelector(`.hotspot--${objectId}`)?.getBoundingClientRect();
  if (!target) return null;
  const w = panel.offsetWidth;
  const h = panel.offsetHeight;
  const dx = target.x + target.width / 2 - window.innerWidth / 2;
  const dy = target.y + target.height / 2 - window.innerHeight / 2;
  if (Math.abs(dx) * h > Math.abs(dy) * w) {
    const y = clamp((dy / Math.abs(dx)) * (w / 2), h / 2 - INSET);
    return { x: dx > 0 ? w : 0, y: h / 2 + y, turn: dx > 0 ? -90 : 90 };
  }
  const x = clamp((dx / (Math.abs(dy) || 1)) * (h / 2), w / 2 - INSET);
  return { x: w / 2 + x, y: dy > 0 ? h : 0, turn: dy > 0 ? 0 : 180 };
}

// A subpage in a speech balloon, centered on screen, its tail pointing at its object.
// Opened by a click it is modal. Opened by scrolling it is not, so it never takes
// focus and the page keeps scrolling underneath.
export default function Panel({ objectId, page, byPointer, layout, modal = false, onClose }) {
  const ref = useRef(null);
  const pressedOutside = useRef(false);
  const [tail, setTail] = useState(null);
  const Page = pages[page];

  useLayoutEffect(() => {
    const panel = ref.current;
    if (modal) panel.showModal();
    setTail(aimTail(panel, objectId));
    if (modal) return () => panel.close(); // the Back button removes the panel while it is still open
  }, [objectId, modal]);

  // A modal dialog handles Esc itself.
  useEffect(() => {
    if (modal) return;
    function onKeyDown(event) {
      // An open menu or drawer takes the first Esc.
      if (event.key === 'Escape' && !document.querySelector('.menu:popover-open, .drawer[open]')) onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modal, onClose]);

  function close() {
    if (modal) ref.current.close(); // fires onClose below
    else onClose();
  }

  // Closing returns focus to the object. That suits the keyboard, but after a
  // click or tap it would leave the object jiggling.
  function dropFocus() {
    if (byPointer) document.activeElement?.blur();
  }
  // Not in the layout effect above: React restores focus once those have run.
  useEffect(() => dropFocus, []);

  useEffect(() => {
    let frame;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setTail(aimTail(ref.current, objectId)));
    }
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [objectId, layout]); // the object moves when the layout changes

  const dialog = (
    <dialog
      ref={ref}
      open={modal ? undefined : true}
      className={`panel panel--${layout}`}
      aria-labelledby="panel-title"
      style={tail && { transformOrigin: `${tail.x}px ${tail.y}px` }}
      onClose={() => {
        dropFocus();
        onClose();
      }}
      // Only a press that starts and ends outside closes it, so selecting text doesn't.
      onPointerDown={(event) => { pressedOutside.current = event.target === ref.current; }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === ref.current) ref.current.close();
      }}
    >
      <div className="panel-body">
        <InPanel.Provider value={true}>
          <Page />
        </InPanel.Provider>
      </div>
      <button className="panel-close" type="button" aria-label="Close" onClick={close}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3 17 17M17 3 3 17" /></svg>
      </button>
      {tail && (
        <svg
          className="panel-tail"
          viewBox="0 0 44 27"
          aria-hidden="true"
          style={{ left: tail.x, top: tail.y, transform: `rotate(${tail.turn}deg) translate(-22px, -3px)` }}
        >
          <path d="M4 0 26 23 40 0" />
        </svg>
      )}
    </dialog>
  );
  if (modal) return dialog;
  return (
    <>
      <div className={`panel-veil panel-veil--${layout}`} onClick={onClose} />
      {dialog}
    </>
  );
}
