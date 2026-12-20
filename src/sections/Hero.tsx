import { FLAGSHIPS, FOCUS_AREAS, PROFILE, WORK_LINES } from '../content';
import { Link } from '../lib/router';
import { LiquidMetal } from '../cinema/LiquidMetal';
import { Reveal } from '../motion/kinetic';

/** Centred hero, restored from the earlier site's layout: steel name, focus line, one sentence, two actions. */
export default function Hero() {
  return (
    <section id="top" className="hero hero-centred" aria-labelledby="home-heading">
      <LiquidMetal />
      <div className="hero-copy">
        <Reveal as="h1" id="home-heading" className="hero-name hero-title" delay={0.1}>
          <span className="prism-name">{PROFILE.name}</span>
        </Reveal>
        <Reveal as="p" className="hero-specialty" delay={0.3}>
          {FOCUS_AREAS.map((f, i) => (
            <span key={f}>
              {i > 0 && <i aria-hidden="true"> / </i>}
              {f}
            </span>
          ))}
        </Reveal>
        <Reveal as="p" className="hero-desc" delay={0.45}>
          Building AI systems and the cloud services that run them, on Python backends with reliable deployment.
        </Reveal>
        <Reveal className="hero-cta" delay={0.6}>
          <Link to="/#work" className="hero-cta-primary">
            Explore projects <span aria-hidden="true">↗</span>
          </Link>
          <Link to="/#contact" className="hero-cta-line">
            Get in touch <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </div>
      <nav className="hero-work" aria-label="Recent work">
        {FLAGSHIPS.map((p, i) => (
          <Reveal key={p.slug} kind="fade" delay={0.75 + i * 0.1}>
            <Link to={'/work/' + p.slug} className="hero-work-link">
              <span className="hero-work-name">
                {p.name} <span aria-hidden="true">↗</span>
              </span>
              <span className="hero-work-line">{WORK_LINES[p.slug]}</span>
            </Link>
          </Reveal>
        ))}
      </nav>
      <div className="hero-bottom">
        <span className="hero-social">
          <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={PROFILE.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
        </span>
        <Link to="/#about" className="hero-scroll" aria-label="Scroll to about">
          <span aria-hidden="true">↓</span>
        </Link>
        <span>{PROFILE.availability}</span>
      </div>
    </section>
  );
}
