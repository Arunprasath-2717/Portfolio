# THE SIGNAL — Design Brief and Storyboard

*From Noise to Meaning.* Draft for approval, written before any UI code. Branch: `redesign/the-signal`.

---

## 0. What the audit found

| Area | Today | What happens |
| --- | --- | --- |
| Stack | React 19, TS, Vite 7, custom history router, SSR prerender of 4 routes and a 404 | Kept |
| Styling | 30 stacked CSS files (~3,200 lines) imported in order in `main.tsx`, each overriding the last | Replaced by one token layer and per-chapter files. No 31st override file |
| Fonts | 12 font packages (Newsreader, IBM Plex, Space Grotesk, Charm, Island Moments, Tiro Bangla…) | Replaced by 3 faces (§3) |
| WebGL | 3 separate canvases on home (LiquidMetal hero, ParticlePortrait, nav refraction) plus an unused `SignalSculpture` | One persistent, lazy-loaded three.js renderer |
| Motion libs | GSAP, Lenis, Motion, anime.js all present | GSAP + ScrollTrigger + Flip and Lenis own the motion. Motion and anime.js get removed (§7) |
| Content | `content.ts`, `projects.json`, `claims.json` (with sourced claims), `covers.json`, real screenshots and portrait | All kept as the only source of facts |
| SEO contract | `check-discoverability.mjs` requires `data-prerendered`, canonicals, one JSON-LD graph, `project-evidence-summary` on home, `evidence-sources` on case studies, `## Skills` in llms.txt, noindex on 404 | Every hook kept. Skills stay in llms.txt and the résumé, not on the page |

Facts settled from sources:
- **CGPA 7.90.** The résumé PDF and `content.ts` agree. PRODUCT.md says 8.2, which is out of date.
- **Portrait.** PRODUCT.md says "no personal photo", but you asked for the portrait in this brief. Your current instruction wins, so the real `portrait-*.webp` is used.

"Before" screenshots of every route at 1440 px and 390 px are in `.impeccable/review/before/` (gitignored). They move into `docs/the-signal/screens/` at handoff.

---

## 1. Concept

**THE SIGNAL.** A dark observatory where one sculpture, the Signal Core, is the only light source that matters. Each chapter is the same sculpture solving a different kind of noise. The visitor never leaves the room; the room changes what it is looking at.

**Thesis it refuses:** the dark portfolio with a 3D object floating behind a centered name, then a stack of cards. In THE SIGNAL the sculpture is the navigation spine. Every transition is the sculpture changing state, never a fade between sections.

**Audience truth (from PRODUCT.md):** recruiters and engineers decide in under a minute. So the name, positioning line, three project names and contact links are real HTML in the first prerendered paint. The cinema rides on top of that and never gates it.

**Positioning line (existing, sourced, not invented):**
> I build systems that take noisy input (news feeds, AI answers, land records) and turn it into decisions you can trace back to evidence.

---

## 2. Palette (centralised in `src/design/tokens.css` and `src/design/theme.ts`)

Colour strategy is **Restrained / cinematic**: about 90% obsidian and graphite, ivory for type, and crimson used only as *light*, never as fill.

| Token | Value | Role |
| --- | --- | --- |
| `--obsidian` | `#080808` | Ground, 70%+ of every frame |
| `--graphite` | `#141414` | Raised planes, case-study bands |
| `--graphite-2` | `#1E1D1D` | Hairlines at rest, frame edges |
| `--oxblood` | `#42080F` | Deep shadow tint, fog colour in red-lit scenes |
| `--crimson` | `#CF243A` | Emissive filaments, focus rings, one CTA per view |
| `--ivory` | `#EFEDE5` | Display and body type |
| `--ivory-dim` | `#A9A69C` | Secondary text (about 8:1 on obsidian, passes AA) |
| `--silver` | `#AEADB0` | Metal reflections, CadastraVision scene, rules |

Per-project light (it lives in the scene, not the UI):
- **VerifAI:** amber `#D98A2B` plus crimson.
- **Atlox AI:** crimson on graphite.
- **CadastraVision:** cool silver plus a warm `#C9A27A` key light.

The three.js scenes read the same values from `theme.ts`, so DOM and WebGL never drift.

## 3. Typography

