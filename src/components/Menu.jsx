import { useEffect, useRef } from 'react';
import { RxHamburgerMenu } from 'react-icons/rx';
import MenuLinks from './MenuLinks.jsx';

// The desktop menu. A native popover: the browser handles Esc, clicks outside and focus.
export default function Menu({ elements, onOpen }) {
  const button = useRef(null);
  const list = useRef(null);

  // An open popover is positioned from the screen, so line it up with the button.
  useEffect(() => {
    function place() {
      const { left, bottom } = button.current.getBoundingClientRect();
      list.current.style.setProperty('--menu-left', `${left + 4}px`);
      list.current.style.setProperty('--menu-top', `${bottom}px`);
    }
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, []);

  return (
    <div className="menu-frame stage--desktop">
      <button ref={button} className="menu-button" type="button" aria-label="Menu" popoverTarget="menu">
        <RxHamburgerMenu aria-hidden="true" />
      </button>
      <nav ref={list} id="menu" className="menu" popover="auto" aria-label="Menu">
        <MenuLinks elements={elements} onOpen={onOpen} close={() => list.current.hidePopover()} />
      </nav>
    </div>
  );
}
