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
