import { useState } from 'react';
import { Button } from '../components/Button';
import { JOURNAL, PROFILE } from '../content';
import { Link } from '../lib/router';
import { Kinetic, Reveal } from '../motion/kinetic';

export default function Contact() {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle');
  const copy = async () => {
    setState('busy');
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setState('done');
    } catch {
      setState('failed');
    }
    window.setTimeout(() => setState('idle'), 2400);
  };
  const label = state === 'done' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy address';
  return (
    <section id="contact" className="contact" aria-labelledby="contact-heading">
      <Kinetic as="h2" id="contact-heading" className="contact-heading" variant="set" text={JOURNAL.contactHeading} />
      <Reveal as="p" className="contact-intro" delay={0.2}>
        {JOURNAL.contactIntro}
      </Reveal>
      <Reveal className="contact-email" delay={0.3}>
        <a href={`mailto:${PROFILE.email}`} className="contact-mail">
          {PROFILE.email}
        </a>
        <Button label={label} onClick={copy} loading={state === 'busy'} done={state === 'done'} />
        <span className="visually-hidden" aria-live="polite">
          {state === 'done' ? 'Email address copied' : state === 'failed' ? 'Could not copy; the address is shown on the page' : ''}
        </span>
      </Reveal>
      <Reveal as="ul" className="contact-links" delay={0.4}>
        <li>
          <Link to={PROFILE.github} className="u-link">
            GitHub ↗
          </Link>
        </li>
        <li>
          <Link to={PROFILE.linkedin} className="u-link">
            LinkedIn ↗
          </Link>
        </li>
        <li>
          <Link to={PROFILE.leetcode} className="u-link">
            LeetCode ↗
          </Link>
        </li>
        <li>
          <a href={PROFILE.resume} className="u-link" download>
            Résumé (PDF) ↓
          </a>
        </li>
      </Reveal>
    </section>
  );
}
