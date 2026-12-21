# Portfolio v2: design brief (for approval)

The previous direction, "The Signal", was a scroll-driven WebGL scene. You rejected it as background parallax. It is snapshotted in `git stash` ("the-signal WebGL redesign snapshot") and on branch `redesign/the-signal`. v2 is built on `redesign/v2`.

## 1. What I learned from the references

| | prabhusiddarth.dev | shreekumarb.vercel.app |
| --- | --- | --- |
| Ground | Warm paper `#EEEAE2`, static | Pure black with a lit, animated grid |
| Type | Instrument Serif display (roman plus italic swap), Geist, Geist Mono labels | Mona Sans display with a Playfair italic initial, mono labels |
| Strength | Editorial voice. Each project opens with **Before / What I built**, which makes the problem obvious in one line. Hard offset shadows give a tactile, printed feel. | Restraint. A clean centred hero, honest status labels ("MVP, not released"), and one through-line across the projects. |
| Weakness | Too much at once: a tech marquee, a fake `curl whoami.json` terminal, a halftone portrait with tech tags, a skills section. | Generic: the grid background, a dock nav that repeats the header, the circular avatar, and pill buttons all read as templates. |

What I'll take is the principle, not the look. Every project gets a one-line problem and a one-line answer. Status labels must be honest. The ground stays static. What I'll avoid is both palettes, Instrument Serif and Mona Sans, the marquee, the fake terminal, the dock, and pill buttons.

## 2. Direction: "Evidence"

Your three projects all do the same thing. They take a claim and check it against a source: VerifAI checks AI answers, Atlox AI checks a story across outlets, CadastraVision checks a parcel against its record. The site should look like an annotated record: a confident printed document, marked up in one colour.

- **Ground (static).** Deep ink green-black `#0E1513` with a fixed, very low-contrast paper grain (an SVG noise tile, not animated). Raised surfaces use `#16201D`.
- **Text.** Cold ivory `#ECEAE3` for primary text, `#9AA39D` for secondary.
- **Accent.** Annotation vermilion `#FF5A36`, the colour of a reviewer's pen. It appears only where something is marked: the active link, button fills, underlines, the bracket mark. On small text it shifts to `#FF8A6E` for contrast.
- **Hairlines.** Ivory at 14%.

This is distinct from both references: no cream, no pure black, no blue.

## 3. Typography

- **Display: Archivo** (variable width 62–125, weight 100–900, already installed). The width axis carries the motion: names and headings tighten or widen instead of just fading.
- **Annotation voice: Newsreader italic** (already a dev dependency). Used sparingly for marked phrases ("*checked*", "*source*"), like handwriting on a printed page.
- **Body: Hanken Grotesk. Labels and data: Geist Mono.** Both are already installed.
- The hero name is very large and compressed, set across the full width. Section heads are wide and light. Project names are compressed and heavy.

## 4. Brand mark and favicon

The mark is a **citation bracket**: two vermilion corner brackets ⌜ ⌟ around a compressed "AP", the way an editor marks a passage. The favicon is the brackets around a heavy "A" on ink green. It is readable at 16 px and works on light and dark browser chrome, because it sits on its own square. I'll add SVG, 32 px and 180 px Apple touch icons, a new OG card, and matching theme-color values.

## 5. Motion system: everything moves except the background

**Library ownership**
- **Motion (framer-motion)** owns component state, layout animation, the menu and dialogs, and the shared-element route transition.
- **CSS** owns hovers and focus states.
- **GSAP and three.js are removed.**

**Text, all accessible.** The visible split is `aria-hidden`, and the real string stays in the element's `aria-label`.
- **Hero:** a masked line rise, then the name's width axis tightens from 125 to 62, as if it were set into place.
- **Section heads:** a bracket draws, then the words rise inside a mask.
- **Project names:** each character rises with a stagger; on hover the width animates.
- **Links:** the underline is drawn by a vermilion pen stroke, entering from the hover direction.
- **Body text:** none. It is readable immediately.

**Buttons**
- A masked label roll: the label slides up and an identical copy slides in.
- A direction-aware vermilion fill.
- The arrow travels out and back in.
- Press feedback at scale 0.97 with a spring.
- A loading state for "Copy address".
- A visible focus bracket.
- No pills: square corners and an ink-shadow offset that collapses on press.

**Projects**
- Large editorial rows: the screenshot sits in a frame with corner brackets.
- On hover or focus the brackets close in and the image reveals through a clip-path.
- Clicking flies the frame into the case study as a shared element, with back/forward and reduced-motion handling.

**Scroll reveals.** Content only; each section type gets its own reveal. No parallax and no scrubbed backgrounds.

## 6. Content

- **Home:** hero, then three projects (each with Problem, What I built, two sourced facts and links), then About with the real portrait, then Experience (Ascentz, Pluto Academy, degree), then Contact.
- **Removed from the home page** (the data stays in `content.ts`): skills, the other projects, certificates, duplicate contact information.
- **Case-study routes and SEO** stay as they are.

## 7. Components

| Ecosystem | What I'll use |
| --- | --- |
| Magic UI (MIT) | The ideas behind *Text Animate*, *Blur Fade* and *Interactive Hover Button*. Code rewritten for this palette. |
| ReactBits free (MIT + Commons Clause) | *Split Text* technique, rebuilt on Motion. |
| Aceternity, Cult UI, 21st.dev, Uiverse | References for the direction-aware fill and the bracket hover. |
| shadcn/ui | Accessible dialog patterns for the mobile menu. |

Each component gets an entry in `COMPONENTS.md` with its source and licence. Paid Pro tiers stay out.

## 8. Not doing

No canvas, no animated or parallax background, no particles, no grids, no marquee, no skill section, no fake terminal, no badges, and no stats without a source.
