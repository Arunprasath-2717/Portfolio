import { useRef } from 'react';
import { HOME_DESCRIPTION, HOME_TITLE } from '../lib/discoverability';
import { useMeta } from '../lib/meta';
import { useEntryDirection, useReveal } from '../motion/kinetic';
import About from '../sections/About';
import Archive from '../sections/Archive';
import Activity from '../sections/Activity';
import Stack from '../sections/Stack';
import Contact from '../sections/Contact';
import Experience from '../sections/Experience';
import Hero from '../sections/Hero';
import Work from '../sections/Work';

export default function Home() {
  useMeta(HOME_TITLE, HOME_DESCRIPTION, '/');
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  useEntryDirection(ref);
  return (
    <main ref={ref} id="main" tabIndex={-1} className="home">
      <Hero />
      <About />
      <Work />
      <Archive />
      <Stack />
      <Experience />
      <Activity />
      <Contact />
    </main>
  );
}
