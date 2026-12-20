import { RESUME_SKILLS, skillProjects } from '../content';
import { Kinetic, Reveal } from '../motion/kinetic';

const ALL = RESUME_SKILLS.filter((g) => g.title !== 'CS core').flatMap((g) => g.items);
const ROW_A = ALL.filter((_, i) => i % 2 === 0);
const ROW_B = ALL.filter((_, i) => i % 2 === 1);

/** Decorative drifting band. The real, readable list is the grouped section below it. */
function Band({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const run = [...items, ...items];
  return (
    <div className={'band-row' + (reverse ? ' band-row--rev' : '')}>
      <div className="band-track">
        {run.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  );
}

export default function Stack() {
  return (
    <>
      <section className="band" aria-hidden="true">
        <Band items={ROW_A} />
        <Band items={ROW_B} reverse />
      </section>
      <section id="stack" className="stack" aria-labelledby="stack-heading">
        <header className="section-head">
          <Kinetic as="h2" id="stack-heading" className="section-title" variant="mark" text="Technology" />
          <Reveal as="p" className="section-intro" delay={0.1}>
            Ordered by focus: AI engineering first, then DevOps, then the CS fundamentals underneath. Underlined skills are used in one of the three case studies.
          </Reveal>
        </header>
        <div className="stack-grid">
          {RESUME_SKILLS.map((g, gi) => (
            <Reveal key={g.title} kind="draw" className="stack-group" delay={(gi % 3) * 0.07}>
              <h3>{g.title}</h3>
              <ul>
                {g.items.map((it) => {
                  const used = skillProjects(it);
                  return (
                    <li key={it} data-used={used.length ? '' : undefined} title={used.length ? 'Used in ' + used.join(', ') : undefined}>
                      {it}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
