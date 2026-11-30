# Arun Prasath P — Portfolio

Personal engineering portfolio focused on backend engineering, MLOps, DevOps and applied AI.

**Live preview:** [Explore the portfolio](https://cheaper-mixing-everything-significance.trycloudflare.com/) (temporary Cloudflare tunnel; available while the preview host is running).

## Featured projects

| Project | Focus | Case study |
| --- | --- | --- |
| Atlox AI | Real-time global news intelligence | [Explore](https://cheaper-mixing-everything-significance.trycloudflare.com/work/atlox-ai.html) |
| VerifAI | Evidence-backed LLM claim verification | [Explore](https://cheaper-mixing-everything-significance.trycloudflare.com/work/verifai.html) |
| CadastraVision | Geospatial land records and auditable edits | [Explore](https://cheaper-mixing-everything-significance.trycloudflare.com/work/cadastravision.html) |

The homepage features original SVG project illustrations. Detailed architecture, engineering decisions and illustrative interactive demos are available on separate HTML case-study pages.

## Technology

React 19, TypeScript, Vite, WebGL/GLSL, GSAP and Lenis. The interface uses an animated metallic hero, responsive layouts, cinematic project transitions and reduced-motion support. The production build prerenders HTML with page metadata and canonical URLs.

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
- `public/project-covers/` — original project artwork.
- `scripts/prerender.mjs` — static HTML generation and SEO metadata.

## Deployment

Deploy the `dist/` output to a static host supporting clean URLs, or import the repository into Vercel using the Vite preset and `npm run build`. The intended canonical domain is `https://www.arunprasath.me`; verify the production deployment before replacing the temporary preview URL. Update `SITE_ORIGIN`, `public/sitemap.xml` and `public/robots.txt` together if the permanent domain changes.

## Connect

[GitHub](https://github.com/Arunprasath-2717) · [LinkedIn](https://www.linkedin.com/in/arun-prasath-p-6ar01333/)
