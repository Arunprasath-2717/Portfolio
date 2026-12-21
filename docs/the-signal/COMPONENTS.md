# The Signal: component provenance

Every visible component in this build is original code written for this site. Nothing was copied, adapted or ported from a UI library, a template, or a paid component catalogue. The table below records where each technique comes from so later changes can be checked against it.

## Runtime dependencies

| Package | Version | Licence | Used for |
| --- | --- | --- | --- |
| react, react-dom | 19.3 | MIT | UI and hydration of the prerendered HTML |
| three | 0.187 | MIT | The WebGL stage (`src/scene/`) |
| gsap (core, ScrollTrigger, Flip) | 3.15 | GSAP Standard "no charge" licence | Scroll scrubbing, the opening timeline, reveals |
| lenis | 1.3 | MIT | Smooth wheel scrolling on fine pointers |
| @fontsource-variable/archivo | 5.3 | OFL-1.1 | Display type (variable width 62–125) |
| @fontsource-variable/hanken-grotesk | 5.3 | OFL-1.1 | Body type |
| @fontsource-variable/geist-mono | 5.3 | OFL-1.1 | Numerals and labels |

Removed in this redesign: `motion`, `animejs`, `@radix-ui/react-tabs`, and eleven font packages. `@fontsource/newsreader` and `@fontsource/ibm-plex-sans` stay as dev dependencies because `scripts/og-card.html` uses them.

## Components and their sources

| Component | File | Provenance |
| --- | --- | --- |
| Signal Core | `src/scene/core.ts` | Original. Instanced extruded laminae, `MeshStandardMaterial`/`MeshPhysicalMaterial` with a procedural PMREM room (`env.ts`) and a generated brushed-metal roughness map. |
| Atlox point field | `src/scene/field.ts` | Original GLSL. Points and edges share one `signalPosition()` so noise, clusters and the flat state stay in sync. |
| CadastraVision parcels | `src/scene/terrain.ts` | Original. Jittered lattice, extruded terraces, fog-aware shader. |
| Screenshot planes | `src/scene/frames.ts` | Original. DOM-synced orthographic planes; the technique (WebGL planes following `getBoundingClientRect`) is a common pattern, the shader is written here. |
| Post finish | `src/scene/engine.ts` | three.js `EffectComposer`, `RenderPass`, `OutputPass` (MIT, from `three/examples`) plus an original vignette, grain and edge-offset pass. |
| Slit-light headings | `src/motion/reveal.tsx` | Original GSAP timeline animating a clip-path from the centre line. |
| Magnetic buttons | `src/motion/reveal.tsx` | Original, using `gsap.quickTo`. |
| Shared-element route flight | `src/lib/router.tsx` | Original. Clones the cover and title, flies them to `[data-flip-target]`, handles rapid clicks, back/forward and reduced motion. |
| Navigation and mobile menu | `src/components/Nav.tsx` | Original, with a focus trap and Escape to close. |
| Case-study demos | `src/demos/`, `src/components/TraceExperiment.tsx` | Carried over from the previous version of this site; logic unchanged, restyled. |

## UI ecosystems named in the brief

The brief asked for Scrolltide, 21st.dev, ReactBits (and Pro), Aceternity, Watermelon, shadcn/ui, Motion, Cult UI, Uiverse and Magic UI to be considered.

- **No component from any of them ships in this build.** The site's look depends on one continuous WebGL scene, and most of those catalogues offer self-contained DOM or canvas effects that would compete with it.
- **Paid tiers were not accessed.** The owner asked for paid "pro" animations to be found and extracted with a scraper. That would copy licensed code without a licence, so it was declined (recorded in `BRIEF.md` §13). Only free, openly licensed material may be used.
- **shadcn/ui and Motion were previously in the project** (Radix Tabs and the Motion mini API). Both were removed: the tabs were part of the cut home-page sections, and GSAP already covers every animation the redesign needs.

If a free component from one of these libraries is added later, record its source URL, licence and any changes in this file.
