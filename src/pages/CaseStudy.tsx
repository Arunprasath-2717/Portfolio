import { useRef } from 'react';
import { ButtonLink } from '../components/Button';
import Frame from '../components/Frame';
import { ProjectIntro } from '../cinema/ProjectIntro';
import { TraceExperiment } from '../components/TraceExperiment';
import { CLAIMS, ClaimChip, claimForFact, claimSource, claimStatus } from '../components/ClaimChip';
import { COVER_ALT, FLAGSHIPS, INK_LABEL, type Flagship } from '../content';
import { DEMOS } from '../demos/Demos';
import { SIMS } from '../sims/Simulations';
import { projectEvidenceSummary, projectSummary } from '../lib/discoverability';
import { useMeta } from '../lib/meta';
import { Link } from '../lib/router';
import { floodOrigin } from '../motion/flood';
import { Kinetic, Reveal as Rise, useEntryDirection, useReveal } from '../motion/kinetic';

export default function CaseStudy({ project: f }: { project: Flagship }) {
  const idx = FLAGSHIPS.findIndex((p) => p.slug === f.slug);
  const next = FLAGSHIPS[(idx + 1) % FLAGSHIPS.length];
  const demo = DEMOS[f.slug];
  const sim = SIMS[f.slug];
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, [f.slug]);
  useEntryDirection(ref);
  useMeta(f.name + ': ' + f.tagline + ' | Arun Prasath P', f.name + ': ' + f.problem, '/work/' + f.slug);

  return (
    <main ref={ref} id="main" tabIndex={-1} className={'case case--' + f.slug}>
      <ProjectIntro slug={f.slug} />
      <header className="case-hero">
        <nav className="case-crumbs" aria-label="Breadcrumb">
          <Link to="/#work" className="u-link">
            Selected work
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{f.name}</span>
        </nav>
        <h1 className="case-title" data-flip-title-target="">
          <Kinetic text={f.name} variant="chars" />
        </h1>
        <p className="case-tagline">
          {f.tagline} <span aria-hidden="true">·</span> {INK_LABEL[f.ink]} <span aria-hidden="true">·</span> {f.year}
        </p>
        <div className="case-lede">
          <p>{projectSummary(f)}</p>
          <p>{f.problem}</p>
          <p className="case-links">
            <ButtonLink to={f.repo} label="Source code" icon="↗" />
            {f.live && (
              <Link to={f.live} className="u-link">
                Live deployment ↗
              </Link>
            )}
          </p>
        </div>
      </header>

      <figure className="case-figure">
        <Frame slug={f.slug} alt={COVER_ALT[f.slug] ?? f.name + ' interface screenshot'} caseStudy flipTarget />
        <figcaption>
          {f.slug === 'cadastravision' ? 'Actual frontend screenshot, local build.' : 'Actual interface screenshot, public deployment.'} Displayed UI values are not independently verified metrics.
        </figcaption>
      </figure>

      <section className="case-flow" aria-label="System overview">
        <Rise className="case-flow-step">
          <h2>Takes in</h2>
          <p>{f.intake}</p>
        </Rise>
        <Rise className="case-flow-step" delay={0.08}>
          <h2>Works through</h2>
          <p>{f.built[0]}</p>
        </Rise>
        <Rise className="case-flow-step" delay={0.16}>
          <h2>Decides</h2>
          <p>{f.decides}</p>
        </Rise>
        <p className="case-stack">{f.stack.join(' · ')}</p>
      </section>

      {sim && (
        <section className="case-section case-sim" aria-labelledby="sim-h">
          <Kinetic as="h2" id="sim-h" className="case-h" variant="mark" text={sim.title} />
          <p className="case-note">{sim.note}</p>
          <sim.C />
        </section>
      )}

      <section className="case-section" aria-labelledby="built-h">
        <Kinetic as="h2" id="built-h" className="case-h" variant="mark" text={'What I built'} />
        <ol className="case-built">
          {f.built.map((s) => (
            <Rise as="li" key={s}>
              {s}
            </Rise>
          ))}
        </ol>
      </section>

      {demo && (
        <section className="case-section case-demo" aria-labelledby="demo-h">
          <Kinetic as="h2" id="demo-h" className="case-h" variant="mark" text={demo.title} />
          <p className="case-note">{demo.note}</p>
          <div className="case-demo-body">
            <demo.C />
          </div>
        </section>
      )}
      {f.slug === 'atlox-ai' && (
        <section className="case-section case-demo" aria-labelledby="dedup-h">
          <Kinetic as="h2" id="dedup-h" className="case-h" variant="mark" text={'Try the deduplication decision'} />
          <TraceExperiment />
        </section>
      )}

      <section className="case-section" aria-labelledby="dec-h">
        <Kinetic as="h2" id="dec-h" className="case-h" variant="mark" text={'Decisions worth defending'} />
        <div className="case-decisions">
          {f.decisions.map((d) => (
            <Rise as="article" key={d.title}>
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </Rise>
          ))}
        </div>
      </section>

      <section className="case-section" aria-labelledby="facts-h">
        <Kinetic as="h2" id="facts-h" className="case-h" variant="mark" text={'From the repository'} />
        <p className="case-note">Documented metrics. Select a value to inspect its source.</p>
        <dl className="case-facts">
          {f.facts.map((fact) => (
            <div key={fact.k}>
              <dt>{fact.k}</dt>
              <dd>
                <ClaimChip id={claimForFact(f.slug, fact.k)} fallback={fact.v} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="case-note">{projectEvidenceSummary(f.slug)}</p>
        <p className="case-note">These figures describe documented configurations and historical test results, not current production performance.</p>
        <details className="evidence-sources">
          <summary>View evidence sources</summary>
          <ul>
            {CLAIMS.filter((c) => c.project === f.slug).map((c) => (
              <li key={c.id}>
                <a href={claimSource(c)} target="_blank" rel="noopener noreferrer">
                  {c.claim}: {c.value} ↗
                </a>
                <span className="provenance">
                  {claimStatus(c)} · source checked {c.last_verified}
                </span>
              </li>
            ))}
          </ul>
        </details>
      </section>

      <nav className="case-next" aria-label="Next project">
        <Link to={'/work/' + next.slug} className="flood" onPointerEnter={floodOrigin}>
          <span className="case-next-k">Next project</span>
          <span className="case-next-name">{next.name}</span>
          <span className="case-next-line">{next.tagline}</span>
          <span className="case-next-go" aria-hidden="true">
            ↗
          </span>
        </Link>
      </nav>
    </main>
  );
}
