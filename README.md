# Arun Prasath P — Portfolio

Personal engineering portfolio focused on backend engineering, MLOps, DevOps and applied AI.

**Portfolio:** [arunprasath.me](https://arunprasath.me/) · [Development preview](https://cheaper-mixing-everything-significance.trycloudflare.com/) (temporary tunnel; requires the preview host to be running).

## Featured projects

| Project | Focus | Case study |
| --- | --- | --- |
| VerifAI | Evidence-backed LLM claim verification | [Explore](https://arunprasath.me/work/verifai.html) |
| Atlox AI | Real-time global news intelligence | [Explore](https://arunprasath.me/work/atlox-ai.html) |
| CadastraVision | Geospatial land records and auditable edits | [Explore](https://arunprasath.me/work/cadastravision.html) |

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

The development server defaults to port 5173; production preview defaults to port 4173. The build generates `dist/index.html`, three `dist/work/<slug>.html` documents, Ops, notes, and `dist/404.html`. No environment variables or API keys are required for the static site or retrieval-only local preview. The contact form opens the visitor's email application rather than sending mail from a backend.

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


## Evidence, assistant, and operations

- `src/data/projects.json` is the project name, repo, live URL and pinned revision registry. Atlox AI (formerly VOILORACLE). Change the repo or live URL here after a rename, then refresh generated data.
- `src/data/claims.json` records claim IDs, values, pinned source URLs, dates of source inspection, evidence status and optional machine-checkable README assertions. A source inspection is not a newly executed test. Historical counts are labelled; stale assertions require review. Profile facts use the supplied résumé.
- `src/data/studies.ts` holds case-study context, trade-offs, documented incidents and unmeasured evaluation fields. Conceptual diagrams do not claim live telemetry.
- `scripts/build-index.mjs` generates `server/index.json` and the offline FAQ from approved project/case-study summaries, résumé facts, pinned README extracts and claims. The retrieval service performs BM25 ranking. No arbitrary web content is fetched at question time. The API limits input to 400 characters, caps requests per running instance, screens obvious injection attempts, and returns only indexed source links. These controls are not a guarantee against prompt injection or distributed abuse.
- `api/ask.mjs` is a Vercel Node serverless handler. The preview server also serves this endpoint locally. Without a key the answer is extractive retrieval; if the endpoint is unreachable the widget uses its static FAQ. The app does not log question bodies or visitor IDs. Provider/hosting platform logs are outside this app's control.
- `scripts/refresh-ops.mjs` uses authenticated GitHub CLI to fetch workflows, jobs/steps and available deployment records. It pings configured public demo URLs and retains up to 90 HTTP samples. Response time is measured by the collector, not browser latency or continuous uptime. `public/data/ops.json` is a cached snapshot; unavailable values are explicit. The Ops page uses lightweight SVG and no chart dependency.
- `scripts/check-claims.mjs` compares approved README assertions against current default branches. It flags changed assertions rather than guessing new counts. Failed fetches are unknown. Machine-readable test/coverage artifacts are needed before automatic count extraction can be enabled.
- `.github/workflows/evidence.yml` schedules refreshes and opens a review PR; GitHub must permit Actions to create PRs. The workflow runs from the default branch after merge. It does not merge its own changes. `.github/workflows/ci.yml` runs installation, type checking, Node tests and build.
- `src/notes/*.md` are draft outlines, not published findings. Update the RSS feed when publishing new posts.

### Environment variables

| Variable | Required? | Purpose |
| --- | --- | --- |
| PORTFOLIO_LLM_KEY | Optional, server only | OpenAI API key for generated answers; without it, use extractive retrieval |
| PORTFOLIO_LLM_MODEL | Optional | Model identifier; default gpt-4o-mini |
| GH_TOKEN | Scheduled refresh | GitHub Actions token or authorized local GitHub CLI session |
| HOST / PORT | Optional local preview | Defaults to 0.0.0.0 / 4173 |

Set server variables in Vercel project settings, not client-side VITE variables. No secrets belong in git. For local generation: `gh auth login`, `node scripts/check-claims.mjs`, `node scripts/refresh-ops.mjs`, `npm run build`, `npm run preview`. Deploy Vite output plus the Node API through Vercel; a purely static host supports the FAQ fallback only. Set provider-side spend limits; per-instance throttling does not enforce a global quota across serverless workers.

### Owner TODO checklist

- [ ] Confirm exact dates, individual contributions, time and compute budget for each flagship.
- [ ] VerifAI: labelled holdout, precision/recall/F1, abstention rate, workload, p95 latency and dates; publish reproducible evaluation artifacts.
- [ ] Atlox AI: actual failure/reproduction/fix commit/retest, labelled article pairs and clustering quality; record model versions, quality metric, evaluation date and data freshness/drift.
- [ ] CadastraVision: actual failure/fix/retest, original backend/security/E2E run dates and links, geometry ground truth, accuracy and public demo/health endpoint.
- [ ] Supply dated coverage artifacts and stable test summaries for all projects; link real workflow runs where available.
- [ ] Confirm résumé-reported hackathon and Code Rush results with public evidence; obtain exact event links and results where available.
- [ ] Write the BM25 versus embeddings, SHA-256 audit chain and SAR/AIS notes with real evidence. No measured claim that BM25 won is asserted.
- [ ] Confirm whether to rename the Atlox AI GitHub repo to atlox-ai; existing URLs remain working. Rename the Vercel project or add atlox.arunprasath.me, then update the live URL in projects.json.
- [ ] Configure a server-side LLM key and test a real generation, or retain the free retrieval-only mode. Enable scheduled refresh PR permissions and review the initial Actions run.

### Dependencies and privacy

No new production or development npm dependencies were added. Native React, browser dialogs, WebGL, SVG, Node fetch, Node test runner and GitHub CLI are reused. Lighthouse was installed separately under /tmp for local auditing only. No analytics or tracking cookies were added.

### Local performance audit (1 December 2026)

Lighthouse 12.8.2 mobile preset, headless Chrome, same Alienware preview URL: baseline performance 78, accessibility 100, best practices 100, SEO 100; first feature-complete run 83 / 100 / 100 / 100. LCP 4.3 s in both, TBT 50 → 30 ms, CLS 0 in both. These are single local runs, not field Core Web Vitals or guarantees.
