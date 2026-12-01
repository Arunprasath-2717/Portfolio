import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const projectRoot = process.cwd();
const distRoot = resolve(projectRoot, 'dist');
const ssrRoot = resolve(projectRoot, '.ssr-temp');
const buildYear = new Date().getFullYear();
const htmlEscape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function upsertMeta(html, attribute, key, value) {
  const attr = escapeRegExp(attribute);
  const escapedKey = escapeRegExp(key);
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attr}=["']${escapedKey}["'])[^>]*>`, 'i');
  const tag = `<meta ${attribute}="${htmlEscape(key)}" content="${htmlEscape(value)}" />`;
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function removeMeta(html, attribute, key) {
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${escapeRegExp(attribute)}=["']${escapeRegExp(key)}["'])[^>]*>\\s*`, 'i');
  return html.replace(pattern, '');
}

function upsertCanonical(html, href) {
  const pattern = /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i;
  if (!href) return html.replace(pattern, '');
  const tag = `<link rel="canonical" href="${htmlEscape(href)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

function buildDocument(template, body, metadata, imageUrl, siteOrigin, isNotFound = false, graph = null) {
  let html = template;
  if(graph)html=html.replace('</head>', '<script id="portfolio-structured-data" type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\u003c')+'</script>\n</head>');
  imageUrl=metadata.image??imageUrl;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${htmlEscape(metadata.title)}</title>`);
  html = upsertMeta(html, 'name', 'description', metadata.description);
  html = upsertMeta(html, 'property', 'og:type', 'website');
  html = upsertMeta(html, 'property', 'og:site_name', 'Arun Prasath P');
  html = upsertMeta(html, 'property', 'og:title', metadata.title);
  html = upsertMeta(html, 'property', 'og:description', metadata.description);
  html = upsertMeta(html, 'property', 'og:image', imageUrl);
  html = upsertMeta(html, 'property', 'og:image:width', '1200');
  html = upsertMeta(html, 'property', 'og:image:height', '630');
  html = upsertMeta(html, 'property', 'og:image:alt', metadata.alt??'Arun Prasath P — Engineering portfolio');
  html = upsertMeta(html, 'name', 'twitter:card', 'summary_large_image');
  html = upsertMeta(html, 'name', 'twitter:title', metadata.title);
  html = upsertMeta(html, 'name', 'twitter:description', metadata.description);
  html = upsertMeta(html, 'name', 'twitter:image', imageUrl);
  html = upsertMeta(html, 'name', 'twitter:image:alt', metadata.alt??'Arun Prasath P — Engineering portfolio');

  if (metadata.canonical) {
    html = upsertCanonical(html, metadata.canonical);
    html = upsertMeta(html, 'property', 'og:url', metadata.canonical);
    html = upsertMeta(html, 'name', 'robots', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
  } else {
    html = upsertCanonical(html, null);
    html = removeMeta(html, 'property', 'og:url');
    html = upsertMeta(html, 'name', 'robots', 'noindex,follow');
  }

  const root = `<div id="root" data-prerendered="true" data-build-year="${buildYear}">${body}</div>`;
  if (!/<div id="root"[^>]*>[\s\S]*?<\/div>/i.test(html)) throw new Error('Vite HTML template is missing #root.');
  html = html.replace(/<div id="root"[^>]*>[\s\S]*?<\/div>/i, root);
  return html;
}

try {
  const ssr = await import(pathToFileURL(resolve(ssrRoot, 'entry-server.js')).href);
  const template = await readFile(resolve(distRoot, 'index.html'), 'utf8');
  const routes = ssr.PUBLIC_ROUTES;
  if (!Array.isArray(routes) || routes.length !== 4) throw new Error(`Expected four prerender routes, got ${routes?.length ?? 'none'}.`);

  for (const route of routes) {
    const metadata = ssr.getPageMetadata(route);
    if (!metadata) throw new Error(`Missing metadata for route ${route}.`);
    const body = ssr.renderRoute(route, buildYear);
    const routeTemplate = route === '/' ? template : template.replace(/<link rel="preload" as="image" href="\/(?:portrait-|sakura-petal)[^>]+>\s*/g, '');
    const html = buildDocument(routeTemplate, body, metadata, ssr.OG_IMAGE_URL, ssr.SITE_ORIGIN, false, ssr.pageGraph(route));
    const output = route === '/' ? resolve(distRoot, 'index.html') : resolve(distRoot, `${route.slice(1)}.html`);
    await mkdir(resolve(output, '..'), { recursive: true });
    await writeFile(output, html);
    console.log(`Prerendered ${route} -> ${output}`);
  }

  await writeFile(resolve(distRoot,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(route=>'  <url><loc>'+htmlEscape(ssr.getPageMetadata(route).canonical)+'</loc></url>').join('\n')+'\n</urlset>\n');
  await writeFile(resolve(distRoot,'llms.txt'),ssr.llmsDirectory());
  const notFound = ssr.getNotFoundMetadata();
  const errorHtml = buildDocument(
    template,
    ssr.renderNotFound(buildYear),
    { ...notFound, canonical: null },
    ssr.OG_IMAGE_URL,
    ssr.SITE_ORIGIN,
    true,
  );
  await writeFile(resolve(distRoot, '404.html'), errorHtml);
  console.log('Prerendered site-voice 404 -> dist/404.html');
} finally {
  await rm(ssrRoot, { recursive: true, force: true });
}