| Voice | Face | Why |
| --- | --- | --- |
| Display | **Archivo Variable** (`wdth` 62–125, `wght` 100–900) | One family covers both extremes: ultra-wide, light-weight film-title setting for the name and chapter openers, and compressed heavy setting for project titles. Scale *and width* variation come from the same face. It is not on the overused-defaults list |
| Text | **Hanken Grotesk Variable** | Quiet, readable grotesk for body and case studies |
| Utility | **Geist Mono**, used sparingly | Only for provenance lines ("source: README L40, checked 2026-12-01"), never decoration |

Scale: name `clamp(4rem, 13vw, 15rem)` at `wdth 125, wght 200`, letter-spacing 0.02em. Project titles `clamp(3.2rem, 11vw, 12rem)` at `wdth 62, wght 800`, leading 0.84. Body 1.0625rem, line-height 1.6, measure 60ch.

Rules:
- Small text is never uppercase-tracked mono.
- No section numbers.
- Chapter names stay internal to the code. Lighting carries chapter changes, not labels.

## 4. Layout grammar

- 12-column grid, `--gutter: clamp(1.25rem, 3.5vw, 3rem)`. Content hangs off asymmetric columns: copy on columns 2–6, the sculpture owns 6–12.
- Hairline rules in `--graphite-2`. No cards, no rounded rectangles, no glass panels, no drop shadows.
- Frames for screenshots are thin architectural mullions: 1 px silver edges that catch scene light. They are not containers.
- Rhythm: full-screen cinematic beat, then a calm editorial beat, alternating. The project chapter is the only long, dense passage.

---

## 5. The Signal Core (signature artifact)

**Form.** A tall tapered monolith, about 3:1, sliced horizontally into **56 laminae**. Each lamina is a thin extruded irregular polygon with its own outline, so the silhouette is a stack of slightly different slices.
- Alternate laminae are brushed metal (anisotropic-looking roughness from a procedural texture), smoked translucent glass (`MeshPhysicalMaterial` with transmission, thickness and attenuation in oxblood), and obsidian.
- One crimson **filament** runs up the axis. It is visible only through the gaps between slices.
- Thin secondary filaments thread between notches cut into the slice edges.
- The silhouette reads as a single object from across the room and as a mechanism up close. It is not a sphere, torus, cube or particle globe.

**Why laminae.** Noise means the slices are misaligned, rotated and scattered. Meaning means they are aligned. The same 56 instances rebuild into every project scene (§6), so each project transition is a *physical* re-arrangement of the same pieces: one `InstancedMesh`, one draw call per material.

**State machine** (driven by a single normalised story value from scroll; every state is a pure function of that value, so motion is deterministic and interruptible):

| # | State | What the laminae do | Light |
| --- | --- | --- | --- |
| 1 | Dormant | Aligned, a slow 3° twist, nearly black | Single rim light from upper left |
| 2 | Awakening | A thin crimson scan travels up the gaps. Slices tick into alignment one by one with a mechanical, stepped ease | Filament ignites from the bottom |
| 3 | Fragmentation | Slices separate vertically and drift radially at different depths, carrying the camera's parallax | Filament breaks into segments |
| 4 | Transformation | Slices fan into a horizontal corridor. The camera passes *through* the gap into the gallery | Lights swing toward the first frame |
| 5 | Reassembly | Per project: chamber layers, then network nodes, then terrain parcels | Project light |
| 6 | Restoration | All 56 slices re-stack, perfectly aligned, with a steady pulse on the filament | Warm key and crimson rim, calm |

**Build:** procedural geometry in TypeScript, so there is no Blender dependency. The reflection environment is generated at runtime with PMREM from a tiny procedural "room" with crimson strip lights. There is no HDR download.

---

## 6. Storyboard

Each chapter shows camera, scene, typography and HTML in that order.

### Ch. 1 — The Awakening (`/`, first viewport)

- **0.0s.** Black frame, but the **HTML name and positioning line are already present** (prerendered, ivory at 0 opacity only if JS and motion are allowed; otherwise fully visible). A skip control ("Skip intro") is focusable from the first tab.
- **0.2–1.4s.** A rim light grows along the monolith's left edge. Fog is visible as a falloff, not particles.
- **0.8–2.2s.** Camera dolly-in from z = 14 to z = 11 with a slow 4° orbit. A crimson scan climbs the gaps.
- **1.4–2.6s.** **ARUN PRASATH P** is revealed by a horizontal light-slit mask that sweeps in sync with the scan, *not* letter by letter. The name sits on a layer *behind* the monolith's front slices. The DOM text stays crisp; the canvas only paints the occluding slices over it with depth-matched masking. The line is readable at every frame.
- **2.4–3.2s.** The positioning line and two actions (Selected work, Contact) settle.
- **Rest state.** A breathing filament and pointer-driven parallax of ±1.5°.
- **Total:** under 3.2 s, skippable, and replaced by a static composed frame under reduced motion.

