import { opensInPlace, panelFor } from '../panelLink.js';

export default function MenuLinks({ elements, onOpen, close }) {
  function handleClick(event, element) {
    if (!opensInPlace(event)) return;
    event.preventDefault();
    close();
    onOpen(panelFor(element, event));
  }

  return elements.map((element) => (
    <a key={element.id} href={element.href} onClick={(event) => handleClick(event, element)}>
      {element.label}
    </a>
  ));
}
