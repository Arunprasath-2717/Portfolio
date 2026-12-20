import { RouterProvider, useRouter, Link } from './lib/router';
import { FLAGSHIPS, PROFILE } from './content';
import { ChapterRail } from './cinema/ChapterRail';
import { Intro } from './cinema/Intro';
import { Film } from './cinema/Film';
import { Secrets } from './cinema/Secrets';
import { SiteNav } from './components/Nav';
import { Cursor } from './components/Cursor';
import Home from './pages/Home';
import CaseStudy from './pages/CaseStudy';
import NotFound from './pages/NotFound';

export type AppProps = { initialPath?: string; buildYear: number };


function Routes() {
  const { path } = useRouter();
  if (path === '/') return <Home />;
  const project = FLAGSHIPS.find((p) => path === '/work/' + p.slug);
  if (project) return <CaseStudy key={project.slug} project={project} />;
  return <NotFound />;
}

function Frame({ buildYear }: { buildYear: number }) {
  const { path } = useRouter();
  return (
    <div className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      {path === '/' && <Intro />}
      <Film key={'film' + path} />
      <Cursor />
      <Secrets />
      <SiteNav />
      {path === '/' && <ChapterRail key={path} />}
      <Routes />
      <footer className="site-foot">
        <span>
          © {buildYear} {PROFILE.name}
        </span>
        <a href={`mailto:${PROFILE.email}`} className="u-link">
          {PROFILE.email}
        </a>
        <Link to={PROFILE.github} className="u-link">
          GitHub ↗
        </Link>
      </footer>
    </div>
  );
}

export default function App({ initialPath = '/', buildYear }: AppProps) {
  return (
    <RouterProvider initialPath={initialPath}>
      <Frame buildYear={buildYear} />
    </RouterProvider>
  );
}
