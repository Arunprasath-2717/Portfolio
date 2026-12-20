import { JOURNAL, PROFILE } from "../content";
import { HOME_INTRO } from "../lib/discoverability";
import { Link } from "../lib/router";
import { Kinetic, Reveal } from "../motion/kinetic";

export default function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-heading">
      <Reveal as="figure" kind="clip" className="about-portrait">
        <span className="portrait-frame">
          <img
            src="/portrait-720.webp"
            srcSet="/portrait-360.webp 360w, /portrait-720.webp 720w, /portrait-1004.webp 1004w, /portrait-1440.webp 1440w"
            sizes="(max-width: 700px) 88vw, 34vw"
            width={1004}
            height={1255}
            alt={"Portrait of " + PROFILE.name}
            loading="lazy"
            decoding="async"
          />
        </span>
        <figcaption>
          {PROFILE.name}, {PROFILE.base}
        </figcaption>
      </Reveal>
      <div className="about-copy">
        <Kinetic
          as="h2"
          id="about-heading"
          className="about-heading"
          variant="mark"
          text={JOURNAL.aboutHeading}
        />
        <Reveal as="p" className="about-lede" delay={0.1}>
          {HOME_INTRO}
        </Reveal>
        <Reveal as="p" className="about-focus" delay={0.16}>
          {JOURNAL.focus}
        </Reveal>
        <Reveal as="p" className="about-links" delay={0.22}>
          <Link to={PROFILE.github} className="u-link">
            GitHub ↗
          </Link>
          <Link to={PROFILE.linkedin} className="u-link">
            LinkedIn ↗
          </Link>
          <a href={PROFILE.resume} className="u-link" download>
            Résumé ↓
          </a>
        </Reveal>
      </div>
    </section>
  );
}