### Ch. 2 — Descent into the Signal (scroll 0 → 1 viewport)

- Scroll (Lenis, native scrolling, no hijack) drives states 3 → 4.
- The camera pushes forward through the separating laminae. Foreground slices pass close to the lens with depth-of-field faked by per-instance blur LOD, which is cheap.
- The hero type drifts on three depth layers at different rates, then the name compresses (`wdth` 125 → 62) as it leaves.
- Scroll velocity feeds a small displacement on the glass slices and a tiny chromatic offset on edges only, capped at 0.6 px.
- Beyond the last slice, the first project frame is already lit.

### Ch. 3 — The Project Archive (the long chapter)

The three projects are hung in one continuous gallery. Each frame holds a **real screenshot** (`public/project-covers/*`) rendered as a WebGL plane, with the DOM `<img>` kept for accessibility, SEO and no-WebGL.
- Screenshots enter through a noise-threshold dissolve that follows the scene's light direction.
- The title is a huge compressed Archivo, masked.
- Then the one-line tagline, two sourced facts (from `claims.json`, with provenance) and *Read the case study* / *Source* / *Live*.

| Project | Scene | Reassembly | Exit transition |
| --- | --- | --- | --- |
| **VerifAI** | *Verification Chamber.* Amber and crimson | Laminae become stacked translucent judgement layers. A beam passes through only where layers align: claims → evidence → verdict | Layers shear apart into luminous shards that stream right… |
| **Atlox AI** | *Intelligence Field.* Graphite and crimson | …the shards become about 6k instanced signal points on a curl-noise flow field that condense into density clusters (an honest nod to HDBSCAN, no globe, no world map). Pulses travel the in-cluster edges | The field flattens onto a plane… |
| **CadastraVision** | *Spatial Archive.* Silver and warm | …that rises into a low-poly terrain of extruded parcels. Boundaries draw on as lit hairlines, with an exploded-layer view of the parcels | Parcels sink and slices re-stack toward the About chapter |

Moments of stillness: each project rests for about 40% of its scroll span with no scene motion except the idle light. Spectacle happens only *between* projects.

### Ch. 4 — The Human Behind the Signal

- The scene drops to near black, and the monolith reassembles small and far right, softly lit.
- The real portrait (`portrait-1440.webp`) is revealed by a vertical light-slit mask with a crimson rim light only, and no effects on the face.
- An oversized two-line statement from `JOURNAL.aboutHeading` and `PROFILE.statement` sits beside it, plus `JOURNAL.focus` (MLOps and DevOps).
- There is no skills wall.

### Ch. 5 — The Archive of Experience

- The calmest chapter: editorial rows with large dates in light Archivo and role and place in Hanken.
- A single hairline indicator moves along the rows as you scroll.
- Contents: education (CGPA 7.90), the Ascentz and Pluto Academy internships, Code Rush 2nd place, and Render Rush organiser.
- The scene is a dim, static frame, so rendering is paused here to save GPU.

### Ch. 6 — The Final Signal

- The monolith returns to frame centre, fully aligned (state 6).
- The camera does a slow dolly-out and the light warms.
- The contact headline (`JOURNAL.contactHeading`) is set huge, then email (mailto with a copy button), GitHub, LinkedIn, LeetCode (link only, per your standing rule) and the résumé PDF.
- A single pulse keeps travelling up the filament.
- The footer is one line: © year and name.

### Case-study pages (`/work/:slug`)

**Shared-element transition** with GSAP Flip:
1. The clicked frame's screenshot plane becomes dominant while the gallery recedes.
2. The image expands to the case-study hero box and the scene light shifts to the project's light.
3. The title flips into its new position, then the page content enters.

