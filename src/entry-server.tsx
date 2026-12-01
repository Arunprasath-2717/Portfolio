import {pageInfo,pageGraph,llmsDirectory} from './lib/discoverability';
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

export const PUBLIC_ROUTES = ['/', ...FLAGSHIPS.map((project) => `/work/${project.slug}`)];

export const getPageMetadata=pageInfo;
export {pageGraph,llmsDirectory};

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
