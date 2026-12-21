# v2 "Evidence" — components and provenance

Every component here was written for this site. Libraries were studied as
**reference only** (owner's decision, 2026-12-20); no source code, templates or
assets were copied from them. Paid and Pro tiers were not accessed.

| Component | File | Idea studied | What is original here |
|---|---|---|---|
| Kinetic text (`set`, `mark`, `chars`, `words`) | `src/motion/kinetic.tsx` | ReactBits Split Text, Magic UI Text Animate | Archivo width axis tightens as characters rise; citation bracket draws on headings; real text kept in `aria-label` |
| Block reveals (`rise`, `fade`, `clip`, `draw`) | `src/motion/kinetic.tsx`, `tokens.css` | Magic UI Blur Fade | Reveal flag is a `data-in` attribute (survives React re-renders); clip lives on the child so IntersectionObserver still fires |
| Buttons | `src/components/Button.tsx` | Magic UI Interactive Hover Button | Fill enters from the pointer's side, label roll, arrow travel per direction, ink offset that collapses on press, bracket focus ring, busy and done states |
| Opening slate | `src/cinema/Intro.tsx` | MotionSites cinematic intros | Once per session, home only, gated in `<head>` (no flash), 1.4 s, skipped for reduced motion |
| Chapter rail | `src/cinema/ChapterRail.tsx` | Scrolltide section indicators | Number and title roll per chapter; desktop only; decorative (`aria-hidden`) |
| Decoding labels | `src/cinema/Scramble.tsx` | ReactBits Shuffle / Decrypted Text | Decodes once on entry and on hover of its link; static under reduced motion |
| Pointer preview | `src/cinema/PreviewCursor.tsx` | Common agency hover-reveal | Real project screenshots only; eased lag and tilt; fine pointers only |
| Route flight | `src/lib/router.tsx` | Motion shared layout | Web Animations API flight of screenshot and title into the case study |
| Mobile menu | `src/components/Nav.tsx` | shadcn dialog patterns | Motion AnimatePresence, focus trap, Escape, scroll lock |

Not used: animated or WebGL backgrounds, particles, parallax, marquee, scroll hijacking.
