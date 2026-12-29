import { assetUrl } from '../assetUrl.js';

export default function Hotspot({ element, jiggling, onClick }) {
  const { id, label, href, z, origin, box_pct: box, layer, under, hit } = element;
  const [left, top, width, height] = box.map((n) => `${n}%`);

  return (
    <a
      className={`hotspot hotspot--${id}${under ? ' hotspot--drawn' : ''}${jiggling ? ' jiggling' : ''}`}
      href={href}
      aria-label={label}
      aria-haspopup="dialog"
      style={{ left, top, width, height, zIndex: z, '--origin': origin }}
      onClick={onClick}
    >
      {/* Only this shape takes the pointer, so overlapping boxes don't block each other. */}
      <span className="hit" style={hit && { clipPath: `polygon(${hit})` }} />
      {/* The title and person are still drawn in the base, so a patch hides them while the cutout moves. */}
      {under && <img className="under" src={assetUrl(under)} alt="" draggable={false} />}
      {layer && <img className="layer" src={assetUrl(layer)} alt="" draggable={false} />}
      <span className="tag">{label}</span>
    </a>
  );
}
