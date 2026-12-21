import { INK_LABEL, WORKS, type Ink } from '../content';
import { Link } from '../lib/router';
import { Kinetic, Reveal } from '../motion/kinetic';

const SMALL = WORKS.filter((w) => !w.route);
const GROUPS = (Object.keys(INK_LABEL) as Ink[])
  .map((k) => ({ ink: k, label: INK_LABEL[k], items: SMALL.filter((w) => w.ink === k) }))
  .filter((g) => g.items.length);

/** Each group is a stack of cards. Hover or focus a stack and it fans open; the others fade back. */
export default function Archive() {
  return (
    <section id="archive" className="archive" aria-labelledby="archive-heading">
      <header className="section-head">
        <Kinetic as="h2" id="archive-heading" className="section-title" variant="mark" text="More work" />
        <Reveal as="p" className="section-intro" delay={0.1}>
          The smaller builds, grouped by what they are. Point at a stack to open it.
        </Reveal>
      </header>
      <div className="fans">
        {GROUPS.map((g) => {
          const n = g.items.length;
          return (
            <Reveal key={g.ink} className="fan-row" kind="rise">
              <div className="fan-label">
                <h3>{g.label}</h3>
                <p>{n === 1 ? '1 project' : n + ' projects'}</p>
              </div>
              <div
                className="fan"
                tabIndex={0}
                role="group"
                aria-label={g.label}
                style={{ ['--n' as string]: n, ['--m' as string]: Math.max(1, n - 1) }}
              >
                {g.items.map((w, i) => (
                  <article
                    key={w.code}
                    className="fan-card"
                    style={{ ['--i' as string]: i, ['--c' as string]: i - (n - 1) / 2 }}
                  >
                    <p className="fan-code">
                      {w.code} <span>{w.year}</span>
                    </p>
                    <h4>{w.name}</h4>
                    <p className="fan-blurb">{w.blurb}</p>
                    <ul className="fan-stack">
                      {w.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <p className="fan-links">
                      <Link to={w.href} className="u-link">
                        Source ↗
                      </Link>
                      {w.live && (
                        <Link to={w.live} className="u-link">
                          Live ↗
                        </Link>
                      )}
                    </p>
                  </article>
                ))}
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
