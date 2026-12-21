import { ButtonLink } from '../components/Button';
import { CLAIMS, claimSource, claimStatus } from '../components/ClaimChip';
import Frame from '../components/Frame';
import { COVER_ALT, FLAGSHIPS, JOURNAL, WORK_LINES, problemLine } from '../content';
import { projectEvidenceSummary } from '../lib/discoverability';
import { Link } from '../lib/router';
import { Scramble } from '../cinema/Scramble';
import { Kinetic, Reveal } from '../motion/kinetic';

/** Two sourced facts per project, from claims.json. */
const HIGHLIGHT: Record<string, string[]> = {
  verifai: ['verifai-stages', 'verifai-tests'],
  'atlox-ai': ['atlox-stages', 'atlox-feeds'],
  cadastravision: ['cad-chain', 'cad-tests'],
};

export default function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-heading">
      <header className="section-head">
        <Kinetic as="h2" id="work-heading" className="section-title" variant="mark" text={JOURNAL.workHeading} />
        <Reveal as="p" className="section-intro" delay={0.15}>
          {JOURNAL.workIntro}
        </Reveal>
      </header>
      {FLAGSHIPS.map((p) => (
        <article key={p.slug} id={'project-' + p.slug} className={'project project--' + p.slug} aria-labelledby={p.slug + '-title'}>
          <header className="project-head">
            <p className="project-kicker">
              <span className="project-no" aria-hidden="true">
                {String(FLAGSHIPS.indexOf(p) + 1).padStart(2, '0')}
              </span>
              <Scramble text={p.tagline + ' / ' + p.year} />
            </p>
            <h3 id={p.slug + '-title'} className="project-title" data-flip-title={p.slug}>
              <Link to={'/work/' + p.slug}>
                <Kinetic text={p.name} variant="chars" />
              </Link>
            </h3>
          </header>
          <Reveal kind="clip" className="project-media">
            <Link to={'/work/' + p.slug} className="project-frame-link" aria-label={'Open the ' + p.name + ' case study'} tabIndex={-1}>
              <Frame slug={p.slug} alt={COVER_ALT[p.slug]} featured flip={p.slug} />
            </Link>
          </Reveal>
          <div className="project-copy">
            <Reveal as="dl" className="pb">
              <div>
                <dt>Problem</dt>
                <dd>{problemLine(p)}</dd>
              </div>
              <div>
                <dt>Built</dt>
                <dd>{WORK_LINES[p.slug]}</dd>
              </div>
            </Reveal>
            <Reveal as="p" className="project-evidence-summary" delay={0.08}>
              {projectEvidenceSummary(p.slug)}
            </Reveal>
            <Reveal as="dl" className="project-facts" delay={0.12}>
              {HIGHLIGHT[p.slug].map((id) => {
                const c = CLAIMS.find((x) => x.id === id);
                if (!c) return null;
                return (
                  <div key={id}>
                    <dt>{c.claim}</dt>
                    <dd>
                      <a href={claimSource(c)} target="_blank" rel="noopener noreferrer" className="fact" title={claimStatus(c) + ', checked ' + c.last_verified}>
                        {c.value}
                      </a>
                    </dd>
                  </div>
                );
              })}
            </Reveal>
            <Reveal className="project-actions" delay={0.16}>
              <ButtonLink to={'/work/' + p.slug} label="Read the case study" icon="→" />
              <Link to={p.repo} className="u-link">
                Source ↗
              </Link>
              {p.live && (
                <Link to={p.live} className="u-link">
                  Live ↗
                </Link>
              )}
            </Reveal>
          </div>
        </article>
      ))}
    </section>
  );
}
