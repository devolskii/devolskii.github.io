import { useRef } from 'react';
import { useDrawerSwipe } from '../hooks/useDrawerSwipe.js';
import MenuLinks from './MenuLinks.jsx';

// The mobile menu: no button, a swipe from the left pulls it in.
export default function Drawer({ elements, onOpen }) {
  const ref = useRef(null);
  useDrawerSwipe(ref);

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-label="Menu"
      tabIndex={-1}
      onClick={(event) => { if (event.target === ref.current) ref.current.close(); }}
    >
      <nav>
        <MenuLinks elements={elements} onOpen={onOpen} close={() => ref.current.close()} />
      </nav>
    </dialog>
  );
}
