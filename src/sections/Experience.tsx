import { EXPERIENCE } from '../content';
import { Kinetic, Reveal } from '../motion/kinetic';

/** A real timeline: the spine draws segment by segment as each entry arrives. */
export default function Experience() {
  return (
    <section id="experience" className="experience" aria-labelledby="experience-heading">
      <header className="section-head">
        <Kinetic as="h2" id="experience-heading" className="section-title" variant="mark" text="Experience" />
      </header>
      <ol className="tl">
        {EXPERIENCE.map((r, i) => (
          <Reveal as="li" kind="tl" key={r.what + r.where} className="tl-item" data-kind={r.kind} delay={i * 0.04}>
            <span className="tl-when">{r.when}</span>
            <div className="tl-body">
              <h3>{r.what}</h3>
              <p className="tl-where">{r.where}</p>
              <p className="tl-detail">{r.detail}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
