import CommandPalette from './components/CommandPalette';
import Notes from './pages/Notes';
import {RecruiterBar} from './components/Recruiter';
import {RoleProvider} from './lib/role';
import Ops from './pages/Ops';
import AskPortfolio from './components/AskPortfolio';
import CardMotion from './components/CardMotion';
import {useEffect} from 'react';
import {initSmoothScroll,destroySmoothScroll} from './lib/smooth';
import CinematicIntro from './components/CinematicIntro';
import { RouterProvider, useRouter } from './lib/router';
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
  if(path==='/notes'||path.startsWith('/notes/'))return <div className="evidence-preview-shell standalone-project"><header className="standalone-nav"><a href="/">← Portfolio</a><span>Notes</span><a href="/ops">Ops ↗</a></header><Notes slug={path.split('/')[2]}/><footer className="standalone-footer"><a href="/">Portfolio ↗</a><a href="/#contact">Contact ↗</a></footer></div>;
  if(path==='/ops')return <div className="evidence-preview-shell standalone-project"><header className="standalone-nav"><a href="/">← Portfolio</a><span>Operations</span><a href="/notes">Notes ↗</a></header><Ops/><footer className="standalone-footer"><a href="/">Portfolio ↗</a><a href="/#contact">Contact ↗</a></footer></div>;
  if(project)return <div className="evidence-preview-shell standalone-project">
    <a className="skip" href="#main">Skip to content</a>
    <header className="standalone-nav"><a href="/#flagships" className="standalone-back">← Portfolio</a><span>{project.name}</span><a href={project.repo} target="_blank" rel="noopener noreferrer">Source code ↗</a></header>
    <CaseStudy key={project.slug} project={project}/>
    <footer className="standalone-footer"><a href="/#flagships">← All selected projects</a><span>© {buildYear} Arun Prasath P</span><a href="/#contact">Contact ↗</a></footer>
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
      <RoleProvider><AppFrame buildYear={buildYear} /><AskPortfolio/><RecruiterBar/><CommandPalette/></RoleProvider>
    </RouterProvider>
  );
}
