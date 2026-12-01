import {NOTES} from './pages/Notes';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { FLAGSHIPS, OG_IMAGE_URL, PROFILE, SITE_ORIGIN } from './content';

export type PageMetadata = {
  path: string;
  title: string;
  description: string;
  canonical: string;
};

export const PUBLIC_ROUTES = ['/', '/ops', '/notes', ...NOTES.map(n=>'/notes/'+n.slug), ...FLAGSHIPS.map((project) => `/work/${project.slug}`)];

export function getPageMetadata(path: string): PageMetadata | null {
  if (path === '/') {
    return {
      path,
      title: 'Arun Prasath P | Backend Engineering, MLOps & Applied AI',
      description: 'Portfolio of Arun Prasath P, a CSE student building Python backends and applied AI systems, with a growing focus on MLOps, DevOps and reliable deployment.',
      canonical: `${SITE_ORIGIN}/`,
    };
  }

  if(path==='/notes'||NOTES.some(n=>'/notes/'+n.slug===path))return {path,title:(NOTES.find(n=>'/notes/'+n.slug===path)?.title||'Engineering notes')+' | '+PROFILE.name,description:'Unfinished engineering post outlines.',canonical:SITE_ORIGIN+path};
  if(path==='/ops')return {path,title:'Engineering operations | '+PROFILE.name,description:'Cached engineering health and documented project evidence.',canonical:SITE_ORIGIN+path};
  const match = path.match(/^\/work\/([a-z0-9-]+)$/);
  const project = match && FLAGSHIPS.find((item) => item.slug === match[1]);
  if (!project) return null;

  return {
    path,
    title: `${project.name}: ${project.tagline} | ${PROFILE.name}`,
    description: `${project.name}: ${project.problem}`,
    canonical: `${SITE_ORIGIN}${path}`,
  };
}

export function getNotFoundMetadata() {
  return {
    title: `Not on the board | ${PROFILE.name}`,
    description: 'This page does not exist.',
  };
}

export function renderRoute(path: string, buildYear: number) {
  return renderToString(createElement(App, { initialPath: path, buildYear }));
}

export function renderNotFound(buildYear: number) {
  return renderRoute('/__portfolio-not-found__', buildYear);
}

export { OG_IMAGE_URL, PROFILE, SITE_ORIGIN };
