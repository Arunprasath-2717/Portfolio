import {pageInfo,pageGraph} from './discoverability';
import { useEffect } from 'react';
import { OG_IMAGE_URL, SITE_ORIGIN } from '../content';

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

function removeMeta(attr: 'name' | 'property', key: string) {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

export function useMeta(title: string, description: string, path: string | null) {
  useEffect(() => {
    const info=path?pageInfo(path):null;
    if(info){title=info.title;description=info.description;}
    const graph=path?pageGraph(path):null;
    document.getElementById('portfolio-structured-data')?.remove();
    if(graph){const script=document.createElement('script');script.id='portfolio-structured-data';script.type='application/ld+json';script.textContent=JSON.stringify(graph);document.head.appendChild(script);}
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', 'Arun Prasath P');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', info?.image??OG_IMAGE_URL);
    setMeta('property', 'og:image:width', '1200');
    setMeta('property', 'og:image:height', '630');
    setMeta('property', 'og:image:alt', info?.alt??'Arun Prasath P — Engineering portfolio');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', info?.image??OG_IMAGE_URL);
    setMeta('name', 'twitter:image:alt', info?.alt??'Arun Prasath P — Engineering portfolio');

    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (path) {
      setMeta('property', 'og:url', `${SITE_ORIGIN}${path}`);
      setMeta('name', 'robots', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
      if (canonical) canonical.href = `${SITE_ORIGIN}${path}`;
      else {
        const link = document.createElement('link');
        link.rel = 'canonical';
        link.href = `${SITE_ORIGIN}${path}`;
        document.head.appendChild(link);
      }
    } else {
      removeMeta('property', 'og:url');
      removeMeta('name', 'robots');
      setMeta('name', 'robots', 'noindex,follow');
      canonical?.remove();
    }
  }, [title, description, path]);
}
