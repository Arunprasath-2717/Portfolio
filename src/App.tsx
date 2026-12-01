import {QuickAccess} from './components/QuickAccess';
import CardMotion from './components/CardMotion';
import {useEffect} from 'react';
import {initSmoothScroll,destroySmoothScroll} from './lib/smooth';
import CinematicIntro from './components/CinematicIntro';
import { RouterProvider, useRouter, Link } from './lib/router';
import { FLAGSHIPS } from './content';
import { Nav, Footer } from './components/Chrome';
import HomePreview from './pages/HomePreview';
import CaseStudy from './pages/CaseStudy';
import NotFound from './pages/NotFound';

export type AppProps = { initialPath?: string; buildYear: number };

function Routes() {
  const { path } = useRouter();
  if (path === '/') return <HomePreview />;
  const match = path.match(/^\/work\/([a-z0-9-]+)$/);
  const project = match && FLAGSHIPS.find((item) => item.slug === match[1]);
  if (project) return <CaseStudy key={project.slug} project={project} />;
  return <NotFound />;
}

function AppFrame({ buildYear }: { buildYear: number }) {
  const {path}=useRouter();
  const project=FLAGSHIPS.find(p=>path==='/work/'+p.slug);
  useEffect(()=>{const reduce=matchMedia('(prefers-reduced-motion:reduce)');const sync=()=>{if(reduce.matches||path!=='/'||matchMedia('(pointer: coarse)').matches)destroySmoothScroll();else initSmoothScroll();};sync();reduce.addEventListener('change',sync);return()=>{reduce.removeEventListener('change',sync);destroySmoothScroll();};},[path]);
  if(project)return <div className="evidence-preview-shell standalone-project">
    <a className="skip" href="#main">Skip to content</a>
    <header className="standalone-nav"><Link to="/#flagships" className="standalone-back">← Portfolio</Link><span>{project.name}</span><a href={project.repo} target="_blank" rel="noopener noreferrer">Source code ↗</a></header>
    <CaseStudy key={project.slug} project={project}/>
    <footer className="standalone-footer"><Link to="/#flagships">← All selected projects</Link><span>© {buildYear} Arun Prasath P</span><Link to="/#contact">Contact ↗</Link></footer>
    <CardMotion/>
  </div>;
  return (
    <div className="evidence-preview-shell">
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <Routes />
      <Footer year={buildYear} />
      <CardMotion/>
      <CinematicIntro />
    </div>
  );
}

export default function App({ initialPath = '/', buildYear }: AppProps) {
  return (
    <RouterProvider initialPath={initialPath}>
      <AppFrame buildYear={buildYear} /><QuickAccess/>
    </RouterProvider>
  );
}
