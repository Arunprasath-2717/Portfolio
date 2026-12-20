# Arun Prasath P — Portfolio

Personal engineering portfolio focused on AI engineering, cloud, backend engineering and DevOps.

**Official portfolio:** [arunprasath.me](https://www.arunprasath.me/) · [GitHub](https://github.com/Arunprasath-2717) · [LinkedIn](https://www.linkedin.com/in/arun-prasath-p-6ar01333/) · [LeetCode](https://leetcode.com/u/_Arun_Prasath_07_)

## Featured projects

| Project | Focus | Case study |
| --- | --- | --- |
| VerifAI | Evidence-backed LLM claim verification | [Explore](https://www.arunprasath.me/work/verifai) |
| Atlox AI | Real-time global news intelligence | [Explore](https://www.arunprasath.me/work/atlox-ai) |
| CadastraVision | Geospatial land records and auditable edits | [Explore](https://www.arunprasath.me/work/cadastravision) |

The home page features actual project interface screenshots (VerifAI and Atlox AI from live deployments, CadastraVision from a local frontend build). Detailed architecture, engineering decisions and illustrative interactive demos are available on separate HTML case-study pages.

## Technology

React 19, TypeScript, Vite and Motion (menu only). The rest of the motion is CSS plus the Web Animations API. Fonts are self-hosted: Bricolage Grotesque (variable width), Geist, Newsreader italic and Geist Mono. The production build prerenders every route to complete HTML with page metadata, canonical URLs and JSON-LD.

## Design: Evidence

Floating dock navigation and a WebGL hero background (the original liquid-metal shader restored from master). Palette: deep graphite black #08090A background, graphite #141517 panels, Electric Lime #CCFF00 for buttons and accents, with frost white #EEF3F7 text. Below the hero the page background is static; the hero's WebGL is the only WebGL on the site, and it holds still under reduced motion. Motion belongs to content and controls:

- **Kinetic type:** characters rise while Archivo's width axis tightens. Headings get a drawn citation bracket. Mono labels decode into place.
- **Buttons:** the fill enters from the pointer's side, and the label and arrow roll. The ink offset collapses on press. A bracket focus ring and busy and done states complete the set.
- **Odometer intro:** a rolling 0 to 100 counter once per session on the home page, then the hero name pulls from blur into focus. Gated in `<head>`, so no flash.
- **Project title slates:** the first visit to each project plays its name and a year odometer; later visits fly the screenshot in.
- **Chapter rail and progress line:** the current chapter rolls in the corner, and a hairline under the nav tracks reading progress.
- **Pointer preview:** hovering a project row floats its real screenshot.
- **Route flight:** opening a project flies its screenshot and title into the case study. Back and forward restore scroll position.

Every reveal starts only under `html.js`, so content is visible without JavaScript. `prefers-reduced-motion` removes the slate, staggers, decoding and flights. Component provenance: `docs/v2/COMPONENTS.md`. Review: `docs/v2/REVIEW.md`.

## Local development

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

The development server defaults to port 5173; production preview defaults to port 4173. `npm run build` type-checks, builds, prerenders `dist/index.html`, three `dist/work/<slug>.html` documents and `dist/404.html`, then runs the SEO contract (`check:seo`) and the local link and anchor check (`check:links`). No environment variables or API keys are required.

`node scripts/capture.mjs http://localhost:4173` captures desktop, mobile and reduced-motion screenshots to `docs/v2/screens/after` through a local Chromium (`CHROME=/path/to/chrome` to override). `PERF=1` records load metrics to `perf.json`.

## Structure

- `src/content.ts`: profile, project facts, experience and copy.
- `src/data/`: `projects.json` (links), `claims.json` (every metric with its source), `covers.json`.
- `src/sections/`: home chapters `Hero`, `Work`, `About`, `Experience`, `Contact`.
- `src/pages/`: `Home`, `CaseStudy`, `NotFound`.
- `src/motion/`: `config.ts` (easing, durations, spring), `kinetic.tsx` (text and block reveals, entry direction), `scroll.ts`.
- `src/cinema/`: `Intro`, `ChapterRail`, `Scramble`, `PreviewCursor`.
- `src/components/`: `Button`, `Nav`, `Mark`, `Frame`, `ProjectCover`, `ClaimChip`.
- `src/design/`: `theme.ts` (palette and brand), `tokens.css`, `home.css`, `cinema.css`, `case.css`.
- `src/lib/router.tsx`: history router with route flights, veil swaps and scroll restoration.
- `src/demos/`: illustrative browser-side demos used on case pages.
- `scripts/prerender.mjs`: static HTML generation and SEO metadata.
- `docs/v2/`: brief, provenance, review and screenshots.

## Deployment

Deploy the `dist/` output to a static host supporting clean URLs, or import the repository into Vercel using the Vite preset and `npm run build`. The canonical domain is `https://www.arunprasath.me`. Update `SITE_ORIGIN`, `public/sitemap.xml` and `public/robots.txt` together if the permanent domain changes.

## Connect

[GitHub](https://github.com/Arunprasath-2717) · [LinkedIn](https://www.linkedin.com/in/arun-prasath-p-6ar01333/)

## Evidence and résumé
Project metrics are backed by src/data/claims.json and pinned repository sources. Selecting a value opens the evidence and source-check date; historical counts are not current test runs. Project URLs are configured in src/data/projects.json. Atlox AI (formerly VOILORACLE) retains its existing working repository and demo URLs. The résumé PDF is linked in the navigation and footer. The optional recruiter-suite features are archived in Git history, not shipped. The scheduled claim-check workflow flags changed README assertions for review; it does not invent replacement results.

### Responsive project previews and directional motion
Screenshots use eager responsive WebP sources (480, 800 and 1200 pixels plus original files), inline low-resolution placeholders and priority hints. Case-study transitions request matching responsive sources. Viewport reveals alternate left, right, top and bottom, use a bounded animation budget and avoid overlapping parent/child transforms. Original screenshots remain available for large high-density screens.

### Search, AI discovery and answer extraction
The shared discoverability module provides route-specific titles, descriptions, social preview metadata, canonical links, and JSON-LD Person, WebSite, ProfilePage, BreadcrumbList and SoftwareSourceCode entities. Prerendering emits complete HTML and a sitemap from the public route registry. The client updates the same metadata on navigation. Case studies include direct summaries and a compact expandable list of crawlable pinned evidence sources, with historical-test qualifiers. Robots permits search crawling, and llms.txt is an optional human-readable directory, not an indexing requirement or ranking guarantee. No keyword stuffing, fabricated reviews, hidden FAQ content, or special AI-search markup is used. After production deployment, verify the domain in Google Search Console and Bing Webmaster Tools and submit the sitemap. Search visibility depends on indexing and ranking systems; local Lighthouse scores are not ranking predictions.

### Entity identity and answer-friendly evidence
Build-time HTML is already rendered for all four indexable routes. The shared graph identifies the current CSE student by public handles and profile URLs, uses current college affiliation rather than alumni status, and identifies project source languages. Declarative metric summaries and the generated llms.txt use the same claims registry; reported historical counts are not claimed as live results. The intro is excluded from search snippets. Canonical host remains www.arunprasath.me because the apex redirects there. Google Search Console and Bing Webmaster Tools require verified owner access and sitemap submission after deployment.

The hero background is the liquid-metal shader from this repository's earlier site (liquid metal behind diagonal bevelled glass fins), recoloured to Electric Lime and graphite, and a ring-and-dot cursor (fine pointers only, off under reduced motion) wraps links and buttons as you hover them.
