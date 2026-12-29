import { assetUrl } from '../assetUrl.js';

// The hammer and sickle as a shape: the brush font lacks it, and phones may show the
// character as an emoji. Outline from Noto Sans Symbols (OFL).
const symbol = (
  <svg className="caption-symbol" viewBox="0 0 95 100">
    <path d="M12.7 100 0 91.4 24.2 60Q32.8 67.2 44.2 67.2Q50.7 67.2 56.4 64.8Q62 62.4 66.3 58.2L51 44.6L45.2 51.9L33.1 41.8L42.5 30Q46.3 25 55.4 25Q58.2 25 65.7 26.2L54.7 40L70.8 52.6Q75.7 44.8 75.7 35.7Q75.7 27.1 71.4 20Q67.1 12.9 59.9 8.6Q52.7 4.2 44.2 4.2Q35.9 4.2 28.6 8.5Q38.9 0 52.1 0Q59.8 0 66.5 2.9Q73.2 5.7 78.3 10.8Q83.4 15.9 86.3 22.7Q89.2 29.5 89.2 37.2Q89.2 50.2 81 60.4L94.6 70.9L88.8 77.8L75.4 66.1Q65.2 74.4 52.1 74.4Q40.6 74.4 31.2 68Z" />
  </svg>
);

// The credit breaks between the two halves when the line is too narrow.
const credit = (
  <>
    <span>made with {symbol} intent by devolskii</span> <span>using Claude Code</span>
  </>
);

const place = (elements, index) => `${elements[index].label}, ${index + 1} of ${elements.length}`;

function mobileText(elements, { index, phase, passed }) {
  if (index === 0 && phase === 'rest' && !passed) return 'Scroll to look around';
  // The drawer only answers to touch, so don't promise it to a mouse.
  if (index === elements.length - 1 && passed && navigator.maxTouchPoints > 0) {
    return 'Swipe from the left for the menu';
  }
  return place(elements, index);
}

// Brush lettering at the bottom of the artwork, matching the title: the drawing is
// rubbed out behind it, and objects such as the headphones stay in front.
// Mobile always shows a line. Desktop shows only the credit, at the end of the tour.
export default function Caption({ layout, elements, tour, openId }) {
  const opened = elements.findIndex(({ id }) => id === openId); // by a tap, wherever the tour is
  let text = null;
  if (layout === 'mobile' && opened >= 0) text = place(elements, opened);
  else if (layout === 'mobile' && !tour.ended) text = mobileText(elements, tour);
  const shown = text || tour.ended;
  // Screen readers have SrNav, the panels and the sr-only credit in Home instead.
  return (
    <div className={`caption caption--${layout}${shown ? '' : ' caption--hidden'}`} aria-hidden="true">
      <img src={assetUrl(`assets/${layout}/caption-erase.svg`)} alt="" draggable={false} />
      {text
        ? <p key="line" style={{ '--chars': text.length }}>{text}</p>
        : <p key="credit" className="credit">{credit}</p>}
      {/* Roughens the letter edges like a dry brush. */}
      <svg width="0" height="0">
        <filter id="dry-brush" x="-5%" y="-15%" width="110%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency=".09 .35" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </div>
  );
}
