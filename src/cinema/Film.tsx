/**
 * The film layer: grain, a soft vignette, and letterbox bars that part when a
 * page opens (after the intro slate, if one is playing). Decorative and
 * pointer-transparent; grain holds still under reduced motion.
 */
export function Film() {
  return (
    <div className="film" aria-hidden="true">
      <span className="film-grain" />
      <span className="film-vignette" />
      <span className="film-bar film-bar--top" />
      <span className="film-bar film-bar--bottom" />
    </div>
  );
}