Engineering requirements:
- One `busy` token, so a rapid second click cancels or completes the running transition instead of stacking.
- Back and forward replay a reversed, shortened version.
- Direct loads and refreshes render the prerendered page with no transition.
- Scroll position is restored per history entry.
- No white flash: the canvas and page ground are the same obsidian.

**Page body.** It keeps the existing sourced structure: problem, what I built, decisions, real screenshot, evidence sources (`evidence-sources` hook), the demo from `src/demos` labelled *illustrative*, and the next-project handoff. Each page keeps its project scene, running at low intensity behind the hero only.

---

## 7. Motion architecture

| Layer | Owner | Examples |
| --- | --- | --- |
| 1 Micro | CSS transitions plus small GSAP `quickTo` | Magnetic primary buttons (pointer: fine only), underline wipes, focus ring grows from the crimson filament width |
| 2 Editorial | GSAP + ScrollTrigger | Light-slit masked text, `wdth` scroll-scrubbed type, direction-aware entrances |
| 3 Cinematic | `SceneDirector` (three.js) reading one scroll value | Camera keyframes, lamina states, scene swaps, lighting |
| 4 Environmental | Render loop idle uniforms | Filament breath, slow reflection drift, pointer parallax |

Rules:
- **One owner per property.** GSAP never touches a WebGL uniform. The director never touches the DOM.
- A single `src/motion/config.ts` holds eases (`cinematic: cubic-bezier(.7,0,.2,1)`, `settle: expo.out`, `mechanical: steps-like custom`), durations, scroll ranges and camera keyframes. Camera keyframes come in three sets: desktop, tablet and mobile.
- **Motion and anime.js are removed.** They duplicate GSAP. React Three Fiber and drei are *not* added: vanilla three (already a dependency) under one imperative director is smaller, avoids R3F/React 19 coupling, and keeps the canvas outside React re-render cycles. I'll add R3F only if a concrete need appears.

## 8. Rendering and performance plan

- **One persistent canvas** mounted at app root, lazy-imported after first paint (`requestIdleCallback`). The LCP element is the HTML name.
- **Quality tiers:** a 60-frame GPU probe plus `hardwareConcurrency`, `deviceMemory` and pointer type pick the tier.

| Tier | DPR | Laminae | Field points | Post | Glass |
| --- | --- | --- | --- | --- | --- |
| High | 1.75 | 56 | 6k | Single fullscreen pass: tonemap, vignette, grain, edge-only CA | Transmission |
| Mid | 1.25 | 56 | 3k | Same pass, no CA | Faked with fresnel |
| Low / mobile | 1.0 | 32 | 1.2k | None | Fresnel |
| Static | — | — | — | Pre-rendered WebP still of the Core, rendered by the same code in headless Chrome | — |

- Render only when the canvas is visible and the tab is visible. Experience-chapter rendering is paused.
- Textures are the 3 screenshots at 1200 px WebP, lazy-uploaded when their chapter approaches. KTX2 is not needed for 3 images. I'll measure, and I'll adopt it if GPU memory says so.
- Full disposal on route unmount (geometries, materials, textures, render targets, listeners), checked with `renderer.info` after 10 navigations.
- **Targets:** LCP < 2.5 s, CLS < 0.1, INP < 200 ms, Lighthouse perf 90+ and a11y 95+. These will be measured and reported honestly.

## 9. Accessibility and fallbacks

- Everything is readable and operable without WebGL, JS animation or hover.
- Reduced motion gives a static resolved frame, instant reveals and no camera motion.
- No-WebGL gives the static still plus the DOM screenshots.
- Other basics: skip link, landmarks, one `h1` per route, visible crimson `:focus-visible`, mobile menu with Escape and focus trap, and meaningful alt text.

## 10. Information architecture (home)

**Hero, then Selected Work (3), About, Experience, Contact.**

- **Removed from the page:** skills and capabilities, the archive of 10 other projects, the certificate grid, the Journey section, the EngineeringFlow tabs, petals, the liquid-glass nav and the duplicate contact strips.
- The data stays in `content.ts`. Skills still reach llms.txt and the résumé.
- Nav: **Work · About · Experience · Contact · Résumé**.

---

## 11. Skills and component ecosystems

