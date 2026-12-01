# Arun Prasath P — Portfolio

Personal engineering portfolio focused on backend engineering, MLOps, DevOps and applied AI.

**Official portfolio:** [arunprasath.me](https://www.arunprasath.me/) · [GitHub](https://github.com/Arunprasath-2717) · [LinkedIn](https://www.linkedin.com/in/arun-prasath-p-6ar01333/) · [LeetCode](https://leetcode.com/u/_Arun_Prasath_07_)

## Featured projects

| Project | Focus | Case study |
| --- | --- | --- |
| VerifAI | Evidence-backed LLM claim verification | [Explore](https://www.arunprasath.me/work/verifai) |
| Atlox AI | Real-time global news intelligence | [Explore](https://www.arunprasath.me/work/atlox-ai) |
| CadastraVision | Geospatial land records and auditable edits | [Explore](https://www.arunprasath.me/work/cadastravision) |

The homepage features actual project interface screenshots (VerifAI and Atlox AI from live deployments, CadastraVision from a local frontend build). Detailed architecture, engineering decisions and illustrative interactive demos are available on separate HTML case-study pages.

## Technology

React 19, TypeScript, Vite, WebGL/GLSL, Canvas 2D, GSAP and Lenis. The interface uses a dark-cherry metallic hero, warm amber accents, a mandatory cinematic loader, layered real-time red leaf animation, locally hosted fonts, responsive layouts and reduced-motion support. The production build prerenders HTML with page metadata and canonical URLs.

## Local development

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

The development server defaults to port 5173; production preview defaults to port 4173. The build generates `dist/index.html`, three `dist/work/<slug>.html` documents and `dist/404.html`. No environment variables or API keys are required. The contact form opens the visitor's email application rather than sending mail from a backend.

## Structure

- `src/content.ts` — profile, project facts, skills and experience.
- `src/pages/` — homepage, project gallery and standalone case-study layouts.
- `src/components/` — WebGL hero, navigation, typography and motion.
- `src/demos/` — illustrative, browser-side project demonstrations.
- `public/project-covers/` — optimized screenshots of actual project interfaces.
- `src/lib/petalStorm.ts` — real-time, two-layer leaf rendering.
- `src/mobile-fit.css` — responsive layout, safe-area handling and touch-friendly controls.
- `scripts/prerender.mjs` — static HTML generation and SEO metadata.

## Deployment

Deploy the `dist/` output to a static host supporting clean URLs, or import the repository into Vercel using the Vite preset and `npm run build`. The intended canonical domain is `https://www.arunprasath.me`; verify the production deployment before replacing the temporary preview URL. Update `SITE_ORIGIN`, `public/sitemap.xml` and `public/robots.txt` together if the permanent domain changes.

## Connect

[GitHub](https://github.com/Arunprasath-2717) · [LinkedIn](https://www.linkedin.com/in/arun-prasath-p-6ar01333/)

## Animation and accessibility

The opening preloads the original dark-cherry leaf textures and renders the storm before introducing the name. Project transitions reuse the same renderer. The About portrait is a transparent half-body crop of the original photograph, with a WebGL point-cloud interaction that is initialized ahead of hover. Both effects retain reduced-motion fallbacks.

## Evidence and résumé
Project metrics are backed by src/data/claims.json and pinned repository sources. Selecting a value opens the evidence and source-check date; historical counts are not current test runs. Project URLs are configured in src/data/projects.json. Atlox AI (formerly VOILORACLE) retains its existing working repository and demo URLs. The résumé PDF is linked in the navigation and footer. A compact scroll-triggered utility bar provides résumé, GitHub and email access. The optional recruiter-suite features are archived in Git history, not shipped. The scheduled claim-check workflow flags changed README assertions for review; it does not invent replacement results.

### Motion and component polish
Native scrolling remains enabled. The existing Motion package's mini animation API coordinates one-time viewport reveals, the simultaneous title/petal introduction, and case-study entrance/exit animations. The workflow explorer uses the shadcn/ui Radix Tabs composition adapted to the existing CSS theme (no Tailwind migration). Short-lived, low-resolution WebGL lighting complements the existing canvas petals and is released after each transition. Reduced-motion preferences disable these effects. The certificate grid has no background-filled empty cells and balances four- or five-item collections. No new npm dependencies are required.

### Immersive scroll motion
The shared viewport observer now animates headings word by word and reveals visible project covers, content, skills, credentials and milestones in bounded batches using Motion's mini API. CSS view timelines draw the chapter rules and career timeline and provide desktop hero depth without an extra scroll-time JavaScript loop. Native scrolling remains in place; mobile motion uses shorter travel distances and durations, and reduced motion disables the reveals. All content remains visible when animation is unavailable. No new dependencies.

### Responsive project previews and directional motion
Screenshots use eager responsive WebP sources (480, 800 and 1200 pixels plus original files), inline low-resolution placeholders and priority hints. Case-study transitions request matching responsive sources. Viewport reveals alternate left, right, top and bottom, use a bounded animation budget and avoid overlapping parent/child transforms. Original screenshots remain available for large high-density screens.

### Search, AI discovery and answer extraction
The shared discoverability module provides route-specific titles, descriptions, social preview metadata, canonical links, and JSON-LD Person, WebSite, ProfilePage, BreadcrumbList and SoftwareSourceCode entities. Prerendering emits complete HTML and a sitemap from the public route registry. The client updates the same metadata on navigation. Case studies include direct summaries and a compact expandable list of crawlable pinned evidence sources, with historical-test qualifiers. Robots permits search crawling, and llms.txt is an optional human-readable directory, not an indexing requirement or ranking guarantee. No keyword stuffing, fabricated reviews, hidden FAQ content, or special AI-search markup is used. After production deployment, verify the domain in Google Search Console and Bing Webmaster Tools and submit the sitemap. Search visibility depends on indexing and ranking systems; local Lighthouse scores are not ranking predictions.

### Entity identity and answer-friendly evidence
Build-time HTML is already rendered for all four indexable routes. The shared graph identifies the current CSE student by public handles and profile URLs, uses current college affiliation rather than alumni status, and identifies project source languages. Declarative metric summaries and the generated llms.txt use the same claims registry; reported historical counts are not claimed as live results. The intro is excluded from search snippets. Canonical host remains www.arunprasath.me because the apex redirects there. Google Search Console and Bing Webmaster Tools require verified owner access and sitemap submission after deployment.

### Filled liquid navbar
The capsule uses a resize-only Snell-inspired displacement map, central convergence and a reversing edge meniscus, applied to the live compositor backdrop in Chromium. Existing WebGL lighting supplies neutral volume reflections and cursor response. Other engines retain a transparent, lightly filtered fallback; arbitrary DOM refraction is not available through WebGL alone. The refraction map is not regenerated on scroll. No dependencies added.
