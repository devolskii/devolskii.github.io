import { useEffect } from 'react';

const START_ZONE = 80; // px from the left; phones keep the outermost ~25px for their own Back swipe
const SLOP = 8; // movement before a touch counts as a swipe
const FLICK = 0.4; // px per ms

// Drags a <dialog> drawer in from the left with a finger, and back out again.
export function useDrawerSwipe(ref) {
  useEffect(() => {
    const drawer = ref.current;
    let swipe = null;

    function start(event) {
      if (event.pointerType !== 'touch' || !event.isPrimary) return;
      const { open } = drawer;
      // Not over a clicked-open panel, which has the screen to itself.
      if (!open && (event.clientX > START_ZONE || document.querySelector('dialog:modal'))) return;
      swipe = { open, x: event.clientX, y: event.clientY, time: event.timeStamp, width: drawer.offsetWidth, dragging: false };
    }

    function move(event) {
      if (!swipe || !event.isPrimary) return;
      const dx = event.clientX - swipe.x;
      const dy = event.clientY - swipe.y;
      if (!swipe.dragging) {
        if (Math.hypot(dx, dy) < SLOP) return;
        const wrongWay = swipe.open ? dx > 0 : dx < 0;
        if (wrongWay || Math.abs(dy) > Math.abs(dx)) {
          swipe = null; // a scroll, not a swipe
          return;
        }
        swipe.dragging = true;
        drawer.classList.add('drawer--dragging');
      }
      const from = swipe.open ? 0 : -swipe.width;
      drawer.style.transform = `translateX(${Math.min(0, Math.max(-swipe.width, from + dx))}px)`;
    }

    function end(event) {
      if (!swipe || !event.isPrimary) return;
      const { open, x, time, width, dragging } = swipe;
      swipe = null;
      if (!dragging) return;
      const distance = Math.abs(event.clientX - x);
      const flicked = distance / (event.timeStamp - time) > FLICK;
      const completed = event.type === 'pointerup' && (distance > width * 0.4 || flicked);
      // Hand over from the finger to the CSS transition.
      drawer.classList.remove('drawer--dragging');
      drawer.style.transform = '';
      if (completed && open) drawer.close();
      if (completed && !open) {
        drawer.showModal();
        drawer.focus(); // not the first link, which would look selected
      }
    }

    // Otherwise the browser sees a flick as a scroll, and swallows the next tap to "stop" it.
    function claim(event) {
      if (swipe?.dragging && event.cancelable) event.preventDefault();
    }

    const listeners = { pointerdown: start, pointermove: move, pointerup: end, pointercancel: end };
    for (const [type, listener] of Object.entries(listeners)) document.addEventListener(type, listener);
    document.addEventListener('touchmove', claim, { passive: false });
    return () => {
      for (const [type, listener] of Object.entries(listeners)) document.removeEventListener(type, listener);
      document.removeEventListener('touchmove', claim);
    };
  }, [ref]);
}