- **Impeccable 4.5.2** (installed): used for context, craft-floor rules, the detector pass and the finish review. Because you pinned the direction, its concept-roll is skipped. Impeccable's own rule is that a pinned brief wins.
- **Portfolio Skill** (installed at `~/.byteask/skills/portfolio-skill`, matches the GitHub README): this brief follows its §3.2 template, and its §9 checklist is the verification gate.
- **Unslop: not installed** anywhere on this machine. I won't invent its rules. See question 2.
- **UI ecosystems** (Scrolltide, 21st.dev, ReactBits Pro, Aceternity, Watermelon, shadcn/ui, Motion, Cult UI, Uiverse, Magic UI): researched against current source before Phase 9. The expectation is that very few ship as components, because the concept rejects most of their defaults (glass, glow borders, bento, marquees).
  - Likely real uses: shadcn/Radix primitives for the accessible mobile menu, and technique references (text-mask reveals, magnetic buttons, image-shader reveals) rebuilt in the project's own grammar.
  - Every adoption or rejection is recorded in `docs/the-signal/COMPONENTS.md` with source, licence and customisation.
  - **ReactBits Pro and Aceternity Pro are paid.** I'll only use them if you have a licence.

## 12. Delivery plan after approval

| Step | Work |
| --- | --- |
| 1 | Tokens, fonts, new CSS architecture, IA cut, static compositions of every chapter. The site is fully usable at this point |
| 2 | Signal Core, renderer, director, and the hero and descent sequence |
| 3 | The three project scenes and their transitions |
| 4 | Case-study redesign and shared-element routing |
| 5 | Mobile framing, tiers, reduced motion and fallbacks |
| 6 | Browser verification (1440, 1024, 390, ultrawide), recordings, Lighthouse, `npm run typecheck && npm run build`, the before/after set, README, DESIGN.md and COMPONENTS.md |

There will be checkpoint screenshots after steps 1, 2 and 3. Nothing gets pushed or deployed without your go-ahead.

---

## 13. Decisions (approved 2026-12-19)

- Brief and storyboard approved as written.
- Unslop: not installed. Impeccable's detector and the Portfolio Skill anti-pattern list act as the slop gate.
- Experience chapter matches the current résumé: Ascentz and Pluto Academy. Thiranex data stays in `content.ts` but is not shown.
- Paid component tiers (ReactBits Pro, Aceternity Pro): not used. Scraping paid components would break their licences, so only free and open-source sources are used.

## 14. Delivery notes and known limitations (2026-12-19)

What shipped against the plan, and where the build differs from the brief:

- **Text occlusion by the core was not built.** The brief imagined the core passing in front of the name. That needs a second canvas above the DOM, which would cover links and selection. The name sits over the scene instead.
- **The shadcn/Radix mobile menu was not used.** The menu is hand-built with a focus trap and Escape to close (see `COMPONENTS.md`).
- **Recordings and Lighthouse were not produced.** Lighthouse is not installed here. Vitals were measured over the DevTools protocol instead (`screens/perf.json`). Mobile with a 4× CPU throttle: FCP about 250 ms, LCP about 2.8 s, CLS 0, about 430–500 ms of blocking time. Mobile LCP sits just above the 2.5 s "good" threshold, because the opening reveals the hero copy about 2 s after the scene is ready.
- **Desktop paint timings are missing.** Headless Chromium on this machine stopped loading localhost pages partway through verification, and the in-app browser runs as a background page, which does not paint. Desktop CLS (0), long tasks (0) and transfer sizes were measured.
- **The `after` screenshots predate two final tunings.** They are rendered with SwiftShader at the low tier, which shows fewer and thicker laminae than a GPU at the high tier. The two tunings are: the scene dims behind text on narrow screens, and the core moves further right in About and Experience. Re-run `node scripts/capture.mjs` to refresh them.
- **Not checked on real devices.** Not yet verified on a physical phone, on Safari or Firefox, at 1024 px, or on an ultrawide display.
- **Tier detection is heuristic.** It reads pointer type, screen size, CPU cores and device memory. Low-end laptops with many cores may get *high* until the frame-rate guard steps them down.
- **`PRODUCT.md` is stale and has not been changed.** It still says CGPA 8.2 (the résumé says 7.90) and describes the earlier photo treatment. Update only with the owner's approval.
- **Detector results.** `impeccable detect` reports one false positive (`broken-image` on `ProjectCover`, whose `src` comes through spread props) and 20 advisory notes. The advisories are off-ramp sizes in the case pages and the demo's green "supported" verdict colour.
